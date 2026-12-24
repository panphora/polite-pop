const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export const escape = value => String(value).replace(/[&<>"]/g, c => ENTITIES[c]);

export const STAND_IN = '[stand-in]';
export const PENDING = 'COPY PENDING';

const SAFE_HREF = /^(\/(?!\/)|#|https:\/\/|mailto:)/;

function href(value) {
  if (!SAFE_HREF.test(value)) throw new Error(`copy links must start with /, #, https:// or mailto:, got ${value}`);
  return value;
}

export function inline(text) {
  return String(text).split('`').map((part, i) => (i % 2
    ? `<code>${escape(part)}</code>`
    : escape(part)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => `<a href="${href(url)}">${label}</a>`))).join('');
}

export function blocks(text) {
  return String(text).trim().split(/\n\s*\n/).map(chunk => {
    const lines = chunk.split('\n').map(line => line.trim()).filter(Boolean);
    if (lines.every(line => line.startsWith('- '))) return `<ul>${lines.map(line => `<li>${inline(line.slice(2))}</li>`).join('')}</ul>`;
    if (lines.every(line => /^\d+\. /.test(line))) return `<ol>${lines.map(line => `<li>${inline(line.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    return `<p>${inline(lines.join(' '))}</p>`;
  }).join('\n');
}

export function parseCopy(text) {
  const copy = {};
  let key = null;
  for (const line of String(text).split('\n')) {
    const head = /^## (docs\.[a-z0-9.-]+)\s*$/.exec(line);
    if (head) {
      key = head[1];
      if (key in copy) throw new Error(`copy key ${key} appears twice`);
      copy[key] = '';
    } else if (line.startsWith('## ')) {
      key = null;
    } else if (key) {
      copy[key] += `${line}\n`;
    }
  }
  return Object.fromEntries(Object.entries(copy).map(([name, value]) => [name, value.trim()]));
}

const shortHash = key => [...key].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7).toString(36);

export function standInFor(key) {
  if (key.endsWith('.title')) return `${STAND_IN} ${shortHash(key)}`;
  if (key.endsWith('.description')) return `${STAND_IN} ${key} ${'stand-in '.repeat(20)}`.slice(0, 130).trim();
  return `${STAND_IN} ${key}`;
}

export function createCopy(values = {}, { standIn = false } = {}) {
  const used = new Set();
  const missing = new Set();
  const pending = new Set();
  const text = key => {
    used.add(key);
    if (values[key] === PENDING) {
      pending.add(key);
      return `${PENDING} ${key}`;
    }
    if (values[key]) return values[key];
    if (standIn) return standInFor(key);
    missing.add(key);
    return `{{${key}}}`;
  };
  return {
    used,
    missing,
    pending,
    text,
    has: key => Boolean(values[key]),
    inline: key => inline(text(key)),
    blocks: key => blocks(text(key)),
  };
}
