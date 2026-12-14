const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const atLeast = min => value => Number(value) >= min;
const daysAtLeast = min => value => value === 'never' || Number(value) >= min;

export const EXTRA_POLITE = [
  { path: 'asks.*.when.reading.seconds', test: atLeast(30) },
  { path: 'asks.*.when.reading.read', test: atLeast(65) },
  { path: 'asks.*.show.notice.peek', test: value => value === true },
  { path: 'asks.*.when', test: when => isObject(when) && Array.isArray(when.all) && when.all.length >= 2 },
  { path: 'frequency.afterShown', test: daysAtLeast(7) },
  { path: 'frequency.afterDismissed', test: daysAtLeast(30) },
];

function matches(pattern, path) {
  const want = pattern.split('.');
  const got = String(path).split('.');
  return want.length === got.length && want.every((part, i) => (part === '*' ? /^\d+$/.test(got[i]) : part === got[i]));
}

export function extraPolite(path, value) {
  return EXTRA_POLITE.some(rule => matches(rule.path, path) && rule.test(value));
}
