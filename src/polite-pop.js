import merge from 'lodash.merge';

import modalHtml from "./html/modal";
import mainPolitePopHtml from "./html/main-pop";
import mainMobilePolitePopHtml from "./html/main-pop--mobile";
import exitIntentPopHtml from "./html/exit-intent-pop";
import exitIntentMobilePopHtml from "./html/exit-intent-pop--mobile";

import globalVariables from "./global-variables";

import setStyles from "./utils/set-styles";
import domReady from "./utils/dom-ready";
import toastNotification from "./utils/toast-notification";
import reset from "./utils/reset";
import {
  getEventCallbackCreator, 
  callEventCallbacks,
  onEvent
} from "./utils/event-callbacks";
import {
  loadAsset,
  loadAssets
} from "./utils/async-assets";
import { 
  showMainPop,
  showExitIntentPop,
  showModal,
  hideModal
} from "./utils/show-hide";
import watchSecretKeyboardPhrase from "./utils/secret-dashboard";
import watchAndSetIsMobile from "./utils/watch-and-set-is-mobile";
import getSeenRecentlyInfo from "./utils/seen-recently";
import throttle from "./utils/throttle";

import initWatchTiming from "./core/watch-timing";
import initWatchPopEvents from "./core/watch-pop-events";
import initWatchScroll from "./core/watch-scroll";
import initWatchSubmitModalForm from "./core/watch-submit-modal-form";

let politePopOptions = {};
let defaultOptions = {
  debug: false,
  useLocalUrls: false,
  character: "hedgehog",
  staticRenderMode: false,
  renderMainPopInto: "body",
  renderMainMobilePopInto: "body",
  renderExitIntentPopInto: "body",
  renderExitIntentMobilePopInto: "body",
  renderModalInto: "body",
  politePopHtml: "<p>Hey, I've been cooking up something cool. Want to get a peek?</p>",
  politePopYesText: "Yeah sure!",
  politePopYesLink: null,
  politePopNoText: "No thanks",
  politePopScrollPercentageRequired: 50,
  politePopTimeInSecondsRequired: 10,
  exitIntentPopHtml: "<p>Want to hear about the next awesome thing I’m working on?</p>",
  exitIntentPopYesText: "Yeah sure!",
  exitIntentPopYesLink: null,
  exitIntentPopNoText: "No thanks",
  exitIntentPopScrollPercentageRequired: 0,
  exitIntentPopTimeInSecondsRequired: 10,
  modalHtml: "<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you’ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<em>!</em> 🤪</p>",
  modalShowNameField: true,
  modalSubscribeButtonText: "Subscribe",
  signupFormAction: "",
  newEmailSignupSuccessMessage: "Success! You signed up! 🎉",
  newEmailSignupErrorMessage: "Error. Signup failed.",
  daysToWaitBeforeDisplayingAgain: 3,
  minScrollDistanceInPixelsRequired: 500,
  loadWhenPageIs: null,
  loadWhenPageIsInside: null,
  // mobile
  mobilePolitePopHtml: null, // defaults to `politePopHtml`
  mobileExitIntentPopHtml: null, // defaults to `exitIntentPopHtml`
  screenWidthWhereMobileBecomesDesktop: 850,
  showPopCloseButtonOnMobile: true,
  disableOnMobile: false,
  styles: {
    popTextColor: "#111827",
    popBackgroundColor: "#ffffff",
    popBorder: "0px solid #ffffff",
    popRoundedCorners: "20px",
    popYesButtonTextColor: "#2563eb",
    popYesButtonHoverTextColor: "#2563eb",
    popYesButtonBackgroundColor: "#ffffff",
    popYesButtonHoverBackgroundColor: "#eff6ff",
    popNoButtonTextColor: "#111827",
    popNoButtonHoverTextColor: "#111827",
    popNoButtonBackgroundColor: "#ffffff",
    popNoButtonHoverBackgroundColor: "#f3f4f6",

    modalTextColor: "#ffffff",
    modalBackgroundColor: "#1E3A8A",
    modalBorder: "5px solid #BFD0FF",
    modalRoundedCorners: "18px",
    modalTextShadow: "0 1px 1px rgba(5, 21, 66, .75)",
    modalSubscribeButtonTextColor: "#ffffff",
    modalSubscribeButtonHoverTextColor: "#ffffff",
    modalSubscribeButtonBackground: "linear-gradient(180deg, #F261A9 0%, #EB3D93 15.55%, #EB3D93 100%)",
    modalSubscribeButtonHoverBackground: "linear-gradient(180deg, #F768AF 0%, #F2499C 15.55%, #F2499C 100%)",
    modalSubscribeButtonTextShadow: "0 1px 2px rgba(156, 21, 88, .75)",
    modalOverlayBackground: "rgba(0,0,0,0.65)",
  },
  loadFullStatsDisplay: false,
  fullStatsDisplayOptions: {}
};

