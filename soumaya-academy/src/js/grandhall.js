// « Le Grand Hall des Mille Destinées » : l'Atlas vivant (10 régions), les 10 cristaux du vitrail, les missions du jour de Muezza,
// l'album de famille, le message secret de Papa, l'entrée des deux univers secrets (cité céleste, souterrains) et leurs 17 salles.
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, ES, shuffle } from './escales_kit.js';
import { CITE, SOUS, REGIONS } from './grandhall_data.js';

const A = (f) => asset('assets/grandhall/' + f);
const V = (f) => asset('assets/cine/' + f);
const G = () => { const b = S.get(); const g = b.grandhall || (b.grandhall = {}); g.cris = g.cris || []; g.miss = g.miss || {}; g.royaume = g.royaume || Array(40).fill(''); return g; };
const save = () => S.save();
const game = () => window.__game;
const go = (scene) => { UI.closeDialog(); setTimeout(() => game() && game().goScene(scene), 80); };
const openP = (p) => { UI.closeDialog(); setTimeout(() => game() && game().openPanel(p), 80); };
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
const vids = new Set();
const stopAll = () => { vids.forEach((v) => { try { v.pause(); } catch (e) { /* */ } }); vids.clear(); };

function film(host, src, { subs = [], poster, onEnd, auto = false } = {}) {
  const v = h('video', { class: 'ur-video', src: V(src), controls: '', playsinline: '', preload: 'auto', 'data-testid': 'gh-video', ...(poster ? { poster } : {}) });
  const sub = h('div', { class: 'ur-sub' }); vids.add(v);
  host.append(h('div', { class: 'ur-stage gh-stage' }, v, sub));
  let last = '';
  v.addEventListener('timeupdate', () => { const t = v.currentTime; const s = subs.find(([a, b]) => t >= a && t < b); const k = s ? s[3] : '';
    if (k !== last) { last = k; sub.replaceChildren(...(s ? [h('b', null, s[2] + ' : '), s[3]] : [])); sub.classList.toggle('on', !!s); } });
  v.addEventListener('ended', () => onEnd && onEnd());
  if (auto) { Voice.stop(); v.play().catch(() => {}); }
  return v;
}

// ---------- l'Atlas vivant ----------
const VOYAGE = { savoirs: 'gh_v_savoirs.webm', creatrices: 'gh_v_creatrices.webm', mode: 'gh_v_mode.webm', montagnes: 'gh_v_montagnes.webm', sports: 'gh_v_sports.webm',
  voyageurs: 'gh_v_voyageurs.webm', sciences: 'gh_v_sciences.webm', papa: 'gh_v_papa.webm', createurs: 'gh_v_createurs.webm', souvenirs: 'gh_v_souvenirs.webm' };
