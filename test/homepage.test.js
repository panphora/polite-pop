import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { makeWindow, ready, tick } from './helpers/dom.js';

const COPY_PASTED = true;

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = sitePath => existsSync(new URL(`..${sitePath}`, import.meta.url));
const STYLES = ['site/shared/site.css', 'website-assets/css/home.css'];

test('every file the homepage styles load is in the repository', () => {
  const urls = STYLES.flatMap(path => [...read(path).matchAll(/url\(\s*['"]?(\/[^'")\s]+)/g)].map(match => match[1]));
  assert.ok(urls.length >= 2, 'the two font faces load files from this site');
  for (const url of urls) assert.ok(exists(url), `${url} is missing`);
});

const page = () => makeWindow({ html: read('index.html'), url: 'https://politepop.com/' }).document;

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
  if (!COPY_PASTED) return;
  assert.ok(doc.title.length <= 60, `title is ${doc.title.length} characters`);
  assert.ok(description.length >= 120 && description.length <= 155, `description is ${description.length} characters`);
});

test('every image has its real width and height, and every image below the header loads lazily', () => {
  const images = [...page().querySelectorAll('img')];
  assert.ok(images.length >= 3);
  for (const img of images) {
    const src = img.getAttribute('src');
    const size = pngSize(src);
    assert.equal(Number(img.getAttribute('width')), size.width, `${src} width`);
    assert.equal(Number(img.getAttribute('height')), size.height, `${src} height`);
    if (!img.closest('.site-header')) assert.equal(img.getAttribute('loading'), 'lazy', `${src} is not lazy`);
  }
});

test('with script off the whole article reads, and the meter that needs script is hidden', () => {
  const doc = page();
  const article = doc.querySelector('[data-polite-content]');
  const ways = article.querySelectorAll('section');
  assert.ok(ways.length >= 10, `${ways.length} ways`);
  for (const way of ways) {
    assert.ok(way.querySelector('h3')?.textContent.trim(), `${way.id} has no heading`);
    assert.ok(way.querySelector('p')?.textContent.trim(), `${way.id} has no text`);
  }
  const hidden = doc.querySelector('noscript').textContent;
  assert.match(hidden, /\.demo-only\s*{\s*display:\s*none/);
  for (const part of [doc.getElementById('instrument'), doc.querySelector('[data-character]').parentElement]) {
    assert.ok(part.classList.contains('demo-only'), `${part.className} shows a dead control without script`);
  }
});

test('every file the page itself loads is in the repository', () => {
  const doc = page();
  const urls = [
    ...[...doc.querySelectorAll('link[href]')].filter(link => /stylesheet|icon|preload/.test(link.rel)).map(link => link.getAttribute('href')),
    ...[...doc.querySelectorAll('img[src], script[src]')].map(node => node.getAttribute('src')),
    new URL(doc.querySelector('meta[property="og:image"]').content).pathname,
  ];
  assert.ok(urls.length >= 10);
  for (const url of urls) assert.ok(exists(url), `${url} is missing`);
});

test('the font the page preloads is the one its styles use', () => {
  const preload = page().querySelector('link[rel="preload"][as="font"]');
  assert.equal(preload.hasAttribute('crossorigin'), true, 'a font preload without crossorigin downloads the font twice');
  assert.ok(read('site/shared/site.css').includes(`url('${preload.getAttribute('href')}')`), 'the preload matches no @font-face');
});

test('no copy placeholder is left on the page', { skip: !COPY_PASTED && 'the copy is pasted in step 6' }, () => {
  const html = read('index.html');
  assert.equal(html.match(/\[COPY:[a-z0-9-]+\]/)?.[0] ?? null, null);
});

const { mergeReading, judge, verdict, dialOffset } = await import('../site/home/meter.js');
const { loadLibrary } = await import('../site/home/load.js');
const { DEMO } = await import('../site/home/demo-config.js');
const { contrast } = await import('../src/core/colors.js');

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

test('reading done before a restart adds to the new reading, and a part read in either counts once', () => {
  const slices = [true, false, true];
  const reading = mergeReading({ engagedSeconds: 3, slices: [true, true], present: false, paused: true }, { seconds: 10, slices });
  assert.equal(reading.engagedSeconds, 13);
  assert.equal(reading.readPct, 30);
  assert.equal(reading.paused, true);
  assert.equal(reading.present, false);
  assert.deepEqual(slices, [true, false, true], 'the carried reading is not changed');
});

test('the ask is earned exactly at both lines, polite only once the reader pauses, and the dial never runs past full', () => {
  const controls = { seconds: 12, read: 40 };
  const short = judge({ engagedSeconds: 11.9, readPct: 40, paused: true }, controls);
  assert.equal(short.earned, false);
  const exact = judge({ engagedSeconds: 12, readPct: 40, paused: false }, controls);
  assert.deepEqual([exact.earned, exact.polite, verdict(exact, false)], [true, false, 'earned']);
  const paused = judge({ engagedSeconds: 30, readPct: 90, paused: true }, controls);
  assert.deepEqual([paused.polite, verdict(paused, false), verdict(paused, true)], [true, 'polite', 'asked']);
  assert.deepEqual(paused.parts.map(part => part.value), [12, 40], 'shows 12 of 12, never 30 of 12');
  assert.equal(dialOffset(30, 12), '0.00');
  assert.equal(dialOffset(0, 12), '100.53');
});

test('the colors pass contrast: body text, small green text, button labels and the demo notice', () => {
  const css = read('site/shared/site.css');
  const token = name => rgb(css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))[1]);
  const pairs = [
    ['ink', 'paper', 4.5],
    ['ink-soft', 'paper', 4.5],
    ['green-ink', 'paper', 4.5],
    ['green-ink', 'green-tint', 4.5],
    ['green-text', 'paper', 3],
  ];
  for (const [text, back, min] of pairs) assert.ok(contrast(token(text), token(back)) >= min, `--${text} on --${back}`);
  const { text, page: pageColor, card, button, buttonText } = DEMO.colors;
  assert.ok(contrast(rgb(text), rgb(card)) >= 4.5, 'notice text');
  assert.ok(contrast(rgb(buttonText), rgb(button)) >= 4.5, 'notice button');
  assert.ok(contrast(rgb(text), rgb(pageColor)) >= 4.5, 'notice form field');
});

test('two requests for one bundle add one script tag, and a bundle that defines nothing fails', async () => {
  const win = makeWindow();
  await ready(win);
  const first = loadLibrary(win, '/dist/v2/polite-pop.min.js');
  assert.equal(loadLibrary(win, '/dist/v2/polite-pop.min.js'), first);
  const scripts = win.document.querySelectorAll('script[src]');
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].async, true);
  const fake = () => {};
  win.PolitePop = fake;
  scripts[0].dispatchEvent(new win.Event('load'));
  assert.equal(await first, fake);
  delete win.PolitePop;
  const empty = loadLibrary(win, '/dist/v2/polite-pop.cat.min.js');
  win.document.querySelectorAll('script[src]')[1].dispatchEvent(new win.Event('load'));
  await assert.rejects(empty, /did not define PolitePop/);
});

