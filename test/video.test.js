import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { unblend, decodeVideo } from '../src/video/worker.js';
import WORKER from '../src/video/worker-source.js';
import { holdVideo, prepareVideo, VIDEO_GRACE, VIDEO_TIMEOUT } from '../src/video/frames.js';
import { makeWindow, tick } from './helpers/dom.js';

const FPS = 12;
const VIDEO = { codec: 'avc1.42C01E', description: Buffer.from([1, 0x42, 0xc0, 0x1e]).toString('base64'), integrity: 'sha384-abc', size: [8, 32], half: 16, inset: 2, matte: '#2A211B', sizes: [10, 10, 10], check: { solid: [0, 0], clear: [4, 4] } };
const FRAMES = [[8, 8], [6, 8], [8, 6]];
const JOB = { url: 'https://cdn.example/v2/characters/cat.avc', video: VIDEO, frames: FRAMES, fps: FPS };

function fakeEnv({ supported = true, status = 200, order = null, drawThrowsAt = -1, alpha = (k, x, y) => (x >= 4 && y >= 4 ? 0 : 255), flushError = null, missing = null } = {}) {
  const seen = { frames: [], bitmaps: [] };
  let drawn = -1;
  const ctx = {
    drawImage(frame) {
      if (frame.k === drawThrowsAt) throw new Error('drawImage failed');
      drawn = frame.k;
    },
    getImageData(x, y, w, h) {
      const data = new Uint8ClampedArray(w * h * 4);
      const inAlpha = y >= VIDEO.half;
      for (let p = 0; p < w * h; p++) {
        const v = inAlpha ? alpha(drawn, p % w, Math.floor(p / w)) : 40 + drawn;
        data.set([v, v, v, 255], p * 4);
      }
      return { data, width: w, height: h };
    },
  };
  const env = {
    atob: s => Buffer.from(s, 'base64').toString('latin1'),
    fetch: async (url, init) => {
      seen.fetch = { url, init };
      if (status === 0) throw new TypeError('Failed to fetch');
      return { ok: status === 200, status, arrayBuffer: async () => new Uint8Array(30).buffer };
    },
    createImageBitmap: async image => {
      const bitmap = { image, closed: false, close() { this.closed = true; } };
      seen.bitmaps.push(bitmap);
      return bitmap;
    },
    OffscreenCanvas: class {
      getContext() {
        return ctx;
      }
    },
    EncodedVideoChunk: class {
      constructor(init) {
        Object.assign(this, init);
      }
    },
    VideoDecoder: class {
      static async isConfigSupported(config) {
        seen.config = config;
        return { supported };
      }
      constructor({ output }) {
        this.output = output;
        this.state = 'unconfigured';
        this.chunks = [];
      }
      configure() {
        this.state = 'configured';
      }
      decode(chunk) {
        this.chunks.push(chunk);
      }
      async flush() {
        for (const n of order || this.chunks.map((_, i) => i)) {
          const frame = { k: Math.round((this.chunks[n].timestamp * FPS) / 1e6), timestamp: this.chunks[n].timestamp, closed: false, close() { this.closed = true; } };
          seen.frames.push(frame);
          this.output(frame);
        }
        if (flushError) throw flushError;
      }
      close() {
        this.state = 'closed';
      }
    },
  };
  if (missing) delete env[missing];
  return { env, seen };
}

test('video worker: each frame lands in the slot its timestamp names, even when the decoder hands frames back out of order', async () => {
  const { env } = fakeEnv({ order: [2, 0, 1] });
  const bitmaps = await decodeVideo(JOB, env);
  assert.deepEqual(bitmaps.map(b => [b.image.width, b.image.height, b.image.data[0]]), [[8, 8, 40], [6, 8, 41], [8, 6, 42]]);
});

