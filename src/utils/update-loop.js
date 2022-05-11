import globals from "../globals";
import {
  showMainPop,
  showExitIntentPop
} from "./show-hide";
import onExitIntent from "./exit-intent";
import eventEmitter from "./event-emitter";
import isMobile from "./is-mobile";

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

  popMainPopIfRequirementsMet();
}


export function updateScrollPercentage ({scrollPercentageRelativeToRequirement = 0, currentScrollPercentageRounded = 0, politePopScrollPercentageRequired, exitIntentPopScrollPercentageRequired}) {
  eventEmitter.emit("PolitePop: scrollProgress", {percentageNum: scrollPercentageRelativeToRequirement, text: currentScrollPercentageRounded});

  if (currentScrollPercentageRounded >= politePopScrollPercentageRequired) {
    globals.scrollRequirementMet = true;
  } else if (!globals.timingRequirementMet) {
    // can only undo scroll reqs being met if timing reqs haven't been met
    globals.scrollRequirementMet = false;
  }

  if (currentScrollPercentageRounded >= exitIntentPopScrollPercentageRequired) {
    globals.exitIntentScrollRequirementMet = true;
  } else if (!globals.exitIntentTimingRequirementMet) {
    // can only undo scroll reqs being met if timing reqs haven't been met
    globals.exitIntentScrollRequirementMet = false;
  }

  popMainPopIfRequirementsMet();
}


onExitIntent(function () {
  if (isMobile || globals.wasMainPopPopped || globals.wasExitIntentPopPopped) {
    return;
  }

  if (globals.exitIntentTimingRequirementMet && globals.exitIntentScrollRequirementMet) {
    showExitIntentPop();
  }
});


function popMainPopIfRequirementsMet () {
  if (isMobile || globals.wasMainPopPopped || globals.wasExitIntentPopPopped) {
    return;
  }

  if (globals.scrollRequirementMet && globals.timingRequirementMet) {
    showMainPop();
  } else if (globals.exitIntentTimingRequirementMet && globals.exitIntentScrollRequirementMet) {
    eventEmitter.emit("PolitePop: exitIntentRequirementsMet");
  }
}








