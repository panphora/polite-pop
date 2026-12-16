import { startGallery } from './gallery.js';
import { loadCharacter } from '../../src/index.js';
import { RELEASE } from '../shared/release.js';

const base = new URL(RELEASE.folder, window.location.href).href;
const integrity = await fetch(`${base}integrity.json`).then(answer => answer.json());
const ids = [...document.querySelectorAll('.character[data-id]')].map(el => el.dataset.id);
const characters = await Promise.all(ids.map(id => loadCharacter(window, base, id, { [id]: integrity[`characters/${id}.min.js`] })));
startGallery(window, { characters });
