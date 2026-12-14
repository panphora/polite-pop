import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { cardsHTML, readCopy } from '../site/characters/gallery.js';
import { STILL_COLORS } from '../src/characters/rig.js';
import { characterIds } from './build.mjs';

const START = '<!-- characters:start -->';
const END = '<!-- characters:end -->';

export async function buildGallery(file = 'characters/index.html', dir = 'src/characters') {
  const modules = await Promise.all(characterIds(dir).map(async id => (await import(pathToFileURL(resolve(dir, `${id}.js`)).href)).default));
  const html = readFileSync(file, 'utf8');
  const i = html.indexOf(START);
  const j = html.indexOf(END);
  if (i < 0 || j < i) throw new Error(`${file} has no ${START} ... ${END} markers`);
  const copy = readCopy(new JSDOM(html).window.document);
  writeFileSync(file, `${html.slice(0, i + START.length)}\n${cardsHTML(modules, STILL_COLORS, copy)}\n${html.slice(j)}`);
  return modules.map(m => m.id);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = await buildGallery(process.argv[2], process.argv[3]);
  console.log(`gallery: ${ids.length} characters (${ids.join(', ') || 'none'})`);
}
