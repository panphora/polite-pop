import test from 'node:test';
import assert from 'node:assert/strict';
import sheet from './fixtures/sprite/walker.sheet.json' with { type: 'json' };
import motion from './fixtures/sprite/walker.motion.json' with { type: 'json' };
import { spriteCharacter, buildPlan, TALLEST_WALK, PEEK_OUT } from '../src/characters/sprite.js';
import { makeStage, drawStage } from '../src/targets/shelf.js';
import { layout, shelfPack, densitySheet, mp4Box, codecOf, samplesOf, checkBlocks } from '../scripts/pack-frames.mjs';
import { makeWindow, tick } from './helpers/dom.js';
import catSheet from '../src/characters/cat.sheet.json' with { type: 'json' };
import catMotion from '../src/characters/cat.motion.json' with { type: 'json' };
import waveSheet from '../src/characters/wave.sheet.json' with { type: 'json' };
import waveMotion from '../src/characters/wave.motion.json' with { type: 'json' };

const strip = n => Array.from({ length: n }, (_, i) => [i * 30, 0, 20, 40, 0, -40]);
const unit = { id: 'unit', fps: 12, height: 40, atlas: [900, 40], frames: strip(30) };
const card = { width: 300, enter: 38.5, screen: 16 };
const part = (plan, m, name) => plan.filter(p => m.steps[p.step].part === name);

test('plan: a wider card adds walk cycles and never lengthens the turn', () => {
  const narrow = buildPlan(sheet, motion, { ...card, width: 300 }, 80);
  const wide = buildPlan(sheet, motion, { ...card, width: 600 }, 80);
  assert.ok(part(wide, motion, 'right').length > part(narrow, motion, 'right').length, 'more steps to the right on the wider card');
  assert.equal(part(narrow, motion, 'turn').length, 3);
  assert.equal(part(wide, motion, 'turn').length, 3);
  assert.ok(part(narrow, motion, 'turn').every(p => p.x + 40 <= 300 - 24 + 1e-9), 'turns before the right end');
  assert.equal(narrow.at(-1).i, 15, 'ends on the last sleep frame');
});

test('plan: a reach group lands exactly on its stop on any card width', () => {
  const fly = {
    id: 'fly', name: 'Fly', ref: 0, ground: 0, speed: 5, enter: 'screen', stops: { land: { at: 0.62 } },
    steps: [
      { part: 'fly', frames: [0, 9], go: 1, reach: 'land' },
      { part: 'land', frames: [10, 14], go: 1, reach: 'land', easeOut: [0.8, 0.6, 0.4, 0.25, 0.1] },
      { part: 'stand', frames: [15, 17] },
    ],
  };
  for (const width of [300, 500]) {
    const plan = buildPlan(unit, fly, { ...card, width }, 40);
    assert.ok(plan[0].x + 20 <= -16 + 1e-9, `starts off screen on a ${width} px card`);
    const landed = part(plan, fly, 'stand')[0].x;
    assert.ok(Math.abs(landed - (0.62 * width - 10)) < 1e-9, `lands at ${landed} on a ${width} px card`);
  }
});

test('plan: a looping step with a travel table repeats only while a whole pass and the next step still fit before its stop', () => {
  const roller = {
    id: 'roller', name: 'Roller', ref: 0, ground: 0, speed: 1, enter: 'edge', stops: { turn: { at: 1, side: 0 } },
    steps: [
      { part: 'roll', frames: [0, 4], go: 1, until: 'turn', travel: [10, 10, 10, 10, 10] },
      { part: 'slow', frames: [5, 6], go: 1, travel: [5, 5] },
    ],
  };
  for (const width of [200, 500]) {
    const plan = buildPlan(unit, roller, { ...card, width }, 40);
    const end = plan.at(-1).x + 5;
    assert.ok(end <= width + 1e-9, `passes the stop on a ${width} px card: ends at ${end}`);
    assert.ok(end > width - 60, `stops a whole pass early on a ${width} px card: ends at ${end}`);
  }
});

