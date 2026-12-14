import test from 'node:test';
import assert from 'node:assert/strict';
import { EXTRA_POLITE, extraPolite } from '../site/shared/extra-polite.js';
import { FREQUENCY } from '../src/core/frequency.js';
import { NOTICE } from '../src/targets/notice.js';
import { reading } from '../src/triggers/index.js';
import { normalize } from '../src/core/config.js';

const required = Object.fromEntries(
  reading({}).evaluate({ engagedSeconds: 0, readPct: 0, depthPct: 0, paused: false }).parts.map(part => [part.id, part.required]),
);

const DEFAULTS = {
  'asks.0.when.reading.seconds': required.time,
  'asks.0.when.reading.read': required.read,
  'asks.0.show.notice.peek': NOTICE.peek,
  'asks.0.when': normalize({}).asks[0].when,
  'frequency.afterShown': FREQUENCY.afterShown,
  'frequency.afterDismissed': FREQUENCY.afterDismissed,
};

test('the library defaults never carry the tag, and every rule has a default to compare with', () => {
  for (const rule of EXTRA_POLITE) {
    const path = rule.path.replace('*', '0');
    assert.ok(path in DEFAULTS, `no library default known for ${rule.path}`);
    assert.equal(extraPolite(path, DEFAULTS[path]), false, `${path} is tagged at its default ${JSON.stringify(DEFAULTS[path])}`);
  }
});

test('the tag appears exactly at each line, not one step before', () => {
  const lines = [
    ['asks.0.when.reading.seconds', 29, 30],
    ['asks.0.when.reading.read', 64, 65],
    ['frequency.afterShown', 6, 7],
    ['frequency.afterDismissed', 29, 30],
  ];
  for (const [path, below, at] of lines) {
    assert.equal(extraPolite(path, below), false, `${path} at ${below}`);
    assert.equal(extraPolite(path, at), true, `${path} at ${at}`);
  }
});

test('a value that arrives as text from a form field is judged by its number', () => {
  assert.equal(extraPolite('asks.0.when.reading.seconds', '45'), true);
  assert.equal(extraPolite('asks.0.when.reading.seconds', ''), false);
  assert.equal(extraPolite('asks.0.when.reading.read', null), false);
});

test('"never" is the politest wait after a notice and after a no, and means nothing for seconds', () => {
  assert.equal(extraPolite('frequency.afterDismissed', 'never'), true);
  assert.equal(extraPolite('frequency.afterShown', 'never'), true);
  assert.equal(extraPolite('asks.0.when.reading.seconds', 'never'), false);
});

test('peek first counts only when the switch is really on', () => {
  assert.equal(extraPolite('asks.0.show.notice.peek', true), true);
  for (const value of [false, 'false', 'true', 1, undefined]) {
    assert.equal(extraPolite('asks.0.show.notice.peek', value), false, String(value));
  }
});

test('an extra requirement on top of reading earns the tag; the shorthand, a lone trigger and an empty list do not', () => {
  assert.equal(extraPolite('asks.0.when', { all: [{ reading: {} }, { reached: '#comments' }] }), true);
  const plain = ['reading', { reading: {} }, [{ reading: {} }, { leaving: {} }], { all: [] }, { all: [{ reading: {} }] }, null];
  for (const when of plain) assert.equal(extraPolite('asks.0.when', when), false, JSON.stringify(when));
});

test('a star stands for exactly one ask number', () => {
  assert.equal(extraPolite('asks.0.when.reading.seconds', 45), true);
  assert.equal(extraPolite('asks.12.when.reading.seconds', 45), true);
  const wrong = [
    'asks.when.reading.seconds',
    'asks.0.1.when.reading.seconds',
    'asks.x.when.reading.seconds',
    'asks.0.when.reading.secondsAgo',
    'frequency.afterShown.days',
    'colors.accent',
  ];
  for (const path of wrong) assert.equal(extraPolite(path, 45), false, path);
});
