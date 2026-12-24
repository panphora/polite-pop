import test from 'node:test';
import assert from 'node:assert/strict';
import { createPolitePop } from '../src/index.js';
import { notice, PHONE_HEIGHT } from '../src/targets/notice.js';
import { element } from '../src/targets/element.js';
import * as actions from '../src/actions/index.js';
import wave from '../src/characters/wave-line.js';
import { readColors, contrast } from '../src/core/colors.js';
import { makeWindow, addPopover, ready, tick } from './helpers/dom.js';

function ctxFor(win, extra = {}) {
  return { win, doc: win.document, isPhone: () => false, reducedMotion: true, character: wave, colors: readColors(win), hasAction: true, emit() {}, ...extra };
}

test('the notice lives in a shadow root under <html>, styled by a constructed sheet, never a <style> element', async () => {
  const win = makeWindow();
  const n = notice({ text: 'Hello' }, ctxFor(win));
  await n.show();
  assert.equal(n.host.parentNode, win.document.documentElement, 'a transformed body must not move a fixed notice');
  assert.equal(n.root.adoptedStyleSheets.length, 1);
  assert.equal(n.root.querySelector('style'), null, 'a strict style-src policy blocks <style> and the theme then hides the notice');
  assert.equal(n.host.style.getPropertyValue('--pp-text').length > 0, true);
  assert.equal(n.root.querySelector('[style]'), null, 'no style attributes inside: CSP blocks them');
  assert.equal(win.document.activeElement, win.document.body, 'showing does not take focus');
  await n.hide();
  assert.equal(n.host.isConnected, false);
});

test('notice text is text: markup in text is shown, not run', async () => {
  const win = makeWindow();
  const n = notice({ text: '<img src=x onerror=alert(1)>' }, ctxFor(win));
  await n.show();
  assert.equal(n.root.querySelector('img'), null);
  assert.equal(n.root.querySelector('.text').textContent, '<img src=x onerror=alert(1)>');
});

test('yes, no, close and Escape inside report what happened', async () => {
  const win = makeWindow();
  const n = notice({}, ctxFor(win));
  const got = [];
  n.onYes(() => got.push('yes'));
  n.onNo(how => got.push(how));
  await n.show();
  n.root.querySelector('.yes').click();
  n.root.querySelector('.no').click();
  n.root.querySelector('.close').click();
  n.root.querySelector('.notice').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
  assert.deepEqual(got, ['yes', 'no', 'close', 'escape'], 'Escape inside the card reports once');
});

test('Escape anywhere on the page closes the notice, except while a dialog is open, when the page already handled it, or after hide', async () => {
  const win = makeWindow({ html: '<!doctype html><html><body><article><p>Post</p><input id="field"></article><dialog id="d"></dialog><div id="m" aria-modal="true"></div></body></html>' });
  const doc = win.document;
  const n = notice({}, ctxFor(win));
  const got = [];
  n.onNo(how => got.push(how));
  const escape = (target = doc.body) => {
    const event = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  };
  await n.show();
  escape(doc.getElementById('field'));
  assert.deepEqual(got, ['escape'], 'Escape with focus in the page closes the card');
  doc.getElementById('d').showModal();
  escape();
  doc.getElementById('d').close();
  doc.getElementById('m').getClientRects = () => [{ width: 10, height: 10 }];
  escape();
  assert.deepEqual(got, ['escape'], 'an open dialog or a shown aria-modal element keeps its Escape');
  doc.getElementById('m').getClientRects = () => [];
  const handled = event => event.preventDefault();
  doc.body.addEventListener('keydown', handled);
  escape();
  doc.body.removeEventListener('keydown', handled);
  assert.deepEqual(got, ['escape'], 'Escape the page already handled is left alone');
  escape(doc.getElementById('field'));
  assert.deepEqual(got, ['escape', 'escape']);
  await n.hide();
  escape();
  assert.deepEqual(got, ['escape', 'escape'], 'the page listener goes away with the card');
});

test('a link action makes yes a real link; no action means no yes button', async () => {
  const win = makeWindow();
  const a = notice({}, ctxFor(win, { yesHref: 'https://example.com/next', newTab: true }));
  await a.show();
  const yes = a.root.querySelector('a.yes');
  assert.equal(yes.getAttribute('href'), 'https://example.com/next');
  assert.equal(yes.getAttribute('target'), '_blank');
  const b = notice({}, ctxFor(win, { hasAction: false }));
  await b.show();
  assert.equal(b.root.querySelector('.yes'), null);
});

