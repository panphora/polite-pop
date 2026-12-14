const DURATION = 2;

export function waveTilt(seconds) {
  const envelope = seconds > 0 && seconds < DURATION ? Math.sin((Math.PI * seconds) / DURATION) ** 2 : 0;
  return 16 * envelope * Math.sin(Math.max(0, seconds) * Math.PI * 3.5);
}

function handSVG(size, tilt) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -30 40 40" width="${size}" height="${size}" overflow="visible" role="img" aria-label="A waving hand">
  <g transform="rotate(${tilt.toFixed(2)} 0 8)" fill="none" stroke="var(--pp-ink)" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-8 -4V-15M-2.8 -5V-20M2.6 -5V-19M7.8 -4V-14" stroke-width="3.9"/>
    <path d="M-9.5 2.5L-14.6 -3.8" stroke-width="4.7"/>
    <path d="M-7 -5.5H7.2V2.2C7.2 5.6 4.3 7.8 0.4 7.8C-3.8 7.8 -7 5.4 -7 1.6Z" fill="var(--pp-ink)" stroke-width="5"/>
  </g>
</svg>`;
}

export default {
  id: 'wave',
  name: 'Wave',
  api: 1,
  box: { width: 34, height: 34, ground: 34 },
  seat: 'corner',
  still: state => handSVG(34, state === 'rest' ? 0 : 10),
  mount(host, ctx) {
    const size = Math.round(Math.min(40, Math.max(28, ctx.height * 0.45)));
    host.innerHTML = handSVG(size, ctx.reducedMotion ? 10 : 0);
    const g = host.querySelector('g');
    const win = host.ownerDocument.defaultView;
    let frame = 0;
    const draw = tilt => g.setAttribute('transform', `rotate(${tilt.toFixed(2)} 0 8)`);
    const stop = () => {
      win.cancelAnimationFrame(frame);
      frame = 0;
    };
    return {
      enter: async () => {},
      idle() {},
      wave() {
        if (ctx.reducedMotion || frame) return Promise.resolve();
        return new Promise(resolve => {
          const start = win.performance.now();
          const step = now => {
            const t = (now - start) / 1000;
            draw(waveTilt(t));
            if (t < DURATION) frame = win.requestAnimationFrame(step);
            else {
              frame = 0;
              resolve();
            }
          };
          frame = win.requestAnimationFrame(step);
        });
      },
      attention() {},
      lookAt() {},
      rest: async () => {
        stop();
        draw(0);
      },
      react: async () => {},
      exit: async () => stop(),
      setColors() {},
      destroy() {
        stop();
        host.textContent = '';
      },
    };
  },
};
