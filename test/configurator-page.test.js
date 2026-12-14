import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { startConfigurator, STORAGE_KEY } from '../site/configurator/configurator.js';
import { hashFor, toConfig, freshModel } from '../site/configurator/state.js';
import { V1_SAVED_KEY } from '../site/configurator/import-v1.js';
import { createPolitePop } from '../src/index.js';
import { makeWindow, tick } from './helpers/dom.js';
import { RELEASE } from '../site/shared/release.js';

const COPY_PASTED = true;
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const PAGE = read('configurator/index.html');
const KIT = 'https://app.kit.com/forms/1234567/subscriptions';
const CAT = { id: 'cat', name: 'Cat', api: 1, seat: 'on-top', still: () => '<svg data-still="cat"></svg>' };
const WAVE = { id: 'wave', name: 'Wave', api: 1, seat: 'corner', still: () => '<svg data-still="wave"></svg>' };
const INTEGRITY = { 'polite-pop.min.js': 'sha384-core', 'polite-pop.cat.min.js': 'sha384-cat' };

async function open({ url = 'https://politepop.com/configurator/', storage = {}, characters = [CAT], sendSignup, capture } = {}) {
  const win = makeWindow({ html: PAGE, url });
  for (const [key, value] of Object.entries(storage)) win.localStorage.setItem(key, value);
  const posts = [];
  win.postMessage = (message, origin) => posts.push({ message: JSON.parse(JSON.stringify(message)), origin });
  const frame = win.document.querySelector('[data-preview]');
  const previews = [];
  const frameWindow = { postMessage: message => previews.push(JSON.parse(JSON.stringify(message))) };
  Object.defineProperty(frame, 'contentWindow', { value: frameWindow });
  const sent = [];
  const modules = Object.fromEntries([WAVE, ...characters].map(m => [m.id, m]));
  const app = startConfigurator(win, {
    load: async id => modules[id],
    getJson: async () => INTEGRITY,
    getBytes: async () => new Uint8Array([7, 7, 7]),
    getText: async url => read(url.slice(1)),
    sendSignup: sendSignup || (async input => {
      sent.push(input);
      return { ok: true, confirmed: 'pending' };
    }),
    capture: capture || (async () => []),
    confirm: () => true,
  });
  await app.ready;
  const doc = win.document;
  const field = name => doc.querySelector(`[data-field="${name}"]`);
  const fire = (node, type = 'input') => node.dispatchEvent(new win.Event(type, { bubbles: true }));
  const type = (name, value) => {
    field(name).value = value;
    fire(field(name));
  };
  const fromFrame = data => {
    const event = new win.MessageEvent('message', { data });
    Object.defineProperty(event, 'source', { value: frameWindow });
    win.dispatchEvent(event);
  };
  const click = selector => doc.querySelector(selector).click();
  return { win, doc, app, posts, previews, sent, frame, field, fire, type, fromFrame, click };
}

const copyKeys = doc => new Set([...doc.getElementById('cfg-copy').content.querySelectorAll('[data-copy]')].map(node => node.dataset.copy));

test('every copy key the script reads is on the page, and placeholders are well formed until the copy is pasted', () => {
  const doc = makeWindow({ html: PAGE }).document;
  const keys = copyKeys(doc);
  const script = read('site/configurator/configurator.js');
  const used = [
    ...[...script.matchAll(/copy\['([^']+)'\]/g)].map(m => m[1]),
    ...[...script.matchAll(/say\('([^']+)'/g)].map(m => m[1]),
    ...['provider', 'frame', 'endpoint', 'form', 'secret', 'captcha', 'fields', 'unknown'].map(kind => `found.${kind}`),
    ...['exit', 'box', 'look', 'phoneText', 'tools'].map(group => `import.group.${group}`),
    ...['test.pending', 'test.sent', 'test.done', 'get.copied', 'get.copiedLatest', 'get.loading', 'get.failed', 'get.missing.signup', 'get.missing.link', 'get.missing.selector'],
    ...[...script.match(/const ZIP_COPY = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]),
  ];
  assert.ok(used.length > 40);
  for (const key of used) assert.ok(keys.has(key), `the page has no copy for ${key}`);
  for (const path of ['configurator/index.html', 'configurator/preview.html']) {
    const html = read(path);
    if (COPY_PASTED) assert.equal(html.match(/\{\{cfg\.[^}]*\}\}/)?.[0] ?? null, null, path);
    else for (const [placeholder] of html.matchAll(/\{\{[^}]*\}\}/g)) assert.match(placeholder, /^\{\{cfg\.[a-z]+\.[A-Za-z0-9]+\}\}$/, `${path}: ${placeholder}`);
  }
});

