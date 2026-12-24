import { readForm } from '../signup/detect.js';
import { recaptchaToken } from '../signup/recaptcha.js';

const plain = text => String(text ?? '').replace(/<[^>]*>/g, '').replace(/^\d+ - /, '').trim();

export function readOk({ ok, data, text = '' }) {
  if (data === null && /^\s*</.test(text)) return { ok: false };
  if (ok && data?.success !== false && data?.ok !== false && data?.status !== 'error' && !data?.errors) return { ok: true };
  const first = Array.isArray(data?.errors) ? data.errors[0] : undefined;
  const listed = typeof first === 'string' ? first : first?.message;
  return { ok: false, message: plain(data?.message || listed) || undefined };
}

const sameOrigin = (address, win) => {
  try {
    return new URL(address).origin === win.location.origin;
  } catch {
    return false;
  }
};

const beehiivLoader = text => {
  const form = /src\s*=\s*["']https:\/\/subscribe-forms\.beehiiv\.com\/v\d+\/loader\.js["']/i.test(text) && /data-beehiiv-form\s*=\s*["']([0-9a-f-]{36})["']/i.exec(text);
  return form ? [form[0], 'subscribe-forms.beehiiv.com', form[1]] : null;
};

const sendfoxLoader = text => {
  const form = /src\s*=\s*["']https:\/\/sendfox\.com\/js\/embed\.js["']/i.test(text) && /data-form\s*=\s*["']([\w-]+)["']/i.exec(text);
  return form ? [form[0], null, null, form[1]] : null;
};

const hubspotForm = text => {
  const portal = /(?:portalId["']?\s*:\s*["']?|data-portal-id\s*=\s*["'])(\d+)/i.exec(text);
  const form = /(?:formId["']?\s*:\s*|data-form-id\s*=\s*)["']([0-9a-f-]{36})["']/i.exec(text);
  return portal && form ? [form[0], portal[1], form[1]] : null;
};

const personFields = p => [['email', p.email], ['name', p.name], ['consent', p.consent ? 'yes' : undefined], ['page', p.pageUrl]];

export const PROVIDERS = [
  {
    id: 'kit',
    name: 'Kit',
    transport: 'json',
    confirms: true,
    match: u => /^https:\/\/app\.(?:kit|convertkit)\.com\/forms\/(\d+)/.exec(u),
    config: m => ({ formId: m[1] }),
    build: (c, p) => ({
      url: `https://app.kit.com/forms/${c.formId}/subscriptions`,
      headers: { Accept: 'application/json' },
      json: { email_address: p.email, first_name: p.name || undefined },
    }),
    read({ data }) {
      if (data?.status === 'success') return { ok: true };
      if (data?.status === 'quarantined') return { ok: true, next: data.url };
      return { ok: false, message: plain(data?.errors?.messages?.[0]) || undefined };
    },
  },
  {
    id: 'substack',
    name: 'Substack',
    transport: 'frame',
    match: u => /^https:\/\/([a-z0-9-]+\.substack\.com)(?:\/|$)/i.exec(u),
    config: m => ({ host: m[1].toLowerCase() }),
    build: c => {
      if (!/^[a-z0-9-]+\.substack\.com$/i.test(String(c.host))) throw new Error('not a Substack address');
      return { frame: `https://${c.host}/embed`, height: 320 };
    },
    hosted: c => `https://${c.host}/subscribe`,
  },
  {
    id: 'beehiiv',
    name: 'beehiiv',
    transport: 'frame',
    match: (u, text = '') => /^https:\/\/((?:embeds|subscribe-forms)\.beehiiv\.com)\/([0-9a-f-]{36})/i.exec(u) || beehiivLoader(text),
    config: m => ({ host: m[1].toLowerCase(), formId: m[2] }),
    build: c => {
      if (!/^(?:embeds|subscribe-forms)\.beehiiv\.com$/i.test(String(c.host)) || !/^[0-9a-f-]{36}$/i.test(String(c.formId))) throw new Error('not a beehiiv address');
      return c.host === 'embeds.beehiiv.com'
        ? { frame: `https://embeds.beehiiv.com/${c.formId}?slim=true`, height: 52 }
        : { frame: `https://${c.host}/v3/forms/${c.formId}`, height: 291 };
    },
    frameMessage({ type, payload } = {}) {
      const height = Math.round(Number.parseFloat(payload?.height));
      if (type === 'beehiiv:child-loaded') return { reply: { type: 'beehiiv:parent-loaded', payload: { handlesRedirect: true } } };
      if (type === 'beehiiv:challenge-resolved') return { reply: { type: 'beehiiv:resize' } };
      if (/^beehiiv:(?:styles|challenge)$/.test(type)) return height >= 40 && height <= 900 ? { height } : null;
      return /^beehiiv:(?:submitted|success-toast|redirect)$/.test(type) ? { done: true } : null;
    },
    hosted: c => `https://${c.host}/${c.formId}`,
  },
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    transport: 'jsonp',
    confirms: true,
    match: u => /^https:\/\/([\w.-]+\.list-manage\.com)\/subscribe\/post(?:-json)?\?(.*)$/.exec(u),
    config(m, text = '') {
      const q = new URLSearchParams(m[2]);
      const gdpr = /name\s*=\s*["']gdpr\[(\d+)\]/.exec(text);
      const hidden = (readForm(text)?.hidden || []).filter(([key]) => !['u', 'id', 'f_id'].includes(key));
      return { host: m[1], user: q.get('u'), list: q.get('id'), formId: q.get('f_id') || undefined, consentId: gdpr?.[1], hidden };
    },
    build(c, p) {
      if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.list-manage\.com$/i.test(String(c.host)) || !/^[\w-]+$/.test(String(c.user)) || !/^[\w-]+$/.test(String(c.list))) throw new Error('not a Mailchimp address');
      const form = [
        ['u', c.user],
        ['id', c.list],
        ['f_id', c.formId],
        ...(c.hidden || []),
        ['EMAIL', p.email],
        ['FNAME', p.name],
        [`b_${c.user}_${c.list}`, ''],
        c.consentId && p.consent ? [`gdpr[${c.consentId}]`, 'Y'] : null,
      ].filter(Boolean);
      return { url: `https://${c.host}/subscribe/post-json`, form, callbackParam: 'c', fallback: { url: `https://${c.host}/subscribe/post`, form } };
    },
    read({ data }) {
      if (data?.result === 'success') return { ok: true, confirmed: /^thank you for subscribing/i.test(data.msg) ? 'done' : /confirm/i.test(data.msg) ? 'pending' : undefined };
      if (/already subscribed/i.test(data?.msg)) return { ok: true, already: true };
      return { ok: false, message: plain(data?.msg) || undefined };
    },
    hosted: c => `https://${c.host}/subscribe?u=${encodeURIComponent(c.user)}&id=${encodeURIComponent(c.list)}`,
  },
  {
    id: 'ghost',
    name: 'Ghost',
    transport: 'json',
    confirms: true,
    match: (u, text = '') => (/(portal|signup-form)(?:@[^/]*)?\/umd\/\1\.min\.js/.test(text) && /data-(?:ghost|site)\s*=\s*["'](https:\/\/[^"']+)["']/.exec(text))
      || /^(https:\/\/[^/]+)\/members\/api\//.exec(u)
      || (!/<\w/.test(text) && /^(https:\/\/[a-z0-9-]+\.ghost\.io)(?:[/?#]|$)/i.exec(u)),
    config: m => ({ site: m[1].replace(/\/+$/, '') }),
    handOff(c, win) {
      if (!sameOrigin(c.site, win)) return false;
      win.location.hash = '#/portal/signup';
      return true;
    },
    build: (c, p) => ({
      before: { url: `${c.site}/members/api/integrity-token/`, as: 'integrityToken' },
      url: `${c.site}/members/api/send-magic-link/`,
      json: { email: p.email, emailType: 'signup', name: p.name || undefined },
    }),
    read: ({ ok }) => ({ ok, confirmed: 'pending' }),
    hosted: c => `${c.site}/#/portal/signup`,
  },
  {
    id: 'buttondown',
    name: 'Buttondown',
    transport: 'json',
    confirms: true,
    match: u => /^https:\/\/buttondown\.(?:com|email)\/(?:api\/emails\/embed-subscribe\/)?([a-z0-9_.-]+)\/?$/i.exec(u),
    config: m => ({ username: m[1] }),
    build: (c, p) => ({ url: `https://buttondown.com/api/emails/embed-subscribe/${c.username}`, form: [['email', p.email], ['embed', '1']] }),
    read: ({ ok }) => ({ ok }),
    hosted: c => `https://buttondown.com/${c.username}`,
  },
  {
    id: 'mailerlite',
    name: 'MailerLite',
    transport: 'json',
    confirms: true,
    match: u => /^https:\/\/assets\.mailerlite\.com\/jsonp\/(\d+)\/forms\/(\d+)\/subscribe/.exec(u),
    config: m => ({ account: m[1], formId: m[2] }),
    build: (c, p) => ({
      url: `https://assets.mailerlite.com/jsonp/${c.account}/forms/${c.formId}/subscribe`,
      form: [['fields[email]', p.email], ['fields[name]', p.name], ['ml-submit', '1'], ['anticsrf', 'true']],
    }),
    read: readOk,
  },
  {
    id: 'mailerlite-classic',
    name: 'MailerLite',
    transport: 'jsonp',
    confirms: true,
    match: u => /^https:\/\/(?:static|app)\.mailerlite\.com\/webforms\/submit\/([a-z0-9]+)/i.exec(u),
    config: m => ({ code: m[1] }),
    build(c, p) {
      if (!/^[a-z0-9]+$/i.test(String(c.code))) throw new Error('not a MailerLite address');
      const url = `https://static.mailerlite.com/webforms/submit/${c.code}`;
      const form = [['fields[email]', p.email], ['fields[name]', p.name], ['ml-submit', '1'], ['anticsrf', 'true'], ['ajax', '1']];
      return { url, form, callbackParam: 'callback', fallback: { url, form } };
    },
    read: ({ data }) => ({ ok: data?.success === true }),
  },
  {
    id: 'brevo',
    name: 'Brevo',
    transport: 'json',
    confirms: true,
    match: u => /^https:\/\/([a-z0-9-]+\.sibforms\.com)\/serve\/([A-Za-z0-9_+=-]+)/.exec(u),
    config(m, text = '') {
      const form = readForm(text);
      return { host: m[1], formId: m[2], hidden: form?.hidden, nameField: form?.nameField, consentField: form?.consentField, consentValue: form?.consentValue };
    },
    build: (c, p) => {
      if (!/^[a-z0-9-]+\.sibforms\.com$/i.test(String(c.host)) || !/^[A-Za-z0-9_+=-]+$/.test(String(c.formId))) throw new Error('not a Brevo address');
      return {
        url: `https://${c.host}/serve/${c.formId}?isAjax=1`,
        form: [
          ...(c.hidden?.length ? c.hidden : [['locale', 'en']]),
          ['EMAIL', p.email],
          [c.nameField || 'FIRSTNAME', p.name],
          ['email_address_check', ''],
          c.consentField && p.consent ? [c.consentField, c.consentValue || '1'] : null,
        ].filter(Boolean),
      };
    },
    read: ({ data }) => (data?.success === true ? { ok: true } : { ok: false, message: plain(data?.message) || undefined }),
    hosted: c => `https://${c.host}/serve/${c.formId}`,
  },
  {
    id: 'emailoctopus',
    name: 'EmailOctopus',
    transport: 'json',
    confirms: true,
    match: u => /^https:\/\/(eo(?:campaign|mail)\d*\.com)\/form\/([0-9a-f-]{36})/i.exec(u),
    config: m => ({ host: m[1].toLowerCase(), formId: m[2] }),
    build: (c, p) => {
      if (!/^eo(?:campaign|mail)\d*\.com$/i.test(String(c.host)) || !/^[0-9a-f-]{36}$/i.test(String(c.formId))) throw new Error('not an EmailOctopus address');
      return { url: `https://${c.host}/form/${c.formId}`, form: [['field_0', p.email], ['field_1', p.name]] };
    },
    read(answer) {
      const read = readOk(answer);
      const status = answer.data?.contact?.status;
      return read.ok ? { ...read, confirmed: status === 'SUBSCRIBED' ? 'done' : status === 'PENDING' ? 'pending' : undefined } : read;
    },
  },
  {
    id: 'sendfox',
    name: 'SendFox',
    transport: 'json',
    confirms: true,
    match: (u, text = '') => /^https:\/\/sendfox\.com\/form\/([a-z0-9]+)\/([a-z0-9]+)/i.exec(u) || sendfoxLoader(text),
    config: m => (m[3] ? { slug: m[3] } : { account: m[1], formId: m[2] }),
    async prepare(c, { win, get, timeout }) {
      if (!c.slug) return {};
      const answer = await get(`https://sendfox.com/embed/forms/${encodeURIComponent(c.slug)}`);
      const form = answer.ok ? await answer.json() : null;
      if (!/^https:\/\/sendfox\.com\//.test(String(form?.action))) throw new Error('no SendFox form with that name');
      const token = form.recaptcha?.enabled ? await recaptchaToken(win, form.recaptcha.siteKey, 'embedded_form', timeout) : undefined;
      return { action: form.action, token, gdpr: Boolean(form.gdpr?.required) };
    },
    build: (c, p) => ({
      url: c.slug ? c.action || `https://sendfox.com/embed/forms/${c.slug}` : `https://sendfox.com/form/${c.account}/${c.formId}`,
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      form: [['email', p.email], ['first_name', p.name], ['gdpr', c.gdpr && p.consent ? '1' : undefined], ['a_password', ''], ['g-recaptcha-response', c.token]],
    }),
    read: readOk,
    hosted: c => (c.slug ? null : `https://sendfox.com/form/${c.account}/${c.formId}`),
  },
  {
    id: 'loops',
    name: 'Loops',
    transport: 'json',
    match: u => /^https:\/\/app\.loops\.so\/api\/newsletter-form\/([a-z0-9]+)/i.exec(u),
    config: (m, text = '') => ({ formId: m[1], hidden: readForm(text)?.hidden }),
    build: (c, p) => ({ url: `https://app.loops.so/api/newsletter-form/${c.formId}`, form: [...(c.hidden || []), ['email', p.email], ['firstName', p.name]] }),
    read: readOk,
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    transport: 'json',
    match: (u, text = '') => hubspotForm(text) || /^https:\/\/api\.hsforms\.com\/submissions\/v3\/integration\/submit\/(\d+)\/([0-9a-f-]{36})/i.exec(u),
    config: m => ({ portalId: m[1], formId: m[2] }),
    build: (c, p) => ({
      url: `https://api.hsforms.com/submissions/v3/integration/submit/${c.portalId}/${c.formId}`,
      json: {
        fields: [{ objectTypeId: '0-1', name: 'email', value: p.email }, ...(p.name ? [{ objectTypeId: '0-1', name: 'firstname', value: p.name }] : [])],
        context: { pageUri: p.pageUrl, pageName: p.pageTitle },
      },
    }),
    read: readOk,
  },
  {
    id: 'formspree',
    name: 'Formspree',
    transport: 'json',
    match: u => /^https:\/\/formspree\.io\/f\/([a-z0-9]+)/i.exec(u),
    config: m => ({ formId: m[1] }),
    build: (c, p) => ({ url: `https://formspree.io/f/${c.formId}`, headers: { Accept: 'application/json' }, form: personFields(p) }),
    read: readOk,
  },
  {
    id: 'webhook',
    name: 'Webhook',
    transport: 'opaque',
    match: u => /^https:\/\/(?:hooks\.zapier\.com\/hooks\/catch\/|hook\.[a-z0-9]+\.make\.com\/|[^/]+\/webhook(?:-test)?\/|eo[a-z0-9]+\.m\.pipedream\.net)/i.exec(u) && [u, u],
    config: m => ({ url: m[1] }),
    build: (c, p) => ({ url: c.url, form: personFields(p) }),
  },
  {
    id: 'endpoint',
    name: 'Your own endpoint',
    transport: 'json',
    build: (c, p) => (c.format === 'form'
      ? { url: c.url, form: personFields(p) }
      : { url: c.url, headers: { Accept: 'application/json' }, json: Object.fromEntries(personFields(p).filter(([, v]) => v != null)) }),
    read: readOk,
  },
  {
    id: 'any-form',
    name: 'Your form',
    transport: 'opaque',
    build: (c, p) => ({
      url: c.url,
      method: c.method,
      form: [
        ...(c.hidden || []),
        [c.emailField, p.email],
        c.nameField ? [c.nameField, p.name] : null,
        c.consentField && p.consent ? [c.consentField, c.consentValue || 'on'] : null,
        ...(c.honeypots || []).map(name => [name, '']),
      ].filter(Boolean),
    }),
  },
  {
    id: 'demo',
    name: 'Demo',
    transport: 'demo',
    build: () => ({}),
  },
];
