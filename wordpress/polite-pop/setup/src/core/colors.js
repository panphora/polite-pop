const OFF_WHITE = [246, 247, 249];
const OFF_BLACK = [11, 12, 19];

export function parseColor(value) {
  const match = String(value).match(/rgba?\(([^)]+)\)/);
  if (!match) return null;
  const [r, g, b, a = 1] = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return a === 0 ? null : [r, g, b];
}

const channel = v => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
export const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a) + 0.05, luminance(b) + 0.05].sort((x, y) => y - x);
  return hi / lo;
};
const hex = rgb => `#${rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
const mix = (a, b, amount) => a.map((v, i) => v + (b[i] - v) * amount);

function toRgb(win, value) {
  const direct = parseColor(value);
  if (direct || !/^(oklch|oklab|lab|lch|color|hwb)\(/.test(String(value))) return direct;
  try {
    const canvas = win.document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const c = canvas.getContext('2d');
    c.fillStyle = value;
    c.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
    return a === 0 ? null : [r, g, b];
  } catch {
    return null;
  }
}

export function readColors(win, given = 'auto') {
  const doc = win.document;
  const style = el => (el ? win.getComputedStyle(el) : null);
  const page = toRgb(win, style(doc.body)?.backgroundColor) || toRgb(win, style(doc.documentElement)?.backgroundColor) || OFF_WHITE;
  const scheme = luminance(page) < 0.18 ? 'dark' : 'light';
  const body = toRgb(win, style(doc.body)?.color);
  const text = body && contrast(body, page) >= 4.5 ? body : scheme === 'dark' ? OFF_WHITE : OFF_BLACK;
  const auto = {
    text: hex(text),
    page: hex(page),
    card: hex(mix(page, text, scheme === 'dark' ? 0.08 : 0.035)),
    border: hex(mix(page, text, 0.22)),
    button: hex(text),
    buttonText: hex(page),
    scheme,
  };
  if (given === 'auto' || !given) return auto;
  const colors = { ...auto, ...given };
  const button = parseHex(colors.button);
  if (button && !given.buttonText) colors.buttonText = hex(contrast(button, OFF_WHITE) >= contrast(button, OFF_BLACK) ? OFF_WHITE : OFF_BLACK);
  return colors;
}

function parseHex(value) {
  const match = /^#([0-9a-f]{6})$/i.exec(String(value));
  return match ? [0, 2, 4].map(i => parseInt(match[1].slice(i, i + 2), 16)) : null;
}
