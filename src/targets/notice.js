import { NOTICE_CSS } from './notice-css.js';
import { sanitize } from '../core/sanitize.js';
import { modalOpen } from '../core/sensors.js';

export const NOTICE = {
  text: 'Enjoying this? Want the next piece by email?',
  yes: 'Yes, please',
  no: 'No thanks',
  label: 'A note from this site',
  side: 'left',
  peek: false,
  restAfter: 9,
  leaveAfter: 45,
  figureHeight: 80,
};

const sheets = new WeakMap();
function sheetFor(win) {
  if (!sheets.has(win)) {
    const sheet = new win.CSSStyleSheet();
    sheet.replaceSync(NOTICE_CSS);
    sheets.set(win, sheet);
  }
  return sheets.get(win);
}

function make(doc, tag, attrs = {}, ...children) {
  const node = doc.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children);
  return node;
}

const COLOR_PROPS = { ink: '--pp-ink', paper: '--pp-paper', card: '--pp-card', line: '--pp-line', accent: '--pp-accent', onAccent: '--pp-on-accent' };
export function applyColors(host, colors) {
  for (const [key, prop] of Object.entries(COLOR_PROPS)) if (colors[key]) host.style.setProperty(prop, colors[key]);
}

const wait = (win, ms) => new Promise(resolve => win.setTimeout(resolve, ms));
const settle = (win, promise, ms) => Promise.race([Promise.resolve(promise).catch(() => {}), wait(win, ms)]);

export function notice(options = {}, ctx) {
  const o = { ...NOTICE, ...options };
  const { doc, win } = ctx;
  const phone = ctx.isPhone();
  const reduced = ctx.reducedMotion;
  const handlers = { yes: [], no: [], rest: [] };
  const timers = new Set();
  let character = null;
  let attended = false;
  let resting = false;
  let shown = false;
  let held = false;

  const host = make(doc, 'polite-pop', { 'data-side': o.side === 'right' ? 'right' : 'left', 'data-phone': phone, 'data-peek': o.peek && Boolean(ctx.character), 'data-seat': ctx.character?.seat });
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [sheetFor(win)];
  applyColors(host, ctx.colors);

  const text = make(doc, 'div', { class: 'text', dir: 'auto' });
  if (o.html) text.append(sanitize(doc, o.html));
  else text.append(make(doc, 'p', {}, String(o.text)));

  const actions = make(doc, 'div', { class: 'actions' });
  if (ctx.hasAction) {
    actions.append(ctx.yesHref
      ? make(doc, 'a', { class: 'yes', href: ctx.yesHref, target: ctx.newTab ? '_blank' : false, rel: 'noopener' }, String(o.yes))
      : make(doc, 'button', { class: 'yes', type: 'button' }, String(o.yes)));
  }
  if (o.no) actions.append(make(doc, 'button', { class: 'no', type: 'button' }, String(o.no)));

  const slot = make(doc, 'div', { class: 'slot' });
  const live = make(doc, 'p', { class: 'sr', 'aria-live': 'polite' });
  const figure = make(doc, 'div', { class: 'figure', 'aria-hidden': 'true' });
  const close = make(doc, 'button', { class: 'close', type: 'button', 'aria-label': 'Close' }, '×');
  const peek = make(doc, 'button', { class: 'peek', type: 'button', 'aria-label': `Open: ${o.label}` });
  const card = make(doc, 'div', { class: 'notice', role: 'dialog', 'aria-modal': 'false', 'aria-label': o.label },
    figure, peek, make(doc, 'div', { class: 'body' }, text, actions, slot), close, live);
  root.append(card);

  const later = (seconds, fn) => {
    const id = win.setTimeout(() => {
      timers.delete(id);
      fn();
    }, seconds * 1000);
    timers.add(id);
  };
  const clearTimers = () => {
    timers.forEach(id => win.clearTimeout(id));
    timers.clear();
  };
  const armRest = () => {
    clearTimers();
    if (!o.restAfter || held) return;
    later(o.restAfter, () => {
      resting = true;
      character?.rest?.();
      if (o.leaveAfter) later(o.leaveAfter, () => handlers.rest.forEach(fn => fn()));
    });
  };
  const attend = on => {
    if (on === attended) return;
    attended = on;
    character?.attention?.(on);
    if (on) {
      clearTimers();
      resting = false;
    } else if (shown) {
      armRest();
    }
  };

  card.addEventListener('click', event => {
    const button = event.target.closest('button, a');
    if (!button) return;
    if (button.classList.contains('yes')) {
      held = true;
      clearTimers();
      character?.react?.('yes');
      handlers.yes.forEach(fn => fn(event));
    } else if (button.classList.contains('no')) {
      handlers.no.forEach(fn => fn('no'));
    } else if (button === close) {
      handlers.no.forEach(fn => fn('close'));
    } else if (button === peek) {
      host.removeAttribute('data-peek');
      live.textContent = text.textContent;
      character?.wave?.();
    }
  });
  card.addEventListener('pointerenter', () => attend(true));
  card.addEventListener('pointerleave', () => attend(false));
  card.addEventListener('focusin', () => attend(true));
  card.addEventListener('focusout', event => {
    if (!card.contains(event.relatedTarget)) attend(false);
  });

  const onPageKey = event => {
    if (event.key !== 'Escape' || event.defaultPrevented || modalOpen(doc)) return;
    handlers.no.forEach(fn => fn('escape'));
  };

  function mountCharacter() {
    const module = ctx.character;
    if (!module) return;
    const height = phone ? 56 : o.figureHeight;
    try {
      character = module.mount(figure, { height, side: host.dataset.side, reducedMotion: reduced, colors: ctx.colors, phone });
    } catch (error) {
      ctx.emit('error', { where: `character ${module.id}`, message: error.message });
    }
  }

  return {
    host,
    root,
    async show() {
      doc.documentElement.append(host);
      doc.addEventListener('keydown', onPageKey);
      if (typeof host.showPopover === 'function') {
        host.setAttribute('popover', 'manual');
        host.showPopover();
      }
      mountCharacter();
      await new Promise(resolve => win.requestAnimationFrame(resolve));
      host.setAttribute('data-in', '');
      shown = true;
      if (!o.peek) live.textContent = text.textContent;
      await wait(win, reduced ? 0 : 240);
      await settle(win, character?.enter?.(), 800);
      character?.idle?.();
      armRest();
      if (!reduced) later(0.6, () => character?.wave?.());
    },
    async hide() {
      doc.removeEventListener('keydown', onPageKey);
      clearTimers();
      await settle(win, character?.exit?.(), 600);
      host.removeAttribute('data-in');
      await wait(win, reduced ? 0 : 240);
      character?.destroy?.();
      host.remove();
    },
    react(kind) {
      return settle(win, character?.react?.(kind), 1500);
    },
    slot: () => slot,
    isResting: () => resting,
    onYes: fn => handlers.yes.push(fn),
    onNo: fn => handlers.no.push(fn),
    onRest: fn => handlers.rest.push(fn),
  };
}
