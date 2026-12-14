import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { PROVIDERS } from '../src/providers/index.js';
import { detect, readForm, resolveSignup, looksSecret } from '../src/signup/detect.js';
import { isSimple, request, send } from '../src/signup/send.js';

const person = { email: 'reader@example.com', name: 'Ada', consent: true, pageUrl: 'https://blog.example/post', pageTitle: 'Post' };
const adapter = id => PROVIDERS.find(p => p.id === id);
const shapeFor = pasted => {
  const found = detect(PROVIDERS, pasted);
  return adapter(found.id).build(found.config, person);
};

const cases = [
  ['Kit new URL', 'https://app.kit.com/forms/3683139/subscriptions', 'kit', 'json'],
  ['Kit old URL (v1 customers)', 'https://app.convertkit.com/forms/2891053/subscriptions', 'kit', 'json'],
  ['Kit embed code', '<form action="https://app.kit.com/forms/1234567/subscriptions" class="seva-form formkit-form" method="post" data-sv-form="1234567" data-uid="abc123"><input name="email_address" type="email"></form>', 'kit', 'json'],
  ['Mailchimp embed with &amp;', '<form action="https://artisfy.us8.list-manage.com/subscribe/post?u=8c105c744b1173122d5fdf4e0&amp;id=3782d45537&amp;f_id=00a1c2e1f0" method="post"><input type="email" name="EMAIL"><div style="position: absolute; left: -5000px;"><input type="text" name="b_8c105c744b1173122d5fdf4e0_3782d45537" tabindex="-1" value=""></div></form>', 'mailchimp', 'jsonp'],
  ['MailerLite new embed', '<form class="ml-block-form" action="https://assets.mailerlite.com/jsonp/123456/forms/98765432109876543/subscribe" data-code="" method="post" target="_blank"><input type="email" name="fields[email]"></form>', 'mailerlite', 'json'],
  ['MailerLite classic URL', 'https://static.mailerlite.com/webforms/submit/x9y8z7', 'mailerlite-classic', 'jsonp'],
  ['Buttondown embed', '<form action="https://buttondown.com/api/emails/embed-subscribe/ada" method="post" target="popupwindow"><input type="email" name="email" id="bd-email" /></form>', 'buttondown', 'json'],
  ['Buttondown old domain', 'https://buttondown.email/ada', 'buttondown', 'json'],
  ['Substack iframe', '<iframe src="https://adawrites.substack.com/embed" width="480" height="320" style="border:1px solid #EEE; background:white;" frameborder="0" scrolling="no"></iframe>', 'substack', 'frame'],
  ['Substack bare address', 'adawrites.substack.com', 'substack', 'frame'],
  ['beehiiv iframe', '<iframe src="https://embeds.beehiiv.com/2f1c3a9e-1111-4222-8333-abcdefabcdef" data-test-id="beehiiv-embed" width="100%" height="320"></iframe>', 'beehiiv', 'frame'],
  ['beehiiv subscribe-forms iframe', '<iframe src="https://subscribe-forms.beehiiv.com/2f1c3a9e-1111-4222-8333-abcdefabcdef" class="beehiiv-embed"></iframe>', 'beehiiv', 'frame'],
  ['Ghost portal script', '<script defer src="https://cdn.jsdelivr.net/ghost/portal@~2.50/umd/portal.min.js" data-i18n="true" data-ghost="https://www.adasletter.com/" data-key="abc" data-api="https://ada.ghost.io/ghost/api/content/" crossorigin="anonymous"></script>', 'ghost', 'json'],
  ['EmailOctopus script', '<script async src="https://eocampaign1.com/form/0c82caa3-f104-11ec-9258-0241b9615763.js" data-form="0c82caa3-f104-11ec-9258-0241b9615763"></script>', 'emailoctopus', 'json'],
  ['SendFox', 'https://sendfox.com/form/m4zown/19lxnd', 'sendfox', 'json'],
  ['Brevo', '<form id="sib-form" method="POST" action="https://0a1b2c3d.sibforms.com/serve/MUIFAAbCdEf-123_xyz" data-type="subscription"><input type="text" id="EMAIL" name="EMAIL"><input type="text" name="email_address_check" value="" class="input--hidden"></form>', 'brevo', 'json'],
  ['Loops', 'https://app.loops.so/api/newsletter-form/clu1a2b3c4d5e6f7g8h9i0j1k', 'loops', 'json'],
  ['HubSpot embed', '<script>hbspt.forms.create({ region: "na1", portalId: "1234567", formId: "0a1b2c3d-1111-2222-3333-444455556666" });</script>', 'hubspot', 'json'],
  ['Formspree', 'https://formspree.io/f/xbjepgrr', 'formspree', 'json'],
  ['Zapier hook', 'https://hooks.zapier.com/hooks/catch/123456/abcdef/', 'webhook', 'opaque'],
  ['Unknown provider form (AWeber)', '<form method="post" action="https://www.aweber.com/scripts/addlead.pl"><input type="hidden" name="meta_web_form_id" value="111" /><input type="hidden" name="listname" value="awlist222" /><input type="text" name="name" /><input type="email" name="email" /></form>', 'form', 'opaque'],
  ['Unknown bare URL', 'https://api.myblog.example/subscribe', 'endpoint', 'json'],
];

