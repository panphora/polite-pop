import { RELEASE } from '../shared/release.js';

const BUNDLE = /^characters\/([a-z0-9-]+)\.min\.js$/;
const FIRST = 'cat';

const stillOf = module => {
  try {
    return String(module.still('idle'));
  } catch {
    return '';
  }
};
const entry = module => ({ id: module.id, name: String(module.name || module.id), still: stillOf(module) });
const order = (a, b) => (a.id === FIRST ? -1 : b.id === FIRST ? 1 : a.id.localeCompare(b.id));

export async function loadCatalog({ folder = RELEASE.folder, hashes = null, getJson, load }) {
  const integrity = hashes || await getJson(`${folder}integrity.json`);
  const ids = Object.keys(integrity).map(file => BUNDLE.exec(file)?.[1]).filter(Boolean);
  const loaded = await Promise.all([...new Set(['wave', ...ids])].map(id => Promise.resolve().then(() => load(id, integrity)).then(module => (module?.id === id && module.api === 1 && typeof module.still === 'function' ? module : null), () => null)));
  const usable = loaded.filter(Boolean);
  const wave = usable.find(module => module.id === 'wave');
  return {
    integrity,
    characters: usable.filter(module => module !== wave).sort(order).map(entry),
    wave: wave ? entry(wave) : null,
  };
}
