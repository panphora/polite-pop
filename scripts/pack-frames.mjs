import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const run = (cmd, args, quiet = false) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', quiet ? 'ignore' : 'inherit'] }).trim();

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

export function packFrames({ video, out, id, fps = 15, height = 160, key = '0x00FF00', similarity = 0.16, blend = 0.06, from, to, quality = 80, glide }) {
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
    const png = join(work, 'atlas.png');
    run('magick', ['-size', `${packed.width}x${packed.height}`, 'xc:none', ...crops.flatMap((c, k) => [c.file, '-geometry', `+${packed.spots[k][0]}+${packed.spots[k][1]}`, '-composite']), png]);
    run('cwebp', ['-quiet', '-q', String(quality), '-alpha_q', '90', '-exact', png, '-o', join(out, `${id}.webp`)]);
    const frames = plan.frames.map(() => null);
    crops.forEach((c, k) => {
      frames[c.i] = [packed.spots[k][0], packed.spots[k][1], c.f.w, c.f.h, c.f.dx, c.f.dy];
    });
    const sheet = { id, fps, height, width: plan.width, top: plan.top, atlas: [packed.width, packed.height], frames: frames.filter(Boolean), dropped: frames.flatMap((f, i) => (f ? [] : [i])) };
    writeFileSync(join(out, `${id}.json`), `${JSON.stringify(sheet)}\n`);
    run('magick', ['montage', '-font', '/System/Library/Fonts/Supplemental/Arial.ttf', '-pointsize', '14', ...crops.flatMap(c => ['-label', String(c.i), c.file]), '-tile', '10x', '-geometry', '+4+4', '-background', '#d9dbe0', join(out, `${id}-contact.png`)]);
    return sheet;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [video, out, id, ...rest] = process.argv.slice(2);
  if (!video || !out || !id) {
    console.error('usage: node scripts/pack-frames.mjs <green-screen video> <out folder> <id> [--fps 15] [--height 160] [--from s] [--to s] [--similarity 0.16] [--quality 80] [--glide first-last:px]  (glide: slide frames first..last, numbered as on the contact sheet, across by px per frame, for a video whose camera followed the animal)');
    process.exit(2);
  }
  const opts = {};
  for (let i = 0; i < rest.length; i += 2) opts[rest[i].replace(/^--/, '')] = rest[i] === '--glide' ? rest[i + 1].split(/[-:]/).map(Number) : Number(rest[i + 1]);
  const sheet = packFrames({ video, out, id, ...opts });
  console.log(`${id}: ${sheet.frames.length} frames at ${sheet.fps} fps, ${sheet.width}x${sheet.top} travel box, atlas ${sheet.atlas.join('x')}${sheet.dropped.length ? `, ${sheet.dropped.length} empty frames dropped` : ''}`);
}
