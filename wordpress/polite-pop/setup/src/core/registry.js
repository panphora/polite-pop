export const KINDS = ['trigger', 'target', 'action', 'character', 'provider'];

export function createRegistry() {
  const maps = Object.fromEntries(KINDS.map(kind => [kind, new Map()]));
  return {
    add(kind, name, value) {
      if (!maps[kind]) throw new TypeError(`Polite Pop: unknown plug kind "${kind}"`);
      maps[kind].set(name, value);
    },
    get(kind, name) {
      return maps[kind].get(name);
    },
    list: kind => [...maps[kind].values()],
  };
}

export function parsePlug(spec) {
  if (typeof spec === 'string') return { name: spec, options: {} };
  if (typeof spec === 'function') return { name: 'callback', options: { run: spec } };
  if (Array.isArray(spec)) return { name: 'any', options: spec };
  if (spec && typeof spec === 'object') {
    const keys = Object.keys(spec);
    if (keys.length === 1) return { name: keys[0], options: spec[keys[0]] ?? {} };
  }
  throw new TypeError(`Polite Pop: expected a name or an object with one key, got ${JSON.stringify(spec)}`);
}
