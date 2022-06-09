(function () {
  function getSecretDashboardHtml () {
    return `<style>
#polite-secret .polite-pop__modal-container {
  min-width: 400px;
}

#polite-secret .polite-pop__modal-content {
  padding-top: 18px;
  padding-bottom: 18px;
}

#polite-secret .polite-pop__modal-close {
  top: -6px;
}

.polite-pop__modal--was-seen-recently .polite-secret .polite-secret__already-seen {
  display: block;
}

.polite-pop__modal--was-seen-recently .polite-secret .polite-secret__stats, 
.polite-pop__modal--was-seen-recently .polite-secret .polite-secret__show-buttons {
  display: none;
}

.polite-pop__modal--was-seen-recently .polite-secret .polite-secret__already-seen {
  margin-bottom: 0;
}

.polite-pop__modal .polite-secret, .polite-pop__modal .polite-secret b, .polite-pop__modal .polite-secret button {
  font-size: 16px;
  text-shadow: none;
}

.polite-pop__modal .polite-secret__main-heading {
  margin: 0;
}

.polite-pop__modal .polite-secret__secondary-heading {
  margin-bottom: 1rem;
}

.polite-pop__modal .polite-secret__already-seen {
  display: none;
  margin-bottom: 1rem;
  margin-left: -1rem;
  margin-right: -1rem;
  padding: 1rem;
  background-color: #1e40af;
  border: 1px solid #fff;
  border-radius: 12px;
}

.polite-pop__modal  .polite-secret__already-seen-heading, .polite-pop__modal  .polite-secret__already-seen-heading b {
  font-size: 21px;
}

.polite-pop__modal .polite-secret__stats {
  display: flex;
  margin-bottom: 1rem;
  margin-left: -1rem;
  margin-right: -1rem;
}

.polite-pop__modal .polite-secret__stat-column {
  padding: 1rem;
  border: 1px solid #fff;
  width: 50%;
  background-color: #1e40af;
}

.polite-pop__modal .polite-secret__stat-column:nth-child(1) {
  border-radius: 12px 0 0 12px;
}

.polite-pop__modal .polite-secret__stat-column:nth-child(2) {
  border-left-width: 0;
  border-radius: 0 12px 12px 0;
}

.polite-pop__modal .polite-secret__stat-sub-heading {
  font-size: 14px;
  font-weight: bold;
  opacity: .7;
}

.polite-pop__modal .polite-secret__stat-heading {
  margin-top: -.25rem;
  margin-bottom: .15rem;
  font-size: 18px;
  font-weight: bold;
}

.polite-pop__modal .polite-secret__show-buttons {
  margin-left: -1rem;
  margin-right: -1rem;
  padding: 1rem 1rem 0 1rem;
  border: 1px solid #fff;
  border-radius: 12px;
  background-color: #1e40af;
}

.polite-pop__modal .polite-secret__show-buttons-heading {
  margin-bottom: 1rem;
  font-size: 18px;
  font-weight: bold;
}

.polite-pop__modal .polite-secret__show-buttons-row {
  margin-bottom: 1rem;
}

.polite-pop__modal .polite-secret__button-reset {
  margin-top: 1rem;
  padding: .7rem 1rem .75rem;
}

.polite-pop__modal .polite-secret__button {
  padding: .5rem .85rem .6rem;
  background-color: #fff;
  color: #0A2B8A;
  border-radius: 999px;
  font-weight: bold;
}

.polite-pop__modal .polite-secret__button:hover {
  opacity: .75;
}
</style>
<div class="polite-pop polite-pop__modal" id="polite-secret" aria-hidden="true">
  <div class="polite-pop__modal-overlay" tabindex="-1" data-micromodal-close>
    <div class="polite-pop__modal-container" role="dialog" aria-modal="true">
      <div class="polite-pop__modal-content">
        <button class="polite-pop__modal-close" aria-label="Close modal" data-micromodal-close></button>
        <div class="polite-pop__modal-text polite-secret">
          <h2 class="polite-secret__main-heading">Secret Dashboard</h2>
          <h4 class="polite-secret__secondary-heading">for Polite Pop</h4>
          <div class="polite-secret__already-seen">
            <div class="polite-secret__already-seen-heading">No more pops for <b>3 days</b></div>
            <div>(Since a pop was seen recently)</div>
            <button class="polite-secret__button polite-secret__button-reset">Reset Polite Pop</button>
          </div>
          <div class="polite-secret__stats">
            <div class="polite-secret__stat-column">
              <div class="polite-secret__stat-sub-heading">PROGRESS</div>
              <div class="polite-secret__stat-heading">Main Pop</div>
              <div><b>Scroll:</b> <span class="polite-secret__main-scroll-progress">0</span>%</div>
              <div><b>Time:</b> <span class="polite-secret__main-time-progress">0</span>%</div>
            </div>
            <div class="polite-secret__stat-column">
              <div class="polite-secret__stat-sub-heading">PROGRESS</div>
              <div class="polite-secret__stat-heading">Exit-intent Pop</div>
              <div><b>Scroll:</b> <span class="polite-secret__exit-scroll-progress">0</span>%</div>
              <div><b>Time:</b> <span class="polite-secret__exit-time-progress">0</span>%</div>
            </div>
          </div>
          <div class="polite-secret__show-buttons">
            <div class="polite-secret__show-buttons-heading">Trigger Pop or Modal:</div>
            <div class="polite-secret__show-buttons-row">
              <button class="polite-secret__button polite-secret__button--show-main-pop">Show main pop</button>
            </div>
            <div class="polite-secret__show-buttons-row">
              <button class="polite-secret__button polite-secret__button--show-exit-intent-pop">Show exit-intent pop</button>
            </div>
            <div class="polite-secret__show-buttons-row">
              <button class="polite-secret__button polite-secret__button--show-modal">Show modal</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`
};

  document.body.insertAdjacentHTML("beforeend", getSecretDashboardHtml());

  let secretModal = document.querySelector("#polite-secret");
  let resetButton = document.querySelector(".polite-secret__button-reset");
  let showMainPopButton = document.querySelector(".polite-secret__button--show-main-pop");
  let showExitIntentPopButton = document.querySelector(".polite-secret__button--show-exit-intent-pop");
  let showModalButton = document.querySelector(".polite-secret__button--show-modal");
  let mainScrollProgressElem = document.querySelector(".polite-secret__main-scroll-progress");
  let mainTimeProgressElem = document.querySelector(".polite-secret__main-time-progress");
  let exitScrollProgressElem = document.querySelector(".polite-secret__exit-scroll-progress");
  let exitTimeProgressElem = document.querySelector(".polite-secret__exit-time-progress");

  resetButton.addEventListener("click", () => {
    PolitePop.reset();
  });

  showMainPopButton.addEventListener("click", () => {
    PolitePop.showMainPop();
  });

  showExitIntentPopButton.addEventListener("click", () => {
    PolitePop.showExitIntentPop();
  });

  showModalButton.addEventListener("click", () => {
    MicroModal.close("polite-secret");
    PolitePop.showModal();
  });

  PolitePop.onPopped(() => {
    secretModal.classList.add("polite-pop__modal--was-seen-recently");
  });

  function triggerSecretModal () {
    let {wasSeenRecently} = PolitePop.getSeenRecentlyInfo(PolitePop.options);
    if (wasSeenRecently) {
      secretModal.classList.add("polite-pop__modal--was-seen-recently");
    }

    MicroModal.show("polite-secret");
  }

  PolitePop.onSecretKeyboardPhrase(() => {
    triggerSecretModal();
  });

  triggerSecretModal();


  // update progress

  PolitePop.onTimingProgress(({percentageNum}) => {
    mainTimeProgressElem.innerText = Math.round(percentageNum);
  });
  PolitePop.onScrollProgress(({percentageNum}) => {
    console.log("onScrollProgress", percentageNum);
    mainScrollProgressElem.innerText = Math.round(percentageNum);
  });
  PolitePop.onExitIntentTimingProgress(({percentageNum}) => {
    exitTimeProgressElem.innerText = Math.round(percentageNum);
  });
  PolitePop.onExitIntentScrollProgress(({percentageNum}) => {
    console.log("onExitIntentScrollProgress", percentageNum);
    exitScrollProgressElem.innerText = Math.round(percentageNum);
  });
})();

