test('the page meets the search basics and loads only files that exist', () => {
  const doc = makeWindow({ html: PAGE }).document;
  assert.equal(doc.querySelectorAll('h1').length, 1);
  assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://politepop.com/configurator/');
  const files = [...doc.querySelectorAll('link[rel="stylesheet"], script[src], img[src]')].map(node => node.getAttribute('href') || node.getAttribute('src'));
  for (const file of files) assert.doesNotThrow(() => read(file.slice(1)), file);
  for (const page of ['configurator/preview.html', 'configurator/import-v1.html']) assert.match(read(page), /<meta name="robots" content="noindex">/, page);
});

test('the page styles follow the site rules: no pure white or black, and every select has its own inset chevron', () => {
  const css = read('site/configurator/configurator.css');
  assert.doesNotMatch(css, /#fff\b|#ffffff\b|#000\b|#000000\b|(?<![\w-])(white|black)(?![\w-])/i);
  assert.doesNotMatch(css, /border-left:\s*[2-9]/, 'no left accent stripes');
  const select = css.match(/^\.cfg select \{([^}]+)\}/m)[1];
  assert.match(select, /appearance: none/);
  const inset = Number(select.match(/background-position: right (\d+)px center/)[1]);
  assert.ok(inset >= 10 && inset <= 12, `chevron inset ${inset}px`);
});

