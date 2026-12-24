import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import jsdom from 'jsdom';
import { buildLibrary } from '../scripts/build.mjs';
import { previewConfig } from '../site/setup/state.js';
import { tick } from './helpers/dom.js';

const { JSDOM, requestInterceptor } = jsdom;

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const PAGE = read('setup/preview.html').replace(/<script src="[^"]+"><\/script>/, '');
const FRAME = read('site/setup/preview-frame.js');
const FAKE = `window.PolitePop = (function () {
  function P(config) { P.calls.push(JSON.parse(JSON.stringify(config, function (key, value) { return typeof value === 'function' ? '[function]' : value; }))); P.configs.push(config); }
  P.calls = []; P.configs = []; P.triggers = {}; P.handlers = {}; P.shown = 0;
  P.use = function (plugin) { Object.keys(plugin.triggers || {}).forEach(function (name) { P.triggers[name] = plugin.triggers[name]; }); return P; };
  P.on = function (name, handler) { P.handlers[name] = handler; };
  P.show = function () { P.shown++; };
  return P;
})();`;

function serve(files) {
  const asked = [];
  const interceptor = requestInterceptor(request => {
    asked.push(request.url);
    const body = files[new URL(request.url).pathname];
    return body === undefined ? new Response('', { status: 404 }) : new Response(body, { headers: { 'Content-Type': 'application/javascript' } });
  });
  return { asked, resources: { interceptors: [interceptor] } };
}

async function openFrame(hash, files = { '/dist/v2/polite-pop.min.js': FAKE }, { opaque = false } = {}) {
  const loader = serve(files);
  const dom = new JSDOM(PAGE, { url: `https://politepop.com/setup/preview.html${hash}`, runScripts: 'dangerously', resources: loader.resources, pretendToBeVisual: true });
  const win = dom.window;
  opened.push(win);
  if (opaque) Object.defineProperty(win, 'localStorage', { get() { throw new win.DOMException('The frame has no origin.', 'SecurityError'); } });
  const posts = [];
  win.postMessage = message => posts.push(JSON.parse(JSON.stringify(message)));
  win.eval(FRAME);
  const fromPage = (data, source = win) => {
    const event = new win.MessageEvent('message', { data });
    Object.defineProperty(event, 'source', { value: source });
    win.dispatchEvent(event);
  };
  for (let i = 0; i < 50 && !posts.some(p => /ready|failed/.test(p.type)); i++) await tick(10);
  return { win, posts, fromPage, loader };
}

const opened = [];
const plain = value => JSON.parse(JSON.stringify(value));
after(() => opened.forEach(win => win.close()));

const KIT = { signup: { provider: 'kit', formId: '1234567' }, open: 'signup' };

test('the preview frame loads only a release file from this site or the pinned release on cdn.politepop.com', async () => {
  const bad = [
    '?folder=https%3A%2F%2Fcdn.politepop.com%2Fevil%2F',
    '?folder=https%3A%2F%2Fcdn.politepop.com.evil.example%2Fpolite-pop-v2.0.0%2F',
    '?folder=http%3A%2F%2Fcdn.politepop.com%2Fpolite-pop-v2.0.0%2F',
    '?folder=%2F%2Fevil.example%2F',
    '?folder=https%3A%2F%2Fevil.example%2F',
    '?folder=%2Fdist%5Cv2%2F',
    '?folder=javascript%3Aalert(1)%2F',
    '?folder=%2Fdist%2Fv2',
    '',
    '#folder=%2Fdist%2Fv2%2F',
  ];
  for (const hash of bad) {
    const { win, posts, loader } = await openFrame(hash);
    assert.deepEqual(posts.map(p => p.type), ['politepop:preview-failed'], hash);
    assert.equal(win.document.querySelectorAll('script[src]').length, 0, hash);
    assert.deepEqual(loader.asked, [], hash);
    win.close();
  }
  const { win, posts, loader } = await openFrame('?folder=%2Fdist%2Fv2%2F', { '/dist/v2/polite-pop.min.js': FAKE });
  assert.deepEqual(posts.map(p => p.type), ['politepop:preview-ready']);
  assert.deepEqual(loader.asked, ['https://politepop.com/dist/v2/polite-pop.min.js']);
  win.close();
  const pinned = await openFrame('?folder=https%3A%2F%2Fcdn.politepop.com%2Fpolite-pop-v2.0.0%2F', { '/polite-pop-v2.0.0/polite-pop.min.js': FAKE });
  assert.deepEqual(pinned.posts.map(p => p.type), ['politepop:preview-ready']);
  assert.deepEqual(pinned.loader.asked, ['https://cdn.politepop.com/polite-pop-v2.0.0/polite-pop.min.js']);
  pinned.win.close();
});

