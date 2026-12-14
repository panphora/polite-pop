import { safeUrl } from '../core/sanitize.js';

export const STRINGS = {
  email: 'Email address',
  placeholder: 'you@example.com',
  name: 'First name',
  button: 'Subscribe',
  sending: 'Sending…',
  pending: 'Almost there. Check your inbox to confirm.',
  done: 'Thanks. You are on the list.',
  sent: 'Sent. Check your inbox.',
  already: 'You are already on the list.',
  error: 'That did not go through. Please try again.',
  hosted: 'Subscribe on {name} instead',
  next: 'Finish signing up',
  demo: 'This is a demo. Nothing was sent.',
  frame: 'Form not showing? Subscribe on {name}.',
  close: 'Close',
  credit: 'Polite Pop',
};

export function el(doc, tag, attrs = {}, ...children) {
  const node = doc.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children.filter(child => child != null && child !== false));
  return node;
}

const link = (doc, href, text, cls) => (href && safeUrl(href) ? el(doc, 'a', { class: cls, href, target: '_blank', rel: 'noopener' }, text) : null);
const credit = doc => el(doc, 'a', { class: 'credit', href: 'https://politepop.com/', target: '_blank', rel: 'nofollow noopener' }, STRINGS.credit);

export function frameView(doc, adapter, config, shape = adapter.build(config, {})) {
  const hosted = adapter.hosted?.(config) || config.link;
  const frame = el(doc, 'iframe', { class: 'frame', src: shape.frame, title: `${adapter.name} signup form`, height: String(shape.height || 320) });
  const root = el(doc, 'div', { class: 'pp-signup' },
    frame,
    hosted && el(doc, 'p', { class: 'frame-link' }, link(doc, hosted, STRINGS.frame.replace('{name}', adapter.name))));
  return { root, frame };
}

export function signupForm(doc, o) {
  const fields = [].concat(o.fields || 'email');
  const email = el(doc, 'input', { type: 'email', name: 'email', required: true, autocomplete: 'email', inputmode: 'email', enterkeyhint: 'send', placeholder: STRINGS.placeholder, 'aria-label': STRINGS.email });
  const name = fields.includes('name') ? el(doc, 'input', { type: 'text', name: 'name', autocomplete: 'given-name', placeholder: STRINGS.name, 'aria-label': STRINGS.name }) : null;
  const consent = o.consent ? el(doc, 'input', { type: 'checkbox', name: 'consent', required: true }) : null;
  const trap = el(doc, 'input', { type: 'text', name: 'website', class: 'trap', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
  const button = el(doc, 'button', { type: 'submit', class: 'send' }, String(o.button || STRINGS.button));
  const status = el(doc, 'p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const form = el(doc, 'form', { class: 'signup', 'data-state': 'ready' },
    name,
    el(doc, 'div', { class: 'row' }, email, button),
    consent && el(doc, 'label', { class: 'consent' }, consent, el(doc, 'span', {}, String(o.consent))),
    o.note && el(doc, 'p', { class: 'note' }, String(o.note)),
    trap);
  const root = el(doc, 'div', { class: 'pp-signup' }, form, status, o.credit && credit(doc));

  const state = value => form.setAttribute('data-state', value);
  return {
    root,
    form,
    email,
    name,
    consent,
    trap,
    sending() {
      state('sending');
      button.disabled = true;
      button.textContent = STRINGS.sending;
      status.textContent = '';
    },
    error(message, hosted, providerName) {
      state('error');
      button.disabled = false;
      button.textContent = String(o.button || STRINGS.button);
      status.replaceChildren(message);
      const fallback = link(doc, hosted, STRINGS.hosted.replace('{name}', providerName));
      if (fallback) status.append(' ', fallback);
    },
    done(message, next) {
      state('done');
      const focused = root.contains(doc.activeElement) || root.contains(root.getRootNode().activeElement);
      form.remove();
      status.classList.add('thanks');
      status.tabIndex = -1;
      status.replaceChildren(message);
      const finish = link(doc, next, STRINGS.next);
      if (finish) status.append(' ', finish);
      if (focused) status.focus({ preventScroll: true });
      return finish;
    },
  };
}
