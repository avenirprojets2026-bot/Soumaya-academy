// La Médina des Mille Lumières (grande place) — P2 : les 28 lanternes de l'alphabet arabe (voyelles courtes, mot vocalisé,
// voix de Papa) et le souk de Hajar (budget de 20 dirhams fictifs : additions, monnaie à rendre, comparer les prix).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.medina = b.medina || { ok: {}, lit: {} }; b.medina.lit = b.medina.lit || {}; return b.medina; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const big = (t) => () => h('div', { class: 'nu-big' }, t);

// [lettre, nom, mot vocalisé, emoji, sens] — même ordre que la voix de Papa (assets/voice/arabe/lNN.ogg)
const L28 = [
  ['ا', 'alif', 'أَسَدٌ', '🦁', 'un lion'], ['ب', 'ba', 'بَابٌ', '🚪', 'une porte'], ['ت', 'ta', 'تُفَّاحَةٌ', '🍎', 'une pomme'], ['ث', 'tha', 'ثَعْلَبٌ', '🦊', 'un renard'],
  ['ج', 'jim', 'جَمَلٌ', '🐪', 'un chameau'], ['ح', 'ḥa', 'حِصَانٌ', '🐴', 'un cheval'], ['خ', 'kha', 'خَرُوفٌ', '🐑', 'un mouton'], ['د', 'dal', 'دُبٌّ', '🐻', 'un ours'],
  ['ذ', 'dhal', 'ذُرَةٌ', '🌽', 'du maïs'], ['ر', 'ra', 'رِيشَةٌ', '🪶', 'une plume'], ['ز', 'zay', 'زَرَافَةٌ', '🦒', 'une girafe'], ['س', 'sin', 'سَمَكَةٌ', '🐟', 'un poisson'],
  ['ش', 'chin', 'شَمْسٌ', '☀️', 'le soleil'], ['ص', 'ṣad', 'صَقْرٌ', '🦅', 'un faucon'], ['ض', 'ḍad', 'ضِفْدَعٌ', '🐸', 'une grenouille'], ['ط', 'ṭa', 'طَائِرَةٌ', '✈️', 'un avion'],
  ['ظ', 'ẓa', 'ظَرْفٌ', '✉️', 'une enveloppe'], ['ع', 'ʿayn', 'عَيْنٌ', '👁️', 'un œil'], ['غ', 'ghayn', 'غَيْمَةٌ', '☁️', 'un nuage'], ['ف', 'fa', 'فِيلٌ', '🐘', 'un éléphant'],
  ['ق', 'qaf', 'قِطٌّ', '🐈', 'un chat'], ['ك', 'kaf', 'كِتَابٌ', '📖', 'un livre'], ['ل', 'lam', 'لَيْمُونٌ', '🍋', 'un citron'], ['م', 'mim', 'مَوْزٌ', '🍌', 'une banane'],
  ['ن', 'noun', 'نَجْمَةٌ', '⭐', 'une étoile'], ['ه', 'ha', 'هِلَالٌ', '🌙', 'un croissant de lune'], ['و', 'waw', 'وَرْدَةٌ', '🌹', 'une rose'], ['ي', 'ya', 'يَدٌ', '✋', 'une main'],
];
const vowels = (l) => (l === 'ا' ? ['أَ', 'إِ', 'أُ'] : [l + 'َ', l + 'ِ', l + 'ُ']);
let papaAudio = null;
function papa(i) { try { Voice.stop(); if (papaAudio) papaAudio.pause(); papaAudio = new Audio(`assets/voice/arabe/l${String(i).padStart(2, '0')}.ogg`); papaAudio.play().catch(() => {}); } catch (e) { /* */ } }

// ---------- 1. les 28 lanternes ----------
function lanternes(body, talk, sel = null) {
  const st = ST(); const n = Object.keys(st.lit).length;
  const grid = h('div', { class: 'md-grid', dir: 'rtl' }, ...L28.map(([l], i) => h('button', { class: 'md-lan' + (st.lit[l] ? ' lit' : '') + (i === sel ? ' on' : ''), type: 'button', 'aria-label': 'Lanterne ' + L28[i][1], onclick: () => lanternes(body, talk, i) }, h('span', { class: 'md-cap' }), h('b', { lang: 'ar' }, l))));
  const head = h('p', { class: 'prompt' }, `🏮 ${n}/28 lanternes allumées. Touche une lanterne : elle descend vers toi !`);
  if (sel == null) { body.replaceChildren(head, grid); talk('Chaque lanterne de la médina cache une lettre arabe. Allume les 28 lanternes !'); return; }
  const [l, nom, mot, e, fr] = L28[sel], v = vowels(l);
  const others = shuffle(L28.filter((x) => x[0] !== l)).slice(0, 2);
  const card = h('div', { class: 'md-card' },
    h('div', { class: 'md-big', lang: 'ar' }, l),
    h('div', { class: 'md-voy' }, ...v.map((x, k) => h('span', null, h('b', { lang: 'ar' }, x), h('small', null, ['a', 'i', 'ou'][k])))),
    h('p', { class: 'prompt' }, `C’est la lettre « ${nom} ». ${e} `, h('b', { lang: 'ar', dir: 'rtl' }, mot), ` = ${fr}.`),
    h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => papa(sel) }, '🔊 La voix de Papa')));
  const host = h('div');
  body.replaceChildren(head, card, host, grid);
  talk(`La lettre ${nom}. Avec les petites voyelles : a, i, ou. ${fr}.`); papa(sel);
  qcm(host, talk, [{ q: `Quel mot commence par la lettre « ${nom} » ?`, opts: [`${e} ${fr}`, ...others.map((x) => `${x[3]} ${x[4]}`)], pic: big(l), why: `${mot} (${fr}) commence par ${l}.` }], (ok) => {
    if (ok) { if (!st.lit[l]) { st.lit[l] = 1; S.save(); star(1); } Sfx.win(); burst(body); if (Object.keys(st.lit).length >= 28) done('lanternes'); }
    body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => lanternes(body, talk, (sel + 1) % 28) }, 'Lanterne suivante ←'), h('button', { class: 'btn', type: 'button', onclick: () => lanternes(body, talk) }, 'Toutes les lanternes')));
  });
}

