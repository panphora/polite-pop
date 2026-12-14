import test from 'node:test';
import assert from 'node:assert/strict';
import sheet from './fixtures/sprite/walker.json' with { type: 'json' };
import { parts } from './fixtures/sprite/walker.js';
import { spriteCharacter, walkPlan, EDGE } from '../src/characters/sprite.js';
import { layout, shelfPack } from '../scripts/pack-frames.mjs';
import { makeWindow, tick } from './helpers/dom.js';

function stage({ fails = false, fps = 240 } = {}) {
  const win = makeWindow({ reducedMotion: false });
  const ops = [];
  let loaded = false;
  win.HTMLCanvasElement.prototype.getContext = () => ({
    globalCompositeOperation: 'source-over',
    clearRect: () => ops.push({ op: 'clear' }),
    drawImage: (img, sx, sy) => ops.push({ op: 'draw', loaded, i: sheet.frames.findIndex(f => f[0] === sx && f[1] === sy) }),
    createLinearGradient: () => ({ addColorStop() {} }),
    fillRect: () => ops.push({ op: 'fade' }),
  });
  win.Image = class {
    set src(url) {
      setTimeout(() => {
        loaded = !fails;
        (fails ? this.onerror : this.onload)?.();
      }, 30);
    }
  };
  const module = spriteCharacter({ id: 'walker', name: 'Walker', sheet: { ...sheet, fps, parts }, atlas: 'walker.webp' });
  const host = win.document.createElement('div');
  win.document.body.append(host);
  const c = module.mount(host, { height: 80, side: 'left', reducedMotion: false, colors: {} });
  const drawn = () => ops.filter(o => o.op === 'draw').map(o => o.i);
  return { win, host, c, ops, drawn };
}

const until = async (check, ms = 3000) => {
  const end = Date.now() + ms;
  while (!check()) {
    if (Date.now() > end) throw new Error('timed out');
    await tick(10);
  }
};

test('sprite: nothing is drawn before the atlas has loaded, and every clear is followed by a draw (no blank frame between poses)', async () => {
  const { c, ops } = stage();
  c.play('enter');
  await tick(10);
  assert.equal(ops.length, 0, 'drew before the atlas loaded');
  await until(() => ops.some(o => o.op === 'draw'));
  await tick(100);
  ops.forEach((o, i) => {
    if (o.op === 'clear') assert.equal(ops[i + 1]?.op, 'draw', `clear at ${i} not followed by a draw`);
    if (o.op === 'draw') assert.equal(o.loaded, true);
  });
  c.destroy();
});

test('sprite: enter walks forward through the entrance frames, then idle loops only idle frames', async () => {
  const { c, drawn } = stage({ fps: 50 });
  await c.play('enter');
  const walk = drawn();
  assert.ok(walk.length > 3, 'the entrance drew several frames');
  assert.deepEqual(walk, [...walk].sort((a, b) => a - b), 'entrance frames play in order');
  assert.equal(walk.at(-1), parts.enter[1]);
  const before = walk.length;
  await until(() => drawn().length > before + 2);
  const idle = drawn().slice(before);
  assert.ok(idle.length > 0, 'idle kept drawing');
  assert.ok(idle.every(i => i >= parts.idle[0] && i <= parts.idle[1]), `idle drew ${idle}`);
  c.destroy();
});

test('sprite: rest ends curled up, and attention wakes it back through the same frames in reverse', async () => {
  const { c, drawn } = stage();
  await c.play('enter');
  await c.play('rest');
  assert.equal(drawn().at(-1), parts.rest[1]);
  const before = drawn().length;
  c.play('wake');
  await until(() => drawn().slice(before).includes(parts.rest[0]));
  const after = drawn().slice(before);
  const back = after.slice(0, after.indexOf(parts.rest[0]) + 1);
  assert.ok(back.length > 2, `waking played ${back}`);
  assert.deepEqual(back, [...back].sort((a, b) => b - a), 'waking plays the rest frames backwards');
  c.destroy();
});

test('sprite: an atlas that fails to load settles every call and draws nothing', async () => {
  const { c, drawn } = stage({ fails: true });
  await c.play('enter');
  await c.play('rest');
  await c.play('yes');
  assert.deepEqual(drawn(), []);
  c.destroy();
});

test('sprite: still() crops one frame out of the atlas at the asked height', () => {
  const module = spriteCharacter({ id: 'walker', name: 'Walker', sheet: { ...sheet, parts }, atlas: 'walker.webp' });
  const idle = module.still('idle', { height: 80 });
  const [sx, sy, w, h] = sheet.frames[parts.idle[0]];
  assert.match(idle, new RegExp(`viewBox="${sx} ${sy} ${w} ${h}"`));
  assert.ok(Number(/height="(\d+)"/.exec(idle)[1]) <= 80);
  assert.notEqual(idle, module.still('rest'));
});