test('peek shows the character with a small "Hello!" under it, and clicking either one opens the notice', async () => {
  for (const target of ['.peek', '.figure > *']) {
    const win = makeWindow();
    const n = notice({ peek: true }, ctxFor(win));
    await n.show();
    assert.equal(n.host.hasAttribute('data-peek'), true);
    const label = n.root.querySelector('.peek');
    assert.equal(label.textContent, 'Hello!');
    assert.equal(label.getAttribute('aria-label'), 'Hello!: A note from this site');
    assert.equal(n.root.querySelector('.sr').textContent, '', 'the notice text waits until it opens');
    n.root.querySelector(target).dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
    assert.equal(n.host.hasAttribute('data-peek'), false, `clicking ${target} opens it`);
    assert.equal(n.root.querySelector('.hello'), null, 'the pill and its close button go once the notice opens');
    assert.match(n.root.querySelector('.sr').textContent, /Enjoying this/);
    await n.hide();
  }
  const n = notice({ peek: true, peekText: 'Psst' }, ctxFor(makeWindow()));
  await n.show();
  assert.equal(n.root.querySelector('.peek').textContent, 'Psst');
  await n.hide();
});

test('on a phone the notice peeks first by default, phonePeek: false shows it in full, desktop never peeks by itself, and a notice with no character peeks as the pill alone', async () => {
  const peeks = async (options, extra) => {
    const n = notice(options, ctxFor(makeWindow(), extra));
    await n.show();
    const on = n.host.hasAttribute('data-peek');
    await n.hide();
    return on;
  };
  const phone = { isPhone: () => true };
  assert.equal(await peeks({}, phone), true, 'phones peek by default');
  assert.equal(await peeks({ phonePeek: false }, phone), false);
  assert.equal(await peeks({ phonePeek: false, peek: true }, phone), true, 'peek still asks for a peek everywhere');
  assert.equal(await peeks({}, {}), false, 'desktop shows in full');
  assert.equal(await peeks({}, { ...phone, character: null }), true, 'with no character the pill still asks first');
  const bare = notice({ peek: true }, ctxFor(makeWindow(), { character: null }));
  await bare.show();
  assert.ok(bare.root.querySelector('.hello .peek'));
  assert.equal(bare.host.hasAttribute('data-seat'), false, 'no seat: the pill sits where the card will be');
  assert.equal(bare.host.hasAttribute('data-head'), false);
  await bare.hide();
});

test('on a phone the notice has no close button while it has a No button; No and Escape still close it', async () => {
  const win = makeWindow();
  const n = notice({ phonePeek: false }, ctxFor(win, { isPhone: () => true }));
  const got = [];
  n.onNo(how => got.push(how));
  await n.show();
  assert.equal(n.root.querySelector('.close'), null);
  n.root.querySelector('.no').click();
  win.document.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  assert.deepEqual(got, ['no', 'escape']);
  await n.hide();
  const bare = notice({ phonePeek: false, no: false }, ctxFor(makeWindow(), { isPhone: () => true }));
  await bare.show();
  assert.ok(bare.root.querySelector('.close'), 'with no No button the close button stays');
  await bare.hide();
  const desk = notice({}, ctxFor(makeWindow()));
  await desk.show();
  assert.ok(desk.root.querySelector('.close'), 'desktop keeps its close button');
  await desk.hide();
});

test('with Popover support the notice goes to the top layer', async () => {
  const win = makeWindow();
  addPopover(win);
  const n = notice({}, ctxFor(win));
  await n.show();
  assert.equal(n.host.getAttribute('popover'), 'manual');
  assert.equal(n.host.dataset.popoverOpen, 'true');
});

test('after restAfter with no attention the character rests, then the notice asks to leave', async () => {
  const win = makeWindow();
  const n = notice({ restAfter: 0.02, leaveAfter: 0.02 }, ctxFor(win));
  let left = false;
  n.onRest(() => { left = true; });
  await n.show();
  await tick(30);
  assert.equal(n.isResting(), true);
  await tick(40);
  assert.equal(left, true);
});