test('plan: a before step moves first, then shows the frame', () => {
  const roll = { id: 'roll', name: 'Roll', ref: 0, ground: 0, speed: 5, enter: 'edge', stops: {}, steps: [{ part: 'roll', frames: [0, 2], go: 1, before: true, travel: [3, 4, 5] }, { part: 'stop', frames: [3, 3] }] };
  assert.deepEqual(buildPlan(unit, roll, card, 40).map(p => p.x), [21.5, 25.5, 30.5, 30.5]);
});

test('plan: a nudge moves only its own frames', () => {
  const stand = { id: 'stand', name: 'Stand', ref: 0, ground: 0, speed: 5, enter: 'edge', stops: {}, steps: [{ part: 'stand', frames: [0, 3] }] };
  const plain = buildPlan(unit, stand, card, 80);
  const nudged = buildPlan(unit, { ...stand, nudge: [[2, 2, 3, -4]] }, card, 80);
  assert.deepEqual(nudged.map((p, n) => [p.x - plain[n].x, p.y - plain[n].y]), [[0, 0], [0, 0], [6, -8], [0, 0]]);
});

function world({ reducedMotion = false, phone = false, picture = 'ok', fps = 240, height = 54, art = { sheet, motion }, shelf = true, peek = false } = {}) {
  const win = makeWindow({ reducedMotion });
  const live = { frames: new Set(), asked: 0 };
  const raf = win.requestAnimationFrame.bind(win);
  const caf = win.cancelAnimationFrame.bind(win);
  win.requestAnimationFrame = fn => {
    live.asked += 1;
    const id = raf(now => {
      live.frames.delete(id);
      fn(now);
    });
    live.frames.add(id);
    return id;
  };
  win.cancelAnimationFrame = id => {
    live.frames.delete(id);
    caf(id);
  };
  let decoded = () => {};
  const decoding = picture === 'slow' ? new Promise(resolve => { decoded = resolve; }) : Promise.resolve();
  win.Image = class {
    set src(url) {
      setTimeout(() => (picture === 'broken' ? this.onerror : this.onload)?.(), 5);
    }
    decode() {
      return decoding;
    }
  };
  const svg = makeStage(win.document);
  win.document.body.append(svg);
  const stage = drawStage(svg, { width: 300, shelf, walk: true, right: false, screen: 16, dpr: 1, from: peek ? -16 : null });
  const host = win.document.createElement('div');
  win.document.body.append(host);
  const c = spriteCharacter({ sheet: { ...art.sheet, fps }, motion: art.motion, atlas: 'walker.avif' }).mount(host, { height, width: 300, side: 'left', phone, reducedMotion, colors: {}, peek, stage });
  const frame = () => stage.layer.querySelector('svg');
  const draws = (attributes = ['viewBox', 'x', 'y', 'width', 'height']) => {
    const seen = [];
    new win.MutationObserver(() => seen.push(attributes.map(name => frame().getAttribute(name)).join(' '))).observe(frame(), { attributes: true });
    return seen;
  };
  return { win, live, stage, host, c, frame, draws, decoded };
}

const crop = i => `${sheet.frames[i][0]} ${sheet.frames[i][1]} ${Math.round(sheet.frames[i][2] * sheet.density)} ${Math.round(sheet.frames[i][3] * sheet.density)}`;
const frameOf = v => sheet.frames.findIndex((f, i) => f && crop(i) === v);
const settles = (promise, ms) => Promise.race([Promise.resolve(promise).then(() => true), tick(ms).then(() => false)]);

test('stage: cut is the path the walk is clipped to, so a canvas painter clips exactly where the SVG does', () => {
  const win = makeWindow();
  for (const shelf of [true, false]) {
    const svg = makeStage(win.document);
    const stage = drawStage(svg, { width: 300, shelf, walk: true, right: false, screen: 16, dpr: 2 });
    assert.equal(stage.cut, svg.querySelector('clipPath#e path').getAttribute('d'));
  }
});

test('player: the walk is one group in the stage layer, clipped at the entrance, and every frame it draws sits where the plan puts it, cropped at the picture density', async () => {
  const { c, stage, draws } = world();
  const group = stage.layer.firstElementChild;
  assert.equal(group.getAttribute('clip-path'), stage.edge);
  const drawn = draws();
  await c.play('enter');
  const plan = buildPlan(sheet, motion, stage, 54);
  const k = 54 / sheet.height;
  const want = plan.map(p => [crop(p.i), p.x, stage.floor + p.y, sheet.frames[p.i][2] * k, sheet.frames[p.i][3] * k].join(' '));
  assert.ok(drawn.length > 5, `drew ${drawn.length} frames`);
  for (const d of drawn) assert.ok(want.includes(d), `a frame off the plan: ${d}`);
  assert.equal(drawn.at(-1), want.at(-1), 'ends on the last plan step, asleep');
  c.destroy();
});

