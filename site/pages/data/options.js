import { DEFAULTS, WAIT_DAYS } from '../../../src/core/config.js';
import { NOTICE } from '../../../src/targets/notice.js';
import { READING, LEAVING, REACHED } from '../../../src/triggers/index.js';
import { CLOSE_AFTER } from '../../../src/signup/action.js';
import { TIMEOUT } from '../../../src/signup/send.js';
import { STRINGS } from '../../../src/signup/form.js';

const NONE = undefined;
const config = DEFAULTS;

export const OPTION_GROUPS = [
  {
    id: 'config',
    heading: 'PolitePop(config)',
    rows: [
      { name: 'content', default: config.content, type: "'auto' | 'page' | selector | element", text: 'Where the writing is. `auto` looks for `[data-polite-content]`, then `article`, `main`, `[role=main]`, then the page. Reading is measured on it.' },
      { name: 'character', default: config.character, type: 'name | module | false', text: 'Who sits on the notice: `"wave"` (the waving hand, built in), a character id such as `"cat"` that Polite Pop loads by itself from the same folder as the script, an imported character module, or `false` for none.' },
      { name: 'colors', default: config.colors, type: "'auto' | { text, page, card, border, button, buttonText }", text: '`auto` reads the colours of your page. An object sets them.' },
      { name: 'quietWhile', default: config.quietWhile, type: 'selector', text: 'Every ask waits while an element that matches is on screen, such as a cookie banner.' },
      { name: 'pages', default: config.pages, type: '{ include, exclude }', text: 'Path patterns for the pages it runs on. `*` matches inside one folder, `**` across folders. A trailing slash never matters.' },
      { name: 'phones', default: config.phones, type: 'boolean', text: '`false` turns Polite Pop off on phones.' },
      { name: 'phoneWidth', default: config.phoneWidth, type: 'pixels', text: 'Screens narrower than this width in pixels count as phones.' },
      { name: 'waitDays', default: config.waitDays, type: 'object | false', text: 'How long it stays away after each outcome (below). `false` remembers nothing, for demos.' },
      { name: 'storageKey', default: config.storageKey, type: 'string', text: 'The `localStorage` key. Platforms whose writers share one site set one key per writer.' },
      { name: 'subscriberMarks', default: config.subscriberMarks, type: 'array', text: 'Marks in the page address that mean the reader came from your newsletter, so they count as subscribed. `name` matches the parameter, `name=value` its value.' },
      { name: 'signup', default: config.signup, type: 'string | object', text: 'Your newsletter: a pasted form address or embed code, or `{ provider, ...ids }` (below).' },
      { name: 'credit', default: config.credit, type: 'boolean', text: 'A small Polite Pop link in the signup step, never on the first notice. `false` hides it.' },
      { name: 'debug', default: config.debug, type: 'boolean', text: 'Logs why it is not asking. `?politepop=debug` in the page address does the same.' },
      { name: 'text, html, yes, no, notice, when, show, open', default: NONE, type: 'ask', text: 'Set at the top level, these settings make the main ask. See the ask settings below.' },
      { name: 'asks', default: {}, type: 'object', text: 'More asks by name, each using the ask settings below and inheriting every setting from the top level that it does not set. `asks.main: false` turns the main ask off.' },
    ],
  },
  {
    id: 'waitDays',
    heading: 'waitDays',
    rows: [
      { name: 'shown', default: WAIT_DAYS.shown, type: "days | 'never'", text: 'Wait after a notice that was only shown, or that left by itself.' },
      { name: 'dismissed', default: WAIT_DAYS.dismissed, type: "days | 'never'", text: 'Wait after no, close or Escape.' },
      { name: 'opened', default: WAIT_DAYS.opened, type: "days | 'never'", text: "Wait after yes opened something whose outcome is unknown, such as a provider's own form." },
      { name: 'signedUp', default: WAIT_DAYS.signedUp, type: "days | 'never'", text: 'Wait after a signup.' },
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
      { name: 'text', default: NOTICE.text, type: 'string', text: 'The notice text, shown as plain text.' },
      { name: 'html', default: NONE, type: 'string', text: 'The notice text as HTML: `p br b strong i em a ul ol li span small img h2 h3`. Links keep http, https, mailto and relative addresses.' },
      { name: 'yes', default: NOTICE.yes, type: 'string', text: 'The yes button. It shows only when the ask opens something.' },
      { name: 'no', default: NOTICE.no, type: 'string | false', text: 'The no button text. `false` hides the button.' },
      { name: 'notice.label', default: NOTICE.label, type: 'string', text: 'The name screen readers hear for the notice.' },
      { name: 'notice.side', default: NOTICE.side, type: "'left' | 'right'", text: 'The corner it sits in.' },
      { name: 'notice.peek', default: NOTICE.peek, type: 'boolean', text: 'Start with the character alone. The notice opens when the reader clicks it. Needs a character.' },
      { name: 'notice.peekText', default: NOTICE.peekText, type: 'string', text: 'Sets the small text shown under a peeking character before the notice opens ("Hello!" by default).' },
      { name: 'notice.phonePeek', default: NOTICE.phonePeek, type: 'boolean', text: 'Makes the notice peek first on phones and open in full only when the reader taps it (on by default).' },
      { name: 'notice.restAfter', default: NOTICE.restAfter, type: 'seconds', text: 'Seconds with no pointer or focus on the notice before the character rests.' },
      { name: 'notice.leaveAfter', default: NOTICE.leaveAfter, type: 'seconds', text: 'Seconds after resting before the notice leaves by itself. `0` keeps it.' },
      { name: 'notice.characterHeight', default: NOTICE.characterHeight, type: 'pixels', text: 'Character height on desktop. Phones use 40.' },
      { name: 'notice.style', default: NOTICE.style, type: "'card' | 'storybook'", text: '`"card"` is the plain card. `"storybook"` puts a wooden shelf along the card\'s top edge that a walking character can walk along.' },
      { name: 'element.selector', default: NONE, type: 'selector', text: 'An element of your page. Buttons inside it marked `data-polite-yes` or `data-polite-no` report the answer.' },
      { name: 'element.how', default: 'auto', type: "'auto' | 'dialog' | 'popover' | 'hidden'", text: '`auto` opens a `<dialog>`, shows a `[popover]` element, or removes `hidden` from anything else.' },
      { name: 'element.modal', default: true, type: 'boolean', text: 'Open a `<dialog>` as a modal.' },
      { name: 'event', default: NONE, type: 'name', text: 'Shows nothing and dispatches the DOM event `name` on `document`. Your own code shows something and calls `PolitePop.record()`.' },
    ],
  },
  {
    id: 'open',
    heading: 'open: actions',
    rows: [
      { name: 'signup', default: NONE, type: "'signup'", text: 'The signup form for your `signup` setting. The default when `signup` is set.' },
      { name: 'link', default: NONE, type: 'address | { url, newTab }', text: 'Opens this address. The yes button becomes a real link.' },
      { name: 'move', default: NONE, type: 'selector', text: 'A CSS selector for a page element to move into the notice until the notice closes. Submitting a form inside it counts as a signup.' },
      { name: 'reveal', default: NONE, type: 'selector | { selector, how, modal }', text: 'A CSS selector, or `{ selector, how, modal }`, to show a page element the same way `show: "element"` does.' },
      { name: 'click', default: NONE, type: 'selector', text: 'A CSS selector for a page element to click, such as a button that opens your own signup form.' },
      { name: 'a function', default: NONE, type: 'function', text: "Runs your function with `{ slot, askId, onHide }`. Return `'signedUp'`, `'opened'`, `'dismissed'` or `'done'`, or a promise of one." },
      { name: 'event', default: NONE, type: 'name', text: 'Dispatches the DOM event `name` on `document`.' },
    ],
  },
  {
    id: 'signup',
    heading: 'signup',
    rows: [
      { name: 'form', default: NONE, type: 'string', text: 'A pasted form address or embed code. The provider is found from it. A plain string for `signup` means this.' },
      { name: 'provider', default: NONE, type: 'id', text: 'A provider id such as `kit`, with the ids it needs, for example `formId`.' },
      { name: 'in', default: 'auto', type: "'auto' | 'notice' | 'dialog'", text: '`auto` puts the form inside the notice on desktop and in a dialog on phones.' },
      { name: 'askName', default: false, type: 'boolean', text: '`true` adds a first name field.' },
      { name: 'button', default: STRINGS.button, type: 'string', text: 'The send button.' },
      { name: 'success', default: NONE, type: 'string', text: 'Your own thanks message.' },
      { name: 'error', default: NONE, type: 'string', text: 'Your own error message.' },
      { name: 'note', default: NONE, type: 'string', text: 'A small line under the field.' },
      { name: 'consent', default: NONE, type: 'string', text: 'A label turns on a required checkbox with that label.' },
      { name: 'closeAfter', default: CLOSE_AFTER, type: 'seconds', text: 'How long the thanks message stays. `0` keeps it until closed.' },
      { name: 'timeout', default: TIMEOUT, type: 'milliseconds', text: 'How long to wait for the provider before the fallback.' },
      { name: 'fallback', default: NONE, type: 'address', text: "Your provider's own signup page, for the fallback link." },
    ],
  },
];

