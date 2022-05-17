// insert html into DOM
document.body.insertAdjacentHTML("beforeend", circularProgressHtml({
  politePopScrollPercentageRequired: 50,
  politePopTimeInSecondsRequired: 10
}));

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

// mobile
eventEmitter.on("PolitePop: isBelowMinScreenWidth", () => {
  // hide main progress bar
  document.querySelector(".circular-progress__main-container").style.display = "none";

  // set up correct notes
  hidePopDescriptionNote();
  hidePopExitDescriptionNote();
  showNoMobileSupportNote();
});

eventEmitter.on("PolitePop: rendered", () => {
  document.querySelector(".polite-pop__modal-form").insertAdjacentHTML("beforeend", `<div class="polite-pop__modal-form-submission-note">This form won't subscribe you to anything</div>`);
});

// circular progress listeners
var setTimingProgress = initCircularProgress(document.querySelector(".circular-progress__circle--timing"));
var setScrollProgress = initCircularProgress(document.querySelector(".circular-progress__circle--scroll"));
eventEmitter.on("PolitePop: timingProgress", setTimingProgress);
eventEmitter.on("PolitePop: scrollProgress", setScrollProgress);

// progress listeners
eventEmitter.on("PolitePop: Popped!", function () {
  popPoppedNotes();
});
eventEmitter.on("PolitePop: exitIntentRequirementsMet", function () {
  hidePopExitDescriptionNote();
  showExitIntentNote();
});

// wasPolitePopSeenRecently
eventEmitter.on("PolitePop: wasPolitePopSeenRecently", wasPolitePopSeenRecently => {
  if (wasPolitePopSeenRecently) {
    // hide main progress bar
    document.querySelector(".circular-progress__main-container").style.display = "none";

    // set up correct notes
    hidePopDescriptionNote();
    hidePopExitDescriptionNote();
    showPopPoppedNotes();

    // restart button
    document.querySelector(".circular-progress .ocean-wave-button--restart-demo").addEventListener("click", function (event) {
      localStorage.removeItem("POLITE_POP_LAST_SEEN_DATE");
      window.location.reload();
    });
  }
});

// reset demo button
document.querySelector(".circular-progress .ocean-wave-button--restart-demo").addEventListener("click", function (event) {
  localStorage.removeItem("POLITE_POP_LAST_SEEN_DATE");
  window.location.reload();
});

// short-circuit timing requirements by pressing ⬅️➡️⬅️➡️
let arrowKeysPressed = "";
document.addEventListener('keydown', event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    arrowKeysPressed += event.key;

    if (arrowKeysPressed === "ArrowLeftArrowRightArrowLeftArrowRight") {
      eventEmitter.emit("PolitePop: skipTimingRequirements");
    }
  } else {
    arrowKeysPressed = "";
  }
});



function hidePopDescriptionNote () {
  document.querySelector(".circular-progress__pop-description-note").style.display = "none";
}

function hidePopExitDescriptionNote () {
  document.querySelector(".circular-progress__pop-exit-description-note").style.display = "none";
}

function showExitIntentNote () {
  document.querySelector(".circular-progress__exit-intent-note").style.display = "block";
}

function hideExitIntentNote () {
  document.querySelector(".circular-progress__exit-intent-note").style.display = "none";
}

function showPopPoppedNotes () {
  document.querySelector(".circular-progress__pop-popped-note").style.display = "block";
  document.querySelector(".circular-progress__pop-disabled-note").style.display = "block";
}

function showNoMobileSupportNote () {
  document.querySelector(".circular-progress__no-mobile-support-note").style.display = "block";
}

function popPoppedNotes () {
  hideExitIntentNote();
  hidePopDescriptionNote();
  hidePopExitDescriptionNote();
  showPopPoppedNotes();
}

function initCircularProgress (progressElem) {
  let progressElemSvg = progressElem.querySelector(".circular-progress__circle-svg");
  let progressBar = progressElem.querySelector(".circular-progress__progress-bar");
  let successElem = progressElem.querySelector(".circular-progress__success");
  let progressTextContainer = progressElem.querySelector(".circular-progress__text-container");
  let progressTextInner = progressElem.querySelector(".circular-progress__text-inner");

  let circumference = 251.3274;
  function setProgress ({percentageNum = 0, text} = {}) {
    text = typeof text === "undefined" ? percentageNum : text;
    let percentageCircumferenceIncrement = circumference / 100;
    let dashOffset = circumference - (percentageNum * percentageCircumferenceIncrement);

    if (percentageNum !== 100) {
      progressBar.style.strokeDashoffset = dashOffset;
      progressTextInner.innerText = text;

      // reset complete status if percentageNum recedes from 100
      if (progressElem.classList.contains("circular-progress__circle--complete")) {
        progressTextContainer.style.display = "";
        successElem.style.display = "none";
        progressElem.classList.remove("circular-progress__circle--complete");
      }
    }

    if (percentageNum === 100) {
      progressBar.style.strokeDashoffset = 0;
      progressTextContainer.style.display = "none";
      successElem.style.display = "";
      progressElem.classList.add("circular-progress__circle--complete");
    }
  }

  return setProgress;
}

