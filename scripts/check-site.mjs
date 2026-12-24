import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { PENDING as COPY_PENDING } from '../site/pages/copy.js';

export const ORIGIN = 'https://politepop.com';
export const PENDING = {};
export const NOT_FOUND = '404.html';
export const LEGACY = ['/screencast/'];
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'out', 'site', 'test', 'examples', 'scripts', 'src', 'wordpress', 'polite-pop-v1.4.17', 'polite-pop-v1.5.0', 'v1.0.0-beta', 'v1.2.4-beta', 'secret']);
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

const decode = text => text.replace(/&(?:amp|lt|gt|quot|#39);/g, entity => ENTITIES[entity]);

function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)].map(([, name, value]) => [name.toLowerCase(), decode(value)]));
}

export function readPage(html) {
  const tags = [...html.matchAll(/<(meta|link|a|script|img|iframe)\b[^>]*>/gi)].map(([source, tag]) => ({ ...attrs(source), tag: tag.toLowerCase() }));
  const meta = key => tags.find(tag => tag.tag === 'meta' && (tag.name === key || tag.property === key))?.content ?? null;
  const head = /<title>([\s\S]*?)<\/title>/i.exec(html);
  return {
    title: head ? decode(head[1].trim()) : null,
    description: meta('description'),
    canonical: tags.find(tag => tag.tag === 'link' && tag.rel === 'canonical')?.href ?? null,
    image: meta('og:image'),
    noindex: /noindex/i.test(meta('robots') || ''),
    h1: (html.match(/<h1[\s>]/gi) || []).length,
    jsonld: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(match => match[1]),
    links: tags.filter(tag => tag.tag !== 'meta').flatMap(tag => [tag.href, tag.src]).filter(Boolean),
    text: html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' '),
    markup: html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, ' '),
  };
}

export function readRedirects(root) {
  const file = join(root, '_redirects');
  if (!existsSync(file)) return { rules: [], problems: [] };
  const rules = [];
  const problems = [];
  readFileSync(file, 'utf8').split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const [from, to, code, ...rest] = line.split(/\s+/);
    if (!to || code !== '301' || rest.length) problems.push(`_redirects line ${i + 1} must be "from to 301": ${line}`);
    else rules.push({ from, to });
  });
  return { rules, problems };
}

function walk(root, dir, take, found = []) {
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (entry.isDirectory() && !SKIP_DIRS.has(entry.name) && !(dir === '' && entry.name.startsWith('.'))) walk(root, join(dir, entry.name), take, found);
    else if (entry.isFile()) {
      const item = take(dir.split('\\').join('/'), entry.name);
      if (item) found.push(item);
    }
  }
  return found;
}

export const findPages = (root, dir = '') => walk(root, dir, (at, name) => name === 'index.html' && `/${at ? `${at}/` : ''}`);
export const findHtml = root => walk(root, '', (at, name) => name.endsWith('.html') && (at ? `${at}/${name}` : name));

function changedToday(root, path) {
  try {
    return execFileSync('git', ['status', '--porcelain', '--', join(path.slice(1), 'index.html')], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().length > 0;
  } catch {
    return false;
  }
}

function lastChange(root, path) {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', join(path.slice(1), 'index.html')], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null;
  } catch {
    return null;
  }
}

