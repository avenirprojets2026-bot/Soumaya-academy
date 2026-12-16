// Scènes du « Londres invisible » (14e monde). Décors réalistes. Le salon change selon l'heure réelle (jour / soir).
const W = { x0: 0.08, x1: 0.92, y0: 0.76, y1: 0.97, yh: 0.62, fx0: 0.25, fx1: 0.75 };
const base = (id, title, img, tint, extra = {}) => ({ id, title, img: `assets/londres/${img}.webp`, ar: 2688 / 1520, tint, walk: W, start: { x: 0.5, y: 0.9 }, mimiBase: 0.12, heroH: 0.36, ...extra });
const P = (id, label, icon, x, y, panel, o = {}) => ({ id, label, icon, x, y, stand: { x: Math.min(0.9, Math.max(0.1, x)), y: 0.86 }, act: { type: 'panel', panel }, ...o });
const G = (id, label, icon, x, y, scene, o = {}) => ({ id, label, icon, x, y, stand: { x: Math.min(0.9, Math.max(0.1, x)), y: 0.86 }, act: { type: 'go', scene }, ...o });
const SEC = (id, label, icon, x, y, k) => P(id, label, icon, x, y, 'ldn-secret-' + k, { cls: 'hs-secret' });
const RET = G('ldn-ret', 'Retour au salon londonien', '🛋️', 0.5, 0.94, 'ldn-salon');
const FILM = (r) => P(`ldn-${r}-film`, 'Le film de la salle', '🎬', 0.25, 0.08, `ldn-${r}-film`);
const salle = (r, pos) => [FILM(r), P(`ldn-${r}-mots`, 'Les mots', '🗣️', ...pos[0], `ldn-${r}-mots`), P(`ldn-${r}-ecoute`, 'Écoute et trouve', '🎧', ...pos[1], `ldn-${r}-ecoute`),
  P(`ldn-${r}-dial`, 'Dialogue', '💬', ...pos[2], `ldn-${r}-dialogue`), P(`ldn-${r}-cle`, 'Mission : la clé d’or', '🗝️', ...pos[3], `ldn-${r}-mission`, { cls: 'hs-actu' })];
const nuit = () => { const hr = new Date().getHours(); return hr >= 18 || hr < 7; };

const JOUR = [
  P('ldn-cabine', 'La cabine rouge : allô ?', '📞', 0.69, 0.17, 'ldn-cabine-intro', { cls: 'hs-actu' }),
  G('ldn-livre', 'Le livre doré', '📚', 0.92, 0.13, 'ldn-ecole'),
  G('ldn-horloge', 'La grande horloge', '🕰️', 0.06, 0.2, 'ldn-bigben'),
  G('ldn-theiere', 'La théière', '🫖', 0.955, 0.43, 'ldn-the'),
  G('ldn-fenetre', 'La fenêtre', '🪟', 0.5, 0.3, 'ldn-bus'),
  G('ldn-coussin', 'Le coussin britannique', '🛋️', 0.86, 0.36, 'ldn-dressing'),
  P('ldn-corgi', 'Le petit corgi', '🐶', 0.71, 0.6, 'ldn-secret-corgi'),
  SEC('ldn-s-vase', 'Le vase de roses', '🌹', 0.14, 0.42, 'vase'),
  SEC('ldn-s-tiroir', 'Le dernier tiroir', '🗄️', 0.7, 0.46, 'tiroir'),
  SEC('ldn-s-tableau', 'Le tableau de Londres', '🖼️', 0.22, 0.1, 'tableau'),
  SEC('ldn-s-canape', 'Sous le canapé', '🐾', 0.86, 0.62, 'canape'),
  SEC('ldn-s-tasses', 'Les tasses', '☕', 0.86, 0.5, 'tasses'),
  SEC('ldn-s-pendule', 'La petite pendule', '⏲️', 0.27, 0.27, 'horloge'),
  SEC('ldn-s-casque', 'Le tiroir de la bibliothèque', '🎧', 0.8, 0.27, 'casque'),
  P('ldn-heure', 'L’heure de Londres', '⏰', 0.42, 0.06, 'ldn-heure'),
  P('ldn-pass', 'Mon passeport et mon dictionnaire', '🛂', 0.13, 0.62, 'ldn-pass'),
  G('ldn-sortie', 'Retour à la Maison de l’Anglais', '🇬🇧', 0.5, 0.94, 'anglais'),
];
const SOIR = [
  P('ldn-cabine', 'La cabine rouge : allô ?', '📞', 0.82, 0.15, 'ldn-cabine-intro', { cls: 'hs-actu' }),
  G('ldn-livre', 'Le livre doré', '📚', 0.29, 0.25, 'ldn-ecole'),
  G('ldn-horloge', 'Big Ben illuminé', '🕰️', 0.69, 0.17, 'ldn-bigben'),
  G('ldn-theiere', 'La théière', '🫖', 0.54, 0.49, 'ldn-the'),
  G('ldn-fenetre', 'La fenêtre et les feux d’artifice', '🪟', 0.5, 0.17, 'ldn-bus'),
  G('ldn-coussin', 'Le coussin britannique', '🛋️', 0.6, 0.37, 'ldn-dressing'),
  P('ldn-corgi', 'Le petit corgi', '🐶', 0.67, 0.58, 'ldn-secret-corgi'),
  SEC('ldn-s-vase', 'Le vase de roses', '🌹', 0.46, 0.41, 'vase'),
  SEC('ldn-s-tiroir', 'Le dernier tiroir', '🗄️', 0.25, 0.46, 'tiroir'),
  SEC('ldn-s-tableau', 'Le tableau de Londres', '🖼️', 0.91, 0.2, 'tableau'),
  SEC('ldn-s-canape', 'Sous le canapé', '🐾', 0.4, 0.56, 'canape'),
  SEC('ldn-s-tasses', 'La porte secrète du soir ✨', '✨', 0.95, 0.32, 'tasses'),
  SEC('ldn-s-pendule', 'Le sablier', '⏳', 0.33, 0.33, 'horloge'),
  SEC('ldn-s-casque', 'L’astrolabe et le tiroir', '🎧', 0.12, 0.2, 'casque'),
  P('ldn-heure', 'L’heure de Londres', '⏰', 0.85, 0.44, 'ldn-heure'),
  P('ldn-pass', 'Mon passeport et mon dictionnaire', '🛂', 0.08, 0.62, 'ldn-pass'),
  G('ldn-sortie', 'Retour à la Maison de l’Anglais', '🇬🇧', 0.5, 0.94, 'anglais'),
];

