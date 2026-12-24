import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const run = (cmd, args, quiet = false) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', quiet ? 'ignore' : 'inherit'] }).trim();
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const AVIF = { quality: 40, alpha: 25, speed: 4 };
// The hedgehog's spines make the largest picture: a coarser alpha edge and the slowest encoder keep it under the 250 KB art budget at colour quality 40.
export const AVIF_FOR = { hedgehog: { alpha: 20, speed: 0 } };
export const VIDEO = { crf: 30, preset: 'veryslow', margin: 8, matte: '2A211B' };
export const VIDEO_FOR = {};
const AVC_PATH = ['moov', 'trak', 'mdia', 'minf', 'stbl', 'stsd', 'avc1', 'avcC'];
const BOX_FIELDS = { stsd: 8, avc1: 78 };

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

export function mp4Box(buf, path = AVC_PATH) {
  let from = 0;
  let to = buf.length;
  path.forEach((name, depth) => {
    let found = null;
    for (let at = from; at + 8 <= to;) {
      const size = buf.readUInt32BE(at);
      if (size < 8 || at + size > to) break;
      if (buf.toString('latin1', at + 4, at + 8) === name) {
        found = [at + 8 + (BOX_FIELDS[name] || 0), at + size];
        break;
      }
      at += size;
    }
    if (!found) throw new Error(`the encoded video has no ${path.slice(0, depth + 1).join('/')} box`);
    [from, to] = found;
  });
  return buf.subarray(from, to);
}

export const codecOf = avcC => `avc1.${[...avcC.subarray(1, 4)].map(b => b.toString(16).padStart(2, '0').toUpperCase()).join('')}`;

export function samplesOf(packets) {
  const list = packets.map(p => ({ pos: Number(p.pos), size: Number(p.size), key: String(p.flags).startsWith('K'), pts: Number(p.pts) }));
  if (!list.length || !list[0].key || list.slice(1).some(p => p.key)) throw new Error('the encoded video must have exactly one key frame, the first');
  if (list.some((p, n) => n && p.pts <= list[n - 1].pts)) throw new Error('the encoded video stores frames out of order: B-frames must be off');
  return list;
}

export function checkBlocks(alpha, w, h) {
  const every = (x, y, want) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (alpha[(y + j) * w + x + i] !== want) return false;
    return true;
  };
  let solid = null;
  let clear = null;
  let best = Infinity;
  for (let y = 0; y + 4 <= h; y++) {
    for (let x = 0; x + 4 <= w; x++) {
      if (!clear && every(x, y, 0)) clear = [x, y];
      const d = (x + 2 - w / 2) ** 2 + (y + 2 - h / 2) ** 2;
      if (d < best && every(x, y, 255)) {
        solid = [x, y];
        best = d;
      }
    }
  }
  if (!solid || !clear) throw new Error('no frame has a fully opaque and a fully clear 4x4 block for the decode check');
  return { solid, clear };
}

