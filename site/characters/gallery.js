import { createPolitePop } from '../../src/index.js';
import { STILL_COLORS } from '../../src/characters/rig.js';

export const ORDER = ['cat', 'dog', 'robin', 'hedgehog', 'slug'];
export const DARK = { text: '#ECE9E2', page: '#15171C', card: '#1E2128', border: '#343842', button: '#ECE9E2', buttonText: '#15171C', scheme: 'dark' };
const COLORS = { light: STILL_COLORS, dark: DARK };
const rank = id => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
const escape = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const characterIds = integrity => Object.keys(integrity).map(file => /^characters\/([\w-]+)\.min\.js$/.exec(file)?.[1]).filter(Boolean);

export const sortCharacters = list => [...list].sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));

export function readCopy(doc) {
  const template = doc.querySelector('#gallery-copy');
  return Object.fromEntries([...template.content.querySelectorAll('[data-key]')].map(el => [el.dataset.key, el.textContent.trim()]));
}

export function cardsHTML(characters, colors, copy) {
  return sortCharacters(characters).map(c => `<article class="character" data-id="${escape(c.id)}">
  <h2>${escape(c.name)}</h2>
  <div class="stills">
    <figure data-state="idle">${c.still('idle', { colors })}<figcaption>${escape(copy.idle)}</figcaption></figure>
    <figure data-state="rest">${c.still('rest', { colors })}<figcaption>${escape(copy.rest)}</figcaption></figure>
  </div>
  <button type="button" class="try" data-id="${escape(c.id)}">${escape(copy.try)}</button>
</article>`).join('\n');
}

export function demoConfig(win, id, size, text) {
  return {
    character: id,
    waitDays: false,
    text,
    notice: { characterHeight: size, restAfter: 4, leaveAfter: 0 },
    open: () => new Promise(resolve => win.setTimeout(() => resolve('signedUp'), 600)),
  };
}

export function startGallery(win, { characters, tracks = null }) {
  const doc = win.document;
  const list = doc.querySelector('[data-characters]');
  const copy = readCopy(doc);
  const noticeText = doc.querySelector('#notice-text').content.textContent.trim();
  const PolitePop = createPolitePop(win);
  let shown = characters;
  let size = 80;
  let latest = 0;
  let queue = Promise.resolve();
  const swap = fn => {
    const mine = ++latest;
    queue = queue.then(async () => {
      if (mine !== latest) return;
      await PolitePop.hide();
      if (mine === latest) await fn();
    });
    return queue;
  };

  const scheme = () => (doc.body.dataset.scheme === 'dark' ? 'dark' : 'light');
  const use = set => {
    shown = set;
    PolitePop.use({ characters: set });
    list.innerHTML = cardsHTML(set, COLORS[scheme()], copy);
  };
  const press = (group, value) => {
    doc.querySelectorAll(`[data-control="${group}"] button`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[group] === String(value))));
  };

  PolitePop.use({ characters });
  if (!list.querySelector('.character')) use(characters);

  if (tracks) {
    const select = doc.createElement('select');
    select.className = 'track';
    select.setAttribute('aria-label', 'Bake-off track');
    select.setAttribute('data-dev-only', '');
    for (const name of Object.keys(tracks)) select.append(new win.Option(name, name));
    select.addEventListener('change', () => swap(() => use(tracks[select.value])));
    doc.querySelector('.controls').append(select);
    use(tracks[select.value]);
  }

  doc.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.scheme) {
      const value = button.dataset.scheme;
      swap(() => {
        doc.body.dataset.scheme = value;
        press('scheme', value);
        use(shown);
      });
    } else if (button.dataset.size) {
      size = Number(button.dataset.size);
      doc.documentElement.style.setProperty('--still', `${size}px`);
      press('size', size);
    } else if (button.classList.contains('try')) {
      const id = button.dataset.id;
      swap(() => {
        PolitePop(demoConfig(win, id, size, noticeText));
        return PolitePop.show();
      });
    }
  });
  return PolitePop;
}
