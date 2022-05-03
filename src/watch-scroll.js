function getCurrentScrollPercentage () {
  var scrollTop = window.scrollY;
  var docHeight = document.body.offsetHeight;
  var winHeight = window.innerHeight;
  var pageBelowViewport = docHeight - scrollTop - winHeight;
  var scrollPercent = scrollTop / (scrollTop + pageBelowViewport);
  var scrollPercentRounded = Math.round(scrollPercent * 100);

  if (isNaN(scrollPercentRounded)) {
    return 100;
  } else {
    return scrollPercentRounded;
  }
}

var setScrollProgress = initCircularProgress(document.querySelector(".circular-progress__circle--scroll"));

export var getCurrentScrollPercentageThrottled = throttle(function () {
  // get percentage scrolled out of 60% of the page
  var scrollPercentage = Math.min(100, Math.round(getCurrentScrollPercentage() / 60 * 100));
  setScrollProgress(scrollPercentage);

  if (scrollPercentage === 100) {
    scrollRequirementMet = true;
  } else {
    scrollRequirementMet = false;
  }

  popThePopIfRequirementsMet();
}, 50);


window.addEventListener("scroll", getCurrentScrollPercentageThrottled);
getCurrentScrollPercentageThrottled();




var modalOptions = {
  disableScroll: true,
  onShow: modal => {
    var modalContainer = modal.querySelector(".polite-pop__modal-container");
    var hedgieElems = modal.querySelectorAll(".polite-pop__modal-hedgie");

    if (modalContainer.scrollHeight > modalContainer.clientHeight) {
      [].forEach.call(hedgieElems, hedgie => hedgie.style.display = "none");
    } else {
      [].forEach.call(hedgieElems, hedgie => hedgie.style.display = "block");
    }
  }
};

[].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--sure"), function (sureButtonElem) {
  sureButtonElem.addEventListener("click", function (event) {
    MicroModal.show("polite-modal", modalOptions);
    hideMainPop();
    hideExitIntentPop();
  });
});

[].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--nope"), function (nopeButtonElem) {
  nopeButtonElem.addEventListener("click", function (event) {
    hideMainPop();
    hideExitIntentPop();
  });
});


// form submit
document.querySelector(".polite-pop__modal-form").addEventListener("submit", function (event) {
  event.preventDefault();
  MicroModal.close("polite-modal");

  crostini("Successfully signed up! 🎉", { 
    slideInFromTop: true,
    backgroundColor: "#4f46e5",
    textColor: "#fff",
    customCss: "border: 3px solid #fff; border-radius: 8px;"
  });
});



onExitIntent(function () {
  if (wasMainPopPopped || wasExitIntentPopPopped) {
    return;
  }

  if (timingRequirementForExitIntentMet) {
    showExitIntentPop();
  }
});