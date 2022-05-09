import globals from "../globals";
import eventEmitter from "./event-emitter";

export function showMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  globals.wasMainPopPopped = true;
  mainPopElem.classList.add("animate");
  eventEmitter.emit("PolitePop: Popped!");

  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  mainPopElem.classList.remove("animate");
  eventEmitter.emit("PolitePop: Popped!");
}

export function showExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  globals.wasExitIntentPopPopped = true;
  exitIntentPopElem.classList.add("animate");
  eventEmitter.emit("PolitePop: Popped!");

  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  exitIntentPopElem.classList.remove("animate");
  eventEmitter.emit("PolitePop: Popped!");
}