export const LONDRES = {
  'ldn-salon': { id: 'ldn-salon', title: 'Le Londres invisible : le salon', ar: 2688 / 1520, tint: '#ffd9a0', walk: W, start: { x: 0.5, y: 0.9 }, mimiBase: 0.12, heroH: 0.36,
    get img() { return nuit() ? 'assets/londres/salon_nuit.webp' : 'assets/londres/salon.webp'; }, get hotspots() { return nuit() ? SOIR : JOUR; } },
  'ldn-bus': base('ldn-bus', 'Le bus rouge volant', 'bus', '#ffb4a0', { hotspots: [...salle('bus', [[0.5, 0.15], [0.1, 0.3], [0.63, 0.38], [0.9, 0.3]]), RET] }),
  'ldn-bigben': base('ldn-bigben', 'L’intérieur de Big Ben', 'bigben', '#ffe2a8', { hotspots: [...salle('bigben', [[0.12, 0.22], [0.35, 0.35], [0.66, 0.3], [0.66, 0.6]]), P('ldn-ouvre', 'Big Ben s’ouvre en deux (7 clés)', '👑', 0.9, 0.5, 'ldn-palais', { cls: 'hs-actu' }), RET] }),
  'ldn-the': base('ldn-the', 'Le salon de thé de Hajar', 'the', '#ffd6e8', { hotspots: [...salle('the', [[0.73, 0.22], [0.12, 0.45], [0.5, 0.5], [0.88, 0.62]]), RET] }),
  'ldn-dressing': base('ldn-dressing', 'Le dressing londonien', 'dressing', '#ffe7f3', { hotspots: [...salle('dressing', [[0.12, 0.55], [0.43, 0.55], [0.5, 0.2], [0.94, 0.5]]), P('ldn-miroir', 'Le miroir magique : habille-moi !', '🪞', 0.8, 0.45, 'ldn-dressing-habille', { cls: 'hs-actu' }), RET] }),
  'ldn-jardin': base('ldn-jardin', 'Le jardin secret du palais', 'jardin', '#d8ffd0', { hotspots: [...salle('jardin', [[0.6, 0.62], [0.17, 0.62], [0.37, 0.3], [0.8, 0.45]]), RET] }),
  'ldn-ecole': base('ldn-ecole', 'L’école britannique', 'ecole', '#e2f0ff', { hotspots: [...salle('ecole', [[0.07, 0.33], [0.3, 0.22], [0.62, 0.17], [0.45, 0.36]]), RET] }),
  'ldn-gym': base('ldn-gym', 'La salle de gymnastique anglaise', 'gym', '#d9ecff', { hotspots: [FILM('gym'), P('ldn-simon', 'Simon says', '🎯', 0.42, 0.47, 'ldn-gym-simon', { cls: 'hs-actu' }), P('ldn-consignes', 'Les consignes', '💪', 0.22, 0.27, 'ldn-gym-consignes'), RET] }),
  'ldn-labo': base('ldn-labo', 'Le laboratoire de prononciation', 'labo', '#ffe9c7', { hotspots: [FILM('labo'), P('ldn-casque', 'Le casque doré : prononcer', '🎧', 0.36, 0.42, 'ldn-labo-labo', { cls: 'hs-actu' }), P('ldn-dico', 'Mon dictionnaire illustré', '📖', 0.9, 0.3, 'ldn-labo-dico'), RET] }),
  'ldn-palais': base('ldn-palais', 'The Royal Sky Palace', 'palais', '#e6e0ff', { hotspots: [P('ldn-diplome', 'Le palais : diplôme et lettre de Papa', '👑', 0.5, 0.35, 'ldn-palais', { cls: 'hs-actu' }), P('ldn-pass2', 'Mon passeport', '🛂', 0.85, 0.65, 'ldn-pass'), RET] }),
};
