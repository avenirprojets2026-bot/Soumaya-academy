// La chambre de Hajar : son univers (squishies, doudous, coiffeuse, petite cuisine, tapis de gym).
// Jeux P2 : soustraire en barrant, positions et tailles, ranger par catégorie, recettes et doubles, roulades et comptage.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';
import { asset } from './asset.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.chambre = b.chambre || { ok: {} }; return b.chambre; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const SQ = ['🍩', '🍓', '🐻', '🍰', '🐱', '🦄', '🍑', '🐰', '🧁', '🐸'];

// ---------- 1. les squishies : barrer pour soustraire ----------
function squishies(body, talk) {
  let n = 0, ok = 0; const N = 6; const zone = h('div');
  const ask = () => {
    if (n >= N) { zone.replaceChildren(h('p', { class: 'prompt' }, `${ok} / ${N} !`)); if (ok >= N - 1) { done('squishies'); Sfx.win(); burst(body); } encore(zone, () => squishies(body, talk)); return; }
    n++; const tot = ri(5, n > 3 ? 18 : 10), moins = ri(1, Math.min(9, tot - 1)), e = pick(SQ); let barres = 0;
    const msg = h('p', { class: 'muted' }, `Touche ${moins} squishies pour les barrer.`), host = h('div');
    const grid = h('div', { class: 'ch-sq' }, ...Array.from({ length: tot }, () => { const b = h('button', { class: 'ch-sqi', type: 'button', onclick: () => {
      if (b.classList.contains('x') || barres >= moins) return; b.classList.add('x'); barres++; Sfx.tap();
      if (barres === moins) { msg.textContent = 'Compte ceux qui restent !'; pave(host, talk, [{ q: `${tot} − ${moins} = ?`, a: tot - moins, why: `Il reste ${tot - moins} squishies.` }], (o) => { ok += o; setTimeout(ask, 400); }); } } }, e); return b; }));
    const q = `Hajar a ${tot} squishies. Elle en donne ${moins} à Zakaria. Combien lui en reste-t-il ?`;
    zone.replaceChildren(h('p', { class: 'prompt' }, q), grid, msg, host); talk(q);
  };
  body.replaceChildren(zone); ask();
}

// ---------- 2. les doudous : positions, tailles, rangs ----------
const DOUDOUS = [['🐰', 'le lapin'], ['🐻', 'l’ourson'], ['🐱', 'le chat'], ['🦄', 'la licorne'], ['🐶', 'le chien'], ['🐼', 'le panda']];
function doudous(body, talk) {
  const L = [];
  for (let k = 0; k < 3; k++) { const row = shuffle(DOUDOUS).slice(0, 5), r = ri(0, 4), ord = ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième'][r];
    L.push({ q: `Sur l’étagère, quel est le ${ord} doudou en partant de la gauche ?`, pic: () => h('div', { class: 'ch-row' }, h('span', { class: 'ch-arrow' }, '👉'), ...row.map((d) => h('span', null, d[0]))), opts: [row[r][1], ...shuffle(row.filter((_, i) => i !== r)).slice(0, 2).map((d) => d[1])], why: `On compte depuis la gauche : le ${ord}, c’est ${row[r][1]}.` }); }
  const [a, b] = shuffle(DOUDOUS).slice(0, 2), pos = pick([['sur', 'est posé sur'], ['sous', 'est caché sous'], ['à côté de', 'est à côté de'], ['dans', 'est dans']]);
  const pic = () => { const box = h('div', { class: 'ch-pos' }); const lit = h('span', { class: 'ch-lit' }, '🛏️'), d = h('span', { class: 'ch-d' }, a[0]);
    if (pos[0] === 'sur') box.append(h('div', null, d), lit); else if (pos[0] === 'sous') box.append(lit, h('div', null, d)); else if (pos[0] === 'dans') box.append(h('div', { class: 'ch-in' }, '🧺', h('small', null, a[0]))); else box.append(h('div', { class: 'ch-side' }, lit, d)); return box; };
  L.push({ q: `Où est ${a[1]} ?`, pic, opts: shuffle(['sur', 'sous', 'à côté de', 'dans']).sort((x) => (x === pos[0] ? -1 : 1)).map((x) => `${x} ${pos[0] === 'dans' && x === 'dans' ? 'le panier' : 'le lit'}`), why: `${a[1][0].toUpperCase() + a[1].slice(1)} ${pos[1]} ${pos[0] === 'dans' ? 'le panier' : 'le lit'}.` });
  L[L.length - 1].opts = [L[L.length - 1].opts[0], ...L[L.length - 1].opts.slice(1)];
  const tailles = shuffle([['petit', 1.2], ['moyen', 2], ['grand', 3]]), cible = pick(['le plus grand', 'le plus petit']);
  const bon = cible === 'le plus grand' ? tailles.findIndex((t) => t[0] === 'grand') : tailles.findIndex((t) => t[0] === 'petit');
  L.push({ q: `Quel ourson est ${cible} ?`, pic: () => h('div', { class: 'ch-row' }, ...tailles.map((t, i) => h('span', { style: `font-size:${t[1]}rem` }, '🐻', h('sub', null, String(i + 1))))), opts: [`l’ourson ${bon + 1}`, ...[0, 1, 2].filter((i) => i !== bon).map((i) => `l’ourson ${i + 1}`)], why: `C’est l’ourson ${bon + 1}.` });
  const host = h('div'); body.replaceChildren(host); qcm(host, talk, L, (ok) => { if (ok >= L.length - 1) done('doudous'); encore(body, () => doudous(body, talk)); });
}

