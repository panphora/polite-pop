const DAY = 864e5;
const V1_KEY = 'POLITE_POP_LAST_SEEN_DATE';

export const FREQUENCY = {
  afterShown: 3,
  afterDismissed: 14,
  afterOpened: 60,
  afterSignup: 'never',
  perPage: 1,
  key: 'politepop',
  subscriberParams: ['ck_subscriber_id', 'mc_eid', 'utm_medium=email', 'utm_medium=newsletter'],
};

const EVENTS = ['shown', 'dismissed', 'opened', 'signedUp'];
const RULE = { shown: 'afterShown', dismissed: 'afterDismissed', opened: 'afterOpened', signedUp: 'afterSignup' };

export function fromNewsletter(search, params) {
  const query = new URLSearchParams(search);
  return params.some(param => {
    const [name, value] = param.split('=');
    return query.has(name) && (value === undefined || query.get(name) === value);
  });
}

export function createFrequency({ storage = null, now = Date.now, rules = {}, search = '' } = {}) {
  const r = { ...FREQUENCY, ...rules };
  const legacy = r.key === FREQUENCY.key;
  let memory = {};
  let shownThisPage = 0;

  const read = () => {
    let saved = {};
    try {
      saved = JSON.parse(storage?.getItem(r.key) || 'null') || {};
      const v1 = legacy ? Number(storage?.getItem(V1_KEY)) || 0 : 0;
      if (v1 > (saved.shown || 0)) saved.shown = v1;
      const t = now();
      const future = EVENTS.filter(event => saved[event] > t);
      if (future.length) {
        future.forEach(event => { saved[event] = t; });
        storage?.setItem(r.key, JSON.stringify(saved));
      }
    } catch {}
    return { ...saved, ...memory };
  };

  const write = patch => {
    memory = { ...memory, ...patch };
    try {
      storage?.setItem(r.key, JSON.stringify({ ...read(), ...patch }));
      if (patch.shown && legacy) storage?.setItem(V1_KEY, String(patch.shown));
    } catch {}
  };

  const waitMs = (at, days) => {
    if (!at) return 0;
    if (days === 'never') return Infinity;
    const t = now();
    return Math.max(0, at + days * DAY - t);
  };

  if (fromNewsletter(search, r.subscriberParams)) write({ signedUp: now() });

  return {
    check() {
      if (shownThisPage >= r.perPage) return { ok: false, reason: 'shown on this page', waitMs: Infinity };
      const saved = read();
      const waits = EVENTS.map(event => [event, waitMs(saved[event], r[RULE[event]])]);
      const [reason, wait] = waits.sort((a, b) => b[1] - a[1])[0];
      return wait > 0 ? { ok: false, reason, waitMs: wait } : { ok: true };
    },
    record(event) {
      if (!EVENTS.includes(event)) throw new TypeError(`Polite Pop: unknown frequency event "${event}"`);
      if (event === 'shown') shownThisPage++;
      write({ [event]: now() });
    },
    newPage() {
      shownThisPage = 0;
    },
    reset() {
      memory = {};
      shownThisPage = 0;
      try {
        storage?.removeItem(r.key);
        if (legacy) storage?.removeItem(V1_KEY);
      } catch {}
    },
  };
}