test('the frame takes setups only from the page that holds it, and never runs the real provider', async () => {
  const { win, posts, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F');
  const P = win.PolitePop;
  const config = { ...previewConfig({ signup: { provider: 'kit', formId: '1234567', askName: true, button: 'Join' } }), pages: { include: ['/blog/**'] } };
  fromPage({ type: 'politepop:preview', config, action: 'show' }, {});
  assert.equal(P.calls.length, 0, 'a message from another window is ignored');
  assert.equal(P.shown, 0);
  fromPage({ type: 'politepop:preview', config, want: { seconds: 30 } });
  assert.equal(P.calls.length, 1);
  const ran = plain(P.calls[0]);
  assert.deepEqual(ran.signup, { provider: 'demo', askName: true, button: 'Join' });
  assert.equal(ran.when, 'preview');
  assert.equal(ran.waitDays, false);
  assert.equal(ran.pages, undefined);
  assert.ok(!JSON.stringify(P.calls).includes('1234567'));
  assert.equal(posts.at(-1).type, 'politepop:restarted');
  fromPage({ type: 'politepop:preview', action: 'show' });
  assert.equal(P.shown, 1);
});

test('a link or element open becomes a stand-in, so the preview never leaves or moves the page', async () => {
  const { win, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F');
  const P = win.PolitePop;
  for (const open of [{ link: { url: 'https://example.com' } }, { move: '#x' }, { reveal: '#x' }, { click: '#x' }]) {
    fromPage({ type: 'politepop:preview', config: { open } });
    const ran = P.configs.at(-1);
    assert.equal(typeof ran.open, 'function');
    const slot = win.document.createElement('div');
    let hide;
    const done = ran.open({ slot, onHide: fn => { hide = fn; } });
    assert.notEqual(slot.textContent.trim(), '');
    hide();
    assert.equal(await done, 'dismissed');
  }
});

test('reading carries across restarts, so changing a setting does not reset the meter', async () => {
  const { win, posts, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F');
  const P = win.PolitePop;
  fromPage({ type: 'politepop:preview', config: previewConfig({}), want: { seconds: 30 } });
  const first = P.triggers.preview().evaluate({ engagedSeconds: 12, paused: true });
  assert.equal(first.earned, false);
  P.handlers.progress({ parts: first.parts, earned: first.earned, polite: first.polite, attention: { paused: true } });
  assert.deepEqual(plain(posts.at(-1).carry), { seconds: 12 });
  fromPage({ type: 'politepop:preview', config: previewConfig({}), want: { seconds: 15 } });
  const second = P.triggers.preview().evaluate({ engagedSeconds: 4, paused: true });
  assert.deepEqual(plain(second.parts.map(p => [p.id, p.value, p.required])), [['time', 15, 15]]);
  assert.equal(second.polite, true);
});

test('the real library runs the preview setup in a frame with no storage, and shows the notice on demand with no errors', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pp-preview-'));
  try {
    await buildLibrary(dir);
    const { win, posts, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F', { '/dist/v2/polite-pop.min.js': readFileSync(join(dir, 'polite-pop.min.js')), '/dist/v2/characters/wave.min.js': readFileSync(join(dir, 'characters', 'wave.min.js')) }, { opaque: true });
    assert.throws(() => win.localStorage, /no origin/);
    assert.equal(typeof win.PolitePop, 'function');
    const shown = () => posts.filter(p => p.type === 'politepop:shown').length;
    const notices = () => [...win.document.querySelectorAll('polite-pop')].map(n => n.shadowRoot?.innerHTML ?? n.innerHTML);
    const showAndWait = async count => {
      fromPage({ type: 'politepop:preview', action: 'show' });
      for (let i = 0; i < 200 && shown() < count; i++) await tick(10);
    };
    fromPage({ type: 'politepop:preview', config: previewConfig({ ...KIT, character: 'wave', text: 'Preview words' }), want: { seconds: 30 } });
    await tick(20);
    await showAndWait(1);    assert.equal(shown(), 1);
    assert.equal(notices().length, 1);
    assert.match(notices()[0], /Preview words/);
    fromPage({ type: 'politepop:preview', config: previewConfig({ ...KIT, character: 'wave', text: 'Second words' }) });
    await tick(20);
    await showAndWait(2);
    assert.equal(notices().length, 1, 'a new setup replaces the notice, never adds a second one');
    assert.match(notices()[0], /Second words/);
    assert.deepEqual(posts.filter(p => p.type === 'politepop:error'), []);
    win.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the preview page turns dark when Setup asks, so the notice picks its dark colours from the page', async () => {
  const { win, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F');
  fromPage({ type: 'politepop:preview', config: KIT, scheme: 'dark' });
  assert.equal(win.document.documentElement.getAttribute('data-scheme'), 'dark');
  assert.equal(win.getComputedStyle(win.document.body).backgroundColor, 'rgb(22, 26, 33)');
  fromPage({ type: 'politepop:preview', config: KIT, scheme: 'light' });
  assert.equal(win.document.documentElement.getAttribute('data-scheme'), 'light');
  win.close();
});

test('pasted embed code runs only inside the preview, which moves it into the card and never lets its form submit', async () => {
  const { win, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F');
  const P = win.PolitePop;
  const embed = '<form action="https://example.com/subscribe" method="post"><input type="email" name="email"><button>Join</button></form><script>window.embedRan = true; document.currentScript.previousElementSibling.addEventListener("submit", function () { window.embedSent = true; });</script>';
  fromPage({ type: 'politepop:preview', config: { open: { move: '#politepop-form' } }, embed });
  const box = win.document.getElementById('politepop-form');
  assert.ok(box, 'the embed code is placed in the preview page');
  assert.equal(box.hidden, true, 'hidden until yes moves it into the card');
  assert.deepEqual(plain(P.calls.at(-1).open), { move: '#politepop-form' }, 'the real move runs, so the writer sees their form in the card');
  assert.equal(win.embedRan, true, 'the embed\'s own script runs, as it would on their site');
  const submit = new win.Event('submit', { bubbles: true, cancelable: true });
  box.querySelector('form').dispatchEvent(submit);
  assert.equal(submit.defaultPrevented, true, 'the form never leaves the preview');
  assert.equal(win.embedSent, undefined, 'the embed\'s own submit handler never sees it');
  assert.notEqual(box.querySelector('[data-preview-sent]').textContent.trim(), '');
  fromPage({ type: 'politepop:preview', config: { open: { move: '#politepop-form' } }, embed: '' });
  assert.equal(win.document.getElementById('politepop-form'), null, 'clearing the paste clears the preview');
  const ran = P.configs.at(-1);
  assert.equal(typeof ran.open, 'function', 'with no embed code the card says where to paste it');
  const slot = win.document.createElement('div');
  ran.open({ slot, onHide() {} });
  assert.match(slot.textContent, /step 4/);
});

test('stage mode marks html[data-stage], turns off auto-leave, and replays the entrance cleanly', async () => {
  const { win, fromPage } = await openFrame('?stage=1&folder=%2Fdist%2Fv2%2F');
  const P = win.PolitePop;
  assert.equal(win.document.documentElement.hasAttribute('data-stage'), true);
  fromPage({ type: 'politepop:preview', config: previewConfig({ character: 'cat', text: 'Stage demo' }), action: 'replay' });
  assert.equal(P.calls.length, 1);
  assert.equal(P.calls[0].notice?.leaveAfter, 0);
  assert.equal(P.shown, 1);
  fromPage({ type: 'politepop:preview', action: 'replay' });
  assert.equal(P.calls.length, 2, 'replay without a new config restarts the session');
  assert.equal(P.shown, 2, 'and shows the notice again');
});
