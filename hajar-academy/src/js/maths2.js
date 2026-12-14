// Le Jardin des Maths de Hajar (P2) : droites graduées jusqu'à 100, calculs avec les dizaines, figures planes,
// le cercle, suites de dessins, symétrie, angle droit et solides. Exercices originaux générés au hasard.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import * as Mem from './memoire.js';

const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); kids.forEach((c) => c != null && e.append(c)); return e; };
const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.maths2 = b.maths2 || { ok: {} }; return b.maths2; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const svgBox = (w = 300, hh = 140) => { const s = sv('svg', { viewBox: `0 0 ${w} ${hh}`, class: 'm2-svg' }); s.append(sv('rect', { width: w, height: hh, rx: 12, fill: '#fff' })); return s; };
const T = (x, y, txt, size = 16, fill = '#222', weight = 'normal') => { const t = sv('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill, 'font-weight': weight, 'font-family': 'sans-serif' }); t.textContent = txt; return t; };

// ---------- moteur : questions à clavier numérique ----------
export function pave(host, talk, list, onEnd) {
  let i = 0, ok = 0;
  const pic = h('div', { class: 'ws-pic' }), q = h('p', { class: 'prompt' }), disp = h('div', { class: 'm2-disp' }), sc = h('span', { class: 'be-score' }), keys = h('div', { class: 'm2-keys' });
  let val = '';
  const show = () => { disp.textContent = val || '…'; };
  const valider = () => { if (!val) return; const it = list[i], good = +val === it.a; keys.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    disp.classList.add(good ? 'right' : 'wrong');
    Mem.record({ subject: 'maths', domain: it.domain || 'operations' }, good); S.save();
    if (good) { ok++; star(); Sfx.win(); burst(host); talk('Bravo ! ' + it.why, false); } else { Sfx.tap(); talk(`Pas tout à fait : la réponse est ${it.a}. ` + it.why, false); }
    i++; setTimeout(ask, 2600); };
  [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].forEach((k) => keys.append(h('button', { class: 'btn m2-key' + (k === 'OK' ? ' primary' : ''), type: 'button', 'data-testid': 'm2-k' + k, onclick: () => {
    if (k === 'OK') return valider(); if (k === '⌫') val = val.slice(0, -1); else if (val.length < 3) val += k; show(); } }, String(k))));
  const ask = () => { if (i >= list.length) { pic.replaceChildren(); q.textContent = `${ok} / ${list.length} !`; disp.replaceChildren(); keys.replaceChildren(); sc.textContent = ''; onEnd && onEnd(ok); return; }
    const it = list[i]; val = ''; disp.classList.remove('right', 'wrong'); show(); pic.replaceChildren(it.pic ? it.pic() : ''); q.textContent = it.q; Voice.speak(it.say || it.q); sc.textContent = `${i + 1}/${list.length}`;
    keys.querySelectorAll('button').forEach((b) => { b.disabled = false; }); };
  host.append(pic, q, disp, keys, sc); ask();
}
const fin = (body, talk, key, ok, n, again) => { if (ok >= n - 1) { done(key); Sfx.win(); burst(body); } body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore'))); };

// ---------- 1. droites graduées jusqu'à 100 ----------
function droite(start, hole) {
  const s = svgBox(340, 120); s.append(sv('line', { x1: 10, y1: 50, x2: 330, y2: 50, stroke: '#555', 'stroke-width': 3 }), sv('path', { d: 'M18,42 L8,50 L18,58 M322,42 L332,50 L322,58', fill: 'none', stroke: '#555', 'stroke-width': 3 }));
  for (let k = 0; k < 7; k++) { const x = 35 + k * 45, n = start + k; s.append(sv('line', { x1: x, y1: 40, x2: x, y2: 60, stroke: '#555', 'stroke-width': 3 }));
    if (n === hole) s.append(sv('rect', { x: x - 17, y: 70, width: 34, height: 26, rx: 5, fill: '#fff6c8', stroke: '#e0a800', 'stroke-width': 2 }), T(x, 89, '?', 18, '#c07a00', 'bold')); else s.append(T(x, 90, String(n), 17)); }
  return s;
}
function droites(body, talk) {
  const L = Array.from({ length: 8 }, () => { const start = ri(0, 94), k = ri(0, 6), n = start + k, typ = pick(['avant', 'apres', 'trou']);
    if (typ === 'trou') return { q: 'Écris le nombre manquant.', a: n, pic: () => droite(start, n), why: `Entre ${n - 1} et ${n + 1}, il y a ${n}.` };
    const ref = typ === 'avant' ? Math.max(start + 1, n) : Math.min(start + 5, n); const a = typ === 'avant' ? ref - 1 : ref + 1;
    return { q: `Quel nombre vient juste ${typ === 'avant' ? 'avant' : 'après'} ${ref} ?`, a, pic: () => droite(start, -1), why: `Juste ${typ === 'avant' ? 'avant' : 'après'} ${ref}, c’est ${a}.` }; });
  const host = h('div'); body.replaceChildren(host); talk('Regarde bien la droite graduée !', false);
  pave(host, talk, L, (ok) => fin(body, talk, 'droites', ok, L.length, () => droites(body, talk)));
}

// ---------- 2. calculer avec les dizaines ----------
function dizaines(body, talk) {
  const L = Array.from({ length: 8 }, () => { const t = pick(['+d', '-d', '+10', '-10', 'double', 'moitie']);
    if (t === '+d') { const a = ri(1, 8) * 10, b = ri(1, (100 - a) / 10) * 10; return { q: `${a} + ${b} = ?`, a: a + b, why: `${a / 10} dizaines + ${b / 10} dizaines = ${(a + b) / 10} dizaines.` }; }
    if (t === '-d') { const a = ri(2, 10) * 10, b = ri(1, a / 10 - 1) * 10; return { q: `${a} − ${b} = ?`, a: a - b, why: `${a / 10} dizaines − ${b / 10} dizaines = ${(a - b) / 10} dizaines.` }; }
    if (t === '+10') { const a = ri(1, 89); return { q: `10 de plus que ${a} ?`, a: a + 10, why: `On ajoute une dizaine : ${a} + 10 = ${a + 10}.` }; }
    if (t === '-10') { const a = ri(11, 99); return { q: `10 de moins que ${a} ?`, a: a - 10, why: `On enlève une dizaine : ${a} − 10 = ${a - 10}.` }; }
    if (t === 'double') { const a = ri(1, 10); return { q: `Le double de ${a} ?`, a: 2 * a, why: `${a} + ${a} = ${2 * a}.` }; }
    const a = ri(1, 10) * 2; return { q: `La moitié de ${a} ?`, a: a / 2, why: `${a / 2} + ${a / 2} = ${a}.` }; });
  const host = h('div'); body.replaceChildren(host); pave(host, talk, L, (ok) => fin(body, talk, 'dizaines', ok, L.length, () => dizaines(body, talk)));
}

// ---------- figures (SVG) ----------
const FIG = {
  carre: { n: 'un carré', c: 4, d: (s, x, y, col) => s.append(sv('rect', { x: x - 30, y: y - 30, width: 60, height: 60, fill: col })) },
  rectangle: { n: 'un rectangle', c: 4, d: (s, x, y, col) => s.append(sv('rect', { x: x - 40, y: y - 22, width: 80, height: 44, fill: col })) },
  triangle: { n: 'un triangle', c: 3, d: (s, x, y, col) => s.append(sv('polygon', { points: `${x},${y - 34} ${x + 36},${y + 28} ${x - 36},${y + 28}`, fill: col })) },
  rond: { n: 'un disque (rond)', c: 0, d: (s, x, y, col) => s.append(sv('circle', { cx: x, cy: y, r: 32, fill: col })) },
  losange: { n: 'un losange', c: 4, d: (s, x, y, col) => s.append(sv('polygon', { points: `${x},${y - 36} ${x + 26},${y} ${x},${y + 36} ${x - 26},${y}`, fill: col })) },
  pentagone: { n: 'un pentagone', c: 5, d: (s, x, y, col) => s.append(sv('polygon', { points: [0, 1, 2, 3, 4].map((k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; return `${x + 33 * Math.cos(a)},${y + 33 * Math.sin(a)}`; }).join(' '), fill: col })) },
  hexagone: { n: 'un hexagone', c: 6, d: (s, x, y, col) => s.append(sv('polygon', { points: [0, 1, 2, 3, 4, 5].map((k) => { const a = k * Math.PI / 3; return `${x + 33 * Math.cos(a)},${y + 33 * Math.sin(a)}`; }).join(' '), fill: col })) },
};
const COLS = ['#2fb768', '#e087e8', '#6aa6ee', '#ffa25c', '#f2c94c', '#e86a6a'];
const figSvg = (k) => { const s = svgBox(100, 100); FIG[k].d(s, 50, 50, pick(COLS)); return s; };

function figures(body, talk) {
  const zone = h('div'); let n = 0, ok = 0; const N = 6;
  const tous = () => { // sélectionne tous les …
    const cible = pick(['carre', 'triangle', 'rond', 'rectangle']), autres = shuffle(Object.keys(FIG).filter((k) => k !== cible));
    const nb = ri(1, 2), cartes = shuffle([...Array(nb).fill(cible), ...autres.slice(0, 4 - nb)]); const sel = new Set();
    const grid = h('div', { class: 'm2-grid' }, ...cartes.map((k, j) => { const b = h('button', { class: 'm2-card', type: 'button', onclick: () => { sel.has(j) ? sel.delete(j) : sel.add(j); b.classList.toggle('on'); } }, figSvg(k)); return b; }));
    const q = `Sélectionne tous les ${{ carre: 'carrés', triangle: 'triangles', rond: 'ronds', rectangle: 'rectangles' }[cible]}, puis valide.`;
    zone.replaceChildren(h('p', { class: 'prompt' }, q), grid, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const good = cartes.every((k, j) => (k === cible) === sel.has(j)); [...grid.children].forEach((b, j) => b.classList.add(cartes[j] === cible ? 'right' : (sel.has(j) ? 'wrong' : 'dim')));
      if (good) { ok++; star(); Sfx.win(); talk('Bravo !', false); } else { Sfx.tap(); talk(`Regarde bien : il y avait ${nb} ${cible === 'rond' ? 'rond' : FIG[cible].n.split(' ')[1]}${nb > 1 ? 's' : ''}.`, false); }
      setTimeout(next, 2200); } }, '✅ Valider'))); Voice.speak(q); };
  const moins = () => { const [a, b] = shuffle(Object.keys(FIG).filter((k) => FIG[k].c > 0)).filter((k, i, arr) => i === 0 || FIG[k].c !== FIG[arr[0]].c).slice(0, 2); const plus = pick([true, false]);
    const bon = (FIG[a].c < FIG[b].c) !== plus ? a : b; const q = `Quelle figure a ${plus ? 'plus' : 'moins'} de côtés ?`;
    zone.replaceChildren(h('p', { class: 'prompt' }, q), h('div', { class: 'm2-grid two' }, ...[a, b].map((k) => h('button', { class: 'm2-card', type: 'button', onclick: (e) => {
      zone.querySelectorAll('.m2-card').forEach((x) => { x.disabled = true; }); const g = k === bon; e.currentTarget.classList.add(g ? 'right' : 'wrong');
      if (g) { ok++; star(); Sfx.win(); } else Sfx.tap(); talk(`${FIG[a].n[0].toUpperCase() + FIG[a].n.slice(1)} a ${FIG[a].c} côtés, ${FIG[b].n} en a ${FIG[b].c}.`, false); setTimeout(next, 2400); } }, figSvg(k))))); Voice.speak(q); };
  const combien = () => { const k = pick(['triangle', 'carre', 'rectangle', 'pentagone', 'hexagone', 'losange']); const host = h('div'); zone.replaceChildren(host);
    qcm(host, talk, [{ q: `Combien de côtés (et de sommets) a cette figure ?`, pic: () => figSvg(k), opts: [FIG[k].c, ...shuffle([3, 4, 5, 6].filter((x) => x !== FIG[k].c)).slice(0, 2)], why: `C’est ${FIG[k].n} : ${FIG[k].c} côtés et ${FIG[k].c} sommets.` }], (o) => { ok += o; setTimeout(next, 300); }); };
  const next = () => { if (n >= N) { zone.replaceChildren(h('p', { class: 'prompt' }, `${ok} / ${N} !`)); fin(body, talk, 'figures', ok, N, () => figures(body, talk)); return; } n++; [tous, moins, combien][n % 3](); };
  body.replaceChildren(zone); next();
}

