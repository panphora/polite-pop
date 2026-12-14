import { createPolitePop } from './index.js';

function configFromTag(tag) {
  if (!tag) return null;
  const config = {};
  if (tag.dataset.signup) config.signup = tag.dataset.signup;
  if (tag.dataset.character) config.character = tag.dataset.character === 'none' ? false : tag.dataset.character;
  return Object.keys(config).length ? config : null;
}

export function boot() {
  const script = document.currentScript;
  const PolitePop = createPolitePop(window, { base: script?.src ? new URL('.', script.src).href : null });
  window.PolitePop = PolitePop;
  const config = window.politePopConfig || configFromTag(script);
  if (config) PolitePop(config);
}