test('element target: a dialog opens modal, a hidden block is revealed, data-polite-yes and the dialog close are reported', async () => {
  const win = makeWindow({ html: '<!doctype html><body><dialog id=d><button data-polite-yes>Go</button></dialog><div id=b hidden></div></body>' });
  const ctx = ctxFor(win);
  const d = element('#d', ctx);
  const got = [];
  d.onYes(() => got.push('yes'));
  d.onNo(how => got.push(how));
  await d.show();
  assert.equal(win.document.getElementById('d').dataset.modal, 'true');
  win.document.querySelector('[data-polite-yes]').click();
  win.document.getElementById('d').close();
  assert.deepEqual(got, ['yes', 'close']);
  const b = element({ selector: '#b' }, ctx);
  await b.show();
  assert.equal(win.document.getElementById('b').hidden, false);
  await b.hide();
  assert.equal(win.document.getElementById('b').hidden, true);
  assert.throws(() => element('#missing', ctx), /no element matches/);
});

test('element action with move puts a form into the notice slot, and back when the notice closes', async () => {
  const win = makeWindow({ html: '<!doctype html><body><div id=w><form id=f hidden></form></div></body>' });
  const slot = win.document.createElement('div');
  const closers = [];
  const action = actions.move({ selector: '#f' }, { ...ctxFor(win), onHide: fn => closers.push(fn) });
  const done = action.run({ slot });
  assert.equal(slot.firstChild.id, 'f');
  closers.forEach(fn => fn());
  assert.equal(await done, 'opened');
  assert.equal(win.document.getElementById('f').parentNode.id, 'w');
  assert.equal(win.document.getElementById('f').hidden, true);
});

test('auto colours follow the page: a dark page gets a dark card with readable light text, and readable body text is kept', () => {
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const dark = readColors(makeWindow({ html: '<!doctype html><html><body style="background-color: rgb(17, 18, 22); color: rgb(60, 60, 60)"><article><p>Post</p></article></body></html>' }));
  assert.deepEqual([dark.scheme, dark.page, dark.text], ['dark', '#111216', '#F6F7F9'], 'body text too dark to read on this page is replaced');
  assert.ok(contrast(rgb(dark.text), rgb(dark.card)) >= 4.5);
  const light = readColors(makeWindow({ html: '<!doctype html><html><body style="background-color: rgb(250, 248, 240); color: rgb(30, 40, 90)"><p>Post</p></body></html>' }));
  assert.deepEqual([light.scheme, light.text], ['light', '#1E285A']);
});

function recorder(seat = 'walk') {
  const played = [];
  const mounts = [];
  const module = { id: 'rec', name: 'Rec', api: 1, seat, still: () => '', mount: (host, ctx) => { mounts.push(ctx); return { play: async m => { played.push(m); }, destroy() { played.push('destroyed'); } }; } };
  return { module, played, mounts };
}

const shelfOf = n => n.root.querySelector('.notice > svg.shelf');
const stageOf = n => n.root.querySelector('.wrap > .top > svg.stage');
const boxes = (win, box = { left: 16, right: 316, width: 300, top: 400, bottom: 530, height: 130 }) => {
  win.HTMLElement.prototype.getBoundingClientRect = () => ({ ...box, x: box.left, y: box.top });
  Object.defineProperty(win.document.documentElement, 'clientWidth', { configurable: true, value: 1200 });
};

test('the character hears one play() per moment: enter, greet, rest, wake, yes, exit', async () => {
  const win = makeWindow({ reducedMotion: false });
  await ready(win);
  const { module, played, mounts } = recorder();
  const PolitePop = createPolitePop(win);
  PolitePop({ character: module, notice: { restAfter: 0.8, leaveAfter: 0 }, open: () => new Promise(() => {}) });
  await PolitePop.show();
  assert.deepEqual(Object.keys(mounts[0]).sort(), ['colors', 'height', 'peek', 'phone', 'reducedMotion', 'side', 'stage', 'width']);
  await tick(1100);
  const card = win.document.querySelector('polite-pop').shadowRoot.querySelector('.notice');
  card.dispatchEvent(new win.Event('pointerenter'));
  card.querySelector('.yes').click();
  await PolitePop.hide();
  assert.deepEqual(played, ['enter', 'greet', 'rest', 'wake', 'yes', 'exit', 'destroyed']);
  PolitePop.destroy();
});

