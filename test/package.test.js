import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { transform } from 'esbuild';
import { JSDOM } from 'jsdom';
import { buildLibrary, ART_BUDGET, VIDEO_BUDGET } from '../scripts/build.mjs';
import { createPolitePop } from '../src/index.js';
import { DEFAULTS, WAIT_DAYS } from '../src/core/config.js';
import { NOTICE } from '../src/targets/notice.js';
import { READING, LEAVING, REACHED } from '../src/triggers/index.js';
import { PROVIDERS } from '../src/providers/index.js';
import wave from '../src/characters/wave.js';
import cat from '../src/characters/cat.js';
import catVideo from '../src/characters/cat.video.json' with { type: 'json' };
import { makeStage, drawStage } from '../src/targets/shelf.js';
import { RELEASE } from '../site/shared/release.js';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const ALLOWED = [/^package\.json$/, /^README\.md$/, /^LICENSE(\.md)?$/, /^index\.d\.ts$/, /^characters\.d\.ts$/, /^src\//, /^dist\/v2\/polite-pop(\.[a-z0-9-]+)?(\.min|\.esm)?\.js$/, /^dist\/v2\/integrity\.json$/, /^dist\/v2\/characters\//];

async function built() {
  await buildLibrary('dist/v2', { dir: 'test/fixtures/characters' });
}

const npm = (...args) => execFileSync('npm', [...args, '--ignore-scripts', '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

function exportTargets(value) {
  if (value === null) return [];
  if (typeof value === 'string') return [value];
  return Object.values(value).flatMap(exportTargets);
}

test('npm pack ships only the library, its types, the readme and the licence, and every export points at a packed file', async () => {
  await built();
  const [report] = JSON.parse(npm('pack', '--dry-run'));
  const files = report.files.map(f => f.path).sort();
  const strays = files.filter(path => !ALLOWED.some(rule => rule.test(path)));
  assert.deepEqual(strays, [], 'files outside the package list');
  assert.ok(files.some(path => /^dist\/v2\/characters\/[^/]+\.min\.js$/.test(path)), 'character files are packed');
  for (const must of ['package.json', 'README.md', 'LICENSE.md', 'index.d.ts', 'characters.d.ts', 'src/index.js', 'src/characters/wave.js', 'dist/v2/polite-pop.min.js', 'dist/v2/polite-pop.js', 'dist/v2/polite-pop.esm.js', 'dist/v2/integrity.json']) {
    assert.ok(files.includes(must), `${must} is missing from the package`);
  }
  for (const target of [pkg.main, pkg.types, pkg.unpkg, pkg.jsdelivr, ...exportTargets(pkg.exports)]) {
    const path = target.replace(/^\.\//, '');
    const found = path.includes('*') ? files.some(file => new RegExp(`^${path.replace(/[.]/g, '\\.').replace('*', '.+')}$`).test(file)) : files.includes(path);
    assert.ok(found, `${target} is named in package.json but not packed`);
  }
  const pictures = report.files.filter(f => /\.(avif|avc)$/.test(f.path));
  for (const picture of pictures) {
    const budget = picture.path.endsWith('.avc') ? VIDEO_BUDGET : ART_BUDGET;
    assert.ok(picture.size <= budget, `${picture.path} is ${picture.size} bytes (budget ${budget})`);
  }
  const rest = report.unpackedSize - pictures.reduce((sum, f) => sum + f.size, 0);
  assert.ok(rest < 544 * 1024, `the package unpacks to ${rest} bytes besides the character pictures`);
});

test('the packed package imports in plain Node, starts in jsdom, gives the wave, hides the rig and runs as a classic script', async () => {
  await built();
  const dir = mkdtempSync(join(tmpdir(), 'pp-pack-'));
  try {
    const [{ filename }] = JSON.parse(npm('pack', '--pack-destination', dir));
    const modules = join(dir, 'node_modules');
    mkdirSync(modules);
    execFileSync('tar', ['-xzf', join(dir, filename), '-C', modules]);
    renameSync(join(modules, 'package'), join(modules, 'polite-pop'));
    symlinkSync(realpathSync(resolve('node_modules/jsdom')), join(modules, 'jsdom'), 'dir');
    const out = join(dir, 'out.json');
    writeFileSync(join(dir, 'probe.mjs'), `
import { readFileSync, writeFileSync } from 'node:fs';
const result = {};
const library = await import('polite-pop');
result.windowAtImport = typeof globalThis.window;
result.exports = Object.keys(library).sort();
const { JSDOM } = await import('jsdom');
const dom = new JSDOM('<!doctype html><html><body><article><p>Post</p></article></body></html>', { url: 'https://example.com/post/', pretendToBeVisual: true });
await new Promise(done => (dom.window.document.readyState === 'loading' ? dom.window.document.addEventListener('DOMContentLoaded', done, { once: true }) : done()));
const PolitePop = library.createPolitePop(dom.window);
PolitePop({ text: 'Hello from npm', waitDays: false });
result.version = PolitePop.version;
result.shown = await PolitePop.show();
result.text = dom.window.document.querySelector('polite-pop')?.shadowRoot?.textContent || '';
result.state = PolitePop.state() !== null;
PolitePop.destroy();
const wave = (await import('polite-pop/characters/wave')).default;
result.wave = { id: wave.id, api: wave.api };
try {
  await import('polite-pop/characters/rig');
  result.rig = 'resolved';
} catch (error) {
  result.rig = error.code;
}
const classic = new JSDOM('<!doctype html><body><article><p>x</p></article></body>', { url: 'https://example.com/', runScripts: 'outside-only', pretendToBeVisual: true });
classic.window.eval(readFileSync(new URL(import.meta.resolve('polite-pop/dist/v2/polite-pop.min.js')), 'utf8'));
result.classic = typeof classic.window.PolitePop;
result.classicVersion = classic.window.PolitePop?.version;
dom.window.close();
classic.window.close();
writeFileSync(${JSON.stringify(out)}, JSON.stringify(result));
process.exit(0);
`);
    execFileSync(process.execPath, ['probe.mjs'], { cwd: dir, stdio: 'pipe', timeout: 30000 });
    const result = JSON.parse(readFileSync(out, 'utf8'));
    assert.equal(result.windowAtImport, 'undefined', 'importing must not need a browser window (server rendering)');
    assert.ok(result.exports.includes('createPolitePop'));
    assert.equal(result.shown, true);
    assert.match(result.text, /Hello from npm/);
    assert.equal(result.state, true);
    assert.equal(result.version, pkg.version);
    assert.deepEqual(result.wave, { id: 'wave', api: 1 });
    assert.equal(result.rig, 'ERR_PACKAGE_PATH_NOT_EXPORTED');
    assert.equal(result.classic, 'function');
    assert.equal(result.classicVersion, pkg.version);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the README tells npm and GitHub readers how to install, import, find the docs and work on the code', () => {
  const readme = readFileSync('README.md', 'utf8');
  for (const must of ['npm install polite-pop', "from 'polite-pop'", 'createPolitePop(window)', 'https://politepop.com/setup/', 'https://politepop.com/docs/', `${RELEASE.latest}polite-pop.min.js`, 'npm test', 'npm run release']) {
    assert.ok(readme.includes(must), must);
  }
});

function members(source, name) {
  const start = source.indexOf(`export interface ${name} `);
  assert.ok(start >= 0, `index.d.ts has no interface ${name}`);
  const body = source.slice(source.indexOf('{', start) + 1);
  const names = [];
  let depth = 0;
  for (const line of body.split('\n')) {
    if (depth === 0 && /^}/.test(line)) break;
    const match = depth === 0 && /^ {2}(?:readonly )?([A-Za-z_$][\w$]*)\??(?:<[^>]*>)?[:(]/.exec(line);
    if (match) names.push(match[1]);
    depth += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
  }
  return names.sort();
}

const sorted = list => [...new Set(list)].sort();

test('index.d.ts parses and names exactly the options and methods the library has', async () => {
  const source = readFileSync('index.d.ts', 'utf8');
  await transform(source, { loader: 'ts' });
  await transform(readFileSync('characters.d.ts', 'utf8'), { loader: 'ts' });
  assert.deepEqual(members(source, 'Config'), sorted([...Object.keys(DEFAULTS), 'asks']));
  assert.deepEqual(members(source, 'Ask'), sorted(['text', 'html', 'yes', 'no', 'notice', 'when', 'show', 'open']));
  assert.deepEqual(members(source, 'WaitDays'), sorted(Object.keys(WAIT_DAYS)));
  assert.deepEqual(members(source, 'NoticeOptions'), sorted(Object.keys(NOTICE).filter(key => !['text', 'yes', 'no'].includes(key))));
  assert.deepEqual(members(source, 'ReadingOptions'), sorted(Object.keys(READING)));
  assert.deepEqual(members(source, 'LeavingOptions'), sorted(Object.keys(LEAVING)));
  assert.deepEqual(members(source, 'ReachedOptions'), sorted(Object.keys(REACHED)));
  const win = new JSDOM('<!doctype html><p>x</p>', { url: 'https://example.com/' }).window;
  assert.deepEqual(members(source, 'PolitePop'), sorted(Object.keys(createPolitePop(win))));
  win.close();
  const adapters = members(source, 'ProviderAdapter');
  for (const provider of PROVIDERS) for (const key of Object.keys(provider)) assert.ok(adapters.includes(key), `ProviderAdapter has no ${key} (provider ${provider.id})`);
  const character = members(source, 'CharacterModule');
  for (const key of [...Object.keys(wave), ...Object.keys(cat)]) assert.ok(character.includes(key), `CharacterModule has no ${key}`);
  const page = new JSDOM('<!doctype html><p>x</p>', { url: 'https://example.com/' }).window;
  assert.deepEqual(members(source, 'Stage'), sorted(Object.keys(drawStage(makeStage(page.document), { width: 300, shelf: false, walk: true, right: false, screen: 16, dpr: 1 }))));
  page.close();
  assert.deepEqual(members(source, 'SpriteVideo'), sorted(Object.keys(catVideo)));
});
