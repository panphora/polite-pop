const VERSION = '2.0.0';

export const RELEASE = {
  version: VERSION,
  folder: `/polite-pop-v${VERSION}/`,
  pinned: `https://cdn.politepop.com/polite-pop-v${VERSION}/`,
  latest: `https://cdn.politepop.com/v${VERSION.split('.')[0]}/`,
};

const HOSTED = /(^|\.)politepop\.com$|\.hyperclay\.com$/;

export const libraryFolder = win => (HOSTED.test(win.location.hostname) ? RELEASE.pinned : RELEASE.folder);

export function setupUrls(win, host = null) {
  const rawLibrary = host?.library || libraryFolder(win);
  let library = rawLibrary.endsWith('/') ? rawLibrary : `${rawLibrary}/`;
  if (host?.library) {
    try {
      const parsed = new URL(library, win.location.href);
      if (parsed.origin === win.location.origin) library = parsed.pathname;
    } catch {}
  }
  const preview = host?.preview || '/setup/preview.html';
  const links = (host?.links || '').replace(/\/+$/, '');
  return { library, preview, links };
}