const { createPolitePop } = await import('../src/index.js');
const { startHome } = await import('../site/home/home.js');

async function until(check, ms = 3000) {
  const end = Date.now() + ms;
  while (!check()) {
    if (Date.now() > end) throw new Error('timed out waiting');
    await tick(20);
  }
}

const pages = new Set();
afterEach(async () => {
  for (const page of pages) {
    for (const instance of page.bundles.values()) instance.destroy();
    await tick(10);
    page.win.close();
  }
  pages.clear();
});

async function homepage({ width = 1280, fails = false } = {}) {
  const win = makeWindow({ html: read('index.html'), url: 'https://politepop.com/', width });
  await ready(win);
  const starts = { count: 0 };
  const errors = [];
  const bundles = new Map();
  const load = async (w, src) => {
    if (fails) throw new Error('offline');
    if (!bundles.has(src)) {
      const core = createPolitePop(w);
      core.on('error', detail => errors.push(detail.message));
      bundles.set(src, Object.assign(config => {
        starts.count++;
        return core(config);
      }, core));
    }
    return bundles.get(src);
  };
  const home = startHome(win, { load });
  await home.ready;
  const doc = win.document;
  const meter = doc.getElementById('instrument');
  const page = {
    win,
    doc,
    meter,
    starts,
    errors,
    bundles,
    PolitePop: [...bundles.values()][0],
    value: name => Number(meter.querySelector(`[data-out="${name}"]`).textContent),
    tagged: name => meter.querySelector(`[data-tag="${name}"]`).hasAttribute('data-on'),
    slide(name, value) {
      const input = meter.querySelector(`[data-control="${name}"]`);
      input.value = String(value);
      input.dispatchEvent(new win.Event('input', { bubbles: true }));
    },
    click: selector => doc.querySelector(selector).click(),
    notice: () => doc.querySelector('polite-pop'),
    asked: () => meter.querySelector('.verdict').dataset.state === 'asked',
  };
  pages.add(page);
  return page;
}

