import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const run = (cmd, args, quiet = false) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', quiet ? 'ignore' : 'inherit'] }).trim();
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const AVIF = { quality: 40, alpha: 25, speed: 4 };
// The hedgehog's spines make the largest picture: a coarser alpha edge and the slowest encoder keep it under the 250 KB art budget at colour quality 40.
export const AVIF_FOR = { hedgehog: { alpha: 20, speed: 0 } };

export function shelfPack(sizes, maxWidth = 2048, gap = 2) {
  let x = 0;
  let y = 0;
  let row = 0;
  let width = 0;
  const spots = sizes.map(([w, h]) => {
    if (x && x + w > maxWidth) {
      x = 0;
      y += row + gap;
      row = 0;
    }
    const spot = [x, y];
    x += w + gap;
    row = Math.max(row, h);
    width = Math.max(width, x - gap);
    return spot;
  });
  return { spots, width, height: y + row };
}

export function layout(boxes, height, glide) {
  const kept = boxes.filter(Boolean);
  if (!kept.length) throw new Error('no frame has anything left after removing the green');
  const tallest = Math.max(...kept.map(b => b.h));
  const scale = height / tallest;
  const floor = Math.max(...kept.map(b => b.y + b.h));
  const left = Math.min(...kept.map(b => b.x));
  const frames = boxes.map(b => {
    if (!b) return null;
    const w = Math.max(1, Math.round(b.w * scale));
    const h = Math.max(1, Math.round(b.h * scale));
    return { w, h, dx: Math.round((b.x - left) * scale), dy: Math.round((b.y + b.h - floor) * scale) - h };
  });
  if (glide) {
    const [a, b, speed] = glide;
    frames.forEach((f, i) => {
      if (f && i > a) f.dx += Math.round((Math.min(i, b) - a) * speed);
    });
  }
  const width = Math.max(...frames.filter(Boolean).map(f => f.dx + f.w));
  const top = -Math.min(...frames.filter(Boolean).map(f => f.dy));
  return { scale, frames, width, top };
}

export function densitySheet(master, motion, density) {
  const scale = master.density || 1;
  const used = motion ? [...new Set(motion.steps.flatMap(s => s.list || span(...s.frames)))].sort((a, b) => a - b) : master.frames.flatMap((f, i) => (f ? [i] : []));
  for (const i of used) if (!master.frames[i]) throw new Error(`the motion uses frame ${i}, which the ${master.id} sheet does not have`);
  const sizes = used.map(i => [Math.round(master.frames[i][2] * density), Math.round(master.frames[i][3] * density)]);
  const packed = shelfPack(sizes, 2048, 2);
  const frames = master.frames.map(() => 0);
  used.forEach((i, n) => {
    const [, , w, h, dx, dy] = master.frames[i];
    frames[i] = [packed.spots[n][0], packed.spots[n][1], w, h, dx, dy];
  });
  const crops = used.map((i, n) => {
    const [sx, sy, w, h] = master.frames[i];
    return { i, from: [sx, sy, Math.round(w * scale), Math.round(h * scale)], size: sizes[n], at: packed.spots[n] };
  });
  return { sheet: { id: master.id, fps: master.fps, height: master.height, density, atlas: [packed.width, packed.height], frames }, crops };
}

export function repack({ atlas, master, motion = null, density = 0.75, out, id = master.id }) {
  const { sheet, crops } = densitySheet(master, motion, density);
  mkdirSync(out, { recursive: true });
  const png = join(out, `${id}.png`);
  run('magick', [atlas, '-write', 'mpr:a', '+delete', '-size', `${sheet.atlas[0]}x${sheet.atlas[1]}`, 'xc:none',
    ...crops.flatMap(c => ['(', 'mpr:a', '-crop', `${c.from[2]}x${c.from[3]}+${c.from[0]}+${c.from[1]}`, '+repage', '-filter', 'Lanczos', '-resize', `${c.size[0]}x${c.size[1]}!`, ')', '-geometry', `+${c.at[0]}+${c.at[1]}`, '-composite']), png]);
  const avif = { ...AVIF, ...AVIF_FOR[id] };
  run('avifenc', ['-q', String(avif.quality), '--qalpha', String(avif.alpha), '-s', String(avif.speed), png, join(out, `${id}.avif`)], true);
  const next = { ...sheet, id };
  writeFileSync(join(out, `${id}.sheet.json`), `${JSON.stringify(next)}\n`);
  return next;
}

