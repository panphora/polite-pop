import { spriteCharacter } from './sprite.js';
import sheet from './slug.sheet.json' with { type: 'json' };
import motion from './slug.motion.json' with { type: 'json' };
import video from './slug.video.json' with { type: 'json' };

export default spriteCharacter({ sheet, motion, atlas: new URL('./slug.avif', import.meta.url).href, video, videoUrl: new URL('./slug.avc', import.meta.url).href });
