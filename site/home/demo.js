import { mergeReading, judge, homeTrigger, dialOffset, SLICES } from './meter.js';
import { libraryFolder } from '../shared/release.js';
import { loadLibrary } from './load.js';
import { ATTENTION } from '../../src/core/attention.js';

export const ASK = 'main';
export const VIEWS = { desktop: { width: 820, height: 520 }, phone: { width: 375, height: 600 } };
export const SAMPLE_COLORS = { text: '#2B2722', page: '#FBF8F3', card: '#FBF8F3', border: '#D3C8B6', button: '#2F5D50', buttonText: '#FBF8F3', scheme: 'light' };
const NOTHING_YET = { engagedSeconds: 0, slices: [], present: true, paused: false };
const OURS = new Set(['api', 'destroy']);
const COUNTDOWN = 3;

export function partsInView({ top, height }, viewport, slices = SLICES) {
  const sliceH = Math.max(1, height) / slices;
  return Array.from({ length: slices }, (_, i) => {
    const start = top + i * sliceH;
    const overlap = Math.min(start + sliceH, viewport) - Math.max(start, 0);
    return overlap / Math.min(sliceH, Math.max(1, viewport)) >= 0.5;
  });
}

export const secondsPerPart = (height, viewport, { slices, secondsPerScreen } = ATTENTION) =>
  Math.max(0.3, (Math.max(1, height) / slices / Math.max(1, viewport)) * secondsPerScreen);

export function createDwell(slices = SLICES) {
  let dwell = new Array(slices).fill(0);
  return {
    add(seen, seconds) {
      seen.forEach((on, i) => {
        if (on) dwell[i] += seconds;
      });
    },
    fills: (need, counted) => dwell.map((seconds, i) => (counted[i] ? 1 : Math.min(0.9, seconds / need))),
    reset() {
      dwell = new Array(slices).fill(0);
    },
  };
}

const frameLoaded = iframe => new Promise(resolve => {
  const win = iframe.contentWindow;
  if (win && win.location.href !== 'about:blank' && win.document.readyState === 'complete') resolve(win);
  else iframe.addEventListener('load', () => resolve(iframe.contentWindow), { once: true });
});

