import { reveal } from '../core/reveal.js';

export function element(options = {}, ctx) {
  const o = typeof options === 'string' ? { selector: options } : options;
  const el = o.selector ? ctx.doc.querySelector(o.selector) : null;
  if (!el) throw new Error(`no element matches "${o.selector}"`);
  const handlers = { yes: [], no: [] };
  let conceal = null;
  let closing = false;

  const onClick = event => {
    if (event.target.closest('[data-polite-yes]')) handlers.yes.forEach(fn => fn(event));
    else if (event.target.closest('[data-polite-no]')) handlers.no.forEach(fn => fn('no'));
  };
  const onClose = () => {
    if (!closing) handlers.no.forEach(fn => fn('close'));
  };

  return {
    async show() {
      el.addEventListener('click', onClick);
      if (el.tagName === 'DIALOG') el.addEventListener('close', onClose);
      conceal = reveal(el, o);
      ctx.emit('revealed', { askId: ctx.askId, element: el });
    },
    async hide() {
      closing = true;
      el.removeEventListener('click', onClick);
      el.removeEventListener('close', onClose);
      conceal?.();
    },
    onYes: fn => handlers.yes.push(fn),
    onNo: fn => handlers.no.push(fn),
  };
}

export function event(options = {}, ctx) {
  const name = typeof options === 'string' ? options : options.name;
  return {
    async show() {
      if (name) ctx.doc.dispatchEvent(new ctx.win.CustomEvent(name, { detail: { askId: ctx.askId } }));
    },
    async hide() {},
    onYes() {},
    onNo() {},
  };
}
