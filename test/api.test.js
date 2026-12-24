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
  PolitePop.on('shown', d => seen.push(['on', d.askId]));
  win.document.addEventListener('politepop:shown', e => seen.push(['doc', e.detail.askId]));
  PolitePop({ text: 'Hi', open: { link: 'https://example.com/a' } });
  await PolitePop.show();
  assert.deepEqual(seen, [['on', 'main'], ['doc', 'main']]);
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
  assert.deepEqual(quietErrors.map(d => d.where), ['ask main'], 'the writer can hear about the setup that cannot run');
  assert.deepEqual(quiet, [], 'nothing is printed unless the writer asked for debug');
  Quiet.destroy();

  const win = makeWindow({ url: 'https://example.com/post/?politepop=debug' });
  await ready(win);
  const warned = [];
  win.console.warn = text => warned.push(text);
  const PolitePop = createPolitePop(win);
  PolitePop({ text: 'More?', when: { reached: '#comments,' } });
  assert.equal(warned.length, 1, 'the debug console says what went wrong');
  assert.match(warned[0], /^Polite Pop: ask main: /);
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
  PolitePop({ phones: false });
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

test('use() registers every plug kind in one object and refuses an unknown key', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  const mounted = [];
  const dot = { id: 'dot', name: 'Dot', api: 1, seat: 'beside', still: () => '<svg></svg>', mount: host => { mounted.push(host); return { play: async () => {}, destroy() {} }; } };
  assert.equal(PolitePop.use({ triggers: { now: () => ({ evaluate: () => ({ parts: [], earned: true, polite: true }) }) }, characters: [dot] }), PolitePop);
  assert.throws(() => PolitePop.use({ trigers: {} }), /use\(\) takes/);
  PolitePop({ when: 'now', character: 'dot', text: 'Hi' });
  assert.equal(await PolitePop.show(), true);
  assert.equal(mounted.length, 1);
  PolitePop.destroy();
});

test('the core prepares the character once, in idle time after load, as soon as an ask is half way to showing', async () => {
  const win = makeWindow({ reducedMotion: false });
  await ready(win);
  const PolitePop = createPolitePop(win);
  const prepared = [];
  const cat = { id: 'cat', name: 'Cat', api: 1, seat: 'walk', still: () => '', mount: () => ({ play: async () => {}, destroy() {} }), prepare: options => prepared.push(options) };
  PolitePop.use({ triggers: { soon: () => ({ evaluate: () => ({ parts: [], earned: false, polite: false }) }) } });
  PolitePop({ character: cat, when: 'soon', text: 'Hi' });
  await tick(1000);
  assert.equal(prepared.length, 1);
  assert.deepEqual(prepared[0], { win, reducedMotion: false, phone: false });
  PolitePop.destroy();
});

test('a character module can be passed straight in the config', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  let played = [];
  const cat = { id: 'cat', name: 'Cat', api: 1, seat: 'walk', still: () => '', mount: () => ({ play: async m => { played.push(m); }, destroy() {} }) };
  PolitePop({ character: cat, text: 'Hi' });
  await PolitePop.show();
  assert.ok(played.includes('enter'));
  PolitePop.destroy();
});

test('mistakes print one console warning even without debug, and fire error events', async () => {
  const win = makeWindow();
  await ready(win);
  const warned = [];
  win.console.warn = m => warned.push(m);
  const PolitePop = createPolitePop(win);
  const errors = [];
  PolitePop.on('error', d => errors.push(d));
  PolitePop({ charcter: 'cat', character: 'nobody' });
  await PolitePop.show();
  assert.deepEqual(errors.map(e => e.where), ['config', 'character']);
  assert.equal(warned.length, 2);
  PolitePop.destroy();
});

test('state() reports status per named ask', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  PolitePop({ asks: { exit: { when: 'leaving' } } });
  assert.deepEqual(Object.keys(PolitePop.state().asks), ['main', 'exit']);
  assert.equal(PolitePop.state().asks.exit.status, 'waiting');
  PolitePop.destroy();
});

test('the default waving hand falls back to the line drawing when there is no release folder, or its file cannot load', async () => {
  for (const base of [null, 'https://cdn.example/v2/']) {
    const win = makeWindow();
    await ready(win);
    win.console.warn = () => {};
    const PolitePop = createPolitePop(win, { base });
    const errors = [];
    PolitePop.on('error', d => errors.push(d.where));
    PolitePop({ text: 'Hi' });
    await PolitePop.show();
    const host = win.document.querySelector('polite-pop');
    assert.match(host.shadowRoot.innerHTML, /aria-label="A waving hand"/, `base ${base}`);
    assert.deepEqual(errors, base ? ['character'] : [], 'only a file that failed to load is reported');
    PolitePop.destroy();
  }
});
