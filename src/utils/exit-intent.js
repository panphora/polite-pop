import globalVariables from "../global-variables";
import throttle from "./throttle";

/*
  Exit Intent
  ===========
  Triggers a callback whenever the user is about to leave the page

  - Isn't aggressive
    - Will only trigger once
    - Will only trigger when the mouse is near top of page
  - Addresses Firefox bugs with INPUT and SELECT elements
*/

export default function (exitIntentCallback) {
  // desktop exit intent
  function onMouseOut(event) {
    let mouseNearTopOfPage = event.clientY < 20;
    let mouseDidntEnterAnotherElement = event.relatedTarget === null;
    let mouseEventIsNotInsideAnInputElement = event.target.nodeName.toLowerCase() !== "select" && event.target.nodeName.toLowerCase() !== "input"; 

    if (mouseNearTopOfPage && mouseDidntEnterAnotherElement && mouseEventIsNotInsideAnInputElement) {
      if (!globalVariables.isMobile && exitIntentCallback) {
        exitIntentCallback();
      }
    }
  }
  document.addEventListener("mouseout", onMouseOut);

  // mobile exit intent
  let previousScrollY = 0;
  function trackScroll () {
    let newScrollY = window.scrollY;
    let isFastScrollUp = previousScrollY - newScrollY > 100;

    if (globalVariables.isMobile && isFastScrollUp) {
      exitIntentCallback();
    }

    previousScrollY = newScrollY;
  }
  let trackScrollThrottled = throttle(trackScroll, 300);
  document.addEventListener("scroll", trackScrollThrottled);
}



