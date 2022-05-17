import MicroModal from 'micromodal';
import sendToEmailPlatform from '../utils/email-platform';
import toastNotification from "../utils/toast-notification";

export default function init ({
  signupFormAction,
  onNewEmailSignup,
  newEmailSignupSuccessMessage,
  newEmailSignupErrorMessage
}) {
  document.querySelector(".polite-pop__modal-form").addEventListener("submit", function (event) {
    event.preventDefault();
    MicroModal.close("polite-modal");

    let formElem = event.currentTarget;
    let firstName = formElem.querySelector("#polite-pop--first-name").value;
    let email = formElem.querySelector("#polite-pop--email").value;

    if (typeof signupFormAction === "string" && signupFormAction.length > 4) {
      sendToEmailPlatform({
        signupFormAction,
        onNewEmailSignup,
        newEmailSignupSuccessMessage,
        newEmailSignupErrorMessage,
        firstName, 
        email
      });
    } else {
      toastNotification(newEmailSignupSuccessMessage);
      onNewEmailSignup({firstName, email, wasSuccessful: false});
    }
  });
}