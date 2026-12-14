import { normalize } from '../../src/core/config.js';
import { parsePlug } from '../../src/core/registry.js';
import { FREQUENCY } from '../../src/core/frequency.js';
import { NOTICE } from '../../src/targets/notice.js';
import { STRINGS } from '../../src/signup/form.js';
import { READING } from '../../src/triggers/index.js';
import { detect } from '../../src/signup/detect.js';
import { PROVIDERS } from '../../src/providers/index.js';
import { extraPolite } from '../shared/extra-polite.js';
import { safeUrl } from '../../src/core/sanitize.js';

export const MODEL = Object.freeze({
  signup: null,
  character: 'cat',
  side: NOTICE.side,
  peek: NOTICE.peek,
  text: NOTICE.text,
  yes: NOTICE.yes,
  no: NOTICE.no,
  button: STRINGS.button,
  success: '',
  nameField: false,
  consent: '',
  credit: true,
  seconds: READING.seconds,
  read: READING.read,
  leaving: false,
  content: '',
  reached: '',
  include: Object.freeze(['/**']),
  exclude: Object.freeze([]),
  afterShown: FREQUENCY.afterShown,
  afterDismissed: FREQUENCY.afterDismissed,
  phones: true,
  opens: 'signup',
  signupIn: 'auto',
  link: '',
  newTab: true,
  selector: '',
  move: false,
});

const NOTICE_KEYS = ['text', 'yes', 'no', 'side', 'peek'];
const SIGNUP_UI = ['fields', 'button', 'success', 'consent', 'in'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const filled = object => Object.keys(object).length > 0;

export const freshModel = () => ({ ...MODEL, include: [...MODEL.include], exclude: [...MODEL.exclude] });

export function readingWhen(m) {
  const reading = {};
  if (m.seconds !== MODEL.seconds) reading.seconds = m.seconds;
  if (m.read !== MODEL.read) reading.read = m.read;
  return m.reached ? { all: [{ reading }, { reached: m.reached }] } : { reading };
}

function whenConfig(m) {
  const base = readingWhen(m);
  const when = m.leaving ? [base, { leaving: {} }] : base;
  return same(when, { reading: {} }) ? null : when;
}

function openConfig(m) {
  if (m.opens === 'link') return { link: m.newTab ? { url: m.link } : { url: m.link, newTab: false } };
  if (m.opens === 'element') return { element: m.move ? { selector: m.selector, move: true } : { selector: m.selector } };
  return null;
}

function signupConfig(m) {
  if (m.opens !== 'signup' || !m.signup) return null;
  const signup = { ...m.signup };
  if (m.nameField) signup.fields = ['email', 'name'];
  if (m.button !== MODEL.button) signup.button = m.button;
  if (m.success) signup.success = m.success;
  if (m.consent) signup.consent = m.consent;
  if (m.signupIn !== MODEL.signupIn) signup.in = m.signupIn;
  return signup;
}

export function toConfig(m, { embed = false } = {}) {
  const config = {};
  const signup = signupConfig(m);
  if (signup) config.signup = signup;
  if (m.character !== 'wave') config.character = m.character === 'none' ? false : m.character;
  if (!m.credit) config.credit = false;
  else if (embed) config.credit = true;
  if (m.content) config.content = m.content;
  const pages = {};
  if (!same(m.include, MODEL.include)) pages.include = [...m.include];
  if (m.exclude.length) pages.exclude = [...m.exclude];
  if (filled(pages)) config.pages = pages;
  if (!m.phones) config.phone = { enabled: false };
  const frequency = {};
  if (m.afterShown !== MODEL.afterShown) frequency.afterShown = m.afterShown;
  if (m.afterDismissed !== MODEL.afterDismissed) frequency.afterDismissed = m.afterDismissed;
  if (filled(frequency)) config.frequency = frequency;
  const ask = {};
  const when = whenConfig(m);
  if (when) ask.when = when;
  const notice = Object.fromEntries(NOTICE_KEYS.filter(key => m[key] !== MODEL[key]).map(key => [key, m[key]]));
  if (filled(notice)) ask.show = { notice };
  const open = openConfig(m);
  if (open) ask.open = open;
  if (filled(ask)) config.asks = [ask];
  return config;
}

const plug = spec => {
  try {
    return parsePlug(spec);
  } catch {
    return { name: null, options: {} };
  }
};

function readWhen(when, m) {
  const list = Array.isArray(when) ? when : [when];
  const leaving = list.find(item => plug(item).name === 'leaving');
  const rest = list.filter(item => item !== leaving);
  if (rest.length !== 1) return;
  let base = plug(rest[0]);
  if (base.name === 'all' && Array.isArray(base.options) && base.options.length === 2) {
    const parts = base.options.map(plug);
    const reached = parts.find(part => part.name === 'reached');
    base = parts.find(part => part.name === 'reading') || base;
    if (!reached) return;
    m.reached = typeof reached.options === 'string' ? reached.options : String(reached.options.selector || '');
  }
  if (base.name !== 'reading') return;
  m.leaving = Boolean(leaving);
  m.seconds = Number(base.options.seconds ?? MODEL.seconds);
  m.read = Number(base.options.read ?? MODEL.read);
}

function readOpen(open, m) {
  const { name, options } = plug(open);
  if (name === 'link') {
    const o = typeof options === 'string' ? { url: options } : options;
    Object.assign(m, { opens: 'link', link: String(o.url || ''), newTab: o.newTab !== false });
  } else if (name === 'element') {
    const o = typeof options === 'string' ? { selector: options } : options;
    Object.assign(m, { opens: 'element', selector: String(o.selector || ''), move: Boolean(o.move) });
  }
}

export function fromConfig(input = {}, { embed = false } = {}) {
  const c = normalize(input);
  const m = freshModel();
  m.character = c.character === false ? 'none' : String(c.character);
  m.credit = embed && !('credit' in input) ? false : c.credit !== false;
  m.content = typeof c.content === 'string' && c.content !== 'auto' ? c.content : '';
  m.include = [...c.pages.include];
  m.exclude = [...c.pages.exclude];
  m.phones = c.phone.enabled !== false;
  if (c.frequency) {
    m.afterShown = c.frequency.afterShown;
    m.afterDismissed = c.frequency.afterDismissed;
  }
  if (c.signup) {
    const ids = Object.fromEntries(Object.entries(c.signup).filter(([key]) => !SIGNUP_UI.includes(key)));
    m.signup = filled(ids) ? ids : null;
    m.nameField = [].concat(c.signup.fields || 'email').includes('name');
    m.button = c.signup.button === undefined ? MODEL.button : String(c.signup.button);
    m.success = c.signup.success === undefined ? '' : String(c.signup.success);
    m.consent = c.signup.consent ? String(c.signup.consent) : '';
    m.signupIn = c.signup.in === 'dialog' ? 'dialog' : MODEL.signupIn;
  }
  const ask = c.asks[0];
  readWhen(ask.when, m);
  const show = plug(ask.show);
  if (show.name === 'notice') for (const key of NOTICE_KEYS) if (key in show.options) m[key] = show.options[key];
  if (ask.open) readOpen(ask.open, m);
  return m;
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
    return config && typeof config === 'object' && !Array.isArray(config) ? config : null;
  } catch {
    return null;
  }
}

