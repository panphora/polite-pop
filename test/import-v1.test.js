import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { fromV1, htmlToText, readSavedV1, captureV1, V1_SAVED_KEY } from '../site/configurator/import-v1.js';
import { fromConfig, toConfig } from '../site/configurator/state.js';
import { pageAllowed } from '../src/core/page.js';
import { makeWindow, memoryStorage, tick } from './helpers/dom.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const FRAME = read('site/configurator/v1-frame.js');

async function runInFrame(code) {
  const posted = [];
  let win;
  const run = () => {
    const event = new win.MessageEvent('message', { data: { type: 'politepop:v1-run', code } });
    Object.defineProperty(event, 'source', { value: win.parent });
    win.dispatchEvent(event);
  };
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    url: 'https://politepop.com/configurator/import-v1.html',
    runScripts: 'dangerously',
    beforeParse(frameWindow) {
      Object.defineProperty(frameWindow, 'localStorage', { configurable: true, get() { throw new frameWindow.DOMException('The frame has no origin.', 'SecurityError'); } });
      frameWindow.postMessage = message => {
        posted.push(JSON.parse(JSON.stringify(message)));
        if (message.type === 'politepop:v1-ready') queueMicrotask(run);
      };
    },
  });
  win = dom.window;
  const frame = win.document.createElement('script');
  frame.textContent = FRAME;
  win.document.body.append(frame);
  await tick(250);
  win.close();
  assert.deepEqual(posted[0], { type: 'politepop:v1-ready' });
  const answer = posted.find(message => message.type === 'politepop:v1-options');
  assert.ok(answer, 'the frame answered');
  return answer.calls;
}

const SNIPPETS = {
  'live-homepage.html': {
    config: {
      character: 'hedgehog',
      credit: false,
      signup: { provider: 'kit', formId: '3683139' },
      phone: { enabled: false },
      frequency: { afterShown: 0, afterDismissed: 14 },
      asks: [{
        when: [{ reading: { seconds: 9, read: 35 } }, { leaving: {} }],
        show: { notice: { text: 'This is a polite pop, which you could use to offer something cool to your visitors.', yes: 'I\u2019m interested' } },
      }],
    },
    dropped: ['exit', 'box'],
  },
  'demo.html': { config: { character: 'hedgehog', credit: false }, dropped: ['tools'] },
  'screencast.html': { config: { character: 'hedgehog', credit: false }, dropped: ['box', 'tools'] },
  'self-host.html': { config: { character: 'hedgehog', credit: false }, dropped: ['tools'] },
  'weird-options.js': {
    config: {
      character: false,
      credit: false,
      signup: { provider: 'kit', formId: '3278424', button: 'Subscribe asd', success: 'Success! You signed up! \u{1F389} asd', error: 'Error. Signup failed. asd' },
      frequency: { afterShown: 0, afterDismissed: 14 },
      asks: [{
        when: [{ reading: { seconds: 5, read: 30 } }, { leaving: {} }],
        show: { notice: { text: "Hey, I've been cooking up something cool. Want to get a peek? asd", yes: 'Yeah sure! asd', no: 'No thanks asd' } },
      }],
    },
    dropped: ['exit', 'box', 'look', 'tools'],
  },
};

for (const [name, want] of Object.entries(SNIPPETS)) {
  test(`the v1 snippet in ${name} runs in the import frame and maps to a v2 setup with no credit`, async () => {
    const calls = await runInFrame(read(`test/fixtures/v1/${name}`));
    assert.equal(calls.length, 1, 'one PolitePop call was captured');
    const { config, dropped } = fromV1(calls[0]);
    assert.deepEqual(config, want.config);
    assert.deepEqual(dropped, want.dropped);
    const model = fromConfig(config);
    assert.equal(model.credit, false);
    assert.deepEqual(fromConfig(toConfig(model)), model, 'the imported setup survives the configurator');
  });
}

test('the frame never loads the old library and never touches real storage', async () => {
  const calls = await runInFrame('<script src="https://cdn.politepop.com/polite-pop-v1.4.17/polite-pop.min.js"></script><script>localStorage.setItem("x", "1"); PolitePop({ politePopYesText: localStorage.getItem("x") });</script>');
  assert.deepEqual(calls, [{ politePopYesText: '1' }]);
});

test('a snippet that waits for the page load event still answers', async () => {
  const calls = await runInFrame('window.addEventListener("load", () => PolitePop({ politePopTimeInSecondsRequired: 12 }));');
  assert.deepEqual(calls, [{ politePopTimeInSecondsRequired: 12 }]);
});

