// Le Palais des Étoiles (derrière la porte du château des nuages) — P2 : l'horloge céleste (jours, mois, saisons),
// le télescope (le ciel : jour/nuit, soleil, lune, étoiles), le carrosse (doubles et moitiés), la fontaine (comparer < > =).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.palais = b.palais || { ok: {} }; return b.palais; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const big = (t) => () => h('div', { class: 'nu-big' }, t);

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const SAISONS = [['le printemps', '🌷', 'les fleurs poussent'], ['l’été', '☀️', 'il fait chaud, on va à la plage'], ['l’automne', '🍂', 'les feuilles tombent'], ['l’hiver', '❄️', 'il fait froid, il peut neiger']];

// ---------- 1. l'horloge céleste ----------
function horloge(body, talk) {
  const others = (arr, x, n = 2) => shuffle(arr.filter((y) => y !== x)).slice(0, n);
  const gen = [
    () => { const i = ri(0, 5); return { q: `Quel jour vient après ${JOURS[i]} ?`, opts: [JOURS[i + 1], ...others(JOURS, JOURS[i + 1])], pic: big('📅'), why: JOURS.join(', ') + '.' }; },
    () => { const i = ri(1, 6); return { q: `Quel jour vient avant ${JOURS[i]} ?`, opts: [JOURS[i - 1], ...others(JOURS, JOURS[i - 1])], pic: big('📅'), why: JOURS.join(', ') + '.' }; },
    () => { const i = ri(0, 10); return { q: `Quel mois vient après ${MOIS[i]} ?`, opts: [MOIS[i + 1], ...others(MOIS, MOIS[i + 1])], pic: big('🗓️'), why: 'Il y a 12 mois : ' + MOIS.join(', ') + '.' }; },
    () => { const [s, e, d] = pick(SAISONS); return { q: `Quelle saison ? Indice : ${d}.`, opts: [s, ...others(SAISONS.map((x) => x[0]), s)], pic: big(e), why: `En ${s.replace(/^l’|^le /, '')}, ${d}.` }; },
    () => ({ q: 'Combien y a-t-il de jours dans une semaine ?', opts: ['7', '5', '12'], pic: big('7️⃣'), why: 'Lundi → dimanche : 7 jours.' }),
    () => ({ q: 'Combien y a-t-il de mois dans une année ?', opts: ['12', '7', '10'], pic: big('🎆'), why: 'De janvier à décembre : 12 mois.' }),
    () => ({ q: 'Combien y a-t-il de saisons ?', opts: ['4', '2', '12'], pic: big('🌷☀️🍂❄️'), why: 'Printemps, été, automne, hiver.' }),
  ];
  const L = shuffle(gen).slice(0, 6).map((f) => f());
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🕰️ La grande horloge céleste fait tourner les jours, les mois et les saisons.'), host);
  talk('L’horloge céleste ! Les jours, les mois et les saisons tournent comme les étoiles.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('horloge'); Sfx.win(); burst(body); } encore(body, () => horloge(body, talk)); });
}

// ---------- 2. le télescope : le ciel ----------
const CIEL = [
  { q: 'Qu’est-ce qui nous éclaire et nous chauffe le jour ?', opts: ['le soleil', 'la lune', 'une étoile filante'], pic: '☀️', why: 'Le soleil nous donne la lumière et la chaleur.' },
  { q: 'Quand voit-on la lune et les étoiles ?', opts: ['surtout la nuit', 'seulement à midi', 'jamais'], pic: '🌙', why: 'La nuit, le ciel est noir : on voit la lune et les étoiles.' },
  { q: 'Le soleil se lève le matin du côté de…', opts: ['l’est', 'l’ouest', 'le sud'], pic: '🌅', why: 'Le soleil se lève à l’est et se couche à l’ouest.' },
  { q: 'Le soir, le soleil se couche du côté de…', opts: ['l’ouest', 'l’est', 'le nord'], pic: '🌇', why: 'Le soleil se couche à l’ouest.' },
  { q: 'Comment s’appelle la lune quand on la voit toute ronde ?', opts: ['la pleine lune', 'le croissant', 'la nouvelle lune'], pic: '🌕', why: 'Toute ronde et brillante : c’est la pleine lune.' },
  { q: 'Avec quoi peut-on regarder les étoiles de plus près ?', opts: ['un télescope', 'un parapluie', 'une loupe de cuisine'], pic: '🔭', why: 'Le télescope grossit les objets lointains du ciel.' },
  { q: 'Notre planète s’appelle…', opts: ['la Terre', 'la Lune', 'le Soleil'], pic: '🌍', why: 'Nous habitons sur la planète Terre.' },
  { q: 'Que faut-il ne JAMAIS faire ?', opts: ['regarder le soleil en face', 'regarder la lune', 'compter les étoiles'], pic: '😎', why: 'Le soleil peut abîmer les yeux : on ne le regarde jamais en face.' },
].map((x) => ({ ...x, pic: big(x.pic) }));
function telescope(body, talk) {
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🔭 Regarde dans le grand télescope : que vois-tu dans le ciel ?'), host);
  talk('Le grand télescope du palais ! Découvrons les secrets du ciel.');
  qcm(host, talk, shuffle(CIEL).slice(0, 6), (ok) => { if (ok >= 5) { done('telescope'); Sfx.win(); burst(body); } encore(body, () => telescope(body, talk)); });
}

// ---------- 3. le carrosse : doubles et moitiés ----------
function carrosse(body, talk) {
  const L = Array.from({ length: 6 }, (_, k) => {
    const n = ri(1, 10);
    if (k % 2 === 0) return { q: `Le carrosse a ${n} étoile${n > 1 ? 's' : ''} de chaque côté. Combien en tout ? (le double de ${n})`, a: 2 * n, pic: big('⭐'.repeat(Math.min(n, 6)) + ' | ' + '⭐'.repeat(Math.min(n, 6))), why: `${n} + ${n} = ${2 * n}` };
    return { q: `Hajar partage ${2 * n} perles en deux parts égales. Combien dans chaque part ? (la moitié de ${2 * n})`, a: n, pic: big('💎 ÷ 2'), why: `${n} + ${n} = ${2 * n}, donc la moitié de ${2 * n} est ${n}.` };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🎃 Le carrosse de cristal aime les doubles et les moitiés !'), host);
  talk('Le carrosse de cristal ! Trouve les doubles et les moitiés.');
  pave(host, talk, L, (ok) => { if (ok >= 5) { done('carrosse'); Sfx.win(); burst(body); } encore(body, () => carrosse(body, talk)); });
}

// ---------- 4. la fontaine : comparer ----------
function fontaine(body, talk) {
  const L = Array.from({ length: 6 }, () => {
    let a = ri(0, 99), b = ri(0, 99); if (Math.random() < 0.2) b = a; const s = a < b ? '<' : a > b ? '>' : '=';
    return { q: `Quel signe entre ${a} et ${b} ?`, opts: [s, ...['<', '>', '='].filter((x) => x !== s)], pic: () => h('div', { class: 'nu-big' }, `${a}  ?  ${b}`), why: s === '=' ? `${a} = ${b} : c’est pareil.` : s === '<' ? `${a} < ${b} : ${a} est plus petit.` : `${a} > ${b} : ${a} est plus grand.` };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '⛲ La fontaine de poussière d’étoiles compare les nombres. Le bec ouvert mange le plus grand !'), host);
  talk('La fontaine compare les nombres : plus petit, plus grand ou égal ?');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('fontaine'); Sfx.win(); burst(body); } encore(body, () => fontaine(body, talk)); });
}

export function open(tab = 'horloge') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['horloge', '🕰️ L’horloge', horloge], ['telescope', '🔭 Le télescope', telescope], ['carrosse', '🎃 Le carrosse', carrosse], ['fontaine', '⛲ La fontaine', fontaine]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'pe-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel pe-panel' }, UI.closeButton(), h('h2', null, '✨ Le Palais des Étoiles'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le Palais des Étoiles', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); say.textContent = ''; head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(ST().ok).length}/${TABS.length} jeux réussis`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
