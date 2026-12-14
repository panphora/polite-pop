import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BUDGET_GZIP = 12 * 1024;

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

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await buildLibrary(process.argv[2]);
  console.log(`built ${result.outdir}: polite-pop.min.js ${result.gzip} bytes gzipped (budget ${result.budget})`);
  if (result.gzip > result.budget) {
    console.error('over the size budget');
    process.exit(1);
  }
}
