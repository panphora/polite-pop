import { send } from './send.js';
import { resolveSignup } from './detect.js';
import { signupForm, frameView, el, STRINGS } from './form.js';
import { SIGNUP_CSS, SHEET_CSS } from './css.js';
import { applyColors } from '../targets/notice.js';

export const CLOSE_AFTER = 5;

const sheets = new WeakMap();
function adopt(root, win) {
  if (!sheets.has(win)) {
    sheets.set(win, [SIGNUP_CSS, SHEET_CSS].map(css => {
      const sheet = new win.CSSStyleSheet();
      sheet.replaceSync(css);
      return sheet;
    }));
  }
  const [signup, dialog] = sheets.get(win);
  const add = root.host?.localName === 'polite-pop-signup' ? [dialog, signup] : [signup];
  const current = root.adoptedStyleSheets || [];
  root.adoptedStyleSheets = [...current, ...add.filter(sheet => !current.includes(sheet))];
}

function inNotice(slot, win) {
  const root = slot.getRootNode();
  if (root instanceof win.ShadowRoot) {
    adopt(root, win);
    root.host.setAttribute('data-signup', '');
  }
  return { body: slot, remove() {} };
}

function inDialog(ctx, onClose) {
  const { doc, win } = ctx;
  const host = doc.createElement('polite-pop-signup');
  const root = host.attachShadow({ mode: 'open' });
  adopt(root, win);
  applyColors(host, ctx.colors);
  const body = el(doc, 'div', { class: 'body' });
  const close = el(doc, 'button', { type: 'button', class: 'close', 'aria-label': STRINGS.close }, '×');
  const dialog = el(doc, 'dialog', { 'aria-label': STRINGS.button }, close, body);
  root.append(dialog);
  doc.documentElement.append(host);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', onClose);
  dialog.showModal();
  return {
    body,
    remove() {
      dialog.removeEventListener('close', onClose);
      if (dialog.open) dialog.close();
      host.remove();
    },
  };
}

function successText(o, result) {
  if (result.demo) return STRINGS.demo;
  if (result.already) return STRINGS.already;
  if (o.success) return String(o.success);
  return STRINGS[result.confirmed === 'unknown' ? 'sent' : result.confirmed];
}

function run({ ctx, o, adapter, config, slot }) {
  const { doc, win } = ctx;
  if (adapter.handOff?.(config, win)) {
    ctx.record?.('opened');
    return Promise.resolve('done');
  }
  const asDialog = o.in === 'dialog' || !slot || (o.in !== 'notice' && ctx.isPhone());
  return new Promise(resolve => {
    let outcome = 'cancelled';
    let ended = false;
    let timer = 0;
    const end = () => {
      if (ended) return;
      ended = true;
      win.clearTimeout(timer);
      view.remove();
      resolve(outcome);
    };
    const view = asDialog ? inDialog(ctx, end) : inNotice(slot, win);
    ctx.onHide(end);

    if (adapter.transport === 'frame') {
      view.body.append(frameView(doc, adapter, config));
      ctx.record?.('opened');
      outcome = 'done';
      return;
    }

    const ui = signupForm(doc, { ...o, credit: ctx.config.credit !== false });
    view.body.append(ui.root);
    ui.email.focus({ preventScroll: true });
    const thanks = (message, next) => {
      outcome = 'done';
      ui.done(message, next);
      const seconds = o.closeAfter ?? CLOSE_AFTER;
      if (!next && seconds > 0) timer = win.setTimeout(end, seconds * 1000);
    };

    let busy = false;
    ui.form.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy || ended) return;
      if (!ui.form.checkValidity()) {
        ui.form.reportValidity?.();
        return;
      }
      if (ui.trap.value) {
        thanks(o.success ? String(o.success) : STRINGS.pending);
        return;
      }
      busy = true;
      const person = {
        email: ui.email.value.trim(),
        name: ui.name?.value.trim() || undefined,
        consent: Boolean(ui.consent?.checked),
        pageUrl: win.location.href,
        pageTitle: doc.title,
      };
      ui.sending();
      const result = await send({ win, adapter, config, person, timeout: o.timeout });
      busy = false;
      const message = result.ok ? successText(o, result) : o.error ? String(o.error) : result.message || STRINGS.error;
      ctx.emit('signup', { ok: result.ok, email: person.email, name: person.name, provider: adapter.id, confirmed: result.ok ? result.confirmed : 'unknown', message });
      if (result.ok && !result.demo) ctx.record?.('signedUp');
      if (ended) return;
      if (result.ok) {
        thanks(message, result.next);
        ctx.react?.('success');
      } else {
        ui.error(message, result.hosted, adapter.name);
        ctx.react?.('error');
      }
    });
  });
}

export function createSignupAction(providers) {
  return function signup(options = {}, ctx) {
    if (!ctx.config.signup) throw new Error('the signup action needs a signup setting, for example signup: "https://app.kit.com/forms/1234567/subscriptions"');
    const o = { ...ctx.config.signup, ...(options && typeof options === 'object' ? options : {}) };
    const { adapter, config } = resolveSignup(o, providers());
    return { run: ({ slot }) => run({ ctx, o, adapter, config, slot }) };
  };
}
