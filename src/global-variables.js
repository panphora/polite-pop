// these are used across Polite Pop
// they can be set/unset from anywhere

let globalVariables = {
  scrollRequirementMet: false,
  timingRequirementMet: false,
  exitIntentScrollRequirementMet: false,
  exitIntentTimingRequirementMet: false,
  wasMainPopPopped: false,
  wasExitIntentPopPopped: false,
  scrollDistanceInPixelsRequirementMet: false,
  isMobile: false,
  validCharacters: ["hedgehog"],
  eventCallbacks: {}
};

export default globalVariables;