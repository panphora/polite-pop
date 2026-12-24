import { NOTICE_CSS } from './notice-css.js';
import { sanitize } from '../core/sanitize.js';
import { modalOpen } from '../core/sensors.js';
import { drawStage, makeStage, SHELF } from './shelf.js';

export const NOTICE = {
  text: 'Enjoying this? Want the next piece by email?',
  yes: 'Yes, please',
  no: 'No thanks',
  label: 'A note from this site',
  side: 'left',
  peek: false,
  peekText: 'Hello!',
  phonePeek: true,
  restAfter: 9,
  leaveAfter: 45,
  characterHeight: 54,
  style: 'card',
};

export const PHONE_HEIGHT = 40;
const PILL_GAP = 6;
const PILL_INSET = 8;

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
  node.append(...children.filter(child => child !== null && child !== ''));
  return node;
}

const COLOR_PROPS = { text: '--pp-text', page: '--pp-page', card: '--pp-card', border: '--pp-border', button: '--pp-button', buttonText: '--pp-button-text' };
export function applyColors(host, colors) {
  for (const [key, prop] of Object.entries(COLOR_PROPS)) if (colors[key]) host.style.setProperty(prop, colors[key]);
}

const wait = (win, ms) => new Promise(resolve => win.setTimeout(resolve, ms));
const settle = (win, promise, ms) => Promise.race([Promise.resolve(promise).catch(() => {}), wait(win, ms)]);