test('video worker: un-blending takes the matte back out of half-transparent pixels and clears nearly invisible ones', () => {
  const matte = [42, 33, 27];
  const a = 128;
  const flat = [200, 100, 50].map((c, i) => Math.round((c * a + matte[i] * (255 - a)) / 255));
  const colour = new Uint8ClampedArray([...flat, 255, 90, 90, 90, 255]);
  const alpha = new Uint8ClampedArray([a, a, a, 255, 2, 2, 2, 255]);
  unblend(colour, alpha, matte);
  for (const [got, want] of [[colour[0], 200], [colour[1], 100], [colour[2], 50]]) assert.ok(Math.abs(got - want) <= 1, `${got} is not ${want}`);
  assert.equal(colour[3], a);
  assert.deepEqual([...colour.slice(4)], [0, 0, 0, 0]);
});

test('video worker: every VideoFrame is closed even when drawing one throws, and the bitmaps made so far are closed with the failure', async () => {
  const { env, seen } = fakeEnv({ drawThrowsAt: 1 });
  await assert.rejects(decodeVideo(JOB, env), error => error.stage === 'decode');
  assert.equal(seen.frames.length, 3);
  assert.ok(seen.frames.every(frame => frame.closed), 'a VideoFrame was left open');
  assert.ok(seen.bitmaps.length > 0 && seen.bitmaps.every(bitmap => bitmap.closed), 'a bitmap was left open');
});

test('video worker: the fetch carries the integrity hash and no cookies, and each failure names its stage', async () => {
  const { env, seen } = fakeEnv();
  await decodeVideo(JOB, env);
  assert.equal(seen.fetch.url, JOB.url);
  assert.deepEqual({ ...seen.fetch.init, priority: undefined }, { integrity: VIDEO.integrity, mode: 'cors', credentials: 'omit', priority: undefined });
  assert.deepEqual([...seen.config.description], [1, 0x42, 0xc0, 0x1e]);
  const stage = async options => {
    const { env: broken } = fakeEnv(options);
    return decodeVideo(JOB, broken).then(() => 'none', error => error.stage);
  };
  assert.equal(await stage({ missing: 'VideoDecoder' }), 'support');
  assert.equal(await stage({ supported: false }), 'support');
  assert.equal(await stage({ status: 0 }), 'fetch');
  assert.equal(await stage({ status: 404 }), 'fetch');
  assert.equal(await stage({ flushError: new Error('Decoding error.') }), 'decode');
  assert.equal(await stage({ alpha: (k, x, y) => (x >= 4 && y >= 4 ? 16 : 235) }), 'check', 'limited-range alpha read as full range must fail the check');
});

test('video worker: the decode check reads the frame the index names', async () => {
  const job = { ...JOB, video: { ...VIDEO, check: { ...VIDEO.check, frame: 1 } } };
  const good = (x, y) => (x >= 4 && y >= 4 ? 0 : 255);
  const { env } = fakeEnv({ alpha: (k, x, y) => (k === 0 ? 0 : good(x, y)) });
  await decodeVideo(job, env);
  const { env: broken } = fakeEnv({ alpha: (k, x, y) => (k === 1 ? 0 : good(x, y)) });
  assert.equal(await decodeVideo(job, broken).then(() => 'none', error => error.stage), 'check');
});

test('video worker: the generated source runs as a classic worker script and answers a job', async () => {
  const posted = [];
  const { env } = fakeEnv();
  const scope = { ...env, postMessage: (data, transfer) => posted.push([data, transfer]) };
  vm.runInNewContext(WORKER, { self: scope, Uint8Array, Uint8ClampedArray, Math, Object, Error, Promise, String, Array, parseInt });
  assert.equal(typeof scope.onmessage, 'function');
  await scope.onmessage({ data: JOB });
  assert.equal(posted[0][0].type, 'frames');
  assert.equal(posted[0][1], posted[0][0].bitmaps, 'the bitmaps are transferred, not copied');
});

