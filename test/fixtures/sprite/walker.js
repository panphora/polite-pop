import { spriteCharacter } from '../../../src/characters/sprite.js';
import sheet from './walker.json' with { type: 'json' };

export const parts = { enter: [0, 20], idle: [20, 22], rest: [22, 31] };

export default spriteCharacter({ id: 'walker', name: 'Walker', sheet: { ...sheet, parts }, atlas: new URL('./walker.webp', import.meta.url).href });
