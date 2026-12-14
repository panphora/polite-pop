import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeWindow } from './helpers/dom.js';
import { SETTINGS, shouldMeasure, startAnalytics } from '../site/shared/analytics.js';
import { findPages, readRedirects, LEGACY } from '../scripts/check-site.mjs';

const root = new URL('..', import.meta.url).pathname;
const KEY = 'phc_testProjectKey123';
const open = (url, setup = () => {}) => {
  const win = makeWindow({ url });
  setup(win);
  return win;
};
const loaded = win => [...win.document.querySelectorAll('script[src]')].map(tag => tag.src);
const TAG = /<script type="module" src="\/site\/shared\/analytics\.js"><\/script>/g;

test('on politepop.com it loads PostHog once, from PostHog, keeping nothing in the browser and no form values', () => {
  const win = open('https://politepop.com/docs/');
  assert.equal(startAnalytics(win, { key: KEY }), true);
  assert.deepEqual(loaded(win), ['https://us-assets.i.posthog.com/static/array.js']);
  assert.deepEqual(win.posthog._i, [[KEY, SETTINGS, 'posthog']]);
  assert.equal(SETTINGS.persistence, 'memory');
  assert.equal(SETTINGS.disable_session_recording, true);
  assert.deepEqual(SETTINGS.autocapture.dom_event_allowlist, ['click']);
  assert.ok(SETTINGS.autocapture.element_allowlist.every(tag => ['a', 'button'].includes(tag)), 'no form fields');
  assert.equal(win.document.cookie, '');
  assert.equal(win.localStorage.length, 0);
});

test('page addresses reach PostHog without the configurator setup after #', () => {
  const event = SETTINGS.before_send({ event: '$pageview', properties: { $current_url: 'https://politepop.com/configurator/#c=eyJzaWdudXAiOiJ4In0', $session_entry_url: 'https://politepop.com/configurator/#c=x', $pathname: '/configurator/' } });
  assert.equal(event.properties.$current_url, 'https://politepop.com/configurator/');
  assert.equal(event.properties.$session_entry_url, 'https://politepop.com/configurator/');
  assert.equal(event.properties.$pathname, '/configurator/');
});

test('without a real project key nothing loads', () => {
  for (const key of ['{{fact.posthogKey}}', '', 'phc_']) {
    const win = open('https://politepop.com/');
    assert.equal(startAnalytics(win, { key }), false, key);
    assert.deepEqual(loaded(win), []);
    assert.equal(win.posthog, undefined);
  }
});

test('the configurator in embed mode, a framed page, other hosts and readers who opt out are never measured', () => {
  const cases = [
    ['https://politepop.com/configurator/?embed=1&origin=https%3A%2F%2Fapp.example.com', () => {}],
    ['https://politepop.com/configurator/', win => Object.defineProperty(win, 'parent', { get: () => ({}), configurable: true })],
    ['https://cdn.politepop.com/docs/', () => {}],
    ['https://abc.polite-pop.pages.dev/', () => {}],
    ['http://localhost:8000/', () => {}],
    ['https://politepop.com/', win => Object.defineProperty(win.navigator, 'globalPrivacyControl', { value: true, configurable: true })],
    ['https://politepop.com/', win => Object.defineProperty(win.navigator, 'doNotTrack', { value: '1', configurable: true })],
  ];
  for (const [url, setup] of cases) {
    const win = open(url, setup);
    assert.equal(shouldMeasure(win, KEY), false, url);
    assert.equal(startAnalytics(win, { key: KEY }), false, url);
    assert.deepEqual(loaded(win), [], url);
  }
  assert.equal(shouldMeasure(open('https://politepop.com/configurator/'), KEY), true, 'the same page on its own is measured');
});

test('every page a person opens loads the analytics script once, and the sandboxed frames never do', () => {
  const redirected = new Set(readRedirects(root).rules.map(rule => rule.from));
  const files = findPages(root).filter(path => !redirected.has(path) && !LEGACY.includes(path)).map(path => join(path.slice(1), 'index.html'));
  files.push('404.html');
  assert.ok(files.length >= 30, String(files.length));
  const count = file => (readFileSync(join(root, file), 'utf8').match(TAG) || []).length;
  for (const file of files) assert.equal(count(file), 1, file);
  for (const file of ['configurator/preview.html', 'configurator/import-v1.html']) assert.equal(count(file), 0, file);
});
