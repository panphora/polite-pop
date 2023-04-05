import globalVariables from "../global-variables";
import {callEventCallbacks} from "./event-callbacks";

let modalOptions = {
  disableScroll: true,
  onShow: modal => {
    let modalContainer = modal.querySelector(".polite-pop__modal-container");
    // includes both the hedgehog and the empty space that balances him out below the modal:
    let hedgieElems = modal.querySelectorAll(".polite-pop__modal-hedgie");

    // if the modal scrolls, hide the hedgehog and the empty space
    if (modalContainer.scrollHeight > modalContainer.clientHeight) {
      hedgieElems.forEach(hedgie => hedgie.style.display = "none");
    }
  }
};

export function showMainPop () {
  if (globalVariables.isMobile) {
    let mainMobilePopElem = document.querySelector(".polite-pop__pop--mobile.polite-pop__pop--main");
    mainMobilePopElem.classList.add("animate");
  } else {
    let mainPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--main");
    mainPopElem.classList.add("animate");
  }

  globalVariables.wasMainPopPopped = true;
  callEventCallbacks("onPopped");
  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideMainPop () {
  // 1 desktop, 1 mobile = 2 total
  let mainPopElems = document.querySelectorAll(".polite-pop__pop--main");
  mainPopElems.forEach(el => el.classList.remove("animate"));
}

export function showExitIntentPop () {
  if (globalVariables.isMobile) {
    let exitIntentMobilePopElem = document.querySelector(".polite-pop__pop--mobile.polite-pop__pop--exit-intent");
    exitIntentMobilePopElem.classList.add("animate");
  } else {
    let exitIntentPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--exit-intent");
    exitIntentPopElem.classList.add("animate");
  }

  globalVariables.wasExitIntentPopPopped = true;
  callEventCallbacks("onPopped");
  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideExitIntentPop () {
  // 1 desktop, 1 mobile = 2 total
  let exitIntentPopElems = document.querySelectorAll(".polite-pop__pop--exit-intent");
  exitIntentPopElems.forEach(el => el.classList.remove("animate"));
}

export function showModal () {
  MicroModal.show("polite-modal", modalOptions);
}

export function hideModal () {
  MicroModal.close("polite-modal");
}

export function hideAllPops () {
  hideMainPop();
  hideExitIntentPop();
}







