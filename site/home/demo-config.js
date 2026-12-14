export const DEMO = {
  library: '/dist/v2/',
  character: 'wave',
  colors: { ink: '#272C38', paper: '#F6F7F9', card: '#F6F7F9', line: '#B9C2D0', accent: '#007F3D', onAccent: '#F6F7F9', scheme: 'light' },
};

export const bundleFor = character => (['wave', 'none'].includes(character) ? 'polite-pop.min.js' : `polite-pop.${character}.min.js`);
