// Le studio de dessin de Hajar : coloriage magique (calculs), coloriage libre, dessin en miroir, scène K-pop (suites, mémoire).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.dessin = b.dessin || { ok: {} }; return b.dessin; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };

// ---- dessins originaux à colorier (zones coloriables + traits de détail) ----
const ANIMAUX = {
  chat: { n: 'le chat', z: [
    ['path', { d: 'M138,150 C192,150 192,84 165,76 C176,96 172,130 136,138 Z' }], ['ellipse', { cx: 100, cy: 145, rx: 45, ry: 42 }], ['ellipse', { cx: 100, cy: 154, rx: 24, ry: 26 }],
    ['polygon', { points: '70,60 72,20 98,46' }], ['polygon', { points: '130,60 128,20 102,46' }], ['circle', { cx: 100, cy: 78, r: 36 }]],
    d: [['circle', { cx: 88, cy: 74, r: 4 }], ['circle', { cx: 112, cy: 74, r: 4 }], ['polygon', { points: '96,86 104,86 100,91' }], ['path', { d: 'M60,84 L88,88 M60,94 L88,92 M140,84 L112,88 M140,94 L112,92', fill: 'none' }]] },
  papillon: { n: 'le papillon', z: [
    ['ellipse', { cx: 62, cy: 72, rx: 42, ry: 32 }, 'rotate(-25 62 72)'], ['ellipse', { cx: 138, cy: 72, rx: 42, ry: 32 }, 'rotate(25 138 72)'],
    ['ellipse', { cx: 72, cy: 136, rx: 28, ry: 24 }, 'rotate(20 72 136)'], ['ellipse', { cx: 128, cy: 136, rx: 28, ry: 24 }, 'rotate(-20 128 136)'],
    ['circle', { cx: 58, cy: 70, r: 13 }], ['circle', { cx: 142, cy: 70, r: 13 }], ['ellipse', { cx: 100, cy: 105, rx: 10, ry: 50 }]],
    d: [['path', { d: 'M96,58 C90,35 80,28 72,26 M104,58 C110,35 120,28 128,26', fill: 'none' }], ['circle', { cx: 72, cy: 26, r: 3 }], ['circle', { cx: 128, cy: 26, r: 3 }]] },
  poisson: { n: 'le poisson', z: [
    ['polygon', { points: '148,100 192,62 192,138' }], ['path', { d: 'M68,68 Q96,26 124,66 Z' }], ['polygon', { points: '84,134 100,162 114,134' }],
    ['ellipse', { cx: 95, cy: 100, rx: 60, ry: 38 }], ['ellipse', { cx: 92, cy: 100, rx: 11, ry: 35 }], ['ellipse', { cx: 120, cy: 100, rx: 10, ry: 30 }]],
    d: [['circle', { cx: 60, cy: 92, r: 7, fill: '#fff' }], ['circle', { cx: 61, cy: 92, r: 3 }], ['path', { d: 'M38,104 Q44,110 50,106', fill: 'none' }]] },
  lapin: { n: 'le lapin Pompon', z: [
    ['circle', { cx: 142, cy: 160, r: 13 }], ['ellipse', { cx: 82, cy: 44, rx: 13, ry: 33 }], ['ellipse', { cx: 118, cy: 44, rx: 13, ry: 33 }],
    ['ellipse', { cx: 82, cy: 46, rx: 5, ry: 22 }], ['ellipse', { cx: 118, cy: 46, rx: 5, ry: 22 }], ['ellipse', { cx: 100, cy: 152, rx: 42, ry: 38 }], ['circle', { cx: 100, cy: 96, r: 32 }]],
    d: [['circle', { cx: 89, cy: 92, r: 4 }], ['circle', { cx: 111, cy: 92, r: 4 }], ['ellipse', { cx: 100, cy: 104, rx: 4, ry: 3 }], ['path', { d: 'M100,107 Q94,114 90,110 M100,107 Q106,114 110,110', fill: 'none' }]] },
};
const PAL = ['#ff4d6d', '#ff9ad5', '#b07cff', '#4d8bff', '#5fd3f3', '#3fb26b', '#a8e05f', '#ffd23f', '#ff9f40', '#c77d3a', '#9aa0aa', '#ffffff'];
const NOM = { '#ff4d6d': 'rouge', '#ff9ad5': 'rose', '#b07cff': 'violet', '#4d8bff': 'bleu', '#5fd3f3': 'turquoise', '#3fb26b': 'vert', '#a8e05f': 'vert clair', '#ffd23f': 'jaune', '#ff9f40': 'orange', '#c77d3a': 'marron', '#9aa0aa': 'gris', '#ffffff': 'blanc' };

