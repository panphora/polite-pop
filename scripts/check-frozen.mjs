import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';

export const FROZEN = [
  /^polite-pop-v1\.4\.17\//,
  /^polite-pop-v1\.5\.0\//,
  /^v1\.0\.0-beta\//,
  /^v1\.2\.4-beta\//,
  /^demo\/demo\.js$/,
  /^demo\/circular-progress\.css$/,
  /^secret\//,
];

const git = (args, input) => execFileSync('git', args, { encoding: 'utf8', input, maxBuffer: 1 << 28 });

export function changedFrozenFiles(ref = 'main') {
  const files = git(['ls-tree', '-r', ref])
    .trim()
    .split('\n')
    .map(line => {
      const [meta, path] = line.split('\t');
      return { blob: meta.split(' ')[2], path };
    })
    .filter(file => FROZEN.some(pattern => pattern.test(file.path)));
  const present = files.filter(file => existsSync(file.path));
  const hashes = present.length ? git(['hash-object', '--stdin-paths'], present.map(file => file.path).join('\n')).trim().split('\n') : [];
  const changed = present.filter((file, i) => hashes[i] !== file.blob).map(file => file.path);
  const missing = files.filter(file => !existsSync(file.path)).map(file => file.path);
  return { total: files.length, changed, missing };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ref = process.argv[2] || 'main';
  const { total, changed, missing } = changedFrozenFiles(ref);
  if (total === 0) {
    console.error(`no frozen files found on ${ref}: wrong ref or wrong folder`);
    process.exit(1);
  }
  for (const path of changed) console.error(`changed: ${path}`);
  for (const path of missing) console.error(`missing: ${path}`);
  if (changed.length || missing.length) process.exit(1);
  console.log(`frozen v1 files: ${total} checked against ${ref}, 0 changed, 0 missing`);
}
