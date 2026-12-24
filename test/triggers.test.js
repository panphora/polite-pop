import test from 'node:test';
import assert from 'node:assert/strict';
import * as triggers from '../src/triggers/index.js';
import { makeWindow } from './helpers/dom.js';

const reader = (overrides = {}) => ({ engagedSeconds: 25, readPct: 60, depthPct: 60, paused: true, ...overrides });

function ctxFor(win, extra = {}) {
  const ctx = { win, doc: win.document, now: () => ctx.t, t: 0, isPhone: () => false, ...extra };
  ctx.makeTrigger = spec => {
    const [name] = Object.keys(spec);
    return triggers[name](spec[name], ctx);
  };
  return ctx;
}

test('reading is earned by reading time alone, at any depth; an old config that sets read or depth still gets it', () => {
  const t = triggers.reading();
  const nowhere = reader({ engagedSeconds: 30, readPct: 0, depthPct: 0 });
  assert.deepEqual(t.evaluate(nowhere).parts.map(part => part.id), ['time']);
  assert.equal(t.evaluate(nowhere).polite, true);
  assert.equal(t.evaluate(reader({ engagedSeconds: 29.9, readPct: 100, depthPct: 100 })).earned, false);
  assert.equal(triggers.reading({ read: 50 }).evaluate(reader({ engagedSeconds: 30, readPct: 40 })).earned, false);
  assert.equal(triggers.reading({ depth: 50 }).evaluate(reader({ engagedSeconds: 30, depthPct: 40 })).earned, false);
});

const leave = (win, clientY = 5) => win.document.dispatchEvent(new win.MouseEvent('mouseout', { clientY, relatedTarget: null }));

test('leaving is polite only at the moment the pointer leaves through the top, after engaged time', () => {
  const win = makeWindow();
  const ctx = ctxFor(win);
  const t = triggers.leaving({ seconds: 10 }, ctx);
  leave(win);
  assert.equal(t.evaluate(reader({ engagedSeconds: 5 })).polite, false, 'not before the engaged seconds');
  ctx.t = 1000;
  assert.equal(t.evaluate(reader()).polite, true);
  ctx.t = 3000;
  assert.equal(t.evaluate(reader()).polite, false, 'an old exit does not fire later');
  leave(win, 300);
  assert.equal(t.evaluate(reader()).polite, false, 'leaving through the middle of the window is not leaving');
  t.stop();
});

test('leaving never fires on phones', () => {
  const win = makeWindow();
  const ctx = ctxFor(win, { isPhone: () => true });
  const t = triggers.leaving({}, ctx);
  leave(win);
  assert.equal(t.evaluate(reader()).earned, false);
});

test('reached needs the element in view, and with seconds, engaged time while in view', () => {
  const win = makeWindow({ html: '<!doctype html><body><p id=end></p></body>' });
  let callback;
  win.IntersectionObserver = class { constructor(fn) { callback = fn; } observe() {} disconnect() {} };
  const t = triggers.reached({ selector: '#end', seconds: 3 }, ctxFor(win));
  assert.equal(t.evaluate(reader({ engagedSeconds: 10 })).earned, false);
  callback([{ isIntersecting: true, intersectionRatio: 0.8, boundingClientRect: { height: 0 }, intersectionRect: { height: 0 }, rootBounds: { height: 800 } }]);
  t.evaluate(reader({ engagedSeconds: 10 }));
  assert.equal(t.evaluate(reader({ engagedSeconds: 12 })).earned, false);
  assert.equal(t.evaluate(reader({ engagedSeconds: 13.5 })).polite, true);
});

test('event fires on a document event; all and any combine', () => {
  const win = makeWindow();
  const ctx = ctxFor(win);
  const both = triggers.all([{ reading: { seconds: 20, read: 0 } }, { event: 'quiz-done' }], ctx);
  const either = triggers.any([{ reading: { seconds: 20, read: 0 } }, { event: 'quiz-done' }], ctx);
  assert.equal(both.evaluate(reader()).polite, false);
  assert.equal(either.evaluate(reader()).polite, true);
  win.document.dispatchEvent(new win.Event('quiz-done'));
  assert.equal(both.evaluate(reader()).polite, true);
  assert.equal(both.evaluate(reader({ engagedSeconds: 3 })).polite, false);
});