// ---------- 3. la coiffeuse : ranger ses affaires ----------
const AFF = [['✏️', 'les crayons', 0], ['📒', 'le cahier', 0], ['🖍️', 'les marqueurs', 0], ['📏', 'la latte', 0], ['✂️', 'les ciseaux', 0],
  ['🪥', 'la brosse à dents', 1], ['🧼', 'le savon', 1], ['🧴', 'le shampoing', 1], ['🪮', 'le peigne', 1],
  ['💅', 'le vernis à ongles', 2], ['🎀', 'les barrettes', 2], ['🌸', 'le parfum', 2], ['🎭', 'le masque de beauté', 2]];
function coiffeuse(body, talk) {
  const pool = shuffle(AFF).slice(0, 9); let k = 0, ok = 0; const BINS = ['📚 Tiroir de l’école', '🛁 Tiroir de la salle de bain', '💄 Tiroir beauté'];
  const card = h('div', { class: 'ch-card' }), why = h('p', { class: 'muted' });
  const btns = BINS.map((l, j) => h('button', { class: 'btn ch-bin', type: 'button', onclick: (e) => { const it = pool[k]; if (!it) return; btns.forEach((b) => { b.disabled = true; }); const g = it[2] === j; e.currentTarget.classList.add(g ? 'right' : 'wrong');
    if (g) { ok++; Sfx.coin(); } else Sfx.tap(); why.textContent = `${g ? 'Bravo !' : 'Oups !'} ${it[1][0].toUpperCase() + it[1].slice(1)} va dans le ${BINS[it[2]].slice(3).toLowerCase()}.`; talk(why.textContent, false); k++; setTimeout(show, 1900); } }, l));
  const show = () => { if (k >= pool.length) { card.replaceChildren(h('b', null, `${ok} / ${pool.length} bien rangés !`)); btns.forEach((b) => { b.disabled = true; }); if (ok >= pool.length - 1) { done('coiffeuse'); Sfx.win(); burst(body); } encore(body, () => coiffeuse(body, talk)); return; }
    const it = pool[k]; card.replaceChildren(h('span', { class: 'ch-big' }, it[0]), h('b', null, it[1])); why.textContent = ''; Voice.speak(it[1]); btns.forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); }); };
  body.replaceChildren(h('p', { class: 'prompt' }, 'Les nouveaux tiroirs sont arrivés ! Aide Hajar à ranger chaque chose.'), card, h('div', { class: 'actions wrap' }, ...btns), why);
  talk('Les nouveaux tiroirs sont arrivés ! Aide Hajar à ranger ses affaires.'); show();
}

// ---------- 4. la petite cuisine : recettes ----------
const RECETTES = [
  { n: 'les crêpes', e: '🥞', etapes: ['Casser les œufs dans le saladier', 'Ajouter la farine et le lait', 'Mélanger avec le fouet', 'Cuire dans la poêle'] },
  { n: 'les cupcakes', e: '🧁', etapes: ['Mélanger le beurre et le sucre', 'Ajouter les œufs et la farine', 'Verser dans les moules', 'Cuire au four', 'Décorer avec de la crème'] },
  { n: 'la salade de fruits', e: '🍓', etapes: ['Laver les fruits', 'Éplucher les bananes', 'Couper les fruits en morceaux', 'Mélanger dans un bol'] },
];
function cuisine(body, talk) {
  const r = pick(RECETTES); const zone = h('div'); let ordre = []; const melange = shuffle(r.etapes.map((t, i) => [t, i]));
  const liste = h('ol', { class: 'ch-ol' }), opts = h('div', { class: 'ch-steps' });
  const draw = () => { liste.replaceChildren(...ordre.map(([t]) => h('li', null, t))); opts.replaceChildren(...melange.filter((m) => !ordre.includes(m)).map((m) => h('button', { class: 'btn ch-step', type: 'button', onclick: () => {
    if (m[1] !== ordre.length) { Sfx.tap(); talk('Hmm, pas encore cette étape. Qu’est-ce qu’on fait d’abord ?', false); return; } ordre.push(m); Sfx.coin(); draw();
    if (ordre.length === r.etapes.length) { talk(`Miam ! ${r.n[0].toUpperCase() + r.n.slice(1)} sont prêt${r.n.startsWith('la') ? 'e' : 's'} ! Maintenant, un petit calcul de cuisinière.`, false); setTimeout(calc, 1600); } } }, m[0]))); };
  const calc = () => { const host = h('div'); zone.append(host); const oeufs = ri(2, 6), parts = ri(2, 5);
    pave(host, talk, [{ q: `La recette demande ${oeufs} œufs. Hajar veut faire le double. Combien d’œufs faut-il ?`, a: 2 * oeufs, why: `Le double de ${oeufs}, c’est ${oeufs} + ${oeufs} = ${2 * oeufs}.` },
      { q: `Elle prépare ${parts * 2} ${r.e} et en mange la moitié avec Soumaya. Combien en mangent-elles ?`, a: parts, why: `La moitié de ${parts * 2}, c’est ${parts}.` },
      { q: `Le gâteau cuit 30 minutes. Il a déjà cuit 10 minutes. Combien de minutes encore ?`, a: 20, why: '30 − 10 = 20 minutes.' }], (ok) => { if (ok >= 2) { done('cuisine'); Sfx.win(); burst(body); } encore(body, () => cuisine(body, talk)); }); };
  zone.append(h('p', { class: 'prompt' }, `${r.e} Chef Hajar prépare ${r.n} ! Touche les étapes dans le bon ordre.`), liste, opts);
  body.replaceChildren(zone); draw(); talk(`Chef Hajar prépare ${r.n} ! Remets les étapes dans le bon ordre.`);
}

