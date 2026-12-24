const VERSION = '2.0.0';

export const RELEASE = {
  version: VERSION,
  folder: `/polite-pop-v${VERSION}/`,
  pinned: `https://cdn.politepop.com/polite-pop-v${VERSION}/`,
  latest: `https://cdn.politepop.com/v${VERSION.split('.')[0]}/`,
};

const HOSTED = /(^|\.)politepop\.com$|\.hyperclay\.com$/;

export const libraryFolder = win => (HOSTED.test(win.location.hostname) ? RELEASE.pinned : RELEASE.folder);