for (const [label, pasted, id, transport] of cases) {
  test(`detects ${label}`, () => {
    const found = detect(PROVIDERS, pasted);
    assert.ok(found, 'nothing detected');
    assert.equal(found.refused, undefined);
    assert.equal(found.id, id);
    assert.equal(found.transport, transport);
    const sent = JSON.stringify(shapeFor(pasted));
    if (transport !== 'frame') assert.ok(sent.includes('reader@example.com'), 'the request carries the email');
  });
}

test('every adapter has a unique id, a known transport and a build', () => {
  const ids = PROVIDERS.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of PROVIDERS) {
    assert.ok(['json', 'jsonp', 'opaque', 'frame', 'demo'].includes(p.transport), p.id);
    assert.equal(typeof p.build, 'function', p.id);
    assert.ok(p.name, p.id);
  }
});

test('MailerLite: the request goes to the pasted form, never to a fixed one (the v1 bug), and no adapter carries a fixed address', () => {
  const a = shapeFor('https://static.mailerlite.com/webforms/submit/x9y8z7');
  const b = shapeFor('https://static.mailerlite.com/webforms/submit/q1w2e3');
  assert.equal(a.url, 'https://static.mailerlite.com/webforms/submit/x9y8z7');
  assert.equal(b.url, 'https://static.mailerlite.com/webforms/submit/q1w2e3');
  for (const [, pasted] of cases) {
    const sent = JSON.stringify(shapeFor(pasted));
    assert.doesNotMatch(sent, /a1p0p0|sammy|storylog/, pasted);
  }
});

test('Mailchimp: keeps u, id and f_id, sends its honeypot empty, uses post-json with the c callback, falls back to the plain post', () => {
  const shape = shapeFor(cases[3][1]);
  const { url } = request({ ...shape, method: 'GET' });
  assert.ok(url.startsWith('https://artisfy.us8.list-manage.com/subscribe/post-json?u=8c105c744b1173122d5fdf4e0&id=3782d45537&f_id=00a1c2e1f0&EMAIL=reader%40example.com&FNAME=Ada'), url);
  assert.ok(url.endsWith('&b_8c105c744b1173122d5fdf4e0_3782d45537='), url);
  assert.equal(shape.callbackParam, 'c');
  assert.equal(shape.fallback.url, 'https://artisfy.us8.list-manage.com/subscribe/post');
});

test('Mailchimp: a GDPR checkbox in the pasted embed is ticked only when the visitor gave consent', () => {
  const pasted = cases[3][1].replace('</form>', '<input type="checkbox" id="gdpr_123" name="gdpr[123]" value="Y"></form>');
  const found = detect(PROVIDERS, pasted);
  assert.equal(found.config.gdpr, '123');
  const yes = adapter('mailchimp').build(found.config, person).form;
  const no = adapter('mailchimp').build(found.config, { ...person, consent: false }).form;
  assert.ok(yes.some(([k, v]) => k === 'gdpr[123]' && v === 'Y'));
  assert.ok(!no.some(([k]) => k === 'gdpr[123]'));
});

test('a pasted unknown form keeps its hidden fields, finds the email and name fields and sends its own honeypots empty', () => {
  const pasted = '<form method="post" action="https://example-esp.com/subscribe"><input type="hidden" name="list" value="7"><input type="text" name="first_name"><input type="email" name="addr"><div style="position:absolute;left:-5000px"><input type="text" name="trap_9" tabindex="-1"></div></form>';
  const f = readForm(pasted);
  assert.equal(f.emailField, 'addr');
  assert.equal(f.nameField, 'first_name');
  assert.deepEqual(f.honeypots, ['trap_9']);
  const { init } = request(shapeFor(pasted));
  assert.equal(init.body, 'list=7&addr=reader%40example.com&first_name=Ada&trap_9=');
});

