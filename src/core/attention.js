export const ATTENTION = {
  idleAfter: 30,
  initialGrace: 5,
  slices: 10,
  secondsPerScreen: 4,
  settle: 0.7,
  presentWithin: 8,
  maxStep: 1,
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

    if (dt > 0 && present(now)) {
      engaged += dt;
      for (let i = 0; i < o.slices; i++) {
        const top = c.top + i * sliceH;
        const overlap = Math.min(top + sliceH, v.top + v.height) - Math.max(top, v.top);
        if (overlap / Math.min(sliceH, v.height) >= 0.5) dwell[i] += dt;
      }
    }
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
    };
  }

  function input(kind) {
    lastInput = env.now();
    if (kind === 'scroll') lastScroll = lastInput;
  }

  return { tick, state, input, options: o };
}
