export default function setStyles ({styles}) {
  let stylesString = "";
  Object.entries(styles).forEach(([optionName, value]) => {
    let propName = "--polite-pop-" + dashCase(optionName);
    stylesString += propName + ": " + value + ";";
  });
  document.head.insertAdjacentHTML("beforeend", "<style class='polite-pop--css-variables'>:root {" + stylesString + "}</style>");
}

function dashCase (camelCaseText) {
  return camelCaseText.replace(/[A-Z]/g, m => "-" + m.toLowerCase());
}





