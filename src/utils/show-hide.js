import globalVariables from "../global-variables";
import {callEventCallbacks} from "./event-callbacks";

export function showMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  globalVariables.wasMainPopPopped = true;
  mainPopElem.classList.add("animate");
  callEventCallbacks("onPopped");

  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  mainPopElem.classList.remove("animate");
}

export function showExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  globalVariables.wasExitIntentPopPopped = true;
  exitIntentPopElem.classList.add("animate");
  callEventCallbacks("onPopped");

  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  exitIntentPopElem.classList.remove("animate");
}







