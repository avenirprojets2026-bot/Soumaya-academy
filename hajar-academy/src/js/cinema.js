// Le Cinéma des Étoiles — P2 : le guichet (payer en euros, rendre la monnaie), le stand de pop-corn (problèmes + et −),
// les fauteuils (rangées, gauche/droite, avant/après), l'horloge des séances (heures pleines et demies), l'écran (ordre d'une histoire).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.cinema = b.cinema || { ok: {} }; return b.cinema; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const big = (t) => () => h('div', { class: 'nu-big' }, t);
const eur = (n) => `${n} €`;

// ---------- 1. le guichet : payer et rendre la monnaie ----------
function guichet(body, talk) {
  const L = Array.from({ length: 6 }, (_, k) => {
    const p = ri(3, 6);
    if (k % 3 === 0) { const n = ri(2, 3); return { q: `Un ticket coûte ${eur(p)}. Hajar achète ${n} tickets. Combien paie-t-elle ?`, a: p * n, pic: big('🎟️'.repeat(n)), why: `${Array(n).fill(p).join(' + ')} = ${p * n} €` }; }
    if (k % 3 === 1) { return { q: `Le ticket coûte ${eur(p)}. Hajar donne ${eur(10)}. Combien le caissier lui rend-il ?`, a: 10 - p, pic: big('💶 10 € − ' + p + ' €'), why: `${p} + ${10 - p} = 10, donc on rend ${10 - p} €.` }; }
    const a = ri(2, 5), b = ri(1, 4); return { q: `Un ticket enfant coûte ${eur(a)} et un pop-corn ${eur(b)}. Combien en tout ?`, a: a + b, pic: big('🎟️ + 🍿'), why: `${a} + ${b} = ${a + b} €` };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🎟️ Au guichet du cinéma, on paie les tickets en euros.'), host);
  talk('Bienvenue au guichet ! Combien faut-il payer ?');
  pave(host, talk, L, (ok) => { if (ok >= 5) { done('guichet'); Sfx.win(); burst(body); } encore(body, () => guichet(body, talk)); });
}

// ---------- 2. le stand de pop-corn : problèmes ----------
function popcorn(body, talk) {
  const gen = [
    () => { const a = ri(5, 15), b = ri(2, 9); return { q: `Il y a ${a} pop-corn dans le cornet. Muezza en mange ${b}. Combien en reste-t-il ?`, a: a - b, pic: big('🍿 − 🐈'), why: `${a} − ${b} = ${a - b}` }; },
    () => { const a = ri(4, 12), b = ri(3, 9); return { q: `Hajar a ${a} bonbons. Soumaya lui en donne ${b}. Combien en a-t-elle maintenant ?`, a: a + b, pic: big('🍬 + 🍬'), why: `${a} + ${b} = ${a + b}` }; },
    () => { const n = ri(2, 5); return { q: `Il y a ${n} cornets de 10 pop-corn. Combien de pop-corn en tout ?`, a: n * 10, pic: big('🍿×' + n), why: `${n} dizaines = ${n * 10}` }; },
    () => { const a = ri(20, 40), b = ri(10, 19); return { q: `Le stand avait ${a} boissons. Il en a vendu ${b}. Combien en reste-t-il ?`, a: a - b, pic: big('🥤'), why: `${a} − ${b} = ${a - b}` }; },
    () => { const a = ri(11, 30), b = ri(11, 30); return { q: `${a} enfants dans la salle 1 et ${b} enfants dans la salle 2. Combien d’enfants en tout ?`, a: a + b, pic: big('👧👦'), why: `${a} + ${b} = ${a + b}` }; },
    () => { const n = ri(2, 6); return { q: `Hajar partage ${2 * n} pop-corn avec Muezza, en parts égales. Combien chacun ?`, a: n, pic: big('🍿 ÷ 2'), why: `${n} + ${n} = ${2 * n}` }; },
  ];
  const L = shuffle(gen).map((f) => f());
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🍿 Le stand de pop-corn : lis bien le problème, puis calcule.'), host);
  talk('Le stand de pop-corn ! Attention, Muezza adore le pop-corn…');
  pave(host, talk, L, (ok) => { if (ok >= 5) { done('popcorn'); Sfx.win(); burst(body); } encore(body, () => popcorn(body, talk)); });
}

// ---------- 3. les fauteuils : se repérer ----------
const RANGS = ['A', 'B', 'C', 'D', 'E', 'F'];
function fauteuils(body, talk) {
  const gen = [
    () => { const i = ri(1, 4); return { q: `Hajar est dans la rangée ${RANGS[i]}. Quelle rangée est juste devant elle (plus près de l’écran) ?`, opts: [RANGS[i - 1], RANGS[i + 1], RANGS[i]], pic: big('🎬 A B C D E F'), why: `L’écran est devant la rangée A. Devant ${RANGS[i]}, il y a ${RANGS[i - 1]}.` }; },
    () => { const i = ri(1, 4); return { q: `Hajar est dans la rangée ${RANGS[i]}. Quelle rangée est juste derrière elle ?`, opts: [RANGS[i + 1], RANGS[i - 1], RANGS[i]], pic: big('🎬 A B C D E F'), why: `Derrière ${RANGS[i]}, il y a ${RANGS[i + 1]}.` }; },
    () => { const n = ri(2, 9); return { q: `Hajar est assise sur le siège ${n}. Muezza est sur le siège juste après. Quel numéro ?`, opts: [String(n + 1), String(n - 1), String(n + 2)], pic: big('💺' + n + ' 🐈?'), why: `Après ${n}, vient ${n + 1}.` }; },
    () => { const n = ri(3, 9); return { q: `Soumaya est sur le siège ${n}, Hajar sur le siège juste avant. Quel numéro ?`, opts: [String(n - 1), String(n + 1), String(n - 2)], pic: big('💺?' + ' ' + n), why: `Avant ${n}, il y a ${n - 1}.` }; },
    () => { const n = ri(4, 9); return { q: `La rangée a ${n} sièges. Hajar est sur le premier siège à gauche. Quel est le numéro du dernier siège à droite ?`, opts: [String(n), String(n - 1), '1'], pic: big('💺'.repeat(Math.min(n, 6))), why: `On compte de 1 à ${n} : le dernier siège est le ${n}.` }; },
    () => { const g = pick([['Soumaya', 'à gauche'], ['Papa', 'à droite']]); return { q: `Hajar est au milieu. ${g[0]} est ${g[1]} de Hajar. Où est Muezza s’il est de l’autre côté ?`, opts: [g[1] === 'à gauche' ? 'à droite' : 'à gauche', g[1], 'derrière l’écran'], pic: big('💺💺💺'), why: 'De l’autre côté de la gauche, c’est la droite (et inversement).' }; },
    () => ({ q: 'Dans une salle de cinéma, que faut-il faire pendant le film ?', opts: ['parler doucement ou se taire', 'crier très fort', 'courir entre les fauteuils'], pic: big('🤫'), why: 'On respecte les autres spectateurs : on reste calme.' }),
  ];
  const L = shuffle(gen).slice(0, 6).map((f) => f());
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '💺 Trouve les bonnes places : devant, derrière, avant, après, gauche, droite.'), host);
  talk('Les fauteuils du cinéma ! Aide-nous à trouver nos places.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('fauteuils'); Sfx.win(); burst(body); } encore(body, () => fauteuils(body, talk)); });
}

// ---------- 4. l'horloge des séances : l'heure ----------
function seances(body, talk) {
  const hh = (x) => (x % 1 ? `${Math.floor(x)} h 30` : `${x} h`);
  const gen = [
    () => { const d = ri(13, 17); return { q: `Le film commence à ${hh(d)} et dure 1 heure. À quelle heure finit-il ?`, opts: [hh(d + 1), hh(d + 2), hh(d - 1)], pic: big('🕐➡️'), why: `${hh(d)} + 1 heure = ${hh(d + 1)}` }; },
    () => { const d = ri(13, 16); return { q: `Le film commence à ${hh(d)} et dure 2 heures. À quelle heure finit-il ?`, opts: [hh(d + 2), hh(d + 1), hh(d + 3)], pic: big('🕐➡️🕒'), why: `${hh(d)} + 2 heures = ${hh(d + 2)}` }; },
    () => { const d = ri(14, 17); return { q: `La séance commence à ${hh(d + 0.5)}. Que montre l’horloge ?`, opts: [`la petite aiguille entre le ${d - 12} et le ${d - 11}, la grande sur le 6`, `la petite sur le ${d - 12}, la grande sur le 12`, `la grande sur le ${d - 12}, la petite sur le 6`], pic: big('🕧'), why: '« et demie » : la grande aiguille est sur le 6.' }; },
    () => { const d = ri(1, 11); return { q: `La petite aiguille est sur le ${d} et la grande sur le 12. Quelle heure est-il ?`, opts: [`${d} h`, `${d} h 30`, `12 h`], pic: big('🕐'), why: 'La grande aiguille sur le 12 : c’est l’heure pile.' }; },
    () => ({ q: 'Combien de minutes dans une heure ?', opts: ['60', '30', '100'], pic: big('⏱️'), why: 'Une heure = 60 minutes ; une demi-heure = 30 minutes.' }),
    () => ({ q: 'Une demi-heure, c’est…', opts: ['30 minutes', '60 minutes', '15 minutes'], pic: big('🕧'), why: 'La moitié de 60 minutes, c’est 30 minutes.' }),
  ];
  const L = shuffle(gen).map((f) => f());
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🕐 L’horloge des séances : à quelle heure commence et finit le film ?'), host);
  talk('Regarde l’horloge des séances. Lisons l’heure !');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('seances'); Sfx.win(); burst(body); } encore(body, () => seances(body, talk)); });
}

