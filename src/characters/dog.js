import { spriteCharacter } from './sprite.js';
import sheet from './dog.sheet.json' with { type: 'json' };
import motion from './dog.motion.json' with { type: 'json' };
import video from './dog.video.json' with { type: 'json' };

export default spriteCharacter({ sheet, motion, atlas: new URL('./dog.avif', import.meta.url).href, video, videoUrl: new URL('./dog.avc', import.meta.url).href });
