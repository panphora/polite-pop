export function loadStylesheet (link, callback) {
  let stylesheetElem = document.createElement("link");
  stylesheetElem.rel = "stylesheet";
  stylesheetElem.href = link;
  document.head.appendChild(stylesheetElem);

  stylesheetElem.addEventListener('load', () => {
    if (callback) {
      callback();
    }
  });
}

export function loadScript (link, callback) {
  let scriptElem = document.createElement("script");
  scriptElem.setAttribute("src", link);
  document.body.appendChild(scriptElem);

  scriptElem.addEventListener('load', () => {
    if (callback) {
      callback();
    }
  });
}