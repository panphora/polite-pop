import { readFileSync, writeFileSync, readdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const RELEASE_FILE = 'site/shared/release.js';
export const folderFor = version => `polite-pop-v${version}`;
export const aliasFor = version => `v${version.split('.')[0]}`;

export function readVersions(root = '.') {
  return {
    pkg: JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version,
    library: /export const VERSION = '([^']+)'/.exec(readFileSync(join(root, 'src/index.js'), 'utf8'))?.[1],
  };
}

export function checkVersion({ pkg, library }) {
  if (!/^\d+\.\d+\.\d+$/.test(pkg)) throw new Error(`package.json says ${pkg}, which is not a release version: set x.y.z first`);
  if (library !== pkg) throw new Error(`src/index.js says VERSION ${library} but package.json says ${pkg}: make them the same`);
}

export function releasedOn(ref, folder, root = '.') {
  return execFileSync('git', ['ls-tree', '--name-only', ref, '--', `${folder}/`], { cwd: root, encoding: 'utf8' }).trim() !== '';
}

export function pointSiteAt(source, version) {
  const line = /^const VERSION = '[^']*';$/m;
  if (!line.test(source)) throw new Error(`${RELEASE_FILE} has no "const VERSION = '…';" line`);
  return source.replace(line, `const VERSION = '${version}';`);
}

const runBuild = root => folder => execFileSync(process.execPath, ['scripts/build.mjs', folder], { cwd: root, stdio: 'inherit' });

export function release({ root = '.', ref = 'main', build = runBuild(root) } = {}) {
  const versions = readVersions(root);
  checkVersion(versions);
  const folder = folderFor(versions.pkg);
  if (releasedOn(ref, folder, root)) throw new Error(`${folder}/ is already on ${ref}, so live sites may load it: never rebuild it, release a new version instead`);
  rmSync(join(root, folder), { recursive: true, force: true });
  build(folder);
  const file = join(root, RELEASE_FILE);
  writeFileSync(file, pointSiteAt(readFileSync(file, 'utf8'), versions.pkg));
  return { folder };
}

export function promote({ root = '.' } = {}) {
  const { pkg } = readVersions(root);
  const folder = folderFor(pkg);
  const alias = aliasFor(pkg);
  if (!existsSync(join(root, folder, 'integrity.json'))) throw new Error(`${folder}/ has not been built: run node scripts/release.mjs first`);
  rmSync(join(root, alias), { recursive: true, force: true });
  cpSync(join(root, folder), join(root, alias), { recursive: true });
  return { folder, alias };
}

export function readyToPublish({ root = '.' } = {}) {
  const problems = [];
  try {
    checkVersion(readVersions(root));
  } catch (error) {
    problems.push(error.message);
  }
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  for (const placeholder of new Set(readme.match(/\{\{[\w.-]+\}\}/g))) problems.push(`README.md still holds the copy placeholder ${placeholder}`);
  const characters = new Set(readdirSync(join(root, 'src/characters')).map(file => file.replace(/\.js$/, '')));
  for (const [, id] of readme.matchAll(/['"]polite-pop\/characters\/([\w-]+)['"]/g)) {
    if (!characters.has(id)) problems.push(`README.md imports polite-pop/characters/${id}, which src/characters/ does not have`);
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  try {
    if (args.includes('--check')) {
      const problems = readyToPublish();
      for (const problem of problems) console.error(problem);
      if (problems.length) process.exit(1);
      console.log('ready to publish');
    } else if (args.includes('--alias')) {
      const { folder, alias } = promote();
      console.log(`copied ${folder}/ to ${alias}/, the self-updating address`);
    } else {
      const { folder } = release();
      console.log(`built ${folder}/ and pointed ${RELEASE_FILE} at it; run node scripts/release.mjs --alias to copy it to the self-updating folder (one week after any release after 2.0.0)`);
    }
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
