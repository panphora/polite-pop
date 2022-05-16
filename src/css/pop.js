export default `.polite-pop__pop {
  position: fixed;
  left: 0;
  width: 360px;
  transform: translateX(-380px);
  z-index: 1000;
  color: #111827;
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
  bottom: 2px;
  right: 10px;
  width: 64px;
  height: 64px;
  will-change: transform, opacity;
}

.polite-pop__pop--exit-intent .polite-pop__pop-hedgie {
  bottom: 4px;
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
  padding: 1.5rem 1.75rem .85rem 1.75rem;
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

.polite-pop__pop-bubble-text p + p {
  margin-top: .75em;
}

.polite-pop__pop-bubble-buttons {
  margin-left: -1rem;
}

.polite-pop__pop .polite-pop__pop-bubble-button {
  display: inline-block;
  padding: 14px 17px;
  border-radius: 16px;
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
}`;







