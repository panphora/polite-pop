const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const span = (a, b) => (a <= b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : Array.from({ length: a - b + 1 }, (_, i) => a - i));
const pingpong = ([a, b]) => [...span(a, b), ...span(b, a).slice(1, -1)];

export function spriteCharacter({ id, name, sheet, atlas, seat = 'walk' }) {
  const { frames, parts, fps, height, width, top } = sheet;
  const awake = parts.idle ? parts.idle[0] : parts.enter[1];
  const asleep = parts.rest[1];

  function frameSVG(i, tall) {
    const [sx, sy, w, h] = frames[i];
    const H = Math.max(1, Math.round((tall * h) / height));
    const W = Math.max(1, Math.round((H * w) / h));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sx} ${sy} ${w} ${h}" width="${W}" height="${H}" role="img" aria-label="${esc(name)}"><image href="${esc(atlas)}" width="${sheet.atlas[0]}" height="${sheet.atlas[1]}"/></svg>`;
  }

  function still(state = 'idle', _colors, tall = 80) {
    return frameSVG(state === 'rest' ? asleep : awake, tall);
  }

  function mountStill(host, ctx) {
    host.innerHTML = frameSVG(awake, ctx.height);
    const done = () => Promise.resolve();
    return {
      enter: done,
      idle() {},
      wave: done,
      attention(on) {
        if (on) host.innerHTML = frameSVG(awake, ctx.height);
      },
      rest() {
        host.innerHTML = frameSVG(asleep, ctx.height);
        return done();
      },
      react: done,
      exit: done,
      setColors() {},
      destroy() {
        host.textContent = '';
      },
    };
  }

  function mount(host, ctx) {
    if (ctx.reducedMotion) return mountStill(host, ctx);
    const doc = host.ownerDocument;
    const win = doc.defaultView;
    const k = ctx.height / height;
    const dpr = Math.min(2, win.devicePixelRatio || 1);
    const used = ctx.phone ? [...pingpong(parts.idle || [awake, awake]), ...span(...parts.rest)] : frames.map((_, i) => i);
    const left = Math.min(...used.map(i => frames[i][4]));
    const right = Math.max(...used.map(i => frames[i][4] + frames[i][2]));
    const cssW = Math.ceil((right - left) * k);
    const cssH = Math.ceil(top * k);
    const canvas = doc.createElement('canvas');
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.style.display = 'block';
    host.append(canvas);
    const g = canvas.getContext?.('2d') || null;
    const img = new win.Image();
    let broken = false;
    const ready = new Promise(resolve => {
      img.onload = () => resolve();
      img.onerror = () => {
        broken = true;
        resolve();
      };
    }).then(() => (broken || !img.decode ? undefined : img.decode().catch(() => {})));
    img.src = atlas;

    let alive = true;
    let raf = 0;
    let fade = 0;
    let task = null;
    let shown = -1;
    let state = 'out';
    let wantIdle = false;
    const waiting = new Set();
    const s = k * dpr;
    const edge = 16 * dpr;

    const draw = i => {
      if (i === shown || !g || broken) return;
      shown = i;
      const [sx, sy, w, h, dx, dy] = frames[i];
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(img, sx, sy, w, h, (dx - left) * s, (top + dy) * s, w * s, h * s);
      if (ctx.phone) return;
      const ramp = g.createLinearGradient(0, 0, edge, 0);
      ramp.addColorStop(0, 'rgba(0,0,0,1)');
      ramp.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = ramp;
      g.fillRect(0, 0, edge, canvas.height);
    };
    const step = ms => {
      raf = 0;
      if (!alive || !task) return;
      if (task.start < 0) task.start = ms;
      const n = Math.floor(((ms - task.start) / 1000) * fps);
      const { list } = task;
      if (task.loop) draw(list[n % list.length]);
      else if (n >= list.length) {
        draw(list[list.length - 1]);
        const done = task;
        task = null;
        waiting.delete(done.resolve);
        done.resolve();
        return;
      } else draw(list[n]);
      raf = win.requestAnimationFrame(step);
    };
    const play = (list, loop = false) =>
      new Promise(resolve => {
        if (task) {
          waiting.delete(task.resolve);
          task.resolve();
        }
        if (!alive || broken) {
          task = null;
          resolve();
          return;
        }
        task = { list, loop, start: -1, resolve };
        waiting.add(resolve);
        if (!raf) raf = win.requestAnimationFrame(step);
      });
    const idleLoop = () => {
      if (state === 'awake' && wantIdle && parts.idle) play(pingpong(parts.idle), true);
    };
    const entered = (async () => {
      await new Promise(resolve => {
        waiting.add(resolve);
        ready.then(() => {
          waiting.delete(resolve);
          resolve();
        });
      });
    })();
    let entering = null;
    const enter = () =>
      (entering ||= entered.then(async () => {
        if (!alive) return;
        state = 'entering';
        await play(ctx.phone ? [awake] : span(...parts.enter));
        if (state === 'entering') state = 'awake';
        idleLoop();
      }));
    const wake = async () => {
      state = 'waking';
      await play(span(parts.rest[1], parts.rest[0]));
      if (state === 'waking') state = 'awake';
      idleLoop();
    };

    return {
      enter,
      idle() {
        wantIdle = true;
        idleLoop();
      },
      wave: () => Promise.resolve(),
      attention(on) {
        if (on && state === 'resting') wake();
      },
      async rest() {
        await enter();
        if (!alive || state !== 'awake') return;
        state = 'resting';
        await play(span(...parts.rest));
      },
      async react(kind) {
        if (kind !== 'yes' && kind !== 'success') return;
        if (state === 'resting') await wake();
        if (!parts.happy || !alive) return;
        state = 'happy';
        await play(span(...parts.happy));
        if (state === 'happy') state = 'awake';
        idleLoop();
      },
      exit() {
        state = 'out';
        wantIdle = false;
        return new Promise(resolve => {
          waiting.add(resolve);
          let start = -1;
          const out = ms => {
            fade = 0;
            if (!alive) return;
            if (start < 0) start = ms;
            const p = Math.min(1, (ms - start) / 400);
            canvas.style.opacity = String(1 - p);
            if (p < 1) fade = win.requestAnimationFrame(out);
            else {
              waiting.delete(resolve);
              resolve();
            }
          };
          fade = win.requestAnimationFrame(out);
        });
      },
      setColors() {},
      destroy() {
        alive = false;
        if (raf) win.cancelAnimationFrame(raf);
        if (fade) win.cancelAnimationFrame(fade);
        raf = fade = 0;
        task = null;
        waiting.forEach(resolve => resolve());
        waiting.clear();
        img.onload = img.onerror = null;
        host.textContent = '';
      },
    };
  }

  return { id, name, api: 1, box: { width, height: top, ground: top }, seat, still, mount };
}
