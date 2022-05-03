import globals from "../globals";
import initCircularProgress from "./circular-progress";
import {
  showMainPop,
  showExitIntentPop,
  showExitIntentNote,
  hidePopDescriptionNote
} from "./show-hide";
import onExitIntent from "./exit-intent";

export default function updateLoop ({totalActiveSecondsOnPage, scrollPercentage}) {
  if (totalActiveSecondsOnPage) {
    updateTimingProgress(totalActiveSecondsOnPage);
  } else if (scrollPercentage) {
    updateScrollPercentage(scrollPercentage);
  }
}

let secondsRequired = 15;
let timingPercentageProgress = 0;
let setTimingProgress;
function updateTimingProgress (totalActiveSecondsOnPage = 0) {
  if (!setTimingProgress) {
    setTimingProgress = initCircularProgress(document.querySelector(".circular-progress__circle--timing"))
  }

  timingPercentageProgress = Math.min(1, totalActiveSecondsOnPage / secondsRequired) * 100;
  let secondsProgress = Math.round(Math.max(0, secondsRequired - totalActiveSecondsOnPage));
  setTimingProgress(timingPercentageProgress, secondsProgress);

  if (timingPercentageProgress === 100) {    
    globals.timingRequirementMet = true;
  }

  popThePopIfRequirementsMet();
}


let setScrollProgress;
function updateScrollPercentage (scrollPercentage = 0) {
  if (!setScrollProgress) {
    setScrollProgress = initCircularProgress(document.querySelector(".circular-progress__circle--scroll"));
  }

  if (scrollPercentage === 100) {
    globals.scrollRequirementMet = true;
  } else {
    globals.scrollRequirementMet = false;
  }

  popThePopIfRequirementsMet();
}

let timingRequirementForExitIntentMet = false;
onExitIntent(function () {
  if (globals.wasMainPopPopped || globals.wasExitIntentPopPopped) {
    return;
  }

  if (timingRequirementForExitIntentMet) {
    showExitIntentPop();
  }
});


function popThePopIfRequirementsMet () {
  if (globals.wasMainPopPopped || globals.wasExitIntentPopPopped) {
    return;
  }

  if (globals.scrollRequirementMet && globals.timingRequirementMet) {
    showMainPop();
  } else if (timingPercentageProgress > 66) {
    // exit intent
    timingRequirementForExitIntentMet = true;
    showExitIntentNote();
  }
}









