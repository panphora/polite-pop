export const RELEASE = {
  version: '2.0.0',
  folder: '/dist/v2/',
  pinned: 'https://cdn.politepop.com/polite-pop-v2.0.0/',
  latest: 'https://cdn.politepop.com/v2/',
};

export const bundleFor = character => (!character || ['wave', 'none'].includes(character) ? 'polite-pop.min.js' : `polite-pop.${character}.min.js`);
