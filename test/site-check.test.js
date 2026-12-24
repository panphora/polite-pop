import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { checkSite } from '../scripts/check-site.mjs';

const roots = [];
after(() => roots.forEach(root => rmSync(root, { recursive: true, force: true })));

const DESCRIPTION = 'A description of this page that is long enough for the rule, saying what the reader can do here, in one plain sentence of text.';

function page(path, { title = `Title for ${path}`, description = `${DESCRIPTION} ${path}`.slice(0, 150), h1 = '<h1>Heading</h1>', canonical = `https://politepop.com${path}`, image = '/social.png', jsonld = '{"@type":"WebPage"}', body = '', robots = '' } = {}) {
  return `<!doctype html><html><head>
<title>${title}</title>
<meta name="description" content="${description}">
${canonical ? `<link rel="canonical" href="${canonical}">` : ''}
${robots}
${image ? `<meta property="og:image" content="https://politepop.com${image}">` : ''}
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">${jsonld}</script>
</head><body>${h1}<a href="/">Home</a> <a href="/docs/">Docs</a> <a href="https://example.com/">Out</a> <a href="/#top">Top</a>${body}</body></html>`;
}

function notFound({ robots = '<meta name="robots" content="noindex">', body = '<a href="/">Home</a>' } = {}) {
  return `<!doctype html><html><head><title>Not found</title>${robots}<link rel="stylesheet" href="/site.css"></head><body><h1>Not found</h1>${body}</body></html>`;
}

function site(files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'politepop-site-'));
  roots.push(root);
  const all = {
    'index.html': page('/'),
    'docs/index.html': page('/docs/'),
    'docs/hidden/index.html': page('/docs/hidden/', { robots: '<meta name="robots" content="noindex">' }),
    'old/index.html': '<html>an old page, now redirected</html>',
    '404.html': notFound(),
    'social.png': 'png',
    'site.css': 'body{}',
    _redirects: '/old/ /docs/ 301\n',
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    if (text === null) continue;
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const run = (root, options = {}) => checkSite({ root, pending: {}, legacy: [], today: '2026-12-14', ...options });

test('a clean site has no problems and its sitemap lists the indexable pages only', () => {
  const root = site();
  const result = run(root);
  assert.deepEqual(result.problems, []);
  assert.deepEqual(result.pages, ['/', '/docs/', '/docs/hidden/']);
  const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /<loc>https:\/\/politepop\.com\/<\/loc><lastmod>2026-12-14<\/lastmod>/);
  assert.match(sitemap, /<loc>https:\/\/politepop\.com\/docs\/<\/loc>/);
  assert.doesNotMatch(sitemap, /hidden|old/);
});

const PLANTED = [
  ['a title over 60 characters', { 'docs/index.html': page('/docs/', { title: 'x'.repeat(61) }) }, '/docs/: title is 61 characters'],
  ['no title', { 'docs/index.html': page('/docs/').replace(/<title>.*<\/title>/, '') }, '/docs/: no title'],
  ['two pages with one title', { 'docs/index.html': page('/docs/', { title: 'Title for /' }) }, '/docs/: same title as /'],
  ['a description that is too short', { 'docs/index.html': page('/docs/', { description: 'x'.repeat(119) }) }, '/docs/: description is 119 characters'],
  ['a description that is too long', { 'docs/index.html': page('/docs/', { description: 'x'.repeat(156) }) }, '/docs/: description is 156 characters'],
  ['two pages with one description', { 'docs/index.html': page('/docs/', { description: `${DESCRIPTION} /`.slice(0, 150) }) }, '/docs/: same description as /'],
  ['two h1 elements', { 'docs/index.html': page('/docs/', { h1: '<h1>A</h1><h1>B</h1>' }) }, '/docs/: 2 h1 elements'],
  ['no h1', { 'docs/index.html': page('/docs/', { h1: '' }) }, '/docs/: 0 h1 elements'],
  ['no canonical link', { 'docs/index.html': page('/docs/', { canonical: '' }) }, '/docs/: no canonical link'],
  ['a canonical address for another page', { 'docs/index.html': page('/docs/', { canonical: 'https://politepop.com/' }) }, '/docs/: canonical is https://politepop.com/, not https://politepop.com/docs/'],
  ['no social image', { 'docs/index.html': page('/docs/', { image: '' }) }, '/docs/: no og:image'],
  ['a social image that does not exist', { 'docs/index.html': page('/docs/', { image: '/missing.png' }) }, '/docs/: social image https://politepop.com/missing.png does not exist'],
  ['structured data that does not parse', { 'docs/index.html': page('/docs/', { jsonld: '{"@type":' }) }, '/docs/: structured data that does not parse'],
  ['a broken internal link', { 'docs/index.html': page('/docs/', { body: '<a href="/docs/nowhere/">x</a>' }) }, '/docs/: broken link to /docs/nowhere/'],
  ['a missing stylesheet', { 'site.css': null }, '/: broken link to /site.css'],
  ['a link to an address that redirects', { 'docs/index.html': page('/docs/', { body: '<a href="/old/">x</a>' }) }, '/docs/: links to /old/, which redirects to /docs/'],
  ['a redirect line without 301', { _redirects: '/old/ /docs/\n' }, '_redirects line 1 must be "from to 301"'],
  ['a redirect to a page that does not exist', { _redirects: '/old/ /gone/ 301\n' }, '_redirects points to /gone/, which does not exist'],
  ['a copy placeholder left in a page', { 'docs/index.html': page('/docs/', { body: '<p>{{docs.x.text}}</p>' }) }, '/docs/: copy placeholders left in the page'],
  ['stand-in copy left in a page', { 'docs/index.html': page('/docs/', { body: '<p>[stand-in] docs.x.text</p>' }) }, '/docs/: stand-in copy left in the page'],
  ['stand-in copy inside an attribute', { 'docs/index.html': page('/docs/', { body: '<nav aria-label="[stand-in] docs.nav.label"></nav>' }) }, '/docs/: stand-in copy left in the page'],
  ['no 404 page', { '404.html': null }, 'no 404.html'],
  ['a 404 page search engines may index', { '404.html': notFound({ robots: '' }) }, '/404.html: no noindex'],
  ['a 404 page with a relative link', { '404.html': notFound({ body: '<a href="docs/">Docs</a>' }) }, '/404.html: relative link docs/'],
  ['a 404 page with a broken link', { '404.html': notFound({ body: '<a href="/gone/">Gone</a>' }) }, '/404.html: broken link to /gone/'],
  ['a 404 page with a canonical link', { '404.html': notFound({ robots: '<meta name="robots" content="noindex"><link rel="canonical" href="https://politepop.com/">' }) }, '/404.html: a canonical link'],
  ['a 404 page with copy placeholders', { '404.html': notFound({ body: '<p>{{m8.404.lede}}</p>' }) }, '/404.html: copy placeholders left in the page'],
];

