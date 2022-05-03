let globals = require("../globals");

export function showMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  globals.wasMainPopPopped = true;
  mainPopElem.classList.add("animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function hideMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  mainPopElem.classList.remove("animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function showExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  globals.wasExitIntentPopPopped = true;
  exitIntentPopElem.classList.add("animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function hideExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  exitIntentPopElem.classList.remove("animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function showExitIntentNote () {
  hidePopDescriptionNote();
  document.querySelector(".circular-progress__exit-intent-note").style.display = "block";
}

export function hideExitIntentNote () {
  document.querySelector(".circular-progress__exit-intent-note").style.display = "none";
}

export function showPopDisabledNote () {
  document.querySelector(".circular-progress__pop-disabled-note").style.display = "block";
}

export function hidePopDisabledNote () {
  document.querySelector(".circular-progress__pop-disabled-note").style.display = "none";
}

export function hidePopDescriptionNote () {
  document.querySelector(".circular-progress__pop-description-note").style.display = "none";
}