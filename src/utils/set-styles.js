let previousStylesString = "";
export default function setStyles ({styles}) {
  let stylesString = "";
  Object.entries(styles).forEach(([optionName, value]) => {
    let propName = "--polite-pop-" + dashCase(optionName);
    stylesString += propName + ": " + value + ";";
  });

  if (stylesString !== previousStylesString) {
    document.head.insertAdjacentHTML("beforeend", "<style class='polite-pop--css-variables'>:root {" + stylesString + "}</style>");
  }

  previousStylesString = stylesString;
}

function dashCase (camelCaseText) {
  return camelCaseText.replace(/[A-Z]/g, m => "-" + m.toLowerCase());
}





