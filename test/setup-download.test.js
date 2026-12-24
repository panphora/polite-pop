import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';
import { scriptTags, configScript, selfHostFiles, exampleHtml } from '../site/setup/snippet.js';
import { zip, crc32 } from '../site/setup/zip.js';
import { loadCatalog, pickCharacter } from '../site/setup/catalog.js';
import { RELEASE } from '../site/shared/release.js';
import { buildLibrary } from '../scripts/build.mjs';
import { tick } from './helpers/dom.js';

const INTEGRITY = { 'polite-pop.min.js': 'sha384-core', 'characters/cat.min.js': 'sha384-cat' };
const COPY = {
  exampleTitle: 'Example <page>',
  exampleHeading: 'A sample post',
  exampleBody: 'First part.\n\nSecond part & more.',
  exampleAgain: 'Start again',
  readmeTitle: 'Polite Pop',
  readmeIntro: 'Your files.',
  readmeUpload: 'Upload the folder.',
  readmePaste: 'Paste these two lines.',
  readmeTry: 'Open example.html.',
  readmeChange: 'Change it here:',
  readmeLicense: 'MIT.',
};

function scriptsIn(html) {
  const dom = new JSDOM(`<!doctype html><html><head>${html}</head><body></body></html>`, { runScripts: 'dangerously' });
  const result = { scripts: [...dom.window.document.querySelectorAll('script')], config: JSON.parse(JSON.stringify(dom.window.politePopConfig ?? null)) };
  dom.window.close();
  return result;
}

test('the pinned tag loads the exact release with its integrity hash, after the config', () => {
  const html = scriptTags({ character: 'cat' }, { integrity: INTEGRITY });
  const { scripts, config } = scriptsIn(html);
  assert.equal(scripts.length, 2);
  assert.deepEqual(config, { character: 'cat' });
  const tag = scripts[1];
  assert.equal(tag.getAttribute('src'), `${RELEASE.pinned}polite-pop.min.js`);
  assert.equal(tag.getAttribute('integrity'), 'sha384-core');
  assert.equal(tag.getAttribute('crossorigin'), 'anonymous');
  assert.equal(tag.hasAttribute('async'), true);
});

test('the self-updating tag has no integrity hash, and a pinned tag without a hash is refused', () => {
  const { scripts } = scriptsIn(scriptTags({}, { latest: true }));
  assert.equal(scripts[1].getAttribute('src'), RELEASE.latest + 'polite-pop.min.js');
  assert.equal(scripts[1].hasAttribute('integrity'), false);
  assert.throws(() => scriptTags({}, { integrity: {} }), /no integrity hash for polite-pop\.min\.js/);
});

test('an all-default setup still writes the config tag, because the library starts only with a config', () => {
  const { scripts, config } = scriptsIn(scriptTags({}, { integrity: INTEGRITY }));
  assert.equal(scripts.length, 2);
  assert.deepEqual(config, {});
});

