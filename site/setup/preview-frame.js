(function (window) {
  var document = window.document;
  var params = new URLSearchParams(window.location.search);
  var folder = params.get('folder') || '';
  var stage = params.get('stage') === '1';
  if (stage) document.documentElement.setAttribute('data-stage', '');
  var parent = window.parent;
  var post = function (message) { parent.postMessage(message, '*'); };
  var copy = {};
  Array.from((document.getElementById('preview-copy') || document.createElement('template')).content.querySelectorAll('[data-copy]')).forEach(function (node) {
    copy[node.getAttribute('data-copy')] = node.textContent.trim();
  });
  var PolitePop = null;
  var latest = null;
  var embedHtml = '';
  var embedBox = null;
  var openWhenShown = false;
  var EMBED_BOX = 'politepop-form';
  var want = { seconds: 20 };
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

  function placeEmbed(html) {
    html = typeof html === 'string' ? html.trim() : '';
    if (html === embedHtml) return;
    embedHtml = html;
    if (embedBox) embedBox.remove();
    embedBox = null;
    if (!html) return;
    embedBox = document.createElement('div');
    embedBox.id = EMBED_BOX;
    embedBox.hidden = true;
    embedBox.innerHTML = html;
    Array.from(embedBox.querySelectorAll('script')).forEach(function (old) {
      var script = document.createElement('script');
      Array.from(old.attributes).forEach(function (attr) { script.setAttribute(attr.name, attr.value); });
      if (script.src) script.async = false;
      script.textContent = old.textContent;
      old.replaceWith(script);
    });
    embedBox.addEventListener('submit', function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (embedBox.querySelector('[data-preview-sent]')) return;
      var note = document.createElement('p');
      note.setAttribute('data-preview-sent', '');
      note.textContent = copy.sent || '';
      embedBox.appendChild(note);
    }, true);
    document.body.appendChild(embedBox);
  }

  function prepare(config) {
    var next = Object.assign({}, config, { when: 'preview', waitDays: false });
    var open = next.open && typeof next.open === 'object' ? Object.keys(next.open)[0] : null;
    var target = open ? next.open[open] : null;
    var selector = target && typeof target === 'object' ? target.selector : target;
    if (open === 'move' && selector === '#' + EMBED_BOX) {
      if (!embedHtml) next.open = standIn(copy.embed || '');
    } else if (open === 'link') next.open = standIn(copy.link || '');
    else if (open === 'event') next.open = standIn(copy.code || '');
    else if (open === 'move' || open === 'reveal' || open === 'click') next.open = standIn(copy.element || '');
    delete next.asks;
    delete next.pages;
    if (stage) next.notice = Object.assign({}, next.notice, { leaveAfter: 0 });
    return next;
  }

  function clearNotices() {
    Array.from(document.querySelectorAll('polite-pop')).forEach(function (node) { node.remove(); });
  }

  function restart() {
    if (!PolitePop || !latest) return;
    carried = seconds;
    if (PolitePop.destroy) PolitePop.destroy();
    if (stage) clearNotices();
    placeEmbed(latest.embed);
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
      openWhenShown = false;
      restart();
    }
    if (data.action === 'show' && PolitePop) PolitePop.show();
    if (data.action === 'replay' && PolitePop && latest) {
      if (!data.config) restart();
      PolitePop.show();
    }
    if (data.action === 'open' && PolitePop) {
      openWhenShown = true;
      PolitePop.show();
    }
    if (data.action === 'again') restart();
  });

  function attach(instance) {
    PolitePop = instance;
    PolitePop.use({ triggers: { preview: trigger } });
    PolitePop.on('progress', function (detail) {
      var attention = detail.attention || {};
      post({ type: 'politepop:progress', parts: detail.parts, earned: detail.earned, polite: detail.polite, paused: Boolean(attention.paused), present: attention.present !== false, carry: { seconds: seconds } });
    });
    PolitePop.on('shown', function () {
      post({ type: 'politepop:shown' });
      if (!openWhenShown) return;
      openWhenShown = false;
      var host = document.querySelector('polite-pop');
      var yes = host && host.shadowRoot && host.shadowRoot.querySelector('.yes');
      if (yes) yes.click();
    });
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
