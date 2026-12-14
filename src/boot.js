import { createPolitePop } from './index.js';

function configFromTag(tag) {
  if (!tag) return null;
  const config = {};
  if (tag.dataset.signup) config.signup = tag.dataset.signup;
  if (tag.dataset.character) config.character = tag.dataset.character === 'none' ? false : tag.dataset.character;
  return Object.keys(config).length ? config : null;
}

export function boot(characters = []) {
  const script = document.currentScript;
  const PolitePop = createPolitePop(window, { character: characters[0]?.id });
  for (const module of characters) PolitePop.character(module.id, module);
  window.PolitePop = PolitePop;
  const config = window.politePopConfig || configFromTag(script);
  if (!config) return;
  PolitePop(config);
}
