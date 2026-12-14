import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { readRedirects } from '../scripts/check-site.mjs';
import { FROZEN } from '../scripts/check-frozen.mjs';

const root = new URL('..', import.meta.url).pathname;
const { rules } = readRedirects(root);
const served = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter(path => path && !path.startsWith('node_modules') && existsSync(join(root, path)));
const text = path => readFileSync(join(root, path), 'utf8');
const frozen = path => FROZEN.some(pattern => pattern.test(path));

function readHeaders(source) {
  const found = [];
  for (const line of source.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\s/.test(line)) {
      const at = line.indexOf(':');
      found.at(-1).headers.push([line.slice(0, at).trim().toLowerCase(), line.slice(at + 1).trim()]);
    } else {
      found.push({ pattern: line.trim(), headers: [] });
    }
  }
  return found;
}

function matches(pattern, address) {
  const url = new URL(address);
  const source = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:[a-z]\w*/gi, '[^./]+');
  return new RegExp(`^${source}$`).test(pattern.startsWith('https://') ? `${url.origin}${url.pathname}` : url.pathname);
}

const headersFor = (list, address) => list
  .filter(rule => matches(rule.pattern, address))
  .flatMap(rule => rule.headers)
  .reduce((out, [name, value]) => ({ ...out, [name]: out[name] ? `${out[name]}, ${value}` : value }), {});

test('no page, script or note left on the site sells Polite Pop or links to a checkout', () => {
  const sources = served.filter(path => /\.(html|js|mjs|css|md|txt|json|xml)$/.test(path) && !frozen(path) && !path.startsWith('member/downloads/') && !path.startsWith('test/'));
  assert.ok(sources.length > 100, String(sources.length));
  assert.deepEqual(sources.filter(path => /lemonsqueezy\.com|\$64\b|buy now|checkout/i.test(text(path))), []);
});

test('every old paid or member address redirects with 301, with and without its slash', () => {
  const folders = rules.filter(rule => rule.from.endsWith('/') && rule.from !== '/');
  assert.ok(folders.length >= 16, String(folders.length));
  for (const { from, to } of folders) {
    assert.ok(rules.some(rule => rule.from === from.slice(0, -1) && rule.to === to), `${from.slice(0, -1)} does not redirect to ${to}`);
  }
  for (const from of ['/member/', '/member/configurator/', '/member/welcome/', '/member/docs/', '/why/', '/license-agreement/', '/form-action-how-to/', '/demo/', '/cfp_login']) {
    assert.ok(rules.some(rule => rule.from === from), from);
  }
});

test('the v1 self-host download keeps its address, so no redirect covers it', () => {
  assert.ok(existsSync(join(root, 'member/downloads/polite-pop-self-host-v1.4.17.zip')));
  assert.deepEqual(rules.filter(rule => rule.from.includes('*') || rule.from.startsWith('/member/downloads')), []);
});

test('_headers keeps the second host and preview copies out of search, and caches only release folders forever', () => {
  const list = readHeaders(text('_headers'));
  const at = address => headersFor(list, address);
  for (const address of ['https://politepop.com/', 'https://politepop.com/docs/connect/', 'https://politepop.com/configurator/', 'https://politepop.com/polite-pop-v2.0.0/polite-pop.min.js']) {
    assert.equal(at(address)['x-robots-tag'], undefined, address);
  }
  for (const address of ['https://cdn.politepop.com/', 'https://cdn.politepop.com/polite-pop-v1.4.17/polite-pop.min.js', 'https://polite-pop.pages.dev/', 'https://3f2a1b9c.polite-pop.pages.dev/docs/']) {
    assert.equal(at(address)['x-robots-tag'], 'noindex', address);
  }
  const release = at('https://cdn.politepop.com/polite-pop-v2.0.0/polite-pop.cat.min.js');
  assert.equal(release['cache-control'], 'public, max-age=31536000, immutable');
  assert.equal(release['access-control-allow-origin'], '*');
  for (const address of ['https://cdn.politepop.com/v2/polite-pop.min.js', 'https://cdn.politepop.com/polite-pop-v1.4.17/polite-pop.min.js', 'https://politepop.com/site/shared/release.js', 'https://politepop.com/']) {
    assert.equal(at(address)['cache-control'], undefined, address);
  }
  assert.equal(at('https://cdn.politepop.com/v2/polite-pop.min.js')['access-control-allow-origin'], '*');
});

test('robots.txt lets every crawler in and names the sitemap', () => {
  const robots = text('robots.txt');
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Sitemap: https:\/\/politepop\.com\/sitemap\.xml$/m);
  assert.doesNotMatch(robots, /^Disallow: \/\s*$/m);
  assert.ok(existsSync(join(root, 'sitemap.xml')));
});
