import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { buildLibrary } from '../scripts/build.mjs';
import { checkVersion, pointSiteAt, release, promote, releasedOn, readyToPublish, folderFor } from '../scripts/release.mjs';
import { RELEASE, libraryFolder } from '../site/shared/release.js';

const root = new URL('..', import.meta.url).pathname;
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const dirs = [];
after(() => dirs.forEach(dir => rmSync(dir, { recursive: true, force: true })));

function scratch() {
  const dir = mkdtempSync(join(tmpdir(), 'pp-release-'));
  dirs.push(dir);
  return dir;
}

function repo({ version, onMain = [], readme = '# Polite Pop\n' }) {
  const dir = scratch();
  const put = (path, text) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  };
  const git = (...args) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args], { cwd: dir, stdio: 'ignore' });
  git('init', '-q', '-b', 'main');
  for (const path of onMain) put(path, 'released');
  put('package.json', JSON.stringify({ version }));
  put('src/index.js', `export const VERSION = '${version}';\n`);
  put('src/characters/wave.js', '');
  put('site/shared/release.js', "const VERSION = '0.0.1';\n\nexport const RELEASE = { version: VERSION };\n");
  put('README.md', readme);
  git('add', '-A');
  git('commit', '-q', '-m', 'start');
  return dir;
}

const sha384 = buffer => `sha384-${createHash('sha384').update(buffer).digest('base64')}`;
const filesIn = dir => readdirSync(dir, { recursive: true }).filter(name => statSync(join(dir, name)).isFile()).sort();
const sameFiles = (a, b) => {
  const names = filesIn(a);
  return JSON.stringify(names) === JSON.stringify(filesIn(b)) && names.every(name => readFileSync(join(a, name)).equals(readFileSync(join(b, name))));
};

test('a release refuses a pre-release version and a library that reports another version', () => {
  assert.throws(() => checkVersion({ pkg: '2.0.0-dev', library: '2.0.0-dev' }), /not a release version/);
  assert.throws(() => checkVersion({ pkg: '2.0.0', library: '2.0.0-dev' }), /src\/index\.js says VERSION 2\.0\.0-dev/);
  assert.doesNotThrow(() => checkVersion({ pkg: '2.0.0', library: '2.0.0' }));
});

