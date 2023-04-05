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
    let clickedSureElem = event.target.closest(".polite-pop__pop-bubble-button--sure");
    let clickedNopeElem = event.target.closest(".polite-pop__pop-bubble-button--nope");
    let clickedCloseElem = event.target.closest(".polite-pop__pop-bubble-close-button");

    // dismiss pop if reader clicks "nope" or close button (close button is only on mobile, for now)
    if (clickedSureElem || clickedNopeElem || clickedCloseElem) {
      hideAllPops();
    }

    // show the modal if reader clicks "sure" and it's not an anchor tag
    if (clickedSureElem && clickedSureElem.nodeName !== "A") {
      showModal();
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