// ---------- 2. le souk de Hajar ----------
const PROD = [['orange', '🍊', 2], ['pomme', '🍎', 3], ['citron', '🍋', 1], ['barquette de fraises', '🍓', 5], ['grappe de raisin', '🍇', 4], ['pain', '🥖', 2], ['sachet de dattes', '🌴', 6]];
const art = (w) => (/^(citron|pain|sachet)/.test(w) ? 'un' : 'une');
const pl = (n, w) => (n > 1 ? w.replace(/^(\S+)/, '$1s') : w);
function souk(body, talk) {
  const pick2 = () => shuffle(PROD).slice(0, 2);
  const gen = [
    () => { const [a, b] = pick2(), x = ri(1, 3), y = ri(1, 2); const t = x * a[2] + y * b[2]; return { q: `Hajar achète ${x} ${pl(x, a[0])} (${a[2]} DH) et ${y} ${pl(y, b[0])} (${b[2]} DH). Combien paie-t-elle ?`, a: t, pic: big(a[1].repeat(x) + ' ' + b[1].repeat(y)), why: `${x} × ${a[2]} + ${y} × ${b[2]} = ${t} DH` }; },
    () => { const [a, b] = pick2(); const t = a[2] + b[2]; return { q: `Hajar a 20 DH. Elle achète ${art(a[0])} ${a[0]} (${a[2]} DH) et ${art(b[0])} ${b[0]} (${b[2]} DH). Combien lui reste-t-il ?`, a: 20 - t, pic: big('💰 20 DH'), why: `${a[2]} + ${b[2]} = ${t} ; 20 − ${t} = ${20 - t} DH` }; },
    () => { const x = ri(2, 5); return { q: `Combien coûtent ${x} oranges à 2 DH ?`, a: 2 * x, pic: big('🍊'.repeat(x)), why: `${Array(x).fill(2).join(' + ')} = ${2 * x} DH` }; },
    () => { const p = shuffle(PROD).slice(0, 3); const m = p.reduce((a, b) => (a[2] <= b[2] ? a : b)); return { q: `Quel produit est le moins cher : ${p.map((x) => `${x[0]} (${x[2]} DH)`).join(', ')} ?`, opts: [m[0], ...p.filter((x) => x !== m).map((x) => x[0])], pic: big(p.map((x) => x[1]).join(' ')), why: `${m[2]} DH, c’est le plus petit prix.`, mc: true }; },
    () => ({ q: 'Quels deux achats coûtent ensemble 10 DH ?', opts: ['les dattes (6 DH) et le raisin (4 DH)', 'les fraises (5 DH) et la pomme (3 DH)', 'le pain (2 DH) et le citron (1 DH)'], pic: big('🔟'), why: '6 + 4 = 10 DH.', mc: true }),
    () => { const t = ri(11, 19); return { q: `Le marchand demande ${t} DH. Hajar donne un billet de 20 DH. Combien le marchand lui rend-il ?`, a: 20 - t, pic: big('💵 20 DH'), why: `${t} + ${20 - t} = 20, il rend ${20 - t} DH.` }; },
  ];
  const all = shuffle(gen).map((f) => f());
  const L1 = all.filter((x) => !x.mc), L2 = all.filter((x) => x.mc);
  const host = h('div');
  body.replaceChildren(h('p', { class: 'prompt' }, '🍊 Le souk de Hajar : tu as un panier et 20 dirhams (DH).'), h('div', { class: 'md-prix' }, ...PROD.map(([n, e, p]) => h('span', null, `${e} ${n} : ${p} DH`))), host);
  talk('Bonjour Hajar ! Que souhaites-tu acheter aujourd’hui ?');
  pave(host, talk, L1, (ok1) => qcm(host, talk, L2, (ok2) => { if (ok1 + ok2 >= 5) { done('souk'); Sfx.win(); burst(body); } encore(body, () => souk(body, talk)); }));
}

export function open(tab = 'lanternes') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['lanternes', '🏮 Les 28 lanternes', lanternes], ['souk', '🍊 Le souk', souk]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'md-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel pe-panel' }, UI.closeButton(), h('h2', null, '🌙 La Médina des Mille Lumières'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'La Médina des Mille Lumières', onClose: () => { Voice.stop(); if (papaAudio) papaAudio.pause(); } });
  function go(k) { Voice.stop(); say.textContent = ''; head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(ST().lit).length}/28 lanternes · ${Object.keys(ST().ok).length}/2 défis`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(TABS.some((x) => x[0] === tab) ? tab : 'lanternes');
}