export function notice(options = {}, ctx) {
  const o = { ...NOTICE, ...options };
  const style = o.style === 'storybook' ? 'storybook' : 'card';
  const { doc, win } = ctx;
  const phone = ctx.isPhone();
  let peeking = Boolean(o.peek || (phone && o.phonePeek));
  const reduced = ctx.reducedMotion;
  const handlers = { yes: [], no: [], rest: [] };
  const timers = new Set();
  let character = null;
  const characterError = error => ctx.emit('error', { where: 'character', message: error?.message ?? String(error) });
  const play = moment => {
    if (typeof character?.play !== 'function') return undefined;
    try {
      return Promise.resolve(character.play(moment)).catch(characterError);
    } catch (error) {
      characterError(error);
      return undefined;
    }
  };
  const destroyCharacter = () => {
    const current = character;
    character = null;
    if (typeof current?.destroy !== 'function') return;
    try {
      Promise.resolve(current.destroy()).catch(characterError);
    } catch (error) {
      characterError(error);
    }
  };
  let attended = false;
  let resting = false;
  let shown = false;
  let held = false;

  const colors = ctx.colors;
  const host = make(doc, 'polite-pop', { 'data-side': o.side === 'right' ? 'right' : 'left', 'data-phone': phone, 'data-peek': peeking, 'data-seat': ctx.character?.seat, 'data-style': style, 'data-scheme': colors.scheme });
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [sheetFor(win)];
  applyColors(host, colors);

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
  const close = phone && o.no ? null : make(doc, 'button', { class: 'close', type: 'button', 'aria-label': 'Close' }, '×');
  const hello = String(o.peekText ?? '');
  const peek = make(doc, 'button', { class: 'peek', type: 'button', 'aria-label': hello ? `${hello}: ${o.label}` : `Open: ${o.label}` }, hello);
  const leave = make(doc, 'button', { class: 'leave', type: 'button', 'aria-label': 'Close' }, '×');
  const pill = peeking ? make(doc, 'div', { class: 'hello' }, peek, leave) : null;
  const walks = ctx.character?.seat === 'walk';
  const shelf = style === 'storybook' ? makeStage(doc) : null;
  const floor = walks ? makeStage(doc, 'stage') : null;
  const card = make(doc, 'div', { class: close ? 'notice' : 'notice bare', role: 'dialog', 'aria-modal': 'false', 'aria-label': o.label },
    shelf, make(doc, 'div', { class: 'body' }, text, actions, slot), close, live);
  const wrap = make(doc, 'div', { class: 'wrap' }, card, make(doc, 'div', { class: 'top' }, floor, figure, pill));
  root.append(wrap);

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
      play('rest');
      if (o.leaveAfter) later(o.leaveAfter, () => handlers.rest.forEach(fn => fn()));
    });
  };
  const attend = on => {
    if (on === attended) return;
    attended = on;
    if (on) {
      clearTimers();
      if (resting) play('wake');
      resting = false;
    } else if (shown) {
      armRest();
    }
  };

  const open = () => {
    if (!peeking) return;
    peeking = false;
    const focused = pill.contains(root.activeElement);
    host.removeAttribute('data-peek');
    pill.remove();
    live.textContent = text.textContent;
    if (focused) card.querySelector('.yes, .no, .close')?.focus({ preventScroll: true });
    if (shown) armRest();
    Promise.resolve(play('enter')).then(() => {
      if (!reduced) play('greet');
    });
  };

  wrap.addEventListener('click', event => {
    if (peeking && figure.contains(event.target)) {
      open();
      return;
    }
    const button = event.target.closest('button, a');
    if (!button) return;
    if (button === peek) open();
    else if (button === leave) handlers.no.forEach(fn => fn('close'));
    else if (button.classList.contains('yes')) {
      held = true;
      clearTimers();
      play('yes');
      handlers.yes.forEach(fn => fn(event));
    } else if (button.classList.contains('no')) {
      handlers.no.forEach(fn => fn('no'));
    } else if (close && button === close) {
      handlers.no.forEach(fn => fn('close'));
    }
  });
  for (const area of [card, pill]) {
    area?.addEventListener('pointerenter', () => attend(true));
    area?.addEventListener('pointerleave', () => attend(false));
  }
  wrap.addEventListener('focusin', () => attend(true));
  wrap.addEventListener('focusout', event => {
    if (!wrap.contains(event.relatedTarget)) attend(false);
  });

  const onPageKey = event => {
    if (event.key !== 'Escape' || event.defaultPrevented || modalOpen(doc)) return;
    handlers.no.forEach(fn => fn('escape'));
  };

  let stage = null;
  let resize = null;
  const edgeOf = box => {
    const right = host.dataset.side === 'right';
    return Math.max(0, right ? doc.documentElement.clientWidth - box.right : box.left);
  };
  const drawShelf = box => {
    const right = host.dataset.side === 'right';
    const edge = edgeOf(box);
    const width = box.width || 300;
    const dpr = win.devicePixelRatio || 1;
    if (shelf) drawStage(shelf, { width, shelf: true, walk: false, right, screen: edge, dpr });
    if (floor) stage = drawStage(floor, { width, shelf: style === 'storybook', walk: true, paint: false, right, screen: phone && !peeking ? 0 : edge, from: peeking ? -edge : null, dpr });
  };
  const placePill = box => {
    if (!peeking) return;
    const edge = edgeOf(box);
    const lift = floor && stage ? Number(floor.getAttribute('height')) - stage.floor : style === 'storybook' ? SHELF.h - SHELF.floor : 0;
    const spot = character?.spot;
    host.style.setProperty('--pp-edge', `${edge}px`);
    host.style.setProperty('--pp-lift', `${lift}px`);
    host.toggleAttribute('data-head', Boolean(spot));
    if (!spot) return;
    const vars = { '--pp-hit-w': spot.x + edge, '--pp-hit-h': spot.y, '--pp-leave-x': spot.x + edge - PILL_INSET + 2, '--pp-leave-y': -spot.y - PILL_GAP + 2 };
    for (const [name, value] of Object.entries(vars)) host.style.setProperty(name, `${Math.round(value)}px`);
  };
  const followWidth = from => {
    if (typeof win.ResizeObserver !== 'function') return;
    resize?.disconnect();
    let width = from;
    resize = new win.ResizeObserver(() => {
      const box = card.getBoundingClientRect();
      if (!box.width || Math.abs(box.width - width) < 0.5) return;
      width = box.width;
      drawShelf(box);
    });
    resize.observe(card);
  };

  function mountCharacter() {
    const box = card.getBoundingClientRect();
    if (shelf || floor) {
      try {
        drawShelf(box);
        followWidth(box.width || 300);
      } catch (error) {
        characterError(error);
      }
    }
    const module = ctx.character;
    if (module && typeof module.mount === 'function') {
      const height = phone ? PHONE_HEIGHT : o.characterHeight;
      try {
        character = module.mount(figure, { height, width: Math.round(box.width) || 300, side: host.dataset.side, phone, reducedMotion: reduced, colors, peek: peeking, ...(stage && { stage }) });
      } catch (error) {
        characterError(error);
      }
    }
    placePill(box);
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
      if (!peeking) live.textContent = text.textContent;
      await wait(win, reduced ? 0 : 240);
      const first = peeking;
      const arrived = play(first ? 'peek' : 'enter');
      if (first) settle(win, arrived, 3000).then(() => pill.classList.add('on'));
      await settle(win, arrived, 800);
      armRest();
      if (!reduced && !first) later(0.6, () => play('greet'));
    },
    async hide() {
      doc.removeEventListener('keydown', onPageKey);
      resize?.disconnect();
      clearTimers();
      await settle(win, play('exit'), 600);
      host.removeAttribute('data-in');
      await wait(win, reduced ? 0 : 240);
      destroyCharacter();
      host.remove();
    },
    react(moment) {
      return settle(win, play(moment), 1500);
    },
    slot: () => slot,
    isResting: () => resting,
    onYes: fn => handlers.yes.push(fn),
    onNo: fn => handlers.no.push(fn),
    onRest: fn => handlers.rest.push(fn),
  };
}
