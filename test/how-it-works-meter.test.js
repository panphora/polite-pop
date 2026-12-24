import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeWindow, ready, tick } from './helpers/dom.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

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
  const win = makeWindow({ html: read('how-it-works/index.html'), url: 'https://politepop.com/how-it-works/', width });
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
    move: () => doc.dispatchEvent(new win.Event('pointermove')),
    notice: () => doc.querySelector('polite-pop'),
    asked: () => meter.querySelector('.verdict').dataset.state === 'asked',
  };
  pages.add(page);
  return page;
}

test('moving a slider re-judges and re-tags at once and never restarts the reading', async () => {
  const page = await homepage();
  page.move();
  await until(() => page.PolitePop.state()?.asks.main?.parts[0]?.value > 0, 5000);
  const before = page.PolitePop.state().asks.main.parts[0].value;
  assert.ok(before > 0, 'the reading has started');
  assert.equal(page.value('time-required'), 20, 'the default reading time');
  page.slide('seconds', 39);
  assert.equal(page.value('time-required'), 39);
  assert.equal(page.tagged('seconds'), false);
  page.slide('seconds', 40);
  assert.equal(page.tagged('seconds'), true);
  await tick(300);
  assert.equal(page.starts.count, 1);
  assert.equal(page.PolitePop.state().asks.main.parts[0].required, 40);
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
  page.move();
  await until(() => page.PolitePop.state()?.asks.main?.parts[0]?.value > 0, 5000);
  const before = page.PolitePop.state().asks.main.parts[0].value;
  assert.ok(before > 0, 'the reading has started');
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
  page.doc.body.dispatchEvent(new page.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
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
