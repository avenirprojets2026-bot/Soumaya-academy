// « La Galerie royale — le Palais des rêves de Soumaya » : l'escalier des mille réussites, le palais au-dessus de Marrakech
// (8 pièces à construire), le voyage vers ses racines (7 lieux), Soumaya dans le futur (8 métiers), le ciel d'étoiles
// qui dessine SOUMAYA, la salle des souvenirs, la lettre et le trésor de Papa, et les 10 cachettes de la galerie.
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, nombres, symetrie } from './escales_kit.js';

const A = (f) => asset('assets/galerie/' + f);
const V = (f) => asset('assets/cine/' + f);
const VX = (f) => asset('assets/voice/galerie/' + f);
const G = () => { const b = S.get(); const g = b.galr || (b.galr = {}); g.pieces = g.pieces || []; g.cache = g.cache || []; g.marches = g.marches || {}; g.racines = g.racines || []; g.futur = g.futur || []; return g; };
const save = () => S.save();
const game = () => window.__game;
const go = (scene) => { UI.closeDialog(); setTimeout(() => game() && game().goScene(scene), 80); };
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
const banner = (f, alt) => h('img', { class: 'pa-banner', src: A(f), alt });
let son = null;
const joue = (f) => { try { if (son) Voice.fadeOutEl(son); son = Voice.playUrl(VX(f)); } catch (e) { /* sans son */ } };
const ONE = (titre, fn, sous) => panneau(titre, [['x', titre, (b, t) => fn(b, t)]], { sous, cls: 'pa-panel md-panel gr-panel' });

// ---------- 1. L'escalier des mille réussites ----------
const MARCHES = [
  ['courage', '💎', 'Le courage', (b) => (b.exams || []).length >= 1, 'Tu as osé passer un examen blanc.', 'Passe un examen blanc pour l’allumer.'],
  ['connaissance', '📖', 'La connaissance', (b) => (b.stats && b.stats.correct) >= 100, 'Plus de 100 bonnes réponses !', 'Atteins 100 bonnes réponses.'],
  ['generosite', '❤️', 'La générosité', () => !!G().marches.generosite, 'Tu as écrit un mot gentil pour quelqu’un.', 'Écris un mot gentil pour Hajar ou Zakaria.'],
  ['intelligence', '🧠', 'L’intelligence', () => S.completedLevels() >= 10, 'Plus de 10 niveaux réussis.', 'Réussis 10 niveaux.'],
  ['creativite', '🎨', 'La créativité', (b) => ((b.bibe && b.bibe.hist) || []).length >= 1 || ((b.escales && b.escales.creations) || []).length >= 1, 'Tu as créé une histoire ou une œuvre.', 'Écris une histoire dans la Bibliothèque enchantée.'],
  ['perseverance', '🌱', 'La persévérance', (b) => (b.stats && b.stats.missions) >= 20, 'Plus de 20 missions terminées.', 'Termine 20 missions.'],
  ['entraide', '🤝', 'L’entraide', () => !!G().marches.entraide, 'Tu as donné un conseil pour aider.', 'Donne un conseil à une amie qui a du mal.'],
  ['confiance', '⭐', 'La confiance en soi', (b) => S.totalStars() + (b.bonusStars || 0) >= 300, 'Plus de 300 étoiles gagnées !', 'Gagne 300 étoiles.'],
];
function escalier(body, talk) {
  body.append(banner('gr_escalier.webp', 'L’escalier des médailles'));
  const b = S.get(); const z = h('div', { class: 'gr-marches' }); body.append(z);
  const draw = () => { z.replaceChildren(...MARCHES.map(([k, ic, t, ok, oui, non], i) => { const on = ok(b); return h('div', { class: 'gr-marche' + (on ? ' on' : ''), style: `--i:${i}` }, h('b', null, ic + ' ' + t), h('small', null, on ? '✨ ' + oui : '🔒 ' + non)); }));
    const n = MARCHES.filter((m) => m[3](b)).length; talk(`${n} marche${n > 1 ? 's' : ''} sur 8 brillent déjà. Chaque qualité que tu montres allume une marche.`, false); };
  draw();
  const ecrire = (k, q, place) => { const t = h('textarea', { class: 'bb-txt', rows: 2, placeholder: place, 'data-testid': 'gr-txt-' + k });
    return h('div', { class: 'gr-ecrire' }, h('p', null, q), t, btn('✍️ Allumer la marche', () => { if (t.value.trim().split(/\s+/).length < 4) { talk('Écris au moins une petite phrase.', false); return; } G().marches[k] = t.value.trim(); save(); Sfx.win(); burst(body); draw(); }, 'primary small', 'gr-ok-' + k)); };
  if (!G().marches.generosite) body.append(ecrire('generosite', '❤️ Écris un mot gentil pour Hajar ou Zakaria :', 'Hajar, j’aime quand tu…'));
  if (!G().marches.entraide) body.append(ecrire('entraide', '🤝 Une amie n’arrive pas à faire ses divisions. Quel conseil lui donnes-tu ?', 'Je lui dirais de…'));
  body.append(row(btn('🏰 Monter jusqu’au palais', () => go('gr-palais'), 'primary', 'gr-monter')));
}

