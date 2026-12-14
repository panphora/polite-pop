import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { character, STILL_COLORS } from '../src/characters/rig.js';
import { notice } from '../src/targets/notice.js';
import { NOTICE_CSS } from '../src/targets/notice-css.js';
import { readColors } from '../src/core/colors.js';
import { buildLibrary, buildCharacters } from '../scripts/build.mjs';
import { makeWindow, ready, tick } from './helpers/dom.js';

const drawn = [];
const probe = character({
  id: 'probe',
  name: 'Probe',
  seat: 'beside',
  box: { width: 40, height: 40, ground: 40 },
  draw(f, colors) {
    drawn.push({ ...f });
    return `<circle cx="20" cy="${(30 - 10 * f.rest).toFixed(1)}" r="${(8 + 2 * f.wave).toFixed(1)}" fill="${colors.ink}"/>`;
  },
});

const files = readdirSync(new URL('../src/characters/', import.meta.url)).filter(file => file.endsWith('.js') && !['rig.js', 'sprite.js'].includes(file));
const builtIn = await Promise.all(files.map(async file => (await import(`../src/characters/${file}`)).default));
const walker = (await import('./fixtures/sprite/walker.js')).default;
const modules = [...builtIn, probe, walker];
const METHODS = ['enter', 'idle', 'wave', 'attention', 'rest', 'react', 'exit', 'setColors', 'destroy'];
const shapes = markup => [...markup.matchAll(/\s(d|cx|cy|r|rx|ry|points|x|y|href)="([^"]*)"/g)].map(([, name, value]) => `${name}=${value}`).join(' ');

function asBrowser(win) {
  const saved = { requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame, document: globalThis.document, window: globalThis.window };
  globalThis.requestAnimationFrame = (...args) => win.requestAnimationFrame(...args);
  globalThis.cancelAnimationFrame = (...args) => win.cancelAnimationFrame(...args);
  globalThis.document = win.document;
  globalThis.window = win;
  return () => Object.assign(globalThis, saved);
}

function instrument(win) {
  const live = { frames: new Set(), timers: new Set(), requested: 0 };
  const raf = win.requestAnimationFrame.bind(win);
  const caf = win.cancelAnimationFrame.bind(win);
  const st = win.setTimeout.bind(win);
  const ct = win.clearTimeout.bind(win);
  win.requestAnimationFrame = fn => {
    live.requested += 1;
    const id = raf(now => {
      live.frames.delete(id);
      fn(now);
    });
    live.frames.add(id);
    return id;
  };
  win.cancelAnimationFrame = id => {
    live.frames.delete(id);
    caf(id);
  };
  win.setTimeout = (fn, ms) => {
    const id = st(() => {
      live.timers.delete(id);
      fn();
    }, ms);
    live.timers.add(id);
    return id;
  };
  win.clearTimeout = id => {
    live.timers.delete(id);
    ct(id);
  };
  return live;
}

const settlesWithin = (promise, ms) => Promise.race([Promise.resolve(promise).then(() => true), tick(ms).then(() => false)]);