// ---------- 4. le cercle ----------
function cercle(body, talk) {
  const elt = () => pick(['centre', 'rayon', 'diametre']);
  const L = Array.from({ length: 5 }, () => { const e = elt(); return { q: 'Que représente le trait ou le point rouge ?', opts: [],
    pic: () => { const s = svgBox(200, 170), a = Math.random() * Math.PI * 2; s.append(sv('circle', { cx: 100, cy: 85, r: 65, fill: 'none', stroke: '#9b3fd0', 'stroke-width': 4 }));
      if (e === 'centre') s.append(sv('circle', { cx: 100, cy: 85, r: 5, fill: '#e02020' }));
      else if (e === 'rayon') s.append(sv('line', { x1: 100, y1: 85, x2: 100 + 65 * Math.cos(a), y2: 85 + 65 * Math.sin(a), stroke: '#e02020', 'stroke-width': 4 }), sv('circle', { cx: 100, cy: 85, r: 3, fill: '#222' }));
      else s.append(sv('line', { x1: 100 - 65 * Math.cos(a), y1: 85 - 65 * Math.sin(a), x2: 100 + 65 * Math.cos(a), y2: 85 + 65 * Math.sin(a), stroke: '#e02020', 'stroke-width': 4 }), sv('circle', { cx: 100, cy: 85, r: 3, fill: '#222' }));
      return s; },
    why: { centre: 'Le centre est le point au milieu du cercle.', rayon: 'Le rayon va du centre jusqu’au bord du cercle.', diametre: 'Le diamètre traverse tout le cercle en passant par le centre : c’est deux rayons.' }[e] }; });
  L.forEach((it) => { const good = it.why.startsWith('Le centre') ? 'le centre' : it.why.startsWith('Le rayon') ? 'le rayon' : 'le diamètre'; it.opts = [good, ...['le centre', 'le rayon', 'le diamètre'].filter((x) => x !== good)]; });
  const host = h('div'); body.replaceChildren(h('div', { class: 'm2-rappel' }, '⭕ Le centre est au milieu. Le rayon va du centre au bord. Le diamètre traverse le cercle en passant par le centre.'), host);
  qcm(host, talk, L, (ok) => fin(body, talk, 'cercle', ok, L.length, () => cercle(body, talk)));
}

