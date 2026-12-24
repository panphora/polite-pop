import { spriteCharacter } from './sprite.js';
import sheet from './robin.sheet.json' with { type: 'json' };
import motion from './robin.motion.json' with { type: 'json' };
import video from './robin.video.json' with { type: 'json' };

export default spriteCharacter({ sheet, motion, atlas: new URL('./robin.avif', import.meta.url).href, video, videoUrl: new URL('./robin.avc', import.meta.url).href });