// ---------- 2. Le palais au-dessus de Marrakech : 8 pièces ----------
const PIECES = {
  patio: ['🏛️', 'Le patio royal', 'pa_patio.webp', 'Périmètres et mesures'],
  fontaine: ['⛲', 'La fontaine', 'pa_fontaine.webp', 'Capacités et conversions'],
  zellige: ['🔷', 'L’atelier de zellige', 'pa_zellige.webp', 'Symétrie et géométrie'],
  jardin: ['🍊', 'Le jardin des orangers', 'pa_jardin.webp', 'Sciences : les plantes'],
  biblio: ['📚', 'La bibliothèque privée', 'pa_biblio.webp', 'Lecture et rédaction'],
  tresor: ['🪙', 'La salle du trésor', 'pa_tresor.webp', 'Gérer un budget'],
  terrasse: ['🔭', 'La terrasse céleste', 'pa_terrasse.webp', 'Astronomie et orientation'],
  chat: ['🐾', 'La maison du petit chat', 'pa_chat.webp', 'Découverte des animaux'],
};
const construit = (k, host) => { const g = G(); if (!g.pieces.includes(k)) { g.pieces.push(k); save(); UI.toast(`🏗️ ${PIECES[k][1]} est construite ! (${g.pieces.length} / 8)`); } reussi('gr-' + k, host); };
const fin = (k, host, talk) => (ok, tot) => { if (ok >= Math.ceil(tot * 0.6)) { construit(k, host); talk('Bravo ! Cette pièce de ton palais est construite !', false); } else talk('Encore un petit effort : réessaie pour construire la pièce.', false); host.append(row(btn('🔁 Recommencer', () => open('p-' + k)), btn('🏰 Mon palais', () => open('palais'), 'primary'))); };
const ACT = {
  patio(z, talk) { nombres(z, talk, [
    { q: 'Le patio est un rectangle de 12 m sur 8 m. Quel est son périmètre ?', a: 40, unit: 'm', why: '12 + 8 + 12 + 8 = 40 m.' },
    { q: 'La fontaine est posée sur un carré de 3 m de côté. Quel est son périmètre ?', a: 12, unit: 'm', why: '4 × 3 = 12 m.' },
    { q: 'Une allée mesure 2,5 m. Combien de centimètres ?', a: 250, unit: 'cm', why: '1 m = 100 cm, donc 2,5 m = 250 cm.' },
    { q: 'Le patio est couvert de dalles de 1 m sur 1 m. Combien en faut-il pour 4 m sur 3 m ?', a: 12, unit: 'dalles', why: '4 rangées de 3 dalles : 4 × 3 = 12.' },
  ], (ok) => fin('patio', z, talk)(ok, 4)); },
  fontaine(z, talk) { nombres(z, talk, [
    { q: 'Combien de centilitres dans 1 litre ?', a: 100, unit: 'cl', why: '1 L = 100 cl.' },
    { q: 'Avec 2 litres de thé, combien de verres de 25 cl peux-tu remplir ?', a: 8, unit: 'verres', why: '2 L = 200 cl et 200 : 25 = 8.' },
    { q: 'La fontaine contient 750 ml. Combien en manque-t-il pour avoir 1 litre ?', a: 250, unit: 'ml', why: '1 L = 1000 ml et 1000 − 750 = 250 ml.' },
    { q: '1,5 L, c’est combien de centilitres ?', a: 150, unit: 'cl', why: '1,5 × 100 = 150 cl.' },
  ], (ok) => fin('fontaine', z, talk)(ok, 4)); },
  zellige(z, talk) { talk('Complète le zellige pour qu’il soit symétrique par rapport à la ligne dorée.', false);
    symetrie(z, talk, ['1001', '0110', '1111', '0110', '1001'], '#1e6fd9', (f) => { if (!f) { construit('zellige', z); talk('Ton zellige est parfaitement symétrique !', false); } else talk(`Encore ${f} case${f > 1 ? 's' : ''} à corriger. Observe bien le miroir.`, false);
      z.append(row(btn('🔁 Recommencer', () => open('p-zellige')), btn('🏰 Mon palais', () => open('palais'), 'primary'))); }); },
  jardin(z, talk) { qcm(z, talk, [
    { q: 'De quoi une plante a-t-elle besoin pour grandir ?', opts: ['D’eau, de lumière et d’air', 'Seulement d’eau', 'Seulement de terre'], why: 'La plante a besoin d’eau, de lumière, d’air et de sels minéraux.' },
    { q: 'Quelle partie de l’oranger devient une orange ?', opts: ['La fleur', 'La feuille', 'La racine'], why: 'Après la pollinisation, la fleur se transforme en fruit.' },
    { q: 'À quoi servent les racines ?', opts: ['À puiser l’eau et à tenir la plante', 'À faire des fleurs', 'À respirer la lumière'], why: 'Les racines puisent l’eau et les sels minéraux et ancrent la plante.' },
    { q: 'Qui aide à transporter le pollen d’une fleur à l’autre ?', opts: ['Les abeilles', 'Les escargots', 'Les poissons'], why: 'Les abeilles et d’autres insectes pollinisent les fleurs.' },
  ], (ok) => fin('jardin', z, talk)(ok, 4)); },
  biblio(z, talk) {
    z.append(h('div', { class: 'gr-texte' }, h('p', null, 'Au sommet du palais, une petite bibliothèque cachée garde les livres préférés de la princesse. Chaque soir, elle allume une lanterne et lit une page à voix haute. Son petit chat s’endort toujours avant la fin de l’histoire.')));
    qcm(z, talk, [
      { q: 'Où se trouve la bibliothèque ?', opts: ['Au sommet du palais', 'Dans le jardin', 'Sous la fontaine'], why: 'Le texte dit : « Au sommet du palais ».' },
      { q: 'Que fait la princesse chaque soir ?', opts: ['Elle lit une page à voix haute', 'Elle peint un tableau', 'Elle range ses jouets'], why: 'Elle allume une lanterne et lit une page.' },
      { q: 'Qui s’endort avant la fin ?', opts: ['Son petit chat', 'La princesse', 'Le jardinier'], why: 'Le petit chat s’endort toujours avant la fin.' },
    ], (ok) => { const t = h('textarea', { class: 'bb-txt', rows: 3, placeholder: 'Dans ma bibliothèque, il y a…', 'data-testid': 'gr-biblio-txt' });
      z.append(h('p', null, '✍️ Décris ta bibliothèque de rêve en une ou deux phrases :'), t, row(btn('📚 Ranger ma description', () => { if (t.value.trim().split(/\s+/).length < 6) { talk('Écris au moins une phrase de six mots.', false); return; } G().biblio = t.value.trim(); save(); fin('biblio', z, talk)(Math.max(ok, 2), 3); }, 'primary', 'gr-biblio-ok')));
    }); },
  tresor(z, talk) { z.append(h('p', { class: 'muted' }, '🏮 Lanterne : 18 dh · 🧶 Tapis : 25 dh · 🫖 Théière : 12 dh · 🏺 Vase : 9 dh'));
    nombres(z, talk, [
      { q: 'Tu as 50 dirhams. Tu achètes la lanterne et le tapis. Combien dépenses-tu ?', a: 43, unit: 'dh', why: '18 + 25 = 43 dh.' },
      { q: 'Combien te reste-t-il sur 50 dirhams ?', a: 7, unit: 'dh', why: '50 − 43 = 7 dh.' },
      { q: 'Combien coûtent 3 théières ?', a: 36, unit: 'dh', why: '3 × 12 = 36 dh.' },
      { q: 'Avec 50 dh, combien de vases peux-tu acheter au maximum ?', a: 5, unit: 'vases', why: '5 × 9 = 45 dh ; 6 vases coûteraient 54 dh, c’est trop.' },
    ], (ok) => fin('tresor', z, talk)(ok, 4)); },
  terrasse(z, talk) { qcm(z, talk, [
    { q: 'De quel côté le Soleil se lève-t-il ?', opts: ['À l’est', 'À l’ouest', 'Au nord'], why: 'Le Soleil se lève à l’est et se couche à l’ouest.' },
    { q: 'Quelle étoile indique le nord la nuit ?', opts: ['L’étoile Polaire', 'Le Soleil', 'L’étoile du berger'], why: 'L’étoile Polaire montre la direction du nord.' },
    { q: 'Pourquoi voit-on la Lune changer de forme ?', opts: ['Le Soleil n’en éclaire qu’une partie visible depuis la Terre', 'Elle se casse un peu chaque nuit', 'Les nuages la cachent'], why: 'Ce sont les phases de la Lune : on voit plus ou moins sa partie éclairée.' },
    { q: 'Si tu regardes vers le nord, où est l’est ?', opts: ['À ta droite', 'À ta gauche', 'Derrière toi'], why: 'Face au nord, l’est est à droite et l’ouest à gauche.' },
  ], (ok) => fin('terrasse', z, talk)(ok, 4)); },
  chat(z, talk) { joue('muezza_maison.mp3');
    z.append(h('p', { class: 'gr-bulle' }, '🐾 « Bienvenue dans ma maison ! Ici, je fais la sieste, je joue avec ma pelote… et je t’attends toujours. »'));
    qcm(z, talk, [
      { q: 'Le chat est un…', opts: ['Mammifère', 'Oiseau', 'Reptile'], why: 'Le chat a des poils et la maman allaite ses petits : c’est un mammifère.' },
      { q: 'Que mange surtout un chat ?', opts: ['De la viande et du poisson', 'Seulement des carottes', 'Des graines'], why: 'Le chat est carnivore.' },
      { q: 'Combien de pattes a un chat ?', opts: ['4', '2', '6'], why: 'Le chat est un quadrupède : 4 pattes.' },
      { q: 'À quoi servent ses moustaches ?', opts: ['À sentir ce qui l’entoure', 'À manger', 'À nager'], why: 'Les vibrisses l’aident à se repérer, même dans le noir.' },
    ], (ok) => fin('chat', z, talk)(ok, 4)); },
};
function piece(k) { const [ic, t, img, sous] = PIECES[k]; panneau(ic + ' ' + t, [[k, ic + ' ' + t, (b, tk) => { b.append(banner(img, t)); const z = h('div'); b.append(z); ACT[k](z, tk); }]], { sous: sous + (G().pieces.includes(k) ? ' · ✅ construite' : ''), cls: 'pa-panel md-panel gr-panel' }); }
function palais(body, talk) {
  const g = G();
  body.append(h('div', { class: 'gr-pieces' }, ...Object.entries(PIECES).map(([k, [ic, t, img, s]]) => h('button', { class: 'gr-piece' + (g.pieces.includes(k) ? ' on' : ''), type: 'button', 'data-testid': 'gr-p-' + k, onclick: () => open('p-' + k) },
    h('img', { src: A(img), alt: '' }), h('b', null, ic + ' ' + t), h('small', null, g.pieces.includes(k) ? '✅ Construite' : s)))));
  talk(g.pieces.length >= 8 ? 'Ton palais est complet ! Tu es une véritable architecte.' : `Tu as construit ${g.pieces.length} pièce${g.pieces.length > 1 ? 's' : ''} sur 8. Touche une pièce pour la construire.`, false);
}