export function startDemo(win, { load = loadLibrary, frame = null, step = 1000 } = {}) {
  const doc = win.document;
  const root = doc.getElementById('demo');
  if (!root) return null;
  const find = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const iframe = find('iframe.sample');
  const stage = find('.stage');
  const device = find('.device');
  const glass = find('.glass');
  const resetLine = find('[data-reset]');
  const parts = [...find('[data-parts]').children];
  const bars = Object.fromEntries(all('[data-progress]').map(bar => [bar.dataset.progress, bar]));
  const inputs = { seconds: find('[data-control="seconds"]'), read: find('[data-control="read"]'), peek: find('[data-control="peek"]'), phonePeek: find('[data-control="phone-peek"]') };
  const copy = Object.fromEntries([...doc.getElementById('demo-copy').content.querySelectorAll('[data-copy]')].map(node => [node.dataset.copy, node.textContent.trim()]));
  const controls = { seconds: Number(inputs.seconds.value), read: Number(inputs.read.value) };
  const carried = { seconds: 0, slices: [] };
  const dwell = createDwell();
  let reading = mergeReading(NOTHING_YET, carried);
  let fills = reading.slices.map(() => 0);
  let asked = false;
  let character = find('[data-character][aria-pressed="true"]')?.dataset.character || 'cat';
  let look = find('[data-look][aria-pressed="true"]')?.dataset.look || 'card';
  let view = win.matchMedia?.('(max-width: 640px)').matches ? 'phone' : 'desktop';
  let PolitePop = null;
  let frameWin = null;
  let lastProgress = null;
  let countdown = null;
  let inView = true;
  let lastPoke = 0;
  let started = false;
  let latest = 0;
  let queue = Promise.resolve();

  const config = () => ({
    waitDays: false,
    character: character === 'none' ? false : character,
    colors: SAMPLE_COLORS,
    when: 'homepage',
    text: copy.text,
    yes: copy.yes,
    no: copy.no,
    notice: { peek: inputs.peek.checked, phonePeek: inputs.phonePeek.checked, style: look },
    signup: { provider: 'demo', closeAfter: 0 },
  });

  function placeLine() {
    const frameDoc = frameWin?.document;
    const line = frameDoc?.querySelector('[data-threshold]');
    const article = frameDoc?.querySelector('[data-polite-content]');
    if (!line || !article) return;
    const box = article.getBoundingClientRect();
    line.style.top = `${Math.round(box.top + frameWin.scrollY + (box.height * controls.read) / 100)}px`;
    line.hidden = false;
  }

  function render() {
    const [time, read] = judge(reading, controls).parts;
    all('[data-dial]').forEach(dial => dial.setAttribute('stroke-dashoffset', dialOffset(time.value, time.required)));
    parts.forEach((part, i) => {
      part.style.setProperty('--fill', fills[i].toFixed(3));
      part.toggleAttribute('data-read', Boolean(reading.slices[i]));
    });
    const outputs = { 'time-required': time.required, 'read-required': read.required };
    for (const [name, value] of Object.entries(outputs)) all(`[data-out="${name}"]`).forEach(node => { node.textContent = String(value); });
    for (const [name, { value, required }] of Object.entries({ time: { ...time, value: Math.floor(time.value) }, read })) {
      const bar = bars[name];
      bar.style.setProperty('--progress', Math.min(1, value / required).toFixed(3));
      bar.setAttribute('aria-valuenow', String(Math.min(value, required)));
      bar.setAttribute('aria-valuemax', String(required));
    }
    find('[data-gauge="time"]').toggleAttribute('data-on', time.met);
    find('[data-gauge="read"]').toggleAttribute('data-on', read.met);
    find('[data-gauge="paused"]').toggleAttribute('data-on', reading.paused);
    find('[data-gauge="recent"]').toggleAttribute('data-on', !asked);
  }

  function track(detail) {
    const now = win.performance.now();
    const seconds = lastProgress === null ? 0 : Math.min(1, (now - lastProgress) / 1000);
    lastProgress = now;
    const frameDoc = frameWin.document;
    const box = frameDoc.querySelector('[data-polite-content]')?.getBoundingClientRect() ?? { top: 0, height: 1 };
    if (detail.attention.present && frameDoc.visibilityState === 'visible') dwell.add(partsInView(box, frameWin.innerHeight), seconds);
    reading = mergeReading(detail.attention, carried);
    fills = dwell.fills(secondsPerPart(box.height, frameWin.innerHeight), reading.slices);
    render();
  }

  function restart({ fresh = false } = {}) {
    if (!PolitePop) return;
    if (fresh) {
      Object.assign(carried, { seconds: 0, slices: [] });
      dwell.reset();
    } else {
      Object.assign(carried, { seconds: reading.engagedSeconds, slices: reading.slices });
    }
    asked = false;
    lastProgress = null;
    reading = mergeReading(NOTHING_YET, carried);
    fills = reading.slices.map(read => (read ? 1 : 0));
    PolitePop(config());
    render();
  }

  function stopCountdown() {
    if (countdown) win.clearInterval(countdown);
    countdown = null;
    resetLine.removeAttribute('data-on');
    resetLine.textContent = '';
  }

  function startCountdown() {
    stopCountdown();
    let left = COUNTDOWN;
    const say = () => {
      resetLine.textContent = copy.reset.replace('{n}', String(left));
      resetLine.setAttribute('data-on', '');
    };
    say();
    countdown = win.setInterval(() => {
      left -= 1;
      if (left > 0) return say();
      stopCountdown();
      frameWin.scrollTo(0, 0);
      restart({ fresh: true });
    }, step);
  }

  const swap = fn => {
    const mine = ++latest;
    queue = queue.then(async () => {
      if (mine === latest) await fn();
    }).catch(() => root.setAttribute('data-failed', ''));
    return queue;
  };

  function begin() {
    if (started || !PolitePop) return;
    started = true;
    restart({ fresh: true });
  }

  const showNow = () => swap(async () => {
    if (!PolitePop) return;
    started = true;
    stopCountdown();
    await PolitePop.hide();
    restart();
    await PolitePop.show(ASK);
  });

  function attach(instance) {
    PolitePop = instance;
    PolitePop.use({ triggers: { homepage: homeTrigger(controls, carried) } });
    PolitePop.on('progress', detail => {
      if (detail.askId === ASK) track(detail);
    });
    PolitePop.on('shown', detail => {
      if (detail.askId !== ASK || PolitePop.state()?.asks?.[ASK]?.status !== 'shown') return;
      asked = true;
      render();
    });
    PolitePop.on('hidden', detail => {
      if (detail.askId === ASK && !OURS.has(detail.how)) startCountdown();
    });
  }

  function fit() {
    const size = VIEWS[view];
    const chrome = device.offsetWidth - glass.offsetWidth;
    const scale = Math.min(1, (stage.clientWidth - chrome) / size.width) || 1;
    Object.assign(iframe.style, { width: `${size.width}px`, height: `${size.height}px`, maxWidth: 'none', transform: scale < 1 ? `scale(${scale})` : '' });
    Object.assign(glass.style, { width: `${Math.floor(size.width * scale)}px`, height: `${Math.floor(size.height * scale)}px` });
  }

  const relaunch = () => {
    if (frameWin?.document.querySelector('polite-pop')) showNow();
    else if (started && !countdown) swap(() => restart());
  };

  function setView(name) {
    view = name;
    device.dataset.device = name;
    all('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === name)));
    fit();
    if (frameWin?.document.querySelector('polite-pop')) showNow();
  }

  function pick(name) {
    character = name;
    all('[data-character]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.character === name)));
    return showNow();
  }

  function poke(event) {
    if (!frameWin || !inView || !root.contains(event.target)) return;
    const now = win.performance.now();
    if (now - lastPoke < 200) return;
    lastPoke = now;
    frameWin.document.dispatchEvent(new frameWin.Event('pointermove'));
  }

  function setLook(name) {
    look = name;
    all('[data-look]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.look === name)));
    relaunch();
  }

  for (const key of ['seconds', 'read']) {
    inputs[key].addEventListener('input', () => {
      controls[key] = Number(inputs[key].value);
      render();
      placeLine();
    });
  }
  inputs.peek.addEventListener('change', relaunch);
  inputs.phonePeek.addEventListener('change', () => {
    if (view !== 'phone') setView('phone');
    relaunch();
  });
  all('[data-look]').forEach(button => button.addEventListener('click', () => setLook(button.dataset.look)));
  all('[data-character]').forEach(button => button.addEventListener('click', () => pick(button.dataset.character)));
  all('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  for (const name of ['pointermove', 'pointerdown', 'keydown']) doc.addEventListener(name, poke, { passive: true });
  for (const name of ['pointerover', 'focusin', 'touchstart']) root.addEventListener(name, begin, { passive: true });
  if (win.IntersectionObserver) new win.IntersectionObserver(entries => { inView = entries.some(entry => entry.isIntersecting); }).observe(iframe);
  if (win.ResizeObserver) new win.ResizeObserver(fit).observe(stage);

  setView(view);
  render();
  const ready = (async () => {
    frameWin = frame || await frameLoaded(iframe);
    attach(await load(frameWin, `${libraryFolder(win)}polite-pop.min.js`));
    placeLine();
    frameWin.addEventListener('resize', placeLine);
    for (const name of ['scroll', 'pointerdown', 'touchstart', 'keydown']) frameWin.document.addEventListener(name, begin, { passive: true, capture: true });
    if (root.matches(':hover')) begin();
  })().catch(() => root.setAttribute('data-failed', ''));
  return { ready, begin, pick, setView, setLook, state: () => ({ started, asked, character, look, view, counting: Boolean(countdown), reading, fills }) };
}

export async function dressCast(win, base = new URL(libraryFolder(win), win.location.href).href) {
  const buttons = [...win.document.querySelectorAll('#demo [data-character]')];
  const [{ loadCharacter }, integrity] = await Promise.all([import('../../src/index.js'), win.fetch(`${base}integrity.json`).then(answer => answer.json())]);
  await Promise.all(buttons.map(async button => {
    const id = button.dataset.character;
    const hash = integrity[`characters/${id}.min.js`];
    if (!hash) return;
    const module = await loadCharacter(win, base, id, { [id]: hash });
    button.querySelector('[data-still]').innerHTML = module.still('idle', { height: 48 });
  }));
}
