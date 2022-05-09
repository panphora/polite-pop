import globals from "../globals";
import {
  showMainPop,
  showExitIntentPop,
  showExitIntentNote,
  hidePopExitDescriptionNote
} from "./show-hide";
import onExitIntent from "./exit-intent";
import eventEmitter from "./event-emitter";

let timingPercentageProgress = 0;
export function updateTimingProgress ({totalActiveSecondsOnPage = 0, politePopTimeInSecondsRequired, exitIntentPopTimeInSecondsRequired}) {
  timingPercentageProgress = Math.min(1, totalActiveSecondsOnPage / politePopTimeInSecondsRequired) * 100;
  let secondsProgress = Math.round(Math.max(0, politePopTimeInSecondsRequired - totalActiveSecondsOnPage));

  eventEmitter.emit("PolitePop: timingProgress", {percentageNum: timingPercentageProgress, text: secondsProgress});

  if (timingPercentageProgress === 100) {    
    globals.timingRequirementMet = true;
  }

  if (totalActiveSecondsOnPage >= exitIntentPopTimeInSecondsRequired) {
    globals.exitIntentTimingRequirementMet = true;
  }

  popThePopIfRequirementsMet();
}


export function updateScrollPercentage ({scrollPercentage = 0, scrollPercentageText = 0}) {
  eventEmitter.emit("PolitePop: scrollProgress", {percentageNum: scrollPercentage, text: scrollPercentageText});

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









