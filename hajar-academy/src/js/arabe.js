// Le coin arabe de Hajar : tracer les lettres de l'alphabet, trouver la lettre, les points, la première lettre d'un mot.
// Consignes en arabe puis en français. Police Amiri (OFL) embarquée.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';

const FONT = "'AmiriHA', 'Noto Naskh Arabic', serif";
const LETTRES = [['ا', 'alif', 'أَلِف'], ['ب', 'ba', 'باء'], ['ت', 'ta', 'تاء'], ['ث', 'tha', 'ثاء'], ['ج', 'jim', 'جيم'], ['ح', 'ḥa', 'حاء'], ['خ', 'kha', 'خاء'], ['د', 'dal', 'دال'],
  ['ذ', 'dhal', 'ذال'], ['ر', 'ra', 'راء'], ['ز', 'zay', 'زاي'], ['س', 'sin', 'سين'], ['ش', 'chin', 'شين'], ['ص', 'ṣad', 'صاد'], ['ض', 'ḍad', 'ضاد'], ['ط', 'ṭa', 'طاء'], ['ظ', 'ẓa', 'ظاء'],
  ['ع', 'ʿayn', 'عين'], ['غ', 'ghayn', 'غين'], ['ف', 'fa', 'فاء'], ['ق', 'qaf', 'قاف'], ['ك', 'kaf', 'كاف'], ['ل', 'lam', 'لام'], ['م', 'mim', 'ميم'], ['ن', 'noun', 'نون'], ['ه', 'ha', 'هاء'], ['و', 'waw', 'واو'], ['ي', 'ya', 'ياء']];
const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.arabe = b.arabe || { ok: {}, lettres: {} }; b.arabe.lettres = b.arabe.lettres || {}; return b.arabe; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const consigne = (ar, fr) => h('div', { class: 'ar-cons' }, h('p', { class: 'ar-txt', dir: 'rtl', lang: 'ar' }, ar), h('p', { class: 'prompt' }, fr));
// voix arabe de l'appareil si elle existe (sinon silence)
function sayAr(t) { try { const ss = window.speechSynthesis; const v = ss && ss.getVoices().find((x) => /^ar/i.test(x.lang)); if (!v) return; ss.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = 0.8; ss.speak(u); } catch (e) { /* pas de voix arabe */ } }
// voix de Papa : « Voici la lettre … » (assets/voice/arabe/lNN.ogg)
let papaAudio = null;
function papaLettre(l) { const i = LETTRES.findIndex((x) => x[0] === l); if (i < 0) return; try { Voice.stop(); if (papaAudio) papaAudio.pause(); papaAudio = new Audio(`assets/voice/arabe/l${String(i).padStart(2, '0')}.ogg`); papaAudio.play().catch(() => sayAr(LETTRES[i][2])); } catch (e) { sayAr(LETTRES[i][2]); } }
const fontReady = () => (document.fonts && document.fonts.load ? document.fonts.load(`700 100px AmiriHA`, 'ب').catch(() => {}) : Promise.resolve());