// ---------- 5. suites de dessins ----------
const MOTIFS = [['🟢', '🔶'], ['🔺', '🔵'], ['⭐', '🌙', '☀️'], ['🍎', '🍎', '🍌'], ['🟥', '🟦', '🟦'], ['🐱', '🐶', '🐭'], ['❤️', '💛', '💚', '💙']];
function suites(body, talk) {
  const L = Array.from({ length: 6 }, () => { const m = pick(MOTIFS), len = m.length * 2 + ri(1, m.length), seq = Array.from({ length: len }, (_, k) => m[k % m.length]), rep = m[len % m.length];
    const opts = [rep, ...shuffle([...new Set(m.concat(['🟣', '🔷', '⬛']))].filter((x) => x !== rep)).slice(0, 2)];
    return { q: 'Quel dessin vient ensuite ?', pic: () => h('div', { class: 'm2-suite' }, ...seq.map((x) => h('span', null, x)), h('span', { class: 'm2-q' }, '?')), opts, why: `La suite se répète : ${m.join(' ')} — puis on recommence.` }; });
  const host = h('div'); body.replaceChildren(host); qcm(host, talk, L, (ok) => fin(body, talk, 'suites', ok, L.length, () => suites(body, talk)));
}

// ---------- 6. axe de symétrie ----------
const SYM = [
  { n: 'cœur vertical', yes: true, d: (s) => s.append(sv('path', { d: 'M100,140 C40,95 40,45 75,40 C90,38 100,50 100,60 C100,50 110,38 125,40 C160,45 160,95 100,140 Z', fill: '#e8506a' })), axe: 'v' },
  { n: 'cœur horizontal', yes: false, d: (s) => s.append(sv('path', { d: 'M100,140 C40,95 40,45 75,40 C90,38 100,50 100,60 C100,50 110,38 125,40 C160,45 160,95 100,140 Z', fill: '#e8506a' })), axe: 'h' },
  { n: 'maison', yes: true, d: (s) => s.append(sv('polygon', { points: '100,30 150,75 50,75', fill: '#e07a3a' }), sv('rect', { x: 60, y: 75, width: 80, height: 60, fill: '#f2c94c' }), sv('rect', { x: 88, y: 100, width: 24, height: 35, fill: '#7a4a2a' })), axe: 'v' },
  { n: 'maison diagonale', yes: false, d: (s) => s.append(sv('polygon', { points: '100,30 150,75 50,75', fill: '#e07a3a' }), sv('rect', { x: 60, y: 75, width: 80, height: 60, fill: '#f2c94c' }), sv('rect', { x: 70, y: 100, width: 24, height: 35, fill: '#7a4a2a' })), axe: 'v' },
  { n: 'papillon', yes: true, d: (s) => s.append(sv('ellipse', { cx: 70, cy: 70, rx: 30, ry: 38, fill: '#6aa6ee' }), sv('ellipse', { cx: 130, cy: 70, rx: 30, ry: 38, fill: '#6aa6ee' }), sv('ellipse', { cx: 75, cy: 115, rx: 20, ry: 22, fill: '#9b7ae8' }), sv('ellipse', { cx: 125, cy: 115, rx: 20, ry: 22, fill: '#9b7ae8' }), sv('rect', { x: 95, y: 40, width: 10, height: 100, rx: 5, fill: '#333' })), axe: 'v' },
  { n: 'rectangle axe oblique', yes: false, d: (s) => s.append(sv('rect', { x: 40, y: 50, width: 120, height: 60, fill: '#2fb768' })), axe: 'd' },
  { n: 'cercle', yes: true, d: (s) => s.append(sv('circle', { cx: 100, cy: 85, r: 55, fill: '#ffa25c' })), axe: 'd' },
  { n: 'drapeau', yes: false, d: (s) => s.append(sv('rect', { x: 50, y: 45, width: 100, height: 70, fill: '#fff', stroke: '#333' }), sv('rect', { x: 50, y: 45, width: 50, height: 70, fill: '#e02020' })), axe: 'v' },
];
function symetrie(body, talk) {
  const L = shuffle(SYM).slice(0, 6).map((f) => ({ q: 'La ligne pointillée est-elle un axe de symétrie ?', opts: f.yes ? ['oui', 'non'] : ['non', 'oui'],
    pic: () => { const s = svgBox(200, 170); f.d(s); const ax = { v: [100, 10, 100, 160], h: [20, 85, 180, 85], d: [35, 155, 165, 15] }[f.axe]; s.append(sv('line', { x1: ax[0], y1: ax[1], x2: ax[2], y2: ax[3], stroke: '#222', 'stroke-width': 3, 'stroke-dasharray': '8 6' })); return s; },
    why: f.yes ? 'Si on plie sur la ligne, les deux moitiés se superposent exactement.' : 'Si on plie sur la ligne, les deux moitiés ne se superposent pas.' }));
  const host = h('div'); body.replaceChildren(host); qcm(host, talk, L, (ok) => fin(body, talk, 'symetrie', ok, L.length, () => symetrie(body, talk)));
}

