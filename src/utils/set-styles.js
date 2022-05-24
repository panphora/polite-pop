export default function setStyles ({styles}) {
  Object.entries(styles).forEach(([optionName, value]) => {
    let propName = "--polite-pop-" + dashCase(optionName);
    document.documentElement.style.setProperty(propName, value);
  });
}

function dashCase (camelCaseText) {
  return camelCaseText.replace(/[A-Z]/g, m => "-" + m.toLowerCase());
}





