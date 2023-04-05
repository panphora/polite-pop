export default function html ({useLocalUrls, staticRenderMode, politePopHtml, politePopYesText, politePopNoText, politePopYesLink}) {
  return `<div class="polite-pop polite-pop__pop polite-pop__pop--desktop polite-pop__pop--main  ${staticRenderMode ? "polite-pop--static-render-mode" : ""}">
  <div class="show-if-hedgie-enabled polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--i-be-rolling"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/i-be-rolling.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/i-be-rolling.png"}"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hey-whats-that"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hey-whats-that.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hey-whats-that.png"}"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-up"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png"}"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-down"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hi-there-waving-down.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hi-there-waving-down.png"}"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${politePopHtml}</div>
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
</div>`;
}