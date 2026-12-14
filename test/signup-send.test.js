import test from 'node:test';
import assert from 'node:assert/strict';
import { PROVIDERS } from '../src/providers/index.js';
import { send } from '../src/signup/send.js';

const person = { email: 'reader@example.com', name: 'Ada', pageUrl: 'https://blog.example/post', pageTitle: 'Post' };
const adapter = id => PROVIDERS.find(p => p.id === id);
const answer = (body, status = 200) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

function fakeWin({ fetch, jsonp } = {}) {
  const calls = [];
  const win = {
    AbortController,
    setTimeout,
    clearTimeout,
    location: { href: 'https://blog.example/post', origin: 'https://blog.example' },
    calls,
    fetch(url, init = {}) {
      calls.push({ url, ...init });
      return fetch ? fetch(url, init, calls.length) : Promise.reject(new TypeError('Failed to fetch'));
    },
  };
  win.document = {
    createElement: () => ({ remove() { this.removed = true; } }),
    head: { append: script => queueMicrotask(() => jsonp?.(script, win)) },
  };
  return win;
}
const callbackOf = script => /[?&](?:c|callback)=(__politepop_cb_\w+)/.exec(script.src)[1];

test('Kit: a readable yes is a success that waits for the confirmation email', async () => {
  const win = fakeWin({ fetch: async () => answer({ status: 'success' }) });
  const r = await send({ win, adapter: adapter('kit'), config: { formId: '42' }, person });
  assert.deepEqual([r.ok, r.confirmed, r.transport], [true, 'pending', 'json']);
  assert.equal(win.calls[0].url, 'https://app.kit.com/forms/42/subscriptions');
  assert.equal(win.calls[0].mode, 'cors');
  assert.equal(win.calls[0].headers['Content-Type'], 'application/json');
  assert.equal(JSON.parse(win.calls[0].body).email_address, 'reader@example.com');
});

test('a readable no is an error with the provider\'s own words, sent once', async () => {
  const win = fakeWin({ fetch: async () => answer({ status: 'failed', errors: { messages: ['Email address is invalid'] } }) });
  const r = await send({ win, adapter: adapter('kit'), config: { formId: '42' }, person });
  assert.equal(r.ok, false);
  assert.equal(r.message, 'Email address is invalid');
  assert.equal(win.calls.length, 1);
});

test('Kit quarantine is never shown as done: it says pending and carries the address to finish at', async () => {
  const win = fakeWin({ fetch: async () => answer({ status: 'quarantined', url: 'https://app.kit.com/forms/42/subscriptions/quarantined' }) });
  const r = await send({ win, adapter: adapter('kit'), config: { formId: '42' }, person });
  assert.equal(r.confirmed, 'pending');
  assert.equal(r.next, 'https://app.kit.com/forms/42/subscriptions/quarantined');
});

test('a rejected simple request is retried once without reading the answer, and says so', async () => {
  const win = fakeWin({ fetch: async (url, init, n) => (n === 1 ? Promise.reject(new TypeError('blocked')) : new Response(null, { status: 200 })) });
  const r = await send({ win, adapter: adapter('mailerlite'), config: { account: '1', formId: '2' }, person });
  assert.deepEqual([r.ok, r.confirmed, r.transport], [true, 'unknown', 'opaque']);
  assert.deepEqual(win.calls.map(c => c.mode), ['cors', 'no-cors']);
  assert.equal(win.calls[1].body, win.calls[0].body);
});

test('a rejected request that is not simple is an error with the provider\'s hosted page, never a success', async () => {
  const win = fakeWin();
  const r = await send({ win, adapter: adapter('ghost'), config: { site: 'https://ada.example' }, person });
  assert.equal(r.ok, false);
  assert.equal(r.hosted, 'https://ada.example/#/portal/signup');
  assert.equal(win.calls.length, 1);
});

test('a request that hangs is cut off at the timeout and then falls back', async () => {
  const hang = (url, init) => new Promise((resolve, reject) => init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))));
  const win = fakeWin({ fetch: (url, init, n) => (n === 1 ? hang(url, init) : Promise.resolve(new Response(null))) });
  const started = Date.now();
  const r = await send({ win, adapter: adapter('loops'), config: { formId: 'x' }, person, timeout: 30 });
  assert.ok(Date.now() - started < 1000);
  assert.deepEqual([r.ok, r.transport], [true, 'opaque']);
});

