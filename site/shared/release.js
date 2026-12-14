const VERSION = '2.0.0';

export const RELEASE = {
  version: VERSION,
  folder: `/polite-pop-v${VERSION}/`,
  pinned: `https://cdn.politepop.com/polite-pop-v${VERSION}/`,
  latest: `https://cdn.politepop.com/v${VERSION.split('.')[0]}/`,
};

export const bundleFor = character => (!character || ['wave', 'none'].includes(character) ? 'polite-pop.min.js' : `polite-pop.${character}.min.js`);
