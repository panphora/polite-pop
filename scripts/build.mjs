import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BUDGET_GZIP = 20 * 1024;

export async function buildLibrary(outdir = 'dist/v2') {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const banner = { js: `/*! Polite Pop v${version} | MIT | https://politepop.com */` };
  const common = { bundle: true, target: 'es2020', banner, legalComments: 'none', logLevel: 'silent' };
  mkdirSync(outdir, { recursive: true });
  await build({ ...common, entryPoints: ['src/auto.js'], format: 'iife', minify: true, outfile: join(outdir, 'polite-pop.min.js') });
  await build({ ...common, entryPoints: ['src/auto.js'], format: 'iife', outfile: join(outdir, 'polite-pop.js') });
  await build({ ...common, entryPoints: ['src/index.js'], format: 'esm', minify: true, outfile: join(outdir, 'polite-pop.esm.js') });

  const files = ['polite-pop.min.js', 'polite-pop.js', 'polite-pop.esm.js'];
  const integrity = Object.fromEntries(files.map(file => {
    const bytes = readFileSync(join(outdir, file));
    return [file, `sha384-${createHash('sha384').update(bytes).digest('base64')}`];
  }));
  writeFileSync(join(outdir, 'integrity.json'), `${JSON.stringify(integrity, null, 2)}\n`);

  const gzip = gzipSync(readFileSync(join(outdir, 'polite-pop.min.js')), { level: 9 }).length;
  return { outdir, gzip, budget: BUDGET_GZIP, integrity };
}

export const CHARACTER_BUDGET = { vector: 6 * 1024, raster: 40 * 1024, sprite: 8 * 1024 };
export const ART_BUDGET = 160 * 1024;
const NOT_CHARACTERS = ['rig.js', 'sprite.js', 'wave.js'];

export function characterIds(dir = 'src/characters') {
  return readdirSync(dir).filter(file => file.endsWith('.js') && !NOT_CHARACTERS.includes(file)).map(file => file.slice(0, -3)).sort();
}

export async function buildCharacters(outdir = 'dist/v2', { dir = 'src/characters', coreGzip } = {}) {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const banner = { js: `/*! Polite Pop v${version} | MIT | https://politepop.com */` };
  const characters = [];
  for (const id of characterIds(dir)) {
    const file = `polite-pop.${id}.min.js`;
    const entry = `import { boot } from ${JSON.stringify(resolve('src/boot.js'))};\nimport character from ${JSON.stringify(resolve(dir, `${id}.js`))};\nboot([character]);\n`;
    await build({ stdin: { contents: entry, resolveDir: process.cwd(), sourcefile: `${id}-entry.js` }, bundle: true, target: 'es2020', banner, legalComments: 'none', logLevel: 'silent', format: 'iife', minify: true, define: { 'import.meta.url': 'document.currentScript.src' }, outfile: join(outdir, file) });
    const art = join(dir, 'art', `${id}.webp`);
    const artBytes = existsSync(art) ? statSync(art).size : 0;
    if (artBytes) {
      mkdirSync(join(outdir, 'art'), { recursive: true });
      copyFileSync(art, join(outdir, 'art', `${id}.webp`));
    }
    const gzip = gzipSync(readFileSync(join(outdir, file)), { level: 9 }).length;
    const source = readFileSync(join(dir, `${id}.js`), 'utf8');
    const kind = source.includes('spriteCharacter') ? 'sprite' : source.includes('data:image/') ? 'raster' : 'vector';
    characters.push({ id, file, gzip, extra: gzip - (coreGzip ?? 0), kind, budget: CHARACTER_BUDGET[kind], artBytes });
  }
  const integrityFile = join(outdir, 'integrity.json');
  const integrity = JSON.parse(readFileSync(integrityFile, 'utf8'));
  for (const { file } of characters) integrity[file] = `sha384-${createHash('sha384').update(readFileSync(join(outdir, file))).digest('base64')}`;
  writeFileSync(integrityFile, `${JSON.stringify(integrity, null, 2)}\n`);
  return characters;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await buildLibrary(process.argv[2]);
  console.log(`built ${result.outdir}: polite-pop.min.js ${result.gzip} bytes gzipped (budget ${result.budget})`);
  let over = result.gzip > result.budget;
  for (const c of await buildCharacters(result.outdir, { coreGzip: result.gzip })) {
    console.log(`  ${c.file}: adds ${c.extra} bytes gzipped (${c.kind} budget ${c.budget})${c.artBytes ? `, art/${c.id}.webp ${c.artBytes} bytes (budget ${ART_BUDGET})` : ''}`);
    over ||= c.extra > c.budget || c.artBytes > ART_BUDGET;
  }
  if (over) {
    console.error('over the size budget');
    process.exit(1);
  }
}
