(()=>{var k=Object.defineProperty;var Pe=Object.getOwnPropertyDescriptor;var Se=Object.getOwnPropertyNames;var Me=Object.prototype.hasOwnProperty;var Le=(e,o)=>()=>(e&&(o=e(e=0)),o);var Ie=(e,o)=>{for(var i in o)k(e,i,{get:o[i],enumerable:!0})},Ce=(e,o,i,n)=>{if(o&&typeof o=="object"||typeof o=="function")for(let t of Se(o))!Me.call(e,t)&&t!==i&&k(e,t,{get:()=>o[t],enumerable:!(n=Pe(o,t))||n.enumerable});return e};var Fe=e=>Ce(k({},"__esModule",{value:!0}),e);var G={};Ie(G,{default:()=>s});var s,u=Le(()=>{s={scrollRequirementMet:!1,timingRequirementMet:!1,wasMainPopPopped:!1,wasExitIntentPopPopped:!1}});function E(e,o){return`<div class="circular-progress">
  <div class="circular-progress__note">
    <div class="circular-progress__note-heading"><i>Start scrolling!</i></div>
    <div class="circular-progress__note-text">Polite Pop will open when:</div>
  </div>
  <div class="circular-progress__circles-container">
    <div class="circular-progress__circle circular-progress__circle--scroll">
      <svg class="circular-progress__circle-svg" style="transform: rotate(90deg)" height="100%" viewBox="0 0 110 110" width="100%" style="overflow: visible;">
        <!-- gray dashed -->
        <circle cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#334D80" stroke-dasharray="1.4137,1.4137"></circle>
        <!-- green solid -->
        <circle class="circular-progress__progress-bar" cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#77D845" style="stroke-dashoffset: 251.3274; stroke-dasharray: 251.3274;"></circle>
        <!-- inner black stroke -->
        <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="27.5" stroke="#6591E7"></circle>
        <!-- outer black stroke -->
        <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="52.5" stroke="#6591E7"></circle>
        <g class="circular-progress__success" style="display:none;">
          <!-- inner solid green success -->
          <circle cx="50%" cy="50%" fill="#62CF2A" r="50"></circle>
          <!-- checkmark line -->
          <polyline points="52 74, 65 60, 40 36" stroke="#fff" fill="none" stroke-width="10" />
        </g>
      </svg>
      <div class="circular-progress__text-container">
        <div class="circular-progress__text">
          <span class="circular-progress__text-inner">0</span><span class="circular-progress__text-percent">%</span>
        </div>
      </div>
      <div class="circular-progress__label-container">
        <div class="circular-progress__label">scroll:</div>
        <div class="circular-progress__label-note">${e}% of page</div>
      </div>
    </div>
    <div class="circular-progress__circle circular-progress__circle--timing">
      <svg class="circular-progress__circle-svg" style="transform: rotate(90deg)" height="100%" viewBox="0 0 110 110" width="100%" style="overflow: visible;">
        <!-- gray dashed -->
        <circle cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#334D80" stroke-dasharray="1.4137,1.4137"></circle>
        <!-- green solid -->
        <circle class="circular-progress__progress-bar" cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#77D845" style="stroke-dashoffset: 251.3274; stroke-dasharray: 251.3274;"></circle>
        <!-- inner black stroke -->
        <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="27.5" stroke="#6591E7"></circle>
        <!-- outer black stroke -->
        <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="52.5" stroke="#6591E7"></circle>
        <g class="circular-progress__success" style="display:none;">
          <!-- inner solid green success -->
          <circle cx="50%" cy="50%" fill="#62CF2A" r="50"></circle>
          <!-- checkmark line -->
          <polyline points="52 74, 65 60, 40 36" stroke="#fff" fill="none" stroke-width="10" />
        </g>
      </svg>
      <div class="circular-progress__text-container">
        <div class="circular-progress__text">
          <span class="circular-progress__text-inner">${o}</span><span class="circular-progress__text-percent">s</span>
        </div>
      </div>
      <div class="circular-progress__label-container">
        <div class="circular-progress__label">time:</div>
        <div class="circular-progress__label-note">${o}s on page</div>
      </div>
    </div>
  </div>
  <div class="circular-progress__pop-description-note"><span class="circular-progress__pop-description-note-heading">GET POLITE POP TO POP</span> Try to fill the scroll and time circles all the way up.</div>
  <div class="circular-progress__exit-intent-note"><span class="circular-progress__exit-intent-note-heading">EXIT INTENT ACTIVATED</span> Move your mouse to the tab bar to see the exit-intent behavior.</div>
  <div class="circular-progress__pop-disabled-note"><span class="circular-progress__pop-disabled-note-heading">NO MORE POPS!</span> Since you've already seen a pop, no more will appear.</div>
</div>`}function P(e){return`<div class="polite-pop polite-pop__modal" id="polite-modal" aria-hidden="true">
  <div class="polite-pop__modal-overlay" tabindex="-1" data-micromodal-close>
    <div class="polite-pop__modal-container" role="dialog" aria-modal="true">
      <div class="polite-pop__modal-hedgie">
        <img src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/hug.png">
      </div>
      <div class="polite-pop__modal-content">
        <button class="polite-pop__modal-close" aria-label="Close modal" data-micromodal-close>
          <img src="images/close.svg">
        </button>
        <div class="polite-pop__modal-text">
          ${e}
        </div>
        <form class="polite-pop__modal-form">
          <div class="polite-pop__modal-inputs">
            <div class="polite-pop__modal-input-container polite-pop__modal-input-container--name">
              <input id="polite-pop--first-name" class="polite-pop__modal-input" type="text" placeholder="First name" spellcheck="false">
              <label for="polite-pop--first-name" class="polite-pop__modal-input-label">First name</label>
            </div>
            <div class="polite-pop__modal-input-container polite-pop__modal-input-container--email">
              <input id="polite-pop--email" class="polite-pop__modal-input" type="email" placeholder="Email">
              <label for="polite-pop--email" class="polite-pop__modal-input-label">Email</label>
            </div>
          </div>
          <div class="polite-pop__modal-button-container">
            <button class="polite-pop__modal-button">Subscribe</button>
          </div>
        </form>
      </div>
      <div class="polite-pop__modal-empty-space"></div>
    </div>
  </div>
</div>`}function S(e){return`<div class="polite-pop polite-pop__pop polite-pop__pop--exit-intent polite-pop__pop--right">
  <div class="polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--plz-wait"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/plz-wait-left-handed.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--got-bored"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/got-bored-left-handed.png"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${e}</div>
    <div class="polite-pop__pop-bubble-buttons">
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >Yeah sure!</button>
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >No thanks</button>
    </div>
  </div>
</div>`}function M(e){return`<div class="polite-pop polite-pop__pop polite-pop__pop--main">
  <div class="polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--i-be-rolling"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/i-be-rolling.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hey-whats-that"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/hey-whats-that.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-up"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/hi-there-waving-up.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-down"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/hi-there-waving-down.png"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${e}</div>
    <div class="polite-pop__pop-bubble-buttons">
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >Yeah sure!</button>
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >No thanks</button>
    </div>
  </div>
</div>`}var $=`.polite-pop {
  line-height: 1.44;
  font-family: -apple-system, BlinkMacSystemFont, avenir next, avenir, segoe ui, helvetica neue, helvetica, Ubuntu, roboto, noto, arial, sans-serif;
}

.polite-pop * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.polite-pop img {
  max-width: 100%;
}

.polite-pop button {
  border: none;
  margin: 0;
  padding: 0;
  width: auto;
  overflow: visible;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  cursor: pointer;
}

.polite-pop button::-moz-focus-inner {
  border: 0;
  padding: 0;
}`;var U=`.circular-progress {
  position: fixed;
  z-index: 1;
  top: 1rem;
  left: 1rem;
  padding: 1rem;
  max-width: 252px;
  height: 234px;
  border: 1px solid rgba(255,255,255,.14);
  background-color: #121B2D;
  border-radius: 16px;
  box-shadow:
    0px 0px 2.7px rgba(0, 0, 0, 0.022),
    0px 0px 6.9px rgba(0, 0, 0, 0.031),
    0px 0px 14.2px rgba(0, 0, 0, 0.039),
    0px 0px 29.2px rgba(0, 0, 0, 0.048),
    0px 0px 80px rgba(0, 0, 0, 0.07);
}

.circular-progress__note {
  font-weight: bold;
}

.circular-progress__note-heading {
  margin-bottom: .25em;
  font-size: 21px;
  color: #fff;
}

.circular-progress__note-text {
  margin-bottom: 1em;
  font-size: 18px;
  color: #A4BFF4;
}

.circular-progress__circles-container {
  display: flex;
}

.circular-progress__circle {
  position: relative;
  width: 110px;
  height: 110px;
}

.circular-progress__circle--scroll {
  margin-right: 2rem;
}

.circular-progress__circle--timing {
  
}

.circular-progress__circle--complete .circular-progress__progress-border {
  stroke: #C5D8FA;
}

.circular-progress__text-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 110px;
  height: 117px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
  font-weight: 600;
  color: #27272A;
}

.circular-progress__text {
  position: relative;
  top: -3px;
  right: -2px;
  color: #fff;
}

.circular-progress__text-inner {
  
}

.circular-progress__text-percent {
  font-size: 17px;
}

.circular-progress__label-container {
  position: absolute;
  top: 117px;
  left: 0;
  width: 100%;
  text-align: center;
}

.circular-progress__label {
  margin-bottom: 3px;
  font-size: 20px;
  font-weight: bold;
  color: #F0F4FF;
}

.circular-progress__label-note {
  color: #A4BFF4;
  font-size: 17px;
}

.circular-progress__pop-description-note, .circular-progress__exit-intent-note, .circular-progress__pop-disabled-note {
  display: none;
  position: absolute;
  top: 280px;
  left: 0;
  max-width: 252px;
  padding: .75rem 1rem;
  font-size: 18px;
  border: 1px solid rgba(255,255,255,.14);
  color: #fff;
  background-color: #121B2D;
  border-radius: 16px;
  box-shadow:
    0px 0px 2.7px rgba(0, 0, 0, 0.022),
    0px 0px 6.9px rgba(0, 0, 0, 0.031),
    0px 0px 14.2px rgba(0, 0, 0, 0.039),
    0px 0px 29.2px rgba(0, 0, 0, 0.048),
    0px 0px 80px rgba(0, 0, 0, 0.07);
}

.circular-progress__pop-description-note {
  display: block;
}

.circular-progress__pop-description-note-heading, .circular-progress__exit-intent-note-heading, .circular-progress__pop-disabled-note-heading {
  position: relative;
  top: -1px;
  font-weight: bold; 
  font-size: 14px; 
  color: #7CED41;
}`;var V=`.polite-pop__modal, .polite-pop__modal * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  line-height: 1.44;
  font-size: 21px;
  font-family: -apple-system, BlinkMacSystemFont, avenir next, avenir, segoe ui, helvetica neue, helvetica, Ubuntu, roboto, noto, arial, sans-serif;
  font-weight: 500;
  color: #fff;
  text-shadow: 0 1px 1px rgba(5, 21, 66, .75);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.polite-pop__modal {
  display: none;
}

.polite-pop__modal.is-open {
  display: block;
}

.polite-pop__modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(0,0,0,0.65);
}

.polite-pop__modal-container {
  max-width: 518px;
  max-height: 100vh;
  overflow-y: auto;
}

.polite-pop__modal-content {
  padding: 32px 32px 34px 32px;
  border: 5px solid #BFD0FF;
  box-shadow: 0 3px 3px rgba(5, 21, 66, .25);
  background-color: #1E3A8A;
  border-radius: 18px;
}

.polite-pop__modal-hedgie, .polite-pop__modal-empty-space {
  width: 72px;
  height: 72px;
}

.polite-pop__modal-hedgie {
  position: relative;
  left: 4px;
  bottom: -4px;
}

.polite-pop__modal .polite-pop__modal-close {
  position: relative;
  top: -18px;
  right: -18px;
  float: right;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 6px;
  margin-bottom: 6px;
  width: 38px;
  height: 38px;
  background-color: #fff;
  border-radius: 999px;
  box-shadow: 0 2px 3px rgba(5, 21, 66, .5);
}

.polite-pop__modal .polite-pop__modal-close:hover {
  opacity: .8;
}

.polite-pop__modal-close > img {
  width: 18px;
  height: 18px;
}

.polite-pop__modal-text {

}

.polite-pop__modal-text ul, .polite-pop__modal-text ol, .polite-pop__modal-text p {
  margin-bottom: 1em;
}

.polite-pop__modal-text ul, .polite-pop__modal-text ol {
  margin-left: 1.5em;
}

.polite-pop__modal-text li {
  margin-bottom: .25rem;
}

.polite-pop__modal-form {
  padding-top: .25rem;
}

.polite-pop__modal-inputs {
  display: flex;
  margin-bottom: 1.5rem;
}

.polite-pop__modal-input-container {
  position: relative;
}

.polite-pop__modal-input-container--name {
  width: calc(40% - 7px);
  margin-right: 14px;
}

.polite-pop__modal-input-container--email {
  width: calc(60% - 7px);
}

.polite-pop__modal-input {
  width: 100%;
  padding: 16px 0px 17px 15px;
  font-size: 17px;
  color: #111827;
  border: none;
  border-radius: 8px;
  text-shadow: none;
  box-shadow: 0 2px 3px rgba(5, 21, 66, .6);
}

.polite-pop__modal-input:not(:placeholder-shown) {
  padding: 24px 0px 9px 15px;
}

.polite-pop__modal-input:not(:placeholder-shown) + .polite-pop__modal-input-label {
  pointer-events: none;
  opacity: .65;
  transform: translate(0, -55%);
}

.polite-pop__modal-input-label {
  position: absolute;
  left: 15px;
  top: 16px;
  opacity: 0;
  font-size: 14px;
  font-weight: 400;
  transition: transform 200ms;
  cursor: text;
  color: #000;
  text-shadow: none;
}

.polite-pop__modal-input-label::after {
  content: ":";
}

.polite-pop__modal-button-container {

}

.polite-pop__modal .polite-pop__modal-button {
  width: 100%;
  height: 58px;
  line-height: 58px;
  font-weight: bold;
  background-color: #EB3D93;
  background: linear-gradient(180deg, #F261A9 0%, #EB3D93 15.55%, #EB3D93 100%);
  text-shadow: 0 1px 2px rgba(156, 21, 88, .75);
  box-shadow: 0px 2px 3px rgba(5, 21, 66, 0.5);
  border-radius: 9999px;
}

.polite-pop__modal .polite-pop__modal-button:hover {
  background-color: #F2499C;
  background: linear-gradient(180deg, #F768AF 0%, #F2499C 15.55%, #F2499C 100%);
}

.polite-pop__modal[aria-hidden="false"] .polite-pop__modal-overlay {
  animation: modalFadeIn .2s cubic-bezier(0.0, 0.0, 0.2, 1);
}

.polite-pop__modal[aria-hidden="false"] .polite-pop__modal-container {
  animation: modalSlideIn .2s cubic-bezier(0, 0, .2, 1);
}

.micromodal .polite-pop__modal-container,
.micromodal .polite-pop__modal-overlay {
  will-change: transform;
}

@keyframes modalFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes modalSlideIn {
  from { transform: translateY(15%); }
  to { transform: translateY(0); }
}`;var X=`.polite-pop__pop {
  position: fixed;
  left: 0;
  width: 360px;
  transform: translateX(-380px);
  z-index: 1000;
  font-size: 18px;
  will-change: transform, opacity;
}

.polite-pop__pop--main {
  bottom: 128px;
}

.polite-pop__pop-hedgie-row {
  position: relative;
  height: 72px;
}

.polite-pop__pop--exit-intent .polite-pop__pop-hedgie-row {
  transform: translate(0px, 60px);
}

.polite-pop__pop-hedgie {
  position: absolute;
  bottom: 9px;
  right: 10px;
  width: 64px;
  height: 64px;
  will-change: transform, opacity;
}

.polite-pop__pop-hedgie--i-be-rolling {
  transform: rotate(180deg);
}

.polite-pop__pop-hedgie--hey-whats-that {
  opacity: 0;
  right: 0px;
}

.polite-pop__pop-hedgie--hi-there-waving-up {
  opacity: 0;
}

.polite-pop__pop-hedgie--hi-there-waving-down {
  opacity: 0;
}

/* -- exit intent -- */

.polite-pop__pop-hedgie--plz-wait {
  width: 80px;
  height: 121px;
  transform: rotate(25deg);
  transform-origin: 42.77% 59.21%;
}

.polite-pop__pop-hedgie--got-bored {
  opacity: 0;
  width: 152.09px;
  height: 121px;
}


.polite-pop__pop-bubble {
  padding: 1.5rem 1.75rem 1.25rem 1.75rem;
  background-color: #fff;
  border-radius: 20px;
  /* https://shadows.brumm.af/ */
  box-shadow:
    0px 0px 0.8px rgba(0, 0, 0, 0.02),
    0px 0px 2px rgba(0, 0, 0, 0.028),
    0px 0px 3.8px rgba(0, 0, 0, 0.035),
    0px 0px 6.7px rgba(0, 0, 0, 0.042),
    0px 0px 12.5px rgba(0, 0, 0, 0.05),
    0px 0px 30px rgba(0, 0, 0, 0.07);

}

.polite-pop__pop-bubble-text {
  margin-bottom: 1rem;
}

.polite-pop__pop-bubble-buttons {
  margin-left: -1rem;
}

.polite-pop__pop .polite-pop__pop-bubble-button {
  display: inline-block;
  padding: 14px 17px;
  border-radius: 6px;
  font-weight: bold;
  font-size: 16px;
}

.polite-pop__pop .polite-pop__pop-bubble-button--sure {
  margin-right: .5rem;
  color: #2563eb;
}

.polite-pop__pop .polite-pop__pop-bubble-button--sure:hover {
  background-color: #eff6ff;
}

.polite-pop__pop .polite-pop__pop-bubble-button--nope {
  
}

.polite-pop__pop .polite-pop__pop-bubble-button--nope:hover {
  background-color: #f3f4f6;
}

.polite-pop__pop--exit-intent {
  top: 128px;
}

/* right main popover */

.polite-pop__pop--right {
  left: auto;
  right: 0;
  transform: translateX(380px);
}

.polite-pop__pop--right .polite-pop__pop-hedgie {
  right: auto;
  left: 4px;
}

.polite-pop__pop--right .polite-pop__pop-hedgie--i-be-rolling {
  transform: rotate(-180deg);
}

.polite-pop__pop--right .polite-pop__pop-hedgie--hey-whats-that {
  opacity: 0;
  right: auto;
  left: 0px;
}

/* right exit intent popover */

.polite-pop__pop--right .polite-pop__pop-hedgie--plz-wait {
  width: 80px;
  height: 121px;
  transform: rotate(-25deg);
  transform-origin: 57.23% 59.21%;
}

/* -- animations -- */

.animate.polite-pop__pop {
  animation-name: slideIn;
  animation-duration: 1.3s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate .polite-pop__pop-hedgie--i-be-rolling {
  animation-name: rotate;
  animation-duration: 1.3s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate .polite-pop__pop-hedgie--hey-whats-that {
  animation-name: look;
  animation-delay: 1.299s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate .polite-pop__pop-hedgie--hi-there-waving-up {
  animation-name: wave1;
  animation-delay: 2.0499s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
}

.animate .polite-pop__pop-hedgie--hi-there-waving-down {
  animation-name: wave2;
  animation-delay: 2.0499s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
}

/* -- main: right side -- */

.animate.polite-pop__pop--right {
  animation-name: slideInReverse;
  animation-duration: 1.3s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--right .polite-pop__pop-hedgie--i-be-rolling {
  animation-name: rotateReverse;
  animation-duration: 1.3s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--right .polite-pop__pop-hedgie--hey-whats-that {
  animation-name: look;
  animation-delay: 1.299s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--right .polite-pop__pop-hedgie--hi-there-waving-up {
  animation-name: wave1;
  animation-delay: 2.0499s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
}

.animate.polite-pop__pop--right .polite-pop__pop-hedgie--hi-there-waving-down {
  animation-name: wave2;
  animation-delay: 2.0499s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
}

/* -- exit intent -- */

.animate.polite-pop__pop--exit-intent {
  animation-duration: 1.3s;
  animation-timing-function: cubic-bezier(0.445, 0.130, 0.560, 0.845);
}

.animate.polite-pop__pop--right.polite-pop__pop--exit-intent {
  animation-name: slideInReverse;
  animation-duration: 1.3s;
  animation-timing-function: cubic-bezier(0.445, 0.130, 0.560, 0.845);
  animation-fill-mode: forwards;
}

/* 1.3 seconds for initial jump and land animation, then additional 5 seconds of rest, then disappears */
.animate.polite-pop__pop--exit-intent .polite-pop__pop-hedgie--plz-wait {
  animation-name: rotatingJump;
  animation-duration: 10s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--exit-intent.polite-pop__pop--right .polite-pop__pop-hedgie--plz-wait {
  animation-name: rotatingJumpReverse;
  animation-duration: 10s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--exit-intent .polite-pop__pop-hedgie-row {
  animation-name: upAndDown;
  animation-duration: 10s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--exit-intent .polite-pop__pop-hedgie--got-bored {
  animation-name: gotBored;
  animation-duration: 10s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

/*

  ANIMATION SUMMARY

  transform only
    slideIn
    slideInReverse
    upAndDown

  opacity only
    look
    wave1
    wave2
    gotBored

  transform and opacity
    rotate
    rotateReverse
    rotatingJump
    rotatingJumpReverse

*/

@keyframes slideIn {
  0% {
    transform: translate(-380px);
  }

  100% {
    transform: translate(20px);
  }
}

@keyframes rotate {
  0% {
    transform: rotate(180deg);
  }

  99.99% {
    opacity: 1;
  }

  100% {
    transform: rotate(1060deg);
    opacity: 0;
  }
}

@keyframes look {
  0% {
    opacity: 1;
  }

  99.99% {
    opacity: 1;
  }

  100% {
    opacity: 0;
  }
}

@keyframes wave1 {
  0% {
    opacity: 1;
  }

  50% {
    opacity: 1;
  }

  50.99% {
    opacity: 0;
  }

  100% {
    opacity: 0;
  }
}

@keyframes wave2 {
  0% {
    opacity: 0;
  }

  50% {
    opacity: 0;
  }

  50.99% {
    opacity: 1;
  }

  100% {
    opacity: 1;
  }
}


/* -- reverse for right side -- */

@keyframes slideInReverse {
  0% {
    transform: translate(380px);
  }

  100% {
    transform: translate(-20px);
  }
}

@keyframes rotateReverse {
  0% {
    transform: rotate(-180deg);
  }

  99.99% {
    opacity: 1;
  }

  100% {
    transform: rotate(-1060deg);
    opacity: 0;
  }
}

/* -- exit intent -- */

@keyframes rotatingJump {
  0% {
    transform: rotate(25deg);
  }

  8% {
    transform: rotate(60deg);
  }

  9% {
    transform: rotate(85deg);
  }

  10.5% {
    transform: rotate(180deg);
  }

  13% {
    transform: rotate(360deg);
  }

  79.99% {
    opacity: 1;
  }

  80% {
    opacity: 0;
  }

  100% {
    transform: rotate(360deg);
    opacity: 0;
  }
}

@keyframes rotatingJumpReverse {
  0% {
    transform: rotate(-25deg);
  }

  8% {
    transform: rotate(-60deg);
  }

  9% {
    transform: rotate(-85deg);
  }

  10.5% {
    transform: rotate(-180deg);
  }

  13% {
    transform: rotate(-360deg);
  }

  79.99% {
    opacity: 1;
  }

  80% {
    opacity: 0;
  }

  100% {
    transform: rotate(-360deg);
    opacity: 0;
  }
}

@keyframes upAndDown {
  0% {
    transform: translate(0px, 60px);
  }

  8.5% {
    transform: translate(0px, -85px);
  }

  13% {
    transform: translate(0px, 0px);
  }

  62.99% {
    transform: translate(0px, 0px);
  }

  63% {
    transform: translate(0px, 0px);
  }

  100% {
    transform: translate(0px, 0px);
  }
}

@keyframes gotBored {
  0% {
    opacity: 0;
  }

  79.99% {
    opacity: 0;
  }

  80% {
    opacity: 1;
  }

  100% {
    opacity: 1;
  }
}`;function L(e){console.log(888),document.readyState!=="loading"?e():(window.addEventListener("DOMContentLoaded",e),window.removeEventListener("DOMContentLoaded",e))}u();u();function h(e){let o=e.querySelector(".circular-progress__circle-svg"),i=e.querySelector(".circular-progress__progress-bar"),n=e.querySelector(".circular-progress__success"),t=e.querySelector(".circular-progress__text-container"),r=e.querySelector(".circular-progress__text-inner"),a=251.3274;function p(l=0,c){c=typeof c>"u"?l:c;let d=a/100,w=a-l*d;l!==100&&(i.style.strokeDashoffset=w,r.innerText=c,e.classList.contains("circular-progress__circle--complete")&&(t.style.display="",n.style.display="none",e.classList.remove("circular-progress__circle--complete"))),l===100&&(i.style.strokeDashoffset=0,t.style.display="none",n.style.display="",e.classList.add("circular-progress__circle--complete"))}return p}var Q=(u(),Fe(G)),Z=document.querySelector(".polite-pop__pop--main"),ee=document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");function oe(){Q.wasMainPopPopped=!0,Z.classList.add("animate"),g(),_(),b()}function I(){Z.classList.remove("animate"),g(),_(),b()}function te(){Q.wasExitIntentPopPopped=!0,ee.classList.add("animate"),g(),_(),b()}function C(){ee.classList.remove("animate"),g(),_(),b()}function ie(){g(),document.querySelector(".circular-progress__exit-intent-note").style.display="block"}function _(){document.querySelector(".circular-progress__exit-intent-note").style.display="none"}function b(){document.querySelector(".circular-progress__pop-disabled-note").style.display="block"}function g(){document.querySelector(".circular-progress__pop-description-note").style.display="none"}function ne(e){function o(i){let n=i.clientY<20,t=i.relatedTarget===null,r=i.target.nodeName.toLowerCase()!=="select"&&i.target.nodeName.toLowerCase()!=="input";n&&t&&r&&e&&e()}document.addEventListener("mouseout",o)}function f({totalActiveSecondsOnPage:e,scrollPercentage:o}){e?Ae(e):o&&qe(o)}var re=15,Te=h(document.querySelector(".circular-progress__circle--timing")),x=0;function Ae(e=0){x=Math.min(1,e/re)*100;let o=Math.round(Math.max(0,re-e));Te(x,o),x===100&&(s.timingRequirementMet=!0),pe()}var Ze=h(document.querySelector(".circular-progress__circle--scroll"));function qe(e=0){e===100?s.scrollRequirementMet=!0:s.scrollRequirementMet=!1,pe()}var ae=!1;ne(function(){s.wasMainPopPopped||s.wasExitIntentPopPopped||ae&&te()});function pe(){s.wasMainPopPopped||s.wasExitIntentPopPopped||(s.scrollRequirementMet&&s.timingRequirementMet?oe():x>66&&(ae=!0,ie()))}function F(){let e=!0,o=new Date().getTime(),i=0,n=setInterval(function(){e?(o&&(i+=(new Date().getTime()-o)/1e3,f({totalActiveSecondsOnPage:i})),o=new Date().getTime()):o=null,s.scrollRequirementMet&&s.timingRequirementMet&&clearInterval(n)},200);function t(){let p,l;typeof document.hidden<"u"?(p="hidden",l="visibilitychange"):typeof document.msHidden<"u"?(p="msHidden",l="msvisibilitychange"):typeof document.webkitHidden<"u"&&(p="webkitHidden",l="webkitvisibilitychange"),document.addEventListener(l,function(c){document[p]?e=!1:e=!0})}t(),window.addEventListener("focus",function(){e=!0}),window.addEventListener("blur",function(){e=!1});function r(p){e=!0}let a=throttle(r,1e3,{trailing:!1});document.addEventListener("pointermove",a()),document.addEventListener("pointerdown",a()),document.addEventListener("pointerup",a()),document.addEventListener("keydown",a()),document.addEventListener("keyup",a()),window.addEventListener("scroll",a())}function le(e,o){for(var i=0;i<o.length;i++){var n=o[i];n.enumerable=n.enumerable||!1,n.configurable=!0,"value"in n&&(n.writable=!0),Object.defineProperty(e,n.key,n)}}function v(e){return function(o){if(Array.isArray(o))return T(o)}(e)||function(o){if(typeof Symbol<"u"&&Symbol.iterator in Object(o))return Array.from(o)}(e)||function(o,i){if(!!o){if(typeof o=="string")return T(o,i);var n=Object.prototype.toString.call(o).slice(8,-1);if(n==="Object"&&o.constructor&&(n=o.constructor.name),n==="Map"||n==="Set")return Array.from(o);if(n==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n))return T(o,i)}}(e)||function(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}()}function T(e,o){(o==null||o>e.length)&&(o=e.length);for(var i=0,n=new Array(o);i<o;i++)n[i]=e[i];return n}var se,A,m,q,ce,de=(se=["a[href]","area[href]",'input:not([disabled]):not([type="hidden"]):not([aria-hidden])',"select:not([disabled]):not([aria-hidden])","textarea:not([disabled]):not([aria-hidden])","button:not([disabled]):not([aria-hidden])","iframe","object","embed","[contenteditable]",'[tabindex]:not([tabindex^="-"])'],A=function(){function e(t){var r=t.targetModal,a=t.triggers,p=a===void 0?[]:a,l=t.onShow,c=l===void 0?function(){}:l,d=t.onClose,w=d===void 0?function(){}:d,B=t.openTrigger,fe=B===void 0?"data-micromodal-trigger":B,O=t.closeTrigger,he=O===void 0?"data-micromodal-close":O,H=t.openClass,_e=H===void 0?"is-open":H,j=t.disableScroll,be=j!==void 0&&j,Y=t.disableFocus,xe=Y!==void 0&&Y,J=t.awaitCloseAnimation,ve=J!==void 0&&J,K=t.awaitOpenAnimation,ye=K!==void 0&&K,W=t.debugMode,we=W!==void 0&&W;(function(ke,Ee){if(!(ke instanceof Ee))throw new TypeError("Cannot call a class as a function")})(this,e),this.modal=document.getElementById(r),this.config={debugMode:we,disableScroll:be,openTrigger:fe,closeTrigger:he,openClass:_e,onShow:c,onClose:w,awaitCloseAnimation:ve,awaitOpenAnimation:ye,disableFocus:xe},p.length>0&&this.registerTriggers.apply(this,v(p)),this.onClick=this.onClick.bind(this),this.onKeydown=this.onKeydown.bind(this)}var o,i,n;return o=e,(i=[{key:"registerTriggers",value:function(){for(var t=this,r=arguments.length,a=new Array(r),p=0;p<r;p++)a[p]=arguments[p];a.filter(Boolean).forEach(function(l){l.addEventListener("click",function(c){return t.showModal(c)})})}},{key:"showModal",value:function(){var t=this,r=arguments.length>0&&arguments[0]!==void 0?arguments[0]:null;if(this.activeElement=document.activeElement,this.modal.setAttribute("aria-hidden","false"),this.modal.classList.add(this.config.openClass),this.scrollBehaviour("disable"),this.addEventListeners(),this.config.awaitOpenAnimation){var a=function p(){t.modal.removeEventListener("animationend",p,!1),t.setFocusToFirstNode()};this.modal.addEventListener("animationend",a,!1)}else this.setFocusToFirstNode();this.config.onShow(this.modal,this.activeElement,r)}},{key:"closeModal",value:function(){var t=arguments.length>0&&arguments[0]!==void 0?arguments[0]:null,r=this.modal;if(this.modal.setAttribute("aria-hidden","true"),this.removeEventListeners(),this.scrollBehaviour("enable"),this.activeElement&&this.activeElement.focus&&this.activeElement.focus(),this.config.onClose(this.modal,this.activeElement,t),this.config.awaitCloseAnimation){var a=this.config.openClass;this.modal.addEventListener("animationend",function p(){r.classList.remove(a),r.removeEventListener("animationend",p,!1)},!1)}else r.classList.remove(this.config.openClass)}},{key:"closeModalById",value:function(t){this.modal=document.getElementById(t),this.modal&&this.closeModal()}},{key:"scrollBehaviour",value:function(t){if(this.config.disableScroll){var r=document.querySelector("body");switch(t){case"enable":Object.assign(r.style,{overflow:""});break;case"disable":Object.assign(r.style,{overflow:"hidden"})}}}},{key:"addEventListeners",value:function(){this.modal.addEventListener("touchstart",this.onClick),this.modal.addEventListener("click",this.onClick),document.addEventListener("keydown",this.onKeydown)}},{key:"removeEventListeners",value:function(){this.modal.removeEventListener("touchstart",this.onClick),this.modal.removeEventListener("click",this.onClick),document.removeEventListener("keydown",this.onKeydown)}},{key:"onClick",value:function(t){(t.target.hasAttribute(this.config.closeTrigger)||t.target.parentNode.hasAttribute(this.config.closeTrigger))&&(t.preventDefault(),t.stopPropagation(),this.closeModal(t))}},{key:"onKeydown",value:function(t){t.keyCode===27&&this.closeModal(t),t.keyCode===9&&this.retainFocus(t)}},{key:"getFocusableNodes",value:function(){var t=this.modal.querySelectorAll(se);return Array.apply(void 0,v(t))}},{key:"setFocusToFirstNode",value:function(){var t=this;if(!this.config.disableFocus){var r=this.getFocusableNodes();if(r.length!==0){var a=r.filter(function(p){return!p.hasAttribute(t.config.closeTrigger)});a.length>0&&a[0].focus(),a.length===0&&r[0].focus()}}}},{key:"retainFocus",value:function(t){var r=this.getFocusableNodes();if(r.length!==0)if(r=r.filter(function(p){return p.offsetParent!==null}),this.modal.contains(document.activeElement)){var a=r.indexOf(document.activeElement);t.shiftKey&&a===0&&(r[r.length-1].focus(),t.preventDefault()),!t.shiftKey&&r.length>0&&a===r.length-1&&(r[0].focus(),t.preventDefault())}else r[0].focus()}}])&&le(o.prototype,i),n&&le(o,n),e}(),m=null,q=function(e){if(!document.getElementById(e))return console.warn("MicroModal: \u2757Seems like you have missed %c'".concat(e,"'"),"background-color: #f8f9fa;color: #50596c;font-weight: bold;","ID somewhere in your code. Refer example below to resolve it."),console.warn("%cExample:","background-color: #f8f9fa;color: #50596c;font-weight: bold;",'<div class="modal" id="'.concat(e,'"></div>')),!1},ce=function(e,o){if(function(n){n.length<=0&&(console.warn("MicroModal: \u2757Please specify at least one %c'micromodal-trigger'","background-color: #f8f9fa;color: #50596c;font-weight: bold;","data attribute."),console.warn("%cExample:","background-color: #f8f9fa;color: #50596c;font-weight: bold;",'<a href="#" data-micromodal-trigger="my-modal"></a>'))}(e),!o)return!0;for(var i in o)q(i);return!0},{init:function(e){var o=Object.assign({},{openTrigger:"data-micromodal-trigger"},e),i=v(document.querySelectorAll("[".concat(o.openTrigger,"]"))),n=function(a,p){var l=[];return a.forEach(function(c){var d=c.attributes[p].value;l[d]===void 0&&(l[d]=[]),l[d].push(c)}),l}(i,o.openTrigger);if(o.debugMode!==!0||ce(i,n)!==!1)for(var t in n){var r=n[t];o.targetModal=t,o.triggers=v(r),m=new A(o)}},show:function(e,o){var i=o||{};i.targetModal=e,i.debugMode===!0&&q(e)===!1||(m&&m.removeEventListeners(),(m=new A(i)).showModal())},close:function(e){e?m.closeModalById(e):m.closeModal()}});typeof window<"u"&&(window.MicroModal=de);var y=de;function D(){let e={disableScroll:!0,onShow:o=>{let i=o.querySelector(".polite-pop__modal-container"),n=o.querySelectorAll(".polite-pop__modal-hedgie");i.scrollHeight>i.clientHeight?[].forEach.call(n,t=>t.style.display="none"):[].forEach.call(n,t=>t.style.display="block")}};[].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--sure"),function(o){o.addEventListener("click",function(i){y.show("polite-modal",e),I(),C()})}),[].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--nope"),function(o){o.addEventListener("click",function(i){I(),C()})})}u();function z(){function e(){let i=window.scrollY,n=document.body.offsetHeight,t=window.innerHeight,r=n-i-t,a=i/(i+r),p=Math.round(a*100);return isNaN(p)?100:p}let o=throttle(function(){let i=Math.min(100,Math.round(e()/60*100));f({scrollPercentage:i}),s.scrollRequirementMet&&s.timingRequirementMet&&window.removeEventListener("scroll",o)},50);window.addEventListener("scroll",o),o()}var N=!1;function me(e,o){if(!N){N=!0;var i='<div class="crostini crostini--show"><div class="crostini__desc"><div class="crostini__desc-inner">'+e+'</div></div><div class="crostini__close-icon"></div></div>',n=document.createElement("div");n.innerHTML=i;var t=n.firstChild;if(o&&(o.type==="error"&&t.classList.add("crostini--error"),o.slideInFromTop&&t.classList.add("crostini--top"),o.backgroundColor&&(t.style.backgroundColor=o.backgroundColor),o.textColor&&(t.style.color=o.textColor),o.customCss)){var r=t.getAttribute("style")||"";t.setAttribute("style",r+o.customCss)}t.addEventListener("animationend",ge),document.body.appendChild(t)}}function ue(){var e=document.querySelector(".crostini");e&&(e.parentElement.removeChild(e),e.removeEventListener("animationend",ge)),N=!1}function ge(e){e.animationName!=="crostiniFadeout"&&e.animationName!=="crostiniFadeoutBottom"||ue()}document.querySelector(".crostini-styles")||document.body.insertAdjacentHTML("beforeend",`
<style class="crostini-styles">
.crostini, .crostini * {
  box-sizing: border-box;
}

.crostini {
  position: fixed;
  z-index: 1;
  left: 0;
  right:0;
  bottom: 30px;
  visibility: hidden;
  display: flex;
  height: 50px;
  margin: auto;
  max-width: 50px;
  background-color: #222;
  color: #fff;
  text-align: center;
  border-radius: 2px;
  font-size: 18px;
  font-weight: 500;
  white-space: nowrap;
  line-height: 1;
}

.crostini--top {
  top: 30px;
  bottom: auto;
}

.crostini.crostini--show.crostini--top {
  visibility: visible;
  animation: crostiniFadeinTop 0.5s, crostiniExpand 0.5s 0.5s, crostiniStay 5s 1s, crostiniShrink 0.5s 6s, crostiniFadeoutBottom 0.5s 6.5s;
}

.crostini .crostini__close-icon {
  position: relative;
  width: 50px;
  height: 100%;
  margin-left: auto;
  cursor: pointer;
  border-left: 1px solid rgba(255,255,255,.18);
  animation: crostiniSimpleFadein 1s, crostiniSimpleFadeout 1.5s 5.5s;
}

.crostini .crostini__close-icon:hover {
  background-color: rgba(255,255,255,.15);
}

.crostini .crostini__close-icon:before {
  position: absolute;
  content: '';
  top: 50%;
  left: 50%;
  width: 26px;
  height: 2px;
  margin: -1px 0 0 -13px;
  transform: rotate(-45deg);
  background-color: rgba(255,255,255,.85);
}

.crostini .crostini__close-icon:after {
  position: absolute;
  content: '';
  top: 50%;
  left: 50%;
  width: 26px;
  height: 2px;
  margin: -1px 0 0 -13px;
  transform: rotate(45deg);
  background-color: rgba(255,255,255,.85);
}

.crostini .crostini__close-icon:hover:before, .crostini .crostini__close-icon:hover:after {
  background-color: #fff;
}

.crostini .crostini__desc {
  display: flex;
  align-items: center;
  max-width: calc(100% - 50px);
  overflow: hidden;
  white-space: nowrap;
  padding: 0px 16px;
  animation: crostiniSimpleFadein 1s;
}

.crostini .crostini__desc-inner {
  position: relative;
  top: -1px;
}

.crostini.crostini--show {
  visibility: visible;
  animation: crostiniFadein 0.5s, crostiniExpand 0.5s 0.5s, crostiniStay 5s 1s, crostiniShrink 0.5s 6s, crostiniFadeout 0.5s 6.5s;
}

/* ERROR STYLES */

.crostini.crostini--error {
  background-color: #c41f33;
}

.crostini.crostini--error .crostini__close-icon:hover:before, .crostini.crostini--error .crostini__close-icon:hover:after {
  opacity: 1;
}

@keyframes crostiniSimpleFadein {
  0% {opacity: 0;}
  90% {opacity: 0;}
  100% {opacity: 1;}
}

@keyframes crostiniSimpleFadeout {
  0% {opacity: 1;}
  70% {opacity: 0;}
  100% {opacity: 0;}
}

@keyframes crostiniFadein {
  from {bottom: 0; opacity: 0;}
  to {bottom: 30px; opacity: 1;}
}

@keyframes crostiniFadeinTop {
  from {top: 0; opacity: 0;}
  to {top: 30px; opacity: 1;}
}

@keyframes crostiniExpand {
  from {min-width: 50px}
  to {min-width: 360px}
}

@keyframes crostiniStay {
  from {min-width: 360px}
  to {min-width: 360px}
}

@keyframes crostiniShrink {
  from {min-width: 360px;} 
  to {min-width: 50px;}
}

@keyframes crostiniFadeout {
  from {bottom: 30px; opacity: 1;}
  to {bottom: 60px; opacity: 0;}
}

@keyframes crostiniFadeoutBottom {
  from {top: 30px; opacity: 1;}
  to {top: 60px; opacity: 0;}
}
</style>
`),document.body.addEventListener("click",function(e){e.target.closest(".crostini__close-icon")&&ue()});function R(){document.querySelector(".polite-pop__modal-form").addEventListener("submit",function(e){e.preventDefault(),y.close("polite-modal"),me("Successfully signed up! \u{1F389}",{slideInFromTop:!0,backgroundColor:"#4f46e5",textColor:"#fff",customCss:"border: 3px solid #fff; border-radius: 8px;"})})}window.PolitePop=function(e){let o={};if(Object.assign(o,{showDemoStats:!1,animal:"hedgehog",politePopEnabled:!0,politePopHtml:"Hey, I've been cooking up something cool. Want to get a peek?",politePopYesText:"Yeah sure!",politePopNoText:"No thanks",politePopPosition:"left",politePopScrollPercentage:50,politePopTimeInSeconds:10,exitIntentPopEnabled:!0,exitIntentPopHtml:"Want to hear about the next awesome thing I\u2019m working on?",exitIntentPopYesText:"Yeah sure!",exitIntentPopNoText:"No thanks",exitIntentPopPosition:"right",exitIntentPopScrollPercentage:0,exitIntentPopTimeInSeconds:10,modalHtml:"<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you\u2019ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<i>!</i> \u{1F92A}</p>",modalSubscribeButtonText:"Subscribe",daysToWaitBeforeDisplayingAgain:3},e),window.matchMedia("(max-width: 1000px)").matches)return;let n="<style class='polite-pop-css'>"+$+U+V+X+"</style>",t=E(o.politePopScrollPercentage,o.politePopTimeInSeconds)+P(o.modalHtml)+S(o.exitIntentPopHtml)+M(o.politePopHtml);L(()=>{console.log(123),document.body.insertAdjacentHTML("beforeend",n+t),F(),D(),z(),R()})};})();
