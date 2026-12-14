import test from 'node:test';
import assert from 'node:assert/strict';
import { createPolitePop } from '../src/index.js';
import { makeWindow, ready, tick } from './helpers/dom.js';
import { SIGNUP_CSS } from '../src/signup/css.js';

const answer = body => new Response(JSON.stringify(body), { status: 200 });
const KIT = 'https://app.kit.com/forms/123/subscriptions';

async function open(config, { width = 1280, url, fetch, html } = {}) {
  const win = makeWindow({ width, url, html });
  await ready(win);
  const calls = [];
  win.fetch = (address, init = {}) => {
    calls.push({ address, ...init });
    return fetch ? fetch(address, init) : Promise.reject(new TypeError('Failed to fetch'));
  };
  const PolitePop = createPolitePop(win);
  const seen = { signup: [], error: [], hide: [] };
  for (const name of Object.keys(seen)) PolitePop.on(name, d => seen[name].push(d));
  PolitePop({ text: 'More like this?', ...config });
  const shown = await PolitePop.show();
  const host = win.document.querySelector('polite-pop');
  const root = host?.shadowRoot;
  return { win, PolitePop, calls, seen, shown, host, root, yes: () => root.querySelector('.yes').click() };
}

const saved = win => JSON.parse(win.localStorage.getItem('politepop') || '{}');
async function submit(win, root, email = 'reader@example.com') {
  root.querySelector('input[type="email"]').value = email;
  root.querySelector('form').requestSubmit();
  await tick(20);
}

test('desktop: yes opens the form inside the notice, styled from its shadow root, with the credit link', async () => {
  const s = await open({ signup: KIT });
  s.yes();
  await tick();
  const email = s.root.querySelector('.slot input[type="email"]');
  assert.ok(email, 'the form is in the notice slot');
  for (const [name, value] of [['required', ''], ['autocomplete', 'email'], ['inputmode', 'email'], ['enterkeyhint', 'send']]) assert.equal(email.getAttribute(name), value, name);
  assert.equal(s.root.activeElement, email, 'the visitor asked for the form, so the field takes focus');
  assert.ok(s.host.hasAttribute('data-signup'), 'the yes and no buttons step aside');
  assert.equal(s.root.adoptedStyleSheets.length, 2);
  assert.equal(s.root.querySelector('[style]'), null);
  const trap = s.root.querySelector('input[name="website"]');
  assert.equal(trap.getAttribute('tabindex'), '-1');
  const credit = s.root.querySelector('a.credit');
  assert.equal(credit.getAttribute('href'), 'https://politepop.com/');
  assert.equal(credit.getAttribute('rel'), 'nofollow noopener');
  s.PolitePop.destroy();
});

test('a signup reaches the provider, the visitor reads the truth, it is stored at once and the email is never stored', async () => {
  const s = await open({ signup: { action: KIT, closeAfter: 0.05 } }, { fetch: async () => answer({ status: 'success' }) });
  s.yes();
  await tick();
  await submit(s.win, s.root);
  assert.equal(s.calls[0].address, KIT);
  assert.match(s.root.querySelector('.thanks').textContent, /Check your inbox/);
  assert.ok(s.root.querySelector('.pp-signup a.credit'), 'the credit stays on the thanks message');
  assert.deepEqual(s.seen.signup, [{ ok: true, email: 'reader@example.com', name: undefined, provider: 'kit', confirmed: 'unknown', message: 'Sent. Check your inbox.' }]);
  assert.ok(saved(s.win).signedUp, 'stored before the thanks message closes');
  for (let i = 0; i < s.win.localStorage.length; i++) assert.doesNotMatch(s.win.localStorage.getItem(s.win.localStorage.key(i)), /reader@example/);
  await tick(400);
  assert.equal(s.win.document.querySelector('polite-pop'), null, 'the notice leaves after the thanks');
});