test('style: storybook draws the shelf as one SVG on the card, with or without a character, painted with its own gradients', async () => {
  for (const character of [null, wave]) {
    const win = makeWindow();
    const n = notice({ style: 'storybook' }, ctxFor(win, { character }));
    await n.show();
    const svg = shelfOf(n);
    assert.ok(svg, `a shelf with character ${character?.id ?? 'none'}`);
    assert.equal(n.host.dataset.style, 'storybook');
    for (const id of ['w', 'f']) {
      assert.equal(svg.querySelector(`[id="${id}"]`)?.localName, 'linearGradient', `gradient ${id} is defined`);
      assert.ok(svg.querySelector(`path[fill="url(#${id})"]`), `a path is painted with gradient ${id}`);
    }
    assert.equal(svg.querySelector('.layer'), null, 'no walking layer without a walking character');
    await n.hide();
  }
});

test('a walking character on the storybook card gets its own stage above the card, lined up with the countertop: clipped at the entrance, entering 14 px past the countertop end, standing 12 px down', async () => {
  const win = makeWindow();
  const { module, mounts } = recorder();
  const n = notice({ style: 'storybook' }, ctxFor(win, { character: module }));
  await n.show();
  const svg = stageOf(n);
  const { stage } = mounts[0];
  assert.equal(stage.layer.parentNode, svg, 'the animal is drawn in the stage SVG outside the card, so the card can slide under it');
  assert.equal(shelfOf(n).querySelector('.layer'), null, 'the countertop stays on the card');
  assert.ok(shelfOf(n).querySelector('path[fill="url(#w)"]'), 'the countertop is painted on the card');
  assert.equal(svg.querySelector('path[fill]'), null, 'the stage does not paint a second countertop');
  assert.deepEqual([svg.getAttribute('width'), svg.getAttribute('height')], [shelfOf(n).getAttribute('width'), shelfOf(n).getAttribute('height')]);
  assert.equal(stage.edge, 'url(#e)');
  assert.equal(svg.querySelector('[id="e"]')?.localName, 'clipPath', 'the entrance edge the character clips to exists');
  assert.equal(stage.floor, 12);
  assert.equal(stage.width, 300);
  assert.ok(Math.abs(stage.enter - 25.08) < 1e-9, `enter ${stage.enter}`);
  assert.equal(stage.layer.hasAttribute('transform'), false, 'a left-side walk is not mirrored');
  assert.equal('floor' in mounts[0], false, 'ctx.floor is gone: the stage carries the floor');
  await n.hide();
});

test('today\'s card on the right: a walking character gets a 1 px stage with no shelf drawn, and the whole walk is mirrored', async () => {
  const win = makeWindow();
  const { module, mounts } = recorder();
  const n = notice({ side: 'right' }, ctxFor(win, { character: module }));
  await n.show();
  const svg = stageOf(n);
  const { stage } = mounts[0];
  assert.equal(shelfOf(n), null, 'no countertop on the plain card');
  assert.equal(svg.querySelector('path[fill]'), null, 'no shelf on the plain card');
  assert.equal(svg.getAttribute('height'), '1');
  assert.equal(stage.floor, 1);
  assert.equal(stage.enter, 25);
  assert.equal(stage.cut, 'M1000.1 -10000H10000V10000H-999.9Z', 'the slanted edge meets the card at its top-left corner');
  assert.equal(stage.layer.getAttribute('transform'), 'translate(300 0) scale(-1 1)');
  await n.hide();
});

test('on a phone a walking character gets a stage that starts at the card edge and is drawn smaller than on desktop', async () => {
  const { module, mounts } = recorder();
  const n = notice({ phonePeek: false }, ctxFor(makeWindow(), { character: module, isPhone: () => true }));
  await n.show();
  assert.ok(mounts[0].stage, 'phones walk too');
  assert.equal(mounts[0].stage.screen, 0, 'the walk starts at the card, not at the screen edge');
  assert.equal(mounts[0].height, PHONE_HEIGHT);
  await n.hide();
  const desk = recorder();
  const d = notice({}, ctxFor(makeWindow(), { character: desk.module }));
  await d.show();
  assert.equal(desk.mounts[0].height, 54, 'desktop characters are 54 px by default');
  assert.ok(PHONE_HEIGHT < 54);
  await d.hide();
});