// ---------- 5. le tapis de gym : roulades et sport ----------
function gym(body, talk) {
  // vidéos 3D de Hajar (assets/cine/gym_*.webm) jouées sur le tapis ; image fixe au repos
  const hero = h('img', { class: 'ch-hero', src: 'assets/sprites/soumaya/saut_joint.webp', alt: 'Hajar' });
  const vid = h('video', { class: 'ch-gymvid', playsinline: '', muted: '', preload: 'auto', hidden: true }); vid.muted = true;
  const stage = h('div', { class: 'ch-mat ch-mat3d' }, hero, vid); const nb = { roll: 0, roue: 0, pirouette: 0, pont: 0 }; const cpt = h('b', { class: 'ch-cpt' }, '0 figure');
  const FICH = { roll: 'gym_roulade', roue: 'gym_roue', pirouette: 'gym_pirouette', pont: 'gym_pont' };
  vid.addEventListener('ended', () => { vid.hidden = true; hero.hidden = false; });
  const fig = (k) => { nb[k]++; const tot = Object.values(nb).reduce((a, b) => a + b, 0); cpt.textContent = `${tot} figure${tot > 1 ? 's' : ''}`; Sfx.coin();
    vid.src = `assets/cine/${FICH[k]}.webm`; vid.hidden = false; hero.hidden = true; vid.currentTime = 0;
    vid.play().catch(() => { vid.hidden = true; hero.hidden = false; hero.className = 'ch-hero'; void hero.offsetWidth; hero.classList.add(k); });
    if (tot === 6) talk('Six figures ! Roulades, roues, pirouettes et ponts, comme avec Soumaya !', false); };
  const host = h('div');
  const L = shuffle([
    { q: 'Hajar fait 3 roulades, puis encore 4. Combien de roulades en tout ?', a: 7, why: '3 + 4 = 7 roulades.' },
    { q: 'Hajar saute à la corde : 10, 20, 30… Elle compte de 10 en 10. Quel nombre vient après 30 ?', a: 40, why: 'De 10 en 10 : 30, 40.' },
    { q: 'Il y a 12 ballons dans le panier. Hajar en lance 5. Combien en reste-t-il ?', a: 7, why: '12 − 5 = 7 ballons.' },
    { q: 'Hajar fait 2 roulades à chaque essai. Elle fait 4 essais. Combien de roulades ?', a: 8, why: '2 + 2 + 2 + 2 = 8 roulades.' },
    { q: 'Au cours de gym, il y a 9 filles et 8 garçons. Combien d’enfants en tout ?', a: 17, why: '9 + 8 = 17 enfants.' },
    { q: 'Hajar court 5 tours de salle et Soumaya 3 tours de plus. Combien de tours pour Soumaya ?', a: 8, why: '5 + 3 = 8 tours.' },
    { q: 'Hajar fait 4 roues et 5 pirouettes. Combien de figures en tout ?', a: 9, why: '4 + 5 = 9 figures.' },
    { q: 'Hajar et Soumaya font chacune 3 ponts. Combien de ponts en tout ?', a: 6, why: '3 + 3 = 6 ponts.' },
    { q: 'Hajar fait 10 pirouettes. Elle en rate 2. Combien de pirouettes réussies ?', a: 8, why: '10 − 2 = 8 pirouettes.' },
  ]).slice(0, 4);
  body.replaceChildren(h('p', { class: 'prompt' }, '🤸 Le tapis de gym : roulade, roue, pirouette ou pont ? Choisis une figure !'), stage, h('div', { class: 'actions wrap' }, ...[['roll', '🤸 Roulade'], ['roue', '🌀 La roue'], ['pirouette', '💫 Pirouette'], ['pont', '🌈 Le pont']].map(([k, l]) => h('button', { class: 'btn' + (k === 'roll' ? ' primary' : ''), type: 'button', 'data-testid': 'ch-' + k, onclick: () => fig(k) }, l)), cpt), host);
  talk('Hajar adore la gym ! Fais-lui faire des roulades, des roues, des pirouettes et des ponts, puis réponds aux questions.');
  pave(host, talk, L, (ok) => { if (ok >= 3) { done('gym'); Sfx.win(); burst(body); } encore(body, () => gym(body, talk)); });
}


