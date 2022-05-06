export default `.circular-progress {
  position: fixed;
  z-index: 10;
  top: 1rem;
  left: 1rem;
  max-width: 284px;
}

.circular-progress__main-container {
  height: 234px;
  margin-bottom: .75rem;
  padding: 1rem;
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

.circular-progress__heading {
  margin-bottom: .75rem;
  padding: .75rem 1.35rem .5rem;
  font-size: 19px;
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

.circular-progress__heading img {
  max-width: 100%;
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

.circular-progress__pop-description-note,
.circular-progress__pop-exit-description-note,
.circular-progress__exit-intent-note,
.circular-progress__pop-disabled-note,
.circular-progress__pop-popped-note {
  display: none;
  margin-bottom: .75rem;
  padding: .75rem 1rem;
  font-size: 19px;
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

.circular-progress__pop-description-note, .circular-progress__pop-exit-description-note {
  display: block;
}

.circular-progress__pop-description-note-heading,
.circular-progress__pop-exit-description-note-heading,
.circular-progress__exit-intent-note-heading,
.circular-progress__pop-disabled-note-heading,
.circular-progress__pop-popped-note-heading {
  position: relative;
  top: -1px;
  font-weight: bold; 
  font-size: 15px; 
  color: #ff4ecf; /* purplish pink */
}

.circular-progress__pop-disabled-note-heading,
.circular-progress__pop-popped-note-heading {
  color: #7CED41; /* green */
}

.circular-progress__exit-intent-note-heading {
  color: #fcd34d;
}

.circular-progress__mini-text {
  padding: 1px 3px 2px;
  background-color: #314670; 
  font-size: 15px;
  font-weight: bold;
  border-radius: 3px;
}

/* --- */

.circular-progress button {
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

.circular-progress button::-moz-focus-inner {
  border: 0;
  padding: 0;
}

.circular-progress .reset-demo-button {
  position: relative;
  display: inline-block;
  margin-top: 10px;
  margin-bottom: 4px;
  padding: 5px 12px 7px 28px;
  line-height: 1;
  font-size: 15px;
  font-weight: bold;
  color: #fff;
  background-color: #1a73e8;
  background: linear-gradient(180deg, #2e81ed, #0c66dc);
  box-shadow: 1px 1px 3px rgb(0 0 0 / 40%);
  border-radius: 5px;
}

.circular-progress .reset-demo-button:hover {
  background-color: #185abc;
  background: linear-gradient(180deg, #1353B1, #0C48A0);
}

.circular-progress .reset-demo-button svg {
  position: absolute;
  top: 3px;
  left: 6px;
}`;
























