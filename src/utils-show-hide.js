var utilsClasses = require("./utils-classes");
var globals = require("./globals");
var mainPopElem = document.querySelector(".polite-pop__pop--main");
var exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

console.log(globals);

export function showMainPop () {
  globals.wasMainPopPopped = true;
  utilsClasses.addClass(mainPopElem, "animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function hideMainPop () {
  utilsClasses.removeClass(mainPopElem, "animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function showExitIntentPop () {
  globals.wasExitIntentPopPopped = true;
  utilsClasses.addClass(exitIntentPopElem, "animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function hideExitIntentPop () {
  utilsClasses.removeClass(exitIntentPopElem, "animate");
  hidePopDescriptionNote();
  hideExitIntentNote();
  showPopDisabledNote();
}

export function showExitIntentNote () {
  document.querySelector(".circular-progress__exit-intent-note").style.display = "block";
}

export function hideExitIntentNote () {
  document.querySelector(".circular-progress__exit-intent-note").style.display = "block";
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