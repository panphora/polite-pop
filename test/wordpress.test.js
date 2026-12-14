import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { PLUGIN, pluginVersions, pluginZip, leftPlaceholders } from '../scripts/build-wordpress.mjs';
import { configFromHash } from '../site/configurator/state.js';

const noPhp = spawnSync('php', ['-v']).status === 0 ? false : 'php is not installed here; the plugin is checked on wp-env in the final pass';
const phpFiles = dir => readdirSync(dir, { recursive: true }).filter(file => file.endsWith('.php')).map(file => join(dir, file));

function copyPlugin() {
  const dir = mkdtempSync(join(tmpdir(), 'pp-wp-'));
  const plugin = join(dir, 'polite-pop');
  cpSync(PLUGIN, plugin, { recursive: true, filter: source => !source.includes(`${PLUGIN}/js`) });
  return { dir, plugin, done: () => rmSync(dir, { recursive: true, force: true }) };
}

function runPhp(cases, { bundles = ['polite-pop.min.js', 'polite-pop.cat.min.js'] } = {}) {
  const { dir, plugin, done } = copyPlugin();
  try {
    mkdirSync(join(plugin, 'js'));
    for (const file of bundles) writeFileSync(join(plugin, 'js', file), '');
    const input = join(dir, 'cases.json');
    writeFileSync(input, JSON.stringify({ plugin, cases }));
    return JSON.parse(execFileSync('php', [resolve('test/fixtures/wordpress/harness.php'), input], { encoding: 'utf8' }));
  } finally {
    done();
  }
}

test('every plugin PHP file passes php -l', { skip: noPhp }, () => {
  const files = phpFiles(PLUGIN);
  assert.ok(files.length >= 5);
  for (const file of files) assert.match(execFileSync('php', ['-l', file], { encoding: 'utf8' }), /No syntax errors/, file);
});

test('a saved setup keeps its empty objects, a pasted script tag or config file is read, and broken setups are refused with a reason', { skip: noPhp }, () => {
  const kept = '{"asks":[{"show":{"notice":{}}}],"frequency":{},"open":{"link":"https://example.com/a"}}';
  const snippet = '<script>window.politePopConfig = {"character":"cat","signup":{"provider":"kit","formId":"123"},"text":"a \\u003c b"};</script>\n<script async src="https://cdn.politepop.com/polite-pop-v2.0.0/polite-pop.cat.min.js" integrity="sha384-x" crossorigin="anonymous"></script>';
  const deep = `${'{"a":'.repeat(40)}1${'}'.repeat(40)}`;
  const cases = [kept, snippet, 'window.politePopConfig = {"credit":false};\n', '', 'nonsense', '[1]', '"text"', '{"asks":[]}', '{"asks":{"0":{}}}', '{"asks":["reading"]}', '{"character":"Cat!"}', '{"character":false}', 'x'.repeat(70000), deep];
  const results = runPhp(cases.map(input => ({ kind: 'parse', input })));
  assert.deepEqual(results[0], { json: kept, error: '' });
  assert.deepEqual(results[1], { json: '{"character":"cat","signup":{"provider":"kit","formId":"123"},"text":"a < b"}', error: '' });
  assert.deepEqual(results[2], { json: '{"credit":false}', error: '' });
  assert.deepEqual(results[3], { json: '', error: '' });
  assert.deepEqual(results.slice(4).map(r => r.error), ['not_json', 'not_json', 'not_json', 'bad_asks', 'bad_asks', 'bad_asks', 'bad_character', '', 'too_long', 'not_json']);
});

