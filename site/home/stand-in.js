const STYLE = `
[hidden] { display: none !important; }
.actions { display: none; }
.stand-in { display: grid; gap: 8px; }
.stand-in label { font-weight: 700; }
.stand-in input {
  min-height: 44px;
  padding: 0 10px;
  font: inherit;
  font-size: 16px;
  color: var(--pp-text);
  background: var(--pp-page);
  border: 1px solid var(--pp-border);
  border-radius: 4px;
}
.stand-in-submit, .stand-in-done {
  min-height: 44px;
  padding: 0 14px;
  font: inherit;
  font-weight: 700;
  color: var(--pp-button-text);
  background: var(--pp-button);
  border: 0;
  border-radius: 4px;
  cursor: pointer;
}
.stand-in-note { margin: 0; font-size: 13px; }
.stand-in-sent p { margin: 0 0 8px; }
`;

const sheets = new WeakMap();
function sheetFor(win) {
  if (!sheets.has(win)) {
    const sheet = new win.CSSStyleSheet();
    sheet.replaceSync(STYLE);
    sheets.set(win, sheet);
  }
  return sheets.get(win);
}

export function standIn(template) {
  return ({ slot, onHide }) => new Promise(resolve => {
    const win = slot.ownerDocument.defaultView;
    const root = slot.getRootNode();
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheetFor(win)];
    slot.replaceChildren(template.content.cloneNode(true));
    const form = slot.querySelector('form');
    const sent = slot.querySelector('[data-sent]');
    form.addEventListener('submit', event => {
      event.preventDefault();
      form.hidden = true;
      sent.hidden = false;
      sent.querySelector('p').focus();
    });
    sent.querySelector('[data-done]').addEventListener('click', () => resolve('signedUp'));
    onHide(() => resolve('cancelled'));
    form.querySelector('input').focus();
  });
}
