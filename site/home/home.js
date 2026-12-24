import { homeTrigger, mergeReading, judge, verdict, dialOffset } from './meter.js';
import { DEMO } from './demo-config.js';
import { libraryFolder } from '../shared/release.js';
import { loadLibrary } from './load.js';
import { standIn } from './stand-in.js';
import { extraPolite } from '../shared/extra-polite.js';

const ASK = 'main';
const TAGS = { seconds: 'when.reading.seconds', read: 'when.reading.read', peek: 'notice.peek' };
const NOTHING_YET = { engagedSeconds: 0, slices: [], present: true, paused: false };

export function startHome(win, { load = loadLibrary } = {}) {
  const doc = win.document;
  const root = doc.getElementById('instrument');
  if (!root) return null;
  const find = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const inputs = { seconds: find('[data-control="seconds"]'), read: find('[data-control="read"]'), peek: find('[data-control="peek"]') };
  const copy = Object.fromEntries([...doc.getElementById('demo-copy').content.querySelectorAll('[data-copy]')].map(node => [node.dataset.copy, node.textContent.trim()]));
  const open = standIn(doc.getElementById('stand-in'));
  const bar = find('.bar');
  const live = find('[data-verdict-live]');
  const controls = { seconds: Number(inputs.seconds.value), read: Number(inputs.read.value) };
  const carried = { seconds: 0, slices: [] };
  let reading = mergeReading(NOTHING_YET, carried);
  let asked = false;
  let said = 'waiting';
  let character = DEMO.character;
  let PolitePop = null;
  let unsubscribe = [];

  const { text, yes, no, ...noticeCopy } = copy;
  const config = () => ({
    waitDays: false,
    character: character === 'none' ? false : character,
    colors: DEMO.colors,
    when: 'homepage',
    text,
    yes,
    no,
    notice: { ...noticeCopy, peek: inputs.peek.checked },
    open,
  });

  function render() {
    const result = judge(reading, controls);
    const [time, read] = result.parts;
    const state = verdict(result, asked);
    all('[data-dial]').forEach(dial => dial.setAttribute('stroke-dashoffset', dialOffset(time.value, time.required)));
    all('[data-slices]').forEach(strip => [...strip.children].forEach((slice, i) => slice.classList.toggle('read', reading.slices[i])));
    const outputs = { time: Math.floor(time.value), 'time-required': time.required, read: read.value, 'read-required': read.required };
    for (const [name, value] of Object.entries(outputs)) all(`[data-out="${name}"]`).forEach(node => { node.textContent = String(value); });
    find('[data-lamp="pause"]').toggleAttribute('data-on', reading.paused);
    find('[data-pause]').dataset.state = reading.paused ? 'yes' : 'no';
    find('[data-lamp="recent"]').toggleAttribute('data-on', !asked);
    find('[data-recent]').dataset.state = asked ? 'no' : 'yes';
    find('[data-time-note]').dataset.state = asked ? 'asked' : reading.present ? 'counting' : 'away';
    all('[data-verdict]').forEach(node => { node.dataset.state = state; });
    if (state !== said) {
      said = state;
      live.textContent = find(`.verdict .states > [data-state="${state}"]`).textContent;
    }
    const values = { ...controls, peek: inputs.peek.checked };
    all('[data-tag]').forEach(tag => tag.toggleAttribute('data-on', extraPolite(TAGS[tag.dataset.tag], values[tag.dataset.tag])));
  }

  function attach(instance) {
    unsubscribe.forEach(off => off());
    PolitePop?.destroy();
    PolitePop = instance;
    PolitePop.use({ triggers: { homepage: homeTrigger(controls, carried) } });
    unsubscribe = [
      PolitePop.on('progress', detail => {
        if (detail.askId !== ASK) return;
        reading = mergeReading(detail.attention, carried);
        render();
      }),
      PolitePop.on('shown', detail => {
        if (detail.askId !== ASK || PolitePop.state().asks?.[ASK]?.status !== 'shown') return;
        asked = true;
        render();
      }),
    ];
  }

  async function use(name) {
    const instance = await load(win, `${libraryFolder(win)}polite-pop.min.js`);
    if (instance !== PolitePop) attach(instance);
    character = name;
  }

  function restart() {
    if (!PolitePop) return;
    Object.assign(carried, { seconds: reading.engagedSeconds, slices: reading.slices });
    asked = false;
    PolitePop(config());
    render();
  }

  async function showNow() {
    if (!PolitePop) return;
    restart();
    await PolitePop.show(ASK);
  }

  async function choose(name) {
    try {
      await use(name);
    } catch {
      root.setAttribute('data-failed', '');
      return;
    }
    doc.querySelectorAll('[data-character]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.character === name)));
    await showNow();
  }

  function liftOverNotice() {
    const card = [...doc.documentElement.children].find(node => node.localName === 'polite-pop');
    root.toggleAttribute('data-lifted', Boolean(card));
    if (card) root.style.setProperty('--lift', `${Math.round(Math.max(0, win.innerHeight - card.getBoundingClientRect().top)) + 8}px`);
    else root.style.removeProperty('--lift');
  }

  function setOpen(open) {
    root.toggleAttribute('data-open', open);
    bar.setAttribute('aria-expanded', String(open));
  }

  for (const key of ['seconds', 'read']) {
    inputs[key].addEventListener('input', () => {
      controls[key] = Number(inputs[key].value);
      render();
    });
  }
  inputs.peek.addEventListener('change', render);
  find('[data-action="again"]').addEventListener('click', restart);
  find('[data-action="now"]').addEventListener('click', showNow);
  doc.querySelectorAll('[data-character]').forEach(button => button.addEventListener('click', () => choose(button.dataset.character)));
  bar.addEventListener('click', () => setOpen(!root.hasAttribute('data-open')));
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !root.hasAttribute('data-open')) return;
    event.preventDefault();
    setOpen(false);
    bar.focus();
  });

  new win.MutationObserver(liftOverNotice).observe(doc.documentElement, { childList: true });
  render();
  const ready = use(character).then(restart, () => root.setAttribute('data-failed', ''));
  return { ready };
}
