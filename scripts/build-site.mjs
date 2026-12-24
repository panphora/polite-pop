import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { PROVIDERS } from '../src/providers/index.js';
import { RELEASE } from '../site/shared/release.js';
import { createCopy, parseCopy } from '../site/pages/copy.js';
import { layout, partials, slugFor, imageFor } from '../site/pages/layout.js';
import { buildPages, COMPARE_SLUGS } from '../site/pages/pages.js';
import { PROVIDER_PAGES, shipsProviderPage } from '../site/pages/data/providers.js';
import { socialCard } from '../site/pages/social.js';
import { highlightBlocks } from '../site/pages/highlight.js';
import { characterIds } from './build.mjs';
import { findHtml, LEGACY } from './check-site.mjs';
import { FROZEN } from './check-frozen.mjs';

export const SOCIAL_DIR = 'website-assets/social';
const COMPETITOR_KEY = new RegExp(`^docs\\.compare\\.(?:${COMPARE_SLUGS.join('|')})\\.`);

const read = (root, path) => readFileSync(join(root, path), 'utf8');
const readIf = (root, path) => (existsSync(join(root, path)) ? read(root, path) : null);

export function loadInputs(root = '.') {
  return {
    chrome: read(root, 'site/pages/chrome.html'),
    copy: parseCopy(readIf(root, 'site/pages/copy.md') || ''),
    facts: JSON.parse(read(root, 'src/providers/provider-facts.json')),
    prompt: read(root, 'site/characters/make-your-own-prompt.txt'),
    characters: characterIds(join(root, 'src/characters')),
    changelog: read(root, 'CHANGELOG.md'),
    setup: readIf(root, 'setup/index.html'),
    license: read(root, 'LICENSE.md'),
    compare: Object.fromEntries(COMPARE_SLUGS.map(slug => [slug, readIf(root, `site/pages/compare/${slug}.html`)])),
  };
}

export function renderSite(inputs, { standIn = false, today = new Date().toISOString().slice(0, 10) } = {}) {
  const waiting = Object.entries(inputs.compare).filter(([, text]) => !text).map(([slug]) => slug);
  if (waiting.length && !standIn) throw new Error(`no competitor page yet for ${waiting.join(', ')}: the competitor seat writes site/pages/compare/<name>.html`);
  const copy = createCopy(inputs.copy, { standIn });
  const parts = partials(inputs.chrome);
  const pages = buildPages({ copy, facts: inputs.facts, providers: PROVIDERS, release: RELEASE, prompt: inputs.prompt, characters: inputs.characters, changelog: inputs.changelog, license: inputs.license, compare: inputs.compare, today, parts });
  if (copy.missing.size) throw new Error(`copy is missing for ${copy.missing.size} keys: add them to site/pages/copy.md, or build with --stand-in\n${[...copy.missing].join('\n')}`);
  const paths = pages.map(page => page.path);
  const twice = paths.filter((path, i) => paths.indexOf(path) !== i);
  if (twice.length) throw new Error(`two pages share ${twice.join(', ')}`);
  return {
    pages: pages.map(page => ({ ...page, html: layout({ ...page, body: highlightBlocks(page.body) }, parts) })),
    keys: [...copy.used].filter(key => !COMPETITOR_KEY.test(key)),
    pending: [...copy.pending],
    waiting: PROVIDER_PAGES.filter(page => !shipsProviderPage(page, inputs.facts)).map(page => page.slug),
    embed: inputs.setup ? embedPage(inputs.setup) : null,
  };
}

export const EMBED_PATH = '/setup/embed/';

// Setup inside a platform's dashboard (the WordPress plugin, website builders) loads this copy of
// Setup at its own address, so Hyperclay's visitor counting, which keeps only the path, counts
// embedded visits apart from people opening Setup on politepop.com.
export function embedPage(setup) {
  const own = 'https://politepop.com/setup/';
  const html = setup
    .replace(`<link rel="canonical" href="${own}">`, `<link rel="canonical" href="https://politepop.com${EMBED_PATH}">\n  <meta name="robots" content="noindex">`)
    .replace(`<meta property="og:url" content="${own}">`, `<meta property="og:url" content="https://politepop.com${EMBED_PATH}">`);
  if (!html.includes('noindex')) throw new Error('setup/index.html has no canonical link to copy for the embed page');
  return html;
}

const ASSET = /(<(?:link|script)\b[^>]*?\s(?:href|src)=")(\/(?!\/)[^"?#]+\.(?:css|js))(?:\?v=\w*)?"/g;
const IMPORT_MAP = /[ \t]*<script type="importmap">[\s\S]*?<\/script>\n/g;
const MODULE_TAG = /<script\b[^>]*\btype="module"[^>]*>/g;

export const contentHash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 10);
export const sitePages = root => findHtml(root).filter(file => !LEGACY.some(path => file.startsWith(path.slice(1))));

