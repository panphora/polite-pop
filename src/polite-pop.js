import {
  showMainPop,
  hideMainPop,
  showExitIntentPop,
  hideExitIntentPop,
  showExitIntentNote,
  hideExitIntentNote,
  showPopDisabledNote,
  hidePopDisabledNote,
  hidePopDescriptionNote
} from "./utils/show-hide";

import circularProgressHtml from "./html/circular-progress";
import modalHtml from "./html/modal";
import exitIntentPopHtml from "./html/exit-intent-pop";
import mainPolitePopHtml from "./html/main-pop";

import politePopSharedCss from "./css/polite-pop-shared";
import circularProgressCss from "./css/circular-progress";
import modalCss from "./css/modal";
import popCss from "./css/pop";

window.PolitePop = function (options) {
  let politePopOptions = {};

  Object.assign(politePopOptions, {
    showDemoStats: false,
    animal: "hedgehog", // more coming soon!
    politePopEnabled: true,
    politePopHtml: "Hey, I've been cooking up something cool. Want to get a peek?",
    politePopYesText: "Yeah sure!",
    politePopNoText: "No thanks",
    politePopPosition: "left",
    politePopScrollPercentage: 50,
    politePopTimeInSeconds: 10,
    exitIntentPopEnabled: true,
    exitIntentPopHtml: "Want to hear about the next awesome thing I’m working on?",
    exitIntentPopYesText: "Yeah sure!",
    exitIntentPopNoText: "No thanks",
    exitIntentPopPosition: "right",
    exitIntentPopScrollPercentage: 0,
    exitIntentPopTimeInSeconds: 10,
    modalHtml: "<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you’ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<i>!</i> 🤪</p>",
    modalSubscribeButtonText: "Subscribe",
    daysToWaitBeforeDisplayingAgain: 3
  }, options)

  var politePopFullCss = "<style class='polite-pop-css'>" + politePopSharedCss + circularProgressCss + modalCss + popCss + "</style>";
  var politePopFullHtml = 
    circularProgressHtml(politePopOptions.politePopScrollPercentage, politePopOptions.politePopTimeInSeconds) 
    + modalHtml(politePopOptions.modalHtml) 
    + exitIntentPopHtml(politePopOptions.exitIntentPopHtml) 
    + mainPolitePopHtml(politePopOptions.politePopHtml);

  document.body.insertAdjacentHTML("beforeend", politePopFullCss + politePopFullHtml);
}












