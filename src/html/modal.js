export default function html ({useLocalUrls, staticRenderMode, modalHtml, modalSubscribeButtonText, modalShowNameField}) {
  return `<div class="polite-pop polite-pop__modal ${modalShowNameField ? "" : "polite-pop__modal--no-name-field"} ${staticRenderMode ? "polite-pop--static-render-mode" : ""}" id="polite-modal" aria-hidden="true">
  <div class="polite-pop__modal-overlay" tabindex="-1" data-micromodal-close>
    <div class="polite-pop__modal-container" role="dialog" aria-modal="true">
      <div class="polite-pop__modal-hedgie">
        <img src="${useLocalUrls ? "/polite-pop-v1.4.17/images/hedgie/hug.png" : "https://cdn.politepop.com/polite-pop-v1.4.17/images/hedgie/hug.png"}">
      </div>
      <div class="polite-pop__modal-content">
        <button class="polite-pop__modal-close" aria-label="Close modal" data-micromodal-close></button>
        <div class="polite-pop__modal-text">
          ${modalHtml}
        </div>
        <form class="polite-pop__modal-form">
          <div class="polite-pop__modal-inputs">
            ${modalShowNameField ? `<div class="polite-pop__modal-input-container polite-pop__modal-input-container--name">
              <input id="polite-pop--first-name" class="polite-pop__modal-input" type="text" placeholder="First name" spellcheck="false" required>
              <label for="polite-pop--first-name" class="polite-pop__modal-input-label">First name</label>
            </div>` : ""}
            <div class="polite-pop__modal-input-container polite-pop__modal-input-container--email">
              <input id="polite-pop--email" class="polite-pop__modal-input" type="email" placeholder="${modalShowNameField ? "Email" : "Your Email"}" required>
              <label for="polite-pop--email" class="polite-pop__modal-input-label">${modalShowNameField ? "Email" : "Your Email"}</label>
            </div>
          </div>
          <div class="polite-pop__modal-button-container">
            <button class="polite-pop__modal-button">${modalSubscribeButtonText}</button>
          </div>
        </form>
      </div>
      <div class="polite-pop__modal-empty-space"></div>
    </div>
  </div>
</div>`;
}