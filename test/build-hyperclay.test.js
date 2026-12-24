import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildHyperclay, missingReferences, refusalFor, CDN } from '../scripts/build-hyperclay.mjs';

const ROOT = new URL('..', import.meta.url).pathname;

test('the Hyperclay folder holds the website only, sends every old library address to the cdn, and every link in it resolves', () => {
  const out = mkdtempSync(join(tmpdir(), 'pp-hyperclay-'));
  try {
    buildHyperclay({ root: ROOT, out });
    const top = readdirSync(out).sort();
    for (const must of ['index.html', '404.html', 'setup', 'characters', 'docs', 'site', 'src', 'website-assets', 'sitemap.xml', 'robots.txt', '_redirects']) assert.ok(top.includes(must), must);
    for (const never of ['polite-pop-v1.4.17', 'polite-pop-v2.0.0', 'v2', 'secret', 'member', 'test', 'scripts', 'dist', 'wordpress', '_headers', 'package.json', 'screencast']) assert.ok(!top.includes(never), never);
    assert.ok(!existsSync(join(out, 'src/characters/cat.avif')), 'pictures load from the cdn, not the site');
    assert.ok(!existsSync(join(out, 'src/characters/cat.avc')), 'videos load from the cdn, not the site');
    const redirects = readFileSync(join(out, '_redirects'), 'utf8');
    assert.match(redirects, /^\/configurator\/ \/setup\/ 301$/m, 'the site redirects are kept');
    for (const folder of ['polite-pop-v1.4.17', 'polite-pop-v1.5.0', 'polite-pop-v2.0.0', 'v1.0.0-beta', 'v1.2.4-beta', 'v2', 'secret']) assert.ok(redirects.includes(`/${folder}/* ${CDN}${folder}/:splat 301`), folder);
    assert.ok(redirects.includes(`/demo/demo.js ${CDN}demo/demo.js 301`));
    assert.ok(redirects.includes(`/member/downloads/* ${CDN}member/downloads/:splat 301`), 'v1 buyers keep their self-host download link');
    assert.match(redirects, /^\/screencast\/ \/ 301$/m, 'the old demo page goes to the home page demo');
    assert.deepEqual(missingReferences(out), []);
    rmSync(join(out, 'website-assets'), { recursive: true });
    assert.ok(missingReferences(out).some(line => line.includes('/website-assets/')), 'a page linking to a file left out is caught');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('paths Hyperclay refuses stop the build: dotted or capital folders, odd page names, too deep', () => {
  assert.equal(refusalFor('docs/install/wordpress/index.html'), null);
  assert.equal(refusalFor('website-assets/fonts/dm-sans-latin-wght-normal.woff2'), null);
  assert.equal(refusalFor('polite-pop-v2.0.0/polite-pop.min.js'), 'folder name');
  assert.equal(refusalFor('Docs/index.html'), 'folder name');
  assert.equal(refusalFor('setup/Preview.html'), 'page name');
  assert.equal(refusalFor('a/b/c/d/e/index.html'), 'too deep');
  assert.equal(refusalFor('old.htm'), 'html-like name');
});
