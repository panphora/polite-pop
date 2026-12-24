export const SIGNUP_CSS = `
:host([data-signup]) .actions { display: none; }
.pp-signup { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.signup { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; margin: 0; }
.row { display: flex; gap: 6px; }
.signup input[type="email"], .signup input[type="text"] {
  flex: 1;
  min-width: 0;
  height: 40px;
  margin: 0;
  padding: 0 10px;
  font: inherit;
  font-size: 16px;
  color: var(--pp-text);
  background: var(--pp-page);
  border: 1px solid var(--pp-border);
  border-radius: 3px;
}
.send {
  height: 40px;
  margin: 0;
  padding: 0 12px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--pp-button-text);
  background: var(--pp-button);
  border: 1px solid var(--pp-button);
  border-radius: 3px;
  cursor: pointer;
}
.send:disabled { cursor: default; opacity: 0.6; }
.signup input:focus-visible, .send:focus-visible, .pp-signup a:focus-visible { outline: 2px solid var(--pp-text); outline-offset: 2px; }
.consent { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; }
.consent input { margin: 2px 0 0; }
.note, .status, .thanks, .frame-link { margin: 0; font-size: 13px; }
.status:empty { display: none; }
.signup[data-state="error"] + .status { font-weight: 600; }
.pp-signup a { color: inherit; }
.pp-signup a.credit { justify-self: start; font-size: 11px; color: color-mix(in srgb, var(--pp-text) 60%, transparent); text-decoration: none; }
.pp-signup a.credit:hover { text-decoration: underline; }
.trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
.frame { display: block; width: 100%; border: 0; background: transparent; }
:host([data-frame="substack"]) { --pp-frame-width: 480px; --pp-frame-close-ink: #757575; --pp-frame-close-radius: 50%; }
:host([data-frame="beehiiv"]) { --pp-frame-width: 560px; --pp-frame-close-radius: 6px; }
:host([data-frame]) .notice, :host([data-frame]) dialog { width: min(var(--pp-frame-width, 300px), calc(100vw - 16px)); padding: 0; color: #0B0C13; background: #FEFEFE; }
:host([data-frame]) .text { display: none; }
:host([data-frame]) .slot { margin: 0; }
:host([data-frame]) .frame-link { padding: 6px 12px 8px; font-size: 12px; opacity: 0.7; }
:host([data-frame]) .close { color: var(--pp-frame-close-ink, inherit); background: #FEFEFE; border-radius: var(--pp-frame-close-radius, 3px); }
`;

export const SHEET_CSS = `
:host { all: initial !important; display: contents !important; }
@media print { :host { display: none !important; } }
* { box-sizing: border-box; }
dialog {
  position: fixed;
  width: min(420px, calc(100vw - 16px));
  max-height: calc(100vh - 16px);
  margin: 10vh auto auto;
  padding: 20px 48px 16px 16px;
  overflow: auto;
  color: var(--pp-text);
  background: var(--pp-card);
  border: 1px solid var(--pp-border);
  border-radius: 4px;
  box-shadow: 0 10px 40px rgb(11 12 19 / 0.25);
  font: 16px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
dialog::backdrop { background: rgb(11 12 19 / 0.4); }
.close {
  position: absolute;
  top: 0;
  right: 0;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  font: 20px/1 system-ui, sans-serif;
  cursor: pointer;
}
.close:focus-visible { outline: 2px solid var(--pp-text); outline-offset: -4px; }
`;