test('Mailchimp JSONP: a unique callback per send, a success, and the global removed afterwards', async () => {
  const names = [];
  const win = fakeWin({ jsonp: (script, w) => { const name = callbackOf(script); names.push(name); w[name]({ result: 'success', msg: 'Almost finished' }); } });
  const config = { host: 'ada.us8.list-manage.com', u: 'U', id: 'I' };
  const a = await send({ win, adapter: adapter('mailchimp'), config, person });
  const b = await send({ win, adapter: adapter('mailchimp'), config, person });
  assert.deepEqual([a.ok, a.confirmed, a.transport, b.ok], [true, 'pending', 'jsonp', true]);
  assert.notEqual(names[0], names[1]);
  assert.equal(names[0] in win, false);
  assert.equal(win.calls.length, 0);
});

test('Mailchimp JSONP: "already subscribed" is a kind answer, and an error message is shown as plain text', async () => {
  const config = { host: 'ada.us8.list-manage.com', u: 'U', id: 'I' };
  const already = fakeWin({ jsonp: (s, w) => w[callbackOf(s)]({ result: 'error', msg: 'reader@example.com is already subscribed to list Ada.' }) });
  const r1 = await send({ win: already, adapter: adapter('mailchimp'), config, person });
  assert.deepEqual([r1.ok, r1.already, r1.confirmed], [true, true, 'done']);
  const bad = fakeWin({ jsonp: (s, w) => w[callbackOf(s)]({ result: 'error', msg: '0 - Please enter a <b>valid</b> address' }) });
  const r2 = await send({ win: bad, adapter: adapter('mailchimp'), config, person });
  assert.deepEqual([r2.ok, r2.message], [false, 'Please enter a valid address']);
});

test('a JSONP call that never answers falls back to the plain post, and a late answer does not throw', async () => {
  let late;
  const win = fakeWin({ jsonp: (s, w) => { late = () => w[callbackOf(s)]({ result: 'success' }); }, fetch: async () => new Response(null) });
  const r = await send({ win, adapter: adapter('mailchimp'), config: { host: 'ada.us8.list-manage.com', u: 'U', id: 'I' }, person, timeout: 20 });
  assert.deepEqual([r.ok, r.confirmed, r.transport], [true, 'unknown', 'opaque']);
  assert.equal(win.calls[0].url, 'https://ada.us8.list-manage.com/subscribe/post');
  assert.equal(win.calls[0].mode, 'no-cors');
  assert.doesNotThrow(late);
});

test('a JSONP script the page blocks falls back to the plain post', async () => {
  const win = fakeWin({ jsonp: script => script.onerror(), fetch: async () => new Response(null) });
  const r = await send({ win, adapter: adapter('mailerlite-classic'), config: { code: 'abc' }, person });
  assert.deepEqual([r.ok, r.transport], [true, 'opaque']);
  assert.equal(win.calls[0].url, 'https://static.mailerlite.com/webforms/submit/abc');
});

test('a blind post that fails is an error: a rejected request never reads as sent', async () => {
  const win = fakeWin();
  const r = await send({ win, adapter: adapter('buttondown'), config: { username: 'ada' }, person });
  assert.equal(r.ok, false);
  assert.equal(r.hosted, 'https://buttondown.com/ada');
});

test('the demo provider sends nothing', async () => {
  const win = fakeWin();
  const r = await send({ win, adapter: adapter('demo'), config: {}, person });
  assert.deepEqual([r.ok, r.demo, win.calls.length], [true, true, 0]);
});

test('Ghost from another site fetches the integrity token first and sends it with the signup', async () => {
  const win = fakeWin({ fetch: async (url, init, n) => (n === 1 ? answer('tok-123\n') : new Response(null, { status: 201 })) });
  const r = await send({ win, adapter: adapter('ghost'), config: { site: 'https://ada.example' }, person });
  assert.equal(r.ok, true);
  assert.equal(win.calls[0].url, 'https://ada.example/members/api/integrity-token/');
  const body = JSON.parse(win.calls[1].body);
  assert.deepEqual([body.integrityToken, body.emailType, body.email], ['tok-123', 'signup', 'reader@example.com']);
});

test('a web page answering 200 is not a signup: a WordPress page given as the endpoint', async () => {
  const win = fakeWin({ fetch: async () => new Response('<!doctype html><title>Subscribe</title>', { status: 200 }) });
  const r = await send({ win, adapter: adapter('endpoint'), config: { action: 'https://myblog.example/subscribe/' }, person });
  assert.equal(r.ok, false);
});

test('an adapter whose reader throws is an error, not a retry', async () => {
  const broken = { ...adapter('formspree'), read() { throw new Error('bad'); } };
  const win = fakeWin({ fetch: async () => answer({ ok: true }) });
  const r = await send({ win, adapter: broken, config: { formId: 'f' }, person });
  assert.equal(r.ok, false);
  assert.equal(win.calls.length, 1);
});
