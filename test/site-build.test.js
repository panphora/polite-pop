import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeWindow, ready, tick } from './helpers/dom.js';
import { embedPage, EMBED_PATH, loadInputs, renderSite, writeCards, sitePages } from '../scripts/build-site.mjs';
import { FROZEN } from '../scripts/check-frozen.mjs';
import { buildLibrary, characterIds } from '../scripts/build.mjs';
import { readPage } from '../scripts/check-site.mjs';
import { PROVIDER_PAGES } from '../site/pages/data/providers.js';
import { OPTION_GROUPS, METHODS } from '../site/pages/data/options.js';
import { parseFragment, renderChangelog } from '../site/pages/pages.js';
import { highlight, unescape } from '../site/pages/highlight.js';
import { BUILDERS } from '../site/pages/data/builders.js';
import { socialCard } from '../site/pages/social.js';
import { imageFor } from '../site/pages/layout.js';
import { PROVIDERS } from '../src/providers/index.js';
import { detect } from '../src/signup/detect.js';
import { normalize, WAIT_DAYS } from '../src/core/config.js';
import { READING } from '../src/triggers/index.js';
import { createPolitePop } from '../src/index.js';
import { RELEASE } from '../site/shared/release.js';

const root = new URL('..', import.meta.url).pathname;
const inputs = loadInputs(root);
const build = (overrides = {}) => renderSite({ ...inputs, ...overrides }, { standIn: true, today: '2026-12-14' });
const pageAt = (site, path) => site.pages.find(page => page.path === path);
const passed = provider => ({ provider, date: '2026-12-20', ok: true, transport: 'json', confirmed: 'pending', message: null, readableInBrowser: true });
const blocksOf = html => [...html.matchAll(/<pre><code class="language-([\w-]+)">([\s\S]*?)<\/code><\/pre>/g)].map(([, lang, inner]) => ({ lang, inner, text: unescape(inner.replace(/<\/?span[^>]*>/g, '')) }));
const sectionIds = html => [...html.matchAll(/<section id="([\w-]+)"/g)].map(match => match[1]);

test('every example address on a provider page is detected as that provider', () => {
  for (const page of PROVIDER_PAGES) assert.equal(detect(PROVIDERS, page.example)?.id, page.ids[0], page.slug);
});

test('every provider page names adapters that exist in the library', () => {
  const ids = new Set(PROVIDERS.map(provider => provider.id));
  for (const page of PROVIDER_PAGES) for (const id of page.ids) assert.ok(ids.has(id), `${page.slug}: no adapter ${id}`);
});

test('a provider page ships only after a real signup passed, and then the index links it', () => {
  const none = build({ facts: {} });
  assert.equal(PROVIDER_PAGES.filter(page => pageAt(none, `/docs/connect/${page.slug}/`)).length, 0);
  assert.deepEqual(none.waiting, PROVIDER_PAGES.map(page => page.slug));

  const failed = build({ facts: { kit: { ...passed('kit'), ok: false }, beehiiv: passed('kit') } });
  assert.equal(pageAt(failed, '/docs/connect/kit/'), undefined, 'a failed signup ships no page');
  assert.equal(pageAt(failed, '/docs/connect/beehiiv/'), undefined, 'a fact recorded for another provider does not count');

  const kit = build({ facts: { kit: passed('kit') } });
  const page = pageAt(kit, '/docs/connect/kit/');
  assert.ok(page, 'the Kit page ships');
  assert.match(page.html, /<time datetime="2026-12-20">/);
  assert.match(page.html, /app\.kit\.com\/forms\/1234567\/subscriptions/);
  assert.match(pageAt(kit, '/docs/').html, /href="\/docs\/connect\/kit\/"/);
  assert.doesNotMatch(pageAt(none, '/docs/').html, /href="\/docs\/connect\/kit\/"/, 'the provider grid leaves out a page that does not ship');
});

