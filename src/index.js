import { createAttention } from './core/attention.js';
import { browserEnv, listen } from './core/sensors.js';
import { createFrequency } from './core/frequency.js';
import { createEvents } from './core/events.js';
import { createRegistry } from './core/registry.js';
import { normalize, problems, DEFAULTS } from './core/config.js';
import { pageAllowed, isPhone } from './core/page.js';
import { readColors } from './core/colors.js';
import { createRunner } from './core/runner.js';
import * as triggers from './triggers/index.js';
import { notice } from './targets/notice.js';
import { element as elementTarget, event as eventTarget } from './targets/element.js';
import { link, move, revealAction, click, callback, event as eventAction } from './actions/index.js';
import { PROVIDERS } from './providers/index.js';
import { createSignupAction } from './signup/action.js';
import lineWave from './characters/wave-line.js';

export const VERSION = '2.0.0';
/* global __POLITE_POP_CHARACTERS__ */
export const CHARACTERS = typeof __POLITE_POP_CHARACTERS__ === 'object' ? __POLITE_POP_CHARACTERS__ : {};
const LOUD = ['config', 'character'];
const PLUGS = { triggers: 'trigger', targets: 'target', actions: 'action', characters: 'character', providers: 'provider' };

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

export function loadCharacter(win, base, id, table = CHARACTERS) {
  const integrity = Object.hasOwn(table, id) ? table[id] : undefined;
  if (!integrity || !base) return Promise.reject(new Error(`no character named "${id}"${base ? '' : ': import it from polite-pop/characters/' + id + ' and pass it as character'}`));
  const doc = win.document;
  return new Promise((resolve, reject) => {
    let module = null;
    const script = doc.createElement('script');
    const take = event => {
      if (event.detail?.id === id) module = event.detail;
    };
    const done = () => {
      doc.removeEventListener('politepop:character', take);
      script.remove();
    };
    script.onload = () => {
      done();
      if (module) resolve(module);
      else reject(new Error(`characters/${id}.min.js did not hand over a character`));
    };
    script.onerror = () => {
      done();
      reject(new Error(`characters/${id}.min.js did not load (blocked, offline, or its integrity hash did not match)`));
    };
    doc.addEventListener('politepop:character', take);
    script.src = new URL(`characters/${id}.min.js`, base).href;
    const sameHostSandbox = win.origin === 'null' && new URL(script.src).origin === new URL(win.location.href).origin;
    if (!sameHostSandbox) {
      script.integrity = integrity;
      script.crossOrigin = 'anonymous';
    }
    doc.head.append(script);
  });
}

