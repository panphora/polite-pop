import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import * as csstree from 'css-tree';
import { JSDOM } from 'jsdom';
import { PLUGIN, SETUP_ID, buildPlugin, processSetupCss, pluginVersions, pluginZip, leftPlaceholders } from '../scripts/build-wordpress.mjs';
import { bootSettings } from '../wordpress/polite-pop/admin/settings.js';

const noPhp = spawnSync('php', ['-v']).status === 0 ? false : 'php is not installed here; the plugin is checked on wp-env in the final pass';
const phpFiles = dir => readdirSync(dir, { recursive: true }).filter(file => file.endsWith('.php')).map(file => join(dir, file));

const walkFiles = dir =>
  readdirSync(dir, { withFileTypes: true })
    .filter(entry => !entry.name.startsWith('.'))
    .flatMap(entry => (entry.isDirectory() ? walkFiles(join(dir, entry.name)) : [join(dir, entry.name)]))
    .sort();

function copyPlugin() {
  const dir = mkdtempSync(join(tmpdir(), 'pp-wp-'));
  const plugin = join(dir, 'polite-pop');
  cpSync(PLUGIN, plugin, { recursive: true, filter: source => !source.includes(`${PLUGIN}/js`) });
  return { dir, plugin, done: () => rmSync(dir, { recursive: true, force: true }) };
}

function runPhp(cases, { bundles = ['polite-pop.min.js'] } = {}) {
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
  assert.ok(files.length >= 6);
  for (const file of files) assert.match(execFileSync('php', ['-l', file], { encoding: 'utf8' }), /No syntax errors/, file);
});

test('a saved setup keeps its empty objects, a pasted script tag or multi-script snippet or config file is read, and broken setups are refused with a reason', { skip: noPhp }, () => {
  const kept = '{"asks":{"exit":{"when":"leaving"}},"waitDays":{},"open":{"link":"https://example.com/a"}}';
  const snippet = '<script>window.politePopConfig = {"character":"cat","signup":{"provider":"kit","formId":"123"},"text":"a \\u003c b"};</script>\n<script async src="https://cdn.politepop.com/polite-pop-v2.0.0/polite-pop.min.js" integrity="sha384-x" crossorigin="anonymous"></script>';
  const twoScripts = '<script>window.politePopConfig = {"character":"cat","open":{"event":"newsletter-yes"}};</script>\n<script async src="https://cdn.politepop.com/polite-pop-v2.0.0/polite-pop.min.js"></script>\n<script>\n  document.addEventListener("newsletter-yes", function () {\n    if (window.myForm) { window.myForm.open(); }\n  });\n</script>';
  const deep = `${'{"a":'.repeat(40)}1${'}'.repeat(40)}`;
  const cases = [kept, snippet, twoScripts, 'window.politePopConfig = {"credit":false};\n', '', 'nonsense', '[1]', '"text"', '{"asks":[]}', '{"asks":[{}]}', '{"asks":["reading"]}', '{"asks":{"exit":{}}}', '{"character":"Cat!"}', '{"character":false}', 'x'.repeat(70000), deep];
  const results = runPhp(cases.map(input => ({ kind: 'parse', input })));
  assert.deepEqual(results[0], { json: kept, error: '' });
  assert.deepEqual(results[1], { json: '{"character":"cat","signup":{"provider":"kit","formId":"123"},"text":"a < b"}', error: '' });
  assert.deepEqual(results[2], { json: '{"character":"cat","open":{"event":"newsletter-yes"}}', error: '' });
  assert.deepEqual(results[3], { json: '{"credit":false}', error: '' });
  assert.deepEqual(results[4], { json: '', error: '' });
  assert.deepEqual(results.slice(5).map(r => r.error), ['not_json', 'not_json', 'not_json', 'bad_asks', 'bad_asks', 'bad_asks', '', 'bad_character', '', 'too_long', 'not_json']);
  assert.deepEqual(results[11], { json: '{"asks":{"exit":{}}}', error: '' }, 'a named ask is kept');
});

