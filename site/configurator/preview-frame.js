(function (window) {
  var document = window.document;
  var params = new URLSearchParams(window.location.search);
  var folder = params.get('folder') || '';
  var bundle = params.get('bundle') || '';
  var parent = window.parent;
  var post = function (message) { parent.postMessage(message, '*'); };
  var copy = {};
  Array.from((document.getElementById('preview-copy') || document.createElement('template')).content.querySelectorAll('[data-copy]')).forEach(function (node) {
    copy[node.getAttribute('data-copy')] = node.textContent.trim();
  });
  var PolitePop = null;
  var latest = null;
  var want = { seconds: 20, read: 50 };
  var carried = { seconds: 0, slices: [] };
  var reading = { seconds: 0, slices: [] };

  var part = function (id, value, required) {
    return { id: id, value: Math.min(value, required), required: required, met: value >= required };
  };

  function trigger() {
    return {
      evaluate: function (state) {
        var slices = [];
        for (var i = 0; i < 10; i++) slices.push(Boolean((state.slices && state.slices[i]) || carried.slices[i]));
        var seconds = carried.seconds + state.engagedSeconds;
        reading = { seconds: seconds, slices: slices };
        var parts = [part('time', seconds, want.seconds), part('read', slices.filter(Boolean).length * 10, want.read)];
        var earned = parts[0].met && parts[1].met;
        return { parts: parts, earned: earned, polite: earned && Boolean(state.paused) };
      },
    };
  }

  function standIn(text) {
    return function (input) {
      input.slot.textContent = text;
      return new Promise(function (resolve) {
        window.setTimeout(function () { resolve('done'); }, 2500);
        input.onHide(function () { resolve('cancelled'); });
      });
    };
  }

  function prepare(config) {
    var ask = Object.assign({}, (config.asks && config.asks[0]) || {}, { when: 'preview' });
    var open = ask.open && typeof ask.open === 'object' ? Object.keys(ask.open)[0] : null;
    if (open === 'link' || open === 'element') ask.open = { callback: standIn(copy[open] || '') };
    var signup = config.signup && typeof config.signup === 'object' ? config.signup : null;
    var safe = signup ? { provider: 'demo', fields: signup.fields, button: signup.button, success: signup.success, consent: signup.consent, in: signup.in } : null;
    Object.keys(safe || {}).forEach(function (key) { if (safe[key] === undefined) delete safe[key]; });
    var next = Object.assign({}, config, { asks: [ask], frequency: false });
    delete next.pages;
    if (safe) next.signup = safe;
    else delete next.signup;
    return next;
  }

  function restart() {
    if (!PolitePop || !latest) return;
    carried = { seconds: reading.seconds, slices: reading.slices.slice() };
    PolitePop(prepare(latest.config));
    post({ type: 'politepop:restarted' });
  }

  window.addEventListener('message', function (event) {
    if (event.source !== parent || !event.data || event.data.type !== 'politepop:preview') return;
    var data = event.data;
    if (!latest && data.carry && typeof data.carry === 'object') {
      reading = { seconds: Number(data.carry.seconds) || 0, slices: Array.isArray(data.carry.slices) ? data.carry.slices.map(Boolean) : [] };
    }
    if (data.want && typeof data.want === 'object') want = { seconds: Number(data.want.seconds) || 0, read: Number(data.want.read) || 0 };
    if (data.config && typeof data.config === 'object') {
      latest = data;
      restart();
    }
    if (data.action === 'show' && PolitePop) PolitePop.show();
    if (data.action === 'again') restart();
  });

  function attach(instance) {
    PolitePop = instance;
    PolitePop.trigger('preview', trigger);
    PolitePop.on('progress', function (detail) {
      var attention = detail.attention || {};
      post({ type: 'politepop:progress', parts: detail.parts, earned: detail.earned, polite: detail.polite, paused: Boolean(attention.paused), present: attention.present !== false, carry: reading });
    });
    PolitePop.on('show', function () { post({ type: 'politepop:shown' }); });
    PolitePop.on('error', function (detail) { post({ type: 'politepop:error', where: String(detail.where), message: String(detail.message) }); });
    post({ type: 'politepop:preview-ready' });
  }

  if (!/^\/(?!\/)[\w.\/-]*\/$/.test(folder) || !/^polite-pop(\.[a-z0-9-]+)?\.min\.js$/.test(bundle)) {
    post({ type: 'politepop:preview-failed' });
    return;
  }
  var script = document.createElement('script');
  script.src = folder + bundle;
  script.async = true;
  script.addEventListener('load', function () {
    if (window.PolitePop) attach(window.PolitePop);
    else post({ type: 'politepop:preview-failed' });
  });
  script.addEventListener('error', function () { post({ type: 'politepop:preview-failed' }); });
  document.head.appendChild(script);
})(window);