test('a peek gives the walking character its stage at once, entering at the screen edge, and opening plays enter on the same character, never mounting it again', async () => {
  const win = makeWindow();
  boxes(win);
  const { module, mounts, played } = recorder();
  const n = notice({ peek: true }, ctxFor(win, { character: module }));
  await n.show();
  assert.equal(mounts.length, 1);
  assert.equal(mounts[0].peek, true);
  const { stage } = mounts[0];
  assert.equal(stage.enter, -16, 'the walk starts at the screen edge, 16 px left of the card');
  assert.equal(stage.cut, 'M-16 -10000H10000V10000H-16Z', 'it is hidden past the screen edge, not the card edge');
  assert.ok(stageOf(n), 'the stage is drawn while the card waits below the screen');
  assert.equal(mounts[0].height, 54);
  assert.deepEqual(played, ['peek']);
  n.root.querySelector('.peek').click();
  assert.equal(mounts.length, 1, 'opening does not mount the character again');
  await tick(0);
  assert.deepEqual(played, ['peek', 'enter'], 'it carries on walking');
  assert.ok(!played.includes('destroyed'));
  await n.hide();
});

test('the "Hello!" pill and its close button wait until the character has stopped at the screen edge', async () => {
  const win = makeWindow();
  let arrive;
  const { module } = recorder();
  module.mount = () => ({ play: m => (m === 'peek' ? new Promise(resolve => { arrive = resolve; }) : Promise.resolve()), destroy() {} });
  const n = notice({ peek: true }, ctxFor(win, { character: module }));
  await n.show();
  const pill = n.root.querySelector('.hello');
  assert.equal(pill.classList.contains('on'), false, 'no pill floating on its own while the character is still walking in');
  arrive();
  await tick(0);
  assert.equal(pill.classList.contains('on'), true);
  await n.hide();

  const bare = notice({ peek: true }, ctxFor(makeWindow(), { character: null }));
  await bare.show();
  await tick(0);
  assert.equal(bare.root.querySelector('.hello').classList.contains('on'), true, 'with no character the pill shows at once');
  await bare.hide();
});

test('the peek close button sits by the head the character reports, and closes without opening', async () => {
  const win = makeWindow();
  boxes(win);
  const { module } = recorder();
  module.mount = () => ({ play: async () => {}, spot: { x: 30, y: 40 }, destroy() {} });
  const n = notice({ peek: true }, ctxFor(win, { character: module }));
  const got = [];
  n.onNo(how => got.push(how));
  await n.show();
  assert.equal(n.host.hasAttribute('data-head'), true);
  const vars = Object.fromEntries(['--pp-edge', '--pp-lift', '--pp-hit-w', '--pp-hit-h', '--pp-leave-x', '--pp-leave-y'].map(name => [name, n.host.style.getPropertyValue(name)]));
  assert.deepEqual(vars, { '--pp-edge': '16px', '--pp-lift': '0px', '--pp-hit-w': '46px', '--pp-hit-h': '40px', '--pp-leave-x': '40px', '--pp-leave-y': '-44px' });
  const leave = n.root.querySelector('.hello .leave');
  assert.equal(leave.getAttribute('aria-label'), 'Close');
  leave.click();
  assert.deepEqual(got, ['close']);
  assert.equal(n.host.hasAttribute('data-peek'), true, 'closing a peek does not open it');
  await n.hide();
});

test('on the countertop a peek stands as high as the countertop it will stand on', async () => {
  const win = makeWindow();
  boxes(win);
  const { module, mounts } = recorder();
  const n = notice({ peek: true, style: 'storybook' }, ctxFor(win, { character: module }));
  await n.show();
  assert.equal(mounts[0].stage.floor, 12);
  assert.equal(n.host.style.getPropertyValue('--pp-lift'), '20px');
  await n.hide();
});

test('a phone peek uses the phone size from the start, so the character does not change size when it opens', async () => {
  const win = makeWindow();
  boxes(win, { left: 8, right: 288, width: 280, top: 500, bottom: 620, height: 120 });
  const { module, mounts } = recorder();
  const n = notice({}, ctxFor(win, { character: module, isPhone: () => true }));
  await n.show();
  assert.equal(n.host.hasAttribute('data-peek'), true);
  assert.equal(mounts[0].height, PHONE_HEIGHT);
  assert.equal(mounts[0].stage.enter, -8, 'it peeks from the real screen edge');
  assert.ok(n.root.querySelector('.hello .leave'), 'a phone peek can be closed too');
  n.root.querySelector('.peek').click();
  assert.equal(mounts.length, 1);
  assert.equal(n.root.querySelector('.close'), null, 'the open phone notice keeps No instead of a close button');
  await n.hide();
});

