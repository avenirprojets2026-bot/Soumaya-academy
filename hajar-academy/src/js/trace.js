// Le Tracé magique (graphisme P1-P2) : suivre au doigt des lignes en pointillés (vagues, zigzags, boucles,
// créneaux, spirale, arcs). Quand le tracé est réussi, il passe en couleur.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst } from './workshop.js';

const W = 400, H = 260;
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.trace = b.trace || { ok: {} }; return b.trace; };
const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

const MODELES = [
  { k: 'vagues', t: '🌊 Les vagues', col: '#5aa8e8', deco: ['⛵', '🐠'], say: 'Suis les vagues avec ton doigt, sans lever le doigt !',
    paths: [range(80, (t) => [30 + t * 340, 120 + Math.sin(t * Math.PI * 6) * 40])] },
  { k: 'zigzag', t: '⛰️ Les montagnes', col: '#8a7ad8', deco: ['🧗', '🚩'], say: 'Monte et descends les montagnes : c’est un zigzag !',
    paths: [range(60, (t) => { const n = 5, u = t * n, f = u - Math.floor(u); return [30 + t * 340, 190 - (Math.floor(u) === n ? 0 : (f < 0.5 ? f * 2 : 2 - f * 2)) * 120]; })] },
  { k: 'boucles', t: '🎀 Les boucles', col: '#e86aa8', deco: ['🐌', '🌸'], say: 'Fais de jolies boucles, comme un ruban !',
    paths: [range(140, (t) => { const a = t * Math.PI * 2 * 5; return [40 + t * 300 + Math.cos(a + Math.PI) * 22 + 22, 140 - Math.sin(a) * 45]; })] },
  { k: 'creneaux', t: '🏰 Les créneaux du château', col: '#d8a440', deco: ['👸', '🏰'], say: 'Trace les créneaux du château : on monte, on avance, on descend…',
    paths: [(() => { const p = []; let x = 30; for (let i = 0; i < 6; i++) { p.push([x, 180], [x, 90], [x + 28, 90], [x + 28, 180], [x + 56, 180]); x += 56; } return p; })()] },
  { k: 'spirale', t: '🐚 La spirale', col: '#40b890', deco: ['🐌', '⭐'], say: 'Tourne, tourne, comme la coquille d’un escargot !',
    paths: [range(160, (t) => { const a = t * Math.PI * 2 * 3.2; const r = 8 + t * 100; return [200 + Math.cos(a) * r * 1.15, 130 + Math.sin(a) * r]; })] },
  { k: 'arcs', t: '🌈 L’arc-en-ciel', col: '#f08040', deco: ['☁️', '☁️'], say: 'Trace les trois arcs de l’arc-en-ciel, l’un après l’autre !',
    paths: [130, 100, 70].map((r) => range(50, (t) => [200 - Math.cos(t * Math.PI) * r * 1.3, 220 - Math.sin(t * Math.PI) * r * 1.2])) },
];
// rééchantillonne une ligne brisée en points espacés régulièrement
function dense(p, step = 6) { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / step)); for (let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]); } return out; }

function jeu(body, talk, m, onWin) {
  const cv = h('canvas', { class: 'tr-canvas', width: W * 2, height: H * 2, 'data-testid': 'tr-canvas' }), c = cv.getContext('2d'); c.scale(2, 2);
  const guides = m.paths.map((p) => dense(p)); const hit = guides.map((g) => g.map(() => false)); const ink = []; let cur = null, won = false;
  const msg = h('p', { class: 'muted' }, 'Pose ton doigt sur le point vert ● et suis les pointillés jusqu’à l’étoile ★.');
  const draw = () => {
    c.clearRect(0, 0, W, H); c.fillStyle = won ? m.col + '33' : '#fffdf7'; c.fillRect(0, 0, W, H);
    guides.forEach((g, gi) => { c.save(); c.setLineDash([5, 7]); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = '#b8b0c8'; c.beginPath(); g.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore();
      c.fillStyle = '#3fb26b'; c.beginPath(); c.arc(g[0][0], g[0][1], 7, 0, 7); c.fill(); c.fillStyle = '#f2b400'; c.font = '18px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', g[g.length - 1][0], g[g.length - 1][1]);
      c.fillStyle = m.col; g.forEach(([x, y], i) => { if (hit[gi][i]) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }); });
    c.lineWidth = won ? 9 : 7; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = m.col; ink.forEach((s) => { c.beginPath(); s.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
    c.font = '30px sans-serif'; c.fillText(m.deco[0], 22, 28); c.fillText(m.deco[1], W - 24, 28);
  };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const mark = ([x, y]) => guides.forEach((g, gi) => g.forEach(([gx, gy], i) => { if (!hit[gi][i] && Math.hypot(gx - x, gy - y) < 16) hit[gi][i] = true; }));
  const check = () => { const tot = hit.flat().length, ok = hit.flat().filter(Boolean).length, pct = ok / tot;
    const pts = ink.flat(); const far = pts.filter(([x, y]) => !guides.some((g) => g.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 26))).length / Math.max(1, pts.length);
    if (pct >= 0.85 && far < 0.2) { won = true; draw(); Sfx.win(); burst(body); const t = 'Bravo Hajar ! Ton tracé est magnifique !'; msg.textContent = '🌟 ' + t; talk(t); onWin(); }
    else if (pct > 0.3) { msg.textContent = `Continue ! Tu as tracé ${Math.round(pct * 100)} % du chemin.`; } };
  cv.addEventListener('pointerdown', (e) => { if (won) return; cv.setPointerCapture(e.pointerId); cur = [pos(e)]; ink.push(cur); mark(cur[0]); draw(); });
  cv.addEventListener('pointermove', (e) => { if (!cur) return; const p = pos(e); cur.push(p); mark(p); draw(); });
  const up = () => { if (!cur) return; cur = null; check(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const reset = () => { ink.length = 0; hit.forEach((a) => a.fill(false)); won = false; msg.textContent = 'On recommence !'; draw(); };
  body.replaceChildren(h('p', { class: 'prompt' }, m.t), h('div', { class: 'tr-wrap' }, cv), msg, h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: reset }, '🧽 Effacer')));
  draw(); talk(m.say); setTimeout(() => cv.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
}

export function open(tab = 'vagues') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const tabs = MODELES.map((m) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'tr-tab-' + m.k, onclick: () => go(m.k) }, m.t));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel tr-panel' }, UI.closeButton(), h('h2', null, '✏️ Le Tracé magique'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le Tracé magique', onClose: () => Voice.stop() });
  const badge = () => { const n = Object.keys(ST().ok).length; head.replaceChildren(n >= MODELES.length ? h('b', { class: 'tb-badge' }, '✏️ Championne du tracé !') : h('small', { class: 'muted' }, `${n}/${MODELES.length} tracés réussis`)); };
  function go(k) { Voice.stop(); tabs.forEach((t, i) => t.classList.toggle('primary', MODELES[i].k === k)); badge();
    jeu(body, talk, MODELES.find((m) => m.k === k), () => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; S.save(); star(1); } badge(); }); }
  go(tab);
}
