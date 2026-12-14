import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize, problems } from '../src/core/config.js';
import { parsePlug } from '../src/core/registry.js';
import { pageAllowed } from '../src/core/page.js';
import { sanitize, safeUrl } from '../src/core/sanitize.js';
import { makeWindow } from './helpers/dom.js';

test('with no signup and no open, the ask has no action', () => {
  assert.equal(normalize({}).asks[0].open, null);
});

test('a plug is a name or an object with exactly one key', () => {
  assert.deepEqual(parsePlug('signup'), { name: 'signup', options: {} });
  assert.deepEqual(parsePlug({ link: { url: 'u' } }), { name: 'link', options: { url: 'u' } });
  assert.equal(parsePlug([{ reading: {} }]).name, 'any');
  assert.throws(() => parsePlug({ link: {}, element: {} }), /one key/);
});

test('page rules match paths with and without a trailing slash', () => {
  const rules = { include: ['/blog/*'], exclude: ['/blog/checkout'] };
  assert.equal(pageAllowed('/blog/post', rules), true);
  assert.equal(pageAllowed('/blog/post/', rules), true);
  assert.equal(pageAllowed('/blog/checkout/', rules), false);
  assert.equal(pageAllowed('/about/', rules), false);
  assert.equal(pageAllowed('/', { include: ['/**'], exclude: [] }), true);
});

test('a page rule written as a full address or without a leading slash still matches', () => {
  assert.equal(pageAllowed('/blog/post/', { include: ['https://example.com/blog/**'], exclude: [] }), true);
  assert.equal(pageAllowed('/blog/post/', { include: ['blog/**'], exclude: [] }), true);
  assert.equal(pageAllowed('/checkout/pay', { include: ['/**'], exclude: ['https://example.com/checkout/**'] }), false);
  assert.equal(pageAllowed('/blogs/x/', { include: ['blog/**'], exclude: [] }), false, 'a missing slash does not turn /blog into a prefix');
});

test('a trailing slash never matters, so /checkout/** excludes the page itself', () => {
  const rules = { include: ['/**'], exclude: ['/checkout/**'] };
  assert.equal(pageAllowed('/checkout/', rules), false);
  assert.equal(pageAllowed('/checkout', rules), false);
  assert.equal(pageAllowed('/checkout/pay', rules), false);
  assert.equal(pageAllowed('/checkouts', rules), true);
});

test('notice html keeps simple formatting and drops script, handlers and javascript links', () => {
  const win = makeWindow();
  const box = win.document.createElement('div');
  box.append(sanitize(win.document, '<p onclick="x()">Hi <b>there</b> <a href="javascript:alert(1)">bad</a> <a href="https://a.b/">ok</a></p><script>alert(1)</script><img src=x onerror="alert(1)"><div>kept <i>text</i></div><iframe src="https://e.vil"></iframe>'));
  assert.equal(box.innerHTML, '<p>Hi <b>there</b> <a rel="noopener">bad</a> <a href="https://a.b/" rel="noopener">ok</a></p><img src="x">kept <i>text</i>');
});

test('a javascript: address hidden behind a space, tab, newline or control character is still refused', () => {
  for (const url of [' javascript:alert(1)', 'java\tscript:alert(1)', 'java\nscript:alert(1)', '\u0001javascript:alert(1)']) assert.equal(safeUrl(url), false, JSON.stringify(url));
  assert.equal(safeUrl('/guide/'), true);
});

test('the two-line config becomes the main ask, which opens the signup', () => {
  const c = normalize({ signup: 'https://app.kit.com/forms/1/subscriptions', character: 'cat' });
  assert.deepEqual(c.signup, { form: 'https://app.kit.com/forms/1/subscriptions' });
  assert.deepEqual(c.asks, [{ id: 'main', when: 'reading', show: 'notice', open: 'signup', notice: {} }]);
});

test('named asks inherit the top-level ask and override only what they set', () => {
  const c = normalize({
    text: 'Top', yes: 'Sure', notice: { side: 'right', peek: true }, when: { reading: { seconds: 30 } },
    asks: { exit: { when: 'leaving', html: '<b>Bye</b>', notice: { peek: false } }, offer: { show: { element: '#box' }, open: false } },
  });
  assert.deepEqual(c.asks.map(a => a.id), ['main', 'exit', 'offer']);
  const [main, exit, offer] = c.asks;
  assert.deepEqual(main.notice, { side: 'right', peek: true, text: 'Top', yes: 'Sure' });
  assert.deepEqual(exit.notice, { side: 'right', peek: false, html: '<b>Bye</b>', yes: 'Sure' }, 'own html replaces inherited text');
  assert.equal(exit.when, 'leaving');
  assert.deepEqual(offer.when, { reading: { seconds: 30 } });
  assert.equal(offer.open, null, 'open: false means no yes button');
  assert.equal('text' in c, false);
});

test('asks.main: false leaves only the named asks', () => {
  const c = normalize({ text: 'T', asks: { main: false, exit: { when: 'leaving' } } });
  assert.deepEqual(c.asks.map(a => [a.id, a.notice.text]), [['exit', 'T']]);
});

test('mistakes are named: a v1 setting, a typo, an asks array and an unknown ask key', () => {
  assert.deepEqual(problems({ signup: 'x', waitDays: false }), []);
  const found = problems({ politePopHtml: 'x', charcter: 'cat', asks: { exit: { wen: 'leaving' } } });
  assert.match(found[0], /Polite Pop 1 setting/);
  assert.match(found[1], /unknown setting "charcter"/);
  assert.match(found[2], /asks\.exit\.wen/);
  assert.match(problems({ asks: [{}] })[0], /object of named asks/);
});
