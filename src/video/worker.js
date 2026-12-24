const fail = (stage, message) => Object.assign(new Error(message), { stage });

export function unblend(colour, alpha, matte) {
  for (let p = 0; p < colour.length; p += 4) {
    const a = alpha[p];
    if (a < 3) {
      colour[p] = colour[p + 1] = colour[p + 2] = colour[p + 3] = 0;
      continue;
    }
    const f = a / 255;
    const g = 1 - f;
    colour[p] = (colour[p] - matte[0] * g) / f;
    colour[p + 1] = (colour[p + 1] - matte[1] * g) / f;
    colour[p + 2] = (colour[p + 2] - matte[2] * g) / f;
    colour[p + 3] = a;
  }
  return colour;
}

const blockMean = (data, w, [x, y]) => {
  let sum = 0;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) sum += data[((y + j) * w + x + i) * 4];
  return sum / 16;
};

export async function decodeVideo({ url, video, frames, fps }, env) {
  if (typeof env.VideoDecoder !== 'function' || typeof env.EncodedVideoChunk !== 'function' || typeof env.OffscreenCanvas !== 'function') throw fail('support', 'this browser cannot decode video in a worker');
  const config = { codec: video.codec, description: Uint8Array.from(env.atob(video.description), c => c.charCodeAt(0)), codedWidth: video.size[0], codedHeight: video.size[1], optimizeForLatency: true };
  const support = await env.VideoDecoder.isConfigSupported(config).catch(() => null);
  if (!support?.supported) throw fail('support', `${video.codec} is not supported here`);
  let answer;
  try {
    answer = await env.fetch(url, { integrity: video.integrity, mode: 'cors', credentials: 'omit', priority: 'low' });
  } catch (error) {
    throw fail('fetch', error.message);
  }
  if (!answer.ok) throw fail('fetch', `${url} answered ${answer.status}`);
  const bytes = new Uint8Array(await answer.arrayBuffer());
  const [W, H] = video.size;
  const ctx = new env.OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true });
  const matte = [1, 3, 5].map(i => parseInt(video.matte.slice(i, i + 2), 16));
  const count = video.sizes.length;
  const bitmaps = new Array(count).fill(null);
  const made = [];
  let broken = null;
  const take = frame => {
    const k = Math.round((frame.timestamp * fps) / 1e6);
    try {
      ctx.drawImage(frame, 0, 0, W, H);
    } finally {
      frame.close();
    }
    if (!frames[k] || made[k]) throw fail('decode', `the decoder returned frame ${k}, which the index does not hold`);
    const [w, h] = frames[k];
    const colour = ctx.getImageData(0, video.inset, w, h);
    const alpha = ctx.getImageData(0, video.half + video.inset, w, h).data;
    if (video.check && k === (video.check.frame || 0) && (blockMean(alpha, w, video.check.solid) < 245 || blockMean(alpha, w, video.check.clear) > 10)) throw fail('check', 'the decoded transparency does not match the packed frame');
    unblend(colour.data, alpha, matte);
    made[k] = env.createImageBitmap(colour).then(bitmap => {
      bitmaps[k] = bitmap;
    });
  };
  const decoder = new env.VideoDecoder({
    output(frame) {
      try {
        if (broken) frame.close();
        else take(frame);
      } catch (error) {
        broken ||= error;
      }
    },
    error(error) {
      broken ||= error;
    },
  });
  try {
    decoder.configure(config);
    let at = 0;
    video.sizes.forEach((size, k) => {
      decoder.decode(new env.EncodedVideoChunk({ type: k ? 'delta' : 'key', timestamp: Math.round((k * 1e6) / fps), duration: Math.round(1e6 / fps), data: bytes.subarray(at, at + size) }));
      at += size;
    });
    await decoder.flush();
  } catch (error) {
    broken ||= error;
  } finally {
    if (decoder.state !== 'closed') decoder.close();
  }
  await Promise.allSettled(made);
  const done = bitmaps.filter(Boolean).length;
  if (broken || done !== count) {
    bitmaps.forEach(bitmap => bitmap?.close());
    throw broken?.stage ? broken : fail('decode', broken ? broken.message : `decoded ${done} of ${count} frames`);
  }
  return bitmaps;
}

export function listen(scope) {
  scope.onmessage = async ({ data }) => {
    try {
      const bitmaps = await decodeVideo(data, scope);
      scope.postMessage({ type: 'frames', bitmaps }, bitmaps);
    } catch (error) {
      scope.postMessage({ type: 'error', stage: error.stage || 'decode', message: String(error.message || error) });
    }
  };
}
