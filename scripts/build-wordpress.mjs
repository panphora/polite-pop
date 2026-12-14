import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildLibrary, buildCharacters } from './build.mjs';
import { zip } from '../site/configurator/zip.js';

export const PLUGIN = 'wordpress/polite-pop';
const SHIPPED = /^polite-pop(\.[a-z0-9-]+)?\.min\.js$|^polite-pop\.js$/;
const PLACEHOLDER = /\{\{[a-z]+\.[\w.]+\}\}/g;

export async function buildPluginScripts(outdir = join(PLUGIN, 'js')) {
  rmSync(outdir, { recursive: true, force: true });
  const core = await buildLibrary(outdir);
  const characters = await buildCharacters(outdir, { coreGzip: core.gzip });
  for (const file of readdirSync(outdir)) if (!SHIPPED.test(file)) rmSync(join(outdir, file));
  return { core, characters, files: readdirSync(outdir).sort() };
}

export function pluginVersions(dir = PLUGIN) {
  const main = readFileSync(join(dir, 'polite-pop.php'), 'utf8');
  const readme = readFileSync(join(dir, 'readme.txt'), 'utf8');
  return {
    header: /^ \* Version:\s*(\S+)/m.exec(main)?.[1],
    constant: /define\( 'POLITE_POP_VERSION', '([^']+)' \)/.exec(main)?.[1],
    stable: /^Stable tag:\s*(\S+)/m.exec(readme)?.[1],
  };
}

const walk = dir => readdirSync(dir, { withFileTypes: true }).filter(entry => !entry.name.startsWith('.')).flatMap(entry => (entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]));

export function leftPlaceholders(dir = PLUGIN) {
  return walk(dir).filter(file => !file.startsWith(join(dir, 'js'))).flatMap(file => (readFileSync(file, 'utf8').match(PLACEHOLDER) || []).map(found => `${relative(dir, file)}: ${found}`));
}

export async function pluginZip(dir = PLUGIN, outdir = 'dist', { version = JSON.parse(readFileSync('package.json', 'utf8')).version } = {}) {
  const versions = pluginVersions(dir);
  const problems = [];
  if (version.includes('-')) problems.push(`package.json is at ${version}, a pre-release`);
  if (new Set(Object.values(versions)).size !== 1 || !versions.header) problems.push(`plugin versions disagree: ${JSON.stringify(versions)}`);
  problems.push(...leftPlaceholders(dir).map(found => `copy placeholder left in ${found}`));
  if (problems.length) throw new Error(`not zipping the WordPress plugin:\n${problems.join('\n')}`);
  await buildPluginScripts(join(dir, 'js'));
  const files = walk(dir).sort().map(file => ({ name: `polite-pop/${relative(dir, file).split('\\').join('/')}`, bytes: readFileSync(file) }));
  mkdirSync(outdir, { recursive: true });
  const out = join(outdir, `polite-pop-wordpress-${versions.header}.zip`);
  writeFileSync(out, zip(files));
  return { out, files: files.map(f => f.name) };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--zip')) {
    try {
      const { out, files } = await pluginZip();
      console.log(`wrote ${out} (${files.length} files)`);
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  } else {
    const { files } = await buildPluginScripts();
    console.log(`built ${join(PLUGIN, 'js')}: ${files.join(', ')}`);
  }
}
