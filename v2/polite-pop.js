/*! Polite Pop v2.0.0 | MIT | https://politepop.com */
(() => {
  // <define:__POLITE_POP_CHARACTERS__>
  var define_POLITE_POP_CHARACTERS_default = { cat: "sha384-8+DopwclVYPQHvgo2Pd52R8JzfR6LFsh8gJw0cI7ZZ6ULpZCOuvFj/G+DbqJ3/+4", dog: "sha384-InMFymQ8wJSObZaV0HZM6IZmvGkak+ngVs3JqkB8K1RaPcFNmhhkVaJLbZsvlm6z", hedgehog: "sha384-xwrfb3mqieISMdnwwv++FVLeSesNU4KW593WTaaDp+7r6iuMMhWob3qEzfTvGdJm", robin: "sha384-PtIFYFcMl175xb8lA6j6sr+Fjj6riz7+cKKtjQHoU4OrqdvXAeskSe487Xu7zPm4", slug: "sha384-gySi349Aai9inXd21UB9B3B8tj0JLD3mvCwJFB2gh4Wu1zofIWshLy1yAN6pypjn", wave: "sha384-up8skepdtjaN0cJe6wpGBPE2pJRQ33AQBJa7RXCbBwgd1lMamJ+YUzmI62lhRMAQ" };

  // src/core/attention.js
  var ATTENTION = {
    idleAfter: 30,
    initialGrace: 5,
    slices: 10,
    secondsPerScreen: 1,
    settle: 0.7,
    presentWithin: 8,
    maxStep: 1,
    skimBelow: 2,
    secondsPerScroll: 10,
    readingPace: 2,
    holdSeconds: 0.5
  };
  function createAttention(env, options = {}) {
    const o = { ...ATTENTION, ...options };
    const dwell = new Array(o.slices).fill(0);
    const t0 = env.now();
    let last = t0;
    let lastInput = null;
    let lastScroll = null;
    let wasVisible = env.visible();
    let engaged = 0;
    let depth = 0;
    let still = 0;
    let recent = [];
    let pending = [];
    let lastSkim = -Infinity;
    let lastTop = env.viewport().top - env.content().top;
    let moves = [];
    const present = (now) => {
      if (!env.visible()) return false;
      if (lastInput === null) return (now - t0) / 1e3 <= o.initialGrace;
      return (now - lastInput) / 1e3 <= o.idleAfter;
    };
    const geometry = () => {
      const v = env.viewport();
      const c = env.content();
      const height = Math.max(1, c.height);
      return { v, c: { top: c.top, height }, sliceH: height / o.slices };
    };
    const needed = () => {
      const { v, sliceH } = geometry();
      return Math.max(0.3, sliceH / Math.max(1, v.height) * o.secondsPerScreen);
    };
    const wholeOnScreen = (v, c) => c.top >= v.top && c.top + c.height <= v.top + v.height;
    function travel(now, v, c) {
      const top = v.top - c.top;
      const moved = Math.abs(top - lastTop);
      lastTop = top;
      moves = moves.filter((move2) => now - move2.at < 1e3);
      if (moved) moves.push({ at: now, moved });
      const skimming = moves.reduce((sum, move2) => sum + move2.moved, 0) / v.height > o.readingPace;
      return { moved: moved > 0, skimming };
    }
    function readingSeconds(now, dt, v, c, { moved, skimming }) {
      if (wholeOnScreen(v, c)) return lastInput === null ? 0 : dt;
      if (lastScroll === null) return 0;
      if (moved) still = 0;
      if (moved && skimming) {
        takeBack();
        lastSkim = now;
        return 0;
      }
      const seconds = Math.min(dt, o.secondsPerScroll - still);
      still += seconds;
      return seconds;
    }
    const inView = (v, c, sliceH) => Array.from({ length: o.slices }, (_, i) => {
      const top = c.top + i * sliceH;
      const overlap = Math.min(top + sliceH, v.top + v.height) - Math.max(top, v.top);
      return overlap / Math.min(sliceH, v.height) >= 0.5;
    });
    function add(seconds, seen, sign = 1) {
      engaged += sign * seconds;
      seen.forEach((shown, i) => {
        if (shown) dwell[i] += sign * seconds;
      });
    }
    function takeBack() {
      recent.forEach(({ seconds, seen }) => add(seconds, seen, -1));
      recent = [];
      pending = [];
    }
    function credit2(now, seconds, seen) {
      recent = recent.filter((entry) => now - entry.at < o.holdSeconds * 1e3);
      const afterSkim = now - lastSkim < o.skimBelow * 1e3;
      if (seconds > 0) (afterSkim ? pending : recent).push({ at: now, seconds, seen });
      if (seconds > 0 && !afterSkim) add(seconds, seen);
      if (!afterSkim && pending.length) {
        pending.forEach((entry) => add(entry.seconds, entry.seen));
        pending = [];
      }
    }
    function tick() {
      const now = env.now();
      const visible = env.visible();
      let dt = (now - last) / 1e3;
      last = now;
      if (!visible || !wasVisible) dt = 0;
      wasVisible = visible;
      dt = Math.min(Math.max(dt, 0), o.maxStep);
      const { v, c, sliceH } = geometry();
      const reached2 = (v.top + v.height - c.top) / c.height;
      depth = Math.max(depth, Math.min(1, Math.max(0, reached2)));
      const pace = travel(now, v, c);
      const seconds = dt > 0 && present(now) ? readingSeconds(now, dt, v, c, pace) : 0;
      credit2(now, seconds, seconds > 0 ? inView(v, c, sliceH) : []);
      return state();
    }
    function state() {
      const now = env.now();
      const need = needed();
      const slices = dwell.map((d) => d >= need);
      const sinceInput = lastInput === null ? Infinity : (now - lastInput) / 1e3;
      const sinceScroll = lastScroll === null ? Infinity : (now - lastScroll) / 1e3;
      return {
        engagedSeconds: engaged,
        depthPct: Math.round(depth * 100),
        readPct: Math.round(slices.filter(Boolean).length / o.slices * 100),
        slices,
        present: present(now),
        paused: env.visible() && sinceInput <= o.presentWithin && sinceScroll >= o.settle && !env.busy(),
        skimming: (now - lastSkim) / 1e3 < o.skimBelow
      };
    }
    function input(kind) {
      lastInput = env.now();
      if (kind === "scroll") lastScroll = lastInput;
    }
    return { tick, state, input, options: o };
  }

  // src/core/sensors.js
  var FIELD = 'textarea, select, [contenteditable=""], [contenteditable="true"], input:not([type=range], [type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=color], [type=file], [type=image])';
  var CONTENT = ["[data-polite-content]", "article", "main", '[role="main"]'];
  var SIGNS_OF_LIFE = [
    ["wheel", "move"],
    ["pointermove", "move"],
    ["pointerdown", "touch"],
    ["touchmove", "touch"],
    ["keydown", "key"],
    ["focusin", "key"],
    ["selectionchange", "key"]
  ];
  function findContent(doc, content = "auto") {
    if (content && typeof content === "object") return content;
    if (content === "page") return doc.documentElement;
    if (content !== "auto") return doc.querySelector(content) || doc.body;
    for (const selector of CONTENT) {
      const el2 = doc.querySelector(selector);
      if (el2) return el2;
    }
    return doc.body;
  }
  var onScreen = (el2) => el2.getClientRects().length > 0;
  var modalOpen = (doc) => Boolean(doc.querySelector("dialog[open]") || [...doc.querySelectorAll('[aria-modal="true"]')].some(onScreen));
  function browserEnv(win, { content = "auto", quietWhile = "" } = {}) {
    const doc = win.document;
    let el2 = null;
    const target = () => {
      if (!el2 || !el2.isConnected) el2 = findContent(doc, content);
      return el2;
    };
    const quiet = () => Boolean(quietWhile) && [...doc.querySelectorAll(quietWhile)].some(onScreen);
    return {
      now: () => win.performance.now(),
      visible: () => doc.visibilityState === "visible",
      viewport: () => ({ top: 0, height: win.innerHeight }),
      content: () => {
        const r = target().getBoundingClientRect();
        return { top: r.top, height: r.height };
      },
      busy: () => Boolean(
        modalOpen(doc) || doc.fullscreenElement || doc.activeElement?.matches?.(FIELD) || String(win.getSelection?.() || "").length > 0 || quiet()
      )
    };
  }
  function listen(win, engine, onTick, interval = 250) {
    const doc = win.document;
    const offs = [];
    const on = (name, kind, capture) => {
      const fn = () => engine.input(kind);
      doc.addEventListener(name, fn, { passive: true, capture });
      offs.push(() => doc.removeEventListener(name, fn, { capture }));
    };
    on("scroll", "scroll", true);
    for (const [name, kind] of SIGNS_OF_LIFE) on(name, kind, false);
    const run2 = () => onTick(engine.tick());
    doc.addEventListener("visibilitychange", run2);
    const timer = win.setInterval(run2, interval);
    return () => {
      win.clearInterval(timer);
      doc.removeEventListener("visibilitychange", run2);
      offs.forEach((off) => off());
    };
  }

  // src/core/frequency.js
  var DAY = 864e5;
  var V1_KEY = "POLITE_POP_LAST_SEEN_DATE";
  var OUTCOMES = ["shown", "dismissed", "opened", "signedUp"];
  function fromNewsletter(search, marks) {
    const query = new URLSearchParams(search);
    return marks.some((mark) => {
      const [name, value] = mark.split("=");
      return query.has(name) && (value === void 0 || query.get(name) === value);
    });
  }
  function createFrequency({ storage = null, now = Date.now, waitDays = {}, key = "politepop", marks = [], search = "" } = {}) {
    const legacy = key === "politepop";
    let memory = {};
    const read = () => {
      let saved = {};
      try {
        saved = JSON.parse(storage?.getItem(key) || "null") || {};
        const v1 = legacy ? Number(storage?.getItem(V1_KEY)) || 0 : 0;
        if (v1 > (saved.shown || 0)) saved.shown = v1;
        const t = now();
        const future = OUTCOMES.filter((outcome) => saved[outcome] > t);
        if (future.length) {
          future.forEach((outcome) => {
            saved[outcome] = t;
          });
          storage?.setItem(key, JSON.stringify(saved));
        }
      } catch {
      }
      return { ...saved, ...memory };
    };
    const write = (patch) => {
      memory = { ...memory, ...patch };
      try {
        storage?.setItem(key, JSON.stringify({ ...read(), ...patch }));
        if (patch.shown && legacy) storage?.setItem(V1_KEY, String(patch.shown));
      } catch {
      }
    };
    const waitMs = (at, days) => {
      if (!at || !days) return 0;
      if (days === "never") return Infinity;
      return Math.max(0, at + days * DAY - now());
    };
    if (fromNewsletter(search, marks)) write({ signedUp: now() });
    return {
      check() {
        const saved = read();
        const [reason, wait2] = OUTCOMES.map((outcome) => [outcome, waitMs(saved[outcome], waitDays[outcome])]).sort((a, b) => b[1] - a[1])[0];
        return wait2 > 0 ? { ok: false, reason, waitMs: wait2 } : { ok: true };
      },
      record(outcome) {
        if (!OUTCOMES.includes(outcome)) throw new TypeError(`Polite Pop: record() takes ${OUTCOMES.join(", ")}, got "${outcome}"`);
        write({ [outcome]: now() });
      },
      reset() {
        memory = {};
        try {
          storage?.removeItem(key);
          if (legacy) storage?.removeItem(V1_KEY);
        } catch {
        }
      }
    };
  }

  // src/core/events.js
  function createEvents(doc) {
    const handlers = /* @__PURE__ */ new Map();
    function emit(name, detail = {}) {
      for (const fn of [...handlers.get(name) || []]) {
        try {
          fn(detail);
        } catch (error) {
          if (name !== "error") emit("error", { where: `on('${name}')`, message: error.message });
        }
      }
      const CustomEvent = doc?.defaultView?.CustomEvent;
      if (CustomEvent) doc.dispatchEvent(new CustomEvent(`politepop:${name}`, { detail }));
    }
    function on(name, fn) {
      if (!handlers.has(name)) handlers.set(name, /* @__PURE__ */ new Set());
      handlers.get(name).add(fn);
      return () => handlers.get(name).delete(fn);
    }
    return { on, emit };
  }

  // src/core/registry.js
  var KINDS = ["trigger", "target", "action", "character", "provider"];
  function createRegistry() {
    const maps = Object.fromEntries(KINDS.map((kind) => [kind, /* @__PURE__ */ new Map()]));
    return {
      add(kind, name, value) {
        if (!maps[kind]) throw new TypeError(`Polite Pop: unknown plug kind "${kind}"`);
        maps[kind].set(name, value);
      },
      get(kind, name) {
        return maps[kind].get(name);
      },
      list: (kind) => [...maps[kind].values()]
    };
  }
  function parsePlug(spec) {
    if (typeof spec === "string") return { name: spec, options: {} };
    if (typeof spec === "function") return { name: "callback", options: { run: spec } };
    if (Array.isArray(spec)) return { name: "any", options: spec };
    if (spec && typeof spec === "object") {
      const keys = Object.keys(spec);
      if (keys.length === 1) return { name: keys[0], options: spec[keys[0]] ?? {} };
    }
    throw new TypeError(`Polite Pop: expected a name or an object with one key, got ${JSON.stringify(spec)}`);
  }

  // src/core/config.js
  var WAIT_DAYS = { shown: 3, dismissed: 14, opened: 60, signedUp: "never" };
  var DEFAULTS = {
    content: "auto",
    character: "wave",
    colors: "auto",
    quietWhile: "",
    pages: { include: ["/**"], exclude: [] },
    phones: true,
    phoneWidth: 640,
    signup: null,
    credit: true,
    waitDays: WAIT_DAYS,
    storageKey: "politepop",
    subscriberMarks: ["ck_subscriber_id", "mc_eid"],
    debug: false
  };
  var MAIN = "main";
  var ASK_KEYS = ["text", "html", "yes", "no", "notice", "when", "show", "open"];
  var KNOWN = /* @__PURE__ */ new Set([...Object.keys(DEFAULTS), ...ASK_KEYS, "asks", "_attention"]);
  var V1 = /^(?:politePop|exitIntent|modal|mobile|signupForm|newEmailSignup|daysToWait|loadWhen|disableOnMobile|minScreen|minScroll|useLocalUrls|staticRenderMode|render[A-Z]|loadFullStats|fullStats|styles$)/;
  var isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  function problems(input) {
    if (!isObject(input)) return [];
    const found = [];
    for (const key of Object.keys(input)) {
      if (KNOWN.has(key)) continue;
      found.push(V1.test(key) ? `"${key}" is a Polite Pop 1 setting: bring a 1.x setup over at https://politepop.com/setup/` : `unknown setting "${key}"`);
    }
    if ("asks" in input && !isObject(input.asks)) found.push('asks must be an object of named asks, like { exit: { when: "leaving" } }');
    else for (const [id, ask] of Object.entries(input.asks || {})) {
      if (ask === false && id === MAIN) continue;
      if (!isObject(ask)) found.push(`asks.${id} must be an object`);
      else for (const key of Object.keys(ask)) if (!ASK_KEYS.includes(key)) found.push(`unknown setting "asks.${id}.${key}"`);
    }
    return found;
  }
  function words(top, entry) {
    const own = "text" in entry || "html" in entry ? entry : top;
    const out = {};
    for (const key of ["text", "html"]) if (own[key] !== void 0) out[key] = own[key];
    for (const key of ["yes", "no"]) if ((entry[key] ?? top[key]) !== void 0) out[key] = entry[key] ?? top[key];
    return out;
  }
  function makeAsk(id, top, entry, signup) {
    const open = entry.open !== void 0 ? entry.open : top.open;
    return {
      id,
      when: entry.when ?? top.when ?? "reading",
      show: entry.show ?? top.show ?? "notice",
      open: open === void 0 ? signup ? "signup" : null : open || null,
      notice: { ...top.notice, ...entry.notice, ...words(top, entry) }
    };
  }
  function normalize(input = {}) {
    if (!isObject(input)) throw new TypeError("Polite Pop: PolitePop() takes one config object");
    const config = { ...DEFAULTS, ...input };
    config.pages = { ...DEFAULTS.pages, ...input.pages };
    config.waitDays = input.waitDays === false ? false : { ...WAIT_DAYS, ...input.waitDays };
    if (typeof config.signup === "string") config.signup = { form: config.signup };
    const named = isObject(input.asks) ? input.asks : {};
    const entries = [[MAIN, isObject(named[MAIN]) ? named[MAIN] : {}], ...Object.entries(named).filter(([id, ask]) => id !== MAIN && isObject(ask))];
    config.asks = entries.filter(([id]) => !(id === MAIN && named[MAIN] === false)).map(([id, entry]) => makeAsk(id, input, entry, config.signup));
    for (const key of ASK_KEYS) delete config[key];
    return config;
  }

  // src/core/page.js
  var escape = (text) => text.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  var trim = (path) => path.length > 1 ? path.replace(/\/+$/, "") : path;
  var asPath = (glob) => {
    const path = glob.trim().replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, "");
    return path.startsWith("/") ? path : "/" + path;
  };
  function globToRegExp(glob) {
    const body = trim(asPath(glob)).split("**").map((part2) => part2.split("*").map(escape).join("[^/]*")).join(".*");
    return new RegExp(`^${body.replace(/\/\.\*$/, "(?:/.*)?")}$`);
  }
  function pageAllowed(path, { include, exclude }) {
    const hit = (globs) => globs.some((glob) => globToRegExp(glob).test(trim(path)));
    return hit(include) && !hit(exclude);
  }
  var isPhone = (win, width) => win.innerWidth < width;

  // src/core/colors.js
  var OFF_WHITE = [246, 247, 249];
  var OFF_BLACK = [11, 12, 19];
  function parseColor(value) {
    const match = String(value).match(/rgba?\(([^)]+)\)/);
    if (!match) return null;
    const [r, g, b, a = 1] = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return a === 0 ? null : [r, g, b];
  }
  var channel = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  var luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  var contrast = (a, b) => {
    const [hi, lo] = [luminance(a) + 0.05, luminance(b) + 0.05].sort((x, y) => y - x);
    return hi / lo;
  };
  var hex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  var mix = (a, b, amount) => a.map((v, i) => v + (b[i] - v) * amount);
  function toRgb(win, value) {
    const direct = parseColor(value);
    if (direct || !/^(oklch|oklab|lab|lch|color|hwb)\(/.test(String(value))) return direct;
    try {
      const canvas = win.document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const c = canvas.getContext("2d");
      c.fillStyle = value;
      c.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
      return a === 0 ? null : [r, g, b];
    } catch {
      return null;
    }
  }
  function readColors(win, given = "auto") {
    const doc = win.document;
    const style = (el2) => el2 ? win.getComputedStyle(el2) : null;
    const page = toRgb(win, style(doc.body)?.backgroundColor) || toRgb(win, style(doc.documentElement)?.backgroundColor) || OFF_WHITE;
    const scheme = luminance(page) < 0.18 ? "dark" : "light";
    const body = toRgb(win, style(doc.body)?.color);
    const text = body && contrast(body, page) >= 4.5 ? body : scheme === "dark" ? OFF_WHITE : OFF_BLACK;
    const auto = {
      text: hex(text),
      page: hex(page),
      card: hex(mix(page, text, scheme === "dark" ? 0.08 : 0.035)),
      border: hex(mix(page, text, 0.22)),
      button: hex(text),
      buttonText: hex(page),
      scheme
    };
    if (given === "auto" || !given) return auto;
    const colors = { ...auto, ...given };
    const button = parseHex(colors.button);
    if (button && !given.buttonText) colors.buttonText = hex(contrast(button, OFF_WHITE) >= contrast(button, OFF_BLACK) ? OFF_WHITE : OFF_BLACK);
    return colors;
  }
  function parseHex(value) {
    const match = /^#([0-9a-f]{6})$/i.exec(String(value));
    return match ? [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16)) : null;
  }

  // src/core/runner.js
  var RECORDED = ["signedUp", "opened", "dismissed"];
  function createRunner({ config, registry, frequency, events, ctx, onShown = () => {
  }, onWarm = () => {
  } }) {
    let current = null;
    let destroyed = false;
    let shownHere = false;
    let warmed = false;
    const fail = (where, error) => events.emit("error", { where, message: error.message });
    const build = (kind, spec, extra) => {
      const { name, options } = parsePlug(spec);
      const factory = registry.get(kind, name);
      if (!factory) throw new Error(`no ${kind} named "${name}"`);
      return factory(options, { ...ctx, ...extra });
    };
    const makeTrigger = (spec) => build("trigger", spec, { makeTrigger });
    const asks = [];
    for (const ask of config.asks) {
      try {
        asks.push({ ...ask, trigger: makeTrigger(ask.when), status: "waiting", politeSent: false, result: null });
      } catch (error) {
        fail(`ask ${ask.id}`, error);
      }
    }
    function tick(attention) {
      for (const ask of asks) {
        if (ask.status !== "waiting") continue;
        let result;
        try {
          result = ask.trigger.evaluate(attention);
        } catch (error) {
          ask.status = "failed";
          fail(`trigger ${ask.id}`, error);
          continue;
        }
        ask.result = result;
        if (!warmed && result.parts.every((p) => p.id !== "time" || p.value >= p.required / 2)) {
          warmed = true;
          onWarm();
        }
        events.emit("progress", { askId: ask.id, parts: result.parts, earned: result.earned, polite: result.polite, attention });
        if (result.polite && !ask.politeSent) {
          ask.politeSent = true;
          events.emit("polite", { askId: ask.id });
        }
        if (result.polite && !current && !ctx.busy() && frequency.check().ok) show(ask.id).catch((error) => fail(`ask ${ask.id}`, error));
      }
    }
    async function show(askId, { force = false } = {}) {
      const ask = askId ? asks.find((a) => a.id === askId) : asks[0];
      if (!ask || current) return false;
      if (!force && (shownHere || !frequency.check().ok)) return false;
      const run2 = { ask, target: null, action: null, ended: false, opening: false, signedUp: false, hideFns: [] };
      current = run2;
      shownHere = true;
      try {
        const character = await ctx.characterReady;
        if (destroyed) {
          current = null;
          return false;
        }
        run2.action = ask.open ? build("action", ask.open, { askId: ask.id, onHide: (fn) => run2.hideFns.push(fn), react: (moment) => run2.target?.react?.(moment), record: (outcome) => frequency.record(outcome) }) : null;
        const target = parsePlug(ask.show);
        run2.target = build("target", target.name === "notice" ? { notice: { ...ask.notice, ...target.options } } : ask.show, {
          askId: ask.id,
          character,
          hasAction: Boolean(run2.action),
          yesHref: run2.action?.href,
          newTab: run2.action?.newTab
        });
      } catch (error) {
        current = null;
        ask.status = "failed";
        fail(`ask ${ask.id}`, error);
        return false;
      }
      ask.status = "shown";
      frequency.record("shown");
      run2.target.onYes(() => yes(run2));
      run2.target.onNo((how) => finish(run2, "dismissed", how));
      run2.target.onRest?.(() => finish(run2, "ignored", "ignored"));
      onShown();
      await run2.target.show();
      events.emit("shown", { askId: ask.id, show: parsePlug(ask.show).name });
      return true;
    }
    async function yes(run2) {
      if (run2.ended || run2.opening || !run2.action) return;
      run2.opening = true;
      const name = parsePlug(run2.ask.open).name;
      events.emit("yes", { askId: run2.ask.id, open: name });
      let outcome;
      try {
        outcome = await run2.action.run({ slot: run2.target.slot?.(), askId: run2.ask.id });
      } catch (error) {
        fail(`open ${name}`, error);
        outcome = "dismissed";
      }
      if (outcome === "signedUp") {
        run2.signedUp = true;
        frequency.record("signedUp");
        await run2.target.react?.("success");
      }
      await finish(run2, RECORDED.includes(outcome) ? outcome : null, outcome === "dismissed" ? "cancelled" : "done");
    }
    async function finish(run2, outcome, how) {
      if (run2.ended) return;
      run2.ended = true;
      if (outcome && outcome !== "ignored" && !(outcome === "signedUp" && run2.signedUp)) frequency.record(outcome);
      if (outcome === "dismissed" || outcome === "ignored") events.emit("dismissed", { askId: run2.ask.id, how });
      run2.hideFns.forEach((fn) => fn());
      await run2.target.hide(how);
      if (current === run2) current = null;
      events.emit("hidden", { askId: run2.ask.id, how });
    }
    return {
      tick,
      show,
      hide: () => current?.target ? finish(current, null, "api") : Promise.resolve(),
      state: () => Object.fromEntries(asks.map((ask) => [ask.id, { status: ask.status, ...ask.result || { parts: [], earned: false, polite: false } }])),
      destroy() {
        destroyed = true;
        asks.forEach((ask) => ask.trigger.stop?.());
        if (current?.target) finish(current, null, "destroy");
      }
    };
  }

  // src/triggers/index.js
  var READING = { seconds: 20, depth: 0 };
  var LEAVING = { seconds: 10 };
  var REACHED = { selector: "", visible: 0.5, seconds: 0 };
  var part = (id, value, required) => ({ id, value: Math.min(value, required), required, met: value >= required });
  function reading(options = {}) {
    const want = { read: 0, ...READING, ...options };
    return {
      evaluate(s) {
        const parts = [
          part("time", s.engagedSeconds, want.seconds),
          part("read", s.readPct, want.read),
          part("depth", s.depthPct, want.depth)
        ].filter((p) => p.required > 0);
        const earned = parts.every((p) => p.met);
        return { parts, earned, polite: earned && s.paused };
      }
    };
  }
  function leaving(options = {}, ctx) {
    const want = { ...LEAVING, ...options };
    let leftAt = null;
    const onOut = (event4) => {
      if (event4.relatedTarget || event4.clientY > 20) return;
      if (event4.target?.closest?.("input, select, textarea")) return;
      leftAt = ctx.now();
    };
    ctx.doc.addEventListener("mouseout", onOut);
    return {
      evaluate(s) {
        const recent = leftAt !== null && ctx.now() - leftAt <= 1500;
        const parts = [part("time", s.engagedSeconds, want.seconds), part("leaving", recent ? 1 : 0, 1)];
        const earned = !ctx.isPhone() && parts.every((p) => p.met);
        return { parts, earned, polite: earned };
      },
      stop() {
        ctx.doc.removeEventListener("mouseout", onOut);
      }
    };
  }
  function reached(options = {}, ctx) {
    const want = { ...REACHED, ...typeof options === "string" ? { selector: options } : options };
    let inView = false;
    let seen = false;
    let inViewSeconds = 0;
    let lastEngaged = null;
    const el2 = want.selector ? ctx.doc.querySelector(want.selector) : null;
    const IO = ctx.win.IntersectionObserver;
    const observer = el2 && IO ? new IO((entries) => {
      inView = entries.some((entry) => {
        if (!entry.isIntersecting) return false;
        const fit = Math.min(entry.boundingClientRect.height, entry.rootBounds?.height ?? Infinity);
        return fit === 0 || entry.intersectionRect.height / fit >= want.visible;
      });
      seen || (seen = inView);
    }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1] }) : null;
    observer?.observe(el2);
    return {
      evaluate(s) {
        if (inView && lastEngaged !== null) inViewSeconds += s.engagedSeconds - lastEngaged;
        lastEngaged = s.engagedSeconds;
        const parts = [part("reached", seen ? 1 : 0, 1)];
        if (want.seconds > 0) parts.push(part("time", inViewSeconds, want.seconds));
        const earned = parts.every((p) => p.met);
        return { parts, earned, polite: earned && s.paused };
      },
      stop() {
        observer?.disconnect();
      }
    };
  }
  function event(options = {}, ctx) {
    const name = typeof options === "string" ? options : options.name;
    let fired = false;
    const onFire = () => {
      fired = true;
    };
    ctx.doc.addEventListener(name, onFire);
    return {
      evaluate: () => ({ parts: [part("event", fired ? 1 : 0, 1)], earned: fired, polite: fired }),
      stop() {
        ctx.doc.removeEventListener(name, onFire);
      }
    };
  }
  var combine = (mode) => (options, ctx) => {
    const children = options.map((spec) => ctx.makeTrigger(spec));
    const pick = mode === "all" ? "every" : "some";
    return {
      evaluate(s) {
        const results = children.map((child) => child.evaluate(s));
        return {
          parts: results.flatMap((r) => r.parts),
          earned: results[pick]((r) => r.earned),
          polite: results[pick]((r) => r.polite)
        };
      },
      stop() {
        children.forEach((child) => child.stop?.());
      }
    };
  };
  var all = combine("all");
  var any = combine("any");

  // src/targets/notice-css.js
  var NOTICE_CSS = `
:host {
  all: initial !important;
  display: block !important;
  position: fixed !important;
  inset: auto auto 16px 16px !important;
  width: auto !important;
  height: auto !important;
  max-width: calc(100vw - 32px) !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  background: transparent !important;
  overflow: visible !important;
  float: none !important;
  z-index: 2147483647 !important;
  font: 15px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;
  color: var(--pp-text) !important;
  direction: ltr !important;
  text-align: left !important;
}
:host([data-side="right"]) { inset: auto 16px 16px auto !important; }
:host([data-phone]) { inset: auto auto 8px 8px !important; max-width: calc(100vw - 16px) !important; }
:host([data-phone][data-side="right"]) { inset: auto 8px 8px auto !important; }
@media print { :host { display: none !important; } }
:host([data-peek]) { pointer-events: none !important; }
* { box-sizing: border-box; }
.wrap {
  position: relative;
  transform: translateY(calc(100% + 160px));
  transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
:host([data-in]) .wrap { transform: none; }
.notice {
  position: relative;
  width: 300px;
  max-width: 100%;
  padding: 14px 40px 14px 16px;
  background: var(--pp-card);
  color: var(--pp-text);
  border: 1px solid var(--pp-border);
  border-radius: 4px;
  box-shadow: 0 6px 24px rgb(11 12 19 / 0.12);
  transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1), visibility 0s;
}
:host([data-peek]) .notice { visibility: hidden; transform: translateY(calc(100% + 160px)); }
.notice.bare { padding-right: 16px; }
:host([data-phone]) .notice { width: 280px; padding: 12px 34px 12px 14px; }
:host([data-phone]) .notice.bare { padding-right: 14px; }
.top { position: absolute; inset: 0; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .wrap, .notice, .figure, .hello { transition: none; } }
.text { font-size: 15px; }
:host([data-phone]) .text { font-size: 14px; }
.text p { margin: 0 0 10px; }
.text a { color: inherit; }
.text img { max-width: 100%; height: auto; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
.yes, .no {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  border-radius: 3px;
  cursor: pointer;
  text-decoration: none;
}
.yes { background: var(--pp-button); color: var(--pp-button-text); border: 1px solid var(--pp-button); }
.no { background: transparent; color: var(--pp-text); border: 1px solid var(--pp-border); }
.close {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 3px;
  color: inherit;
  font: 18px/1 system-ui, sans-serif;
  cursor: pointer;
}
:host([data-phone]) .close { top: 2px; right: 2px; width: 32px; height: 32px; }
:host([data-phone]) .yes, :host([data-phone]) .no { min-height: 36px; padding: 0 10px; font-size: 13px; }
.yes:focus-visible, .no:focus-visible, .close:focus-visible, .peek:focus-visible, .leave:focus-visible { outline: 2px solid var(--pp-text); outline-offset: 2px; }
.figure { position: absolute; z-index: 1; left: 12px; bottom: 100%; line-height: 0; pointer-events: none; transition: left 500ms ease, right 500ms ease, transform 500ms ease; }
:host([data-side="right"]) .figure { left: auto; right: 12px; }
:host([data-seat="beside"]:not([data-phone])) .figure { left: calc(100% + 8px); right: auto; bottom: 0; }
:host([data-seat="beside"][data-side="right"]:not([data-phone])) .figure { left: auto; right: calc(100% + 8px); }
:host([data-seat="corner"]:not([data-phone])) .figure { left: auto; right: 44px; bottom: calc(100% - 4px); }
:host([data-seat="corner"][data-side="right"]:not([data-phone])) .figure { left: 16px; right: auto; }
.slot { margin-top: 10px; }
.slot:empty { display: none; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.hello { position: absolute; top: calc(6px - var(--pp-lift, 0px)); left: calc(8px - var(--pp-edge, 0px)); display: flex; align-items: center; gap: 6px; pointer-events: auto; opacity: 0; visibility: hidden; transition: opacity 180ms ease, visibility 0s 180ms; }
.hello.on { opacity: 1; visibility: visible; transition: opacity 180ms ease; }
:host([data-side="right"]) .hello { left: auto; right: calc(8px - var(--pp-edge, 0px)); flex-direction: row-reverse; }
:host(:not([data-seat])) .hello { top: auto; bottom: 0; left: 0; }
:host(:not([data-seat])[data-side="right"]) .hello { left: auto; right: 0; }
.peek, .leave { position: relative; font: inherit; color: var(--pp-text); background: var(--pp-card); border: 1px solid var(--pp-border); box-shadow: 0 2px 10px rgb(11 12 19 / 0.12); cursor: pointer; }
.peek { min-height: 26px; padding: 0 11px; font-size: 13px; font-weight: 600; line-height: 1; white-space: nowrap; border-radius: 999px; }
.peek:empty { min-height: 0; padding: 0; border: 0; box-shadow: none; }
.peek::before { content: ''; position: absolute; left: -8px; bottom: calc(100% + 6px); width: var(--pp-hit-w, 0px); height: var(--pp-hit-h, 0px); }
:host([data-side="right"]) .peek::before { left: auto; right: -8px; }
.leave { display: grid; place-items: center; width: 24px; height: 24px; padding: 0; font: 15px/1 system-ui, sans-serif; border-radius: 50%; }
.leave::after { content: ''; position: absolute; inset: -8px; }
:host([data-head]) .leave { position: absolute; left: var(--pp-leave-x); top: var(--pp-leave-y); }
:host([data-head][data-side="right"]) .leave { left: auto; right: var(--pp-leave-x); }
:host([data-phone]) .peek { min-height: 30px; font-size: 14px; }
:host([data-phone]) .leave { width: 28px; height: 28px; }
:host([data-peek][data-seat]) .figure { left: calc(0px - var(--pp-edge, 0px)); right: auto; bottom: calc(100% + var(--pp-lift, 0px)); transform: translateX(-50%); pointer-events: auto; cursor: pointer; }
:host([data-peek][data-seat][data-side="right"]) .figure { left: auto; right: calc(0px - var(--pp-edge, 0px)); transform: translateX(50%) scaleX(-1); }
svg.shelf,svg.stage{position:absolute;left:-1px;bottom:100%;display:block;overflow:visible;pointer-events:none}
canvas.walk{position:absolute;left:-1px;bottom:100%;display:block;pointer-events:none}
.w0{stop-color:#E7CCA2}.w1{stop-color:#D8B585}.f0{stop-color:#C29360}.f1{stop-color:#B2834F}
.seam{fill:none;stroke:rgba(59,47,42,.35);stroke-width:1}.rim{fill:#3B2F2A}
:host([data-scheme="dark"]) .w0{stop-color:#6B5139}:host([data-scheme="dark"]) .w1{stop-color:#4A3828}:host([data-scheme="dark"]) .f0{stop-color:#33271D}:host([data-scheme="dark"]) .f1{stop-color:#2A2018}
:host([data-scheme="dark"]) .seam{stroke:rgba(20,12,6,.35)}:host([data-scheme="dark"]) .rim{fill:rgba(255,226,190,.16)}:host([data-scheme="dark"]) .front-rim{fill:none}
:host([data-style="storybook"]) svg.shelf,:host([data-style="storybook"]) svg.stage,:host([data-style="storybook"]) canvas.walk{left:-1.5px}
:host([data-style="storybook"][data-scheme="dark"]) svg.shelf{box-shadow:0 7px 10px -6px rgba(5,4,3,.7)}
:host([data-style="storybook"]) .notice{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .25 0 0 0 0.12 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),#FBF5E9;border:1.5px solid #3B2F2A;border-top-width:0;border-radius:0 0 3px 3px;color:#3B2F2A;box-shadow:none}
:host([data-style="storybook"]) .yes, :host([data-style="storybook"]) .no{border:1.5px solid #3B2F2A;border-radius:6px}
:host([data-style="storybook"][data-scheme="dark"]) .notice{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .25 0 0 0 0.2 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),#36261B;color:#EAE2D6;border-color:#4A3426}
:host([data-style="storybook"][data-scheme="dark"]) .yes, :host([data-style="storybook"][data-scheme="dark"]) .no{border-color:#7D6550}
:host([data-style="storybook"]:not([data-seat="beside"])) .figure,:host([data-style="storybook"][data-phone]) .figure{bottom:calc(100% + 20px)}
`;

  // src/core/sanitize.js
  var KEEP = /* @__PURE__ */ new Set(["P", "BR", "B", "STRONG", "I", "EM", "A", "UL", "OL", "LI", "SPAN", "SMALL", "IMG", "H2", "H3"]);
  var ATTRS = { A: ["href", "title"], IMG: ["src", "alt", "width", "height"] };
  var URL_ATTRS = /* @__PURE__ */ new Set(["href", "src"]);
  var SCHEME = /^([a-z][a-z0-9+.-]*):/i;
  var SAFE_SCHEMES = /* @__PURE__ */ new Set(["http", "https", "mailto"]);
  var safeUrl = (value) => {
    const scheme = SCHEME.exec(value.replace(/[\u0000-\u0020]/g, ""));
    return !scheme || SAFE_SCHEMES.has(scheme[1].toLowerCase());
  };
  function clean(node) {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) continue;
      if (child.nodeType !== 1) {
        child.remove();
        continue;
      }
      if (!KEEP.has(child.tagName)) {
        const unwrap = child.namespaceURI === "http://www.w3.org/1999/xhtml" && /^(DIV|SECTION|ARTICLE|LABEL|U|S|SUB|SUP|CODE|MARK|ABBR|TIME|CITE|Q)$/.test(child.tagName);
        if (unwrap) {
          clean(child);
          child.replaceWith(...child.childNodes);
        } else {
          child.remove();
        }
        continue;
      }
      for (const attr2 of [...child.attributes]) {
        const allowed = (ATTRS[child.tagName] || []).includes(attr2.name);
        const safe = !URL_ATTRS.has(attr2.name) || safeUrl(attr2.value);
        if (!allowed || !safe) child.removeAttribute(attr2.name);
      }
      if (child.tagName === "A") child.setAttribute("rel", "noopener");
      clean(child);
    }
  }
  function sanitize(doc, html) {
    const template = doc.createElement("template");
    template.innerHTML = String(html ?? "");
    clean(template.content);
    return template.content;
  }

  // src/targets/shelf.js
  var SHELF = { h: 32, top: 21, front: 20, inset: 0.04, line: 1.5, grow: 1, round: 3, floor: 20, lead: 14, seams: [0.125, 0.275, 0.425, 0.575, 0.725, 0.875] };
  var EDGE = { x: 0, slant: 0.1, lead: 25 };
  var NS = "http://www.w3.org/2000/svg";
  var n3 = (v) => +v.toFixed(3);
  function shelfGeometry(W) {
    const { top: H, front: F, h: D, inset, line: t, grow: o, round, seams } = SHELF;
    const Wt = W + 2 * o;
    const a = Wt * inset;
    const s = t * Math.hypot(a, H) / H;
    const ai = a * (1 - t / H) + s;
    const poly = (p) => "M" + p.map((q) => n3(q[0] - o) + " " + n3(q[1])).join("L") + "Z";
    const box = (x0, y0, x1, y1) => "M" + n3(x0) + " " + y1 + "V" + y0 + "H" + n3(x1) + "V" + y1 + "Z";
    const curved = (p) => "M" + p.map((q, i) => {
      const to = (b) => {
        const L = Math.hypot(b[0] - q[0], b[1] - q[1]);
        return n3(q[0] + (b[0] - q[0]) * round / L - o) + " " + n3(q[1] + (b[1] - q[1]) * round / L);
      };
      return to(p[(i + p.length - 1) % p.length]) + "Q" + n3(q[0] - o) + " " + n3(q[1]) + " " + to(p[(i + 1) % p.length]);
    }).join("L") + "Z";
    const top = curved([[a, 0], [Wt - a, 0], [Wt, H], [0, H]]);
    return {
      W,
      a,
      l: -o,
      H,
      top,
      rim: top + poly([[ai, t], [Wt - ai, t], [Wt - a * t / H - s, H - t], [a * t / H + s, H - t]]),
      seams: seams.map((u) => "M" + n3(u * Wt - o) + " " + H + "L" + n3(a + u * (Wt - 2 * a) - o) + " 0").join(""),
      front: box(0, F, W, D),
      frontRim: box(0, F, W, D) + box(t, F + t, W - t, D - t)
    };
  }
  function revealPath(g, px) {
    const e = Math.hypot(g.a, g.H) / g.H * px;
    const B = 1e4;
    const A = g.a + g.l;
    return "M" + n3(A - e) + " " + -B + "H" + B + "V" + B + "H" + n3(g.l - e) + "V" + g.H + "L" + n3(A - e) + " 0H" + n3(A) + "Z";
  }
  var shelfMarkup = (g) => '<defs><linearGradient id="w" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + g.H + '"><stop class="w0"/><stop class="w1" offset="1"/></linearGradient><linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" y1="' + (SHELF.front + SHELF.line) + '" x2="0" y2="' + (SHELF.h - SHELF.line) + '"><stop class="f0"/><stop class="f1" offset="1"/></linearGradient></defs><path fill="url(#w)" d="' + g.top + '"/><path class="seam" d="' + g.seams + '"/><path class="rim" fill-rule="evenodd" d="' + g.rim + '"/><path fill="url(#f)" d="' + g.front + '"/><path class="rim front-rim" fill-rule="evenodd" d="' + g.frontRim + '"/>';
  function drawStage(svg, { width, shelf, walk, right, screen, dpr, paint = true, from = null }) {
    const tall = shelf ? SHELF.h : 1;
    const floor = shelf ? SHELF.h - SHELF.floor : 1;
    const g = shelf ? shelfGeometry(width) : null;
    const B = 1e4;
    const cut = from !== null ? "M" + n3(from) + " " + -B + "H" + B + "V" + B + "H" + n3(from) + "Z" : g ? revealPath(g, 1 / dpr) : "M" + n3(EDGE.x + EDGE.slant * (floor + B)) + " " + -B + "H" + B + "V" + B + "H" + n3(EDGE.x + EDGE.slant * (floor - B)) + "Z";
    for (const [name, value] of Object.entries({ width: n3(width), height: tall, viewBox: "0 0 " + n3(width) + " " + tall })) svg.setAttribute(name, value);
    const layer = walk ? svg.querySelector(".layer") || svg.ownerDocument.createElementNS(NS, "g") : null;
    svg.innerHTML = (g && paint ? shelfMarkup(g) : "") + (walk ? '<clipPath id="e"><path d="' + cut + '"/></clipPath>' : "");
    if (!layer) return null;
    layer.setAttribute("class", "layer");
    if (right) layer.setAttribute("transform", "translate(" + n3(width) + " 0) scale(-1 1)");
    svg.append(layer);
    return { layer, edge: "url(#e)", cut, floor, back: g ? 0 : floor, width, enter: from ?? (g ? g.a + g.l + SHELF.lead : EDGE.x + EDGE.lead), screen };
  }
  var makeStage = (doc, name = "shelf") => {
    const svg = doc.createElementNS(NS, "svg");
    svg.setAttribute("class", name);
    svg.setAttribute("aria-hidden", "true");
    return svg;
  };

  // src/targets/notice.js
  var NOTICE = {
    text: "Enjoying this? Want the next piece by email?",
    yes: "Yes, please",
    no: "No thanks",
    label: "A note from this site",
    side: "left",
    peek: false,
    peekText: "Hello!",
    phonePeek: true,
    restAfter: 9,
    leaveAfter: 45,
    characterHeight: 54,
    style: "card"
  };
  var PHONE_HEIGHT = 40;
  var PILL_GAP = 6;
  var PILL_INSET = 8;
  var sheets = /* @__PURE__ */ new WeakMap();
  function sheetFor(win) {
    if (!sheets.has(win)) {
      const sheet = new win.CSSStyleSheet();
      sheet.replaceSync(NOTICE_CSS);
      sheets.set(win, sheet);
    }
    return sheets.get(win);
  }
  function make(doc, tag, attrs = {}, ...children) {
    const node = doc.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === false || value == null) continue;
      node.setAttribute(name, value === true ? "" : value);
    }
    node.append(...children.filter((child) => child !== null && child !== ""));
    return node;
  }
  var COLOR_PROPS = { text: "--pp-text", page: "--pp-page", card: "--pp-card", border: "--pp-border", button: "--pp-button", buttonText: "--pp-button-text" };
  function applyColors(host, colors) {
    for (const [key, prop] of Object.entries(COLOR_PROPS)) if (colors[key]) host.style.setProperty(prop, colors[key]);
  }
  var wait = (win, ms) => new Promise((resolve) => win.setTimeout(resolve, ms));
  var settle = (win, promise, ms) => Promise.race([Promise.resolve(promise).catch(() => {
  }), wait(win, ms)]);
  function notice(options = {}, ctx) {
    const o = { ...NOTICE, ...options };
    const style = o.style === "storybook" ? "storybook" : "card";
    const { doc, win } = ctx;
    const phone = ctx.isPhone();
    let peeking = Boolean(o.peek || phone && o.phonePeek);
    const reduced = ctx.reducedMotion;
    const handlers = { yes: [], no: [], rest: [] };
    const timers = /* @__PURE__ */ new Set();
    let character = null;
    const characterError = (error) => ctx.emit("error", { where: "character", message: error?.message ?? String(error) });
    const play = (moment) => {
      if (typeof character?.play !== "function") return void 0;
      try {
        return Promise.resolve(character.play(moment)).catch(characterError);
      } catch (error) {
        characterError(error);
        return void 0;
      }
    };
    const destroyCharacter = () => {
      const current = character;
      character = null;
      if (typeof current?.destroy !== "function") return;
      try {
        Promise.resolve(current.destroy()).catch(characterError);
      } catch (error) {
        characterError(error);
      }
    };
    let attended = false;
    let resting = false;
    let shown = false;
    let held = false;
    const colors = ctx.colors;
    const host = make(doc, "polite-pop", { "data-side": o.side === "right" ? "right" : "left", "data-phone": phone, "data-peek": peeking, "data-seat": ctx.character?.seat, "data-style": style, "data-scheme": colors.scheme });
    const root = host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheetFor(win)];
    applyColors(host, colors);
    const text = make(doc, "div", { class: "text", dir: "auto" });
    if (o.html) text.append(sanitize(doc, o.html));
    else text.append(make(doc, "p", {}, String(o.text)));
    const actions = make(doc, "div", { class: "actions" });
    if (ctx.hasAction) {
      actions.append(ctx.yesHref ? make(doc, "a", { class: "yes", href: ctx.yesHref, target: ctx.newTab ? "_blank" : false, rel: "noopener" }, String(o.yes)) : make(doc, "button", { class: "yes", type: "button" }, String(o.yes)));
    }
    if (o.no) actions.append(make(doc, "button", { class: "no", type: "button" }, String(o.no)));
    const slot = make(doc, "div", { class: "slot" });
    const live = make(doc, "p", { class: "sr", "aria-live": "polite" });
    const figure = make(doc, "div", { class: "figure", "aria-hidden": "true" });
    const close = phone && o.no ? null : make(doc, "button", { class: "close", type: "button", "aria-label": "Close" }, "\xD7");
    const hello = String(o.peekText ?? "");
    const peek = make(doc, "button", { class: "peek", type: "button", "aria-label": hello ? `${hello}: ${o.label}` : `Open: ${o.label}` }, hello);
    const leave = make(doc, "button", { class: "leave", type: "button", "aria-label": "Close" }, "\xD7");
    const pill = peeking ? make(doc, "div", { class: "hello" }, peek, leave) : null;
    const walks = ctx.character?.seat === "walk";
    const shelf = style === "storybook" ? makeStage(doc) : null;
    const floor = walks ? makeStage(doc, "stage") : null;
    const card = make(
      doc,
      "div",
      { class: close ? "notice" : "notice bare", role: "dialog", "aria-modal": "false", "aria-label": o.label },
      shelf,
      make(doc, "div", { class: "body" }, text, actions, slot),
      close,
      live
    );
    const wrap = make(doc, "div", { class: "wrap" }, card, make(doc, "div", { class: "top" }, floor, figure, pill));
    root.append(wrap);
    const later = (seconds, fn) => {
      const id = win.setTimeout(() => {
        timers.delete(id);
        fn();
      }, seconds * 1e3);
      timers.add(id);
    };
    const clearTimers = () => {
      timers.forEach((id) => win.clearTimeout(id));
      timers.clear();
    };
    const armRest = () => {
      clearTimers();
      if (!o.restAfter || held) return;
      later(o.restAfter, () => {
        resting = true;
        play("rest");
        if (o.leaveAfter) later(o.leaveAfter, () => handlers.rest.forEach((fn) => fn()));
      });
    };
    const attend = (on) => {
      if (on === attended) return;
      attended = on;
      if (on) {
        clearTimers();
        if (resting) play("wake");
        resting = false;
      } else if (shown) {
        armRest();
      }
    };
    const open = () => {
      if (!peeking) return;
      peeking = false;
      const focused = pill.contains(root.activeElement);
      host.removeAttribute("data-peek");
      pill.remove();
      live.textContent = text.textContent;
      if (focused) card.querySelector(".yes, .no, .close")?.focus({ preventScroll: true });
      if (shown) armRest();
      Promise.resolve(play("enter")).then(() => {
        if (!reduced) play("greet");
      });
    };
    wrap.addEventListener("click", (event4) => {
      if (peeking && figure.contains(event4.target)) {
        open();
        return;
      }
      const button = event4.target.closest("button, a");
      if (!button) return;
      if (button === peek) open();
      else if (button === leave) handlers.no.forEach((fn) => fn("close"));
      else if (button.classList.contains("yes")) {
        held = true;
        clearTimers();
        play("yes");
        handlers.yes.forEach((fn) => fn(event4));
      } else if (button.classList.contains("no")) {
        handlers.no.forEach((fn) => fn("no"));
      } else if (close && button === close) {
        handlers.no.forEach((fn) => fn("close"));
      }
    });
    for (const area of [card, pill]) {
      area?.addEventListener("pointerenter", () => attend(true));
      area?.addEventListener("pointerleave", () => attend(false));
    }
    wrap.addEventListener("focusin", () => attend(true));
    wrap.addEventListener("focusout", (event4) => {
      if (!wrap.contains(event4.relatedTarget)) attend(false);
    });
    const onPageKey = (event4) => {
      if (event4.key !== "Escape" || event4.defaultPrevented || modalOpen(doc)) return;
      handlers.no.forEach((fn) => fn("escape"));
    };
    let stage = null;
    let resize = null;
    const edgeOf = (box) => {
      const right = host.dataset.side === "right";
      return Math.max(0, right ? doc.documentElement.clientWidth - box.right : box.left);
    };
    const drawShelf = (box) => {
      const right = host.dataset.side === "right";
      const edge = edgeOf(box);
      const width = box.width || 300;
      const dpr = win.devicePixelRatio || 1;
      if (shelf) drawStage(shelf, { width, shelf: true, walk: false, right, screen: edge, dpr });
      if (floor) stage = drawStage(floor, { width, shelf: style === "storybook", walk: true, paint: false, right, screen: phone && !peeking ? 0 : edge, from: peeking ? -edge : null, dpr });
    };
    const placePill = (box) => {
      if (!peeking) return;
      const edge = edgeOf(box);
      const lift = floor && stage ? Number(floor.getAttribute("height")) - stage.floor : style === "storybook" ? SHELF.h - SHELF.floor : 0;
      const spot = character?.spot;
      host.style.setProperty("--pp-edge", `${edge}px`);
      host.style.setProperty("--pp-lift", `${lift}px`);
      host.toggleAttribute("data-head", Boolean(spot));
      if (!spot) return;
      const vars = { "--pp-hit-w": spot.x + edge, "--pp-hit-h": spot.y, "--pp-leave-x": spot.x + edge - PILL_INSET + 2, "--pp-leave-y": -spot.y - PILL_GAP + 2 };
      for (const [name, value] of Object.entries(vars)) host.style.setProperty(name, `${Math.round(value)}px`);
    };
    const followWidth = (from) => {
      if (typeof win.ResizeObserver !== "function") return;
      resize?.disconnect();
      let width = from;
      resize = new win.ResizeObserver(() => {
        const box = card.getBoundingClientRect();
        if (!box.width || Math.abs(box.width - width) < 0.5) return;
        width = box.width;
        drawShelf(box);
      });
      resize.observe(card);
    };
    function mountCharacter() {
      const box = card.getBoundingClientRect();
      if (shelf || floor) {
        try {
          drawShelf(box);
          followWidth(box.width || 300);
        } catch (error) {
          characterError(error);
        }
      }
      const module = ctx.character;
      if (module && typeof module.mount === "function") {
        const height = phone ? PHONE_HEIGHT : o.characterHeight;
        try {
          character = module.mount(figure, { height, width: Math.round(box.width) || 300, side: host.dataset.side, phone, reducedMotion: reduced, colors, peek: peeking, ...stage && { stage } });
        } catch (error) {
          characterError(error);
        }
      }
      placePill(box);
    }
    return {
      host,
      root,
      async show() {
        doc.documentElement.append(host);
        doc.addEventListener("keydown", onPageKey);
        if (typeof host.showPopover === "function") {
          host.setAttribute("popover", "manual");
          host.showPopover();
        }
        mountCharacter();
        await new Promise((resolve) => win.requestAnimationFrame(resolve));
        host.setAttribute("data-in", "");
        shown = true;
        if (!peeking) live.textContent = text.textContent;
        await wait(win, reduced ? 0 : 240);
        const first = peeking;
        const arrived = play(first ? "peek" : "enter");
        if (first) settle(win, arrived, 3e3).then(() => pill.classList.add("on"));
        await settle(win, arrived, 800);
        armRest();
        if (!reduced && !first) later(0.6, () => play("greet"));
      },
      async hide() {
        doc.removeEventListener("keydown", onPageKey);
        resize?.disconnect();
        clearTimers();
        await settle(win, play("exit"), 600);
        host.removeAttribute("data-in");
        await wait(win, reduced ? 0 : 240);
        destroyCharacter();
        host.remove();
      },
      react(moment) {
        return settle(win, play(moment), 1500);
      },
      slot: () => slot,
      isResting: () => resting,
      onYes: (fn) => handlers.yes.push(fn),
      onNo: (fn) => handlers.no.push(fn),
      onRest: (fn) => handlers.rest.push(fn)
    };
  }

  // src/core/reveal.js
  function reveal(el2, { how = "auto", modal = true } = {}) {
    const kind = how !== "auto" ? how : el2.tagName === "DIALOG" ? "dialog" : el2.hasAttribute("popover") && typeof el2.showPopover === "function" ? "popover" : "hidden";
    if (kind === "dialog") {
      if (!el2.open) modal && typeof el2.showModal === "function" ? el2.showModal() : el2.show();
    } else if (kind === "popover") {
      el2.showPopover();
    } else {
      el2.hidden = false;
      el2.classList.add("polite-pop-shown");
    }
    return () => {
      if (kind === "dialog") el2.open && el2.close();
      else if (kind === "popover") el2.hidePopover();
      else {
        el2.hidden = true;
        el2.classList.remove("polite-pop-shown");
      }
    };
  }

  // src/targets/element.js
  function element(options = {}, ctx) {
    const o = typeof options === "string" ? { selector: options } : options;
    const el2 = o.selector ? ctx.doc.querySelector(o.selector) : null;
    if (!el2) throw new Error(`no element matches "${o.selector}"`);
    const handlers = { yes: [], no: [] };
    let conceal = null;
    let closing = false;
    const onClick = (event4) => {
      if (event4.target.closest("[data-polite-yes]")) handlers.yes.forEach((fn) => fn(event4));
      else if (event4.target.closest("[data-polite-no]")) handlers.no.forEach((fn) => fn("no"));
    };
    const onClose = () => {
      if (!closing) handlers.no.forEach((fn) => fn("close"));
    };
    return {
      async show() {
        el2.addEventListener("click", onClick);
        if (el2.tagName === "DIALOG") el2.addEventListener("close", onClose);
        conceal = reveal(el2, o);
        ctx.emit("revealed", { askId: ctx.askId, element: el2 });
      },
      async hide() {
        closing = true;
        el2.removeEventListener("click", onClick);
        el2.removeEventListener("close", onClose);
        conceal?.();
      },
      onYes: (fn) => handlers.yes.push(fn),
      onNo: (fn) => handlers.no.push(fn)
    };
  }
  function event2(options = {}, ctx) {
    const name = typeof options === "string" ? options : options.name;
    return {
      async show() {
        if (name) ctx.doc.dispatchEvent(new ctx.win.CustomEvent(name, { detail: { askId: ctx.askId } }));
      },
      async hide() {
      },
      onYes() {
      },
      onNo() {
      }
    };
  }

  // src/actions/index.js
  function link(options = {}) {
    const o = typeof options === "string" ? { url: options } : options;
    if (typeof o.url !== "string" || !o.url || !safeUrl(o.url)) throw new Error(`link needs an http, https, mailto or relative address, got ${JSON.stringify(o.url)}`);
    return { href: o.url, newTab: o.newTab ?? true, run: async () => "opened" };
  }
  var selectorOf = (options) => typeof options === "string" ? { selector: options } : options;
  function find(ctx, o) {
    const el2 = o.selector ? ctx.doc.querySelector(o.selector) : null;
    if (!el2) throw new Error(`no element matches "${o.selector}"`);
    return el2;
  }
  function revealAction(options = {}, ctx) {
    const o = selectorOf(options);
    return {
      async run() {
        const el2 = find(ctx, o);
        reveal(el2, o);
        ctx.emit("revealed", { askId: ctx.askId, element: el2 });
        return "opened";
      }
    };
  }
  function click(options = {}, ctx) {
    const o = selectorOf(options);
    return {
      async run() {
        find(ctx, o).click();
        return "opened";
      }
    };
  }
  function move(options = {}, ctx) {
    const o = selectorOf(options);
    return {
      async run({ slot }) {
        const el2 = find(ctx, o);
        if (!slot) return revealAction(o, ctx).run();
        const marker = ctx.doc.createComment("polite-pop");
        const wasHidden = el2.hidden;
        el2.replaceWith(marker);
        slot.append(el2);
        el2.hidden = false;
        return new Promise((resolve) => {
          el2.addEventListener("submit", () => resolve("signedUp"), { once: true });
          ctx.onHide(() => {
            el2.hidden = wasHidden;
            marker.replaceWith(el2);
            resolve("opened");
          });
        });
      }
    };
  }
  function callback(options = {}, ctx) {
    const run2 = typeof options === "function" ? options : options.run;
    return {
      async run(input) {
        const result = await run2({ ...input, askId: ctx.askId, onHide: ctx.onHide });
        return typeof result === "string" ? result : "done";
      }
    };
  }
  function event3(options = {}, ctx) {
    const name = typeof options === "string" ? options : options.name;
    return {
      async run({ askId }) {
        ctx.doc.dispatchEvent(new ctx.win.CustomEvent(name, { detail: { askId } }));
        return "done";
      }
    };
  }

  // src/signup/detect.js
  var CAPTCHA = /class\s*=\s*["'][^"']*\b(?:g-recaptcha|h-captcha|cf-turnstile)\b|data-sitekey\s*=|data-recaptcha\s*=\s*["']true["']|(?:recaptcha|hcaptcha\.com|turnstile)\/[^"'\s]*\.js/i;
  var hasCaptcha = (html) => CAPTCHA.test(String(html).replace(/<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, ""));
  var SECRET = /xkeysib-|^[a-f0-9]{32}-us\d{1,2}$/i;
  var looksSecret = (text) => SECRET.test(text) || !/[/.<\s@:]/.test(text) && /^[\w-]{24,}$/.test(text);
  function urlsIn(text) {
    const out = [];
    const decoded = String(text).replace(/&amp;/g, "&");
    for (const m of decoded.matchAll(/(?:action|src|href|data-ghost|data-form)\s*=\s*["']([^"']+)["']/gi)) out.push(m[1]);
    for (const m of decoded.matchAll(/https?:\/\/[^\s"'<>]+/gi)) out.push(m[0]);
    return [...new Set(out.map((u) => u.startsWith("//") ? `https:${u}` : u))];
  }
  var attr = (tag, name) => (new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag) || [])[1];
  var hiddenByStyle = (tag) => /tabindex\s*=\s*["']-1["']|left:\s*-\d{3,}px|display:\s*none/i.test(tag);
  function readForm(html) {
    const tag = /<form\b[^>]*>/i.exec(html);
    if (!tag) return null;
    const fields = [...html.matchAll(/<(input|select|textarea)\b[^>]*>/gi)].map(([source, kind]) => ({
      name: attr(source, "name"),
      type: kind.toLowerCase() === "input" ? (attr(source, "type") || "text").toLowerCase() : kind.toLowerCase(),
      value: attr(source, "value") || "",
      required: /\srequired(?:\s|=|\/?>)/i.test(source),
      trap: hiddenByStyle(source)
    })).filter((f) => f.name);
    const email = fields.find((f) => f.type === "email") || fields.find((f) => /e-?mail/i.test(f.name) && f.type !== "hidden");
    const name = fields.find((f) => f !== email && f.type === "text" && /name|fname|first/i.test(f.name) && !/last|lname|surname/i.test(f.name) && !f.trap);
    const consent = fields.find((f) => f.type === "checkbox");
    const known = [email, name, consent];
    return {
      url: (attr(tag[0], "action") || "").replace(/&amp;/g, "&"),
      method: (attr(tag[0], "method") || "post").toLowerCase(),
      emailField: email?.name,
      nameField: name?.name,
      consentField: consent?.name,
      consentValue: consent?.value || void 0,
      hidden: fields.filter((f) => f.type === "hidden").map((f) => [f.name, f.value]),
      honeypots: fields.filter((f) => f.trap && f.type !== "hidden" && !known.includes(f)).map((f) => f.name),
      required: fields.filter((f) => f.required && f.type !== "hidden" && !known.includes(f)).map((f) => f.name),
      needs: [name, consent].filter((f) => f?.required).map((f) => f.name)
    };
  }
  function detect(providers, pasted) {
    const text = String(pasted ?? "").trim();
    if (!text) return null;
    if (looksSecret(text)) return { id: null, refused: "secret" };
    const urls = urlsIn(text);
    if (!urls.length && /^[\w-]+(?:\.[\w-]+)+(?:\/\S*)?$/i.test(text)) urls.push(`https://${text}`);
    const captcha = hasCaptcha(text);
    for (const provider of providers) {
      if (!provider.match) continue;
      for (const u of [...urls, text]) {
        const m = provider.match(u, text);
        if (!m) continue;
        const found = { id: provider.id, name: provider.name, transport: provider.transport, config: provider.config(m, text) };
        return captcha && provider.transport !== "frame" ? { ...found, refused: "captcha" } : found;
      }
    }
    const form = readForm(text);
    if (form?.url && form.emailField) {
      const found = { id: "any-form", name: "Your form", transport: "opaque", config: form };
      if (captcha) return { ...found, refused: "captcha" };
      if (form.required.length) return { ...found, refused: "fields" };
      return found;
    }
    if (urls.length === 1 && urls[0].startsWith("https://") && !/<\w/.test(text)) return { id: "endpoint", name: "Your own endpoint", transport: "json", config: { url: urls[0] } };
    return captcha ? { id: null, refused: "captcha" } : null;
  }
  var ON_PAGE = 'use the form on your page: open: { move: "#your-form" }';
  var REFUSED = {
    secret: "that looks like a secret API key: never put one in a page, use your form address",
    captcha: `this form has a captcha, so ${ON_PAGE}`,
    fields: `this form has required fields Polite Pop cannot fill, so ${ON_PAGE}`
  };
  function resolveSignup(signup, providers) {
    let id = signup.provider;
    let config = signup;
    if (id && signup.form) {
      const named = providers.find((p) => p.id === id);
      const text = String(signup.form);
      const m = named?.match && [...urlsIn(text), text].map((u) => named.match(u, text)).find(Boolean);
      if (m) config = { ...signup, ...named.config(m, text) };
    }
    if (!id) {
      const found = detect(providers, signup.form);
      if (!found) throw new Error(`could not tell which newsletter provider ${JSON.stringify(String(signup.form ?? "").slice(0, 80))} belongs to: paste your signup form's address or embed code`);
      if (found.refused) throw new Error(REFUSED[found.refused]);
      const shown = [signup.askName && found.config.nameField, signup.consent && found.config.consentField];
      if (found.config.needs?.some((field) => !shown.includes(field))) throw new Error(REFUSED.fields);
      id = found.id;
      config = { ...signup, ...found.config };
    }
    const adapter = providers.find((p) => p.id === id);
    if (!adapter) throw new Error(`no newsletter provider named "${id}"`);
    return { adapter, config };
  }

  // src/signup/recaptcha.js
  var loads = /* @__PURE__ */ new Map();
  function load(win, siteKey) {
    if (!loads.has(siteKey)) {
      loads.set(siteKey, new Promise((resolve, reject) => {
        const script = win.document.createElement("script");
        script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
        script.onload = () => resolve(win.grecaptcha);
        script.onerror = () => {
          loads.delete(siteKey);
          script.remove();
          reject(new Error("reCAPTCHA did not load"));
        };
        (win.document.head || win.document.documentElement).append(script);
      }));
    }
    return loads.get(siteKey);
  }
  function recaptchaToken(win, siteKey, action, timeout) {
    return new Promise((resolve, reject) => {
      const timer = win.setTimeout(() => reject(new Error("reCAPTCHA timed out")), timeout);
      load(win, siteKey).then((grecaptcha) => new Promise((ready, fail) => grecaptcha.ready(() => grecaptcha.execute(siteKey, { action }).then(ready, fail)))).then(resolve, reject).finally(() => win.clearTimeout(timer));
    });
  }

  // src/providers/index.js
  var plain = (text) => String(text ?? "").replace(/<[^>]*>/g, "").replace(/^\d+ - /, "").trim();
  function readOk({ ok, data, text = "" }) {
    if (data === null && /^\s*</.test(text)) return { ok: false };
    if (ok && data?.success !== false && data?.ok !== false && data?.status !== "error" && !data?.errors) return { ok: true };
    const first = Array.isArray(data?.errors) ? data.errors[0] : void 0;
    const listed = typeof first === "string" ? first : first?.message;
    return { ok: false, message: plain(data?.message || listed) || void 0 };
  }
  var sameOrigin = (address, win) => {
    try {
      return new URL(address).origin === win.location.origin;
    } catch {
      return false;
    }
  };
  var beehiivLoader = (text) => {
    const form = /src\s*=\s*["']https:\/\/subscribe-forms\.beehiiv\.com\/v\d+\/loader\.js["']/i.test(text) && /data-beehiiv-form\s*=\s*["']([0-9a-f-]{36})["']/i.exec(text);
    return form ? [form[0], "subscribe-forms.beehiiv.com", form[1]] : null;
  };
  var sendfoxLoader = (text) => {
    const form = /src\s*=\s*["']https:\/\/sendfox\.com\/js\/embed\.js["']/i.test(text) && /data-form\s*=\s*["']([\w-]+)["']/i.exec(text);
    return form ? [form[0], null, null, form[1]] : null;
  };
  var hubspotForm = (text) => {
    const portal = /(?:portalId["']?\s*:\s*["']?|data-portal-id\s*=\s*["'])(\d+)/i.exec(text);
    const form = /(?:formId["']?\s*:\s*|data-form-id\s*=\s*)["']([0-9a-f-]{36})["']/i.exec(text);
    return portal && form ? [form[0], portal[1], form[1]] : null;
  };
  var personFields = (p) => [["email", p.email], ["name", p.name], ["consent", p.consent ? "yes" : void 0], ["page", p.pageUrl]];
  var PROVIDERS = [
    {
      id: "kit",
      name: "Kit",
      transport: "json",
      confirms: true,
      match: (u) => /^https:\/\/app\.(?:kit|convertkit)\.com\/forms\/(\d+)/.exec(u),
      config: (m) => ({ formId: m[1] }),
      build: (c, p) => ({
        url: `https://app.kit.com/forms/${c.formId}/subscriptions`,
        headers: { Accept: "application/json" },
        json: { email_address: p.email, first_name: p.name || void 0 }
      }),
      read({ data }) {
        if (data?.status === "success") return { ok: true };
        if (data?.status === "quarantined") return { ok: true, next: data.url };
        return { ok: false, message: plain(data?.errors?.messages?.[0]) || void 0 };
      }
    },
    {
      id: "substack",
      name: "Substack",
      transport: "frame",
      match: (u) => /^https:\/\/([a-z0-9-]+\.substack\.com)(?:\/|$)/i.exec(u),
      config: (m) => ({ host: m[1].toLowerCase() }),
      build: (c) => {
        if (!/^[a-z0-9-]+\.substack\.com$/i.test(String(c.host))) throw new Error("not a Substack address");
        return { frame: `https://${c.host}/embed`, height: 320 };
      },
      hosted: (c) => `https://${c.host}/subscribe`
    },
    {
      id: "beehiiv",
      name: "beehiiv",
      transport: "frame",
      match: (u, text = "") => /^https:\/\/((?:embeds|subscribe-forms)\.beehiiv\.com)\/([0-9a-f-]{36})/i.exec(u) || beehiivLoader(text),
      config: (m) => ({ host: m[1].toLowerCase(), formId: m[2] }),
      build: (c) => {
        if (!/^(?:embeds|subscribe-forms)\.beehiiv\.com$/i.test(String(c.host)) || !/^[0-9a-f-]{36}$/i.test(String(c.formId))) throw new Error("not a beehiiv address");
        return c.host === "embeds.beehiiv.com" ? { frame: `https://embeds.beehiiv.com/${c.formId}?slim=true`, height: 52 } : { frame: `https://${c.host}/v3/forms/${c.formId}`, height: 291 };
      },
      frameMessage({ type, payload } = {}) {
        const height = Math.round(Number.parseFloat(payload?.height));
        if (type === "beehiiv:child-loaded") return { reply: { type: "beehiiv:parent-loaded", payload: { handlesRedirect: true } } };
        if (type === "beehiiv:challenge-resolved") return { reply: { type: "beehiiv:resize" } };
        if (/^beehiiv:(?:styles|challenge)$/.test(type)) return height >= 40 && height <= 900 ? { height } : null;
        return /^beehiiv:(?:submitted|success-toast|redirect)$/.test(type) ? { done: true } : null;
      },
      hosted: (c) => `https://${c.host}/${c.formId}`
    },
    {
      id: "mailchimp",
      name: "Mailchimp",
      transport: "jsonp",
      confirms: true,
      match: (u) => /^https:\/\/([\w.-]+\.list-manage\.com)\/subscribe\/post(?:-json)?\?(.*)$/.exec(u),
      config(m, text = "") {
        const q = new URLSearchParams(m[2]);
        const gdpr = /name\s*=\s*["']gdpr\[(\d+)\]/.exec(text);
        const hidden = (readForm(text)?.hidden || []).filter(([key]) => !["u", "id", "f_id"].includes(key));
        return { host: m[1], user: q.get("u"), list: q.get("id"), formId: q.get("f_id") || void 0, consentId: gdpr?.[1], hidden };
      },
      build(c, p) {
        if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.list-manage\.com$/i.test(String(c.host)) || !/^[\w-]+$/.test(String(c.user)) || !/^[\w-]+$/.test(String(c.list))) throw new Error("not a Mailchimp address");
        const form = [
          ["u", c.user],
          ["id", c.list],
          ["f_id", c.formId],
          ...c.hidden || [],
          ["EMAIL", p.email],
          ["FNAME", p.name],
          [`b_${c.user}_${c.list}`, ""],
          c.consentId && p.consent ? [`gdpr[${c.consentId}]`, "Y"] : null
        ].filter(Boolean);
        return { url: `https://${c.host}/subscribe/post-json`, form, callbackParam: "c", fallback: { url: `https://${c.host}/subscribe/post`, form } };
      },
      read({ data }) {
        if (data?.result === "success") return { ok: true, confirmed: /^thank you for subscribing/i.test(data.msg) ? "done" : /confirm/i.test(data.msg) ? "pending" : void 0 };
        if (/already subscribed/i.test(data?.msg)) return { ok: true, already: true };
        return { ok: false, message: plain(data?.msg) || void 0 };
      },
      hosted: (c) => `https://${c.host}/subscribe?u=${encodeURIComponent(c.user)}&id=${encodeURIComponent(c.list)}`
    },
    {
      id: "ghost",
      name: "Ghost",
      transport: "json",
      confirms: true,
      match: (u, text = "") => /(portal|signup-form)(?:@[^/]*)?\/umd\/\1\.min\.js/.test(text) && /data-(?:ghost|site)\s*=\s*["'](https:\/\/[^"']+)["']/.exec(text) || /^(https:\/\/[^/]+)\/members\/api\//.exec(u) || !/<\w/.test(text) && /^(https:\/\/[a-z0-9-]+\.ghost\.io)(?:[/?#]|$)/i.exec(u),
      config: (m) => ({ site: m[1].replace(/\/+$/, "") }),
      handOff(c, win) {
        if (!sameOrigin(c.site, win)) return false;
        win.location.hash = "#/portal/signup";
        return true;
      },
      build: (c, p) => ({
        before: { url: `${c.site}/members/api/integrity-token/`, as: "integrityToken" },
        url: `${c.site}/members/api/send-magic-link/`,
        json: { email: p.email, emailType: "signup", name: p.name || void 0 }
      }),
      read: ({ ok }) => ({ ok, confirmed: "pending" }),
      hosted: (c) => `${c.site}/#/portal/signup`
    },
    {
      id: "buttondown",
      name: "Buttondown",
      transport: "json",
      confirms: true,
      match: (u) => /^https:\/\/buttondown\.(?:com|email)\/(?:api\/emails\/embed-subscribe\/)?([a-z0-9_.-]+)\/?$/i.exec(u),
      config: (m) => ({ username: m[1] }),
      build: (c, p) => ({ url: `https://buttondown.com/api/emails/embed-subscribe/${c.username}`, form: [["email", p.email], ["embed", "1"]] }),
      read: ({ ok }) => ({ ok }),
      hosted: (c) => `https://buttondown.com/${c.username}`
    },
    {
      id: "mailerlite",
      name: "MailerLite",
      transport: "json",
      confirms: true,
      match: (u) => /^https:\/\/assets\.mailerlite\.com\/jsonp\/(\d+)\/forms\/(\d+)\/subscribe/.exec(u),
      config: (m) => ({ account: m[1], formId: m[2] }),
      build: (c, p) => ({
        url: `https://assets.mailerlite.com/jsonp/${c.account}/forms/${c.formId}/subscribe`,
        form: [["fields[email]", p.email], ["fields[name]", p.name], ["ml-submit", "1"], ["anticsrf", "true"]]
      }),
      read: readOk
    },
    {
      id: "mailerlite-classic",
      name: "MailerLite",
      transport: "jsonp",
      confirms: true,
      match: (u) => /^https:\/\/(?:static|app)\.mailerlite\.com\/webforms\/submit\/([a-z0-9]+)/i.exec(u),
      config: (m) => ({ code: m[1] }),
      build(c, p) {
        if (!/^[a-z0-9]+$/i.test(String(c.code))) throw new Error("not a MailerLite address");
        const url = `https://static.mailerlite.com/webforms/submit/${c.code}`;
        const form = [["fields[email]", p.email], ["fields[name]", p.name], ["ml-submit", "1"], ["anticsrf", "true"], ["ajax", "1"]];
        return { url, form, callbackParam: "callback", fallback: { url, form } };
      },
      read: ({ data }) => ({ ok: data?.success === true })
    },
    {
      id: "brevo",
      name: "Brevo",
      transport: "json",
      confirms: true,
      match: (u) => /^https:\/\/([a-z0-9-]+\.sibforms\.com)\/serve\/([A-Za-z0-9_+=-]+)/.exec(u),
      config(m, text = "") {
        const form = readForm(text);
        return { host: m[1], formId: m[2], hidden: form?.hidden, nameField: form?.nameField, consentField: form?.consentField, consentValue: form?.consentValue };
      },
      build: (c, p) => {
        if (!/^[a-z0-9-]+\.sibforms\.com$/i.test(String(c.host)) || !/^[A-Za-z0-9_+=-]+$/.test(String(c.formId))) throw new Error("not a Brevo address");
        return {
          url: `https://${c.host}/serve/${c.formId}?isAjax=1`,
          form: [
            ...c.hidden?.length ? c.hidden : [["locale", "en"]],
            ["EMAIL", p.email],
            [c.nameField || "FIRSTNAME", p.name],
            ["email_address_check", ""],
            c.consentField && p.consent ? [c.consentField, c.consentValue || "1"] : null
          ].filter(Boolean)
        };
      },
      read: ({ data }) => data?.success === true ? { ok: true } : { ok: false, message: plain(data?.message) || void 0 },
      hosted: (c) => `https://${c.host}/serve/${c.formId}`
    },
    {
      id: "emailoctopus",
      name: "EmailOctopus",
      transport: "json",
      confirms: true,
      match: (u) => /^https:\/\/(eo(?:campaign|mail)\d*\.com)\/form\/([0-9a-f-]{36})/i.exec(u),
      config: (m) => ({ host: m[1].toLowerCase(), formId: m[2] }),
      build: (c, p) => {
        if (!/^eo(?:campaign|mail)\d*\.com$/i.test(String(c.host)) || !/^[0-9a-f-]{36}$/i.test(String(c.formId))) throw new Error("not an EmailOctopus address");
        return { url: `https://${c.host}/form/${c.formId}`, form: [["field_0", p.email], ["field_1", p.name]] };
      },
      read(answer) {
        const read = readOk(answer);
        const status = answer.data?.contact?.status;
        return read.ok ? { ...read, confirmed: status === "SUBSCRIBED" ? "done" : status === "PENDING" ? "pending" : void 0 } : read;
      }
    },
    {
      id: "sendfox",
      name: "SendFox",
      transport: "json",
      confirms: true,
      match: (u, text = "") => /^https:\/\/sendfox\.com\/form\/([a-z0-9]+)\/([a-z0-9]+)/i.exec(u) || sendfoxLoader(text),
      config: (m) => m[3] ? { slug: m[3] } : { account: m[1], formId: m[2] },
      async prepare(c, { win, get, timeout }) {
        if (!c.slug) return {};
        const answer = await get(`https://sendfox.com/embed/forms/${encodeURIComponent(c.slug)}`);
        const form = answer.ok ? await answer.json() : null;
        if (!/^https:\/\/sendfox\.com\//.test(String(form?.action))) throw new Error("no SendFox form with that name");
        const token2 = form.recaptcha?.enabled ? await recaptchaToken(win, form.recaptcha.siteKey, "embedded_form", timeout) : void 0;
        return { action: form.action, token: token2, gdpr: Boolean(form.gdpr?.required) };
      },
      build: (c, p) => ({
        url: c.slug ? c.action || `https://sendfox.com/embed/forms/${c.slug}` : `https://sendfox.com/form/${c.account}/${c.formId}`,
        headers: { "X-Requested-With": "XMLHttpRequest" },
        form: [["email", p.email], ["first_name", p.name], ["gdpr", c.gdpr && p.consent ? "1" : void 0], ["a_password", ""], ["g-recaptcha-response", c.token]]
      }),
      read: readOk,
      hosted: (c) => c.slug ? null : `https://sendfox.com/form/${c.account}/${c.formId}`
    },
    {
      id: "loops",
      name: "Loops",
      transport: "json",
      match: (u) => /^https:\/\/app\.loops\.so\/api\/newsletter-form\/([a-z0-9]+)/i.exec(u),
      config: (m, text = "") => ({ formId: m[1], hidden: readForm(text)?.hidden }),
      build: (c, p) => ({ url: `https://app.loops.so/api/newsletter-form/${c.formId}`, form: [...c.hidden || [], ["email", p.email], ["firstName", p.name]] }),
      read: readOk
    },
    {
      id: "hubspot",
      name: "HubSpot",
      transport: "json",
      match: (u, text = "") => hubspotForm(text) || /^https:\/\/api\.hsforms\.com\/submissions\/v3\/integration\/submit\/(\d+)\/([0-9a-f-]{36})/i.exec(u),
      config: (m) => ({ portalId: m[1], formId: m[2] }),
      build: (c, p) => ({
        url: `https://api.hsforms.com/submissions/v3/integration/submit/${c.portalId}/${c.formId}`,
        json: {
          fields: [{ objectTypeId: "0-1", name: "email", value: p.email }, ...p.name ? [{ objectTypeId: "0-1", name: "firstname", value: p.name }] : []],
          context: { pageUri: p.pageUrl, pageName: p.pageTitle }
        }
      }),
      read: readOk
    },
    {
      id: "formspree",
      name: "Formspree",
      transport: "json",
      match: (u) => /^https:\/\/formspree\.io\/f\/([a-z0-9]+)/i.exec(u),
      config: (m) => ({ formId: m[1] }),
      build: (c, p) => ({ url: `https://formspree.io/f/${c.formId}`, headers: { Accept: "application/json" }, form: personFields(p) }),
      read: readOk
    },
    {
      id: "webhook",
      name: "Webhook",
      transport: "opaque",
      match: (u) => /^https:\/\/(?:hooks\.zapier\.com\/hooks\/catch\/|hook\.[a-z0-9]+\.make\.com\/|[^/]+\/webhook(?:-test)?\/|eo[a-z0-9]+\.m\.pipedream\.net)/i.exec(u) && [u, u],
      config: (m) => ({ url: m[1] }),
      build: (c, p) => ({ url: c.url, form: personFields(p) })
    },
    {
      id: "endpoint",
      name: "Your own endpoint",
      transport: "json",
      build: (c, p) => c.format === "form" ? { url: c.url, form: personFields(p) } : { url: c.url, headers: { Accept: "application/json" }, json: Object.fromEntries(personFields(p).filter(([, v]) => v != null)) },
      read: readOk
    },
    {
      id: "any-form",
      name: "Your form",
      transport: "opaque",
      build: (c, p) => ({
        url: c.url,
        method: c.method,
        form: [
          ...c.hidden || [],
          [c.emailField, p.email],
          c.nameField ? [c.nameField, p.name] : null,
          c.consentField && p.consent ? [c.consentField, c.consentValue || "on"] : null,
          ...(c.honeypots || []).map((name) => [name, ""])
        ].filter(Boolean)
      })
    },
    {
      id: "demo",
      name: "Demo",
      transport: "demo",
      build: () => ({})
    }
  ];

  // src/signup/send.js
  var TIMEOUT = 8e3;
  var encode = (pairs) => new URLSearchParams(pairs.filter(([, v]) => v !== void 0 && v !== null)).toString();
  var withQuery = (url, query) => query ? `${url}${url.includes("?") ? "&" : "?"}${query}` : url;
  var SAFE_HEADER = /^(accept|accept-language|content-language)$/i;
  var isSimple = (shape) => !shape.json && !shape.before && Object.keys(shape.headers || {}).every((name) => SAFE_HEADER.test(name));
  function request(shape) {
    const method = (shape.method || "POST").toUpperCase();
    const query = shape.form ? encode(shape.form) : "";
    if (method === "GET") return { url: withQuery(shape.url, query), init: { method, headers: { ...shape.headers } } };
    const json = Boolean(shape.json);
    const headers = { ...shape.headers, "Content-Type": json ? "application/json" : "application/x-www-form-urlencoded" };
    return { url: shape.url, init: { method, headers, body: json ? JSON.stringify(shape.json) : query } };
  }
  async function timed(win, url, init, timeout) {
    const controller = new win.AbortController();
    const timer = win.setTimeout(() => controller.abort(), timeout);
    try {
      return await win.fetch(url, { ...init, signal: controller.signal });
    } finally {
      win.clearTimeout(timer);
    }
  }
  async function opaque(win, shape, timeout) {
    const { url, init } = request(shape);
    await timed(win, url, { ...init, mode: "no-cors" }, timeout);
    return { ok: true };
  }
  async function token(win, before, timeout) {
    const answer = await timed(win, before.url, { method: "GET", mode: "cors" }, timeout);
    return answer.ok ? (await answer.text()).trim() : void 0;
  }
  async function readable(win, shape, timeout) {
    const json = shape.before ? { ...shape.json, [shape.before.as]: await token(win, shape.before, timeout) } : shape.json;
    const { url, init } = request({ ...shape, json });
    const answer = await timed(win, url, { ...init, mode: "cors" }, timeout);
    const text = await answer.text().catch(() => "");
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
    }
    return { ok: answer.ok, status: answer.status, data, text };
  }
  var calls = 0;
  function jsonp(win, shape, timeout) {
    const doc = win.document;
    const name = `__politepop_cb_${Math.random().toString(36).slice(2, 8)}${++calls}`;
    return new Promise((resolve, reject) => {
      const script = doc.createElement("script");
      const end = () => {
        win.clearTimeout(timer);
        win[name] = () => {
        };
        script.remove();
      };
      const timer = win.setTimeout(() => {
        end();
        reject(new Error("no answer"));
      }, timeout);
      win[name] = (data) => {
        end();
        delete win[name];
        resolve(data);
      };
      script.onerror = () => {
        end();
        reject(new Error("blocked"));
      };
      script.src = withQuery(shape.url, encode([...shape.form || [], [shape.callbackParam, name]]));
      (doc.head || doc.documentElement).append(script);
    });
  }
  function judge(adapter, answer) {
    try {
      return adapter.read ? adapter.read(answer) : { ok: answer.ok };
    } catch {
      return { ok: false };
    }
  }
  async function send({ win, adapter, config, person, timeout = TIMEOUT }) {
    let hosted = config.fallback || null;
    try {
      hosted = adapter.hosted?.(config, person) || hosted;
    } catch {
    }
    const result = (read, transport) => read.ok ? {
      ok: true,
      transport,
      hosted,
      already: Boolean(read.already),
      next: read.next || null,
      confirmed: transport === "opaque" ? "unknown" : read.already ? "done" : read.next ? "pending" : read.confirmed || (adapter.confirms ? "unknown" : "done")
    } : { ok: false, transport, hosted, message: read.message };
    if (adapter.transport === "demo") return { ok: true, transport: "demo", demo: true, hosted: null, already: false, next: null, confirmed: "unknown" };
    let shape;
    try {
      if (adapter.prepare) config = { ...config, ...await adapter.prepare(config, { win, timeout, get: (url) => timed(win, url, { method: "GET", mode: "cors" }, timeout) }) };
      shape = adapter.build(config, person);
    } catch (error) {
      return { ok: false, transport: adapter.transport, hosted, message: void 0 };
    }
    try {
      if (adapter.transport === "opaque") return result(await opaque(win, shape, timeout), "opaque");
      if (adapter.transport === "jsonp") {
        let data;
        try {
          data = await jsonp(win, shape, timeout);
        } catch (error) {
          if (!shape.fallback) throw error;
          return result(await opaque(win, shape.fallback, timeout), "opaque");
        }
        return result(judge(adapter, { ok: true, status: 200, data }), "jsonp");
      }
      let answer;
      try {
        answer = await readable(win, shape, timeout);
      } catch (error) {
        if (!isSimple(shape)) throw error;
        return result(await opaque(win, shape, timeout), "opaque");
      }
      return result(judge(adapter, answer), "json");
    } catch {
      return { ok: false, transport: adapter.transport, hosted, message: void 0 };
    }
  }

  // src/signup/form.js
  var STRINGS = {
    email: "Email address",
    placeholder: "you@example.com",
    name: "First name",
    button: "Subscribe",
    sending: "Sending\u2026",
    pending: "Almost there. Check your inbox to confirm.",
    done: "Thanks. You are on the list.",
    sent: "Sent. Check your inbox.",
    already: "You are already on the list.",
    error: "That did not go through. Please try again.",
    hosted: "Subscribe on {name} instead",
    next: "Finish signing up",
    demo: "This is a demo. Nothing was sent.",
    frame: "Form not showing? Subscribe on {name}.",
    close: "Close",
    credit: "Polite Pop"
  };
  function el(doc, tag, attrs = {}, ...children) {
    const node = doc.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === false || value == null) continue;
      node.setAttribute(name, value === true ? "" : value);
    }
    node.append(...children.filter((child) => child != null && child !== false));
    return node;
  }
  var link2 = (doc, href, text, cls) => href && safeUrl(href) ? el(doc, "a", { class: cls, href, target: "_blank", rel: "noopener" }, text) : null;
  var credit = (doc) => el(doc, "a", { class: "credit", href: "https://politepop.com/", target: "_blank", rel: "nofollow noopener" }, STRINGS.credit);
  function frameView(doc, adapter, config, shape = adapter.build(config, {})) {
    const hosted = adapter.hosted?.(config) || config.fallback;
    const frame = el(doc, "iframe", { class: "frame", src: shape.frame, title: `${adapter.name} signup form`, height: String(shape.height || 320) });
    const root = el(
      doc,
      "div",
      { class: "pp-signup" },
      frame,
      hosted && el(doc, "p", { class: "frame-link" }, link2(doc, hosted, STRINGS.frame.replace("{name}", adapter.name)))
    );
    return { root, frame };
  }
  function signupForm(doc, o) {
    const email = el(doc, "input", { type: "email", name: "email", required: true, autocomplete: "email", inputmode: "email", enterkeyhint: "send", placeholder: STRINGS.placeholder, "aria-label": STRINGS.email });
    const name = o.askName ? el(doc, "input", { type: "text", name: "name", autocomplete: "given-name", placeholder: STRINGS.name, "aria-label": STRINGS.name }) : null;
    const consent = o.consent ? el(doc, "input", { type: "checkbox", name: "consent", required: true }) : null;
    const trap = el(doc, "input", { type: "text", name: "website", class: "trap", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
    const button = el(doc, "button", { type: "submit", class: "send" }, String(o.button || STRINGS.button));
    const status = el(doc, "p", { class: "status", role: "status", "aria-live": "polite" });
    const form = el(
      doc,
      "form",
      { class: "signup", "data-state": "ready" },
      name,
      el(doc, "div", { class: "row" }, email, button),
      consent && el(doc, "label", { class: "consent" }, consent, el(doc, "span", {}, String(o.consent))),
      o.note && el(doc, "p", { class: "note" }, String(o.note)),
      trap
    );
    const root = el(doc, "div", { class: "pp-signup" }, form, status, o.credit && credit(doc));
    const state = (value) => form.setAttribute("data-state", value);
    return {
      root,
      form,
      email,
      name,
      consent,
      trap,
      sending() {
        state("sending");
        button.disabled = true;
        button.textContent = STRINGS.sending;
        status.textContent = "";
      },
      error(message, hosted, providerName) {
        state("error");
        button.disabled = false;
        button.textContent = String(o.button || STRINGS.button);
        status.replaceChildren(message);
        const fallback = link2(doc, hosted, STRINGS.hosted.replace("{name}", providerName));
        if (fallback) status.append(" ", fallback);
      },
      done(message, next) {
        state("done");
        const focused = root.contains(doc.activeElement) || root.contains(root.getRootNode().activeElement);
        form.remove();
        status.classList.add("thanks");
        status.tabIndex = -1;
        status.replaceChildren(message);
        const finish = link2(doc, next, STRINGS.next);
        if (finish) status.append(" ", finish);
        if (focused) status.focus({ preventScroll: true });
        return finish;
      }
    };
  }

  // src/signup/css.js
  var SIGNUP_CSS = `
:host([data-signup]) .actions { display: none; }
.pp-signup { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.signup { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; margin: 0; }
.row { display: flex; gap: 6px; }
.signup input[type="email"], .signup input[type="text"] {
  flex: 1;
  min-width: 0;
  height: 40px;
  margin: 0;
  padding: 0 10px;
  font: inherit;
  font-size: 16px;
  color: var(--pp-text);
  background: var(--pp-page);
  border: 1px solid var(--pp-border);
  border-radius: 3px;
}
.send {
  height: 40px;
  margin: 0;
  padding: 0 12px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--pp-button-text);
  background: var(--pp-button);
  border: 1px solid var(--pp-button);
  border-radius: 3px;
  cursor: pointer;
}
.send:disabled { cursor: default; opacity: 0.6; }
.signup input:focus-visible, .send:focus-visible, .pp-signup a:focus-visible { outline: 2px solid var(--pp-text); outline-offset: 2px; }
.consent { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; }
.consent input { margin: 2px 0 0; }
.note, .status, .thanks, .frame-link { margin: 0; font-size: 13px; }
.status:empty { display: none; }
.signup[data-state="error"] + .status { font-weight: 600; }
.pp-signup a { color: inherit; }
.pp-signup a.credit { justify-self: start; font-size: 11px; color: color-mix(in srgb, var(--pp-text) 60%, transparent); text-decoration: none; }
.pp-signup a.credit:hover { text-decoration: underline; }
.trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
.frame { display: block; width: 100%; border: 0; background: transparent; }
:host([data-frame="substack"]) { --pp-frame-width: 480px; --pp-frame-close-ink: #757575; --pp-frame-close-radius: 50%; }
:host([data-frame="beehiiv"]) { --pp-frame-width: 560px; --pp-frame-close-radius: 6px; }
:host([data-frame]) .notice, :host([data-frame]) dialog { width: min(var(--pp-frame-width, 300px), calc(100vw - 16px)); padding: 0; color: #0B0C13; background: #FEFEFE; }
:host([data-frame]) .text { display: none; }
:host([data-frame]) .slot { margin: 0; }
:host([data-frame]) .frame-link { padding: 6px 12px 8px; font-size: 12px; opacity: 0.7; }
:host([data-frame]) .close { color: var(--pp-frame-close-ink, inherit); background: #FEFEFE; border-radius: var(--pp-frame-close-radius, 3px); }
`;
  var SHEET_CSS = `
:host { all: initial !important; display: contents !important; }
@media print { :host { display: none !important; } }
* { box-sizing: border-box; }
dialog {
  position: fixed;
  width: min(420px, calc(100vw - 16px));
  max-height: calc(100vh - 16px);
  margin: 10vh auto auto;
  padding: 20px 48px 16px 16px;
  overflow: auto;
  color: var(--pp-text);
  background: var(--pp-card);
  border: 1px solid var(--pp-border);
  border-radius: 4px;
  box-shadow: 0 10px 40px rgb(11 12 19 / 0.25);
  font: 16px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
dialog::backdrop { background: rgb(11 12 19 / 0.4); }
.close {
  position: absolute;
  top: 0;
  right: 0;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  font: 20px/1 system-ui, sans-serif;
  cursor: pointer;
}
.close:focus-visible { outline: 2px solid var(--pp-text); outline-offset: -4px; }
`;

  // src/signup/action.js
  var CLOSE_AFTER = 5;
  var sheets2 = /* @__PURE__ */ new WeakMap();
  function adopt(root, win) {
    if (!sheets2.has(win)) {
      sheets2.set(win, [SIGNUP_CSS, SHEET_CSS].map((css) => {
        const sheet = new win.CSSStyleSheet();
        sheet.replaceSync(css);
        return sheet;
      }));
    }
    const [signup, dialog] = sheets2.get(win);
    const add = root.host?.localName === "polite-pop-signup" ? [dialog, signup] : [signup];
    const current = root.adoptedStyleSheets || [];
    root.adoptedStyleSheets = [...current, ...add.filter((sheet) => !current.includes(sheet))];
  }
  function inNotice(slot, win) {
    const root = slot.getRootNode();
    if (!(root instanceof win.ShadowRoot)) return { body: slot, host: null, remove() {
    } };
    adopt(root, win);
    root.host.setAttribute("data-signup", "");
    return { body: slot, host: root.host, remove() {
    } };
  }
  function inDialog(ctx, onClose) {
    const { doc, win } = ctx;
    const host = doc.createElement("polite-pop-signup");
    const root = host.attachShadow({ mode: "open" });
    adopt(root, win);
    applyColors(host, ctx.colors);
    const body = el(doc, "div", { class: "body" });
    const close = el(doc, "button", { type: "button", class: "close", "aria-label": STRINGS.close }, "\xD7");
    const dialog = el(doc, "dialog", { "aria-label": STRINGS.button }, close, body);
    root.append(dialog);
    doc.documentElement.append(host);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", onClose);
    dialog.showModal();
    return {
      body,
      host,
      remove() {
        dialog.removeEventListener("close", onClose);
        if (dialog.open) dialog.close();
        host.remove();
      }
    };
  }
  function successText(o, result) {
    if (result.demo) return STRINGS.demo;
    if (result.already) return STRINGS.already;
    if (o.success) return String(o.success);
    return STRINGS[result.confirmed === "unknown" ? "sent" : result.confirmed];
  }
  function run({ ctx, o, adapter, config, slot }) {
    const { doc, win } = ctx;
    if (adapter.handOff?.(config, win)) {
      ctx.record?.("opened");
      return Promise.resolve("done");
    }
    const asDialog = o.in === "dialog" || !slot || o.in !== "notice" && ctx.isPhone();
    return new Promise((resolve) => {
      let outcome = "dismissed";
      let ended = false;
      let timer = 0;
      let unlisten = () => {
      };
      const end = () => {
        if (ended) return;
        ended = true;
        win.clearTimeout(timer);
        unlisten();
        view.remove();
        resolve(outcome);
      };
      const closeLater = () => {
        const seconds = o.closeAfter ?? CLOSE_AFTER;
        if (seconds > 0) timer = win.setTimeout(end, seconds * 1e3);
      };
      const view = asDialog ? inDialog(ctx, end) : inNotice(slot, win);
      ctx.onHide(end);
      if (adapter.transport === "frame") {
        const shape = adapter.build(config, {});
        const { root, frame } = frameView(doc, adapter, config, shape);
        view.host?.setAttribute("data-frame", adapter.id);
        view.body.append(root);
        ctx.record?.("opened");
        outcome = "done";
        if (!adapter.frameMessage) return;
        const origin = new URL(shape.frame).origin;
        let signed = false;
        const onMessage = (event4) => {
          if (event4.origin !== origin || !frame.contentWindow || event4.source !== frame.contentWindow) return;
          const said = adapter.frameMessage(Object(event4.data));
          if (!said) return;
          if (said.reply) frame.contentWindow.postMessage(said.reply, origin);
          if (said.height) frame.setAttribute("height", String(said.height));
          if (!said.done || signed) return;
          signed = true;
          ctx.emit("signup", { ok: true, provider: adapter.id, confirmed: "unknown" });
          ctx.record?.("signedUp");
          ctx.react?.("success");
          closeLater();
        };
        win.addEventListener("message", onMessage);
        unlisten = () => win.removeEventListener("message", onMessage);
        return;
      }
      const ui = signupForm(doc, { ...o, credit: ctx.config.credit !== false });
      view.body.append(ui.root);
      ui.email.focus({ preventScroll: true });
      const thanks = (message, next) => {
        outcome = "done";
        ui.done(message, next);
        if (!next) closeLater();
      };
      let busy = false;
      ui.form.addEventListener("submit", async (event4) => {
        event4.preventDefault();
        if (busy || ended) return;
        if (!ui.form.checkValidity()) {
          ui.form.reportValidity?.();
          return;
        }
        if (ui.trap.value) {
          thanks(o.success ? String(o.success) : STRINGS.pending);
          return;
        }
        busy = true;
        const person = {
          email: ui.email.value.trim(),
          name: ui.name?.value.trim() || void 0,
          consent: Boolean(ui.consent?.checked),
          pageUrl: win.location.href,
          pageTitle: doc.title
        };
        ui.sending();
        const result = await send({ win, adapter, config, person, timeout: o.timeout });
        busy = false;
        const message = result.ok ? successText(o, result) : o.error ? String(o.error) : result.message || STRINGS.error;
        ctx.emit("signup", { ok: result.ok, email: person.email, name: person.name, provider: adapter.id, confirmed: result.ok ? result.confirmed : "unknown", message });
        if (result.ok && !result.demo) ctx.record?.("signedUp");
        if (ended) return;
        if (result.ok) {
          thanks(message, result.next);
          ctx.react?.("success");
        } else {
          ui.error(message, result.hosted, adapter.name);
          ctx.react?.("error");
        }
      });
    });
  }
  function createSignupAction(providers) {
    return function signup(options = {}, ctx) {
      if (!ctx.config.signup) throw new Error('the signup action needs a signup setting, for example signup: "https://app.kit.com/forms/1234567/subscriptions"');
      const o = { ...ctx.config.signup, ...options && typeof options === "object" ? options : {} };
      const { adapter, config } = resolveSignup(o, providers());
      return { run: ({ slot }) => run({ ctx, o, adapter, config, slot }) };
    };
  }

  // src/characters/wave-line.js
  var DURATION = 2;
  function waveTilt(seconds) {
    const envelope = seconds > 0 && seconds < DURATION ? Math.sin(Math.PI * seconds / DURATION) ** 2 : 0;
    return 16 * envelope * Math.sin(Math.max(0, seconds) * Math.PI * 3.5);
  }
  function handSVG(size, tilt) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -30 40 40" width="${size}" height="${size}" overflow="visible" role="img" aria-label="A waving hand">
  <g transform="rotate(${tilt.toFixed(2)} 0 8)" fill="none" stroke="var(--pp-text)" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-8 -4V-15M-2.8 -5V-20M2.6 -5V-19M7.8 -4V-14" stroke-width="3.9"/>
    <path d="M-9.5 2.5L-14.6 -3.8" stroke-width="4.7"/>
    <path d="M-7 -5.5H7.2V2.2C7.2 5.6 4.3 7.8 0.4 7.8C-3.8 7.8 -7 5.4 -7 1.6Z" fill="var(--pp-text)" stroke-width="5"/>
  </g>
</svg>`;
  }
  var wave_line_default = {
    id: "wave",
    name: "Wave",
    api: 1,
    seat: "corner",
    still: (state) => handSVG(34, state === "rest" ? 0 : 10),
    mount(host, ctx) {
      const size = Math.round(Math.min(40, Math.max(28, ctx.height * 0.45)));
      host.innerHTML = handSVG(size, ctx.reducedMotion ? 10 : 0);
      const g = host.querySelector("g");
      const win = host.ownerDocument.defaultView;
      let frame = 0;
      const draw = (tilt) => g.setAttribute("transform", `rotate(${tilt.toFixed(2)} 0 8)`);
      const stop = () => {
        win.cancelAnimationFrame(frame);
        frame = 0;
      };
      const greet = () => {
        if (ctx.reducedMotion || frame) return Promise.resolve();
        return new Promise((resolve) => {
          const start2 = win.performance.now();
          const step = (now) => {
            const t = (now - start2) / 1e3;
            draw(waveTilt(t));
            if (t < DURATION) frame = win.requestAnimationFrame(step);
            else {
              frame = 0;
              resolve();
            }
          };
          frame = win.requestAnimationFrame(step);
        });
      };
      return {
        async play(moment) {
          if (moment === "greet") return greet();
          if (moment === "rest" || moment === "exit") {
            stop();
            draw(0);
          }
        },
        destroy() {
          stop();
          host.textContent = "";
        }
      };
    }
  };

  // src/index.js
  var VERSION = "2.0.0";
  var CHARACTERS = typeof define_POLITE_POP_CHARACTERS_default === "object" ? define_POLITE_POP_CHARACTERS_default : {};
  var LOUD = ["config", "character"];
  var PLUGS = { triggers: "trigger", targets: "target", actions: "action", characters: "character", providers: "provider" };
  function safeStorage(win) {
    try {
      return win.localStorage;
    } catch {
      return null;
    }
  }
  function validSelector(doc, value) {
    if (typeof value !== "string" || ["", "auto", "page"].includes(value)) return true;
    try {
      doc.querySelector(value);
      return true;
    } catch {
      return false;
    }
  }
  function loadCharacter(win, base, id, table = CHARACTERS) {
    const integrity = Object.hasOwn(table, id) ? table[id] : void 0;
    if (!integrity || !base) return Promise.reject(new Error(`no character named "${id}"${base ? "" : ": import it from polite-pop/characters/" + id + " and pass it as character"}`));
    const doc = win.document;
    return new Promise((resolve, reject) => {
      let module = null;
      const script = doc.createElement("script");
      const take = (event4) => {
        if (event4.detail?.id === id) module = event4.detail;
      };
      const done = () => {
        doc.removeEventListener("politepop:character", take);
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
      doc.addEventListener("politepop:character", take);
      script.src = new URL(`characters/${id}.min.js`, base).href;
      const sameHostSandbox = win.origin === "null" && new URL(script.src).origin === new URL(win.location.href).origin;
      if (!sameHostSandbox) {
        script.integrity = integrity;
        script.crossOrigin = "anonymous";
      }
      doc.head.append(script);
    });
  }
  function start(win, config, { registry, events, base, mistakes }) {
    const doc = win.document;
    const debug = config.debug || new URLSearchParams(win.location.search).get("politepop") === "debug";
    const offError = events.on("error", (d) => {
      if (debug || LOUD.includes(d.where)) win.console?.warn(`Polite Pop: ${d.where}: ${d.message}`);
    });
    for (const message of mistakes) events.emit("error", { where: "config", message });
    const frequency = createFrequency({
      storage: config.waitDays === false ? null : safeStorage(win),
      waitDays: config.waitDays || {},
      key: config.storageKey,
      marks: config.waitDays === false ? [] : config.subscriberMarks,
      search: win.location.search
    });
    let loading = null;
    const character = () => loading || (loading = (async () => {
      const wanted = config.character;
      if (!wanted) return null;
      if (typeof wanted === "object") return wanted;
      const known = registry.get("character", wanted);
      if (known) return known;
      if (wanted === wave_line_default.id && !base) return wave_line_default;
      try {
        const module = await Promise.race([loadCharacter(win, base, wanted), new Promise((_, reject) => win.setTimeout(() => reject(new Error(`characters/${wanted}.min.js took too long to load`)), 4e3))]);
        registry.add("character", wanted, module);
        return module;
      } catch (error) {
        events.emit("error", { where: "character", message: error.message });
        return wanted === wave_line_default.id ? wave_line_default : null;
      }
    })());
    const quiet = (reason, makeRunner2 = () => null) => {
      if (debug) win.console?.info(`Polite Pop: not asking (${reason})`);
      let runner2 = null;
      return {
        frequency,
        get runner() {
          return runner2 || (runner2 = makeRunner2());
        },
        state: () => ({ asks: {}, attention: null }),
        destroy() {
          offError();
          runner2?.destroy();
        }
      };
    };
    if (!config.phones && isPhone(win, config.phoneWidth)) return quiet("phones are turned off");
    if (!pageAllowed(win.location.pathname, config.pages)) return quiet("this page is not included");
    for (const key of ["content", "quietWhile"]) {
      if (validSelector(doc, config[key])) continue;
      events.emit("error", { where: key, message: `"${config[key]}" is not a valid CSS selector` });
      config = { ...config, [key]: DEFAULTS[key] };
    }
    const env = browserEnv(win, config);
    let stopSensors = () => {
    };
    const ctx = {
      win,
      doc,
      config,
      now: env.now,
      busy: env.busy,
      isPhone: () => isPhone(win, config.phoneWidth),
      reducedMotion: Boolean(win.matchMedia?.("(prefers-reduced-motion: reduce)").matches),
      emit: events.emit,
      get characterReady() {
        return character();
      },
      get colors() {
        return readColors(win, config.colors);
      }
    };
    let ended = false;
    const warm = () => {
      const go = () => {
        if (ended || doc.visibilityState === "hidden") return;
        character().then((module) => {
          if (ended || typeof module?.prepare !== "function") return;
          try {
            module.prepare({ win, reducedMotion: ctx.reducedMotion, phone: ctx.isPhone() });
          } catch (error) {
            events.emit("error", { where: "character", message: error.message });
          }
        });
      };
      const idle = () => typeof win.requestIdleCallback === "function" ? win.requestIdleCallback(go, { timeout: 2e3 }) : win.setTimeout(go, 200);
      if (doc.readyState === "complete") idle();
      else win.addEventListener("load", idle, { once: true });
    };
    const makeRunner = () => createRunner({ config, registry, frequency, events, ctx, onShown: () => stopSensors(), onWarm: warm });
    const allowed = frequency.check();
    if (!allowed.ok) return quiet(allowed.reason, makeRunner);
    character();
    const engine = createAttention(env, config._attention);
    const runner = makeRunner();
    stopSensors = listen(win, engine, (attention) => runner.tick(attention));
    return {
      frequency,
      runner,
      state: () => ({ asks: runner.state(), attention: engine.state() }),
      destroy() {
        ended = true;
        offError();
        stopSensors();
        runner.destroy();
      }
    };
  }
  function createPolitePop(win, { base = null } = {}) {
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
      if (win.document.readyState !== "loading") {
        begin();
        return PolitePop;
      }
      if (!pending) {
        win.document.addEventListener("DOMContentLoaded", () => {
          const run2 = pending;
          pending = null;
          run2?.();
        }, { once: true });
      }
      pending = begin;
      return PolitePop;
    }
    function use(plugin = {}) {
      for (const [key, list] of Object.entries(plugin)) {
        const kind = PLUGS[key];
        if (!kind) throw new TypeError(`Polite Pop: use() takes ${Object.keys(PLUGS).join(", ")}, got "${key}"`);
        if (Array.isArray(list)) for (const item of list) registry.add(kind, item.id, item);
        else for (const [name, factory] of Object.entries(list)) registry.add(kind, name, factory);
      }
      return PolitePop;
    }
    use({
      triggers: { reading, leaving, reached, event, all, any },
      targets: { notice, element, event: event2 },
      actions: { link, move, reveal: revealAction, click, callback, event: event3 },
      providers: PROVIDERS
    });
    registry.add("action", "signup", createSignupAction(() => registry.list("provider")));
    return Object.assign(PolitePop, {
      version: VERSION,
      use,
      on: events.on,
      show: (askId) => session?.runner?.show(askId, { force: true }) ?? Promise.resolve(false),
      hide: () => session?.runner?.hide() ?? Promise.resolve(),
      state: () => session?.state() ?? null,
      record: (outcome) => session?.frequency.record(outcome),
      reset() {
        session?.frequency.reset();
        if (input) PolitePop(input);
      },
      destroy() {
        session?.destroy();
        session = null;
        pending = null;
      }
    });
  }

  // src/boot.js
  function configFromTag(tag) {
    if (!tag) return null;
    const config = {};
    if (tag.dataset.signup) config.signup = tag.dataset.signup;
    if (tag.dataset.character) config.character = tag.dataset.character === "none" ? false : tag.dataset.character;
    return Object.keys(config).length ? config : null;
  }
  function boot() {
    const script = document.currentScript;
    const PolitePop = createPolitePop(window, { base: script?.src ? new URL(".", script.src).href : null });
    window.PolitePop = PolitePop;
    const config = window.politePopConfig || configFromTag(script);
    if (config) PolitePop(config);
  }

  // src/auto.js
  boot();
})();
