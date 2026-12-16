import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cardsHTML, sortCharacters, startGallery, DARK } from '../site/characters/gallery.js';
import { buildGallery } from '../scripts/build-gallery.mjs';
import { character, STILL_COLORS } from '../src/characters/rig.js';
import dot from './fixtures/characters/dot.js';
import { makeWindow, tick } from './helpers/dom.js';

const PAGE = readFileSync(new URL('../characters/index.html', import.meta.url), 'utf8');
const COPY = { idle: 'Waiting', rest: 'Resting', try: 'Show it' };
const blob = character({
  id: 'cat',
  name: 'Cat <b>',
  box: { width: 20, height: 20, ground: 20 },
  draw: (f, colors) => `<rect x="2" y="${(4 + 6 * f.rest).toFixed(1)}" width="16" height="10" fill="${colors.text}"/>`,
});

test('cards list the cat first, show idle and rest stills, and escape names', () => {
  const html = cardsHTML([dot, blob], STILL_COLORS, COPY);
  assert.ok(html.indexOf('data-id="cat"') < html.indexOf('data-id="dot"'), 'the Setup default leads the gallery');
  assert.equal((html.match(/<figure data-state="(idle|rest)">/g) || []).length, 4);
  assert.match(html, /Cat &lt;b&gt;/);
  assert.doesNotMatch(html, /\sstyle\s*=/);
  const shipped = sortCharacters(['aardvark', 'slug', 'hedgehog', 'robin', 'dog', 'cat'].map(id => ({ id })));
  assert.deepEqual(shipped.map(c => c.id), ['cat', 'dog', 'robin', 'hedgehog', 'slug', 'aardvark'], 'the five shipped animals lead, in their set order');
});

test('buildGallery writes stills between the markers, the same way every time, and refuses a page without markers', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pp-gallery-'));
  try {
    const page = join(dir, 'index.html');
    writeFileSync(page, PAGE);
    assert.deepEqual(await buildGallery(page, 'test/fixtures/characters'), ['dot']);
    const once = readFileSync(page, 'utf8');
    assert.match(once, /<!-- characters:start -->\n<article class="character" data-id="dot">[\s\S]*<\/article>\n<!-- characters:end -->/);
    assert.match(once, /<figcaption>\[COPY:still-idle\]<\/figcaption>/, 'captions come from the page copy, not the script');
    await buildGallery(page, 'test/fixtures/characters');
    assert.equal(readFileSync(page, 'utf8'), once, 'running it again changes nothing');
    writeFileSync(page, '<html><body></body></html>');
    await assert.rejects(buildGallery(page, 'test/fixtures/characters'), /markers/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the gallery shows each character on the real notice, one at a time, and the dark switch redraws the stills', async () => {
  const win = makeWindow({ html: PAGE });
  const PolitePop = startGallery(win, { characters: [dot, blob] });
  const doc = win.document;
  assert.equal(doc.querySelectorAll('.character').length, 2, 'an empty page renders its cards');
  doc.querySelector('.try[data-id="dot"]').click();
  await tick(30);
  assert.equal(doc.querySelectorAll('polite-pop').length, 1);
  assert.match(doc.querySelector('polite-pop').shadowRoot.querySelector('.figure').innerHTML, /aria-label="Dot"/);
  assert.match(doc.querySelector('polite-pop').shadowRoot.textContent, /\[COPY:demo-notice-text\]/);
  doc.querySelector('.try[data-id="cat"]').click();
  await tick(60);
  assert.equal(doc.querySelectorAll('polite-pop').length, 1, 'a second try replaces the first notice');
  assert.match(doc.querySelector('polite-pop').shadowRoot.querySelector('.figure').innerHTML, /aria-label="Cat &lt;b&gt;"/);
  doc.querySelector('button[data-scheme="dark"]').click();
  await tick(30);
  assert.equal(doc.body.dataset.scheme, 'dark');
  assert.equal(doc.querySelectorAll('polite-pop').length, 0, 'switching the page hides the notice');
  assert.match(doc.querySelector('.character[data-id="cat"] [data-state="idle"]').innerHTML, new RegExp(`fill="${DARK.text}"`));
  assert.equal(doc.querySelector('button[data-scheme="dark"]').getAttribute('aria-pressed'), 'true');
  doc.querySelector('button[data-size="88"]').click();
  assert.equal(doc.documentElement.style.getPropertyValue('--still'), '88px');
  PolitePop.destroy();
});

test('quick clicks on two characters end with one notice, showing the last one clicked', async () => {
  const win = makeWindow({ html: PAGE, reducedMotion: false });
  const PolitePop = startGallery(win, { characters: [dot, blob] });
  const doc = win.document;
  doc.querySelector('.try[data-id="dot"]').click();
  await tick(1200);
  doc.querySelector('.try[data-id="cat"]').click();
  await tick(100);
  doc.querySelector('.try[data-id="dot"]').click();
  for (let i = 0; i < 30; i += 1) {
    await tick(100);
    assert.ok(doc.querySelectorAll('polite-pop').length <= 1, 'never two notices at once');
  }
  assert.equal(doc.querySelectorAll('polite-pop').length, 1);
  assert.match(doc.querySelector('polite-pop').shadowRoot.querySelector('.figure').innerHTML, /aria-label="Dot"/);
  PolitePop.destroy();
});

test('bake-off tracks: a track switch swaps the whole set', async () => {
  const win = makeWindow({ html: PAGE });
  const PolitePop = startGallery(win, { characters: [], tracks: { one: [dot], two: [blob] } });
  const doc = win.document;
  const select = doc.querySelector('select.track');
  assert.deepEqual([...doc.querySelectorAll('.character')].map(el => el.dataset.id), ['dot']);
  select.value = 'two';
  select.dispatchEvent(new win.Event('change'));
  await tick(10);
  assert.deepEqual([...doc.querySelectorAll('.character')].map(el => el.dataset.id), ['cat']);
  PolitePop.destroy();
});

test('site pages load the animals from the built characters/<id>.min.js, never from their source modules, whose JSON imports Safari before 17.2 cannot load', () => {
  const site = new URL('../site/', import.meta.url);
  const offenders = readdirSync(site, { recursive: true }).filter(file => file.endsWith('.js') && /src\/characters\/\$\{/.test(readFileSync(new URL(file, site), 'utf8')));
  assert.deepEqual(offenders, []);
});
