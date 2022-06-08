export default function getSeenRecentlyInfo ({daysToWaitBeforeDisplayingAgain}) {
  let wasSeenRecently = false;
  let timeBeforeCanAppearAgainMs = undefined;
  let hoursBeforeCanAppearAgain = undefined;
  let daysBeforeCanAppearAgain = undefined;

  let politePopLastSeenString = localStorage.getItem("POLITE_POP_LAST_SEEN_DATE");
  if (politePopLastSeenString) {
    let politePopLastSeenMs = parseInt(politePopLastSeenString);
    let dayMs = 86400000;
    let daysToWaitMs = dayMs * daysToWaitBeforeDisplayingAgain;
    let timeSinceLastSeenMs = Date.now() - politePopLastSeenMs;

    // is time between now and when Polite Pop was last seen within `daysToWaitBeforeDisplayingAgain`?
    wasSeenRecently = timeSinceLastSeenMs < daysToWaitMs;
    if (wasSeenRecently) {
      timeBeforeCanAppearAgainMs = daysToWaitMs - timeSinceLastSeenMs;
      hoursBeforeCanAppearAgain = Math.ceil(timeBeforeCanAppearAgainMs / 3600000);
      daysBeforeCanAppearAgain = Math.ceil(hoursBeforeCanAppearAgain / 24);
    }
  }

  return {
    wasSeenRecently,
    timeBeforeCanAppearAgainMs,
    hoursBeforeCanAppearAgain,
    daysBeforeCanAppearAgain
  };
}