export const hashFor = config => `#c=${encodeConfig(config)}`;

export function configFromHash(hash) {
  const match = /^#c=([\w-]+)$/.exec(hash || '');
  return match ? decodeConfig(match[1]) : null;
}

export function politeTags(m) {
  return {
    seconds: extraPolite('asks.0.when.reading.seconds', m.seconds),
    read: extraPolite('asks.0.when.reading.read', m.read),
    peek: extraPolite('asks.0.show.notice.peek', m.peek),
    reached: extraPolite('asks.0.when', readingWhen(m)),
    afterShown: extraPolite('frequency.afterShown', m.afterShown),
    afterDismissed: extraPolite('frequency.afterDismissed', m.afterDismissed),
  };
}

export function cannotShow(input) {
  let given;
  try {
    given = normalize(input);
  } catch {
    return [];
  }
  const kept = normalize(toConfig(fromConfig(input)));
  return ['signup', 'content', 'quietWhile', 'colors', 'pages', 'phone', 'frequency', 'attention', 'debug', 'asks']
    .filter(key => JSON.stringify(given[key]) !== JSON.stringify(kept[key]));
}

export function missingFor(m) {
  if (m.opens === 'signup' && !m.signup) return 'signup';
  if (m.opens === 'link' && !(m.link && safeUrl(m.link))) return 'link';
  if (m.opens === 'element' && !m.selector) return 'selector';
  return null;
}

export function previewConfig(m, { phone = false } = {}) {
  const config = toConfig({ ...m, signup: { provider: 'demo' }, content: '', include: [...MODEL.include], exclude: [], afterShown: MODEL.afterShown, afterDismissed: MODEL.afterDismissed, phones: true });
  return { ...config, frequency: false, phone: { below: phone ? 100000 : 0, enabled: phone ? m.phones : true } };
}

const compact = object => Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0)));

const SCRIPT_EMBEDS = [
  { kind: 'kitScript', name: 'Kit', pattern: /\.(?:kit\.com|ck\.page)\/[0-9a-f]+\/index\.js/i },
  { kind: 'mailerliteScript', name: 'MailerLite', pattern: /mailerlite\.com\/js\/universal\.js|ml-embedded/i },
];

export function readPaste(text) {
  const found = detect(PROVIDERS, text);
  const script = (!found || found.id === 'endpoint') && SCRIPT_EMBEDS.find(embed => embed.pattern.test(String(text)));
  if (script) return { kind: script.kind, name: script.name, signup: null };
  if (!found) return { kind: String(text ?? '').trim() ? 'unknown' : 'empty', signup: null };
  if (found.refused) return { kind: found.refused, name: found.name, signup: null };
  const { required, needs = [], ...config } = found.config;
  const kind = found.transport === 'frame' ? 'frame' : ['endpoint', 'form'].includes(found.id) ? found.id : 'provider';
  return {
    kind,
    name: found.name,
    signup: { provider: found.id, ...compact(config) },
    needsName: Boolean(config.nameField && needs.includes(config.nameField)),
    needsConsent: Boolean(config.consentField && needs.includes(config.consentField)),
  };
}

export function addressOf(signup) {
  if (!signup) return '';
  if (signup.action) return String(signup.action);
  const adapter = PROVIDERS.find(p => p.id === signup.provider);
  try {
    const shape = adapter.build(signup, { email: '' });
    return adapter.hosted?.(signup, {}) || shape.frame || shape.url || '';
  } catch {
    return '';
  }
}
