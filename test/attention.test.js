// Each test names a reading rule and fails if the engine counts a timer or a skim instead of a reader.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAttention, ATTENTION } from '../src/core/attention.js';
import { reading, READING } from '../src/triggers/index.js';

const wants = s => reading().evaluate(s);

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

const scrollBy = (engine, p, px) => { p.scrollY += px; engine.input('scroll'); };

test('a tab left open with no input earns nothing, on a long post or a short one', () => {
  for (const contentHeight of [4800, 500]) {
    const { p, env } = page({ contentHeight });
    const engine = createAttention(env);
    const s = run(engine, p, 600);
    assert.equal(s.engagedSeconds, 0, `a ${contentHeight} px post`);
    assert.equal(wants(s).earned, false);
  }
});

test('nothing counts before the first scroll: a minute of mouse moves over the top of a long post earns nothing', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  const s = run(engine, p, 60, () => engine.input('move'));
  assert.equal(s.engagedSeconds, 0);
  assert.equal(s.slices.some(Boolean), false, 'the header and first screen are not marked read');
});

test('a scroll then a long stop earns one stretch of reading, capped, and the next scroll earns the next', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  scrollBy(engine, p, 120);
  const s = run(engine, p, 60, () => engine.input('move'));
  assert.equal(s.engagedSeconds, ATTENTION.secondsPerScroll);
  scrollBy(engine, p, 120);
  const walkedAway = run(engine, p, 600);
  assert.equal(walkedAway.engagedSeconds, 2 * ATTENTION.secondsPerScroll);
  assert.equal(walkedAway.paused, false, 'someone who walked away is never "paused"');
});

test('flinging through the post earns nothing: a three-screen fling every two seconds reaches the bottom with no reading time', () => {
  const { p, env } = page({ contentHeight: 30000 });
  const engine = createAttention(env);
  const s = run(engine, p, 30, sec => { if (sec % 2 === 0.25 || sec % 2 === 0.5) scrollBy(engine, p, 1.5 * p.vh); });
  assert.equal(s.depthPct, 100);
  assert.equal(s.engagedSeconds, 0);
  assert.equal(s.readPct, 0);
});

test('a fling earns nothing, and the part it lands on earns time only after a real stop', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  run(engine, p, 0.5, sec => { p.scrollY = Math.min(4200, sec * 8400); engine.input('scroll'); });
  assert.equal(engine.state().engagedSeconds, 0, 'the fling itself');
  assert.equal(engine.state().skimming, true, 'a fling reads as skimming');
  assert.equal(run(engine, p, 1.5, () => engine.input('move')).engagedSeconds, 0, 'a glance after landing');
  const s = run(engine, p, 30, () => engine.input('move'));
  assert.equal(s.skimming, false, 'a real stop is no longer skimming');
  assert.equal(s.engagedSeconds, ATTENTION.secondsPerScroll);
  assert.deepEqual(s.slices, [false, false, false, false, false, false, false, false, true, true], 'only the last screen is read');
  assert.equal(wants(s).earned, false);
});

// scroll by px on every 250 ms tick for the given seconds, reporting reading time at the end of each second
function scrollSteadily(engine, p, seconds, pxPerTick) {
  const each = [];
  for (let s = 0; s < seconds; s++) each.push(run(engine, p, 1, () => scrollBy(engine, p, pxPerTick)).engagedSeconds);
  return each;
}

test('scrolling at reading speed counts the whole time, tick by tick, with no per-scroll cap', () => {
  const { p, env } = page({ contentHeight: 40000 });
  const engine = createAttention(env);
  const hold = ATTENTION.holdSeconds;
  const each = scrollSteadily(engine, p, 30, 30);
  const gains = each.map((total, i) => total - (each[i - 1] ?? 0));
  assert.deepEqual(gains, [1 - hold, ...new Array(29).fill(1)], 'each second of slow scrolling lands half a second after it is read');
  assert.equal(run(engine, p, hold, () => scrollBy(engine, p, 30)).engagedSeconds, 30, 'all 30 s of slow scrolling count, well past the per-scroll cap');

  const wheel = page();
  const notched = createAttention(wheel.env);
  const s = run(notched, wheel.p, 20 + hold, sec => { if (sec % 1 === 0.25) scrollBy(notched, wheel.p, 100); });
  assert.equal(s.engagedSeconds, 20, 'a wheel notch every second counts every second between notches');
});