test('a provider error keeps the form open for a retry, tells the visitor why, and the character reacts', async () => {
  const replies = [{ status: 'failed', errors: { messages: ['Email address is invalid'] } }, { status: 'success' }];
  const s = await open({ signup: KIT, character: 'spy' }, { fetch: async () => answer(replies.shift()) });
  s.PolitePop.destroy();
  const reacts = [];
  s.PolitePop.character('spy', { id: 'spy', mount: () => ({ enter: async () => {}, idle() {}, wave: async () => {}, attention() {}, rest: async () => {}, react: async kind => reacts.push(kind), exit: async () => {}, setColors() {}, destroy() {} }) });
  s.PolitePop({ signup: KIT, character: 'spy' });
  await s.PolitePop.show();
  const root = s.win.document.querySelector('polite-pop').shadowRoot;
  root.querySelector('.yes').click();
  await tick();
  await submit(s.win, root);
  const form = root.querySelector('form');
  assert.equal(form.dataset.state, 'error');
  assert.match(root.querySelector('.status').textContent, /Email address is invalid/);
  assert.equal(root.querySelector('.send').disabled, false);
  assert.equal(saved(s.win).signedUp, undefined, 'an error is never stored as a signup');
  assert.deepEqual(reacts, ['yes', 'error']);
  await submit(s.win, root);
  assert.ok(root.querySelector('.thanks'));
  assert.deepEqual(reacts, ['yes', 'error', 'success']);
  s.PolitePop.destroy();
});

test('when nothing gets through, the visitor gets an error and a link to the provider\'s own page', async () => {
  const s = await open({ signup: { action: 'https://ada.us8.list-manage.com/subscribe/post?u=U&id=I', timeout: 20 } });
  s.yes();
  await tick();
  await submit(s.win, s.root);
  await tick(60);
  assert.equal(s.root.querySelector('form').dataset.state, 'error');
  assert.equal(s.calls.at(-1).mode, 'no-cors', 'the blind post was tried after the script never answered');
  const link = s.root.querySelector('.status a');
  assert.equal(link.getAttribute('href'), 'https://ada.us8.list-manage.com/subscribe?u=U&id=I');
  assert.equal(s.seen.signup[0].ok, false);
  s.PolitePop.destroy();
});

test('a filled honeypot shows thanks and sends nothing', async () => {
  const s = await open({ signup: KIT });
  s.yes();
  await tick();
  s.root.querySelector('input[name="website"]').value = 'http://spam.example';
  await submit(s.win, s.root);
  assert.equal(s.calls.length, 0);
  assert.ok(s.root.querySelector('.thanks'));
  assert.deepEqual(s.seen.signup, []);
  s.PolitePop.destroy();
});

test('Enter and a click together send once', async () => {
  let release;
  const s = await open({ signup: KIT }, { fetch: () => new Promise(resolve => { release = () => resolve(answer({ status: 'success' })); }) });
  s.yes();
  await tick();
  s.root.querySelector('input[type="email"]').value = 'reader@example.com';
  s.root.querySelector('form').requestSubmit();
  s.root.querySelector('form').requestSubmit();
  await tick();
  assert.equal(s.calls.length, 1);
  release();
  s.PolitePop.destroy();
});

test('consent: a required checkbox with the writer\'s label; nothing is sent until it is ticked', async () => {
  const s = await open({ signup: { action: KIT, consent: 'Yes, email me new posts' } }, { fetch: async () => answer({ status: 'success' }) });
  s.yes();
  await tick();
  const box = s.root.querySelector('input[name="consent"]');
  assert.equal(box.required, true);
  assert.match(box.closest('label').textContent, /Yes, email me new posts/);
  await submit(s.win, s.root);
  assert.equal(s.calls.length, 0);
  box.checked = true;
  await submit(s.win, s.root);
  assert.equal(s.calls.length, 1);
  s.PolitePop.destroy();
});

test('credit: false removes the link', async () => {
  const s = await open({ signup: KIT, credit: false });
  s.yes();
  await tick();
  assert.equal(s.root.querySelector('a.credit'), null);
  s.PolitePop.destroy();
});

test('phones: the form opens in a modal dialog in its own shadow root; closing it dismisses the ask', async () => {
  const s = await open({ signup: KIT }, { width: 390 });
  s.yes();
  await tick();
  const sheet = s.win.document.querySelector('polite-pop-signup');
  assert.equal(sheet.parentNode, s.win.document.documentElement);
  const dialog = sheet.shadowRoot.querySelector('dialog');
  assert.equal(dialog.dataset.modal, 'true');
  assert.ok(dialog.querySelector('input[type="email"]'));
  assert.equal(s.root.querySelector('.slot').children.length, 0);
  assert.equal(sheet.shadowRoot.querySelector('[style]'), null);
  dialog.close();
  await tick(20);
  assert.equal(s.win.document.querySelector('polite-pop-signup'), null);
  assert.equal(s.win.document.querySelector('polite-pop'), null);
  assert.ok(saved(s.win).dismissed);
});