window.PolitePop = async function (options = {}) {
  merge(politePopOptions, defaultOptions, options);

  // set up css variables
  setStyles(politePopOptions);

  // load css assets and demo
  // checking `window.__PolitePopInitialized` here allows polite pop to be initialized more than once
  if (!window.__PolitePopInitialized) {
    // make sure stylesheets are added before HTML, so there's not a flash of unstyled content
    let mainStylesheetUrl = politePopOptions.useLocalUrls ? "/polite-pop-v1.5.0/polite-pop.min.css" : "https://cdn.politepop.com/polite-pop-v1.5.0/polite-pop.min.css";
    let circularProgressStylesheet = politePopOptions.useLocalUrls ? "/demo/circular-progress.css" : "https://cdn.politepop.com/demo/circular-progress.css";
    let fullStatsScript = politePopOptions.useLocalUrls ? "/demo/demo.js" : "https://cdn.politepop.com/demo/demo.js";

    let assetsToLoad;
    if (politePopOptions.loadFullStatsDisplay) {
      assetsToLoad = [mainStylesheetUrl, circularProgressStylesheet, fullStatsScript];
    } else {
      assetsToLoad = [mainStylesheetUrl];
    }

    await loadAssets({links: assetsToLoad, debug: politePopOptions.debug});

    if (politePopOptions.loadFullStatsDisplay) {
      callEventCallbacks("onFullStatsScriptLoaded");
    }
  }

  finishPolitePopInit({politePopOptions});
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
  onRendered: getEventCallbackCreator("onRendered"),
  onInitialized: getEventCallbackCreator("onInitialized"),
  onTimingProgress: getEventCallbackCreator("onTimingProgress"),
  onScrollProgress: getEventCallbackCreator("onScrollProgress"),
  onExitIntentTimingProgress: getEventCallbackCreator("onExitIntentTimingProgress"),
  onExitIntentScrollProgress: getEventCallbackCreator("onExitIntentScrollProgress"),
  onExitIntentRequirementsMet: getEventCallbackCreator("onExitIntentRequirementsMet"),
  onScrollDistanceInPixelsRequirementMet: getEventCallbackCreator("onScrollDistanceInPixelsRequirementMet"),
  onPopped: getEventCallbackCreator("onPopped"),
  onFullStatsScriptLoaded: getEventCallbackCreator("onFullStatsScriptLoaded"),
  onSecretKeyboardPhrase: getEventCallbackCreator("onSecretKeyboardPhrase"),
  showMainPop: showMainPop,
  showExitIntentPop: showExitIntentPop,
  showModal: showModal,
  getSeenRecentlyInfo: getSeenRecentlyInfo,
  throttle: throttle
});

