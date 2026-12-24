import { reveal } from '../core/reveal.js';
import { safeUrl } from '../core/sanitize.js';

export function link(options = {}) {
  const o = typeof options === 'string' ? { url: options } : options;
  if (typeof o.url !== 'string' || !o.url || !safeUrl(o.url)) throw new Error(`link needs an http, https, mailto or relative address, got ${JSON.stringify(o.url)}`);
  return { href: o.url, newTab: o.newTab ?? true, run: async () => 'opened' };
}

const selectorOf = options => (typeof options === 'string' ? { selector: options } : options);
export function find(ctx, o) {
  const el = o.selector ? ctx.doc.querySelector(o.selector) : null;
  if (!el) throw new Error(`no element matches "${o.selector}"`);
  return el;
}

export function revealAction(options = {}, ctx) {
  const o = selectorOf(options);
  return {
    async run() {
      const el = find(ctx, o);
      reveal(el, o);
      ctx.emit('revealed', { askId: ctx.askId, element: el });
      return 'opened';
    },
  };
}

export function click(options = {}, ctx) {
  const o = selectorOf(options);
  return {
    async run() {
      find(ctx, o).click();
      return 'opened';
    },
  };
}

export function move(options = {}, ctx) {
  const o = selectorOf(options);
  return {
    async run({ slot }) {
      const el = find(ctx, o);
      if (!slot) return revealAction(o, ctx).run();
      const marker = ctx.doc.createComment('polite-pop');
      const wasHidden = el.hidden;
      el.replaceWith(marker);
      slot.append(el);
      el.hidden = false;
      return new Promise(resolve => {
        el.addEventListener('submit', () => resolve('signedUp'), { once: true });
        ctx.onHide(() => {
          el.hidden = wasHidden;
          marker.replaceWith(el);
          resolve('opened');
        });
      });
    },
  };
}

export function callback(options = {}, ctx) {
  const run = typeof options === 'function' ? options : options.run;
  return {
    async run(input) {
      const result = await run({ ...input, askId: ctx.askId, onHide: ctx.onHide });
      return typeof result === 'string' ? result : 'done';
    },
  };
}

export function event(options = {}, ctx) {
  const name = typeof options === 'string' ? options : options.name;
  return {
    async run({ askId }) {
      ctx.doc.dispatchEvent(new ctx.win.CustomEvent(name, { detail: { askId } }));
      return 'done';
    },
  };
}
