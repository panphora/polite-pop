import circularProgressHtml from "./html/circular-progress";
import modalHtml from "./html/modal";
import exitIntentPopHtml from "./html/exit-intent-pop";
import mainPolitePopHtml from "./html/main-pop";

import politePopSharedCss from "./css/polite-pop-shared";
import circularProgressCss from "./css/circular-progress";
import modalCss from "./css/modal";
import popCss from "./css/pop";

import globals from "globals";

import domReady from "./utils/dom-ready";
import {
  hidePopDescriptionNote, 
  hidePopExitDescriptionNote, 
  showPopPoppedNotes
} from "./utils/show-hide";

import initWatchTiming from "./core/watch-timing";
import initWatchClickPopButtons from "./core/watch-pop-events";
import initWatchScroll from "./core/watch-scroll";
import initWatchSubmitModalForm from "./core/watch-submit-modal-form";

window.PolitePop = function (options) {
  let isMobile = window.matchMedia('(max-width: 1000px)').matches;
  if (isMobile) {
    if (politePopOptions.debug) {
      console.warn("Polite Pop not supported on mobile (yet!)");
    }
    return;
  }

  let isOldBrowser = !Array.from;
  if (isOldBrowser) {
    if (politePopOptions.debug) {
      console.warn("Polite Pop not supported on older browsers");
    }
    return;
  }


  let politePopOptions = {};

  Object.assign(politePopOptions, {
    debug: false,
    showDemoStats: false, // not supported (yet)
    animal: "hedgehog", // more coming soon!
    politePopEnabled: true, // not supported (yet!)
    politePopHtml: "Hey, I've been cooking up something cool. Want to get a peek?",
    politePopYesText: "Yeah sure!",
    politePopNoText: "No thanks",
    politePopPosition: "left", // not supported (yet!)
    politePopScrollPercentageRequired: 50,
    politePopTimeInSecondsRequired: 10,
    exitIntentPopEnabled: true, // not supported (yet!)
    exitIntentPopHtml: "Want to hear about the next awesome thing I’m working on?",
    exitIntentPopYesText: "Yeah sure!",
    exitIntentPopNoText: "No thanks",
    exitIntentPopPosition: "right", // not supported (yet!)
    exitIntentPopScrollPercentageRequired: 0,
    exitIntentPopTimeInSecondsRequired: 10,
    modalHtml: "<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you’ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<i>!</i> 🤪</p>",
    modalSubscribeButtonText: "Subscribe",
    modalFormSubmittedSuccessMessage: "Successfully signed up! 🎉",
    daysToWaitBeforeDisplayingAgain: 3
  }, options);

  let politePopLastSeenString = localStorage.getItem("POLITE_POP_LAST_SEEN_DATE");
  if (politePopLastSeenString) {
    let politePopLastSeenMs = parseInt(politePopLastSeenString);
    let dayMs = 86400000;
    let wasPolitePopSeenRecently = Date.now() - politePopLastSeenMs < (dayMs * politePopOptions.daysToWaitBeforeDisplayingAgain);
    if (wasPolitePopSeenRecently) {
      let css = "<style class='polite-pop-css'>" + circularProgressCss + "</style>";
      let html = circularProgressHtml(politePopOptions.politePopScrollPercentageRequired, politePopOptions.politePopTimeInSecondsRequired);
      document.body.insertAdjacentHTML("beforeend", css + html);
      document.querySelector(".circular-progress__main-container").style.display = "none";
      hidePopDescriptionNote();
      hidePopExitDescriptionNote();
      showPopPoppedNotes();

      document.querySelector(".circular-progress .reset-demo-button").addEventListener("click", function (event) {
        localStorage.removeItem("POLITE_POP_LAST_SEEN_DATE");
        window.location.reload();
      });

      if (politePopOptions.debug) {
        console.warn("Polite Pop won't display for " + politePopOptions.daysToWaitBeforeDisplayingAgain + "more days");
      }
      return;
    }
  }


  let politePopFullCss = "<style class='polite-pop-css'>" + politePopSharedCss + circularProgressCss + modalCss + popCss + "</style>";
  let politePopFullHtml = 
    circularProgressHtml(politePopOptions.politePopScrollPercentageRequired, politePopOptions.politePopTimeInSecondsRequired) 
    + modalHtml(politePopOptions) 
    + exitIntentPopHtml(politePopOptions) 
    + mainPolitePopHtml(politePopOptions);

  domReady(() => {
    document.body.insertAdjacentHTML("beforeend", politePopFullCss + politePopFullHtml);

    initWatchTiming(politePopOptions);
    initWatchClickPopButtons();
    initWatchScroll(politePopOptions);
    initWatchSubmitModalForm(politePopOptions);
  });
}












