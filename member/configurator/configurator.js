let generatedOptions = {};
let copyTextSource = document.querySelector(".copy-code-source");
let truthyPropNames = ["loadFullStatsDisplay", "debug", "modalShowNameField"];



document.querySelector(".reset-user-data").addEventListener("click", () => {
  if (confirm("Are you sure you want to delete your currently set options?")) {
    localSave("USER_DATA", "{}");
    window.location.reload();
  }
});

// LOAD SAVED USER DATA
function loadSavedUserData () {
  let userData = localLoad("USER_DATA");

  document.querySelectorAll("[data-polite-pop-option]").forEach(politePopOptionElem => {
    let optionName = politePopOptionElem.getAttribute("data-polite-pop-option");
    let optionValue = userData[optionName];

    if (typeof optionValue !== "undefined" && optionValue !== null) {
      if (politePopOptionElem.classList.contains("quill-editor")) {
        politePopOptionElem.innerHTML = optionValue;
      } else if (["select", "input"].includes(politePopOptionElem.nodeName.toLowerCase())) {
        politePopOptionElem.value = optionValue;
      }

      // insert css variables when loading saved options
      if (politePopOptionElem.hasAttribute("data-polite-pop-is-css-variable")) {
        let propName = "--polite-pop-" + dashCase(optionName);
        document.documentElement.style.setProperty(propName, optionValue);
      }
    }

  });
}