test('a fresh visit starts on the cat and shows the pinned tag with its hash', async () => {
  const { win, doc, app } = await open();
  assert.equal(app.model().character, 'cat');
  assert.equal(doc.querySelector('[data-field="character"][value="cat"]').checked, true);
  assert.equal(doc.querySelector('[data-still="cat"]').closest('.pick-art').getAttribute('aria-hidden'), 'true');
  const snippet = doc.querySelector('[data-snippet]').value;
  assert.match(snippet, /window\.politePopConfig = \{"character":"cat"\};/);
  assert.match(snippet, /polite-pop-v2\.0\.0\/polite-pop\.cat\.min\.js" integrity="sha384-cat"/);
  assert.equal(win.localStorage.getItem(STORAGE_KEY), '{"character":"cat"}');
  assert.equal(win.location.hash, hashFor({ character: 'cat' }));
});

test('a release list with a missing hash shows the failure line instead of breaking the page', async () => {
  const win = makeWindow({ html: PAGE, url: 'https://politepop.com/configurator/' });
  const app = startConfigurator(win, {
    load: async id => ({ wave: WAVE, cat: CAT })[id],
    getJson: async () => ({ 'polite-pop.cat.min.js': 'sha384-cat' }),
    getBytes: async () => new Uint8Array(),
    getText: async () => '',
    confirm: () => true,
  });
  await app.ready;
  const doc = win.document;
  const box = doc.querySelector('[data-snippet]');
  const wave = doc.querySelector('[data-field="character"][value="wave"]');
  wave.checked = true;
  wave.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(app.model().character, 'wave');
  assert.equal(box.value, doc.getElementById('cfg-copy').content.querySelector('[data-copy="get.failed"]').textContent.trim());
  assert.equal(doc.querySelector('[data-action="copy"]').disabled, true);
  const field = doc.querySelector('[data-field="text"]');
  field.value = 'Still working';
  field.dispatchEvent(new win.Event('input', { bubbles: true }));
  assert.equal(app.model().text, 'Still working', 'the page keeps working');
});

test('a release without the cat falls back to the wave, and nobody uses the core file', async () => {
  const { doc, app, field, fire, frame } = await open({ characters: [] });
  assert.equal(app.model().character, 'wave');
  assert.match(frame.src, /bundle=polite-pop\.min\.js$/);
  const none = doc.querySelector('[data-field="character"][value="none"]');
  none.checked = true;
  fire(none, 'change');
  assert.deepEqual(JSON.parse(doc.querySelector('[data-snippet]').value.match(/politePopConfig = (.*);<\/script>/)[1]), { character: false });
  assert.equal(field('peek').disabled, true, 'peek needs a character');
});

test('a shared link opens without its signup unless this browser saved that same signup; embeds keep theirs', async () => {
  const shared = toConfig({ ...freshModel(), seconds: 40, signup: { provider: 'kit', formId: '1234567' } });
  const url = `https://politepop.com/configurator/${hashFor(shared)}`;
  const copyOf = (doc, key) => doc.getElementById('cfg-copy').content.querySelector(`[data-copy="${key}"]`).textContent.trim();
  const stranger = await open({ url });
  assert.equal(stranger.app.model().seconds, 40, 'the rest of the link is kept');
  assert.equal(stranger.app.model().signup, null);
  assert.equal(stranger.field('paste').value, '');
  assert.equal(stranger.doc.querySelector('[data-found]').textContent, copyOf(stranger.doc, 'found.linkNoSignup'));
  assert.doesNotMatch(stranger.doc.querySelector('[data-snippet]').value, /1234567/);
  stranger.type('paste', KIT);
  assert.notEqual(stranger.doc.querySelector('[data-found]').textContent, copyOf(stranger.doc, 'found.linkNoSignup'), 'pasting a form replaces the note');
  const other = await open({ url, storage: { [STORAGE_KEY]: JSON.stringify({ signup: { provider: 'kit', formId: '999' } }) } });
  assert.equal(other.app.model().signup, null, 'a different signup saved here does not vouch for this one');
  const own = await open({ url, storage: { [STORAGE_KEY]: JSON.stringify(shared) } });
  assert.deepEqual(own.app.model().signup, shared.signup, 'reopening your own setup keeps where signups go');
  assert.equal(own.doc.querySelector('[data-found]').textContent, copyOf(own.doc, 'found.provider').replace('{name}', 'Kit'));
  const embedded = await open({ url: `https://politepop.com/configurator/?embed=1&origin=https%3A%2F%2Fexample.com${hashFor(shared)}` });
  assert.deepEqual(embedded.app.model().signup, shared.signup, 'a platform passes its writer\'s own setup in');
  const later = await open();
  later.win.location.hash = hashFor(shared);
  later.win.dispatchEvent(new later.win.HashChangeEvent('hashchange'));
  assert.equal(later.app.model().signup, null, 'a link pasted into the address bar later is treated the same');
});

test('below the two-column width the preview is a bottom sheet: a real button opens it, Escape closes it, and it keeps updating while closed', async () => {
  const { win, doc, previews, type, fromFrame } = await open();
  const bar = doc.querySelector('[data-sheet]');
  const sheet = doc.getElementById(bar.getAttribute('aria-controls'));
  const main = doc.getElementById('configurator');
  assert.equal(bar.localName, 'button');
  assert.equal(bar.type, 'button');
  assert.ok(sheet.classList.contains('cfg-preview'));
  assert.equal(bar.getAttribute('aria-expanded'), 'false');
  fromFrame({ type: 'politepop:preview-ready' });
  type('text', 'Changed while the sheet is shut');
  await tick(250);
  assert.equal(previews.at(-1).config.asks[0].show.notice.text, 'Changed while the sheet is shut', 'the closed sheet still gets every change');
  bar.click();
  assert.equal(main.hasAttribute('data-sheet-open'), true);
  assert.equal(bar.getAttribute('aria-expanded'), 'true');
  assert.equal(doc.activeElement, doc.getElementById('preview-title'), 'focus moves into the sheet');
  const escape = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
  doc.querySelector('[data-action="show"]').dispatchEvent(escape);
  assert.equal(main.hasAttribute('data-sheet-open'), false);
  assert.equal(bar.getAttribute('aria-expanded'), 'false');
  assert.equal(doc.activeElement, bar, 'focus goes back to the button');
  assert.equal(escape.defaultPrevented, true, 'the page knows this Escape was used');
  bar.click();
  bar.click();
  assert.equal(main.hasAttribute('data-sheet-open'), false, 'the same button closes it');
  const css = read('site/configurator/configurator.css');
  const phone = css.slice(css.indexOf('@media (max-width: 999px) {'));
  assert.match(phone, /\.cfg\[data-sheet-open\] \.cfg-preview \{ visibility: visible; transform: none;/);
  assert.match(phone.slice(phone.indexOf('.cfg-preview {')), /^\.cfg-preview \{[^}]*position: fixed;[^}]*visibility: hidden;/);
});

test('the page address wins over the saved setup, which wins over an old v1 setup', async () => {
  const hashed = toConfig({ ...freshModel(), seconds: 40 });
  const saved = JSON.stringify(toConfig({ ...freshModel(), seconds: 50 }));
  const v1 = JSON.stringify({ politePopTimeInSecondsRequired: 9 });
  assert.equal((await open({ url: `https://politepop.com/configurator/${hashFor(hashed)}`, storage: { [STORAGE_KEY]: saved } })).app.model().seconds, 40);
  assert.equal((await open({ storage: { [STORAGE_KEY]: saved, [V1_SAVED_KEY]: v1 } })).app.model().seconds, 50);
  const fromV1 = await open({ storage: { [V1_SAVED_KEY]: v1 } });
  assert.equal(fromV1.app.model().seconds, 9);
  assert.equal(fromV1.app.model().credit, false, 'a paying v1 writer gets no credit link');
  assert.notEqual(fromV1.doc.querySelector('[data-import-result]').textContent, '');
  const look = await open({ storage: { [V1_SAVED_KEY]: JSON.stringify({ popTextColor: 'purple' }) } });
  const copyOf = (doc, key) => doc.getElementById('cfg-copy').content.querySelector(`[data-copy="${key}"]`).textContent.trim();
  assert.equal(look.doc.querySelector('[data-import-result]').textContent, `${copyOf(look.doc, 'import.saved')} ${copyOf(look.doc, 'import.dropped').replace('{list}', copyOf(look.doc, 'import.group.look'))}`, 'a saved v1 setup says that some of its options were left out');
  assert.equal(look.doc.querySelector('[data-import-result]').closest('details').open, true, 'the start-up note is in view, not inside a closed box');
});

test('embedded in a platform, the page posts each change to that one origin and keeps nothing in storage', async () => {
  const saved = JSON.stringify({ character: 'wave' });
  const { win, doc, posts, type } = await open({ url: 'https://politepop.com/configurator/?embed=1&origin=https://app.example.com/settings', storage: { [STORAGE_KEY]: saved } });
  assert.equal(doc.documentElement.hasAttribute('data-embed'), true);
  type('text', 'Hello from the platform');
  const last = posts.at(-1);
  assert.equal(last.origin, 'https://app.example.com');
  assert.equal(last.message.type, 'politepop:config');
  assert.equal(last.message.config.asks[0].show.notice.text, 'Hello from the platform');
  assert.ok(posts.every(post => post.origin === 'https://app.example.com'));
  assert.equal(last.message.config.character, 'cat', 'the saved setup on politepop.com was not read');
  assert.equal(win.localStorage.getItem(STORAGE_KEY), saved, 'nothing was written');
});

test('embedded, the page marks a post as changed only after the writer edits something', async () => {
  const { posts, type } = await open({ url: 'https://politepop.com/configurator/?embed=1&origin=https://app.example.com' });
  assert.ok(posts.length > 0, 'the embedded page posts its setup when it opens');
  assert.ok(posts.every(post => post.message.changed === false), 'nothing was edited yet, so no post claims a change');
  type('text', 'Hello from the platform');
  assert.equal(posts.at(-1).message.changed, true, 'the edit is a change the platform should save');
  const pasted = await open({ url: 'https://politepop.com/configurator/?embed=1&origin=https://app.example.com' });
  pasted.type('paste', 'https://app.kit.com/forms/1234567/subscriptions');
  assert.equal(pasted.posts.at(-1).message.changed, true, 'pasting a newsletter address is an edit too');
});

test('embedded, the credit link switch starts off and only the owner can turn it on', async () => {
  const url = 'https://politepop.com/configurator/?embed=1&origin=https://app.example.com';
  const embedded = await open({ url });
  assert.equal(embedded.app.model().credit, false, 'a platform embed starts without the credit link');
  assert.notEqual(embedded.posts.at(-1).message.config.credit, true, 'the posted setup asks for no credit link');
  assert.equal(embedded.field('credit').checked, false, 'the switch shows off');
  embedded.field('credit').checked = true;
  embedded.fire(embedded.field('credit'), 'change');
  assert.equal(embedded.posts.at(-1).message.config.credit, true, 'turning the switch on opts in');
  const page = await open();
  assert.notEqual(toConfig(page.app.model()).credit, false, 'the public page keeps the library default');
});

test('embedded, the page never takes instructions from the parent', async () => {
  const { win, app, posts, previews } = await open({ url: 'https://politepop.com/configurator/?embed=1&origin=https://app.example.com' });
  const before = JSON.stringify(app.model());
  const count = posts.length;
  for (const data of [{ type: 'politepop:config', config: { character: false } }, { type: 'politepop:preview-ready' }, { type: 'politepop:shown' }]) {
    const event = new win.MessageEvent('message', { data });
    Object.defineProperty(event, 'source', { value: win.parent });
    win.dispatchEvent(event);
  }
  assert.equal(JSON.stringify(app.model()), before);
  assert.equal(posts.length, count);
  assert.equal(previews.length, 0);
});

test('an embed with a bad origin posts nothing at all', async () => {
  for (const origin of ['javascript:alert(1)', 'not a url', '']) {
    const { posts, type } = await open({ url: `https://politepop.com/configurator/?embed=1&origin=${encodeURIComponent(origin)}` });
    type('text', 'x');
    assert.deepEqual(posts, [], origin);
  }
});

test('a test signup is sent only when the writer presses the button, only to the address they typed', async () => {
  const { doc, sent, type, click, previews, fromFrame } = await open();
  type('paste', KIT);
  assert.notEqual(doc.querySelector('[data-found]').textContent.trim(), '');
  fromFrame({ type: 'politepop:preview-ready' });
  assert.equal(doc.querySelector('[data-test-signup]').hidden, false);
  assert.equal(sent.length, 0, 'pasting sends nothing');
  click('[data-action="test-signup"]');
  await tick();
  assert.equal(sent.length, 0, 'no address typed, nothing sent');
  type('testEmail', 'writer@example.com');
  assert.equal(sent.length, 0, 'typing sends nothing');
  click('[data-action="test-signup"]');
  await tick();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].adapter.id, 'kit');
  assert.equal(sent[0].config.formId, '1234567');
  assert.equal(sent[0].person.email, 'writer@example.com');
  assert.equal(sent[0].person.pageUrl, 'https://politepop.com/configurator/', 'the provider gets the page, not the whole setup in the address');
  assert.ok(previews.length > 0);
  assert.ok(previews.every(message => !JSON.stringify(message).includes('1234567')), 'the preview never gets the real form');
  assert.ok(previews.every(message => message.config.signup?.provider === 'demo'));
});