function dessinSvg(key, onZone) {
  const A = ANIMAUX[key], s = sv('svg', { viewBox: '0 0 200 200', class: 'ds-svg' }); const zones = [];
  A.z.forEach(([t, a, tr], i) => { const g = sv('g', tr ? { transform: tr } : {}); const el = sv(t, { ...a, fill: '#fff', stroke: '#333', 'stroke-width': 2.2, class: 'ds-z' });
    g.append(el); g.addEventListener('click', () => onZone(i, el, g)); s.append(g); zones.push({ el, g }); });
  A.d.forEach(([t, a]) => s.append(sv(t, { fill: '#333', stroke: '#333', 'stroke-width': 2, ...a, 'pointer-events': 'none' })));
  return { s, zones };
}
const HAJAR = (pose = 'ecrit') => h('img', { class: 'ds-hajar', src: `assets/sprites/soumaya/${pose}.webp`, alt: 'Hajar dessine' });

// ---------- 1. coloriage magique : chaque zone cache un calcul ----------
function code(body, talk) {
  const key = pick(Object.keys(ANIMAUX)), A = ANIMAUX[key];
  const nums = shuffle([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20]).slice(0, 4).sort((a, b) => a - b);
  const cols = shuffle(PAL.slice(0, 10)).slice(0, 4); const leg = nums.map((n, i) => [n, cols[i]]);
  const calc = (n) => { if (Math.random() < 0.5 || n < 6) { const a = ri(1, n - 1); return [`${a} + ${n - a}`, n]; } const b = ri(1, 9); return [`${n + b} − ${b}`, n]; };
  let sel = null, reste = A.z.length; const info = h('p', { class: 'muted' });
  const pal = h('div', { class: 'ds-pal' }, ...leg.map(([n, c]) => h('button', { class: 'ds-c', type: 'button', style: `background:${c}`, onclick: (e) => { sel = [n, c]; pal.querySelectorAll('button').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); Sfx.tap(); } }, h('b', null, String(n)))));
  const lab = []; const { s, zones } = dessinSvg(key, (i, el) => {
    if (el.dataset.ok) return; if (!sel) { talk('Choisis d’abord une couleur dans la palette !', false); return; }
    const [txt, n] = lab[i]; if (sel[0] !== n) { Sfx.tap(); el.classList.remove('shake'); void el.getBBox(); el.classList.add('shake'); talk(`Calcule bien : ${txt} = ${n}. Le ${n}, c’est quelle couleur ?`, false); return; }
    el.setAttribute('fill', sel[1]); el.dataset.ok = 1; zones[i].g.querySelector('text')?.remove(); Sfx.coin(); reste--;
    if (!reste) { done('code'); Sfx.win(); burst(body); talk(`Bravo Hajar ! ${A.n[0].toUpperCase() + A.n.slice(1)} est tout coloré ! Quel bel artiste !`); encore(body, () => code(body, talk)); } });
  zones.forEach(({ el }, i) => { const n = pick(nums); lab[i] = calc(n); });
  body.replaceChildren(h('p', { class: 'prompt' }, `🎨 Coloriage magique : ${A.n}. Calcule le nombre de chaque zone, puis prends la bonne couleur !`),
    h('div', { class: 'ds-wrap' }, HAJAR(), s, h('div', null, h('small', { class: 'muted' }, 'Le code des couleurs'), pal)), info);
  requestAnimationFrame(() => zones.forEach(({ el, g }, i) => { const b = el.getBBox(); const fs = Math.max(7, Math.min(12, Math.min(b.width, b.height) / 3.2));
    g.append(sv('text', { x: b.x + b.width / 2, y: b.y + b.height / 2 + fs / 3, 'font-size': fs, 'text-anchor': 'middle', 'pointer-events': 'none', class: 'ds-t' })); g.lastChild.textContent = lab[i][0]; }));
  talk(`Coloriage magique ! Chaque zone cache un calcul. Le résultat te dit quelle couleur choisir.`);
}