function escapeHTML (str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function dashCase (camelCaseText) {
  return camelCaseText.replace(/[A-Z]/g, m => "-" + m.toLowerCase());
}

function spaceCase (camelCaseText) {
  return camelCaseText.replace(/[A-Z]/g, m => " " + m.toLowerCase());
}

let quillOptionsPops = {
  theme: "snow",
  modules: {
    "toolbar": [
      [ "bold", "italic" ],
      [{ "color": [] }, { "background": [] }],
      [ "clean" ]
    ]
  }
};

let quillOptionsModal = {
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

PolitePop({
  debug: true,
  useLocalUrls: true,
  daysToWaitBeforeDisplayingAgain: 0,
  politePopScrollPercentageRequired: 50,
  politePopTimeInSecondsRequired: 10,
  exitIntentPopScrollPercentageRequired: 0,
  exitIntentPopTimeInSecondsRequired: 10,
  minScreenWidthInPixelsRequired: 0,
  politePopHtml: "Hey, I've been cooking up something cool. Want to get a peek?",
  exitIntentPopHtml: "Want to hear about the next awesome thing I’m working on?",
  modalHtml: "<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you’ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<i>!</i> 🤪</p>"
});

PolitePop.onRendered(() => {
  renderStyleOptions();
  loadSavedUserData(); // needs to be called after style options are generated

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

  // set quill content on polite pop
  // also generate code whenever it changes
  [mainPopElemClone, exitIntentPopElemClone, modalElemClone].forEach(el => {
    let containerElem = el.closest(".configurator__item-container");
    let quillElem = containerElem.querySelector(".quill-editor");
    let textElem = el.querySelector(".polite-pop__pop-bubble-text") || el.querySelector(".polite-pop__modal-text");
    let quillOptions = el.querySelector(".polite-pop__pop-bubble-text") ? quillOptionsPops : quillOptionsModal;
    let quill = new Quill(quillElem, quillOptions);
    containerElem.quill = quill;
    quill.on("text-change", (delta, oldDelta, source) => {
      let html = quill.root.innerHTML;
      textElem.innerHTML = html;
      generateAndInsertCode();
    });
  });

  // set TEXT CONTENT inside polite pop elements
  // and then call generateCode()
  document.querySelectorAll("[data-polite-pop-option]").forEach(configInputElem => {
    configInputElem.addEventListener("input", event => {
      let optionName = configInputElem.getAttribute("data-polite-pop-option");

      // check if it edits on-screen polite pop content
      if (configInputElem.hasAttribute("data-polite-pop-edit-target")) {
        let selectorForTargetElem = configInputElem.getAttribute("data-polite-pop-edit-target");
        let targetElem = document.querySelector(selectorForTargetElem);
        targetElem.innerText = configInputElem.value;
      }

      // insert CSS variable if it's a style option
      if (configInputElem.hasAttribute("data-polite-pop-is-css-variable")) {
        let propName = "--polite-pop-" + dashCase(optionName);
        document.documentElement.style.setProperty(propName, configInputElem.value);
      }

      whenOptionChanges({
        elem: configInputElem,
        name: optionName,
        value: configInputElem.value
      });
      generateAndInsertCode();
    });
  });

  generateAndInsertCode();
});

function generateStyleOptionSection ({title, hint, optionName, value, index}) {
  return `<div class="configurator__item-editor">
  <div class="configurator__item-editor-heading"><span class="icon hint--top hint--no-animate hint--no-arrow hint--rounded hint--top-right hint--large" aria-label="${hint}">i</span>${title}</div>
  <input class="configurator__item-input" type="text" value="${value}" data-polite-pop-option="${optionName}" data-polite-pop-is-css-variable>
</div>`;
}

// this is all hacky...
// should be handled by calling a function on Polite Pop to re-initialize an option
function whenOptionChanges ({name, value, elem}) {
  if (name === "character") {
    if (value === "none") {
      document.querySelectorAll(".polite-pop__pop-hedgie-row").forEach(el => el.style.display = "none");
      document.querySelectorAll(".polite-pop__modal-hedgie").forEach(el => el.style.display = "none");
    } else {
      document.querySelectorAll(".polite-pop__pop-hedgie-row").forEach(el => el.style.display = "");
      document.querySelectorAll(".polite-pop__modal-hedgie").forEach(el => el.style.display = "");
    }
  }

  if (name === "modalShowNameField") {
    if (value === "false") {
      document.querySelectorAll(".polite-pop__modal").forEach(el => el.classList.add("polite-pop__modal--no-name-field"));
      document.querySelectorAll(".polite-pop__modal-input-container--name").forEach(el => el.required = false);
      document.querySelectorAll(".polite-pop__modal-input-container--email").forEach(el => {
        el.querySelector("input").placeholder = "Your Email";
        el.querySelector("label").innerText = "Your Email";
      });
    } else {
      document.querySelectorAll(".polite-pop__modal").forEach(el => el.classList.remove("polite-pop__modal--no-name-field"));
      document.querySelectorAll(".polite-pop__modal-input-container--name").forEach(el => el.required = true);
      document.querySelectorAll(".polite-pop__modal-input-container--email").forEach(el => {
        el.querySelector("input").placeholder = "Email";
        el.querySelector("label").innerText = "Email";
      });
    }
  }
}

function renderStyleOptions () {
  let popOptionsContainerElem = document.querySelector("[data-polite-pop-styles='pop']");
  let modalOptionsContainerElem = document.querySelector("[data-polite-pop-styles='modal']");
  let popOptionsHtmlString = "";
  let modalOptionsHtmlString = "";


  Object.entries(PolitePop.options.styles).forEach(([optionName, value], index) => {
    let hint = styleOptionHintLookup[optionName];
    let title = spaceCase(optionName);
    let htmlString = generateStyleOptionSection({title, hint, optionName, value, index});

    if (optionName.indexOf("pop") === 0) {
      popOptionsHtmlString += htmlString;
    } else if (optionName.indexOf("modal") === 0) {
      modalOptionsHtmlString += htmlString;
    }
  });

  popOptionsContainerElem.insertAdjacentHTML("beforeend", popOptionsHtmlString);
  modalOptionsContainerElem.insertAdjacentHTML("beforeend", modalOptionsHtmlString);
}

// gets code
// escapes HTML
// inserts code
// highlights code
// replaces propNames with prop values after code has been highlighted 
// -> (because of bug with syntax highlighting and HTML escaping)
function generateAndInsertCode () {
  let copyableCode = generateCode();
  let copyableCodeHtmlEscaped = escapeHTML(copyableCode);
  copyTextSource.innerHTML = copyableCode;
  Prism.highlightElement(copyTextSource);

  // SUPER HACKY
  // hack to properly escape string values inside PolitePop options
  // because innerHTML was causing them to be rendered (even though they were in a string)
  copyTextSource.querySelectorAll(".token.string").forEach(el => {
    let propName = el.innerText.replace(/"/g, "");
    if (typeof generatedOptions[propName] === "string") {
      el.innerHTML = '`' + escapeHTML(generatedOptions[propName]) + '`';
    }
    // special case for booleans to get proper syntax highlighting
    if (truthyPropNames.includes(propName)) {
      el.classList.remove("string");
      el.classList.add("boolean");
      el.innerHTML = generatedOptions[propName].toString();
    }
  });

}

// <script>
//   let politeScript = document.createElement("script"); 
//   politeScript.src = "https://cdn.politepop.com/polite-pop-v1.4.17/polite-pop.min.js";
//   politeScript.onload = () => {
//     PolitePop();
//   }
//   document.head.append(politeScript);
// </script>

// gets the code that will be inserted into the copy code area
function generateCode () {
  let finalOptions = getGeneratedOptions();
  let optionsJson = JSON.stringify(finalOptions, null, 2);
  // remove double quotes from property names
  let optionsNoQuotes = optionsJson.replace(/"([^"]+)":/g, '$1:');
  // if empty options object, remove options altogether
  if (optionsNoQuotes === "{}") {
    optionsNoQuotes = "";
  }
  let inlineOptions = indentString(`PolitePop(${optionsNoQuotes});`, 4);

  return escapeHTML(`<script>
  let politeScript = document.createElement("script"); 
  politeScript.src = "https://cdn.politepop.com/polite-pop-v1.4.17/polite-pop.min.js";
  politeScript.onload = () => {
${inlineOptions}
  }
  document.head.append(politeScript);
</script>`);
}

// gets the right values
// doesn't set options if unchanged from defaults
function getGeneratedOptions () {
  let placeHolderOptions = {styles: {}};

  document.querySelectorAll("[data-polite-pop-option]").forEach(politePopOptionElem => {
    let value;
    let optionName = politePopOptionElem.getAttribute("data-polite-pop-option");
    if (politePopOptionElem.classList.contains("quill-editor")) {
      let containerElem = politePopOptionElem.closest(".configurator__item-container");
      let quill = containerElem.quill;
      value = quill.root.innerHTML;
    } else if (politePopOptionElem.hasAttribute("pattern")) {
      value = parseInt(politePopOptionElem.value);
    } else if (truthyPropNames.includes(optionName)) {
      value = politePopOptionElem.value === "true";
    } else {
      value = politePopOptionElem.value;
    }

    let isStyleOption = politePopOptionElem.closest("[data-polite-pop-styles]");

    let isChangedFromDefault;
    if (isStyleOption) {
      isChangedFromDefault = PolitePop.defaultOptions["styles"][optionName] !== value;
    } else {
      isChangedFromDefault = PolitePop.defaultOptions[optionName] !== value;
    }
    
    if (isChangedFromDefault) {
      if (isStyleOption) {
        placeHolderOptions.styles[optionName] = optionName;
      } else {
        // part of hacky code that later replaces the optionName with the string value
        placeHolderOptions[optionName] = typeof value === "number" ? value : optionName;
      }

      // this is used to look up the real value after syntax highlighting happens
      generatedOptions[optionName] = value;
    } else {
      delete generatedOptions[optionName];
    }
  });

  // removes styles object if there are no styles
  if (Object.keys(placeHolderOptions.styles).length === 0) {
    delete placeHolderOptions["styles"];
  }

  localSave("USER_DATA", generatedOptions);
  return placeHolderOptions;
}

function indentString (str, count = 2, indent = ' ') {
  return str.replace(/^/gm, indent.repeat(count));
}


// copy to clipboard
document.querySelector(".copy-code").addEventListener("click", () => {
  copyToClipboard(copyTextSource.textContent, () => {
    PolitePop.toastNotification("Copied code! 🎉");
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





// wait 15s, then scroll the page over 14s (good for screen recording)
function scrollForDemoVideo () {
  let secondsBeforeScroll = 15;

  let jqueryScript = document.createElement("script");
  jqueryScript.setAttribute("src", "https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js");
  document.body.appendChild(jqueryScript);

  jqueryScript.addEventListener('load', () => {
    var scrollScript = document.createElement('script');
    scrollScript.textContent = `setTimeout(() => {
      $([document.documentElement, document.body]).animate({
        scrollTop: 5000
      }, 14000, "linear");
    }, ${secondsBeforeScroll * 1000});`;
    document.body.appendChild(scrollScript);
  });
}

let expandableElements = document.querySelectorAll(".expandable");
expandableElements.forEach(expandableElement => {
  expandableElement.addEventListener("click", event => {
    if (expandableElement.classList.contains("expandable--expanded")) {
      let hasClickedOnTitle = event.target.closest(".configurator__item-heading");
      if (hasClickedOnTitle) {
        expandableElement.classList.remove("expandable--expanded");
      }
    } else {
      expandableElement.classList.add("expandable--expanded");
    }
  });
});

function localSave (name = "", data) {
  localStorage.setItem("POLITE_POP_DATA" + name, JSON.stringify(data));
}

function localLoad (name = "") {
  return JSON.parse(localStorage.getItem("POLITE_POP_DATA" + name) || "{}");
}