test('the page warns before handing over a setup that cannot open anything', async () => {
  const { doc, type, field, fire } = await open();
  const warning = () => doc.querySelector('[data-get-warning]');
  assert.equal(warning().hidden, false, 'no newsletter address yet');
  type('paste', KIT);
  assert.equal(warning().hidden, true);
  const pick = value => {
    const radio = doc.querySelector(`[data-field="opens"][value="${value}"]`);
    radio.checked = true;
    fire(radio, 'change');
  };
  pick('link');
  assert.equal(warning().hidden, false, 'no link yet');
  type('link', 'javascript:alert(1)');
  assert.equal(warning().hidden, false, 'an unsafe link');
  type('link', 'https://example.com/offer');
  assert.equal(warning().hidden, true);
  pick('element');
  assert.equal(warning().hidden, false, 'no selector yet');
  type('selector', '#offer');
  assert.equal(warning().hidden, true);
  assert.equal(field('selector').value, '#offer');
});

test('the page warns when the element that should come into view cannot be found by any selector', async () => {
  const { doc, type } = await open();
  const warning = () => doc.querySelector('[data-get-warning]');
  type('paste', KIT);
  type('reached', '#comments');
  assert.equal(warning().hidden, true, 'a real selector is fine');
  type('reached', '#comments,');
  assert.equal(warning().hidden, false, 'a selector the browser refuses would never fire');
  const text = key => doc.getElementById('cfg-copy').content.querySelector(`[data-copy="${key}"]`).textContent.trim();
  assert.equal(warning().textContent, text('get.missing.reached'));
});

