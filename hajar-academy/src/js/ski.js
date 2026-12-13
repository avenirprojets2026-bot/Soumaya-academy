// La Piste des Neiges Lilas — P2 : le télésiège (compter de 2 en 2, 5 en 5, 10 en 10), le slalom des mots (orthographe),
// le bonhomme de neige (comparer, ranger, mesurer), le chalet (vocabulaire de l'hiver, phrases), le thermomètre (chaud/froid).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.ski = b.ski || { ok: {} }; return b.ski; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const big = (t) => () => h('div', { class: 'nu-big' }, t);

// ---------- 1. le télésiège : suites de nombres ----------
function telesiege(body, talk) {
  const L = Array.from({ length: 6 }, (_, k) => {
    const pas = [2, 5, 10, 2, 5, 10][k], st = pas * ri(0, pas === 10 ? 5 : 8), seq = [0, 1, 2, 3].map((i) => st + i * pas);
    return { q: `Les sièges du télésiège comptent de ${pas} en ${pas} : ${seq.join(', ')}, … Quel est le nombre suivant ?`, a: st + 4 * pas, pic: big('🚡 +' + pas), why: `${seq[3]} + ${pas} = ${st + 4 * pas}` };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🚡 Le télésiège monte : chaque siège porte un nombre. Trouve le suivant !'), host);
  talk('En route vers le sommet ! Compte avec le télésiège.');
  pave(host, talk, L, (ok) => { if (ok >= 5) { done('telesiege'); Sfx.win(); burst(body); } encore(body, () => telesiege(body, talk)); });
}

// ---------- 2. le slalom des mots : orthographe P2 ----------
const MOTS = [
  ['une montagne', ['une montagne', 'une montagnie', 'une mondagne'], '⛰️'], ['la neige', ['la neige', 'la nège', 'la neije'], '❄️'],
  ['un bonnet', ['un bonnet', 'un bonet', 'un bonnais'], '🧢'], ['un skieur', ['un skieur', 'un skieure', 'un squieur'], '⛷️'],
  ['un chalet', ['un chalet', 'un chalé', 'un challet'], '🏠'], ['une écharpe', ['une écharpe', 'une écharppe', 'une écherpe'], '🧣'],
  ['des gants', ['des gants', 'des gans', 'des guants'], '🧤'], ['le froid', ['le froid', 'le froi', 'le frois'], '🥶'],
  ['un traîneau', ['un traîneau', 'un trénot', 'un traino'], '🛷'], ['une luge', ['une luge', 'une luje', 'une lugue'], '🛷'],
  ['un sapin', ['un sapin', 'un sapain', 'un sapein'], '🌲'], ['le soleil', ['le soleil', 'le soleille', 'le solei'], '☀️'],
];
function slalom(body, talk) {
  const L = shuffle(MOTS).slice(0, 6).map(([m, o, e]) => ({ q: 'Passe par la bonne porte : quel mot est bien écrit ?', opts: o, pic: big(e), why: `On écrit : ${m}.` }));
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '⛷️ Le slalom des mots : passe entre les portes bien écrites !'), host);
  talk('Le slalom ! Choisis toujours le mot bien écrit.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('slalom'); Sfx.win(); burst(body); } encore(body, () => slalom(body, talk)); });
}

// ---------- 3. le bonhomme de neige : comparer et mesurer ----------
function bonhomme(body, talk) {
  const gen = [
    () => { const a = ri(40, 90), b = ri(40, 90) + 1; const [x, y] = a === b ? [a, b + 3] : [a, b]; return { q: `Le bonhomme de Hajar mesure ${x} cm, celui de Soumaya ${y} cm. Lequel est le plus grand ?`, opts: [x > y ? 'celui de Hajar' : 'celui de Soumaya', x > y ? 'celui de Soumaya' : 'celui de Hajar', 'ils sont pareils'], pic: big('⛄ ' + x + ' | ' + y + ' ⛄'), why: `${Math.max(x, y)} > ${Math.min(x, y)}` }; },
    () => { const v = shuffle([ri(10, 30), ri(31, 60), ri(61, 99)]); const s = [...v].sort((p, q) => p - q); return { q: `Range les boules de neige de la plus petite à la plus grande : ${v.join(' cm, ')} cm.`, opts: [...new Set([s, [...s].reverse(), v, [s[1], s[0], s[2]], [s[0], s[2], s[1]]].map((x) => x.join(' – ')))].slice(0, 3), pic: big('⚪⚪⚪'), why: `Du plus petit au plus grand : ${s.join(' < ')}.` }; },
    () => ({ q: 'Avec quoi mesure-t-on la taille du bonhomme de neige ?', opts: ['une règle ou un mètre', 'une balance', 'un thermomètre'], pic: big('📏'), why: 'La règle (ou le mètre) mesure les longueurs, en centimètres.' }),
    () => ({ q: 'Quel est le plus lourd ?', opts: ['une grosse boule de neige', 'un flocon', 'une plume'], pic: big('⚖️'), why: 'Un flocon et une plume sont très légers.' }),
    () => { const a = ri(20, 50), b = ri(10, 30); return { q: `Le corps du bonhomme mesure ${a} cm et la tête ${b} cm. Combien mesure-t-il en tout ?`, opts: [String(a + b) + ' cm', String(a + b + 10) + ' cm', String(Math.abs(a - b)) + ' cm'], pic: big('⛄'), why: `${a} + ${b} = ${a + b} cm` }; },
    () => ({ q: 'Que se passe-t-il quand le soleil chauffe le bonhomme de neige ?', opts: ['il fond et devient de l’eau', 'il devient plus grand', 'il se transforme en glace dure'], pic: big('☀️⛄💧'), why: 'La neige fond à la chaleur : elle devient de l’eau.' }),
  ];
  const L = shuffle(gen).map((f) => f());
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '⛄ Construisons des bonshommes de neige : compare, range et mesure !'), host);
  talk('Un bonhomme de neige ! Lequel est le plus grand ?');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('bonhomme'); Sfx.win(); burst(body); } encore(body, () => bonhomme(body, talk)); });
}

