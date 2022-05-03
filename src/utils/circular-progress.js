export default function init (progressElem) {
  let progressElemSvg = progressElem.querySelector(".circular-progress__circle-svg");
  let progressBar = progressElem.querySelector(".circular-progress__progress-bar");
  let successElem = progressElem.querySelector(".circular-progress__success");
  let progressTextContainer = progressElem.querySelector(".circular-progress__text-container");
  let progressTextInner = progressElem.querySelector(".circular-progress__text-inner");

  let circumference = 251.3274;
  function setProgress (percentageNum = 0, text) {
    text = typeof text === "undefined" ? percentageNum : text;
    let percentageCircumferenceIncrement = circumference / 100;
    let dashOffset = circumference - (percentageNum * percentageCircumferenceIncrement);

    if (percentageNum !== 100) {
      progressBar.style.strokeDashoffset = dashOffset;
      progressTextInner.innerText = text;

      // reset complete status if percentageNum recedes from 100
      if (progressElem.classList.contains("circular-progress__circle--complete")) {
        progressTextContainer.style.display = "";
        successElem.style.display = "none";
        progressElem.classList.remove("circular-progress__circle--complete");
      }
    }

    if (percentageNum === 100) {
      progressBar.style.strokeDashoffset = 0;
      progressTextContainer.style.display = "none";
      successElem.style.display = "";
      progressElem.classList.add("circular-progress__circle--complete");
    }
  }

  return setProgress;
}