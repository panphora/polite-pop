import globalVariables from "../global-variables";
import {updateTimingProgress} from "../utils/update-loop";
import throttle from "../utils/throttle";

/* 

every 200ms
  if page is active
    get the time between now and the last active time and add it to the total active time
      broadcast it out
    set the last active time to now

set page to active when
  visibility changes to not hidden
  user event is fired (pointer move, scroll)
  window gains focus

set page to not active when
  visibility changes to hidden
  window loses focus (blur)

*/

export default function init ({
  politePopTimeInSecondsRequired, 
  exitIntentPopTimeInSecondsRequired,
  onTimingProgress,
  onExitIntentRequirementsMet,
  onPopped
}) {
  let isPageActive = true;
  let lastPageActiveTime = new Date().getTime();
  let totalActiveSecondsOnPage = 0;

  let updateTimingIntervalTimer = setInterval(function () {
    if (isPageActive) {
      if (lastPageActiveTime) {
        let secondsSincePageLastActive = (new Date().getTime() - lastPageActiveTime) / 1000;
        totalActiveSecondsOnPage += secondsSincePageLastActive;

        updateTimingProgress({
          totalActiveSecondsOnPage, 
          politePopTimeInSecondsRequired, 
          exitIntentPopTimeInSecondsRequired,
          onTimingProgress,
          onExitIntentRequirementsMet,
          onPopped
        });
      }

      lastPageActiveTime = new Date().getTime();
    } else {
      lastPageActiveTime = null;
    }

    if (globalVariables.timingRequirementMet) {
      clearInterval(updateTimingIntervalTimer);
    }
  }, 200);




  // visibility change watcher

  function initVisibilityChangeListener () {
    let hiddenProp, visibilityChangeEventName;
    if (typeof document.hidden !== "undefined") { // Opera 12.10 and Firefox 18 and later support
      hiddenProp = "hidden";
      visibilityChangeEventName = "visibilitychange";
    } else if (typeof document.msHidden !== "undefined") {
      hiddenProp = "msHidden";
      visibilityChangeEventName = "msvisibilitychange";
    } else if (typeof document.webkitHidden !== "undefined") {
      hiddenProp = "webkitHidden";
      visibilityChangeEventName = "webkitvisibilitychange";
    }

    // need to listen on document (not window) because of Safari
    document.addEventListener(visibilityChangeEventName, function(event) {
      if (document[hiddenProp]) {
        isPageActive = false;
      } else {
        isPageActive = true;
      }
    });
  }

  initVisibilityChangeListener();




  // user event watcher

  window.addEventListener('focus', function() {
    isPageActive = true;
  });

  window.addEventListener('blur', function() {
    isPageActive = false;
  });

  function userEvent (eventName) {
    isPageActive = true;
  }

  let userEventThrottled = throttle(userEvent, 1000, {trailing: false});

  document.addEventListener("pointermove", userEventThrottled());
  document.addEventListener("pointerdown", userEventThrottled());
  document.addEventListener("pointerup", userEventThrottled());
  document.addEventListener("keydown", userEventThrottled());
  document.addEventListener("keyup", userEventThrottled());
  window.addEventListener("scroll", userEventThrottled());
}



