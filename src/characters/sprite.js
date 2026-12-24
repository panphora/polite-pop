import { holdVideo, prepareVideo } from '../video/frames.js';

const NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const span = (a, b) => (a <= b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : Array.from({ length: a - b + 1 }, (_, i) => a - i));
const tail = (n, ease = []) => [...Array(Math.max(0, n - ease.length)).fill(1), ...ease.slice(-n)];

export const TALLEST_WALK = 59;
export const PEEK_OUT = 0.5;
const PEEK_GAP = 6;

export function buildPlan(sheet, motion, stage, height) {
  const F = sheet.frames;
  const k = height / sheet.height;
  const nudge = F.map(() => [0, 0]);
  for (const [a, b, dx = 0, dy = 0] of motion.nudge || []) for (let i = a; i <= b; i++) nudge[i] = [nudge[i][0] + dx, nudge[i][1] + dy];
  const dxOf = i => F[i][4] + nudge[i][0];
  const w0 = F[motion.ref][2] * k;
  const refX = dxOf(motion.ref);
  const stop = name => {
    const s = motion.stops[name];
    return s.at * stage.width - (s.inset || 0) - (s.side ?? 0.5) * w0;
  };
  const ids = s => s.list || span(...s.frames);
  const ramp = (s, n) => {
    const out = tail(n, s.easeOut);
    return out.map((m, j) => m * (s.easeIn?.[j] ?? 1));
  };
  const plan = [];
  let x = motion.at ? stop(motion.at) : (motion.enter === 'screen' ? -stage.screen : stage.enter) - w0 + (motion.start || 0) * k;
  let fit = null;
  motion.steps.forEach((s, n) => {
    const list = ids(s);
    const dir = s.go || 0;
    let v = (s.speed ?? motion.speed) * k;
    if (s.reach) {
      if (fit?.name !== s.reach) {
        let units = 0;
        for (let m = n; motion.steps[m]?.reach === s.reach; m++) units += ramp(motion.steps[m], ids(motion.steps[m]).length).reduce((a, b) => a + b, 0);
        fit = { name: s.reach, v: (dir * (stop(s.reach) - x)) / units };
      }
      v = fit.v;
    } else fit = null;
    const per = s.travel ? s.travel.map(t => t * k) : ramp(s, list.length).map(m => v * m);
    const pass = () => list.forEach((i, j) => {
      const d = dir * per[j];
      if (s.before) x += d;
      plan.push({ i, x: x + (dxOf(i) - refX) * k, y: (F[i][5] + nudge[i][1] + motion.ground) * k, step: n });
      if (!s.before) x += d;
    });
    if (!s.until) return pass();
    const after = motion.steps[n + 1];
    const next = after ? ids(after).length : 0;
    if (s.travel) {
      const sum = t => t.reduce((a, b) => a + b, 0) * k;
      const room = sum(s.travel) + (after?.travel ? sum(after.travel) : next * v);
      while (room > 0 && dir * (stop(s.until) - x) > room) pass();
    } else while (v > 0 && dir * (stop(s.until) - x) > (list.length + next) * v) pass();
  });
  return plan;
}