test('the footer prints the config before the script, escaped so no setup can end the script tag, with the one core script the plugin ships', { skip: noPhp }, () => {
  const evil = '<!--<script>x </script><script>window.hacked = 1</script> \u2028 \'"& -->';
  const config = JSON.stringify({ character: 'cat', text: evil });
  const [setup, anyCharacter, none, missing, shared, sharedOff, sharedOwn] = runPhp([
    { kind: 'setup', input: config, bundles: ['polite-pop.min.js'] },
    { kind: 'setup', input: '{"character":"cat"}', bundles: ['polite-pop.min.js'] },
    { kind: 'setup', input: '{"character":false}', bundles: ['polite-pop.min.js'] },
    { kind: 'setup', input: config, bundles: [] },
    { kind: 'setup', input: '{}', bundles: ['polite-pop.min.js'], key: 'politepop-3' },
    { kind: 'setup', input: '{"waitDays":false}', bundles: ['polite-pop.min.js'], key: 'politepop-3' },
    { kind: 'setup', input: '{"storageKey":"mine"}', bundles: ['polite-pop.min.js'], key: 'politepop-3' },
  ]);
  assert.equal(setup.file, 'polite-pop.min.js');
  assert.equal(anyCharacter.file, 'polite-pop.min.js', 'every character loads from the same core script');
  assert.match(setup.script, /^window\.politePopConfig = \{[\x20-\x7e]*\};$/);
  const dom = new JSDOM(`<!doctype html><body><script>${setup.script}</script></body>`, { runScripts: 'dangerously' });
  assert.equal(dom.window.document.scripts.length, 1);
  assert.equal(dom.window.hacked, undefined);
  assert.equal(dom.window.politePopConfig.text, evil);
  assert.equal(dom.window.politePopConfig.character, 'cat');
  assert.doesNotMatch(setup.script, /[<>]/, 'no raw angle bracket, so no setup can end or re-open the script tag');
  dom.window.close();
  const read = s => JSON.parse(s.script.slice('window.politePopConfig = '.length, -1));
  assert.equal(read(anyCharacter).character, 'cat', 'the plugin ships every character next to the core, so the name is written as it is');
  assert.equal(none.file, 'polite-pop.min.js');
  assert.equal(read(none).character, false);
  assert.equal(read(none).credit, false, 'the credit link is opt-in on WordPress');
  assert.equal(missing, null, 'nothing prints when the plugin has no script files');
  assert.equal(read(shared).storageKey, 'politepop-3');
  assert.equal(read(sharedOff).waitDays, false);
  assert.equal(read(sharedOwn).storageKey, 'mine');
});

test('the plugin enqueues one footer script with the config printed just before it, and nothing without a setup', { skip: noPhp }, () => {
  const [on, off] = runPhp([
    { kind: 'enqueue', option: '{"character":"cat"}', multisite: true },
    { kind: 'enqueue', option: '' },
  ]);
  assert.deepEqual(on.map(([kind]) => kind), ['enqueue', 'inline']);
  const [, [handle, src, deps, version, footer]] = on[0];
  assert.equal(handle, 'polite-pop');
  assert.match(src, /\/js\/polite-pop\.min\.js$/);
  assert.deepEqual(deps, []);
  assert.equal(version, pluginVersions().constant);
  assert.equal(footer, true);
  const [, [inlineHandle, script, position]] = on[1];
  assert.equal(inlineHandle, 'polite-pop');
  assert.equal(position, 'before');
  assert.match(script, /"storageKey":"politepop-3"/);
  assert.deepEqual(off, []);
});

test('saving refuses a broken setup with a message and keeps the old one, and stores a good one compactly', { skip: noPhp }, () => {
  const [badWithSaved, badEmpty, good] = runPhp([
    { kind: 'sanitize', input: '{"asks":', option: '{"credit":false}' },
    { kind: 'sanitize', input: '{"asks":', option: '' },
    { kind: 'sanitize', input: '{\n  "credit": false\n}', option: '' },
  ]);
  assert.equal(badWithSaved.returned, '{"credit":false}');
  assert.deepEqual(badWithSaved.calls.map(([kind, [setting, code]]) => [kind, setting, code]), [['settings_error', 'polite_pop_config', 'polite_pop_not_json']]);
  assert.match(badWithSaved.calls[0][1][2], /kept your previous setup/);
  assert.equal(badEmpty.returned, '');
  assert.match(badEmpty.calls[0][1][2], /Nothing was saved\./);
  assert.deepEqual(good, { returned: '{"credit":false}', calls: [] });
});

