import { character } from '../../../src/characters/rig.js';

export default character({
  id: 'dot',
  name: 'Dot',
  seat: 'beside',
  box: { width: 20, height: 20, ground: 20 },
  draw: (f, colors) => `<circle cx="10" cy="${(12 + 3 * f.rest).toFixed(1)}" r="7" fill="${colors.text}"/>`,
});