for (const [name, files, expected] of PLANTED) {
  test(`the check fails on ${name}, and writes no sitemap`, () => {
    const root = site(files);
    const result = run(root);
    assert.ok(result.problems.some(problem => problem.startsWith(expected)), `expected "${expected}" in ${JSON.stringify(result.problems)}`);
    assert.equal(result.sitemap, null);
    assert.equal(existsSync(join(root, 'sitemap.xml')), false);
  });
}

test('stand-in copy passes only when the caller allows it', () => {
  const root = site({ 'docs/index.html': page('/docs/', { body: '<p>[stand-in] docs.x.text</p>' }) });
  assert.deepEqual(run(root, { allowStandIn: true }).problems, []);
});

test('a pending address may be linked before it exists, and its own problems are held, not counted', () => {
  const linked = site({ 'docs/index.html': page('/docs/', { body: '<a href="/nowhere/">x</a>' }) });
  assert.ok(run(linked).problems.includes('/docs/: broken link to /nowhere/'));
  assert.deepEqual(run(linked, { pending: { '/nowhere/': 'M5' } }).problems, []);

  const held = site({ 'characters/index.html': page('/characters/', { title: '[COPY:title]', description: 'short' }) });
  const result = run(held, { pending: { '/characters/': 'M3' } });
  assert.deepEqual(result.problems, []);
  assert.ok(result.held.some(line => line.startsWith('/characters/: description is 5 characters')));
  assert.ok(!result.passed.includes('/characters/'), 'a held page stays out of the sitemap');
});

test('a release check fails while a pending address owes work', () => {
  const root = site();
  assert.deepEqual(run(root, { pending: { '/characters/': 'M3' } }).problems, []);
  const result = run(root, { release: true, pending: { '/characters/': 'M3' } });
  assert.deepEqual(result.problems, ['pending /characters/: M3 (release needs it done)']);
  assert.equal(result.sitemap, null);
});

test('a pending 404 page holds its own problems instead of failing the check', () => {
  const root = site({ '404.html': notFound({ body: '<p>{{m8.404.lede}}</p>' }) });
  const result = run(root, { pending: { '/404.html': 'M8' } });
  assert.deepEqual(result.problems, []);
  assert.ok(result.held.includes('/404.html: copy placeholders left in the page'));
});

test('legacy pages kept as they are and redirected pages are not checked', () => {
  const root = site({ 'screencast/index.html': '<html>old</html>' });
  assert.ok(run(root).problems.some(problem => problem.startsWith('/screencast/: no title')));
  const result = run(root, { legacy: ['/screencast/'] });
  assert.deepEqual(result.problems, []);
  assert.ok(!result.pages.includes('/old/'));
});
test('a page with copy still pending is held, not counted, and fails a release check', () => {
  const root = site({ 'docs/index.html': page('/docs/', { description: 'COPY PENDING docs.index.description', body: '<p>COPY PENDING docs.index.lede</p>' }) });
  const result = run(root);
  assert.deepEqual(result.problems, []);
  assert.ok(result.held.includes('/docs/: copy pending in site/pages/copy.md'));
  assert.ok(result.held.some(line => line.startsWith('/docs/: description is 35 characters')));
  assert.ok(!result.passed.includes('/docs/'));
  assert.ok(run(root, { release: true }).problems.includes('/docs/: copy pending in site/pages/copy.md (release needs it written)'));
});
