export const NOTICE_CSS = `
:host {
  all: initial !important;
  display: block !important;
  position: fixed !important;
  inset: auto auto 16px 16px !important;
  width: auto !important;
  height: auto !important;
  max-width: calc(100vw - 32px) !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  background: transparent !important;
  overflow: visible !important;
  float: none !important;
  z-index: 2147483647 !important;
  font: 15px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;
  color: var(--pp-text) !important;
  direction: ltr !important;
  text-align: left !important;
}
:host([data-side="right"]) { inset: auto 16px 16px auto !important; }
:host([data-phone]) { inset: auto auto 8px 8px !important; max-width: calc(100vw - 16px) !important; }
:host([data-phone][data-side="right"]) { inset: auto 8px 8px auto !important; }
@media print { :host { display: none !important; } }
* { box-sizing: border-box; }
.notice {
  position: relative;
  width: 300px;
  max-width: 100%;
  padding: 14px 40px 14px 16px;
  background: var(--pp-card);
  color: var(--pp-text);
  border: 1px solid var(--pp-border);
  border-radius: 4px;
  box-shadow: 0 6px 24px rgb(11 12 19 / 0.12);
  transform: translateY(calc(100% + 160px));
  transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
:host([data-in]) .notice { transform: none; }
.notice.bare { padding-right: 16px; }
:host([data-phone]) .notice { width: 280px; padding: 12px 34px 12px 14px; }
:host([data-phone]) .notice.bare { padding-right: 14px; }
@media (prefers-reduced-motion: reduce) { .notice { transition: none; } }
.text { font-size: 15px; }
:host([data-phone]) .text { font-size: 14px; }
.text p { margin: 0 0 10px; }
.text a { color: inherit; }
.text img { max-width: 100%; height: auto; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
.yes, .no {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  border-radius: 3px;
  cursor: pointer;
  text-decoration: none;
}
.yes { background: var(--pp-button); color: var(--pp-button-text); border: 1px solid var(--pp-button); }
.no { background: transparent; color: var(--pp-text); border: 1px solid var(--pp-border); }
.close {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 3px;
  color: inherit;
  font: 18px/1 system-ui, sans-serif;
  cursor: pointer;
}
:host([data-phone]) .close { top: 2px; right: 2px; width: 32px; height: 32px; }
:host([data-phone]) .yes, :host([data-phone]) .no { min-height: 36px; padding: 0 10px; font-size: 13px; }
.yes:focus-visible, .no:focus-visible, .close:focus-visible, .peek:focus-visible { outline: 2px solid var(--pp-text); outline-offset: 2px; }
.figure { position: absolute; z-index: 1; left: 12px; bottom: 100%; line-height: 0; pointer-events: none; }
:host([data-side="right"]) .figure { left: auto; right: 12px; }
:host([data-seat="beside"]:not([data-phone])) .figure { left: calc(100% + 8px); right: auto; bottom: 0; }
:host([data-seat="beside"][data-side="right"]:not([data-phone])) .figure { left: auto; right: calc(100% + 8px); }
:host([data-seat="corner"]:not([data-phone])) .figure { left: auto; right: 44px; bottom: calc(100% - 4px); }
:host([data-seat="corner"][data-side="right"]:not([data-phone])) .figure { left: 16px; right: auto; }
.slot { margin-top: 10px; }
.slot:empty { display: none; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.peek { display: none; }
:host([data-peek]) { inset: auto auto 16px 0 !important; }
:host([data-peek][data-side="right"]) { inset: auto 0 16px auto !important; }
:host([data-peek][data-phone]) { inset: auto auto 8px 0 !important; }
:host([data-peek][data-phone][data-side="right"]) { inset: auto 0 8px auto !important; }
:host([data-peek]) .notice { width: auto; min-height: 0; padding: 0; background: transparent; border: 0; box-shadow: none; }
:host([data-peek]) .body { display: none; }
:host([data-peek]) .figure { position: static; pointer-events: auto; cursor: pointer; transform: translateX(-38%); }
:host([data-peek][data-side="right"]) .figure { transform: translateX(38%) scaleX(-1); }
:host([data-peek]) .peek {
  display: block;
  width: max-content;
  margin: 6px 0 0 8px;
  padding: 3px 9px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--pp-text);
  background: var(--pp-card);
  border: 1px solid var(--pp-border);
  border-radius: 4px;
  box-shadow: 0 2px 10px rgb(11 12 19 / 0.12);
  cursor: pointer;
}
:host([data-peek][data-side="right"]) .peek { margin: 6px 8px 0 auto; }
:host([data-peek]) .peek:empty { display: none; }
:host([data-peek]) .close { top: auto; bottom: 100%; right: -14px; width: 24px; height: 24px; font-size: 14px; }
svg.shelf{position:absolute;left:-1px;bottom:100%;display:block;overflow:visible;pointer-events:none}
canvas.walk{position:absolute;left:-1px;bottom:100%;display:block;pointer-events:none}
.w0{stop-color:#E7CCA2}.w1{stop-color:#D8B585}.f0{stop-color:#C29360}.f1{stop-color:#B2834F}
.seam{fill:none;stroke:rgba(59,47,42,.35);stroke-width:1}.rim{fill:#3B2F2A}
:host([data-scheme="dark"]) .w0{stop-color:#6B5139}:host([data-scheme="dark"]) .w1{stop-color:#4A3828}:host([data-scheme="dark"]) .f0{stop-color:#33271D}:host([data-scheme="dark"]) .f1{stop-color:#2A2018}
:host([data-scheme="dark"]) .seam{stroke:rgba(20,12,6,.35)}:host([data-scheme="dark"]) .rim{fill:rgba(255,226,190,.16)}:host([data-scheme="dark"]) .front-rim{fill:none}
:host([data-style="storybook"]) svg.shelf,:host([data-style="storybook"]) canvas.walk{left:-1.5px}
:host([data-style="storybook"][data-scheme="dark"]) svg.shelf{box-shadow:0 7px 10px -6px rgba(5,4,3,.7)}
:host([data-style="storybook"]:not([data-peek])) .notice{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .25 0 0 0 0.12 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),#FBF5E9;border:1.5px solid #3B2F2A;border-top-width:0;border-radius:0 0 3px 3px;color:#3B2F2A;box-shadow:none}
:host([data-style="storybook"]) .yes, :host([data-style="storybook"]) .no{border:1.5px solid #3B2F2A;border-radius:6px}
:host([data-style="storybook"][data-scheme="dark"]:not([data-peek])) .notice{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .25 0 0 0 0.2 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),#36261B;color:#EAE2D6;border-color:#4A3426}
:host([data-style="storybook"][data-scheme="dark"]) .yes, :host([data-style="storybook"][data-scheme="dark"]) .no{border-color:#7D6550}
:host([data-style="storybook"]:not([data-seat="beside"])) .figure,:host([data-style="storybook"][data-phone]) .figure{bottom:calc(100% + 20px)}
:host([data-peek]) svg.shelf{display:none}
`;
