// L'album photo de Hajar : « Hajar, l'histoire de ma vie » (photos et vidéos de famille, logos floutés, métadonnées retirées).
// Photos : assets/album/*.jpg ; vidéos : assets/album/v_*.webm. Règles : pas de photo d'adulte femme, pas de bain/maillot.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as Voice from './voice.js';
import { asset } from './asset.js';

const P = (f, c) => ['p', f, c], V = (f, c) => ['v', f, c];
const CHAPITRES = [
  ['👶', 'Bébé Hajar', 'Je suis née en 2019. Toute petite, je souriais déjà à tout le monde !', [
    P('s_p25', 'Avec Papa et Soumaya (octobre 2019)'), P('h19_caftans', 'En caftan avec Soumaya (août 2019)'), P('h19_doudou', 'Mon doudou tout doux (août 2019)'),
    P('h19_papa_porte', 'Dans les bras de Papa (août 2019)'), P('h19_pull_jaune', 'Mon pull jaune (août 2019)'), P('h19_pull_jaune2', 'Je tire la langue !'),
    P('h19_rayee', 'Ma robe rayée (juillet 2019)'), P('h19_baleine', 'Mon bavoir baleine (octobre 2019)'), P('h19_chaisehaute', 'Dans ma chaise haute (octobre 2019)'),
    P('h19_bandeau', 'Mon bandeau à fleur (octobre 2019)'), P('s_hajar_automne', 'Promenade d’automne (novembre 2019)'), P('h19_carton', 'Le chariot avec Soumaya (novembre 2019)'),
    P('h19_stickers', 'Les autocollants (novembre 2019)'), P('h19_tapis', 'Sur mon tapis (décembre 2019)'),
    V('v_siege', 'Dans mon siège, toute petite (juillet 2019)'), V('v_papa_canape', 'Sur le canapé avec Papa et Soumaya (août 2019)'), V('v_papa_port', 'Au port avec Papa (septembre 2019)')]],
  ['👴', 'Avec Grand-père', 'Grand-père me prend dans ses bras et me fait rire.', [
    P('h19_grandpere_djellaba', 'Dans les bras de Grand-père'), P('h19_grandpere', 'Grand-père et moi (août 2019)'), P('h19_papa_grandpere', 'Avec Papa et Grand-père (août 2019)'),
    P('h19_grandpere_sept', 'Avec Grand-père et Soumaya (septembre 2019)'), P('s_grandpere_hajar', 'Grand-père et bébé Hajar'), P('s_grandpere_2', 'Avec Grand-père et Soumaya'),
    P('h25_grandpere', 'Chez Grand-père avec Soumaya et Zakaria (décembre 2025)')]],
  ['🧸', 'Mes premiers pas', '2020 : je grandis, je découvre, je fais des grimaces…', [
    P('h20_selfie_papa', 'Un gros câlin avec Papa et Soumaya (janvier 2020)'), P('s_2020_selfie1', 'Avec Papa et Soumaya'), P('s_2020_selfie2', 'Un câlin à trois'),
    P('h20_elephant', 'Le grand éléphant (janvier 2020)'), P('h20_sorciere', 'Mon pyjama de petite sorcière (février 2020)'), P('s_hajar_sorciere', 'Avec Soumaya'),
    P('h20_jean', 'Ma chemise en jean (février 2020)'), P('h20_chaise_coeurs', 'Mon pyjama à cœurs (février 2020)'), P('h20_stickers', 'J’aime les autocollants (mars 2020)'),
    P('s_hajar_petitspapas', 'Avec Soumaya… et plein de petits Papas ! (avril 2020)'), P('h20_turban', 'Mon joli turban blanc (avril 2020)'),
    V('v_banane', 'Avec Soumaya et sa banane (janvier 2020)')]],
  ['👭', 'Avec Soumaya et Zakaria', 'Ma grande sœur et mon petit frère : mes meilleurs amis !', [
    P('s_p31', 'Avec ma grande sœur'), P('s_p32', 'Soumaya et moi'), P('s_trois_2024', 'Nous trois (mai 2024)'), P('s_hajar_foot', 'Foot au jardin (mai 2024)'),
    P('h24_eid_tshirt', 'Nos t-shirts de l’Aïd'), P('h24_robes_blanches', 'Toutes belles en blanc (octobre 2024)'), P('h24_fete_voiture', 'La fête et la belle voiture ancienne (octobre 2024)'),
    P('h24_avion', 'Devant l’avion ! (octobre 2024)'), P('h24_sport_doudou', 'À la salle de sport avec Soumaya (décembre 2024)'), P('s_ski_hajar', 'Au ski avec Soumaya'),
    P('h25_ski_soumaya', 'Au ski avec Soumaya (février 2025)'), P('h25_sucettes', 'Les grosses sucettes avec Zakaria (mars 2025)'), P('h25_trois_chambre', 'Nous trois (novembre 2025)'),
    P('h25_barbe_papa_trois', 'Barbe à papa à la foire'), P('h26_oursons', 'Deux petits oursons (janvier 2026)'), P('h26_pyramide_ski', 'La pyramide du ski (janvier 2026)'),
    P('h26_ski_calin', 'Un câlin sur les pistes (janvier 2026)'), P('h26_deguisements', 'Le jour des déguisements (février 2026)'), P('h26_granites', 'Les granités (avril 2026)'),
    P('h26_lunettes', 'Lunettes de star avec Soumaya (avril 2026)'), P('h26_foulards', 'En foulard avec Soumaya (juillet 2026)'), P('h26_zakaria', 'Avec Zakaria (octobre 2026)'),
    V('v_bras_de_fer', 'Bras de fer avec Soumaya (juin 2025)'), V('v_rouleaux', 'Les gros rouleaux de mousse (février 2026)')]],
  ['🧔', 'Avec Papa', 'Les selfies, les fêtes, les câlins… et les bisous de Papa.', [
    P('h24_papa_caftans', 'En caftan avec Papa et Soumaya (août 2024)'), P('s_papa_hajar_2024', 'Selfie avec Papa (août 2024)'), P('h24_aid_papa', 'L’Aïd avec Papa (2024)'),
    P('s_aid_2024', 'L’Aïd avec Papa, Soumaya et Zakaria (juin 2024)'), P('h24_papa_nuit', 'Le soir avec Papa et Zakaria (octobre 2024)'), P('s_trois_2025', 'Le Nouvel An (janvier 2025)'),
    P('s_ski_papa_2025', 'Au ski avec Papa (février 2025)'), P('h25_appel_video', 'Un appel vidéo avec Papa (septembre 2025)'), P('h25_barbe_papa', 'La foire avec Papa (septembre 2025)'),
    P('h25_papa_selfie', 'Un selfie avec Papa (octobre 2025)'), P('h26_papa_hiver', 'Papa et nous trois en hiver (janvier 2026)'), P('h26_papa_bisou', 'Le bisou de Zakaria à Papa (février 2026)')]],
  ['🌸', 'Je grandis', '2024 : la plage, Marrakech, le scooter rose… et beaucoup de gourmandises !', [
    P('h24_crepes', 'Les crêpes (mai 2024)'), P('h24_tartine', 'Ma grosse tartine (mai 2024)'), P('h24_quiche', 'La quiche (mai 2024)'), P('h24_chocolat', 'Miam, le chocolat ! (mai 2024)'),
    P('h24_bottes', 'Mes bottes lilas (mai 2024)'), P('h24_aid_violet', 'L’Aïd en violet'), P('h24_lecture', 'Je lis (2024)'), P('s_trois_ete2024', 'Au bord de la mer (août 2024)'),
    P('h24_glace_plage', 'Une glace à la plage (août 2024)'), P('s_glace_2024', 'Glace bleue et gaufre (septembre 2024)'), P('h24_scooter', 'Mon scooter rose (septembre 2024)'),
    P('h24_scooter_fond', 'Vroum !'), P('h24_henne', 'Mon henné (octobre 2024)'), P('h24_marrakech_chapeaux', 'Les chapeaux des porteurs d’eau à Marrakech (octobre 2024)'),
    P('h24_doudou_repas', 'Mon doudou vache (décembre 2024)'), P('h24_ballon', 'Le ballon jaune (décembre 2024)'), P('h24_poteau', 'Au but ! (décembre 2024)')]],
  ['🏫', 'L’école', 'J’apprends, je joue, je lis au micro… et j’ai reçu mon diplôme !', [
    P('h25_diplome', 'Mon diplôme (juin 2025) 🎓'), P('h24_jeu_ecole', 'Un jeu en classe (avril 2024)'), P('h24_escalade', 'L’escalade (mai 2024)'),
    P('h24_anniv_classe', 'Un anniversaire en classe (octobre 2024)'), P('h25_lecture_micro', 'Je lis au micro (juin 2025)')]],
  ['🎉', '2025 et 2026', 'Halloween, Saint-Nicolas, ma dent qui tombe, le musée… que de souvenirs !', [
    P('h25_bonnet', 'Mon bonnet vert (juillet 2025)'), P('h25_cafe', 'Le goûter au café'), P('h25_champignon', 'J’ai trouvé un champignon ! (octobre 2025)'), P('h25_voiture', 'En voiture (octobre 2025)'),
    P('h25_halloween', 'Maquillée en sorcière (octobre 2025)'), P('h25_maquillage', 'Un joli maquillage'), P('h25_dent', 'Ma dent est tombée ! (novembre 2025)'), P('h25_saint_nicolas', 'Saint-Nicolas (décembre 2025)'),
    P('h25_ourson_noel', 'L’ourson lumineux (décembre 2025)'), P('h25_lit_magasin', 'Le grand lit (décembre 2025)'), P('h26_tresses', 'Mes tresses (février 2026)'), P('h26_grimace', 'Grrr ! (février 2026)'),
    P('h26_film_plastique', 'Une momie en plastique ! (février 2026)'), P('h26_lecture_fauteuil', 'Lecture au fauteuil orange (avril 2026)'), P('h26_papillons', 'Des papillons sur les joues (mai 2026)'),
    P('h26_coupe_glacee', 'Une énorme coupe glacée (juillet 2026)'), P('h26_velo', 'Mon vélo (2026)'), P('h26_musee', 'Au musée, avec les ours (novembre 2026)'),
    V('v_centre', 'Je danse (avril 2026)'), V('v_fete', 'À la fête (novembre 2026)')]],
];