// ---------- 3. Le voyage vers mes racines ----------
const RACINES = [
  ['souk', '🏮', 'Les souks de Marrakech', 'ra_souk.webp', 'Dans les souks, on trouve des épices, des babouches, des lanternes et des tapis. Au Maroc, on paie en dirhams.', [
    { q: 'Quelle monnaie utilise-t-on au Maroc ?', opts: ['Le dirham', 'L’euro', 'Le dollar'], why: 'Au Maroc, on paie en dirhams.' },
    { q: 'Quelle est la capitale du Maroc ?', opts: ['Rabat', 'Marrakech', 'Casablanca'], why: 'La capitale est Rabat ; Casablanca est la plus grande ville.' }]],
  ['atlas', '🏔️', 'Les montagnes de l’Atlas', 'ra_atlas.webp', 'L’Atlas traverse le Maroc. Son plus haut sommet, le Toubkal, culmine à 4 167 m : c’est le plus haut sommet d’Afrique du Nord.', [
    { q: 'Sur quel continent se trouve le Maroc ?', opts: ['L’Afrique', 'L’Europe', 'L’Asie'], why: 'Le Maroc est au nord-ouest de l’Afrique.' },
    { q: 'Comment s’appelle le plus haut sommet du Maroc ?', opts: ['Le Toubkal', 'Le mont Blanc', 'Le Kilimandjaro'], why: 'Le Toubkal (4 167 m), dans le Haut Atlas.' }]],
  ['village', 'ⵣ', 'Un village amazigh', 'ra_village.webp', 'Les Amazighs sont les premiers habitants d’Afrique du Nord. Leur langue est le tamazight. Le symbole rouge du drapeau amazigh s’appelle le « yaz » : il représente l’homme libre.', [
    { q: 'Comment s’appelle la langue amazighe ?', opts: ['Le tamazight', 'Le latin', 'Le flamand'], why: 'Le tamazight est une langue officielle du Maroc avec l’arabe.' },
    { q: 'Que représente le symbole « yaz » ?', opts: ['L’homme libre', 'Une montagne', 'Un chameau'], why: 'Le yaz ⵣ symbolise l’homme libre.' }]],
  ['sahara', '🐪', 'Les dunes du Sahara', 'ra_sahara.webp', 'Le Sahara est le plus grand désert chaud du monde. Le dromadaire n’a qu’une bosse et peut marcher longtemps sans boire.', [
    { q: 'Combien de bosses a un dromadaire ?', opts: ['Une', 'Deux', 'Trois'], why: 'Le dromadaire a une bosse ; le chameau en a deux.' },
    { q: 'Le Sahara est le plus grand désert…', opts: ['chaud du monde', 'froid du monde', 'de Belgique'], why: 'C’est le plus grand désert chaud ; l’Antarctique est un désert froid encore plus grand.' }]],
  ['essaouira', '🌊', 'Les remparts d’Essaouira', 'ra_essaouira.webp', 'Essaouira est une ville du bord de l’océan Atlantique, avec ses remparts, ses canons et ses bateaux bleus. Au nord, le Maroc est bordé par la mer Méditerranée.', [
    { q: 'Quelle mer borde le nord du Maroc ?', opts: ['La mer Méditerranée', 'La mer du Nord', 'La mer Rouge'], why: 'Au nord, la Méditerranée ; à l’ouest, l’océan Atlantique.' },
    { q: 'Quel océan borde Essaouira ?', opts: ['L’océan Atlantique', 'L’océan Indien', 'L’océan Pacifique'], why: 'Essaouira est sur la côte atlantique.' }]],
  ['zellige', '🔷', 'L’atelier de poterie et de zellige', 'ra_zellige.webp', 'Le zellige est une mosaïque de petits carreaux taillés à la main. Les artisans répètent les formes par symétrie pour créer des étoiles.', [
    { q: 'Combien de côtés possède un hexagone ?', opts: ['6', '5', '8'], why: 'Hexa = six : l’hexagone a 6 côtés.' },
    { q: 'Comment reproduit-on un motif de zellige de l’autre côté ?', opts: ['Par symétrie, comme dans un miroir', 'Au hasard', 'En le coupant en deux'], why: 'L’axe de symétrie agit comme un miroir.' }]],
  ['cuisine', '🍲', 'La cuisine traditionnelle', 'ra_cuisine.webp', 'Le tajine cuit lentement dans un plat en terre au couvercle pointu. Le thé à la menthe se sert dans de petits verres.', [
    { q: 'Combien de verres de 25 cl peut-on remplir avec 2 litres de thé ?', opts: ['8', '4', '20'], why: '2 L = 200 cl et 200 : 25 = 8.' },
    { q: 'Une recette de tajine pour 4 personnes demande 500 g de viande. Pour 8 personnes ?', opts: ['1 kg', '750 g', '600 g'], why: 'Deux fois plus de personnes : 2 × 500 g = 1 000 g = 1 kg.' }]],
];
function racines(first) {
  panneau('🇲🇦 Le voyage vers mes racines', RACINES.map(([k, ic, t, img, txt, qs]) => [k, ic + ' ' + ({ souk: 'Souks', atlas: 'Atlas', village: 'Village amazigh', sahara: 'Sahara', essaouira: 'Essaouira', zellige: 'Zellige', cuisine: 'Cuisine' })[k], (b, talk) => {
    b.append(banner(img, t), h('h3', null, ic + ' ' + t), h('p', null, txt)); talk(txt, false); const z = h('div'); b.append(z);
    qcm(z, talk, qs, (ok) => { const g = G(); if (ok >= 1 && !g.racines.includes(k)) { g.racines.push(k); save(); reussi('gr-ra-' + k, b); } z.append(h('p', { class: 'muted' }, `🌍 Lieux découverts : ${G().racines.length} / 7`)); });
  }]), { first, sous: 'Un voyage au Maroc, le pays de tes racines, entre Atlas, souks et océan.', cls: 'pa-panel md-panel gr-panel' });
}