function workerWindow(answer, { secure = true } = {}) {
  const win = makeWindow();
  const made = [];
  const timers = [];
  const revoked = [];
  win.isSecureContext = secure;
  win.URL.createObjectURL = () => `blob:${made.length}`;
  win.URL.revokeObjectURL = url => revoked.push(url);
  win.setTimeout = (fn, ms) => timers.push({ fn, ms, live: true });
  win.clearTimeout = id => {
    if (timers[id - 1]) timers[id - 1].live = false;
  };
  win.Worker = class {
    constructor(url) {
      if (answer() === 'throw') throw new win.DOMException('blocked', 'SecurityError');
      this.url = url;
      this.terminated = false;
      made.push(this);
    }
    postMessage(job) {
      this.job = job;
      const kind = answer();
      setTimeout(() => {
        if (kind === 'frames') this.onmessage?.({ data: { type: 'frames', bitmaps: [1, 2, 3].map(n => ({ n, closed: false, close() { this.closed = true; } })) } });
        else if (kind === 'error-event') this.onerror?.({ preventDefault() {} });
        else if (kind !== 'silent') this.onmessage?.({ data: { type: 'error', stage: kind, message: kind } });
      }, 1);
    }
    terminate() {
      this.terminated = true;
    }
  };
  const fire = ms => timers.filter(t => t.live && t.ms === ms).forEach(t => {
    t.live = false;
    t.fn();
  });
  return { win, made, timers, revoked, fire };
}

test('video frames: one decode per window and video serves prepare() and every mount, and its worker is stopped once it answers', async () => {
  const { win, made, revoked } = workerWindow(() => 'frames');
  prepareVideo(win, JOB);
  const a = holdVideo(win, JOB);
  const b = holdVideo(win, JOB);
  const [x, y] = await Promise.all([a.ready, b.ready]);
  assert.equal(made.length, 1, 'a second worker downloads and decodes the same video again');
  assert.equal(x, y);
  assert.equal(x.length, 3);
  assert.equal(made[0].terminated, true);
  assert.deepEqual(revoked, [made[0].url]);
  assert.deepEqual(made[0].job, JOB);
});

test('video frames: a blocked worker or a failed decode falls back and the window stops trying, but a failed fetch lets the next mount try again', async () => {
  for (const kind of ['throw', 'error-event', 'decode', 'support', 'check']) {
    const { win, made } = workerWindow(() => kind);
    assert.equal(await holdVideo(win, JOB).ready, null, kind);
    assert.equal(holdVideo(win, JOB), null, `after ${kind} the next mount still tries the video`);
    assert.ok(made.every(w => w.terminated), kind);
  }
  const { win, made } = workerWindow(() => 'fetch');
  assert.equal(await holdVideo(win, JOB).ready, null);
  const again = holdVideo(win, JOB);
  assert.ok(again, 'a fetch that failed once is never tried again');
  await again.ready;
  assert.equal(made.length, 2);
});

test('video frames: a worker that never answers is stopped at the watchdog and the walk falls back', async () => {
  const { win, made, fire } = workerWindow(() => 'silent');
  const held = holdVideo(win, JOB);
  await tick(5);
  fire(VIDEO_TIMEOUT);
  assert.equal(await held.ready, null);
  assert.equal(made[0].terminated, true);
});

test('video frames: the last release closes every bitmap after a grace period, and a mount inside it keeps them', async () => {
  const { win, fire } = workerWindow(() => 'frames');
  const first = holdVideo(win, JOB);
  const bitmaps = await first.ready;
  first.release();
  first.release();
  const second = holdVideo(win, JOB);
  fire(VIDEO_GRACE);
  await tick(1);
  assert.ok(bitmaps.every(b => !b.closed), 'a remount inside the grace period lost its frames');
  assert.equal(await second.ready, bitmaps);
  second.release();
  fire(VIDEO_GRACE);
  await tick(1);
  assert.ok(bitmaps.every(b => b.closed), 'bitmaps stay in memory after the last mount let go');
});

test('video frames: without a Worker, or on a page that is not a secure context, nothing is decoded', () => {
  const plain = workerWindow(() => 'frames');
  delete plain.win.Worker;
  assert.equal(holdVideo(plain.win, JOB), null);
  const insecure = workerWindow(() => 'frames', { secure: false });
  prepareVideo(insecure.win, JOB);
  assert.equal(holdVideo(insecure.win, JOB), null);
  assert.equal(insecure.made.length, 0);
});
