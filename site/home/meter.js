export const SLICES = 10;
export const DIAL = 100.53;

export function mergeReading(state, carried) {
  const slices = Array.from({ length: SLICES }, (_, i) => Boolean(state.slices?.[i] || carried.slices?.[i]));
  return {
    engagedSeconds: carried.seconds + state.engagedSeconds,
    readPct: Math.round((slices.filter(Boolean).length / SLICES) * 100),
    slices,
    present: state.present !== false,
    paused: Boolean(state.paused),
  };
}

export function judge(reading, controls) {
  const parts = [
    { id: 'time', value: Math.min(reading.engagedSeconds, controls.seconds), required: controls.seconds, met: reading.engagedSeconds >= controls.seconds },
    { id: 'read', value: Math.min(reading.readPct, controls.read), required: controls.read, met: reading.readPct >= controls.read },
  ];
  const earned = parts.every(part => part.met);
  return { parts, earned, polite: earned && reading.paused };
}

export const homeTrigger = (controls, carried) => () => ({
  evaluate: state => judge(mergeReading(state, carried), controls),
});

export function verdict(result, asked) {
  if (asked) return 'asked';
  if (result.polite) return 'polite';
  return result.earned ? 'earned' : 'waiting';
}

export const dialOffset = (value, required) => (DIAL * (1 - Math.min(1, value / required))).toFixed(2);