test('player: nothing shows until the picture has decoded', async () => {
  const { c, frame, decoded } = world({ picture: 'slow' });
  const entering = c.play('enter');
  await tick(30);
  assert.equal(frame().getAttribute('visibility'), 'hidden');
  assert.equal(frame().querySelector('image').hasAttribute('href'), false, 'the picture was linked before it decoded');
  decoded();
  await entering;
  assert.equal(frame().querySelector('image').getAttribute('href'), 'walker.avif');
  assert.equal(frame().getAttribute('visibility'), 'visible');
  c.destroy();
});

test('player: a picture that fails to load draws nothing and every moment settles at once', async () => {
  const { c, frame } = world({ picture: 'broken', fps: 8 });
  assert.equal(await settles(Promise.all(['enter', 'rest', 'wake', 'yes', 'success', 'greet', 'error'].map(m => c.play(m))), 300), true);
  assert.equal(frame().getAttribute('visibility'), 'hidden');
  assert.equal(frame().querySelector('image').hasAttribute('href'), false);
  c.destroy();
});

test('player: reduced motion stands the idle pose at the walk\'s final spot at once, and rest and wake swap poses without animating', async () => {
  const { c, frame, live, stage } = world({ reducedMotion: true });
  await c.play('enter');
  const plan = buildPlan(sheet, motion, stage, 54);
  assert.equal(frame().getAttribute('viewBox'), crop(motion.ref));
  assert.equal(Number(frame().getAttribute('x')), plan.at(-1).x);
  assert.notEqual(plan.at(-1).x, plan[0].x);
  const asked = live.asked;
  await c.play('rest');
  assert.equal(frame().getAttribute('viewBox'), crop(15));
  await c.play('wake');
  assert.equal(frame().getAttribute('viewBox'), crop(motion.ref));
  assert.equal(live.asked, asked, 'no animation frame was asked for');
  c.destroy();
});

test('player: with reduced motion the standing cat is never drawn left of where it sleeps, so the reveal edge cannot cut it', async () => {
  for (const shelf of [true, false]) for (const height of [40, 54, TALLEST_WALK]) {
    const { c, frame, stage } = world({ reducedMotion: true, art: { sheet: catSheet, motion: catMotion }, shelf, height });
    await c.play('enter');
    const plan = buildPlan(catSheet, catMotion, stage, Math.min(height, TALLEST_WALK));
    const sleeping = Math.min(...plan.filter(p => p.step === catMotion.steps.length - 1).map(p => p.x));
    const x = Number(frame().getAttribute('x'));
    assert.ok(x >= sleeping - 1e-9, `${shelf ? 'shelf' : 'plain card'} at ${height} px: idle stands at ${x}, left of the sleeping cat at ${sleeping}`);
    c.destroy();
  }
});

test('player: after the walk it lies asleep; wake plays the sleep frames backwards and rest plays them forwards again', async () => {
  const { c, frame, draws } = world({ fps: 30 });
  await c.play('enter');
  assert.equal(frame().getAttribute('viewBox'), crop(15));
  const drawn = draws(['viewBox']);
  await c.play('wake');
  const back = drawn.splice(0).map(frameOf);
  assert.ok(back.length >= 2, `wake drew ${back}`);
  assert.deepEqual(back, [...back].sort((a, b) => b - a), `wake plays backwards: ${back}`);
  assert.equal(back.at(-1), 12);
  await c.play('rest');
  const again = drawn.map(frameOf);
  assert.deepEqual(again, [...again].sort((a, b) => a - b), `rest plays forwards: ${again}`);
  assert.equal(again.at(-1), 15);
  c.destroy();
});