export function packFrames({ video, out, id, fps = 12, height = 160, key = '0x00FF00', similarity = 0.16, blend = 0.06, from, to, glide, density = 0.75, motion = null }) {
  const work = mkdtempSync(join(tmpdir(), 'pp-frames-'));
  try {
    const range = [...(from != null ? ['-ss', String(from)] : []), ...(to != null ? ['-to', String(to)] : [])];
    run('ffmpeg', ['-loglevel', 'error', ...range, '-i', video, '-vf', `fps=${fps},chromakey=${key}:${similarity}:${blend},despill=type=green`, '-pix_fmt', 'rgba', join(work, 'f%04d.png')]);
    const names = readdirSync(work).filter(n => /^f\d+\.png$/.test(n)).sort();
    const boxes = names.map(n => {
      const m = /^(\d+)x(\d+)\+(\d+)\+(\d+)$/.exec(run('magick', [join(work, n), '-alpha', 'extract', '-threshold', '12%', '-format', '%@', 'info:'], true));
      if (!m) return null;
      const [w, h, x, y] = m.slice(1).map(Number);
      return w > 2 && h > 2 ? { w, h, x, y } : null;
    });
    const plan = layout(boxes, height, glide);
    const crops = [];
    plan.frames.forEach((f, i) => {
      if (!f) return;
      const b = boxes[i];
      const file = join(work, `c${String(i).padStart(4, '0')}.png`);
      run('magick', [join(work, names[i]), '-crop', `${b.w}x${b.h}+${b.x}+${b.y}`, '+repage', '-filter', 'Lanczos', '-resize', `${f.w}x${f.h}!`, file]);
      crops.push({ i, f, file });
    });
    const packed = shelfPack(crops.map(c => [c.f.w, c.f.h]));
    mkdirSync(out, { recursive: true });
    const atlas = join(out, `${id}-master.png`);
    run('magick', ['-size', `${packed.width}x${packed.height}`, 'xc:none', ...crops.flatMap((c, k) => [c.file, '-geometry', `+${packed.spots[k][0]}+${packed.spots[k][1]}`, '-composite']), atlas]);
    const frames = plan.frames.map(() => 0);
    crops.forEach((c, k) => {
      frames[c.i] = [packed.spots[k][0], packed.spots[k][1], c.f.w, c.f.h, c.f.dx, c.f.dy];
    });
    const master = { id, fps, height, atlas: [packed.width, packed.height], frames };
    writeFileSync(join(out, `${id}-master.json`), `${JSON.stringify(master)}\n`);
    run('magick', ['montage', '-font', '/System/Library/Fonts/Supplemental/Arial.ttf', '-pointsize', '14', ...crops.flatMap(c => ['-label', String(c.i), c.file]), '-tile', '10x', '-geometry', '+4+4', '-background', '#d9dbe0', join(out, `${id}-contact.png`)]);
    return repack({ atlas, master, motion, density, out, id });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const repacking = args[0] === '--repack';
  const words = [];
  const opts = {};
  for (let i = repacking ? 1 : 0; i < args.length; i += 1) {
    if (!args[i].startsWith('--')) {
      words.push(args[i]);
      continue;
    }
    const name = args[i].slice(2);
    const value = args[(i += 1)];
    opts[name] = name === 'glide' ? value.split(/[-:]/).map(Number) : name === 'motion' ? JSON.parse(readFileSync(value, 'utf8')) : Number(value);
  }
  if (words.length !== (repacking ? 4 : 3)) {
    console.error([
      'usage: node scripts/pack-frames.mjs <green-screen video> <out folder> <id> [--fps 12] [--height 160] [--density 0.75] [--motion <id>.motion.json] [--from s] [--to s] [--similarity 0.16] [--glide first-last:px]',
      '       node scripts/pack-frames.mjs --repack <master png> <master json> <out folder> <id> [--density 0.75] [--motion <id>.motion.json]',
      'A video pack writes <id>-master.png and <id>-master.json (every frame at full size, numbered as on <id>-contact.png), then <id>.png, <id>.avif and <id>.sheet.json at the density, holding only the frames the motion uses.',
      '--repack makes <id>.avif and <id>.sheet.json again from a master, for example after a motion edit uses a frame the sheet does not hold. glide: slide frames first..last across by px per frame, for a video whose camera followed the animal.',
    ].join('\n'));
    process.exit(2);
  }
  const out = repacking ? words[2] : words[1];
  const sheet = repacking
    ? repack({ atlas: words[0], master: JSON.parse(readFileSync(words[1], 'utf8')), out, id: words[3], ...opts })
    : packFrames({ video: words[0], out, id: words[2], ...opts });
  console.log(`${sheet.id}: ${sheet.frames.filter(Boolean).length} of ${sheet.frames.length} frames at ${sheet.fps} fps, density ${sheet.density}, atlas ${sheet.atlas.join('x')}, ${sheet.id}.avif ${statSync(join(out, `${sheet.id}.avif`)).size} bytes`);
}
