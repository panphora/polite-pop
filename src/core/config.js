export const WAIT_DAYS = { shown: 3, dismissed: 14, opened: 60, signedUp: 'never' };

export const DEFAULTS = {
  content: 'auto',
  character: 'wave',
  colors: 'auto',
  quietWhile: '',
  pages: { include: ['/**'], exclude: [] },
  phones: true,
  phoneWidth: 640,
  signup: null,
  credit: true,
  waitDays: WAIT_DAYS,
  storageKey: 'politepop',
  subscriberMarks: ['ck_subscriber_id', 'mc_eid'],
  debug: false,
};

export const MAIN = 'main';
export const ASK_KEYS = ['text', 'html', 'yes', 'no', 'notice', 'when', 'show', 'open'];
const KNOWN = new Set([...Object.keys(DEFAULTS), ...ASK_KEYS, 'asks', '_attention']);
const V1 = /^(?:politePop|exitIntent|modal|mobile|signupForm|newEmailSignup|daysToWait|loadWhen|disableOnMobile|minScreen|minScroll|useLocalUrls|staticRenderMode|render[A-Z]|loadFullStats|fullStats|styles$)/;
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function problems(input) {
  if (!isObject(input)) return [];
  const found = [];
  for (const key of Object.keys(input)) {
    if (KNOWN.has(key)) continue;
    found.push(V1.test(key)
      ? `"${key}" is a Polite Pop 1 setting: bring a 1.x setup over at https://politepop.com/setup/`
      : `unknown setting "${key}"`);
  }
  if ('asks' in input && !isObject(input.asks)) found.push('asks must be an object of named asks, like { exit: { when: "leaving" } }');
  else for (const [id, ask] of Object.entries(input.asks || {})) {
    if (ask === false && id === MAIN) continue;
    if (!isObject(ask)) found.push(`asks.${id} must be an object`);
    else for (const key of Object.keys(ask)) if (!ASK_KEYS.includes(key)) found.push(`unknown setting "asks.${id}.${key}"`);
  }
  return found;
}

function words(top, entry) {
  const own = 'text' in entry || 'html' in entry ? entry : top;
  const out = {};
  for (const key of ['text', 'html']) if (own[key] !== undefined) out[key] = own[key];
  for (const key of ['yes', 'no']) if ((entry[key] ?? top[key]) !== undefined) out[key] = entry[key] ?? top[key];
  return out;
}

function makeAsk(id, top, entry, signup) {
  const open = entry.open !== undefined ? entry.open : top.open;
  return {
    id,
    when: entry.when ?? top.when ?? 'reading',
    show: entry.show ?? top.show ?? 'notice',
    open: open === undefined ? (signup ? 'signup' : null) : open || null,
    notice: { ...top.notice, ...entry.notice, ...words(top, entry) },
  };
}

export function normalize(input = {}) {
  if (!isObject(input)) throw new TypeError('Polite Pop: PolitePop() takes one config object');
  const config = { ...DEFAULTS, ...input };
  config.pages = { ...DEFAULTS.pages, ...input.pages };
  config.waitDays = input.waitDays === false ? false : { ...WAIT_DAYS, ...input.waitDays };
  if (typeof config.signup === 'string') config.signup = { form: config.signup };
  const named = isObject(input.asks) ? input.asks : {};
  const entries = [[MAIN, isObject(named[MAIN]) ? named[MAIN] : {}], ...Object.entries(named).filter(([id, ask]) => id !== MAIN && isObject(ask))];
  config.asks = entries.filter(([id]) => !(id === MAIN && named[MAIN] === false)).map(([id, entry]) => makeAsk(id, input, entry, config.signup));
  for (const key of ASK_KEYS) delete config[key];
  return config;
}