// ---------- 2. coloriage libre ----------
function libre(body, talk, key0) {
  const keys = Object.keys(ANIMAUX); const key = key0 || pick(keys); let sel = PAL[2]; // le violet, sa couleur préférée
  const pal = h('div', { class: 'ds-pal' }, ...PAL.map((c) => h('button', { class: 'ds-c' + (c === sel ? ' on' : ''), type: 'button', style: `background:${c}`, 'aria-label': NOM[c], onclick: (e) => { sel = c; pal.querySelectorAll('button').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); Sfx.tap(); } })));
  const used = new Set(); const { s } = dessinSvg(key, (i, el) => { el.setAttribute('fill', sel); used.add(sel); Sfx.coin(); });
  const choix = h('div', { class: 'actions wrap' }, ...keys.map((k) => h('button', { class: 'btn small' + (k === key ? ' primary' : ''), type: 'button', onclick: () => libre(body, talk, k) }, ANIMAUX[k].n)));
  body.replaceChildren(h('p', { class: 'prompt' }, '🖍️ Coloriage libre : choisis un dessin, une couleur, puis touche les zones !'), choix,
    h('div', { class: 'ds-wrap' }, HAJAR('assis_tab'), s, pal),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { if (used.size < 2) { talk('Utilise au moins deux couleurs !', false); return; }
      done('libre'); Sfx.win(); burst(body); talk(`Waouh ! Tu as utilisé ${used.size} couleurs. C’est un chef-d’œuvre, Hajar !`); } }, '✅ J’ai fini !')));
  talk('Coloriage libre ! Hajar adore colorier. Choisis tes couleurs préférées.');
}

// ---------- 3. dessin en miroir (symétrie sur quadrillage) ----------
const MOTIFS = [
  { n: 'le cœur', g: ['.RR.', 'RRRR', 'RRRR', '.RRR', '..RR', '...R'] },
  { n: 'la fraise squishy', g: ['...G', '.RRR', 'RRYR', 'RRRR', '.RRR', '..RR'] },
  { n: 'le cupcake', g: ['..PP', '.PPP', 'PPWP', 'YYYY', '.YOY', '..YY'] },
  { n: 'le papillon', g: ['VV..', 'VVV.', 'VVVK', '.PPK', 'PPPK', 'PP..'] },
];
const MC = { R: '#ff4d6d', G: '#3fb26b', Y: '#ffd23f', P: '#ff9ad5', W: '#ffffff', O: '#c77d3a', V: '#b07cff', K: '#333333' };
function miroir(body, talk) {
  const m = pick(MOTIFS); const H = m.g.length; const want = m.g.map((r) => r.split('').reverse()); // moitié droite attendue
  const used = [...new Set(m.g.join('').replace(/\./g, ''))]; let sel = used[0]; const cells = [];
  const grid = h('div', { class: 'ds-grid' });
  for (let r = 0; r < H; r++) for (let c = 0; c < 8; c++) { const left = c < 4; const k = left ? m.g[r][c] : '.';
    const d = h('button', { class: 'ds-cell' + (left ? ' fix' : '') + (c === 3 ? ' axe' : ''), type: 'button', style: k !== '.' ? `background:${MC[k]}` : '', onclick: () => { if (left) return; const cur = d.dataset.k || '.'; const nk = cur === sel ? '.' : sel; d.dataset.k = nk; d.style.background = nk === '.' ? '' : MC[nk]; d.classList.remove('bad'); Sfx.tap(); } });
    if (!left) cells.push([r, c - 4, d]); grid.append(d); }
  const pal = h('div', { class: 'ds-pal' }, ...[...used, '.'].map((k) => h('button', { class: 'ds-c' + (k === sel ? ' on' : ''), type: 'button', style: k === '.' ? 'background:#fff' : `background:${MC[k]}`, onclick: (e) => { sel = k; pal.querySelectorAll('button').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, k === '.' ? '🧽' : '')));
  const verif = () => { let bad = 0; cells.forEach(([r, c, d]) => { const ok = (d.dataset.k || '.') === want[r][c]; d.classList.toggle('bad', !ok); if (!ok) bad++; });
    if (!bad) { done('miroir'); Sfx.win(); burst(body); talk(`Parfait ! ${m.n[0].toUpperCase() + m.n.slice(1)} est symétrique, comme dans un miroir !`); encore(body, () => miroir(body, talk)); }
    else { Sfx.tap(); talk(`Encore ${bad} case${bad > 1 ? 's' : ''} à corriger. Regarde bien de l’autre côté du miroir !`, false); } };
  body.replaceChildren(h('p', { class: 'prompt' }, `🪞 Dessin en miroir : termine ${m.n} de l’autre côté de la ligne rouge !`), h('div', { class: 'ds-wrap' }, HAJAR('reflexion'), grid, pal),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'ds-verif', onclick: verif }, '✅ Vérifier')));
  talk('Dessin en miroir ! Colorie la moitié droite pour qu’elle soit pareille que la gauche, comme dans un miroir.');
}

