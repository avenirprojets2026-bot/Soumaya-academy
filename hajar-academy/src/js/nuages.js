// Le Royaume des Nuages Lilas (derrière le passage secret de la tour des lettres) — exercices P2 :
// le pont arc-en-ciel (suites de nombres), la cascade d'étoiles (calcul jusqu'à 20), l'arbre de cristal (les sons),
// le marché des nuages (monnaie) et la licorne (suites logiques et devinettes).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.nuages = b.nuages || { ok: {} }; return b.nuages; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const big = (t) => () => h('div', { class: 'nu-big' }, t);

// ---------- 1. le pont arc-en-ciel : chaque planche porte un nombre, il en manque un ----------
function pont(body, talk) {
  const COUL = ['#ff6b8b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa', '#f783ac'];
  const L = Array.from({ length: 6 }, (_, k) => {
    const pas = pick(k < 2 ? [1, 2] : [2, 5, 10, 1]); const desc = k > 3 && Math.random() < 0.5; const n0 = desc ? ri(30, 90) : ri(0, 40);
    const seq = Array.from({ length: 6 }, (_, i) => n0 + (desc ? -1 : 1) * i * pas); const trou = ri(1, 4); const a = seq[trou];
    return { q: `Il manque une planche au pont ! Quel nombre ? (on ${desc ? 'recule' : 'avance'} de ${pas} en ${pas})`, a,
      pic: () => h('div', { class: 'nu-pont' }, ...seq.map((v, i) => h('span', { class: 'nu-planche' + (i === trou ? ' trou' : ''), style: `--c:${COUL[i]}` }, i === trou ? '?' : String(v)))),
      why: `${seq.join(', ')} : on ${desc ? 'enlève' : 'ajoute'} ${pas} à chaque planche.` };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🌈 Répare le pont arc-en-ciel pour traverser jusqu’au château !'), host);
  talk('Le pont arc-en-ciel a perdu des planches ! Trouve les nombres qui manquent pour traverser.');
  pave(host, talk, L, (ok) => { if (ok >= 5) { done('pont'); Sfx.win(); burst(body); talk('Le pont est réparé ! On peut traverser jusqu’au château !'); } encore(body, () => pont(body, talk)); });
}

// ---------- 2. la cascade d'étoiles : calcul jusqu'à 20 ----------
function cascade(body, talk) {
  const L = Array.from({ length: 7 }, (_, k) => {
    const t = k % 3; let a, q, why, pic;
    if (t === 0) { const x = ri(3, 9), y = ri(2, 20 - x); a = x + y; q = `${x} étoiles tombent, puis ${y} autres. Combien d’étoiles ?`; why = `${x} + ${y} = ${a}`; pic = big('⭐'.repeat(Math.min(x, 9)) + ' + ' + '⭐'.repeat(Math.min(y, 9))); }
    else if (t === 1) { const x = ri(10, 20), y = ri(1, x - 2); a = x - y; q = `Il y a ${x} étoiles dans le seau. ${y} s’envolent. Combien en reste-t-il ?`; why = `${x} − ${y} = ${a}`; pic = big('🪣✨'); }
    else { const x = ri(6, 10), y = ri(11, 18); a = y - x; q = `Hajar a ${x} étoiles. Combien lui en faut-il encore pour en avoir ${y} ?`; why = `${x} + ${a} = ${y} (ou ${y} − ${x} = ${a})`; pic = big('🌟❓'); }
    return { q, a, pic, why };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '💫 Attrape les étoiles de la cascade magique et compte-les !'), host);
  talk('Regarde la cascade d’étoiles ! Aide-moi à compter les étoiles qui tombent.');
  pave(host, talk, L, (ok) => { if (ok >= 5) { done('cascade'); Sfx.win(); burst(body); } encore(body, () => cascade(body, talk)); });
}

// ---------- 3. l'arbre de cristal : les sons (ou, on, an, oi, in, ch) ----------
const SONS = { ou: ['loup', 'roue', 'poule', 'bouche', 'soupe'], on: ['ballon', 'mouton', 'pont', 'bonbon', 'citron'], an: ['maman', 'banc', 'éléphant', 'gant', 'tante'],
  oi: ['roi', 'étoile', 'poisson', 'oiseau', 'noix'], in: ['lapin', 'sapin', 'jardin', 'pain', 'main'], ch: ['chat', 'chocolat', 'cheval', 'niche', 'vache'] };
const EMO = { loup: '🐺', roue: '🛞', poule: '🐔', bouche: '👄', soupe: '🍲', ballon: '🎈', mouton: '🐑', pont: '🌉', bonbon: '🍬', citron: '🍋', maman: '👩', banc: '🪑', éléphant: '🐘', gant: '🧤', tante: '👩‍🦰',
  roi: '🤴', étoile: '⭐', poisson: '🐟', oiseau: '🐦', noix: '🌰', lapin: '🐰', sapin: '🎄', jardin: '🌷', pain: '🍞', main: '✋', chat: '🐱', chocolat: '🍫', cheval: '🐴', niche: '🏠', vache: '🐮' };
function arbre(body, talk) {
  const ks = Object.keys(SONS);
  const L = Array.from({ length: 6 }, (_, k) => {
    if (k % 2 === 0) { const s = pick(ks); const m = pick(SONS[s]); return { q: `Quel son entends-tu dans « ${m} » ?`, opts: [s, ...shuffle(ks.filter((x) => x !== s)).slice(0, 2)], pic: () => h('div', { class: 'nu-big' }, EMO[m] || '✨', h('small', null, m)), why: `On entend [${s}] dans ${m}.` }; }
    const s = pick(ks); const bon = pick(SONS[s]); const faux = shuffle(ks.filter((x) => x !== s)).slice(0, 2).map((x) => pick(SONS[x]));
    return { q: `Quel mot contient le son « ${s} » ?`, opts: [bon, ...faux], pic: big('💎🌳'), why: `Dans « ${bon} », on entend [${s}].` };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🌳 Chaque feuille de l’arbre de cristal chante un son. Écoute bien !'), host);
  talk('L’arbre de cristal chante des sons. Trouve le bon son dans chaque mot !');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('arbre'); Sfx.win(); burst(body); } encore(body, () => arbre(body, talk)); });
}

// ---------- 4. le marché des nuages : monnaie ----------
const ARTICLES = [['🍭', 'une sucette-nuage'], ['🫙', 'un bocal d’étoiles'], ['🎀', 'un ruban lilas'], ['🧁', 'un cupcake-nuage'], ['🎈', 'un ballon-licorne'], ['💎', 'un petit cristal']];
function marche(body, talk) {
  const L = Array.from({ length: 6 }, (_, k) => {
    const [e, n] = pick(ARTICLES); const p = ri(2, 9);
    if (k % 3 === 0) { const p2 = ri(1, 6); const [e2, n2] = pick(ARTICLES.filter((x) => x[0] !== e)); return { q: `${n} coûte ${p} € et ${n2} coûte ${p2} €. Combien Hajar paie-t-elle pour les deux ?`, a: p + p2, pic: big(`${e} ${p} € + ${e2} ${p2} €`), why: `${p} + ${p2} = ${p + p2} €` }; }
    if (k % 3 === 1) { const b = p <= 5 ? 10 : 20; return { q: `${n} coûte ${p} €. Hajar donne un billet de ${b} €. Combien lui rend-on ?`, a: b - p, pic: big(`${e} ${p} € · 💶 ${b} €`), why: `${b} − ${p} = ${b - p} €` }; }
    const q2 = ri(2, 3); return { q: `Hajar achète ${q2} fois ${n} à ${p} €. Combien paie-t-elle ?`, a: p * q2, pic: big(`${e.repeat(q2)} · ${p} € chacun`), why: `${Array(q2).fill(p).join(' + ')} = ${p * q2} €` };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🛍️ Bienvenue au marché des nuages ! Compte bien tes euros.'), host);
  talk('Bienvenue au marché des nuages ! Hajar fait ses achats. Aide-la à compter ses euros.');
  pave(host, talk, L, (ok) => { if (ok >= 5) { done('marche'); Sfx.win(); burst(body); } encore(body, () => marche(body, talk)); });
}

// ---------- 5. la licorne : suites logiques et devinettes ----------
const MOTIFS = [['⭐', '🌙'], ['💜', '💗', '💛'], ['☁️', '☁️', '🌈'], ['🦄', '⭐', '⭐'], ['🔺', '🟣', '🔵']];
const DEVINETTES = [
  { q: 'Je suis dans le ciel la nuit, je brille et je change de forme. Qui suis-je ?', opts: ['la lune', 'le soleil', 'un nuage'], why: 'La lune change de forme : croissant, demi-lune, pleine lune.' },
  { q: 'Je suis fait de gouttes d’eau et je flotte dans le ciel. Qui suis-je ?', opts: ['un nuage', 'une étoile', 'un oiseau'], why: 'Un nuage, c’est plein de petites gouttes d’eau.' },
  { q: 'J’ai sept couleurs et j’apparais quand il y a du soleil et de la pluie. Qui suis-je ?', opts: ['l’arc-en-ciel', 'la neige', 'le vent'], why: 'Soleil + pluie = arc-en-ciel !' },
  { q: 'Quel jour vient après mercredi ?', opts: ['jeudi', 'mardi', 'vendredi'], why: 'Lundi, mardi, mercredi, jeudi…' },
  { q: 'Hajar est plus petite que Soumaya. Soumaya est plus petite que Papa. Qui est le plus grand ?', opts: ['Papa', 'Soumaya', 'Hajar'], why: 'Hajar < Soumaya < Papa : Papa est le plus grand.' },
  { q: 'Quel mois vient juste avant janvier ?', opts: ['décembre', 'février', 'novembre'], why: 'Décembre, puis janvier : une nouvelle année commence !' },
];
function licorne(body, talk) {
  const suites = Array.from({ length: 3 }, () => { const m = pick(MOTIFS); const n = m.length * 2 + ri(0, m.length - 1); const seq = Array.from({ length: n }, (_, i) => m[i % m.length]); const a = m[n % m.length];
    return { q: 'Quelle image vient ensuite dans la suite de la licorne ?', opts: [a, ...shuffle([...new Set(MOTIFS.flat())].filter((x) => x !== a)).slice(0, 2)], pic: () => h('div', { class: 'nu-suite' }, ...seq.map((x) => h('span', null, x)), h('span', { class: 'trou' }, '?')), why: `Le motif se répète : ${m.join(' ')}.` }; });
  const L = shuffle([...suites, ...shuffle(DEVINETTES).slice(0, 3)]);
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🦄 La licorne étoilée te propose ses énigmes !'), host);
  talk('Bonjour Hajar ! Je suis la licorne étoilée. Résous mes énigmes et je t’offrirai une étoile magique !');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('licorne'); Sfx.win(); burst(body); talk('Bravo ! Voici ton étoile magique ! 🌟'); } encore(body, () => licorne(body, talk)); });
}

export function open(tab = 'pont') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['pont', '🌈 Le pont', pont], ['cascade', '💫 La cascade', cascade], ['arbre', '🌳 L’arbre de cristal', arbre], ['marche', '🛍️ Le marché', marche], ['licorne', '🦄 La licorne', licorne]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'nu-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel nu-panel' }, UI.closeButton(), h('h2', null, '☁️ Le Royaume des Nuages Lilas'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le Royaume des Nuages Lilas', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); say.textContent = ''; head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(ST().ok).length}/${TABS.length} jeux réussis`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