// ---------- 6. le petit sac de Hajar : compter ses euros ----------
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
function sacSvg() { const s = sv('svg', { viewBox: '0 0 200 160', class: 'ch-sac' });
  // chaîne dorée, anse en cuir, sac bordeaux en daim à rabat, 2 lanières à boucles dorées, fermoir doré
  s.append(sv('path', { d: 'M38,72 C20,10 180,10 162,72', fill: 'none', stroke: '#e2b84a', 'stroke-width': 4, 'stroke-dasharray': '6 3', 'stroke-linecap': 'round' }),
    sv('path', { d: 'M78,58 C78,32 122,32 122,58', fill: 'none', stroke: '#4a1219', 'stroke-width': 8, 'stroke-linecap': 'round' }),
    sv('rect', { x: 34, y: 56, width: 132, height: 92, rx: 8, fill: '#5e1a27' }),
    sv('path', { d: 'M34,64 Q34,56 42,56 L158,56 Q166,56 166,64 L166,112 L34,112 Z', fill: '#6f2231' }),
    sv('rect', { x: 34, y: 108, width: 132, height: 5, fill: '#4a1219' }));
  [60, 140].forEach((x) => s.append(sv('rect', { x: x - 6, y: 56, width: 12, height: 72, rx: 2, fill: '#4a1219' }), sv('rect', { x: x - 9, y: 116, width: 18, height: 6, rx: 2, fill: '#e2b84a' })));
  s.append(sv('rect', { x: 88, y: 94, width: 24, height: 18, rx: 2, fill: '#e2b84a', stroke: '#b8892a', 'stroke-width': 2 }));
  [[38, 72], [162, 72], [40, 140], [160, 140]].forEach(([x, y]) => s.append(sv('circle', { cx: x, cy: y, r: 3.5, fill: '#f0cf6a' }))); return s; }
const MONNAIE = [[1, '🪙 1 €'], [2, '🪙 2 €'], [5, '💶 5 €'], [10, '💶 10 €']];
function sac(body, talk) {
  const L = Array.from({ length: 5 }, (_, i) => { const pieces = Array.from({ length: ri(2, 5) }, () => pick(i < 2 ? MONNAIE.slice(0, 3) : MONNAIE)); const tot = pieces.reduce((a, p) => a + p[0], 0);
    if (i % 2 === 0) return { q: 'Combien d’euros y a-t-il dans le sac de Hajar ?', a: tot, pic: () => h('div', { class: 'ch-coins' }, ...pieces.map((p) => h('span', null, p[1]))), why: `${pieces.map((p) => p[0]).join(' + ')} = ${tot} €.` };
    const prix = ri(1, tot); return { q: `Dans son sac, Hajar a ${tot} €. Elle achète un squishy à ${prix} €. Combien lui reste-t-il ?`, a: tot - prix, pic: () => h('div', { class: 'ch-coins' }, ...pieces.map((p) => h('span', null, p[1])), h('span', null, `🍩 ${prix} €`)), why: `${tot} − ${prix} = ${tot - prix} €.` }; });
  const host = h('div'); body.replaceChildren(h('div', { class: 'ch-sacw' }, sacSvg(), h('p', { class: 'muted' }, '👜 Le joli sac bordeaux de Hajar, avec ses clous dorés ! Que contient-il aujourd’hui ?')), host);
  talk('Voici le joli sac de Hajar ! On compte ses euros ?');
  pave(host, talk, L, (ok) => { if (ok >= 4) { done('sac'); Sfx.win(); burst(body); } encore(body, () => sac(body, talk)); });
}


// ---------- 7. le dressing : la coquette Hajar ----------
const TENUE = { haut: [['✨', 'la veste à paillettes'], ['👚', 'le t-shirt rose'], ['🧥', 'la veste en fourrure blanche'], ['🧶', 'le gilet gris']], bas: [['💜', 'la robe violette'], ['👗', 'la robe rayée'], ['👖', 'le jean large'], ['🩰', 'la jupe de danse']],
  pieds: [['🌟', 'les baskets lumineuses'], ['👡', 'les sandales'], ['🥾', 'les bottes'], ['👟', 'les baskets']], sac: [['👜', 'le sac bordeaux'], ['👛', 'le petit porte-monnaie'], ['🎒', 'le sac à dos']] };
