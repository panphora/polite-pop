import { spriteCharacter } from '../../../src/characters/sprite.js';
import sheet from './walker.sheet.json' with { type: 'json' };
import motion from './walker.motion.json' with { type: 'json' };

export default spriteCharacter({ sheet, motion, atlas: new URL('./walker.webp', import.meta.url).href });
