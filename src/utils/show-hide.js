var globals = require("../globals");
var mainPopElem = document.querySelector(".polite-pop__pop--main");
var exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

export function showMainPop () {
  globals.data.wasMainPopPopped = true;
  mainPopElem.classList.add("animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function hideMainPop () {
  mainPopElem.classList.remove("animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function showExitIntentPop () {
  globals.data.wasExitIntentPopPopped = true;
  exitIntentPopElem.classList.add("animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function hideExitIntentPop () {
  exitIntentPopElem.classList.remove("animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function showExitIntentNote () {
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