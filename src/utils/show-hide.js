import globals from "../globals";

export function showMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  globals.wasMainPopPopped = true;
  mainPopElem.classList.add("animate");
  hideExitIntentNote();
  hidePopDescriptionNote();
  hidePopExitDescriptionNote();
  showPopPoppedNotes();

  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--main");

  mainPopElem.classList.remove("animate");
  hideExitIntentNote();
  hidePopDescriptionNote();
  hidePopExitDescriptionNote();
  showPopPoppedNotes();
}

export function showExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  globals.wasExitIntentPopPopped = true;
  exitIntentPopElem.classList.add("animate");
  hideExitIntentNote();
  hidePopDescriptionNote();
  hidePopExitDescriptionNote();
  showPopPoppedNotes();

  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  exitIntentPopElem.classList.remove("animate");
  hideExitIntentNote();
  hidePopDescriptionNote();
  hidePopExitDescriptionNote();
  showPopPoppedNotes();
}



export function hidePopDescriptionNote () {
  document.querySelector(".circular-progress__pop-description-note").style.display = "none";
}

export function hidePopExitDescriptionNote () {
  document.querySelector(".circular-progress__pop-exit-description-note").style.display = "none";
}

export function showExitIntentNote () {
  document.querySelector(".circular-progress__exit-intent-note").style.display = "block";
}

export function hideExitIntentNote () {
  document.querySelector(".circular-progress__exit-intent-note").style.display = "none";
}

export function showPopPoppedNotes () {
  document.querySelector(".circular-progress__pop-popped-note").style.display = "block";
  document.querySelector(".circular-progress__pop-disabled-note").style.display = "block";
}