// ---------- 4. la scène K-pop des Étoiles : mémoire de la chorégraphie + suites ----------
const PAS = [['👏', 'tape des mains'], ['🦶', 'tape du pied'], ['🙌', 'bras en l’air'], ['💫', 'tourne']];
function kpop(body, talk) {
  let niv = 3, seq = [], pos = 0, lock = true; const ecran = h('div', { class: 'ds-ecran' }, '🎤'); const host = h('div');
  const btns = PAS.map(([e, l], i) => h('button', { class: 'btn ds-pas', type: 'button', disabled: true, onclick: () => { if (lock) return; Sfx.tap(); flash(i);
    if (i !== seq[pos]) { lock = true; talk('Oups, ce n’est pas le bon pas ! On regarde encore une fois.', false); setTimeout(joue, 1500); return; }
    pos++; if (pos === seq.length) { lock = true; Sfx.coin(); if (niv >= 5) { talk('Chorégraphie réussie ! Tu es une vraie star de la K-pop ! Maintenant, le quiz de la scène.', false); setTimeout(quiz, 1800); } else { niv++; talk(`Bravo ! Niveau suivant : ${niv} pas à retenir !`, false); setTimeout(nouvelle, 1600); } } } }, `${e} ${l}`));
  const flash = (i) => { ecran.textContent = PAS[i][0]; ecran.classList.remove('pop'); void ecran.offsetWidth; ecran.classList.add('pop'); };
  const joue = () => { lock = true; btns.forEach((b) => { b.disabled = true; }); pos = 0; let k = 0; const t = setInterval(() => { if (!ecran.isConnected) { clearInterval(t); return; } if (k >= seq.length) { clearInterval(t); ecran.textContent = '❓'; lock = false; btns.forEach((b) => { b.disabled = false; }); talk('À toi ! Refais la chorégraphie.', false); return; } flash(seq[k]); Sfx.tap(); k++; }, 900); };
  const nouvelle = () => { seq = Array.from({ length: niv }, () => ri(0, 3)); talk(`Regarde bien les ${niv} pas de danse !`, false); setTimeout(joue, 900); };
  const quiz = () => { btns.forEach((b) => { b.disabled = true; }); qcm(host, talk, shuffle([
    { q: 'Continue la chorégraphie : 👏 🦶 👏 🦶 👏 …', opts: ['🦶', '👏', '💫'], why: 'Main, pied, main, pied… après la main vient le pied.' },
    { q: 'Continue : 🙌 🙌 💫 🙌 🙌 💫 🙌 …', opts: ['🙌', '💫', '👏'], why: 'Deux bras en l’air puis un tour : il manque encore un bras en l’air.' },
    { q: 'Les Étoiles sont 4 chanteuses. Chacune a 2 bâtons lumineux. Combien de bâtons ?', opts: ['8', '6', '4'], why: '2 + 2 + 2 + 2 = 8 bâtons lumineux.' },
    { q: 'Le concert commence à 3 heures et dure 1 heure. À quelle heure finit-il ?', opts: ['4 heures', '2 heures', '5 heures'], why: '3 heures + 1 heure = 4 heures.' },
    { q: 'Dans la salle, il y a 50 fans. 20 de plus arrivent. Combien de fans ?', opts: ['70', '30', '52'], why: '50 + 20 = 70 fans.' },
    { q: 'Hajar est la 2e de la file. Combien d’enfants sont devant elle ?', opts: ['1', '2', '3'], why: 'Si elle est 2e, il n’y a qu’un enfant devant elle.' },
  ]).slice(0, 4), (ok) => { if (ok >= 3) { done('kpop'); Sfx.win(); burst(body); } encore(body, () => kpop(body, talk)); }); };
  body.replaceChildren(h('p', { class: 'prompt' }, '🎤 La scène des Étoiles : retiens la chorégraphie et refais-la !'), h('div', { class: 'ds-scene' }, HAJAR('saut_ouvert'), ecran), h('div', { class: 'actions wrap' }, ...btns), host);
  talk('Bienvenue sur la scène des Étoiles, le groupe de K-pop du château ! Retiens bien les pas de danse.'); setTimeout(nouvelle, 2500);
}

export function open(tab = 'code') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['code', '🎨 Coloriage magique', code], ['libre', '🖍️ Coloriage libre', libre], ['miroir', '🪞 Dessin en miroir', miroir], ['kpop', '🎤 La scène K-pop', kpop]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'ds-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel ds-panel' }, UI.closeButton(), h('h2', null, '🎨 Le studio de dessin'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le studio de dessin', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); const n = Object.keys(ST().ok).length; head.replaceChildren(h('small', { class: 'muted' }, `${n}/${TABS.length} ateliers réussis`));
    tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