function start(win, config, { registry, events, base, mistakes }) {
  const doc = win.document;
  const debug = config.debug || new URLSearchParams(win.location.search).get('politepop') === 'debug';
  const offError = events.on('error', d => {
    if (debug || LOUD.includes(d.where)) win.console?.warn(`Polite Pop: ${d.where}: ${d.message}`);
  });
  for (const message of mistakes) events.emit('error', { where: 'config', message });
  const frequency = createFrequency({
    storage: config.waitDays === false ? null : safeStorage(win),
    waitDays: config.waitDays || {},
    key: config.storageKey,
    marks: config.waitDays === false ? [] : config.subscriberMarks,
    search: win.location.search,
  });

  let loading = null;
  const character = () => (loading ||= (async () => {
    const wanted = config.character;
    if (!wanted) return null;
    if (typeof wanted === 'object') return wanted;
    const known = registry.get('character', wanted);
    if (known) return known;
    if (wanted === lineWave.id && !base) return lineWave;
    try {
      const module = await Promise.race([loadCharacter(win, base, wanted), new Promise((_, reject) => win.setTimeout(() => reject(new Error(`characters/${wanted}.min.js took too long to load`)), 4000))]);
      registry.add('character', wanted, module);
      return module;
    } catch (error) {
      events.emit('error', { where: 'character', message: error.message });
      return wanted === lineWave.id ? lineWave : null;
    }
  })());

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
  if (!config.phones && isPhone(win, config.phoneWidth)) return quiet('phones are turned off');
  if (!pageAllowed(win.location.pathname, config.pages)) return quiet('this page is not included');

  for (const key of ['content', 'quietWhile']) {
    if (validSelector(doc, config[key])) continue;
    events.emit('error', { where: key, message: `"${config[key]}" is not a valid CSS selector` });
    config = { ...config, [key]: DEFAULTS[key] };
  }

  const env = browserEnv(win, config);
  let stopSensors = () => {};
  const ctx = {
    win,
    doc,
    config,
    now: env.now,
    busy: env.busy,
    isPhone: () => isPhone(win, config.phoneWidth),
    reducedMotion: Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    emit: events.emit,
    get characterReady() {
      return character();
    },
    get colors() {
      return readColors(win, config.colors);
    },
  };
  let ended = false;
  const warm = () => {
    const go = () => {
      if (ended || doc.visibilityState === 'hidden') return;
      character().then(module => {
        if (ended || typeof module?.prepare !== 'function') return;
        try {
          module.prepare({ win, reducedMotion: ctx.reducedMotion, phone: ctx.isPhone() });
        } catch (error) {
          events.emit('error', { where: 'character', message: error.message });
        }
      });
    };
    const idle = () => (typeof win.requestIdleCallback === 'function' ? win.requestIdleCallback(go, { timeout: 2000 }) : win.setTimeout(go, 200));
    if (doc.readyState === 'complete') idle();
    else win.addEventListener('load', idle, { once: true });
  };
  const makeRunner = () => createRunner({ config, registry, frequency, events, ctx, onShown: () => stopSensors(), onWarm: warm });
  const allowed = frequency.check();
  if (!allowed.ok) return quiet(allowed.reason, makeRunner);

  character();
  const engine = createAttention(env, config._attention);
  const runner = makeRunner();
  stopSensors = listen(win, engine, attention => runner.tick(attention));

  return {
    frequency,
    runner,
    state: () => ({ asks: runner.state(), attention: engine.state() }),
    destroy() {
      ended = true;
      offError();
      stopSensors();
      runner.destroy();
    },
  };
}

export function createPolitePop(win, { base = null } = {}) {
  const registry = createRegistry();
  const events = createEvents(win.document);
  let session = null;
  let input = null;
  let pending = null;

  function PolitePop(config = {}) {
    input = config;
    const normalized = normalize(config);
    const mistakes = problems(config);
    session?.destroy();
    session = null;
    const begin = () => {
      session = start(win, normalized, { registry, events, base, mistakes });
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

  function use(plugin = {}) {
    for (const [key, list] of Object.entries(plugin)) {
      const kind = PLUGS[key];
      if (!kind) throw new TypeError(`Polite Pop: use() takes ${Object.keys(PLUGS).join(', ')}, got "${key}"`);
      if (Array.isArray(list)) for (const item of list) registry.add(kind, item.id, item);
      else for (const [name, factory] of Object.entries(list)) registry.add(kind, name, factory);
    }
    return PolitePop;
  }

  use({
    triggers: { reading: triggers.reading, leaving: triggers.leaving, reached: triggers.reached, event: triggers.event, all: triggers.all, any: triggers.any },
    targets: { notice, element: elementTarget, event: eventTarget },
    actions: { link, move, reveal: revealAction, click, callback, event: eventAction },
    providers: PROVIDERS,
  });
  registry.add('action', 'signup', createSignupAction(() => registry.list('provider')));

  return Object.assign(PolitePop, {
    version: VERSION,
    use,
    on: events.on,
    show: askId => session?.runner?.show(askId, { force: true }) ?? Promise.resolve(false),
    hide: () => session?.runner?.hide() ?? Promise.resolve(),
    state: () => session?.state() ?? null,
    record: outcome => session?.frequency.record(outcome),
    reset() {
      session?.frequency.reset();
      if (input) PolitePop(input);
    },
    destroy() {
      session?.destroy();
      session = null;
      pending = null;
    },
  });
}
