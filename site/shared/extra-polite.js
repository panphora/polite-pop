const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const atLeast = min => value => Number(value) >= min;
const daysAtLeast = min => value => value === 'never' || Number(value) >= min;

export const EXTRA_POLITE = [
  { path: 'when.reading.seconds', test: atLeast(30) },
  { path: 'when.reading.read', test: atLeast(65) },
  { path: 'notice.peek', test: value => value === true },
  { path: 'when', test: when => isObject(when) && Array.isArray(when.all) && when.all.length >= 2 },
  { path: 'waitDays.shown', test: daysAtLeast(7) },
  { path: 'waitDays.dismissed', test: daysAtLeast(30) },
];

function matches(pattern, path) {
  const got = String(path).split('.');
  const ask = got[0] === 'asks' && got.length > 2 ? got.slice(2) : got;
  return ask.join('.') === pattern;
}

export function extraPolite(path, value) {
  return EXTRA_POLITE.some(rule => matches(rule.path, path) && rule.test(value));
}
