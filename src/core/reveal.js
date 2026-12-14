export const REVEAL = { how: 'auto', modal: true };

export function reveal(el, { how = REVEAL.how, modal = REVEAL.modal } = {}) {
  const kind = how !== 'auto' ? how
    : el.tagName === 'DIALOG' ? 'dialog'
    : el.hasAttribute('popover') && typeof el.showPopover === 'function' ? 'popover'
    : 'hidden';
  if (kind === 'dialog') {
    if (!el.open) modal && typeof el.showModal === 'function' ? el.showModal() : el.show();
  } else if (kind === 'popover') {
    el.showPopover();
  } else {
    el.hidden = false;
    el.classList.add('polite-pop-shown');
  }
  el.dispatchEvent(new el.ownerDocument.defaultView.CustomEvent('politepop:reveal', { bubbles: true }));
  return () => {
    if (kind === 'dialog') el.open && el.close();
    else if (kind === 'popover') el.hidePopover();
    else {
      el.hidden = true;
      el.classList.remove('polite-pop-shown');
    }
  };
}