test('opening the peek from the keyboard moves focus to the notice', async () => {
  const win = makeWindow();
  const n = notice({ peek: true }, ctxFor(win));
  await n.show();
  n.root.querySelector('.peek').focus();
  n.root.querySelector('.peek').click();
  assert.equal(n.root.activeElement, n.root.querySelector('.yes'));
  await n.hide();
});

test('no stage for a character that does not walk', async () => {
  const win = makeWindow();
  const { module, mounts } = recorder('corner');
  const n = notice({}, ctxFor(win, { character: module }));
  await n.show();
  assert.equal('stage' in mounts[0], false);
  assert.equal(stageOf(n), null, 'no stage SVG');
  assert.equal(shelfOf(n), null, 'no shelf SVG on the plain card');
  await n.hide();
});

test('the shelf is drawn again when the card changes width, a walking character keeps its layer, and hide stops watching', async () => {
  const win = makeWindow();
  let observed = null;
  win.ResizeObserver = class {
    constructor(fn) { observed = fn; }
    observe() {}
    disconnect() { observed = null; }
  };
  const { module, mounts } = recorder();
  const n = notice({ style: 'storybook' }, ctxFor(win, { character: module }));
  await n.show();
  const svg = shelfOf(n);
  const { layer } = mounts[0].stage;
  const animal = win.document.createElementNS('http://www.w3.org/2000/svg', 'g');
  layer.append(animal);
  n.root.querySelector('.notice').getBoundingClientRect = () => ({ left: 16, right: 276, width: 260, top: 0, bottom: 0, height: 0 });
  observed();
  assert.equal(svg.getAttribute('width'), '260');
  assert.equal(stageOf(n).getAttribute('width'), '260', 'the stage follows the countertop');
  assert.equal(animal.parentNode, layer, 'the walking animal is still in its layer');
  assert.equal(layer.parentNode, stageOf(n), 'the layer is still on the stage');
  await n.hide();
  assert.equal(observed, null, 'hide stops watching the card');
});

test('an unknown style falls back to the plain card', async () => {
  const win = makeWindow();
  await ready(win);
  const PolitePop = createPolitePop(win);
  PolitePop({ notice: { style: 'wood' } });
  await PolitePop.show();
  const host = win.document.querySelector('polite-pop');
  assert.equal(host.dataset.style, 'card');
  assert.equal(host.shadowRoot.querySelector('.shelf'), null);
  PolitePop.destroy();
});

test('a character that is not callable or throws never blocks the notice: it still shows, hides on No thanks and fires hidden', async () => {
  const cases = [
    ['no play or destroy', { id: 'empty-character', name: 'Empty', api: 1, seat: 'corner', still: () => '', mount: () => ({}) }],
    ['play throws', { id: 'throwing-character', name: 'Throwing', api: 1, seat: 'corner', still: () => '', mount: () => ({ play() { throw new Error('boom'); }, destroy() {} }) }],
    ['play rejects', { id: 'rejecting-character', name: 'Rejecting', api: 1, seat: 'corner', still: () => '', mount: () => ({ play: async () => { throw new Error('no'); }, destroy() {} }) }],
  ];
  for (const [label, module] of cases) {
    const win = makeWindow();
    await ready(win);
    const PolitePop = createPolitePop(win);
    const errors = [];
    const hidden = [];
    PolitePop.on('error', d => errors.push(d));
    PolitePop.on('hidden', d => hidden.push(d));
    PolitePop({ character: module, waitDays: false, text: 'Hi', open: () => new Promise(() => {}) });
    assert.equal(await PolitePop.show(), true, label);
    const host = win.document.querySelector('polite-pop');
    assert.ok(host, label);
    host.shadowRoot.querySelector('button.no').click();
    await tick(50);
    assert.equal(win.document.querySelector('polite-pop'), null, label);
    assert.equal(hidden.length, 1, label);
    if (label !== 'no play or destroy') assert.ok(errors.some(e => e.where === 'character'), label);
    PolitePop.destroy();
    win.close();
  }
});

test('a page whose Trusted Types policy blocks innerHTML still shows the storybook notice, without its shelf', async () => {
  const win = makeWindow();
  Object.defineProperty(win.SVGElement.prototype, 'innerHTML', { configurable: true, set() { throw new win.TypeError("This document requires 'TrustedHTML' assignment."); } });
  const n = notice({ style: 'storybook' }, ctxFor(win, { character: null }));
  await n.show();
  assert.equal(n.host.hasAttribute('data-in'), true, 'the notice slid in');
  await n.hide();
});
