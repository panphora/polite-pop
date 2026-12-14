const KEEP = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'A', 'UL', 'OL', 'LI', 'SPAN', 'SMALL', 'IMG', 'H2', 'H3']);
const ATTRS = { A: ['href', 'title'], IMG: ['src', 'alt', 'width', 'height'] };
const URL_ATTRS = new Set(['href', 'src']);
const SCHEME = /^([a-z][a-z0-9+.-]*):/i;
const SAFE_SCHEMES = new Set(['http', 'https', 'mailto']);
export const safeUrl = value => {
  const scheme = SCHEME.exec(value.replace(/[\u0000-\u0020]/g, ''));
  return !scheme || SAFE_SCHEMES.has(scheme[1].toLowerCase());
};

function clean(node) {
  for (const child of [...node.childNodes]) {
    if (child.nodeType === 3) continue;
    if (child.nodeType !== 1) {
      child.remove();
      continue;
    }
    if (!KEEP.has(child.tagName)) {
      const unwrap = child.namespaceURI === 'http://www.w3.org/1999/xhtml' && /^(DIV|SECTION|ARTICLE|LABEL|U|S|SUB|SUP|CODE|MARK|ABBR|TIME|CITE|Q)$/.test(child.tagName);
      if (unwrap) {
        clean(child);
        child.replaceWith(...child.childNodes);
      } else {
        child.remove();
      }
      continue;
    }
    for (const attr of [...child.attributes]) {
      const allowed = (ATTRS[child.tagName] || []).includes(attr.name);
      const safe = !URL_ATTRS.has(attr.name) || safeUrl(attr.value);
      if (!allowed || !safe) child.removeAttribute(attr.name);
    }
    if (child.tagName === 'A') child.setAttribute('rel', 'noopener');
    clean(child);
  }
}

export function sanitize(doc, html) {
  const template = doc.createElement('template');
  template.innerHTML = String(html ?? '');
  clean(template.content);
  return template.content;
}