export function spriteCharacter({ sheet, motion, atlas, video = null, videoUrl = '' }) {
  const { id, name } = motion;
  const F = sheet.frames;
  const density = sheet.density || 1;
  const rest = motion.steps.length - 1;
  const lastStep = motion.steps[rest];
  const poses = { idle: motion.idle ?? motion.ref, rest: motion.rest ?? (lastStep.list || span(...lastStep.frames)).at(-1) };
  const crop = i => `${F[i][0]} ${F[i][1]} ${Math.round(F[i][2] * density)} ${Math.round(F[i][3] * density)}`;
  const pose = p => poses[p === 'rest' ? 'rest' : 'idle'];
  const used = F.flatMap((f, i) => (f ? [i] : []));
  const slot = new Map(used.map((i, n) => [i, n]));
  const job = video && videoUrl ? { url: videoUrl, video, fps: sheet.fps, frames: used.map(i => [Math.round(F[i][2] * density), Math.round(F[i][3] * density)]) } : null;

  function still(p = 'idle', { height: tall = 80 } = {}) {
    const i = pose(p);
    const H = Math.max(1, Math.round((tall * F[i][3]) / sheet.height));
    const W = Math.max(1, Math.round((H * F[i][2]) / F[i][3]));
    return `<svg xmlns="${NS}" viewBox="${crop(i)}" width="${W}" height="${H}" preserveAspectRatio="none" role="img" aria-label="${esc(name)}"><image href="${esc(atlas)}" width="${sheet.atlas[0]}" height="${sheet.atlas[1]}"/></svg>`;
  }

  function mount(host, ctx) {
    const doc = host.ownerDocument;
    const win = doc.defaultView;
    const stage = ctx.stage || null;
    if (!stage) {
      host.innerHTML = still('idle', ctx);
      return {
        async play(moment) {
          if (moment === 'rest' || moment === 'wake') host.innerHTML = still(moment === 'rest' ? 'rest' : 'idle', ctx);
        },
        destroy() {
          host.textContent = '';
        },
      };
    }
    const tall = Math.min(ctx.height, motion.tallest || TALLEST_WALK);
    const rises = motion.enter === 'below';
    const clipped = (motion.enter !== 'screen' || Boolean(ctx.phone)) && !rises;
    const base = rises ? stage.back : stage.floor;
    const k = tall / sheet.height;
    const peekFirst = Boolean(ctx.peek);
    const built = buildPlan(sheet, motion, stage, tall);
    const shift = peekFirst && rises ? stage.enter + PEEK_GAP - Math.min(...built.map(p => p.x)) : 0;
    const plan = shift ? built.map(p => ({ ...p, x: p.x + shift })) : built;
    const found = !peekFirst ? -1 : rises ? plan.findIndex(p => p.step === rest) : plan.findIndex(p => p.x + F[p.i][2] * k * (1 - PEEK_OUT) >= stage.enter);
    const pauseAt = found < 0 ? plan.length - 1 : found;
    const lead = Math.min(pauseAt, Math.max(0, plan.findIndex(p => p.x + F[p.i][2] * k > stage.enter) - 1));
    const end = plan[plan.length - 1];
    const sleep = plan.filter(p => p.step === rest);
    const inside = Math.min(...sleep.map(p => p.x));
    const group = doc.createElementNS(NS, 'g');
    const frame = doc.createElementNS(NS, 'svg');
    const image = doc.createElementNS(NS, 'image');
    if (clipped) group.setAttribute('clip-path', stage.edge);
    frame.setAttribute('preserveAspectRatio', 'none');
    frame.setAttribute('visibility', 'hidden');
    image.setAttribute('width', sheet.atlas[0]);
    image.setAttribute('height', sheet.atlas[1]);
    frame.append(image);
    group.append(frame);
    stage.layer.append(group);

    let alive = true;
    let raf = 0;
    let fade = 0;
    let task = null;
    let shown = null;
    let state = 'out';
    let broken = false;
    let img = null;
    let canvas = null;
    let paint = null;
    const waiting = new Set();
    const held = job && !ctx.reducedMotion && !ctx.phone ? holdVideo(win, job) : null;
    const posed = p => {
      const i = pose(p);
      return { i, x: Math.max(inside, end.x + (F[i][4] - F[end.i][4]) * k), y: (F[i][5] + motion.ground) * k };
    };
    const loadAtlas = () => new Promise(resolve => {
      waiting.add(resolve);
      img = new win.Image();
      const done = () => {
        waiting.delete(resolve);
        if (alive && !broken) image.setAttribute('href', atlas);
        resolve();
      };
      img.onload = () => (img.decode ? img.decode().catch(() => {}).then(done) : done());
      img.onerror = () => {
        broken = true;
        done();
      };
      img.src = atlas;
    });
    const useFrames = bitmaps => {
      const right = ctx.side === 'right';
      const svg = stage.layer.closest('svg');
      const dpr = win.devicePixelRatio || 1;
      const spots = [...plan, posed('idle'), posed('rest')];
      const x0 = Math.min(...spots.map(p => p.x));
      const x1 = Math.max(...spots.map(p => p.x + F[p.i][2] * k));
      const y0 = Math.min(...spots.map(p => base + p.y));
      const y1 = Math.max(...spots.map(p => base + p.y + F[p.i][3] * k));
      const left = Math.floor(right ? stage.width - x1 : x0) - 1;
      const top = Math.floor(y0) - 1;
      const wide = Math.ceil(x1 - x0) + 3;
      const high = Math.ceil(y1) + 1 - top;
      canvas = doc.createElement('canvas');
      const pen = canvas.getContext('2d');
      if (!pen) {
        canvas = null;
        return false;
      }
      canvas.className = 'walk';
      canvas.width = Math.ceil(wide * dpr);
      canvas.height = Math.ceil(high * dpr);
      canvas.style.width = `${wide}px`;
      canvas.style.height = `${high}px`;
      canvas.style.transform = `translate(${left}px, ${top + high - Number(svg.getAttribute('height'))}px)`;
      svg.after(canvas);
      pen.imageSmoothingQuality = 'high';
      const cut = clipped ? new win.Path2D(stage.cut) : null;
      paint = ({ i, x, y }) => {
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.clearRect(0, 0, canvas.width, canvas.height);
        pen.save();
        pen.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
        if (right) pen.transform(-1, 0, 0, 1, stage.width, 0);
        if (cut) pen.clip(cut);
        pen.drawImage(bitmaps[slot.get(i)], x, base + y, F[i][2] * k, F[i][3] * k);
        pen.restore();
      };
      return true;
    };
    const loaded = held
      ? new Promise(resolve => {
        waiting.add(resolve);
        held.ready.then(bitmaps => {
          waiting.delete(resolve);
          if (!alive) resolve();
          else if (bitmaps && useFrames(bitmaps)) resolve();
          else loadAtlas().then(resolve);
        });
      })
      : loadAtlas();

    const draw = step => {
      if (step === shown || broken) return;
      shown = step;
      if (paint) {
        paint(step);
        return;
      }
      const { i, x, y } = step;
      const attrs = { viewBox: crop(i), x, y: base + y, width: F[i][2] * k, height: F[i][3] * k, visibility: 'visible' };
      for (const key in attrs) frame.setAttribute(key, attrs[key]);
    };
    const tick = ms => {
      raf = 0;
      if (!alive || !task) return;
      if (task.start < 0) task.start = ms;
      const n = Math.floor(((ms - task.start) / 1000) * sheet.fps);
      const { list } = task;
      draw(list[Math.min(n, list.length - 1)]);
      if (n >= list.length - 1) {
        const done = task;
        task = null;
        waiting.delete(done.resolve);
        done.resolve();
        return;
      }
      raf = win.requestAnimationFrame(tick);
    };
    const run = list => new Promise(resolve => {
      if (task) {
        waiting.delete(task.resolve);
        task.resolve();
      }
      if (!alive || broken) {
        task = null;
        resolve();
        return;
      }
      task = { list, start: -1, resolve };
      waiting.add(resolve);
      if (!raf) raf = win.requestAnimationFrame(tick);
    });
    const jump = async p => {
      await loaded;
      if (alive) draw(posed(p));
    };
    const fadeOut = () => new Promise(resolve => {
      waiting.add(resolve);
      let start = -1;
      const out = ms => {
        fade = 0;
        if (!alive) return;
        if (start < 0) start = ms;
        const p = Math.min(1, (ms - start) / 400);
        (canvas || group).style.opacity = String(1 - p);
        if (p < 1) fade = win.requestAnimationFrame(out);
        else {
          waiting.delete(resolve);
          resolve();
        }
      };
      fade = win.requestAnimationFrame(out);
    });
    let entering = null;
    let peeked = null;
    const peek = () => (peeked ||= loaded.then(async () => {
      if (!alive || entering) return;
      state = 'peeking';
      if (ctx.reducedMotion) draw(plan[pauseAt]);
      else await run(plan.slice(lead, pauseAt + 1));
    }));
    const enter = () => (entering ||= loaded.then(async () => {
      if (!alive) return;
      const from = state === 'peeking' ? Math.max(0, plan.indexOf(shown)) : 0;
      state = 'entering';
      if (ctx.reducedMotion) draw(posed('idle'));
      else await run(from ? plan.slice(from) : plan);
      if (state !== 'entering') return;
      if (motion.leave && !ctx.reducedMotion) {
        state = 'gone';
        await fadeOut();
      } else state = ctx.reducedMotion ? 'awake' : 'resting';
    }));
    const settle = async (list, after) => {
      state = 'busy';
      await run(list);
      if (state === 'busy') state = after;
    };
    const wake = () => (state !== 'resting' ? Promise.resolve() : ctx.reducedMotion ? jump('idle').then(() => { state = 'awake'; }) : settle([...sleep].reverse(), 'awake'));
    const moments = {
      enter,
      peek: () => (peekFirst ? peek() : enter()),
      async rest() {
        if (peekFirst && !entering) return;
        await enter();
        if (!alive || state !== 'awake') return;
        if (ctx.reducedMotion) {
          state = 'resting';
          await jump('rest');
        } else await settle(sleep, 'resting');
      },
      wake,
      yes: wake,
      success: wake,
      exit() {
        const was = state;
        state = 'out';
        return ctx.reducedMotion || was === 'gone' ? Promise.resolve() : fadeOut();
      },
    };

    const pause = plan[pauseAt];
    return {
      play: moment => (moments[moment] ? moments[moment]() : Promise.resolve()),
      ...(peekFirst && { spot: { x: pause.x + F[pause.i][2] * k, y: stage.floor - base - pause.y } }),
      destroy() {
        alive = false;
        if (raf) win.cancelAnimationFrame(raf);
        if (fade) win.cancelAnimationFrame(fade);
        raf = fade = 0;
        task = null;
        waiting.forEach(resolve => resolve());
        waiting.clear();
        if (img) img.onload = img.onerror = null;
        held?.release();
        canvas?.remove();
        group.remove();
        host.textContent = '';
      },
    };
  }

  function prepare({ win, reducedMotion = false, phone = false } = {}) {
    if (win && !reducedMotion && !phone) prepareVideo(win, job);
  }

  return { id, name, api: 1, seat: 'walk', still, mount, ...(job && { prepare }) };
}
