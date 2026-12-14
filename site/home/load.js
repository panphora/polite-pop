const loads = new WeakMap();

export function loadLibrary(win, src) {
  if (!loads.has(win)) loads.set(win, new Map());
  const cache = loads.get(win);
  if (!cache.has(src)) {
    cache.set(src, new Promise((resolve, reject) => {
      const script = win.document.createElement('script');
      script.src = src;
      script.async = true;
      script.addEventListener('load', () => (win.PolitePop ? resolve(win.PolitePop) : reject(new Error(`${src} did not define PolitePop`))));
      script.addEventListener('error', () => reject(new Error(`could not load ${src}`)));
      win.document.head.append(script);
    }));
  }
  return cache.get(src);
}
