(function () {
  function getSecretDashboardHtml () {
    return `<div class="polite-pop polite-pop__modal" id="polite-secret" aria-hidden="true">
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
              <div><b>Scroll:</b> <span class="polite-secret__scroll-progress">15%</span></div>
              <div><b>Time:</b> <span class="polite-secret__time-progress">15%</span></div>
            </div>
            <div class="polite-secret__stat-column">
              <div class="polite-secret__stat-sub-heading">PROGRESS</div>
              <div class="polite-secret__stat-heading">Exit-intent Pop</div>
              <div><b>Scroll:</b> <span class="polite-secret__scroll-progress">15%</span></div>
              <div><b>Time:</b> <span class="polite-secret__time-progress">15%</span></div>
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
})();

















