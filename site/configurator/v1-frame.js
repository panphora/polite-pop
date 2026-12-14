(function (window) {
  var document = window.document;
  var calls = [];
  var memory = new Map();
  var storage = {
    getItem: function (key) { return memory.has(String(key)) ? memory.get(String(key)) : null; },
    setItem: function (key, value) { memory.set(String(key), String(value)); },
    removeItem: function (key) { memory.delete(String(key)); },
    clear: function () { memory.clear(); },
    key: function (i) { return Array.from(memory.keys())[i] || null; },
    get length() { return memory.size; },
  };
  try {
    Object.defineProperty(window, 'localStorage', { configurable: true, value: storage });
  } catch (error) {}

  var plain = function (value) {
    try {
      return JSON.parse(JSON.stringify(value === undefined ? {} : value));
    } catch (error) {
      return {};
    }
  };
  var record = function PolitePop(options) {
    calls.push(plain(options));
  };
  window.PolitePop = new Proxy(record, {
    get: function (target, key) { return key in target ? target[key] : function () {}; },
  });

  var append = window.Node.prototype.appendChild;
  var isLibrary = function (node) { return node instanceof window.HTMLScriptElement && Boolean(node.getAttribute('src')); };
  var loaded = function (script) {
    window.setTimeout(function () { script.dispatchEvent(new window.Event('load')); });
  };
  [[window.Node.prototype, ['appendChild', 'insertBefore']], [window.Element.prototype, ['append', 'prepend', 'after', 'before']]].forEach(function (entry) {
    entry[1].forEach(function (name) {
      var original = entry[0][name];
      entry[0][name] = function () {
        var nodes = Array.from(arguments);
        if (name === 'appendChild' || name === 'insertBefore') {
          if (isLibrary(nodes[0])) {
            loaded(nodes[0]);
            return nodes[0];
          }
          return original.apply(this, nodes);
        }
        nodes.filter(isLibrary).forEach(loaded);
        return original.apply(this, nodes.filter(function (node) { return !isLibrary(node); }));
      };
    });
  });

  function sources(code) {
    if (!/<script[\s>]/i.test(code)) return [code];
    var parsed = new window.DOMParser().parseFromString(code, 'text/html');
    return Array.from(parsed.querySelectorAll('script'))
      .filter(function (script) { return !script.getAttribute('src') && (!script.type || /^(text|application)\/javascript$/i.test(script.type)); })
      .map(function (script) { return script.textContent; });
  }

  function run(code) {
    sources(String(code)).forEach(function (source) {
      var script = document.createElement('script');
      script.textContent = source;
      append.call(document.body, script);
    });
    document.dispatchEvent(new window.Event('DOMContentLoaded'));
    window.dispatchEvent(new window.Event('load'));
  }

  window.addEventListener('message', function (event) {
    if (event.source !== window.parent || !event.data || event.data.type !== 'politepop:v1-run') return;
    calls.length = 0;
    run(event.data.code);
    window.setTimeout(function () {
      window.parent.postMessage({ type: 'politepop:v1-options', calls: calls.slice() }, '*');
    }, 100);
  });
  var ready = function () { window.parent.postMessage({ type: 'politepop:v1-ready' }, '*'); };
  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready, { once: true });
})(window);