test('a captcha refuses the blind post: a form that would throw the signup away is never used', () => {
  const brevo = cases[15][1].replace('</form>', '<div class="g-recaptcha" data-sitekey="abc"></div></form>');
  assert.equal(detect(PROVIDERS, brevo).refused, 'captcha');
  const generic = cases[20][1].replace('</form>', '<div class="cf-turnstile" data-sitekey="x"></div></form>');
  assert.equal(detect(PROVIDERS, generic).refused, 'captcha');
  assert.throws(() => resolveSignup({ action: brevo }, PROVIDERS), /captcha/);
});

test('a pasted form with required fields Polite Pop cannot fill is refused', () => {
  const pasted = '<form method="post" action="https://example-esp.com/subscribe"><input type="email" name="email"><input type="text" name="company" required></form>';
  assert.equal(detect(PROVIDERS, pasted).refused, 'fields');
  assert.throws(() => resolveSignup({ action: pasted }, PROVIDERS), /required fields/);
});

test('a secret API key is refused, never used', () => {
  assert.ok(looksSecret('0123456789abcdef'.repeat(2) + '-us8'));
  assert.ok(looksSecret('xkeysib-0123456789abcdef0123456789abcdef0123456789abcdef-AbCdEf'));
  assert.ok(!looksSecret('https://app.kit.com/forms/1/subscriptions'));
  assert.throws(() => resolveSignup({ action: '0123456789abcdef'.repeat(2) + '-us8' }, PROVIDERS), /secret API key/);
});

test('providers that refuse a preflight get simple requests: Loops answers OPTIONS with 405', () => {
  for (const pasted of [cases[16][1], cases[19][1], cases[6][1], cases[4][1], cases[20][1], cases[18][1]]) {
    const shape = shapeFor(pasted);
    assert.equal(isSimple(shape), true, pasted);
    assert.equal(request(shape).init.headers['Content-Type'], 'application/x-www-form-urlencoded');
  }
  for (const pasted of [cases[0][1], cases[17][1], cases[12][1], cases[14][1]]) assert.equal(isSimple(shapeFor(pasted)), false, pasted);
});

test('resolveSignup takes a provider by name with its ids, or detects one from a pasted address', () => {
  assert.equal(resolveSignup({ provider: 'kit', formId: '9' }, PROVIDERS).adapter.id, 'kit');
  const found = resolveSignup({ action: 'https://app.kit.com/forms/5/subscriptions', in: 'dialog' }, PROVIDERS);
  assert.equal(found.adapter.id, 'kit');
  assert.equal(found.config.formId, '5');
  assert.equal(found.config.in, 'dialog');
  const form = resolveSignup({ action: cases[20][1] }, PROVIDERS);
  assert.equal(form.config.action, 'https://www.aweber.com/scripts/addlead.pl', 'the parsed form address replaces the pasted HTML');
  assert.throws(() => resolveSignup({ provider: 'nope' }, PROVIDERS), /no newsletter provider named "nope"/);
  assert.throws(() => resolveSignup({ action: 'hello there' }, PROVIDERS), /could not tell which newsletter provider/);
});

test('nonsense is not detected as anything', () => {
  assert.equal(detect(PROVIDERS, 'hello there'), null);
  assert.equal(detect(PROVIDERS, '<div>no form here</div>'), null);
  assert.equal(detect(PROVIDERS, ''), null);
});

test('provider-facts.json is valid, names only real providers and holds no email address', () => {
  const text = readFileSync(new URL('../src/providers/provider-facts.json', import.meta.url), 'utf8');
  for (const id of Object.keys(JSON.parse(text))) assert.ok(adapter(id), id);
  assert.doesNotMatch(text, /@|%40/);
});