// "previous" variables used to determine if they've changed and need to be set again
let previousModalHtmlString = "";
let previousMainPolitePopHtmlString = "";
let previousMainMobilePolitePopHtmlString = "";
let previousExitIntentPopHtmlString = "";
let previousExitIntentMobilePopHtmlString = "";
async function finishPolitePopInit ({politePopOptions}) {

  if (!window.__PolitePopInitialized) {
    // watch for secret keyboard phrase
    let isSecretDashboardScriptLoaded = false;
    watchSecretKeyboardPhrase(() => {
      if (!isSecretDashboardScriptLoaded) {
        let secretDashboardScript = politePopOptions.useLocalUrls ? "/secret/dashboard.js" : "https://cdn.politepop.com/secret/dashboard.js";
        isSecretDashboardScriptLoaded = true;
        loadAsset({link: secretDashboardScript});
      }

      callEventCallbacks("onSecretKeyboardPhrase");
    });
  }

  let {wasSeenRecently, hoursBeforeCanAppearAgain} = getSeenRecentlyInfo(politePopOptions);
  if (wasSeenRecently) {
    callEventCallbacks("onPopSeenRecently");

    if (politePopOptions.debug) {
      console.warn(`Polite Pop won't display for ${hoursBeforeCanAppearAgain} more hours\n\nRun PolitePop.reset() to reset it.`);
    }

    return;
  }

  if (politePopOptions.loadWhenPageIs || politePopOptions.loadWhenPageIsInside) {
    let pathname = window.location.pathname;
    let pathSegmentRegex;
    if (politePopOptions.loadWhenPageIs) {
      pathSegmentRegex = new RegExp(`\/${politePopOptions.loadWhenPageIs}\/|\/${politePopOptions.loadWhenPageIs}`, "i");
    } else {
      pathSegmentRegex = new RegExp(`\/${politePopOptions.loadWhenPageIsInside}\/.+`, "i");
    }

    let isPathValid = pathSegmentRegex.test(pathname);
    if (!isPathValid) {
      if (politePopOptions.debug) {
        console.warn("Polite Pop won't display because page doesn't match url segment option: " + (politePopOptions.loadWhenPageIs || politePopOptions.loadWhenPageIsInside));
      }
      return;
    }
  }

  if (politePopOptions.debug && !window.__PolitePopInitialized) {
    onEvent("onNewEmailSignup", ({wasSuccessful, email, firstName}) => {
      if (politePopOptions.debug) {
        console.log(`${firstName ? firstName + " signed up" : "New sign up"} with email ${email}`);
      }
    });
  }

  if (politePopOptions.character && politePopOptions.character.toLowerCase() === "hedgehog") {
    let hedgieStylesheet = politePopOptions.useLocalUrls ? "/polite-pop-v1.5.0/hedgehog.min.css" : "https://cdn.politepop.com/polite-pop-v1.5.0/hedgehog.min.css";
    loadAsset({link: hedgieStylesheet});

    if (politePopOptions.debug) {
      console.log("Hedgehog character enabled! 🦔");
    }
  } else {
    let hedgieStylesheet = document.querySelector("link[href*='/polite-pop-v1.5.0/hedgehog.min.css']");
    if (hedgieStylesheet) {
      hedgieStylesheet.remove();
    }

    if (politePopOptions.debug) {
      console.warn("No character enabled");
    }
  }

  // watch to see if viewport becomes mobile and set global isMobile variable
  watchAndSetIsMobile(politePopOptions);

  let modalHtmlString = modalHtml(politePopOptions);
  let mainPolitePopHtmlString = mainPolitePopHtml(politePopOptions);
  let mainMobilePolitePopHtmlString = mainMobilePolitePopHtml(politePopOptions);
  let exitIntentPopHtmlString = exitIntentPopHtml(politePopOptions);
  let exitIntentMobilePopHtmlString = exitIntentMobilePopHtml(politePopOptions);

  domReady(() => {
    if (modalHtmlString !== previousModalHtmlString) {
      let modalElem = document.querySelector(".polite-pop__modal");
      if (modalElem) {
        modalElem.outerHTML = modalHtmlString;
      } else {
        document.querySelector(politePopOptions.renderModalInto).insertAdjacentHTML("beforeend", modalHtmlString);
      }
    }

    if (mainPolitePopHtmlString !== previousMainPolitePopHtmlString) {
      let mainPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--main");
      if (mainPopElem) {
        mainPopElem.outerHTML = mainPolitePopHtmlString;
      } else {
        document.querySelector(politePopOptions.renderMainPopInto).insertAdjacentHTML("beforeend", mainPolitePopHtmlString);
      }
    }

    if (mainMobilePolitePopHtmlString !== previousMainMobilePolitePopHtmlString) {
      let mainMobilePopElem = document.querySelector(".polite-pop__pop--mobile.polite-pop__pop--main");
      if (mainMobilePopElem) {
        mainMobilePopElem.outerHTML = mainMobilePolitePopHtmlString;
      } else {
        document.querySelector(politePopOptions.renderMainMobilePopInto).insertAdjacentHTML("beforeend", mainMobilePolitePopHtmlString);
      }
    }

    if (exitIntentPopHtmlString !== previousExitIntentPopHtmlString) {
      let exitIntentPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--exit-intent");
      if (exitIntentPopElem) {
        exitIntentPopElem.outerHTML = exitIntentPopHtmlString;
      } else {
        document.querySelector(politePopOptions.renderExitIntentPopInto).insertAdjacentHTML("beforeend", exitIntentPopHtmlString);
      }
    }

    if (exitIntentMobilePopHtmlString !== previousExitIntentMobilePopHtmlString) {
      let exitIntentMobilePopElem = document.querySelector(".polite-pop__pop--mobile.polite-pop__pop--exit-intent");
      if (exitIntentMobilePopElem) {
        exitIntentMobilePopElem.outerHTML = exitIntentMobilePopHtmlString;
      } else {
        document.querySelector(politePopOptions.renderExitIntentMobilePopInto).insertAdjacentHTML("beforeend", exitIntentMobilePopHtmlString);
      }
    }

    if (!politePopOptions.staticRenderMode && !window.__PolitePopInitialized) {
      initWatchTiming(politePopOptions);
      initWatchPopEvents(politePopOptions);
      initWatchScroll(politePopOptions);
      initWatchSubmitModalForm(politePopOptions);
    }

    let alreadyInitialized = window.__PolitePopInitialized;

    window.__PolitePopInitialized = true;

    // called on every render -- and only after window.__PolitePopInitialized is set
    callEventCallbacks("onRendered");

    if (!alreadyInitialized) {
      // can only be called once
      callEventCallbacks("onInitialized");
    }
  });
}