export function checkSite({ root = '.', pending = PENDING, legacy = LEGACY, allowStandIn = false, release = false, today = new Date().toISOString().slice(0, 10), write = true } = {}) {
  const { rules, problems: redirectProblems } = readRedirects(root);
  const redirectFrom = new Map(rules.map(rule => [rule.from, rule.to]));
  const pages = findPages(root).filter(path => !redirectFrom.has(path) && !legacy.includes(path)).sort();
  const exists = path => existsSync(join(root, path));
  const resolves = path => pending[path] !== undefined || redirectFrom.has(path) || (path.endsWith('/') ? exists(join(path, 'index.html')) : exists(path));
  const problems = [...redirectProblems];
  if (release) for (const [path, why] of Object.entries(pending)) problems.push(`pending ${path}: ${why} (release needs it done)`);
  const held = [];
  const seen = { title: new Map(), description: new Map() };
  const passed = [];
  const copyProblems = page => {
    const own = [];
    if (/\{\{[\w.-]+\}\}|\[COPY:|COPY-TODO\(/.test(page.markup)) own.push('copy placeholders left in the page');
    if (!allowStandIn && /\[stand-in\]/.test(page.markup)) own.push('stand-in copy left in the page');
    return own;
  };
  const linkProblems = page => {
    const own = [];
    for (const link of page.links) {
      const local = link.startsWith(`${ORIGIN}/`) ? link.slice(ORIGIN.length) : link;
      if (!local.startsWith('/') || local.startsWith('//')) continue;
      if (link === page.canonical || link === page.image) continue;
      const target = decodeURI(local.split('#')[0].split('?')[0]) || '/';
      if (redirectFrom.has(target)) own.push(`links to ${target}, which redirects to ${redirectFrom.get(target)}: link there directly`);
      else if (!resolves(target)) own.push(`broken link to ${target}`);
    }
    return own;
  };

  for (const { to } of rules) {
    const target = to.startsWith(ORIGIN) ? to.slice(ORIGIN.length) : to;
    if (target.startsWith('/') && !resolves(target.split('#')[0].split('?')[0] || '/')) problems.push(`_redirects points to ${to}, which does not exist`);
  }

  for (const path of pages) {
    const page = readPage(readFileSync(join(root, path, 'index.html'), 'utf8'));
    const waiting = page.markup.includes(COPY_PENDING);
    if (waiting && release) problems.push(`${path}: copy pending in site/pages/copy.md (release needs it written)`);
    const own = [];
    if (!page.title) own.push('no title');
    else if (page.title.length > 60) own.push(`title is ${page.title.length} characters (60 at most)`);
    if (!page.description) own.push('no description');
    else if (page.description.length < 120 || page.description.length > 155) own.push(`description is ${page.description.length} characters (120 to 155)`);
    if (page.h1 !== 1) own.push(`${page.h1} h1 elements (exactly 1)`);
    if (!page.canonical) own.push('no canonical link');
    else if (page.canonical !== `${ORIGIN}${path}`) own.push(`canonical is ${page.canonical}, not ${ORIGIN}${path}`);
    if (!page.image) own.push('no og:image');
    else if (!page.image.startsWith(`${ORIGIN}/`) || !exists(page.image.slice(ORIGIN.length))) own.push(`social image ${page.image} does not exist`);
    for (const block of page.jsonld) {
      try {
        JSON.parse(block);
      } catch {
        own.push('structured data that does not parse');
      }
    }
    own.push(...copyProblems(page), ...linkProblems(page));
    for (const field of ['title', 'description']) {
      if (!page[field] || page.noindex) continue;
      const other = seen[field].get(page[field]);
      if (other) own.push(`same ${field} as ${other}`);
      else seen[field].set(page[field], path);
    }
    if (pending[path] !== undefined || waiting) {
      held.push(...(waiting ? [`${path}: copy pending in site/pages/copy.md`] : []), ...own.map(problem => `${path}: ${problem}`));
      if (!own.length && !page.noindex) passed.push(path);
    } else {
      problems.push(...own.map(problem => `${path}: ${problem}`));
      if (!own.length && !page.noindex) passed.push(path);
    }
  }

  const notFound = `/${NOT_FOUND}`;
  if (!exists(notFound)) {
    problems.push(`no ${NOT_FOUND}: without it Cloudflare Pages answers every unknown address with the homepage and status 200`);
  } else {
    const page = readPage(readFileSync(join(root, NOT_FOUND), 'utf8'));
    const own = [...copyProblems(page), ...linkProblems(page)];
    if (!page.noindex) own.push('no noindex');
    if (page.canonical) own.push(`a canonical link to ${page.canonical}, on a page served at every unknown address`);
    for (const link of page.links) if (!/^(\/|#|https?:|mailto:)/.test(link)) own.push(`relative link ${link}, which breaks below the top folder`);
    (pending[notFound] !== undefined ? held : problems).push(...own.map(problem => `${notFound}: ${problem}`));
  }

  let sitemap = null;
  if (!problems.length) {
    const urls = passed.map(path => `  <url><loc>${ORIGIN}${path}</loc><lastmod>${changedToday(root, path) ? today : lastChange(root, path) || today}</lastmod></url>`);
    sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
    if (write) writeFileSync(join(root, 'sitemap.xml'), sitemap);
  }
  return { pages, problems, held, passed, sitemap };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = checkSite({ allowStandIn: process.argv.includes('--allow-stand-in'), release: process.argv.includes('--release') });
  for (const [path, why] of Object.entries(PENDING)) console.log(`pending ${path}: ${why}`);
  for (const line of result.held) console.log(`  held, not counted: ${line}`);
  for (const line of result.problems) console.error(line);
  console.log(`checked ${result.pages.length} pages, ${result.problems.length} problems, ${result.sitemap ? 'sitemap written' : 'sitemap not written'}`);
  if (result.problems.length) process.exit(1);
}