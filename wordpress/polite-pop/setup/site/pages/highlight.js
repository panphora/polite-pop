import { escape } from './copy.js';

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'" };
export const unescape = html => html.replace(/&(?:amp|lt|gt|quot|#39|#x27);/g, entity => ENTITIES[entity]);

const wrap = (kind, text) => (kind ? `<span class="hl-${kind}">${escape(text)}</span>` : escape(text));

const KEYWORDS = new Set('async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof interface let new of return switch this throw try type typeof var void while yield'.split(' '));
const LITERALS = new Set(['true', 'false', 'null', 'undefined']);
const JS_TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\[\s\S]|[^'\\\n])*'|"(?:\\[\s\S]|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`)|([A-Za-z_$][\w$]*)|(\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)|(\s+)|([\s\S])/gy;
const REGEX = /\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[dgimsuyv]*/y;
const REGEX_AFTER = /^(?:[(,=:[!&|?{};+\-*%<>~^]|return|typeof|case|in|of|void|await|yield)?$/;
const KEY_NEXT = /^\s*:(?!:)/;

export function js(text) {
  let out = '';
  let last = '';
  for (let at = 0; at < text.length;) {
    let part;
    let kind = null;
    REGEX.lastIndex = at;
    const regex = text[at] === '/' && REGEX_AFTER.test(last) ? REGEX.exec(text) : null;
    if (regex) {
      part = regex[0];
      kind = 's';
    } else {
      JS_TOKEN.lastIndex = at;
      const [whole, comment, string, word, number, space] = JS_TOKEN.exec(text);
      part = whole;
      const keyed = last !== '?' && KEY_NEXT.test(text.slice(at + whole.length, at + whole.length + 40));
      if (comment) kind = 'c';
      else if (string) kind = keyed ? 'a' : 's';
      else if (word) kind = keyed ? 'a' : last === '.' ? null : KEYWORDS.has(word) ? 'k' : LITERALS.has(word) ? 'n' : null;
      else if (number) kind = 'n';
      if (!space && !comment) last = part;
    }
    out += wrap(kind, part);
    at += part.length;
  }
  return out;
}

const CSS_TOKEN = /(\/\*[\s\S]*?\*\/)|('(?:\\[\s\S]|[^'\\\n])*'|"(?:\\[\s\S]|[^"\\\n])*")|([{};])|([^{};'"/]+|\/)/gy;
const CSS_VALUE = /(#[\da-fA-F]{3,8}\b|-?\d*\.?\d+(?:[a-z%]+)?)/g;

function cssChunk(chunk, next) {
  if (next === '{') {
    const at = /^(\s*)(@[\w-]+)([\s\S]*)$/.exec(chunk);
    if (at) return escape(at[1]) + wrap('k', at[2]) + escape(at[3]);
    const lead = /^\s*/.exec(chunk)[0];
    const tail = /\s*$/.exec(chunk.slice(lead.length))[0];
    const body = chunk.slice(lead.length, chunk.length - tail.length);
    return escape(lead) + wrap(body ? 't' : null, body) + escape(tail);
  }
  const decl = /^(\s*)([\w-]+)(\s*:)([\s\S]*)$/.exec(chunk);
  if (!decl) return escape(chunk);
  return escape(decl[1]) + wrap('a', decl[2]) + escape(decl[3]) + decl[4].split(CSS_VALUE).map((piece, i) => wrap(i % 2 ? 'n' : null, piece)).join('');
}

export function css(text) {
  let out = '';
  let chunk = '';
  const flush = next => {
    out += cssChunk(chunk, next);
    chunk = '';
  };
  for (let at = 0; at < text.length;) {
    CSS_TOKEN.lastIndex = at;
    const [whole, comment, string, brace] = CSS_TOKEN.exec(text);
    if (comment) {
      flush(null);
      out += wrap('c', whole);
    } else if (string) {
      flush(null);
      out += wrap('s', whole);
    } else if (brace) {
      flush(brace);
      out += escape(whole);
    } else {
      chunk += whole;
    }
    at += whole.length;
  }
  flush(null);
  return out;
}

const TAG = /<!--[\s\S]*?-->|<\/?[A-Za-z][\w:-]*(?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/g;
const ATTR = /(\s+)([^\s=>\/]+)(?:(\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+))?/g;

function tag(source) {
  const [, open, name, attrs, close] = /^(<\/?)([A-Za-z][\w:-]*)([\s\S]*?)(\s*\/?>)$/.exec(source);
  let out = wrap('t', open + name);
  let at = 0;
  for (const [whole, space, attr, equals, value] of attrs.matchAll(ATTR)) {
    out += escape(attrs.slice(at, attrs.indexOf(whole, at))) + escape(space) + wrap('a', attr) + (equals ? escape(equals) + wrap('s', value) : '');
    at = attrs.indexOf(whole, at) + whole.length;
  }
  return out + escape(attrs.slice(at)) + wrap('t', close);
}

export function html(text) {
  let out = '';
  let at = 0;
  TAG.lastIndex = 0;
  for (let match; (match = TAG.exec(text));) {
    out += escape(text.slice(at, match.index));
    const source = match[0];
    out += source.startsWith('<!--') ? wrap('c', source) : tag(source);
    at = TAG.lastIndex;
    const inner = /^<(script|style)\b/i.exec(source);
    if (inner && !source.endsWith('/>')) {
      const end = text.toLowerCase().indexOf(`</${inner[1].toLowerCase()}`, at);
      const stop = end === -1 ? text.length : end;
      out += (inner[1].toLowerCase() === 'style' ? css : js)(text.slice(at, stop));
      at = stop;
      TAG.lastIndex = stop;
    }
  }
  return out + escape(text.slice(at));
}

export function guess(text) {
  const start = text.trimStart();
  if (start.startsWith('<')) return 'html';
  if (/^[{[]/.test(start)) return 'json';
  return 'text';
}

export function highlight(text, lang = guess(text)) {
  if (lang === 'html') return html(text);
  if (['js', 'json', 'ts'].includes(lang)) return js(text);
  if (lang === 'css') return css(text);
  return escape(text);
}

const BLOCK = /<pre><code(?: class="language-([\w-]+)")?>([\s\S]*?)<\/code><\/pre>/g;

export function highlightBlocks(markup) {
  return markup.replace(BLOCK, (whole, given, inner) => {
    if (/<[a-z/]/i.test(inner)) return whole;
    const text = unescape(inner);
    const lang = given || guess(text);
    return `<pre><code class="language-${lang}">${highlight(text, lang)}</code></pre>`;
  });
}
