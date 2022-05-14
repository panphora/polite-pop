export default function isBelowMinScreenWidth ({minScreenWidthInPixelsRequired}) {
  return !window.matchMedia(`(min-width: ${minScreenWidthInPixelsRequired}px)`).matches;
}