import MicroModal from 'micromodal';

export default function init ({newEmailSignupSuccessMessage, newEmailSignup}) {
  document.querySelector(".polite-pop__modal-form").addEventListener("submit", function (event) {
    event.preventDefault();
    MicroModal.close("polite-modal");

    let formElem = event.currentTarget;

    newEmailSignup({
      name: formElem.querySelector("#polite-pop--first-name").value,
      email: formElem.querySelector("#polite-pop--email").value
    });
  });
}