// L'épreuve du cristal de chaque région (3 questions)
const EPREUVE = {
  savoirs: [['Quel mot est un verbe ?', 'courir', ['rapide', 'maison']], ['7 × 6 = ?', '42', ['36', '48']], ['La capitale de la Belgique est…', 'Bruxelles', ['Liège', 'Anvers']]],
  creatrices: [['Un cahier coûte 2,40 €. Combien pour 3 cahiers ?', '7,20 €', ['6,20 €', '7,40 €']], ['Quel outil trace un cercle ?', 'le compas', ['l’équerre', 'la latte']], ['Le pluriel de « un crayon bleu » est…', 'des crayons bleus', ['des crayon bleu', 'des crayons bleu']]],
  mode: [['Une robe coûte 30 € avec 10 % de réduction. On paie…', '27 €', ['20 €', '29 €']], ['Le contraire de « élégant » est…', 'négligé', ['joli', 'chic']], ['Une jupe : 45 €, un t-shirt : 12 €. Total ?', '57 €', ['47 €', '67 €']]],
  montagnes: [['Il fait −3 °C le matin et 5 °C l’après-midi. L’écart est de…', '8 °C', ['2 °C', '5 °C']], ['Le plus haut sommet des Alpes est…', 'le mont Blanc', ['le Vésuve', 'l’Everest']], ['L’eau gèle à…', '0 °C', ['10 °C', '100 °C']]],
  sports: [['Un tour de piste fait 400 m. 5 tours = ?', '2 km', ['200 m', '20 km']], ['Le cœur bat plus vite quand on…', 'court', ['dort', 'lit']], ['Une course commence à 10 h 15 et dure 45 min. Fin ?', '11 h', ['10 h 60', '11 h 15']]],
  voyageurs: [['Quel continent est le plus grand ?', 'l’Asie', ['l’Europe', 'l’Océanie']], ['Un avion part à 9 h et vole 2 h 30. Il arrive à…', '11 h 30', ['11 h', '12 h 30']], ['Le Maroc se trouve en…', 'Afrique', ['Europe', 'Asie']]],
  sciences: [['Les animaux qui mangent de la viande sont…', 'carnivores', ['herbivores', 'végétariens']], ['Le cœur pompe…', 'le sang', ['l’air', 'la nourriture']], ['Une source de lumière naturelle est…', 'le Soleil', ['la lampe', 'l’écran']]],
  papa: [['Le cœur se trouve dans…', 'la cage thoracique', ['le ventre', 'la tête']], ['En cas d’urgence en Belgique, on appelle le…', '112', ['911', '100 000']], ['Le stéthoscope sert à…', 'écouter le cœur', ['voir les os', 'prendre la température']]],
  createurs: [['Dans un journal, le titre principal s’appelle…', 'la une', ['la fin', 'la marge']], ['« Goedemorgen » veut dire…', 'bonjour (le matin)', ['bonne nuit', 'au revoir']], ['Un film d’animation est fait de…', 'nombreuses images qui se suivent', ['une seule photo', 'sons uniquement']]],
  souvenirs: [['Le frère de ma maman est mon…', 'oncle', ['cousin', 'grand-père']], ['Zakaria est le … de Soumaya.', 'petit frère', ['cousin', 'oncle']], ['Une photo ancienne raconte…', 'le passé', ['le futur', 'rien']]],
};
function atlas(body, talk) {
  const g = G();
  const ban = h('div', null, h('img', { class: 'pa-banner', src: A('atlas.webp'), alt: 'L’Atlas vivant et ses dix régions' }));
  body.append(ban, row(btn('▶️ Revoir l’apparition de l’Atlas', () => { ban.replaceChildren(); film(ban, 'gh_atlas.webm', { auto: true }); }, 'small')));
  const zone = h('div', { class: 'gh-zone' });
  const grid = h('div', { class: 'gh-regions' }, ...REGIONS.map((r) => h('button', { class: 'gh-reg' + (g.cris.includes(r.k) ? ' ok' : ''), type: 'button', style: `--c:${r.col}`, 'data-testid': 'gh-reg-' + r.k, onclick: () => region(r, zone, talk) },
    h('span', null, r.t), h('small', null, g.cris.includes(r.k) ? '💎 cristal gagné' : '💎 ' + r.c))));
  body.append(h('p', { class: 'prompt' }, '📖 Touche une région de l’Atlas : tu peux y voyager… et gagner son cristal.'), grid, zone);
}
function region(r, zone, talk) {
  stopAll(); const g = G();
  zone.replaceChildren(h('h3', null, r.t));
  const go2 = (d) => { const [, kind, id] = d; if (kind === 'go') go(id); else openP(id); };
  const v = film(zone, VOYAGE[r.k], { poster: A('atlas.webp') });
  zone.append(row(...r.dest.map((d) => btn('✈️ ' + d[0], () => { v.pause(); go2(d); }, 'small'))));
  const ep = h('div');
  zone.append(row(btn(g.cris.includes(r.k) ? '💎 Cristal déjà gagné — refaire l’épreuve' : '💎 L’épreuve du cristal de ' + r.c.toLowerCase(), () => {
    ep.replaceChildren(); qcm(ep, talk, EPREUVE[r.k].map(([q, a, f]) => ({ q, opts: [a, ...f], why: `C’est « ${a} ».` })), (ok) => {
      if (ok >= 2) { if (!g.cris.includes(r.k)) { g.cris.push(r.k); save(); } reussi('gh-cristal-' + r.k, ep); burst(ep); talk(`Bravo ! Tu as gagné le cristal de ${r.c.toLowerCase()} ! Il brille maintenant dans le grand vitrail.`); }
      else talk('Presque ! Réessaie pour gagner le cristal.'); }); }, 'primary', 'gh-epreuve')), ep);
  v.play().catch(() => {});
}

