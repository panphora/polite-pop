import WORKER from './worker-source.js';

export const VIDEO_TIMEOUT = 20000;
export const VIDEO_GRACE = 10000;
const refused = new WeakSet();
const caches = new WeakMap();

const usable = win => !refused.has(win) && win.isSecureContext !== false && typeof win.Worker === 'function' && typeof win.Blob === 'function' && typeof win.URL?.createObjectURL === 'function';

function decode(win, job) {
  return new Promise(resolve => {
    let worker = null;
    let link = '';
    let timer = 0;
    const finish = (bitmaps, stage) => {
      win.clearTimeout(timer);
      if (worker) {
        worker.onmessage = worker.onerror = null;
        worker.terminate();
      }
      if (link) win.URL.revokeObjectURL(link);
      if (!bitmaps && stage !== 'fetch') refused.add(win);
      resolve(bitmaps);
    };
    try {
      link = win.URL.createObjectURL(new win.Blob([WORKER], { type: 'text/javascript' }));
      worker = new win.Worker(link);
    } catch {
      finish(null, 'worker');
      return;
    }
    timer = win.setTimeout(() => finish(null, 'timeout'), VIDEO_TIMEOUT);
    worker.onerror = event => {
      event.preventDefault?.();
      finish(null, 'worker');
    };
    worker.onmessage = ({ data }) => finish(data?.type === 'frames' ? data.bitmaps : null, data?.stage);
    worker.postMessage(job);
  });
}

function entry(win, job) {
  let cache = caches.get(win);
  if (!cache) caches.set(win, (cache = new Map()));
  let held = cache.get(job.url);
  if (!held) {
    held = { users: 0, timer: 0 };
    held.ready = decode(win, job).then(bitmaps => {
      if (!bitmaps && cache.get(job.url) === held) cache.delete(job.url);
      return bitmaps;
    });
    cache.set(job.url, held);
  }
  return held;
}

const known = (win, job) => Boolean(caches.get(win)?.has(job.url));

export function prepareVideo(win, job) {
  if (known(win, job) || usable(win)) entry(win, job);
}

export function holdVideo(win, job) {
  if (!known(win, job) && !usable(win)) return null;
  const held = entry(win, job);
  held.users += 1;
  win.clearTimeout(held.timer);
  let released = false;
  return {
    ready: held.ready,
    release() {
      if (released) return;
      released = true;
      held.users -= 1;
      if (held.users) return;
      held.timer = win.setTimeout(() => {
        const cache = caches.get(win);
        if (cache?.get(job.url) === held) cache.delete(job.url);
        held.ready.then(bitmaps => bitmaps?.forEach(bitmap => bitmap.close()));
      }, VIDEO_GRACE);
    },
  };
}