test('a secret key is refused and never reaches the snippet', async () => {
  const { doc, type } = await open();
  type('paste', 'xkeysib-0123456789abcdef0123456789abcdef');
  assert.notEqual(doc.querySelector('[data-found]').textContent.trim(), '');
  assert.doesNotMatch(doc.querySelector('[data-snippet]').value, /xkeysib/);
  assert.equal(doc.querySelector('[data-test-signup]').hidden, true);
});

test('Extra polite tags appear the moment a value crosses its line', async () => {
  const { doc, type } = await open();
  const tag = name => doc.querySelector(`[data-tag="${name}"]`).hasAttribute('data-on');
  type('seconds', '29');
  assert.equal(tag('seconds'), false);
  type('seconds', '30');
  assert.equal(tag('seconds'), true);
  assert.equal(doc.querySelector('[data-out="seconds"]').textContent, '30');
  type('reached', '#comments');
  assert.equal(tag('reached'), true);
});

test('the preview follows the character and draws the meter from the frame\'s progress', async () => {
  const { doc, frame, previews, fromFrame, fire } = await open();
  assert.equal(frame.getAttribute('sandbox'), 'allow-scripts allow-forms', 'the preview never shares this page\'s origin, and its demo signup form can submit');
  assert.ok(frame.src.endsWith(`preview.html?folder=${encodeURIComponent(RELEASE.folder)}&bundle=polite-pop.cat.min.js`), frame.src);
  const before = frame.src;
  fromFrame({ type: 'politepop:preview-ready' });
  assert.equal(previews.at(-1).config.frequency, false);
  fromFrame({ type: 'politepop:progress', parts: [{ id: 'time', value: 12.6, required: 20 }, { id: 'read', value: 30, required: 50 }], earned: false, polite: false, paused: true, carry: { seconds: 12.6, slices: [] } });
  assert.equal(doc.querySelector('[data-meter-out="time"]').textContent, '12');
  assert.equal(doc.querySelector('[data-meter-out="read"]').textContent, '30');
  assert.equal(doc.querySelector('[data-pause-lamp]').hasAttribute('data-on'), true);
  fromFrame({ type: 'politepop:shown' });
  assert.equal(doc.querySelector('[data-verdict]').dataset.state, 'asked');
  const wave = doc.querySelector('[data-field="character"][value="wave"]');
  wave.checked = true;
  fire(wave, 'change');
  assert.match(frame.src, /bundle=polite-pop\.min\.js$/);
  assert.notEqual(frame.src.split('#')[0], before.split('#')[0], 'a new character reloads the frame, which a change after # alone never does');
});