// ---------- le grand vitrail : cristaux + les trois étoiles (passage vers la cité céleste) ----------
function vitrail(body, talk) {
  const g = G(); const n = g.cris.length;
  const wrap = h('div', null, h('div', { class: 'gh-vitrail' }, h('img', { src: A('vitrail.webp'), alt: 'Le grand vitrail et ses dix emplacements de cristaux' })),
    h('div', { class: 'gh-crisbar' }, ...REGIONS.map((r) => h('span', { class: 'gh-c' + (g.cris.includes(r.k) ? ' on' : ''), style: `--c:${r.col}`, title: r.t }, h('b', null, '💎'), h('small', null, r.c)))));
  body.append(wrap, h('p', { class: 'prompt' }, `💎 Cristaux réunis : ${n} / 10. Chaque région de l’Atlas cache une épreuve.`));
  if (n >= 10) body.append(row(btn('👑 Le vitrail s’ouvre : entrer dans le Royaume de Soumaya', () => royaume(body, talk), 'primary', 'gh-royaume')));
  // les trois étoiles qui scintillent
  const ordre = [2, 0, 1]; let pos = 0;
  const et = h('div', { class: 'gh-etoiles' }, ...[0, 1, 2].map((i) => h('button', { class: 'gh-et', type: 'button', 'data-testid': 'gh-et-' + i, onclick: (e) => {
    if (i === ordre[pos]) { pos++; e.currentTarget.classList.add('on'); Sfx.tap(); if (pos === 3) { reussi('gh-etoiles', body); talk('Le vitrail devient transparent… un escalier d’étoiles apparaît !', false); const z = h('div'); et.after(z); film(z, 'gh_cite.webm', { auto: true, subs: [[10.5, 14, 'Soumaya', 'Waouh ! Une ville dans les étoiles !']], onEnd: () => go('cite') }); z.append(row(btn('Monter ➜', () => go('cite'), 'primary', 'gh-monter'))); } }
    else { pos = 0; et.querySelectorAll('.gh-et').forEach((b) => b.classList.remove('on')); talk('Ce n’est pas le bon ordre… Regarde bien les étoiles scintiller.', false); } } }, '⭐')));
  const montre = () => { ordre.forEach((i, k) => setTimeout(() => { const b = et.children[i]; if (!b) return; b.classList.add('flash'); try { Sfx.coin(); } catch (er) { /* */ } setTimeout(() => b.classList.remove('flash'), 1000); }, 1300 * k + 400)); };
  body.append(h('h3', null, '✨ Les trois étoiles du vitrail'), h('p', { class: 'muted' }, 'Trois petites étoiles scintillent l’une après l’autre. Touche-les dans le même ordre pour ouvrir le passage.'), et, row(btn('👀 Revoir la séquence', montre, 'small')));
  // la séquence se joue quand les étoiles deviennent visibles à l'écran (elles sont sous le grand vitrail)
  let vu = false;
  try { const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting) && !vu) { vu = true; io.disconnect(); setTimeout(montre, 300); } }, { threshold: 0.6 }); io.observe(et); } catch (er) { setTimeout(montre, 600); }
  setTimeout(() => { if (!vu) et.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 1800);
}

// ---------- le Royaume de Soumaya (après les 10 cristaux) ----------
const BAT = ['🏠', '🏫', '🏰', '🌳', '⛲', '🏪', '🎡', '🏔️', '🏥', '📚', '🐎', '🌸'];
function royaume(body, talk) {
  const g = G(); let sel = BAT[0];
  body.replaceChildren(h('h3', null, '👑 Le Royaume de Soumaya'), h('p', { class: 'muted' }, 'Un territoire vierge rien qu’à toi : construis tes maisons, tes écoles, tes boutiques… Ton royaume est sauvegardé.'));
  const pal = h('div', { class: 'pa-palette' }, ...BAT.map((b) => h('button', { class: 'pa-obj' + (b === sel ? ' on' : ''), type: 'button', onclick: (e) => { sel = b; pal.querySelectorAll('.pa-obj').forEach((x) => x.classList.remove('on')); e.currentTarget.classList.add('on'); } }, b)),
    h('button', { class: 'pa-obj', type: 'button', onclick: (e) => { sel = ''; pal.querySelectorAll('.pa-obj').forEach((x) => x.classList.remove('on')); e.currentTarget.classList.add('on'); } }, '🧹'));
  const grid = h('div', { class: 'gh-terrain' }, ...g.royaume.map((v, i) => { const c = h('button', { class: 'gh-case', type: 'button' }, v); c.onclick = () => { g.royaume[i] = sel; c.textContent = sel; save(); Sfx.tap(); }; return c; }));
  body.append(pal, grid); talk('Bienvenue dans ton propre royaume ! Construis-le comme tu veux.', false); reussi('gh-royaume', body);
}

