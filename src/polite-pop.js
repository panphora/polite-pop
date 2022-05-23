import modalHtml from "./html/modal";
import exitIntentPopHtml from "./html/exit-intent-pop";
import mainPolitePopHtml from "./html/main-pop";

import globalVariables from "./global-variables";

import domReady from "./utils/dom-ready";
import isBelowMinScreenWidth from "./utils/is-below-min-screen-width";
import toastNotification from "./utils/toast-notification";
import reset from "./utils/reset";
import {
  getEventCallbackCreator, 
  callEventCallbacks,
  onEvent
} from "./utils/event-callbacks";

import initWatchTiming from "./core/watch-timing";
import initWatchPopEvents from "./core/watch-pop-events";
import initWatchScroll from "./core/watch-scroll";
import initWatchSubmitModalForm from "./core/watch-submit-modal-form";

let politePopOptions = {};
let defaultOptions = {
  debug: false,
  loadFullStatsDisplay: false,
  fullStatsDisplayOptions: {},
  fullStatsAssetsUseLocalUrls: false,
  character: "hedgehog", // more coming soon!
  politePopEnabled: true, // not supported (yet!)
  politePopHtml: "<p>Hey, I've been cooking up something cool. Want to get a peek?</p>",
  politePopYesText: "Yeah sure!",
  politePopNoText: "No thanks",
  politePopPosition: "left", // not supported (yet!)
  politePopScrollPercentageRequired: 50,
  politePopTimeInSecondsRequired: 10,
  exitIntentPopEnabled: true, // not supported (yet!)
  exitIntentPopHtml: "<p>Want to hear about the next awesome thing I’m working on?</p>",
  exitIntentPopYesText: "Yeah sure!",
  exitIntentPopNoText: "No thanks",
  exitIntentPopPosition: "right", // not supported (yet!)
  exitIntentPopScrollPercentageRequired: 0,
  exitIntentPopTimeInSecondsRequired: 10,
  modalHtml: "<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you’ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<em>!</em> 🤪</p>",
  modalSubscribeButtonText: "Subscribe",
  signupFormAction: "",
  newEmailSignupSuccessMessage: "Success! You signed up! 🎉",
  newEmailSignupErrorMessage: "Error. Signup failed.",
  daysToWaitBeforeDisplayingAgain: 3,
  minScreenWidthInPixelsRequired: 1000,
  minScrollDistanceInPixelsRequired: 500
};

window.PolitePop = function (options = {}) {
  var isOldBrowser = !Array.from;
  if (isOldBrowser) {
    if (options.debug) {
      console.warn("Polite Pop not supported on older browsers");
    }
    return;
  }

  Object.assign(politePopOptions, defaultOptions, options);

  if (politePopOptions.loadFullStatsDisplay) {
    let circularProgressStylesheet = document.createElement("link");
    circularProgressStylesheet.rel = "stylesheet";
    if (politePopOptions.fullStatsAssetsUseLocalUrls) {
      circularProgressStylesheet.href = "/demo/circular-progress.css";
    } else {
      circularProgressStylesheet.href = "https://cdn.politepop.com/demo/circular-progress.css?d=" + Date.now();
    }
    document.head.appendChild(circularProgressStylesheet);

    let fullStatsDisplayScript = document.createElement("script");
    if (politePopOptions.fullStatsAssetsUseLocalUrls) {
      fullStatsDisplayScript.setAttribute("src", "/demo/demo.js");
    } else {
      fullStatsDisplayScript.setAttribute("src", "https://cdn.politepop.com/demo/demo.js?d=" + Date.now());
    }
    document.body.appendChild(fullStatsDisplayScript);

    fullStatsDisplayScript.addEventListener('load', () => {
      // weird code ugh
      Object.assign(politePopOptions, politePopOptions.fullStatsDisplayOptions);
      let fullStatsDisplayConfig = PolitePop.fullStatsDisplay.init(politePopOptions);
      Object.assign(politePopOptions, fullStatsDisplayConfig);
      // overwrite standard options (for now)
      finishPolitePopInit({politePopOptions});
    });
  } else {
    finishPolitePopInit({politePopOptions});
  }
}

Object.assign(window.PolitePop, {
  toastNotification,
  options: politePopOptions,
  defaultOptions,
  reset,
  globalVariables,
  skipTimingRequirements: () => {
    globalVariables.timingRequirementMet = true;
    globalVariables.exitIntentTimingRequirementMet = true;
  },
  onNewEmailSignup: getEventCallbackCreator("onNewEmailSignup"),
  onPopSeenRecently: getEventCallbackCreator("onPopSeenRecently"),
  onBelowMinScreenWidth: getEventCallbackCreator("onBelowMinScreenWidth"),
  onRendered: getEventCallbackCreator("onRendered"),
  onTimingProgress: getEventCallbackCreator("onTimingProgress"),
  onScrollProgress: getEventCallbackCreator("onScrollProgress"),
  onExitIntentRequirementsMet: getEventCallbackCreator("onExitIntentRequirementsMet"),
  onScrollDistanceInPixelsRequirementMet: getEventCallbackCreator("onScrollDistanceInPixelsRequirementMet"),
  onPopped: getEventCallbackCreator("onPopped")
});

function finishPolitePopInit ({politePopOptions}) {
  let politePopLastSeenString = localStorage.getItem("POLITE_POP_LAST_SEEN_DATE");
  if (politePopLastSeenString) {
    let politePopLastSeenMs = parseInt(politePopLastSeenString);
    let dayMs = 86400000;
    // is time between now and when Polite Pop was last seen within `daysToWaitBeforeDisplayingAgain`
    let wasPolitePopSeenRecently = Date.now() - politePopLastSeenMs < (dayMs * politePopOptions.daysToWaitBeforeDisplayingAgain);
    if (wasPolitePopSeenRecently) {
      callEventCallbacks("onPopSeenRecently");

      if (politePopOptions.debug) {
        console.warn(`Polite Pop won't display for ${politePopOptions.daysToWaitBeforeDisplayingAgain} more days\n\nRun PolitePop.reset() to reset it.`);
      }
      return;
    }
  }

  if (isBelowMinScreenWidth(politePopOptions)) {
    callEventCallbacks("onBelowMinScreenWidth");

    if (politePopOptions.debug) {
      console.warn("Polite Pop won't display because screen width is below " + politePopOptions.minScreenWidthInPixelsRequired + "px");
    }

    return;
  }

  if (politePopOptions.debug) {
    onEvent("onNewEmailSignup", ({wasSuccessful, email, firstName}) => {
      if (politePopOptions.debug) {
        console.log(`${firstName} signed up with email ${email}`);
      }
    });
  }

  let politePopFullHtml = 
    modalHtml(politePopOptions) 
    + exitIntentPopHtml(politePopOptions) 
    + mainPolitePopHtml(politePopOptions);

  domReady(() => {
    document.body.insertAdjacentHTML("beforeend", politePopFullHtml);

    initWatchTiming(politePopOptions);
    initWatchPopEvents(politePopOptions);
    initWatchScroll(politePopOptions);
    initWatchSubmitModalForm(politePopOptions);

    callEventCallbacks("onRendered");
  });
}












