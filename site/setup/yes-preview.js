import { NOTICE_CSS } from '../../src/targets/notice-css.js';
import { SIGNUP_CSS, SHEET_CSS } from '../../src/signup/css.js';
import { signupForm, el } from '../../src/signup/form.js';
import { applyColors } from '../../src/targets/notice.js';
import { readColors } from '../../src/core/colors.js';

export const SAMPLE_EMBED = `<style>
  .ns-card,
  .ns-card *,
  .ns-card *::before,
  .ns-card *::after {
    box-sizing: border-box;
  }

  .ns-card {
    --ns-surface-top: #292d3b;
    --ns-surface-bottom: #222632;
    --ns-text-strong: #f1f4fa;
    --ns-text-muted: #b2bccf;
    --ns-text-subtle: #8d97ad;
    --ns-accent-top: #4775e6;
    --ns-accent-bottom: #3560ce;
    --ns-focus-ring: rgb(91 138 245 / 0.36);

    width: 100%;
    max-width: 496px;
    margin: 0 auto;
    padding: 24px 22px 20px;
    border-radius: 14px;
    border: 1px solid rgb(13 16 24 / 0.72);
    background: linear-gradient(180deg, var(--ns-surface-top) 0%, var(--ns-surface-bottom) 100%);
    box-shadow:
      inset 0 1px 0 rgb(241 244 250 / 0.08),
      0 12px 24px -12px rgb(11 14 22 / 0.5);
    color: var(--ns-text-strong);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    text-align: center;
    -webkit-font-smoothing: antialiased;
  }

  .ns-badge {
    position: relative;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: 0 auto 14px;
    border-radius: 50%;
    background: linear-gradient(35deg, #4d9af0 0%, #557ae8 52%, #7b64dc 100%);
    color: #f4f7fc;
    box-shadow:
      inset 0 1px 0.5px rgb(244 247 253 / 0.45),
      0 0 0 1px rgb(14 18 27 / 0.35),
      0 6px 14px -6px rgb(11 14 22 / 0.62);
  }

  .ns-badge::after {
    content: "";
    position: absolute;
    inset: 3px;
    border-radius: 50%;
    border: 1px solid rgb(244 247 253 / 0.4);
    pointer-events: none;
  }

  .ns-title {
    margin: 0 0 6px;
    color: var(--ns-text-strong);
    font-size: 1.375rem;
    font-weight: 650;
    line-height: 1.2;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  .ns-copy {
    max-width: 42ch;
    margin: 0 auto 18px;
    color: var(--ns-text-muted);
    font-size: 0.9375rem;
    line-height: 1.5;
    text-wrap: pretty;
  }

  .ns-row {
    display: flex;
    gap: 8px;
    margin: 0 0 12px;
  }

  .ns-input {
    flex: 1 1 auto;
    min-width: 0;
    height: 42px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid rgb(12 15 23 / 0.5);
    background-color: #f3f5fa;
    box-shadow: inset 0 1px 2px rgb(15 19 28 / 0.08);
    color: #161a24;
    font: inherit;
    font-size: 0.9375rem;
  }

  .ns-input::placeholder {
    color: #687287;
    opacity: 1;
  }

  .ns-input:focus {
    outline: none;
    background-color: #f8fafe;
    border-color: #5b8af5;
    box-shadow: 0 0 0 3px var(--ns-focus-ring);
  }

  .ns-button {
    flex: 0 0 auto;
    height: 42px;
    padding: 0 18px;
    border-radius: 8px;
    border: 1px solid #2d55be;
    background: linear-gradient(180deg, var(--ns-accent-top) 0%, var(--ns-accent-bottom) 100%);
    box-shadow:
      inset 0 1px 0 rgb(244 247 253 / 0.26),
      0 1px 2px rgb(11 14 22 / 0.38);
    color: #f6f8fc;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }

  .ns-button:hover {
    filter: brightness(1.06);
  }

  .ns-button:focus-visible {
    outline: none;
    box-shadow:
      inset 0 1px 0 rgb(244 247 253 / 0.26),
      0 0 0 3px var(--ns-focus-ring);
  }

  .ns-note {
    margin: 0;
    color: var(--ns-text-subtle);
    font-size: 0.78125rem;
    line-height: 1.45;
  }

  .ns-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  @media (max-width: 360px) {
    .ns-row {
      flex-direction: column;
    }

    .ns-button {
      width: 100%;
    }
  }
</style>
<form class="ns-card" aria-labelledby="ns-title">
  <div class="ns-badge" aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="5.5" width="18" height="13" rx="2.25" />
      <path d="M3.75 6.5 12 12.25 20.25 6.5" />
    </svg>
  </div>
  <h2 id="ns-title" class="ns-title">Newsletter</h2>
  <p class="ns-copy">Stay up to date with our latest news and products.</p>
  <div class="ns-row">
    <label class="ns-sr-only" for="ns-email">Email address</label>
    <input id="ns-email" class="ns-input" name="email" type="email" autocomplete="email" placeholder="Your email address" required>
    <button type="submit" class="ns-button">Subscribe</button>
  </div>
  <p class="ns-note">Your email is safe with us. We never send spam.</p>
</form>`;