test('player: on a phone it walks out from the card edge, clipped there even when it enters from the screen edge on desktop', async () => {
  const screen = { sheet, motion: { ...motion, enter: 'screen' } };
  const desk = world({ art: screen });
  assert.equal(desk.stage.layer.firstElementChild.hasAttribute('clip-path'), false, 'desktop walks in from the screen edge unclipped');
  desk.c.destroy();
  const { c, stage, frame } = world({ phone: true, art: screen });
  assert.equal(stage.layer.firstElementChild.getAttribute('clip-path'), stage.edge);
  await c.play('enter');
  assert.equal(frame().getAttribute('visibility'), 'visible');
  c.destroy();
});

test('player: a peek walks in from the screen edge with the normal walk, stops about half out, and enter carries on from there to the rest without starting over', async () => {
  const cat = { sheet: catSheet, motion: catMotion };
  const { c, frame, draws } = world({ peek: true, art: cat, shelf: false });
  const k = 54 / catSheet.height;
  const at = () => ({ i: catSheet.frames.findIndex((f, n) => f && `${f[0]} ${f[1]} ${Math.round(f[2] * catSheet.density)} ${Math.round(f[3] * catSheet.density)}` === frame().getAttribute('viewBox')), x: Number(frame().getAttribute('x')) });
  const drawn = draws(['viewBox', 'x']);
  await c.play('peek');
  const paused = at();
  const wide = catSheet.frames[paused.i][2] * k;
  const out = (paused.x + wide + 16) / wide;
  assert.ok(out >= PEEK_OUT && out < PEEK_OUT + 0.3, `${Math.round(out * 100)}% of the frame is out past the screen edge`);
  assert.ok(drawn.length > 2, `it walked to get there: ${drawn.length} frames`);
  const xs = drawn.map(d => Number(d.split(' ').at(-1)));
  assert.ok(xs[0] + wide > -16 - 12, `the peek starts where the cat reaches the screen edge, not ${Math.round(-16 - xs[0] - wide)} px behind it`);
  assert.deepEqual(xs, [...xs].sort((a, b) => a - b), 'the peek only walks forward');
  assert.ok(Math.abs(c.spot.x - (paused.x + wide)) < 1e-6, 'the head spot is the front of the paused frame');
  assert.ok(c.spot.y > 20 && c.spot.y <= 54, `the head is ${c.spot.y} px above the floor`);
  const before = drawn.length;
  await c.play('rest');
  assert.equal(drawn.length, before, 'a peeking character does not go to sleep or walk in on its own');
  drawn.splice(0);
  await c.play('enter');
  const next = Number(drawn[0].split(' ').at(-1));
  assert.ok(next >= paused.x - 1e-6 && next - paused.x < 12, `the walk carries on from ${paused.x} to ${next}, not from the screen edge`);
  assert.equal(at().i, 119, 'and ends asleep on the card');
  c.destroy();
});

test('player: the hand peeks by waving just inside the screen edge, holds there, and bows out once the notice opens', async () => {
  const { c, frame, host } = world({ peek: true, art: { sheet: waveSheet, motion: waveMotion }, shelf: false });
  await c.play('peek');
  const x = Number(frame().getAttribute('x'));
  assert.ok(x >= -16 && x < 0, `the hand stands at ${x}, just inside the screen edge`);
  assert.ok(c.spot.y > 0);
  assert.equal(frame().getAttribute('visibility'), 'visible');
  await c.play('enter');
  const group = frame().parentNode;
  assert.equal(group.style.opacity, '0', 'it fades away after its wave, as it does without a peek');
  host.remove();
  c.destroy();
});

test('player: destroy() mid-walk removes the animal, settles the walk and leaves no animation frame', async () => {
  const { c, stage, live } = world({ fps: 8 });
  const walking = c.play('enter');
  await tick(100);
  c.destroy();
  const asked = live.asked;
  await tick(100);
  assert.equal(stage.layer.childElementCount, 0, 'the animal is gone from the stage');
  assert.equal(live.frames.size, 0, 'an animation frame is still pending');
  assert.equal(live.asked, asked, 'a new frame was asked for after destroy');
  assert.equal(await settles(walking, 50), true, 'the walk promise settles');
});

