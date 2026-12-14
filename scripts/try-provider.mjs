import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PROVIDERS } from '../src/providers/index.js';
import { resolveSignup } from '../src/signup/detect.js';
import { send, request, isSimple } from '../src/signup/send.js';

export const FACTS = new URL('../src/providers/provider-facts.json', import.meta.url);
const ORIGIN = 'https://politepop.com';

const allows = header => header === '*' || header === ORIGIN;

function nodeWindow(fetchImpl, answers) {
  const win = {
    AbortController,
    setTimeout,
    clearTimeout,
    location: { href: `${ORIGIN}/try-provider`, origin: ORIGIN },
    async fetch(url, init = {}) {
      const { mode, ...rest } = init;
      const res = await fetchImpl(url, { ...rest, headers: { ...rest.headers, Origin: ORIGIN } });
      const body = await res.clone().text().catch(() => '');
      answers.push({ url, mode: mode || 'cors', status: res.status, allowOrigin: res.headers.get('access-control-allow-origin'), body: body.slice(0, 300) });
      return res;
    },
  };
  win.document = {
    createElement: () => ({ remove() {} }),
    head: {
      append(script) {
        const name = /__politepop_cb_\w+/.exec(script.src)[0];
        win.fetch(script.src, { method: 'GET', mode: 'script' })
          .then(res => res.text())
          .then(text => {
            const call = /^[^(]*\(([\s\S]*)\)\s*;?\s*$/.exec(text.trim());
            if (!call) throw new Error('no callback in the answer');
            win[name](JSON.parse(call[1]));
          })
          .catch(() => script.onerror?.());
      },
    },
  };
  return win;
}

async function preflight(fetchImpl, shape) {
  const { url, init } = request(shape);
  const res = await fetchImpl(url, {
    method: 'OPTIONS',
    headers: { Origin: ORIGIN, 'Access-Control-Request-Method': init.method, 'Access-Control-Request-Headers': Object.keys(init.headers).join(',').toLowerCase() },
  });
  return { status: res.status, allowOrigin: res.headers.get('access-control-allow-origin'), allowHeaders: res.headers.get('access-control-allow-headers') };
}

export async function tryProvider({ provider = 'auto', address, email, name, fetchImpl = fetch, dry = false, today = new Date().toISOString().slice(0, 10) }) {
  const { adapter, config } = resolveSignup({ action: address }, PROVIDERS);
  if (provider !== 'auto' && adapter.id !== provider) throw new Error(`that address is a ${adapter.id} form, not ${provider}`);
  const person = { email, name, consent: true, pageUrl: `${ORIGIN}/try-provider`, pageTitle: 'Polite Pop provider check' };
  const shape = adapter.build(config, person);
  if (dry) return { provider: adapter.id, transport: adapter.transport, config, shape };
  if (['frame', 'demo'].includes(adapter.transport)) throw new Error(`${adapter.id} is a ${adapter.transport} provider: check it by hand on examples/m2.html`);
  const answers = [];
  const pre = adapter.transport === 'json' && !isSimple(shape) ? await preflight(fetchImpl, shape) : null;
  const result = await send({ win: nodeWindow(fetchImpl, answers), adapter, config, person });
  const last = answers.at(-1);
  const preOk = !pre || (pre.status < 300 && allows(pre.allowOrigin));
  const answered = Boolean(last) && last.status < 400;
  const hide = text => (text == null ? text : [email, encodeURIComponent(email)].reduce((s, e) => s.split(e).join('<email>'), String(text)));
  return {
    provider: adapter.id,
    date: today,
    ok: result.ok && answered && preOk && result.transport === adapter.transport,
    transport: result.transport,
    confirmed: result.ok ? result.confirmed : null,
    message: hide(result.message) || null,
    readableInBrowser: result.transport === 'jsonp' || (result.transport === 'json' && allows(last?.allowOrigin) && preOk),
    preflight: pre,
    answers: answers.map(a => ({ ...a, url: hide(a.url), body: hide(a.body) })),
  };
}

export function recordFact(entry, path = FACTS) {
  const facts = JSON.parse(readFileSync(path, 'utf8'));
  facts[entry.provider] = entry;
  const sorted = Object.fromEntries(Object.keys(facts).sort().map(key => [key, facts[key]]));
  writeFileSync(path, `${JSON.stringify(sorted, null, 2)}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const flag = key => {
    const i = args.indexOf(key);
    return i === -1 ? undefined : args.splice(i, key === '--dry' ? 1 : 2)[key === '--dry' ? 0 : 1];
  };
  const dry = Boolean(flag('--dry'));
  const name = flag('--name');
  const [provider, rawAddress, email] = args;
  if (!provider || !rawAddress || (!dry && !email)) {
    console.error('usage: node scripts/try-provider.mjs <provider|auto> <form address, or @file with the embed code> <your test email> [--name Ada] [--dry]');
    process.exit(2);
  }
  const address = rawAddress.startsWith('@') ? readFileSync(rawAddress.slice(1), 'utf8') : rawAddress;
  const entry = await tryProvider({ provider, address, email, name, dry });
  console.log(JSON.stringify(entry, null, 2));
  if (!dry) {
    recordFact(entry);
    console.log(`${entry.ok ? 'passed' : 'FAILED'}: ${entry.provider} written to src/providers/provider-facts.json`);
    if (!entry.ok) process.exit(1);
  }
}
