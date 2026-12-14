import { parsePlug } from './registry.js';

const RECORD = { signedUp: 'signedUp', opened: 'opened', cancelled: 'dismissed' };

export function createRunner({ config, registry, frequency, events, ctx, onShown = () => {} }) {
  let current = null;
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
      asks.push({ ...ask, trigger: makeTrigger(ask.when), state: 'waiting', politeSent: false, result: null });
    } catch (error) {
      fail(`ask ${ask.id}`, error);
    }
  }

  function tick(attention) {
    for (const ask of asks) {
      if (ask.state !== 'waiting') continue;
      let result;
      try {
        result = ask.trigger.evaluate(attention);
      } catch (error) {
        ask.state = 'failed';
        fail(`trigger ${ask.id}`, error);
        continue;
      }
      ask.result = result;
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
    if (!force && !frequency.check().ok) return false;
    const run = { ask, target: null, action: null, ended: false, opening: false, hideFns: [] };
    try {
      run.action = ask.open ? build('action', ask.open, { askId: ask.id, onHide: fn => run.hideFns.push(fn), react: kind => run.target?.react?.(kind), record: what => frequency.record(what) }) : null;
      run.target = build('target', ask.show, {
        askId: ask.id,
        hasAction: Boolean(run.action),
        yesHref: run.action?.href,
        newTab: run.action?.newTab,
      });
    } catch (error) {
      ask.state = 'failed';
      fail(`ask ${ask.id}`, error);
      return false;
    }
    current = run;
    ask.state = 'shown';
    frequency.record('shown');
    run.target.onYes(() => yes(run));
    run.target.onNo(how => finish(run, 'dismissed', how));
    run.target.onRest?.(() => finish(run, null, 'rest'));
    onShown();
    await run.target.show();
    events.emit('show', { askId: ask.id, target: parsePlug(ask.show).name });
    return true;
  }

  async function yes(run) {
    if (run.ended || run.opening || !run.action) return;
    run.opening = true;
    const name = parsePlug(run.ask.open).name;
    events.emit('open', { askId: run.ask.id, action: name });
    let outcome;
    try {
      outcome = await run.action.run({ slot: run.target.slot?.(), askId: run.ask.id });
    } catch (error) {
      fail(`action ${name}`, error);
      outcome = 'cancelled';
    }
    if (outcome === 'signedUp') {
      frequency.record('signedUp');
      await run.target.react?.('success');
    }
    await finish(run, RECORD[outcome] || null, outcome === 'cancelled' ? 'cancelled' : 'done');
  }

  async function finish(run, record, how) {
    if (run.ended) return;
    run.ended = true;
    if (record) frequency.record(record);
    if (record === 'dismissed' || how === 'rest') events.emit('dismiss', { askId: run.ask.id, how });
    run.hideFns.forEach(fn => fn());
    await run.target.hide(how);
    if (current === run) current = null;
    events.emit('hide', { askId: run.ask.id, how });
  }

  return {
    tick,
    show,
    hide: () => (current ? finish(current, null, 'api') : Promise.resolve()),
    state: () => Object.fromEntries(asks.map(ask => [ask.id, { state: ask.state, ...(ask.result || { parts: [], earned: false, polite: false }) }])),
    destroy() {
      asks.forEach(ask => ask.trigger.stop?.());
      if (current) finish(current, null, 'destroy');
    },
  };
}