test('pointing the site at a release rewrites only the version line', () => {
  const source = "const VERSION = '2.0.0';\n\nexport const RELEASE = { version: VERSION, other: '2.0.0' };\n";
  assert.equal(pointSiteAt(source, '2.0.1'), "const VERSION = '2.0.1';\n\nexport const RELEASE = { version: VERSION, other: '2.0.0' };\n");
  assert.throws(() => pointSiteAt("export const RELEASE = { folder: '/dist/v2/' };\n", '2.0.1'), /no "const VERSION/);
});

test('a release builds the new version folder and points the site at it', () => {
  const dir = repo({ version: '2.0.1', onMain: ['polite-pop-v2.0.0/polite-pop.min.js'] });
  const built = [];
  const build = folder => {
    built.push(folder);
    mkdirSync(join(dir, folder));
    writeFileSync(join(dir, folder, 'integrity.json'), '{}');
  };
  assert.deepEqual(release({ root: dir, build }), { folder: 'polite-pop-v2.0.1' });
  assert.deepEqual(built, ['polite-pop-v2.0.1']);
  assert.match(readFileSync(join(dir, 'site/shared/release.js'), 'utf8'), /^const VERSION = '2\.0\.1';$/m);
});

test('a release never rebuilds a version folder that is already on main', () => {
  const dir = repo({ version: '2.0.0', onMain: ['polite-pop-v2.0.0/polite-pop.min.js'] });
  let built = 0;
  assert.throws(() => release({ root: dir, build: () => built++ }), /polite-pop-v2\.0\.0\/ is already on main/);
  assert.equal(built, 0);
  assert.equal(readFileSync(join(dir, 'polite-pop-v2.0.0/polite-pop.min.js'), 'utf8'), 'released');
  assert.equal(releasedOn('main', 'polite-pop-v2.0.0', dir), true);
  assert.equal(releasedOn('main', 'polite-pop-v2.0.1', dir), false);
});

test('promoting replaces the self-updating folder with a copy of the release folder', () => {
  const dir = repo({ version: '2.3.0' });
  assert.throws(() => promote({ root: dir }), /polite-pop-v2\.3\.0\/ has not been built/);
  mkdirSync(join(dir, 'polite-pop-v2.3.0'));
  writeFileSync(join(dir, 'polite-pop-v2.3.0/integrity.json'), '{"polite-pop.min.js":"sha384-x"}');
  mkdirSync(join(dir, 'v2'));
  writeFileSync(join(dir, 'v2/polite-pop.old.min.js'), 'old');
  assert.deepEqual(promote({ root: dir }), { folder: 'polite-pop-v2.3.0', alias: 'v2' });
  assert.ok(sameFiles(join(dir, 'polite-pop-v2.3.0'), join(dir, 'v2')));
});

test('npm publish is refused while the README holds placeholders or imports a character that does not exist', () => {
  const waiting = repo({ version: '2.0.0', readme: "{{m8.readme.lede}}\n\n```js\nimport cat from 'polite-pop/characters/cat';\n```\n" });
  const problems = readyToPublish({ root: waiting });
  assert.ok(problems.includes('README.md still holds the copy placeholder {{m8.readme.lede}}'), problems.join('\n'));
  assert.ok(problems.some(problem => problem.includes('polite-pop/characters/cat')), problems.join('\n'));
  assert.deepEqual(readyToPublish({ root: repo({ version: '2.0.0-dev' }) }), ['package.json says 2.0.0-dev, which is not a release version: set x.y.z first']);
  assert.deepEqual(readyToPublish({ root: repo({ version: '2.0.0', readme: "Ready.\n\n```js\nimport wave from 'polite-pop/characters/wave';\n```\n" }) }), []);
});

test('the site, the package and the library agree on the release', () => {
  assert.equal(RELEASE.version, pkg.version);
  assert.equal(RELEASE.folder, `/${folderFor(pkg.version)}/`);
  assert.equal(RELEASE.pinned, `https://cdn.politepop.com/${folderFor(pkg.version)}/`);
  assert.equal(RELEASE.latest, `https://cdn.politepop.com/v${pkg.version.split('.')[0]}/`);
});

test('the release folder holds what the build makes from src today, and its integrity.json is right', async () => {
  const folder = join(root, folderFor(RELEASE.version));
  const names = filesIn(folder);
  const integrity = JSON.parse(readFileSync(join(folder, 'integrity.json'), 'utf8'));
  assert.deepEqual(Object.keys(integrity).sort(), names.filter(name => name !== 'integrity.json'));
  for (const [name, hash] of Object.entries(integrity)) assert.equal(hash, sha384(readFileSync(join(folder, name))), name);
  if (releasedOn('main', folderFor(RELEASE.version), root)) return;
  const fresh = scratch();
  await buildLibrary(fresh);
  assert.deepEqual(filesIn(fresh), names);
  for (const name of names) assert.ok(readFileSync(join(fresh, name)).equals(readFileSync(join(folder, name))), `${folderFor(RELEASE.version)}/${name} is stale: run npm run release`);
});

test('the self-updating folder is a byte copy of one release folder', () => {
  const releases = readdirSync(root).filter(name => /^polite-pop-v2\.\d+\.\d+$/.test(name));
  assert.ok(releases.length >= 1);
  assert.ok(releases.some(name => sameFiles(join(root, name), join(root, 'v2'))), 'v2/ matches no release folder');
});

test('the site loads its library from cdn.politepop.com on the real hosts, which cannot hold dotted folders, and from its own folder everywhere else', () => {
  const at = hostname => libraryFolder({ location: { hostname } });
  for (const host of ['politepop.com', 'www.politepop.com', 'politepop.hyperclay.com']) assert.equal(at(host), RELEASE.pinned, host);
  for (const host of ['127.0.0.1', 'localhost', 'polite-pop.pages.dev', 'notpolitepop.com', 'politepop.com.evil.example']) assert.equal(at(host), RELEASE.folder, host);
});
