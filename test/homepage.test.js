import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { makeWindow, ready, tick } from './helpers/dom.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = sitePath => existsSync(new URL(`..${sitePath}`, import.meta.url));
const STYLES = ['site/shared/site.css', 'site/home/page.css'];
const CAST = ['cat', 'dog', 'robin', 'hedgehog', 'slug', 'wave'];

test('every file the homepage styles load is in the repository', () => {
  const urls = STYLES.flatMap(path => [...read(path).matchAll(/url\(\s*['"]?(\/[^'")\s]+)/g)].map(match => match[1]));
  assert.ok(urls.length >= 2, 'the two font faces load files from this site');
  for (const url of urls) assert.ok(exists(url), `${url} is missing`);
});

const page = () => makeWindow({ html: read('index.html'), url: 'https://politepop.com/' }).document;
const sampleDoc = () => makeWindow({ html: read('site/home/sample.html'), url: 'https://politepop.com/site/home/sample.html' }).document;

const pngSize = sitePath => {
  const bytes = readFileSync(new URL(`..${sitePath}`, import.meta.url));
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
};

test('the homepage meets the search rules: one h1, a canonical address, structured data that says free, MIT and Web', () => {
  const doc = page();
  assert.equal(doc.querySelectorAll('h1').length, 1);
  assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://politepop.com/');
  const graph = [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(script => JSON.parse(script.textContent)['@graph'] || []);
  const types = graph.map(node => node['@type']);
  for (const type of ['SoftwareApplication', 'WebSite', 'Organization']) assert.ok(types.includes(type), `no ${type}`);
  const app = graph.find(node => node['@type'] === 'SoftwareApplication');
  assert.equal(app.offers.price, '0');
  assert.match(app.license, /mit/i);
  assert.equal(app.operatingSystem, 'Web');
  const description = doc.querySelector('meta[name="description"]').getAttribute('content');
  assert.equal(app.description, description, 'structured data repeats the page description');
  assert.ok(doc.title.length <= 60, `title is ${doc.title.length} characters`);
  assert.ok(description.length >= 120 && description.length <= 155, `description is ${description.length} characters`);
});

test('the page has no navigation bar: the logo sits alone at the top and links home', () => {
  const doc = page();
  assert.equal(doc.querySelector('.site-header, .site-nav'), null);
  const top = doc.querySelector('.masthead');
  assert.equal(top.querySelectorAll('a').length, 1);
  assert.equal(top.querySelector('a').getAttribute('href'), '/');
  assert.ok(top.querySelector('img[alt="Polite Pop"]'));
});

test('every image has its real width and height, and every image below the logo loads lazily', () => {
  const images = [...page().querySelectorAll('img')];
  assert.ok(images.length >= 1);
  for (const img of images) {
    const src = img.getAttribute('src');
    const size = pngSize(src);
    assert.equal(Number(img.getAttribute('width')), size.width, `${src} width`);
    assert.equal(Number(img.getAttribute('height')), size.height, `${src} height`);
    if (!img.closest('.masthead')) assert.equal(img.getAttribute('loading'), 'lazy', `${src} is not lazy`);
  }
});

test('every file the page itself loads is in the repository, the sample page included', () => {
  const doc = page();
  const urls = [
    ...[...doc.querySelectorAll('link[href]')].filter(link => /stylesheet|icon|preload/.test(link.rel)).map(link => link.getAttribute('href')),
    ...[...doc.querySelectorAll('img[src], script[src], iframe[src]')].map(node => node.getAttribute('src')),
    new URL(doc.querySelector('meta[property="og:image"]').content).pathname,
  ];
  assert.ok(urls.includes('/site/home/sample.html'));
  assert.ok(urls.length >= 8);
  for (const url of urls) assert.ok(exists(url), `${url} is missing`);
});

test('the font the page preloads is the one its styles use', () => {
  const preload = page().querySelector('link[rel="preload"][as="font"]');
  assert.equal(preload.hasAttribute('crossorigin'), true, 'a font preload without crossorigin downloads the font twice');
  assert.ok(read('site/shared/site.css').includes(`url('${preload.getAttribute('href')}')`), 'the preload matches no @font-face');
});

const KEY_NAME = /\b(?:(?:headline|sub|facts)\.\d|benefit\.\d\.|demo\.[a-z]+|providers\.[a-z]+|page\.(?:title|description))\b/;
const visibleText = doc => [doc.title, doc.querySelector('meta[name="description"]')?.content ?? '', doc.body.textContent, ...[...doc.querySelectorAll('template')].map(t => t.content.textContent)].join('\n');

test('no copy placeholder or bare copy key is left on the page or in the sample post', () => {
  for (const [name, doc] of [['index.html', page()], ['sample.html', sampleDoc()]]) {
    const text = visibleText(doc);
    assert.equal(text.match(/\[\[COPY:|\{\{|\[COPY:/)?.[0] ?? null, null, name);
    assert.equal(text.match(KEY_NAME)?.[0] ?? null, null, name);
  }
});

test('the page shows the headline and sub line David picked, then his three soft tags, with no headline switch', () => {
  const doc = page();
  assert.equal(doc.querySelectorAll('h1').length, 1);
  assert.equal(doc.querySelector('h1').textContent.trim(), 'Fill your newsletter with readers');
  assert.equal(doc.querySelector('.intro .sub').textContent.trim(), 'Your email list should only go to subscribers who love your writing.');
  assert.deepEqual([...doc.querySelectorAll('.intro .sub + ul.tags > li')].map(li => li.textContent.trim()), ['Free', 'MIT open source', 'No account needed']);
  assert.doesNotMatch(doc.querySelector('.intro').textContent, /Reshape and reuse/);
  assert.equal(doc.getElementById('headlines'), null);
});

test('the benefit headings, the facts and the footer use David\'s words, and the footer opens with the documentation', () => {
  const doc = page();
  assert.deepEqual([...doc.querySelectorAll('.benefits h2')].map(h => h.textContent.trim()), ['Build a list of active readers', 'Noticeable, but easy to ignore', 'Be welcoming on your blog']);
  assert.ok([...doc.querySelectorAll('.facts li')].some(li => li.textContent.trim() === "Doesn't hurt your search rankings"));
  const footer = doc.querySelector('.site-footer');
  assert.equal(footer.querySelector('p a').textContent.trim(), '@panphora');
  assert.equal(footer.querySelector('p a').getAttribute('href'), 'https://panphora.com');
  const first = footer.querySelector('nav a');
  assert.deepEqual([first.textContent.trim(), first.getAttribute('href')], ['Documentation', '/docs/']);
});

test('one red Free tag sits by the logo, with no preview switch to move it, and the GitHub corner links where the footer does', () => {
  const doc = page();
  const tags = [...doc.querySelectorAll('.free')];
  assert.equal(tags.length, 1);
  assert.equal(tags[0].textContent.trim(), 'Free');
  assert.ok(doc.querySelector('.masthead .brand-wrap > .free'));
  assert.equal(doc.querySelector('[data-free], [data-free-at], [data-free-tag]'), null);
  assert.equal(exists('/site/home/preview.js'), false, 'the preview switch is gone');
  assert.doesNotMatch(read('site/home/page.css'), /preview-switch|data-free/);
  const corner = doc.querySelector('a.github-corner');
  const footer = [...doc.querySelectorAll('.site-footer a')].find(link => link.textContent.trim() === 'GitHub');
  assert.equal(corner.getAttribute('href'), footer.getAttribute('href'));
  assert.ok(corner.getAttribute('aria-label'));
  assert.equal(corner.querySelector('svg').getAttribute('aria-hidden'), 'true');
});

test('with script off the sample post still reads in its frame, and every control that needs script is hidden', () => {
  const doc = page();
  assert.match(doc.querySelector('noscript').textContent, /\.demo-only\s*{\s*display:\s*none/);
  for (const selector of ['.cast', '.views', '.meter']) assert.ok(doc.querySelector(selector).classList.contains('demo-only'), `${selector} shows a dead control without script`);
  assert.equal(doc.querySelector('iframe.sample').closest('.demo-only'), null);
  const sample = sampleDoc();
  const post = sample.querySelector('[data-polite-content]');
  assert.equal(post.textContent.trim(), '', 'the sample post is filler bars, not words');
  assert.ok(post.querySelectorAll('.title .bar').length >= 2, 'tall bars stand in for the heading');
  assert.ok(post.querySelectorAll('.para').length >= 12, 'the sample post is long enough to take several scrolls to read');
  assert.ok(post.querySelector('svg.photo'), 'the picture stays');
  const sides = [...post.querySelectorAll('svg.photo.side-right, svg.photo.side-left')];
  assert.deepEqual(sides.map(svg => sample.defaultView.getComputedStyle(svg).float), ['right', 'left', 'right', 'left'], 'the smaller pictures alternate right and left');
  for (const svg of sides) assert.equal(svg.nextElementSibling.className, 'para', 'each sits beside a paragraph');
});

test('the character row offers every character in the release build and None, each with a name', () => {
  const integrity = JSON.parse(read('polite-pop-v2.0.0/integrity.json'));
  const built = Object.keys(integrity).map(file => /^characters\/([\w-]+)\.min\.js$/.exec(file)?.[1]).filter(Boolean).sort();
  const buttons = [...page().querySelectorAll('[data-character]')];
  const ids = buttons.map(button => button.dataset.character);
  assert.deepEqual(ids.filter(id => id !== 'none').sort(), built);
  assert.deepEqual(ids, [...CAST, 'none']);
  const name = id => buttons.find(button => button.dataset.character === id).querySelector('.cast-name').textContent.trim();
  for (const id of ids) assert.ok(name(id), id);
  assert.equal(name('wave'), 'Hand');
  assert.equal(name('none'), 'None');
  assert.equal(buttons.filter(button => button.getAttribute('aria-pressed') === 'true').length, 1);
});

const { mergeReading, judge, verdict, dialOffset } = await import('../site/home/meter.js');
const { loadLibrary } = await import('../site/home/load.js');
const { SAMPLE_COLORS, partsInView, secondsPerPart, createDwell, startDemo, VIEWS } = await import('../site/home/demo.js');
const { contrast } = await import('../src/core/colors.js');
const { createAttention } = await import('../src/core/attention.js');

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

test('reading done before a restart adds to the new reading, and a part read in either counts once', () => {
  const slices = [true, false, true];
  const reading = mergeReading({ engagedSeconds: 3, slices: [true, true], present: false, paused: true }, { seconds: 10, slices });
  assert.equal(reading.engagedSeconds, 13);
  assert.deepEqual(reading.slices.slice(0, 4), [true, true, true, false]);
  assert.equal(reading.paused, true);
  assert.equal(reading.present, false);
  assert.deepEqual(slices, [true, false, true], 'the carried reading is not changed');
});

test('the ask is earned exactly at the reading time line, polite only once the reader pauses, and the meter never runs past full', () => {
  const controls = { seconds: 30 };
  const short = judge({ engagedSeconds: 29.9, slices: [], paused: true }, controls);
  assert.equal(short.earned, false);
  const exact = judge({ engagedSeconds: 30, slices: [], paused: false }, controls);
  assert.deepEqual([exact.earned, exact.polite, verdict(exact, false)], [true, false, 'earned']);
  const paused = judge({ engagedSeconds: 45, slices: [], paused: true }, controls);
  assert.deepEqual([paused.polite, verdict(paused, false), verdict(paused, true)], [true, 'polite', 'asked']);
  assert.deepEqual(paused.parts.map(part => [part.id, part.value]), [['time', 30]], 'shows 30 of 30, never 45 of 30, and nothing about how far down');
  assert.equal(dialOffset(45, 30), '0.00');
  assert.equal(dialOffset(0, 30), '100.53');
});

test('the colors pass contrast: body text, small green text, button labels, the settings note and the sample notice', () => {
  const css = read('site/shared/site.css');
  const token = name => rgb(css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))[1]);
  const pairs = [
    ['ink', 'paper', 4.5],
    ['ink-soft', 'paper', 4.5],
    ['ink-soft', 'tint', 4.5],
    ['ink', 'tint', 4.5],
    ['green-ink', 'paper', 4.5],
    ['green-text', 'paper', 3],
  ];
  for (const [text, back, min] of pairs) assert.ok(contrast(token(text), token(back)) >= min, `--${text} on --${back}`);
  const { text, card, button, buttonText } = SAMPLE_COLORS;
  assert.ok(contrast(rgb(text), rgb(card)) >= 4.5, 'notice text');
  assert.ok(contrast(rgb(buttonText), rgb(button)) >= 4.5, 'notice button');
  for (const hex of Object.values(SAMPLE_COLORS).filter(value => value.startsWith('#'))) assert.ok(!/^#(?:FFFFFF|000000)$/i.test(hex), hex);
  const red = read('site/home/page.css').match(/--red:\s*(#[0-9A-Fa-f]{6})/)[1];
  assert.ok(contrast(token('paper'), rgb(red)) >= 4.5, 'the Free tag');
});

test('two requests for one bundle add one script tag, and a bundle that defines nothing fails', async () => {
  const win = makeWindow();
  await ready(win);
  const first = loadLibrary(win, '/dist/v2/polite-pop.min.js');
  assert.equal(loadLibrary(win, '/dist/v2/polite-pop.min.js'), first);
  const scripts = win.document.querySelectorAll('script[src]');
  assert.equal(scripts.length, 1);
  const fake = () => {};
  win.PolitePop = fake;
  scripts[0].dispatchEvent(new win.Event('load'));
  assert.equal(await first, fake);
  delete win.PolitePop;
  const empty = loadLibrary(win, '/dist/v2/polite-pop.cat.min.js');
  win.document.querySelectorAll('script[src]')[1].dispatchEvent(new win.Event('load'));
  await assert.rejects(empty, /did not define PolitePop/);
});

test('the meter parts follow the library: the same parts count as in view, after the same reading time', () => {
  let now = 0;
  const env = { now: () => now, visible: () => true, viewport: () => ({ top: 0, height: 500 }), content: () => ({ top: 0, height: 5000 }), busy: () => false };
  const engine = createAttention(env);
  const need = secondsPerPart(5000, 500);
  engine.input('scroll');
  let countedAt = null;
  for (let step = 1; step <= 40; step++) {
    now = step * 250;
    engine.input('move');
    const state = engine.tick();
    if (state.slices[0] && countedAt === null) countedAt = state.engagedSeconds;
  }
  assert.ok(countedAt !== null, 'the library counted the first part');
  assert.ok(Math.abs(countedAt - need) <= 0.25, `library counted after ${countedAt} s of reading, the meter expects ${need} s`);
  assert.deepEqual(engine.state().slices, partsInView({ top: 0, height: 5000 }, 500));
  assert.deepEqual(partsInView({ top: -500, height: 1000 }, 500), [false, false, false, false, false, true, true, true, true, true]);
});

test('a part fills with the reading time it earned, and shows full only once the library counts it', () => {
  const dwell = createDwell();
  const need = secondsPerPart(1000, 500);
  const none = new Array(10).fill(false);
  dwell.add(partsInView({ top: 0, height: 1000 }, 500), 2);
  const fills = dwell.fills(need, none);
  assert.ok(fills.slice(5).every(fill => fill === 0), `a screen with no reading time filled to ${fills.slice(5)}`);
  assert.ok(fills.slice(0, 5).every(fill => fill === 0.9), 'a part the reader stayed on waits just short of full for the library');
  const counted = dwell.fills(need, [true, ...none.slice(1)]);
  assert.equal(counted[0], 1);
  dwell.reset();
  assert.ok(dwell.fills(need, none).every(fill => fill === 0));
});

const { createPolitePop } = await import('../src/index.js');

const stub = (doc, mounted) => CAST.map(id => ({
  id,
  name: id,
  api: 1,
  seat: 'on-top',
  still: () => '<svg></svg>',
  mount(host) {
    mounted.push(id);
    host.append(host.ownerDocument.createElement('i'));
    return { play: async () => {}, destroy() {} };
  },
}));

async function until(check, ms = 4000) {
  const end = Date.now() + ms;
  while (!check()) {
    if (Date.now() > end) throw new Error('timed out waiting');
    await tick(20);
  }
}

const demos = new Set();
afterEach(async () => {
  for (const demo of demos) {
    demo.core?.destroy();
    await tick(10);
    demo.win.close();
    demo.frame.close();
  }
  demos.clear();
});

async function homepage({ fails = false } = {}) {
  const win = makeWindow({ html: read('index.html'), url: 'https://politepop.com/' });
  const frame = makeWindow({ html: read('site/home/sample.html'), url: 'https://politepop.com/site/home/sample.html' });
  await Promise.all([ready(win), ready(frame)]);
  const starts = { count: 0 };
  const errors = [];
  const mounted = [];
  const sent = [];
  frame.fetch = (...args) => sent.push(['fetch', ...args]);
  frame.scrollTo = () => {};
  win.fetch = (...args) => sent.push(['fetch', ...args]);
  let core = null;
  const load = async (w, src) => {
    if (fails) throw new Error('offline');
    assert.equal(w, frame, 'the library loads into the sample page');
    assert.match(src, /polite-pop\.min\.js$/);
    core = createPolitePop(w);
    core.on('error', detail => errors.push(detail.message));
    core.use({ characters: stub(w.document, mounted) });
    return Object.assign(config => {
      starts.count++;
      return core(config);
    }, core);
  };
  const demo = startDemo(win, { load, frame, step: 30 });
  await demo.ready;
  const doc = win.document;
  const root = doc.getElementById('demo');
  const view = {
    win, frame, doc, root, demo, starts, errors, mounted, sent,
    get core() { return core; },
    value: name => Number(root.querySelector(`[data-out="${name}"]`).textContent),
    done: name => Number(root.querySelector(`[data-progress="${name}"]`).getAttribute('aria-valuenow')),
    fill: name => Number(root.querySelector(`[data-progress="${name}"]`).style.getPropertyValue('--progress')),
    on: name => root.querySelector(`[data-gauge="${name}"]`).hasAttribute('data-on'),
    move: () => root.dispatchEvent(new win.Event('pointermove', { bubbles: true })),
    slide(name, value) {
      const input = root.querySelector(`[data-control="${name}"]`);
      input.value = String(value);
      input.dispatchEvent(new win.Event('input', { bubbles: true }));
    },
    notice: () => frame.document.querySelector('polite-pop'),
    reset: () => root.querySelector('[data-reset]'),
  };
  demos.add(view);
  return view;
}

test('no reading runs until the visitor reaches the demo, then the meter counts the reading in the sample page', async () => {
  const page = await homepage();
  await tick(400);
  assert.equal(page.starts.count, 0, 'nothing counts while the visitor reads the headline');
  page.root.dispatchEvent(new page.win.Event('pointerover', { bubbles: true }));
  assert.equal(page.starts.count, 1);
  page.move();
  await until(() => page.core.state()?.asks.main?.parts[0]?.value > 0);
  await until(() => page.done('time') >= 1, 5000);
  assert.equal(page.on('recent'), true);
  await until(() => page.demo.state().reading.engagedSeconds % 1 >= 0.5, 3000);
  const seconds = page.demo.state().reading.engagedSeconds;
  assert.ok(Math.abs(page.fill('time') - seconds / 14) < 0.005, `the time bar is ${page.fill('time')} full after ${seconds} s: it should rise with every tick, not jump each whole second`);
});

test('the meter shows the seconds read out of what the slider asks for, as "0 / 14 s", with a bar under it that fills as the visitor reads', async () => {
  const page = await homepage();
  const bar = page.root.querySelector('[data-progress="time"]');
  const num = () => bar.previousElementSibling.textContent.replace(/\s+/g, ' ').trim();
  assert.equal(num(), '0 / 14 s');
  assert.equal(page.fill('time'), 0);
  page.slide('seconds', 45);
  assert.equal(num(), '0 / 45 s');
  assert.equal(bar.getAttribute('role'), 'progressbar');
  assert.ok(page.doc.getElementById(bar.getAttribute('aria-labelledby')).textContent.trim(), 'the bar has a name');
  assert.equal(bar.getAttribute('aria-valuemax'), '45');
  page.demo.begin();
  page.move();
  await until(() => page.done('time') >= 1, 5000);
  assert.ok(page.fill('time') > 0 && page.fill('time') <= 1);
  await until(() => Number(num().split(' ')[0]) >= 1, 5000);
  assert.match(num(), /^\d+ \/ 45 s$/);
});

test('Skip fills the reading time to the slider goal, fills every page line, and shows the notice at once', async () => {
  const page = await homepage();
  page.slide('seconds', 45);
  page.root.querySelector('[data-skip]').click();
  await until(() => page.notice() && page.demo.state().asked, 5000);
  assert.ok(page.demo.state().reading.engagedSeconds >= 45, 'reading time reaches the goal');
  assert.equal(page.fill('time'), 1);
  assert.ok(page.demo.state().fills.every(fill => fill === 1), 'every page line is full');
});

test('moving a slider re-judges at once and never restarts the reading', async () => {
  const page = await homepage();
  page.demo.begin();
  await tick(600);
  page.slide('seconds', 45);
  assert.equal(page.value('time-required'), 45);
  await tick(300);
  assert.equal(page.starts.count, 1);
  assert.equal(page.core.state().asks.main.parts[0].required, 45);
});

test('the peek switch takes effect at once: mid-read it keeps the reading, and an open notice comes back as a peek', async () => {
  const page = await homepage();
  page.demo.begin();
  page.move();
  await until(() => page.done('time') >= 1, 5000);
  const toggle = page.doc.querySelector('[data-control="peek"]');
  const flip = on => {
    toggle.checked = on;
    toggle.dispatchEvent(new page.win.Event('change', { bubbles: true }));
  };
  flip(true);
  await until(() => page.starts.count === 2);
  assert.ok(page.done('time') >= 1, 'the reading carries over');
  page.doc.querySelector('[data-character="cat"]').click();
  await until(() => page.notice() && page.demo.state().asked);
  assert.ok(page.notice().hasAttribute('data-peek'));
  flip(false);
  await until(() => page.notice() && !page.notice().hasAttribute('data-peek') && page.demo.state().asked);
  assert.equal(page.reset().hasAttribute('data-on'), false, 'changing the switch does not start the countdown');
});

test('picking a character shows the notice with that character inside the sample page, never on the homepage itself', async () => {
  const page = await homepage();
  page.doc.querySelector('[data-character="hedgehog"]').click();
  await until(() => page.notice() && page.demo.state().asked);
  assert.equal(page.doc.querySelector('polite-pop'), null);
  assert.deepEqual(page.mounted, ['hedgehog']);
  assert.equal(page.doc.querySelector('[data-character="hedgehog"]').getAttribute('aria-pressed'), 'true');
  assert.equal(page.doc.querySelector('[data-character="cat"]').getAttribute('aria-pressed'), 'false');
  assert.equal(page.on('recent'), false, 'the meter says it asked');
  page.doc.querySelector('[data-character="slug"]').click();
  await until(() => page.mounted.at(-1) === 'slug' && page.demo.state().asked);
  assert.equal(page.reset().hasAttribute('data-on'), false, 'swapping characters does not start the countdown');
  assert.equal(page.frame.document.querySelectorAll('polite-pop').length, 1);
  assert.deepEqual(page.errors, []);
});

test('closing the notice counts down 3, 2, 1 and then starts over from nothing by itself', async () => {
  const page = await homepage();
  const template = page.doc.getElementById('demo-copy').content.querySelector('[data-copy="reset"]').textContent;
  assert.match(template, /\{n\}/);
  page.doc.querySelector('[data-character="robin"]').click();
  await until(() => page.notice() && page.demo.state().asked);
  const starts = page.starts.count;
  page.frame.scrollTo = (x, y) => { page.scrolled = [x, y]; };
  page.notice().shadowRoot.querySelector('.close').click();
  const said = [];
  await until(() => {
    const text = page.reset().textContent;
    if (text && !said.includes(text)) said.push(text);
    return page.starts.count > starts;
  });
  assert.deepEqual(said, [3, 2, 1].map(n => template.replace('{n}', String(n))));
  assert.equal(page.reset().hasAttribute('data-on'), false);
  assert.equal(page.reset().textContent, '');
  assert.deepEqual(page.scrolled, [0, 0], 'the sample post goes back to its top');
  assert.equal(page.demo.state().asked, false);
  assert.equal(page.on('recent'), true);
  assert.equal(page.done('time'), 0);
  assert.equal(page.fill('time'), 0);
  assert.equal(page.notice(), null);
});

test('saying yes opens the real signup form with a demo provider that sends nothing, and the demo starts over only after the visitor closes it', async () => {
  const page = await homepage();
  page.doc.querySelector('[data-character="dog"]').click();
  await until(() => page.notice() && page.demo.state().asked);
  const starts = page.starts.count;
  const root = page.notice().shadowRoot;
  root.querySelector('.yes').click();
  await until(() => root.querySelector('form.signup'));
  root.querySelector('input[type="email"]').value = 'reader@example.com';
  root.querySelector('form.signup').dispatchEvent(new page.frame.Event('submit', { cancelable: true }));
  await until(() => root.querySelector('.status.thanks'));
  assert.match(root.querySelector('.status').textContent, /demo/i);
  await tick(300);
  assert.equal(page.reset().hasAttribute('data-on'), false, 'no countdown while the form is open');
  assert.ok(page.notice(), 'the form stays until the visitor closes it');
  root.querySelector('.close').click();
  await until(() => page.reset().hasAttribute('data-on'));
  await until(() => page.starts.count > starts);
  assert.deepEqual(page.sent, []);
  assert.equal(page.frame.localStorage.length, 0, 'the demo wrote to the visitor storage');
  assert.equal(page.win.localStorage.length, 0);
});

test('None shows the plain notice with no character', async () => {
  const page = await homepage();
  page.doc.querySelector('[data-character="none"]').click();
  await until(() => page.notice() && page.demo.state().asked);
  assert.deepEqual(page.mounted, []);
  assert.equal(page.notice().hasAttribute('data-seat'), false);
  assert.equal(page.doc.querySelector('[data-character="none"]').getAttribute('aria-pressed'), 'true');
});

test('the notice style switch shows the countertop look and back, without starting the countdown', async () => {
  const page = await homepage();
  page.doc.querySelector('[data-character="cat"]').click();
  await until(() => page.notice() && page.demo.state().asked);
  assert.equal(page.notice().dataset.style, 'card');
  page.doc.querySelector('[data-look="storybook"]').click();
  await until(() => page.notice()?.dataset.style === 'storybook' && page.demo.state().asked);
  assert.equal(page.doc.querySelector('[data-look="storybook"]').getAttribute('aria-pressed'), 'true');
  assert.equal(page.doc.querySelector('[data-look="card"]').getAttribute('aria-pressed'), 'false');
  page.doc.querySelector('[data-look="card"]').click();
  await until(() => page.notice()?.dataset.style === 'card' && page.demo.state().asked);
  assert.equal(page.reset().hasAttribute('data-on'), false);
});

test('Extra polite on phones turns to the phone view, peeks there with "Hello!" while on, and shows the notice in full once off', async () => {
  const page = await homepage();
  const toggle = page.doc.querySelector('[data-control="phone-peek"]');
  const flip = on => {
    toggle.checked = on;
    toggle.dispatchEvent(new page.win.Event('change', { bubbles: true }));
  };
  assert.equal(toggle.checked, true, 'on by default');
  assert.equal(page.demo.state().view, 'desktop');
  flip(true);
  assert.equal(page.demo.state().view, 'phone', 'the switch shows its effect in the phone view');
  Object.defineProperty(page.frame, 'innerWidth', { configurable: true, value: VIEWS.phone.width });
  page.doc.querySelector('[data-character="cat"]').click();
  await until(() => page.notice() && page.demo.state().asked);
  assert.ok(page.notice().hasAttribute('data-phone'));
  assert.ok(page.notice().hasAttribute('data-peek'));
  assert.equal(page.notice().shadowRoot.querySelector('.peek').textContent, 'Hello!');
  assert.ok(page.notice().shadowRoot.querySelector('.hello .leave'), 'the phone peek has its own close button');
  flip(false);
  await until(() => page.notice() && !page.notice().hasAttribute('data-peek') && page.demo.state().asked);
  assert.equal(page.notice().shadowRoot.querySelector('.close'), null, 'no close button on a phone');
  assert.equal(page.reset().hasAttribute('data-on'), false);
});

function stubPost(page, { top = 0, height = 4000, screen = 800 } = {}) {
  const post = { top };
  page.frame.document.querySelector('[data-polite-content]').getBoundingClientRect = () => ({ top: post.top, height, bottom: post.top + height, left: 0, right: 600, width: 600 });
  Object.defineProperty(page.frame, 'innerHeight', { value: screen, configurable: true });
  post.scrollTo = y => {
    post.top = top - y;
    page.frame.document.dispatchEvent(new page.frame.Event('scroll'));
  };
  return post;
}

test('flinging past parts of the sample post fills none of them, and the part the visitor stops on fills once the stop counts', async () => {
  const page = await homepage();
  const post = stubPost(page);
  page.demo.begin();
  for (let y = 900; y < 4100; y += 900) {
    post.scrollTo(Math.min(3200, y));
    await tick(150);
  }
  assert.equal(page.demo.state().reading.engagedSeconds, 0, 'flinging earned reading time');
  assert.ok(page.root.querySelector('[data-gauge="reading"]').hasAttribute('data-skim'), 'the reading lamp turns red while flinging');
  assert.ok(page.demo.state().fills.every(fill => fill === 0), `flinging filled ${page.demo.state().fills}`);
  await until(() => page.demo.state().reading.engagedSeconds > 0, 4000);
  const fills = page.demo.state().fills;
  assert.ok(fills.slice(0, 8).every(fill => fill === 0), `a part flung past filled: ${fills}`);
  assert.ok(fills[8] > 0 && fills[9] > 0, `the parts on screen at the stop did not fill: ${fills}`);
});

test('a fast reader scrolling a screen a second earns reading time the whole time it scrolls, and the page icon fills the part on screen', async () => {
  const page = await homepage();
  const post = stubPost(page, { height: 8000 });
  page.demo.begin();
  for (let y = 100; y <= 2000; y += 100) {
    post.scrollTo(y);
    await tick(125);
  }
  const seconds = page.demo.state().reading.engagedSeconds;
  assert.ok(seconds >= 1.5, `two and a half seconds of scrolling at a screen a second earned only ${seconds} s`);
  const fills = page.demo.state().fills;
  assert.ok(fills[2] > 0, `the part on screen for the last second has not started to fill: ${fills}`);
  assert.ok(fills.slice(4).every(fill => fill === 0), `a part never on screen filled: ${fills}`);
});

test('scrolling slowly through the whole sample post fills the time bar as it scrolls and every line of the page icon, then asks once the scroll settles', async () => {
  const page = await homepage();
  const post = stubPost(page, { top: 200, height: 2000 });
  page.slide('seconds', 5);
  page.demo.begin();
  const bars = [];
  for (let y = 40; y <= 1400; y += 40) {
    post.scrollTo(y);
    await tick(125);
    bars.push(page.fill('time'));
  }
  const stalls = bars.map((fill, i) => (i >= 8 && fill <= bars[i - 4] ? i : -1)).filter(i => i >= 0);
  assert.deepEqual(stalls, [], `the time bar stood still for half a second while the visitor scrolled: ${bars}`);
  assert.ok(bars.at(-1) > 0.6, `the bar reached only ${bars.at(-1)} after more than four seconds of slow scrolling`);
  await until(() => page.demo.state().asked, 5000);
  assert.deepEqual(page.demo.state().fills, new Array(10).fill(1), 'every part the visitor scrolled past at reading pace is read');
  assert.deepEqual([...page.root.querySelector('[data-parts]').children].map(line => line.hasAttribute('data-read')), new Array(10).fill(true), 'every line of the page icon shows read');
  assert.equal(page.fill('time'), 1);
});

test('the phone switch gives the sample page a phone-sized screen and shows an open notice again in it', async () => {
  const page = await homepage();
  const iframe = page.doc.querySelector('iframe.sample');
  assert.equal(iframe.style.width, `${VIEWS.desktop.width}px`);
  page.doc.querySelector('[data-character="cat"]').click();
  await until(() => page.notice() && page.demo.state().asked);
  const starts = page.starts.count;
  page.doc.querySelector('[data-view="phone"]').click();
  assert.equal(page.doc.querySelector('.device').dataset.device, 'phone');
  assert.equal(iframe.style.width, `${VIEWS.phone.width}px`);
  assert.ok(VIEWS.phone.width < 640, 'below the library phone width');
  assert.equal(page.doc.querySelector('[data-view="phone"]').getAttribute('aria-pressed'), 'true');
  assert.equal(page.doc.querySelector('[data-view="desktop"]').getAttribute('aria-pressed'), 'false');
  await until(() => page.starts.count > starts && page.demo.state().asked);
  assert.equal(page.reset().hasAttribute('data-on'), false);
});

test('when the library cannot load, the controls that need it hide and the sample post stays', async () => {
  const page = await homepage({ fails: true });
  assert.equal(page.root.hasAttribute('data-failed'), true);
});