test('the footer prints the config before the script, escaped so no setup can end the script tag, with the character bundle the plugin has', { skip: noPhp }, () => {
  const evil = '<!--<script>x </script><script>window.hacked = 1</script> \u2028 \'"& -->';
  const config = JSON.stringify({ character: 'cat', asks: [{ show: { notice: { text: evil } } }] });
  const [setup, noCat, none, missing, shared, sharedOff, sharedOwn] = runPhp([
    { kind: 'setup', input: config, bundles: ['polite-pop.min.js', 'polite-pop.cat.min.js'] },
    { kind: 'setup', input: config, bundles: ['polite-pop.min.js'] },
    { kind: 'setup', input: '{"character":false}', bundles: ['polite-pop.min.js', 'polite-pop.cat.min.js'] },
    { kind: 'setup', input: config, bundles: [] },
    { kind: 'setup', input: '{}', bundles: ['polite-pop.min.js'], key: 'politepop-3' },
    { kind: 'setup', input: '{"frequency":false}', bundles: ['polite-pop.min.js'], key: 'politepop-3' },
    { kind: 'setup', input: '{"frequency":{"key":"mine"}}', bundles: ['polite-pop.min.js'], key: 'politepop-3' },
  ]);
  assert.equal(setup.file, 'polite-pop.cat.min.js');
  assert.match(setup.script, /^window\.politePopConfig = \{[\x20-\x7e]*\};$/);
  const dom = new JSDOM(`<!doctype html><body><script>${setup.script}</script></body>`, { runScripts: 'dangerously' });
  assert.equal(dom.window.document.scripts.length, 1);
  assert.equal(dom.window.hacked, undefined);
  assert.equal(dom.window.politePopConfig.asks[0].show.notice.text, evil);
  assert.equal(dom.window.politePopConfig.character, 'cat');
  assert.doesNotMatch(setup.script, /[<>]/, 'no raw angle bracket, so no setup can end or re-open the script tag');
  dom.window.close();
  const read = s => JSON.parse(s.script.slice('window.politePopConfig = '.length, -1));
  assert.equal(noCat.file, 'polite-pop.min.js');
  assert.equal('character' in read(noCat), false, 'a character this plugin build lacks falls back to the wave');
  assert.equal(none.file, 'polite-pop.min.js');
  assert.equal(read(none).character, false);
  assert.equal(read(none).credit, false, 'the credit link is opt-in on WordPress');
  assert.equal(missing, null, 'nothing prints when the plugin has no script files');
  assert.equal(read(shared).frequency.key, 'politepop-3');
  assert.equal(read(sharedOff).frequency, false);
  assert.equal(read(sharedOwn).frequency.key, 'mine');
});

test('the plugin enqueues one footer script with the config printed just before it, and nothing without a setup', { skip: noPhp }, () => {
  const [on, off] = runPhp([
    { kind: 'enqueue', option: '{"character":"cat"}', multisite: true },
    { kind: 'enqueue', option: '' },
  ]);
  assert.deepEqual(on.map(([kind]) => kind), ['enqueue', 'inline']);
  const [, [handle, src, deps, version, footer]] = on[0];
  assert.equal(handle, 'polite-pop');
  assert.match(src, /\/js\/polite-pop\.cat\.min\.js$/);
  assert.deepEqual(deps, []);
  assert.equal(version, pluginVersions().constant);
  assert.equal(footer, true);
  const [, [inlineHandle, script, position]] = on[1];
  assert.equal(inlineHandle, 'polite-pop');
  assert.equal(position, 'before');
  assert.match(script, /"key":"politepop-3"/);
  assert.deepEqual(off, []);
});

test('saving refuses a broken setup with a message and keeps the old one, and stores a good one compactly', { skip: noPhp }, () => {
  const [bad, good] = runPhp([
    { kind: 'sanitize', input: '{"asks":', option: '{"credit":false}' },
    { kind: 'sanitize', input: '{\n  "credit": false\n}', option: '' },
  ]);
  assert.equal(bad.returned, '{"credit":false}');
  assert.deepEqual(bad.calls.map(([kind, [setting, code]]) => [kind, setting, code]), [['settings_error', 'polite_pop_config', 'polite_pop_not_json']]);
  assert.deepEqual(good, { returned: '{"credit":false}', calls: [] });
});

