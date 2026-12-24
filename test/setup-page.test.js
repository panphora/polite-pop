import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { startSetup, STORAGE_KEY } from '../site/setup/setup.js';
import { fieldsOf, hashFor } from '../site/setup/state.js';
import { createPolitePop } from '../src/index.js';
import { makeWindow, tick, ready } from './helpers/dom.js';
import { SAMPLE_EMBED, SAMPLES, PREVIEW_SIZE } from '../site/setup/yes-preview.js';
import { RELEASE } from '../site/shared/release.js';

const COPY_PASTED = true;
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const PAGE = read('setup/index.html');
const KIT = 'https://app.kit.com/forms/1234567/subscriptions';
const CAT = { id: 'cat', name: 'Cat', api: 1, seat: 'on-top', still: () => '<svg data-still="cat"></svg>' };
const WAVE = { id: 'wave', name: 'Wave', api: 1, seat: 'corner', still: () => '<svg data-still="wave"></svg>' };
const INTEGRITY = { 'polite-pop.min.js': 'sha384-core', 'characters/cat.min.js': 'sha384-cat' };

async function open({ url = 'https://politepop.com/setup/', storage = {}, characters = [CAT], integrity = INTEGRITY, sendSignup } = {}) {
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
  const app = startSetup(win, {
    load: async id => modules[id],
    getJson: async () => integrity,
    getBytes: async url => {
      return new Uint8Array([7, 7, 7]);
    },
    getText: async url => read(url.slice(1)),
    sendSignup: sendSignup || (async input => {
      sent.push(input);
      return { ok: true, confirmed: 'pending' };
    }),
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
  const view = () => fieldsOf(app.config());
  return { win, doc, app, posts, previews, sent, frame, field, fire, type, fromFrame, click, view };
}

const copyKeys = doc => new Set([...doc.getElementById('setup-copy').content.querySelectorAll('[data-copy]')].map(node => node.dataset.copy));

test('every copy key the script reads is on the page, and placeholders are well formed until the copy is pasted', () => {
  const doc = makeWindow({ html: PAGE }).document;
  const keys = copyKeys(doc);
  const script = read('site/setup/setup.js');
  const used = [
    ...[...script.matchAll(/copy\['([^']+)'\]/g)].map(m => m[1]),
    ...[...script.matchAll(/say\('([^']+)'/g)].map(m => m[1]),
    ...['provider', 'frame', 'endpoint', 'any-form', 'secret', 'captcha', 'fields', 'unknown'].map(kind => `found.${kind}`),
    ...['ours', 'embed', 'code', 'link', 'element'].map(path => `yesPreview.name.${path}`),
    ...['test.pending', 'test.sent', 'test.done', 'get.copied', 'get.copiedLatest', 'get.loading', 'get.failed', 'get.missing.signup', 'get.missing.link', 'get.missing.selector'],
    ...[...script.match(/const ZIP_COPY = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]),
  ];
  assert.ok(used.length > 40);
  for (const key of used) assert.ok(keys.has(key), `the page has no copy for ${key}`);
  for (const path of ['setup/index.html', 'setup/preview.html']) {
    const html = read(path);
    if (COPY_PASTED) assert.equal(html.match(/\{\{cfg\.[^}]*\}\}/)?.[0] ?? null, null, path);
    else for (const [placeholder] of html.matchAll(/\{\{[^}]*\}\}/g)) assert.match(placeholder, /^\{\{cfg\.[a-z]+\.[A-Za-z0-9]+\}\}$/, `${path}: ${placeholder}`);
  }
});

test('the page meets the search basics and loads only files that exist', () => {
  const doc = makeWindow({ html: PAGE }).document;
  assert.equal(doc.querySelectorAll('h1').length, 1);
  assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://politepop.com/setup/');
  const files = [...doc.querySelectorAll('link[rel="stylesheet"], script[src], img[src]')].map(node => node.getAttribute('href') || node.getAttribute('src'));
  for (const file of files) assert.doesNotThrow(() => read(file.slice(1)), file);
  assert.match(read('setup/preview.html'), /<meta name="robots" content="noindex">/);
});

test('the page styles follow the site rules: no pure white or black, and every select has its own inset chevron', () => {
  const css = read('site/setup/setup.css');
  assert.doesNotMatch(css, /#fff\b|#ffffff\b|#000\b|#000000\b|(?<![\w-])(white|black)(?![\w-])/i);
  assert.doesNotMatch(css, /border-left:\s*[2-9]/, 'no left accent stripes');
  const select = css.match(/^\.cfg select \{([^}]+)\}/m)[1];
  assert.match(select, /appearance: none/);
  const inset = Number(select.match(/background-position: right (\d+)px center/)[1]);
  assert.ok(inset >= 10 && inset <= 12, `chevron inset ${inset}px`);
});

test('a fresh visit starts on the cat and shows the pinned tag with its hash', async () => {
  const { win, doc, app } = await open();
  assert.equal(app.config().character, 'cat');
  assert.equal(doc.querySelector('[data-field="character"][value="cat"]').checked, true);
  assert.equal(doc.querySelector('[data-still="cat"]').closest('.pick-art').getAttribute('aria-hidden'), 'true');
  const snippet = doc.querySelector('[data-snippet]').value;
  assert.match(snippet, /window\.politePopConfig = \{"character":"cat"\};/);
  assert.match(snippet, /polite-pop-v2\.0\.0\/polite-pop\.min\.js" integrity="sha384-core"/);
  assert.equal(win.localStorage.getItem(STORAGE_KEY), '{"character":"cat"}');
  assert.equal(win.location.hash, hashFor({ character: 'cat' }));
});

test('a release list with a missing hash shows the failure line instead of breaking the page', async () => {
  const win = makeWindow({ html: PAGE, url: 'https://politepop.com/setup/' });
  const app = startSetup(win, {
    load: async id => ({ wave: WAVE, cat: CAT })[id],
    getJson: async () => ({ 'characters/cat.min.js': 'sha384-cat' }),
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
  assert.equal(app.config().character, undefined, 'wave is the library default, so the setup leaves it out');
  assert.equal(box.value, doc.getElementById('setup-copy').content.querySelector('[data-copy="get.failed"]').textContent.trim());
  assert.equal(doc.querySelector('[data-action="copy"]').disabled, true);
  const field = doc.querySelector('[data-field="text"]');
  field.value = 'Still working';
  field.dispatchEvent(new win.Event('input', { bubbles: true }));
  assert.equal(app.config().text, 'Still working', 'the page keeps working');
});

test('a release without the cat falls back to the wave, and the preview never picks a character bundle', async () => {
  const { doc, app, field, fire, frame } = await open({ integrity: { 'polite-pop.min.js': 'sha384-core' } });
  assert.equal(app.config().character, undefined, 'with no character in the release the wave is used');
  assert.equal(doc.querySelector('[data-field="character"][value="wave"]').checked, true);
  assert.match(frame.src, /preview\.html\?folder=/);
  assert.doesNotMatch(frame.src, /bundle=/, 'the frame loads the core, whatever character is chosen');
  const peek = field('peek');
  peek.checked = true;
  fire(peek, 'change');
  assert.equal(app.config().notice?.peek, true);
  const none = doc.querySelector('[data-field="character"][value="none"]');
  none.checked = true;
  fire(none, 'change');
  assert.deepEqual(JSON.parse(doc.querySelector('[data-snippet]').value.match(/politePopConfig = (.*);<\/script>/)[1]), { character: false });
  assert.equal(peek.checked, false, 'picking None clears peek so a disabled switch is never stuck on');
  assert.equal(peek.disabled, true, 'peek needs a character');
});

test('a shared link opens without its signup unless this browser saved that same signup; embeds keep theirs', async () => {
  const shared = { when: { reading: { seconds: 40 } }, signup: 'https://app.kit.com/forms/1234567/subscriptions' };
  const url = `https://politepop.com/setup/${hashFor(shared)}`;
  const copyOf = (doc, key) => doc.getElementById('setup-copy').content.querySelector(`[data-copy="${key}"]`).textContent.trim();
  const stranger = await open({ url });
  assert.equal(stranger.view().seconds, 40, 'the rest of the link is kept');
  assert.equal(stranger.app.config().signup, undefined);
  assert.equal(stranger.field('paste').value, '');
  assert.equal(stranger.doc.querySelector('[data-found]').textContent, copyOf(stranger.doc, 'found.linkNoSignup'));
  assert.doesNotMatch(stranger.doc.querySelector('[data-snippet]').value, /1234567/);
  stranger.type('paste', KIT);
  assert.notEqual(stranger.doc.querySelector('[data-found]').textContent, copyOf(stranger.doc, 'found.linkNoSignup'), 'pasting a form replaces the note');
  const other = await open({ url, storage: { [STORAGE_KEY]: JSON.stringify({ signup: 'https://app.kit.com/forms/999/subscriptions' }) } });
  assert.equal(other.app.config().signup, undefined, 'a different signup saved here does not vouch for this one');
  const own = await open({ url, storage: { [STORAGE_KEY]: JSON.stringify(shared) } });
  assert.equal(own.app.config().signup, shared.signup, 'reopening your own setup keeps where signups go');
  assert.equal(own.doc.querySelector('[data-found]').textContent, copyOf(own.doc, 'found.provider').replace('{name}', 'Kit'));
  const embedded = await open({ url: `https://politepop.com/setup/?embed=1&origin=https%3A%2F%2Fexample.com${hashFor(shared)}` });
  assert.equal(embedded.app.config().signup, shared.signup, 'a platform passes its writer\'s own setup in');
  const later = await open();
  later.win.location.hash = hashFor(shared);
  later.win.dispatchEvent(new later.win.HashChangeEvent('hashchange'));
  assert.equal(later.app.config().signup, undefined, 'a link pasted into the address bar later is treated the same');
});

test('below the two-column width the preview is a bottom sheet: a real button opens it, Escape closes it, and it keeps updating while closed', async () => {
  const { win, doc, previews, type, fromFrame } = await open();
  const bar = doc.querySelector('[data-sheet]');
  const sheet = doc.getElementById(bar.getAttribute('aria-controls'));
  const main = doc.getElementById('setup');
  assert.equal(bar.localName, 'button');
  assert.equal(bar.type, 'button');
  assert.ok(sheet.classList.contains('cfg-preview'));
  assert.equal(bar.getAttribute('aria-expanded'), 'false');
  fromFrame({ type: 'politepop:preview-ready' });
  type('text', 'Changed while the sheet is shut');
  await tick(250);
  assert.equal(previews.at(-1).config.text, 'Changed while the sheet is shut', 'the closed sheet still gets every change');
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
  const css = read('site/setup/setup.css');
  const phone = css.slice(css.indexOf('@media (max-width: 999px) {'));
  assert.match(phone, /\.cfg\[data-sheet-open\] \.cfg-preview \{ visibility: visible; transform: none;/);
  assert.match(phone.slice(phone.indexOf('.cfg-preview {')), /^\.cfg-preview \{[^}]*position: fixed;[^}]*visibility: hidden;/);
});

test('the page address wins over the saved setup', async () => {
  const hashed = { when: { reading: { seconds: 40 } } };
  const saved = JSON.stringify({ when: { reading: { seconds: 50 } } });
  assert.equal((await open({ url: `https://politepop.com/setup/${hashFor(hashed)}`, storage: { [STORAGE_KEY]: saved } })).view().seconds, 40);
  assert.equal((await open({ storage: { [STORAGE_KEY]: saved } })).view().seconds, 50);
});

test('embedded in a platform, the page posts each change to that one origin and keeps nothing in storage', async () => {
  const saved = JSON.stringify({ character: 'wave' });
  const { win, doc, posts, type } = await open({ url: 'https://politepop.com/setup/?embed=1&origin=https://app.example.com/settings', storage: { [STORAGE_KEY]: saved } });
  assert.equal(doc.documentElement.hasAttribute('data-embed'), true);
  type('text', 'Hello from the platform');
  const last = posts.at(-1);
  assert.equal(last.origin, 'https://app.example.com');
  assert.equal(last.message.type, 'politepop:changed');
  assert.equal(last.message.version, 2);
  assert.equal(last.message.config.text, 'Hello from the platform');
  assert.ok(posts.every(post => post.origin === 'https://app.example.com'));
  assert.equal(last.message.config.character, 'cat', 'the saved setup on politepop.com was not read');
  assert.equal(win.localStorage.getItem(STORAGE_KEY), saved, 'nothing was written');
});

test('embedded, the page posts one ready message and only reports changes after the writer edits something', async () => {
  const { posts, type } = await open({ url: 'https://politepop.com/setup/?embed=1&origin=https://app.example.com' });
  assert.ok(posts.length > 0, 'the embedded page posts its setup when it opens');
  assert.ok(posts.every(post => post.message.type === 'politepop:ready'), 'nothing was edited yet, so no post claims a change');
  assert.ok(posts.every(post => post.message.version === 2));
  type('text', 'Hello from the platform');
  assert.equal(posts.at(-1).message.type, 'politepop:changed', 'the edit is a change the platform should save');
  const pasted = await open({ url: 'https://politepop.com/setup/?embed=1&origin=https://app.example.com' });
  pasted.type('paste', 'https://app.kit.com/forms/1234567/subscriptions');
  assert.equal(pasted.posts.at(-1).message.type, 'politepop:changed', 'pasting a newsletter address is an edit too');
});

test('embedded, the credit link switch starts off and only the owner can turn it on', async () => {
  const url = 'https://politepop.com/setup/?embed=1&origin=https://app.example.com';
  const embedded = await open({ url });
  assert.equal(embedded.app.config().credit, false, 'a platform embed starts without the credit link');
  assert.notEqual(embedded.posts.at(-1).message.config.credit, true, 'the posted setup asks for no credit link');
  assert.equal(embedded.field('credit').checked, false, 'the switch shows off');
  embedded.field('credit').checked = true;
  embedded.fire(embedded.field('credit'), 'change');
  assert.equal(embedded.posts.at(-1).message.config.credit, true, 'turning the switch on opts in');
  const page = await open();
  assert.notEqual(page.app.config().credit, false, 'the public page keeps the library default');
});

test('embedded, the page never takes instructions from the parent', async () => {
  const { win, app, posts, previews } = await open({ url: 'https://politepop.com/setup/?embed=1&origin=https://app.example.com' });
  const before = JSON.stringify(app.config());
  const count = posts.length;
  for (const data of [{ type: 'politepop:changed', version: 2, config: { character: false } }, { type: 'politepop:ready', version: 2, config: {} }, { type: 'politepop:preview-ready' }, { type: 'politepop:shown' }]) {
    const event = new win.MessageEvent('message', { data });
    Object.defineProperty(event, 'source', { value: win.parent });
    win.dispatchEvent(event);
  }
  assert.equal(JSON.stringify(app.config()), before);
  assert.equal(posts.length, count);
  assert.equal(previews.length, 0);
});

test('an embed with a bad origin posts nothing at all', async () => {
  for (const origin of ['javascript:alert(1)', 'not a url', '']) {
    const { posts, type } = await open({ url: `https://politepop.com/setup/?embed=1&origin=${encodeURIComponent(origin)}` });
    type('text', 'x');
    assert.deepEqual(posts, [], origin);
  }
});

test('in host mode Setup keeps off storage, hash, history and<html>, hides chrome and the install step, uses host URLs, and reports changes through host.onChange', async () => {
  const win = makeWindow({ html: PAGE, url: 'https://blog.example/wp-admin/options-general.php?page=polite-pop#keep-me' });
  win.localStorage.setItem(STORAGE_KEY, JSON.stringify({ character: 'wave', text: 'From storage' }));
  let historyCalls = 0;
  const origReplaceState = win.history.replaceState.bind(win.history);
  win.history.replaceState = (...args) => {
    historyCalls++;
    return origReplaceState(...args);
  };
  const posts = [];
  win.parent.postMessage = (message, origin) => posts.push({ message, origin });
  const root = win.document.querySelector('.page');
  const frame = root.querySelector('[data-preview]');
  Object.defineProperty(frame, 'contentWindow', { value: { postMessage: () => {} } });
  const changes = [];
  const initial = { character: 'cat', text: 'Saved on WordPress', signup: KIT };
  const app = startSetup(win, {
    root,
    host: {
      config: initial,
      onChange: next => changes.push(next),
      links: 'https://politepop.com',
      library: 'https://blog.example/wp-content/plugins/polite-pop/js/',
      preview: 'https://blog.example/wp-content/plugins/polite-pop/setup/preview.html',
      hashes: INTEGRITY,
    },
    load: async id => ({ wave: WAVE, cat: CAT })[id],
    getJson: async () => {
      throw new Error('hashes came from host');
    },
  });
  await app.ready;
  const doc = win.document;
  assert.equal(doc.documentElement.hasAttribute('data-embed'), false, 'no attributes put on <html>');
  assert.equal(doc.documentElement.hasAttribute('data-host'), false);
  assert.equal(root.hasAttribute('data-embed'), true, 'attributes sit on root');
  assert.equal(root.hasAttribute('data-host'), true);
  assert.equal(doc.getElementById('step-get').hidden, true, 'the install step is hidden');
  assert.ok([...root.querySelectorAll('[data-chrome], [data-own-only]')].every(node => node.hidden), 'site chrome and code-only choices are hidden');
  assert.equal(root.querySelector('[data-guide]').href, 'https://politepop.com/docs/install/wordpress/');
  assert.equal(frame.src, 'https://blog.example/wp-content/plugins/polite-pop/setup/preview.html?folder=%2Fwp-content%2Fplugins%2Fpolite-pop%2Fjs%2F');
  assert.deepEqual(changes, [], 'loading an existing setup does not claim an edit');
  assert.equal(doc.querySelector('[data-field="text"]').value, 'Saved on WordPress');
  assert.equal(doc.querySelector('[data-field="credit"]').checked, false, 'the credit link starts off in host mode');

  const input = doc.querySelector('[data-field="text"]');
  input.value = 'Edited inline';
  input.dispatchEvent(new win.Event('input', { bubbles: true }));
  assert.equal(changes.length, 1);
  assert.deepEqual(changes[0], { character: 'cat', text: 'Edited inline', signup: KIT });
  assert.equal(historyCalls, 0, 'history.replaceState is never called');
  assert.equal(win.location.hash, '#keep-me', 'the host page hash is untouched');
  assert.equal(win.localStorage.getItem(STORAGE_KEY), JSON.stringify({ character: 'wave', text: 'From storage' }), 'localStorage is neither read nor written');
  assert.deepEqual(posts, [], 'no postMessage is sent to parent');

  app.setConfig({ character: 'wave', text: 'Pasted in Advanced', signup: KIT });
  assert.equal(changes.length, 1, 'syncing from the host textarea does not echo back to onChange');
  assert.equal(doc.querySelector('[data-field="text"]').value, 'Pasted in Advanced');
  doc.querySelector('[data-sheet]').click();
  assert.equal(root.hasAttribute('data-sheet-open'), true, 'sheet state sits on root too');
  win.close();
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
  assert.equal(sent[0].person.pageUrl, 'https://politepop.com/setup/', 'the provider gets the page, not the whole setup in the address');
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
    const radio = doc.querySelector(`[data-field="yesOpens"][value="${value}"]`);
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
  const text = key => doc.getElementById('setup-copy').content.querySelector(`[data-copy="${key}"]`).textContent.trim();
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
  type('seconds', '39');
  assert.equal(tag('seconds'), false);
  type('seconds', '40');
  assert.equal(tag('seconds'), true);
  assert.equal(doc.querySelector('[data-out="seconds"]').textContent, '40');
  type('reached', '#comments');
  assert.equal(tag('reached'), true);
});

test('the preview follows the character and draws the meter from the frame\'s progress', async () => {
  const { doc, frame, previews, fromFrame, fire } = await open();
  assert.equal(frame.getAttribute('sandbox'), 'allow-scripts allow-forms', 'the preview never shares this page\'s origin, and its demo signup form can submit');
  assert.equal(frame.getAttribute('src'), `/setup/preview.html?folder=${encodeURIComponent(RELEASE.pinned)}`, 'an absolute path, so the embed copy one folder down loads the same preview');
  const before = frame.src;
  fromFrame({ type: 'politepop:preview-ready' });
  assert.equal(previews.at(-1).config.waitDays, false);
  fromFrame({ type: 'politepop:progress', parts: [{ id: 'time', value: 12.6, required: 30 }], earned: false, polite: false, paused: true, carry: { seconds: 12.6 } });
  assert.equal(doc.querySelector('[data-meter-out="time"]').textContent, '12');
  assert.equal(doc.querySelector('[data-meter-out="time-required"]').textContent, '30');
  assert.equal(doc.querySelector('[data-pause-lamp]').hasAttribute('data-on'), true);
  fromFrame({ type: 'politepop:shown' });
  assert.equal(doc.querySelector('[data-verdict]').dataset.state, 'asked');
  const none = doc.querySelector('[data-field="character"][value="none"]');
  none.checked = true;
  fire(none, 'change');
  await tick(250);
  assert.equal(previews.at(-1).config.character, false, 'the preview follows the character');
  assert.equal(frame.src.split('#')[0], before.split('#')[0], 'the frame is never reloaded for another character');
});

test('the dark switch shows the preview on a dark page, so a writer with a dark theme sees the card their readers get', async () => {
  const { doc, previews, fromFrame, click } = await open();
  fromFrame({ type: 'politepop:preview-ready' });
  assert.equal(previews.at(-1).scheme, 'light');
  click('button[data-scheme="dark"]');
  await tick(250);
  assert.equal(previews.at(-1).scheme, 'dark');
  assert.equal(doc.querySelector('button[data-scheme="dark"]').getAttribute('aria-pressed'), 'true');
  assert.equal(doc.querySelector('button[data-scheme="light"]').getAttribute('aria-pressed'), 'false');
  click('button[data-scheme="light"]');
  await tick(250);
  assert.equal(previews.at(-1).scheme, 'light');
});

test('the download is a zip of the core, the character and the helper files with the address that reopens this setup', async () => {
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
  for (const name of ['polite-pop/polite-pop.min.js', 'polite-pop/characters/cat.min.js', 'polite-pop/characters/cat.avif', 'polite-pop/polite-pop-config.js', 'polite-pop/example.html', 'polite-pop/README.txt', 'polite-pop/LICENSE.txt']) assert.ok(bytes.includes(name), name);
  assert.ok(bytes.includes(`https://politepop.com/setup/${hashFor({ character: 'cat' })}`));
});

test('a saved wait short of the slider steps, and a read share Setup has no field for, keep their own numbers through an unrelated edit', async () => {
  const saved = JSON.stringify({ when: { reading: { seconds: 3, read: 33 } } });
  const { doc, field, type } = await open({ storage: { [STORAGE_KEY]: saved } });
  const snippetConfig = () => JSON.parse(doc.querySelector('[data-snippet]').value.match(/politePopConfig = (.*);<\/script>/)[1]);
  assert.deepEqual(snippetConfig().when, { reading: { seconds: 3, read: 33 } });
  assert.equal(field('seconds').value, '3');
  type('text', 'New words');
  assert.deepEqual(snippetConfig().when, { reading: { seconds: 3, read: 33 } }, 'an edit to the notice kept the numbers');
});

test('the downloaded example page never waits for an element the sample page does not have', async () => {
  const saved = JSON.stringify({ when: { all: [{ reading: {} }, { reached: '#comments' }] } });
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

test('embedded in a platform, editing one setting posts the whole config with only that setting changed', async () => {
  const writer = { signup: { form: KIT, button: 'Join' }, text: 'Liked this?', asks: { exit: { when: 'leaving' } }, colors: { button: '#3755BD' }, fromLater: 1 };
  const win = makeWindow({ html: PAGE, url: `https://politepop.com/setup/?embed=1&origin=https%3A%2F%2Fplatform.example${hashFor(writer)}` });
  const posts = [];
  win.parent.postMessage = (message, origin) => posts.push({ type: message.type, version: message.version, config: JSON.parse(JSON.stringify(message.config)), origin });
  const frame = win.document.querySelector('[data-preview]');
  Object.defineProperty(frame, 'contentWindow', { value: { postMessage: () => {} } });
  const app = startSetup(win, {
    load: async id => ({ id, name: id, api: 1, seat: 'corner', still: () => '<svg></svg>' }),
    getJson: async () => ({ 'polite-pop.min.js': 'sha384-core' }),
    getBytes: async () => new Uint8Array([1]),
    getText: async () => 'MIT',
    confirm: () => true,
  });
  await app.ready;
  const field = name => win.document.querySelector(`[data-field="${name}"]`);
  field('text').value = 'Liked this? Get the next one.';
  field('text').dispatchEvent(new win.Event('input', { bubbles: true }));
  win.document.querySelector('[data-field="style"][value="storybook"]').click();
  await tick(20);
  assert.ok(posts.length > 1);
  assert.equal(posts[0].type, 'politepop:ready');
  assert.ok(posts.slice(1).every(post => post.type === 'politepop:changed'), posts.map(post => post.type).join(' '));
  assert.ok(posts.every(post => post.version === 2 && post.origin === 'https://platform.example'));
  assert.deepEqual(posts[0].config, writer);
  assert.deepEqual(posts.at(-1).config, { ...writer, text: 'Liked this? Get the next one.', notice: { style: 'storybook' } });
  win.close();
});

test('a bad or empty paste keeps the signup options for the next good address', async () => {
  const saved = { signup: { form: KIT, button: 'Join', success: 'Thanks for joining!', consent: 'I agree to emails', askName: true } };
  const { app, type } = await open({ storage: { [STORAGE_KEY]: JSON.stringify(saved) } });
  type('paste', '<script async data-uid="abc123" src="https://example.kit.com/abc123/index.js"></script>');
  type('paste', KIT);
  assert.deepEqual(app.config().signup, saved.signup);
});

const EMBED = '<form action="https://example.us1.list-manage.com/subscribe/post?u=abc&amp;id=def" method="post"><input type="email" name="EMAIL" required><input type="submit" value="Subscribe"></form>';

async function livePage(snippet) {
  const dom = new JSDOM(`<!doctype html><html><body><article><p>Post</p></article>${snippet.replace(/<script async src="[^"]*"[^>]*><\/script>/, '')}</body></html>`, { url: 'https://example.com/post/', runScripts: 'dangerously', pretendToBeVisual: true });
  const win = dom.window;
  win.matchMedia = query => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} });
  await ready(win);
  const PolitePop = createPolitePop(win);
  win.PolitePop = PolitePop;
  PolitePop({ ...win.politePopConfig, character: false });
  const notice = () => win.document.querySelector('polite-pop')?.shadowRoot;
  livePages.push({ win, PolitePop });
  return { win, PolitePop, notice };
}

const livePages = [];
after(() => livePages.forEach(({ win, PolitePop }) => {
  PolitePop.destroy();
  win.close();
}));

test('the embed path wraps the pasted embed code in a hidden box that yes moves into the card, and the code never leaves this browser', async () => {
  const { win, doc, app, type, click, previews, fromFrame, view } = await open();
  fromFrame({ type: 'politepop:preview-ready' });
  click('[name="yesOpens"][value="embed"]');
  assert.equal(view().form, 'embed');
  assert.equal(doc.querySelector('[data-get-warning]').hidden, false, 'no embed code yet');
  type('paste', EMBED);
  assert.equal(doc.querySelector('[data-get-warning]').hidden, true);
  const snippet = doc.querySelector('[data-snippet]').value;
  assert.ok(snippet.startsWith('<div id="politepop-form" hidden>\n' + EMBED), 'the embed code sits in the hidden box, above the script tags');
  const { win: page, PolitePop, notice } = await livePage(snippet);
  assert.deepEqual(JSON.parse(JSON.stringify(page.politePopConfig)), { character: 'cat', open: { move: '#politepop-form' } }, 'the snippet carries no signup address for a form it never uses');
  assert.equal(await PolitePop.show(), true);
  notice().querySelector('.yes').click();
  await tick(5);
  const box = notice().querySelector('.slot #politepop-form');
  assert.ok(box, 'yes moved the embed form into the card');
  assert.equal(box.hidden, false);
  box.querySelector('form').dispatchEvent(new page.Event('submit', { bubbles: true, cancelable: true }));
  await tick(5);
  assert.equal(page.document.body.querySelector(':scope > #politepop-form')?.hidden, true, 'after the signup the form goes back to its hidden place');
  await tick(250);
  assert.deepEqual(previews.at(-1).config.open, { move: '#politepop-form' }, 'the preview moves the same box into the card');
  assert.equal(previews.at(-1).embed, EMBED, 'only the preview frame gets the embed code');
  assert.ok(previews.some(message => message.action === 'open'), 'the preview opens the pasted form so the writer sees it at once');
  assert.doesNotMatch(atob(win.location.hash.slice(3).replace(/-/g, '+').replace(/_/g, '/')), /EMAIL/, 'the setup link never holds the embed code');
  assert.equal(app.own().embed, EMBED);
  assert.equal(doc.querySelector('[data-compare-hint]').hidden, false, 'with embed code pasted, the writer can flip between both forms');
  click('[name="yesOpens"][value="ours"]');
  await tick(250);
  assert.equal(previews.at(-1).config.signup.provider, 'demo');
  assert.equal(previews.at(-1).config.open, undefined, 'the first choice shows Polite Pop\'s form in the same preview');
  assert.equal(previews.at(-1).action, 'open');
});

test('the code path asks politely, then calls the writer\'s own signup method on yes', async () => {
  const { doc, type, click, view } = await open();
  click('[name="yesOpens"][value="code"]');
  assert.equal(view().form, 'code');
  assert.equal(doc.querySelector('[data-get-warning]').hidden, true, 'no newsletter address is needed');
  type('call', 'mySignup.open()');
  assert.match(doc.querySelector('[data-code]').innerHTML, /hl-/, 'the code block is highlighted like the docs');
  assert.match(doc.querySelector('[data-code]').textContent, /mySignup\.open\(\);/);
  const snippet = doc.querySelector('[data-snippet]').value;
  const { win: page, PolitePop, notice } = await livePage(snippet);
  assert.deepEqual(JSON.parse(JSON.stringify(page.politePopConfig.open)), { event: 'newsletter-yes' });
  let opened = 0;
  page.mySignup = { open: () => { opened++; } };
  await PolitePop.show();
  assert.equal(opened, 0, 'showing the notice runs nothing');
  notice().querySelector('.yes').click();
  await tick(5);
  assert.equal(opened, 1, 'yes runs the writer\'s own method');
});

test('the newsletter choices sit inside what yes opens, so setup has five steps', async () => {
  const { doc, click, field, view } = await open();
  const order = [...doc.querySelectorAll('.step')].map(step => `${step.querySelector('.step-number').textContent} ${step.id}`);
  assert.deepEqual(order, ['1 step-who', '2 step-say', '3 step-when', '4 step-opens', '5 step-get']);
  assert.match(doc.querySelector('.lede').textContent, /five short steps/);
  assert.ok(field('paste').closest('#step-opens'), 'the paste box sits inside what yes opens');
  assert.equal(doc.querySelector('#step-opens [data-when-form="ours"].field-name').textContent.trim(), 'Embed code from your newsletter service');
  assert.match(doc.querySelector('#step-opens .paste-input .help').textContent, /show your signup form when your reader says yes/);
  assert.doesNotMatch(doc.querySelector('#step-when > .help').textContent, /this much of the post/);
  for (const stay of ['content', 'reached', 'include', 'exclude']) {
    assert.ok(doc.querySelector(`#step-when [data-field="${stay}"]`), `${stay} stays inside step 3 on the website`);
  }
  assert.equal(field('paste').closest('[hidden]'), null);
  click('[name="yesOpens"][value="embed"]');
  assert.deepEqual([view().opens, view().form], ['signup', 'embed']);
  click('[name="yesOpens"][value="link"]');
  assert.notEqual(field('paste').closest('[hidden]'), null, 'a link needs no newsletter');
});

test('every choice in step 4 shows a small preview beside its input: a sample until the writer fills it in, the writer\'s code never runs, and the sample never reaches the snippet', async () => {
  const { win, doc, type, click, field, view } = await open();
  const box = doc.querySelector('[data-yes-preview]');
  const page = () => new JSDOM(box.srcdoc).window.document;
  const text = selector => page().querySelector(selector)?.textContent ?? null;
  const choose = value => click(`[name="yesOpens"][value="${value}"]`);
  const names = new Set();
  for (const value of ['ours', 'embed', 'code', 'link', 'element']) {
    choose(value);
    assert.equal(box.closest('[hidden]'), null, `${value}: the preview sits beside the input`);
    assert.equal(box.title, doc.querySelector('[data-yes-preview-name]').textContent);
    names.add(box.title);
  }
  assert.equal(names.size, 5, 'each choice names its own preview');

  choose('ours');
  type('paste', KIT);
  type('button', 'Join the list');
  assert.equal(text('.notice .text'), view().text, 'our form shows in the card under the question');
  assert.equal(text('.notice .slot .send'), 'Join the list', 'with the writer\'s button');
  assert.equal(page().querySelector('[name="name"]'), null);
  field('askName').click();
  assert.ok(page().querySelector('.notice [name="name"]'), 'and the writer\'s first name field');
  click('[name="signupIn"][value="dialog"]');
  assert.equal(text('dialog .send'), 'Join the list', 'a dialog shows the same form');
  assert.equal(page().querySelector('.notice'), null);

  choose('code');
  assert.equal(text('.then code'), SAMPLES.call, 'an empty call shows the sample call');
  assert.ok(page().querySelector('.stand-in'), 'with a calm stand-in for the form it opens');
  const call = 'openForm()</script><script>parent.hacked = 1</script>';
  type('call', call);
  assert.equal(text('.then code'), call);
  assert.equal(page().querySelectorAll('script').length, 1, 'the writer\'s code is shown as text and never runs');

  choose('link');
  assert.equal(text('.stand-in code'), SAMPLES.link);
  type('link', 'https://ada.example/join');
  assert.equal(text('.stand-in code'), 'https://ada.example/join');
  const tab = text('.then');
  field('newTab').click();
  assert.notEqual(text('.then'), tab, 'the preview says whether the link opens in a new tab');

  choose('element');
  assert.equal(text('.stand-in code'), SAMPLES.selector);
  type('selector', '#join');
  const moved = view().move;
  assert.equal(text('.notice .slot .stand-in code'), moved ? '#join' : null);
  field('move').click();
  assert.equal(text('.notice .slot .stand-in code'), moved ? null : '#join', 'moving puts the element in the card, and scrolling leaves it on the page');
  assert.equal(text('.stand-in code'), '#join');

  choose('embed');
  type('paste', '');
  assert.equal(box.getAttribute('sandbox'), 'allow-scripts', 'pasted code runs only in a sealed frame that cannot submit or reach this page');
  assert.ok(box.srcdoc.includes(SAMPLE_EMBED), 'an empty code box shows the sample form');
  assert.doesNotMatch(SAMPLE_EMBED, /#fff\b|#ffffff\b|#000\b|#000000\b/i, 'the sample keeps the site colour rules');
  const warning = doc.querySelector('[data-get-warning]');
  const snippet = () => doc.querySelector('[data-snippet]').value;
  assert.equal(warning.hidden, false);
  assert.match(warning.textContent, /step 4 has no embed code yet/);
  assert.equal(field('paste').value, '', 'the sample never fills the code box');
  assert.doesNotMatch(snippet(), /ns-card|<div id="politepop-form"/, 'the sample is only a preview');
  type('paste', EMBED);
  assert.ok(box.srcdoc.includes(EMBED), 'pasted code replaces the sample');
  assert.doesNotMatch(box.srcdoc, /ns-card/);
  assert.match(snippet(), /<div id="politepop-form" hidden>/);
  type('paste', '');
  assert.ok(box.srcdoc.includes(SAMPLE_EMBED), 'clearing the code box brings the sample back');
  assert.doesNotMatch(snippet(), /ns-card|<div id="politepop-form"/);
  assert.equal(warning.hidden, false);
  const inner = { postMessage() {} };
  Object.defineProperty(box, 'contentWindow', { value: inner });
  const size = (source, height) => {
    const event = new win.MessageEvent('message', { data: { type: PREVIEW_SIZE, height } });
    Object.defineProperty(event, 'source', { value: source });
    win.dispatchEvent(event);
  };
  size(inner, 312);
  assert.equal(box.style.height, '312px', 'the frame fits its form');
  size({}, 500);
  assert.equal(box.style.height, '312px', 'only the preview frame can size itself');
  size(inner, 99999);
  assert.equal(box.style.height, '640px', 'a runaway embed cannot stretch the page');
});

test('the character picker names the plain-card choice None and lays out 4 columns on desktop and 3 on phones', async () => {
  const chars = ['cat', 'dog', 'hedgehog', 'robin', 'slug'].map(id => ({
    id,
    name: id[0].toUpperCase() + id.slice(1),
    api: 1,
    seat: 'walk',
    still: () => `<svg data-still="${id}"></svg>`,
  }));
  const integrity = {
    'polite-pop.min.js': 'sha384-core',
    ...Object.fromEntries(chars.map(c => [`characters/${c.id}.min.js`, `sha384-${c.id}`])),
  };
  const { win, doc } = await open({ characters: chars, integrity });
  const names = [...doc.querySelectorAll('.pick .pick-name')].map(node => node.textContent.trim());
  assert.deepEqual(names, ['Cat', 'Dog', 'Hedgehog', 'Robin', 'Slug', 'Wave', 'None']);
  assert.equal(names.includes('Nobody'), false);
  const css = read('site/setup/setup.css');
  assert.match(css, /\.pick-list\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /@media\s*\(max-width:\s*519px\)\s*\{\s*\.pick-list\s*\{\s*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  win.close();
});
