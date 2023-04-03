export default function html ({useLocalUrls, staticRenderMode, mobilePolitePopHtml, politePopHtml, politePopYesText, politePopNoText, politePopYesLink}) {
  let contentHTML = mobilePolitePopHtml || politePopHtml;

  return `<div class="polite-pop polite-pop__pop polite-pop__pop--mobile polite-pop__pop--main  ${staticRenderMode ? "polite-pop--static-render-mode" : ""}">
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