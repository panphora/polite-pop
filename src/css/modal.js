export default `.polite-pop__modal, .polite-pop__modal * {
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
  z-index: 9999;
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

.polite-pop__modal .polite-pop__modal-close::before, .polite-pop__modal .polite-pop__modal-close::after {
  position: absolute;
  height: 55%;
  width: 3px;
  background-color: #1b2644;
  content: "";
  transform: rotate(-45deg);
  border-radius: 1px;
}

.polite-pop__modal .polite-pop__modal-close::after {
  transform: rotate(45deg);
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
}

.polite-pop__modal-form-submission-note {
  background-color: #fcd34d;
  color: #552409;
  text-shadow: none;
  border: 2px solid #4e4013;
  margin-top: 18px;
  border-radius: 12px;
  padding: 6px 8px;
  font-size: 17px;
  text-align: center;
}`;