for (const module of modules) {
  test(`${module.id}: the module has the slot's shape (a missing field breaks the configurator and the gallery)`, () => {
    assert.equal(typeof module.id, 'string');
    assert.equal(typeof module.name, 'string');
    assert.equal(module.api, 1);
    for (const key of ['width', 'height', 'ground']) assert.ok(module.box[key] > 0, `box.${key}`);
    assert.ok(module.box.ground <= module.box.height);
    assert.ok(['on-top', 'beside', 'corner', 'walk'].includes(module.seat), `seat ${module.seat}`);
    assert.equal(typeof module.still, 'function');
    assert.equal(typeof module.mount, 'function');
  });

  test(`${module.id}: still() is complete markup a strict page policy allows, and rest differs from idle`, () => {
    for (const state of ['idle', 'rest']) {
      const markup = module.still(state);
      assert.match(markup, /^<(svg|img)\b/, `${state} starts with <svg or <img`);
      assert.doesNotMatch(markup, /\sstyle\s*=/i, 'style attributes are blocked by style-src policies');
      assert.doesNotMatch(markup, /\sid\s*=|url\(#/i, 'ids collide when the gallery shows many copies in one document');
      assert.doesNotMatch(markup, /<script|\son[a-z]+\s*=/i);
    }
    assert.notEqual(module.still('idle'), module.still('rest'), 'a rest pose that looks like idle never shows the visitor it gave up');
  });

  test(`${module.id}: with reduced motion, mount draws still('idle') and every method resolves at once`, async t => {
    const after = fn => t.after(fn);
    const win = makeWindow();
    const restore = asBrowser(win);
    after(restore);
    const host = win.document.createElement('div');
    win.document.body.append(host);
    const colors = readColors(win);
    const c = module.mount(host, { height: 72, side: 'left', reducedMotion: true, colors });
    const tall = Number(host.firstElementChild?.getAttribute('height'));
    assert.ok(tall > 0 && tall <= 72, `the drawing sets its own height, at most ctx.height (got ${tall}): the notice does not size it`);
    const parsed = win.document.createElement('div');
    parsed.innerHTML = module.still('idle', colors);
    assert.ok(shapes(parsed.innerHTML).length > 0, 'the still draws shapes');
    assert.equal(shapes(host.innerHTML), shapes(parsed.innerHTML), 'reduced motion shows the idle pose');
    for (const name of METHODS) assert.equal(typeof c[name], 'function', name);
    c.idle();
    c.attention(true);
    c.lookAt?.(0.5);
    c.setColors(colors);
    for (const call of [() => c.enter(), () => c.wave(), () => c.rest(), () => c.react('yes'), () => c.react('no'), () => c.react('success'), () => c.react('error'), () => c.exit()]) {
      assert.equal(await settlesWithin(call(), 20), true, `${call} must resolve at once under reduced motion`);
    }
    assert.doesNotMatch(host.innerHTML, /\sstyle\s*=/i);
    c.destroy();
    assert.equal(host.innerHTML, '');
  });

  test(`${module.id}: destroy() stops every timer and animation frame (a leftover loop burns battery on every page)`, async t => {
    const after = fn => t.after(fn);
    const win = makeWindow({ reducedMotion: false });
    const live = instrument(win);
    const restore = asBrowser(win);
    after(restore);
    const host = win.document.createElement('div');
    win.document.body.append(host);
    const c = module.mount(host, { height: 90, side: 'left', reducedMotion: false, colors: readColors(win) });
    c.enter();
    c.idle();
    c.wave();
    c.rest();
    c.lookAt?.(-0.5);
    c.react('error');
    await tick(600);
    c.destroy();
    const asked = live.requested;
    await tick(150);
    assert.equal(live.frames.size, 0, 'animation frames still pending after destroy');
    assert.equal(live.timers.size, 0, 'timers still pending after destroy');
    assert.equal(live.requested, asked, 'a new frame was requested after destroy');
    assert.equal(host.innerHTML, '');
  });
}

test('rig: the character starts below the card edge, rises on enter() and sinks on exit()', async () => {
  const win = makeWindow({ reducedMotion: false });
  const host = win.document.createElement('div');
  win.document.body.append(host);
  const c = probe.mount(host, { height: 60, side: 'left', reducedMotion: false, colors: STILL_COLORS });
  const lift = () => host.querySelector('g').getAttribute('transform');
  assert.equal(lift(), 'translate(0 42.00)', 'hidden behind the card edge before enter');
  await c.enter();
  assert.equal(lift(), 'translate(0 0.00)', 'seated on the edge after enter');
  await c.exit();
  assert.equal(lift(), 'translate(0 42.00)', 'gone behind the edge after exit');
  c.destroy();
});

test('rig: rest() settles fully, attention(true) wakes a resting character, wave() goes up and comes back', async () => {
  const win = makeWindow({ reducedMotion: false });
  const host = win.document.createElement('div');
  win.document.body.append(host);
  const c = probe.mount(host, { height: 60, side: 'left', reducedMotion: false, colors: STILL_COLORS });
  await c.enter();
  drawn.length = 0;
  await c.rest();
  assert.equal(drawn.at(-1).rest, 1, 'the last frame drawn is the full rest pose');
  assert.ok(drawn.some(f => f.rest > 0.2 && f.rest < 0.8), 'rest is tweened, not a jump');
  c.attention(true);
  await tick(800);
  assert.equal(drawn.at(-1).rest, 0, 'a resting character wakes when the visitor arrives');
  drawn.length = 0;
  await c.wave();
  assert.ok(Math.max(...drawn.map(f => f.wave)) > 0.99, 'the wave reaches its peak');
  assert.equal(drawn.at(-1).wave, 0, 'the wave ends back at rest');
  c.destroy();
});

test('rig: destroy() in the middle of a wave settles the wave, so nothing awaiting it hangs', async () => {
  const win = makeWindow({ reducedMotion: false });
  const host = win.document.createElement('div');
  win.document.body.append(host);
  const c = probe.mount(host, { height: 60, side: 'left', reducedMotion: false, colors: STILL_COLORS });
  const waving = c.wave();
  await tick(550);
  c.destroy();
  assert.equal(await settlesWithin(waving, 50), true);
});

test('rig: setColors() redraws with the new colours, and still() takes colours for the gallery', async () => {
  const win = makeWindow();
  const host = win.document.createElement('div');
  win.document.body.append(host);
  const c = probe.mount(host, { height: 60, side: 'left', reducedMotion: true, colors: STILL_COLORS });
  assert.match(host.innerHTML, /fill="#1D1F24"/);
  c.setColors({ ink: '#ECE9E2', scheme: 'dark' });
  assert.match(host.innerHTML, /fill="#ECE9E2"/, 'a theme switch must not leave a dark character on a dark page');
  assert.match(probe.still('idle', { ...STILL_COLORS, ink: '#ECE9E2' }), /fill="#ECE9E2"/);
  c.destroy();
});

test('the notice carries the character seat, and seat rules never override the phone layout', async () => {
  const win = makeWindow();
  const ctx = { win, doc: win.document, isPhone: () => false, reducedMotion: true, character: probe, colors: readColors(win), hasAction: true, emit() {} };
  const n = notice({}, ctx);
  await n.show();
  assert.equal(n.host.dataset.seat, 'beside');
  assert.match(n.root.querySelector('.figure').innerHTML, /aria-label="Probe"/);
  await n.hide();
  for (const seat of ['beside', 'corner']) assert.match(NOTICE_CSS, new RegExp(`:host\\(\\[data-seat="${seat}"\\]:not\\(\\[data-phone\\]\\)\\) \\.figure`), `${seat} rule exists and skips phones`);
  assert.match(NOTICE_CSS, /:host\(\[data-phone\]\) \.figure \{ left: 10px; right: auto; bottom: 10px; max-width: 60px; \}/, 'on phones the character sits inside the card at its left, whatever the side, and never wider than the space beside the text');
  assert.match(NOTICE_CSS, /:host\(\[data-phone\]\) \.figure > \* \{ max-width: 100%; height: auto; \}/);
});

test('each character gets its own bundle: under budget, true integrity hash, and its character is the default', async () => {
  const outdir = mkdtempSync(join(tmpdir(), 'pp-chars-'));
  try {
    const core = await buildLibrary(outdir);
    const built = await buildCharacters(outdir, { dir: 'test/fixtures/characters', coreGzip: core.gzip });
    assert.deepEqual(built.map(c => c.id), ['dot']);
    const [dot] = built;
    assert.equal(dot.kind, 'vector');
    assert.ok(dot.extra > 0 && dot.extra <= dot.budget, `dot adds ${dot.extra} bytes`);
    const bytes = readFileSync(join(outdir, dot.file));
    const integrity = JSON.parse(readFileSync(join(outdir, 'integrity.json'), 'utf8'));
    assert.equal(integrity[dot.file], `sha384-${createHash('sha384').update(bytes).digest('base64')}`);
    assert.ok(integrity['polite-pop.min.js'], 'the core hash is kept');

    const dom = new JSDOM('<!doctype html><body><article><p>x</p></article></body>', { runScripts: 'outside-only', url: 'https://example.com/', pretendToBeVisual: true });
    await ready(dom.window);
    dom.window.politePopConfig = { text: 'Hi' };
    dom.window.eval(bytes.toString('utf8'));
    assert.equal(await dom.window.PolitePop.show(), true);
    const host = dom.window.document.querySelector('polite-pop');
    assert.equal(host.dataset.seat, 'beside');
    assert.match(host.shadowRoot.querySelector('.figure').innerHTML, /aria-label="Dot"/, 'a page that loads the dot bundle gets the dot, not the wave');
    assert.equal(dom.window.politePopConfig.character, undefined, "the page's own config is left as written");
    dom.window.PolitePop.destroy();
    dom.window.PolitePop({ text: 'Again' });
    assert.equal(await dom.window.PolitePop.show(), true);
    assert.match(dom.window.document.querySelector('polite-pop').shadowRoot.querySelector('.figure').innerHTML, /aria-label="Dot"/, 'a page that starts Polite Pop itself also gets the bundle character');
    dom.window.PolitePop.destroy();
  } finally {
    rmSync(outdir, { recursive: true, force: true });
  }
});
