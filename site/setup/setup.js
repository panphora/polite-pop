import { fieldsOf, edit, setSignup, optionsOf, readPaste, addressOf, missingFor, politeTags, previewConfig, configFromHash, hashFor, signupObject, copyOf, exportConfig, writeWhen, isEmbedCode } from './state.js';
import { scriptTags, selfHostFiles, yesListener } from './snippet.js';
import { highlight } from '../pages/highlight.js';
import { PREVIEW_SIZE, yesPreviewDoc, yesPreviewShadow } from './yes-preview.js';
import { loadCatalog } from './catalog.js';
import { setupUrls } from '../shared/release.js';
import { verdict, dialOffset } from '../home/meter.js';
import { send } from '../../src/signup/send.js';
import { resolveSignup } from '../../src/signup/detect.js';
import { PROVIDERS } from '../../src/providers/index.js';
import { loadCharacter } from '../../src/index.js';

export const STORAGE_KEY = 'politepop-setup';
export const OWN_KEY = 'politepop-setup-own';

const TEXTS = ['text', 'yes', 'no', 'button', 'success', 'content', 'reached', 'link', 'selector'];
const CHECKS = ['peek', 'askName', 'credit', 'leaving', 'phones', 'newTab', 'move'];
const NUMBERS = ['seconds'];
const LINES = ['include', 'exclude'];
const DAYS = ['shownDays', 'dismissedDays'];
const RADIOS = ['side', 'style', 'signupIn', 'character'];
const ZIP_COPY = ['exampleTitle', 'exampleHeading', 'exampleBody', 'exampleAgain', 'readmeTitle', 'readmeIntro', 'readmeUpload', 'readmePaste', 'readmeOwn', 'readmeTry', 'readmeChange', 'readmeLicense'];
const FORM_PATHS = ['ours', 'embed', 'code'];

export function embedOrigin(search) {
  const params = new URLSearchParams(search);
  if (params.get('embed') !== '1') return null;
  try {
    const url = new URL(params.get('origin') || '');
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : '';
  } catch {
    return '';
  }
}

const storageOf = win => {
  try {
    return win.localStorage;
  } catch {
    return null;
  }
};

function savedConfig(storage) {
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) || 'null');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : null;
  } catch {
    return null;
  }
}

function savedOwn(storage) {
  try {
    const saved = JSON.parse(storage?.getItem(OWN_KEY) || 'null');
    return { embed: typeof saved?.embed === 'string' ? saved.embed : '', call: typeof saved?.call === 'string' ? saved.call : '' };
  } catch {
    return { embed: '', call: '' };
  }
}

function describeSignup(signup) {
  const s = signupObject(signup);
  if (!s) return { kind: 'empty' };
  if (s.form) return readPaste(s.form);
  const adapter = PROVIDERS.find(p => p.id === s.provider);
  if (!adapter) return { kind: 'unknown' };
  const kind = adapter.transport === 'frame' ? 'frame' : ['endpoint', 'any-form'].includes(adapter.id) ? adapter.id : 'provider';
  return { kind, name: adapter.name };
}

const fetcher = win => ({
  getJson: url => win.fetch(url).then(answer => {
    if (!answer.ok) throw new Error(`${url} answered ${answer.status}`);
    return answer.json();
  }),
  getBytes: url => win.fetch(url).then(answer => {
    if (!answer.ok) throw new Error(`${url} answered ${answer.status}`);
    return answer.arrayBuffer();
  }).then(buffer => new Uint8Array(buffer)),
  getText: url => win.fetch(url).then(answer => {
    if (!answer.ok) throw new Error(`${url} answered ${answer.status}`);
    return answer.text();
  }),
});