test('the settings screen renders Setup inline, tucks Setup JSON under Advanced, escapes saved text, and updates the box only after a real change', { skip: noPhp }, async () => {
  const saved = { text: '</textarea><script>window.hacked = 1</script> € ~~~ ?>', character: 'cat', signup: 'https://app.kit.com/forms/1234567/subscriptions' };
  const [savedHtml, emptyHtml] = runPhp([
    { kind: 'render', option: JSON.stringify(saved) },
    { kind: 'render', option: '' },
  ]);

  const emptyDoc = new JSDOM(`<!doctype html><body>${emptyHtml}</body>`).window.document;
  assert.equal(emptyDoc.querySelector('.polite-pop-status').dataset.on, 'false');

  const dom = new JSDOM(`<!doctype html><body>${savedHtml}</body>`, { url: 'https://example.com/wp-admin/options-general.php?page=polite-pop', runScripts: 'outside-only' });
  const { window: win } = dom;
  const doc = win.document;
  assert.equal(win.hacked, undefined);
  assert.equal(doc.querySelector('.polite-pop-status').dataset.on, 'true');

  const root = doc.getElementById(SETUP_ID);
  const settingsForm = doc.querySelector('form[data-polite-pop-form]');
  assert.ok(root, 'Setup root is printed inline');
  assert.equal(settingsForm.contains(root), false, 'Setup sits outside the options.php form so its own form is never nested');
  assert.ok(root.querySelector('form[data-form]'), 'Setup keeps its own form element');
  assert.equal(root.querySelector('#step-get'), null, 'the install step is omitted');
  assert.equal(root.querySelector('[data-chrome]'), null, 'site chrome is omitted');
  assert.equal(root.querySelector('[data-preview]'), null, 'the old right-column preview is omitted in WordPress');
  assert.equal(root.querySelector('[data-sheet]'), null, 'the mobile preview sheet button is omitted in WordPress');

  const headings = [...doc.querySelectorAll('h1, h2, h3, summary, label')].map(n => n.textContent.trim());
  assert.equal(headings.filter(t => t === 'Setup').length, 0, 'no duplicate Setup headings');

  const advanced = settingsForm.querySelector('details.polite-pop-advanced');
  assert.ok(advanced, 'JSON box sits inside Advanced disclosure');
  assert.equal(advanced.open, false);
  assert.equal(advanced.querySelector('summary').textContent.trim(), 'Advanced');
  const field = advanced.querySelector('textarea[name="polite_pop_config"]');
  assert.deepEqual(JSON.parse(field.value), saved);
  assert.equal(settingsForm.querySelector('input[name="option_page"]').value, 'polite_pop');

  const previewFrame = doc.querySelector('[data-top-preview-frame]');
  Object.defineProperty(previewFrame, 'contentWindow', { value: { postMessage: () => {} } });

  const stubCharacter = id => ({ id, name: id[0].toUpperCase() + id.slice(1), api: 1, seat: 'on-top', still: () => `<svg data-still="${id}"></svg>` });
  const app = bootSettings(win, { load: async id => stubCharacter(id) });
  await app.ready;

  const yesHost = root.querySelector('[data-yes-preview-host]');
  assert.equal(yesHost.hidden, false, 'step 4 preview renders in a shadow host in WordPress');
  assert.equal(root.querySelector('[data-yes-preview]').hidden, true, 'step 4 srcdoc iframe stays hidden in WordPress');
  assert.ok(yesHost.shadowRoot?.querySelector('.notice .send'), 'step 4 preview form renders inside the shadow root');

  const unsaved = doc.querySelector('[data-unsaved]');
  assert.equal(unsaved.hidden, true, 'opening the page does not claim unsaved changes');
  assert.deepEqual(JSON.parse(field.value), saved, 'opening the page keeps the saved setup');
  assert.equal(win.localStorage.length, 0, 'host mode writes nothing to localStorage');
  assert.equal(win.location.hash, '', 'host mode writes no URL hash');
  assert.equal(doc.documentElement.hasAttribute('data-embed'), false, 'host mode puts no data-* on <html>');
  assert.equal(root.querySelector('[data-field="text"]').value, saved.text);

  const dogRadio = root.querySelector('[data-field="character"][value="dog"]');
  dogRadio.checked = true;
  dogRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(unsaved.hidden, false, 'changing a Setup option reveals the unsaved notice');
  assert.deepEqual(JSON.parse(field.value), { ...saved, character: 'dog' });

  field.value = '<script>window.politePopConfig = {"character":"robin","text":"From pasted tag"};</script>\n<script async src="https://cdn.politepop.com/polite-pop-v2.0.0/polite-pop.min.js"></script>';
  field.dispatchEvent(new win.Event('input', { bubbles: true }));
  assert.equal(root.querySelector('[data-field="character"][value="robin"]').checked, true, 'pasting a script tag updates Setup inline');
  assert.equal(root.querySelector('[data-field="text"]').value, 'From pasted tag');

  field.value = '';
  field.dispatchEvent(new win.Event('input', { bubbles: true }));
  assert.equal(field.value, '', 'emptying the box stays empty so saving turns Polite Pop off');
  win.close();
});

test('admin assets enqueue only on the Polite Pop settings screen and print the admin script as a module', { skip: noPhp }, () => {
  const src = 'https://example.com/wp-content/plugins/polite-pop/admin/settings.js?ver=2.0.0';
  const [other, own, typed] = runPhp([
    { kind: 'admin_assets', hook: 'edit.php', handle: 'jquery', tag: '<script src="x"></script>' },
    { kind: 'admin_assets', hook: 'settings_page_polite-pop', handle: 'polite-pop-admin', tag: `<script src="${src}" id="polite-pop-admin-js"></script>\n` },
    { kind: 'admin_assets', hook: 'settings_page_polite-pop', handle: 'polite-pop-admin', tag: `<script type='text/javascript' src='${src}' id='polite-pop-admin-js'></script>\n` },
  ]);
  assert.deepEqual(other.calls, []);
  assert.equal(other.tag, '<script src="x"></script>');
  assert.deepEqual(own.calls.map(([kind, [handle]]) => [kind, handle]), [
    ['style', 'polite-pop-setup'],
    ['style', 'polite-pop-admin'],
    ['enqueue', 'polite-pop-admin'],
  ]);
  assert.equal(own.tag, `<script type="module" src="${src}" id="polite-pop-admin-js"></script>\n`);
  assert.equal(typed.tag, `<script type="module" src='${src}' id='polite-pop-admin-js'></script>\n`, 'a type WordPress already printed is replaced, not doubled');
  assert.doesNotMatch(readFileSync(join(PLUGIN, 'includes/admin.php'), 'utf8'), /<script\b[^>]*\bsrc=/, 'Plugin Check refuses a hand-printed script tag');
});

