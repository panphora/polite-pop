import { NOTICE } from '../../src/targets/notice.js';
import { STRINGS } from '../../src/signup/form.js';
import { READING } from '../../src/triggers/index.js';
import { DEFAULTS, WAIT_DAYS } from '../../src/core/config.js';
import { parsePlug } from '../../src/core/registry.js';
import { detect } from '../../src/signup/detect.js';
import { PROVIDERS } from '../../src/providers/index.js';
import { extraPolite } from '../shared/extra-polite.js';
import { safeUrl } from '../../src/core/sanitize.js';

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const copyOf = config => JSON.parse(JSON.stringify(config ?? {}));

export const SIGNUP_OPTIONS = ['button', 'success', 'error', 'note', 'consent', 'askName', 'in', 'closeAfter', 'timeout', 'fallback'];

const FIELDS = {
  text: ['text', NOTICE.text],
  yes: ['yes', NOTICE.yes],
  no: ['no', NOTICE.no],
  side: ['notice.side', NOTICE.side],
  peek: ['notice.peek', NOTICE.peek],
  style: ['notice.style', NOTICE.style],
  include: ['pages.include', DEFAULTS.pages.include],
  exclude: ['pages.exclude', DEFAULTS.pages.exclude],
  phones: ['phones', DEFAULTS.phones],
  shownDays: ['waitDays.shown', WAIT_DAYS.shown],
  dismissedDays: ['waitDays.dismissed', WAIT_DAYS.dismissed],
  button: ['signup.button', STRINGS.button],
  success: ['signup.success', ''],
  askName: ['signup.askName', false],
  signupIn: ['signup.in', 'auto'],
};
const GROUPS = {
  when: ['seconds', 'leaving', 'reached'],
  open: ['opens', 'yesOpens', 'link', 'newTab', 'selector', 'move'],
  consent: ['consentOn', 'consent'],
};

export function getPath(config, path) {
  return path.split('.').reduce((at, key) => (isObject(at) ? at[key] : undefined), config);
}

export function setPath(config, path, value, fallback) {
  const keys = path.split('.');
  const last = keys.pop();
  if (value === undefined || same(value, fallback)) {
    const trail = [];
    let at = config;
    for (const key of keys) {
      if (!isObject(at[key])) return config;
      trail.push([at, key]);
      at = at[key];
    }
    delete at[last];
    for (const [parent, key] of trail.reverse()) {
      if (Object.keys(parent[key]).length) break;
      delete parent[key];
    }
    return config;
  }
  let at = config;
  for (const key of keys) {
    if (!isObject(at[key])) at[key] = {};
    at = at[key];
  }
  at[last] = value;
  return config;
}

export const signupObject = signup => (typeof signup === 'string' ? { form: signup } : isObject(signup) ? signup : null);
const tidySignup = config => {
  const s = config.signup;
  if (isObject(s) && Object.keys(s).length === 1 && typeof s.form === 'string') config.signup = s.form;
  if (isObject(s) && !Object.keys(s).length) delete config.signup;
};

export const optionsOf = signup => Object.fromEntries(Object.entries(signupObject(signup) || {}).filter(([key]) => SIGNUP_OPTIONS.includes(key)));
export const sourceOf = signup => {
  const s = signupObject(signup);
  return s ? Object.fromEntries(Object.entries(s).filter(([key]) => !SIGNUP_OPTIONS.includes(key))) : null;
};

const plug = spec => {
  try {
    return parsePlug(spec);
  } catch {
    return { name: null, options: {} };
  }
};

export function readWhen(when) {
  const out = { seconds: READING.seconds, leaving: false, reached: '', custom: false };
  if (when === undefined) return out;
  const list = Array.isArray(when) ? when : [when];
  const leaving = list.find(item => plug(item).name === 'leaving');
  const rest = list.filter(item => item !== leaving);
  let base = rest.length === 1 ? plug(rest[0]) : { name: null };
  if (base.name === 'all' && Array.isArray(base.options) && base.options.length === 2) {
    const parts = base.options.map(plug);
    const reached = parts.find(part => part.name === 'reached');
    base = parts.find(part => part.name === 'reading') || { name: null };
    out.reached = reached ? (typeof reached.options === 'string' ? reached.options : String(reached.options.selector || '')) : '';
    if (!reached) base = { name: null };
  }
  if (base.name !== 'reading') return { ...out, custom: true };
  out.leaving = Boolean(leaving);
  out.seconds = Number(base.options.seconds ?? READING.seconds);
  return out;
}

