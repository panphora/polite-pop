import globalVariables from "../global-variables";

export default function watchAndSetIsMobile ({debug, screenWidthWhereMobileBecomesDesktop}) {
  let desktopViewportMatcher = window.matchMedia(`(min-width: ${screenWidthWhereMobileBecomesDesktop}px)`);

  if (!desktopViewportMatcher.matches) {
    globalVariables.isMobile = true;
  }

  if (debug) {
    console.log("Mobile viewport:", globalVariables.isMobile);
  }

  desktopViewportMatcher.addEventListener("change", event => {
    if (desktopViewportMatcher.matches) {
      globalVariables.isMobile = false;
    } else {
      globalVariables.isMobile = true;
    }

    if (debug) {
      console.log("Mobile viewport:", globalVariables.isMobile);
    }
  });
}