test('the settings screen escapes the saved setup, and its configurator opens with that setup and fills the box only after a real change', { skip: noPhp }, async () => {
  const saved = { text: '</textarea><script>window.hacked = 1</script> € ~~~ ?>', character: 'cat' };
  const [html] = runPhp([{ kind: 'render', option: JSON.stringify(saved) }]);
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`, { url: 'https://example.com/wp-admin/options-general.php?page=polite-pop', runScripts: 'outside-only' });
  const { window: win } = dom;
  const doc = win.document;
  const field = doc.querySelector('textarea[name="polite_pop_config"]');
  assert.deepEqual(JSON.parse(field.value), saved);
  assert.equal(doc.querySelector('input[name="option_page"]').value, 'polite_pop');
  win.eval(readFileSync(join(PLUGIN, 'admin/settings.js'), 'utf8'));
  doc.querySelector('[data-open-configurator]').click();
  const frame = doc.querySelector('iframe');
  const address = new URL(frame.getAttribute('src'));
  assert.equal(address.origin + address.pathname, 'https://politepop.com/configurator/');
  assert.equal(address.searchParams.get('embed'), '1');
  assert.equal(address.searchParams.get('origin'), 'https://example.com');
  assert.deepEqual(configFromHash(address.hash), saved);
  const post = (config, origin = 'https://politepop.com') => win.dispatchEvent(new win.MessageEvent('message', { data: { type: 'politepop:config', config }, origin, source: frame.contentWindow }));
  const unsaved = doc.querySelector('[data-unsaved]');
  post({ character: 'cat' });
  post({ character: 'cat' });
  assert.deepEqual(JSON.parse(field.value), saved, 'the configurator echoes its opening setup on load and again when its characters arrive');
  assert.equal(unsaved.hidden, true);
  post({ character: 'dog' }, 'https://evil.example');
  assert.deepEqual(JSON.parse(field.value), saved);
  post({ character: 'dog' });
  assert.deepEqual(JSON.parse(field.value), { character: 'dog' });
  assert.equal(unsaved.hidden, false);
  post({ character: 'cat' });
  assert.deepEqual(JSON.parse(field.value), { character: 'cat' }, 'changing back is a change too');
  win.close();
});

test('the readme carries the WordPress.org facts and no placeholder is left in the plugin', () => {
  const readme = readFileSync(join(PLUGIN, 'readme.txt'), 'utf8');
  assert.match(readme, /^Contributors: psiph$/m);
  assert.match(readme, /^Tested up to: \d+\.\d+$/m, 'major.minor, as WordPress.org reads it');
  assert.ok(readme.includes('https://github.com/panphora/polite-pop'));
  assert.ok(readme.includes('https://politepop.com/privacy/'));
  assert.deepEqual(leftPlaceholders(), []);
});

test('the plugin version agrees in its header, its constant and the readme Stable tag', () => {
  const versions = pluginVersions();
  assert.ok(versions.header);
  assert.deepEqual(versions, { header: versions.header, constant: versions.header, stable: versions.header });
});

test('the plugin build ships the classic scripts only, and the zip refuses copy placeholders and pre-release versions', async () => {
  const { dir, plugin, done } = copyPlugin();
  try {
    for (const file of readdirSync(plugin, { recursive: true }).map(f => join(plugin, f)).filter(f => /\.(php|txt|js|css)$/.test(f))) {
      writeFileSync(file, readFileSync(file, 'utf8').replace(/\{\{[a-z]+\.[\w.]+\}\}/g, 'Filled'));
    }
    const out = join(dir, 'out');
    await assert.rejects(pluginZip(plugin, out, { version: '2.0.0-dev' }), /pre-release/);
    const { files } = await pluginZip(plugin, out, { version: '2.0.0' });
    assert.ok(files.includes('polite-pop/polite-pop.php'));
    assert.ok(files.includes('polite-pop/readme.txt'));
    assert.ok(files.includes('polite-pop/js/polite-pop.min.js'));
    assert.ok(files.includes('polite-pop/js/polite-pop.js'));
    assert.equal(files.some(name => /esm|integrity/.test(name)), false);
    writeFileSync(join(plugin, 'readme.txt'), `${readFileSync(join(plugin, 'readme.txt'), 'utf8')}{{wp.readme.extra}}\n`);
    await assert.rejects(pluginZip(plugin, out, { version: '2.0.0' }), /copy placeholder left in readme\.txt: \{\{wp\.readme\.extra\}\}/);
  } finally {
    done();
  }
});
