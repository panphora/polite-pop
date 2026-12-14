import { reveal } from '../core/reveal.js';

export function link(options = {}) {
  const o = typeof options === 'string' ? { url: options } : options;
  return {
    href: o.url,
    newTab: o.newTab ?? true,
    run: async () => 'opened',
  };
}

export function element(options = {}, ctx) {
  const o = typeof options === 'string' ? { selector: options } : options;
  return {
    async run({ slot }) {
      const el = ctx.doc.querySelector(o.selector);
      if (!el) throw new Error(`no element matches "${o.selector}"`);
      if (o.click) {
        el.click();
        return 'opened';
      }
      if (o.move && slot) {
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
      }
      reveal(el, o);
      return 'opened';
    },
  };
}

export function callback(options = {}, ctx) {
  const run = typeof options === 'function' ? options : options.run;
  return {
    async run(input) {
      const result = await run({ ...input, askId: ctx.askId });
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
