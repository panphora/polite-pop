import MicroModal from 'micromodal';
import crostini from "crostini";

export default function init ({newEmailSignupSuccessMessage, newEmailSignup}) {
  document.querySelector(".polite-pop__modal-form").addEventListener("submit", function (event) {
    event.preventDefault();
    MicroModal.close("polite-modal");

    let formElem = event.currentTarget;

    newEmailSignup({
      name: formElem.querySelector("#polite-pop--first-name").value,
      email: formElem.querySelector("#polite-pop--email").value
    });

    crostini(newEmailSignupSuccessMessage, { 
      slideInFromTop: true,
      backgroundColor: "#4f46e5",
      textColor: "#fff",
      customCss: "border: 3px solid #fff; border-radius: 8px;"
    });
  });
}