// ---------- les missions du jour (Muezza apporte trois enveloppes) ----------
const MISSIONS = [
  ['Résoudre une enquête mathématique à la papeterie', 'go', 'es-papeterie'], ['Créer une collection de fournitures au Palais des Bureaux', 'go', 'es-palais'], ['Découvrir une nouvelle destination avec Papa', 'panel', 'hall-atlas'],
  ['Gagner un cristal dans l’Atlas vivant', 'panel', 'hall-atlas'], ['Réviser une question interdiocésaine', 'panel', 'interdio'], ['Lire une histoire dans la Forêt des Mots', 'go', 'foret'],
  ['Aider Papa aux urgences', 'panel', 'urgences-papa'], ['Présenter le JT d’El Hikma', 'panel', 'jt'], ['Parler néerlandais à l’hôtel de l’île', 'panel', 'escales-ile-hotel'],
  ['Explorer la cité céleste', 'go', 'cite'], ['Descendre dans les souterrains du château', 'go', 'sous'], ['Faire une séance à la Gym Academy', 'go', 'es-gym']];
const jour = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function missions(body, talk) {
  const g = G(); const j = jour(); const seed = j.split('-').reduce((a, x) => a * 31 + +x, 7);
  const pick3 = [0, 1, 2].map((k) => MISSIONS[(seed + k * 5) % MISSIONS.length]);
  const fait = g.miss[j] || (g.miss = { [j]: [] })[j];
  const COUL = [['🩵', 'Turquoise', '#7fe3e0'], ['🩷', 'Rose', '#ff9ad0'], ['💛', 'Dorée', '#ffd27a']];
  body.append(h('p', { class: 'prompt' }, '🐾 Muezza a déposé trois enveloppes devant toi ce matin. Laquelle ouvres-tu ?'),
    h('div', { class: 'gh-env' }, ...pick3.map(([t, kind, id], i) => h('button', { class: 'gh-envel' + (fait.includes(i) ? ' fait' : ''), type: 'button', style: `--c:${COUL[i][2]}`, 'data-testid': 'gh-env-' + i, onclick: () => {
      if (!fait.includes(i)) { fait.push(i); save(); } if (fait.length === 3) reussi('gh-missions-' + j, body);
      talk('Mission : ' + t + ' !', false); setTimeout(() => (kind === 'go' ? go(id) : openP(id)), 700); } }, h('span', { class: 'pa-ic' }, '✉️'), h('b', null, COUL[i][0] + ' ' + COUL[i][1]), h('small', null, t)))),
    h('p', { class: 'muted' }, 'Tu peux toujours partir librement dans le monde de ton choix depuis l’Atlas vivant.'));
  talk('Muezza a préparé trois aventures pour toi aujourd’hui !', false);
}

// ---------- l'album de famille (vraies photos) ----------
export const ALBUM = [['papa_marrakech2.jpg', 'Un grand sourire avec Papa à Marrakech ❤️'], ['h26_papa_hiver.jpg', 'Papa et nous trois en hiver (janvier 2026) ❄️'], ['papa_jemaa.jpg', 'Sur la place Jemaa el-Fna avec Papa 🌙'], ['h24_papa_caftans.jpg', 'En caftan avec Papa et Hajar (août 2024) ✨'], ['papa_vent_2024.jpg', 'Du vent plein les cheveux avec Papa (août 2024) 🌬️'], ['ski_papa_2025.jpg', 'Au ski avec Papa et Hajar (février 2025) ⛷️'], ['papa_soumaya.jpg', 'Papa et moi, en jaune 💛'], ['papa_docteur.jpg', 'Avec Papa le docteur 🩺']];
function album(body, talk) {
  const big = h('img', { class: 'gh-photo', alt: '', src: A('photos/' + ALBUM[0][0]) }); const leg = h('p', { class: 'prompt' }, ALBUM[0][1]);
  body.append(h('div', { class: 'gh-album' }, big, leg), h('div', { class: 'gh-mini' }, ...ALBUM.map(([f, t]) => h('button', { class: 'gh-th', type: 'button', onclick: () => { big.src = A('photos/' + f); leg.textContent = t; Sfx.tap(); } }, h('img', { src: A('photos/' + f), alt: t })))),
    h('h3', null, '🚗 Un souvenir animé'));
  film(body, 'gh_papa_voiture.webm', { subs: [[0, 5, 'Souvenir', 'Papa en balade, cheveux au vent ☀️']] });
  reussi('gh-album', body); talk('L’album de la famille : les plus beaux souvenirs avec Papa, Hajar et Zakaria.', false);
}

