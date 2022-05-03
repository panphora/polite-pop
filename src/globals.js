export default {
  scrollRequirementMet: false,
  timingRequirementMet: false,
  timingPercentageProgress: 0,
  timingRequirementForExitIntentMet:  false,
  intervalTimer: null,
  getCurrentScrollPercentageThrottled: null,

  wasMainPopPopped: false,
  wasExitIntentPopPopped: false,

  isMobile: window.matchMedia('(max-width: 1000px)').matches
};