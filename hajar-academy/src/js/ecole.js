// L'école enchantée de Hajar : exercices de type « examens P2 / CE1 » (Belgique, FWB) — contenus originaux.
// Lecture, dictée, maths, algèbre (nombre caché, suites), géométrie, éveil (sciences, temps, espace), néerlandais, mini-examen.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.ecole = b.ecole || { ok: {}, best: 0 }; return b.ecole; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const card = (...c) => h('div', { class: 'ec-card' }, ...c);

// ---------- 1. LECTURE ----------
const TEXTES = [
  { t: 'Le chaton perdu', x: 'Ce matin, Hajar entend un petit miaou dans le jardin. Sous le buisson de lavande, il y a un chaton gris et blanc. Il tremble. Hajar lui apporte un bol de lait et une couverture. Le soir, Papa dit : « Il peut rester avec nous. » Hajar l’appelle Pompon.',
    q: [['Où Hajar trouve-t-elle le chaton ?', ['sous le buisson de lavande', 'dans la cuisine', 'à l’école']], ['Que lui apporte-t-elle ?', ['du lait et une couverture', 'une carotte', 'un ballon']], ['Comment s’appelle le chaton ?', ['Pompon', 'Muezza', 'Caramel']]] },
  { t: 'La grande course', x: 'Aujourd’hui, c’est la course de l’école. Hajar met ses baskets lumineuses. Au départ, elle est quatrième. Elle court vite, très vite ! Elle dépasse deux enfants. À l’arrivée, Soumaya l’applaudit très fort.',
    q: [['Quelles chaussures Hajar met-elle ?', ['ses baskets lumineuses', 'ses bottes', 'ses sandales']], ['Quelle est sa place au départ ?', ['quatrième', 'première', 'dixième']], ['Qui l’applaudit à l’arrivée ?', ['Soumaya', 'Zakaria', 'la maîtresse']]] },
  { t: 'Le gâteau d’anniversaire', x: 'Pour l’anniversaire de Zakaria, Hajar prépare un gâteau au chocolat. Elle casse trois œufs, ajoute la farine et le sucre. Elle mélange bien. Le gâteau cuit trente minutes. Zakaria souffle ses quatre bougies.',
    q: [['Pour qui est le gâteau ?', ['Zakaria', 'Papa', 'Soumaya']], ['Combien d’œufs Hajar casse-t-elle ?', ['trois', 'deux', 'cinq']], ['Quel âge a Zakaria ?', ['quatre ans', 'sept ans', 'trois ans']]] },
  { t: 'À la plage', x: 'En été, la famille part à la mer. Hajar construit un château de sable avec cinq tours. Soudain, une grosse vague arrive et emporte une tour. Hajar rit et recommence. Le soir, ils mangent une gaufre au kiosque.',
    q: [['Quand la famille part-elle à la mer ?', ['en été', 'en hiver', 'à Noël']], ['Combien de tours a le château au début ?', ['cinq', 'trois', 'dix']], ['Que mangent-ils le soir ?', ['une gaufre', 'une pizza', 'une soupe']]] },
  { t: 'Le coin arabe', x: 'Le samedi, Hajar va au cours d’arabe. Elle apprend à écrire les lettres. Aujourd’hui, c’est la lettre ba. Elle a un point en dessous. Hajar écrit dix fois la lettre dans son cahier. La maîtresse lui donne une étoile dorée.',
    q: [['Quel jour Hajar va-t-elle au cours d’arabe ?', ['le samedi', 'le lundi', 'le mercredi']], ['Où est le point de la lettre ba ?', ['en dessous', 'au-dessus', 'il n’y en a pas']], ['Que reçoit Hajar ?', ['une étoile dorée', 'un bonbon', 'un livre']]] },
];
const SONS = [['ou', ['la roue', 'le lit', 'la tasse']], ['on', ['le ballon', 'la pomme', 'le vélo']], ['an', ['la maman', 'le lion', 'la fée']], ['oi', ['le roi', 'le rat', 'la lune']], ['ch', ['le chat', 'le sac', 'le gant']],
  ['eau', ['le bateau', 'la robe', 'le pot']], ['gn', ['la montagne', 'le genou', 'la girafe']], ['ai', ['la fraise', 'la fille', 'le pied']], ['in', ['le lapin', 'le lit', 'la lune']], ['eu', ['le feu', 'le fil', 'la fée']]];