// ---------- le message secret de Papa ----------
const SECRET = 'Ma Soumaya, tu as découvert des endroits que personne ne connaissait. Mais ce que j’aime le plus chez toi, c’est ta curiosité, ton intelligence et ta façon de ne jamais abandonner. Je suis fier de toi. Papa.';
function secretPapa(body) {
  film(body, 'gh_papa_message.webm', { auto: true, subs: [[0.2, 14, 'Papa', SECRET]], onEnd: () => reussi('gh-secret-papa', body) });
  body.append(h('div', { class: 'pa-lettre' }, h('p', null, SECRET)));
}

// ---------- la dalle (souterrains) : il faut la clé du vase ----------
function dalle(body, talk) {
  const g = G();
  if (!g.cle) { body.append(h('p', { class: 'prompt' }, '🐾 Muezza gratte une dalle près du grand tapis bleu… Il y a une petite serrure !'), h('p', { class: 'muted' }, 'La clé est cachée dans l’un des vases de fleurs du hall. Trouve-la, puis reviens ici.'));
    talk('Une serrure dans le sol ! Il me faut une clé…', false); return; }
  film(body, 'gh_souterrains.webm', { auto: true, subs: [[9.5, 14, 'Soumaya', 'Un escalier secret sous le château ! Viens, mon petit chat…']], onEnd: () => go('sous') });
  body.append(row(btn('Descendre ➜', () => go('sous'), 'primary', 'gh-descendre')));
}

// ---------- une salle des univers secrets ----------
function salle(k) {
  const r = [...CITE, ...SOUS].find((x) => x.k === k); if (!r) return;
  panneau(r.ic + ' ' + r.t, [['salle', r.ic + ' Explorer', (body, talk) => {
    body.append(h('img', { class: 'pa-banner', src: A('salles/' + k + '.webp'), alt: r.t }), h('p', { class: 'gh-desc' }, r.d), h('p', { class: 'muted' }, '📘 ' + r.m));
    const z = h('div'); body.append(z);
    qcm(z, talk, shuffle(r.q).map(([q, a, f, why]) => ({ q, opts: [a, ...f], why })), (ok) => {
      if (ok >= 3) { reussi('gh-salle-' + k, z); burst(z); }
      if (k === 'papa') z.append(row(btn('🩺 Ouvrir la porte du bureau de Papa', () => openP('urgences-papa'), 'primary')));
    });
    talk(r.d, false);
  }]], { sous: r.m, cls: 'pa-panel' });
}

export function open(arg) {
  Voice.hush(); stopAll();
  if (arg.startsWith('salle-')) return salle(arg.slice(6));
  const TABS = { cle: ['🗝️ La clé ancienne', (b, t) => { prendreCle(); b.append(h('p', { class: 'prompt' }, '🗝️ Tu as trouvé une clé ancienne dans le vase !'), h('p', { class: 'muted' }, 'Muezza gratte souvent une dalle près du grand tapis bleu… Il y aurait une serrure ?')); t('Une clé ancienne ! À quoi peut-elle servir ?', false); }], atlas: ['📖 L’Atlas vivant', atlas], vitrail: ['💎 Le grand vitrail', vitrail], missions: ['✉️ Les missions du jour', missions], album: ['📸 L’album de famille', album], 'secret-papa': ['💌 Le message de Papa', secretPapa], dalle: ['🗝️ La dalle secrète', dalle] };
  const k = TABS[arg] ? arg : 'atlas';
  const list = ['atlas', 'vitrail', 'missions', 'album'].map((x) => [x, TABS[x][0], (b, t) => { stopAll(); TABS[x][1](b, t); }]);
  if (!['atlas', 'vitrail', 'missions', 'album'].includes(k)) list.unshift([k, TABS[k][0], (b, t) => { stopAll(); TABS[k][1](b, t); }]);
  panneau('👑 Le Grand Hall des Mille Destinées', list, { first: k, sous: 'Le cœur de Soumaya Academy : l’Atlas, les cristaux, les missions et les souvenirs.', cls: 'pa-panel' });
  const panel = document.querySelector('.pa-panel');
  if (panel) { const mo = new MutationObserver(() => { if (!panel.isConnected) { mo.disconnect(); stopAll(); } }); mo.observe(document.body, { childList: true, subtree: true }); }
}
/** Le vase gauche donne la clé ancienne (appelé après la cinématique du vase). */
export function prendreCle() { const g = G(); if (!g.cle) { g.cle = true; save(); UI.toast('🗝️ Tu as trouvé une clé ancienne dans le vase !'); } }
