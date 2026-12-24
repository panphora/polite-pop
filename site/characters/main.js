import { startGallery, characterIds } from './gallery.js';
import { loadCharacter } from '../../src/index.js';
import wave from '../../src/characters/wave.js';
import { libraryFolder } from '../shared/release.js';

const base = new URL(libraryFolder(window), window.location.href).href;
const integrity = await fetch(`${base}integrity.json`).then(answer => answer.json());
const animals = await Promise.all(characterIds(integrity).map(id => loadCharacter(window, base, id, { [id]: integrity[`characters/${id}.min.js`] })));
startGallery(window, { characters: [...animals, wave] });