function videoWorld({ answer = 'frames', side = 'left', reducedMotion = false, art = { sheet, motion } } = {}) {
  const win = makeWindow({ reducedMotion });
  const used = art.sheet.frames.flatMap((f, i) => (f ? [i] : []));
  const bitmaps = used.map(i => ({ i, closed: false, close() { this.closed = true; } }));
  const workers = [];
  const pictures = [];
  const pen = { draws: [], clips: [], mirrored: 0 };
  win.isSecureContext = true;
  win.URL.createObjectURL = () => 'blob:worker';
  win.URL.revokeObjectURL = () => {};
  win.Path2D = class {
    constructor(d) {
      this.d = d;
    }
  };
  win.Worker = class {
    constructor() {
      if (answer === 'throw') throw new win.DOMException('blocked', 'SecurityError');
      workers.push(this);
    }
    postMessage() {
      setTimeout(() => this.onmessage?.({ data: { type: 'frames', bitmaps } }), 1);
    }
    terminate() {}
  };
  win.Image = class {
    constructor() {
      pictures.push(this);
    }
    set src(url) {
      setTimeout(() => this.onload?.(), 1);
    }
    decode() {
      return Promise.resolve();
    }
  };
  win.HTMLCanvasElement.prototype.getContext = () => ({
    setTransform() {},
    clearRect() {},
    save() {},
    restore() {},
    transform(a, b, c, d, e) {
      if (a === -1) pen.mirrored += 1;
    },
    clip(path) {
      pen.clips.push(path.d);
    },
    drawImage(bitmap, x, y, w, h) {
      pen.draws.push([bitmap.i, x, y, w, h].join(' '));
    },
  });
  const svg = makeStage(win.document);
  win.document.body.append(svg);
  const stage = drawStage(svg, { width: 300, shelf: true, walk: true, right: side === 'right', screen: 16, dpr: 1 });
  const host = win.document.createElement('div');
  win.document.body.append(host);
  const character = spriteCharacter({ sheet: { ...art.sheet, fps: 240 }, motion: art.motion, atlas: 'walker.avif', video: { codec: 'avc1.42C01E', sizes: used.map(() => 1) }, videoUrl: 'walker.avc' });
  const mount = () => character.mount(host, { height: 54, width: 300, side, phone: false, reducedMotion, colors: {}, stage });
  return { win, svg, stage, host, character, mount, workers, pictures, pen, bitmaps };
}

test('player: with decoded video it paints every plan step\'s own frame on a canvas after the stage, clipped and mirrored like the SVG walk, and never loads the picture', async () => {
  for (const side of ['left', 'right']) {
    const { svg, stage, mount, pictures, pen } = videoWorld({ side });
    const c = mount();
    await c.play('enter');
    const canvas = svg.nextElementSibling;
    assert.equal(canvas?.className, 'walk', 'the canvas sits right after the stage');
    const k = 54 / sheet.height;
    const want = buildPlan(sheet, motion, stage, 54).map(p => [p.i, p.x, stage.floor + p.y, sheet.frames[p.i][2] * k, sheet.frames[p.i][3] * k].join(' '));
    assert.ok(pen.draws.length > 5, `drew ${pen.draws.length} frames`);
    for (const d of pen.draws) assert.ok(want.includes(d), `a frame off the plan: ${d}`);
    assert.equal(pen.draws.at(-1), want.at(-1), 'ends on the last plan step');
    assert.deepEqual(new Set(pen.clips), new Set([stage.cut]), 'every frame is clipped to the stage edge');
    assert.equal(pen.clips.length, pen.draws.length);
    assert.equal(pen.mirrored, side === 'right' ? pen.draws.length : 0, `${side} side mirroring`);
    assert.equal(pictures.length, 0, 'the picture was fetched although the video decoded');
    assert.equal(stage.layer.querySelector('svg').getAttribute('visibility'), 'hidden');
    c.destroy();
    assert.equal(svg.parentNode.querySelector('canvas'), null, 'destroy() leaves the canvas behind');
  }
});

test('player: a video that cannot be decoded falls back to the picture, and the walk draws as before', async () => {
  const { stage, mount, pictures, svg } = videoWorld({ answer: 'throw' });
  const c = mount();
  await c.play('enter');
  assert.equal(pictures.length, 1);
  assert.equal(stage.layer.querySelector('image').getAttribute('href'), 'walker.avif');
  assert.equal(stage.layer.querySelector('svg').getAttribute('visibility'), 'visible');
  assert.equal(svg.parentNode.querySelector('canvas'), null);
  c.destroy();
});

