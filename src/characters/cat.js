import { spriteCharacter } from './sprite.js';
import sheet from './cat.sheet.json' with { type: 'json' };
import motion from './cat.motion.json' with { type: 'json' };
import video from './cat.video.json' with { type: 'json' };

export default spriteCharacter({ sheet, motion, atlas: new URL('./cat.avif', import.meta.url).href, video, videoUrl: new URL('./cat.avc', import.meta.url).href });
