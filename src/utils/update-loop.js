import globalVariables from "../global-variables";
import { showMainPop } from "./show-hide";

let timingPercentageProgress = 0;
export function updateTimingProgress ({
  totalActiveSecondsOnPage = 0, 
  politePopTimeInSecondsRequired, 
  exitIntentPopTimeInSecondsRequired, 
  onTimingProgress,
  onExitIntentRequirementsMet,
  onPopped
}) {
  timingPercentageProgress = Math.min(1, totalActiveSecondsOnPage / politePopTimeInSecondsRequired) * 100;
  let secondsProgress = Math.round(Math.max(0, politePopTimeInSecondsRequired - totalActiveSecondsOnPage));

  onTimingProgress({percentageNum: timingPercentageProgress, text: secondsProgress});

  if (timingPercentageProgress === 100) {    
    globalVariables.timingRequirementMet = true;
  }

  if (totalActiveSecondsOnPage >= exitIntentPopTimeInSecondsRequired) {
    globalVariables.exitIntentTimingRequirementMet = true;
  }

  popMainPopIfRequirementsMet({onPopped, onExitIntentRequirementsMet});
}


export function updateScrollPercentage ({
  scrollPercentageRelativeToRequirement = 0, 
  currentScrollPercentageRounded = 0, 
  politePopScrollPercentageRequired, 
  exitIntentPopScrollPercentageRequired, 
  minScrollDistanceInPixelsRequired,
  onScrollProgress,
  onExitIntentRequirementsMet,
  onScrollDistanceInPixelsRequirementMet,
  onPopped
}) {
  onScrollProgress({percentageNum: scrollPercentageRelativeToRequirement, text: currentScrollPercentageRounded});

  let isScrollDistanceInPixelsRequirementMet = window.scrollY >= minScrollDistanceInPixelsRequired;

  if (isScrollDistanceInPixelsRequirementMet && !globalVariables.scrollDistanceInPixelsRequirementMet) {
    // scrollDistanceInPixelsRequirementMet is set once -- can't be undone
    globalVariables.scrollDistanceInPixelsRequirementMet = true;
    onScrollDistanceInPixelsRequirementMet();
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

  popMainPopIfRequirementsMet({onPopped, onExitIntentRequirementsMet});
}


function popMainPopIfRequirementsMet ({onPopped, onExitIntentRequirementsMet}) {
  if (globalVariables.wasMainPopPopped || globalVariables.wasExitIntentPopPopped) {
    return;
  }

  if (globalVariables.scrollRequirementMet && globalVariables.timingRequirementMet) {
    showMainPop({onPopped});
  } else if (globalVariables.exitIntentTimingRequirementMet && globalVariables.exitIntentScrollRequirementMet) {
    onExitIntentRequirementsMet();
  }
}








