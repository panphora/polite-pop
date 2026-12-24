export const SHELF = { h: 32, top: 21, front: 20, inset: 0.04, line: 1.5, grow: 1, round: 3, floor: 20, lead: 14, seams: [0.125, 0.275, 0.425, 0.575, 0.725, 0.875] };
export const EDGE = { x: 0, slant: 0.1, lead: 25 };
const NS = 'http://www.w3.org/2000/svg';
const n3 = v => +v.toFixed(3);

export function shelfGeometry(W) {
  const { top: H, front: F, h: D, inset, line: t, grow: o, round, seams } = SHELF;
  const Wt = W + 2 * o;
  const a = Wt * inset;
  const s = (t * Math.hypot(a, H)) / H;
  const ai = a * (1 - t / H) + s;
  const poly = p => 'M' + p.map(q => n3(q[0] - o) + ' ' + n3(q[1])).join('L') + 'Z';
  const box = (x0, y0, x1, y1) => 'M' + n3(x0) + ' ' + y1 + 'V' + y0 + 'H' + n3(x1) + 'V' + y1 + 'Z';
  const curved = p => 'M' + p.map((q, i) => {
    const to = b => {
      const L = Math.hypot(b[0] - q[0], b[1] - q[1]);
      return n3(q[0] + ((b[0] - q[0]) * round) / L - o) + ' ' + n3(q[1] + ((b[1] - q[1]) * round) / L);
    };
    return to(p[(i + p.length - 1) % p.length]) + 'Q' + n3(q[0] - o) + ' ' + n3(q[1]) + ' ' + to(p[(i + 1) % p.length]);
  }).join('L') + 'Z';
  const top = curved([[a, 0], [Wt - a, 0], [Wt, H], [0, H]]);
  return {
    W, a, l: -o, H, top,
    rim: top + poly([[ai, t], [Wt - ai, t], [Wt - (a * t) / H - s, H - t], [(a * t) / H + s, H - t]]),
    seams: seams.map(u => 'M' + n3(u * Wt - o) + ' ' + H + 'L' + n3(a + u * (Wt - 2 * a) - o) + ' 0').join(''),
    front: box(0, F, W, D),
    frontRim: box(0, F, W, D) + box(t, F + t, W - t, D - t),
  };
}

export function revealPath(g, px) {
  const e = (Math.hypot(g.a, g.H) / g.H) * px;
  const B = 1e4;
  const A = g.a + g.l;
  return 'M' + n3(A - e) + ' ' + -B + 'H' + B + 'V' + B + 'H' + n3(g.l - e) + 'V' + g.H + 'L' + n3(A - e) + ' 0H' + n3(A) + 'Z';
}

const shelfMarkup = g => '<defs><linearGradient id="w" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + g.H + '"><stop class="w0"/><stop class="w1" offset="1"/></linearGradient><linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" y1="' + (SHELF.front + SHELF.line) + '" x2="0" y2="' + (SHELF.h - SHELF.line) + '"><stop class="f0"/><stop class="f1" offset="1"/></linearGradient></defs>'
  + '<path fill="url(#w)" d="' + g.top + '"/><path class="seam" d="' + g.seams + '"/><path class="rim" fill-rule="evenodd" d="' + g.rim + '"/>'
  + '<path fill="url(#f)" d="' + g.front + '"/><path class="rim front-rim" fill-rule="evenodd" d="' + g.frontRim + '"/>';

export function drawStage(svg, { width, shelf, walk, right, screen, dpr, paint = true, from = null }) {
  const tall = shelf ? SHELF.h : 1;
  const floor = shelf ? SHELF.h - SHELF.floor : 1;
  const g = shelf ? shelfGeometry(width) : null;
  const B = 1e4;
  const cut = from !== null ? 'M' + n3(from) + ' ' + -B + 'H' + B + 'V' + B + 'H' + n3(from) + 'Z'
    : g ? revealPath(g, 1 / dpr) : 'M' + n3(EDGE.x + EDGE.slant * (floor + B)) + ' ' + -B + 'H' + B + 'V' + B + 'H' + n3(EDGE.x + EDGE.slant * (floor - B)) + 'Z';
  for (const [name, value] of Object.entries({ width: n3(width), height: tall, viewBox: '0 0 ' + n3(width) + ' ' + tall })) svg.setAttribute(name, value);
  const layer = walk ? svg.querySelector('.layer') || svg.ownerDocument.createElementNS(NS, 'g') : null;
  svg.innerHTML = (g && paint ? shelfMarkup(g) : '') + (walk ? '<clipPath id="e"><path d="' + cut + '"/></clipPath>' : '');
  if (!layer) return null;
  layer.setAttribute('class', 'layer');
  if (right) layer.setAttribute('transform', 'translate(' + n3(width) + ' 0) scale(-1 1)');
  svg.append(layer);
  return { layer, edge: 'url(#e)', cut, floor, back: g ? 0 : floor, width, enter: from ?? (g ? g.a + g.l + SHELF.lead : EDGE.x + EDGE.lead), screen };
}

export const makeStage = (doc, name = 'shelf') => {
  const svg = doc.createElementNS(NS, 'svg');
  svg.setAttribute('class', name);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
};