// ---------- 1. tracer la lettre ----------
const W = 320, H = 320;
function tracer(body, talk, idx) {
  const st = ST(); if (idx == null) { idx = LETTRES.findIndex(([l]) => !st.lettres[l]); if (idx < 0) idx = 0; }
  const [l, nom, nomAr] = LETTRES[idx];
  const cv = h('canvas', { class: 'ar-canvas', width: W, height: H, 'data-testid': 'ar-canvas' }), c = cv.getContext('2d');
  const mask = document.createElement('canvas'), wide = document.createElement('canvas'), ink = document.createElement('canvas'); [mask, wide, ink].forEach((x) => { x.width = W; x.height = H; });
  const glyph = (ctx, fill, stroke) => { ctx.clearRect(0, 0, W, H); ctx.font = `700 210px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    if (stroke) { ctx.lineWidth = stroke; ctx.lineJoin = 'round'; ctx.strokeStyle = fill; ctx.strokeText(l, W / 2, H / 2 + 10); } ctx.fillStyle = fill; ctx.fillText(l, W / 2, H / 2 + 10); };
  let won = false, cur = null;
  const ic = ink.getContext('2d'); ic.lineWidth = 20; ic.lineCap = 'round'; ic.lineJoin = 'round'; ic.strokeStyle = '#000';
  const draw = () => { c.clearRect(0, 0, W, H); c.fillStyle = '#fffdf7'; c.fillRect(0, 0, W, H); glyph(c, won ? '#b07cff' : '#e6dcf5');
    if (!won) { c.globalAlpha = 0.85; c.drawImage(ink, 0, 0); c.globalAlpha = 1; } };
  const recolor = () => { const t = ic.getImageData(0, 0, W, H); ic.globalCompositeOperation = 'source-in'; ic.fillStyle = '#e0407a'; ic.fillRect(0, 0, W, H); ic.globalCompositeOperation = 'source-over'; return t; };
  const score = () => { const m = mask.getContext('2d').getImageData(0, 0, W, H).data, w = wide.getContext('2d').getImageData(0, 0, W, H).data, k = ic.getImageData(0, 0, W, H).data; let nm = 0, cov = 0, nk = 0, off = 0;
    for (let i = 3; i < m.length; i += 16) { const inM = m[i] > 80, inK = k[i] > 40; if (inM) { nm++; if (inK) cov++; } if (inK) { nk++; if (w[i] < 40) off++; } } return { cov: nm ? cov / nm : 0, off: nk ? off / nk : 1 }; };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  cv.addEventListener('pointerdown', (e) => { if (won) return; cv.setPointerCapture(e.pointerId); cur = pos(e); ic.beginPath(); ic.moveTo(...cur); ic.lineTo(cur[0] + 0.1, cur[1]); ic.stroke(); draw(); });
  cv.addEventListener('pointermove', (e) => { if (!cur || won) return; const p = pos(e); ic.beginPath(); ic.moveTo(...cur); ic.lineTo(...p); ic.stroke(); cur = p; draw(); });
  const up = () => { if (!cur || won) return; cur = null; const { cov, off } = score();
    if (cov >= 0.55 && off <= 0.3) { won = true; st.lettres[l] = 1; S.save(); Sfx.win(); burst(body); draw(); const n = Object.keys(st.lettres).length;
      talk(`Bravo Hajar ! Tu as tracé la lettre ${nom}. ${n} lettre${n > 1 ? 's' : ''} sur 28 !`, false); setTimeout(() => papaLettre(l), 200); if (n >= 5) done('tracer'); suite.hidden = false; }
    else if (off > 0.45) talk('Reste bien sur la lettre ! Recommence en suivant la forme violette.', false); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const effacer = () => { ic.clearRect(0, 0, W, H); won = false; draw(); };
  const suite = h('button', { class: 'btn primary', type: 'button', hidden: true, onclick: () => tracer(body, talk, (idx + 1) % LETTRES.length) }, 'Lettre suivante ←');
  const grille = h('div', { class: 'ar-grille' }, ...LETTRES.map(([g], i) => h('button', { class: 'ar-mini' + (st.lettres[g] ? ' ok' : '') + (i === idx ? ' on' : ''), type: 'button', onclick: () => tracer(body, talk, i) }, g)));
  body.replaceChildren(consigne('اُكْتُبِ الْحَرْفَ بِإِصْبَعِكَ', `✍️ Trace la lettre « ${nom} » avec ton doigt, sans sortir de la forme.`),
    h('div', { class: 'ar-wrap' }, h('div', { class: 'ar-nom' }, h('b', { class: 'ar-big', lang: 'ar' }, l), h('span', { dir: 'rtl', lang: 'ar', class: 'ar-txt' }, nomAr), h('small', null, nom)), cv),
    h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: effacer }, '🧽 Effacer'), h('button', { class: 'btn', type: 'button', onclick: () => papaLettre(l) }, '🔊 Papa dit la lettre'), suite), grille);
  fontReady().then(() => { glyph(mask.getContext('2d'), '#000'); glyph(wide.getContext('2d'), '#000', 34); draw(); });
  draw(); talk(`Trace la lettre ${nom} avec ton doigt.`, false); papaLettre(l); setTimeout(() => cv.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
}

// ---------- 2. trouver la lettre ----------
function trouver(body, talk) {
  const host = h('div'); const L = shuffle(LETTRES).slice(0, 6).map(([l, nom, nomAr]) => { const autres = shuffle(LETTRES.filter((x) => x[0] !== l)).slice(0, 3).map((x) => x[0]);
    return { q: `Où est la lettre « ${nom} » ?`, opts: [l, ...autres], pic: () => h('p', { class: 'ar-txt', dir: 'rtl', lang: 'ar' }, `أَيْنَ حَرْفُ « ${nomAr} » ؟`), why: `« ${nom} » s’écrit ${l}.` }; });
  body.replaceChildren(consigne('اِبْحَثْ عَنِ الْحَرْفِ', '🔎 Trouve la bonne lettre !'), host); talk('Trouve la bonne lettre arabe !');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('trouver'); Sfx.win(); burst(body); } encore(body, () => trouver(body, talk)); });
}

// ---------- 3. les points ----------
function points(body, talk) {
  const host = h('div'); const L = shuffle([
    { q: 'Combien de points a la lettre ث (tha) ?', opts: ['3', '2', '1'], why: 'ث a trois points au-dessus.' },
    { q: 'Combien de points a la lettre ت (ta) ?', opts: ['2', '1', '3'], why: 'ت a deux points au-dessus.' },
    { q: 'Où est le point de la lettre ب (ba) ?', opts: ['en dessous', 'au-dessus', 'il n’y en a pas'], why: 'ب a un point en dessous.' },
    { q: 'Quelle lettre a deux points en dessous ?', opts: ['ي', 'ت', 'ن'], why: 'ي (ya) a deux points en dessous.' },
    { q: 'Quelle lettre n’a pas de point ?', opts: ['ح', 'خ', 'ج'], why: 'ح (ḥa) n’a aucun point. خ a un point au-dessus, ج un point dedans.' },
    { q: 'Quelle lettre a trois points au-dessus ?', opts: ['ش', 'س', 'ص'], why: 'ش (chin) a trois points. س (sin) n’en a pas.' },
    { q: 'Quelle lettre a un point au-dessus ?', opts: ['ن', 'ب', 'ي'], why: 'ن (noun) a un point au-dessus.' },
    { q: 'Quelle différence entre د et ذ ?', opts: ['ذ a un point', 'د a un point', 'aucune'], why: 'ذ (dhal) a un point au-dessus, د (dal) n’en a pas.' },
  ]).slice(0, 6);
  body.replaceChildren(consigne('اُنْظُرْ إِلَى النِّقَاطِ', '⚫ Regarde bien les points des lettres !'), host); talk('En arabe, les points changent la lettre ! Regarde-les bien.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('points'); Sfx.win(); burst(body); } encore(body, () => points(body, talk)); });
}

// ---------- 4. la première lettre du mot ----------
const MOTS = [['بَيْت', '🏠', 'la maison', 'ب'], ['قِطّ', '🐱', 'le chat', 'ق'], ['شَمْس', '☀️', 'le soleil', 'ش'], ['تُفّاحَة', '🍎', 'la pomme', 'ت'], ['سَمَكَة', '🐟', 'le poisson', 'س'], ['وَرْدَة', '🌹', 'la rose', 'و'],
  ['فِيل', '🐘', 'l’éléphant', 'ف'], ['كِتاب', '📖', 'le livre', 'ك'], ['نَجْمَة', '⭐', 'l’étoile', 'ن'], ['مَوْز', '🍌', 'la banane', 'م'], ['دُبّ', '🐻', 'l’ours', 'د'], ['قَمَر', '🌙', 'la lune', 'ق'], ['جَمَل', '🐪', 'le chameau', 'ج'], ['حَلِيب', '🥛', 'le lait', 'ح']];
function mots(body, talk) {
  const host = h('div'); const L = shuffle(MOTS).slice(0, 6).map(([m, e, fr, l]) => { const autres = shuffle(LETTRES.map((x) => x[0]).filter((x) => x !== l)).slice(0, 3);
    return { q: `Par quelle lettre commence le mot « ${fr} » ?`, opts: [l, ...autres], pic: () => h('div', { class: 'ar-mot' }, h('span', { class: 'ch-big' }, e), h('b', { dir: 'rtl', lang: 'ar' }, m)), why: `${m} (${fr}) commence par ${l}.` }; });
  body.replaceChildren(consigne('بِأَيِّ حَرْفٍ تَبْدَأُ الْكَلِمَةُ ؟', '🍎 Par quelle lettre commence le mot ?'), host); talk('Regarde l’image et le mot arabe. Par quelle lettre commence-t-il ?');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('mots'); Sfx.win(); burst(body); } encore(body, () => mots(body, talk)); });
}


// ---------- 5. les formes de la lettre : isolée, début, milieu, fin ----------
const NONLIEES = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و']);
const formes = (l) => (NONLIEES.has(l) ? { seule: l, debut: l, milieu: 'ـ' + l, fin: 'ـ' + l } : { seule: l, debut: l + 'ـ', milieu: 'ـ' + l + 'ـ', fin: 'ـ' + l });
const EXEMPLES = { 'ب': [['بَيْت', 'début'], ['كِتاب', 'fin'], ['سَبْعَة', 'milieu']], 'ت': [['تُفّاحَة', 'début'], ['بَيْت', 'fin'], ['كَتَبَ', 'milieu']], 'س': [['سَمَكَة', 'début'], ['شَمْس', 'fin'], ['مَسْجِد', 'milieu']],
  'م': [['مَوْز', 'début'], ['قَلَم', 'fin'], ['نَمْلَة', 'milieu']], 'ك': [['كِتاب', 'début'], ['سَمَك', 'fin'], ['سُكَّر', 'milieu']], 'ن': [['نَجْمَة', 'début'], ['عَيْن', 'fin'], ['قِنْدِيل', 'milieu']],
  'ل': [['لَيْمُون', 'début'], ['جَمَل', 'fin'], ['حَلِيب', 'milieu']], 'ق': [['قِطّ', 'début'], ['طَرِيق', 'fin'], ['بَقَرَة', 'milieu']], 'ف': [['فِيل', 'début'], ['خَرُوف', 'fin'], ['تُفّاحَة', 'milieu']], 'ج': [['جَمَل', 'début'], ['دَرَج', 'fin'], ['نَجْمَة', 'milieu']] };
const POS = [['seule', 'toute seule', 'وَحْدَهُ'], ['debut', 'au début', 'فِي الْأَوَّلِ'], ['milieu', 'au milieu', 'فِي الْوَسَطِ'], ['fin', 'à la fin', 'فِي الْآخِرِ']];
function formesTab(body, talk, idx) {
  const cles = Object.keys(EXEMPLES); const l = idx != null ? LETTRES[idx][0] : pick(cles); const [, nom, nomAr] = LETTRES.find((x) => x[0] === l); const f = formes(l);
  const tableau = h('div', { class: 'ar-formes' }, ...POS.map(([k, fr, ar]) => h('div', { class: 'ar-forme' }, h('b', { lang: 'ar' }, f[k]), h('small', { dir: 'rtl', lang: 'ar', class: 'ar-txt' }, ar), h('small', null, fr))));
  const host = h('div');
  const ex = EXEMPLES[l] || []; const L = [
    { q: `Quelle est la forme de « ${nom} » au début d’un mot ?`, opts: [f.debut, f.fin, f.milieu].filter((v, i, a) => a.indexOf(v) === i), why: `Au début, ${nom} s’écrit ${f.debut}.` },
    { q: `Quelle est la forme de « ${nom} » à la fin d’un mot ?`, opts: [f.fin, f.debut, f.seule].filter((v, i, a) => a.indexOf(v) === i), why: `À la fin, ${nom} s’écrit ${f.fin}.` },
    ...ex.map(([m, pos]) => ({ q: `Dans ce mot, où est la lettre « ${nom} » ?`, opts: [pos, ...['début', 'milieu', 'fin'].filter((x) => x !== pos)], pic: () => h('div', { class: 'ar-mot' }, h('b', { dir: 'rtl', lang: 'ar' }, m), h('span', { class: 'ar-big' }, l)), why: `Dans ${m}, la lettre ${l} est ${pos === 'début' ? 'au début' : pos === 'fin' ? 'à la fin' : 'au milieu'}.` })),
  ];
  body.replaceChildren(consigne('الْحَرْفُ يَتَغَيَّرُ شَكْلُهُ', `🪄 Magie ! La lettre « ${nom} » change de forme selon sa place dans le mot.`), tableau, host);
  talk(`Abracadabra ! En arabe, la lettre ${nom} change de forme : toute seule, au début, au milieu ou à la fin du mot.`);
  qcm(host, talk, L, (ok) => { if (ok >= L.length - 1) { done('formes'); Sfx.win(); burst(body); } encore(body, () => formesTab(body, talk)); });
}

// Miroir magique : défilé de photos de famille (≈15 s), puis retour aux formes.
const PHOTOS = Array.from({ length: 10 }, (_, i) => `assets/photos/m${String(i + 1).padStart(2, '0')}.webp`);
function miroir() {
  const imgs = PHOTOS.map((src, i) => h('img', { src, alt: '', class: 'mi-ph' + (i === 0 ? ' on' : ''), draggable: 'false' }));
  const sp = h('div', { class: 'mi-sparks', 'aria-hidden': 'true' }, ...Array.from({ length: 14 }, (_, i) => h('i', { style: `--d:${(i * 0.37) % 3}s;--x:${(i * 53) % 100}%;--y:${(i * 31) % 100}%` }, '✦')));
  const glass = h('div', { class: 'mi-glass' }, ...imgs, sp);
  const fin = h('div', { class: 'actions wrap mi-fin', hidden: true });
  let t = null, k = 0;
  const stop = () => { if (t) clearInterval(t); t = null; };
  function play() { fin.hidden = true; k = 0; imgs.forEach((im, i) => im.classList.toggle('on', i === 0)); stop();
    t = setInterval(() => { k++; if (k >= imgs.length) { stop(); fin.hidden = false; Sfx.win(); return; } imgs.forEach((im, i) => im.classList.toggle('on', i === k)); Sfx.tap(); }, 1500); }
  fin.append(
    h('button', { class: 'btn primary', type: 'button', 'data-testid': 'mi-formes', onclick: () => { stop(); UI.closeDialog(); setTimeout(() => open('formes'), 50); } }, '🪄 Les formes magiques'),
    h('button', { class: 'btn', type: 'button', 'data-testid': 'mi-revoir', onclick: play }, '🔁 Revoir'));
  UI.openDialog(h('div', { class: 'panel mi-panel', 'data-testid': 'miroir' }, UI.closeButton(), h('h2', null, '🪞 Miroir, joli miroir…'), h('div', { class: 'mi-frame' }, glass), fin),
    { label: 'Le miroir magique', onClose: stop });
  Voice.speak('Miroir, joli miroir, montre-moi ma famille !');
  play();
}

export function open(tab = 'tracer') {
  if (tab === 'miroir') return miroir();
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['tracer', '✍️ Tracer les lettres', tracer], ['trouver', '🔎 Trouve la lettre', trouver], ['points', '⚫ Les points', points], ['mots', '🍎 Première lettre', mots], ['formes', '🪄 Les formes', formesTab]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'ar-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel ar-panel' }, UI.closeButton(), h('h2', null, '🌙 Le coin arabe ', h('span', { lang: 'ar', class: 'ar-txt' }, 'رُكْنُ الْعَرَبِيَّة')), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le coin arabe', onClose: () => { Voice.stop(); if (papaAudio) papaAudio.pause(); try { window.speechSynthesis.cancel(); } catch (e) { /* */ } } });
  function go(k) { Voice.stop(); const st = ST(); head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(st.lettres).length}/28 lettres tracées · ${Object.keys(st.ok).length}/${TABS.length} jeux réussis`));
    tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