test('uninstalling deletes polite_pop_config and polite_pop_placement on a single site and across every site on a multisite network', { skip: noPhp }, () => {
  const [single, network] = runPhp([
    { kind: 'uninstall', multisite: false },
    { kind: 'uninstall', multisite: true },
  ]);
  assert.deepEqual(single, [
    ['delete_option', 'polite_pop_config'],
    ['delete_option', 'polite_pop_placement'],
  ]);
  assert.deepEqual(network, [
    ['switch_blog', 1],
    ['delete_option', 'polite_pop_config'],
    ['delete_option', 'polite_pop_placement'],
    ['restore_blog'],
    ['switch_blog', 2],
    ['delete_option', 'polite_pop_config'],
    ['delete_option', 'polite_pop_placement'],
    ['restore_blog'],
    ['switch_blog', 5],
    ['delete_option', 'polite_pop_config'],
    ['delete_option', 'polite_pop_placement'],
    ['restore_blog'],
  ]);
});

test('placement option sanitizing defaults posts on and pages off, normalizes booleans and strings, and drops unknown keys', { skip: noPhp }, () => {
  const results = runPhp([
    { kind: 'sanitize_placement', input: null },
    { kind: 'sanitize_placement', input: 'broken' },
    { kind: 'sanitize_placement', input: {} },
    { kind: 'sanitize_placement', input: { enabled: '0', posts: '1', pages: '1', extra: 'drop' } },
    { kind: 'sanitize_placement', input: { enabled: 'true', posts: '0', pages: 'false' } },
    { kind: 'sanitize_placement', input: { off: '1', posts: true, pages: false } },
    { kind: 'sanitize_placement', input: { off: '0', posts: false, pages: true } },
  ]);
  assert.deepEqual(results, [
    { enabled: true, posts: true, pages: false },
    { enabled: true, posts: true, pages: false },
    { enabled: true, posts: true, pages: false },
    { enabled: false, posts: true, pages: true },
    { enabled: true, posts: false, pages: false },
    { enabled: false, posts: true, pages: false },
    { enabled: true, posts: false, pages: true },
  ]);
});

test('front.php prints nothing when off, matches posts and pages switches separately, prints for [polite_pop] even with both switches off, and never prints twice', { skip: noPhp }, () => {
  const option = '{"character":"cat"}';
  const results = runPhp([
    // 0: turned off on a post containing [polite_pop] -> nothing, shortcode returns empty string
    { kind: 'enqueue', option, placement: { enabled: false, posts: true, pages: true }, view: 'post', content: 'Hello [polite_pop] world', run_shortcode: true },
    // 1: default (posts on, pages off) on a post -> enqueued once
    { kind: 'enqueue', option, view: 'post' },
    // 2: default (posts on, pages off) on a page without shortcode -> nothing
    { kind: 'enqueue', option, view: 'page', content: '<p>About us</p>' },
    // 3: default (posts on, pages off) on a page WITH [polite_pop] -> enqueued once, shortcode prints empty string
    { kind: 'enqueue', option, view: 'page', content: '<p>About us</p>[polite_pop]', run_shortcode: true },
    // 4: posts off, pages on -> nothing on post without shortcode
    { kind: 'enqueue', option, placement: { enabled: true, posts: false, pages: true }, view: 'post', content: '<p>Post</p>' },
    // 5: posts off, pages on -> enqueued on page
    { kind: 'enqueue', option, placement: { enabled: true, posts: false, pages: true }, view: 'page', content: '<p>Page</p>' },
    // 6: both posts and pages off -> nothing on post without shortcode
    { kind: 'enqueue', option, placement: { enabled: true, posts: false, pages: false }, view: 'post', content: '<p>Post</p>' },
    // 7: both posts and pages off -> enqueued once on post with [polite_pop]
    { kind: 'enqueue', option, placement: { enabled: true, posts: false, pages: false }, view: 'post', content: '<p>Post [polite_pop]</p>', run_shortcode: true },
    // 8: archive loop whose first post contains [polite_pop] -> nothing on archive, even when the loop runs do_shortcode()
    { kind: 'enqueue', option, placement: { enabled: true, posts: true, pages: true }, view: 'archive', content: '<p>Loop post [polite_pop]</p>', run_shortcode: true },
    // 9: post with posts switch on AND [polite_pop] shortcode -> still enqueued and inlined only once
    { kind: 'enqueue', option, placement: { enabled: true, posts: true, pages: false }, view: 'post', content: '[polite_pop]', run_shortcode: true },
  ]);

  assert.deepEqual(results[0], { calls: [], shortcode: '' });
  assert.deepEqual(results[1].map(([k]) => k), ['enqueue', 'inline']);
  assert.deepEqual(results[2], []);
  assert.deepEqual(results[3].calls.map(([k]) => k), ['enqueue', 'inline']);
  assert.equal(results[3].shortcode, '');
  assert.deepEqual(results[4], []);
  assert.deepEqual(results[5].map(([k]) => k), ['enqueue', 'inline']);
  assert.deepEqual(results[6], []);
  assert.deepEqual(results[7].calls.map(([k]) => k), ['enqueue', 'inline']);
  assert.equal(results[7].shortcode, '');
  assert.deepEqual(results[8], { calls: [], shortcode: '' });
  assert.deepEqual(results[9].calls.map(([k]) => k), ['enqueue', 'inline'], 'never prints config or script twice');
  assert.equal(results[9].shortcode, '');
});

