export default function html ({useLocalUrls, staticRenderMode, mobileExitIntentPopHtml, exitIntentPopHtml, politePopYesText, politePopNoText, politePopYesLink}) {
  let contentHTML = mobileExitIntentPopHtml || exitIntentPopHtml;

  return `<div class="polite-pop polite-pop__pop polite-pop__pop--mobile polite-pop__pop--exit-intent  ${staticRenderMode ? "polite-pop--static-render-mode" : ""}">
  <div class="polite-pop__pop-bubble">
    <div class="show-if-hedgie-enabled polite-pop__pop-bubble-image-container">
      <img
        class="polite-pop__pop-bubble-image"
        src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png"}"
      />
    </div>
    <div class="polite-pop__pop-bubble-content">
      <div class="polite-pop__pop-bubble-text">${contentHTML}</div>
      <div class="polite-pop__pop-bubble-buttons">
        ${politePopYesLink ? `<a
          href="${politePopYesLink}"
          target="_blank"
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
        >${politePopYesText}</a>` : `<button
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
        >${politePopYesText}</button>`}
        <button
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
        >${politePopNoText}</button>
      </div>
    </div>
    <button class="polite-pop__pop-bubble-close-button"></button>
  </div>
</div>`;
}