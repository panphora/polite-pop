let quillOptions = {
  theme: "snow",
  modules: {
    "toolbar": [
      [ "bold", "italic" ],
      [{ "list": "ordered" }, { "list": "bullet"}],
      [ "link", "image" ],
      [{ "header": "1" }, { "header": "2" } ],
      [{ "color": [] }, { "background": [] }],
      [ "clean" ]
    ]
  }
};

// event emitter
if (!window._globalEventEmitter) {
  window._globalEventEmitter = {};
}
var eventEmitter = {
  on(namespace, callback) {
    if (window._globalEventEmitter[namespace]) {
      window._globalEventEmitter[namespace].push(callback);
    } else {
      window._globalEventEmitter[namespace] = [callback];
    }
  },
  emit(namespace, ...args) {
    let callbacks = window._globalEventEmitter[namespace];
    if (callbacks) {
      callbacks.forEach(callback => callback(...args));
    }
  }
}

eventEmitter.on("PolitePop: rendered", () => {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent");
  let modalElem = document.querySelector(".polite-pop__modal");

  // main pop (preview)
  let mainPopElemTargetContainer = document.querySelector(".configurator__item--main-pop");
  let mainPopElemClone = mainPopElem.cloneNode(true);
  mainPopElemTargetContainer.append(mainPopElemClone);

  // exit intent pop (preview)
  let exitIntentPopElemTargetContainer = document.querySelector(".configurator__item--exit-intent");
  let exitIntentPopElemClone = exitIntentPopElem.cloneNode(true);
  exitIntentPopElemTargetContainer.append(exitIntentPopElemClone);

  // modal (preview)
  let modalElemTargetContainer = document.querySelector(".configurator__item--modal");
  let modalElemClone = modalElem.cloneNode(true);
  modalElemClone.removeAttribute("id");
  modalElemTargetContainer.append(modalElemClone);

  // prevent form submit
  document.querySelectorAll(".polite-pop__modal-form").forEach(formElem => {
    formElem.addEventListener("submit", event => {
      event.preventDefault();
    });
  });


  // quill content
  [
    [mainPopElemClone, "#quill--main"], 
    [exitIntentPopElemClone, "#quill--exit"], 
    [modalElemClone, "#quill--modal"]
  ].forEach(([el, id]) => {
    let textElem = el.querySelector(".polite-pop__pop-bubble-text") || el.querySelector(".polite-pop__modal-text");
    let quill = new Quill(id, quillOptions);
    quill.on("text-change", (delta, oldDelta, source) => {
      let html = quill.root.innerHTML;
      textElem.innerHTML = html;
    });
  });

});
















