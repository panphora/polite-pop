import { reading as readingTrigger } from '../../src/triggers/index.js';

export const SLICES = 10;
export const DIAL = 100.53;

export function mergeReading(state, carried) {
  return {
    engagedSeconds: carried.seconds + state.engagedSeconds,
    slices: Array.from({ length: SLICES }, (_, i) => Boolean(state.slices?.[i] || carried.slices?.[i])),
    present: state.present !== false,
    paused: Boolean(state.paused),
    skimming: Boolean(state.skimming),
  };
}

export const judge = (reading, controls) => readingTrigger({ seconds: controls.seconds }).evaluate(reading);

export const homeTrigger = (controls, carried) => () => ({
  evaluate: state => judge(mergeReading(state, carried), controls),
});

export function verdict(result, asked) {
  if (asked) return 'asked';
  if (result.polite) return 'polite';
  return result.earned ? 'earned' : 'waiting';
}

export const dialOffset = (value, required) => (DIAL * (1 - Math.min(1, value / required))).toFixed(2);