test('the download is a zip of the five files with the address that reopens this setup', async () => {
  const { win, click } = await open();
  let blob = null;
  win.URL.createObjectURL = value => {
    blob = value;
    return 'blob:zip';
  };
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function click() {
    this.dataset.clicked = this.getAttribute('download');
  };
  click('[data-action="download"]');
  for (let i = 0; i < 20 && !blob; i++) await tick(5);
  assert.ok(blob, 'a zip was offered');
  const bytes = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  for (const name of ['polite-pop/polite-pop.cat.min.js', 'polite-pop/polite-pop-config.js', 'polite-pop/example.html', 'polite-pop/README.txt', 'polite-pop/LICENSE.txt']) assert.ok(bytes.includes(name), name);
  assert.ok(bytes.includes(`https://politepop.com/configurator/${hashFor({ character: 'cat' })}`));
});

test('a saved wait and read short of the slider steps keep their own numbers through an unrelated edit', async () => {
  const saved = JSON.stringify(toConfig({ ...freshModel(), seconds: 3, read: 33 }));
  const { doc, field, type } = await open({ storage: { [STORAGE_KEY]: saved } });
  const snippetConfig = () => JSON.parse(doc.querySelector('[data-snippet]').value.match(/politePopConfig = (.*);<\/script>/)[1]);
  assert.deepEqual(snippetConfig().asks[0].when, { reading: { seconds: 3, read: 33 } });
  assert.equal(field('seconds').value, '3');
  assert.equal(field('read').value, '33');
  type('text', 'New words');
  assert.deepEqual(snippetConfig().asks[0].when, { reading: { seconds: 3, read: 33 } }, 'an edit to the notice kept the numbers');
});