test('signup.in: "dialog" uses the dialog on desktop too, and "notice" keeps it in the notice on phones', async () => {
  const a = await open({ signup: { action: KIT, in: 'dialog' } });
  a.yes();
  await tick();
  assert.ok(a.win.document.querySelector('polite-pop-signup'));
  a.PolitePop.destroy();
  await tick(20);
  assert.equal(a.win.document.querySelector('polite-pop-signup'), null, 'destroy closes the dialog too');
  const b = await open({ signup: { action: KIT, in: 'notice' } }, { width: 390 });
  b.yes();
  await tick();
  assert.equal(b.win.document.querySelector('polite-pop-signup'), null);
  assert.ok(b.root.querySelector('.slot input[type="email"]'));
  b.PolitePop.destroy();
});

test('the demo provider says nothing was sent and sends nothing', async () => {
  const s = await open({ signup: { provider: 'demo' }, frequency: false });
  s.yes();
  await tick();
  await submit(s.win, s.root);
  assert.equal(s.calls.length, 0);
  assert.equal(s.root.querySelector('.thanks').textContent, 'This is a demo. Nothing was sent.');
  assert.equal(s.seen.signup[0].provider, 'demo');
  s.PolitePop.destroy();
});

test('Substack: yes shows Substack\'s own form in a frame with a plain link under it, and records opened', async () => {
  const s = await open({ signup: 'https://adawrites.substack.com/' });
  s.yes();
  await tick();
  assert.equal(s.root.querySelector('iframe').getAttribute('src'), 'https://adawrites.substack.com/embed');
  assert.equal(s.root.querySelector('.frame-link a').getAttribute('href'), 'https://adawrites.substack.com/subscribe');
  assert.equal(s.root.querySelector('input[type="email"]'), null);
  assert.ok(saved(s.win).opened);
  s.PolitePop.destroy();
});

test('Ghost on its own site: yes opens Portal\'s signup and the notice steps away', async () => {
  const portal = '<script src="https://cdn.jsdelivr.net/ghost/portal@~2.50/umd/portal.min.js" data-ghost="https://www.adasletter.com/"></script>';
  const s = await open({ signup: portal }, { url: 'https://www.adasletter.com/post/' });
  s.yes();
  await tick(20);
  assert.equal(s.win.location.hash, '#/portal/signup');
  assert.equal(s.win.document.querySelector('polite-pop'), null);
  assert.ok(saved(s.win).opened);
  assert.equal(s.calls.length, 0);
});

test('a setting that cannot work is an error event and nothing shows: a captcha form, a secret key, no signup setting', async () => {
  const captcha = '<form action="https://x.sibforms.com/serve/ABC"><input name="EMAIL"><div class="g-recaptcha" data-sitekey="k"></div></form>';
  for (const [config, pattern] of [[{ signup: captcha }, /captcha/], [{ signup: '0123456789abcdef'.repeat(2) + '-us8' }, /secret API key/], [{ open: 'signup' }, /needs a signup setting/]]) {
    const s = await open(config);
    assert.equal(s.shown, false);
    assert.equal(s.host, null);
    assert.match(s.seen.error[0].message, pattern);
    s.PolitePop.destroy();
  }
});

test('closing the notice while it says Sending still records the signup the provider accepted', async () => {
  let release;
  const s = await open({ signup: KIT }, { fetch: () => new Promise(resolve => { release = () => resolve(answer({ status: 'success' })); }) });
  s.yes();
  await tick();
  s.root.querySelector('input[type="email"]').value = 'reader@example.com';
  s.root.querySelector('form').requestSubmit();
  await tick();
  s.root.querySelector('.close').click();
  await tick(20);
  release();
  await tick(20);
  assert.ok(saved(s.win).signedUp);
  assert.equal(s.seen.signup[0]?.ok, true);
});

test('a demo signup is never stored, so a writer who tried the demo still sees the real ask', async () => {
  const s = await open({ signup: { provider: 'demo' } });
  s.yes();
  await tick();
  await submit(s.win, s.root);
  assert.equal(saved(s.win).signedUp, undefined);
  s.PolitePop.destroy();
});

test('after yes the notice stops its rest timer, so the form or the phone dialog never vanishes mid-signup', async () => {
  const s = await open({ signup: KIT, asks: [{ show: { notice: { restAfter: 0.02, leaveAfter: 0.02 } }, open: 'signup' }] }, { width: 390 });
  s.yes();
  await tick();
  const card = s.root.querySelector('.notice');
  card.dispatchEvent(new s.win.Event('pointerenter'));
  card.dispatchEvent(new s.win.Event('pointerleave'));
  await tick(120);
  assert.ok(s.win.document.querySelector('polite-pop-signup'), 'the dialog is still open');
  assert.equal(s.seen.hide.length, 0);
  s.PolitePop.destroy();
});

