const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const span = (a, b) => (a <= b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : Array.from({ length: a - b + 1 }, (_, i) => a - i));
const pingpong = ([a, b]) => [...span(a, b), ...span(b, a).slice(1, -1)];
const count = ([a, b]) => Math.abs(b - a) + 1;
const rgb = hex => (/^#([0-9a-f]{6})$/i.exec(String(hex)) ? [0, 2, 4].map(i => parseInt(hex.slice(1 + i, 3 + i), 16)).join(',') : '246,247,249');

export const EDGE = { x: 13.5, slant: 0.1, blur: 3, shade: 0.1, shadeWidth: 6 };

export function walkPlan(sheet, { width, height }) {
  const { frames, walk } = sheet;
  const k = height / sheet.height;
  const v = (walk.speed ?? 8) * k;
  const [, , refWidth, , refX] = frames[walk.refFrame ?? walk.right[0]];
  const w0 = refWidth * k;
  const down = [1, 1, 0.75, 0.5, 0.25];
  const up = [0.15, 0.35, 0.55, 0.75, 0.9];
  const ramp = (part, tail) => [...Array(Math.max(0, count(part) - tail.length)).fill(1), ...tail.slice(-count(part))];
  const turnX = width - 24 - w0;
  const curlX = width / 2 - w0 / 2;
  const plan = [];
  let x = EDGE.x + 25 - w0;
  const go = (part, dir, speeds = []) => span(...part).forEach((i, n) => {
    plan.push({ i, x });
    x += dir * v * (speeds[n] ?? 1);
  });
  const stay = part => span(...part).forEach(i => plan.push({ i, x }));
  while (x + (count(walk.rightOut) + count(walk.right)) * v < turnX) go(walk.right, 1);
  go(walk.rightOut, 1, ramp(walk.rightOut, down));
  stay(walk.turn);
  go(walk.leftIn, -1, up);
  while (x - (count(walk.left) + count(walk.leftOut)) * v > curlX) go(walk.left, -1);
  go(walk.leftOut, -1, ramp(walk.leftOut, down.slice(1)));
  stay(walk.curl);
  stay(walk.sleep);
  return plan.map(({ i, x: at }) => ({ i, x: at + (frames[i][4] - refX) * k }));
}

export function spriteCharacter({ id, name, sheet, atlas, seat = 'walk' }) {
  const { frames, parts, fps, height, top } = sheet;
  const awake = parts.idle ? parts.idle[0] : parts.enter[1];
  const asleep = parts.rest[1];

  function frameSVG(i, tall) {
    const [sx, sy, w, h] = frames[i];
    const H = Math.max(1, Math.round((tall * h) / height));
    const W = Math.max(1, Math.round((H * w) / h));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sx} ${sy} ${w} ${h}" width="${W}" height="${H}" role="img" aria-label="${esc(name)}"><image href="${esc(atlas)}" width="${sheet.atlas[0]}" height="${sheet.atlas[1]}"/></svg>`;
  }

  const still = (pose = 'idle', { height: tall = 80 } = {}) => frameSVG(pose === 'rest' ? asleep : awake, tall);

  function mountStill(host, ctx) {
    host.innerHTML = frameSVG(awake, ctx.height);
    return {
      async play(moment) {
        if (moment === 'rest' || moment === 'wake') host.innerHTML = frameSVG(moment === 'rest' ? asleep : awake, ctx.height);
      },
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
    const walking = seat === 'walk' && sheet.walk && !ctx.phone && ctx.width > 0;
    const plan = walking ? walkPlan(sheet, ctx) : null;
    const used = ctx.phone ? [...pingpong(parts.idle || [awake, awake]), ...span(...parts.rest)] : frames.map((_, i) => i);
    const left = walking ? 0 : Math.min(...used.map(i => frames[i][4]));
    const cssW = walking ? Math.ceil(ctx.width) : Math.ceil((Math.max(...used.map(i => frames[i][4] + frames[i][2])) - left) * k);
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
    let shown = '';
    let state = 'out';
    let at = plan ? plan[plan.length - 1].x : 0;
    const waiting = new Set();
    const s = k * dpr;
    const shade = rgb(ctx.colors?.page);

    const edge = () => {
      const fl = canvas.height;
      const base = EDGE.x * dpr;
      const blur = EDGE.blur * dpr;
      g.save();
      g.transform(1, 0, -EDGE.slant, 1, EDGE.slant * fl, 0);
      const cut = g.createLinearGradient(base, 0, base + blur, 0);
      cut.addColorStop(0, 'rgba(0,0,0,1)');
      cut.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = cut;
      g.fillRect(-canvas.width, 0, base + blur + canvas.width, fl);
      const dim = g.createLinearGradient(base, 0, base + blur + EDGE.shadeWidth * dpr, 0);
      dim.addColorStop(0, `rgba(${shade},${EDGE.shade})`);
      dim.addColorStop(1, `rgba(${shade},0)`);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = dim;
      g.fillRect(base, 0, blur + EDGE.shadeWidth * dpr, fl);
      g.restore();
      g.globalCompositeOperation = 'source-over';
    };

    const draw = step => {
      const { i, x } = typeof step === 'number' ? { i: step, x: walking ? at : (frames[step][4] - left) * k } : step;
      const key = `${i}@${x}`;
      if (key === shown || !g || broken) return;
      shown = key;
      const [sx, sy, w, h, , dy] = frames[i];
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(img, sx, sy, w, h, x * dpr, (top + dy) * s, w * s, h * s);
      if (walking) edge();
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
    const run = (list, loop = false) =>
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
    const loaded = new Promise(resolve => {
      waiting.add(resolve);
      ready.then(() => {
        waiting.delete(resolve);
        resolve();
      });
    });
    const idle = () => {
      if (state === 'awake' && parts.idle && !walking) run(pingpong(parts.idle), true);
    };
    let entering = null;
    const enter = () =>
      (entering ||= loaded.then(async () => {
        if (!alive) return;
        state = 'entering';
        await run(plan || (ctx.phone ? [awake] : span(...parts.enter)));
        if (state !== 'entering') return;
        state = walking ? 'resting' : 'awake';
        idle();
      }));
    const settle = async (list, after) => {
      state = 'busy';
      await run(list);
      if (state === 'busy') state = after;
      idle();
    };
    const happy = async () => {
      if (state === 'resting') await moments.wake();
      if (parts.happy && alive) await settle(span(...parts.happy), 'awake');
    };
    const moments = {
      enter,
      async rest() {
        await enter();
        if (alive && state === 'awake') {
          state = 'resting';
          await run(span(...parts.rest));
        }
      },
      wake: () => (state === 'resting' ? settle(walking ? span(sheet.walk.sleep[1], sheet.walk.sleep[0]) : span(parts.rest[1], parts.rest[0]), 'awake') : Promise.resolve()),
      yes: happy,
      success: happy,
      exit() {
        state = 'out';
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
    };

    return {
      play: moment => (moments[moment] ? moments[moment]() : Promise.resolve()),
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

  return { id, name, api: 1, seat, still, mount };
}
