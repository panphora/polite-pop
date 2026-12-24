import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROVIDERS, readOk } from '../src/providers/index.js';
import { detect, resolveSignup } from '../src/signup/detect.js';
import { request, send } from '../src/signup/send.js';

const person = { email: 'reader@example.com', name: 'Ada', consent: true, pageUrl: 'https://blog.example/post', pageTitle: 'Post' };
const adapter = id => PROVIDERS.find(p => p.id === id);
const fixture = name => readFileSync(new URL(`fixtures/providers/${name}`, import.meta.url), 'utf8');
const built = pasted => {
  const { adapter: found, config } = resolveSignup({ form: pasted }, PROVIDERS);
  return { id: found.id, shape: found.build(config, person) };
};

test('HubSpot: the updated-editor embed (a div with data-portal-id and data-form-id) resolves to the v3 submit address', () => {
  const { id, shape } = built(fixture('hubspot-frame.html'));
  assert.equal(id, 'hubspot');
  assert.equal(shape.url, 'https://api.hsforms.com/submissions/v3/integration/submit/145288931/d320b12e-97d4-4fc0-91be-27d99192f4e9');
  assert.deepEqual(shape.json.fields[0], { objectTypeId: '0-1', name: 'email', value: 'reader@example.com' });
});

test('HubSpot: the legacy embed is read whichever order portalId and formId come in', () => {
  const pasted = "<script>hbspt.forms.create({ formId: '0a1b2c3d-1111-2222-3333-444455556666', region: 'na1', portalId: '1234567' });</script>";
  assert.equal(built(pasted).shape.url, 'https://api.hsforms.com/submissions/v3/integration/submit/1234567/0a1b2c3d-1111-2222-3333-444455556666');
});

test('Brevo: the request keeps the embed\'s own hidden fields and reads success the way Brevo\'s script does', () => {
  const { id, shape } = built(fixture('brevo-html.html'));
  assert.equal(id, 'brevo');
  assert.equal(request(shape).init.body, 'locale=en&html_type=simple&EMAIL=reader%40example.com&FIRSTNAME=Ada&email_address_check=');
  const fr = built(fixture('brevo-html.html').replace('value="en"', 'value="fr"')).shape;
  assert.ok(fr.form.some(([k, v]) => k === 'locale' && v === 'fr'));
  assert.deepEqual(adapter('brevo').read({ ok: true, data: { success: true, message: 'Merci' } }), { ok: true });
  assert.deepEqual(adapter('brevo').read({ ok: false, data: { success: false, message: 'Invalid email', errors: { EMAIL: 'Invalid' } } }), { ok: false, message: 'Invalid email' });
});

test('SendFox: a pasted form with reCAPTCHA on is refused, a form with it off still sends', () => {
  assert.equal(detect(PROVIDERS, fixture('sendfox-legacy.html')).refused, 'captcha');
  const off = fixture('sendfox-legacy.html').replace('data-recaptcha="true"', 'data-recaptcha="false"');
  assert.equal(built(off).shape.url, 'https://sendfox.com/form/10dleq/1gk8zx');
});

// The form settings and the request below follow SendFox's own embed script, https://sendfox.com/js/embed.js (read 2026-12-16).
function sendfoxWin({ recaptcha }) {
  const calls = [];
  const scripts = [];
  const win = {
    AbortController,
    setTimeout,
    clearTimeout,
    location: { href: 'https://blog.example/post', origin: 'https://blog.example' },
    calls,
    scripts,
    async fetch(url, init = {}) {
      calls.push({ url, ...init });
      if (url === 'https://sendfox.com/embed/forms/weekly-notes') return new Response(JSON.stringify({ slug: 'weekly-notes', action: 'https://sendfox.com/form/10dleq/1gk8zx', fields: [{ name: 'first_name', label: 'First name', type: 'text', required: false }], gdpr: { required: false }, recaptcha }), { status: 200 });
      return new Response(JSON.stringify({}), { status: 200 });
    },
  };
  win.document = {
    createElement: () => ({ remove() {} }),
    head: {
      append(script) {
        scripts.push(script.src);
        win.grecaptcha = { ready: fn => fn(), execute: async (key, { action }) => `token-for-${key}-${action}` };
        queueMicrotask(() => script.onload());
      },
    },
  };
  return win;
}

test('SendFox: the one-line embed code is read as the form\'s name, and a signup carries the reCAPTCHA token the embed would send', async () => {
  const pasted = fixture('sendfox-loader.html').replace('your-form-slug', 'weekly-notes');
  const { adapter: found, config } = resolveSignup({ form: pasted }, PROVIDERS);
  assert.equal(found.id, 'sendfox');
  assert.deepEqual(config, { form: pasted, slug: 'weekly-notes' });
  const win = sendfoxWin({ recaptcha: { enabled: true, siteKey: 'site-key-1' } });
  const result = await send({ win, adapter: found, config, person });
  assert.equal(result.ok, true);
  assert.deepEqual(win.scripts, ['https://www.google.com/recaptcha/api.js?render=site-key-1']);
  const post = win.calls.at(-1);
  assert.equal(post.url, 'https://sendfox.com/form/10dleq/1gk8zx');
  assert.equal(post.headers['X-Requested-With'], 'XMLHttpRequest');
  const body = new URLSearchParams(post.body);
  assert.equal(body.get('email'), 'reader@example.com');
  assert.equal(body.get('g-recaptcha-response'), 'token-for-site-key-1-embedded_form');
});

test('SendFox: with reCAPTCHA off in SendFox, the embed code sends without loading Google\'s script', async () => {
  const pasted = fixture('sendfox-loader.html').replace('your-form-slug', 'weekly-notes');
  const { adapter: found, config } = resolveSignup({ form: pasted }, PROVIDERS);
  const win = sendfoxWin({ recaptcha: { enabled: false } });
  assert.equal((await send({ win, adapter: found, config, person })).ok, true);
  assert.deepEqual(win.scripts, []);
  assert.equal(new URLSearchParams(win.calls.at(-1).body).get('g-recaptcha-response'), null);
});

test('SendFox: its 422 answer lists plain strings, and the first one becomes the message', () => {
  assert.deepEqual(readOk({ ok: false, status: 422, data: { errors: ['The email must be a valid email address.'] } }), { ok: false, message: 'The email must be a valid email address.' });
});

test('Loops: hidden userGroup and mailingLists fields from the pasted form are sent', () => {
  const pasted = '<form method="post" action="https://app.loops.so/api/newsletter-form/clu1a2b3c4d5e6f7g8h9i0j1k"><input type="email" name="email" required><input type="hidden" name="userGroup" value="Website signups"><input type="hidden" name="mailingLists" value="cly2xnjbn002z0mme68uog1wk"><button type="submit">Sign up</button></form>';
  assert.equal(request(built(pasted).shape).init.body, 'userGroup=Website+signups&mailingLists=cly2xnjbn002z0mme68uog1wk&email=reader%40example.com&firstName=Ada');
});

test('beehiiv: the frame opens the v3 form page the loader opens, and a solved challenge asks the form to measure itself again', () => {
  const { shape } = built(fixture('beehiiv.html'));
  assert.equal(shape.frame, 'https://subscribe-forms.beehiiv.com/v3/forms/c1975ecf-8165-4b8c-9ea5-de3da8796671');
  assert.deepEqual(adapter('beehiiv').frameMessage({ type: 'beehiiv:challenge-resolved' }), { reply: { type: 'beehiiv:resize' } });
});
