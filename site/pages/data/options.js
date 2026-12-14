import { normalize } from '../../../src/core/config.js';
import { FREQUENCY } from '../../../src/core/frequency.js';
import { NOTICE } from '../../../src/targets/notice.js';
import { REVEAL } from '../../../src/core/reveal.js';
import { READING, LEAVING, REACHED } from '../../../src/triggers/index.js';
import { LINK } from '../../../src/actions/index.js';
import { CLOSE_AFTER } from '../../../src/signup/action.js';
import { TIMEOUT } from '../../../src/signup/send.js';
import { STRINGS } from '../../../src/signup/form.js';

const NONE = undefined;
const config = normalize({});

export const OPTION_GROUPS = [
  {
    id: 'config',
    heading: 'PolitePop(config)',
    rows: [
      { name: 'content', default: config.content, type: "'auto' | 'page' | selector | element", text: 'Where the writing is. `auto` looks for `[data-polite-content]`, then `article`, `main`, `[role=main]`, then the page. Reading is measured on it.' },
      { name: 'character', default: config.character, type: 'name | false', text: 'Who sits on the notice: `wave` (the hand), a character whose bundle is loaded such as `cat`, or `false` for none. A character bundle makes its own character the default.' },
      { name: 'colors', default: config.colors, type: "'auto' | { ink, paper, card, line, accent, onAccent }", text: '`auto` reads the colours of your page. An object sets them.' },
      { name: 'quietWhile', default: config.quietWhile, type: 'selector', text: 'Every ask waits while an element that matches is on screen, such as a cookie banner.' },
      { name: 'pages', default: config.pages, type: '{ include, exclude }', text: 'Path patterns for the pages it runs on. `*` matches inside one folder, `**` across folders. A trailing slash never matters.' },
      { name: 'phone', default: config.phone, type: '{ below, enabled }', text: 'Screens narrower than `below` pixels count as phones. `enabled: false` turns Polite Pop off on phones.' },
      { name: 'frequency', default: config.frequency, type: 'object | false', text: 'How long it stays away after each outcome (below). `false` remembers nothing, for demos.' },
      { name: 'signup', default: config.signup, type: 'string | object', text: 'Your newsletter: a pasted form address or embed code, or `{ provider, ...ids }` (below).' },
      { name: 'credit', default: config.credit, type: 'boolean', text: 'A small Polite Pop link in the signup step, never on the first notice. `false` hides it.' },
      { name: 'debug', default: config.debug, type: 'boolean', text: 'Logs why it is not asking. `?politepop=debug` in the page address does the same.' },
      { name: 'attention', default: {}, type: 'object', text: 'Overrides for the reading engine, for tests and demos only.' },
      { name: 'asks', default: config.asks, type: 'array', text: 'The asks, each `{ id, when, show, open }` (below). Without it there is one ask.' },
      { name: 'text, html, yes, no, when, open', default: NONE, type: 'shortcut', text: 'Set any of these at the top level to make a single ask with id `reading`.' },
    ],
  },
  {
    id: 'frequency',
    heading: 'frequency',
    rows: [
      { name: 'afterShown', default: FREQUENCY.afterShown, type: "days | 'never'", text: 'Wait after a notice that was only shown, or that left by itself.' },
      { name: 'afterDismissed', default: FREQUENCY.afterDismissed, type: "days | 'never'", text: 'Wait after no, close or Escape.' },
      { name: 'afterOpened', default: FREQUENCY.afterOpened, type: "days | 'never'", text: "Wait after yes opened something whose outcome is unknown, such as a provider's own form." },
      { name: 'afterSignup', default: FREQUENCY.afterSignup, type: "days | 'never'", text: 'Wait after a signup.' },
      { name: 'perPage', default: FREQUENCY.perPage, type: 'number', text: 'Asks one page view may show.' },
      { name: 'key', default: FREQUENCY.key, type: 'string', text: 'The `localStorage` key. Platforms whose writers share one site set one key per writer.' },
      { name: 'subscriberParams', default: FREQUENCY.subscriberParams, type: 'array', text: 'Marks in the page address that mean the reader came from your newsletter, so they count as subscribed. `name` matches the parameter, `name=value` its value.' },
    ],
  },
  {
    id: 'when',
    heading: 'when: triggers',
    rows: [
      { name: 'reading', default: READING, type: '{ seconds, read, depth }', text: 'Polite after `seconds` of reading time and `read` percent of the writing read, at a pause. `depth` adds a scroll depth (0 is off).' },
      { name: 'leaving', default: LEAVING, type: '{ seconds }', text: 'Desktop only. Polite for 1.5 s after the pointer leaves through the top of the window, once `seconds` of reading time have passed.' },
      { name: 'reached', default: REACHED, type: '{ selector, visible, seconds }', text: 'Polite once `selector` has been on screen (`visible` is the share in view) for `seconds` of reading time, at a pause.' },
      { name: 'event', default: NONE, type: '{ name }', text: 'Polite once your page dispatches the DOM event `name` on `document`.' },
      { name: 'all', default: NONE, type: 'array', text: 'Polite when every listed trigger is.' },
      { name: 'any', default: NONE, type: 'array', text: 'Polite when any listed trigger is. A plain array means `any`.' },
    ],
  },
  {
    id: 'show',
    heading: 'show: targets',
    rows: [
      { name: 'notice.text', default: NOTICE.text, type: 'string', text: 'The notice text, shown as plain text.' },
      { name: 'notice.html', default: NONE, type: 'string', text: 'The notice text as HTML: `p br b strong i em a ul ol li span small img h2 h3`. Links keep http, https, mailto and relative addresses.' },
      { name: 'notice.yes', default: NOTICE.yes, type: 'string', text: 'The yes button. It shows only when the ask opens something.' },
      { name: 'notice.no', default: NOTICE.no, type: 'string', text: 'The no button. An empty string hides it.' },
      { name: 'notice.label', default: NOTICE.label, type: 'string', text: 'The name screen readers hear for the notice.' },
      { name: 'notice.side', default: NOTICE.side, type: "'left' | 'right'", text: 'The corner it sits in.' },
      { name: 'notice.peek', default: NOTICE.peek, type: 'boolean', text: 'Start with the character alone. The notice opens when the reader clicks it. Needs a character.' },
      { name: 'notice.restAfter', default: NOTICE.restAfter, type: 'seconds', text: 'Seconds with no pointer or focus on the notice before the character rests.' },
      { name: 'notice.leaveAfter', default: NOTICE.leaveAfter, type: 'seconds', text: 'Seconds after resting before the notice leaves by itself. `0` keeps it.' },
      { name: 'notice.figureHeight', default: NOTICE.figureHeight, type: 'pixels', text: 'Character height on desktop. Phones use 56.' },
      { name: 'element.selector', default: NONE, type: 'selector', text: 'An element of your page. Buttons inside it marked `data-polite-yes` or `data-polite-no` report the answer.' },
      { name: 'element.how', default: REVEAL.how, type: "'auto' | 'dialog' | 'popover' | 'hidden'", text: '`auto` opens a `<dialog>`, shows a `[popover]` element, or removes `hidden` from anything else.' },
      { name: 'element.modal', default: REVEAL.modal, type: 'boolean', text: 'Open a `<dialog>` as a modal.' },
      { name: 'event', default: NONE, type: 'name', text: 'Shows nothing. Your own code shows something and calls `PolitePop.record()`.' },
    ],
  },
  {
    id: 'open',
    heading: 'open: actions',
    rows: [
      { name: 'signup', default: NONE, type: "'signup'", text: 'The signup form for your `signup` setting. The default when `signup` is set.' },
      { name: 'link.url', default: NONE, type: 'address', text: 'Opens this address. The yes button becomes a real link.' },
      { name: 'link.newTab', default: LINK.newTab, type: 'boolean', text: 'Open the link in a new tab.' },
      { name: 'element', default: NONE, type: '{ selector, how, move, click }', text: '`move: true` puts the element in the notice until it closes, and a form submit inside counts as a signup. `click: true` clicks it instead.' },
      { name: 'callback', default: NONE, type: 'function | { run }', text: "Runs your function with `{ slot, askId, onHide }`. Return `'signedUp'`, `'opened'`, `'cancelled'` or `'done'`, or a promise of one." },
      { name: 'event', default: NONE, type: '{ name }', text: 'Dispatches the DOM event `name` on `document`.' },
    ],
  },
  {
    id: 'signup',
    heading: 'signup',
    rows: [
      { name: 'action', default: NONE, type: 'string', text: 'A pasted form address or embed code. The provider is found from it. A plain string for `signup` means this.' },
      { name: 'provider', default: NONE, type: 'id', text: 'A provider id such as `kit`, with the ids it needs, for example `formId`.' },
      { name: 'in', default: 'auto', type: "'auto' | 'notice' | 'dialog'", text: '`auto` puts the form inside the notice on desktop and in a dialog on phones.' },
      { name: 'fields', default: ['email'], type: 'array', text: "Add `'name'` for a first-name field." },
      { name: 'button', default: STRINGS.button, type: 'string', text: 'The send button.' },
      { name: 'success', default: NONE, type: 'string', text: 'Your own thanks message.' },
      { name: 'error', default: NONE, type: 'string', text: 'Your own error message.' },
      { name: 'note', default: NONE, type: 'string', text: 'A small line under the field.' },
      { name: 'consent', default: NONE, type: 'string', text: 'A label turns on a required checkbox with that label.' },
      { name: 'closeAfter', default: CLOSE_AFTER, type: 'seconds', text: 'How long the thanks message stays. `0` keeps it until closed.' },
      { name: 'timeout', default: TIMEOUT, type: 'milliseconds', text: 'How long to wait for the provider before the fallback.' },
      { name: 'link', default: NONE, type: 'address', text: "Your provider's own signup page, for the fallback link." },
    ],
  },
];

