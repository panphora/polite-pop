import globalVariables from "../global-variables";
import {updateScrollPercentage} from "../utils/update-loop";
import throttle from "../utils/throttle";

export default function init ({
  politePopScrollPercentageRequired, 
  exitIntentPopScrollPercentageRequired, 
  minScrollDistanceInPixelsRequired,
  onScrollProgress,
  onExitIntentRequirementsMet,
  onScrollDistanceInPixelsRequirementMet,
  onPopped
}) {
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

  let getCurrentScrollPercentageThrottled = throttle(function () {
    // this fills the circular progress bar in the demo
    let scrollPercentageRelativeToRequirement = Math.min(100, Math.round((getCurrentScrollPercentage() / politePopScrollPercentageRequired) * 100));
    // this shows the % text inside the progress bar
    let currentScrollPercentageRounded = Math.round(getCurrentScrollPercentage());
    updateScrollPercentage({
      politePopScrollPercentageRequired, 
      exitIntentPopScrollPercentageRequired, 
      minScrollDistanceInPixelsRequired,
      scrollPercentageRelativeToRequirement, 
      currentScrollPercentageRounded,
      onScrollProgress,
      onExitIntentRequirementsMet,
      onScrollDistanceInPixelsRequirementMet,
      onPopped
    });

    if (globalVariables.scrollRequirementMet && globalVariables.timingRequirementMet) {
      window.removeEventListener("scroll", getCurrentScrollPercentageThrottled);
    }
  }, 50);


  window.addEventListener("scroll", getCurrentScrollPercentageThrottled);
  getCurrentScrollPercentageThrottled();
}

