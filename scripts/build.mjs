import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BUDGET_GZIP = 32 * 1024;
export const CHARACTER_BUDGET = { vector: 6 * 1024, raster: 40 * 1024, sprite: 8 * 1024 };
export const ART_BUDGET = 250 * 1024;
export const VIDEO_BUDGET = 128 * 1024;
const NOT_CHARACTERS = ['rig.js', 'sprite.js', 'wave-line.js'];
export const WORKER_SOURCE = 'src/video/worker-source.js';

const sri = bytes => `sha384-${createHash('sha384').update(bytes).digest('base64')}`;
const gzipOf = file => gzipSync(readFileSync(file), { level: 9 }).length;

export function characterIds(dir = 'src/characters') {
  return readdirSync(dir).filter(file => file.endsWith('.js') && !NOT_CHARACTERS.includes(file)).map(file => file.slice(0, -3)).sort();
}

export async function workerModule() {
  const { outputFiles } = await build({ stdin: { contents: "import { listen } from './worker.js';\nlisten(self);\n", resolveDir: resolve('src/video'), sourcefile: 'worker-entry.js' }, bundle: true, format: 'iife', minify: true, target: 'es2020', legalComments: 'none', write: false, logLevel: 'silent' });
  return `export default ${JSON.stringify(outputFiles[0].text.trim())};\n`;
}

export async function buildLibrary(outdir = 'dist/v2', { dir = 'src/characters' } = {}) {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const banner = { js: `/*! Polite Pop v${version} | MIT | https://politepop.com */` };
  const common = { bundle: true, target: 'es2020', banner, legalComments: 'none', logLevel: 'silent' };
  mkdirSync(join(outdir, 'characters'), { recursive: true });

  const characters = [];
  for (const id of characterIds(dir)) {
    const file = `characters/${id}.min.js`;
    const entry = `import character from ${JSON.stringify(resolve(dir, `${id}.js`))};\ndocument.dispatchEvent(new CustomEvent('politepop:character', { detail: character }));\n`;
    await build({ ...common, stdin: { contents: entry, resolveDir: process.cwd(), sourcefile: `${id}-entry.js` }, format: 'iife', minify: true, define: { 'import.meta.url': 'document.currentScript.src' }, outfile: join(outdir, file) });
    const art = join(dir, `${id}.avif`);
    const artBytes = existsSync(art) ? statSync(art).size : 0;
    if (artBytes) copyFileSync(art, join(outdir, 'characters', `${id}.avif`));
    const video = join(dir, `${id}.avc`);
    const videoBytes = existsSync(video) ? statSync(video).size : 0;
    if (videoBytes) copyFileSync(video, join(outdir, 'characters', `${id}.avc`));
    const source = readFileSync(join(dir, `${id}.js`), 'utf8');
    const kind = source.includes('spriteCharacter') ? 'sprite' : source.includes('data:image/') ? 'raster' : 'vector';
    characters.push({ id, file, gzip: gzipOf(join(outdir, file)), kind, budget: CHARACTER_BUDGET[kind], artBytes, videoBytes, integrity: sri(readFileSync(join(outdir, file))) });
  }

  const define = { __POLITE_POP_CHARACTERS__: JSON.stringify(Object.fromEntries(characters.map(c => [c.id, c.integrity]))) };
  await build({ ...common, entryPoints: ['src/auto.js'], format: 'iife', minify: true, define, outfile: join(outdir, 'polite-pop.min.js') });
  await build({ ...common, entryPoints: ['src/auto.js'], format: 'iife', define, outfile: join(outdir, 'polite-pop.js') });
  await build({ ...common, entryPoints: ['src/index.js'], format: 'esm', minify: true, define, outfile: join(outdir, 'polite-pop.esm.js') });

  const integrity = Object.fromEntries(['polite-pop.min.js', 'polite-pop.js', 'polite-pop.esm.js'].map(file => [file, sri(readFileSync(join(outdir, file)))]));
  for (const c of characters) {
    integrity[c.file] = c.integrity;
    if (c.artBytes) integrity[`characters/${c.id}.avif`] = sri(readFileSync(join(outdir, 'characters', `${c.id}.avif`)));
    if (c.videoBytes) integrity[`characters/${c.id}.avc`] = sri(readFileSync(join(outdir, 'characters', `${c.id}.avc`)));
  }
  writeFileSync(join(outdir, 'integrity.json'), `${JSON.stringify(integrity, null, 2)}\n`);
  return { outdir, gzip: gzipOf(join(outdir, 'polite-pop.min.js')), budget: BUDGET_GZIP, integrity, characters };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const worker = await workerModule();
  if (!existsSync(WORKER_SOURCE) || readFileSync(WORKER_SOURCE, 'utf8') !== worker) {
    writeFileSync(WORKER_SOURCE, worker);
    console.log(`wrote ${WORKER_SOURCE}`);
  }
  const result = await buildLibrary(process.argv[2]);
  console.log(`built ${result.outdir}: polite-pop.min.js ${result.gzip} bytes gzipped (budget ${result.budget})`);
  let over = result.gzip > result.budget;
  for (const c of result.characters) {
    console.log(`  ${c.file}: ${c.gzip} bytes gzipped (${c.kind} budget ${c.budget})${c.artBytes ? `, characters/${c.id}.avif ${c.artBytes} bytes (budget ${ART_BUDGET})` : ''}${c.videoBytes ? `, characters/${c.id}.avc ${c.videoBytes} bytes (budget ${VIDEO_BUDGET})` : ''}`);
    over ||= c.gzip > c.budget || c.artBytes > ART_BUDGET || c.videoBytes > VIDEO_BUDGET;
  }
  if (over) {
    console.error('over the size budget');
    process.exit(1);
  }
}