export const EVENTS = [
  { name: 'progress', detail: '{ askId, parts, earned, polite, attention }', text: 'Four times a second while an ask waits.' },
  { name: 'polite', detail: '{ askId }', text: 'Once, the first moment an ask is allowed.' },
  { name: 'show', detail: '{ askId, target }', text: 'An ask showed.' },
  { name: 'hide', detail: '{ askId, how }', text: 'An ask went away.' },
  { name: 'open', detail: '{ askId, action }', text: 'The reader said yes.' },
  { name: 'dismiss', detail: "{ askId, how: 'no' | 'close' | 'escape' | 'rest' | 'cancelled' }", text: '`rest` means it was ignored until it left by itself.' },
  { name: 'signup', detail: '{ ok, email, name, provider, confirmed, message }', text: 'A signup finished. The email goes only to listeners and the provider, never to storage.' },
  { name: 'error', detail: '{ where, message }', text: 'Something failed. Nothing is ever thrown into your page after start.' },
];

export const METHODS = [
  { name: 'PolitePop(config)', text: 'Start, or restart with a new config.' },
  { name: 'PolitePop.on(name, fn)', text: 'Listen to an event. Returns a function that stops listening.' },
  { name: 'PolitePop.show(askId)', text: 'Show an ask now. Skips the trigger and the waiting periods, not the page rules.' },
  { name: 'PolitePop.hide()', text: 'Hide what is showing.' },
  { name: 'PolitePop.state()', text: 'The state of each ask and of the reading engine.' },
  { name: 'PolitePop.record(what)', text: "Record `'shown'`, `'dismissed'`, `'opened'` or `'signedUp'` from your own flow." },
  { name: 'PolitePop.reset()', text: 'Forget this reader and start again, with no reload.' },
  { name: 'PolitePop.destroy()', text: 'Stop and remove everything.' },
  { name: 'PolitePop.trigger(name, factory)', text: 'Register a trigger.' },
  { name: 'PolitePop.target(name, factory)', text: 'Register a target.' },
  { name: 'PolitePop.action(name, factory)', text: 'Register an action.' },
  { name: 'PolitePop.character(name, module)', text: 'Register a character.' },
  { name: 'PolitePop.provider(adapter)', text: 'Register a newsletter provider.' },
  { name: 'PolitePop.version', text: 'The version string.' },
];
