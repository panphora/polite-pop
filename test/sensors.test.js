import test from 'node:test';
import assert from 'node:assert/strict';
import { createAttention } from '../src/core/attention.js';
import { browserEnv, listen, findContent } from '../src/core/sensors.js';
import { makeWindow } from './helpers/dom.js';

test('a scroll on the page or inside a scrolling box counts as a sign of life (v1 registered undefined as its listener)', () => {
  const win = makeWindow();
  const env = browserEnv(win);
  let t = 0;
  const engine = createAttention({ ...env, now: () => t });
  const stop = listen(win, engine, () => {}, 60_000);
  t = 6000;
  assert.equal(engine.state().present, false, 'after the 5 s grace with no input nobody is present');
  win.document.dispatchEvent(new win.Event('scroll'));
  assert.equal(engine.state().present, true);
  t = 40_000;
  assert.equal(engine.state().present, false, 'nobody is present 34 s after the last input');
  win.document.querySelector('article').dispatchEvent(new win.Event('scroll'));
  assert.equal(engine.state().present, true, 'a scroll inside a scrolling box does not bubble, so only a capture listener hears it');
  stop();
  t = 80_000;
  win.document.dispatchEvent(new win.Event('keydown'));
  assert.equal(engine.state().present, false, 'listeners are removed by stop()');
});

test('an open dialog is busy, a hidden aria-modal is not, a shown one is', () => {
  const win = makeWindow({ html: '<!doctype html><body><div id=m aria-modal="true"></div><dialog id=d></dialog></body>' });
  const env = browserEnv(win);
  assert.equal(env.busy(), false, 'a closed modal left in the page with aria-modal must not block forever');
  const m = win.document.getElementById('m');
  m.getClientRects = () => [{ width: 10, height: 10 }];
  assert.equal(env.busy(), true);
  m.getClientRects = () => [];
  win.document.getElementById('d').setAttribute('open', '');
  assert.equal(env.busy(), true);
});

test('quietWhile waits while a cookie banner is on screen', () => {
  const win = makeWindow({ html: '<!doctype html><body><div class=cookie></div></body>' });
  const env = browserEnv(win, { quietWhile: '.cookie' });
  const banner = win.document.querySelector('.cookie');
  banner.getClientRects = () => [{ width: 10, height: 10 }];
  assert.equal(env.busy(), true);
  banner.getClientRects = () => [];
  assert.equal(env.busy(), false);
});

test('content is the marked element, then article, then main, then body', () => {
  const win = makeWindow({ html: '<!doctype html><body><main><article id=a></article><section data-polite-content id=s></section></main></body>' });
  assert.equal(findContent(win.document).id, 's');
  win.document.getElementById('s').remove();
  assert.equal(findContent(win.document).id, 'a');
  assert.equal(findContent(win.document, 'page'), win.document.documentElement);
});

test('a focused slider, checkbox or radio is not a field the reader is typing in; a text box is', () => {
  const win = makeWindow({ html: '<!doctype html><body><input id=r type=range><input id=c type=checkbox><input id=t type=text></body>' });
  const env = browserEnv(win);
  win.document.getElementById('r').focus();
  assert.equal(env.busy(), false, 'a slider the reader drags is not typing');
  win.document.getElementById('c').focus();
  assert.equal(env.busy(), false, 'a checkbox is not typing');
  win.document.getElementById('t').focus();
  assert.equal(env.busy(), true, 'a text box is typing');
});
