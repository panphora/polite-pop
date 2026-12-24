import { spriteCharacter } from './sprite.js';
import sheet from './hedgehog.sheet.json' with { type: 'json' };
import motion from './hedgehog.motion.json' with { type: 'json' };
import video from './hedgehog.video.json' with { type: 'json' };

export default spriteCharacter({ sheet, motion, atlas: new URL('./hedgehog.avif', import.meta.url).href, video, videoUrl: new URL('./hedgehog.avc', import.meta.url).href });
