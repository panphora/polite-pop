import test from 'node:test';
import assert from 'node:assert/strict';
import sheet from './fixtures/sprite/walker.json' with { type: 'json' };
import { parts } from './fixtures/sprite/walker.js';
import { spriteCharacter } from '../src/characters/sprite.js';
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
  c.enter();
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
  c.idle();
  await c.enter();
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
  await c.enter();
  await c.rest();
  assert.equal(drawn().at(-1), parts.rest[1]);
  const before = drawn().length;
  c.attention(true);
  await until(() => drawn().slice(before).includes(parts.rest[0]));
  const after = drawn().slice(before);
  const back = after.slice(0, after.indexOf(parts.rest[0]) + 1);
  assert.ok(back.length > 2, `waking played ${back}`);
  assert.deepEqual(back, [...back].sort((a, b) => b - a), 'waking plays the rest frames backwards');
  c.destroy();
});

test('sprite: an atlas that fails to load settles every call and draws nothing', async () => {
  const { c, drawn } = stage({ fails: true });
  await c.enter();
  await c.rest();
  await c.react('yes');
  assert.deepEqual(drawn(), []);
  c.destroy();
});

test('sprite: still() crops one frame out of the atlas at the asked height', () => {
  const module = spriteCharacter({ id: 'walker', name: 'Walker', sheet: { ...sheet, parts }, atlas: 'walker.webp' });
  const idle = module.still('idle', undefined, 80);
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