test('reading at up to two screens a second counts the whole time; a fling faster than that earns nothing', () => {
  const steady = (pxPerTick, vh = 800) => {
    const { p, env } = page({ vh, contentHeight: 400000 });
    const engine = createAttention(env);
    return scrollSteadily(engine, p, 20, pxPerTick).at(-1);
  };
  const landed = 20 - ATTENTION.holdSeconds;
  assert.equal(steady(30), landed, 'a slow reader');
  assert.equal(steady(200), landed, 'a fast reader at one screen a second');
  assert.equal(steady(400), landed, 'two screens a second is still reading');
  assert.equal(steady(600), 0, 'three screens a second is a fling');
  assert.equal(steady(1000), 0, 'five screens a second is a fling');
  assert.ok(steady(500) <= 0.25, `two and a half screens a second kept ${steady(500)} s, more than its first tick`);
  assert.equal(steady(150, 800), landed, '600 px a second on an 800 px screen is reading');
  assert.equal(steady(150, 200), 0, '600 px a second on a 200 px screen is a fling');
});

test('a slow scroll through the whole post reads every part and is asked at the 20 s line, once the scroll settles', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  const s = run(engine, p, 20, () => scrollBy(engine, p, 4200 / 80));
  assert.equal(s.depthPct, 100);
  assert.equal(READING.seconds, 20);
  assert.equal(wants(s).earned, false, 'the last half second is still on hold');
  const settled = run(engine, p, 0.75);
  assert.ok(settled.engagedSeconds >= 20, `only ${settled.engagedSeconds} s of the 20 s scroll landed`);
  assert.deepEqual(settled.slices, new Array(10).fill(true), 'every part that passed on screen is read');
  assert.equal(wants(settled).polite, true, 'asked once the scroll settles');
});

test('a reader who mixes slow scrolling, a fling and stops earns the slow scrolling and the stops, not the fling', () => {
  const { p, env } = page({ contentHeight: 40000 });
  const engine = createAttention(env);
  const hold = ATTENTION.holdSeconds;
  const slow = scrollSteadily(engine, p, 10, 30).at(-1);
  assert.equal(slow, 10 - hold, 'slow scrolling lands as it goes');
  run(engine, p, 0.5, () => scrollBy(engine, p, 1.5 * p.vh));
  const glanced = run(engine, p, 1.5).engagedSeconds;
  assert.ok(glanced - slow <= 0.25, `the fling and the glance after it added ${glanced - slow} s, more than the last slow tick before it`);
  run(engine, p, 3.5);
  const after = scrollSteadily(engine, p, 10, 30).at(-1);
  assert.equal(after, glanced + 5 + (10 - hold), 'the five second stop after the fling and the next slow scrolling count in full');
  const sat = run(engine, p, 60, () => engine.input('move')).engagedSeconds - (after + hold);
  assert.ok(sat > ATTENTION.secondsPerScroll - 0.5 && sat <= ATTENTION.secondsPerScroll, `sitting still on one screen then earned ${sat} s, the rest of one capped stretch`);
});

test('a reader taking small steps is asked at the reading time line, near the top of a long post', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  const stops = [];
  for (let i = 0; i < 2; i++) {
    scrollBy(engine, p, 60);
    stops.push(run(engine, p, 12));
  }
  assert.deepEqual(stops.map(s => s.engagedSeconds), [10, 20]);
  assert.deepEqual(stops.map(s => wants(s).earned), [false, true]);
  assert.ok(stops[1].depthPct < 20, `depth ${stops[1].depthPct}`);
  scrollBy(engine, p, 60);
  assert.equal(wants(engine.state()).polite, false, 'mid-scroll: not polite');
  assert.equal(wants(run(engine, p, 0.75)).polite, true, 'polite once the scroll settles');
});

test('a hidden tab earns nothing, and coming back does not bank the gap', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  scrollBy(engine, p, 60);
  run(engine, p, 3);
  p.visible = false;
  engine.tick();
  p.t += 600000;
  p.visible = true;
  engine.input('move');
  engine.tick();
  assert.ok(engine.state().engagedSeconds <= 3.01, `engaged ${engine.state().engagedSeconds}`);
});

test('a throttled or sleeping timer cannot bank a long gap', () => {
  const { p, env } = page();
  const engine = createAttention(env);
  scrollBy(engine, p, 60);
  run(engine, p, 3);
  p.t += 20000;            // one tick arrives 20 s late
  engine.tick();
  assert.ok(engine.state().engagedSeconds <= 4.01, `engaged ${engine.state().engagedSeconds}`);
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

test('a post that fits on the screen has nothing to scroll, so it counts from the first sign of life', () => {
  const { p, env } = page({ contentHeight: 500 });
  const engine = createAttention(env);
  assert.equal(run(engine, p, 10).engagedSeconds, 0, 'nothing before the reader does anything');
  const s = run(engine, p, 30 + ATTENTION.holdSeconds, () => engine.input('move'));
  assert.equal(s.engagedSeconds, 30, 'every second from the first sign of life, half a second after it is read');
  assert.equal(s.readPct, 100);
  assert.equal(wants(s).earned, true);
});
