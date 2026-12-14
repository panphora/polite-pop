import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { MODEL, freshModel, toConfig, fromConfig, encodeConfig, decodeConfig, hashFor, configFromHash, politeTags, previewConfig, readPaste, addressOf, missingFor, cannotShow } from '../site/configurator/state.js';
import { NOTICE } from '../src/targets/notice.js';
import { createPolitePop } from '../src/index.js';
import wave from '../src/characters/wave.js';
import { makeWindow, ready, tick } from './helpers/dom.js';

const KIT = { provider: 'kit', formId: '1234567' };
const model = patch => ({ ...freshModel(), ...patch });

const VARIANTS = [
  {},
  { character: 'wave' },
  { character: 'none', credit: false },
  { signup: KIT },
  { signup: KIT, nameField: true, button: 'Join', success: 'Welcome aboard.', consent: 'Yes, email me', signupIn: 'dialog' },
  { signup: { action: 'https://example.com/subscribe' } },
  { text: 'Liked it?', yes: 'Sure', no: '', side: 'right', peek: true },
  { seconds: 45, read: 80 },
  { seconds: 12, reached: '#comments' },
  { leaving: true },
  { leaving: true, reached: '.end', read: 70 },
  { content: '.post-body', include: ['/blog/**'], exclude: ['/blog/private/**', '/about'] },
  { afterShown: 7, afterDismissed: 'never', phones: false },
  { afterShown: 'never', afterDismissed: 30 },
  { opens: 'link', link: 'https://example.com/guide' },
  { opens: 'link', link: '/guide/', newTab: false },
  { opens: 'element', selector: '#signup-form', move: true },
  { opens: 'element', selector: 'dialog#join' },
];

test('a fresh setup writes only the cat, because every other value is a library default', () => {
  assert.deepEqual(toConfig(freshModel()), { character: 'cat' });
  assert.deepEqual(toConfig(model({ character: 'wave' })), {});
});

test('every setup the page can make survives the trip to a config and back', () => {
  for (const patch of VARIANTS) {
    const m = model(patch);
    assert.deepEqual(fromConfig(toConfig(m)), m, JSON.stringify(patch));
  }
});

test('the snippet holds only values that differ from the defaults', () => {
  const config = toConfig(model({ signup: KIT, seconds: 30, text: NOTICE.text, afterShown: MODEL.afterShown, no: 'Not now' }));
  assert.deepEqual(config, {
    signup: KIT,
    character: 'cat',
    asks: [{ when: { reading: { seconds: 30 } }, show: { notice: { no: 'Not now' } } }],
  });
  const json = JSON.stringify(toConfig(model({ signup: KIT })));
  for (const key of ['text', 'yes', 'afterShown', 'afterDismissed', 'pages', 'phone', 'credit', 'when', 'fields', 'button']) {
    assert.equal(json.includes(`"${key}"`), false, `${key} was written at its default`);
  }
});

test('a signup address is only written when yes opens the signup', () => {
  assert.equal(toConfig(model({ signup: KIT, opens: 'link', link: 'https://example.com/' })).signup, undefined);
  assert.deepEqual(toConfig(model({ signup: KIT })).signup, KIT);
});

