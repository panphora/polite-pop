import globalVariables from "../global-variables";

export function showMainPop ({onPopped}) {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  globalVariables.wasMainPopPopped = true;
  mainPopElem.classList.add("animate");
  onPopped();

  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  mainPopElem.classList.remove("animate");
}

export function showExitIntentPop ({onPopped}) {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  globalVariables.wasExitIntentPopPopped = true;
  exitIntentPopElem.classList.add("animate");
  onPopped();

  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  exitIntentPopElem.classList.remove("animate");
}







