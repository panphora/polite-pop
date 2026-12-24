import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM, requestInterceptor } from 'jsdom';
import { buildLibrary, VIDEO_BUDGET, WORKER_SOURCE, workerModule } from '../scripts/build.mjs';
import { ready } from './helpers/dom.js';

test('the build makes a classic script under the size budget that starts from window.politePopConfig, with true integrity hashes', async () => {
  const outdir = mkdtempSync(join(tmpdir(), 'pp-build-'));
  try {
    const result = await buildLibrary(outdir);
    assert.ok(result.gzip <= result.budget, `${result.gzip} bytes gzipped is over ${result.budget}`);
    const code = readFileSync(join(outdir, 'polite-pop.min.js'), 'utf8');
    assert.match(code, /^\/\*! Polite Pop v/);
    const hash = `sha384-${createHash('sha384').update(readFileSync(join(outdir, 'polite-pop.min.js'))).digest('base64')}`;
    assert.equal(JSON.parse(readFileSync(join(outdir, 'integrity.json'), 'utf8'))['polite-pop.min.js'], hash);

    const dom = new JSDOM('<!doctype html><body><article><p>x</p></article></body>', { runScripts: 'outside-only', url: 'https://example.com/', pretendToBeVisual: true });
    await ready(dom.window);
    dom.window.politePopConfig = { text: 'From config' };
    dom.window.eval(code);
    assert.equal(typeof dom.window.PolitePop, 'function');
    assert.equal(await dom.window.PolitePop.show(), true);
    assert.match(dom.window.document.querySelector('polite-pop').shadowRoot.textContent, /From config/);
    dom.window.PolitePop.destroy();
  } finally {
    rmSync(outdir, { recursive: true, force: true });
  }
});

const sri = bytes => `sha384-${createHash('sha384').update(bytes).digest('base64')}`;

test('each walking character ships its video beside its picture, under the video budget, with the integrity hash of the copied file', async () => {
  const outdir = mkdtempSync(join(tmpdir(), 'pp-build-'));
  try {
    const result = await buildLibrary(outdir);
    const integrity = JSON.parse(readFileSync(join(outdir, 'integrity.json'), 'utf8'));
    const walkers = result.characters.filter(c => c.kind === 'sprite');
    assert.deepEqual(walkers.map(c => c.id), ['cat', 'dog', 'hedgehog', 'robin', 'slug', 'wave']);
    for (const c of walkers) {
      const bytes = readFileSync(join(outdir, 'characters', `${c.id}.avc`));
      assert.ok(bytes.length <= VIDEO_BUDGET, `characters/${c.id}.avc is ${bytes.length} bytes (budget ${VIDEO_BUDGET})`);
      assert.equal(integrity[`characters/${c.id}.avc`], sri(bytes));
      assert.ok(c.gzip <= c.budget, `${c.file} is ${c.gzip} bytes gzipped (sprite budget ${c.budget})`);
    }
  } finally {
    rmSync(outdir, { recursive: true, force: true });
  }
});

test('the worker source inlined in src/video/worker-source.js is the current build of src/video/worker.js (run node scripts/build.mjs after editing the worker)', async () => {
  assert.equal(readFileSync(WORKER_SOURCE, 'utf8'), await workerModule());
});

async function page(outdir, { swap = {} } = {}) {
  const asked = [];
  const interceptor = requestInterceptor((request, { element }) => {
    const path = new URL(request.url).pathname.slice('/v2/'.length);
    const bytes = swap[path] ?? readFileSync(join(outdir, path));
    asked.push({ path, integrity: element?.integrity || '', crossOrigin: element?.crossOrigin ?? null });
    if (element?.integrity && element.integrity !== sri(bytes)) return new Response('', { status: 599 });
    return new Response(bytes, { headers: { 'content-type': 'text/javascript' } });
  });
  const dom = new JSDOM('<!doctype html><html><head></head><body><article><p>x</p></article></body></html>', { url: 'https://blog.example/post/', runScripts: 'dangerously', pretendToBeVisual: true, resources: { interceptors: [interceptor] } });
  const win = dom.window;
  const warned = [];
  win.console.warn = message => warned.push(String(message));
  win.politePopConfig = { text: 'From config', character: 'dot' };
  const script = win.document.createElement('script');
  script.src = 'https://cdn.example/v2/polite-pop.min.js';
  await new Promise((resolve, reject) => { script.onload = resolve; script.onerror = reject; win.document.head.append(script); });
  assert.equal(await win.PolitePop.show(), true);
  const host = win.document.querySelector('polite-pop');
  const result = { asked, warned, seat: host.dataset.seat ?? null, text: host.shadowRoot.textContent };
  win.PolitePop.destroy();
  win.close();
  return result;
}

test('one script: the core loads a character from its own folder, with the integrity hash it was built with', async () => {
  const outdir = mkdtempSync(join(tmpdir(), 'pp-build-'));
  try {
    const result = await buildLibrary(outdir, { dir: 'test/fixtures/characters' });
    assert.ok(result.gzip <= result.budget, `${result.gzip} bytes gzipped is over ${result.budget}`);
    const integrity = JSON.parse(readFileSync(join(outdir, 'integrity.json'), 'utf8'));
    for (const file of ['polite-pop.min.js', 'characters/dot.min.js']) assert.equal(integrity[file], sri(readFileSync(join(outdir, file))), file);

    const good = await page(outdir);
    assert.match(good.text, /From config/);
    assert.equal(good.seat, 'beside', 'the dot character mounted');
    assert.deepEqual(good.asked[1], { path: 'characters/dot.min.js', integrity: integrity['characters/dot.min.js'], crossOrigin: 'anonymous' });
    assert.deepEqual(good.warned, []);

    const tampered = readFileSync(join(outdir, 'characters/dot.min.js'), 'utf8').replace('Dot', 'Evil');
    const bad = await page(outdir, { swap: { 'characters/dot.min.js': tampered } });
    assert.match(bad.text, /From config/, 'the notice still shows');
    assert.equal(bad.seat, null, 'without the changed character');
    assert.match(bad.warned.join('\n'), /characters\/dot\.min\.js did not load/);
  } finally {
    rmSync(outdir, { recursive: true, force: true });
  }
});