test('pack-frames: every frame stands on one floor line and the tallest frame gets the asked height', () => {
  const boxes = [{ x: 0, y: 50, w: 40, h: 50 }, null, { x: 30, y: 20, w: 30, h: 80 }, { x: 60, y: 70, w: 50, h: 28 }];
  const plan = layout(boxes, 160);
  assert.equal(plan.frames[1], null);
  const kept = plan.frames.filter(Boolean);
  assert.equal(Math.max(...kept.map(f => f.h)), 160);
  assert.equal(Math.max(...kept.map(f => f.dy + f.h)), 0, 'the lowest frame touches the floor');
  assert.ok(kept.every(f => f.dy + f.h <= 0), 'no frame hangs below the floor (that was the "feet behind the card" look)');
  assert.equal(Math.min(...kept.map(f => f.dx)), 0);
});

test('pack-frames: shelf packing never overlaps two frames', () => {
  const sizes = Array.from({ length: 40 }, (_, i) => [30 + (i * 37) % 90, 20 + (i * 53) % 70]);
  const { spots } = shelfPack(sizes, 300);
  const rects = spots.map(([x, y], i) => [x, y, x + sizes[i][0], y + sizes[i][1]]);
  rects.forEach((a, i) => rects.slice(i + 1).forEach(b => assert.ok(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1], 'overlap')));
});

const frames = Array.from({ length: 60 }, (_, i) => [i * 10, 0, 100, 150, i % 3, -150]);
const walk = { right: [0, 7], rightOut: [8, 12], turn: [13, 18], leftIn: [19, 23], left: [24, 31], leftOut: [32, 35], curl: [36, 41], sleep: [42, 49], refFrame: 0, speed: 8 };
const walkSheet = { frames, height: 150, top: 160, walk };

test('walkPlan: enters at the slanted edge, turns near the right end, lies down near the middle, ends on the last sleep frame', () => {
  const width = 300;
  const plan = walkPlan(walkSheet, { width, height: 80 });
  const k = 80 / 150;
  const w0 = 100 * k;
  assert.ok(plan[0].x < EDGE.x && plan[0].x + w0 > EDGE.x, 'the first frame straddles the entry edge');
  const turn = plan.filter(p => p.i >= walk.turn[0] && p.i <= walk.turn[1]);
  assert.ok(turn.every(p => p.x + w0 <= width - 24 + 3), 'turns before the right end');
  assert.ok(turn[0].x + w0 > width * 0.6, 'turns near the right end');
  const curl = plan.filter(p => p.i >= walk.curl[0]);
  assert.ok(Math.abs(curl[0].x + w0 / 2 - width / 2) < 40, 'lies down near the middle');
  assert.equal(plan.at(-1).i, walk.sleep[1]);
  assert.equal(plan.filter(p => p.i === walk.sleep[0]).length, 1, 'the sleep part plays once');
});

test('walkPlan: a wider card means more walk cycles, never a longer turn', () => {
  const narrow = walkPlan(walkSheet, { width: 300, height: 80 });
  const wide = walkPlan(walkSheet, { width: 600, height: 80 });
  const count = (plan, [a, b]) => plan.filter(p => p.i >= a && p.i <= b).length;
  assert.ok(count(wide, walk.right) > count(narrow, walk.right));
  assert.equal(count(wide, walk.turn), count(narrow, walk.turn));
});

test('walk seat: the canvas spans the card, frames land on the walk plan, and the entry edge is cut on every frame', async () => {
  const win = makeWindow({ reducedMotion: false });
  const draws = [];
  let cuts = 0;
  win.HTMLCanvasElement.prototype.getContext = () => ({
    globalCompositeOperation: 'source-over',
    clearRect() {},
    drawImage: (img, sx, sy, w, h, x) => draws.push({ i: frames.findIndex(f => f[0] === sx), x }),
    createLinearGradient: () => ({ addColorStop() {} }),
    fillRect() { if (this.globalCompositeOperation === 'destination-out') cuts++; },
    save() {}, restore() {}, transform() {},
  });
  win.Image = class { set src(u) { setTimeout(() => this.onload?.(), 5); } };
  const module = spriteCharacter({ id: 'w', name: 'W', sheet: { ...walkSheet, fps: 60, parts: { enter: [0, 7], rest: [42, 49] } }, atlas: 'w.webp' });
  const host = win.document.createElement('div');
  win.document.body.append(host);
  const c = module.mount(host, { height: 80, width: 300, floor: 20, side: 'left', phone: false, reducedMotion: false, colors: { page: '#14161B' } });
  assert.equal(host.querySelector('canvas').style.width, '300px');
  await c.play('enter');
  const plan = walkPlan(walkSheet, { width: 300, height: 80 });
  assert.ok(draws.length > 10, 'the walk drew frames');
  assert.equal(draws.at(-1).i, walk.sleep[1], 'ends on the last sleep frame');
  assert.ok(draws.every(d => plan.some(p => p.i === d.i && Math.abs(p.x - d.x) < 1e-6)), 'every frame is drawn where the plan puts it');
  assert.equal(cuts, draws.length, 'the slanted entry edge is cut on every frame');
  await c.play('rest');
  assert.equal(draws.at(-1).i, walk.sleep[1], 'rest keeps lying still');
  c.destroy();
});
