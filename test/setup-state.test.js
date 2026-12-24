import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { copyOf, edit, fieldsOf, setSignup, encodeConfig, decodeConfig, hashFor, configFromHash, politeTags, previewConfig, readPaste, addressOf, missingFor } from '../site/setup/state.js';
import { createPolitePop } from '../src/index.js';
import { makeWindow, ready, tick } from './helpers/dom.js';

const KIT = 'https://app.kit.com/forms/1234567/subscriptions';

const VARIANTS = [
  {},
  { character: 'wave' },
  { character: false, credit: false },
  { signup: { provider: 'kit', formId: '1234567' } },
  { signup: { provider: 'kit', formId: '1234567', askName: true, button: 'Join', success: 'Welcome aboard.', consent: 'Yes, email me', in: 'dialog' } },
  { signup: { form: 'https://example.com/subscribe' } },
  { text: 'Liked it?', yes: 'Sure', no: false, notice: { side: 'right', peek: true } },
  { when: { reading: { seconds: 45, read: 80 } } },
  { when: { all: [{ reading: { seconds: 12 } }, { reached: '#comments' }] } },
  { when: 'leaving' },
  { when: ['leaving', { all: [{ reading: { read: 70 } }, { reached: '.end' }] }] },
  { content: '.post-body', pages: { include: ['/blog/**'], exclude: ['/blog/private/**', '/about'] } },
  { waitDays: { shown: 7, dismissed: 'never' }, phones: false },
  { waitDays: { shown: 'never', dismissed: 30 } },
  { open: { link: 'https://example.com/guide' } },
  { open: { link: { url: '/guide/', newTab: false } } },
  { open: { move: '#signup-form' } },
  { open: { reveal: 'dialog#join' } },
];

test('a config in the page address comes back the same, with any text in it', () => {
  const config = { signup: KIT, text: 'Ça va? 日本語 "quotes" </script> & ✓', yes: 'Oui 🎉' };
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
  assert.deepEqual(Object.values(politeTags({})), [false, false, false, false, false]);
  const tags = politeTags({ when: { all: [{ reading: { seconds: 60 } }, { reached: '#end' }] }, notice: { peek: true }, waitDays: { shown: 7, dismissed: 'never' } });
  assert.deepEqual(tags, { seconds: true, peek: true, reached: true, shownDays: true, dismissedDays: true });
  assert.equal(politeTags({ when: ['leaving', { all: [{ reading: {} }, { reached: '#end' }] }] }).reached, true, 'the leaving switch does not take the tag away');
  assert.equal(politeTags({ when: { reading: { seconds: 59 } }, waitDays: { shown: 6, dismissed: 29 } }).seconds, false);
});

test('the preview never remembers, never sends, ignores page rules and shows the desktop notice in a narrow frame', () => {
  const m = { signup: { provider: 'kit', formId: '1234567', askName: true }, pages: { include: ['/blog/**'] }, waitDays: { shown: 30 }, content: '.post', phones: false };
  const desktop = previewConfig(m);
  assert.deepEqual(desktop.signup, { provider: 'demo', askName: true });
  assert.equal(desktop.waitDays, false);
  assert.equal(desktop.pages, undefined);
  assert.equal(desktop.content, undefined);
  assert.deepEqual([desktop.phones, desktop.phoneWidth], [true, 0]);
  assert.deepEqual([previewConfig(m, { phone: true }).phones, previewConfig(m, { phone: true }).phoneWidth], [false, 100000], 'phones off shows nothing in the phone view');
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
  assert.deepEqual(mailchimp.signup, 'https://x.us1.list-manage.com/subscribe/post?u=abc&id=def', 'empty ids are left out');
  const form = readPaste('<form action="https://forms.example.com/s" method="post"><input type="email" name="e"><input type="text" name="first_name" required><input type="checkbox" name="ok" required></form>');
  assert.deepEqual([form.kind, form.needsName, form.needsConsent], ['any-form', true, true]);
});

test('a saved provider shows a readable address in the paste box', () => {
  assert.equal(addressOf(KIT), 'https://app.kit.com/forms/1234567/subscriptions');
  assert.equal(addressOf({ provider: 'substack', host: 'example.substack.com' }), 'https://example.substack.com/subscribe');
  assert.equal(addressOf({ provider: 'endpoint', url: 'https://example.com/hook' }), 'https://example.com/hook');
  assert.equal(addressOf(null), '');
});

