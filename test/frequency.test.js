import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrequency } from '../src/core/frequency.js';
import { WAIT_DAYS, DEFAULTS } from '../src/core/config.js';
import { memoryStorage } from './helpers/dom.js';

const DAY = 864e5;
const WAITING = { waitDays: WAIT_DAYS, marks: DEFAULTS.subscriberMarks };
function clock(start = Date.UTC(2027, 0, 10)) {
  const c = { t: start, now: () => c.t, days: n => { c.t += n * DAY; } };
  return c;
}

test('shown waits 3 days, dismissed 14, and a signup is never asked again', () => {
  const c = clock();
  const storage = memoryStorage();
  const shown = createFrequency({ ...WAITING, storage, now: c.now });
  shown.record('shown');
  c.days(2.9);
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().ok, false);
  c.days(0.2);
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().ok, true, 'a notice that left by itself asks again after 3 days');

  createFrequency({ ...WAITING, storage, now: c.now }).record('dismissed');
  c.days(13);
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().reason, 'dismissed');
  c.days(1.1);
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().ok, true);

  createFrequency({ ...WAITING, storage, now: c.now }).record('signedUp');
  c.days(3650);
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().reason, 'signedUp');
});

test('a visitor who saw the v1 pop yesterday is not asked by v2 today, and v2 keeps v1 quiet', () => {
  const c = clock();
  const storage = memoryStorage({ POLITE_POP_LAST_SEEN_DATE: String(c.t - DAY) });
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().reason, 'shown');
  c.days(5);
  const f = createFrequency({ ...WAITING, storage, now: c.now });
  f.record('shown');
  assert.equal(storage.getItem('POLITE_POP_LAST_SEEN_DATE'), String(c.t));
});

test('blocked storage never throws and memory still stops a second ask', () => {
  const throwing = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('SecurityError'); }, removeItem() { throw new Error('SecurityError'); } };
  const f = createFrequency({ ...WAITING, storage: throwing });
  assert.equal(f.check().ok, true);
  f.record('dismissed');
  assert.equal(f.check().reason, 'dismissed');
  f.reset();
});

test('a reader who arrives from the newsletter counts as signed up, but a utm_medium mark alone does not', () => {
  for (const search of ['?ck_subscriber_id=123', '?mc_eid=abc&utm_medium=email']) {
    const storage = memoryStorage();
    createFrequency({ ...WAITING, storage, search });
    assert.equal(createFrequency({ ...WAITING, storage }).check().reason, 'signedUp', search);
  }
  for (const search of ['?utm_source=kit&utm_medium=email', '?utm_medium=newsletter', '?utm_medium=social']) {
    const storage = memoryStorage();
    createFrequency({ ...WAITING, storage, search });
    assert.equal(createFrequency({ ...WAITING, storage }).check().ok, true, `${search} is someone else's newsletter as often as yours`);
  }
});

test('a stored time in the future is treated as now, so a jumped clock cannot block for years', () => {
  const c = clock();
  const storage = memoryStorage({ politepop: JSON.stringify({ dismissed: c.t + 400 * DAY }) });
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().reason, 'dismissed');
  c.days(14.1);
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().ok, true);
});

test('writers with their own key on one site do not share the v1 key', () => {
  const storage = memoryStorage();
  createFrequency({ ...WAITING, storage, key: 'writer-a' }).record('shown');
  assert.equal(createFrequency({ ...WAITING, storage, key: 'writer-b' }).check().ok, true);
});

test('a reader who opened the link is not asked again for 60 days', () => {
  const c = clock();
  const storage = memoryStorage();
  createFrequency({ ...WAITING, storage, now: c.now }).record('opened');
  c.days(59);
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().reason, 'opened');
  c.days(1.1);
  assert.equal(createFrequency({ ...WAITING, storage, now: c.now }).check().ok, true);
});
