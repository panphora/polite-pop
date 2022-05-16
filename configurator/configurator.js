var escapeHtmlTextarea = document.createElement('textarea');
function escapeHTML(html) {
  escapeHtmlTextarea.textContent = html;
  return escapeHtmlTextarea.innerHTML;
}
function unescapeHTML(html) {
  escapeHtmlTextarea.innerHTML = html;
  return escapeHtmlTextarea.textContent;
}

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
  let mainPopElemTargetContainer = document.querySelector('[data-polite-pop-configurable="main-pop"]');
  let mainPopElemClone = mainPopElem.cloneNode(true);
  mainPopElemTargetContainer.append(mainPopElemClone);

  // exit intent pop (preview)
  let exitIntentPopElemTargetContainer = document.querySelector('[data-polite-pop-configurable="exit-intent"]');
  let exitIntentPopElemClone = exitIntentPopElem.cloneNode(true);
  exitIntentPopElemTargetContainer.append(exitIntentPopElemClone);

  // modal (preview)
  let modalElemTargetContainer = document.querySelector('[data-polite-pop-configurable="modal"]');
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
  [mainPopElemClone, exitIntentPopElemClone, modalElemClone].forEach(el => {
    let containerElem = el.closest(".configurator__item-container");
    let quillElem = containerElem.querySelector(".quill-editor");
    let textElem = el.querySelector(".polite-pop__pop-bubble-text") || el.querySelector(".polite-pop__modal-text");
    let quill = new Quill(quillElem, quillOptions);
    quill.on("text-change", (delta, oldDelta, source) => {
      let html = quill.root.innerHTML;
      textElem.innerHTML = html;
    });
  });



  document.querySelectorAll("[data-polite-pop-edit-target]").forEach(configInputElem => {
    let selectorForTargetElem = configInputElem.getAttribute("data-polite-pop-edit-target");
    let targetElem = document.querySelector(selectorForTargetElem);

    configInputElem.addEventListener("input", event => {
      targetElem.innerText = configInputElem.value;
    });
  });

  console.log(123, myPolitePop.defaultOptions);

});


function generateCode () {

}


// syntax highlighting and copy to clipboard
hljs.highlightAll();
let copyTextSource = document.querySelector(".copy-code-source");
document.querySelector(".copy-code").addEventListener("click", () => {
  copyToClipboard(copyTextSource.textContent, () => {
    myPolitePop.crostini("Copied code! 🎉", { 
      slideInFromTop: true,
      backgroundColor: "#4f46e5",
      textColor: "#fff",
      customCss: "border: 3px solid #fff; border-radius: 8px;"
    });
  });
});
function copyToClipboard (str, callback) {
  // Create a <textarea> element
  const el = document.createElement('textarea');
  // Set its value to the string that you want copied
  el.value = str;
  // Make it readonly to be tamper-proof
  el.setAttribute('readonly', '');
  el.style.position = 'absolute';
  // Move outside the screen to make it invisible
  el.style.left = '-9999px';
  // Append the <textarea> element to the HTML document
  document.body.appendChild(el);
  const selected =
    // Check if there is any content selected previously
    document.getSelection().rangeCount > 0
      // Store selection if found
      ? document.getSelection().getRangeAt(0)     
      // Mark as false to know no selection existed before
      : false;
  // Select the <textarea> content
  el.select();
  // Copy - only works as a result of a user action (e.g. click events)
  document.execCommand('copy');
  // Remove the <textarea> element
  document.body.removeChild(el);
  // If a selection existed before copying
  if (selected) {
    // Unselect everything on the HTML document
    document.getSelection().removeAllRanges();
    // Restore the original selection
    document.getSelection().addRange(selected);
  }

  if (callback) {
    callback();
  }
};














