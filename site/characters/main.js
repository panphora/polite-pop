import { startGallery } from './gallery.js';

const ids = [...document.querySelectorAll('.character[data-id]')].map(el => el.dataset.id);
const characters = await Promise.all(ids.map(async id => (await import(`../../src/characters/${id}.js`)).default));
startGallery(window, { characters });
