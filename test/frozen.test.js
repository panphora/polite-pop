import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FROZEN, LIVE, frozenFiles, liveFrozenFiles } from '../scripts/check-frozen.mjs';
import { readRedirects } from '../scripts/check-site.mjs';

const root = new URL('..', import.meta.url).pathname;
const files = frozenFiles('main');
const bytes = new Map(files.map(file => [file.path, execFileSync('git', ['cat-file', 'blob', file.blob], { maxBuffer: 1 << 28 })]));

function cdn({ change = null, gone = null } = {}) {
  const asked = [];
  const fetch = async address => {
    asked.push(address);
    const path = decodeURIComponent(new URL(address).pathname.slice(1));
    if (path === gone || !bytes.has(path)) return new Response('not found', { status: 404 });
    const body = Buffer.from(bytes.get(path));
    if (path === change) body[body.length - 1] ^= 1;
    return new Response(body, { status: 200 });
  };
  return { fetch, asked };
}

test('the live check fetches every frozen file from the CDN and passes when the bytes match main', async () => {
  assert.ok(files.length >= 68, String(files.length));
  const { fetch, asked } = cdn();
  const result = await liveFrozenFiles({ fetch });
  assert.equal(result.total, files.length);
  assert.deepEqual([result.changed, result.missing], [[], []]);
  assert.equal(asked.length, files.length);
  assert.ok(asked.every(address => address.startsWith(LIVE)));
  assert.ok(asked.includes(`${LIVE}polite-pop-v1.4.17/polite-pop.min.js`));
});

test('the live check names a frozen file the CDN serves with other bytes, and one it does not serve', async () => {
  const { fetch } = cdn({ change: 'demo/demo.js', gone: 'secret/dashboard.js' });
  const result = await liveFrozenFiles({ fetch });
  assert.deepEqual(result.changed, ['demo/demo.js']);
  assert.deepEqual(result.missing, ['secret/dashboard.js (404)']);
});

test('the live check counts a redirect or a network failure as missing, never as a match', async () => {
  const fetch = async address => (address.endsWith('demo/demo.js') ? new Response(null, { status: 301, headers: { location: '/' } }) : Promise.reject(new Error('offline')));
  const result = await liveFrozenFiles({ fetch, retryAfter: 0 });
  assert.deepEqual(result.changed, []);
  assert.equal(result.missing.length, files.length);
  assert.ok(result.missing.includes('demo/demo.js (301)'));
  assert.ok(result.missing.includes('secret/dashboard.js (offline)'));
});

test('a server error or a dropped connection gets one more try before it counts as missing', async () => {
  const { fetch: serve } = cdn();
  const tries = new Map();
  const fetch = async address => {
    const count = (tries.get(address) || 0) + 1;
    tries.set(address, count);
    if (address.endsWith('secret/dashboard.js')) return new Response('', { status: 500 });
    if (count === 1) return address.endsWith('demo/demo.js') ? Promise.reject(new Error('reset')) : new Response('', { status: 500 });
    return serve(address);
  };
  const result = await liveFrozenFiles({ fetch, retryAfter: 0 });
  assert.deepEqual(result.changed, []);
  assert.deepEqual(result.missing, ['secret/dashboard.js (500)']);
  assert.equal(tries.get(`${LIVE}secret/dashboard.js`), 2);
});

test('the live check can point at a preview address', async () => {
  const { fetch, asked } = cdn();
  const result = await liveFrozenFiles({ fetch, base: 'https://abc.polite-pop.pages.dev' });
  assert.equal(result.base, 'https://abc.polite-pop.pages.dev/');
  assert.ok(asked.every(address => address.startsWith('https://abc.polite-pop.pages.dev/')));
});

test('a v2 release folder is frozen once it is on main, and the self-updating folder never is', () => {
  for (const path of ['polite-pop-v2.0.0/polite-pop.min.js', 'polite-pop-v2.1.3/integrity.json']) assert.ok(FROZEN.some(pattern => pattern.test(path)), path);
  for (const path of ['v2/polite-pop.min.js', 'polite-pop-v2/polite-pop.min.js', 'site/shared/release.js']) assert.ok(!FROZEN.some(pattern => pattern.test(path)), path);
});

test('every address a frozen v1 file loads from politepop.com is still a file, and no redirect hides it', () => {
  const sources = new Set(readRedirects(root).rules.map(rule => rule.from));
  const refs = new Set();
  for (const { path } of files.filter(file => /\.(js|css)$/.test(file.path))) {
    const source = readFileSync(join(root, path), 'utf8');
    for (const [, ref] of source.matchAll(/politepop\.com\/([\w./-]+\.(?:js|css|png|gif|jpg|svg|webp))/g)) refs.add(ref);
    for (const [, ref] of source.matchAll(/["'`]\/([\w./-]+\.(?:js|css|png|gif|jpg|svg|webp))[?"'`]/g)) refs.add(ref);
  }
  assert.ok(refs.has('website-assets/images/features/mobile-support-preview.png'), 'the scan finds what demo/demo.js loads');
  assert.ok(refs.size >= 20, String(refs.size));
  for (const ref of refs) {
    assert.ok(existsSync(join(root, ref)), `${ref} is loaded by live v1 sites`);
    assert.ok(!sources.has(`/${ref}`), `${ref} is redirected`);
  }
});
