import initCircularProgress from "./circular-progress";
import {
  showMainPop,
  showExitIntentPop,
  showExitIntentNote,
  hidePopDescriptionNote
} from "./utils/show-hide";
import onExitIntent from "./utils/exit-intent";

export default updateLoop ({totalActiveSecondsOnPage, scrollPercentage}) {
  if (totalActiveSecondsOnPage) {
    updateTimingProgress(totalActiveSecondsOnPage);
  } else if (scrollPercentage) {
    updateScrollPercentage(scrollPercentage);
  }
}

let secondsRequired = 15;
let setTimingProgress = initCircularProgress(document.querySelector(".circular-progress__circle--timing"));
let timingPercentageProgress = 0;
function updateTimingProgress (totalActiveSecondsOnPage = 0) {
  timingPercentageProgress = Math.min(1, totalActiveSecondsOnPage / secondsRequired) * 100;
  let secondsProgress = Math.round(Math.max(0, secondsRequired - totalActiveSecondsOnPage));
  setTimingProgress(timingPercentageProgress, secondsProgress);

  if (timingPercentageProgress === 100) {    
    timingRequirementMet = true;
  }

  popThePopIfRequirementsMet();
}


let setScrollProgress = initCircularProgress(document.querySelector(".circular-progress__circle--scroll"));
let scrollRequirementMet = false;
function updateScrollPercentage (scrollPercentage = 0) {
  if (scrollPercentage === 100) {
    scrollRequirementMet = true;
  } else {
    scrollRequirementMet = false;
  }

  popThePopIfRequirementsMet();
}

let timingRequirementForExitIntentMet = false;
onExitIntent(function () {
  if (wasMainPopPopped || wasExitIntentPopPopped) {
    return;
  }

  if (timingRequirementForExitIntentMet) {
    showExitIntentPop();
  }
});


function popThePopIfRequirementsMet () {
  if (wasMainPopPopped || wasExitIntentPopPopped) {
    return;
  }

  if (scrollRequirementMet && timingRequirementMet) {
    showMainPop();

    // prevent main pop from popping up again
    clearInterval(intervalTimer);
    window.removeEventListener("scroll", getCurrentScrollPercentageThrottled);
  } else if (timingPercentageProgress > 66) {
    // exit intent
    timingRequirementForExitIntentMet = true;
    showExitIntentNote();
  }
}









