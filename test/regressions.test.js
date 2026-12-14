import test from 'node:test';
import assert from 'node:assert/strict';
import { notice } from '../src/targets/notice.js';
import { element } from '../src/targets/element.js';
import * as actions from '../src/actions/index.js';
import wave from '../src/characters/wave.js';
import { readColors } from '../src/core/colors.js';
import { normalize } from '../src/core/config.js';
import { createPolitePop } from '../src/index.js';
import { createRunner } from '../src/core/runner.js';
import { createRegistry } from '../src/core/registry.js';
import { createEvents } from '../src/core/events.js';
import { createFrequency } from '../src/core/frequency.js';
import { makeWindow, ready, tick, memoryStorage } from './helpers/dom.js';

function ctxFor(win, extra = {}) {
  return { win, doc: win.document, isPhone: () => false, reducedMotion: true, character: wave, colors: readColors(win), hasAction: true, emit() {}, ...extra };
}

test('F1 with motion allowed the character waves 0.6 s after it enters', async () => {
  const win = makeWindow({ reducedMotion: false });
  const calls = [];
  const spy = { ...wave, mount: () => ({ enter: async () => {}, idle() {}, wave: async () => calls.push('wave'), attention() {}, rest: async () => {}, react: async () => {}, exit: async () => {}, setColors() {}, destroy() {} }) };
  const n = notice({}, ctxFor(win, { reducedMotion: false, character: spy }));
  await n.show();
  await tick(700);
  assert.deepEqual(calls, ['wave']);
  await n.hide();
});

test('F2 yes on a link records opened, so the reader is not asked again for 60 days', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  PolitePop({ text: 'Subscribe?', open: { link: 'https://example.substack.com/subscribe' } });
  await PolitePop.show();
  win.document.querySelector('polite-pop').shadowRoot.querySelector('.yes').click();
  await tick(10);
  assert.ok(JSON.parse(win.localStorage.getItem('politepop')).opened);
  PolitePop.destroy();
});

test('F4 progress carries the attention state the meters draw', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  let detail = null;
  PolitePop.on('progress', d => { detail = d; });
  PolitePop({ open: { link: 'https://example.com' } });
  await tick(300);
  assert.deepEqual(Object.keys(detail.attention ?? {}).sort(), ['depthPct', 'engagedSeconds', 'paused', 'present', 'readPct', 'slices']);
  PolitePop.destroy();
});

test('F5 show() works for a visitor the store ruled out (it skips the store, not the page rules)', async () => {
  const win = makeWindow();
  await ready(win);
  win.localStorage.setItem('politepop', JSON.stringify({ dismissed: Date.now() - 2 * 864e5 }));
  const PolitePop = createPolitePop(win);
  PolitePop({ text: 'Hi', open: { link: 'https://example.com' } });
  assert.equal(await PolitePop.show(), true);
  PolitePop.destroy();
});

test('F7 a form moved into the notice goes back hidden when it was hidden', async () => {
  const win = makeWindow({ html: '<!doctype html><body><div id=w><form id=f hidden></form></div></body>' });
  const slot = win.document.createElement('div');
  const closers = [];
  const done = actions.element({ selector: '#f', move: true }, { ...ctxFor(win), onHide: fn => closers.push(fn) }).run({ slot });
  closers.forEach(fn => fn());
  await done;
  assert.equal(win.document.getElementById('f').hidden, true);
});

test('F8 revealing an element does not fire a second politepop:show without detail', async () => {
  const win = makeWindow({ html: '<!doctype html><body><dialog id=d></dialog></body>' });
  const seen = [];
  win.document.addEventListener('politepop:show', e => seen.push(e.detail));
  await element('#d', ctxFor(win)).show();
  assert.deepEqual(seen, []);
});

test('F9 a trigger that throws becomes an error event, not an error on the host page', () => {
  const win = makeWindow();
  const registry = createRegistry();
  registry.add('trigger', 'flaky', () => ({ evaluate() { throw new Error('flaky'); } }));
  const events = createEvents(win.document);
  const errors = [];
  events.on('error', d => errors.push(d.message));
  const ctx = { win, doc: win.document, now: () => 0, busy: () => false, isPhone: () => false };
  const runner = createRunner({ config: normalize({ when: { flaky: {} } }), registry, frequency: createFrequency({ storage: memoryStorage() }), events, ctx });
  runner.tick({ engagedSeconds: 0, readPct: 0, depthPct: 0, slices: [], present: true, paused: true });
  assert.deepEqual(errors, ['flaky']);
});

test('F10 the normalized config is plain JSON (afterSignup Infinity would fail here)', () => {
  const c = normalize({ signup: { action: 'x' }, asks: [{ id: 'a', when: { all: [{ reading: {} }, { reached: '#end' }] }, show: 'notice', open: 'signup' }] });
  assert.deepEqual(JSON.parse(JSON.stringify(c)), c);
});
