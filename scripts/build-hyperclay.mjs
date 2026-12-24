import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const CDN = 'https://cdn.politepop.com/';
export const PAGES = ['index.html', '404.html', 'how-it-works', 'docs', 'compare', 'characters', 'setup', 'privacy', 'license', 'changelog'];
export const FILES = ['robots.txt', 'sitemap.xml', 'favicon.ico', 'LICENSE.md'];
export const CODE = ['site', 'src', 'website-assets'];
const LEFT_OUT = /\.(avif|avc)$/;
const LIBRARY = /^(polite-pop-v\d[\w.-]*|v\d[\w.-]*|secret)$/;
const OLD_DEMO = ['demo/demo.js', 'demo/circular-progress.css'];
export const HOSTED_REDIRECTS = [
  `/member/downloads/* ${CDN}member/downloads/:splat 301`,
  '/screencast/ / 301',
  '/screencast / 301',
];

const FOLDER = /^[a-z0-9_-]+$/;
const PAGE = /^[a-z0-9_-]+\.(html|htmlclay)$/;
const HTML_LIKE = /\.(htm|shtml|xht|xhtml)$/i;
const MAX_FOLDER_DEPTH = 5;

function walk(dir, rel = '') {
  return readdirSync(join(dir, rel), { withFileTypes: true }).flatMap(entry => {
    const path = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.name.startsWith('.')) return [];
    return entry.isDirectory() ? walk(dir, path) : [path];
  });
}

export function refusalFor(path, to = 'politepop') {
  const segments = `${to}/${path}`.split('/');
  const name = segments.at(-1);
  const folders = segments.slice(0, -1);
  if (folders.length > MAX_FOLDER_DEPTH) return 'too deep';
  if (folders.some(folder => !FOLDER.test(folder))) return 'folder name';
  if (/\.(html|htmlclay)$/.test(name) && !PAGE.test(name)) return 'page name';
  if (HTML_LIKE.test(name)) return 'html-like name';
  return null;
}

export function libraryRedirects(root) {
  const folders = readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory() && LIBRARY.test(entry.name)).map(entry => entry.name).sort();
  return [
    ...folders.map(folder => `/${folder}/* ${CDN}${folder}/:splat 301`),
    ...OLD_DEMO.filter(file => existsSync(join(root, file))).map(file => `/${file} ${CDN}${file} 301`),
  ];
}

const redirected = redirects => redirects.split('\n').map(line => line.trim().split(/\s+/)[0]).filter(from => from?.startsWith('/'));

export function missingReferences(out) {
  const files = new Set(walk(out));
  const from = redirected(readFileSync(join(out, '_redirects'), 'utf8'));
  const caught = path => from.some(rule => (rule.endsWith('/*') ? path.startsWith(rule.slice(0, -1)) : rule === path));
  const exists = path => {
    const clean = decodeURI(path.split(/[?#]/)[0]).replace(/^\//, '');
    return clean === '' || files.has(clean) || files.has(`${clean.replace(/\/$/, '')}/index.html`) || files.has(`${clean}.html`);
  };
  const missing = [];
  for (const file of files) {
    if (!/\.(html|css)$/.test(file)) continue;
    const text = readFileSync(join(out, file), 'utf8');
    for (const [, path] of text.matchAll(/(?:src|href)="(\/(?!\/)[^"]*)"|url\(["']?(\/(?!\/)[^"')]+)["']?\)/g).map(m => [m[0], m[1] || m[2]])) {
      if (!exists(path) && !caught(path.split(/[?#]/)[0])) missing.push(`${file}: ${path}`);
    }
  }
  return missing;
}

export function buildHyperclay({ root = '.', out = 'out/hyperclay', to = 'politepop' } = {}) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const copied = [];
  for (const entry of [...PAGES, ...FILES, ...CODE]) {
    const from = join(root, entry);
    if (!existsSync(from)) throw new Error(`${entry} is missing: build the site first (node scripts/build-site.mjs)`);
    const paths = statSync(from).isDirectory() ? walk(root, entry) : [entry];
    for (const path of paths) {
      if (LEFT_OUT.test(path)) continue;
      mkdirSync(join(out, path, '..'), { recursive: true });
      cpSync(join(root, path), join(out, path));
      copied.push(path);
    }
  }
  const redirects = `${readFileSync(join(root, '_redirects'), 'utf8').trimEnd()}\n${[...libraryRedirects(root), ...HOSTED_REDIRECTS].join('\n')}\n`;
  writeFileSync(join(out, '_redirects'), redirects);
  copied.push('_redirects');
  const refused = copied.map(path => [path, refusalFor(path, to)]).filter(([, why]) => why);
  if (refused.length) throw new Error(`Hyperclay would refuse ${refused.length} paths:\n${refused.map(([path, why]) => `  ${path} (${why})`).join('\n')}`);
  const missing = missingReferences(out);
  if (missing.length) throw new Error(`pages link to files that were not copied:\n${missing.map(line => `  ${line}`).join('\n')}`);
  return { files: copied.length, out };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { files, out } = buildHyperclay({ out: process.argv[2] || 'out/hyperclay' });
    console.log(`built ${out}/ with ${files} files for a Hyperclay site folder; publish it with: npx -y @panphora/claycli publish ${out} politepop --dry-run`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
