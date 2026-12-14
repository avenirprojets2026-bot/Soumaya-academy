// Scènes des « Escales de Soumaya », pages 3 et 4 du carnet (chapitres 16 à 25, scènes 65 à 104) + l'atlas de l'exploratrice.
const W = { x0: 0.08, x1: 0.92, y0: 0.76, y1: 0.97, yh: 0.6, fx0: 0.25, fx1: 0.75 };
const base = (id, title, img, tint, extra = {}) => ({ id, title, img: `assets/escales/${img}.webp`, ar: 2688 / 1520, tint, walk: W, start: { x: 0.5, y: 0.9 }, mimiBase: 0.12, heroH: 0.38, ...extra });
const P = (id, label, icon, x, y, panel, o = {}) => ({ id, label, icon, x, y, stand: { x: Math.min(0.9, Math.max(0.1, x)), y: 0.86 }, act: { type: 'panel', panel }, ...o });
const G = (id, label, icon, x, y, scene, o = {}) => ({ id, label, icon, x, y, stand: { x: Math.min(0.9, Math.max(0.1, x)), y: 0.86 }, act: { type: 'go', scene }, ...o });
const R3 = G('es-ret', 'Retour au carnet (page 3)', '📖', 0.5, 0.94, 'carnet3');
const R4 = G('es-ret', 'Retour au carnet (page 4)', '📖', 0.5, 0.94, 'carnet4');
const ATLAS = (x, y) => P('es-atlas', 'L’atlas de l’exploratrice', '🗺️', x, y, 'escales3-atlas', { cls: 'hs-actu' });
const Q = (lieu, tab) => 'escales3-' + lieu + '-' + tab;

/** Scènes sans annonce vocale enregistrée (pas de fichier room_<id>.ogg pour l'instant). */
export const SANS_VOIX = new Set(['carnet3', 'carnet4', 'es-sakura', 'es-equestre', 'es-patisserie', 'es-arts', 'es-meteo', 'es-animaux', 'es-civil', 'es-sagesse', 'es-ville', 'es-legende']);

