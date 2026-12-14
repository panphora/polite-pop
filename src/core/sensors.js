const FIELD = 'textarea, select, [contenteditable=""], [contenteditable="true"], input:not([type=range], [type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=color], [type=file], [type=image])';
const CONTENT = ['[data-polite-content]', 'article', 'main', '[role="main"]'];
const SIGNS_OF_LIFE = [
  ['wheel', 'move'],
  ['pointermove', 'move'],
  ['pointerdown', 'touch'],
  ['touchmove', 'touch'],
  ['keydown', 'key'],
  ['focusin', 'key'],
  ['selectionchange', 'key'],
];

export function findContent(doc, content = 'auto') {
  if (content && typeof content === 'object') return content;
  if (content === 'page') return doc.documentElement;
  if (content !== 'auto') return doc.querySelector(content) || doc.body;
  for (const selector of CONTENT) {
    const el = doc.querySelector(selector);
    if (el) return el;
  }
  return doc.body;
}

const onScreen = el => el.getClientRects().length > 0;

export const modalOpen = doc => Boolean(doc.querySelector('dialog[open]') || [...doc.querySelectorAll('[aria-modal="true"]')].some(onScreen));

export function browserEnv(win, { content = 'auto', quietWhile = '' } = {}) {
  const doc = win.document;
  let el = null;
  const target = () => {
    if (!el || !el.isConnected) el = findContent(doc, content);
    return el;
  };
  const quiet = () => Boolean(quietWhile) && [...doc.querySelectorAll(quietWhile)].some(onScreen);
  return {
    now: () => win.performance.now(),
    visible: () => doc.visibilityState === 'visible',
    viewport: () => ({ top: 0, height: win.innerHeight }),
    content: () => {
      const r = target().getBoundingClientRect();
      return { top: r.top, height: r.height };
    },
    busy: () => Boolean(
      modalOpen(doc) ||
      doc.fullscreenElement ||
      doc.activeElement?.matches?.(FIELD) ||
      String(win.getSelection?.() || '').length > 0 ||
      quiet()),
  };
}

export function listen(win, engine, onTick, interval = 250) {
  const doc = win.document;
  const offs = [];
  const on = (name, kind, capture) => {
    const fn = () => engine.input(kind);
    doc.addEventListener(name, fn, { passive: true, capture });
    offs.push(() => doc.removeEventListener(name, fn, { capture }));
  };
  on('scroll', 'scroll', true);
  for (const [name, kind] of SIGNS_OF_LIFE) on(name, kind, false);
  const run = () => onTick(engine.tick());
  doc.addEventListener('visibilitychange', run);
  const timer = win.setInterval(run, interval);
  return () => {
    win.clearInterval(timer);
    doc.removeEventListener('visibilitychange', run);
    offs.forEach(off => off());
  };
}
