import MicroModal from 'micromodal';
import crostini from "crostini";

export default function init ({modalFormSubmittedSuccessMessage}) {
  document.querySelector(".polite-pop__modal-form").addEventListener("submit", function (event) {
    event.preventDefault();
    MicroModal.close("polite-modal");

    crostini(modalFormSubmittedSuccessMessage, { 
      slideInFromTop: true,
      backgroundColor: "#4f46e5",
      textColor: "#fff",
      customCss: "border: 3px solid #fff; border-radius: 8px;"
    });
  });
}