// ---------- 7. l'angle droit ----------
function angles(body, talk) {
  const L = Array.from({ length: 6 }, () => { const t = pick(['droit', 'petit', 'grand']), deg = t === 'droit' ? 90 : t === 'petit' ? ri(25, 65) : ri(115, 160), rot = ri(0, 359) * Math.PI / 180;
    const good = { droit: 'égal à un angle droit', petit: 'plus petit qu’un angle droit', grand: 'plus grand qu’un angle droit' }[t];
    return { q: 'Cet angle est-il plus petit, égal ou plus grand qu’un angle droit ?', opts: [good, ...['plus petit qu’un angle droit', 'égal à un angle droit', 'plus grand qu’un angle droit'].filter((x) => x !== good)],
      pic: () => { const s = svgBox(200, 170), cx = 100, cy = 90, r = 70, a2 = rot + deg * Math.PI / 180; s.append(sv('line', { x1: cx, y1: cy, x2: cx + r * Math.cos(rot), y2: cy + r * Math.sin(rot), stroke: '#c0601a', 'stroke-width': 4 }), sv('line', { x1: cx, y1: cy, x2: cx + r * Math.cos(a2), y2: cy + r * Math.sin(a2), stroke: '#c0601a', 'stroke-width': 4 }));
        if (t === 'droit') { const p = (a, l) => [cx + l * Math.cos(a), cy + l * Math.sin(a)]; const A = p(rot, 16), B = p(a2, 16); s.append(sv('polyline', { points: `${A} ${A[0] + B[0] - cx},${A[1] + B[1] - cy} ${B}`, fill: 'none', stroke: '#2a7de1', 'stroke-width': 2.5 })); }
        else s.append(sv('path', { d: `M${cx + 18 * Math.cos(rot)},${cy + 18 * Math.sin(rot)} A18,18 0 0 1 ${cx + 18 * Math.cos(a2)},${cy + 18 * Math.sin(a2)}`, fill: 'none', stroke: '#2a7de1', 'stroke-width': 2.5 }));
        return s; },
      why: 'Compare avec le coin d’une feuille : c’est un angle droit.' }; });
  const host = h('div'); body.replaceChildren(h('div', { class: 'm2-rappel' }, '📐 Un angle droit, c’est comme le coin d’une feuille de papier. On le marque avec un petit carré.'), host);
  qcm(host, talk, L, (ok) => fin(body, talk, 'angles', ok, L.length, () => angles(body, talk)));
}

