import { readPaste } from './state.js';
import { safeUrl } from '../../src/core/sanitize.js';

export const V1_SAVED_KEY = 'POLITE_POP_DATAUSER_DATA';

const DROPPED = {
  exit: ['exitIntentPopHtml', 'exitIntentPopYesText', 'exitIntentPopNoText', 'exitIntentPopYesLink', 'exitIntentPopScrollPercentageRequired', 'exitIntentPopTimeInSecondsRequired'],
  box: ['modalHtml'],
  look: ['styles'],
  phoneText: ['mobilePolitePopHtml', 'mobileExitIntentPopHtml'],
  tools: ['debug', 'useLocalUrls', 'staticRenderMode', 'renderMainPopInto', 'renderExitIntentPopInto', 'renderModalInto', 'renderMainMobilePopInto', 'renderExitIntentMobilePopInto', 'loadFullStatsDisplay', 'fullStatsDisplayOptions', 'fullStatsAssetsUseLocalUrls', 'minScrollDistanceInPixelsRequired'],
};

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201D', ldquo: '\u201C', mdash: '\u2014', ndash: '\u2013', hellip: '\u2026' };

function entity(whole, name) {
  if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? whole;
  const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
  return code > 0 && code <= 0x10FFFF ? String.fromCodePoint(code) : whole;
}

export function htmlToText(html) {
  return String(html ?? '')
    .replace(/<(?:br|\/p|\/li|\/h[1-6]|\/div)\b[^>]*>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, entity)
    .replace(/\s+/g, ' ')
    .trim();
}

const number = (value, max) => Math.min(max, Math.max(0, Math.round(Number(value)) || 0));
const segment = value => String(value).trim().replace(/^\/+|\/+$/g, '');

function pagesFrom(o) {
  if (o.loadWhenPageIs) {
    const part = segment(o.loadWhenPageIs);
    return { include: [`/${part}*/**`, `/**/${part}*/**`] };
  }
  if (o.loadWhenPageIsInside) {
    const part = segment(o.loadWhenPageIsInside);
    return { include: [`/${part}/*/**`, `/**/${part}/*/**`] };
  }
  return null;
}

export function fromV1(options) {
  const o = options && typeof options === 'object' && !Array.isArray(options) ? options : {};
  const has = key => o[key] !== undefined && o[key] !== null && o[key] !== '';
  const config = { character: has('character') && /^(none|false)$/i.test(String(o.character)) ? false : 'hedgehog', credit: false };

  if (has('signupFormAction')) {
    const found = readPaste(String(o.signupFormAction));
    config.signup = found.signup || { action: String(o.signupFormAction) };
    if (o.modalShowNameField === true || o.modalShowNameField === 'true') config.signup.fields = ['email', 'name'];
    if (has('modalSubscribeButtonText')) config.signup.button = htmlToText(o.modalSubscribeButtonText);
    if (has('newEmailSignupSuccessMessage')) config.signup.success = htmlToText(o.newEmailSignupSuccessMessage);
    if (has('newEmailSignupErrorMessage')) config.signup.error = htmlToText(o.newEmailSignupErrorMessage);
  }

  const pages = pagesFrom(o);
  if (pages) config.pages = pages;
  if (o.disableOnMobile === true || Number(o.minScreenWidthInPixelsRequired) > 0) config.phone = { enabled: false };
  if (has('daysToWaitBeforeDisplayingAgain')) {
    const days = number(o.daysToWaitBeforeDisplayingAgain, 3650);
    config.frequency = { afterShown: days, afterDismissed: Math.max(days, 14) };
  }

  const reading = {};
  if (has('politePopTimeInSecondsRequired')) reading.seconds = number(o.politePopTimeInSecondsRequired, 600);
  if (has('politePopScrollPercentageRequired')) reading.read = number(o.politePopScrollPercentageRequired, 100);
  const leaving = DROPPED.exit.some(has);
  const notice = {};
  if (has('politePopHtml')) notice.text = htmlToText(o.politePopHtml);
  if (has('politePopYesText')) notice.yes = htmlToText(o.politePopYesText);
  if (has('politePopNoText')) notice.no = htmlToText(o.politePopNoText);
  const ask = {};
  if (Object.keys(reading).length || leaving) ask.when = leaving ? [{ reading }, { leaving: {} }] : { reading };
  if (Object.keys(notice).length) ask.show = { notice };
  if (has('politePopYesLink') && safeUrl(String(o.politePopYesLink))) ask.open = { link: { url: String(o.politePopYesLink) } };
  if (Object.keys(ask).length) config.asks = [ask];

  const dropped = Object.keys(DROPPED).filter(group => DROPPED[group].some(has));
  if (!config.signup && ['modalShowNameField', 'modalSubscribeButtonText', 'newEmailSignupSuccessMessage', 'newEmailSignupErrorMessage'].some(has) && !dropped.includes('box')) dropped.push('box');
  if (Object.keys(o).some(k => /^(pop[A-Z]|modal(?!Html$|ShowNameField$|SubscribeButtonText$)[A-Z])/.test(k)) && !dropped.includes('look')) dropped.push('look');
  return { config, dropped };
}

export function readSavedV1(storage) {
  try {
    const saved = JSON.parse(storage?.getItem(V1_SAVED_KEY) || 'null');
    return saved && typeof saved === 'object' && !Array.isArray(saved) && Object.keys(saved).length ? saved : null;
  } catch {
    return null;
  }
}

export function captureV1(win, code, { src = '/configurator/import-v1.html', timeout = 3000 } = {}) {
  const doc = win.document;
  const frame = doc.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.setAttribute('aria-hidden', 'true');
  frame.setAttribute('tabindex', '-1');
  frame.hidden = true;
  return new Promise((resolve, reject) => {
    const done = (fn, value) => {
      win.clearTimeout(timer);
      win.removeEventListener('message', onMessage);
      frame.remove();
      fn(value);
    };
    const timer = win.setTimeout(() => done(reject, new Error('the old snippet did not answer')), timeout);
    function onMessage(event) {
      if (event.source !== frame.contentWindow || !event.data || typeof event.data !== 'object') return;
      if (event.data.type === 'politepop:v1-ready') frame.contentWindow.postMessage({ type: 'politepop:v1-run', code: String(code) }, '*');
      if (event.data.type === 'politepop:v1-options') done(resolve, Array.isArray(event.data.calls) ? event.data.calls : []);
    }
    win.addEventListener('message', onMessage);
    frame.src = src;
    doc.body.append(frame);
  });
}
