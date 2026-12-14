import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import jsdom from 'jsdom';
import { buildLibrary } from '../scripts/build.mjs';
import { previewConfig, freshModel } from '../site/configurator/state.js';
import { tick } from './helpers/dom.js';

const { JSDOM, requestInterceptor } = jsdom;

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const PAGE = read('configurator/preview.html').replace(/<script src="[^"]+"><\/script>/, '');
const FRAME = read('site/configurator/preview-frame.js');
const FAKE = `window.PolitePop = (function () {
  function P(config) { P.calls.push(JSON.parse(JSON.stringify(config, function (key, value) { return typeof value === 'function' ? '[function]' : value; }))); P.configs.push(config); }
  P.calls = []; P.configs = []; P.triggers = {}; P.handlers = {}; P.shown = 0;
  P.trigger = function (name, factory) { P.triggers[name] = factory; };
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
  const dom = new JSDOM(PAGE, { url: `https://politepop.com/configurator/preview.html${hash}`, runScripts: 'dangerously', resources: loader.resources, pretendToBeVisual: true });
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

const kitModel = { ...freshModel(), signup: { provider: 'kit', formId: '1234567' }, opens: 'signup' };

test('the preview frame loads only a release file from this site', async () => {
  const bad = [
    '?folder=%2F%2Fevil.example%2F&bundle=polite-pop.min.js',
    '?folder=https%3A%2F%2Fevil.example%2F&bundle=polite-pop.min.js',
    '?folder=%2Fdist%2Fv2%2F&bundle=..%2Fevil.js',
    '?folder=%2Fdist%2Fv2%2F&bundle=evil.js',
    '?folder=%2Fdist%5Cv2%2F&bundle=polite-pop.min.js',
    '?folder=javascript%3Aalert(1)%2F&bundle=polite-pop.min.js',
    '',
    '#folder=%2Fdist%2Fv2%2F&bundle=polite-pop.min.js',
  ];
  for (const hash of bad) {
    const { win, posts, loader } = await openFrame(hash);
    assert.deepEqual(posts.map(p => p.type), ['politepop:preview-failed'], hash);
    assert.equal(win.document.querySelectorAll('script[src]').length, 0, hash);
    assert.deepEqual(loader.asked, [], hash);
    win.close();
  }
  const { win, posts, loader } = await openFrame('?folder=%2Fdist%2Fv2%2F&bundle=polite-pop.cat.min.js', { '/dist/v2/polite-pop.cat.min.js': FAKE });
  assert.deepEqual(posts.map(p => p.type), ['politepop:preview-ready']);
  assert.deepEqual(loader.asked, ['https://politepop.com/dist/v2/polite-pop.cat.min.js']);
  win.close();
});

test('the frame takes setups only from the page that holds it, and never runs the real provider', async () => {
  const { win, posts, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F&bundle=polite-pop.min.js');
  const P = win.PolitePop;
  const config = { ...previewConfig(kitModel), signup: { provider: 'kit', formId: '1234567', fields: ['email', 'name'], button: 'Join' }, pages: { include: ['/blog/**'] } };
  fromPage({ type: 'politepop:preview', config, action: 'show' }, {});
  assert.equal(P.calls.length, 0, 'a message from another window is ignored');
  assert.equal(P.shown, 0);
  fromPage({ type: 'politepop:preview', config, want: { seconds: 20, read: 50 } });
  assert.equal(P.calls.length, 1);
  const ran = plain(P.calls[0]);
  assert.deepEqual(ran.signup, { provider: 'demo', fields: ['email', 'name'], button: 'Join' });
  assert.equal(ran.asks[0].when, 'preview');
  assert.equal(ran.frequency, false);
  assert.equal(ran.pages, undefined);
  assert.ok(!JSON.stringify(P.calls).includes('1234567'));
  assert.equal(posts.at(-1).type, 'politepop:restarted');
  fromPage({ type: 'politepop:preview', action: 'show' });
  assert.equal(P.shown, 1);
});

test('a link or element open becomes a stand-in, so the preview never leaves or moves the page', async () => {
  const { win, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F&bundle=polite-pop.min.js');
  const P = win.PolitePop;
  for (const open of [{ link: { url: 'https://example.com' } }, { element: { selector: '#x', move: true } }]) {
    fromPage({ type: 'politepop:preview', config: { asks: [{ when: { reading: {} }, open }] } });
    const ask = P.configs.at(-1).asks[0];
    assert.equal(typeof ask.open.callback, 'function');
    const slot = win.document.createElement('div');
    let hide;
    const done = ask.open.callback({ slot, onHide: fn => { hide = fn; } });
    assert.notEqual(slot.textContent.trim(), '');
    hide();
    assert.equal(await done, 'cancelled');
  }
});

test('reading carries across restarts, so changing a setting does not reset the meter', async () => {
  const { win, posts, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F&bundle=polite-pop.min.js');
  const P = win.PolitePop;
  const slices = n => Array.from({ length: 10 }, (_, i) => i < n);
  fromPage({ type: 'politepop:preview', config: previewConfig(freshModel()), want: { seconds: 20, read: 50 } });
  const first = P.triggers.preview().evaluate({ engagedSeconds: 12, slices: slices(3), paused: true });
  assert.equal(first.earned, false);
  P.handlers.progress({ parts: first.parts, earned: first.earned, polite: first.polite, attention: { paused: true } });
  assert.deepEqual(plain(posts.at(-1).carry), { seconds: 12, slices: slices(3) });
  fromPage({ type: 'politepop:preview', config: previewConfig(freshModel()), want: { seconds: 15, read: 30 } });
  const second = P.triggers.preview().evaluate({ engagedSeconds: 4, slices: slices(0), paused: true });
  assert.deepEqual(plain(second.parts.map(p => [p.id, p.value, p.required])), [['time', 15, 15], ['read', 30, 30]]);
  assert.equal(second.polite, true);
});

test('the real library runs the preview setup in a frame with no storage, and shows the notice on demand with no errors', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pp-preview-'));
  try {
    await buildLibrary(dir);
    const { win, posts, fromPage } = await openFrame('?folder=%2Fdist%2Fv2%2F&bundle=polite-pop.min.js', { '/dist/v2/polite-pop.min.js': readFileSync(join(dir, 'polite-pop.min.js')) }, { opaque: true });
    assert.throws(() => win.localStorage, /no origin/);
    assert.equal(typeof win.PolitePop, 'function');
    const shown = () => posts.filter(p => p.type === 'politepop:shown').length;
    const notices = () => [...win.document.querySelectorAll('polite-pop')].map(n => n.shadowRoot?.innerHTML ?? n.innerHTML);
    const showAndWait = async count => {
      fromPage({ type: 'politepop:preview', action: 'show' });
      for (let i = 0; i < 50 && shown() < count; i++) await tick(10);
    };
    fromPage({ type: 'politepop:preview', config: previewConfig({ ...kitModel, character: 'wave', text: 'Preview words' }), want: { seconds: 20, read: 50 } });
    await tick(20);
    await showAndWait(1);
    assert.equal(shown(), 1);
    assert.equal(notices().length, 1);
    assert.match(notices()[0], /Preview words/);
    fromPage({ type: 'politepop:preview', config: previewConfig({ ...kitModel, character: 'wave', text: 'Second words' }) });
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
