import { FREQUENCY } from './frequency.js';

export const DEFAULTS = {
  content: 'auto',
  character: 'wave',
  colors: 'auto',
  quietWhile: '',
  pages: { include: ['/**'], exclude: [] },
  phone: { below: 640, enabled: true },
  signup: null,
  credit: true,
  debug: false,
};

const SINGLE_ASK_KEYS = ['text', 'html', 'yes', 'no', 'when', 'open'];
const DEFAULT_WHEN = { reading: {} };

function shortcutAsk(input) {
  const notice = {};
  for (const key of ['text', 'html', 'yes', 'no']) if (key in input) notice[key] = input[key];
  return { id: 'reading', when: input.when, show: { notice }, open: input.open };
}

export function normalize(input = {}) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Polite Pop: PolitePop() takes one config object');
  }
  const config = { ...DEFAULTS, ...input };
  config.pages = { ...DEFAULTS.pages, ...input.pages };
  config.phone = { ...DEFAULTS.phone, ...input.phone };
  config.frequency = input.frequency === false ? false : { ...FREQUENCY, ...input.frequency };
  if (typeof config.signup === 'string') config.signup = { action: config.signup };

  const single = SINGLE_ASK_KEYS.some(key => key in input);
  const asks = input.asks || [single ? shortcutAsk(input) : {}];
  const ids = new Set();
  config.asks = asks.map((ask, i) => {
    let id = ask.id || (i === 0 ? 'reading' : `ask-${i + 1}`);
    while (ids.has(id)) id = `${id}-${i + 1}`;
    ids.add(id);
    return {
      id,
      when: ask.when ?? DEFAULT_WHEN,
      show: ask.show ?? { notice: {} },
      open: ask.open === undefined ? (config.signup ? 'signup' : null) : ask.open,
    };
  });
  for (const key of SINGLE_ASK_KEYS) delete config[key];
  return config;
}