function lecture(body, talk) {
  const T = pick(TEXTES); const host = h('div');
  body.replaceChildren(h('p', { class: 'prompt' }, '📖 Lis bien le texte, puis réponds aux questions.'), card(h('b', null, T.t), h('p', { class: 'ec-texte' }, T.x)),
    h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => Voice.speakNow(T.x) }, '🔊 Écouter le texte')), host);
  talk('Lis bien le texte. Tu peux le relire autant que tu veux !', false);
  const sons = shuffle(SONS).slice(0, 3).map(([s, o]) => ({ q: `Dans quel mot entends-tu le son « ${s} » ?`, opts: o, why: `On entend « ${s} » dans ${o[0]}.` }));
  qcm(host, talk, [...T.q.map(([q, o]) => ({ q, opts: o, why: `C’est écrit dans le texte : ${o[0]}.` })), ...sons], (ok) => { if (ok >= 5) { done('lecture'); Sfx.win(); burst(body); } encore(body, () => lecture(body, talk)); });
}

// ---------- 2. DICTÉE ----------
const MOTS_DICTEE = [['chat', '🐱'], ['maison', '🏠'], ['école', '🏫'], ['lune', '🌙'], ['soleil', '☀️'], ['fleur', '🌸'], ['gâteau', '🎂'], ['poisson', '🐟'], ['lapin', '🐰'], ['robe', '👗'], ['bateau', '⛵'], ['château', '🏰'],
  ['ballon', '🎈'], ['fraise', '🍓'], ['papa', '👨'], ['maman', '👩'], ['avec', '🤝'], ['dans', '📦'], ['toujours', '♾️'], ['petit', '🐭'], ['grand', '🦒'], ['bonjour', '👋']];
const PHRASES = ['Le chat dort.', 'Hajar lit un livre.', 'Papa fait un gâteau.', 'La lune brille.', 'Je mange une fraise.', 'Le lapin saute.'];
const norm = (s) => s.trim().replace(/\s+/g, ' ').replace(/^./, (c) => c.toLowerCase());
function dictee(body, talk) {
  const L = [...shuffle(MOTS_DICTEE).slice(0, 5).map(([m, e]) => ({ m, e })), ...shuffle(PHRASES).slice(0, 2).map((m) => ({ m, e: '✏️', phrase: true }))]; let i = 0, ok = 0;
  const zone = h('div');
  const show = () => { if (i >= L.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `✏️ ${ok} / ${L.length} bien écrits !`)); if (ok >= 5) { done('dictee'); Sfx.win(); burst(body); } encore(body, () => dictee(body, talk)); return; }
    const it = L[i]; const inp = h('input', { class: 'ec-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-testid': 'ec-dictee' }); const fb = h('p', { class: 'muted' });
    const dire = () => Voice.speak(it.phrase ? it.m : `${it.m}. ${it.m}.`, { force: true });
    const valider = () => { if (!inp.value.trim()) return; const g = it.phrase ? inp.value.trim().replace(/\s+/g, ' ') === it.m : norm(inp.value) === it.m; inp.disabled = true; inp.classList.add(g ? 'right' : 'wrong');
      if (g) { ok++; Sfx.coin(); burst(zone); fb.textContent = 'Bravo, c’est parfait !'; } else { Sfx.tap(); fb.textContent = `On écrit : ${it.m}`; } i++; setTimeout(show, 2200); };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') valider(); });
    zone.replaceChildren(h('p', { class: 'prompt' }, it.phrase ? '✏️ Écoute la phrase et écris-la (majuscule et point !).' : '✏️ Écoute le mot et écris-le.'), card(h('span', { class: 'ch-big' }, it.e), h('small', null, `${i + 1} / ${L.length}`)),
      h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', 'data-testid': 'ec-reecouter', onclick: () => Voice.speakNow(it.phrase ? it.m : `${it.m}. ${it.m}.`) }, '🔊 Réécouter')), inp, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: valider }, '✅ Valider')), fb);
    setTimeout(() => { inp.focus(); dire(); }, 300); };
  body.replaceChildren(zone); show();
}

