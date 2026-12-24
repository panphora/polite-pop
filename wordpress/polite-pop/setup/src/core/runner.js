import { parsePlug } from './registry.js';

const RECORDED = ['signedUp', 'opened', 'dismissed'];

export function createRunner({ config, registry, frequency, events, ctx, onShown = () => {}, onWarm = () => {} }) {
  let current = null;
  let destroyed = false;
  let shownHere = false;
  let warmed = false;
  const fail = (where, error) => events.emit('error', { where, message: error.message });

  const build = (kind, spec, extra) => {
    const { name, options } = parsePlug(spec);
    const factory = registry.get(kind, name);
    if (!factory) throw new Error(`no ${kind} named "${name}"`);
    return factory(options, { ...ctx, ...extra });
  };
  const makeTrigger = spec => build('trigger', spec, { makeTrigger });

  const asks = [];
  for (const ask of config.asks) {
    try {
      asks.push({ ...ask, trigger: makeTrigger(ask.when), status: 'waiting', politeSent: false, result: null });
    } catch (error) {
      fail(`ask ${ask.id}`, error);
    }
  }

  function tick(attention) {
    for (const ask of asks) {
      if (ask.status !== 'waiting') continue;
      let result;
      try {
        result = ask.trigger.evaluate(attention);
      } catch (error) {
        ask.status = 'failed';
        fail(`trigger ${ask.id}`, error);
        continue;
      }
      ask.result = result;
      if (!warmed && result.parts.every(p => p.id !== 'time' || p.value >= p.required / 2)) {
        warmed = true;
        onWarm();
      }
      events.emit('progress', { askId: ask.id, parts: result.parts, earned: result.earned, polite: result.polite, attention });
      if (result.polite && !ask.politeSent) {
        ask.politeSent = true;
        events.emit('polite', { askId: ask.id });
      }
      if (result.polite && !current && !ctx.busy() && frequency.check().ok) show(ask.id).catch(error => fail(`ask ${ask.id}`, error));
    }
  }

  async function show(askId, { force = false } = {}) {
    const ask = askId ? asks.find(a => a.id === askId) : asks[0];
    if (!ask || current) return false;
    if (!force && (shownHere || !frequency.check().ok)) return false;
    const run = { ask, target: null, action: null, ended: false, opening: false, signedUp: false, hideFns: [] };
    current = run;
    shownHere = true;
    try {
      const character = await ctx.characterReady;
      if (destroyed) {
        current = null;
        return false;
      }
      run.action = ask.open ? build('action', ask.open, { askId: ask.id, onHide: fn => run.hideFns.push(fn), react: moment => run.target?.react?.(moment), record: outcome => frequency.record(outcome) }) : null;
      const target = parsePlug(ask.show);
      run.target = build('target', target.name === 'notice' ? { notice: { ...ask.notice, ...target.options } } : ask.show, {
        askId: ask.id,
        character,
        hasAction: Boolean(run.action),
        yesHref: run.action?.href,
        newTab: run.action?.newTab,
      });
    } catch (error) {
      current = null;
      ask.status = 'failed';
      fail(`ask ${ask.id}`, error);
      return false;
    }
    ask.status = 'shown';
    frequency.record('shown');
    run.target.onYes(() => yes(run));
    run.target.onNo(how => finish(run, 'dismissed', how));
    run.target.onRest?.(() => finish(run, 'ignored', 'ignored'));
    onShown();
    await run.target.show();
    events.emit('shown', { askId: ask.id, show: parsePlug(ask.show).name });
    return true;
  }

  async function yes(run) {
    if (run.ended || run.opening || !run.action) return;
    run.opening = true;
    const name = parsePlug(run.ask.open).name;
    events.emit('yes', { askId: run.ask.id, open: name });
    let outcome;
    try {
      outcome = await run.action.run({ slot: run.target.slot?.(), askId: run.ask.id });
    } catch (error) {
      fail(`open ${name}`, error);
      outcome = 'dismissed';
    }
    if (outcome === 'signedUp') {
      run.signedUp = true;
      frequency.record('signedUp');
      await run.target.react?.('success');
    }
    await finish(run, RECORDED.includes(outcome) ? outcome : null, outcome === 'dismissed' ? 'cancelled' : 'done');
  }

  async function finish(run, outcome, how) {
    if (run.ended) return;
    run.ended = true;
    if (outcome && outcome !== 'ignored' && !(outcome === 'signedUp' && run.signedUp)) frequency.record(outcome);
    if (outcome === 'dismissed' || outcome === 'ignored') events.emit('dismissed', { askId: run.ask.id, how });
    run.hideFns.forEach(fn => fn());
    await run.target.hide(how);
    if (current === run) current = null;
    events.emit('hidden', { askId: run.ask.id, how });
  }

  return {
    tick,
    show,
    hide: () => (current?.target ? finish(current, null, 'api') : Promise.resolve()),
    state: () => Object.fromEntries(asks.map(ask => [ask.id, { status: ask.status, ...(ask.result || { parts: [], earned: false, polite: false }) }])),
    destroy() {
      destroyed = true;
      asks.forEach(ask => ask.trigger.stop?.());
      if (current?.target) finish(current, null, 'destroy');
    },
  };
}
