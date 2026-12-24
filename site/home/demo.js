import { mergeReading, judge, homeTrigger, SLICES } from './meter.js';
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
  let readoutsFor = null;
  const sizeReadouts = required => {
    if (readoutsFor === required) return;
    readoutsFor = required;
    all('.num').forEach(num => {
      const done = num.querySelector('[data-out="time"]');
      if (!done) return;
      num.style.minWidth = '';
      done.textContent = String(required);
      const width = num.getBoundingClientRect().width;
      if (width) num.style.minWidth = `${width}px`;
      else readoutsFor = null;
    });
  };
  root.fonts?.ready.then(() => { readoutsFor = null; });
  const iframe = find('iframe.sample');
  const stage = find('.stage');
  const device = find('.device');
  const glass = find('.glass');
  const resetLine = find('[data-reset]');
  const parts = [...find('[data-parts]').children];
  const bar = find('[data-progress="time"]');
  const inputs = { seconds: find('[data-control="seconds"]'), peek: find('[data-control="peek"]'), phonePeek: find('[data-control="phone-peek"]') };
  const copy = Object.fromEntries([...doc.getElementById('demo-copy').content.querySelectorAll('[data-copy]')].map(node => [node.dataset.copy, node.textContent.trim()]));
  const controls = { seconds: Number(inputs.seconds.value) };
  const carried = { seconds: 0, slices: [] };
  const dwell = createDwell();
  let reading = mergeReading(NOTHING_YET, carried);
  let fills = reading.slices.map(() => 0);
  let views = [];
  let asked = false;
  let character = find('[data-character][aria-pressed="true"]')?.dataset.character || 'cat';
  let look = find('[data-look][aria-pressed="true"]')?.dataset.look || 'card';
  let view = win.matchMedia?.('(max-width: 640px)').matches ? 'phone' : 'desktop';
  let PolitePop = null;
  let frameWin = null;
  let countdown = null;
  let inView = true;
  let lastPoke = -Infinity;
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

  function render() {
    const [time] = judge(reading, controls).parts;
    const done = Math.floor(time.value);
    parts.forEach((part, i) => {
      part.style.setProperty('--fill', fills[i].toFixed(3));
      part.toggleAttribute('data-read', Boolean(reading.slices[i]));
    });
    all('[data-out="time-required"]').forEach(node => { node.textContent = String(time.required); });
    sizeReadouts(time.required);
    all('[data-out="time"]').forEach(node => { node.textContent = String(Math.min(done, time.required)); });
    bar.style.setProperty('--progress', Math.min(1, time.value / time.required).toFixed(3));
    bar.setAttribute('aria-valuenow', String(done));
    bar.setAttribute('aria-valuemax', String(time.required));
    find('[data-gauge="time"]').toggleAttribute('data-on', time.met);
    find('[data-gauge="paused"]').toggleAttribute('data-on', reading.paused);
    find('[data-gauge="reading"]').toggleAttribute('data-skim', reading.skimming);
    find('[data-gauge="recent"]').toggleAttribute('data-on', !asked);
  }

  function track(detail) {
    const before = reading.engagedSeconds;
    reading = mergeReading(detail.attention, carried);
    const box = frameWin.document.querySelector('[data-polite-content]')?.getBoundingClientRect() ?? { top: 0, height: 1 };
    const now = frameWin.performance.now();
    views.push({ at: now, parts: partsInView(box, frameWin.innerHeight) });
    while (views.length > 1 && now - views[1].at >= ATTENTION.holdSeconds * 1000) views.shift();
    dwell.add(views[0].parts, Math.max(0, reading.engagedSeconds - before));
    fills = dwell.fills(secondsPerPart(box.height, frameWin.innerHeight), reading.slices);
    render();
  }

  function restart({ fresh = false } = {}) {
    if (!PolitePop) return;
    if (fresh) {
      Object.assign(carried, { seconds: 0, slices: [] });
      dwell.reset();
      views = [];
    } else {
      Object.assign(carried, { seconds: reading.engagedSeconds, slices: reading.slices });
    }
    asked = false;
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

  const skip = () => swap(async () => {
    if (!PolitePop) return;
    started = true;
    stopCountdown();
    await PolitePop.hide();
    Object.assign(carried, { seconds: Math.max(reading.engagedSeconds, controls.seconds), slices: Array.from({ length: SLICES }, () => true) });
    asked = false;
    reading = mergeReading(NOTHING_YET, carried);
    fills = reading.slices.map(() => 1);
    PolitePop(config());
    render();
    await PolitePop.show(ASK);
  });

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

  inputs.seconds.addEventListener('input', () => {
    controls.seconds = Number(inputs.seconds.value);
    render();
  });
  inputs.peek.addEventListener('change', relaunch);
  inputs.phonePeek.addEventListener('change', () => {
    if (view !== 'phone') setView('phone');
    relaunch();
  });
  find('[data-skip]').addEventListener('click', skip);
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
    for (const name of ['scroll', 'pointerdown', 'touchstart', 'keydown']) frameWin.document.addEventListener(name, begin, { passive: true, capture: true });
    if (root.matches(':hover')) begin();
  })().catch(() => root.setAttribute('data-failed', ''));
  return { ready, begin, skip, pick, setView, setLook, state: () => ({ started, asked, character, look, view, counting: Boolean(countdown), reading, fills }) };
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
