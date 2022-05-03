import globals from "../globals";
import {updateScrollPercentage} from "../utils/update-loop";
import throttle from "../utils/throttle";

export default function init () {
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
    // get percentage scrolled out of 60% of the page
    let scrollPercentage = Math.min(100, Math.round(getCurrentScrollPercentage() / 60 * 100));
    updateScrollPercentage(scrollPercentage);

    if (globals.scrollRequirementMet && globals.timingRequirementMet) {
      window.removeEventListener("scroll", getCurrentScrollPercentageThrottled);
    }
  }, 50);


  window.addEventListener("scroll", getCurrentScrollPercentageThrottled);
  getCurrentScrollPercentageThrottled();
}

