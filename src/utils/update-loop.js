import globalVariables from "../global-variables";
import { showMainPop } from "./show-hide";
import {callEventCallbacks} from "./event-callbacks";


export function updateTimingProgress ({
  totalActiveSecondsOnPage = 0, 
  politePopTimeInSecondsRequired, 
  exitIntentPopTimeInSecondsRequired
}) {
  // prevent dividing by 0
  let timingPercentageProgress = 100;
  if (politePopTimeInSecondsRequired !== 0) {
    timingPercentageProgress = Math.min(1, totalActiveSecondsOnPage / politePopTimeInSecondsRequired) * 100;
  }
  let secondsProgress = Math.round(Math.max(0, politePopTimeInSecondsRequired - totalActiveSecondsOnPage));

  callEventCallbacks("onTimingProgress", {
    percentageNum: timingPercentageProgress, 
    text: secondsProgress
  });

  // prevent dividing by 0
  let timingPercentageProgressExitIntent = 100;
  if (exitIntentPopTimeInSecondsRequired !== 0) {
    timingPercentageProgressExitIntent = Math.min(1, totalActiveSecondsOnPage / exitIntentPopTimeInSecondsRequired) * 100;
  }
  callEventCallbacks("onExitIntentTimingProgress", {percentageNum: timingPercentageProgressExitIntent});

  if (timingPercentageProgress === 100) {    
    globalVariables.timingRequirementMet = true;
  }

  if (totalActiveSecondsOnPage >= exitIntentPopTimeInSecondsRequired) {
    globalVariables.exitIntentTimingRequirementMet = true;
  }

  popMainPopIfRequirementsMet();
}


export function updateScrollPercentage ({
  scrollPercentageRelativeToRequirement = 0,
  scrollPercentageRelativeToExitIntentRequirement = 0,
  currentScrollPercentageRounded = 0,
  politePopScrollPercentageRequired,
  exitIntentPopScrollPercentageRequired,
  minScrollDistanceInPixelsRequired
}) {
  callEventCallbacks("onScrollProgress", {
    percentageNum: scrollPercentageRelativeToRequirement, 
    text: currentScrollPercentageRounded
  });

  callEventCallbacks("onExitIntentScrollProgress", { percentageNum: scrollPercentageRelativeToExitIntentRequirement});

  let isScrollDistanceInPixelsRequirementMet = window.scrollY >= minScrollDistanceInPixelsRequired;

  if (isScrollDistanceInPixelsRequirementMet && !globalVariables.scrollDistanceInPixelsRequirementMet) {
    // scrollDistanceInPixelsRequirementMet is set once -- can't be undone
    globalVariables.scrollDistanceInPixelsRequirementMet = true;

    callEventCallbacks("onScrollDistanceInPixelsRequirementMet");
  }

  let isMainScrollRequirementMet = currentScrollPercentageRounded >= politePopScrollPercentageRequired;
  if (isMainScrollRequirementMet && globalVariables.scrollDistanceInPixelsRequirementMet) {
    globalVariables.scrollRequirementMet = true;
  } else if (!globalVariables.timingRequirementMet) {
    // can only undo scroll reqs being met if timing reqs haven't been met
    globalVariables.scrollRequirementMet = false;
  }

  let isExitIntentScrollRequirementMet = currentScrollPercentageRounded >= exitIntentPopScrollPercentageRequired;
  if (isExitIntentScrollRequirementMet && globalVariables.scrollDistanceInPixelsRequirementMet) {
    globalVariables.exitIntentScrollRequirementMet = true;
  } else if (!globalVariables.exitIntentTimingRequirementMet) {
    // can only undo scroll reqs being met if timing reqs haven't been met
    globalVariables.exitIntentScrollRequirementMet = false;
  }

  popMainPopIfRequirementsMet();
}


function popMainPopIfRequirementsMet () {
  if (globalVariables.wasMainPopPopped || globalVariables.wasExitIntentPopPopped) {
    return;
  }

  if (globalVariables.scrollRequirementMet && globalVariables.timingRequirementMet) {
    showMainPop();
  } else if (globalVariables.exitIntentTimingRequirementMet && globalVariables.exitIntentScrollRequirementMet) {
    callEventCallbacks("onExitIntentRequirementsMet");
  }
}