test('moving a slider re-judges and re-tags at once and never restarts the reading', async () => {
  const page = await homepage();
  await tick(1300);
  const before = page.PolitePop.state().asks.main.parts[0].value;
  assert.ok(before > 0, 'the reading has started');
  page.slide('seconds', 29);
  assert.equal(page.value('time-required'), 29);
  assert.equal(page.tagged('seconds'), false);
  page.slide('seconds', 30);
  assert.equal(page.tagged('seconds'), true);
  page.slide('read', 60);
  assert.equal(page.tagged('read'), false);
  page.slide('read', 70);
  assert.equal(page.tagged('read'), true);
  await tick(300);
  assert.equal(page.starts.count, 1);
  assert.equal(page.PolitePop.state().asks.main.parts[0].required, 30);
  assert.ok(page.PolitePop.state().asks.main.parts[0].value >= before, 'earned time is kept');
});

test('when the reader steps away the time row says the clock stopped, and says it no more once they are back', async () => {
  const page = await homepage();
  const note = page.meter.querySelector('[data-time-note]');
  assert.equal(note.dataset.state, 'counting');
  Object.defineProperty(page.doc, 'visibilityState', { value: 'hidden', configurable: true });
  await until(() => note.dataset.state === 'away');
  delete page.doc.visibilityState;
  await until(() => note.dataset.state === 'counting');
});

test('Ask me again starts a new ask and keeps the reading already done', async () => {
  const page = await homepage();
  await tick(1300);
  const before = page.PolitePop.state().asks.main.parts[0].value;
  page.click('[data-action="again"]');
  assert.equal(page.starts.count, 2);
  await tick(600);
  assert.ok(page.PolitePop.state().asks.main.parts[0].value >= before, 'the reading went back to zero');
});

test('Show it now asks at once, with peek first when the switch is on, and the meter says it asked', async () => {
  const page = await homepage();
  const peek = page.meter.querySelector('[data-control="peek"]');
  peek.checked = true;
  peek.dispatchEvent(new page.win.Event('change', { bubbles: true }));
  assert.equal(page.tagged('peek'), true);
  page.click('[data-action="now"]');
  await until(page.asked);
  assert.ok(page.notice().hasAttribute('data-peek'), 'the peek switch did not reach the notice');
  assert.equal(page.meter.querySelector('[data-recent]').dataset.state, 'no');
  assert.equal(page.meter.querySelector('[data-verdict-live]').textContent, page.meter.querySelector('.verdict .states > [data-state="asked"]').textContent);
  assert.deepEqual(page.errors, []);
});

test('a show that arrives after Ask me again replaced its ask does not mark the meter asked', async () => {
  const page = await homepage();
  page.click('[data-action="now"]');
  page.click('[data-action="again"]');
  await tick(1500);
  assert.equal(page.asked(), false, 'nothing was shown after the restart');
  assert.equal(page.PolitePop.state().asks.main.status, 'waiting');
  assert.equal(page.notice(), null, 'no notice is on screen');
});