// ---------- 8. les solides ----------
const OBJETS = [['🎲', 'un dé', 'le cube'], ['📦', 'un carton', 'le pavé'], ['⚽', 'un ballon', 'la boule'], ['🥫', 'une boîte de conserve', 'le cylindre'], ['🍦', 'un cornet de glace', 'le cône'], ['🧀', 'une part de fromage', 'le prisme'], ['🎉', 'un chapeau de fête', 'le cône'], ['🌍', 'un globe', 'la boule'], ['🧊', 'un glaçon', 'le cube'], ['🕯️', 'une bougie', 'le cylindre']];
const SOL = ['le cube', 'le pavé', 'la boule', 'le cylindre', 'le cône', 'la pyramide'];
const FACES = { 'le cube': 'des carrés', 'le pavé': 'des rectangles', 'le cylindre': 'des disques (ronds)', 'le cône': 'un disque (rond)', 'la pyramide': 'des triangles et un carré' };
function patron(kind) { const s = svgBox(220, 170), c = '#e0705a', sq = (x, y) => s.append(sv('rect', { x, y, width: 40, height: 40, fill: c, stroke: '#333', 'stroke-width': 2 }));
  if (kind === 'cube') { [[50, 25], [10, 65], [50, 65], [90, 65], [130, 65], [50, 105]].forEach(([x, y]) => sq(x, y)); }
  else { sq(90, 65); s.append(sv('polygon', { points: '90,65 130,65 110,25', fill: c, stroke: '#333', 'stroke-width': 2 }), sv('polygon', { points: '90,105 130,105 110,145', fill: c, stroke: '#333', 'stroke-width': 2 }), sv('polygon', { points: '90,65 90,105 50,85', fill: c, stroke: '#333', 'stroke-width': 2 }), sv('polygon', { points: '130,65 130,105 170,85', fill: c, stroke: '#333', 'stroke-width': 2 })); }
  return s; }