test('the thanks message is written into the live region that was already there', async () => {
  const s = await open({ signup: KIT }, { fetch: async () => answer({ status: 'success' }) });
  s.yes();
  await tick();
  const status = s.root.querySelector('.status');
  assert.equal(status.getAttribute('aria-live'), 'polite');
  await submit(s.win, s.root);
  assert.equal(s.root.querySelector('.status'), status);
  assert.match(status.textContent, /Check your inbox/);
  s.PolitePop.destroy();
});

test('PolitePop.provider adds an adapter a signup can name', async () => {
  const win = makeWindow();
  await ready(win);
  const sent = [];
  win.fetch = async (address, init) => {
    sent.push([address, init.body]);
    return new Response('{}');
  };
  const PolitePop = createPolitePop(win);
  PolitePop.provider({ id: 'mine', name: 'Mine', transport: 'json', build: (c, p) => ({ url: c.url, json: { who: p.email } }) });
  PolitePop({ signup: { provider: 'mine', url: 'https://lists.example/add' } });
  await PolitePop.show();
  const root = win.document.querySelector('polite-pop').shadowRoot;
  root.querySelector('.yes').click();
  await tick();
  await submit(win, root);
  assert.deepEqual(sent, [['https://lists.example/add', '{"who":"reader@example.com"}']]);
  PolitePop.destroy();
});

test('the first name a visitor types reaches the provider with the email', async () => {
  const s = await open({ signup: { action: KIT, fields: ['email', 'name'] } }, { fetch: async () => answer({ status: 'success' }) });
  s.yes();
  await tick();
  s.root.querySelector('input[name="name"]').value = ' Ada ';
  await submit(s.win, s.root);
  assert.equal(JSON.parse(s.calls[0].body).first_name, 'Ada');
  assert.equal(s.seen.signup[0].name, 'Ada');
  s.PolitePop.destroy();
});

test('a Mailchimp marketing permission is sent only when the visitor ticked the consent box', async () => {
  const embed = '<form action="https://ada.us8.list-manage.com/subscribe/post?u=U&amp;id=I" method="post"><input type="email" name="EMAIL"><input type="checkbox" name="gdpr[123]" value="Y"></form>';
  const plain = await open({ signup: { action: embed, timeout: 20 } }, { fetch: async () => new Response(null) });
  plain.yes();
  await tick();
  await submit(plain.win, plain.root);
  await tick(60);
  assert.equal(plain.calls.at(-1).mode, 'no-cors');
  assert.doesNotMatch(plain.calls.at(-1).body, /gdpr/, 'no consent box was shown, so no permission is claimed');
  plain.PolitePop.destroy();
  const asked = await open({ signup: { action: embed, timeout: 20, consent: 'Email me new posts' } }, { fetch: async () => new Response(null) });
  asked.yes();
  await tick();
  asked.root.querySelector('input[name="consent"]').checked = true;
  await submit(asked.win, asked.root);
  await tick(60);
  assert.match(asked.calls.at(-1).body, /gdpr%5B123%5D=Y/);
  asked.PolitePop.destroy();
});

test('a Kit signup held for a check shows the link to finish it, and the notice waits for the reader', async () => {
  const held = 'https://app.kit.com/forms/123/subscriptions/quarantined';
  const s = await open({ signup: { action: KIT, closeAfter: 0.05 } }, { fetch: async () => answer({ status: 'quarantined', url: held }) });
  s.yes();
  await tick();
  await submit(s.win, s.root);
  assert.equal(s.root.querySelector('.thanks a')?.getAttribute('href'), held);
  await tick(150);
  assert.ok(s.win.document.querySelector('polite-pop'), 'the notice does not close before the reader finishes');
  s.PolitePop.destroy();
});

const BEEHIIV = '<script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="c1975ecf-8165-4b8c-9ea5-de3da8796671"></script>';
const BEEHIIV_ORIGIN = 'https://subscribe-forms.beehiiv.com';
const message = (win, frame, data, origin = BEEHIIV_ORIGIN, source = frame.contentWindow) => win.dispatchEvent(new win.MessageEvent('message', { data, origin, source }));
function frameWindow(frame) {
  const child = makeWindow({ url: 'https://subscribe-forms.beehiiv.com/c1975ecf-8165-4b8c-9ea5-de3da8796671' });
  const posted = [];
  child.postMessage = (data, origin) => posted.push([data.type, origin]);
  Object.defineProperty(frame, 'contentWindow', { value: child, configurable: true });
  return posted;
}