export function moduleGraph(root, entries) {
  const { metafile } = buildSync({ absWorkingDir: resolve(root), entryPoints: entries.map(path => path.slice(1)), bundle: true, write: false, metafile: true, format: 'esm', outdir: 'graph', logLevel: 'silent' });
  return Object.keys(metafile.inputs).map(path => `/${path}`);
}

export function bustPage(html, root, { hash, graph }) {
  const local = path => !FROZEN.some(pattern => pattern.test(path.slice(1))) && existsSync(join(root, path));
  const page = html.replace(IMPORT_MAP, '').replace(ASSET, (match, head, path) => (local(path) ? `${head}${path}?v=${hash(path)}"` : match));
  const entries = [...page.matchAll(MODULE_TAG)].map(([tag]) => /\bsrc="(\/[^"?#]+)/.exec(tag)?.[1]).filter(path => path && local(path));
  if (!entries.length) return page;
  const imports = Object.fromEntries(graph(entries).filter(local).sort().map(path => [path, `${path}?v=${hash(path)}`]));
  const at = page.search(MODULE_TAG);
  const indent = /[ \t]*$/.exec(page.slice(0, at))[0];
  const map = `<script type="importmap">\n${JSON.stringify({ imports }, null, 2)}\n</script>`.replaceAll('\n', `\n${indent}`);
  return `${page.slice(0, at)}${map}\n${indent}${page.slice(at)}`;
}

export function buster(root) {
  const hashes = new Map();
  const graphs = new Map();
  const hash = path => {
    if (!hashes.has(path)) hashes.set(path, contentHash(readFileSync(join(root, path))));
    return hashes.get(path);
  };
  const graph = entries => {
    const key = entries.join(' ');
    if (!graphs.has(key)) graphs.set(key, moduleGraph(root, entries));
    return graphs.get(key);
  };
  return html => bustPage(html, root, { hash, graph });
}

export async function stillFor(id) {
  const line = new URL('../src/characters/wave-line.js', import.meta.url);
  const file = new URL(`../src/characters/${id}.js`, import.meta.url);
  const module = await import(id !== 'wave' && existsSync(fileURLToPath(file)) ? file : line);
  return module.default.still('idle');
}

export function renderPng(svg) {
  try {
    return execFileSync('rsvg-convert', ['--width', '1200', '--height', '630', '--format', 'png'], { input: svg, maxBuffer: 1 << 26 });
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('rsvg-convert is not installed: brew install librsvg');
    throw error;
  }
}

export async function writeCards(root, pages, { render = renderPng } = {}) {
  const dir = join(root, SOCIAL_DIR);
  mkdirSync(dir, { recursive: true });
  const ledgerFile = join(dir, 'cards.json');
  const ledger = existsSync(ledgerFile) ? JSON.parse(readFileSync(ledgerFile, 'utf8')) : {};
  let made = 0;
  for (const page of pages.filter(page => !page.file)) {
    const slug = slugFor(page.path);
    const svg = socialCard({ title: page.title, still: await stillFor(page.character) });
    const hash = createHash('sha256').update(svg).digest('hex').slice(0, 16);
    const png = join(root, imageFor(page.path));
    if (ledger[slug] === hash && existsSync(png)) continue;
    writeFileSync(png, render(svg));
    ledger[slug] = hash;
    made++;
  }
  const sorted = Object.fromEntries(Object.keys(ledger).sort().map(key => [key, ledger[key]]));
  writeFileSync(ledgerFile, `${JSON.stringify(sorted, null, 2)}\n`);
  return made;
}

export async function writeSite(root, rendered, { images = true, render } = {}) {
  const bust = buster(root);
  for (const page of rendered.pages) {
    const file = join(root, page.file || join(page.path, 'index.html'));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bust(page.html));
  }
  if (rendered.embed) {
    mkdirSync(join(root, EMBED_PATH), { recursive: true });
    writeFileSync(join(root, EMBED_PATH, 'index.html'), bust(rendered.embed));
  }
  for (const file of sitePages(root)) {
    const html = read(root, file);
    const busted = bust(html);
    if (busted !== html) writeFileSync(join(root, file), busted);
  }
  const cards = images ? await writeCards(root, rendered.pages, { render }) : 0;
  return { pages: rendered.pages.length, cards };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  try {
    const inputs = loadInputs('.');
    if (args.includes('--keys')) {
      console.log(renderSite(inputs, { standIn: true }).keys.join('\n'));
    } else {
      const rendered = renderSite(inputs, { standIn: args.includes('--stand-in') });
      const result = await writeSite('.', rendered, { images: !args.includes('--no-images') });
      console.log(`built ${result.pages} pages, ${result.cards} social images made`);
      if (rendered.waiting.length) console.log(`provider pages waiting for a real signup: ${rendered.waiting.join(', ')}`);
      if (rendered.pending.length) console.log(`copy pending in site/pages/copy.md for ${rendered.pending.length} keys: ${rendered.pending.join(', ')}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
