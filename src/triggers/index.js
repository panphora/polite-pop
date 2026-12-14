export const READING = { seconds: 20, read: 50, depth: 0 };
export const LEAVING = { seconds: 10 };
export const REACHED = { selector: '', visible: 0.5, seconds: 0 };

export const part = (id, value, required) => ({ id, value: Math.min(value, required), required, met: value >= required });

export function reading(options = {}) {
  const want = { ...READING, ...options };
  return {
    evaluate(s) {
      const parts = [
        part('time', s.engagedSeconds, want.seconds),
        part('read', s.readPct, want.read),
        part('depth', s.depthPct, want.depth),
      ].filter(p => p.required > 0);
      const earned = parts.every(p => p.met);
      return { parts, earned, polite: earned && s.paused };
    },
  };
}

export function leaving(options = {}, ctx) {
  const want = { ...LEAVING, ...options };
  let leftAt = null;
  const onOut = event => {
    if (event.relatedTarget || event.clientY > 20) return;
    if (event.target?.closest?.('input, select, textarea')) return;
    leftAt = ctx.now();
  };
  ctx.doc.addEventListener('mouseout', onOut);
  return {
    evaluate(s) {
      const recent = leftAt !== null && ctx.now() - leftAt <= 1500;
      const parts = [part('time', s.engagedSeconds, want.seconds), part('leaving', recent ? 1 : 0, 1)];
      const earned = !ctx.isPhone() && parts.every(p => p.met);
      return { parts, earned, polite: earned };
    },
    stop() {
      ctx.doc.removeEventListener('mouseout', onOut);
    },
  };
}

export function reached(options = {}, ctx) {
  const want = { ...REACHED, ...(typeof options === 'string' ? { selector: options } : options) };
  let inView = false;
  let seen = false;
  let inViewSeconds = 0;
  let lastEngaged = null;
  const el = want.selector ? ctx.doc.querySelector(want.selector) : null;
  const IO = ctx.win.IntersectionObserver;
  const observer = el && IO
    ? new IO(entries => {
      inView = entries.some(entry => {
        if (!entry.isIntersecting) return false;
        const fit = Math.min(entry.boundingClientRect.height, entry.rootBounds?.height ?? Infinity);
        return fit === 0 || entry.intersectionRect.height / fit >= want.visible;
      });
      seen ||= inView;
    }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1] })
    : null;
  observer?.observe(el);
  return {
    evaluate(s) {
      if (inView && lastEngaged !== null) inViewSeconds += s.engagedSeconds - lastEngaged;
      lastEngaged = s.engagedSeconds;
      const parts = [part('reached', seen ? 1 : 0, 1)];
      if (want.seconds > 0) parts.push(part('time', inViewSeconds, want.seconds));
      const earned = parts.every(p => p.met);
      return { parts, earned, polite: earned && s.paused };
    },
    stop() {
      observer?.disconnect();
    },
  };
}

export function event(options = {}, ctx) {
  const name = typeof options === 'string' ? options : options.name;
  let fired = false;
  const onFire = () => {
    fired = true;
  };
  ctx.doc.addEventListener(name, onFire);
  return {
    evaluate: () => ({ parts: [part('event', fired ? 1 : 0, 1)], earned: fired, polite: fired }),
    stop() {
      ctx.doc.removeEventListener(name, onFire);
    },
  };
}

const combine = mode => (options, ctx) => {
  const children = options.map(spec => ctx.makeTrigger(spec));
  const pick = mode === 'all' ? 'every' : 'some';
  return {
    evaluate(s) {
      const results = children.map(child => child.evaluate(s));
      return {
        parts: results.flatMap(r => r.parts),
        earned: results[pick](r => r.earned),
        polite: results[pick](r => r.polite),
      };
    },
    stop() {
      children.forEach(child => child.stop?.());
    },
  };
};

export const all = combine('all');
export const any = combine('any');