test('the downloaded example page never waits for an element the sample page does not have', async () => {
  const saved = JSON.stringify(toConfig({ ...freshModel(), reached: '#comments' }));
  const { win, click } = await open({ storage: { [STORAGE_KEY]: saved } });
  let blob = null;
  win.URL.createObjectURL = value => {
    blob = value;
    return 'blob:zip';
  };
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function click() {
    this.dataset.clicked = this.getAttribute('download');
  };
  click('[data-action="download"]');
  for (let i = 0; i < 20 && !blob; i++) await tick(5);
  assert.ok(blob, 'a zip was offered');
  const bytes = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  const example = bytes.match(/Object\.assign\(\{\}, window\.politePopConfig, (.+?)\);<\/script>/);
  assert.ok(example, 'the example page carries its own config');
  const base = JSON.parse(bytes.match(/window\.politePopConfig = (.+?);/)[1]);
  const shown = { ...base, ...JSON.parse(example[1]) };
  assert.equal(JSON.stringify(shown).includes('#comments'), false, 'the sample page would never reach that element');
  assert.deepEqual(shown.pages, { include: ['/**'], exclude: [] });
});

test('importing an old snippet replaces the setup, with no credit, and says what was left out', async () => {
  const { doc, app, field, click } = await open({ capture: async () => [{ signupFormAction: 'https://app.convertkit.com/forms/3683139/subscriptions', politePopYesText: 'Sure', exitIntentPopHtml: '<p>Bye</p>', styles: { popTextColor: 'red' } }] });
  field('v1').value = 'PolitePop({...})';
  click('[data-action="import"]');
  await tick(5);
  assert.equal(app.model().yes, 'Sure');
  assert.equal(app.model().signup.formId, '3683139');
  assert.equal(field('credit').checked, false);
  assert.equal(app.model().leaving, true);
  assert.equal(app.model().character, 'cat', 'the v1 hedgehog falls back to a character this release has');
  assert.notEqual(doc.querySelector('[data-import-result]').textContent, '');
});