test('v1 text becomes plain text, with its entities read', () => {
  assert.equal(htmlToText('<p>Hi <strong>there</strong>&nbsp;&amp; welcome</p><p>Two&#8217;s &#x1F389;</p>'), 'Hi there & welcome Two\u2019s \u{1F389}');
  assert.equal(htmlToText('&bogus; &#99999999;'), '&bogus; &#99999999;');
  assert.equal(htmlToText(undefined), '');
});

test('page limits from v1 keep the same pages', () => {
  const is = fromV1({ loadWhenPageIs: 'blog' }).config.pages.include;
  const inside = fromV1({ loadWhenPageIsInside: '/notes/' }).config.pages.include;
  const hit = (include, path) => pageAllowed(path, { include, exclude: [] });
  for (const path of ['/blog', '/blog/', '/blog/post', '/en/blog/post', '/blogging']) assert.equal(hit(is, path), true, path);
  for (const path of ['/', '/about', '/xblog']) assert.equal(hit(is, path), false, path);
  for (const path of ['/notes/one', '/en/notes/one/two']) assert.equal(hit(inside, path), true, path);
  for (const path of ['/notes', '/notes/', '/about']) assert.equal(hit(inside, path), false, path);
});

test('the wait after a no never drops below 14 days, and a yes link must be a safe address', () => {
  assert.deepEqual(fromV1({ daysToWaitBeforeDisplayingAgain: 30 }).config.frequency, { afterShown: 30, afterDismissed: 30 });
  assert.deepEqual(fromV1({ daysToWaitBeforeDisplayingAgain: '2' }).config.frequency, { afterShown: 2, afterDismissed: 14 });
  assert.deepEqual(fromV1({ politePopYesLink: 'https://example.com/guide' }).config.asks[0].open, { link: { url: 'https://example.com/guide' } });
  assert.equal(fromV1({ politePopYesLink: 'javascript:alert(1)' }).config.asks, undefined);
});

test('v1 colours and other old look options are listed as left out, not lost silently', () => {
  assert.deepEqual(fromV1({ popTextColor: 'purple' }).dropped, ['look']);
  assert.deepEqual(fromV1({ modalBorder: '5px solid purple' }).dropped, ['look']);
  assert.ok(!fromV1({ modalHtml: '<p>Hi</p>' }).dropped.includes('look'), 'the notice box words are not a look option');
});

test('signup words with no signup address are listed as left out, not lost silently', () => {
  assert.deepEqual(fromV1({ modalSubscribeButtonText: 'Join' }).dropped, ['box']);
  assert.deepEqual(fromV1({ modalShowNameField: true, signupFormAction: 'https://app.convertkit.com/forms/1/subscriptions' }).config.signup, { provider: 'kit', formId: '1', fields: ['email', 'name'] });
});

test('an address no provider claims is kept as written so the page can say so', () => {
  assert.deepEqual(fromV1({ signupFormAction: 'not an address' }).config.signup, { action: 'not an address' });
});

test('the old configurator\'s saved setup is read, and junk in it is ignored', () => {
  assert.deepEqual(readSavedV1(memoryStorage({ [V1_SAVED_KEY]: '{"politePopYesText":"Sure"}' })), { politePopYesText: 'Sure' });
  for (const value of [undefined, '{}', '[]', 'nope', 'null']) {
    assert.equal(readSavedV1(memoryStorage(value === undefined ? {} : { [V1_SAVED_KEY]: value })), null, String(value));
  }
  assert.equal(readSavedV1(null), null);
});

test('the page only listens to its own import frame, and the frame goes away after it answers', async () => {
  const win = makeWindow();
  const pending = captureV1(win, 'PolitePop({})', { src: 'about:blank', timeout: 2000 });
  const frame = win.document.querySelector('iframe');
  assert.equal(frame.getAttribute('sandbox'), 'allow-scripts', 'never allow-same-origin');
  const sent = [];
  frame.contentWindow.postMessage = message => sent.push(message);
  const from = (source, data) => {
    const event = new win.MessageEvent('message', { data });
    Object.defineProperty(event, 'source', { value: source });
    win.dispatchEvent(event);
  };
  from(frame.contentWindow, { type: 'politepop:v1-ready' });
  assert.deepEqual(sent, [{ type: 'politepop:v1-run', code: 'PolitePop({})' }]);
  from(win, { type: 'politepop:v1-options', calls: [{ politePopYesText: 'forged' }] });
  from(frame.contentWindow, { type: 'politepop:v1-options', calls: [{ politePopYesText: 'real' }] });
  assert.deepEqual(await pending, [{ politePopYesText: 'real' }]);
  assert.equal(win.document.querySelector('iframe'), null);
});

test('a frame that never answers gives an error instead of hanging', async () => {
  const win = makeWindow();
  await assert.rejects(captureV1(win, 'x', { src: 'about:blank', timeout: 30 }), /did not answer/);
  assert.equal(win.document.querySelector('iframe'), null);
});