// ---------- 4. Soumaya dans le futur (le miroir de la vitrine) ----------
const FUTUR = [
  ['medecin', '🩺', 'Médecin', 'fu_medecin.webp', { q: 'Ton cœur bat plus vite quand tu cours. Pourquoi ?', opts: ['Tes muscles ont besoin de plus d’oxygène', 'Tu as peur', 'Il fait plus chaud'], why: 'Le cœur pompe plus vite pour apporter plus d’oxygène aux muscles.' }],
  ['chercheuse', '🔬', 'Chercheuse', 'fu_chercheuse.webp', { q: 'À quelle température l’eau gèle-t-elle ?', opts: ['0 °C', '100 °C', '10 °C'], why: 'L’eau gèle à 0 °C et bout à 100 °C.' }],
  ['pilote', '✈️', 'Pilote', 'fu_pilote.webp', { q: 'L’avion part de Bruxelles à 10 h 15 et vole 3 h 30. À quelle heure arrive-t-il à Marrakech (heure belge) ?', opts: ['13 h 45', '13 h 15', '14 h 30'], why: '10 h 15 + 3 h = 13 h 15, + 30 min = 13 h 45.' }],
  ['enseignante', '🍎', 'Enseignante', 'fu_enseignante.webp', { q: 'Quelle phrase est bien écrite ?', opts: ['Les chevaux galopent dans les prés.', 'Les chevals galopent dans les prés.', 'Les chevaux galope dans les prés.'], why: 'Cheval → chevaux, et le verbe s’accorde : ils galopent.' }],
  ['architecte', '🏗️', 'Architecte', 'fu_architecte.webp', { q: 'Une chambre mesure 6 m sur 4 m. Quel est son périmètre ?', opts: ['20 m', '24 m', '10 m'], why: '6 + 4 + 6 + 4 = 20 m (la superficie, elle, est de 24 m²).' }],
  ['journaliste', '🎤', 'Journaliste', 'fu_journaliste.webp', { q: 'Avant d’annoncer une information, la journaliste doit…', opts: ['vérifier ses sources', 'la répéter le plus vite possible', 'inventer des détails'], why: 'On vérifie qui l’a dit, quand et où, avec plusieurs sources.' }],
  ['ecrivaine', '✍️', 'Écrivaine', 'fu_ecrivaine.webp', { q: 'Quel mot est un synonyme de « joyeux » ?', opts: ['Gai', 'Triste', 'Lent'], why: 'Gai et joyeux ont presque le même sens.' }],
  ['astronaute', '🚀', 'Astronaute', 'fu_astronaute.webp', { q: 'Quelle planète est la plus proche du Soleil ?', opts: ['Mercure', 'Mars', 'Neptune'], why: 'Mercure est la plus proche ; ensuite Vénus, la Terre, Mars…' }],
];
function futur() {
  panneau('🪞 Soumaya dans le futur', FUTUR.map(([k, ic, t, img, q]) => [k, ic + ' ' + t, (b, talk) => {
    b.append(h('div', { class: 'gr-futur' }, h('img', { src: A(img), alt: 'Soumaya ' + t.toLowerCase() }), h('div', null, h('h3', null, `${ic} Soumaya ${t.toLowerCase()}`), h('p', null, `« Bonjour Soumaya ! Je suis toi, plus tard. Voici ma mission de ${t.toLowerCase()} : »`)))); const z = h('div'); b.append(z);
    qcm(z, talk, [q], (ok) => { const g = G(); if (ok && !g.futur.includes(k)) { g.futur.push(k); save(); reussi('gr-fu-' + k, b); } z.append(h('p', { class: 'muted' }, `✨ Métiers explorés : ${G().futur.length} / 8. Et toi, quel métier inventerais-tu ?`)); });
  }]), { sous: 'La vitrine mystérieuse s’ouvre sur un miroir magique.', cls: 'pa-panel md-panel gr-panel' });
}

