export function createEvents(doc) {
  const handlers = new Map();

  function emit(name, detail = {}) {
    for (const fn of [...(handlers.get(name) || [])]) {
      try {
        fn(detail);
      } catch (error) {
        if (name !== 'error') emit('error', { where: `on('${name}')`, message: error.message });
      }
    }
    const CustomEvent = doc?.defaultView?.CustomEvent;
    if (CustomEvent) doc.dispatchEvent(new CustomEvent(`politepop:${name}`, { detail }));
  }

  function on(name, fn) {
    if (!handlers.has(name)) handlers.set(name, new Set());
    handlers.get(name).add(fn);
    return () => handlers.get(name).delete(fn);
  }

  return { on, emit };
}
