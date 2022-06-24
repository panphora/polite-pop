let previousStylesString = "";
export default function setStyles ({styles}) {
  let stylesString = "";
  Object.entries(styles).forEach(([optionName, value]) => {
    let propName = "--polite-pop-" + dashCase(optionName);
    stylesString += propName + ": " + value + ";";
  });

  if (stylesString !== previousStylesString) {
    let stylesElem = document.querySelector(".polite-pop--css-variables");
    let htmlString = ":root {" + stylesString + "}";

    if (stylesElem) {
      stylesElem.innerHTML = htmlString;
    } else {
      document.head.insertAdjacentHTML("beforeend", "<style class='polite-pop--css-variables'>" + htmlString + "</style>");
    }
  }

  previousStylesString = stylesString;
}

function dashCase (camelCaseText) {
  return camelCaseText.replace(/[A-Z]/g, m => "-" + m.toLowerCase());
}





