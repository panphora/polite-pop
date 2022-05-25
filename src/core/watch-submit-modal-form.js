import MicroModal from 'micromodal';
import sendToEmailPlatform from '../utils/email-platform';
import toastNotification from "../utils/toast-notification";
import {callEventCallbacks} from "../utils/event-callbacks";

export default function init ({
  signupFormAction,
  newEmailSignupSuccessMessage,
  newEmailSignupErrorMessage
}) {
  document.querySelector(".polite-pop__modal-form").addEventListener("submit", function (event) {
    event.preventDefault();
    MicroModal.close("polite-modal");

    let formElem = event.currentTarget;
    let firstNameInputElem = formElem.querySelector("#polite-pop--first-name");
    let emailInputElem = formElem.querySelector("#polite-pop--email");

    let firstName = firstNameInputElem ? firstNameInputElem.value : "";
    let email = emailInputElem ? emailInputElem.value : "";

    if (typeof signupFormAction === "string" && signupFormAction.length > 4) {
      sendToEmailPlatform({
        signupFormAction,
        newEmailSignupSuccessMessage,
        newEmailSignupErrorMessage,
        firstName, 
        email
      });
    } else {
      toastNotification(newEmailSignupSuccessMessage);
      callEventCallbacks("onNewEmailSignup", {
        firstName, 
        email, 
        wasSuccessful: false
      });
    }
  });
}