// ---------- 7 bis. la météo du dressing : la bonne tenue → Hajar s'habille (film) ----------
export const METEO = [
  { k: 'soleil', emo: '☀️', ciel: 'Le soleil brille très fort, il fait chaud.', nom: 'Il fait soleil et chaud', faux: ['Il neige', 'Il pleut'],
    ok: '👒 une robe d’été, un chapeau de soleil et des sandales', bad: ['🧥 un gros manteau et des bottes de neige', '☂️ un imperméable et des bottes de pluie'],
    why: 'Quand il fait chaud, on met des vêtements légers et on protège sa tête du soleil.', fin: 'Hajar est prête pour le soleil !' },
  { k: 'pluie', emo: '🌧️', ciel: 'De grosses gouttes tombent du ciel, tout est mouillé.', nom: 'Il pleut', faux: ['Il fait soleil', 'Il neige'],
    ok: '☂️ un imperméable, des bottes de pluie et un parapluie', bad: ['👡 une robe d’été et des sandales', '🩱 un maillot de bain'],
    why: 'Sous la pluie, l’imperméable, les bottes et le parapluie gardent Hajar bien au sec.', fin: 'Hajar peut sauter dans les flaques !' },
  { k: 'neige', emo: '❄️', ciel: 'Des flocons blancs tombent, il fait très froid.', nom: 'Il neige et il fait froid', faux: ['Il fait chaud', 'Il y a du vent chaud'],
    ok: '🧣 un manteau chaud, un bonnet, une écharpe, des moufles et des bottes', bad: ['👒 un chapeau de soleil et des sandales', '🩳 un short et un t-shirt'],
    why: 'Quand il neige, on se couvre bien : manteau, bonnet, écharpe, moufles et bottes chaudes.', fin: 'Hajar n’aura pas froid dans la neige !' },
  { k: 'vent', emo: '🍂', ciel: 'Le vent souffle fort, les feuilles orange s’envolent, il fait frais.', nom: 'Il y a du vent, c’est l’automne', faux: ['Il fait très chaud', 'Il neige'],
    ok: '🧥 une veste à capuche, un pull, un jean, une écharpe et des bottines', bad: ['👙 un maillot et des tongs', '👗 une robe légère sans manches'],
    why: 'En automne, il fait frais et venteux : une veste, un pull et une écharpe, c’est parfait.', fin: 'Hajar est prête pour le vent d’automne !' },
];
export function meteoFilm(m, after) {
  const v = h('video', { src: asset(`assets/cine/hdress_${m.k}.webm`), playsinline: '', autoplay: '', 'data-testid': 'hm-film-vid' });
  const fin = () => { try { v.pause(); } catch (e) { /* ignoré */ } if (!wrap.isConnected) return; wrap.remove(); if (after) after(); };
  const wrap = h('div', { class: 'hm-film', role: 'dialog', 'aria-label': 'Hajar s’habille' }, h('p', null, `${m.emo} ${m.fin}`), v,
    h('button', { class: 'btn primary', type: 'button', onclick: fin, 'data-testid': 'hm-film-fin' }, 'Continuer ▶'));
  v.addEventListener('ended', () => setTimeout(fin, 800));
  document.body.append(wrap); v.play().catch(() => {});
}
function meteo(body, talk) {
  const st = ST(); st.meteo = st.meteo || {}; const vus = () => Object.keys(st.meteo).length;
  const restants = METEO.filter((m) => !st.meteo[m.k]); const m = pick(restants.length ? restants : METEO);
  const zone = h('div', { class: 'hm-zone' });
  const carte = h('div', { class: 'hm-ciel hm-' + m.k }, h('span', { class: 'hm-emo' }, m.emo), h('p', null, m.ciel));
  const etape2 = () => {
    zone.append(h('p', { class: 'prompt' }, '👗 Alors, que met Hajar pour sortir ?'));
    const opts = shuffle([m.ok, ...m.bad]);
    const box = h('div', { class: 'hm-opts' }, ...opts.map((o) => h('button', { class: 'btn hm-opt', type: 'button', 'data-ok': o === m.ok ? '1' : '0', onclick: (e) => {
      if (o !== m.ok) { e.currentTarget.classList.add('ko'); Sfx.ko && Sfx.ko(); talk('Hmm… regarde bien le temps qu’il fait dehors et essaie encore !', false); return; }
      box.querySelectorAll('button').forEach((b) => { b.disabled = true; }); e.currentTarget.classList.add('primary');
      Sfx.win(); burst(body); talk(`Bravo ! ${m.why} Hajar file dans son dressing…`, false);
      const neuf = !st.meteo[m.k]; st.meteo[m.k] = true; S.save(); if (neuf) star(1); if (vus() >= METEO.length) done('meteo');
      setTimeout(() => meteoFilm(m), 1300);
      zone.append(h('p', { class: 'muted' }, `🎬 Tenues découvertes : ${vus()} / ${METEO.length}`), h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'hm-encore', onclick: () => meteo(body, talk) }, '🌦️ Une autre météo')));
    } }, o)));
    zone.append(box);
  };
  const q1 = shuffle([m.nom, ...m.faux]);
  const box1 = h('div', { class: 'hm-opts' }, ...q1.map((o) => h('button', { class: 'btn hm-opt', type: 'button', 'data-ok': o === m.nom ? '1' : '0', onclick: (e) => {
    if (o !== m.nom) { e.currentTarget.classList.add('ko'); talk('Pas tout à fait… regarde le ciel par la fenêtre !', false); return; }
    box1.querySelectorAll('button').forEach((b) => { b.disabled = true; }); e.currentTarget.classList.add('primary'); Sfx.coin(); etape2();
  } }, o)));
  zone.append(h('p', { class: 'prompt' }, '🌦️ La météo du dressing : Hajar regarde par la fenêtre. Quel temps fait-il ?'), carte, box1);
  body.replaceChildren(zone); talk('Hajar regarde par la fenêtre. Quel temps fait-il ? Choisis, puis aide-la à bien s’habiller !');
}