test('the docs index puts four first tasks on top, then a grid of website platforms, a grid of newsletter providers, and two short link groups', () => {
  const html = pageAt(build(), '/docs/').html;
  assert.deepEqual(sectionIds(html), ['start', 'platforms', 'providers', 'reference', 'learn']);
  const start = /<ol class="start">([\s\S]*?)<\/ol>/.exec(html)[1];
  assert.deepEqual([...start.matchAll(/<a href="([^"]+)">/g)].map(match => match[1]), ['/setup/', '#platforms', '#providers', '/docs/your-own-popup/']);
  const tiles = id => {
    const grid = new RegExp(`<section id="${id}">[\\s\\S]*?<ul class="logo-grid">([\\s\\S]*?)<\\/ul>`).exec(html)[1];
    return [...grid.matchAll(/<a href="([^"]+)"><img src="([^"]+)" alt="" width="28" height="28">([^<]+)<\/a>/g)].map(([, href, src, name]) => ({ href, src, name }));
  };
  const platforms = tiles('platforms');
  assert.deepEqual(platforms.map(tile => tile.name), ['WordPress', 'Ghost', 'Squarespace', 'Webflow', 'Blogger', 'Substack', 'Static HTML', 'Other builders']);
  const providers = tiles('providers');
  assert.deepEqual(providers.map(tile => tile.name), ['Kit', 'beehiiv', 'Mailchimp', 'Ghost', 'Substack', 'Buttondown', 'MailerLite', 'Brevo', 'EmailOctopus', 'SendFox', 'Loops', 'HubSpot', 'Any HTML form', 'Webhook']);
  assert.equal(platforms.find(tile => tile.name === 'Ghost').href, '/docs/ghost/');
  assert.equal(providers.find(tile => tile.name === 'Ghost').href, '/docs/ghost/#connect');
  for (const tile of [...platforms, ...providers]) {
    assert.ok(existsSync(join(root, tile.src)), `${tile.name}: ${tile.src}`);
    const svg = readFileSync(join(root, tile.src), 'utf8');
    assert.doesNotMatch(svg, /currentColor|<script|href=/i, tile.src);
    assert.deepEqual([...new Set(svg.match(/#[0-9A-F]{6}/gi))], ['#4F616B'], `${tile.src} is drawn in one ink colour`);
  }
  assert.doesNotMatch(html, /class="doc-list"/, 'the index lists names and logos, not a description under every link');
});

test('Ghost and Substack each have one page that adds the script first and connects the form second', () => {
  const site = build({ facts: Object.fromEntries(PROVIDER_PAGES.flatMap(page => page.ids).map(id => [id, passed(id)])) });
  for (const slug of ['ghost', 'substack']) {
    const html = pageAt(site, `/docs/${slug}/`).html;
    assert.deepEqual(sectionIds(html), ['install', 'connect'], slug);
    const install = html.slice(html.indexOf('<section id="install">'), html.indexOf('<section id="connect">'));
    const connect = html.slice(html.indexOf('<section id="connect">'));
    assert.match(install, slug === 'ghost' ? /Code injection/ : /Growth features/);
    assert.match(connect, /<h3>/);
    assert.match(connect, slug === 'ghost' ? /members\/api/ : /substack\.com/);
  }
  assert.match(pageAt(site, '/docs/ghost/').html, /yourname\.ghost\.io\/members\/api\//);
  assert.doesNotMatch(pageAt(site, '/docs/ghost/').html.slice(0, pageAt(site, '/docs/ghost/').html.indexOf('<section id="connect">')), /app\.kit\.com/, 'the install half shows the Ghost example, not Kit');
  assert.ok(BUILDERS.every(builder => builder.alsoProvider ? pageAt(site, `/docs/${builder.slug}/`) : pageAt(site, `/docs/install/${builder.slug}/`)));
});

test('every code block on every page is highlighted at build time, and reads back as the same code', () => {
  const site = build({ facts: Object.fromEntries(PROVIDER_PAGES.flatMap(page => page.ids).map(id => [id, passed(id)])) });
  let count = 0;
  for (const page of site.pages) {
    assert.doesNotMatch(page.html, /<pre><code>/, `${page.path} has a code block with no language`);
    for (const block of blocksOf(page.html)) {
      count++;
      assert.equal(block.inner, highlight(block.text, block.lang), `${page.path} ${block.lang}`);
      if (block.lang !== 'text') assert.match(block.inner, /<span class="hl-/, `${page.path} ${block.lang} block has no colours`);
    }
  }
  assert.ok(count >= 30, `found ${count} code blocks`);
  for (const page of site.pages) {
    for (const block of blocksOf(page.html)) {
      const scripts = block.lang === 'js' ? [block.text] : block.lang === 'html' ? [...block.text.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]) : [];
      for (const script of scripts) assert.doesNotThrow(() => new Function(script), `${page.path} shows JavaScript that does not parse`);
    }
  }
  const embed = blocksOf(pageAt(site, '/docs/platforms/').html).find(block => block.text.includes('btoa('));
  assert.doesNotMatch(embed.inner, /class="hl-c">\/\/g/, 'a regular expression with an escaped slash is not read as a comment');
  assert.match(embed.inner, /<span class="hl-s">\/\\\/\/g<\/span>/);
  assert.equal(highlight('<p class="x">a &amp; b</p>', 'html'), '<span class="hl-t">&lt;p</span> <span class="hl-a">class</span>=<span class="hl-s">&quot;x&quot;</span><span class="hl-t">&gt;</span>a &amp;amp; b<span class="hl-t">&lt;/p</span><span class="hl-t">&gt;</span>');
  assert.equal(highlight('a { color: #272C38; }', 'css'), '<span class="hl-t">a</span> { <span class="hl-a">color</span>: <span class="hl-n">#272C38</span>; }');
  assert.equal(highlight('const a = b ? c : d;', 'js'), '<span class="hl-k">const</span> a = b ? c : d;');
  const guide = pageAt(site, '/docs/your-own-popup/').html;
  assert.deepEqual([...guide.matchAll(/<script\b[^>]*>/g)].map(match => match[0]), ['<script type="application/ld+json">'], 'highlighting adds no script to the page');
});

let library = null;
async function builtLibrary() {
  if (library) return library;
  const outdir = mkdtempSync(join(tmpdir(), 'pp-guide-'));
  try {
    await buildLibrary(outdir);
    library = readFileSync(join(outdir, 'polite-pop.min.js'), 'utf8');
  } finally {
    rmSync(outdir, { recursive: true, force: true });
  }
  return library;
}

async function runExample(example) {
  const dom = new JSDOM(`<!doctype html><html><body><article><p>Post</p></article>${example}</body></html>`, { url: 'https://example.com/post/', runScripts: 'dangerously', pretendToBeVisual: true });
  const win = dom.window;
  const dialog = win.HTMLDialogElement.prototype;
  dialog.showModal = function showModal() { this.setAttribute('open', ''); this.dataset.modal = 'true'; };
  dialog.show = function show() { this.setAttribute('open', ''); };
  dialog.close = function close() { this.removeAttribute('open'); this.dispatchEvent(new win.Event('close')); };
  Object.defineProperty(dialog, 'open', { get() { return this.hasAttribute('open'); }, configurable: true });
  win.HTMLElement.prototype.showPopover = function showPopover() { this.dataset.popoverOpen = 'true'; };
  win.HTMLElement.prototype.hidePopover = function hidePopover() { delete this.dataset.popoverOpen; };
  win.addEventListener('click', event => event.preventDefault());
  await ready(win);
  win.eval(await builtLibrary());
  const events = [];
  for (const name of ['shown', 'yes', 'dismissed', 'revealed', 'error']) win.PolitePop.on(name, detail => events.push([name, detail]));
  const saved = () => JSON.parse(win.localStorage.getItem('politepop') || '{}');
  return { win, doc: win.document, events, saved, close: () => win.close() };
}

test('each example on the your own popup guide runs against the built library and opens only through Polite Pop', async () => {
  const html = pageAt(build(), '/docs/your-own-popup/').html;
  assert.deepEqual(sectionIds(html), ['element', 'event', 'rules']);
  const examples = blocksOf(html).map(block => block.text);
  assert.equal(examples.length, 3);
  for (const example of examples) assert.match(example, new RegExp(`<script async src="${RELEASE.latest.replace(/\./g, '\\.')}polite-pop\\.min\\.js"></script>$`));

  const element = await runExample(examples[0]);
  const dialog = element.doc.querySelector('dialog');
  assert.equal(dialog.open, false, 'the dialog waits for Polite Pop');
  assert.equal(await element.win.PolitePop.show(), true);
  assert.equal(dialog.open, true);
  assert.equal(dialog.dataset.modal, undefined, 'modal: false opens it without a backdrop');
  dialog.querySelector('[data-polite-no]').click();
  await tick(20);
  assert.equal(dialog.open, false);
  assert.ok(element.saved().dismissed, 'no thanks is remembered');
  assert.deepEqual(element.events.filter(([name]) => name === 'error'), []);
  element.close();

  const event = await runExample(examples[1]);
  const note = event.doc.getElementById('course-note');
  let fired = null;
  event.doc.addEventListener('course-note', e => { fired = e.detail; });
  assert.equal(note.hidden, true);
  assert.equal(await event.win.PolitePop.show(), true);
  assert.equal(fired?.askId, 'main');
  assert.equal(note.hidden, false, 'the page\'s own code showed its note');
  note.querySelector('button').click();
  assert.equal(note.hidden, true);
  assert.ok(event.saved().dismissed, 'the page reports the answer with PolitePop.record');
  assert.deepEqual(event.events.filter(([name]) => name === 'error'), []);
  event.close();

  const rules = await runExample(examples[2]);
  const tip = rules.doc.getElementById('archive-tip');
  assert.equal(tip.dataset.popoverOpen, undefined);
  assert.equal(await rules.win.PolitePop.show(), true);
  assert.equal(tip.dataset.popoverOpen, 'true', 'a [popover] element opens as a popover');
  tip.querySelector('[data-polite-yes]').click();
  await tick(20);
  assert.equal(tip.dataset.popoverOpen, undefined);
  assert.ok(rules.saved().opened, 'yes is remembered as opened');
  assert.deepEqual(rules.events.map(([name]) => name), ['revealed', 'shown', 'yes']);
  rules.close();
});

test('the options page documents every config key, every waitDays rule and every method', () => {
  const documented = OPTION_GROUPS.flatMap(group => group.rows.map(row => row.name));
  for (const key of Object.keys(normalize({}))) assert.ok(documented.includes(key), `config key ${key}`);
  const waitDays = OPTION_GROUPS.find(group => group.id === 'waitDays').rows.map(row => row.name);
  assert.deepEqual(waitDays.sort(), Object.keys(WAIT_DAYS).sort());

  const PolitePop = createPolitePop(makeWindow());
  const methods = METHODS.map(method => method.name);
  for (const name of Object.keys(PolitePop)) assert.ok(methods.some(method => method.startsWith(`PolitePop.${name}`)), `method ${name}`);
});

test('the options page shows the defaults the library uses', () => {
  const reading = OPTION_GROUPS.find(group => group.id === 'when').rows.find(row => row.name === 'reading');
  assert.equal(reading.default, READING);
  const html = pageAt(build(), '/docs/options/').html;
  assert.ok(html.includes(`<code>${JSON.stringify(READING).replace(/"/g, '&quot;')}</code>`));
  assert.ok(html.includes('<code>&quot;never&quot;</code>'));
});

test('a build stops when a competitor page or a copy key is missing, and names what is missing', () => {
  assert.throws(() => renderSite({ ...inputs, compare: { sumo: null } }, { today: '2026-12-14' }), /no competitor page yet for sumo/);
  const fragment = '---\ntitle: T\ndescription: D\nh1: H\nchecked: 2026-12-15\n---\n<p>Body</p>';
  assert.throws(() => renderSite({ ...inputs, copy: {}, compare: { sumo: fragment } }, { today: '2026-12-14' }), /copy is missing for \d+ keys[\s\S]*docs\.how-it-works\.title/);
});

test('every page has one h1, its own canonical address, a social image path and structured data that parses', () => {
  const site = build({ facts: { kit: passed('kit') } });
  const titles = new Set();
  for (const page of site.pages.filter(page => !page.file)) {
    const read = readPage(page.html);
    assert.equal(read.h1, 1, page.path);
    assert.equal(read.canonical, `https://politepop.com${page.path}`);
    assert.equal(read.image, `https://politepop.com${imageFor(page.path)}`);
    assert.match(page.path, /^\/(?:[a-z0-9-]+\/)*$/);
    for (const block of read.jsonld) JSON.parse(block);
    assert.ok(!titles.has(read.title), `${page.path} repeats a title`);
    titles.add(read.title);
  }
  assert.ok(site.pages.length >= 26, String(site.pages.length));
  assert.equal(readPage(pageAt(site, '/docs/platforms/demo/').html).noindex, true);
});

test('the not-found page is built into 404.html with the site header, noindex, absolute links, and no canonical address or social card', async () => {
  const site = build();
  const page = site.pages.find(found => found.file === '404.html');
  assert.ok(page, 'no 404 page');
  const read = readPage(page.html);
  assert.equal(read.noindex, true);
  assert.equal(read.canonical, null);
  assert.equal(read.image, null);
  assert.equal(read.h1, 1);
  assert.equal(read.jsonld.length, 0);
  assert.match(page.html, /<header class="site-header">/);
  assert.ok(read.links.every(link => /^(\/|#|https:)/.test(link)), read.links.join(' '));
  const out = mkdtempSync(join(tmpdir(), 'politepop-404-'));
  try {
    assert.equal(await writeCards(out, [page], { render: () => Buffer.from('png') }), 0);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('the privacy page is built like the other pages, and the footer links it everywhere', () => {
  const site = build();
  const html = pageAt(site, '/privacy/').html;
  for (const id of ['library', 'site', 'setup', 'wordpress', 'contact']) assert.match(html, new RegExp(`<section id="${id}">`));
  for (const page of site.pages) assert.match(page.html, /<a href="\/privacy\/">/, page.path);
});

test('how it works runs the homepage meter on its own text', () => {
  const html = pageAt(build(), '/how-it-works/').html;
  assert.match(html, /<article class="ways" id="rules" data-polite-content>/);
  assert.match(html, /<aside class="instrument demo-only" id="instrument"/);
  assert.match(html, /<template id="demo-copy">/);
  assert.match(html, /<template id="stand-in">/);
  assert.match(html, /<script type="module" src="\/site\/home\/main\.js"><\/script>/);
  assert.match(html, /href="\/website-assets\/css\/home\.css"/);
});

test('a page left out of the shared chrome fails loudly instead of building without a header', () => {
  assert.throws(() => build({ chrome: '<html></html>' }), /chrome\.html has no site header/);
});

test('the social card holds the escaped title in the site colours and no CSS variables', () => {
  const svg = socialCard({ title: 'Kit & <friends> wait for real reading before asking', still: '<svg viewBox="0 0 10 10" width="34" height="34"><path stroke="var(--pp-ink)"/></svg>' });
  assert.match(svg, /width="1200" height="630"/);
  assert.match(svg, /Kit &amp; &lt;friends&gt;/);
  assert.doesNotMatch(svg, /var\(/);
  assert.match(svg, /<svg x="880" y="215" width="220" height="220" viewBox="0 0 10 10">/);
});

test('social images are drawn again only when a card changes', async () => {
  const out = mkdtempSync(join(tmpdir(), 'politepop-cards-'));
  try {
    let drawn = 0;
    const render = () => {
      drawn++;
      return Buffer.from('png');
    };
    const pages = [{ path: '/docs/', title: 'Docs', character: 'wave' }, { path: '/license/', title: 'License', character: 'wave' }];
    assert.equal(await writeCards(out, pages, { render }), 2);
    assert.equal(await writeCards(out, pages, { render }), 0);
    assert.equal(await writeCards(out, [{ ...pages[0], title: 'Docs and guides' }, pages[1]], { render }), 1);
    assert.equal(drawn, 3);
    assert.ok(existsSync(join(out, 'website-assets/social/docs.png')));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('a competitor page is refused when it holds a script, a style or an unknown tag', () => {
  const head = '---\ntitle: T\ndescription: D\nh1: H\nchecked: 2026-12-15\n---\n';
  assert.equal(parseFragment(`${head}<p>Fine <a href="https://example.com/">source</a></p>`, 'x').meta.checked, '2026-12-15');
  assert.equal(parseFragment(`${head}<table><tr><td>a</td></tr></table>`, 'x').body, '<div class="table-wrap"><table><tr><td>a</td></tr></table></div>', 'a wide comparison table scrolls in its own box on phones');
  assert.throws(() => parseFragment(`${head}<script>alert(1)</script>`, 'x'), /<script>/);
  assert.throws(() => parseFragment(`${head}<p style="color:red">x</p>`, 'x'), /script, style/);
  assert.throws(() => parseFragment(`${head}<p onclick="x()">x</p>`, 'x'), /script, style/);
  assert.throws(() => parseFragment('<p>no front matter</p>', 'x'), /must start with/);
  assert.throws(() => parseFragment('---\ntitle: T\n---\n<p>x</p>', 'x'), /has no description/);
});

test('the v1 changelog keeps every entry with balanced lists', () => {
  const html = renderChangelog(inputs.changelog);
  assert.equal((html.match(/<ul>/g) || []).length, (html.match(/<\/ul>/g) || []).length);
  const v1 = inputs.changelog.slice(inputs.changelog.indexOf('\n## v1'));
  assert.equal((html.match(/<li>/g) || []).length, (v1.match(/^\s*- /gm) || []).length);
  assert.match(inputs.changelog, /^## 2\.0\.0$/m);
  assert.doesNotMatch(html, /2\.0\.0/, 'version 2 has its own section on the page');
  for (const version of ['v1.4.17', 'v1.2.4-beta', 'v1.0.0-beta']) assert.match(html, new RegExp(`<h3>${version.replace(/\./g, '\\.')}</h3>`));
  assert.match(html, /<code>loadWhenPageIs<\/code>/);
});

test('every script example on the docs pages loads a bundle the build makes and starts the library without an error', async () => {
  const facts = Object.fromEntries(PROVIDER_PAGES.flatMap(page => page.ids).map(id => [id, passed(id)]));
  const characters = characterIds(join(root, 'src/characters'));
  const bundles = ['polite-pop.min.js', ...characters.map(id => `polite-pop.${id}.min.js`)];
  const examples = build({ facts }).pages.flatMap(page => blocksOf(page.html).map(block => /^<script>\nwindow\.politePopConfig = ([\s\S]*?);\n<\/script>\n<script async src="([^"]*)"><\/script>$/.exec(block.text)).filter(Boolean).map(match => ({ path: page.path, config: JSON.parse(match[1]), src: match[2] })));
  assert.ok(examples.length >= 25, `found ${examples.length} examples`);
  for (const { path, config, src } of examples) {
    assert.ok(src.startsWith(RELEASE.latest) && bundles.includes(src.slice(RELEASE.latest.length)), `${path} loads ${src}`);
    const win = makeWindow({ html: '<!doctype html><html><body><article><p>Post</p></article><form id="subscribe"><input type="email" name="email"></form></body></html>' });
    await ready(win);
    win.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
    const PolitePop = createPolitePop(win);
    if (characters.includes(config.character)) PolitePop.use({ characters: [(await import(`../src/characters/${config.character}.js`)).default] });
    const errors = [];
    PolitePop.on('error', detail => errors.push(detail));
    PolitePop(config);
    assert.equal(await PolitePop.show(), true, `${path}: ${JSON.stringify(config)} shows`);
    win.document.querySelector('polite-pop').shadowRoot.querySelector('.yes')?.click();
    await tick(20);
    assert.deepEqual(errors, [], `${path}: ${JSON.stringify(config)}`);
    PolitePop.destroy();
  }
});

test('the embed copy of Setup is the same page at its own address, kept out of search', () => {
  const setup = readFileSync(new URL('../setup/index.html', import.meta.url), 'utf8');
  const embed = embedPage(setup);
  assert.equal(EMBED_PATH, '/setup/embed/');
  assert.match(embed, /<link rel="canonical" href="https:\/\/politepop\.com\/setup\/embed\/">\s*<meta name="robots" content="noindex">/);
  assert.ok(!embed.includes('href="https://politepop.com/setup/"'));
  const body = html => html.slice(html.indexOf('<body'));
  assert.equal(body(embed), body(setup), 'only the head differs');
  assert.ok(!/\s(src|href)="(?![/#]|https?:|data:|mailto:)/.test(setup), 'Setup uses no relative addresses, so its copy one folder down still loads everything');
});

test('a guide checked against the provider\'s published embed code says so, and never claims a live signup', () => {
  const built = renderSite(loadInputs(new URL('..', import.meta.url).pathname));
  const brevo = built.pages.find(page => page.path === '/docs/connect/brevo/').html;
  assert.match(brevo, /Checked against Brevo's published embed code/);
  assert.ok(!brevo.includes('Last live signup check'));
  assert.ok(!brevo.includes('{name}'));
  const kit = built.pages.find(page => page.path === '/docs/connect/kit/').html;
  assert.match(kit, /Last live signup check/);
  const sendfox = built.pages.find(page => page.path === '/docs/connect/sendfox/').html;
  assert.match(sendfox, /Checked against SendFox's published embed code/);
  assert.match(sendfox, /reCAPTCHA/);
});

test('every page the site serves loads its stylesheets and scripts by content hash, and maps every module it reaches to its hash, so a changed file never comes from the cache', () => {
  const hashOf = path => createHash('sha256').update(readFileSync(join(root, path))).digest('hex').slice(0, 10);
  const frozen = path => FROZEN.some(pattern => pattern.test(path.slice(1)));
  const importsOf = path => [...readFileSync(join(root, path), 'utf8').matchAll(/\b(?:from|import)\s*\(?\s*['"](\.\.?\/[^'"]+)['"]/g)]
    .map(match => new URL(match[1], `https://politepop.com${path}`).pathname)
    .filter(path => existsSync(join(root, path)));
  const reach = entries => {
    const seen = new Set();
    const queue = [...entries];
    while (queue.length) {
      const path = queue.pop();
      if (seen.has(path)) continue;
      seen.add(path);
      queue.push(...importsOf(path));
    }
    return seen;
  };
  const pages = sitePages(root);
  assert.ok(pages.includes('setup/index.html') && pages.includes('setup/preview.html') && pages.includes('404.html'));
  let assets = 0;
  let modules = 0;
  for (const file of pages) {
    const html = readFileSync(join(root, file), 'utf8');
    for (const [, path, query] of html.matchAll(/<(?:link|script)\b[^>]*?\s(?:href|src)="(\/(?!\/)[^"?#]+\.(?:css|js))(\?[^"]*)?"/g)) {
      if (frozen(path)) continue;
      assert.equal(query, `?v=${hashOf(path)}`, `${file} loads ${path} without its current hash: run node scripts/build-site.mjs`);
      assets++;
    }
    const tags = [...html.matchAll(/<script\b[^>]*>/g)].map(([tag]) => tag).filter(tag => /\btype="module"/.test(tag));
    const entries = tags.map(tag => /\bsrc="(\/[^"?#]+)/.exec(tag)?.[1]).filter(Boolean);
    if (!entries.length) continue;
    const map = /<script type="importmap">([\s\S]*?)<\/script>/.exec(html);
    assert.ok(map && map.index < html.indexOf(tags[0]), `${file} has no import map before its first module`);
    const { imports } = JSON.parse(map[1]);
    for (const path of reach(entries)) {
      assert.equal(imports[path], `${path}?v=${hashOf(path)}`, `${file} imports ${path} without its current hash: run node scripts/build-site.mjs`);
      modules++;
    }
  }
  assert.ok(assets > 80, `checked ${assets} stylesheets and scripts`);
  assert.ok(modules > 100, `checked ${modules} module imports`);
});