// ---------- 3. MATHS ----------
function genMaths() { const L = [];
  const a1 = ri(21, 68), b1 = ri(11, 30); L.push({ q: `${a1} + ${b1} = ?`, a: a1 + b1, why: `${a1} + ${b1} = ${a1 + b1}.` });
  const a2 = ri(35, 90), b2 = ri(6, 9); L.push({ q: `${a2} − ${b2} = ?`, a: a2 - b2, why: `${a2} − ${b2} = ${a2 - b2}.` });
  const t = pick([2, 5, 10]), k = ri(2, 10); L.push({ q: `${k} × ${t} = ?`, a: k * t, why: `${k} fois ${t}, c’est ${k * t}.` });
  const d = ri(6, 45); L.push(Math.random() < 0.5 ? { q: `Le double de ${d} = ?`, a: 2 * d, why: `${d} + ${d} = ${2 * d}.` } : { q: `La moitié de ${2 * d} = ?`, a: d, why: `${d} + ${d} = ${2 * d}, donc la moitié est ${d}.` });
  const dz = ri(2, 9), un = ri(0, 9); L.push({ q: `${dz} dizaines et ${un} unités, c’est quel nombre ?`, a: 10 * dz + un, why: `${dz} dizaines = ${10 * dz}, plus ${un} = ${10 * dz + un}.` });
  const m = ri(1, 3), cm = ri(5, 60); L.push({ q: `Un ruban de ${m} m et ${cm} cm. Combien de centimètres en tout ? (1 m = 100 cm)`, a: 100 * m + cm, why: `${m} m = ${100 * m} cm, + ${cm} cm = ${100 * m + cm} cm.` });
  const p = ri(3, 9), q2 = ri(2, 6); L.push({ q: `Hajar achète un cahier à ${p} € et un crayon à ${q2} €. Elle paie avec 20 €. Combien lui rend-on ?`, a: 20 - p - q2, why: `${p} + ${q2} = ${p + q2} ; 20 − ${p + q2} = ${20 - p - q2} €.` });
  return L; }
function maths(body, talk) { const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🔢 Maths : calcule avec le clavier magique.'), host); talk('À toi de calculer ! Additions, soustractions, tables, doubles, mesures et monnaie.');
  pave(host, talk, genMaths(), (ok) => { if (ok >= 5) { done('maths'); Sfx.win(); burst(body); } encore(body, () => maths(body, talk)); }); }

// ---------- 4. ALGÈBRE : le nombre caché, les suites, les égalités ----------
function genAlgebre() { const L = [];
  const a = ri(2, 9), c = a + ri(3, 9); L.push({ q: `🪄 Quel nombre se cache sous l’étoile ?  ${a} + ⭐ = ${c}`, a: c - a, why: `${a} + ${c - a} = ${c}.` });
  const b = ri(11, 40), s = ri(3, 9); L.push({ q: `🪄 ⭐ − ${s} = ${b}. Quel est le nombre caché ?`, a: b + s, why: `${b + s} − ${s} = ${b}.` });
  const x = ri(2, 6); L.push({ q: `🪄 ⭐ + ⭐ = ${2 * x}. Combien vaut une étoile ?`, a: x, why: `${x} + ${x} = ${2 * x}.` });
  const pas = pick([2, 3, 5, 10]), d0 = ri(1, 30); const su = [0, 1, 2, 3].map((i) => d0 + i * pas); L.push({ q: `Continue la suite : ${su.join(', ')}, …`, a: d0 + 4 * pas, why: `On ajoute ${pas} à chaque fois : ${d0 + 4 * pas}.` });
  const d1 = ri(60, 99), p1 = pick([2, 5, 10]); const sd = [0, 1, 2].map((i) => d1 - i * p1); L.push({ q: `La suite descend : ${sd.join(', ')}, …`, a: d1 - 3 * p1, why: `On enlève ${p1} à chaque fois : ${d1 - 3 * p1}.` });
  const e1 = ri(3, 8), e2 = ri(3, 8), e3 = ri(2, e1 + e2 - 1); L.push({ q: `Pour que la balance soit juste : ${e1} + ${e2} = ${e3} + ⭐`, a: e1 + e2 - e3, why: `${e1} + ${e2} = ${e1 + e2} et ${e3} + ${e1 + e2 - e3} = ${e1 + e2}.` });
  return L; }