export function open() {
  Voice.stop(); let i = 0;
  const page = h('div', { class: 'al-page', 'data-testid': 'al-page' }), nav = h('div', { class: 'actions al-nav' });
  const montre = () => {
    page.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { /* ignoré */ } });
    const [ic, t, txt, med] = CHAPITRES[i];
    page.replaceChildren(h('h3', null, `${ic} ${t}`), h('p', { class: 'al-txt' }, txt),
      h('div', { class: 'al-grid' }, ...med.map(([k, f, c]) => h('figure', { class: 'al-fig' + (k === 'v' ? ' al-vid' : '') },
        k === 'p' ? h('img', { src: asset(`assets/album/${f}.jpg`), alt: c, loading: 'lazy' }) : h('video', { src: asset(`assets/album/${f}.webm`), controls: '', playsinline: '', preload: 'metadata' }),
        h('figcaption', null, c)))));
    page.scrollTop = 0;
    nav.replaceChildren(h('button', { class: 'btn small', type: 'button', 'data-testid': 'al-prec', onclick: () => { if (i > 0) { i--; montre(); } } }, '◀'),
      h('span', { class: 'muted' }, `${i + 1} / ${CHAPITRES.length}`),
      h('button', { class: 'btn small primary', type: 'button', 'data-testid': 'al-suiv', onclick: () => { if (i < CHAPITRES.length - 1) { i++; montre(); } } }, '▶'));
  };
  const sommaire = h('div', { class: 'al-som' }, ...CHAPITRES.map(([ic, t], k) => h('button', { class: 'btn small', type: 'button', onclick: () => { i = k; montre(); } }, `${ic} ${t}`)));
  UI.openDialog(h('div', { class: 'panel al-panel' }, UI.closeButton(), h('h2', null, '📸 Hajar, l’histoire de ma vie'), sommaire, page, nav), { label: 'Mon album photo', onClose: () => page.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { /* ignoré */ } }) });
  montre();
}
