export const TIMEOUT = 8000;

const encode = pairs => new URLSearchParams(pairs.filter(([, v]) => v !== undefined && v !== null)).toString();
const withQuery = (url, query) => (query ? `${url}${url.includes('?') ? '&' : '?'}${query}` : url);
const SAFE_HEADER = /^(accept|accept-language|content-language)$/i;

export const isSimple = shape => !shape.json && !shape.before && Object.keys(shape.headers || {}).every(name => SAFE_HEADER.test(name));

export function request(shape) {
  const method = (shape.method || 'POST').toUpperCase();
  const query = shape.form ? encode(shape.form) : '';
  if (method === 'GET') return { url: withQuery(shape.url, query), init: { method, headers: { ...shape.headers } } };
  const json = Boolean(shape.json);
  const headers = { ...shape.headers, 'Content-Type': json ? 'application/json' : 'application/x-www-form-urlencoded' };
  return { url: shape.url, init: { method, headers, body: json ? JSON.stringify(shape.json) : query } };
}

async function timed(win, url, init, timeout) {
  const controller = new win.AbortController();
  const timer = win.setTimeout(() => controller.abort(), timeout);
  try {
    return await win.fetch(url, { ...init, signal: controller.signal });
  } finally {
    win.clearTimeout(timer);
  }
}

async function opaque(win, shape, timeout) {
  const { url, init } = request(shape);
  await timed(win, url, { ...init, mode: 'no-cors' }, timeout);
  return { ok: true };
}

async function token(win, before, timeout) {
  const answer = await timed(win, before.url, { method: 'GET', mode: 'cors' }, timeout);
  return answer.ok ? (await answer.text()).trim() : undefined;
}

async function readable(win, shape, timeout) {
  const json = shape.before ? { ...shape.json, [shape.before.as]: await token(win, shape.before, timeout) } : shape.json;
  const { url, init } = request({ ...shape, json });
  const answer = await timed(win, url, { ...init, mode: 'cors' }, timeout);
  const text = await answer.text().catch(() => '');
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {}
  return { ok: answer.ok, status: answer.status, data, text };
}

let calls = 0;
function jsonp(win, shape, timeout) {
  const doc = win.document;
  const name = `__politepop_cb_${Math.random().toString(36).slice(2, 8)}${++calls}`;
  return new Promise((resolve, reject) => {
    const script = doc.createElement('script');
    const end = () => {
      win.clearTimeout(timer);
      win[name] = () => {};
      script.remove();
    };
    const timer = win.setTimeout(() => {
      end();
      reject(new Error('no answer'));
    }, timeout);
    win[name] = data => {
      end();
      delete win[name];
      resolve(data);
    };
    script.onerror = () => {
      end();
      reject(new Error('blocked'));
    };
    script.src = withQuery(shape.url, encode([...(shape.form || []), [shape.callbackParam, name]]));
    (doc.head || doc.documentElement).append(script);
  });
}

function judge(adapter, answer) {
  try {
    return adapter.read ? adapter.read(answer) : { ok: answer.ok };
  } catch {
    return { ok: false };
  }
}

export async function send({ win, adapter, config, person, timeout = TIMEOUT }) {
  let hosted = config.fallback || null;
  try {
    hosted = adapter.hosted?.(config, person) || hosted;
  } catch {}
  const result = (read, transport) => (read.ok
    ? {
        ok: true,
        transport,
        hosted,
        already: Boolean(read.already),
        next: read.next || null,
        confirmed: transport === 'opaque' ? 'unknown' : read.already ? 'done' : read.next ? 'pending' : read.confirmed || (adapter.confirms ? 'unknown' : 'done'),
      }
    : { ok: false, transport, hosted, message: read.message });

  if (adapter.transport === 'demo') return { ok: true, transport: 'demo', demo: true, hosted: null, already: false, next: null, confirmed: 'unknown' };
  let shape;
  try {
    if (adapter.prepare) config = { ...config, ...(await adapter.prepare(config, { win, timeout, get: url => timed(win, url, { method: 'GET', mode: 'cors' }, timeout) })) };
    shape = adapter.build(config, person);
  } catch (error) {
    return { ok: false, transport: adapter.transport, hosted, message: undefined };
  }
  try {
    if (adapter.transport === 'opaque') return result(await opaque(win, shape, timeout), 'opaque');
    if (adapter.transport === 'jsonp') {
      let data;
      try {
        data = await jsonp(win, shape, timeout);
      } catch (error) {
        if (!shape.fallback) throw error;
        return result(await opaque(win, shape.fallback, timeout), 'opaque');
      }
      return result(judge(adapter, { ok: true, status: 200, data }), 'jsonp');
    }
    let answer;
    try {
      answer = await readable(win, shape, timeout);
    } catch (error) {
      if (!isSimple(shape)) throw error;
      return result(await opaque(win, shape, timeout), 'opaque');
    }
    return result(judge(adapter, answer), 'json');
  } catch {
    return { ok: false, transport: adapter.transport, hosted, message: undefined };
  }
}