// ---------- 5. Le ciel d'étoiles : SOUMAYA ----------
const FIN_P4 = new Date(2027, 5, 30);
let PTS = null;
function points() { if (PTS) return PTS;
  const c = document.createElement('canvas'); c.width = 420; c.height = 90; const x = c.getContext('2d'); x.fillStyle = '#000'; x.font = 'bold 76px sans-serif'; x.textBaseline = 'middle'; x.fillText('SOUMAYA', 6, 46);
  let d = null; try { d = x.getImageData(0, 0, c.width, c.height).data; } catch (e) { d = null; }
  const p = []; if (d) for (let X = 4; X < c.width; X += 9) for (let Y = 4; Y < c.height; Y += 9) if (d[(Y * c.width + X) * 4 + 3] > 128) p.push([X, Y]);
  PTS = p.sort((a, b) => a[0] - b[0]); return PTS; }
export function nbEtoiles() { const b = S.get(); return Object.keys(b.badges || {}).length + S.completedLevels() + Object.keys((b.escales && b.escales.ok) || {}).length + G().pieces.length + G().racines.length + G().futur.length + G().cache.length; }
function ciel(body, talk) {
  const p = points(), n = nbEtoiles(), fini = n >= p.length || new Date() >= FIN_P4, k = fini ? p.length : Math.min(n, p.length);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 420 90'); svg.setAttribute('class', 'gr-ciel'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Le ciel d’étoiles de la galerie');
  for (let i = 0; i < 70; i++) { const s = document.createElementNS(NS, 'circle'); s.setAttribute('cx', (i * 97) % 420); s.setAttribute('cy', (i * 53) % 90); s.setAttribute('r', 0.5); s.setAttribute('fill', '#cfd8ff'); s.setAttribute('opacity', '.35'); svg.append(s); }
  p.slice(0, k).forEach(([x, y], i) => { const s = document.createElementNS(NS, 'circle'); s.setAttribute('cx', x); s.setAttribute('cy', y); s.setAttribute('r', fini ? 2.2 : 1.8); s.setAttribute('fill', '#ffe08a'); s.setAttribute('class', 'gr-star'); s.style.animationDelay = (i % 17) * 0.13 + 's'; svg.append(s); });
  body.append(h('div', { class: 'gr-ciel-box' }, svg));
  if (fini) { body.append(h('p', { class: 'gr-big' }, 'SOUMAYA ✨')); talk('Toutes les étoiles sont réunies : elles dessinent ton prénom dans le ciel de la galerie !', false); }
  else talk(`${k} étoiles sur ${p.length} brillent déjà au plafond. Chaque réussite en ajoute une. À la fin de ta quatrième primaire, elles dessineront ton prénom.`, false);
}