// ---------- 5. l'écran : l'ordre de l'histoire ----------
const HIST = [
  { t: 'Le château de sable', s: ['Hajar construit un petit château de sable.', 'Le château grandit et devient magique.', 'Hajar entre dans le château avec Muezza.'] },
  { t: 'La gaufre', s: ['Hajar verse la pâte dans le gaufrier.', 'La gaufre cuit et sent très bon.', 'Hajar mange la gaufre avec Muezza.'] },
  { t: 'Le bonhomme de neige', s: ['Il neige beaucoup.', 'Hajar roule deux grosses boules de neige.', 'Le bonhomme de neige a un nez et une écharpe.'] },
  { t: 'La plante', s: ['Hajar met une graine dans la terre.', 'Une petite tige sort de la terre.', 'Une belle fleur violette s’ouvre.'] },
  { t: 'Le cinéma', s: ['Hajar achète son ticket au guichet.', 'Elle s’assoit dans son fauteuil.', 'La lumière s’éteint et le film commence.'] },
  { t: 'Le chaton', s: ['Muezza a très faim.', 'Hajar lui donne ses croquettes.', 'Muezza ronronne et s’endort.'] },
];
function ecran(body, talk) {
  const L = shuffle(HIST).slice(0, 6).map((x) => {
    const k = ri(0, 2), lab = ['en premier (le début)', 'au milieu', 'à la fin'][k];
    return { q: `Le film « ${x.t} ». Qu’est-ce qui se passe ${lab} ?`, opts: [x.s[k], ...x.s.filter((_, j) => j !== k)], pic: big('🎬'), why: `Début : ${x.s[0]} Milieu : ${x.s[1]} Fin : ${x.s[2]}` };
  });
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🎬 Sur le grand écran, chaque film a un début, un milieu et une fin.'), host);
  talk('Le film commence ! Remets l’histoire dans l’ordre.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('ecran'); Sfx.win(); burst(body); } encore(body, () => ecran(body, talk)); });
}

export function open(tab = 'guichet') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['guichet', '🎟️ Le guichet', guichet], ['popcorn', '🍿 Le pop-corn', popcorn], ['fauteuils', '💺 Les fauteuils', fauteuils], ['seances', '🕐 Les séances', seances], ['ecran', '🎬 L’écran', ecran]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'ci-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel pe-panel' }, UI.closeButton(), h('h2', null, '🎬 Le Cinéma des Étoiles'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le Cinéma des Étoiles', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); say.textContent = ''; head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(ST().ok).length}/${TABS.length} jeux réussis`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(TABS.some((x) => x[0] === tab) ? tab : 'guichet');
}
