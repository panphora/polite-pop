export const ATTENTION = {
  idleAfter: 30,
  initialGrace: 5,
  slices: 10,
  secondsPerScreen: 1,
  settle: 0.7,
  presentWithin: 8,
  maxStep: 1,
  skimBelow: 2,
  secondsPerScroll: 10,
  readingPace: 2,
  holdSeconds: 0.5,
};

export function createAttention(env, options = {}) {
  const o = { ...ATTENTION, ...options };
  const dwell = new Array(o.slices).fill(0);
  const t0 = env.now();
  let last = t0;
  let lastInput = null;
  let lastScroll = null;
  let wasVisible = env.visible();
  let engaged = 0;
  let depth = 0;
  let still = 0;
  let recent = [];
  let pending = [];
  let lastSkim = -Infinity;
  let lastTop = env.viewport().top - env.content().top;
  let moves = [];

  const present = now => {
    if (!env.visible()) return false;
    if (lastInput === null) return (now - t0) / 1000 <= o.initialGrace;
    return (now - lastInput) / 1000 <= o.idleAfter;
  };

  const geometry = () => {
    const v = env.viewport();
    const c = env.content();
    const height = Math.max(1, c.height);
    return { v, c: { top: c.top, height }, sliceH: height / o.slices };
  };

  const needed = () => {
    const { v, sliceH } = geometry();
    return Math.max(0.3, (sliceH / Math.max(1, v.height)) * o.secondsPerScreen);
  };

  const wholeOnScreen = (v, c) => c.top >= v.top && c.top + c.height <= v.top + v.height;

  function travel(now, v, c) {
    const top = v.top - c.top;
    const moved = Math.abs(top - lastTop);
    lastTop = top;
    moves = moves.filter(move => now - move.at < 1000);
    if (moved) moves.push({ at: now, moved });
    const skimming = moves.reduce((sum, move) => sum + move.moved, 0) / v.height > o.readingPace;
    return { moved: moved > 0, skimming };
  }

  function readingSeconds(now, dt, v, c, { moved, skimming }) {
    if (wholeOnScreen(v, c)) return lastInput === null ? 0 : dt;
    if (lastScroll === null) return 0;
    if (moved) still = 0;
    if (moved && skimming) {
      takeBack();
      lastSkim = now;
      return 0;
    }
    const seconds = Math.min(dt, o.secondsPerScroll - still);
    still += seconds;
    return seconds;
  }

  const inView = (v, c, sliceH) => Array.from({ length: o.slices }, (_, i) => {
    const top = c.top + i * sliceH;
    const overlap = Math.min(top + sliceH, v.top + v.height) - Math.max(top, v.top);
    return overlap / Math.min(sliceH, v.height) >= 0.5;
  });

  function add(seconds, seen, sign = 1) {
    engaged += sign * seconds;
    seen.forEach((shown, i) => {
      if (shown) dwell[i] += sign * seconds;
    });
  }

  function takeBack() {
    recent.forEach(({ seconds, seen }) => add(seconds, seen, -1));
    recent = [];
    pending = [];
  }

  function credit(now, seconds, seen) {
    recent = recent.filter(entry => now - entry.at < o.holdSeconds * 1000);
    const afterSkim = now - lastSkim < o.skimBelow * 1000;
    if (seconds > 0) (afterSkim ? pending : recent).push({ at: now, seconds, seen });
    if (seconds > 0 && !afterSkim) add(seconds, seen);
    if (!afterSkim && pending.length) {
      pending.forEach(entry => add(entry.seconds, entry.seen));
      pending = [];
    }
  }

  function tick() {
    const now = env.now();
    const visible = env.visible();
    let dt = (now - last) / 1000;
    last = now;
    if (!visible || !wasVisible) dt = 0;
    wasVisible = visible;
    dt = Math.min(Math.max(dt, 0), o.maxStep);

    const { v, c, sliceH } = geometry();
    const reached = (v.top + v.height - c.top) / c.height;
    depth = Math.max(depth, Math.min(1, Math.max(0, reached)));

    const pace = travel(now, v, c);
    const seconds = dt > 0 && present(now) ? readingSeconds(now, dt, v, c, pace) : 0;
    credit(now, seconds, seconds > 0 ? inView(v, c, sliceH) : []);
    return state();
  }

  function state() {
    const now = env.now();
    const need = needed();
    const slices = dwell.map(d => d >= need);
    const sinceInput = lastInput === null ? Infinity : (now - lastInput) / 1000;
    const sinceScroll = lastScroll === null ? Infinity : (now - lastScroll) / 1000;
    return {
      engagedSeconds: engaged,
      depthPct: Math.round(depth * 100),
      readPct: Math.round((slices.filter(Boolean).length / o.slices) * 100),
      slices,
      present: present(now),
      paused: env.visible() && sinceInput <= o.presentWithin && sinceScroll >= o.settle && !env.busy(),
      skimming: (now - lastSkim) / 1000 < o.skimBelow,
    };
  }

  function input(kind) {
    lastInput = env.now();
    if (kind === 'scroll') lastScroll = lastInput;
  }

  return { tick, state, input, options: o };
}
