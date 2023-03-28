function throttle(func, wait, options) {
  var context, args, result;
  var timeout = null;
  var previous = 0;
  if (!options) options = {};
  var later = function() {
    previous = options.leading === false ? 0 : Date.now();
    timeout = null;
    result = func.apply(context, args);
    if (!timeout) context = args = null;
  };
  return function() {
    var now = Date.now();
    if (!previous && options.leading === false) previous = now;
    var remaining = wait - (now - previous);
    context = this;
    args = arguments;
    if (remaining <= 0 || remaining > wait) {
      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
      previous = now;
      result = func.apply(context, args);
      if (!timeout) context = args = null;
    } else if (!timeout && options.trailing !== false) {
      timeout = setTimeout(later, remaining);
    }
    return result;
  };
};

/* exit intent scroll */

function triggerMobileExitIntent () {
  console.log("show mobile exit intent");
}

let previousScrollY = 0;
function trackScroll () {
  let newScrollY = window.scrollY;

  if (previousScrollY - newScrollY > 100) {
    triggerMobileExitIntent();
  }

  previousScrollY = newScrollY;
}

let trackScrollThrottled = throttle(trackScroll, 300);

document.addEventListener("scroll", trackScrollThrottled);



/* is mobile device */

let screenWidthWhereMobileBecomesDesktop = 900;
let checkIfDesktopMatcher = window.matchMedia(`(min-width: ${screenWidthWhereMobileBecomesDesktop}px)`);

let isMobile = false;
if (!checkIfDesktopMatcher.matches) {
  isMobile = true;
}

checkIfDesktopMatcher.addEventListener('change', event => {
  if (checkIfDesktopMatcher.matches) {
    isMobile = false;
  } else {
    isMobile = true;
  }
})