test('notice text can never close the script tag early', () => {
  const config = { text: '</script><script>window.owned = 1</script><!-- \u2028' };
  const { scripts, config: read } = scriptsIn(scriptTags(config, { integrity: INTEGRITY }));
  assert.equal(scripts.length, 2, 'still exactly two script tags');
  assert.deepEqual(read, config, 'the text arrives as written');
  assert.doesNotMatch(configScript(config), /<\//);
});

test('the example page escapes the copy it is given', () => {
  const html = exampleHtml(COPY);
  assert.match(html, /<title>Example &lt;page&gt;<\/title>/);
  assert.match(html, /<p>Second part &amp; more\.<\/p>/);
});

function unzip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = bytes.length - 22;
  assert.equal(view.getUint32(end, true), 0x06054b50, 'end record');
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const files = {};
  for (let i = 0; i < count; i++) {
    assert.equal(view.getUint32(at, true), 0x02014b50, 'central record');
    const crc = view.getUint32(at + 16, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const offset = view.getUint32(at + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
    assert.equal(view.getUint32(offset, true), 0x04034b50, `local record for ${name}`);
    const start = offset + 30 + view.getUint16(offset + 26, true);
    const data = bytes.slice(start, start + size);
    assert.equal(crc, crc32(data), `crc of ${name}`);
    if (zlib.crc32) assert.equal(crc, zlib.crc32(data), 'matches an independent crc');
    files[name] = data;
    at += 46 + nameLength;
  }
  return files;
}

test('the zip holds the core, the character and the helper files, byte for byte', () => {
  const bundle = new Uint8Array([0, 1, 2, 250, 255]);
  const script = new Uint8Array([9, 8, 7]);
  const files = selfHostFiles({ config: { character: 'cat' }, character: { id: 'cat', script }, bundle, license: 'MIT License', reopen: 'https://politepop.com/setup/#c=abc', copy: COPY });
  const out = unzip(zip(files, new Date(2026, 11, 14, 9, 30, 0)));
  assert.deepEqual(Object.keys(out), ['polite-pop/polite-pop.min.js', 'polite-pop/characters/cat.min.js', 'polite-pop/polite-pop-config.js', 'polite-pop/example.html', 'polite-pop/README.txt', 'polite-pop/LICENSE.txt']);
  assert.deepEqual([...out['polite-pop/polite-pop.min.js']], [...bundle]);
  assert.deepEqual([...out['polite-pop/characters/cat.min.js']], [...script]);
  const text = name => new TextDecoder().decode(out[name]);
  assert.equal(text('polite-pop/polite-pop-config.js'), 'window.politePopConfig = {"character":"cat"};\n');
  assert.match(text('polite-pop/README.txt'), /https:\/\/politepop\.com\/setup\/#c=abc/);
  assert.match(text('polite-pop/README.txt'), /<script async src="\/polite-pop\/polite-pop\.min\.js"><\/script>/);
  assert.equal(text('polite-pop/LICENSE.txt'), 'MIT License');
});

test('the zip carries a walking character\'s picture and video beside its script, so a self-hosted site plays the lighter video', () => {
  const art = new Uint8Array([1, 2, 3]);
  const video = new Uint8Array([4, 5, 6, 7]);
  const files = selfHostFiles({ config: { character: 'cat' }, character: { id: 'cat', script: new Uint8Array([9]), art, video }, bundle: new Uint8Array([0]), license: 'MIT License', reopen: 'https://politepop.com/setup/#c=abc', copy: COPY });
  const out = unzip(zip(files, new Date(2026, 11, 14, 9, 30, 0)));
  assert.deepEqual([...out['polite-pop/characters/cat.avif']], [...art]);
  assert.deepEqual([...out['polite-pop/characters/cat.avc']], [...video]);
});

test('the zip opens with the system unzip tool', { skip: !existsSync('/usr/bin/unzip') && 'no unzip on this machine' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'pp-zip-'));
  try {
    const path = join(dir, 'polite-pop.zip');
    writeFileSync(path, zip(selfHostFiles({ config: {}, bundle: new Uint8Array([1]), license: 'MIT', reopen: 'x', copy: COPY })));
    const listing = execFileSync('/usr/bin/unzip', ['-t', path], { encoding: 'utf8' });
    assert.match(listing, /No errors detected/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the unzipped example page starts Polite Pop from disk with the writer\'s setup', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pp-disk-'));
  try {
    const built = join(dir, 'build');
    await buildLibrary(built);
    const config = { text: 'From disk', pages: { include: ['/blog/**'] } };
    const files = selfHostFiles({ config, bundle: readFileSync(join(built, 'polite-pop.min.js')), license: 'MIT', reopen: 'x', copy: COPY });
    for (const [name, data] of Object.entries(unzip(zip(files)))) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), data);
    }
    const dom = await JSDOM.fromFile(join(dir, 'polite-pop', 'example.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true });
    const win = dom.window;
    await new Promise(resolve => win.addEventListener('load', resolve, { once: true }));
    await tick(20);
    assert.equal(typeof win.PolitePop, 'function', 'the bundle loaded from the folder next to the page');
    assert.equal(win.politePopConfig.text, 'From disk');
    assert.ok(win.PolitePop.state()?.asks?.main, 'started, even though the writer limited it to /blog/ pages');
    win.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the character list comes from the release: every built character file, the cat first, then the wave', async () => {
  const modules = {
    wave: { id: 'wave', name: 'Wave', api: 1, still: () => '<svg id="w"></svg>' },
    cat: { id: 'cat', name: 'Cat', api: 1, still: () => '<svg id="c"></svg>' },
    dog: { id: 'dog', name: 'Dog', api: 1, still: () => '<svg id="d"></svg>' },
    broken: { id: 'broken', name: 'Broken', api: 2, still: () => '' },
  };
  const integrity = { 'polite-pop.min.js': 'a', 'polite-pop.esm.js': 'b', 'characters/dog.min.js': 'c', 'characters/cat.min.js': 'd', 'characters/broken.min.js': 'e', 'characters/gone.min.js': 'f' };
  const asked = [];
  const catalog = await loadCatalog({
    folder: '/release/',
    getJson: async url => {
      asked.push(url);
      return integrity;
    },
    load: async id => {
      if (!modules[id]) throw new Error('missing');
      return modules[id];
    },
  });
  assert.deepEqual(asked, ['/release/integrity.json']);
  assert.deepEqual(catalog.characters.map(c => c.id), ['cat', 'dog'], 'an unloadable or wrong-version module is left out');
  assert.equal(catalog.characters[0].still, '<svg id="c"></svg>');
  assert.equal(catalog.wave.name, 'Wave');
  assert.equal(pickCharacter('dog', catalog), 'dog');
  assert.equal(pickCharacter('hedgehog', catalog), 'cat', 'a character this release lacks falls back to the first one');
  assert.equal(pickCharacter('cat', { characters: [] }), 'wave');
  assert.equal(pickCharacter('none', { characters: [] }), 'none');
});

test('the catalog hands each character its hash from integrity.json, so Setup can load the built file the release ships', async () => {
  const seen = [];
  await loadCatalog({
    folder: '/release/',
    getJson: async () => ({ 'polite-pop.min.js': 'a', 'characters/cat.min.js': 'sha384-cat' }),
    load: async (id, integrity) => {
      seen.push([id, integrity?.[`characters/${id}.min.js`] ?? null]);
      return null;
    },
  });
  assert.deepEqual(seen, [['wave', null], ['cat', 'sha384-cat']]);
});