function dressing(body, talk) {
  const choix = {}; const zone = h('div'); const host = h('div');
  const look = h('div', { class: 'ch-look' }); const model = h('img', { class: 'ch-model', src: 'assets/sprites/soumaya/face.webp', alt: 'Hajar' });
  const drawLook = () => look.replaceChildren(...Object.keys(TENUE).map((k) => h('span', { class: 'ch-lk' }, choix[k] ? choix[k][0] : '❔')));
  const rows = Object.entries(TENUE).map(([k, l]) => h('div', { class: 'ch-dr' }, h('small', null, { haut: 'Le haut', bas: 'Le bas', pieds: 'Les chaussures', sac: 'Le sac' }[k]),
    ...l.map((o) => h('button', { class: 'btn small', type: 'button', onclick: (e) => { choix[k] = o; e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.classList.remove('primary')); e.currentTarget.classList.add('primary'); Sfx.tap(); drawLook(); } }, o[0] + ' ' + o[1]))));
  const defile = () => { if (Object.keys(choix).length < 4) { talk('Choisis d’abord un haut, un bas, des chaussures et un sac !', false); return; }
    model.src = 'assets/sprites/soumaya/marche_1.webp'; model.classList.remove('walk'); void model.offsetWidth; model.classList.add('walk'); Sfx.win(); burst(zone);
    talk(`Mesdames et messieurs, voici Hajar ! Elle porte ${choix.haut[1]}, ${choix.bas[1]}, ${choix.pieds[1]} et ${choix.sac[1]}. Magnifique !`);
    setTimeout(() => { model.src = 'assets/sprites/soumaya/salut.webp'; if (!host.childElementCount) quiz(); }, 2600); };
  const quiz = () => { host.append(h('p', { class: 'prompt' }, '👗 Le quiz de la coquette'));
    const Q = shuffle([
      { q: 'Il neige dehors ! Que met Hajar ?', opts: ['🧥 la veste en fourrure et 🥾 les bottes', '👗 la robe d’été et 👡 les sandales', '🩱 le maillot de bain'], why: 'Quand il neige, il faut une veste chaude et des bottes.' },
      { q: 'Il fait très chaud à la plage. Que met Hajar ?', opts: ['👒 un chapeau et 👡 des sandales', '🧣 une écharpe et 🧤 des gants', '🥾 des bottes de neige'], why: 'Au soleil, on protège sa tête et on met des sandales.' },
      { q: 'Il pleut beaucoup. Que prend Hajar ?', opts: ['☂️ un parapluie et 🥾 des bottes', '🕶️ des lunettes de soleil', '🩰 des chaussons de danse'], why: 'Sous la pluie : parapluie et bottes !' },
      { q: 'Continue le motif de la robe : 🌸 ⭐ 🌸 ⭐ 🌸 …', opts: ['⭐', '🌸', '❤️'], why: 'Le motif est fleur, étoile, fleur, étoile… Après la fleur vient l’étoile.' },
      { q: 'Continue la guirlande de la robe : 💗 💗 💜 💗 💗 💜 💗 …', opts: ['💗', '💜', '💙'], why: 'Deux cœurs roses, un violet… Il manque encore un cœur rose.' },
      { q: 'Hajar a 3 robes et 4 jupes. Combien de vêtements en tout ?', opts: ['7', '6', '12'], why: '3 + 4 = 7 vêtements.' },
      { q: 'Une paire de chaussettes, c’est 2 chaussettes. 3 paires, ça fait combien de chaussettes ?', opts: ['6', '3', '5'], why: '2 + 2 + 2 = 6 chaussettes.' },
      { q: 'Hajar se déguise en policière. Que porte-t-elle ?', opts: ['👮‍♀️ une casquette et un badge', '👑 une couronne et une cape', '🩱 un maillot de bain'], why: 'La policière porte une casquette et un badge.' },
      { q: 'Hajar se déguise en hôtesse de l’air. Où travaille-t-elle ?', opts: ['✈️ dans un avion', '🚒 dans un camion de pompiers', '🏥 à l’hôpital'], why: 'L’hôtesse de l’air accueille les passagers dans l’avion.' },
      { q: 'Hajar part au ski avec Soumaya. Que met-elle ?', opts: ['⛑️ un casque, des lunettes et une combinaison', '👙 un maillot et des tongs', '🩰 un tutu de danse'], why: 'Au ski, on protège sa tête et ses yeux, et on a bien chaud.' },
      { q: 'Hajar a 4 paires de baskets. Combien de chaussures en tout ?', opts: ['8', '4', '6'], why: '2 + 2 + 2 + 2 = 8 chaussures.' },
      { q: 'Quel vêtement met-on en premier ?', opts: ['🧦 les chaussettes', '👟 les baskets', 'les deux en même temps'], why: 'On met les chaussettes avant les chaussures !' },
    ]).slice(0, 5);
    qcm(host, talk, Q, (ok) => { const h2 = h('div'); host.append(h2);
      const p1 = ri(5, 12), p2 = ri(2, 8), donne = 20;
      pave(h2, talk, [{ q: `À la boutique, une robe coûte ${p1} € et un sac ${p2} €. Combien Hajar doit-elle payer ?`, a: p1 + p2, pic: () => h('div', { class: 'ch-coins' }, h('span', null, `👗 ${p1} €`), h('span', null, `👜 ${p2} €`)), why: `${p1} + ${p2} = ${p1 + p2} €.` },
        { q: `Elle donne ${donne} € pour une jupe à ${p1} €. Combien lui rend la vendeuse ?`, a: donne - p1, pic: () => h('div', { class: 'ch-coins' }, h('span', null, `💶 ${donne} €`), h('span', null, `🩰 ${p1} €`)), why: `${donne} − ${p1} = ${donne - p1} €.` }],
      (ok2) => { if (ok + ok2 >= 5) { done('dressing'); Sfx.win(); burst(body); } encore(body, () => dressing(body, talk)); }); }); };
  zone.append(h('p', { class: 'prompt' }, '👗 Le dressing de Hajar : choisis sa tenue du jour, puis lance le défilé !'),
    h('div', { class: 'ch-dress' }, h('div', { class: 'ch-podium' }, model, look), h('div', { class: 'ch-rows' }, ...rows)),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'ch-defile', onclick: defile }, '✨ Défilé !')));
  body.replaceChildren(zone, host); drawLook();
  talk('Hajar est une vraie coquette ! Aujourd’hui, aide-la à choisir sa tenue, puis place au défilé !');
}