export function packVideo({ atlas, master, motion = null, density = 0.75, out, id = master.id }) {
  const { sheet, crops } = densitySheet(master, motion, density);
  const { crf, preset, margin, matte } = { ...VIDEO, ...VIDEO_FOR[id] };
  const widest = Math.max(...crops.map(c => c.size[0]));
  const width = widest + (widest % 2);
  const half = Math.ceil((Math.max(...crops.map(c => c.size[1])) + 2 * margin) / 16) * 16;
  const work = mkdtempSync(join(tmpdir(), 'pp-video-'));
  try {
    const cell = n => join(work, `c${String(n).padStart(4, '0')}.png`);
    run('magick', [atlas, '-write', 'mpr:a', '+delete', ...crops.flatMap((c, n) => ['(', 'mpr:a', '-crop', `${c.from[2]}x${c.from[3]}+${c.from[0]}+${c.from[1]}`, '+repage', '-filter', 'Lanczos', '-resize', `${c.size[0]}x${c.size[1]}!`, '-background', 'none', '-gravity', 'NorthWest', '-splice', `0x${margin}`, '-extent', `${width}x${half}`, '-write', cell(n), '+delete', ')']), 'null:']);
    const check = crops.reduce((found, c, n) => {
      if (found) return found;
      const [w0, h0] = c.size;
      const rgba = execFileSync('magick', [cell(n), '-crop', `${w0}x${h0}+0+${margin}`, '+repage', '-depth', '8', 'RGBA:-'], { maxBuffer: 64 << 20 });
      try {
        return { ...checkBlocks(Uint8Array.from({ length: w0 * h0 }, (_, p) => rgba[p * 4 + 3]), w0, h0), ...(n && { frame: n }) };
      } catch (error) {
        if (n === crops.length - 1) throw error;
        return null;
      }
    }, null);
    const graph = [
      '[0:v]format=rgba,split=2[c][a]',
      `color=c=0x${matte}:s=${width}x${half}:r=${sheet.fps},format=rgba[bg]`,
      '[bg][c]overlay=shortest=1:format=rgb,format=rgb24[top]',
      '[a]alphaextract,format=rgb24[bot]',
      '[top][bot]vstack,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=iec61966-2-1:colorspace=bt709:range=tv[v]',
    ].join(';');
    const mp4 = join(work, `${id}.mp4`);
    run('ffmpeg', ['-loglevel', 'error', '-framerate', String(sheet.fps), '-i', join(work, 'c%04d.png'), '-filter_complex', graph, '-map', '[v]', '-c:v', 'libx264', '-profile:v', 'baseline', '-level:v', '3.0', '-crf', String(crf), '-preset', preset, '-g', '999', '-bf', '0', '-x264-params', 'scenecut=0', '-an', mp4]);
    const samples = samplesOf(JSON.parse(run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts,pos,size,flags', '-of', 'json', mp4])).packets);
    if (samples.length !== crops.length) throw new Error(`the encoded video holds ${samples.length} frames, not ${crops.length}`);
    const file = readFileSync(mp4);
    const avcC = mp4Box(file);
    const bytes = Buffer.concat(samples.map(s => file.subarray(s.pos, s.pos + s.size)));
    const video = {
      codec: codecOf(avcC),
      description: Buffer.from(avcC).toString('base64'),
      integrity: `sha384-${createHash('sha384').update(bytes).digest('base64')}`,
      size: [width, 2 * half],
      half,
      inset: margin,
      matte: `#${matte}`,
      sizes: samples.map(s => s.size),
      check,
    };
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, `${id}.avc`), bytes);
    writeFileSync(join(out, `${id}.video.json`), `${JSON.stringify(video)}\n`);
    return video;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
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
  packVideo({ atlas, master, motion, density, out, id });
  return next;
}

export function packFrames({ video, out, id, fps = 12, height = 160, key = '0x00FF00', similarity = 0.16, blend = 0.06, from, to, glide, density = 0.75, motion = null }) {
  const work = mkdtempSync(join(tmpdir(), 'pp-frames-'));
  try {
    const range = [...(from != null ? ['-ss', String(from)] : []), ...(to != null ? ['-to', String(to)] : [])];
    run('ffmpeg', ['-loglevel', 'error', ...range, '-i', video, '-vf', `fps=${fps},chromakey=${key}:${similarity}:${blend},despill=type=${/^0x0000FF$/i.test(key) ? 'blue' : 'green'}`, '-pix_fmt', 'rgba', join(work, 'f%04d.png')]);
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
  const repacking = args[0] === '--repack' || args[0] === '--video';
  const videoOnly = args[0] === '--video';
  const words = [];
  const opts = {};
  for (let i = repacking ? 1 : 0; i < args.length; i += 1) {
    if (!args[i].startsWith('--')) {
      words.push(args[i]);
      continue;
    }
    const name = args[i].slice(2);
    const value = args[(i += 1)];
    opts[name] = name === 'glide' ? value.split(/[-:]/).map(Number) : name === 'motion' ? JSON.parse(readFileSync(value, 'utf8')) : name === 'key' ? value : Number(value);
  }
  if (words.length !== (repacking ? 4 : 3)) {
    console.error([
      'usage: node scripts/pack-frames.mjs <green-screen video> <out folder> <id> [--fps 12] [--height 160] [--density 0.75] [--motion <id>.motion.json] [--from s] [--to s] [--similarity 0.16] [--key 0x00FF00] [--glide first-last:px]',
      '       node scripts/pack-frames.mjs --repack <master png> <master json> <out folder> <id> [--density 0.75] [--motion <id>.motion.json]',
      '       node scripts/pack-frames.mjs --video <master png> <master json> <out folder> <id> [--density 0.75] [--motion <id>.motion.json]',
      'A video pack writes <id>-master.png and <id>-master.json (every frame at full size, numbered as on <id>-contact.png), then <id>.png, <id>.avif and <id>.sheet.json at the density, holding only the frames the motion uses.',
      '--repack makes <id>.avif, <id>.sheet.json, <id>.avc and <id>.video.json again from a master, for example after a motion edit uses a frame the sheet does not hold. --video makes only <id>.avc and <id>.video.json, and refuses when <id>.sheet.json in the out folder was packed from a different master, motion or density. glide: slide frames first..last across by px per frame, for a video whose camera followed the animal.',
    ].join('\n'));
    process.exit(2);
  }
  const out = repacking ? words[2] : words[1];
  if (videoOnly) {
    const master = JSON.parse(readFileSync(words[1], 'utf8'));
    const shipped = JSON.parse(readFileSync(join(out, `${words[3]}.sheet.json`), 'utf8'));
    const { sheet } = densitySheet(master, opts.motion || null, opts.density ?? 0.75);
    if (JSON.stringify(sheet.frames) !== JSON.stringify(shipped.frames)) {
      console.error(`${words[3]}.sheet.json in ${out} was packed from a different master, motion or density: run --repack instead`);
      process.exit(1);
    }
    const video = packVideo({ atlas: words[0], master, out, id: words[3], ...opts });
    console.log(`${words[3]}: ${video.sizes.length} frames, ${video.codec}, ${video.size.join('x')}, ${words[3]}.avc ${statSync(join(out, `${words[3]}.avc`)).size} bytes`);
    process.exit(0);
  }
  const sheet = repacking
    ? repack({ atlas: words[0], master: JSON.parse(readFileSync(words[1], 'utf8')), out, id: words[3], ...opts })
    : packFrames({ video: words[0], out, id: words[2], ...opts });
  console.log(`${sheet.id}: ${sheet.frames.filter(Boolean).length} of ${sheet.frames.length} frames at ${sheet.fps} fps, density ${sheet.density}, atlas ${sheet.atlas.join('x')}, ${sheet.id}.avif ${statSync(join(out, `${sheet.id}.avif`)).size} bytes`);
}
