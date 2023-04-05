import globalVariables from "../global-variables";
import MicroModal from 'micromodal';
import onExitIntent from "../utils/exit-intent";
import {
  hideAllPops,
  showExitIntentPop,
  showModal
} from "../utils/show-hide";

export default function init ({politePopYesLink, exitIntentPopYesLink}) {

  document.addEventListener("click", event => {
    let sureButtonElem = event.target.closest(".polite-pop__pop-bubble-button--sure");
    let nopeButtonElem = event.target.closest(".polite-pop__pop-bubble-button--nope");
    let closeButtonElem = event.target.closest(".polite-pop__pop-bubble-close-button");

    // show the modal if reader clicks "sure"
    if (sureButtonElem) {
      let isMainPop = sureButtonElem.closest(".polite-pop__pop--main");
      let isExitIntentPop = sureButtonElem.closest(".polite-pop__pop--exit-intent");

      // only show modal (default action) if yes button doesn't have a link associated with it
      if ((isMainPop && !politePopYesLink) || (isExitIntentPop && !exitIntentPopYesLink)) {
        showModal();
      }
    } 
    // dismiss pop if reader clicks "nope" or close button (close button is only on mobile, for now)
    if (sureButtonElem || nopeButtonElem || closeButtonElem) {
      hideAllPops();
    }
  });

  // hide pops on ESC
  document.addEventListener('keydown', event => {
    if (event.key === "Escape") {
      hideAllPops();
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