test('a pasted form whose required checkbox or last name Polite Pop would leave empty is refused', () => {
  const box = '<form method="post" action="https://example-esp.com/subscribe"><input type="email" name="email"><input type="checkbox" name="agree" value="1" required></form>';
  assert.throws(() => resolveSignup({ action: box }, PROVIDERS), /required fields/);
  const ok = resolveSignup({ action: box, consent: 'I agree' }, PROVIDERS);
  assert.deepEqual(request(ok.adapter.build(ok.config, person)).init.body, 'email=reader%40example.com&agree=1');
  const last = '<form method="post" action="https://example-esp.com/subscribe"><input type="email" name="email"><input type="text" name="lastname" required></form>';
  assert.equal(detect(PROVIDERS, last).refused, 'fields');
});

test('a named provider with a pasted address takes its ids from the address', () => {
  const { config } = resolveSignup({ provider: 'buttondown', action: 'https://buttondown.com/ada' }, PROVIDERS);
  assert.equal(adapter('buttondown').build(config, person).url, 'https://buttondown.com/api/emails/embed-subscribe/ada');
});

test('Mailchimp keeps the embed\'s own hidden fields, such as tags for a welcome automation', () => {
  const pasted = cases[3][1].replace('</form>', '<input type="hidden" name="tags" value="2944"></form>');
  const form = shapeFor(pasted).form;
  assert.ok(form.some(([k, v]) => k === 'tags' && v === '2944'));
  assert.equal(form.filter(([k]) => k === 'u').length, 1);
});

test('an adapter refuses a host its own pattern would never produce, so a shared setup link cannot reach out', () => {
  const bad = 'attacker.example/payload.js#';
  assert.throws(() => adapter('mailchimp').build({ host: bad, u: '1', id: '1' }, person), /not a Mailchimp address/);
  assert.throws(() => adapter('substack').build({ host: bad }, person), /not a Substack address/);
  assert.throws(() => adapter('beehiiv').build({ host: bad, embedId: '2f1c3a9e-1111-4222-8333-abcdefabcdef' }, person), /not a beehiiv address/);
  for (const index of [3, 8, 10]) assert.doesNotThrow(() => shapeFor(cases[index][1]), cases[index][0]);
});

test('a Mailchimp setup from a shared link with a host that is not Mailchimp sends nothing and loads no script', async () => {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://politepop.com/configurator/' });
  const win = dom.window;
  win.fetch = async () => ({ ok: true, status: 200, text: async () => '' });
  const created = [];
  const make = win.document.createElement.bind(win.document);
  win.document.createElement = name => {
    created.push(String(name));
    return make(name);
  };
  const config = { provider: 'mailchimp', host: 'attacker.example/payload.js#', u: '1', id: '1' };
  const result = await send({ win, adapter: adapter('mailchimp'), config, person, timeout: 500 });
  assert.equal(result.ok, false);
  assert.equal(created.filter(name => name === 'script').length, 0, 'no script tag was even made');
  assert.equal(win.document.querySelectorAll('script').length, 0);
  win.close();
});

const fixture = name => readFileSync(new URL(`./fixtures/providers/${name}`, import.meta.url), 'utf8');

test('real embeds: the code each dashboard gave on 2026-12-14 resolves to the request that worked in the real signup', () => {
  const expected = [
    ['kit-html.html', 'kit', 'https://app.kit.com/forms/10331763/subscriptions'],
    ['mailchimp.html', 'mailchimp', 'https://hyperclay.us3.list-manage.com/subscribe/post-json'],
    ['mailerlite-html.html', 'mailerlite', 'https://assets.mailerlite.com/jsonp/2868005/forms/206842606671365883/subscribe'],
    ['emailoctopus.html', 'emailoctopus', 'https://eomail5.com/form/c3ff2782-f7cf-11f1-8645-19cf3505ecaa'],
    ['buttondown.html', 'buttondown', 'https://buttondown.com/api/emails/embed-subscribe/panphora'],
    ['ghost.html', 'ghost', 'https://inspo.ghost.io/members/api/send-magic-link/'],
  ];
  for (const [name, id, url] of expected) {
    const { adapter: found, config } = resolveSignup({ action: fixture(name) }, PROVIDERS);
    assert.equal(found.id, id, name);
    assert.equal(found.build(config, person).url, url, name);
  }
});

test('Kit and MailerLite: the default JavaScript embeds hold no form address, so they never send anywhere (the configurator names the tab to copy instead)', () => {
  for (const name of ['kit-js.html', 'mailerlite-js.html']) {
    assert.equal(detect(PROVIDERS, fixture(name)), null, name);
    assert.throws(() => resolveSignup({ action: fixture(name) }, PROVIDERS), /could not tell which newsletter provider/, name);
  }
  assert.equal(detect(PROVIDERS, fixture('kit-html.html')).refused, undefined, 'the HTML tab of the same Kit form works');
});

