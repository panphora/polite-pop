import { startSetup } from '../setup/site/setup/setup.js';
import { setupUrls } from '../setup/site/shared/release.js';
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
  const settingsWrap = doc.querySelector('.polite-pop-settings');
  const field = form.querySelector('textarea[name="polite_pop_config"]');
  const enabledInput = form.querySelector('[data-placement-input="enabled"]');
  const postsInput = form.querySelector('[data-placement-input="posts"]');
  const pagesInput = form.querySelector('[data-placement-input="pages"]');
  const offSwitch = root.querySelector('[data-placement="off"]');
  const postsSwitch = root.querySelector('[data-placement="posts"]');
  const pagesSwitch = root.querySelector('[data-placement="pages"]');
  const whereFieldset = root.querySelector('[data-where-fieldset]');
  const stepsFieldset = root.querySelector('[data-steps-fieldset]');
  const copyShortcodeBtn = root.querySelector('[data-action="copy-shortcode"]');
  const shortcodeCode = root.querySelector('[data-shortcode]');
  const shortcodeResult = root.querySelector('[data-shortcode-result]');
  const topPreview = doc.querySelector('[data-top-preview]');
  const topFrame = doc.querySelector('[data-top-preview-frame]');
  const runDemoBtn = doc.querySelector('[data-run-demo]');
  const advanced = form.querySelector('.polite-pop-advanced');
  const unsavedNodes = [...doc.querySelectorAll('[data-unsaved], [data-unsaved-bottom]')];
  let dirty = false;
  let stageReady = false;
  let stageSentOnce = false;
  let latestPreview = null;
  let previewTimer = 0;

  function markUnsaved() {
    dirty = true;
    for (const node of unsavedNodes) node.hidden = false;
  }

  const isTurnedOff = () => Boolean(offSwitch?.checked);

  function applyTurnedOff(off) {
    settingsWrap?.toggleAttribute('data-turned-off', off);
    if (whereFieldset) whereFieldset.disabled = off;
    if (stepsFieldset) stepsFieldset.disabled = off;
    if (runDemoBtn) runDemoBtn.disabled = off;
    if (topPreview) topPreview.inert = off;
    if (advanced) advanced.inert = off;
    if (field) field.readOnly = off;
  }

  if (offSwitch && enabledInput) offSwitch.checked = enabledInput.value === '0';
  if (postsSwitch && postsInput) postsSwitch.checked = postsInput.value !== '0';
  if (pagesSwitch && pagesInput) pagesSwitch.checked = pagesInput.value === '1';
  applyTurnedOff(isTurnedOff());

  const hostMeta = {
    links: root.dataset.links || 'https://politepop.com',
    library: root.dataset.library || '',
    preview: root.dataset.preview || '',
  };
  const urls = setupUrls(win, hostMeta);

  function sendToStage(action = 'replay', withConfig = true) {
    if (!stageReady || !latestPreview || !topFrame?.contentWindow) return;
    const payload = { type: 'politepop:preview', action };
    if (withConfig) payload.config = latestPreview;
    topFrame.contentWindow.postMessage(payload, '*');
    stageSentOnce = true;
  }

  function replayDemo({ withConfig = false } = {}) {
    win.clearTimeout(previewTimer);
    if (isTurnedOff()) return;
    sendToStage('replay', withConfig || !stageSentOnce);
  }

  function scheduleStageUpdate(nextPreview) {
    const changed = JSON.stringify(latestPreview) !== JSON.stringify(nextPreview);
    latestPreview = nextPreview;
    if (!stageReady) return;
    if (!stageSentOnce) {
      sendToStage('replay', true);
      return;
    }
    if (!changed || isTurnedOff()) return;
    win.clearTimeout(previewTimer);
    previewTimer = win.setTimeout(() => sendToStage('replay', true), 200);
  }

  win.addEventListener('message', event => {
    if (!topFrame || !event.source || event.source !== topFrame.contentWindow) return;
    if (event.data?.type === 'politepop:preview-ready') {
      stageReady = true;
      if (latestPreview) sendToStage('replay', true);
    }
  });

  if (topFrame) {
    topFrame.src = `${urls.preview}?stage=1&folder=${encodeURIComponent(urls.library)}`;
  }

  runDemoBtn?.addEventListener('click', () => replayDemo());

  if (typeof win.IntersectionObserver === 'function' && topPreview) {
    let wasOutOfView = false;
    const observer = new win.IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          wasOutOfView = true;
        } else if (wasOutOfView) {
          wasOutOfView = false;
          replayDemo();
        }
      }
    }, { threshold: 0.15 });
    observer.observe(topPreview);
  }

  for (const sw of [offSwitch, postsSwitch, pagesSwitch].filter(Boolean)) {
    sw.addEventListener('change', () => {
      if (enabledInput && offSwitch) enabledInput.value = offSwitch.checked ? '0' : '1';
      if (postsInput && postsSwitch) postsInput.value = postsSwitch.checked ? '1' : '0';
      if (pagesInput && pagesSwitch) pagesInput.value = pagesSwitch.checked ? '1' : '0';
      markUnsaved();
      if (sw === offSwitch) {
        const off = isTurnedOff();
        applyTurnedOff(off);
        if (!off) replayDemo({ withConfig: true });
      }
    });
  }

  copyShortcodeBtn?.addEventListener('click', async () => {
    const code = '[polite_pop]';
    try {
      await win.navigator.clipboard.writeText(code);
      if (shortcodeResult) shortcodeResult.textContent = 'Copied [polite_pop].';
    } catch {
      if (shortcodeCode && doc.createRange && win.getSelection) {
        const range = doc.createRange();
        range.selectNodeContents(shortcodeCode);
        const selection = win.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      if (shortcodeResult) shortcodeResult.textContent = 'Copy [polite_pop] by hand.';
    }
  });

  const initial = parseConfigText(field.value);
  const app = startSetup(win, {
    root,
    host: {
      config: initial.config,
      ...hostMeta,
      hashes: HASHES,
      onPreview(nextPreview) {
        scheduleStageUpdate(nextPreview);
      },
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