function circularProgressHtml ({politePopScrollPercentageRequired, politePopTimeInSecondsRequired}) {
  return `<div class="circular-progress">
  <div class="circular-progress__heading">
    <img src="https://cdn.politepop.com/v1.2.4-beta/images/demo-logo.png?v=11">
  </div>
  <div class="circular-progress__main-container">
    <div class="circular-progress__note">
      <div class="circular-progress__note-heading"><i>Start scrolling!</i></div>
      <div class="circular-progress__note-text">Polite Pop will open when:</div>
    </div>
    <div class="circular-progress__circles-container">
      <div class="circular-progress__circle circular-progress__circle--scroll">
        <svg class="circular-progress__circle-svg" style="transform: rotate(90deg)" height="100%" viewBox="0 0 110 110" width="100%" style="overflow: visible;">
          <!-- gray dashed -->
          <circle cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#334D80" stroke-dasharray="1.4137,1.4137"></circle>
          <!-- green solid -->
          <circle class="circular-progress__progress-bar" cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#77D845" style="stroke-dashoffset: 251.3274; stroke-dasharray: 251.3274;"></circle>
          <!-- inner black stroke -->
          <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="27.5" stroke="#6591E7"></circle>
          <!-- outer black stroke -->
          <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="52.5" stroke="#6591E7"></circle>
          <g class="circular-progress__success" style="display:none;">
            <!-- inner solid green success -->
            <circle cx="50%" cy="50%" fill="#62CF2A" r="50"></circle>
            <!-- checkmark line -->
            <polyline points="52 74, 65 60, 40 36" stroke="#fff" fill="none" stroke-width="10" />
          </g>
        </svg>
        <div class="circular-progress__text-container">
          <div class="circular-progress__text">
            <span class="circular-progress__text-inner">0</span><span class="circular-progress__text-percent">%</span>
          </div>
        </div>
        <div class="circular-progress__label-container">
          <div class="circular-progress__label">scroll:</div>
          <div class="circular-progress__label-note">${politePopScrollPercentageRequired}% of page</div>
        </div>
      </div>
      <div class="circular-progress__circle circular-progress__circle--timing">
        <svg class="circular-progress__circle-svg" style="transform: rotate(90deg)" height="100%" viewBox="0 0 110 110" width="100%" style="overflow: visible;">
          <!-- gray dashed -->
          <circle cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#334D80" stroke-dasharray="1.4137,1.4137"></circle>
          <!-- green solid -->
          <circle class="circular-progress__progress-bar" cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#77D845" style="stroke-dashoffset: 251.3274; stroke-dasharray: 251.3274;"></circle>
          <!-- inner black stroke -->
          <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="27.5" stroke="#6591E7"></circle>
          <!-- outer black stroke -->
          <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="52.5" stroke="#6591E7"></circle>
          <g class="circular-progress__success" style="display:none;">
            <!-- inner solid green success -->
            <circle cx="50%" cy="50%" fill="#62CF2A" r="50"></circle>
            <!-- checkmark line -->
            <polyline points="52 74, 65 60, 40 36" stroke="#fff" fill="none" stroke-width="10" />
          </g>
        </svg>
        <div class="circular-progress__text-container">
          <div class="circular-progress__text">
            <span class="circular-progress__text-inner">${politePopTimeInSecondsRequired}</span><span class="circular-progress__text-percent">s</span>
          </div>
        </div>
        <div class="circular-progress__label-container">
          <div class="circular-progress__label">time:</div>
          <div class="circular-progress__label-note">${politePopTimeInSecondsRequired}s on page</div>
        </div>
      </div>
    </div>
  </div>
  <div class="circular-progress__pop-description-note"><span class="circular-progress__pop-description-note-heading">GET POLITE POP TO POP!</span> Get the <b class="circular-progress__mini-text">scroll</b> and <b class="circular-progress__mini-text">time</b> progress bars to completion!</div>
  <div class="circular-progress__pop-exit-description-note"><span class="circular-progress__pop-exit-description-note-heading"><span style="color: #6b94e5;">(BONUS)</span> EXIT INTENT POP</span> Fill up just the <b class="circular-progress__mini-text">time</b> progress bar to activate the exit intent pop</div>
  <div class="circular-progress__exit-intent-note"><span class="circular-progress__exit-intent-note-heading">EXIT INTENT ACTIVATED</span> Move your mouse to the tab bar to see the exit-intent pop!</div>
  <div class="circular-progress__pop-popped-note"><span class="circular-progress__pop-popped-note-heading">YOU GOT POLITE POP TO POP!</span> You've experienced the magic of Polite Pop!</div>
  <div class="circular-progress__pop-disabled-note"><span class="circular-progress__pop-disabled-note-heading">NO MORE POPS!</span> Since you've already seen a pop, no more will appear for 3 days. <button class="ocean-wave-button ocean-wave-button--restart-demo"><svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="none" viewBox="0 0 24 24" stroke="#ffffff" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>RESTART DEMO</button></div>
  <div class="circular-progress__no-mobile-support-note"><span class="circular-progress__no-mobile-support-note-heading">NO POPS ON MOBILE</span> Polite Pop doesn't activate on mobile because of the limited space.</div>
</div>`;
}