test('a frame provider\'s card is marked with the provider, whose style entry sets its natural width and close button look', async () => {
  const s = await open({ signup: '<iframe src="https://davidmiranda.substack.com/embed" width="480" height="320" style="border: 1px solid #EEE; background: white" frameborder="0" scrolling="no"></iframe>' });
  s.yes();
  await tick();
  assert.equal(s.host.getAttribute('data-frame'), 'substack');
  assert.match(SIGNUP_CSS, /:host\(\[data-frame="substack"\]\) \{ --pp-frame-width: 480px; --pp-frame-close-ink: #757575; --pp-frame-close-radius: 50%; \}/);
  assert.match(SIGNUP_CSS, /:host\(\[data-frame="beehiiv"\]\) \{ --pp-frame-width: 560px; --pp-frame-close-radius: 6px; \}/);
  assert.equal(s.root.querySelector('iframe').getAttribute('height'), '320');
  assert.equal(s.root.querySelector('[style]'), null);
  s.PolitePop.destroy();
});

test('beehiiv: the frame answers and resizes only for beehiiv\'s own frame, and a signup inside it is recorded and closes the card', async () => {
  const s = await open({ signup: { action: BEEHIIV, closeAfter: 0.05 } });
  s.yes();
  await tick();
  const frame = s.root.querySelector('iframe');
  assert.equal(frame.getAttribute('src'), 'https://subscribe-forms.beehiiv.com/c1975ecf-8165-4b8c-9ea5-de3da8796671');
  assert.equal(frame.getAttribute('height'), '291');
  const posted = frameWindow(frame);
  message(s.win, frame, { type: 'beehiiv:child-loaded' });
  assert.deepEqual(posted, [['beehiiv:parent-loaded', BEEHIIV_ORIGIN]], 'the reply goes to beehiiv\'s origin only');
  message(s.win, frame, { type: 'beehiiv:styles', payload: { height: '333px' } }, 'https://evil.example');
  message(s.win, frame, { type: 'beehiiv:styles', payload: { height: '333px' } }, BEEHIIV_ORIGIN, s.win);
  assert.equal(frame.getAttribute('height'), '291', 'a message from another origin or another window changes nothing');
  message(s.win, frame, { type: 'beehiiv:submitted' }, 'https://evil.example');
  assert.equal(s.seen.signup.length, 0);
  message(s.win, frame, { type: 'beehiiv:styles', payload: { height: '333px' } });
  assert.equal(frame.getAttribute('height'), '333');
  message(s.win, frame, { type: 'beehiiv:submitted' });
  message(s.win, frame, { type: 'beehiiv:success-toast', payload: {} });
  assert.deepEqual(s.seen.signup, [{ ok: true, provider: 'beehiiv', confirmed: 'unknown' }], 'one signup, however many success messages');
  assert.ok(saved(s.win).signedUp);
  assert.ok(saved(s.win).opened);
  await tick(150);
  assert.equal(s.win.document.querySelector('polite-pop'), null, 'the card closes after beehiiv says the signup went through');
});

test('beehiiv: its after-signup redirect is never followed, so the reader stays on the page; the card closes', async () => {
  const s = await open({ signup: { action: BEEHIIV, closeAfter: 0.05 } });
  s.yes();
  await tick();
  const frame = s.root.querySelector('iframe');
  frameWindow(frame);
  const before = s.win.location.href;
  message(s.win, frame, { type: 'beehiiv:redirect', url: 'https://ada.example/welcome' });
  await tick(150);
  assert.equal(s.win.location.href, before);
  assert.ok(saved(s.win).signedUp);
  assert.equal(s.win.document.querySelector('polite-pop'), null);
});

test('Substack sends no message after a signup, so its card stays until the visitor closes it', async () => {
  const s = await open({ signup: { action: 'https://davidmiranda.substack.com/', closeAfter: 0.05 } });
  s.yes();
  await tick();
  const frame = s.root.querySelector('iframe');
  frameWindow(frame);
  message(s.win, frame, { type: 'beehiiv:submitted' }, 'https://davidmiranda.substack.com');
  await tick(150);
  assert.ok(s.win.document.querySelector('polite-pop'), 'still open');
  assert.equal(s.seen.signup.length, 0);
  s.PolitePop.destroy();
});
