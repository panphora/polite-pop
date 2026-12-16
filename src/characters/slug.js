import { spriteCharacter } from './sprite.js';
import sheet from './slug.sheet.json' with { type: 'json' };
import motion from './slug.motion.json' with { type: 'json' };

export default spriteCharacter({ sheet, motion, atlas: new URL('./slug.avif', import.meta.url).href });
