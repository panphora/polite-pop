import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';

export const LIVE = 'https://cdn.politepop.com/';

export const FROZEN = [
  /^polite-pop-v1\.4\.17\//,
  /^polite-pop-v1\.5\.0\//,
  /^polite-pop-v2\.\d+\.\d+\//,
  /^v1\.0\.0-beta\//,
  /^v1\.2\.4-beta\//,
  /^demo\/demo\.js$/,
  /^demo\/circular-progress\.css$/,
  /^secret\//,
];

const git = (args, input) => execFileSync('git', args, { encoding: 'utf8', input, maxBuffer: 1 << 28 });
const blobBytes = id => execFileSync('git', ['cat-file', 'blob', id], { maxBuffer: 1 << 28 });
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

export function frozenFiles(ref = 'main') {
  return git(['ls-tree', '-r', ref])
    .trim()
    .split('\n')
    .map(line => {
      const [meta, path] = line.split('\t');
      return { blob: meta.split(' ')[2], path };
    })
    .filter(file => FROZEN.some(pattern => pattern.test(file.path)));
}

export function changedFrozenFiles(ref = 'main') {
  const files = frozenFiles(ref);
  const present = files.filter(file => existsSync(file.path));
  const hashes = present.length ? git(['hash-object', '--stdin-paths'], present.map(file => file.path).join('\n')).trim().split('\n') : [];
  const changed = present.filter((file, i) => hashes[i] !== file.blob).map(file => file.path);
  const missing = files.filter(file => !existsSync(file.path)).map(file => file.path);
  return { total: files.length, changed, missing };
}

export async function liveFrozenFiles({ ref = 'main', base = LIVE, fetch = globalThis.fetch, concurrency = 8, retryAfter = 1000 } = {}) {
  const root = base.endsWith('/') ? base : `${base}/`;
  const get = async address => {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch(address, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
        if (response.status < 500 || attempt) return response;
      } catch (error) {
        if (attempt) throw error;
      }
      await new Promise(resolve => setTimeout(resolve, retryAfter));
    }
  };
  const files = frozenFiles(ref);
  const queue = [...files];
  const changed = [];
  const missing = [];
  const worker = async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      try {
        const response = await get(new URL(file.path, root).href);
        if (response.status !== 200) missing.push(`${file.path} (${response.status})`);
        else if (sha256(Buffer.from(await response.arrayBuffer())) !== sha256(blobBytes(file.blob))) changed.push(file.path);
      } catch (error) {
        missing.push(`${file.path} (${error.name === 'TimeoutError' ? 'timed out' : error.message})`);
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  return { total: files.length, base: root, changed: changed.sort(), missing: missing.sort() };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const live = args.includes('--live');
  const rest = args.filter(arg => arg !== '--live');
  const ref = rest.find(arg => !/^https?:\/\//.test(arg)) || 'main';
  const result = live ? await liveFrozenFiles({ ref, base: rest.find(arg => /^https?:\/\//.test(arg)) || LIVE }) : changedFrozenFiles(ref);
  if (result.total === 0) {
    console.error(`no frozen files found on ${ref}: wrong ref or wrong folder`);
    process.exit(1);
  }
  for (const path of result.changed) console.error(`changed: ${path}`);
  for (const path of result.missing) console.error(`missing: ${path}`);
  if (result.changed.length || result.missing.length) process.exit(1);
  console.log(`frozen v1 files: ${result.total} checked against ${live ? `${result.base} (bytes from ${ref})` : ref}, 0 changed, 0 missing`);
}
