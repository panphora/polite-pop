const CAPTCHA = /class\s*=\s*["'][^"']*\b(?:g-recaptcha|h-captcha|cf-turnstile)\b|data-sitekey\s*=|data-recaptcha\s*=\s*["']true["']|sendfox\.com\/js\/embed\.js|(?:recaptcha|hcaptcha\.com|turnstile)\/[^"'\s]*\.js/i;
const hasCaptcha = html => CAPTCHA.test(String(html).replace(/<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, ''));
const SECRET = /xkeysib-|^[a-f0-9]{32}-us\d{1,2}$/i;

export const looksSecret = text => SECRET.test(text) || (!/[/.<\s@:]/.test(text) && /^[\w-]{24,}$/.test(text));

export function urlsIn(text) {
  const out = [];
  const decoded = String(text).replace(/&amp;/g, '&');
  for (const m of decoded.matchAll(/(?:action|src|href|data-ghost|data-form)\s*=\s*["']([^"']+)["']/gi)) out.push(m[1]);
  for (const m of decoded.matchAll(/https?:\/\/[^\s"'<>]+/gi)) out.push(m[0]);
  return [...new Set(out.map(u => (u.startsWith('//') ? `https:${u}` : u)))];
}

const attr = (tag, name) => (new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag) || [])[1];
const hiddenByStyle = tag => /tabindex\s*=\s*["']-1["']|left:\s*-\d{3,}px|display:\s*none/i.test(tag);

export function readForm(html) {
  const tag = /<form\b[^>]*>/i.exec(html);
  if (!tag) return null;
  const fields = [...html.matchAll(/<(input|select|textarea)\b[^>]*>/gi)].map(([source, kind]) => ({
    name: attr(source, 'name'),
    type: kind.toLowerCase() === 'input' ? (attr(source, 'type') || 'text').toLowerCase() : kind.toLowerCase(),
    value: attr(source, 'value') || '',
    required: /\srequired(?:\s|=|\/?>)/i.test(source),
    trap: hiddenByStyle(source),
  })).filter(f => f.name);
  const email = fields.find(f => f.type === 'email') || fields.find(f => /e-?mail/i.test(f.name) && f.type !== 'hidden');
  const name = fields.find(f => f !== email && f.type === 'text' && /name|fname|first/i.test(f.name) && !/last|lname|surname/i.test(f.name) && !f.trap);
  const consent = fields.find(f => f.type === 'checkbox');
  const known = [email, name, consent];
  return {
    url: (attr(tag[0], 'action') || '').replace(/&amp;/g, '&'),
    method: (attr(tag[0], 'method') || 'post').toLowerCase(),
    emailField: email?.name,
    nameField: name?.name,
    consentField: consent?.name,
    consentValue: consent?.value || undefined,
    hidden: fields.filter(f => f.type === 'hidden').map(f => [f.name, f.value]),
    honeypots: fields.filter(f => f.trap && f.type !== 'hidden' && !known.includes(f)).map(f => f.name),
    required: fields.filter(f => f.required && f.type !== 'hidden' && !known.includes(f)).map(f => f.name),
    needs: [name, consent].filter(f => f?.required).map(f => f.name),
  };
}

export function detect(providers, pasted) {
  const text = String(pasted ?? '').trim();
  if (!text) return null;
  if (looksSecret(text)) return { id: null, refused: 'secret' };
  const urls = urlsIn(text);
  if (!urls.length && /^[\w-]+(?:\.[\w-]+)+(?:\/\S*)?$/i.test(text)) urls.push(`https://${text}`);
  const captcha = hasCaptcha(text);
  for (const provider of providers) {
    if (!provider.match) continue;
    for (const u of [...urls, text]) {
      const m = provider.match(u, text);
      if (!m) continue;
      const found = { id: provider.id, name: provider.name, transport: provider.transport, config: provider.config(m, text) };
      return captcha && provider.transport !== 'frame' ? { ...found, refused: 'captcha' } : found;
    }
  }
  const form = readForm(text);
  if (form?.url && form.emailField) {
    const found = { id: 'any-form', name: 'Your form', transport: 'opaque', config: form };
    if (captcha) return { ...found, refused: 'captcha' };
    if (form.required.length) return { ...found, refused: 'fields' };
    return found;
  }
  if (urls.length === 1 && urls[0].startsWith('https://') && !/<\w/.test(text)) return { id: 'endpoint', name: 'Your own endpoint', transport: 'json', config: { url: urls[0] } };
  return captcha ? { id: null, refused: 'captcha' } : null;
}

const ON_PAGE = 'use the form on your page: open: { move: "#your-form" }';
const REFUSED = {
  secret: 'that looks like a secret API key: never put one in a page, use your form address',
  captcha: `this form has a captcha, so ${ON_PAGE}`,
  fields: `this form has required fields Polite Pop cannot fill, so ${ON_PAGE}`,
};

export function resolveSignup(signup, providers) {
  let id = signup.provider;
  let config = signup;
  if (id && signup.form) {
    const named = providers.find(p => p.id === id);
    const text = String(signup.form);
    const m = named?.match && [...urlsIn(text), text].map(u => named.match(u, text)).find(Boolean);
    if (m) config = { ...signup, ...named.config(m, text) };
  }
  if (!id) {
    const found = detect(providers, signup.form);
    if (!found) throw new Error(`could not tell which newsletter provider ${JSON.stringify(String(signup.form ?? '').slice(0, 80))} belongs to: paste your signup form's address or embed code`);
    if (found.refused) throw new Error(REFUSED[found.refused]);
    const shown = [signup.askName && found.config.nameField, signup.consent && found.config.consentField];
    if (found.config.needs?.some(field => !shown.includes(field))) throw new Error(REFUSED.fields);
    id = found.id;
    config = { ...signup, ...found.config };
  }
  const adapter = providers.find(p => p.id === id);
  if (!adapter) throw new Error(`no newsletter provider named "${id}"`);
  return { adapter, config };
}