test('section 0 leads with placement switches, shortcode copy and moved placement fields, picker ends in None on a 4-column grid, and Turn Polite Pop off disables the rest of the page', { skip: noPhp }, async () => {
  const [html] = runPhp([{ kind: 'render', option: '{"character":false}' }]);
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`, { url: 'https://example.com/wp-admin/options-general.php?page=polite-pop' });
  const { window: win } = dom;
  const doc = win.document;
  let copied = '';
  Object.defineProperty(win.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async text => { copied = text; } },
  });

  const root = doc.getElementById(SETUP_ID);
  const steps = [...root.querySelectorAll('.step')].map(step => `${step.querySelector('.step-number').textContent} ${step.id}`);
  assert.deepEqual(steps, ['0 step-where', '1 step-who', '2 step-say', '3 step-when', '4 step-opens']);

  const stepWhere = root.querySelector('#step-where');
  const stepWhen = root.querySelector('#step-when');
  for (const moved of ['content', 'reached', 'include', 'exclude']) {
    assert.ok(stepWhere.querySelector(`[data-field="${moved}"]`), `${moved} moved into section 0`);
    assert.equal(stepWhen.querySelector(`[data-field="${moved}"]`), null, `${moved} removed from step 3 in WordPress`);
  }
  for (const stayed of ['shownDays', 'dismissedDays', 'phones']) {
    assert.ok(stepWhen.querySelector(`[data-field="${stayed}"]`), `${stayed} stays in step 3`);
  }

  const catalogIds = ['cat', 'dog', 'hedgehog', 'robin', 'slug'];
  const stubCharacter = id => ({ id, name: id[0].toUpperCase() + id.slice(1), api: 1, seat: 'walk', still: () => `<svg data-still="${id}"></svg>` });
  const app = bootSettings(win, { load: async id => stubCharacter(id) });
  await app.ready;

  const pickNames = [...root.querySelectorAll('.pick .pick-name')].map(n => n.textContent.trim());
  assert.deepEqual(pickNames, ['Cat', 'Dog', 'Hedgehog', 'Robin', 'Slug', 'Wave', 'None']);
  assert.equal(catalogIds.length, 5);
  const setupCss = readFileSync(join(PLUGIN, 'setup/setup.css'), 'utf8');
  assert.match(setupCss, /#polite-pop-setup \.pick-list\{[^}]*grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);

  root.querySelector('[data-action="copy-shortcode"]').click();
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(copied, '[polite_pop]');
  assert.equal(root.querySelector('[data-shortcode-result]').textContent, 'Copied [polite_pop].');

  // Select "None" character so peek is individually disabled before testing the global off switch
  const noneRadio = root.querySelector('[data-field="character"][value="none"]');
  noneRadio.checked = true;
  noneRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(root.querySelector('[data-field="peek"]').disabled, true);

  const offSwitch = root.querySelector('[data-placement="off"]');
  const postsSwitch = root.querySelector('[data-placement="posts"]');
  const pagesSwitch = root.querySelector('[data-placement="pages"]');
  const enabledHidden = doc.querySelector('[data-placement-input="enabled"]');
  const postsHidden = doc.querySelector('[data-placement-input="posts"]');
  const pagesHidden = doc.querySelector('[data-placement-input="pages"]');
  assert.equal(offSwitch.checked, false);
  assert.equal(postsSwitch.checked, true);
  assert.equal(pagesSwitch.checked, false);
  assert.equal(enabledHidden.value, '1');
  assert.equal(postsHidden.value, '1');
  assert.equal(pagesHidden.value, '0');

  offSwitch.checked = true;
  offSwitch.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(enabledHidden.value, '0');
  assert.equal(doc.querySelector('.polite-pop-settings').hasAttribute('data-turned-off'), true);
  assert.equal(postsSwitch.matches(':disabled'), true, 'posts switch is disabled when turned off');
  assert.equal(pagesSwitch.matches(':disabled'), true, 'pages switch is disabled when turned off');
  assert.equal(root.querySelector('[data-field="text"]').matches(':disabled'), true, 'setup fields are disabled when turned off');
  assert.equal(doc.querySelector('[data-run-demo]').disabled, true, 'Run demo button is disabled when turned off');
  assert.equal(doc.querySelector('textarea[name="polite_pop_config"]').readOnly, true, 'JSON box is readOnly so it still submits cleanly');
  assert.equal(offSwitch.matches(':disabled'), false, 'the off switch itself stays enabled');
  assert.equal(doc.querySelector('button[form="polite-pop-form"]').disabled, false, 'Save Changes stays enabled');

  offSwitch.checked = false;
  offSwitch.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(enabledHidden.value, '1');
  assert.equal(doc.querySelector('.polite-pop-settings').hasAttribute('data-turned-off'), false);
  assert.equal(postsSwitch.matches(':disabled'), false);
  assert.equal(root.querySelector('[data-field="text"]').matches(':disabled'), false);
  assert.equal(root.querySelector('[data-field="peek"]').disabled, true, 'individual peek disabled state for None character was preserved');
  win.close();
});

test('the WordPress top preview plays on load, updates on edits, replays on IntersectionObserver re-entry, and replays on Run demo', { skip: noPhp }, async () => {
  const [html] = runPhp([{ kind: 'render', option: '{"character":"cat","text":"Hello readers"}' }]);
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`, { url: 'https://example.com/wp-admin/options-general.php?page=polite-pop' });
  const { window: win } = dom;
  const doc = win.document;

  const observed = [];
  let ioCallback = null;
  win.IntersectionObserver = class IntersectionObserver {
    constructor(cb) {
      ioCallback = cb;
    }
    observe(target) {
      observed.push(target);
    }
    disconnect() {}
  };

  const stageMessages = [];
  const topFrame = doc.querySelector('[data-top-preview-frame]');
  const frameWin = { postMessage: msg => stageMessages.push(JSON.parse(JSON.stringify(msg))) };
  Object.defineProperty(topFrame, 'contentWindow', { value: frameWin });

  const stubCharacter = id => ({ id, name: id, api: 1, seat: 'walk', still: () => `<svg></svg>` });
  const app = bootSettings(win, { load: async id => stubCharacter(id) });
  await app.ready;

  assert.equal(observed.length, 1);
  assert.equal(observed[0], doc.querySelector('[data-top-preview]'));
  assert.match(topFrame.src, /\/setup\/preview\.html\?stage=1&folder=%2Fwp-content%2Fplugins%2Fpolite-pop%2Fjs%2F$/);

  const readyEvent = new win.MessageEvent('message', { data: { type: 'politepop:preview-ready' } });
  Object.defineProperty(readyEvent, 'source', { value: frameWin });
  win.dispatchEvent(readyEvent);

  assert.equal(stageMessages.length, 1, 'initial preview plays once ready');
  assert.equal(stageMessages[0].action, 'replay');
  assert.equal(stageMessages[0].config.character, 'cat');
  assert.equal(stageMessages[0].config.text, 'Hello readers');

  // Initial IntersectionObserver entry while already in view does not double-fire
  ioCallback([{ isIntersecting: true }]);
  assert.equal(stageMessages.length, 1);

  // Scrolling out of view and back into view replays the animation
  ioCallback([{ isIntersecting: false }]);
  assert.equal(stageMessages.length, 1);
  ioCallback([{ isIntersecting: true }]);
  assert.equal(stageMessages.length, 2, 're-entering the viewport replays the preview');
  assert.equal(stageMessages[1].action, 'replay');

  // Clicking Run demo replays the animation immediately
  doc.querySelector('[data-run-demo]').click();
  assert.equal(stageMessages.length, 3, 'clicking Run demo replays the preview');
  assert.equal(stageMessages[2].action, 'replay');

  // Editing a setting updates the preview after the 200ms debounce
  const textField = doc.querySelector('#polite-pop-setup [data-field="text"]');
  textField.value = 'Updated question?';
  textField.dispatchEvent(new win.Event('input', { bubbles: true }));
  await new Promise(resolve => setTimeout(resolve, 240));
  assert.equal(stageMessages.length, 4);
  assert.equal(stageMessages[3].config.text, 'Updated question?');

  // Turning Polite Pop off suppresses replay on scroll re-entry
  const offSwitch = doc.querySelector('#polite-pop-setup [data-placement="off"]');
  offSwitch.checked = true;
  offSwitch.dispatchEvent(new win.Event('change', { bubbles: true }));
  ioCallback([{ isIntersecting: false }]);
  ioCallback([{ isIntersecting: true }]);
  assert.equal(stageMessages.length, 4, 'while turned off, re-entering does not replay');
  win.close();
});

