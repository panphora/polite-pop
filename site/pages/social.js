import { escape } from './copy.js';

const COLORS = { ink: '#272C38', paper: '#F6F7F9', card: '#F6F7F9', line: '#B9C2D0', accent: '#007F3D', 'on-accent': '#F6F7F9' };
const FONT = "'Avenir Next', 'Helvetica Neue', Arial, sans-serif";
const SIZES = [[64, 23], [52, 28], [44, 33]];

export function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    if (line && `${line} ${word}`.length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function figure(still) {
  return still
    .replace(/var\(--pp-([a-z-]+)\)/g, (_, name) => COLORS[name] || COLORS.ink)
    .replace(/<svg\b([^>]*)>/, (_, attrs) => `<svg x="880" y="215" width="220" height="220"${attrs.replace(/\s(?:width|height|x|y)="[^"]*"/g, '')}>`);
}

export function socialCard({ title, still }) {
  const [size, lines] = SIZES.map(([px, max]) => [px, wrap(title, max)]).find(([, lines]) => lines.length <= 3) || [SIZES[2][0], wrap(title, SIZES[2][1])];
  const lead = Math.round(size * 1.12);
  const top = Math.round(300 - ((lines.length - 1) * lead) / 2 + size * 0.35);
  const tspans = lines.map((line, i) => `<tspan x="96" dy="${i ? lead : 0}">${escape(line)}</tspan>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#3755BD"/>
  <rect x="36" y="36" width="1128" height="558" rx="4" fill="#F6F7F9" stroke="#FBAF00" stroke-width="12"/>
  <text x="96" y="${top}" font-family="${FONT}" font-weight="700" font-size="${size}" fill="#007F3D">${tspans}</text>
  <text x="96" y="530" font-family="${FONT}" font-weight="600" font-size="30" fill="#4F616B">politepop.com</text>
  ${figure(still)}
</svg>
`;
}
