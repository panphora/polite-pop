const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export const STILL_COLORS = { ink: '#1D1F24', paper: '#F6F7F9', card: '#EEF0F3', line: '#C9CCD3', accent: '#1D1F24', onAccent: '#F6F7F9', scheme: 'light' };
export const POSE = { enter: 1, rest: 0, wave: 0, blink: 0, breathe: 0, sway: 0, look: 0 };

const lift = (def, enter) => (def.rise === false ? 0 : (1 - enter) * def.box.ground * 1.05);

export function frameSVG(def, frame = {}, colors = STILL_COLORS, height = def.box.ground) {
  const f = { ...POSE, ...frame };
  const { width, ground } = def.box;
  const w = Math.round((height * width) / ground);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${ground}" width="${w}" height="${Math.round(height)}" overflow="hidden" role="img" aria-label="${String(def.name).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)}"><g transform="translate(0 ${lift(def, f.enter).toFixed(2)})">${def.draw(f, colors)}</g></svg>`;
}

function mount(def, host, ctx) {
  const win = host.ownerDocument.defaultView;
  const reduced = Boolean(ctx.reducedMotion);
  const f = { ...POSE, enter: reduced ? 1 : 0 };
  const tweens = new Map();
  const timers = new Set();
  const pauses = new Set();
  let colors = { ...STILL_COLORS, ...ctx.colors };
  let ambient = false;
  let alive = true;
  let frame = 0;
  let painted = '';
  let lastPaint = -1;
  let nextBlink = 2.5;
  let blinkAt = -1;

  host.innerHTML = frameSVG(def, f, colors, ctx.height);
  const g = host.querySelector('g');

  const paint = () => {
    g.setAttribute('transform', `translate(0 ${lift(def, f.enter).toFixed(2)})`);
    const markup = def.draw(f, colors);
    if (markup !== painted) g.innerHTML = painted = markup;
  };
  const later = (seconds, fn) => {
    if (!alive) {
      fn();
      return;
    }
    const id = win.setTimeout(() => {
      timers.delete(id);
      fn();
    }, seconds * 1000);
    timers.add(id);
  };
  const pause = seconds => {
    if (reduced) return Promise.resolve();
    return new Promise(resolve => {
      pauses.add(resolve);
      later(seconds, () => {
        pauses.delete(resolve);
        resolve();
      });
    });
  };

  const step = ms => {
    frame = 0;
    if (!alive) return;
    const t = ms / 1000;
    let landed = false;
    for (const [key, tw] of tweens) {
      if (tw.start < 0) tw.start = t;
      const p = clamp01((t - tw.start) / tw.dur);
      f[key] = tw.from + (tw.to - tw.from) * ease(p);
      if (p === 1) {
        tweens.delete(key);
        tw.resolve();
        landed = true;
      }
    }
    if (ambient) {
      f.breathe = Math.sin(t * (f.rest > 0.5 ? 1.5 : 2.4));
      f.sway = Math.sin(t * 1.7) * 0.7 + Math.sin(t * 0.9 + 1) * 0.3;
      if (t > nextBlink) {
        if (f.rest < 0.5) blinkAt = t;
        nextBlink = t + 3 + Math.random() * 3;
      }
      const b = (t - blinkAt) / 0.16;
      f.blink = b >= 0 && b < 1 ? Math.sin(Math.PI * b) : 0;
    }
    if (landed || ms - lastPaint >= 32) {
      lastPaint = ms;
      paint();
    }
    if (ambient || tweens.size) frame = win.requestAnimationFrame(step);
  };
  const run = () => {
    if (!frame && alive && !reduced) frame = win.requestAnimationFrame(step);
  };
  const tween = (key, to, dur) => new Promise(resolve => {
    tweens.get(key)?.resolve();
    tweens.delete(key);
    if (reduced || !alive) {
      f[key] = to;
      if (alive) paint();
      resolve();
      return;
    }
    tweens.set(key, { from: f[key], to, start: -1, dur, resolve });
    run();
  });
  const wave = async () => {
    if (reduced) return;
    await tween('wave', 1, 0.4);
    await pause(0.6);
    await tween('wave', 0, 0.4);
  };

  return {
    enter: () => tween('enter', 1, 0.7),
    idle() {
      ambient = !reduced;
      run();
    },
    wave,
    attention(on) {
      if (on && f.rest > 0) tween('rest', 0, 0.6);
    },
    lookAt(x) {
      tween('look', Math.max(-1, Math.min(1, x)), 0.3);
    },
    rest: () => tween('rest', 1, 1.6),
    react(kind) {
      if (kind === 'yes' || kind === 'success') return Promise.all([tween('rest', 0, 0.3), wave()]).then(() => {});
      if (kind === 'error') return tween('look', -1, 0.3).then(() => pause(0.5)).then(() => tween('look', 0, 0.3));
      return Promise.resolve();
    },
    exit() {
      ambient = false;
      return tween('enter', 0, 0.45);
    },
    setColors(next) {
      colors = { ...colors, ...next };
      paint();
    },
    destroy() {
      alive = false;
      ambient = false;
      if (frame) win.cancelAnimationFrame(frame);
      frame = 0;
      timers.forEach(id => win.clearTimeout(id));
      timers.clear();
      pauses.forEach(resolve => resolve());
      pauses.clear();
      tweens.forEach(tw => tw.resolve());
      tweens.clear();
      host.textContent = '';
    },
  };
}

export function character(def) {
  return {
    id: def.id,
    name: def.name,
    api: 1,
    box: def.box,
    seat: def.seat || 'on-top',
    still: (state = 'idle', colors = STILL_COLORS) => frameSVG(def, { rest: state === 'rest' ? 1 : 0 }, colors),
    scrub: (t, colors = STILL_COLORS) => frameSVG(def, { enter: clamp01(t) }, colors),
    mount: (host, ctx) => mount(def, host, ctx),
  };
}
