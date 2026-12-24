import { spriteCharacter } from './sprite.js';
import sheet from './wave.sheet.json' with { type: 'json' };
import motion from './wave.motion.json' with { type: 'json' };
import video from './wave.video.json' with { type: 'json' };

export default spriteCharacter({ sheet, motion, atlas: new URL('./wave.avif', import.meta.url).href, video, videoUrl: new URL('./wave.avc', import.meta.url).href });
