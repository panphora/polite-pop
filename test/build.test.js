import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { buildLibrary } from '../scripts/build.mjs';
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
