import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tryProvider, recordFact } from '../scripts/try-provider.mjs';

const KIT = 'https://app.kit.com/forms/3683139/subscriptions';

test('a real-signup check records what a browser would see: Kit with an open CORS answer is readable', async () => {
  const seen = [];
  const fetchImpl = async (url, init) => {
    seen.push([init.method, url, init.headers.Origin]);
    return new Response(init.method === 'OPTIONS' ? null : '{"status":"success"}', { status: 200, headers: { 'access-control-allow-origin': '*' } });
  };
  const entry = await tryProvider({ provider: 'kit', address: KIT, email: 'david-test@example.com', fetchImpl, today: '2026-12-14' });
  assert.deepEqual([entry.ok, entry.transport, entry.confirmed, entry.readableInBrowser, entry.date], [true, 'json', 'unknown', true, '2026-12-14']);
  assert.deepEqual(seen.map(([m]) => m), ['OPTIONS', 'POST']);
  assert.ok(seen.every(([, , origin]) => origin === 'https://politepop.com'));
});

test('an answer a browser could not read is recorded as not readable', async () => {
  const fetchImpl = async () => new Response('{"success":true}', { status: 200 });
  const entry = await tryProvider({ provider: 'auto', address: 'https://app.loops.so/api/newsletter-form/abc', email: 'd@example.com', fetchImpl });
  assert.equal(entry.ok, true);
  assert.equal(entry.readableInBrowser, false);
});

test('Mailchimp goes through the same JSONP path the browser uses', async () => {
  const fetchImpl = async url => new Response(`${/c=(__politepop_cb_\w+)/.exec(url)[1]}({"result":"success","msg":"ok"})`);
  const entry = await tryProvider({ provider: 'mailchimp', address: 'https://ada.us8.list-manage.com/subscribe/post?u=U&id=I', email: 'd@example.com', fetchImpl });
  assert.deepEqual([entry.ok, entry.transport, entry.readableInBrowser], [true, 'jsonp', true]);
});

test('--dry sends nothing; a wrong provider name is refused', async () => {
  const fetchImpl = () => assert.fail('a dry run must not send');
  const entry = await tryProvider({ provider: 'kit', address: KIT, dry: true, fetchImpl });
  assert.equal(entry.shape.url, KIT);
  await assert.rejects(tryProvider({ provider: 'mailchimp', address: KIT, email: 'd@example.com', fetchImpl }), /kit form, not mailchimp/);
});

test('a refused answer never passes: a 404 to a blind post, a preflight answered 405', async () => {
  const notFound = async () => new Response('Not found', { status: 404 });
  const a = await tryProvider({ provider: 'buttondown', address: 'https://buttondown.com/no-such-user', email: 'd@example.com', fetchImpl: notFound });
  assert.equal(a.ok, false);
  const refusesPreflight = async (url, init) => new Response(init.method === 'OPTIONS' ? null : '{"status":"success"}', { status: init.method === 'OPTIONS' ? 405 : 200, headers: { 'access-control-allow-origin': '*' } });
  const b = await tryProvider({ provider: 'kit', address: KIT, email: 'd@example.com', fetchImpl: refusesPreflight });
  assert.deepEqual([b.ok, b.readableInBrowser], [false, false]);
});

test('the test email never reaches the recorded entry', async () => {
  const fetchImpl = async url => new Response(`${/c=(__politepop_cb_\w+)/.exec(url)[1]}({"result":"error","msg":"david.private@example.com is already subscribed"})`);
  const entry = await tryProvider({ provider: 'mailchimp', address: 'https://ada.us8.list-manage.com/subscribe/post?u=U&id=I', email: 'david.private@example.com', fetchImpl });
  assert.doesNotMatch(JSON.stringify(entry), /david\.private/);
});

test('the test email is hidden before an answer is cut short, so a cut never leaves part of it (Ghost\'s inbox links)', async () => {
  const email = 'david.private@example.com';
  const body = `{"inboxLinks":{"desktop":"${'x'.repeat(220)}https://mail.google.com/mail/u/0/?authuser=${encodeURIComponent(email)}"}}`;
  const fetchImpl = async url => new Response(url.endsWith('integrity-token/') ? 'tok' : body, { status: url.endsWith('integrity-token/') ? 200 : 201, headers: { 'access-control-allow-origin': '*' } });
  const entry = await tryProvider({ provider: 'ghost', address: 'https://ada.ghost.io/members/api/', email, fetchImpl });
  assert.doesNotMatch(JSON.stringify(entry), /david\.pri/);
});

test('recordFact keeps other providers and sorts the file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pp-facts-'));
  try {
    const path = join(dir, 'facts.json');
    writeFileSync(path, '{"mailchimp":{"provider":"mailchimp"}}');
    recordFact({ provider: 'kit', ok: true }, path);
    assert.deepEqual(Object.keys(JSON.parse(readFileSync(path, 'utf8'))), ['kit', 'mailchimp']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
