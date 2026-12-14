import test from 'node:test';
import assert from 'node:assert/strict';
import { createPolitePop } from '../src/index.js';
import { makeWindow, ready, tick } from './helpers/dom.js';

test('a visitor the store rules out costs one storage read: no listener is attached', async () => {
  const win = makeWindow();
  await ready(win);
  win.localStorage.setItem('politepop', JSON.stringify({ signedUp: Date.now() }));
  let added = 0;
  const original = win.document.addEventListener.bind(win.document);
  win.document.addEventListener = (...args) => {
    added++;
    return original(...args);
  };
  createPolitePop(win)({ open: { link: 'https://example.com' } });
  assert.equal(added, 0);
});

test('show() skips the trigger, events reach PolitePop.on and document listeners, and reset() asks again', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  const seen = [];
  PolitePop.on('show', d => seen.push(['on', d.askId]));
  win.document.addEventListener('politepop:show', e => seen.push(['doc', e.detail.askId]));
  PolitePop({ text: 'Hi', open: { link: 'https://example.com/a' } });
  await PolitePop.show();
  assert.deepEqual(seen, [['on', 'reading'], ['doc', 'reading']]);
  assert.ok(win.document.querySelector('polite-pop'));
  assert.equal(await PolitePop.show(), false, 'one at a time');
  await PolitePop.hide();
  assert.equal(win.document.querySelector('polite-pop'), null);
  PolitePop.reset();
  assert.equal(win.localStorage.getItem('politepop'), null, 'reset forgets the visitor');
  assert.equal(await PolitePop.show(), true);
  PolitePop.destroy();
  await tick(10);
});

test('a reached selector the page cannot use is reported, printed in debug mode only, and not listened for twice', async () => {
  const plain = makeWindow({ url: 'https://example.com/post/' });
  await ready(plain);
  const quiet = [];
  plain.console.warn = text => quiet.push(text);
  const Quiet = createPolitePop(plain);
  const quietErrors = [];
  Quiet.on('error', d => quietErrors.push(d));
  Quiet({ text: 'More?', when: { reached: '#comments,' } });
  assert.deepEqual(quietErrors.map(d => d.where), ['ask reading'], 'the writer can hear about the setup that cannot run');
  assert.deepEqual(quiet, [], 'nothing is printed unless the writer asked for debug');
  Quiet.destroy();

  const win = makeWindow({ url: 'https://example.com/post/?politepop=debug' });
  await ready(win);
  const warned = [];
  win.console.warn = text => warned.push(text);
  const PolitePop = createPolitePop(win);
  PolitePop({ text: 'More?', when: { reached: '#comments,' } });
  assert.equal(warned.length, 1, 'the debug console says what went wrong');
  assert.match(warned[0], /^Polite Pop: ask reading: /);
  PolitePop({ text: 'More?', when: { reached: '#comments,' } });
  assert.equal(warned.length, 2, 'the setup that was replaced stopped listening');
  PolitePop.destroy();
});

test('page rules and the phone switch keep it off where the writer said so', async () => {
  const win = makeWindow({ url: 'https://example.com/checkout/', width: 390 });
  await ready(win);
  const PolitePop = createPolitePop(win);
  PolitePop({ pages: { exclude: ['/checkout/'] } });
  assert.equal(await PolitePop.show(), false);
  PolitePop({ phone: { enabled: false } });
  assert.equal(await PolitePop.show(), false);
  PolitePop.destroy();
});

test('before the page has loaded, start waits for DOMContentLoaded', async () => {
  const win = makeWindow();
  const PolitePop = createPolitePop(win);
  PolitePop({});
  assert.equal(await PolitePop.show(), false, 'nothing runs before the body exists');
  await ready(win);
  assert.equal(await PolitePop.show(), true);
  PolitePop.destroy();
});

test('blocked storage does not break start', async () => {
  const win = makeWindow({ storage: null });
  await ready(win);
  const PolitePop = createPolitePop(win);
  PolitePop({});
  assert.equal(await PolitePop.show(), true);
  PolitePop.destroy();
});

test('a mistyped selector is an error event, not errors on the host page', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  const errors = [];
  const uncaught = [];
  PolitePop.on('error', d => errors.push(d.where));
  win.addEventListener('error', e => uncaught.push(e.message));
  PolitePop({ quietWhile: '#cookie-banner,' });
  await tick(600);
  assert.deepEqual(errors, ['quietWhile']);
  assert.deepEqual(uncaught, []);
  PolitePop.destroy();
});

test('a javascript: link is refused as an error and never rendered', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  const errors = [];
  PolitePop.on('error', d => errors.push(d.message));
  PolitePop({ open: { link: { url: 'javascript:alert(1)', newTab: false } } });
  assert.equal(await PolitePop.show(), false);
  assert.equal(win.document.querySelector('polite-pop'), null);
  assert.match(errors[0], /link needs/);
  PolitePop.destroy();
});
