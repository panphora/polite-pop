import { createAttention } from './core/attention.js';
import { browserEnv, listen } from './core/sensors.js';
import { createFrequency } from './core/frequency.js';
import { createEvents } from './core/events.js';
import { createRegistry } from './core/registry.js';
import { normalize, DEFAULTS } from './core/config.js';
import { pageAllowed, isPhone } from './core/page.js';
import { readColors } from './core/colors.js';
import { createRunner } from './core/runner.js';
import * as triggers from './triggers/index.js';
import { notice } from './targets/notice.js';
import { element as elementTarget, event as eventTarget } from './targets/element.js';
import * as actions from './actions/index.js';
import { PROVIDERS } from './providers/index.js';
import { createSignupAction } from './signup/action.js';
import wave from './characters/wave.js';

export const VERSION = '2.0.0';
const NO_WAITING = { afterShown: 0, afterDismissed: 0, afterOpened: 0, afterSignup: 0, subscriberParams: [] };

function safeStorage(win) {
  try {
    return win.localStorage;
  } catch {
    return null;
  }
}

function validSelector(doc, value) {
  if (typeof value !== 'string' || ['', 'auto', 'page'].includes(value)) return true;
  try {
    doc.querySelector(value);
    return true;
  } catch {
    return false;
  }
}

function start(win, config, { registry, events }) {
  const doc = win.document;
  const debug = config.debug || new URLSearchParams(win.location.search).get('politepop') === 'debug';
  const offError = events.on('error', d => {
    if (debug) win.console?.warn(`Polite Pop: ${d.where}: ${d.message}`);
  });
  const frequency = createFrequency({
    storage: config.frequency === false ? null : safeStorage(win),
    rules: config.frequency === false ? NO_WAITING : config.frequency,
    search: win.location.search,
  });
  const quiet = (reason, makeRunner = () => null) => {
    if (debug) win.console?.info(`Polite Pop: not asking (${reason})`);
    let runner = null;
    return {
      frequency,
      get runner() {
        return (runner ||= makeRunner());
      },
      state: () => ({ asks: {}, attention: null }),
      destroy() {
        offError();
        runner?.destroy();
      },
    };
  };
  if (!config.phone.enabled && isPhone(win, config.phone)) return quiet('phones are turned off');
  if (!pageAllowed(win.location.pathname, config.pages)) return quiet('this page is not included');

  for (const key of ['content', 'quietWhile']) {
    if (validSelector(doc, config[key])) continue;
    events.emit('error', { where: key, message: `"${config[key]}" is not a valid CSS selector` });
    config = { ...config, [key]: DEFAULTS[key] };
  }

  const env = browserEnv(win, config);
  const character = config.character === false ? null : registry.get('character', config.character) || null;
  let stopSensors = () => {};
  const ctx = {
    win,
    doc,
    config,
    character,
    now: env.now,
    busy: env.busy,
    isPhone: () => isPhone(win, config.phone),
    reducedMotion: Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    emit: events.emit,
    get colors() {
      return readColors(win, config.colors);
    },
  };
  const makeRunner = () => {
    if (config.character && !character) events.emit('error', { where: 'character', message: `no character named "${config.character}"` });
    return createRunner({ config, registry, frequency, events, ctx, onShown: () => stopSensors() });
  };
  const allowed = frequency.check();
  if (!allowed.ok) return quiet(allowed.reason, makeRunner);

  const engine = createAttention(env, config.attention);
  const runner = makeRunner();
  stopSensors = listen(win, engine, attention => runner.tick(attention));

  return {
    frequency,
    runner,
    state: () => ({ asks: runner.state(), attention: engine.state() }),
    destroy() {
      offError();
      stopSensors();
      runner.destroy();
    },
  };
}

export function createPolitePop(win, { character: ownCharacter } = {}) {
  const registry = createRegistry();
  const events = createEvents(win.document);
  let session = null;
  let input = null;
  let pending = null;

  for (const name of ['reading', 'leaving', 'reached', 'event', 'all', 'any']) registry.add('trigger', name, triggers[name]);
  registry.add('target', 'notice', notice);
  registry.add('target', 'element', elementTarget);
  registry.add('target', 'event', eventTarget);
  for (const name of ['link', 'element', 'callback', 'event']) registry.add('action', name, actions[name]);
  registry.add('character', 'wave', wave);
  for (const provider of PROVIDERS) registry.add('provider', provider.id, provider);
  registry.add('action', 'signup', createSignupAction(() => registry.list('provider')));

  function PolitePop(config = {}) {
    input = config;
    const normalized = normalize(ownCharacter && config && config.character === undefined ? { ...config, character: ownCharacter } : config);
    session?.destroy();
    session = null;
    const begin = () => {
      session = start(win, normalized, { registry, events });
    };
    if (win.document.readyState !== 'loading') {
      begin();
      return PolitePop;
    }
    if (!pending) {
      win.document.addEventListener('DOMContentLoaded', () => {
        const run = pending;
        pending = null;
        run?.();
      }, { once: true });
    }
    pending = begin;
    return PolitePop;
  }

  Object.assign(PolitePop, {
    version: VERSION,
    on: events.on,
    show: askId => session?.runner?.show(askId, { force: true }) ?? Promise.resolve(false),
    hide: () => session?.runner?.hide() ?? Promise.resolve(),
    state: () => session?.state() ?? null,
    record: what => session?.frequency.record(what),
    reset() {
      session?.frequency.reset();
      if (input) PolitePop(input);
    },
    destroy() {
      session?.destroy();
      session = null;
      pending = null;
    },
    trigger: (name, factory) => registry.add('trigger', name, factory),
    target: (name, factory) => registry.add('target', name, factory),
    action: (name, factory) => registry.add('action', name, factory),
    character: (name, module) => registry.add('character', name, module),
    provider: adapter => registry.add('provider', adapter.id, adapter),
  });
  return PolitePop;
}
