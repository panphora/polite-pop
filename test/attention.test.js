// Each test names a reading rule from design.md and fails if the engine counts a timer instead of a reader.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAttention } from '../src/core/attention.js';
import { reading } from '../src/triggers/index.js';

const readingTrigger = options => s => reading(options).evaluate(s);

// A scripted page: 800 px viewport, a 4800 px article starting at y=200 (six screens of writing).
function page(overrides = {}) {
  const p = { t: 0, visible: true, scrollY: 0, busy: false, vh: 800, contentTop: 200, contentHeight: 4800, ...overrides };
  const env = {
    now: () => p.t,
    visible: () => p.visible,
    viewport: () => ({ top: p.scrollY, height: p.vh }),
    content: () => ({ top: p.contentTop, height: p.contentHeight }),
    busy: () => p.busy,
  };
  return { p, env };
}

// advance the clock in 250 ms ticks, calling step(seconds) before each tick
function run(engine, p, seconds, step = () => {}, tickMs = 250) {
  const end = p.t + seconds * 1000;
  while (p.t < end) { p.t += tickMs; step((p.t) / 1000); engine.tick(); }
  return engine.state();
}

const wants = readingTrigger({ seconds: 20, read: 50 });

test('a tab left open with no input earns only the initial grace', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  const s = run(engine, p, 600);
  assert.ok(s.engagedSeconds <= 5.01, `engaged ${s.engagedSeconds}`);
  assert.equal(wants(s).earned, false);
  assert.equal(wants(s).polite, false);
});

test('the same scenario DOES fire with a plain timer (so the test above can fail)', () => {
  const { p, env } = page({ contentHeight: 600 });
  const engine = createAttention(env, { initialGrace: Infinity, idleAfter: Infinity });
  const s = run(engine, p, 600);
  assert.ok(s.engagedSeconds > 590);
  assert.equal(wants(s).earned, true);
});

test('a hidden tab earns nothing, and coming back does not bank the gap', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  engine.input('scroll');
  run(engine, p, 2);
  p.visible = false;
  engine.tick();
  p.t += 600000;
  p.visible = true;
  engine.input('move');
  engine.tick();
  assert.ok(engine.state().engagedSeconds <= 2.01, `engaged ${engine.state().engagedSeconds}`);
});

test('one scroll then walking away stops the clock after idleAfter, and is never "paused"', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  engine.input('scroll');
  const s = run(engine, p, 600);
  assert.ok(s.engagedSeconds <= 30.3, `engaged ${s.engagedSeconds}`);
  assert.equal(s.paused, false);
  assert.equal(wants(s).polite, false);
});

test('a fling to the bottom reaches 100% depth but reads almost nothing', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  // 4200 px in 2 seconds, then sit at the bottom moving the mouse for 30 s
  run(engine, p, 2, sec => { p.scrollY = Math.min(4200, sec * 2100); engine.input('scroll'); });
  const s = run(engine, p, 30, () => engine.input('move'));
  assert.equal(s.depthPct, 100);
  assert.ok(s.readPct <= 20, `read ${s.readPct}`);
  assert.equal(wants(s).earned, false, 'v2 read requirement is not earned');
  assert.equal(readingTrigger({ seconds: 20, read: 0, depth: 50 })(s).earned, true, 'v1 style depth would have fired');
});

test('an honest reader earns it, and it is polite only once they pause', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  // one 400 px scroll step every 5 seconds for 50 seconds: half a screen at a time
  let lastStep = -1;
  const s = run(engine, p, 50, sec => {
    const step = Math.floor(sec / 5);
    if (step !== lastStep) { lastStep = step; p.scrollY = step * 400; engine.input('scroll'); }
  });
  assert.ok(s.engagedSeconds >= 49, `engaged ${s.engagedSeconds}`);
  assert.ok(s.readPct >= 50, `read ${s.readPct}`);
  assert.equal(wants(s).earned, true);
  // mid-scroll: not polite
  engine.input('scroll');
  assert.equal(wants(engine.state()).polite, false);
  // 0.75 s after the scroll stops: polite
  const settled = run(engine, p, 0.75);
  assert.equal(wants(settled).polite, true);
});

test('a throttled or sleeping timer cannot bank a long gap', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  engine.input('move');
  p.t += 20000;            // one tick arrives 20 s late
  engine.tick();
  assert.ok(engine.state().engagedSeconds <= 1.01);
});

test('typing in a field or an open dialog blocks "paused"', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  engine.input('key');
  run(engine, p, 2);
  assert.equal(engine.state().paused, true);
  p.busy = true;
  assert.equal(engine.state().paused, false);
});

test('a post shorter than the screen is read at once, so only the time gate matters', () => {
  const { p, env } = page({ contentHeight: 500 });
  const engine = createAttention(env);
  const s = run(engine, p, 10, () => engine.input('move'));
  assert.equal(s.readPct, 100);
  assert.equal(wants(s).earned, false, '10 s engaged is under the 20 s requirement');
});
