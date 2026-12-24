import test from 'node:test';
import assert from 'node:assert/strict';
import { createRunner } from '../src/core/runner.js';
import { createRegistry } from '../src/core/registry.js';
import { createEvents } from '../src/core/events.js';
import { createFrequency } from '../src/core/frequency.js';
import { normalize, WAIT_DAYS } from '../src/core/config.js';
import * as triggers from '../src/triggers/index.js';
import { makeWindow, memoryStorage, tick } from './helpers/dom.js';

function fakeTarget(log, hold) {
  return () => {
    const h = { yes: [], no: [], rest: [] };
    const target = {
      show: async () => log.push('show'),
      hide: async how => log.push(`hide:${how}`),
      slot: () => null,
      onYes: fn => h.yes.push(fn),
      onNo: fn => h.no.push(fn),
      onRest: fn => h.rest.push(fn),
      click: () => h.yes.forEach(fn => fn()),
      dismiss: how => h.no.forEach(fn => fn(how)),
      sleep: () => h.rest.forEach(fn => fn()),
    };
    hold.target = target;
    return target;
  };
}

function setup(config, { busy = false, storage = memoryStorage(), outcome = 'done', onWarm } = {}) {
  const win = makeWindow();
  const log = [];
  const hold = {};
  const registry = createRegistry();
  for (const name of ['reading', 'leaving', 'event', 'all', 'any']) registry.add('trigger', name, triggers[name]);
  registry.add('target', 'notice', fakeTarget(log, hold));
  registry.add('action', 'thing', () => ({ run: async () => (outcome instanceof Error ? Promise.reject(outcome) : outcome) }));
  const events = createEvents(win.document);
  const seen = [];
  for (const name of ['progress', 'polite', 'shown', 'yes', 'dismissed', 'hidden', 'error']) events.on(name, detail => seen.push([name, detail]));
  const frequency = createFrequency({ storage, waitDays: WAIT_DAYS });
  const state = { busy };
  const ctx = { win, doc: win.document, now: () => 0, busy: () => state.busy, isPhone: () => false };
  const runner = createRunner({ config: normalize(config), registry, frequency, events, ctx, onWarm });
  return { runner, log, hold, seen, storage, state, frequency };
}

const reader = (overrides = {}) => ({ engagedSeconds: 35, readPct: 60, depthPct: 60, slices: [], present: true, paused: true, ...overrides });

test('an ask shows once it is earned and polite, and only one ask per page view', async () => {
  const s = setup({ asks: { main: false, a: { open: 'thing' }, b: { open: 'thing' } } });
  s.runner.tick(reader({ paused: false }));
  assert.deepEqual(s.log, [], 'earned but mid-scroll: wait');
  s.runner.tick(reader());
  await tick();
  assert.deepEqual(s.log, ['show']);
  s.runner.tick(reader());
  await tick();
  assert.deepEqual(s.log, ['show'], 'the second ask does not show on the same page');
  assert.ok(s.seen.some(([name, d]) => name === 'polite' && d.askId === 'a'));
});

test('a busy page delays the ask and never cancels it', async () => {
  const s = setup({ open: 'thing' }, { busy: true });
  s.runner.tick(reader());
  await tick();
  assert.deepEqual(s.log, []);
  s.state.busy = false;
  s.runner.tick(reader());
  await tick();
  assert.deepEqual(s.log, ['show']);
});

test('a no records dismissed (14 days); a notice that went to sleep records only shown (3 days)', async () => {
  const a = setup({ open: 'thing' });
  a.runner.tick(reader());
  await tick();
  a.hold.target.dismiss('no');
  await tick();
  assert.ok(JSON.parse(a.storage.getItem('politepop')).dismissed);
  assert.deepEqual(a.seen.find(([n]) => n === 'dismissed')[1], { askId: 'main', how: 'no' });

  const b = setup({ open: 'thing' });
  b.runner.tick(reader());
  await tick();
  b.hold.target.sleep();
  await tick();
  const saved = JSON.parse(b.storage.getItem('politepop'));
  assert.ok(saved.shown);
  assert.equal(saved.dismissed, undefined, 'ignoring is not dismissing');
  assert.deepEqual(b.log, ['show', 'hide:ignored']);
});

test('a yes that ends in a signup is never asked again; a failed action is reported and counts as dismissed', async () => {
  const a = setup({ open: 'thing' }, { outcome: 'signedUp' });
  a.runner.tick(reader());
  await tick();
  a.hold.target.click();
  await tick();
  assert.ok(JSON.parse(a.storage.getItem('politepop')).signedUp);
  assert.deepEqual(a.log, ['show', 'hide:done']);

  const b = setup({ open: 'thing' }, { outcome: new Error('provider down') });
  b.runner.tick(reader());
  await tick();
  b.hold.target.click();
  await tick();
  assert.ok(b.seen.some(([n, d]) => n === 'error' && d.message === 'provider down'));
  assert.ok(JSON.parse(b.storage.getItem('politepop')).dismissed);
});

test('a visitor the store rules out is never shown, even when polite', async () => {
  const s = setup({ open: 'thing' }, { storage: memoryStorage({ politepop: JSON.stringify({ signedUp: Date.now() - 1000 }) }) });
  s.runner.tick(reader());
  await tick();
  assert.deepEqual(s.log, []);
});

test('the character warms up once, when an ask has met half its reading time, so the walk is ready before the notice and never costs readers who leave early', () => {
  let warmed = 0;
  const s = setup({ asks: { main: false, a: { open: 'thing' } } }, { onWarm: () => { warmed += 1; } });
  s.runner.tick(reader({ engagedSeconds: 14, paused: false }));
  assert.equal(warmed, 0, 'warmed before half of the 30 s reading time');
  s.runner.tick(reader({ engagedSeconds: 15, paused: false }));
  assert.equal(warmed, 1);
  s.runner.tick(reader({ engagedSeconds: 35 }));
  assert.equal(warmed, 1, 'warmed more than once');
});

test('an ask with no time part warms the character on the first tick', () => {
  let warmed = 0;
  const s = setup({ asks: { main: false, a: { open: 'thing', when: { event: 'pp-go' } } } }, { onWarm: () => { warmed += 1; } });
  s.runner.tick(reader({ engagedSeconds: 0 }));
  assert.equal(warmed, 1);
});

test('an unknown action is an error event, not a thrown error on the host page', async () => {
  const s = setup({ open: 'nope' });
  s.runner.tick(reader());
  await tick();
  assert.deepEqual(s.log, []);
  assert.ok(s.seen.some(([n, d]) => n === 'error' && /no action named "nope"/.test(d.message)));
});

test('a signup is stored before the character celebrates', async () => {
  const s = setup({ open: 'thing' }, { outcome: 'signedUp' });
  s.runner.tick(reader());
  await tick();
  s.hold.target.react = () => new Promise(() => {});
  s.hold.target.click();
  await tick(20);
  assert.ok(JSON.parse(s.storage.getItem('politepop')).signedUp);
});