function solides(body, talk) {
  const L = [];
  shuffle(OBJETS).slice(0, 3).forEach(([e, o, sol]) => L.push({ q: `${e} ${o[0].toUpperCase() + o.slice(1)} a la forme de quel solide ?`, opts: [sol, ...shuffle(SOL.filter((x) => x !== sol)).slice(0, 2)], why: `${o[0].toUpperCase() + o.slice(1)} ressemble à ${sol}.` }));
  const k = pick(['cube', 'pyramide']); L.push({ q: 'Quel solide ce patron va-t-il former ?', pic: () => patron(k), opts: k === 'cube' ? ['le cube', 'la pyramide', 'le cylindre'] : ['la pyramide', 'le cube', 'le cylindre'], why: k === 'cube' ? '6 carrés pliés forment un cube.' : 'Un carré et 4 triangles pliés forment une pyramide.' });
  const s1 = pick(Object.keys(FACES)); L.push({ q: `Quelles faces a ${s1} ?`, opts: [FACES[s1], ...shuffle(Object.values(FACES).filter((x) => x !== FACES[s1])).slice(0, 2)], why: `${s1[0].toUpperCase() + s1.slice(1)} a ${FACES[s1]}.` });
  L.push(pick([{ q: 'Quel solide peut rouler dans tous les sens ?', opts: ['la boule', 'le cube', 'la pyramide'], why: 'La boule n’a aucune face plate : elle roule partout.' }, { q: 'Combien de faces a un cube ?', opts: ['6', '4', '8'], why: 'Un cube a 6 faces carrées, comme un dé.' }, { q: 'Quel solide a le moins de sommets ?', opts: ['la pyramide (5 sommets)', 'le cube (8 sommets)', 'le pavé (8 sommets)'], why: 'La pyramide à base carrée a 5 sommets, le cube et le pavé en ont 8.' }]));
  const host = h('div'); body.replaceChildren(host); qcm(host, talk, shuffle(L), (ok) => fin(body, talk, 'solides', ok, L.length, () => solides(body, talk)));
}

export function open(tab = 'droites') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['droites', '📏 Droite graduée', droites], ['dizaines', '➕ Les dizaines', dizaines], ['figures', '🔷 Les figures', figures], ['cercle', '⭕ Le cercle', cercle], ['suites', '🔁 Les suites', suites], ['symetrie', '🦋 La symétrie', symetrie], ['angles', '📐 L’angle droit', angles], ['solides', '🧊 Les solides', solides]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'm2-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel m2-panel' }, UI.closeButton(), h('h2', null, '🌻 Le Jardin des Maths'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le Jardin des Maths', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); const n = Object.keys(ST().ok).length; head.replaceChildren(n >= TABS.length ? h('b', { class: 'tb-badge' }, '🌻 Reine des maths !') : h('small', { class: 'muted' }, `${n}/${TABS.length} jardins fleuris`));
    tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
