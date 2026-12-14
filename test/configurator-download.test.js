import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';
import { scriptTags, configScript, selfHostFiles, exampleHtml } from '../site/configurator/snippet.js';
import { zip, crc32 } from '../site/configurator/zip.js';
import { loadCatalog, pickCharacter } from '../site/configurator/catalog.js';
import { RELEASE } from '../site/shared/release.js';
import { buildLibrary } from '../scripts/build.mjs';
import { toConfig, freshModel } from '../site/configurator/state.js';
import { tick } from './helpers/dom.js';

const INTEGRITY = { 'polite-pop.min.js': 'sha384-core', 'polite-pop.cat.min.js': 'sha384-cat' };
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
  const html = scriptTags({ character: 'cat' }, { character: 'cat', integrity: INTEGRITY });
  const { scripts, config } = scriptsIn(html);
  assert.equal(scripts.length, 2);
  assert.deepEqual(config, { character: 'cat' });
  const tag = scripts[1];
  assert.equal(tag.getAttribute('src'), `${RELEASE.pinned}polite-pop.cat.min.js`);
  assert.equal(tag.getAttribute('integrity'), 'sha384-cat');
  assert.equal(tag.getAttribute('crossorigin'), 'anonymous');
  assert.equal(tag.hasAttribute('async'), true);
});

test('the self-updating tag has no integrity hash, and a pinned tag without a hash is refused', () => {
  const { scripts } = scriptsIn(scriptTags({}, { character: 'wave', latest: true }));
  assert.equal(scripts[1].getAttribute('src'), RELEASE.latest + 'polite-pop.min.js');
  assert.equal(scripts[1].hasAttribute('integrity'), false);
  assert.throws(() => scriptTags({}, { character: 'dog', integrity: INTEGRITY }), /no integrity hash for polite-pop\.dog\.min\.js/);
});

test('an all-default setup still writes the config tag, because the library starts only with a config', () => {
  const { scripts, config } = scriptsIn(scriptTags({}, { character: 'wave', integrity: INTEGRITY }));
  assert.equal(scripts.length, 2);
  assert.deepEqual(config, {});
});

test('notice text can never close the script tag early', () => {
  const config = { asks: [{ show: { notice: { text: '</script><script>window.owned = 1</script><!-- \u2028' } } }] };
  const { scripts, config: read } = scriptsIn(scriptTags(config, { character: 'wave', integrity: INTEGRITY }));
  assert.equal(scripts.length, 2, 'still exactly two script tags');
  assert.deepEqual(read, config, 'the text arrives as written');
  assert.doesNotMatch(configScript(config), /<\//);
});

test('the example page drops a rule its sample post can never meet, so the notice still shows', () => {
  const model = { ...freshModel(), reached: '#comments', read: 33, text: 'Hi' };
  const config = toConfig(model);
  assert.equal(JSON.stringify(config).includes('#comments'), true, 'the setup itself waits for the element');
  const ex = toConfig({ ...model, reached: '' });
  const files = selfHostFiles({ config, character: 'wave', bundle: new Uint8Array([1]), license: 'MIT', reopen: 'x', copy: COPY, example: { asks: ex.asks ?? [{}] } });
  const out = unzip(zip(files));
  const text = name => new TextDecoder().decode(out[name]);
  const base = JSON.parse(text('polite-pop/polite-pop-config.js').match(/window\.politePopConfig = (.+?);/)[1]);
  const override = JSON.parse(text('polite-pop/example.html').match(/Object\.assign\(\{\}, window\.politePopConfig, (.+?)\);<\/script>/)[1]);
  const shown = { ...base, ...override };
  assert.deepEqual(shown.asks[0].when, { reading: { read: 33 } });
  assert.equal(JSON.stringify(shown).includes('#comments'), false);
  assert.equal(shown.asks[0].show.notice.text, 'Hi');
  assert.deepEqual(shown.pages, { include: ['/**'], exclude: [] });
});

test('the example page escapes the copy it is given', () => {
  const html = exampleHtml('polite-pop.min.js', COPY);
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

test('the zip holds the five files, byte for byte', () => {
  const bundle = new Uint8Array([0, 1, 2, 250, 255]);
  const files = selfHostFiles({ config: { character: 'cat' }, character: 'cat', bundle, license: 'MIT License', reopen: 'https://politepop.com/configurator/#c=abc', copy: COPY });
  const out = unzip(zip(files, new Date(2026, 11, 14, 9, 30, 0)));
  assert.deepEqual(Object.keys(out), ['polite-pop/polite-pop.cat.min.js', 'polite-pop/polite-pop-config.js', 'polite-pop/example.html', 'polite-pop/README.txt', 'polite-pop/LICENSE.txt']);
  assert.deepEqual([...out['polite-pop/polite-pop.cat.min.js']], [...bundle]);
  const text = name => new TextDecoder().decode(out[name]);
  assert.equal(text('polite-pop/polite-pop-config.js'), 'window.politePopConfig = {"character":"cat"};\n');
  assert.match(text('polite-pop/README.txt'), /https:\/\/politepop\.com\/configurator\/#c=abc/);
  assert.match(text('polite-pop/README.txt'), /<script async src="\/polite-pop\/polite-pop\.cat\.min\.js"><\/script>/);
  assert.equal(text('polite-pop/LICENSE.txt'), 'MIT License');
});

test('the zip opens with the system unzip tool', { skip: !existsSync('/usr/bin/unzip') && 'no unzip on this machine' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'pp-zip-'));
  try {
    const path = join(dir, 'polite-pop.zip');
    writeFileSync(path, zip(selfHostFiles({ config: {}, character: 'wave', bundle: new Uint8Array([1]), license: 'MIT', reopen: 'x', copy: COPY })));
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
    const config = { asks: [{ show: { notice: { text: 'From disk' } } }], pages: { include: ['/blog/**'] } };
    const files = selfHostFiles({ config, character: 'wave', bundle: readFileSync(join(built, 'polite-pop.min.js')), license: 'MIT', reopen: 'x', copy: COPY });
    for (const [name, data] of Object.entries(unzip(zip(files)))) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), data);
    }
    const dom = await JSDOM.fromFile(join(dir, 'polite-pop', 'example.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true });
    const win = dom.window;
    await new Promise(resolve => win.addEventListener('load', resolve, { once: true }));
    await tick(20);
    assert.equal(typeof win.PolitePop, 'function', 'the bundle loaded from the folder next to the page');
    assert.equal(win.politePopConfig.asks[0].show.notice.text, 'From disk');
    assert.ok(win.PolitePop.state()?.asks?.reading, 'started, even though the writer limited it to /blog/ pages');
    win.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the character list comes from the release: every built character bundle, the cat first, then the wave', async () => {
  const modules = {
    wave: { id: 'wave', name: 'Wave', api: 1, still: () => '<svg id="w"></svg>' },
    cat: { id: 'cat', name: 'Cat', api: 1, still: () => '<svg id="c"></svg>' },
    dog: { id: 'dog', name: 'Dog', api: 1, still: () => '<svg id="d"></svg>' },
    broken: { id: 'broken', name: 'Broken', api: 2, still: () => '' },
  };
  const integrity = { 'polite-pop.min.js': 'a', 'polite-pop.esm.js': 'b', 'polite-pop.dog.min.js': 'c', 'polite-pop.cat.min.js': 'd', 'polite-pop.broken.min.js': 'e', 'polite-pop.gone.min.js': 'f' };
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
