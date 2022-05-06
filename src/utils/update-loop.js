import globals from "../globals";
import initCircularProgress from "./circular-progress";
import {
  showMainPop,
  showExitIntentPop,
  showExitIntentNote,
  hidePopExitDescriptionNote
} from "./show-hide";
import onExitIntent from "./exit-intent";

let timingPercentageProgress = 0;
let setTimingProgress;
export function updateTimingProgress ({totalActiveSecondsOnPage = 0, politePopTimeInSecondsRequired, exitIntentPopTimeInSecondsRequired}) {
  if (!setTimingProgress) {
    setTimingProgress = initCircularProgress(document.querySelector(".circular-progress__circle--timing"))
  }

  timingPercentageProgress = Math.min(1, totalActiveSecondsOnPage / politePopTimeInSecondsRequired) * 100;
  let secondsProgress = Math.round(Math.max(0, politePopTimeInSecondsRequired - totalActiveSecondsOnPage));
  setTimingProgress(timingPercentageProgress, secondsProgress);

  if (timingPercentageProgress === 100) {    
    globals.timingRequirementMet = true;
  }

  if (totalActiveSecondsOnPage >= exitIntentPopTimeInSecondsRequired) {
    globals.exitIntentTimingRequirementMet = true;
  }

  popThePopIfRequirementsMet();
}


let setScrollProgress;
export function updateScrollPercentage ({scrollPercentage = 0, scrollPercentageText = 0}) {
  if (!setScrollProgress) {
    setScrollProgress = initCircularProgress(document.querySelector(".circular-progress__circle--scroll"));
  }

  setScrollProgress(scrollPercentage, scrollPercentageText);

  if (scrollPercentage === 100) {
    globals.scrollRequirementMet = true;
  } else {
    globals.scrollRequirementMet = false;
  }

  popThePopIfRequirementsMet();
}


onExitIntent(function () {
  if (globals.wasMainPopPopped || globals.wasExitIntentPopPopped) {
    return;
  }

  if (globals.exitIntentTimingRequirementMet) {
    showExitIntentPop();
  }
});


function popThePopIfRequirementsMet () {
  if (globals.wasMainPopPopped || globals.wasExitIntentPopPopped) {
    return;
  }

  if (globals.scrollRequirementMet && globals.timingRequirementMet) {
    showMainPop();
  } else if (globals.exitIntentTimingRequirementMet) {
    hidePopExitDescriptionNote();
    showExitIntentNote();
  }
}