function whenShape(when) {
  const out = { readable: false, reading: {}, reached: null };
  if (when === undefined) return { ...out, readable: true };
  const list = Array.isArray(when) ? when : [when];
  const leaving = list.find(item => plug(item).name === 'leaving');
  const rest = list.filter(item => item !== leaving);
  let base = rest.length === 1 ? plug(rest[0]) : { name: null, options: {} };
  if (base.name === 'all' && Array.isArray(base.options) && base.options.length === 2) {
    const parts = base.options.map(plug);
    const reached = parts.find(part => part.name === 'reached');
    base = parts.find(part => part.name === 'reading') || { name: null, options: {} };
    out.reached = reached || null;
  }
  if (base.name !== 'reading') return out;
  out.readable = true;
  if (isObject(base.options)) out.reading = base.options;
  return out;
}

export function writeWhen({ seconds, leaving, reached }, existing) {
  const shape = whenShape(existing);
  const reading = shape.readable ? { ...shape.reading } : {};
  if (seconds === READING.seconds) delete reading.seconds;
  else reading.seconds = seconds;
  let reachedOut;
  if (reached) {
    const old = shape.reached?.options;
    reachedOut = isObject(old) ? { ...old, selector: reached } : reached;
  }
  const base = reachedOut ? { all: [{ reading }, { reached: reachedOut }] } : Object.keys(reading).length ? { reading } : 'reading';
  if (leaving) return [base, 'leaving'];
  return base === 'reading' ? undefined : base;
}

export const EMBED_BOX = '#politepop-form';
export const YES_EVENT = 'newsletter-yes';
export const isEmbedCode = text => /<[a-z]/i.test(String(text ?? ''));

export function readOpen(open) {
  const { name, options } = open === undefined ? { name: 'signup' } : plug(open);
  const o = typeof options === 'string' ? { url: options, selector: options, name: options } : options || {};
  const base = { opens: 'signup', form: 'ours', event: '', link: '', newTab: true, selector: '', move: false };
  if (name === 'signup') return base;
  if (name === 'move' && o.selector === EMBED_BOX) return { ...base, form: 'embed' };
  if (name === 'event') return { ...base, form: 'code', event: String(o.name || '') };
  if (name === 'link') return { ...base, opens: 'link', link: String(o.url || ''), newTab: o.newTab !== false };
  if (name === 'move' || name === 'reveal') return { ...base, opens: 'element', selector: String(o.selector || ''), move: name === 'move' };
  return { ...base, opens: null };
}

export function writeOpen({ opens, form, link, newTab, selector, move }, existing) {
  if (opens === 'link') return { link: newTab ? link : { url: link, newTab: false } };
  if (opens === 'element') {
    if (move) return { move: selector };
    const before = plug(existing);
    const base = before.name === 'reveal' && isObject(before.options) ? before.options : null;
    return { reveal: base ? { ...base, selector } : selector };
  }
  if (opens !== 'signup') return undefined;
  if (form === 'embed') return { move: EMBED_BOX };
  if (form === 'code') return plug(existing).name === 'event' ? existing : { event: YES_EVENT };
  return undefined;
}

export function fieldsOf(config, { embed = false } = {}) {
  const values = {};
  for (const [name, [path, fallback]] of Object.entries(FIELDS)) {
    const root = path.startsWith('signup.') ? { signup: signupObject(config.signup) } : config;
    values[name] = getPath(root, path) ?? fallback;
  }
  values.content = typeof config.content === 'string' && config.content !== 'auto' ? config.content : '';
  values.character = config.character === false ? 'none' : typeof config.character === 'string' ? config.character : 'wave';
  values.credit = config.credit ?? !embed;
  const consent = signupObject(config.signup)?.consent;
  values.consentOn = Boolean(consent);
  values.consent = consent ? String(consent) : '';
  Object.assign(values, readWhen(config.when), readOpen(config.open));
  return values;
}

export function edit(config, name, values, { embed = false } = {}) {
  if (GROUPS.when.includes(name)) setPath(config, 'when', writeWhen(values, config.when));
  else if (GROUPS.open.includes(name)) setPath(config, 'open', writeOpen(values, config.open));
  else if (GROUPS.consent.includes(name)) {
    if (!config.signup) return config;
    config.signup = signupObject(config.signup);
    setPath(config, 'signup.consent', values.consentOn ? values.consent : undefined);
    tidySignup(config);
  } else if (name === 'content') setPath(config, 'content', values.content || 'auto', 'auto');
  else if (name === 'character') {
    setPath(config, 'character', values.character === 'none' ? false : values.character, 'wave');
    if (values.character === 'none') setPath(config, 'notice.peek', false, NOTICE.peek);
  } else if (name === 'credit') setPath(config, 'credit', values.credit, embed ? undefined : true);
  else if (FIELDS[name]) {
    const [path, fallback] = FIELDS[name];
    if (path.startsWith('signup.')) {
      if (!config.signup) return config;
      config.signup = signupObject(config.signup);
      setPath(config, path, values[name], fallback);
      tidySignup(config);
    } else setPath(config, path, values[name], fallback);
  }
  return config;
}