test('every setup the page writes shows on a real page and its yes runs, with no error', async () => {
  for (const patch of VARIANTS) {
    const win = makeWindow({ html: '<!doctype html><html><body><article><p>Post</p></article><form id="signup-form"></form><dialog id="join"></dialog><p id="comments"></p><p class="end"></p></body></html>', url: 'https://example.com/blog/post/' });
    await ready(win);
    const PolitePop = createPolitePop(win);
    const errors = [];
    PolitePop.on('error', detail => errors.push(detail));
    PolitePop(patch);
    assert.equal(await PolitePop.show(), true, JSON.stringify(patch));
    win.document.querySelector('polite-pop').shadowRoot.querySelector('.yes')?.click();
    await tick(20);
    assert.deepEqual(errors, [], JSON.stringify(patch));
    PolitePop.destroy();
  }
});

test('a setup that cannot open anything is caught before the writer copies it', () => {
  assert.equal(missingFor({}), 'signup');
  assert.equal(missingFor({ signup: KIT }), null);
  assert.equal(missingFor({ open: { link: { url: '', newTab: true } } }), 'link');
  assert.equal(missingFor({ open: { link: 'javascript:alert(1)' } }), 'link');
  assert.equal(missingFor({ open: { link: '/offer/' } }), null);
  assert.equal(missingFor({ open: { move: '' } }), 'selector');
  assert.equal(missingFor({ open: { reveal: '#offer' } }), null);
});

const embed = name => readFileSync(new URL(`./fixtures/providers/${name}`, import.meta.url), 'utf8');

test('a pasted Kit or MailerLite JavaScript embed gets its own message naming the tab to copy instead, while the HTML tab of the same form still works', () => {
  assert.deepEqual(readPaste(embed('kit-js.html')), { kind: 'kitScript', name: 'Kit', signup: null });
  assert.deepEqual(readPaste('https://david-miranda-2.kit.com/04231d659d/index.js'), { kind: 'kitScript', name: 'Kit', signup: null }, 'the bare script address is not taken as a signup address');
  assert.deepEqual(readPaste(embed('mailerlite-js.html')), { kind: 'mailerliteScript', name: 'MailerLite', signup: null });
  assert.deepEqual(readPaste(embed('kit-html.html')).signup, 'https://app.kit.com/forms/10331763/subscriptions');
  assert.equal(readPaste(`${embed('kit-html.html')}<!-- <script async data-uid="04231d659d" src="https://david-miranda-2.kit.com/04231d659d/index.js"></script> -->`).kind, 'provider', 'an HTML embed wins over a script address beside it');
  assert.equal(readPaste(embed('mailerlite-html.html')).kind, 'provider');
});

const WRITER = {
  signup: { form: 'https://app.kit.com/forms/1234567/subscriptions', button: 'Join', myTag: 'x' },
  text: 'Liked this?',
  notice: { side: 'right', futureOption: 7 },
  when: { any: [{ reading: { seconds: 40 } }, { event: 'scrolled-far' }] },
  asks: { exit: { when: 'leaving', text: 'Before you go' } },
  colors: { button: '#3755BD' },
  quietWhile: '.cookie-banner',
  fromALaterVersion: { a: 1 },
};

test('Setup edits the config in place: every setting it has no control for comes out untouched', () => {
  const config = copyOf(WRITER);
  const values = fieldsOf(config);
  assert.equal(values.custom, true, 'a when Setup cannot show is marked custom');
  edit(config, 'text', { ...values, text: 'Liked this? Get the next one.' });
  edit(config, 'peek', { ...values, peek: true });
  edit(config, 'shownDays', { ...values, shownDays: 7 });
  for (const key of ['asks', 'colors', 'quietWhile', 'fromALaterVersion', 'when']) assert.deepEqual(config[key], WRITER[key], key);
  assert.equal(config.notice.futureOption, 7);
  assert.equal(config.signup.myTag, 'x');
  assert.equal(config.text, 'Liked this? Get the next one.');
  assert.deepEqual(config.waitDays, { shown: 7 });
});

