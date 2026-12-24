import { startSetup } from '../setup/site/setup/setup.js';
import HASHES from '../setup/hashes.js';

export function parseConfigText(text) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return { empty: true, config: null };
  let candidate = trimmed;
  const inTag = /politePopConfig\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/i.exec(trimmed);
  const bare = !inTag && /politePopConfig\s*=\s*(\{[\s\S]*\})\s*;?\s*$/.exec(trimmed);
  if (inTag) candidate = inTag[1];
  else if (bare) candidate = bare[1];
  try {
    const parsed = JSON.parse(candidate);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { empty: false, config: parsed };
    }
  } catch {}
  return { empty: false, config: null };
}

export function bootSettings(win = window, deps = {}) {
  const doc = win.document;
  const root = doc.getElementById('polite-pop-setup');
  const form = doc.querySelector('[data-polite-pop-form]');
  if (!root || !form) return null;
  const field = form.querySelector('textarea[name="polite_pop_config"]');
  const unsavedNodes = [...doc.querySelectorAll('[data-unsaved], [data-unsaved-bottom]')];
  let dirty = false;

  function markUnsaved() {
    dirty = true;
    for (const node of unsavedNodes) node.hidden = false;
  }

  const initial = parseConfigText(field.value);
  const app = startSetup(win, {
    root,
    host: {
      config: initial.config,
      links: root.dataset.links || 'https://politepop.com',
      library: root.dataset.library || '',
      preview: root.dataset.preview || '',
      hashes: HASHES,
      onChange(next) {
        const current = parseConfigText(field.value);
        if (!current.empty && current.config && JSON.stringify(current.config) === JSON.stringify(next)) return;
        field.value = JSON.stringify(next, null, 2);
        markUnsaved();
      },
    },
    ...deps,
  });

  field.addEventListener('input', () => {
    markUnsaved();
    const next = parseConfigText(field.value);
    if (next.empty) app?.setConfig(null);
    else if (next.config) app?.setConfig(next.config);
  });

  form.addEventListener('submit', () => {
    dirty = false;
  });

  win.addEventListener('beforeunload', event => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  return app;
}

if (typeof window === 'object' && window.document) {
  bootSettings(window);
}
