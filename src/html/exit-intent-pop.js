export default function html ({useLocalUrls, staticRenderMode, exitIntentPopHtml, exitIntentPopYesText, exitIntentPopNoText, exitIntentPopYesLink}) {
  return `<div class="polite-pop polite-pop__pop polite-pop__pop--desktop polite-pop__pop--exit-intent polite-pop__pop--right ${staticRenderMode ? "polite-pop--static-render-mode" : ""}">
  <div class="show-if-hedgie-enabled polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--plz-wait"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/plz-wait-left-handed.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/plz-wait-left-handed.png"}"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--got-bored"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/got-bored-left-handed.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/got-bored-left-handed.png"}"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${exitIntentPopHtml}</div>
    <div class="polite-pop__pop-bubble-buttons">
      ${exitIntentPopYesLink ? `<a
        href="${exitIntentPopYesLink}"
        target="_blank"
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${exitIntentPopYesText}</a>` : `<button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${exitIntentPopYesText}</button>`}
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${exitIntentPopNoText}</button>
    </div>
  </div>
</div>`;
}