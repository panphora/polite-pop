import globalVariables from "../global-variables";
import MicroModal from 'micromodal';
import onExitIntent from "../utils/exit-intent";
import {
  hideMainPop,
  hideExitIntentPop,
  showExitIntentPop,
  showModal
} from "../utils/show-hide";

export default function init ({politePopYesLink, exitIntentPopYesLink}) {

  // show the modal if reader clicks "sure"
  [].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--sure"), function (sureButtonElem) {
    sureButtonElem.addEventListener("click", function (event) {
      let isMainPop = sureButtonElem.closest(".polite-pop__pop--main");
      let isExitIntentPop = sureButtonElem.closest(".polite-pop__pop--exit-intent");

      // only show modal (default action) if yes button doesn't have a link associated with it
      if ((isMainPop && !politePopYesLink) || (isExitIntentPop && !exitIntentPopYesLink)) {
        showModal();
      }

      hideMainPop();
      hideExitIntentPop();
    });
  });

  // dismiss pop if reader clicks "nope"
  [].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--nope"), function (nopeButtonElem) {
    nopeButtonElem.addEventListener("click", function (event) {
      hideMainPop();
      hideExitIntentPop();
    });
  });

  // hide pops on ESC
  document.addEventListener('keydown', event => {
    if (event.key === "Escape") {
      hideMainPop();
      hideExitIntentPop();
    }
  });

  // if pop is seen in a different tab, don't pop one up in this tab too
  window.addEventListener('storage', (e) => {
    if (e.key === "POLITE_POP_LAST_SEEN_DATE" && window.PolitePop) {
      globalVariables.wasMainPopPopped = true;
      globalVariables.wasExitIntentPopPopped = true;
    }
  });

  onExitIntent(() => {
    if (globalVariables.wasMainPopPopped || globalVariables.wasExitIntentPopPopped) {
      return;
    }

    if (globalVariables.exitIntentTimingRequirementMet && globalVariables.exitIntentScrollRequirementMet && globalVariables.scrollDistanceInPixelsRequirementMet) {
      showExitIntentPop();
    }
  });
}