test('a fresh build into a temp dir equals the committed wordpress/polite-pop/setup/ byte for byte', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pp-wp-fresh-'));
  try {
    const freshPlugin = join(dir, 'polite-pop');
    mkdirSync(freshPlugin, { recursive: true });
    await buildPlugin(freshPlugin);

    const committedDir = join(PLUGIN, 'setup');
    const freshDir = join(freshPlugin, 'setup');
    const committedFiles = walkFiles(committedDir).map(f => relative(committedDir, f));
    const freshFiles = walkFiles(freshDir).map(f => relative(freshDir, f));
    assert.deepEqual(freshFiles, committedFiles, 'generated file list matches committed wordpress/polite-pop/setup/');
    assert.equal(committedFiles.some(f => /\.(?:avif|avc)$|zip\.js$/.test(f)), false, 'character videos and zip download stay out of setup/');
    for (const rel of committedFiles) {
      assert.equal(Buffer.compare(readFileSync(join(freshDir, rel)), readFileSync(join(committedDir, rel))), 0, `${rel} differs from a fresh build`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('every rule in the processed CSS is under #polite-pop-setup except @font-face and @keyframes, with the reset rule first', () => {
  const cssPath = join(PLUGIN, 'setup/setup.css');
  const cssText = readFileSync(cssPath, 'utf8');
  const ast = csstree.parse(cssText);
  const topNodes = ast.children.toArray();
  assert.ok(topNodes.length > 50);

  assert.equal(topNodes[0].type, 'Rule');
  assert.equal(
    csstree.generate(topNodes[0]),
    '#polite-pop-setup :where(input,select,textarea,button,label,a,h1,h2,h3,p,ul,ol,li,table,fieldset,legend){all:revert}'
  );

  let checkedRules = 0;
  let fontFaces = 0;
  csstree.walk(ast, {
    enter(node) {
      if (node.type === 'Atrule') {
        const name = node.name.toLowerCase();
        assert.ok(['font-face', 'keyframes', '-webkit-keyframes', 'media', 'supports'].includes(name), `unexpected @${name}`);
        if (name === 'font-face') {
          fontFaces++;
          csstree.walk(node.block, {
            visit: 'Url',
            enter(urlNode) {
              assert.match(urlNode.value, /^\.\/fonts\/[\w.-]+\.woff2$/);
              assert.equal(existsSync(join(PLUGIN, 'setup', urlNode.value)), true, `missing font ${urlNode.value}`);
            },
          });
        }
      }
      if (node.type === 'Rule') {
        if (this.atrule && this.atrule.name.toLowerCase().endsWith('keyframes')) return;
        assert.equal(node.prelude?.type, 'SelectorList');
        for (const selector of node.prelude.children.toArray()) {
          assert.equal(selector.type, 'Selector');
          const first = selector.children.first;
          assert.equal(first?.type, 'IdSelector', `selector not under #${SETUP_ID}: ${csstree.generate(selector)}`);
          assert.equal(first?.name, SETUP_ID, `selector not under #${SETUP_ID}: ${csstree.generate(selector)}`);
          const generated = csstree.generate(selector);
          assert.doesNotMatch(generated, /:has\([^)]*#polite-pop-setup/, `inner :has() must not get prefixed: ${generated}`);
          assert.doesNotMatch(generated, /#polite-pop-setup[^\s>+~]*\s+#polite-pop-setup\b/, `html body must collapse to one root: ${generated}`);
          checkedRules++;
        }
      }
    },
  });
  assert.equal(fontFaces, 2);
  assert.ok(checkedRules > 120);

  const sampleKeyframes = processSetupCss('@keyframes pulse { from { opacity: 0; } to { opacity: 1; } } :root { --a: 1; } html body { margin: 0; } .box { color: red; }');
  const kfAst = csstree.parse(sampleKeyframes);
  const kfNode = kfAst.children.toArray().find(n => n.type === 'Atrule' && n.name === 'keyframes');
  assert.ok(kfNode, '@keyframes stays global at top level');
  assert.equal(csstree.generate(kfNode), '@keyframes pulse{from{opacity:0}to{opacity:1}}');

  const adminCss = readFileSync(join(PLUGIN, 'admin/settings.css'), 'utf8');
  assert.doesNotMatch(adminCss, /#fff\b|#ffffff\b|#000\b|#000000\b|(?<![\w-])(white|black)(?![\w-])/i);
  assert.doesNotMatch(adminCss, /border-left:\s*[2-9]/);
});

test('no file under wordpress/polite-pop/ references politepop.com/setup/embed or loads remote scripts', () => {
  const files = walkFiles(PLUGIN).filter(file => !/\.(?:avif|avc|woff2)$/.test(file));
  assert.ok(files.length >= 45);
  for (const file of files) {
    const rel = relative(PLUGIN, file);
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /politepop\.com\/setup\/embed/i, `${rel} references politepop.com/setup/embed`);
    assert.doesNotMatch(text, /POLITE_POP_SERVICE|POLITE_POP_SETUP/, `${rel} keeps retired remote Setup constants`);
    if (/\.(?:php|html)$/.test(file)) {
      assert.doesNotMatch(text, /<script\b[^>]*\bsrc\s*=\s*["'](?:https?:)?\/\//i, `${rel} loads a remote script tag`);
      assert.doesNotMatch(text, /<link\b[^>]*\brel\s*=\s*["']stylesheet["'][^>]*\bhref\s*=\s*["'](?:https?:)?\/\//i, `${rel} loads a remote stylesheet`);
    }
    if (file.endsWith('.php')) {
      assert.doesNotMatch(text, /wp_(?:enqueue|register)_(?:script|style)\s*\([^;]*https?:\/\//i, `${rel} enqueues a remote asset`);
    }
    if (file.endsWith('.css')) {
      assert.doesNotMatch(text, /@import\b|url\(\s*['"]?(?:https?:)?\/\//i, `${rel} loads a remote CSS resource`);
    }
    if (rel.startsWith('admin/')) {
      assert.doesNotMatch(text, /https?:\/\/cdn\.politepop\.com/i, `${rel} references the CDN`);
    }
  }
});

test('the readme carries the WordPress.org facts and third-party disclosures, and no placeholder is left in the plugin', () => {
  const readme = readFileSync(join(PLUGIN, 'readme.txt'), 'utf8');
  assert.match(readme, /^Contributors: psiph$/m);
  assert.match(readme, /^Tested up to: \d+\.\d+$/m, 'major.minor, as WordPress.org reads it');
  assert.ok(readme.includes('https://github.com/panphora/polite-pop'));
  assert.ok(readme.includes('https://politepop.com/privacy/'));
  assert.ok(readme.includes('https://policies.google.com/privacy'), 'discloses Google reCAPTCHA privacy policy for SendFox forms');
  assert.doesNotMatch(readme, /Setup loads from politepop\.com/i, 'stale iframe disclosure removed');
  assert.deepEqual(leftPlaceholders(), []);
});

test('the plugin version agrees in its header, its constant and the readme Stable tag', () => {
  const versions = pluginVersions();
  assert.ok(versions.header);
  assert.deepEqual(versions, { header: versions.header, constant: versions.header, stable: versions.header });
  const header = readFileSync(join(PLUGIN, 'polite-pop.php'), 'utf8');
  const uri = name => new RegExp(`^ \\* ${name} URI:\\s*(\\S+)`, 'm').exec(header)?.[1];
  assert.ok(uri('Plugin') && uri('Author'));
  assert.notEqual(uri('Plugin'), uri('Author'), 'WordPress.org refuses an upload whose two addresses match');
});

test('the plugin build ships the classic scripts and Setup, and the zip refuses copy placeholders and pre-release versions', async () => {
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
    assert.ok(files.includes('polite-pop/LICENSE.txt'));
    assert.ok(files.includes('polite-pop/js/polite-pop.min.js'));
    assert.ok(files.includes('polite-pop/js/polite-pop.js'));
    for (const id of files.map(name => /^polite-pop\/js\/characters\/([\w-]+)\.min\.js$/.exec(name)?.[1]).filter(Boolean)) {
      assert.ok(files.includes(`polite-pop/js/source/characters/${id}.js`), `${id}.min.js ships its readable source, as guideline 4 asks`);
    }
    for (const source of ['auto.js', 'index.js', 'characters/sprite.js', 'characters/cat.sheet.json', 'video/worker.js']) assert.ok(files.includes(`polite-pop/js/source/${source}`), source);
    assert.equal(files.includes('polite-pop/js/source/video/worker-source.js'), false, 'the generated worker string is not source');
    assert.ok(files.includes('polite-pop/setup/setup.css'));
    assert.ok(files.includes('polite-pop/setup/markup.php'));
    assert.ok(files.includes('polite-pop/setup/preview.html'));
    assert.equal(files.some(name => /esm|integrity/.test(name)), false);
    writeFileSync(join(plugin, 'readme.txt'), `${readFileSync(join(plugin, 'readme.txt'), 'utf8')}{{wp.readme.extra}}\n`);
    await assert.rejects(pluginZip(plugin, out, { version: '2.0.0' }), /copy placeholder left in readme\.txt: \{\{wp\.readme\.extra\}\}/);
  } finally {
    done();
  }
});
