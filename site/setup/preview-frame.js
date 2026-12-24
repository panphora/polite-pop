(function (window) {
  var document = window.document;
  var params = new URLSearchParams(window.location.search);
  var folder = params.get('folder') || '';
  var parent = window.parent;
  var post = function (message) { parent.postMessage(message, '*'); };
  var copy = {};
  Array.from((document.getElementById('preview-copy') || document.createElement('template')).content.querySelectorAll('[data-copy]')).forEach(function (node) {
    copy[node.getAttribute('data-copy')] = node.textContent.trim();
  });
  var PolitePop = null;
  var latest = null;
  var want = { seconds: 30 };
  var carried = 0;
  var seconds = 0;

  var part = function (id, value, required) {
    return { id: id, value: Math.min(value, required), required: required, met: value >= required };
  };

  function trigger() {
    return {
      evaluate: function (state) {
        seconds = carried + state.engagedSeconds;
        var time = part('time', seconds, want.seconds);
        return { parts: [time], earned: time.met, polite: time.met && Boolean(state.paused) };
      },
    };
  }

  function standIn(text) {
    return function (input) {
      input.slot.textContent = text;
      return new Promise(function (resolve) {
        window.setTimeout(function () { resolve('done'); }, 2500);
        input.onHide(function () { resolve('dismissed'); });
      });
    };
  }

  function prepare(config) {
    var next = Object.assign({}, config, { when: 'preview', waitDays: false });
    var open = next.open && typeof next.open === 'object' ? Object.keys(next.open)[0] : null;
    if (open === 'link') next.open = standIn(copy.link || '');
    else if (open === 'move' || open === 'reveal' || open === 'click') next.open = standIn(copy.element || '');
    delete next.asks;
    delete next.pages;
    return next;
  }

  function restart() {
    if (!PolitePop || !latest) return;
    carried = seconds;
    PolitePop(prepare(latest.config));
    post({ type: 'politepop:restarted' });
  }

  window.addEventListener('message', function (event) {
    if (event.source !== parent || !event.data || event.data.type !== 'politepop:preview') return;
    var data = event.data;
    if (!latest && data.carry && typeof data.carry === 'object') {
      seconds = Number(data.carry.seconds) || 0;
    }
    document.documentElement.setAttribute('data-scheme', data.scheme === 'dark' ? 'dark' : 'light');
    if (data.want && typeof data.want === 'object') want = { seconds: Number(data.want.seconds) || 0 };
    if (data.config && typeof data.config === 'object') {
      latest = data;
      restart();
    }
    if (data.action === 'show' && PolitePop) PolitePop.show();
    if (data.action === 'again') restart();
  });

  function attach(instance) {
    PolitePop = instance;
    PolitePop.use({ triggers: { preview: trigger } });
    PolitePop.on('progress', function (detail) {
      var attention = detail.attention || {};
      post({ type: 'politepop:progress', parts: detail.parts, earned: detail.earned, polite: detail.polite, paused: Boolean(attention.paused), present: attention.present !== false, carry: { seconds: seconds } });
    });
    PolitePop.on('shown', function () { post({ type: 'politepop:shown' }); });
    PolitePop.on('error', function (detail) { post({ type: 'politepop:error', where: String(detail.where), message: String(detail.message) }); });
    post({ type: 'politepop:preview-ready' });
  }

  if (!/^\/(?!\/)[\w.\/-]*\/$/.test(folder) && !/^https:\/\/cdn\.politepop\.com\/polite-pop-v\d+\.\d+\.\d+\/$/.test(folder)) {
    post({ type: 'politepop:preview-failed' });
    return;
  }
  var script = document.createElement('script');
  script.src = folder + 'polite-pop.min.js';
  script.async = true;
  script.addEventListener('load', function () {
    if (window.PolitePop) attach(window.PolitePop);
    else post({ type: 'politepop:preview-failed' });
  });
  script.addEventListener('error', function () { post({ type: 'politepop:preview-failed' }); });
  document.head.appendChild(script);
})(window);