export const PREVIEW_SIZE = 'politepop:preview-size';
export const SAMPLES = { call: 'openSignupForm()', link: 'https://example.com/newsletter', selector: '#signup-form' };

const SAMPLE_PAGE = { document: { body: {}, documentElement: {} }, getComputedStyle: () => ({ backgroundColor: 'rgb(246, 247, 249)', color: 'rgb(39, 44, 56)' }) };

const PICTURE_CSS = `
.picture { display: grid; justify-items: start; gap: 10px; font: 15px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.then { margin: 0; font-size: 14px; }
.stand-in { width: 300px; max-width: 100%; margin: 0; padding: 14px 12px; font-size: 14px; text-align: center; overflow-wrap: anywhere; border: 1px dashed #B9C2D0; border-radius: 3px; }
.slot .stand-in { width: auto; border-color: var(--pp-border); }
code { font: 13px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; overflow-wrap: anywhere; }
dialog { position: relative; margin: 0; max-width: 100%; max-height: none; }
`;

const frameDoc = (body, css = '') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body { margin: 0; padding: 16px; font: 16px/1.5 system-ui, sans-serif; color: #272C38; }${css}</style>
<script>new ResizeObserver(function () { parent.postMessage({ type: '${PREVIEW_SIZE}', height: Math.ceil(document.documentElement.getBoundingClientRect().height) }, '*'); }).observe(document.documentElement);</script>
</head>
<body>
${body}
</body>
</html>
`;

function card(doc, values, colors, { actions = true, slot = null } = {}) {
  const node = el(doc, 'div', { class: 'notice' },
    el(doc, 'div', { class: 'body' },
      el(doc, 'div', { class: 'text', dir: 'auto' }, el(doc, 'p', {}, String(values.text))),
      actions && el(doc, 'div', { class: 'actions' }, el(doc, 'span', { class: 'yes' }, String(values.yes)), values.no && el(doc, 'span', { class: 'no' }, String(values.no))),
      slot && el(doc, 'div', { class: 'slot' }, slot)),
    el(doc, 'span', { class: 'close', 'aria-hidden': 'true' }, '×'));
  applyColors(node, colors);
  return node;
}

function sheet(doc, colors, content) {
  const node = el(doc, 'dialog', { open: true }, el(doc, 'span', { class: 'close', 'aria-hidden': 'true' }, '×'), el(doc, 'div', { class: 'body' }, content));
  applyColors(node, colors);
  return node;
}

const standIn = (doc, ...children) => el(doc, 'p', { class: 'stand-in' }, ...children);
const code = (doc, text) => el(doc, 'code', {}, text);
const then = (doc, ...children) => el(doc, 'p', { class: 'then' }, ...children);

function signupPicture(doc, values, colors, { frame, words }) {
  const content = frame ? standIn(doc, words.frame) : signupForm(doc, { button: values.button, askName: values.askName, consent: values.consent, credit: values.credit }).root;
  return values.signupIn === 'dialog' ? [sheet(doc, colors, content)] : [card(doc, values, colors, { actions: false, slot: content })];
}

function parts(doc, path, values, colors, view) {
  const { words } = view;
  if (path === 'ours') return signupPicture(doc, values, colors, view);
  if (path === 'code') return [card(doc, values, colors), standIn(doc, words.opens), then(doc, words.runs, ' ', code(doc, view.call || SAMPLES.call))];
  if (path === 'link') return [card(doc, values, colors), standIn(doc, code(doc, values.link || SAMPLES.link)), then(doc, values.newTab ? words.newTab : words.sameTab)];
  const selector = code(doc, values.selector || SAMPLES.selector);
  if (values.move) return [card(doc, values, colors, { slot: standIn(doc, selector) }), then(doc, words.moves)];
  return [card(doc, values, colors), standIn(doc, selector), then(doc, words.scrolls)];
}

const HOST_BOX_CSS = `
:host {
  all: initial;
  display: block;
  box-sizing: border-box;
  width: 100%;
  padding: 16px;
  font: 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #272C38;
  background: #F6F7F9;
  border: 1px solid #B9C2D0;
  border-radius: 4px;
}
`;

export function yesPreviewShadow(doc, path, view) {
  const colors = readColors(SAMPLE_PAGE, view.colors || 'auto');
  const picture = el(doc, 'div', { class: 'picture', inert: true }, ...parts(doc, path, view.values, colors, view));
  const baseCss = (path === 'ours' && view.values.signupIn === 'dialog' ? SHEET_CSS : NOTICE_CSS).replace(/^:host\s*\{[\s\S]*?\}/m, HOST_BOX_CSS);
  const style = el(doc, 'style', {}, baseCss + SIGNUP_CSS + PICTURE_CSS);
  return { style, picture };
}

export function yesPreviewDoc(doc, path, view) {
  if (path === 'embed') return frameDoc(view.embed || SAMPLE_EMBED);
  const colors = readColors(SAMPLE_PAGE, view.colors || 'auto');
  const picture = el(doc, 'div', { class: 'picture', inert: true }, ...parts(doc, path, view.values, colors, view));
  const css = path === 'ours' && view.values.signupIn === 'dialog' ? SHEET_CSS + SIGNUP_CSS : NOTICE_CSS + SIGNUP_CSS;
  return frameDoc(picture.outerHTML, css + PICTURE_CSS);
}