// ---------- 6. Souvenirs, lettre et trésor de Papa ----------
function souvenirs(body, talk) {
  talk('La médaille d’argent projette tes plus beaux souvenirs.', false);
  [['vie_tapis.webm', 'Sur le tapis de prière (août 2019)'], ['vie_puzzle.webm', 'Mon premier puzzle (août 2019)'], ['vie_pomme.webm', 'Mon exposé « La pomme » (décembre 2024)']].forEach(([f, t]) =>
    body.append(h('figure', { class: 'gr-souv' }, h('video', { src: V(f), controls: '', playsinline: '', preload: 'metadata' }), h('figcaption', null, t))));
  body.append(row(btn('📖 Ouvrir le livre de ma vie', () => { UI.closeDialog(); setTimeout(() => game() && game().openPanel('bibe-vie'), 80); }, 'primary')));
}
const LETTRE = 'Ma chère Soumaya, si tu lis cette lettre, c’est que tu as trouvé le parchemin caché. Tu es curieuse, et c’est une très belle qualité. N’aie jamais peur de poser des questions, ni de te tromper : c’est comme ça qu’on apprend. Prends soin de Hajar et de Zakaria, ils te regardent comme un modèle. Et souviens-toi : je serai toujours là pour toi. Ton papa qui t’aime.';
function lettre(body) { body.append(h('div', { class: 'gr-lettre' }, ...LETTRE.split('. ').map((s, i, a) => h('p', null, s + (i < a.length - 1 ? '.' : ''))))); body.append(row(btn('🔊 Écouter Papa', () => joue('papa_lettre.mp3'), 'primary', 'gr-lettre-voix'))); joue('papa_lettre.mp3'); }
const TRESOR = 'Ma Soumaya, toutes ces médailles représentent les efforts que tu as accomplis. Mais tu dois savoir une chose : même si toutes les étoiles de ce palais disparaissaient, tu resterais toujours mon étoile à moi. Je suis fier de toi, et je t’aime. Papa.';
function coffre(body, talk) {
  body.append(h('div', { class: 'gr-coffre' }, h('p', { class: 'gr-big' }, '💝 Soumaya'), h('div', { class: 'gr-lettre' }, h('p', null, TRESOR))));
  const zv = h('div'); body.append(zv);
  fetch(V('papa_tresor.webm'), { method: 'HEAD' }).then((r) => { if (r.ok) zv.append(h('video', { class: 'ur-video', src: V('papa_tresor.webm'), controls: '', playsinline: '' })); }).catch(() => {});
  body.append(row(btn('🔊 Écouter Papa', () => joue('papa_tresor.mp3'), 'primary', 'gr-tresor-voix'))); joue('papa_tresor.mp3');
  talk('Cette salle est toujours ouverte, quels que soient tes résultats.', false);
}
export const PH = [['grandhall/photos/famille_fete_papa.jpg', 'Papa et ses trois enfants'], ['bibe/vie/2020_selfie2.jpg', 'Un gros câlin avec Papa'], ['galerie/photos/f_papa.jpg', 'Papa'], ['grandhall/photos/papa_hajar_zakaria.jpg', 'Papa, Hajar et Zakaria'], ['galerie/photos/f_banc.jpg', 'Sur le banc de quartz rose'], ['galerie/photos/f_fontaine.jpg', 'À la fontaine de Pairi Daiza'], ['galerie/photos/f_dragon.jpg', 'Le grand dragon de Pairi Daiza'], ['galerie/photos/f_dino.jpg', 'Zakaria et le dinosaure'], ['galerie/photos/f_zak_sourire.jpg', 'Le sourire de Zakaria'], ['galerie/photos/f_zak_pose.jpg', 'Zakaria dans son pull à son prénom'], ['galerie/photos/f_zak_ski.jpg', 'Zakaria au ski'],
  ['galerie/photos/f_resto.jpg', 'Au restaurant (décembre 2025)'], ['galerie/photos/f_resto2.jpg', 'Au restaurant'], ['galerie/photos/f_resto3.jpg', 'Un bon repas'], ['bibe/vie/papa_soumaya.jpg', 'Papa et moi'], ['bibe/vie/p26.jpg', 'Avec Papa'], ['bibe/vie/p28.jpg', 'Papa me lit un livre'],
  ['bibe/vie/2020_selfie1.jpg', 'Papa, Hajar et moi'], ['grandhall/photos/papa_zakaria_sac.jpg', 'Papa et Zakaria'], ['bibe/vie/p15.jpg', 'Pâte à modeler avec Papa'], ['bibe/vie/n09.jpg', 'Je nage avec Papa'], ['bibe/vie/n01.jpg', 'Toute petite'], ['bibe/vie/p08.jpg', 'Le puzzle']];
