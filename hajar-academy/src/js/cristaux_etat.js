// Les six cristaux du savoir (Galerie royale) : un cristal par monde, gagné quand Hajar a découvert
// au moins 2 scènes secrètes (cinématiques) de ce monde. Les six réunis ouvrent la Grande salle.
import * as S from './save.js';

export const CRISTAUX = [
  { id: 'saphir', nom: 'le Saphir', couleur: '#3d7bff', emoji: '🔵', monde: 'L’école enchantée', qualite: 'le Savoir', cines: ['ecole_dictee', 'ecole_biblio', 'ecole_prof', 'ecole_formes', 'ecole_globe', 'ecole_cata'] },
  { id: 'amethyste', nom: 'l’Améthyste', couleur: '#9b5cff', emoji: '🟣', monde: 'Le Palais des Étoiles', qualite: 'la Curiosité', cines: ['palais_couronnement', 'palais_muezza', 'palais_saisons', 'palais_fontaine', 'palais_papa', 'palais_carrosse'] },
  { id: 'quartz', nom: 'le Quartz rose', couleur: '#ff8fc8', emoji: '🩷', monde: 'Ma chambre', qualite: 'la Bienveillance', cines: ['chambre_coiffeuse', 'chambre_squishy'] },
  { id: 'emeraude', nom: 'l’Émeraude', couleur: '#2fc77a', emoji: '🟢', monde: 'La plage', qualite: 'l’Exploration', cines: ['plage_chateau', 'plage_piscine', 'plage_gaufrerie', 'plage_crabe', 'plage_train'] },
  { id: 'citrine', nom: 'la Citrine', couleur: '#ffad33', emoji: '🟠', monde: 'Le studio de dessin', qualite: 'la Créativité', cines: ['studio_dessin', 'studio_concert', 'studio_dj', 'studio_chorale', 'studio_arabe'] },
  { id: 'rubis', nom: 'le Rubis', couleur: '#ff4a5c', emoji: '🔴', monde: 'La Médina des Mille Lumières', qualite: 'la Culture et les racines', cines: ['medina_tapis', 'medina_princesse', 'medina_magicien', 'medina_famille'] },
];
export const BESOIN = 2;

export const vus = () => { const b = S.get(); b.cinesVus = b.cinesVus || {}; return b.cinesVus; };
export const nbVus = (c) => c.cines.filter((x) => vus()[x]).length;
export const gagne = (c) => nbVus(c) >= Math.min(BESOIN, c.cines.length);
export const complet = () => !!S.get().cristauxForce || CRISTAUX.every(gagne);

// enregistre une cinématique vue ; renvoie le cristal nouvellement gagné (ou null)
export function marquer(file) {
  const n = String(file).split('/').pop().replace(/\.webm$/, '');
  const c = CRISTAUX.find((x) => x.cines.includes(n));
  const avant = c ? gagne(c) : true;
  if (!vus()[n]) { vus()[n] = Date.now(); S.save(); }
  return c && !avant && gagne(c) ? c : null;
}