// ---------- 8. les biscuits lettres : mots, lettre manquante, ordre alphabétique ----------
const MOTS = [['CHAT', '🐱'], ['LUNE', '🌙'], ['ROBE', '👗'], ['SAC', '👜'], ['LAPIN', '🐰'], ['GÂTEAU', '🎂'], ['POMME', '🍎'], ['FLEUR', '🌸'], ['SOLEIL', '☀️'], ['MER', '🌊'], ['BISCUIT', '🍪'], ['HAJAR', '💜']];
const bisc = (l, extra = {}) => h('button', { class: 'ch-bisc', type: 'button', ...extra }, l);
function biscuits(body, talk) {
  let etape = 0, ok = 0; const zone = h('div'); const N = 6;
  const fin = () => { zone.replaceChildren(h('p', { class: 'prompt' }, `🍪 ${ok} / ${N} ! Miam, quel goûter !`)); if (ok >= 5) { done('biscuits'); Sfx.win(); burst(body); } encore(body, () => biscuits(body, talk)); };
  const suivant = (g, msg) => { if (g) { ok++; Sfx.coin(); burst(zone); } else Sfx.tap(); talk(msg, false); etape++; setTimeout(next, 2300); };
  const motMystere = () => { const [m, e] = pick(MOTS.filter((x) => x[0].length <= 6)); const lettres = shuffle(m.split('').map((l, i) => [l, i])); let pose = '';
    const ligne = h('div', { class: 'ch-bline' }), tas = h('div', { class: 'ch-btas' });
    const draw = () => { ligne.replaceChildren(...m.split('').map((_, i) => h('span', { class: 'ch-bslot' }, pose[i] || ''))); };
    tas.append(...lettres.map(([l]) => bisc(l, { onclick: (ev) => { const b = ev.currentTarget; b.disabled = true; b.classList.add('pris'); pose += l; Sfx.tap(); draw();
      if (pose.length === m.length) suivant(pose === m, pose === m ? `Bravo ! Tu as écrit ${m.toLowerCase()} avec les biscuits !` : `Presque ! Le mot était ${m}.`); } })));
    zone.replaceChildren(h('p', { class: 'prompt' }, `🍪 Range les biscuits lettres pour écrire le mot : ${e}`), h('div', { class: 'ch-big' }, e), ligne, tas); draw(); Voice.speak('Range les biscuits lettres pour écrire le mot.'); };
  const manque = () => { const [m, e] = pick(MOTS); const i = ri(0, m.length - 1); const bon = m[i]; const opts = shuffle([bon, ...shuffle('AEIOULRSTMNPCB'.split('').filter((x) => x !== bon)).slice(0, 3)]);
    zone.replaceChildren(h('p', { class: 'prompt' }, `🍪 Oh non ! Hajar a croqué une lettre. Laquelle manque ? ${e}`), h('div', { class: 'ch-bline' }, ...m.split('').map((l, k) => h('span', { class: 'ch-bslot' + (k === i ? ' croque' : ' plein') }, k === i ? '?' : l))),
      h('div', { class: 'ch-btas' }, ...opts.map((l) => bisc(l, { onclick: () => suivant(l === bon, l === bon ? `Oui ! ${m.toLowerCase()} s’écrit avec un ${bon}.` : `Non, il manquait le ${bon} : ${m}.`) }))));
    Voice.speak('Hajar a croqué une lettre. Laquelle manque ?'); };
  const abc = () => { const ls = shuffle('ABCDEFGHIJKLMNOPRSTUV'.split('')).slice(0, 4); const ordre = [...ls].sort(); let k = 0;
    const ligne = h('div', { class: 'ch-bline' });
    zone.replaceChildren(h('p', { class: 'prompt' }, '🍪 Range les biscuits dans l’ordre de l’alphabet (A, B, C…) !'), ligne, h('div', { class: 'ch-btas' }, ...shuffle(ls).map((l) => bisc(l, { onclick: (ev) => { const b = ev.currentTarget;
      if (l !== ordre[k]) { Sfx.tap(); b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); talk(`Pas encore ! Quelle lettre vient avant ${l} dans l’alphabet ?`, false); b.dataset.err = 1; return; }
      b.disabled = true; b.classList.add('pris'); ligne.append(h('span', { class: 'ch-bslot plein' }, l)); k++; Sfx.tap();
      if (k === ordre.length) suivant(!zone.querySelector('[data-err]'), `${ordre.join(', ')} : c’est l’ordre de l’alphabet !`); } }))));
    Voice.speak('Range les biscuits dans l’ordre de l’alphabet.'); };
  const PLAN = [motMystere, manque, abc, motMystere, manque, abc];
  const next = () => { if (etape >= N) return fin(); PLAN[etape](); };
  body.replaceChildren(zone); talk('C’est l’heure du goûter ! Avec les biscuits lettres, on joue avec les mots.'); next();
}