// ---------- 4. le chalet : vocabulaire et phrases de l'hiver ----------
const PHR = [
  ['Pour avoir chaud aux mains, je mets mes …', 'gants', ['gants', 'lunettes', 'sandales']],
  ['Au chalet, Hajar boit un chocolat …', 'chaud', ['chaud', 'froid', 'vert']],
  ['Sur la piste, Hajar glisse avec ses …', 'skis', ['skis', 'chaussons', 'crayons']],
  ['L’hiver, il fait …', 'froid', ['froid', 'très chaud', 'nuit tout le temps']],
  ['Muezza descend la pente sur une …', 'luge', ['luge', 'table', 'chaise']],
  ['Pour protéger ses yeux du soleil sur la neige, Hajar met des …', 'lunettes', ['lunettes', 'gants', 'bottes']],
  ['Le bonhomme de neige a une carotte à la place du …', 'nez', ['nez', 'pied', 'chapeau']],
  ['Dans la cheminée du chalet, le feu …', 'crépite', ['crépite', 'nage', 'fond']],
];
function chalet(body, talk) {
  const gen = [
    ...shuffle(PHR).slice(0, 4).map(([q, a, o]) => () => ({ q: 'Complète : ' + q, opts: o, pic: big('🏠☕'), why: q.replace('…', a) })),
    () => ({ q: 'Quel mot est un nom de vêtement d’hiver ?', opts: ['une écharpe', 'un maillot', 'une casquette de plage'], pic: big('🧣'), why: 'L’écharpe tient le cou au chaud.' }),
    () => ({ q: 'Quelle phrase est bien écrite ?', opts: ['Hajar fait du ski.', 'hajar fait du ski', 'Hajar fait du ski'], pic: big('✍️'), why: 'Une phrase commence par une majuscule et finit par un point.' }),
  ];
  const L = shuffle(gen).map((f) => f());
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🏠 Au chaud dans le chalet, complète les phrases de l’hiver.'), host);
  talk('Bienvenue au chalet ! Un bon chocolat chaud, et on complète les phrases.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('chalet'); Sfx.win(); burst(body); } encore(body, () => chalet(body, talk)); });
}

// ---------- 5. le thermomètre : chaud ou froid ----------
function thermo(body, talk) {
  const gen = [
    () => { const a = ri(-8, -1), b = ri(1, 10); return { q: `Au sommet il fait ${a} °C, au chalet ${b} °C. Où fait-il le plus froid ?`, opts: ['au sommet', 'au chalet', 'c’est pareil'], pic: big('🌡️ ' + a + '° | ' + b + '°'), why: `${a} °C est en dessous de zéro : c’est plus froid que ${b} °C.` }; },
    () => ({ q: 'L’eau gèle et devient de la glace à…', opts: ['0 °C', '50 °C', '100 °C'], pic: big('🧊'), why: 'À 0 °C, l’eau gèle.' }),
    () => ({ q: 'Quand il fait très froid, le liquide du thermomètre…', opts: ['descend', 'monte', 'disparaît'], pic: big('🌡️⬇️'), why: 'Le froid fait descendre le thermomètre, la chaleur le fait monter.' }),
    () => { const t = pick([[-5, 'mettre son manteau, son bonnet et ses gants'], [28, 'mettre un t-shirt et boire de l’eau']]); return { q: `Il fait ${t[0]} °C. Que doit faire Hajar ?`, opts: [t[1], t[0] < 0 ? 'mettre un maillot de bain' : 'mettre trois manteaux', 'rien du tout'], pic: big('🌡️ ' + t[0] + '°'), why: t[0] < 0 ? 'En dessous de zéro, on se couvre bien.' : 'Quand il fait chaud, on s’habille léger et on boit.' }; },
    () => { const a = ri(1, 9), b = a + ri(2, 6); return { q: `Le matin il fait ${a} °C, l’après-midi ${b} °C. De combien de degrés la température a-t-elle monté ?`, opts: [String(b - a), String(a + b), String(b)], pic: big('🌡️⬆️'), why: `${b} − ${a} = ${b - a} degrés` }; },
    () => ({ q: 'Quelle saison a souvent de la neige en Belgique ?', opts: ['l’hiver', 'l’été', 'le printemps'], pic: big('❄️'), why: 'C’est en hiver qu’il neige le plus.' }),
  ];
  const L = shuffle(gen).map((f) => f());
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🌡️ Le grand thermomètre de la piste : chaud ou froid ?'), host);
  talk('Le thermomètre de la piste ! Il fait chaud ou froid ?');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('thermo'); Sfx.win(); burst(body); } encore(body, () => thermo(body, talk)); });
}

export function open(tab = 'telesiege') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['telesiege', '🚡 Le télésiège', telesiege], ['slalom', '⛷️ Le slalom', slalom], ['bonhomme', '⛄ Le bonhomme', bonhomme], ['chalet', '🏠 Le chalet', chalet], ['thermo', '🌡️ Le thermomètre', thermo]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'sk-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel pe-panel' }, UI.closeButton(), h('h2', null, '⛷️ La Piste des Neiges Lilas'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'La Piste des Neiges Lilas', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); say.textContent = ''; head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(ST().ok).length}/${TABS.length} jeux réussis`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(TABS.some((x) => x[0] === tab) ? tab : 'telesiege');
}