test('the demo form sends nothing and stores nothing', async () => {
  const page = await homepage();
  const sent = [];
  page.win.fetch = (...args) => sent.push(['fetch', ...args]);
  page.win.navigator.sendBeacon = (...args) => sent.push(['beacon', ...args]);
  const open = page.win.XMLHttpRequest.prototype.open;
  page.win.XMLHttpRequest.prototype.open = function (...args) {
    sent.push(['xhr', ...args]);
    return open.apply(this, args);
  };
  page.click('[data-action="now"]');
  await until(page.asked);
  const shadow = page.notice().shadowRoot;
  shadow.querySelector('.yes').click();
  await until(() => shadow.querySelector('form'));
  const form = shadow.querySelector('form');
  assert.equal(form.getAttribute('method'), 'dialog');
  assert.equal(form.hasAttribute('action'), false);
  form.querySelector('input').value = 'reader@example.com';
  const submit = new page.win.Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(submit);
  assert.equal(submit.defaultPrevented, true);
  assert.equal(shadow.querySelector('[data-sent]').hidden, false);
  shadow.querySelector('[data-done]').click();
  await until(() => !page.notice());
  assert.deepEqual(sent, []);
  assert.equal(page.win.localStorage.length, 0, 'the demo wrote to the visitor storage');
});

test('choosing no character swaps the notice for one without a figure', async () => {
  const page = await homepage();
  page.click('[data-character="none"]');
  await until(page.asked);
  assert.equal(page.notice().shadowRoot.querySelector('.figure').childElementCount, 0);
  assert.equal(page.doc.querySelector('[data-character="none"]').getAttribute('aria-pressed'), 'true');
  assert.equal(page.doc.querySelector('[data-character="wave"]').getAttribute('aria-pressed'), 'false');
  page.click('[data-character="wave"]');
  await until(() => page.asked() && page.notice()?.shadowRoot.querySelector('.figure').childElementCount > 0);
  assert.deepEqual(page.errors, []);
});

test('when the library cannot load, the meter says so', async () => {
  const page = await homepage({ fails: true });
  assert.equal(page.meter.hasAttribute('data-failed'), true);
});

test('while the notice shows, the meter is marked lifted by the card height, and drops back when it leaves', async () => {
  const page = await homepage({ width: 390 });
  assert.equal(page.meter.hasAttribute('data-lifted'), false);
  page.click('[data-action="now"]');
  await until(() => page.notice());
  await tick(0);
  assert.equal(page.meter.hasAttribute('data-lifted'), true, 'the bar is lifted as soon as the card arrives, before the verdict says asked');
  assert.match(page.meter.style.getPropertyValue('--lift'), /^\d+px$/);
  await until(page.asked);
  page.notice().shadowRoot.querySelector('.close').click();
  await until(() => !page.notice());
  await tick(0);
  assert.equal(page.meter.hasAttribute('data-lifted'), false);
  assert.equal(page.meter.style.getPropertyValue('--lift'), '');
  assert.match(read('website-assets/css/home.css'), /@media \(max-width: 899px\) \{[^@]*\.instrument\[data-lifted\] \{ bottom: var\(--lift, 0px\); \}/, 'the phone styles move the bar by --lift');
});

test('Escape that closes the phone meter does not also close the notice', async () => {
  const page = await homepage({ width: 390 });
  page.click('[data-action="now"]');
  await until(page.asked);
  page.meter.querySelector('.bar').click();
  page.meter.querySelector('[data-control="seconds"]').dispatchEvent(new page.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  assert.equal(page.meter.hasAttribute('data-open'), false);
  await tick(300);
  assert.ok(page.notice(), 'the notice is still on screen');
  page.doc.body.dispatchEvent(new page.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  await until(() => !page.notice());
});

test('on a phone the bar opens the meter, and Escape closes it and returns to the bar', async () => {
  const page = await homepage({ width: 390 });
  const bar = page.meter.querySelector('.bar');
  bar.click();
  assert.equal(page.meter.hasAttribute('data-open'), true);
  assert.equal(bar.getAttribute('aria-expanded'), 'true');
  page.meter.querySelector('[data-control="seconds"]').dispatchEvent(new page.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(page.meter.hasAttribute('data-open'), false);
  assert.equal(bar.getAttribute('aria-expanded'), 'false');
  assert.equal(page.doc.activeElement, bar);
});
