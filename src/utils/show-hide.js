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
    console.log("mobile pop popped");
  } else {
    let mainPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--main");
    mainPopElem.classList.add("animate");
  }

  globalVariables.wasMainPopPopped = true;
  callEventCallbacks("onPopped");
  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideMainPop () {
  let mainPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--main");

  mainPopElem.classList.remove("animate");
}

export function showExitIntentPop () {
  if (globalVariables.isMobile) {
    console.log("mobile exit intent pop popped");
  } else {
    let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");
    exitIntentPopElem.classList.add("animate");
  }

  globalVariables.wasExitIntentPopPopped = true;
  callEventCallbacks("onPopped");
  localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
}

export function hideExitIntentPop () {
  let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");

  exitIntentPopElem.classList.remove("animate");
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
  hideModal();
}