export const EVENTS = [
  { name: 'progress', detail: '{ askId, parts, earned, polite, attention }', text: 'Four times a second while an ask waits.' },
  { name: 'polite', detail: '{ askId }', text: 'Once, the first moment an ask is allowed.' },
  { name: 'shown', detail: '{ askId, show }', text: 'An ask showed.' },
  { name: 'yes', detail: '{ askId, open }', text: 'The reader said yes.' },
  { name: 'dismissed', detail: "{ askId, how: 'no' | 'close' | 'escape' | 'ignored' | 'cancelled' }", text: 'Fires when a reader says no to an ask, with `how` set to `\'no\' | \'close\' | \'escape\' | \'ignored\' | \'cancelled\'`. `ignored` means the reader left the notice alone until it went away by itself, and `cancelled` means the reader backed out of a signup dialog.' },
  { name: 'hidden', detail: '{ askId, how }', text: 'An ask went away.' },
  { name: 'revealed', detail: '{ askId, element }', text: 'Fires when a page element is shown by `show: "element"` or `open: "reveal"`.' },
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
  { name: 'PolitePop.use({ triggers, targets, actions, characters, providers })', text: 'Adds your own triggers, targets and actions by name, and your own characters and email providers as lists.' },
  { name: 'PolitePop.version', text: 'The version string.' },
];