function algebre(body, talk) { const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🪄 L’algèbre magique : trouve le nombre caché !'), host); talk('Abracadabra ! Des nombres se cachent sous les étoiles. Trouve-les !');
  pave(host, talk, genAlgebre(), (ok) => { if (ok >= 5) { done('algebre'); Sfx.win(); burst(body); } encore(body, () => algebre(body, talk)); }); }

// ---------- 5. GÉOMÉTRIE ----------
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
const FIG = { carré: (s) => s.append(sv('rect', { x: 30, y: 30, width: 80, height: 80, fill: '#b07cff' })), rectangle: (s) => s.append(sv('rect', { x: 15, y: 45, width: 110, height: 55, fill: '#5fd3f3' })),
  triangle: (s) => s.append(sv('polygon', { points: '70,20 125,115 15,115', fill: '#ff9ad5' })), cercle: (s) => s.append(sv('circle', { cx: 70, cy: 70, r: 50, fill: '#ffd23f' })),
  losange: (s) => s.append(sv('polygon', { points: '70,15 120,70 70,125 20,70', fill: '#3fb26b' })), hexagone: (s) => s.append(sv('polygon', { points: '40,20 100,20 130,70 100,120 40,120 10,70', fill: '#ff9f40' })) };
const figSvg = (k) => { const s = sv('svg', { viewBox: '0 0 140 140', class: 'ec-fig' }); FIG[k](s); return s; };
function grilleSvg(col, row) { const s = sv('svg', { viewBox: '0 0 170 170', class: 'ec-fig' }); const C = 'ABCD';
  for (let i = 0; i < 4; i++) { const t = sv('text', { x: 45 + i * 35, y: 18, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#1f2a44' }); t.textContent = C[i]; s.append(t); const r = sv('text', { x: 12, y: 50 + i * 35, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#1f2a44' }); r.textContent = i + 1; s.append(r); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) s.append(sv('rect', { x: 28 + i * 35, y: 28 + j * 35, width: 35, height: 35, fill: i === col && j === row ? '#ffd23f' : '#fff', stroke: '#9aa0aa' }));
  const st = sv('text', { x: 45 + col * 35, y: 52 + row * 35, 'text-anchor': 'middle', 'font-size': 20 }); st.textContent = '🐱'; s.append(st); return s; }
function geometrie(body, talk) {
  const host = h('div'); const figs = Object.keys(FIG); const cotes = { carré: 4, rectangle: 4, triangle: 3, losange: 4, hexagone: 6 };
  const f1 = pick(figs), f2 = pick(Object.keys(cotes)); const col = ri(0, 3), row = ri(0, 3);
  const L = [{ q: 'Comment s’appelle cette figure ?', opts: [f1, ...shuffle(figs.filter((x) => x !== f1)).slice(0, 2)], pic: () => figSvg(f1), why: `C’est un ${f1}.` },
    { q: 'Combien de côtés a cette figure ?', opts: [String(cotes[f2]), String(cotes[f2] + 1), String(cotes[f2] - 1)], pic: () => figSvg(f2), why: `Le ${f2} a ${cotes[f2]} côtés.` },
    { q: 'Dans quelle case est le chat ?', opts: ['ABCD'[col] + (row + 1), 'ABCD'[(col + 1) % 4] + (row + 1), 'ABCD'[col] + (((row + 1) % 4) + 1)], pic: () => grilleSvg(col, row), why: `Colonne ${'ABCD'[col]}, ligne ${row + 1} : ${'ABCD'[col]}${row + 1}.` },
    ...shuffle([{ q: 'Quel solide roule partout ?', opts: ['⚽ la boule', '🎲 le cube', '📦 le pavé'], why: 'La boule n’a que des surfaces courbes : elle roule.' },
      { q: 'Combien de faces a un cube ?', opts: ['6', '4', '8'], why: 'Le cube a 6 faces carrées.' }, { q: 'Une boîte de conserve a la forme d’un…', opts: ['cylindre', 'cône', 'cube'], why: 'C’est un cylindre.' },
      { q: 'Quelle figure n’a aucun coin ?', opts: ['le cercle', 'le carré', 'le triangle'], why: 'Le cercle n’a ni côté droit ni coin.' }]).slice(0, 2)];
  body.replaceChildren(h('p', { class: 'prompt' }, '📐 Géométrie : figures, solides et quadrillage.'), host); talk('Place à la géométrie ! Observe bien les formes.');
  qcm(host, talk, L, (ok) => { if (ok >= 4) { done('geometrie'); Sfx.win(); burst(body); } encore(body, () => geometrie(body, talk)); });
}

// ---------- 6. ÉVEIL : sciences, temps, espace ----------
const EVEIL = [
  { q: 'Avec quel sens goûte-t-on les aliments ?', opts: ['👅 le goût (la langue)', '👂 l’ouïe', '👃 l’odorat'], why: 'On goûte avec la langue.' },
  { q: 'Combien y a-t-il de saisons dans une année ?', opts: ['4', '12', '7'], why: 'Printemps, été, automne, hiver : 4 saisons.' },
  { q: 'Quel jour vient après mercredi ?', opts: ['jeudi', 'mardi', 'vendredi'], why: 'Lundi, mardi, mercredi, jeudi…' },
  { q: 'Combien de mois y a-t-il dans une année ?', opts: ['12', '10', '7'], why: 'De janvier à décembre : 12 mois.' },
  { q: 'De quoi une plante a-t-elle besoin pour grandir ?', opts: ['💧 d’eau et de lumière', '🍫 de chocolat', 'de rien du tout'], why: 'Une plante a besoin d’eau, de lumière et de terre.' },
  { q: 'Quand l’eau gèle, elle devient…', opts: ['🧊 de la glace', '💨 de la vapeur', '🪨 du sable'], why: 'Sous 0 degré, l’eau devient de la glace.' },
  { q: 'Où vit le poisson ?', opts: ['dans l’eau', 'dans un arbre', 'sous la terre'], why: 'Le poisson vit dans l’eau et respire avec ses branchies.' },
  { q: 'Que mange la vache ?', opts: ['de l’herbe', 'de la viande', 'des poissons'], why: 'La vache est herbivore : elle mange de l’herbe.' },
  { q: 'Comment se déplace l’oiseau ?', opts: ['il vole', 'il nage seulement', 'il rampe'], why: 'L’oiseau vole grâce à ses ailes.' },
  { q: 'Quelle est la capitale de la Belgique ?', opts: ['Bruxelles', 'Paris', 'Liège'], why: 'La capitale de la Belgique est Bruxelles.' },
  { q: 'Quelles sont les couleurs du drapeau belge ?', opts: ['noir, jaune, rouge', 'bleu, blanc, rouge', 'vert, blanc, rouge'], why: 'Le drapeau belge est noir, jaune et rouge.' },
  { q: 'Range dans l’ordre : bébé, adulte, enfant. Qui vient en deuxième ?', opts: ['l’enfant', 'l’adulte', 'le bébé'], why: 'D’abord bébé, puis enfant, puis adulte.' },
  { q: 'Hajar lève la main qui tient le crayon. Elle est droitière. C’est la main…', opts: ['droite', 'gauche', 'du milieu'], why: 'Une droitière écrit avec la main droite.' },
  { q: 'Quel organe fait battre le sang dans le corps ?', opts: ['❤️ le cœur', '🫁 les poumons', '🦷 les dents'], why: 'Le cœur pompe le sang dans tout le corps.' },
  { q: 'En quelle saison les feuilles tombent-elles des arbres ?', opts: ['en automne', 'au printemps', 'en été'], why: 'En automne, les feuilles des arbres feuillus tombent.' },
  { q: 'La chenille devient…', opts: ['🦋 un papillon', '🐝 une abeille', '🐞 une coccinelle'], why: 'La chenille se transforme en papillon.' },
];
function eveil(body, talk) { const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🌍 Éveil : sciences, temps et espace.'), host); talk('Découvrons le monde ! Le corps, la nature, le temps et la Belgique.');
  qcm(host, talk, shuffle(EVEIL).slice(0, 6), (ok) => { if (ok >= 5) { done('eveil'); Sfx.win(); burst(body); } encore(body, () => eveil(body, talk)); }); }

// ---------- 7. NÉERLANDAIS (débutant) ----------
const NL = [['de kat', '🐱', 'le chat'], ['de hond', '🐶', 'le chien'], ['de vis', '🐟', 'le poisson'], ['het konijn', '🐰', 'le lapin'], ['de appel', '🍎', 'la pomme'], ['het huis', '🏠', 'la maison'],
  ['de zon', '☀️', 'le soleil'], ['de maan', '🌙', 'la lune'], ['het boek', '📖', 'le livre'], ['de bal', '⚽', 'le ballon'], ['rood', '🔴', 'rouge'], ['blauw', '🔵', 'bleu'], ['geel', '🟡', 'jaune'], ['groen', '🟢', 'vert'],
  ['paars', '🟣', 'violet'], ['één', '1️⃣', 'un'], ['twee', '2️⃣', 'deux'], ['drie', '3️⃣', 'trois'], ['vier', '4️⃣', 'quatre'], ['vijf', '5️⃣', 'cinq'], ['papa', '👨', 'papa'], ['mama', '👩', 'maman'], ['de zus', '👧', 'la sœur'], ['de broer', '👦', 'le frère']];
// voix flamande enregistrée (Bram, Higgsfield) : assets/voice/nl/ecole/<n°>.ogg — jamais la voix néerlandaise (Pays-Bas) de l'appareil
const NL_EXTRA = ['Hallo! Ik ben Hajar.', 'Dag! Tot morgen!'];
let nlAudio = null;
function sayNl(t) { const k = NL.findIndex((x) => x[0] === t); const n = k >= 0 ? k : NL_EXTRA.indexOf(t) >= 0 ? NL.length + NL_EXTRA.indexOf(t) : -1; if (n < 0) return false;
  try { Voice.stop(); if (nlAudio) nlAudio.pause(); nlAudio = new Audio(`assets/voice/nl/ecole/${String(n).padStart(2, '0')}.ogg`); nlAudio.play().catch(() => {}); return true; } catch (e) { return false; } }
function neerlandais(body, talk) {
  const host = h('div'); const L = shuffle(NL).slice(0, 7).map(([nl, e, fr], i) => { const autres = shuffle(NL.filter((x) => x[0] !== nl)).slice(0, 2);
    return i % 2 ? { q: `Comment dit-on « ${fr} » en néerlandais ?`, opts: [nl, ...autres.map((x) => x[0])], pic: () => h('div', { class: 'ec-nl' }, h('span', { class: 'ch-big' }, e)), why: `« ${fr} » se dit « ${nl} ».` }
      : { q: 'Écoute bien : que veut dire ce mot néerlandais ?', opts: [`${e} ${fr}`, ...autres.map((x) => `${x[1]} ${x[2]}`)], pic: () => { setTimeout(() => sayNl(nl), 1600); return h('div', { class: 'ec-nl' }, h('b', null, nl), h('button', { class: 'btn small', type: 'button', onclick: () => sayNl(nl) }, '🔊')); }, why: `« ${nl} » veut dire « ${fr} ».` }; });
  body.replaceChildren(h('p', { class: 'prompt' }, '🇧🇪 Nederlands : les premiers mots en néerlandais.'), card(h('p', null, '👋 Hallo ! Ik ben Hajar. — Bonjour ! Je suis Hajar. ', h('button', { class: 'btn small', type: 'button', onclick: () => sayNl('Hallo! Ik ben Hajar.') }, '🔊')), h('p', null, '🙂 Dag ! Tot morgen ! — Au revoir ! À demain ! ', h('button', { class: 'btn small', type: 'button', onclick: () => sayNl('Dag! Tot morgen!') }, '🔊'))), host);
  talk('On apprend des mots en néerlandais : les animaux, les couleurs, les nombres et la famille.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('neerlandais'); Sfx.win(); burst(body); } encore(body, () => neerlandais(body, talk)); });
}

// ---------- 8. MINI-EXAMEN ----------
function examen(body, talk) {
  const T = pick(TEXTES); const m = genMaths(), a = genAlgebre();
  const items = shuffle([
    ...T.q.slice(0, 2).map(([q, o]) => ({ q: `📖 « ${T.t} » — ${q}`, opts: o, pic: () => card(h('p', { class: 'ec-texte' }, T.x)), why: `Dans le texte : ${o[0]}.` })),
    ...shuffle(EVEIL).slice(0, 2), ...shuffle(SONS).slice(0, 1).map(([s, o]) => ({ q: `Dans quel mot entends-tu « ${s} » ?`, opts: o, why: `On entend « ${s} » dans ${o[0]}.` })),
    ...shuffle(NL).slice(0, 1).map(([nl, e, fr]) => ({ q: `🇧🇪 Que veut dire « ${nl} » ?`, opts: [fr, ...shuffle(NL.filter((x) => x[0] !== nl)).slice(0, 2).map((x) => x[2])], why: `« ${nl} » = « ${fr} ».` })),
  ]);
  const calc = [m[0], m[2], a[0], m[6]]; const host = h('div'), host2 = h('div');
  body.replaceChildren(h('p', { class: 'prompt' }, '🎓 Le mini-examen de Hajar : 10 questions de toutes les matières !'), host, host2); talk('C’est l’heure du mini-examen ! Prends ton temps et lis bien chaque question.');
  qcm(host, talk, items, (ok1) => pave(host2, talk, calc, (ok2) => { const tot = ok1 + ok2, st = ST(); if (tot > (st.best || 0)) { st.best = tot; S.save(); }
    host2.append(card(h('b', { class: 'ec-note' }, `${tot} / 10`), h('p', null, tot >= 8 ? '🌟 Excellent ! Diplôme de la petite savante !' : tot >= 6 ? '👏 Bien joué ! Encore un petit effort.' : '💪 Courage, on s’entraîne et on recommence !'), h('small', null, `Meilleur score : ${st.best} / 10`)));
    if (tot >= 8) { done('examen'); Sfx.win(); burst(body); } talk(`Tu as ${tot} sur 10 !`); encore(body, () => examen(body, talk)); }));
}

export function open(tab = 'lecture') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['lecture', '📖 Lecture', lecture], ['dictee', '✏️ Dictée', dictee], ['maths', '🔢 Maths', maths], ['algebre', '🪄 Nombre caché', algebre], ['geometrie', '📐 Géométrie', geometrie], ['eveil', '🌍 Éveil', eveil], ['neerlandais', '🇧🇪 Néerlandais', neerlandais], ['examen', '🎓 Mini-examen', examen]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'ec-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel ec-panel' }, UI.closeButton(), h('h2', null, '🏫 L’école enchantée de Hajar'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'L’école enchantée', onClose: () => { Voice.stop(); try { window.speechSynthesis.cancel(); } catch (e) { /* */ } } });
  function go(k) { Voice.stop(); say.textContent = ''; const st = ST(); head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(st.ok).length}/${TABS.length} matières réussies · meilleur examen ${st.best || 0}/10`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
