const DAY = 864e5;
const V1_KEY = 'POLITE_POP_LAST_SEEN_DATE';
export const OUTCOMES = ['shown', 'dismissed', 'opened', 'signedUp'];

export function fromNewsletter(search, marks) {
  const query = new URLSearchParams(search);
  return marks.some(mark => {
    const [name, value] = mark.split('=');
    return query.has(name) && (value === undefined || query.get(name) === value);
  });
}

export function createFrequency({ storage = null, now = Date.now, waitDays = {}, key = 'politepop', marks = [], search = '' } = {}) {
  const legacy = key === 'politepop';
  let memory = {};

  const read = () => {
    let saved = {};
    try {
      saved = JSON.parse(storage?.getItem(key) || 'null') || {};
      const v1 = legacy ? Number(storage?.getItem(V1_KEY)) || 0 : 0;
      if (v1 > (saved.shown || 0)) saved.shown = v1;
      const t = now();
      const future = OUTCOMES.filter(outcome => saved[outcome] > t);
      if (future.length) {
        future.forEach(outcome => { saved[outcome] = t; });
        storage?.setItem(key, JSON.stringify(saved));
      }
    } catch {}
    return { ...saved, ...memory };
  };

  const write = patch => {
    memory = { ...memory, ...patch };
    try {
      storage?.setItem(key, JSON.stringify({ ...read(), ...patch }));
      if (patch.shown && legacy) storage?.setItem(V1_KEY, String(patch.shown));
    } catch {}
  };

  const waitMs = (at, days) => {
    if (!at || !days) return 0;
    if (days === 'never') return Infinity;
    return Math.max(0, at + days * DAY - now());
  };

  if (fromNewsletter(search, marks)) write({ signedUp: now() });

  return {
    check() {
      const saved = read();
      const [reason, wait] = OUTCOMES.map(outcome => [outcome, waitMs(saved[outcome], waitDays[outcome])]).sort((a, b) => b[1] - a[1])[0];
      return wait > 0 ? { ok: false, reason, waitMs: wait } : { ok: true };
    },
    record(outcome) {
      if (!OUTCOMES.includes(outcome)) throw new TypeError(`Polite Pop: record() takes ${OUTCOMES.join(', ')}, got "${outcome}"`);
      write({ [outcome]: now() });
    },
    reset() {
      memory = {};
      try {
        storage?.removeItem(key);
        if (legacy) storage?.removeItem(V1_KEY);
      } catch {}
    },
  };
}