export function setSignup(config, source, kept) {
  if (!source) {
    delete config.signup;
    return config;
  }
  const options = kept ?? optionsOf(config.signup);
  config.signup = Object.keys(options).length ? { ...(typeof source === 'string' ? { form: source } : source), ...options } : source;
  return config;
}

const ADDRESS = {
  mailchimp: c => `https://${c.host}/subscribe/post?u=${c.user}&id=${c.list}${c.formId ? `&f_id=${c.formId}` : ''}`,
};

export function addressOf(signup) {
  const s = signupObject(signup);
  if (!s) return '';
  if (s.form) return String(s.form);
  const adapter = PROVIDERS.find(p => p.id === s.provider);
  if (!adapter) return '';
  try {
    if (ADDRESS[adapter.id]) return ADDRESS[adapter.id](s);
    const shape = adapter.build(s, { email: '' });
    return adapter.hosted?.(s, {}) || shape.frame || shape.url || '';
  } catch {
    return '';
  }
}

const compact = object => Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0)));

const SCRIPT_EMBEDS = [
  { kind: 'kitScript', name: 'Kit', pattern: /\.(?:kit\.com|ck\.page)\/[0-9a-f]+\/index\.js/i },
  { kind: 'mailerliteScript', name: 'MailerLite', pattern: /mailerlite\.com\/js\/universal\.js|ml-embedded/i },
];

function shortest(text, ids) {
  const candidates = [/[<\s]/.test(text) ? null : text, addressOf(ids)].filter(Boolean);
  return candidates.find(address => {
    const again = detect(PROVIDERS, address);
    return again && !again.refused && again.id === ids.provider && same({ provider: again.id, ...compact(again.config) }, ids);
  }) || ids;
}

export function readPaste(text) {
  const found = detect(PROVIDERS, text);
  const script = (!found || found.id === 'endpoint') && SCRIPT_EMBEDS.find(embed => embed.pattern.test(String(text)));
  if (script) return { kind: script.kind, name: script.name, signup: null };
  if (!found) return { kind: String(text ?? '').trim() ? 'unknown' : 'empty', signup: null };
  if (found.refused) return { kind: found.refused, name: found.name, signup: null };
  const { required, needs = [], ...config } = found.config;
  const kind = found.transport === 'frame' ? 'frame' : ['endpoint', 'any-form'].includes(found.id) ? found.id : 'provider';
  return {
    kind,
    name: found.name,
    signup: shortest(String(text).trim(), { provider: found.id, ...compact(config) }),
    needsName: Boolean(config.nameField && needs.includes(config.nameField)),
    needsConsent: Boolean(config.consentField && needs.includes(config.consentField)),
  };
}

export function politeTags(config) {
  const when = readWhen(config.when);
  return {
    seconds: extraPolite('when.reading.seconds', when.seconds),
    peek: extraPolite('notice.peek', getPath(config, 'notice.peek')),
    reached: extraPolite('when', writeWhen({ ...when, leaving: false })),
    shownDays: extraPolite('waitDays.shown', getPath(config, 'waitDays.shown') ?? WAIT_DAYS.shown),
    dismissedDays: extraPolite('waitDays.dismissed', getPath(config, 'waitDays.dismissed') ?? WAIT_DAYS.dismissed),
  };
}

export function missingFor(config, own = {}) {
  const open = readOpen(config.open);
  if (open.opens === 'signup' && open.form === 'ours' && !config.signup) return 'signup';
  if (open.opens === 'signup' && open.form === 'embed' && !isEmbedCode(own.embed)) return 'embed';
  if (open.opens === 'link' && !(open.link && safeUrl(open.link))) return 'link';
  if (open.opens === 'element' && !open.selector) return 'selector';
  return null;
}

export function previewConfig(config, { phone = false } = {}) {
  const c = copyOf(config);
  for (const key of ['pages', 'content', 'asks', 'storageKey', 'subscriberMarks']) delete c[key];
  c.waitDays = false;
  c.phoneWidth = phone ? 100000 : 0;
  c.phones = phone ? config.phones !== false : true;
  c.signup = { provider: 'demo', ...optionsOf(config.signup) };
  return c;
}

export function exportConfig(config) {
  const c = copyOf(config);
  const open = readOpen(config.open);
  if (open.opens === 'signup' && open.form !== 'ours') delete c.signup;
  return c;
}

export function encodeConfig(config) {
  const bytes = new TextEncoder().encode(JSON.stringify(config));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeConfig(text) {
  try {
    const base64 = String(text).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
    const config = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0))));
    return isObject(config) ? config : null;
  } catch {
    return null;
  }
}

export const hashFor = config => `#c=${encodeConfig(config)}`;

export function configFromHash(hash) {
  const match = /^#c=([\w-]+)$/.exec(hash || '');
  return match ? decodeConfig(match[1]) : null;
}
