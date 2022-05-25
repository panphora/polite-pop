export function loadAssets ({links, debug}) {
  return Promise.all(links.map(link => loadAsset({link, debug})));
}

export function loadAsset ({link, debug}) {
  if (link.endsWith(".js")) {
    return loadScript({link, debug});
  } else if (link.endsWith(".css")) {
    return loadStylesheet({link, debug});
  } else {
    if (debug) {
      console.error("Asset doesn't end with .js or .css:", link);
    }
  }
}

function loadStylesheet ({link, debug}) {
  return new Promise((resolve, reject) => {
    let stylesheetElem = document.createElement("link");
    let randomQueryParam = debug ? "?d=" + Date.now() : "";
    stylesheetElem.rel = "stylesheet";
    stylesheetElem.href = link + randomQueryParam;
    document.head.appendChild(stylesheetElem);

    stylesheetElem.addEventListener('load', () => {
      resolve();
    });
  });
}

function loadScript ({link, debug}) {
  return new Promise((resolve, reject) => {
    let scriptElem = document.createElement("script");
    let randomQueryParam = debug ? "?d=" + Date.now() : "";
    scriptElem.setAttribute("src", link + randomQueryParam);
    document.head.appendChild(scriptElem);

    scriptElem.addEventListener('load', () => {
      resolve();
    });
  });
}