export function startSetup(win, deps = {}) {
  const doc = win.document;
  const {
    root: givenRoot,
    host = null,
    ...restDeps
  } = deps;
  const root = givenRoot || doc.getElementById('setup');
  if (!root) return null;
  const urls = setupUrls(win, host);
  const {
    load = (id, integrity = {}) => (id === 'wave' && !integrity['characters/wave.min.js'] ? import('../../src/characters/wave-line.js').then(module => module.default) : loadCharacter(win, new URL(urls.library, win.location.href).href, id, { [id]: integrity[`characters/${id}.min.js`] })),
    sendSignup = send,
    confirm = text => win.confirm(text),
    ...fetches
  } = restDeps;
  const { getJson, getBytes, getText } = { ...fetcher(win), ...fetches };
  const form = root.querySelector('[data-form]');
  const frame = root.querySelector('[data-preview]');
  const yesPreview = root.querySelector('[data-yes-preview]');
  const yesPreviewHost = root.querySelector('[data-yes-preview-host]');
  const find = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const control = name => form.querySelector(`[data-field="${name}"]`);
  const radios = name => [...form.querySelectorAll(`input[type="radio"][name="${name}"]`)];
  const copyNode = root.querySelector('#setup-copy') || doc.getElementById('setup-copy');
  const copy = Object.fromEntries([...copyNode.content.querySelectorAll('[data-copy]')].map(node => [node.dataset.copy, node.textContent.trim()]));
  const embed = host ? null : embedOrigin(win.location.search);
  const storage = embed === null && !host ? storageOf(win) : null;
  const state = { catalog: null, failed: false, frameReady: false, progress: null, asked: false, carry: null, view: 'computer', scheme: 'light', timer: 0, signupOptions: {}, openNext: false, found: { kind: 'empty' }, previewShown: null };
  const say = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, value), copy[key] || '');
  const own = savedOwn(storage);
  const options = { embed: embed !== null || Boolean(host) };
  const read = () => fieldsOf(config, options);
  let signupLeftOut = false;
  let fresh = false;
  let touched = false;
  let announced = false;
  let config = initialConfig();

  if (host) {
    root.setAttribute('data-embed', '');
    root.setAttribute('data-host', '');
    all('[data-chrome], #step-get, [data-own-only]').forEach(node => { node.hidden = true; });
    if (urls.links) all('a[href^="/"]').forEach(a => { a.href = `${urls.links}${a.getAttribute('href')}`; });
  } else if (embed !== null) {
    doc.documentElement.setAttribute('data-embed', '');
  }

  function fromLink(linked) {
    const { signup, ...rest } = linked;
    signupLeftOut = embed === null && Boolean(signup) && JSON.stringify(signup) !== JSON.stringify(savedConfig(storage)?.signup);
    return signupLeftOut ? rest : linked;
  }

  function blank() {
    fresh = true;
    return embed === null && !host ? {} : { credit: false };
  }

  function initialConfig() {
    if (host) {
      const given = host.config;
      return given && typeof given === 'object' && !Array.isArray(given) ? copyOf(given) : blank();
    }
    const fromHash = configFromHash(win.location.hash);
    if (fromHash) return fromLink(fromHash);
    const saved = savedConfig(storage);
    return saved || blank();
  }

  function pickFirstCharacter() {
    const first = state.catalog?.characters[0]?.id;
    if (fresh && first && config.character === undefined) config.character = first;
  }

  function ensureOption(select, value) {
    if ([...select.options].some(option => option.value === String(value))) return;
    select.append(new win.Option(String(value), String(value)));
  }

  function saveOwn() {
    try {
      storage?.setItem(OWN_KEY, JSON.stringify(own));
    } catch {}
  }

  const yesOf = values => (values.opens === 'signup' ? values.form : values.opens);

  function fill() {
    const values = read();
    TEXTS.forEach(name => { control(name).value = values[name]; });
    CHECKS.forEach(name => { control(name).checked = values[name]; });
    NUMBERS.forEach(name => {
      const input = control(name);
      const value = values[name];
      if (value < Number(input.min)) input.min = String(value);
      if (value > Number(input.max)) input.max = String(value);
      if ((value - Number(input.min)) % Number(input.step)) input.step = 'any';
      input.value = String(value);
    });
    LINES.forEach(name => { control(name).value = values[name].join('\n'); });
    DAYS.forEach(name => {
      ensureOption(control(name), values[name]);
      control(name).value = String(values[name]);
    });
    RADIOS.forEach(name => radios(name).forEach(input => { input.checked = input.value === values[name]; }));
    all('[data-field="yesOpens"]').forEach(input => { input.checked = input.value === yesOf(values); });
    control('consentOn').checked = values.consentOn;
    control('consent').value = values.consent;
    control('paste').value = own.embed || addressOf(config.signup);
    control('call').value = own.call;
    find('[data-when-custom]').hidden = !values.custom;
    state.found = describeSignup(config.signup);
  }

  function readForm() {
    const values = read();
    TEXTS.forEach(name => { values[name] = control(name).value.trim(); });
    CHECKS.forEach(name => { values[name] = control(name).checked; });
    NUMBERS.forEach(name => { values[name] = Number(control(name).value); });
    LINES.forEach(name => { values[name] = control(name).value.split('\n').map(line => line.trim()).filter(Boolean); });
    DAYS.forEach(name => { values[name] = control(name).value === 'never' ? 'never' : Number(control(name).value); });
    RADIOS.forEach(name => { values[name] = radios(name).find(input => input.checked)?.value ?? values[name]; });
    if (!values.include.length) values.include = ['/**'];
    const yes = form.querySelector('[data-field="yesOpens"]:checked');
    if (yes && FORM_PATHS.includes(yes.value)) Object.assign(values, { opens: 'signup', form: yes.value });
    else if (yes) values.opens = yes.value;
    values.consentOn = control('consentOn').checked;
    values.consent = values.consentOn ? control('consent').value.trim() || copy['consent.default'] : '';
    return values;
  }

  function showFound(result) {
    const values = read();
    const pasted = control('paste').value.trim();
    if (values.form === 'embed') {
      find('[data-found]').textContent = !pasted ? '' : isEmbedCode(own.embed) ? copy['found.embed'] : copy['found.embedAddress'];
      return;
    }
    const empty = signupLeftOut ? copy['found.linkNoSignup'] : '';
    const said = result.kind === 'empty' ? empty : say(`found.${result.kind}`, { name: result.name || '' });
    const hint = embed === null && own.embed && values.form === 'ours' && ['captcha', 'fields', 'kitScript', 'mailerliteScript'].includes(result.kind) ? copy['found.tryEmbed'] : '';
    find('[data-found]').textContent = [said, hint].filter(Boolean).join(' ');
  }

  function rememberSignup() {
    if (config.signup) state.signupOptions = optionsOf(config.signup);
  }

  function onPaste() {
    signupLeftOut = false;
    const text = control('paste').value;
    const result = readPaste(text);
    own.embed = isEmbedCode(text) ? text.trim() : '';
    saveOwn();
    if (own.embed) state.openNext = true;
    state.found = result;
    rememberSignup();
    setSignup(config, result.signup, state.signupOptions);
    const values = readForm();
    if (result.needsName) edit(config, 'askName', { ...values, askName: true }, options);
    if (result.needsConsent && !values.consentOn) edit(config, 'consentOn', { ...values, consentOn: true, consent: copy['consent.default'] }, options);
    const after = read();
    control('askName').checked = after.askName;
    control('consentOn').checked = after.consentOn;
    control('consent').value = after.consent;
    update();
  }

  const canTest = () => {
    const values = read();
    return values.opens === 'signup' && values.form === 'ours' && ['provider', 'endpoint', 'any-form'].includes(describeSignup(config.signup).kind);
  };

  function renderMeter() {
    if (!find('[data-meter]')) return;
    const values = read();
    const p = state.progress;
    const time = p?.parts?.find(part => part.id === 'time') || { value: 0, required: values.seconds };
    const outputs = { time: Math.floor(time.value), 'time-required': time.required };
    for (const [name, value] of Object.entries(outputs)) all(`[data-meter-out="${name}"]`).forEach(node => { node.textContent = String(value); });
    find('[data-dial]').setAttribute('stroke-dashoffset', dialOffset(time.value, time.required || 1));
    find('[data-pause-lamp]').toggleAttribute('data-on', Boolean(p?.paused));
    find('[data-verdict]').dataset.state = verdict({ earned: Boolean(p?.earned), polite: Boolean(p?.polite) }, state.asked);
  }

  function postPreview(extra = {}) {
    if (!frame || !state.frameReady) return;
    const values = read();
    const opening = state.openNext ? { action: 'open' } : {};
    state.openNext = false;
    frame.contentWindow.postMessage({ type: 'politepop:preview', config: previewConfig(config, { phone: state.view === 'phone' }), want: { seconds: values.seconds }, carry: state.carry, scheme: state.scheme, embed: own.embed, ...opening, ...extra }, '*');
  }

  function syncPreview() {
    if (typeof host?.onPreview === 'function') host.onPreview(previewConfig(config, { phone: false }));
    if (!frame) return;
    const previewOff = find('[data-preview-off]');
    if (previewOff) previewOff.hidden = !(state.view === 'phone' && config.phones === false);
    win.clearTimeout(state.timer);
    state.timer = win.setTimeout(() => postPreview(), 200);
  }

  const badSelector = value => {
    if (!value) return false;
    try {
      doc.querySelector(value);
      return false;
    } catch {
      return true;
    }
  };

  function renderSnippet() {
    if (host) return;
    const box = find('[data-snippet]');
    if (!box) return;
    const ready = Boolean(state.catalog);
    const values = read();
    all('[data-action="copy"], [data-action="copy-latest"], [data-action="download"]').forEach(button => { button.disabled = !ready; });
    const missing = missingFor(config, own) || (badSelector(values.reached) ? 'reached' : values.opens === 'element' && badSelector(values.selector) ? 'selector' : null);
    find('[data-get-warning]').hidden = !missing;
    find('[data-get-warning]').textContent = missing ? say(`get.missing.${missing}`) : '';
    if (!ready) {
      box.value = copy[state.failed ? 'get.failed' : 'get.loading'];
      return;
    }
    try {
      box.value = scriptTags(config, { integrity: state.catalog.integrity, own });
    } catch {
      box.value = copy['get.failed'];
      all('[data-action="copy"], [data-action="copy-latest"], [data-action="download"]').forEach(button => { button.disabled = true; });
    }
  }

  function showPreview(values) {
    const path = values.opens === 'signup' ? values.form : values.opens;
    const signup = describeSignup(config.signup);
    const viewInput = {
      values,
      colors: config.colors,
      embed: isEmbedCode(own.embed) ? own.embed : '',
      call: own.call.trim(),
      words: {
        frame: say('yesPreview.frame', { name: signup.name || '' }),
        opens: copy['yesPreview.opens'],
        runs: copy['yesPreview.runs'],
        newTab: copy['yesPreview.newTab'],
        sameTab: copy['yesPreview.sameTab'],
        moves: copy['yesPreview.moves'],
        scrolls: copy['yesPreview.scrolls'],
      },
      frame: signup.kind === 'frame',
    };
    const name = copy[`yesPreview.name.${path}`];
    find('[data-yes-preview-name]').textContent = name;
    if (host && yesPreviewHost && path !== 'embed') {
      if (yesPreview) yesPreview.hidden = true;
      yesPreviewHost.hidden = false;
      yesPreviewHost.setAttribute('role', 'img');
      yesPreviewHost.setAttribute('aria-label', name);
      const key = JSON.stringify([path, viewInput]);
      if (key === state.previewShown) return;
      state.previewShown = key;
      const shadow = yesPreviewHost.shadowRoot || yesPreviewHost.attachShadow({ mode: 'open' });
      const { style, picture } = yesPreviewShadow(doc, path, viewInput);
      shadow.replaceChildren(style, picture);
      return;
    }
    if (yesPreviewHost) yesPreviewHost.hidden = true;
    if (yesPreview) yesPreview.hidden = false;
    const html = yesPreviewDoc(doc, path, viewInput);
    yesPreview.title = name;
    if (html === state.previewShown) return;
    state.previewShown = html;
    yesPreview.srcdoc = html;
  }

  function gate(values) {
    const fits = (node, key, value) => !node.dataset[key] || node.dataset[key].split(' ').includes(value);
    all('[data-when-opens], [data-when-form]').forEach(node => {
      node.hidden = !(fits(node, 'whenOpens', values.opens) && fits(node, 'whenForm', values.form));
    });
    const signup = values.opens === 'signup';
    find('[data-compare-hint]').hidden = !(signup && values.form !== 'code' && own.embed);
    const previewLive = find('[data-preview-live]');
    if (previewLive) previewLive.hidden = !(signup && values.form === 'embed' && own.embed);
    showPreview(values);
    if (values.form === 'code') find('[data-code]').innerHTML = highlight(yesListener(values.event, own.call), 'html');
  }

  function update() {
    rememberSignup();
    const values = read();
    gate(values);
    showFound(state.found);
    find('[data-consent-label]').hidden = !values.consentOn;
    if (values.character === 'none') control('peek').checked = false;
    control('peek').disabled = values.character === 'none';
    find('[data-test-signup]').hidden = !canTest();
    const tags = politeTags(config);
    all('[data-tag]').forEach(tag => tag.toggleAttribute('data-on', Boolean(tags[tag.dataset.tag])));
    all('[data-out]').forEach(node => { node.textContent = String(values[node.dataset.out]); });
    if (!host) {
      try {
        storage?.setItem(STORAGE_KEY, JSON.stringify(config));
      } catch {}
      try {
        win.history.replaceState(null, '', hashFor(config));
      } catch {}
    }
    if (host) {
      if (touched && typeof host.onChange === 'function') host.onChange(copyOf(config));
    } else if (embed && (touched || !announced)) {
      win.parent.postMessage({ type: touched ? 'politepop:changed' : 'politepop:ready', version: 2, config: copyOf(config) }, embed);
      announced = true;
    }
    renderSnippet();
    syncPreview();
  }

  function buildPicker() {
    const { characters, wave } = state.catalog;
    const entries = [...characters, { id: 'wave', name: copy['who.wave'], still: wave?.still || '' }, { id: 'none', name: copy['who.nobody'], still: '' }];
    find('[data-characters]').replaceChildren(...entries.map(entry => {
      const label = doc.createElement('label');
      label.className = 'pick';
      const input = doc.createElement('input');
      Object.assign(input, { type: 'radio', name: 'character', value: entry.id });
      input.dataset.field = 'character';
      const art = doc.createElement('span');
      art.className = 'pick-art';
      art.setAttribute('aria-hidden', 'true');
      art.innerHTML = entry.still;
      const name = doc.createElement('span');
      name.className = 'pick-name';
      name.textContent = entry.name;
      label.append(input, art, name);
      return label;
    }));
  }

  async function testSignup() {
    const input = control('testEmail');
    const out = find('[data-test-result]');
    const button = find('[data-action="test-signup"]');
    const email = input.value.trim();
    if (!email || !input.checkValidity()) {
      out.textContent = copy['test.needEmail'];
      input.focus();
      return;
    }
    let resolved;
    try {
      resolved = resolveSignup(signupObject(config.signup), PROVIDERS);
    } catch {
      out.textContent = copy['test.cannot'];
      return;
    }
    button.disabled = true;
    out.textContent = copy['test.sending'];
    const result = await sendSignup({ win, adapter: resolved.adapter, config: resolved.config, person: { email, pageUrl: `${win.location.origin}${win.location.pathname}`, pageTitle: doc.title } });
    button.disabled = false;
    if (result.ok) out.textContent = copy[result.confirmed === 'pending' ? 'test.pending' : result.confirmed === 'unknown' ? 'test.sent' : 'test.done'];
    else out.textContent = [copy['test.failed'], result.message].filter(Boolean).join(' ');
  }

  async function copySnippet(latest) {
    const out = find('[data-get-result]');
    const text = scriptTags(config, { integrity: state.catalog.integrity, latest, own });
    try {
      await win.navigator.clipboard.writeText(text);
      out.textContent = copy[latest ? 'get.copiedLatest' : 'get.copied'];
    } catch {
      const box = find('[data-snippet]');
      box.value = text;
      box.select();
      out.textContent = copy['get.copyFailed'];
    }
  }

  async function download() {
    const out = find('[data-get-result]');
    out.textContent = copy['get.preparing'];
    try {
      const { zip } = await import('./zip.js');
      const id = read().character;
      const own = state.catalog.characters.some(c => c.id === id);
      const art = own && state.catalog.integrity[`characters/${id}.min.js`] ? getBytes(`${urls.library}characters/${id}.avif`).catch(() => null) : null;
      const video = own && state.catalog.integrity[`characters/${id}.avc`] ? getBytes(`${urls.library}characters/${id}.avc`).catch(() => null) : null;
      const [bundle, license, script, picture, clip] = await Promise.all([
        getBytes(`${urls.library}polite-pop.min.js`),
        getText(`${urls.links}/LICENSE.md`),
        own ? getBytes(`${urls.library}characters/${id}.min.js`) : null,
        art,
        video,
      ]);
      const example = { ...exportConfig(config), when: writeWhen({ ...read(), reached: '' }) ?? 'reading' };
      const files = selfHostFiles({ config, own, bundle, character: script ? { id, script, art: picture, video: clip } : null, license, reopen: `${win.location.origin}${win.location.pathname}${hashFor(config)}`, example, copy: Object.fromEntries(ZIP_COPY.map(key => [key, copy[key]])) });
      const url = win.URL.createObjectURL(new win.Blob([zip(files)], { type: 'application/zip' }));
      const link = doc.createElement('a');
      Object.assign(link, { href: url, download: 'polite-pop.zip' });
      doc.body.append(link);
      link.click();
      link.remove();
      win.setTimeout(() => win.URL.revokeObjectURL(url), 1000);
      out.textContent = copy['get.downloaded'];
    } catch {
      out.textContent = copy['get.downloadFailed'];
    }
  }

  const sheet = find('[data-sheet]');
  function setSheet(open) {
    root.toggleAttribute('data-sheet-open', open);
    sheet?.setAttribute('aria-expanded', String(open));
    if (open) find('#preview-title')?.focus();
  }
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !root.hasAttribute('data-sheet-open')) return;
    event.preventDefault();
    setSheet(false);
    sheet?.focus();
  });

  const onField = event => {
    const field = event.target.dataset?.field;
    if (!field || field === 'testEmail') return;
    if (field === 'call') {
      own.call = control('call').value;
      saveOwn();
      update();
      return;
    }
    if (field === 'yesOpens') state.openNext = true;
    if (field === 'paste') {
      if (event.type === 'input') {
        touched = true;
        onPaste();
      }
      return;
    }
    touched = true;
    fresh = false;
    edit(config, field, readForm(), options);
    update();
  };
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', onField);
  form.addEventListener('change', onField);
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset.action;
    if (button === sheet) setSheet(!root.hasAttribute('data-sheet-open'));
    else if (action === 'test-signup') testSignup();
    else if (action === 'copy' || action === 'copy-latest') copySnippet(action === 'copy-latest');
    else if (action === 'download') download();
    else if (action === 'show') postPreview({ action: 'show' });
    else if (action === 'again') postPreview({ action: 'again' });
    else if (action === 'reset' && confirm(copy['reset.confirm'])) {
      touched = true;
      signupLeftOut = false;
      Object.assign(own, { embed: '', call: '' });
      saveOwn();
      config = blank();
      pickFirstCharacter();
      fill();
      update();
    } else if (button.dataset.view) {
      state.view = button.dataset.view;
      all('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      find('[data-view-box]').dataset.viewBox = state.view;
      update();
    } else if (button.dataset.scheme) {
      state.scheme = button.dataset.scheme;
      all('button[data-scheme]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      update();
    }
  });
  find('[data-platform]')?.addEventListener('change', event => {
    const path = ['ghost', 'substack'].includes(event.target.value) ? `/docs/${event.target.value}/` : `/docs/install/${event.target.value}/`;
    find('[data-guide]').href = `${urls.links}${path}`;
  });

  win.addEventListener('message', event => {
    if (yesPreview && event.source && event.source === yesPreview.contentWindow) {
      if (event.data?.type === PREVIEW_SIZE) yesPreview.style.height = `${Math.min(Math.max(Math.ceil(Number(event.data.height)) || 0, 80), 640)}px`;
      return;
    }
    if (!frame || event.source !== frame.contentWindow || !event.data || typeof event.data !== 'object') return;
    const data = event.data;
    if (data.type === 'politepop:preview-ready') {
      state.frameReady = true;
      find('[data-preview-failed]').hidden = true;
      postPreview();
    } else if (data.type === 'politepop:progress') {
      state.progress = data;
      state.carry = data.carry;
      renderMeter();
    } else if (data.type === 'politepop:shown') {
      state.asked = true;
      renderMeter();
    } else if (data.type === 'politepop:restarted') {
      state.asked = false;
      renderMeter();
    } else if (data.type === 'politepop:preview-failed') {
      find('[data-preview-failed]').hidden = false;
    }
  });
  if (!host) {
    win.addEventListener('hashchange', () => {
      const linked = configFromHash(win.location.hash);
      if (!linked) return;
      fresh = false;
      config = fromLink(linked);
      fill();
      update();
    });
  }

  if (frame) frame.src = `${urls.preview}?folder=${encodeURIComponent(urls.library)}`;
  fill();
  update();
  renderMeter();

  const ready = loadCatalog({ folder: urls.library, hashes: host?.hashes, getJson, load }).then(catalog => {
    state.catalog = catalog;
    buildPicker();
    pickFirstCharacter();
  }, () => {
    state.failed = true;
    state.catalog = null;
    find('[data-characters]').textContent = copy['who.failed'];
  }).then(() => {
    fill();
    update();
  });

  function setConfig(next) {
    const wasTouched = touched;
    touched = false;
    if (next && typeof next === 'object' && !Array.isArray(next)) {
      fresh = false;
      config = copyOf(next);
    } else {
      config = blank();
      pickFirstCharacter();
    }
    fill();
    update();
    touched = wasTouched;
  }

  return { ready, config: () => config, own: () => ({ ...own }), setConfig };
}