test('player: exit fades the canvas out with the card', async () => {
  const { svg, mount } = videoWorld();
  const c = mount();
  await c.play('enter');
  await c.play('exit');
  assert.equal(svg.nextElementSibling.style.opacity, '0');
  c.destroy();
});

test('player: prepare() starts the one decode the mount then reuses, and does nothing for reduced motion or phones', async () => {
  const ready = videoWorld();
  ready.character.prepare({ win: ready.win, reducedMotion: false, phone: false });
  assert.equal(ready.workers.length, 1);
  const c = ready.mount();
  await c.play('enter');
  assert.equal(ready.workers.length, 1, 'the mount decoded the video a second time');
  c.destroy();
  for (const options of [{ reducedMotion: true, phone: false }, { reducedMotion: false, phone: true }]) {
    const quiet = videoWorld();
    quiet.character.prepare({ win: quiet.win, ...options });
    assert.equal(quiet.workers.length, 0, JSON.stringify(options));
  }
  const still = videoWorld({ reducedMotion: true });
  const s = still.mount();
  await s.play('enter');
  assert.equal(still.workers.length, 0, 'reduced motion decoded a video it never plays');
  assert.equal(still.pictures.length, 1);
  s.destroy();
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

test('pack-frames: a density sheet keeps sheet units, packs the picture smaller, and keeps frame numbers with 0 for frames the motion does not use', () => {
  const master = { id: 'm', fps: 12, height: 160, atlas: [400, 160], frames: [[0, 0, 100, 160, 0, -160], [100, 0, 80, 120, 4, -120], [180, 0, 60, 40, 8, -40], [240, 0, 101, 99, 0, -99]] };
  const { sheet, crops } = densitySheet(master, { steps: [{ part: 'a', frames: [1, 1] }, { part: 'b', list: [3, 1] }] }, 0.5);
  assert.equal(sheet.density, 0.5);
  assert.equal(sheet.frames.length, 4, 'frame numbers stay as on the contact sheet');
  assert.equal(sheet.frames[0], 0);
  assert.equal(sheet.frames[2], 0);
  assert.deepEqual(sheet.frames[1].slice(2), [80, 120, 4, -120], 'size and offsets stay in sheet units');
  assert.deepEqual(sheet.frames[3].slice(2), [101, 99, 0, -99]);
  assert.deepEqual(crops.map(c => [c.i, c.from, c.size]), [[1, [100, 0, 80, 120], [40, 60]], [3, [240, 0, 101, 99], [51, 50]]], 'each crop is resized the way the player crops it: round(units x density)');
  for (const c of crops) assert.deepEqual(sheet.frames[c.i].slice(0, 2), c.at, 'the sheet points at where the crop was packed');
  assert.throws(() => densitySheet(master, { steps: [{ part: 'x', frames: [4, 4] }] }, 0.5), /frame 4/);
});

const box = (name, ...parts) => {
  const body = Buffer.concat(parts);
  const head = Buffer.alloc(8);
  head.writeUInt32BE(8 + body.length);
  head.write(name, 4, 'latin1');
  return Buffer.concat([head, body]);
};

test('pack-frames: the decoder description is the avcC box under moov/trak/mdia/minf/stbl/stsd/avc1, not the first bytes that spell avcC', () => {
  const avcC = Buffer.from([1, 0x42, 0xc0, 0x1e, 0xff, 0xe1, 0, 4, 9, 9, 9, 9]);
  const decoy = Buffer.from('....avcC....');
  const sample = box('avc1', Buffer.alloc(78), box('avcC', avcC), box('btrt', Buffer.alloc(12)));
  const mp4 = Buffer.concat([
    box('ftyp', Buffer.alloc(8)),
    box('mdat', decoy),
    box('moov', box('mvhd', decoy), box('trak', box('tkhd', Buffer.alloc(84)), box('mdia', box('mdhd', Buffer.alloc(24)), box('minf', box('stbl', box('stsd', Buffer.alloc(8), sample), box('stts', Buffer.alloc(16))))))),
  ]);
  assert.deepEqual([...mp4Box(mp4)], [...avcC]);
  assert.equal(codecOf(mp4Box(mp4)), 'avc1.42C01E');
  const hevc = box('moov', box('trak', box('mdia', box('minf', box('stbl', box('stsd', Buffer.alloc(8), box('hvc1', Buffer.alloc(78))))))));
  assert.throws(() => mp4Box(hevc), /no moov\/trak\/mdia\/minf\/stbl\/stsd\/avc1 box/);
});

test('pack-frames: the video must hold one key frame, first, and every frame in display order', () => {
  const packet = (pts, flags = '__') => ({ pts: String(pts), pos: String(100 + pts), size: '10', flags });
  assert.deepEqual(samplesOf([packet(0, 'K_'), packet(1), packet(2)]).map(s => [s.pos, s.size, s.key]), [[100, 10, true], [101, 10, false], [102, 10, false]]);
  assert.throws(() => samplesOf([packet(0, 'K_'), packet(1), packet(2, 'K_')]), /one key frame/);
  assert.throws(() => samplesOf([packet(0), packet(1, 'K_')]), /one key frame/);
  assert.throws(() => samplesOf([packet(0, 'K_'), packet(2), packet(1)]), /out of order/);
});

test('player: the waving hand rises from behind the back of the stage at its corner, unclipped and at most its own height, then fades out by itself and stays gone', async () => {
  const { svg, stage, mount, pen } = videoWorld({ art: { sheet: waveSheet, motion: waveMotion } });
  const c = mount();
  await c.play('enter');
  const canvas = svg.nextElementSibling;
  const draws = pen.draws.map(d => d.split(' ').map(Number));
  assert.ok(draws.length > 5, `drew ${draws.length} frames`);
  assert.equal(pen.clips.length, 0, 'the hand is not clipped by the slanted edge');
  for (const [i, , y, , h] of draws) assert.ok(Math.abs(y + h - stage.back) < 1e-9, `frame ${i} stands at ${y + h}, not on the back of the stage at ${stage.back}`);
  assert.ok(Math.max(...draws.map(d => d[4])) <= waveMotion.tallest, 'taller than its own cap');
  const [, x, , w] = draws.at(-1);
  const stop = waveMotion.stops[waveMotion.at];
  assert.ok(Math.abs(x + w - (stop.at * 300 - stop.inset)) < 1, `ends with its right side at ${x + w}`);
  assert.equal(canvas.style.opacity, '0', 'faded out after the wave');
  await c.play('rest');
  await c.play('wake');
  assert.equal(pen.draws.length, draws.length, 'rest and wake draw nothing once the hand has gone');
  assert.ok(await settles(c.play('exit'), 5), 'exit after the hand has gone does not fade it in again');
  assert.equal(canvas.style.opacity, '0');
  c.destroy();
});

test('pack-frames: the decode check picks a fully opaque block nearest the middle and a fully clear block', () => {
  const w = 16;
  const alpha = Uint8Array.from({ length: w * 12 }, (_, p) => (p % w >= 6 && p % w <= 12 && Math.floor(p / w) >= 3 && Math.floor(p / w) <= 9 ? 255 : 0));
  const { solid, clear } = checkBlocks(alpha, w, 12);
  assert.deepEqual(clear, [0, 0]);
  assert.deepEqual(solid, [6, 4]);
  assert.throws(() => checkBlocks(new Uint8Array(w * 12).fill(255), w, 12), /fully clear/);
});

test('player: a walking animal is drawn at most TALLEST_WALK px tall, so a larger characterHeight cannot walk it off the card', async () => {
  const { c, stage, draws } = world({ height: 112 });
  const drawn = draws();
  await c.play('enter');
  const k = TALLEST_WALK / sheet.height;
  const want = buildPlan(sheet, motion, stage, TALLEST_WALK).map(p => [crop(p.i), p.x, stage.floor + p.y, sheet.frames[p.i][2] * k, sheet.frames[p.i][3] * k].join(' '));
  assert.ok(drawn.length > 5, `drew ${drawn.length} frames`);
  for (const d of drawn) assert.ok(want.includes(d), `a frame off the ${TALLEST_WALK} px plan: ${d}`);
  c.destroy();
});