export const ESCALES3 = {
  carnet3: {
    id: 'carnet3', title: 'Les Escales de Soumaya — page 3', img: 'assets/escales/carte3.webp', ar: 2688 / 1520, actor: false, labelAlways: true, fit: 'contain', minH: 0.78, tint: '#ffe7c2',
    hotspots: [
      G('c3-sakura', 'Le village japonais de Sakura', '🌸', 0.22, 0.2, 'es-sakura'),
      G('c3-patisserie', 'La pâtisserie de Soumaya', '🧁', 0.47, 0.5, 'es-patisserie'),
      G('c3-arts', 'L’académie des arts et du design', '🎨', 0.78, 0.2, 'es-arts'),
      G('c3-equestre', 'Le domaine équestre', '🐎', 0.15, 0.7, 'es-equestre'),
      G('c3-meteo', 'La station météorologique', '🌦️', 0.8, 0.62, 'es-meteo'),
      ATLAS(0.93, 0.42),
      G('c3-page2', '⬅ Page 2', '📖', 0.07, 0.93, 'carnet2'),
      G('c3-page4', 'Tourner la page ➜', '📖', 0.95, 0.93, 'carnet4'),
    ],
  },
  carnet4: {
    id: 'carnet4', title: 'Les Escales de Soumaya — page 4', img: 'assets/escales/carte4.webp', ar: 2688 / 1520, actor: false, labelAlways: true, fit: 'contain', minH: 0.78, tint: '#ffe7c2',
    hotspots: [
      G('c4-animaux', 'L’expédition du monde animal', '🦁', 0.2, 0.13, 'es-animaux'),
      G('c4-civil', 'Les grandes civilisations', '🏛️', 0.2, 0.45, 'es-civil'),
      G('c4-sagesse', 'Le jardin de la sagesse', '🌙', 0.5, 0.45, 'es-sagesse'),
      G('c4-ville', 'Soumaya construit sa ville', '🏙️', 0.76, 0.13, 'es-ville'),
      G('c4-legende', 'Les quatre mondes légendaires', '🌌', 0.8, 0.55, 'es-legende'),
      ATLAS(0.84, 0.84),
      G('c4-page3', '⬅ Page 3', '📖', 0.07, 0.93, 'carnet3'),
      G('c4-chateau', 'Les mondes du château', '🏰', 0.3, 0.93, 'map'),
    ],
  },
  'es-sakura': base('es-sakura', 'Le village japonais de Sakura', 'sakura', '#ffd9ea', { hotspots: [
    P('sk-ecole', 'L’école japonaise', '🏫', 0.2, 0.45, Q('sakura', 'ecole')),
    P('sk-distrib', 'Les distributeurs de fournitures', '🎰', 0.48, 0.42, Q('sakura', 'distrib')),
    P('sk-resto', 'Le restaurant miniature', '🍣', 0.85, 0.42, Q('sakura', 'resto')),
    P('sk-origami', 'Le jardin des origamis', '🦢', 0.66, 0.62, Q('sakura', 'origami')),
    R3] }),
  'es-equestre': base('es-equestre', 'Le domaine équestre', 'equestre', '#ffe6c9', { hotspots: [
    P('eq-cheval', 'Mon premier cheval', '🐴', 0.25, 0.38, Q('equestre', 'cheval')),
    P('eq-balade', 'La promenade dans la forêt', '🌲', 0.73, 0.33, Q('equestre', 'balade')),
    P('eq-veto', 'La vétérinaire du domaine', '🩺', 0.92, 0.5, Q('equestre', 'veto')),
    P('eq-concours', 'Le grand concours équestre', '🏆', 0.53, 0.5, Q('equestre', 'concours')),
    R3] }),
  'es-patisserie': base('es-patisserie', 'La pâtisserie de Soumaya', 'patisserie', '#ffd6e3', { hotspots: [
    P('pa-macarons', 'La boutique des macarons', '🍬', 0.14, 0.45, Q('patisserie', 'macarons')),
    P('pa-gateau', 'Le gâteau d’anniversaire de Hajar', '🎂', 0.33, 0.33, Q('patisserie', 'gateau')),
    P('pa-chocolat', 'La fabrique de chocolat belge', '🍫', 0.88, 0.3, Q('patisserie', 'chocolat')),
    P('pa-cafe', 'Le café suspendu dans les nuages', '🎈', 0.6, 0.2, Q('patisserie', 'cafe')),
    R3] }),
  'es-arts': base('es-arts', 'L’académie des arts et du design', 'arts', '#ffe0ec', { hotspots: [
    P('ar-archi', 'L’atelier d’architecture intérieure', '📐', 0.47, 0.58, Q('arts', 'archi')),
    P('ar-poupees', 'La maison de poupées', '🏠', 0.68, 0.3, Q('arts', 'poupees')),
    P('ar-musee', 'Le musée des tableaux vivants', '🖼️', 0.35, 0.3, Q('arts', 'musee')),
    P('ar-cartable', 'Le studio des cartables', '🎒', 0.1, 0.3, Q('arts', 'cartable')),
    R3] }),
  'es-meteo': base('es-meteo', 'La station météorologique', 'meteo', '#d4ecff', { hotspots: [
    P('me-labo', 'Le laboratoire du climat', '🌡️', 0.07, 0.5, Q('meteo', 'labo')),
    P('me-presente', 'Soumaya présente la météo', '📺', 0.5, 0.25, Q('meteo', 'presente')),
    P('me-ballon', 'La montgolfière des quatre saisons', '🎈', 0.84, 0.14, Q('meteo', 'saisons')),
    P('me-portes', 'La chambre des phénomènes naturels', '🌈', 0.5, 0.6, Q('meteo', 'phenomenes')),
    R3] }),
  'es-animaux': base('es-animaux', 'L’expédition autour du monde animal', 'animaux', '#e5f3cf', { hotspots: [
    P('an-safari', 'Le safari photographique', '📸', 0.17, 0.6, Q('animaux', 'safari')),
    P('an-bebes', 'Le sanctuaire des bébés animaux', '🐘', 0.47, 0.6, Q('animaux', 'bebes')),
    P('an-cabane', 'La cabane dans la jungle', '🔭', 0.7, 0.15, Q('animaux', 'cabane')),
    P('an-muezza', 'Le royaume secret de Muezza', '🐱', 0.9, 0.5, Q('animaux', 'muezza'), { cls: 'hs-secret' }),
    R4] }),
  'es-civil': base('es-civil', 'Les grandes civilisations', 'civil', '#ffe9c4', { hotspots: [
    P('cv-egypte', 'L’école de l’Égypte antique', '📜', 0.1, 0.4, Q('civil', 'egypte')),
    P('cv-rome', 'Une journée dans une ville romaine', '🏛️', 0.38, 0.35, Q('civil', 'rome')),
    P('cv-chateau', 'Le château médiéval', '🏰', 0.6, 0.35, Q('civil', 'chateau')),
    P('cv-sciences', 'L’âge d’or des sciences', '🔭', 0.87, 0.5, Q('civil', 'sciences')),
    R4] }),
  'es-sagesse': base('es-sagesse', 'Le jardin de la sagesse', 'sagesse', '#dff0ea', { hotspots: [
    P('sg-biblio', 'La bibliothèque de lumière', '📖', 0.22, 0.45, Q('sagesse', 'coran')),
    P('sg-jardin', 'Le jardin des bonnes actions', '🌷', 0.88, 0.6, Q('sagesse', 'actions')),
    P('sg-ramadan', 'Le calendrier du Ramadan', '🏮', 0.8, 0.25, Q('sagesse', 'ramadan')),
    P('sg-globe', 'La grande carte des voyages historiques', '🌍', 0.6, 0.55, Q('sagesse', 'globe')),
    R4] }),
  'es-ville': base('es-ville', 'Soumaya construit sa propre ville', 'ville', '#ffe2ea', { hotspots: [
    P('vi-mairie', 'La mairie de Soumaya', '🏛️', 0.48, 0.4, Q('ville', 'mairie')),
    P('vi-ecole', 'Mon école idéale', '🏫', 0.2, 0.3, Q('ville', 'ecole')),
    P('vi-banque', 'La banque des petits projets', '💳', 0.86, 0.48, Q('ville', 'banque')),
    P('vi-parc', 'Le grand parc d’attractions', '🎡', 0.8, 0.18, Q('ville', 'parc')),
    R4] }),
  'es-legende': base('es-legende', 'Les quatre mondes légendaires', 'legende', '#e6dcff', { hotspots: [
    P('lg-cristal', 'La cité sous-marine de cristal', '🫧', 0.36, 0.33, Q('legende', 'cristal')),
    P('lg-fourn', 'La ville des fournitures', '✏️', 0.15, 0.55, Q('legende', 'fournitures')),
    P('lg-portes', 'Le palais des portes infinies', '🚪', 0.62, 0.33, Q('legende', 'portes')),
    P('lg-miroirs', 'La rencontre avec Soumaya du futur', '🪞', 0.88, 0.3, Q('legende', 'futur')),
    P('lg-zip', 'La fermeture éclair du ciel', '🤐', 0.6, 0.1, Q('legende', 'zip'), { cls: 'hs-secret' }),
    R4] }),
};