test('MailerLite: the HTML embed is not a captcha form just because its CSS styles .g-recaptcha', () => {
  const html = fixture('mailerlite-html.html');
  assert.match(html, /\.g-recaptcha \{/, 'the real embed carries the CSS rule');
  const found = detect(PROVIDERS, html);
  assert.deepEqual([found.id, found.refused], ['mailerlite', undefined]);
});

test('a real captcha is still refused: its element, its sitekey or its script, but not a word in a style sheet or a comment', () => {
  const form = '<form action="https://assets.mailerlite.com/jsonp/1/forms/2/subscribe"><input type="email" name="fields[email]">';
  for (const extra of ['<div class="ml-form-recaptcha"><div class="g-recaptcha" data-sitekey="k"></div></div>', '<div data-sitekey="k"></div>', '<script src="https://www.google.com/recaptcha/api.js"></script>', '<script src="https://js.hcaptcha.com/1/api.js"></script>', '<div class="cf-turnstile"></div>']) {
    assert.equal(detect(PROVIDERS, `${form}${extra}</form>`).refused, 'captcha', extra);
  }
  for (const extra of ['<style>.g-recaptcha { height: 0 } .h-captcha {}</style>', '<!-- <div class="g-recaptcha"></div> -->']) {
    assert.equal(detect(PROVIDERS, `${form}${extra}</form>`).refused, undefined, extra);
  }
});


test('Ghost: the official signup-form embed and a bare ghost.io address both reach the members API', () => {
  for (const pasted of [fixture('ghost.html'), 'inspo.ghost.io', 'https://inspo.ghost.io/', 'https://inspo.ghost.io/welcome/']) {
    const found = detect(PROVIDERS, pasted);
    assert.deepEqual([found.id, found.config.site], ['ghost', 'https://inspo.ghost.io'], pasted);
  }
  assert.equal(detect(PROVIDERS, 'https://www.adasletter.com/').id, 'endpoint', 'a custom domain alone could be any site, so it stays a plain address');
  assert.equal(detect(PROVIDERS, '<p>see https://inspo.ghost.io/</p><form action="https://example-esp.com/s"><input type="email" name="e"></form>').id, 'form', 'a ghost.io link inside other code is not a Ghost signup');
});

test('beehiiv: today\'s v3 loader embed resolves to beehiiv\'s own form in a frame at its natural size', () => {
  const found = detect(PROVIDERS, fixture('beehiiv.html'));
  assert.deepEqual([found.id, found.transport], ['beehiiv', 'frame']);
  assert.deepEqual(adapter('beehiiv').build(found.config, person), { frame: 'https://subscribe-forms.beehiiv.com/c1975ecf-8165-4b8c-9ea5-de3da8796671', height: 291 });
});

test('Substack: the dashboard embed resolves to its frame, 320 high', () => {
  const found = detect(PROVIDERS, fixture('substack.html'));
  assert.deepEqual(adapter('substack').build(found.config, person), { frame: 'https://davidmiranda.substack.com/embed', height: 320 });
});

test('beehiiv frame messages: sizes are clamped, success and its redirect both mean done, anything else is ignored', () => {
  const said = data => adapter('beehiiv').frameMessage(Object(data));
  assert.deepEqual(said({ type: 'beehiiv:child-loaded' }), { reply: { type: 'beehiiv:parent-loaded', payload: { handlesRedirect: true } } });
  assert.deepEqual(said({ type: 'beehiiv:styles', payload: { height: '291px', width: '560px' } }), { height: 291 });
  assert.deepEqual(said({ type: 'beehiiv:challenge', payload: { height: '350px' } }), { height: 350 });
  assert.equal(said({ type: 'beehiiv:styles', payload: { height: '99999px' } }), null);
  assert.deepEqual(said({ type: 'beehiiv:submitted' }), { done: true });
  assert.deepEqual(said({ type: 'beehiiv:success-toast', payload: { templateString: '<b>hi</b>' } }), { done: true });
  assert.deepEqual(said({ type: 'beehiiv:redirect', url: 'https://ada.example/thanks' }), { done: true }, 'the reader is never taken away from the page');
  assert.equal(said(null), null);
  assert.equal(said({ type: 'something-else' }), null);
  assert.equal(said('beehiiv:submitted'), null);
});
