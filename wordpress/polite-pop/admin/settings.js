(function () {
  var form = document.querySelector('[data-polite-pop-form]');
  if (!form) return;
  var box = form.querySelector('[data-configurator]');
  var field = form.querySelector('textarea');
  var unsaved = form.querySelector('[data-unsaved]');
  var origin = box.getAttribute('data-origin');
  var frame = null;
  var opened = null;
  var following = false;

  function parse(text) {
    try {
      var value = JSON.parse(text);
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    } catch (error) {
      return null;
    }
  }

  function hashFor(config) {
    var bytes = new TextEncoder().encode(JSON.stringify(config));
    var binary = '';
    for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return '#c=' + window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function markUnsaved() {
    unsaved.hidden = false;
  }

  box.querySelector('[data-open-configurator]').addEventListener('click', function () {
    var saved = parse(field.value.trim());
    frame = document.createElement('iframe');
    frame.className = 'polite-pop-frame';
    frame.title = box.getAttribute('data-title');
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads');
    frame.src = box.getAttribute('data-src') + '&origin=' + encodeURIComponent(window.location.origin) + (saved ? hashFor(saved) : '');
    box.replaceChildren(frame);
  });

  window.addEventListener('message', function (event) {
    if (!frame || event.source !== frame.contentWindow || event.origin !== origin) return;
    var data = event.data;
    if (!data || data.type !== 'politepop:config' || !data.config || typeof data.config !== 'object' || Array.isArray(data.config)) return;
    var next = JSON.stringify(data.config);
    if (opened === null) opened = next;
    if (!following && next === opened) return;
    following = true;
    var current = parse(field.value.trim());
    if (current && JSON.stringify(current) === next) return;
    field.value = JSON.stringify(data.config, null, 2);
    markUnsaved();
  });

  field.addEventListener('input', markUnsaved);
})();
