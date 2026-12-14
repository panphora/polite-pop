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
:host([data-phone]) { inset: auto 8px 8px 8px !important; max-width: none !important; }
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
:host([data-phone]) .notice { width: auto; padding-left: 76px; min-height: 76px; }
@media (prefers-reduced-motion: reduce) { .notice { transition: none; } }
.text { font-size: 15px; }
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
:host([data-phone]) .close { top: 0; right: 0; width: 44px; height: 44px; }
:host([data-phone]) .yes, :host([data-phone]) .no { min-height: 44px; }
.yes:focus-visible, .no:focus-visible, .close:focus-visible, .peek:focus-visible { outline: 2px solid var(--pp-text); outline-offset: 2px; }
.figure { position: absolute; z-index: 1; left: 12px; bottom: 100%; line-height: 0; pointer-events: none; }
:host([data-side="right"]) .figure { left: auto; right: 12px; }
:host([data-seat="beside"]:not([data-phone])) .figure { left: calc(100% + 8px); right: auto; bottom: 0; }
:host([data-seat="beside"][data-side="right"]:not([data-phone])) .figure { left: auto; right: calc(100% + 8px); }
:host([data-seat="corner"]:not([data-phone])) .figure { left: auto; right: 44px; bottom: calc(100% - 4px); }
:host([data-seat="corner"][data-side="right"]:not([data-phone])) .figure { left: 16px; right: auto; }
:host([data-phone]) .figure { left: 10px; right: auto; bottom: 10px; max-width: 60px; }
:host([data-phone]) .figure > * { max-width: 100%; height: auto; }
.slot { margin-top: 10px; }
.slot:empty { display: none; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.peek { display: none; }
:host([data-peek]) .notice { width: auto; min-height: 0; padding: 0; background: transparent; border: 0; box-shadow: none; }
:host([data-peek]) .body { display: none; }
:host([data-peek]) .figure { position: static; }
:host([data-peek]) .peek {
  display: block;
  position: absolute;
  inset: 0;
  padding: 0;
  background: transparent;
  border: 0;
  cursor: pointer;
}
:host([data-peek]) .close { top: auto; bottom: 100%; right: -14px; width: 24px; height: 24px; font-size: 14px; }
.shelf{position:absolute;left:0;right:0;bottom:100%;pointer-events:none}
.shelf .top,.shelf .front{position:absolute;left:0;right:0}
:host([data-style="storybook"]) .shelf{left:-12px;right:-12px;height:32px}
:host([data-style="storybook"]) .shelf .top{bottom:11px;height:21px;background:repeating-linear-gradient(90deg,transparent 0 30px,rgba(59,47,42,.35) 30px 31px,transparent 31px 74px),linear-gradient(#E7CCA2,#D8B585);clip-path:polygon(4% 0,96% 0,100% 100%,0 100%)}
:host([data-style="storybook"]) .shelf .top::after{content:"";position:absolute;inset:0;clip-path:polygon(4% 0,96% 0,100% 100%,0 100%,0 calc(100% - 1.5px),calc(100% - 1.5px) calc(100% - 1.5px),calc(96% - 1px) 1.5px,calc(4% + 1px) 1.5px,1.5px calc(100% - 1.5px),0 calc(100% - 1.5px));background:#3B2F2A}
:host([data-style="storybook"]) .shelf .front{bottom:0;height:12px;background:linear-gradient(#C29360,#B2834F);border:1.5px solid #3B2F2A;border-radius:3px}
:host([data-style="storybook"]) .notice{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .25 0 0 0 0.12 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),#FBF5E9;border:1.5px solid #3B2F2A;border-radius:6px;color:#3B2F2A;box-shadow:3px 4px 0 rgba(59,47,42,.18)}
:host([data-style="storybook"]) .yes, :host([data-style="storybook"]) .no{border:1.5px solid #3B2F2A;border-radius:6px}
:host([data-style="storybook"][data-scheme="dark"]) .notice{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .25 0 0 0 0.2 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),#211D1A;color:#ECE3D6;border-color:#8A7860}
:host([data-style="storybook"]) .shelf{left:-1.5px;right:-1.5px}
:host([data-style="storybook"]) .shelf .front{border-radius:3px 3px 0 0}
:host([data-style="storybook"]) .notice{border-radius:0 0 3px 3px;border-top-width:0;box-shadow:none}
:host([data-style="storybook"]) .shelf .top{background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%20100%20100%27%20preserveAspectRatio%3D%27none%27%3E%3Cline%20x1%3D%2712.5%27%20y1%3D%27100%27%20x2%3D%2715.50%27%20y2%3D%270%27%20stroke%3D%27rgba(59%2C47%2C42%2C.38)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2727.5%27%20y1%3D%27100%27%20x2%3D%2729.30%27%20y2%3D%270%27%20stroke%3D%27rgba(59%2C47%2C42%2C.38)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2742.5%27%20y1%3D%27100%27%20x2%3D%2743.10%27%20y2%3D%270%27%20stroke%3D%27rgba(59%2C47%2C42%2C.38)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2757.5%27%20y1%3D%27100%27%20x2%3D%2756.90%27%20y2%3D%270%27%20stroke%3D%27rgba(59%2C47%2C42%2C.38)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2772.5%27%20y1%3D%27100%27%20x2%3D%2770.70%27%20y2%3D%270%27%20stroke%3D%27rgba(59%2C47%2C42%2C.38)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2787.5%27%20y1%3D%27100%27%20x2%3D%2784.50%27%20y2%3D%270%27%20stroke%3D%27rgba(59%2C47%2C42%2C.38)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3C%2Fsvg%3E"),linear-gradient(#E7CCA2,#D8B585)}
:host([data-style="storybook"][data-scheme="dark"]) .shelf .top{background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%20100%20100%27%20preserveAspectRatio%3D%27none%27%3E%3Cline%20x1%3D%2712.5%27%20y1%3D%27100%27%20x2%3D%2715.50%27%20y2%3D%270%27%20stroke%3D%27rgba(236%2C222%2C198%2C.16)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2727.5%27%20y1%3D%27100%27%20x2%3D%2729.30%27%20y2%3D%270%27%20stroke%3D%27rgba(236%2C222%2C198%2C.16)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2742.5%27%20y1%3D%27100%27%20x2%3D%2743.10%27%20y2%3D%270%27%20stroke%3D%27rgba(236%2C222%2C198%2C.16)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2757.5%27%20y1%3D%27100%27%20x2%3D%2756.90%27%20y2%3D%270%27%20stroke%3D%27rgba(236%2C222%2C198%2C.16)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2772.5%27%20y1%3D%27100%27%20x2%3D%2770.70%27%20y2%3D%270%27%20stroke%3D%27rgba(236%2C222%2C198%2C.16)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3Cline%20x1%3D%2787.5%27%20y1%3D%27100%27%20x2%3D%2784.50%27%20y2%3D%270%27%20stroke%3D%27rgba(236%2C222%2C198%2C.16)%27%20stroke-width%3D%271%27%20vector-effect%3D%27non-scaling-stroke%27%2F%3E%3C%2Fsvg%3E"),linear-gradient(#45352A,#3A2D22)}
:host([data-style="storybook"][data-scheme="dark"]) .shelf .top::after{background:#8A7860}
:host([data-style="storybook"][data-scheme="dark"]) .shelf .front{background:linear-gradient(#33271D,#2B2119);border-color:#8A7860}
:host([data-style="storybook"][data-scheme="dark"]) .notice{background-color:#211D1A;border-color:#8A7860;color:#ECE3D6}
:host([data-style="storybook"][data-scheme="dark"]) .yes, :host([data-style="storybook"][data-scheme="dark"]) .no{border-color:#8A7860}
:host([data-style="storybook"]) .figure{bottom:calc(100% + 20px)}
:host([data-seat="walk"]:not([data-phone])) .figure{left:0;right:auto}
`;