function cadres(body, talk) { talk('Les cadres de la salle aux lucioles : ta famille.', false); body.append(row(btn('🧩 Le taquin des souvenirs', () => open('taquin'), 'primary', 'gr-taquin-go')), h('div', { class: 'gr-cadres' }, ...PH.map(([f, t]) => h('figure', null, h('img', { src: asset('assets/' + f), alt: t, loading: 'lazy' }), h('figcaption', null, t))))); }

// ---------- Le taquin des souvenirs : glisser les cases pour reconstituer une photo ----------
function taquin(body, talk) {
  const zone = h('div'); body.append(zone);
  const choix = () => { talk('Choisis un souvenir à reconstituer.', false);
    zone.replaceChildren(h('div', { class: 'gr-cadres gr-choix' }, ...PH.map(([f, t], i) => h('button', { type: 'button', class: 'gr-choix-b', 'data-testid': 'gr-tq-' + i, onclick: () => jeu(f, t, 3) }, h('img', { src: asset('assets/' + f), alt: t, loading: 'lazy' }), h('small', null, t))))); };
  function jeu(f, t, n) {
    const N = n * n; let cases = [...Array(N).keys()], vide = N - 1, coups = 0, t0 = Date.now(), fini = false;
    const voisins = (v) => [v - n, v + n, v % n ? v - 1 : -1, (v + 1) % n ? v + 1 : -1].filter((x) => x >= 0 && x < N);
    for (let k = 0, last = -1; k < 60 * n * n; k++) { const vs = voisins(vide).filter((x) => x !== last); const c = vs[Math.floor(Math.random() * vs.length)]; [cases[vide], cases[c]] = [cases[c], cases[vide]]; last = vide; vide = c; }
    const grille = h('div', { class: 'gr-tq', style: `grid-template-columns:repeat(${n},1fr)`, 'data-testid': 'gr-tq-grille' }), info = h('div', { class: 'gr-tq-info' });
    const chrono = () => { const s = Math.floor((Date.now() - t0) / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
    const tic = setInterval(() => { if (!grille.isConnected) { clearInterval(tic); return; } if (!fini) maj(); }, 1000);
    const maj = () => info.replaceChildren(h('span', null, '⏱️ ' + chrono()), h('span', null, '🔀 ' + coups + ' mouvement' + (coups > 1 ? 's' : '')));
    const dessine = () => { grille.replaceChildren(...cases.map((c, pos) => { if (c === N - 1 && !fini) return h('div', { class: 'gr-tq-c vide' });
      const x = c % n, y = Math.floor(c / n);
      return h('button', { type: 'button', class: 'gr-tq-c', 'aria-label': 'Case ' + (c + 1), style: `background-image:url(${asset('assets/' + f)});background-size:${n * 100}% ${n * 100}%;background-position:${x * 100 / (n - 1)}% ${y * 100 / (n - 1)}%`, onclick: () => glisse(pos) }); })); maj(); };
    const glisse = (pos) => { if (fini || !voisins(vide).includes(pos)) return; [cases[vide], cases[pos]] = [cases[pos], cases[vide]]; vide = pos; coups++; Sfx.tap();
      if (cases.every((c, i) => c === i)) { fini = true; clearInterval(tic); dessine(); Sfx.win(); burst(body); reussi('gr-taquin', body); talk(`Bravo ! Souvenir reconstitué en ${coups} mouvements et ${chrono()} !`, false); } else dessine(); };
    zone.replaceChildren(h('p', { class: 'prompt' }, 'Fais glisser les cases pour reconstituer ton souvenir : « ' + t + ' ».'), grille, info,
      row(btn(n === 3 ? '🔥 Mode difficile (4 × 4)' : '🙂 Mode normal (3 × 3)', () => { clearInterval(tic); jeu(f, t, n === 3 ? 4 : 3); }, '', 'gr-tq-mode'), btn('🖼️ Choisir un autre souvenir', () => { clearInterval(tic); choix(); }), btn('👀 Voir le modèle', () => { const m = h('img', { class: 'gr-tq-modele', src: asset('assets/' + f), alt: t }); zone.append(m); setTimeout(() => m.remove(), 2500); })));
    const im = new Image(); im.onload = () => { grille.style.aspectRatio = im.naturalWidth + ' / ' + im.naturalHeight; if (im.naturalHeight > im.naturalWidth) grille.style.width = `min(92vw, ${Math.round(460 * im.naturalWidth / im.naturalHeight)}px)`; }; im.src = asset('assets/' + f);
    dessine(); talk('Touche une case à côté de la case vide pour la faire glisser.', false);
  }
  choix();
}

// ---------- 7. Les 10 cachettes ----------
const CACHES = {
  coupe: ['🏆', 'La coupe dorée', 'Une vitrine pivote… un passage secret !'],
  cristal: ['💠', 'Le cristal bleu', 'Un ascenseur transparent descend sous le palais.'],
  etoiles: ['⭐', 'Les étoiles des bannières', 'Elles forment une constellation.'],
  lustre: ['🕯️', 'Le lustre', 'Il devient une montgolfière royale.'],
  tapis: ['🐾', 'Le tapis bleu', 'Un passage réservé au petit chat.'],
  medaille: ['🥈', 'La médaille d’argent', 'La salle des souvenirs.'],
  vase: ['🏺', 'Le vase marocain', 'Marrakech en miniature.'],
  vitrine: ['🪞', 'La vitrine mystérieuse', 'Soumaya dans le futur.'],
  couronne: ['👑', 'La couronne royale', 'La cérémonie du couronnement.'],
  parchemin: ['📜', 'Le parchemin caché', 'Une lettre de Papa.'],
};
const decouvre = (k) => { const g = G(); if (!g.cache.includes(k)) { g.cache.push(k); save(); UI.toast(`🔎 Cachette découverte ! (${g.cache.length} / 10)`); } };
function cachette(k) {
  decouvre(k);
  const suite = { coupe: () => ONE('🏆 Le passage secret', (b, t) => { t('Derrière la vitrine, une petite salle éclairée par des lucioles…', false); b.append(row(btn('✨ Entrer dans la salle aux lucioles', () => go('gr-tresor'), 'primary', 'gr-entrer'))); }, 'La coupe dorée a tourné.'),
    cristal: () => piece('tresor'), etoiles: () => open('ciel'), lustre: () => ONE('🎈 La montgolfière royale', (b, t) => { t('La montgolfière t’emmène au-dessus de Marrakech, jusqu’à ton palais.', false); b.append(row(btn('🏰 Atterrir au palais', () => go('gr-palais'), 'primary', 'gr-atterrir'))); }, 'Le lustre s’est transformé.'),
    tapis: () => piece('chat'), medaille: () => open('souvenirs'), vase: () => racines('souk'), vitrine: () => futur(), couronne: () => open('couronne'), parchemin: () => open('lettre') };
  suite[k]();
}
function couronne(body, talk) {
  if (S.awardBadge && S.awardBadge('couronne-galerie')) UI.toast('🏅 Nouveau badge : la couronne de la galerie !');
  body.append(h('div', { class: 'gr-coffre' }, h('p', { class: 'gr-big' }, '👑'), h('p', null, 'Par la magie de la Galerie royale, Soumaya est couronnée princesse des mille réussites, pour son courage, sa curiosité et son grand cœur.')));
  talk('Félicitations, princesse Soumaya !', false); burst(body);
}
function carte(body, talk) { const g = G(); talk(`Tu as trouvé ${g.cache.length} cachettes sur 10.`, false);
  body.append(h('div', { class: 'gr-pieces' }, ...Object.entries(CACHES).map(([k, [ic, t, s]]) => h('div', { class: 'gr-piece' + (g.cache.includes(k) ? ' on' : '') }, h('b', null, g.cache.includes(k) ? ic + ' ' + t : '❔ Cachette secrète'), h('small', null, g.cache.includes(k) ? s : 'Observe bien la galerie…'))))); }

export function open(arg = 'escalier') {
  Voice.hush(); G();
  if (arg.startsWith('p-') && PIECES[arg.slice(2)]) return piece(arg.slice(2));
  if (arg.startsWith('c-') && CACHES[arg.slice(2)]) return cachette(arg.slice(2));
  if (arg.startsWith('racines')) return racines(arg.split('-')[1]);
  if (arg === 'futur') return futur();
  const P = { escalier: ['🪜 L’escalier des mille réussites', escalier, 'Chaque marche est une qualité de Soumaya.'], palais: ['🏰 Mon palais au-dessus de Marrakech', palais, 'Tout ce que tu dessines dans ton carnet prend vie.'], ciel: ['✨ Mon ciel d’étoiles', ciel, 'Une étoile pour chaque réussite.'],
    souvenirs: ['🥈 La salle des souvenirs', souvenirs, 'La médaille d’argent s’illumine.'], lettre: ['📜 La lettre de Papa', lettre, 'Un parchemin caché derrière les médailles.'], coffre: ['💝 Le trésor de Papa', coffre, 'Un coffre portant ton prénom.'],
    cadres: ['🖼️ Les cadres aux lucioles', cadres, 'Papa, Hajar et Zakaria.'], taquin: ['🧩 Le taquin des souvenirs', taquin, 'Fais glisser les cases pour reconstituer tes souvenirs.'], couronne: ['👑 Le couronnement', couronne, 'La couronne royale s’est posée sur ta tête.'], cachettes: ['🗺️ Les cachettes de la galerie', carte, 'Dix secrets se cachent dans la Galerie royale.'] };
  const p = P[arg] || P.escalier; return ONE(p[0], p[1], p[2]);
}
