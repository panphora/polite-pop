import globalVariables from "../global-variables";
import {updateScrollPercentage} from "../utils/update-loop";
import throttle from "../utils/throttle";

export default function init ({
  politePopScrollPercentageRequired, 
  exitIntentPopScrollPercentageRequired, 
  minScrollDistanceInPixelsRequired
}) {
  let getCurrentScrollPercentageThrottled = throttle(function () {
    // this fills the circular progress bar in the demo
    let currentScrollPercentage = getCurrentScrollPercentage();

    let scrollPercentageRelativeToRequirement = 100;
    // prevent dividing by 0
    if (politePopScrollPercentageRequired !== 0) {
      scrollPercentageRelativeToRequirement = Math.min(100, Math.round((currentScrollPercentage / politePopScrollPercentageRequired) * 100));
    }

    // prevent dividing by 0
    let scrollPercentageRelativeToExitIntentRequirement = 100;
    if (exitIntentPopScrollPercentageRequired !== 0) {
      scrollPercentageRelativeToExitIntentRequirement = Math.min(100, Math.round((currentScrollPercentage / exitIntentPopScrollPercentageRequired) * 100));
    }

    // this shows the % text inside the progress bar
    let currentScrollPercentageRounded = Math.round(currentScrollPercentage);
    updateScrollPercentage({
      politePopScrollPercentageRequired, 
      exitIntentPopScrollPercentageRequired, 
      minScrollDistanceInPixelsRequired,
      scrollPercentageRelativeToRequirement,
      scrollPercentageRelativeToExitIntentRequirement,
      currentScrollPercentageRounded
    });

    if (globalVariables.scrollRequirementMet && globalVariables.timingRequirementMet) {
      // if BOTH scroll and timing requirements met, can safely stop watching scroll
      window.removeEventListener("scroll", getCurrentScrollPercentageThrottled);
    }
  }, 50);


  window.addEventListener("scroll", getCurrentScrollPercentageThrottled);
  getCurrentScrollPercentageThrottled();
}



function getCurrentScrollPercentage () {
  let scrollTop = window.scrollY;
  let docHeight = document.body.offsetHeight;
  let winHeight = window.innerHeight;
  let pageBelowViewport = docHeight - scrollTop - winHeight;
  let scrollPercent = scrollTop / (scrollTop + pageBelowViewport);
  let scrollPercentRounded = Math.round(scrollPercent * 100);

  if (isNaN(scrollPercentRounded)) {
    return 100;
  } else {
    return scrollPercentRounded;
  }
}