test('editing a reading field rewrites when, and only when', () => {
  const config = copyOf(WRITER);
  edit(config, 'seconds', { ...fieldsOf(config), seconds: 45 });
  assert.deepEqual(config.when, { reading: { seconds: 45 } });
  assert.deepEqual(config.asks, WRITER.asks);
});

test('a value set back to its default is removed, and so is the empty object around it', () => {
  const config = { text: 'x', notice: { side: 'right' }, signup: { form: 'https://app.kit.com/forms/1/subscriptions', button: 'Join' } };
  edit(config, 'side', { ...fieldsOf(config), side: 'left' });
  edit(config, 'text', { ...fieldsOf(config), text: 'Enjoying this? Want the next piece by email?' });
  edit(config, 'button', { ...fieldsOf(config), button: 'Subscribe' });
  assert.deepEqual(config, { signup: 'https://app.kit.com/forms/1/subscriptions' });
});

test('a pasted form is stored as its address when the address carries everything, and as readable ids when it cannot', () => {
  const kitEmbed = '<form action="https://app.kit.com/forms/1234567/subscriptions" method="post"><input name="email_address" type="email"></form>';
  assert.equal(readPaste(kitEmbed).signup, 'https://app.kit.com/forms/1234567/subscriptions');
  assert.equal(readPaste('https://sendfox.com/form/abc12/xyz34').signup, 'https://sendfox.com/form/abc12/xyz34');
  const mailchimp = '<form action="https://example.us21.list-manage.com/subscribe/post?u=abc123&amp;id=def456&amp;f_id=00aa" method="post"><input type="email" name="EMAIL"></form>';
  assert.equal(readPaste(mailchimp).signup, 'https://example.us21.list-manage.com/subscribe/post?u=abc123&id=def456&f_id=00aa');
  const withConsent = mailchimp.replace('</form>', '<input type="checkbox" name="gdpr[123]" value="Y"></form>');
  assert.deepEqual(readPaste(withConsent).signup, { provider: 'mailchimp', host: 'example.us21.list-manage.com', user: 'abc123', list: 'def456', formId: '00aa', consentId: '123' });
  assert.equal(addressOf(readPaste(withConsent).signup), 'https://example.us21.list-manage.com/subscribe/post?u=abc123&id=def456&f_id=00aa');
});

test('pasting a new form keeps the form options the writer set', () => {
  const config = { signup: { form: 'https://app.kit.com/forms/1/subscriptions', button: 'Join' } };
  setSignup(config, readPaste('https://sendfox.com/form/abc12/xyz34').signup);
  assert.deepEqual(config.signup, { form: 'https://sendfox.com/form/abc12/xyz34', button: 'Join' });
});

test('the preview runs the main ask with a demo signup and no waiting', () => {
  const preview = previewConfig(WRITER);
  assert.deepEqual(preview.signup, { provider: 'demo', button: 'Join' });
  assert.equal(preview.waitDays, false);
  assert.equal('asks' in preview, false);
});

test('editing a when field keeps the reading and reached options Setup has no field for', () => {
  const reading = { when: { reading: { seconds: 30, read: 50, depth: 80 } } };
  edit(reading, 'seconds', { ...fieldsOf(reading), seconds: 40 });
  assert.equal(reading.when.reading.seconds, 40);
  assert.equal(reading.when.reading.depth, 80, 'depth has no field in Setup and stays');
  assert.equal(reading.when.reading.read, 50, 'read has no field in Setup and stays');
  const reached = { when: { all: [{ reading: { seconds: 30 } }, { reached: { selector: '#comments', visible: 0.1, seconds: 5 } }] } };
  edit(reached, 'seconds', { ...fieldsOf(reached), seconds: 40 });
  assert.deepEqual(reached.when.all[1], { reached: { selector: '#comments', visible: 0.1, seconds: 5 } }, 'visible and seconds inside reached stay');
});

test('changing the reveal selector keeps how and modal on open', () => {
  const config = { open: { reveal: { selector: '#a', how: 'dialog', modal: true } } };
  edit(config, 'selector', { ...fieldsOf(config), selector: '#b' });
  assert.deepEqual(config.open, { reveal: { selector: '#b', how: 'dialog', modal: true } });
});