// ---------- mes diplômes : récompense de la studieuse Hajar ----------
function diplomes() {
  const b = S.get(); const n = (k) => Object.keys((b[k] && b[k].ok) || {}).length;
  const L = [['chambre', '🎀 Diplôme de la chambre', 8], ['dessin', '🎨 Diplôme de l’artiste', 4], ['plage', '🏖️ Diplôme de la plage', 4], ['foire', '🎡 Diplôme de la fête foraine', 5]];
  const cards = L.map(([k, t, max]) => { const v = Math.min(n(k), max), ok = v >= max;
    return h('div', { class: 'ch-dipl' + (ok ? ' ok' : '') }, h('b', null, t), ok ? h('p', null, 'Décerné à Hajar, élève studieuse et brillante ! 🎓') : h('p', null, `${v} / ${max} jeux réussis`), h('div', { class: 'ch-bar' }, h('i', { style: `width:${(100 * v) / max}%` }))); });
  const nb = L.filter(([k, , max]) => n(k) >= max).length;
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel ch-panel' }, UI.closeButton(), h('h2', null, '🎓 Mes diplômes'), h('p', { class: 'muted' }, 'Réussis tous les jeux d’une salle pour gagner son diplôme.'), h('div', { class: 'ch-dipls' }, ...cards)), { label: 'Mes diplômes', onClose: () => Voice.stop() });
  Voice.speak(nb ? `Bravo Hajar ! Tu as déjà ${nb} diplôme${nb > 1 ? 's' : ''}. Tu es une élève studieuse !` : 'Voici ton mur des diplômes. Réussis tous les jeux d’une salle pour gagner son diplôme !');
}

// Mon premier exposé (vraie vidéo de Hajar, décembre 2024)
function expose() {
  const v = h('video', { src: asset('assets/cine/expose_pomme.webm'), controls: '', playsinline: '', preload: 'metadata', class: 'ch-expose', 'data-testid': 'ch-expose' });
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel ch-panel' }, UI.closeButton(), h('h2', null, '🍎 Mon exposé « La pomme »'), h('p', { class: 'muted' }, 'Décembre 2024 : mon tout premier exposé, devant toute la famille !'), v,
    h('p', null, 'La fleur du pommier, le pédoncule, la chair, la peau, le cœur, les pépins… et les pommes d’amour de la foire ! 🍏🍎')), { label: 'Mon exposé', onClose: () => { try { v.pause(); } catch (e) { /* */ } Voice.stop(); } });
  Voice.speak('Tu te souviens de ton exposé sur la pomme ? Tu étais une vraie maîtresse !');
}

export function open(tab = 'squishies') {
  if (tab === 'expose') return expose();
  if (tab === 'diplomes') return diplomes();
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['squishies', '🍩 Les squishies', squishies], ['doudous', '🧸 Les doudous', doudous], ['coiffeuse', '💄 La coiffeuse', coiffeuse], ['cuisine', '🧁 La cuisine', cuisine], ['gym', '🤸 La gym', gym], ['sac', '👜 Mon petit sac', sac], ['dressing', '👗 Mon dressing', dressing], ['meteo', '🌦️ La météo du dressing', meteo], ['biscuits', '🍪 Biscuits lettres', biscuits]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'ch-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel ch-panel' }, UI.closeButton(), h('h2', null, '🎀 La chambre de Hajar'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'La chambre de Hajar', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); const n = Object.keys(ST().ok).length; head.replaceChildren(n >= TABS.length ? h('b', { class: 'tb-badge' }, '🎀 Chambre parfaite !') : h('small', { class: 'muted' }, `${n}/${TABS.length} coins de la chambre réussis`));
    tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
