// Voix flamande enregistrée (Seed, voix « femme de Gand » choisie par Karim le 15/12) pour les phrases néerlandaises des Escales.
// Une phrase néerlandaise entre « » dans une question est lue par ce fichier, jamais par la voix française de l'appareil.
import { playFile } from './papa.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import LIGNES from './nlvoix_data.js';
const norm = (t) => t.trim().replace(/\s+/g, ' ');
const MAP = new Map(LIGNES.map((t, i) => [norm(t), i]));
/** Indice de la phrase enregistrée contenue dans le texte (entre « »), ou -1. */
export function nlId(text) {
  if (MAP.has(norm(String(text)))) return MAP.get(norm(String(text)));
  for (const m of String(text).matchAll(/«\s*([^»]+?)\s*»/g)) { const k = norm(m[1]); if (MAP.has(k)) return MAP.get(k); }
  return -1;
}
export function playNL(i) { Voice.stop(); try { speechSynthesis.cancel(); } catch (e) { /* */ } if (Sfx.soundOn()) playFile(`assets/voice/nl/vl/v${i}.ogg`); }
/** Lit le texte : en flamand enregistré s'il contient une phrase connue, sinon avec la voix habituelle. */
export function dire(text) { const i = nlId(text); if (i >= 0) { setTimeout(() => playNL(i), 200); return true; } Voice.speak(text); return false; }