test('a config in the page address comes back the same, with any text in it', () => {
  const config = toConfig(model({ signup: KIT, text: 'Ça va? 日本語 "quotes" </script> & ✓', yes: 'Oui 🎉' }));
  const hash = hashFor(config);
  assert.match(hash, /^#c=[A-Za-z0-9_-]+$/, 'base64url only, no padding');
  assert.deepEqual(configFromHash(hash), config);
  assert.deepEqual(decodeConfig(encodeConfig({})), {});
});

test('a broken or hostile page address gives no config instead of throwing', () => {
  for (const hash of ['', '#', '#c=', '#c=%%%', '#c=bm90IGpzb24', `#c=${encodeConfig([1, 2])}`, `#c=${btoa('null')}`, '#other=1']) {
    assert.equal(configFromHash(hash), null, hash);
  }
});

test('the Extra polite tags follow the shared rules, including an element in view on top of reading', () => {
  assert.deepEqual(Object.values(politeTags(freshModel())), [false, false, false, false, false, false]);
  const tags = politeTags(model({ seconds: 30, read: 65, peek: true, reached: '#end', afterShown: 7, afterDismissed: 'never' }));
  assert.deepEqual(tags, { seconds: true, read: true, peek: true, reached: true, afterShown: true, afterDismissed: true });
  assert.equal(politeTags(model({ reached: '#end', leaving: true })).reached, true, 'the leaving switch does not take the tag away');
  assert.equal(politeTags(model({ seconds: 29, read: 64, afterShown: 6, afterDismissed: 29 })).seconds, false);
});

test('the preview never remembers, never sends, ignores page rules and shows the desktop notice in a narrow frame', () => {
  const m = model({ signup: KIT, nameField: true, include: ['/blog/**'], afterShown: 30, content: '.post', phones: false });
  const desktop = previewConfig(m);
  assert.deepEqual(desktop.signup, { provider: 'demo', fields: ['email', 'name'] });
  assert.equal(desktop.frequency, false);
  assert.equal(desktop.pages, undefined);
  assert.equal(desktop.content, undefined);
  assert.deepEqual(desktop.phone, { below: 0, enabled: true });
  assert.deepEqual(previewConfig(m, { phone: true }).phone, { below: 100000, enabled: false }, 'phones off shows nothing in the phone view');
  assert.equal(JSON.stringify(desktop).includes('1234567'), false, 'the writer\'s form id never reaches the preview');
});

test('a pasted address becomes the provider and its ids; refusals and unknown text keep nothing', () => {
  const kit = readPaste('https://app.kit.com/forms/1234567/subscriptions');
  assert.deepEqual([kit.kind, kit.name, kit.signup], ['provider', 'Kit', KIT]);
  assert.equal(readPaste('https://example.substack.com/').kind, 'frame');
  assert.equal(readPaste('https://hooks.example.com/catch').kind, 'endpoint');
  assert.deepEqual(readPaste('xkeysib-0123456789abcdef0123456789abcdef'), { kind: 'secret', name: undefined, signup: null });
  assert.equal(readPaste('hello there').kind, 'unknown');
  assert.equal(readPaste('   ').kind, 'empty');
  const mailchimp = readPaste('<form action="https://x.us1.list-manage.com/subscribe/post?u=abc&amp;id=def" method="post"><input type="email" name="EMAIL"></form>');
  assert.deepEqual(mailchimp.signup, { provider: 'mailchimp', host: 'x.us1.list-manage.com', u: 'abc', id: 'def' }, 'empty ids are left out');
  const form = readPaste('<form action="https://forms.example.com/s" method="post"><input type="email" name="e"><input type="text" name="first_name" required><input type="checkbox" name="ok" required></form>');
  assert.deepEqual([form.kind, form.needsName, form.needsConsent], ['form', true, true]);
});

test('a saved provider shows a readable address in the paste box', () => {
  assert.equal(addressOf(KIT), 'https://app.kit.com/forms/1234567/subscriptions');
  assert.equal(addressOf({ provider: 'substack', host: 'example.substack.com' }), 'https://example.substack.com/subscribe');
  assert.equal(addressOf({ action: 'https://example.com/hook' }), 'https://example.com/hook');
  assert.equal(addressOf(null), '');
});

test('every setup the page writes shows on a real page and its yes runs, with no error', async () => {
  for (const patch of VARIANTS) {
    const win = makeWindow({ html: '<!doctype html><html><body><article><p>Post</p></article><form id="signup-form"></form><dialog id="join"></dialog><p id="comments"></p><p class="end"></p></body></html>', url: 'https://example.com/blog/post/' });
    await ready(win);
    const PolitePop = createPolitePop(win);
    const errors = [];
    PolitePop.on('error', detail => errors.push(detail));
    PolitePop.character('cat', { ...wave, id: 'cat', name: 'Cat' });
    PolitePop(toConfig(model(patch)));
    assert.equal(await PolitePop.show(), true, JSON.stringify(patch));
    win.document.querySelector('polite-pop').shadowRoot.querySelector('.yes')?.click();
    await tick(20);
    assert.deepEqual(errors, [], JSON.stringify(patch));
    PolitePop.destroy();
  }
});

test('a saved setup names the settings the configurator has no controls for, and a written one names none', () => {
  const lost = cannotShow({ signup: 'https://app.kit.com/forms/1/subscriptions', quietWhile: '#cookie', colors: { accent: '#3755BD' } });
  assert.ok(lost.includes('quietWhile'), JSON.stringify(lost));
  assert.ok(lost.includes('colors'), JSON.stringify(lost));
  assert.deepEqual(cannotShow(toConfig(freshModel())), []);
  assert.deepEqual(cannotShow({ pages: { include: ['/blog/**'] }, frequency: { afterShown: 7 } }), [], 'a setting the page does write is not reported');
  assert.deepEqual(cannotShow({ signup: 'https://app.kit.com/forms/1/subscriptions', credit: false }), [], 'the credit switch is shown, so it is not reported');
  assert.deepEqual(cannotShow({ asks: 'not a list' }), [], 'a broken shared link opens the page instead of throwing');
});

test('a setup that cannot open anything is caught before the writer copies it', () => {
  assert.equal(missingFor(model({})), 'signup');
  assert.equal(missingFor(model({ signup: KIT })), null);
  assert.equal(missingFor(model({ opens: 'link' })), 'link');
  assert.equal(missingFor(model({ opens: 'link', link: 'javascript:alert(1)' })), 'link');
  assert.equal(missingFor(model({ opens: 'link', link: '/offer/' })), null);
  assert.equal(missingFor(model({ opens: 'element' })), 'selector');
  assert.equal(missingFor(model({ opens: 'element', selector: '#offer' })), null);
});

const embed = name => readFileSync(new URL(`./fixtures/providers/${name}`, import.meta.url), 'utf8');

test('a pasted Kit or MailerLite JavaScript embed gets its own message naming the tab to copy instead, while the HTML tab of the same form still works', () => {
  assert.deepEqual(readPaste(embed('kit-js.html')), { kind: 'kitScript', name: 'Kit', signup: null });
  assert.deepEqual(readPaste('https://david-miranda-2.kit.com/04231d659d/index.js'), { kind: 'kitScript', name: 'Kit', signup: null }, 'the bare script address is not taken as a signup address');
  assert.deepEqual(readPaste(embed('mailerlite-js.html')), { kind: 'mailerliteScript', name: 'MailerLite', signup: null });
  assert.deepEqual(readPaste(embed('kit-html.html')).signup, { provider: 'kit', formId: '10331763' });
  assert.equal(readPaste(`${embed('kit-html.html')}<!-- <script async data-uid="04231d659d" src="https://david-miranda-2.kit.com/04231d659d/index.js"></script> -->`).kind, 'provider', 'an HTML embed wins over a script address beside it');
  assert.equal(readPaste(embed('mailerlite-html.html')).kind, 'provider');
});
