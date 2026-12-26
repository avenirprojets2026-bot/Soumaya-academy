'use strict';
const $ = s => document.querySelector(s);
const pick = (a, n) => { const b = [...a].sort(() => Math.random() - .5); return n ? b.slice(0, n) : b[0]; };
const shuf = a => [...a].sort(() => Math.random() - .5);
const KEY = 'zakaria-academy-v1';
let S = { stars: 0, done: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} $('#stars').textContent = '⭐ ' + S.stars; };

/* ---------- Voix : fichiers audio pré-enregistrés (assets/audio), sinon synthèse du téléphone ---------- */
const TR = { eclair: ['Zakaria Éclair', 15], energie: ['Zakaria Énergie', 16], constructeur: ['Zakaria Constructeur', 17], champion: ['Zakaria Champion', 18], neiges: ['Zakaria des Neiges', 19], pilote: ['Zakaria Pilote', 20], atlas: ['Zakaria de l’Atlas', 21] };
let cur = null; const AUD = {}; [['ouaf ouaf','chien'],['miaou','chat'],['meuh','vache'],['bêêê','mouton'],['cot cot cot','poule'],['groin groin','cochon'],['coin coin','canard'],['hi han','ane'],['hou hou','hibou']].forEach(([t, f]) => { AUD[hh('fr-FR|' + t)] = 'assets/animaux/' + f + '.mp3'; });
const AUDP = []; ['assets/audio.json', 'assets/audio2.json', 'assets/audio3.json'].forEach(f => { try { AUDP.push(fetch(f).then(r => r.json()).then(o => { for (const k in o) { if (AUD[k]) continue; const b = atob(o[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); AUD[k] = URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' })); } }).catch(() => {})); } catch (e) {} });
const audReady = () => Promise.race([Promise.all(AUDP).catch(() => {}), new Promise(r => setTimeout(r, 6000))]);
function hh(s) { let x = 2166136261; for (const c of s) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16).padStart(8, '0'); }
function say2(text, lang) {
  try {
    const ss = window.speechSynthesis; if (!ss) return;
    const pickV = () => { const L = lang.toLowerCase(), vs = ss.getVoices().filter(x => x.lang && x.lang.toLowerCase().replace('_', '-').startsWith(L.slice(0, 2))); return vs.find(x => x.lang.toLowerCase().replace('_', '-') === L && /google/i.test(x.name)) || vs.find(x => x.lang.toLowerCase().replace('_', '-') === L) || vs[0]; };
    const go = () => { const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = .9; const v = pickV(); if (v) u.voice = v; ss.resume(); ss.speak(u); };
    // Sur Android, la liste des voix arrive en retard : on attend la voix française au lieu de parler avec la voix par défaut.
    const start = () => { if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(go, 120); } else go(); };
    if (!pickV()) { let done = false; const fire = () => { if (done) return; done = true; start(); }; ss.addEventListener && ss.addEventListener('voiceschanged', fire, { once: true }); ss.getVoices(); setTimeout(fire, 900); } else start();
  } catch (e) {}
}
const NW = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
function ttsParts(text, lang) {
  if (lang !== 'fr-FR') return null;
  let m;
  if ((m = text.match(/^(\d+) (plus|moins) (\d+), ça fait combien \?$/)) && NW[m[1]] && NW[m[3]]) return [NW[m[1]], m[2], NW[m[3]], 'ça fait combien ?'];
  if ((m = text.match(/^(Quel nombre vient (?:juste )?(?:avant|après)) (\d+) \?$/)) && NW[m[2]]) return [m[1], NW[m[2]]];
  return null;
}
let ttsTok = 0;
function ttsSeq(parts, text, lang) {
  const tok = ++ttsTok; let i = 0, bad = false;
  const next = () => {
    if (tok !== ttsTok || bad) return;
    if (i >= parts.length) return;
    const k = hh(lang + '|' + parts[i++]), a = new Audio(AUD[k] || ('assets/audio/' + k + '.mp3')); cur = a;
    const fail = () => { if (bad || tok !== ttsTok) return; bad = true; say2(text, lang); };
    a.onerror = fail; a.onended = next; a.play().catch(fail);
  };
  next();
}
function tts(text, lang = 'fr-FR') {
  if (S.set && S.set.mute) return;
  try { if (cur) cur.pause(); } catch (e) {}
  ttsTok++; stopAS();
  const pp = ttsParts(text, lang);
  if (pp) { ttsSeq(pp, text, lang); return; }
  const k = hh(lang + '|' + text), a = new Audio(AUD[k] || ('assets/audio/' + k + '.mp3')); cur = a; let used = false;
  const fb = () => { if (used) return; used = true; say2(text, lang); };
  a.onerror = fb; a.play().catch(fb);
}

let ACX = null, ASRC = [];
const ABUF = {};
function stopAS() { ASRC.forEach(x => { try { x.onended = null; x.stop(); } catch (e) {} }); ASRC = []; }
function ttsAll(q) {
  if (S.set && S.set.mute) return;
  try { if (cur) cur.pause(); } catch (e) {}
  const lang = q.lang || 'fr-FR', tok = ++ttsTok, items = [];
  stopAS();
  (ttsParts(q.say, lang) || [q.say]).forEach(p => items.push({ k: hh(lang + '|' + p), q: 1 }));
  q.ch.forEach(c => {
    const t = String(c.t); if (!/[\p{L}\p{N}]/u.test(t)) return;
    const n = /^\d+$/.test(t) ? +t : -1;
    items.push({ k: hh(lang + '|' + (lang === 'fr-FR' && n >= 0 && n <= 20 ? NW[n] : t)) });
  });
  let cx = null;
  try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { if (!ACX) ACX = new AC(); cx = ACX; cx.resume && cx.resume(); } } catch (e) { cx = null; }
  if (!cx) return ttsAllOld(q, items, lang, tok);
  const load = it => ABUF[it.k] ? Promise.resolve(ABUF[it.k]) : fetch(AUD[it.k] || ('assets/audio/' + it.k + '.mp3')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(ab => new Promise((ok, ko) => { const p = cx.decodeAudioData(ab, ok, ko); if (p && p.catch) p.catch(ko); })).then(b => (ABUF[it.k] = b));
  audReady().then(() => Promise.all(items.map(it => load(it).catch(() => null)))).then(bufs => {
    if (tok !== ttsTok) return;
    if (!bufs[0]) { say2(q.say, lang); }
    let t = cx.currentTime + 0.05;
    bufs.forEach((b, i) => {
      if (!b) return;
      const src = cx.createBufferSource(); src.buffer = b; src.connect(cx.destination); src.start(t); ASRC.push(src);
      t += b.duration + (i === 0 ? 0.35 : 0.3);
    });
  }).catch(() => { if (tok === ttsTok) ttsAllOld(q, items, lang, tok); });
}
function ttsAllOld(q, items, lang, tok) {
  let i = 0;
  const next = () => {
    if (tok !== ttsTok || i >= items.length) return;
    const it = items[i++];
    const a = new Audio(AUD[it.k] || ('assets/audio/' + it.k + '.mp3')); cur = a; let bad = false;
    const fail = () => { if (bad || tok !== ttsTok) return; bad = true; if (it.q && i === 1) say2(q.say, lang); else next(); };
    a.onerror = fail; a.onended = next; a.play().catch(fail);
  };
  audReady().then(next);
}
function papa(n, fallback) {
  if (S.set && S.set.mute) return;
  const f = String(n).padStart(2, '0');
  try { if (cur) cur.pause(); } catch (e) {}
  const a = new Audio('assets/voix/' + f + '.mp3'); cur = a; let used = false;
  const fb = () => { if (!used) { used = true; if (fallback) tts(fallback); } };
  a.onerror = fb; a.play().catch(fb);
}
const PRAISE = [[5, 'Bravo !'], [6, 'Oui, c’est ça !'], [7, 'Tu es trop fort !'], [8, 'Quel champion !'], [9, 'Je suis fier de toi.']];
const OOPS = [[11, 'Presque ! Essaie encore.'], [12, 'Ce n’est pas grave, on recommence.'], [13, 'Regarde bien, tu vas y arriver.'], [14, 'Courage, je suis avec toi.']];

/* ---------- Écrans ---------- */
let screen = 'cabane', retTo = 'home';
let backTo = 'home';
function show(id, back) {
  backTo = back || (['avion', 'marrakech', 'foot', 'noel', 'ville', 'neige'].includes(id) ? 'univers' : (id === 'home' || id === 'univers') ? 'cabane' : 'home');
  document.body.classList.toggle('inq', id === 'quiz');
  document.querySelectorAll('.screen').forEach(e => e.classList.remove('on'));
  $('#' + id).classList.add('on'); screen = id;
  $('#bBack').style.display = (id === 'cabane') ? 'none' : '';
  if (id === 'home') tts('On y va, super Zakaria !');
  if (id === 'cabane') tts('Bienvenue au royaume de Zakaria !');
}
$('#bBack').onclick = () => show(backTo);
document.querySelectorAll('[data-go]').forEach(e => e.onclick = () => show(e.dataset.go));
document.querySelectorAll('[data-q]').forEach(e => e.onclick = () => startQuiz(+e.dataset.q));
$('#hChest').onclick = () => { renderAlbum(); show('album', 'cabane'); };
$('#hDrum').onclick = () => { show('xylo', 'cabane'); drawXylo(); };
$('#bAlbum').onclick = () => { renderAlbum(); show('album'); };
function renderAlbum() {
  $('#grid').innerHTML = '';
  const order = ['eclair', 'energie', 'constructeur', 'champion', 'neiges', 'pilote', 'atlas'];
  order.forEach(k => { const d = document.createElement('div'); if (!S.done[k]) d.className = 'lk'; d.innerHTML = '<img src="assets/' + k + '.webp" alt="">'; if (S.done[k]) d.onclick = () => showCard(k); $('#grid').appendChild(d); });
  const sg = $('#stk'); sg.innerHTML = '';
  STK.forEach(([k, e, n]) => { const d = document.createElement('div'); d.className = 'sk' + (S.stk && S.stk[k] ? ' got' : ''); d.innerHTML = '<span>' + e + '</span><small>' + n + '</small>'; sg.appendChild(d); });
  const all = STK.every(([k]) => S.stk && S.stk[k]); const pc = $('#pochette'); pc.className = all ? 'open' : ''; pc.textContent = all ? '🎁 La pochette de Noël est ouverte ! Montre-la à papa.' : '🎁 Pochette de Noël : gagne les 8 autocollants pour l’ouvrir (' + STK.filter(([k]) => S.stk && S.stk[k]).length + '/8)';
}
const STK = [['ville', '🚒', 'Ville'], ['neige', '⛄', 'Neige'], ['avion', '✈️', 'Avion'], ['marrakech', '🕌', 'Marrakech'], ['foot', '⚽', 'Football'], ['noel', '🎄', 'Noël'], ['lettres', '🔤', 'Lettres'], ['nombres', '🔢', 'Nombres']];
const STKQ = { 12: 'ville', 13: 'ville', 8: 'neige', 14: 'avion', 15: 'marrakech', 16: 'foot', 17: 'noel', 19: 'lettres', 20: 'nombres' };
function toast(t) { const d = $('#toast'); d.textContent = t; d.className = 'on'; setTimeout(() => d.className = '', 2600); }
function award() {
  const k = STKQ[Q.i]; if (!k || Q.good < 4) return;
  S.stk = S.stk || {}; if (S.stk[k]) return; S.stk[k] = 1; save();
  const s = STK.find(x => x[0] === k); const all = STK.every(([kk]) => S.stk[kk]);
  toast(all ? '🎁 Pochette de Noël ouverte !' : s[1] + ' Nouvel autocollant : ' + s[2] + ' !');
}

/* ---------- Données ---------- */
const rep = (e, n) => e.repeat(n);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function nums(ans, max, k = 4) { const s = new Set([ans]); let g = 0; while (s.size < k && g++ < 60) { const v = ans + pick([-3, -2, -1, 1, 2, 3]); if (v >= 1 && v <= max) s.add(v); } return shuf([...s]).map(v => ({ t: String(v), ok: v === ans })); }
function emo(ans, all, k = 4) { return shuf([ans, ...shuf(all.filter(x => x !== ans)).slice(0, k - 1)]).map(t => ({ t, ok: t === ans })); }

const DEVIN = [['Je suis jaune, les singes m’adorent.', '🍌'], ['Je suis rouge et croquante, je pousse sur un pommier.', '🍎'], ['Je vole dans le ciel avec des ailes.', '✈️'], ['J’ai quatre roues et je roule sur la route.', '🚗'], ['Je fais miaou et j’adore le lait.', '🐱'], ['Je suis blanche et froide, on fait un bonhomme avec moi.', '⛄'], ['Je brille dans le ciel pendant la journée.', '🌞'], ['On me tape du pied dans un stade.', '⚽'], ['Je fais ouaf ouaf et je garde la maison.', '🐶'], ['J’ai des feuilles, des branches et un tronc.', '🌳'], ['Je nage dans l’eau et j’ai des écailles.', '🐟'], ['Je suis blanc et on me boit au petit déjeuner.', '🥛'], ['On me lit avant de dormir.', '📖'], ['Je sens bon et je suis jolie dans le jardin.', '🌸'], ['On me mange en tartine avec du beurre.', '🍞']];
const ANIM = [['ouaf ouaf', '🐶'], ['miaou', '🐱'], ['meuh', '🐮'], ['bêêê', '🐑'], ['cot cot cot', '🐔'], ['groin groin', '🐷'], ['coin coin', '🦆'], ['hi han', '🐴'], ['hou hou', '🦉']];
const NLV = [['appel', '🍎'], ['banaan', '🍌'], ['hond', '🐶'], ['kat', '🐱'], ['auto', '🚗'], ['vliegtuig', '✈️'], ['bal', '⚽'], ['zon', '🌞'], ['sneeuw', '⛄'], ['huis', '🏠'], ['boom', '🌳'], ['vis', '🐟'], ['bloem', '🌸'], ['melk', '🥛'], ['brood', '🍞'], ['boek', '📖']];
const NLN = ['een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];
const ARV = [['تفاحة', '🍎'], ['موزة', '🍌'], ['قطة', '🐱'], ['كلب', '🐶'], ['سيارة', '🚗'], ['طائرة', '✈️'], ['كرة', '⚽'], ['شمس', '🌞'], ['ثلج', '⛄'], ['بيت', '🏠'], ['شجرة', '🌳'], ['سمكة', '🐟'], ['زهرة', '🌸'], ['حليب', '🥛'], ['خبز', '🍞'], ['كتاب', '📖']];
const ARN = ['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
const COL = [['rood', '#e53935'], ['blauw', '#1e88e5'], ['geel', '#fdd835'], ['groen', '#43a047'], ['oranje', '#fb8c00'], ['roze', '#ec6fa6'], ['paars', '#8e24aa'], ['bruin', '#6d4c41']];
const FOLD = [['📄', 'Prends une feuille et pose-la devant toi, dans le sens de la longueur.'], ['↕️', 'Plie la feuille en deux dans la longueur, puis ouvre-la : tu as un trait au milieu.'], ['◺', 'Plie les deux coins du haut vers le trait du milieu. Ça fait un toit de maison !'], ['◿', 'Plie encore les deux côtés vers le milieu, pour faire une pointe fine.'], ['↔️', 'Plie l’avion en deux sur le trait du milieu, la pointe au-dessus.'], ['🪽', 'Plie chaque aile vers le bas. Ton avion est prêt !']];
const NQ = 6;
const POMP = [['Quel numéro faut-il appeler pour les pompiers ?', '112', ['110', '211', '121']], ['Qui éteint le feu ?', '🚒', ['🚓', '🚜', '🚑']], ['Qui emmène les malades à l’hôpital ?', '🚑', ['🚒', '🚓', '🚌']], ['Que mets-tu sur la tête quand tu fais du vélo ?', '⛑️', ['👒', '🧢', '🎩']], ['Le feu piéton est rouge : que fais-tu ?', '✋', ['🏃', '🚗', '💃']], ['Avec quelle couleur le feu piéton te laisse-t-il traverser ?', '🟢', ['🔴', '🟠', '🔵']], ['Qui conduit une grande échelle pour sauver les gens ?', '🚒', ['🚜', '🚌', '🚑']]];
const FORM = [['triangle', '🔺'], ['cercle', '🔵'], ['carré', '🟦'], ['étoile', '⭐'], ['losange', '🔶'], ['cœur', '❤️']];
const COLF = [['rouge', '🟥'], ['bleu', '🟦'], ['jaune', '🟨'], ['vert', '🟩'], ['orange', '🟧'], ['violet', '🟪']];
const nlNum = () => { const n = rnd(1, 10); return { txt: 'Écoute en néerlandais', say: NLN[n - 1], lang: 'nl-BE', big: NLN[n - 1], ch: nums(n, 10) }; };
const arNum = () => { const n = rnd(1, 10); return { txt: 'Écoute en arabe', say: ARN[n - 1], lang: 'ar-SA', big: ARN[n - 1], ch: nums(n, 10) }; };

const POOLS = {
  briques: () => shuf([3, 4, 5, 6, 7, 8, 9, 10]).slice(0, NQ).map(n => ({ txt: 'Combien de briques ?', say: 'Combien y en a-t-il ?', big: rep('🧱', n), ch: nums(n, 10) })),
  gourmand: () => {
    const q = [];
    for (let i = 0; i < 4; i++) { const a = rnd(1, 8), b = rnd(1, Math.min(9, 10 - a)); q.push({ txt: 'Combien en tout ?', say: `${a} plus ${b}, ça fait combien ?`, big: rep('🍎', a) + ' ➕ ' + rep('🍌', b), ch: nums(a + b, 10) }); }
    for (let i = 0; i < 2; i++) { const a = rnd(3, 9), b = rnd(1, Math.min(4, a - 1)); q.push({ txt: 'Combien en reste-t-il ?', say: `${a} moins ${b}, ça fait combien ?`, big: rep('🍪', a) + ' ➖ ' + rep('🍪', b), ch: nums(a - b, 10) }); }
    return shuf(q);
  },
  foot: () => Array.from({ length: NQ }, () => { const a = rnd(3, 9); let b = a + pick([-2, -1, 1, 2]); b = Math.max(2, Math.min(10, b)); if (b === a) b = a + 1; const plus = Math.random() < .6; const t = plus ? 'Où y a-t-il le plus de ballons ?' : 'Où y a-t-il le moins de ballons ?'; return { txt: t, say: t, big: '', ch: shuf([{ t: rep('⚽', a), ok: plus ? a > b : a < b, s: 'clamp(22px,6vw,44px)' }, { t: rep('⚽', b), ok: plus ? b > a : b < a, s: 'clamp(22px,6vw,44px)' }]) }; }),
  devinettes: () => shuf(DEVIN).slice(0, NQ).map(([q, a]) => ({ txt: 'Devine : qui suis-je ?', say: q, big: '', ch: emo(a, DEVIN.map(x => x[1])) })),
  animaux: () => shuf(ANIM).slice(0, NQ).map(([s, a]) => ({ txt: 'Qui fait ça ?', say: s, big: '🔊', ch: emo(a, ANIM.map(x => x[1])) })),
  neerlandais: () => { const v = shuf(NLV).slice(0, 4).map(([w, a]) => ({ txt: 'Écoute en néerlandais', say: w, lang: 'nl-BE', big: w, ch: emo(a, NLV.map(x => x[1])) })); return shuf([...v, nlNum(), nlNum()]); },
  pompiers: () => shuf(POMP).slice(0, NQ).map(([q, a, o]) => ({ txt: q, say: q, big: '', ch: shuf([{ t: a, ok: true }, ...o.map(t => ({ t, ok: false }))]) })),
  formes: () => { const f = shuf(FORM).slice(0, 3).map(([n, a]) => ({ txt: 'Trouve le ' + n + ' !', say: 'Trouve le ' + n + '.', big: '', ch: emo(a, FORM.map(x => x[1])) })); const c = shuf(COLF).slice(0, 3).map(([n, a]) => ({ txt: 'Trouve le ' + n + ' !', say: 'Trouve le ' + n + '.', big: '', ch: emo(a, COLF.map(x => x[1])) })); return shuf([...f, ...c]); },
  couleurs: () => shuf(COL).slice(0, NQ).map(([w, c]) => ({ txt: 'Quelle couleur ?', say: w, lang: 'nl-BE', big: w, ch: shuf([{ t: '●', c, ok: true }, ...shuf(COL.filter(x => x[0] !== w)).slice(0, 3).map(x => ({ t: '●', c: x[1], ok: false }))]) })),
  arabe: () => { const v = shuf(ARV).slice(0, 4).map(([w, a]) => ({ txt: 'Écoute en arabe', say: w, lang: 'ar-SA', big: w, ch: emo(a, ARV.map(x => x[1])) })); return shuf([...v, arNum(), arNum()]); }
};


/* ---------- Niveau M3 ---------- */
const M3W = [['avion', '✈️', 'A'], ['lune', '🌙', 'L'], ['maison', '🏠', 'M'], ['soleil', '🌞', 'S'], ['pomme', '🍎', 'P'], ['ballon', '⚽', 'B'], ['chat', '🐱', 'C'], ['poisson', '🐟', 'P'], ['étoile', '⭐', 'É'], ['voiture', '🚗', 'V'], ['fleur', '🌸', 'F'], ['arbre', '🌳', 'A'], ['train', '🚆', 'T'], ['dauphin', '🐬', 'D']];
const M3N = [['Zakaria', 7], ['Soumaya', 7], ['Hajar', 5], ['Papa', 4], ['Moustache', 9]];
const M3S = [['chat', 1], ['pain', 1], ['ballon', 2], ['maison', 2], ['soleil', 2], ['salade', 2], ['papillon', 3], ['éléphant', 3], ['chocolat', 3], ['crocodile', 3]];
const M3I = [[['🍎', '🍌', '🍇', '🍓'], ['🚗', '✈️', '🚲', '🚌']], [['🚗', '✈️', '🚲', '🚌'], ['🐶', '🐱', '🐷', '🐮']], [['🐶', '🐱', '🐷', '🐮'], ['🍎', '🍌', '🍇', '🍓']]];
const M3L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const lets = (ans, k = 4) => shuf([ans, ...shuf([...M3L].filter(x => x !== ans)).slice(0, k - 1)]).map(t => ({ t, ok: t === ans }));
const M3P = [['🔴🔵🔴🔵', '🔴', ['🔵', '🟢', '🟡']], ['🐶🐱🐶🐱', '🐶', ['🐱', '🐷', '🐮']], ['⭐🌙⭐🌙', '⭐', ['🌙', '☀️', '☁️']], ['🔴🔴🔵🔴🔴', '🔵', ['🔴', '🟢', '🟡']], ['🍎🍎🍌🍎🍎', '🍌', ['🍎', '🍇', '🍓']], ['🔴🔵🟡🔴🔵', '🟡', ['🔴', '🔵', '🟢']], ['🐶🐱🐷🐶🐱', '🐷', ['🐶', '🐱', '🐮']], ['⚽🏀⚽🏀', '⚽', ['🏀', '🎾', '🏈']]];
const M3T = ['Par quelle lettre commence', 'Combien de lettres y a-t-il dans', 'Combien de syllabes entends-tu dans'];
const m3Intrus = () => { const [a, b] = pick(M3I); const odd = pick(b); const three = shuf(a).slice(0, 3); return { txt: 'Trouve l’intrus !', say: 'Trouve l’intrus.', big: '', ch: shuf([...three.map(t => ({ t, ok: false })), { t: odd, ok: true }]) }; };
POOLS.m3_lettres = () => {
  const w = shuf(M3W).slice(0, 2).map(([n, e, l]) => ({ txt: 'Par quelle lettre commence ' + n + ' ?', say: 'Par quelle lettre commence ' + n + ' ?', big: e, ch: lets(l) }));
  const nm = shuf(M3N).slice(0, 2).map(([n, c]) => ({ txt: 'Combien de lettres dans ' + n.toUpperCase() + ' ?', say: 'Combien de lettres y a-t-il dans ' + n + ' ?', big: n.toUpperCase(), ch: nums(c, 12) }));
  const sy = shuf(M3S).slice(0, 2).map(([n, c]) => ({ txt: 'Combien de syllabes dans ' + n + ' ?', say: 'Combien de syllabes entends-tu dans ' + n + ' ?', big: '👏', ch: [1, 2, 3, 4].map(v => ({ t: String(v), ok: v === c })) }));
  return shuf([...w, ...nm, ...sy]).slice(0, NQ - 1).concat([m3Intrus()]);
};
POOLS.m3_nombres = () => {
  const c = Array.from({ length: 2 }, () => { const n = rnd(8, 20); const cnt = Math.min(n, 20); return { txt: 'Combien y en a-t-il ?', say: 'Combien y en a-t-il ?', big: rep('⭐', cnt), s: 1, ch: nums(cnt, 25) }; });
  const ap = (() => { const n = rnd(5, 19); return { txt: 'Quel nombre vient après ' + n + ' ?', say: 'Quel nombre vient après ' + n + ' ?', big: String(n), ch: nums(n + 1, 25) }; })();
  const av = (() => { const n = rnd(6, 20); return { txt: 'Quel nombre vient avant ' + n + ' ?', say: 'Quel nombre vient avant ' + n + ' ?', big: String(n), ch: nums(n - 1, 25) }; })();
  const su = shuf(M3P).slice(0, 2).map(([s, a, o]) => ({ txt: 'Qu’est-ce qui vient ensuite ?', say: 'Qu’est-ce qui vient ensuite ?', big: s + '❓', ch: shuf([{ t: a, ok: true }, ...o.map(t => ({ t, ok: false }))]) }));
  return shuf([...c, ap, av, ...su]).slice(0, NQ);
};

/* Tous les textes dits dans le jeu (pour fabriquer les fichiers audio) */
function ALLTEXTS() {
  const L = [], add = (t, l = 'fr-FR') => L.push({ t, l });
  PRAISE.concat(OOPS).forEach(x => add(x[1])); Object.values(TR).forEach(x => add(x[0] + ' !'));
  ['Bienvenue au royaume de Zaki !', 'On y va, super Zaki !', 'Combien y en a-t-il ?', 'Où y a-t-il le plus de ballons ?', 'Où y a-t-il le moins de ballons ?'].forEach(t => add(t));
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) { if (a + b <= 10) add(`${a} plus ${b}, ça fait combien ?`); if (b < a) add(`${a} moins ${b}, ça fait combien ?`); }
  DEVIN.forEach(x => add(x[0])); POMP.forEach(x => add(x[0])); FORM.concat(COLF).forEach(x => add('Trouve le ' + x[0] + '.')); ANIM.forEach(x => add(x[0])); FOLD.forEach(x => add(x[1]));
  NLV.forEach(x => add(x[0], 'nl-BE')); NLN.forEach(x => add(x, 'nl-BE')); COL.forEach(x => add(x[0], 'nl-BE'));
  ARV.forEach(x => add(x[0], 'ar-SA')); ARN.forEach(x => add(x, 'ar-SA'));
  M3W.forEach(x => add('Par quelle lettre commence ' + x[0] + ' ?')); M3N.forEach(x => add('Combien de lettres y a-t-il dans ' + x[0] + ' ?')); M3S.forEach(x => add('Combien de syllabes entends-tu dans ' + x[0] + ' ?'));
  ['Trouve l’intrus.', 'Qu’est-ce qui vient ensuite ?'].forEach(t => add(t)); for (let n = 5; n <= 20; n++) { if (n <= 19) add('Quel nombre vient après ' + n + ' ?'); if (n >= 6) add('Quel nombre vient avant ' + n + ' ?'); }
  Object.values(CRAFTS).forEach(c => c[2].forEach(x => add(x[1]))); SONGS.forEach(s => s[3].forEach(t => add(t, s[2])));
  return L.map(o => ({ ...o, h: hh(o.l + '|' + o.t) }));
}

/* ---------- Îles : [x%, y%, emoji, titre, jeu, transformation] ---------- */
const ISLES = [
  { x: 17, y: 27, e: '🏠', go: 'cabane' },
  { x: 37, y: 12, e: '🧩', pool: 'devinettes', tr: 'energie' },
  { x: 59, y: 18, e: '🧱', pool: 'briques', tr: 'constructeur' },
  { x: 80, y: 28, e: '⚡', pool: 'neerlandais', tr: 'eclair' },
  { x: 12, y: 53, e: '⚽', pool: 'foot', tr: 'champion' },
  { x: 34, y: 55, e: '🧁', pool: 'gourmand' },
  { x: 48, y: 40, e: '🎨', go: 'atelier' },
  { x: 61, y: 56, e: '✈️', fold: true, tr: 'pilote' },
  { x: 85, y: 48, e: '⛷️', go: 'neige' },
  { x: 19, y: 77, e: '🕌', pool: 'arabe', tr: 'atlas' },
  { x: 50, y: 82, e: '🐾', pool: 'animaux' },
  { x: 73, y: 78, e: '🌳', lock: true },
  { hide: true, pool: 'pompiers' },
  { hide: true, pool: 'formes' },
  { hide: true, pool: 'briques' },
  { hide: true, pool: 'arabe' },
  { hide: true, pool: 'foot' },
  { hide: true, pool: 'gourmand' }
];
ISLES[8] = { hide: true, pool: 'couleurs', tr: 'neiges' };
ISLES.push({ x: 85, y: 48, e: '⛷️', go: 'neige' });
ISLES.push({ hide: true, pool: 'm3_lettres' }, { hide: true, pool: 'm3_nombres' });
function drawMap() {
  const st = $('#mapstage'); st.querySelectorAll('.hot').forEach(e => e.remove());
  ISLES.forEach((I, i) => {
    if (I.hide) return;
    const el = document.createElement(I.href ? 'a' : 'div'); el.className = 'hot' + (I.lock ? ' lock' : '') + (S.done['i' + i] ? ' done' : '');
    el.style.left = I.x + '%'; el.style.top = I.y + '%'; el.textContent = I.e; if (I.href) { el.href = I.href; el.style.textDecoration = 'none'; }
    el.onclick = () => { if (I.href) return; if (I.lock) return; if (I.go) return show(I.go); if (I.fold) return startFold(i); startQuiz(i); };
    st.appendChild(el);
  });
}

/* ---------- Quiz ---------- */
let Q = null;
function startQuiz(i) { const I = ISLES[i]; Q = { i, I, qs: POOLS[I.pool](), n: 0, good: 0, first: true }; if (screen !== 'quiz') retTo = screen; show('quiz', retTo); nextQ(); }
const PIC = {'Mou':'🧽','S’écrase':'🧽','Non':'🙅','Mousse':'🧼','Dur':'🪨','Vert':'🟢','Verte':'🟢','Rond':'⚽','Boîte':'📦','Revient':'🔄','S’arrête':'🛑','Ceinture':'🚗','Attention':'⚠️','Parking':'🅿️','Elle roule':'🛞','Les autres':'🤝','L’aide':'🤝','Vérité':'✅','Peureux':'😨','Je peux ! ':'💪','Je peux !':'💪','Planches':'🪵','Solide':'💎','Attaquant':'⚽','Penalty':'🥅','Un but !':'🥅','Il siffle':'🧑‍⚖️','Rouge':'🔴','Madrid':'🇪🇸','Afrique':'🌍','Espagnol':'🇪🇸','Marrakech':'🕌','Barcelone':'🇪🇸','Rabat':'🇲🇦','Blanc':'⚪','Balai':'🧹','Lune':'🌙','Cheval':'🐴','Malades':'🤒','Trésor':'💰','Les heures':'🕐','Soir':'🌆','Mardi':'📅','L’hiver':'❄️','Hiver':'❄️','Février':'📅','Plumes':'🪶','Il flotte':'🛟','Glace':'🧊','Il coule':'⚓','Soleil':'☀️','Fond':'💧','Le fer':'🧲','Vapeur':'♨️','Eau':'💧'};
const PICI = {"Mou": 0, "S’écrase": 0, "Mousse": 1, "Dur": 2, "Vert": 3, "Verte": 3, "Rouge": 4, "Rond": 5, "Boîte": 6, "Revient": 7, "S’arrête": 8, "Ceinture": 9, "Attention": 10, "Parking": 11, "Elle roule": 12, "Les autres": 13, "L’aide": 13, "Vérité": 14, "Peureux": 15, "Je peux !": 16, "Non": 17, "Planches": 18, "Solide": 19, "Attaquant": 20, "Penalty": 21, "Un but !": 22, "Il siffle": 23, "Madrid": 24, "Afrique": 25, "Espagnol": 26, "Marrakech": 27, "Barcelone": 28, "Rabat": 29, "Balai": 30, "Lune": 31, "Cheval": 32, "Malades": 33, "Trésor": 34, "Les heures": 35, "Soir": 36, "Mardi": 37, "L’hiver": 38, "Hiver": 38, "Février": 39, "Plumes": 40, "Il flotte": 41, "Glace": 42, "Il coule": 43, "Soleil": 44, "Fond": 45, "Le fer": 46, "Vapeur": 47, "Eau": 48};
let PICB = null;
fetch('assets/pics.json').then(r => r.json()).then(o => { PICB = o; }).catch(() => {});
const EMJ = /(\p{Extended_Pictographic}|\p{Regional_Indicator})/u;
function picFor(q, c) {
  const t = String(c.t);
  if (PIC[t]) return PIC[t];
  const m = t.match(/(?:\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*|\p{Regional_Indicator}{2})/u);
  if (m && t !== '●') return m[0];
  if (/^\d+$/.test(t) && +t >= 1 && +t <= 10) return '⭐'.repeat(+t);
  if (/^\d+$/.test(t)) return t;
  if (/^[A-ZÉ]$/.test(t)) return t + '🌟';
  const bm = q.big && q.big.match(/\p{Extended_Pictographic}/u);
  return bm ? bm[0] : '🌟';
}
function showPic(q, c) {
  let d = $('#qpic');
  if (!d) { d = document.createElement('div'); d.id = 'qpic'; $('#quiz').appendChild(d); }
  const ix = PICI[String(c.t)];
  if (PICB && ix !== undefined && PICB[ix]) { d.textContent = ''; const im = new Image(); im.src = 'data:image/webp;base64,' + PICB[ix]; im.style.cssText = 'width:min(78vw,60vh,420px);height:auto;border-radius:28px;box-shadow:0 10px 30px rgba(0,0,0,.3)'; d.appendChild(im); } else d.textContent = picFor(q, c);
  d.className = ''; void d.offsetWidth; d.className = 'on';
  setTimeout(() => { d.className = ''; }, 1500);
}
function nextQ() {
  if (Q.n >= Q.qs.length) return endQuiz();
  const q = Q.qs[Q.n]; Q.first = true;
  $('#prog').textContent = Q.qs.map((_, k) => k < Q.n ? '⭐' : '▫️').join('');
  $('#qtxt').textContent = q.txt; $('#qbig').textContent = q.big || ''; $('#qbig').style.fontSize = '';
  const sayIt = () => { try { speechSynthesis.resume(); } catch (e) {} ttsAll(q); const b = $('#qsay'); b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); }; $('#qsay').onclick = sayIt;
  $('#qch').innerHTML = '';
  q.ch.forEach(c => {
    const b = document.createElement('button'); b.className = 'ch'; b.textContent = c.t; if (c.c) b.style.color = c.c; if (c.s) b.style.fontSize = c.s;
    b.onclick = () => {
      if (c.ok) { b.classList.add('ok'); const m = $('#mous'); m.classList.remove('jump'); void m.offsetWidth; m.classList.add('jump'); if (Q.first) { Q.good++; S.stars++; save(); } const p = pick(PRAISE); papa(p[0], p[1]); Q.n++; showPic(q, c); setTimeout(nextQ, 1700); }
      else { b.classList.add('bad'); Q.first = false; const p = pick(OOPS); papa(p[0], p[1]); setTimeout(() => b.classList.remove('bad'), 400); }
    };
    $('#qch').appendChild(b);
  });
  const n = q.ch.length; $('#qch').className = n === 4 || n === 2 ? 'c2' : n === 1 ? 'c1' : '';
  fitQ();
}
function fitQ() {
  const run = () => {
    const quiz = $('#quiz'), big = $('#qbig'); if (!quiz || !big) return;
    let fs = parseFloat(getComputedStyle(big).fontSize) || 80;
    const room = () => quiz.clientHeight - (quiz.scrollHeight - quiz.clientHeight) ;
    let guard = 0;
    while (quiz.scrollHeight > quiz.clientHeight + 1 && fs > 22 && guard++ < 40) { fs *= .9; big.style.fontSize = fs + 'px'; }
  };
  run(); setTimeout(run, 60); setTimeout(run, 300);
}
addEventListener('resize', () => { try { fitQ(); } catch (e) {} });
function endQuiz() {
  S.done['i' + Q.i] = true; save(); drawMap(); award();
  if (Q.good >= 4 && Q.I.tr) { unlock(Q.I.tr); }
  else { const p = pick(PRAISE); papa(p[0], p[1]); setTimeout(() => show(retTo), 600); }
}
function unlock(k) { const first = !S.done[k]; S.done[k] = true; save(); showCard(k, first); }
function showCard(k, first) {
  $('#cimg').src = 'assets/' + k + '.webp'; $('#ctxt').textContent = (first ? '✨ ' : '') + TR[k][0] + ' !';
  document.querySelectorAll('.screen').forEach(e => e.classList.remove('on')); $('#card').classList.add('on');
  papa(TR[k][1], TR[k][0] + ' !');
  $('#cok').onclick = () => show(screen === 'album' ? 'album' : retTo, retTo === 'cabane' ? 'cabane' : undefined);
}

/* ---------- Bricolage guidé (pliage, découpage…) ---------- */
const CRAFTS = {
  avion: ['✈️', 'Avion en papier', FOLD, 'pilote'],
  bateau: ['⛵', 'Bateau en papier', [['📄', 'Prends une feuille rectangulaire et plie-la en deux, comme un livre.'], ['◺', 'Plie les deux coins du haut vers le milieu : tu as un chapeau pointu.'], ['⬆️', 'Plie le bord du bas vers le haut, des deux côtés, pour faire le bas du bateau.'], ['💎', 'Ouvre le bas du chapeau et aplatis-le : tu obtiens un losange.'], ['⬆️', 'Plie le bas du losange vers le haut, devant puis derrière.'], ['⛵', 'Ouvre encore, écarte doucement les côtés : ton bateau flotte !']]],
  couronne: ['👑', 'Couronne de héros', [['📏', 'Prends une longue bande de carton.'], ['🏔️', 'Dessine des pointes en haut, comme des montagnes.'], ['✂️', 'Découpe les pointes avec l’aide de papa.'], ['🖍️', 'Colorie ta couronne et colle des étoiles.'], ['⭕', 'Ferme la bande en cercle autour de ta tête avec du scotch.'], ['👑', 'Mets-la : tu es le roi du royaume !']]],
  fusee: ['🚀', 'Fusée en rouleau', [['🧻', 'Prends un rouleau de papier toilette vide.'], ['🖍️', 'Colorie-le en rouge, en bleu ou comme tu veux.'], ['🔺', 'Fais un cône avec un rond de papier : c’est le nez de la fusée.'], ['🧴', 'Colle le cône sur le dessus du rouleau.'], ['🔻', 'Colle trois triangles de papier en bas : ce sont les ailes.'], ['🚀', 'Trois, deux, un, décollage !']]],
  masque: ['🦸', 'Masque de héros', [['✏️', 'Dessine un masque sur du carton, avec deux trous pour les yeux.'], ['✂️', 'Découpe-le avec papa.'], ['🖍️', 'Colorie-le comme tu veux.'], ['📍', 'Fais un petit trou de chaque côté.'], ['🧵', 'Attache un élastique ou une ficelle.'], ['🦸', 'Mets-le : tu es un super héros !']]]
};
let F = { key: 'avion', k: 0, back: 'home' };
function startFold(i) { startCraft('avion', 'home', i); }
function startCraft(key, back, island) { F = { key, k: 0, back, i: island }; show('fold', back); drawFold(); }
function drawFold() {
  const C = CRAFTS[F.key], steps = C[2], [e, t] = steps[F.k];
  $('#fbig').textContent = e; $('#ftxt').textContent = (F.k + 1) + '/' + steps.length + ' · ' + t; tts(t);
  $('#fnext').textContent = F.k === steps.length - 1 ? 'Terminé ! 🎉' : 'C’est fait ✔';
  $('#fnext').onclick = () => {
    if (F.k < steps.length - 1) { F.k++; drawFold(); return; }
    S.stars += 3; if (F.i != null) S.done['i' + F.i] = true; S.done['c_' + F.key] = true; save(); drawMap();
    if (C[3]) unlock(C[3]); else { const p = pick(PRAISE); papa(p[0], p[1]); show(F.back === 'atelier' ? 'atelier' : 'home', 'home'); }
  };
}

/* ---------- Atelier ---------- */
document.querySelectorAll('#atelier [data-a]').forEach(b => b.onclick = () => {
  const a = b.dataset.a;
  if (a === 'draw' || a === 'album') { location.href = 'mes-images.html'; return; }
  if (a === 'color') { show('color', 'atelier'); drawColor(); }
  if (a === 'craft') { show('craft', 'atelier'); drawCrafts(); }
  if (a === 'songs') { show('songs', 'atelier'); drawSongs(); }
  if (a === 'xylo') { show('xylo', 'atelier'); drawXylo(); }
  if (a === 'puzzle') { show('puzzle', 'atelier'); drawPuzzle(0); loadAlbumPz().then(() => { if (screen === 'puzzle' && pz) pzPick(pz.k); }); }
  if (a === 'memo') { show('memo', 'atelier'); drawMemo(); }
});

/* Coloriage au doigt : on touche une zone pour la remplir */
const SHAPES = {
  '🏠': ['<path class="r" d="M40 90h120v80H40z"/><path class="r" d="M28 92 100 30l72 62z"/><path class="r" d="M88 120h30v50H88z"/><path class="r" d="M52 108h24v24H52z"/><path class="r" d="M128 108h24v24h-24z"/><circle class="r" cx="165" cy="35" r="17"/>'],
  '🚀': ['<path class="r" d="M100 18C140 58 142 118 130 150H70C58 118 60 58 100 18z"/><circle class="r" cx="100" cy="82" r="15"/><path class="r" d="M70 118 38 160l32-10z"/><path class="r" d="M130 118l32 42-32-10z"/><path class="r" d="M84 150l16 38 16-38z"/>'],
  '🐟': ['<ellipse class="r" cx="90" cy="100" rx="62" ry="38"/><path class="r" d="M146 100l44-36v72z"/><path class="r" d="M80 64l26-24 12 28z"/><circle class="r" cx="62" cy="90" r="8"/><path class="r" d="M80 120q16 14 34 0"/>'],
  '🌸': ['<rect class="r" x="95" y="120" width="10" height="70"/><path class="r" d="M100 165c-30-4-40-22-40-22s24-4 40 22z"/><circle class="r" cx="100" cy="52" r="26"/><circle class="r" cx="140" cy="82" r="26"/><circle class="r" cx="125" cy="128" r="26"/><circle class="r" cx="75" cy="128" r="26"/><circle class="r" cx="60" cy="82" r="26"/><circle class="r" cx="100" cy="100" r="22"/>'],
  '✈️': ['<path class="r" d="M20 100q80-26 165 0-85 26-165 0z"/><path class="r" d="M92 98 128 38h18l-22 62z"/><path class="r" d="M92 102 128 162h18l-22-60z"/><path class="r" d="M30 98 16 66h26l22 32z"/><circle class="r" cx="150" cy="97" r="6"/><circle class="r" cx="125" cy="97" r="6"/>'],
  '🚗': ['<path class="r" d="M20 120q0-28 30-30l22-30h58l26 30q24 4 24 30v14H20z"/><path class="r" d="M78 66h40v24H62z"/><path class="r" d="M124 66l18 24h-18z"/><circle class="r" cx="58" cy="142" r="19"/><circle class="r" cx="146" cy="142" r="19"/>']
};
const PAL = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#ec6fa6', '#6d4c41', '#26c6da', '#ffffff'];
let colorSel = PAL[0], shapeKey = '🏠';
function drawColor() {
  const cs = $('#cshapes'); cs.innerHTML = '';
  Object.keys(SHAPES).forEach(k => { const b = document.createElement('button'); b.textContent = k; if (k === shapeKey) b.className = 'on'; b.onclick = () => { shapeKey = k; drawColor(); }; cs.appendChild(b); });
  $('#cart').innerHTML = '<svg viewBox="0 0 200 200">' + SHAPES[shapeKey][0] + '</svg>';
  $('#cart').querySelectorAll('.r').forEach(r => r.onclick = () => { r.style.fill = colorSel; });
  const p = $('#pal'); p.innerHTML = '';
  PAL.forEach(c => { const d = document.createElement('div'); d.className = 'sw' + (c === colorSel ? ' on' : ''); d.style.background = c; d.onclick = () => { colorSel = c; p.querySelectorAll('.sw').forEach(x => x.classList.remove('on')); d.classList.add('on'); }; p.appendChild(d); });
  $('#cdone').onclick = () => { S.stars += 2; S.done['col_' + shapeKey] = true; save(); const q = pick(PRAISE); papa(q[0], q[1]); };
}
function drawCrafts() {
  const l = $('#craftlist'); l.innerHTML = '';
  Object.entries(CRAFTS).forEach(([k, c]) => { const b = document.createElement('button'); b.innerHTML = c[0] + '<br><small style="font-size:16px;font-weight:800;color:#7a3b00">' + c[1] + (S.done['c_' + k] ? ' ✅' : '') + '</small>'; b.onclick = () => startCraft(k, 'atelier'); l.appendChild(b); });
}

/* Chansons originales : lues ligne par ligne */
const SONGS = [
  ['🔢', 'Compte avec Zakaria', 'fr-FR', ['Un, deux, trois, Zakaria saute sur le toit !', 'Quatre, cinq, six, il fait un gros bruit !', 'Sept, huit, neuf, il attrape un œuf !', 'Dix, dix, dix, bravo, c’est fini !']],
  ['🌈', 'Les couleurs', 'fr-FR', ['Rouge comme une pomme, bleu comme la mer.', 'Jaune comme le soleil, vert comme la prairie.', 'Orange comme une mandarine, rose comme un bonbon.', 'Toutes les couleurs dansent avec Zaki !']],
  ['✈️', 'Mon petit avion', 'fr-FR', ['Mon petit avion décolle dans le ciel.', 'Il traverse les nuages, il touche l’arc-en-ciel.', 'Il survole la neige, il survole la mer.', 'Et il revient à la maison retrouver Papa.']],
  ['🇳🇱', 'Tel met mij', 'nl-BE', ['Eén, twee, drie, vier, vijf, ik tel met plezier.', 'Zes, zeven, acht, negen, tien, tot morgen, tot ziens !']]
];
let songI = 0, songTimer = null;
function drawSongs() {
  const l = $('#songlist'); l.innerHTML = '';
  SONGS.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s[0] + ' ' + s[1]; if (i === songI) b.className = 'on'; b.onclick = () => { songI = i; drawSongs(); }; l.appendChild(b); });
  $('#lyrics').innerHTML = SONGS[songI][3].map(t => '<p>' + t + '</p>').join('');
  $('#splay').onclick = playSong;
}
function playSong() {
  const s = SONGS[songI], ps = [...document.querySelectorAll('#lyrics p')]; let k = 0;
  clearTimeout(songTimer);
  const next = () => { ps.forEach(p => p.classList.remove('hl')); if (k >= ps.length) { S.stars++; save(); return; } ps[k].classList.add('hl'); tts(s[3][k], s[2]); const d = 1800 + s[3][k].length * 70; k++; songTimer = setTimeout(next, d); };
  next();
}

/* Xylophone + mélodie à répéter */
const NOTES = [[262, '#e53935', 'Do'], [294, '#fb8c00', 'Ré'], [330, '#fdd835', 'Mi'], [349, '#43a047', 'Fa'], [392, '#26c6da', 'Sol'], [440, '#1e88e5', 'La'], [494, '#8e24aa', 'Si'], [523, '#ec6fa6', 'Do']];
let AC = null, sim = null;
function tone(i) {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = NOTES[i][0]; g.gain.setValueAtTime(.5, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + 1.2); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 1.2); } catch (e) {}
  const b = document.querySelectorAll('#bars button')[i]; if (b) { b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 250); }
}
function drawXylo() {
  const bs = $('#bars'); bs.innerHTML = ''; sim = null; $('#simsg').textContent = '';
  NOTES.forEach((n, i) => { const b = document.createElement('button'); b.style.background = n[1]; b.style.height = (100 - i * 5) + '%'; b.textContent = n[2]; b.onclick = () => { tone(i); if (sim && sim.turn === 'user') userNote(i); }; bs.appendChild(b); });
  $('#simon').onclick = () => { sim = { seq: [rnd(0, 7), rnd(0, 7), rnd(0, 7)], pos: 0, turn: 'cpu' }; playSeq(); };
}
function playSeq() { sim.turn = 'cpu'; sim.pos = 0; $('#simsg').textContent = '👂 Écoute…'; sim.seq.forEach((n, k) => setTimeout(() => tone(n), 700 * (k + 1))); setTimeout(() => { if (sim) { sim.turn = 'user'; $('#simsg').textContent = '👆 À toi !'; } }, 700 * (sim.seq.length + 1)); }
function userNote(i) {
  if (i !== sim.seq[sim.pos]) { $('#simsg').textContent = 'Presque ! Écoute encore.'; setTimeout(() => { if (sim) playSeq(); }, 900); sim.turn = 'cpu'; return; }
  sim.pos++;
  if (sim.pos === sim.seq.length) { S.stars += 2; save(); $('#simsg').textContent = '🎉 Bravo !'; const p = pick(PRAISE); papa(p[0], p[1]); sim.turn = 'cpu'; setTimeout(() => { if (sim) { sim.seq.push(rnd(0, 7)); playSeq(); } }, 1500); }
}

/* ---------- Nouveaux univers (squishies, voitures, héros, craft, foot, déguisements, montres, éveil, science…) ---------- */
const MC = arr => () => shuf(arr).slice(0, NQ).map(([q, a, o]) => ({ txt: q, say: q, big: '', ch: shuf([{ t: a, ok: true }, ...o.map(t => ({ t, ok: false }))]).map(c => (c.t.length > 3 ? Object.assign(c, { s: 'clamp(20px,5.5vw,34px)' }) : c)) }));
const CNT = (e, what) => () => { const n = rnd(2, 10); return { txt: 'Combien de ' + what + ' ?', say: 'Combien de ' + what + ' ?', big: rep(e, n), ch: nums(n, 10) }; };
const MIX = (items, gens) => () => shuf([...MC(items.map(x => x))().slice(0, 0), ...items.map(([q, a, o]) => ({ txt: q, say: q, big: '', ch: shuf([{ t: a, ok: true }, ...o.map(t => ({ t, ok: false }))]).map(c => (c.t.length > 3 ? Object.assign(c, { s: 'clamp(20px,5.5vw,34px)' }) : c)) })), ...gens.map(g => g())]).slice(0, NQ);
const CLK = ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛'];
const clockQ = () => { const n = rnd(1, 12); return { txt: 'Quelle heure est-il ?', say: 'Quelle heure est-il ?', big: CLK[n - 1], ch: nums(n, 12) }; };
POOLS.squishies = MIX([['Un squishy, c’est mou ou dur ?', 'Mou', ['Dur', 'Piquant']], ['Quand tu presses un squishy, il…', 'S’écrase', ['Vole', 'Chante']], ['Quand tu le lâches, il…', 'Revient', ['Explose', 'Part']], ['Quel squishy est un animal ?', '🐙', ['🍩', '🍔', '🧁']], ['Peut-on manger un squishy ?', 'Non', ['Oui', 'Un peu']], ['Où range-t-on ses squishies ?', 'Boîte', ['Four', 'Mer']]], [CNT('🐙', 'squishies'), CNT('🧸', 'squishies'), CNT('🍩', 'squishies')]);
POOLS.voitures = MIX([['Que fait la voiture au feu rouge ?', 'S’arrête', ['Vole', 'Danse']], ['Que fait la voiture au feu vert ?', 'Elle roule', ['Elle dort', 'Elle nage']], ['Qui roule sur deux roues ?', '🚲', ['🚗', '🚌', '🚜']], ['Quelle voiture a une sirène bleue ?', '🚓', ['🚕', '🚙', '🛻']], ['Quel véhicule est le plus rapide ?', '🏎️', ['🚜', '🚲', '🛴']], ['Combien de roues a une voiture ?', '4', ['2', '3', '6']], ['Que met-on avant de rouler ?', 'Ceinture', ['Pyjama', 'Glace']]], [CNT('🚗', 'voitures'), CNT('🚓', 'voitures de police'), CNT('🚕', 'taxis')]);
POOLS.heros = MIX([['Quel héros court très vite ?', '⚡', ['🐌', '🐢', '🪨']], ['Qui porte une cape ?', '🦸', ['🧑‍🍳', '🧑‍🌾', '👷']], ['Quel pouvoir fait voler ?', '🪽', ['🐟', '🦶', '🍎']], ['Un vrai héros aide…', 'Les autres', ['Personne', 'Le dragon']], ['Que dis-tu pour être courageux ?', 'Je peux !', ['Peur !', 'Non !']], ['Que prend le héros pour se protéger ?', '🛡️', ['🍰', '🧦', '🎈']]], [CNT('⭐', 'étoiles de héros'), CNT('🦸', 'super héros')]);
POOLS.craft = MIX([['Avec quoi creuse-t-on ?', '⛏️', ['🍴', '🧸', '🎈']], ['Quel bloc est vert comme l’herbe ?', '🟩', ['🟦', '🟥', '🟨']], ['Quel bloc est bleu comme l’eau ?', '🟦', ['🟩', '🟥', '🟫']], ['Quel bloc est marron comme la terre ?', '🟫', ['🟦', '🟩', '🟪']], ['Avec quoi coupe-t-on un arbre ?', '🪓', ['🥄', '🧦', '🎈']], ['Que prends-tu pour voir dans le noir ?', '🔦', ['🍦', '🪶', '🧊']]], [CNT('🟫', 'blocs de terre'), CNT('🟩', 'blocs d’herbe'), CNT('🧱', 'briques')]);
POOLS.joueurs = MIX([['Combien de joueurs dans une équipe ?', '11', ['9', '7', '15']], ['Que porte le gardien sur les mains ?', '🧤', ['🧦', '👒', '👓']], ['Que fait l’arbitre pour arrêter le jeu ?', 'Il siffle', ['Il chante', 'Il dort']], ['Quel carton envoie un joueur dehors ?', '🟥', ['🟩', '🟦', '🟨']], ['Que porte le joueur aux pieds ?', '👟', ['🧤', '👒', '🎩']], ['Quand le ballon entre dans le but, c’est…', 'Un but !', ['Un nuage', 'Un gâteau']]], [CNT('⚽', 'ballons'), CNT('👟', 'chaussures')]);
POOLS.equipes = MC([['De quel pays est l’équipe du Maroc ?', '🇲🇦', ['🇪🇸', '🇫🇷', '🇧🇪']], ['De quelle couleur joue le Maroc ?', 'Rouge', ['Rose', 'Noir']], ['Quelle est la capitale du Maroc ?', 'Rabat', ['Paris', 'Rome']], ['Quel animal représente le Maroc au foot ?', '🦁', ['🐘', '🐧', '🐢']], ['Le Real Madrid joue en…', 'Blanc', ['Vert', 'Rose']], ['Le Barça joue en bleu et…', 'Rouge', ['Vert', 'Jaune']], ['Dans quel pays jouent le Barça et le Real ?', '🇪🇸', ['🇲🇦', '🇧🇪', '🇮🇹']], ['Dans quelle ville joue le Barça ?', 'Barcelone', ['Madrid', 'Paris']], ['Dans quelle ville joue le Real ?', 'Madrid', ['Barcelone', 'Rome']]]);
POOLS.deguises = MIX([['Pour être pompier, je mets…', '⛑️', ['👑', '🎩', '👒']], ['Pour être pirate, je mets…', '🏴‍☠️', ['👑', '🧢', '🎀']], ['Pour être roi, je mets…', '👑', ['🧢', '🎀', '👟']], ['Pour être cowboy, je mets…', '🤠', ['👑', '🎀', '⛑️']], ['Pour être docteur, je prends…', '🩺', ['🎸', '🍰', '⚽']], ['Pour être magicien, je mets un…', '🎩', ['👟', '🧤', '🥾']]], [CNT('🎭', 'masques'), CNT('👑', 'couronnes')]);
POOLS.montres = MIX([['Quelle montre te dit l’heure ?', '⌚', ['🧦', '🎈', '🍎']], ['La petite aiguille montre…', 'Les heures', ['Les jours', 'Les mois']], ['Combien de minutes dans une heure ?', '60', ['10', '30', '100']], ['Combien d’heures dans un jour ?', '24', ['10', '12', '60']]], [clockQ, clockQ, clockQ, clockQ]);
POOLS.eveil = MC([['Avec quoi vois-tu ?', '👀', ['👂', '👃', '👅']], ['Avec quoi entends-tu ?', '👂', ['👀', '👃', '👅']], ['Avec quoi sens-tu les fleurs ?', '👃', ['👂', '👀', '🦶']], ['Avec quoi goûtes-tu ?', '👅', ['👂', '👃', '👀']], ['Combien de doigts a une main ?', '5', ['3', '6', '10']], ['Combien de jours dans la semaine ?', '7', ['5', '10', '12']], ['Quel jour vient après lundi ?', 'Mardi', ['Samedi', 'Jeudi']], ['Après l’automne vient…', 'L’hiver', ['L’été', 'Lundi']]]);
POOLS.science = MC([['Que fait un caillou dans l’eau ?', 'Il coule', ['Il flotte', 'Il vole']], ['Que fait un bateau sur l’eau ?', 'Il flotte', ['Il coule', 'Il vole']], ['L’eau gelée devient…', 'Glace', ['Feu', 'Sable']], ['Quand la glace chauffe, elle…', 'Fond', ['Chante', 'Pousse']], ['Qu’est-ce qu’un aimant attire ?', 'Le fer', ['Le pain', 'Le papier']], ['Sur quelle planète habitons-nous ?', '🌍', ['🪐', '🌙', '☀️']], ['Qui nous réchauffe le jour ?', '☀️', ['🌙', '⭐', '☁️']], ['Combien de planètes autour du Soleil ?', '8', ['3', '20', '100']]]);
CRAFTS.voiture = ['🚗', 'Voiture en carton', [['📦', 'Prends une petite boîte en carton.'], ['🖍️', 'Colorie la boîte de la couleur que tu aimes.'], ['⭕', 'Découpe ou dessine quatre ronds : ce sont les roues.'], ['🧴', 'Colle les quatre roues sur les côtés.'], ['🪟', 'Dessine les fenêtres et les phares.'], ['🚗', 'Vroum vroum ! Ta voiture est prête.']]];
CRAFTS.montre = ['⌚', 'Ma montre en papier', [['📏', 'Coupe une bande de papier assez longue pour faire le tour de ton poignet.'], ['⭕', 'Dessine un grand rond au milieu : c’est le cadran.'], ['🔢', 'Écris les nombres de 1 à 12 autour du rond.'], ['🕐', 'Dessine une petite et une grande aiguille.'], ['🖍️', 'Colorie ta montre comme un super héros.'], ['⌚', 'Ferme la bande avec du scotch : il est l’heure de jouer !']]];
(function addUniverses() {
  const g = $('#ugrid'); if (!g) return;
  const add = (emoji, name, fn, img) => { const b = document.createElement('button'); b.className = 'ucard'; b.innerHTML = (img ? '<img src="assets/' + img + '_hub.webp" alt="">' : '<div style="font-size:56px;padding:14px 0">' + emoji + '</div>') + (img ? emoji + ' ' : '') + name; b.onclick = fn; g.appendChild(b); };
  [['🧸', 'Squishies', 'squishies'], ['🏎️', 'Voitures', 'voitures'], ['🦸', 'Super héros', 'heros'], ['⛏️', 'Craft', 'craft'], ['⚽', 'Joueurs de foot', 'joueurs'], ['🇲🇦', 'Barça · Real · Maroc', 'equipes'], ['🎭', 'Déguisements', 'deguises'], ['⌚', 'Montres', 'montres'], ['👀', 'Éveil', 'eveil'], ['🔬', 'Science', 'science']].forEach(([e, n, p]) => { ISLES.push({ hide: true, pool: p }); const i = ISLES.length - 1; add(e, n, () => startQuiz(i), p); });
  add('🧩', 'Puzzles', () => { show('puzzle', 'univers'); drawPuzzle(0); loadAlbumPz().then(() => { if (screen === 'puzzle' && pz) pzPick(pz.k); }); });
  add('🃏', 'Mémoire', () => { show('memo', 'univers'); drawMemo(); });
  add('✂️', 'Bricolage', () => { show('craft', 'univers'); drawCrafts(); });
})();
/* ---------- Niveau plus dur : 4 questions faciles puis 4 plus difficiles ---------- */
const hCnt = (e, w) => () => { const n = rnd(11, 20); return { txt: 'Combien de ' + w + ' ?', say: 'Combien de ' + w + ' ?', big: rep(e, n), ch: nums(n, 25) }; };
const hAdd = (e, w) => () => { const a = rnd(5, 12), b = rnd(3, 8); return { txt: 'Combien de ' + w + ' en tout ?', say: a + ' plus ' + b + ', ça fait combien ?', big: rep(e, a) + ' ➕ ' + rep(e, b), ch: nums(a + b, 25) }; };
const HARD = {
  squishies: [[['Si tu as 5 squishies et que tu en donnes 2, il t’en reste…', '3', ['2', '4', '7']], ['Quelle couleur obtient-on avec bleu et jaune ?', 'Vert', ['Rouge', 'Rose', 'Noir']], ['Un squishy est fait en…', 'Mousse', ['Fer', 'Verre']], ['Mou est le contraire de…', 'Dur', ['Gros', 'Petit']], ['Quelle forme a un donut ?', 'Rond', ['Carré', 'Triangle']]], [hCnt('🧸', 'squishies'), hAdd('🍩', 'squishies')]],
  voitures: [[['Que veut dire le feu orange ?', 'Attention', ['Fonce', 'Dors']], ['Qui n’a pas de moteur ?', '🚲', ['🚗', '🚌', '🏍️']], ['Quel véhicule roule sur des rails ?', '🚂', ['🚗', '✈️', '🚢']], ['Combien de roues ont 2 voitures ?', '8', ['4', '6', '10']], ['Où gare-t-on une voiture ?', 'Parking', ['Piscine', 'Cuisine']], ['Quel véhicule vole ?', '✈️', ['🚗', '🚂', '🚲']]], [hCnt('🚗', 'voitures'), hAdd('🚕', 'voitures')]],
  heros: [[['Un héros dit la vérité ou ment ?', 'Vérité', ['Ment', 'Boude']], ['Si un ami tombe, le héros…', 'L’aide', ['Rit', 'S’enfuit']], ['Par quelle lettre commence HÉROS ?', 'H', ['E', 'R', 'S']], ['Combien de syllabes dans « su-per » ?', '2', ['1', '3', '4']], ['Le contraire de courageux, c’est…', 'Peureux', ['Fort', 'Grand']]], [hCnt('⭐', 'étoiles de héros'), hAdd('⭐', 'étoiles')]],
  craft: [[['Si tu as 10 blocs et que tu en poses 4, il en reste…', '6', ['5', '7', '4']], ['Combien de faces a un cube ?', '6', ['4', '8', '12']], ['Que donne le bois ?', 'Planches', ['Verre', 'Eau']], ['Quel bloc flotte sur l’eau ?', '🪵', ['🪨', '⚙️', '🧱']], ['Une maison en briques, c’est…', 'Solide', ['Mou', 'Liquide']]], [hCnt('🟫', 'blocs'), hAdd('🟩', 'blocs')]],
  joueurs: [[['Combien de mi-temps dans un match ?', '2', ['1', '3', '4']], ['Qui marque les buts ?', 'Attaquant', ['Gardien', 'Arbitre']], ['Un tir au but s’appelle un…', 'Penalty', ['Gâteau', 'Ballon']], ['Le carton jaune veut dire…', 'Attention', ['Bravo', 'Dehors']], ['Combien de joueurs sur le terrain : 11 + 11 ?', '22', ['20', '21', '24']]], [hCnt('⚽', 'ballons'), hAdd('⚽', 'ballons')]],
  equipes: [[['Quelle étoile est sur le drapeau du Maroc ?', 'Verte', ['Jaune', 'Bleue']], ['Le Maroc est en…', 'Afrique', ['Europe', 'Asie']], ['Quelle langue parle-t-on en Espagne ?', 'Espagnol', ['Arabe', 'Chinois']], ['Quelle ville du Maroc est appelée la ville rouge ?', 'Marrakech', ['Rabat', 'Paris']], ['Combien de joueurs sur le terrain : 11 + 11 ?', '22', ['20', '21', '24']]], [hAdd('⚽', 'ballons')]],
  deguises: [[['Un pirate cherche un…', 'Trésor', ['Gâteau', 'Ballon']], ['Un cowboy monte sur un…', 'Cheval', ['Poisson', 'Nuage']], ['Un astronaute va sur la…', 'Lune', ['Mer', 'Route']], ['Un docteur soigne les…', 'Malades', ['Voitures', 'Arbres']], ['Une sorcière a un balai ou un ballon ?', 'Balai', ['Ballon', 'Bâton']]], [hCnt('🎩', 'chapeaux'), hAdd('👑', 'couronnes')]],
  montres: [[['Midi, c’est quelle heure ?', '12', ['6', '10', '24']], ['Combien de secondes dans une minute ?', '60', ['10', '30', '100']], ['Le contraire de matin, c’est…', 'Soir', ['Midi', 'Lundi']], ['Il est 2 h : dans 3 heures, il sera…', '5', ['4', '6', '7']], ['Combien de jours dans une semaine ?', '7', ['5', '10', '12']]], [clockQ, clockQ]],
  eveil: [[['Quelle saison a de la neige ?', 'Hiver', ['Été', 'Printemps']], ['Combien de mois dans une année ?', '12', ['10', '7', '30']], ['Quel mois vient après janvier ?', 'Février', ['Mars', 'Mai']], ['Qui donne le lait ?', '🐮', ['🐔', '🐷', '🐟']], ['Qui pond des œufs ?', '🐔', ['🐮', '🐶', '🐱']], ['Combien de pattes a un chat ?', '4', ['2', '6', '8']], ['Les oiseaux ont des…', 'Plumes', ['Écailles', 'Poils']]], [hCnt('🌸', 'fleurs')]],
  science: [[['Que devient l’eau qui chauffe beaucoup ?', 'Vapeur', ['Glace', 'Sable']], ['Combien de couleurs a l’arc-en-ciel ?', '7', ['3', '5', '10']], ['Qu’est-ce qui fait pousser une graine ?', 'Eau', ['Sucre', 'Sel']], ['Combien de pôles a un aimant ?', '2', ['1', '3', '4']], ['Qui est le plus grand : le Soleil ou la Lune ?', 'Soleil', ['Lune', 'Pareil']], ['Qui vit dans la mer ?', '🐋', ['🐘', '🐒', '🦒']], ['De quoi sont faits les nuages ?', 'Eau', ['Coton', 'Fumée']]], []]
};
Object.keys(HARD).forEach(k => {
  const easy = POOLS[k], [items, gens] = HARD[k];
  const hard = MIX(items, gens.length ? gens : [() => ({ txt: 'Combien font 6 + 5 ?', say: 'Combien font six plus cinq ?', big: '6 ➕ 5', ch: nums(11, 25) })]);
  POOLS[k] = () => [...easy().slice(0, 4), ...hard().slice(0, 4)];
});
/* ---------- Défis : 2 questions encore plus difficiles à la fin (10 questions au total) ---------- */
const DEFI = [
  () => { const a = rnd(6, 12), b = rnd(2, 5); return { txt: 'Combien en reste-t-il ?', say: a + ' moins ' + b + ', ça fait combien ?', big: a + ' ➖ ' + b, ch: nums(a - b, 20) }; },
  () => { const a = rnd(5, 18); return { txt: 'Quel nombre vient juste après ' + a + ' ?', say: 'Quel nombre vient juste après ' + a + ' ?', big: a + ' ➡️ ?', ch: nums(a + 1, 25) }; },
  () => { const a = rnd(4, 19); return { txt: 'Quel nombre vient juste avant ' + a + ' ?', say: 'Quel nombre vient juste avant ' + a + ' ?', big: '? ⬅️ ' + a, ch: nums(a - 1, 25) }; },
  () => { const s = pick([2, 5, 10]), a = rnd(1, 3) * s; return { txt: 'Continue la suite', say: 'Continue la suite. Quel nombre vient après ?', big: [a, a + s, a + 2 * s].join(' , ') + ' , ?', ch: nums(a + 3 * s, 40) }; },
  () => { const a = rnd(2, 6); return { txt: 'Combien font ' + a + ' + ' + a + ' ?', say: a + ' plus ' + a + ', ça fait combien ?', big: a + ' ➕ ' + a, ch: nums(2 * a, 20) }; },
  () => { const a = rnd(5, 9), b = rnd(10, 18); return { txt: 'Quel est le plus grand nombre ?', say: 'Quel est le plus grand nombre ?', big: a + ' ou ' + b, ch: shuf([{ t: String(b), ok: true }, { t: String(a), ok: false }]) }; },
];
Object.keys(HARD).forEach(k => {
  const prev = POOLS[k];
  POOLS[k] = () => { const q = prev(); return [...q, ...shuf(DEFI).slice(0, 2).map(f => f())]; };
});
(function(){
  const P=[0,1,2,3,4,5,6].map(i=>'assets/zk'+i+'.webp');
  $('#pgrid').innerHTML=P.map(p=>'<img src="'+p+'" alt="Zaki">').join('');
  $('#pgrid').addEventListener('click',e=>{ if(e.target.tagName==='IMG'){ $('#pbig img').src=e.target.src; $('#pbig').classList.add('on'); } });
  $('#pbig').addEventListener('click',()=>$('#pbig').classList.remove('on'));
  document.querySelectorAll('.zph').forEach(z=>{ z.src=pick(P); z.addEventListener('click',e=>{ e.stopPropagation(); show('photos', screen==='cabane'?'cabane':'cabane'); }); });
  const g=$('#ugrid'); if(g){ const b=document.createElement('button'); b.className='ucard'; b.innerHTML='<img src="assets/zk0.webp" alt="" style="aspect-ratio:1;max-height:150px;object-position:50% 30%">📸 Photos de Zakaria'; b.onclick=()=>show('photos','univers'); g.insertBefore(b,g.firstChild); }
})();
drawMap(); save(); renderAlbum();
document.body.addEventListener('pointerdown', () => { if (screen === 'room' && !window.__hello) { window.__hello = 1; tts('Bienvenue au royaume de Zakaria !'); } }, { once: true });
window.__game = { endQuiz, setQ: (o) => Object.assign(Q, o), ALLTEXTS, POOLS, startCraft, CRAFTS, SONGS, show, startQuiz, S, unlock, ISLES };

/* ---------- Puzzle : toucher deux morceaux pour les échanger ---------- */
const PZ = ['manga_pz', 'voitures_pz', 'dino_pz', 'fusee_pz', 'avion_hub', 'marrakech2_hub', 'foot_hub', 'noel_hub'];
let pz = null;
let PZA = [];
const pzN = () => PZ.length + PZA.length;
const pzUrl = i => i < PZ.length ? 'assets/' + PZ[i] + '.webp' : PZA[i - PZ.length];
async function loadAlbumPz() {
  try {
    const db = await new Promise((ok, ko) => { const r = indexedDB.open('zakaria-mes-images'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
    if (!db.objectStoreNames.contains('album')) { db.close(); return; }
    const all = await new Promise((ok, ko) => { const r = db.transaction('album').objectStore('album').getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); db.close();
    const out = [];
    for (const it of [...all.filter(x => x.puz), ...all.filter(x => !x.puz).slice(-6).reverse()]) {
      try {
        const bmp = await createImageBitmap(it.blob), W = 900, H = 600, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
        const kc = Math.max(W / bmp.width, H / bmp.height); x.filter = 'blur(24px)'; x.drawImage(bmp, (W - bmp.width * kc) / 2, (H - bmp.height * kc) / 2, bmp.width * kc, bmp.height * kc); x.filter = 'none';
        const kf = Math.min(W / bmp.width, H / bmp.height); x.drawImage(bmp, (W - bmp.width * kf) / 2, (H - bmp.height * kf) / 2, bmp.width * kf, bmp.height * kf);
        const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); out.push(URL.createObjectURL(b));
      } catch (e) {}
    }
    PZA.forEach(u => URL.revokeObjectURL(u)); PZA = out;
  } catch (e) {}
}
function drawPuzzle(k) {
  pzPick(k);
  const [C, R] = [[3, 2], [4, 3], [5, 4]][Math.min(S.pzLv || 0, 2)];
  let order; do { order = shuf(Array.from({ length: C * R }, (_, i) => i)); } while (order.every((v, i) => v === i));
  pz = { k, C, R, order, sel: null, over: false }; $('#pzmsg').textContent = 'Touche 2 morceaux pour les échanger';
  renderPuzzle();
}
function pzPick(k) {
  $('#pzpick').innerHTML = Array.from({ length: pzN() }, (_, i) => '<button class="' + (i === k ? 'on' : '') + '" data-i="' + i + '"><img src="' + pzUrl(i) + '" alt=""></button>').join('');
  $('#pzpick').querySelectorAll('button').forEach(b => b.onclick = () => drawPuzzle(+b.dataset.i));
}
function renderPuzzle() {
  const box = $('#pzbox'); box.innerHTML = ''; box.style.gridTemplateColumns = 'repeat(' + pz.C + ',1fr)'; box.style.gap = pz.C > 3 ? '2px' : '3px';
  pz.order.forEach((v, pos) => {
    const d = document.createElement('div'); d.style.backgroundImage = 'url(' + pzUrl(pz.k) + ')';
    d.style.backgroundSize = pz.C * 100 + '% ' + pz.R * 100 + '%'; d.style.backgroundPosition = (v % pz.C) * 100 / (pz.C - 1) + '% ' + Math.floor(v / pz.C) * 100 / (pz.R - 1) + '%'; if (pz.sel === pos) d.className = 'sel';
    d.onclick = () => {
      if (pz.over) return;
      if (pz.sel == null) { pz.sel = pos; return renderPuzzle(); }
      const a = pz.sel; pz.sel = null; [pz.order[a], pz.order[pos]] = [pz.order[pos], pz.order[a]]; renderPuzzle();
      if (pz.order.every((x, i) => x === i)) { pz.over = true; S.stars += 2; S.pzLv = Math.min((S.pzLv || 0) + 1, 2); save(); $('#pzmsg').textContent = '🎉 Bravo !'; const p = pick(PRAISE); papa(p[0], p[1]); setTimeout(() => drawPuzzle((pz.k + 1) % pzN()), 2200); }
    };
    box.appendChild(d);
  });
}

/* ---------- Mémoire : retrouver les paires ---------- */
let mm = null;
function drawMemo() {
  const np = [6, 8, 10, 12][Math.min(Math.floor((S.mmWins || 0) / 3), 3)];
  const em = shuf(['✈️', '🕌', '⚽', '🎄', '⛄', '🚒', '🐱', '🧱', '🦁', '🚀', '🍎', '🐶', '🌈', '🚗']).slice(0, np);
  clearInterval(window.__mmT);
  mm = { cards: shuf([...em, ...em]), up: [], found: 0, lock: false, np, t0: 0 };
  let tb = document.getElementById('mmtime');
  if (!tb) { tb = document.createElement('div'); tb.id = 'mmtime'; tb.style.cssText = 'font:900 clamp(22px,5vw,34px) system-ui;text-align:center;color:#fff;background:linear-gradient(#ff9f1c,#ff6b35);border-radius:999px;padding:4px 18px;margin:4px auto;width:fit-content;box-shadow:0 3px 0 rgba(0,0,0,.2)'; $('#mmsg').parentNode.insertBefore(tb, $('#mmsg')); }
  const fmt = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  const bk = 'p' + np; S.mmBest = S.mmBest || {};
  const showT = t => { tb.textContent = '⏱️ ' + fmt(t) + (S.mmBest[bk] ? '  ·  🏆 ' + fmt(S.mmBest[bk]) : ''); };
  showT(0);
  const cols = np === 12 ? 6 : np === 10 ? 5 : 4, rows = Math.ceil(np * 2 / cols);
  $('#mgrid').style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))'; $('#mgrid').className = cols === 5 ? 'c5' : cols === 6 ? 'c6' : ''; $('#mgrid').style.width = 'min(96vw,860px,calc((100vh - 150px)*' + cols + '/' + rows + '))';
  $('#mmsg').textContent = 'Retrouve les paires'; const g = $('#mgrid'); g.innerHTML = '';
  mm.cards.forEach((e, i) => {
    const b = document.createElement('button'); b.textContent = e;
    b.onclick = () => {
      if (mm.lock || b.classList.contains('up') || b.classList.contains('ok')) return;
      b.classList.add('up'); mm.up.push(i);
      if (!mm.t0) { mm.t0 = Date.now(); window.__mmT = setInterval(() => { if (!document.getElementById('mmtime') || !document.getElementById('mmtime').offsetParent) { clearInterval(window.__mmT); return; } showT(Math.floor((Date.now() - mm.t0) / 1000)); }, 250); }
      if (mm.up.length < 2) return;
      const [x, y] = mm.up; mm.up = []; const bs = g.children;
      if (mm.cards[x] === mm.cards[y]) { bs[x].className = bs[y].className = 'ok'; if (++mm.found === mm.np) { clearInterval(window.__mmT); const el = Math.max(1, Math.round((Date.now() - mm.t0) / 1000)); const rec = !S.mmBest[bk] || el < S.mmBest[bk]; if (rec) S.mmBest[bk] = el; showT(el); S.stars += 2; S.mmWins = (S.mmWins || 0) + 1; save(); $('#mmsg').textContent = rec ? '🎉 Bravo ! Nouveau record ! 🏆' : '🎉 Bravo !'; const p = pick(PRAISE); papa(p[0], p[1]); setTimeout(drawMemo, 2500); } }
      else { mm.lock = true; setTimeout(() => { bs[x].className = bs[y].className = ''; mm.lock = false; }, 900); }
    };
    g.appendChild(b);
  });
}

/* ---------- Espace parents : son, durée de jeu, gros boutons ---------- */
S.set = S.set || { mute: false, limit: 0, big: false }; S.use = S.use || { d: '', s: 0 };
const LIMITS = [0, 15, 20, 30];
function applySet() { document.body.classList.toggle('big', !!S.set.big); }
function today() { return new Date().toISOString().slice(0, 10); }
function gate(then) {
  const a = rnd(12, 19), b = rnd(3, 6); const box = $('#parq'); $('#parpanel').style.display = 'none'; box.style.display = '';
  box.innerHTML = 'Question pour les grands :<br>' + a + ' × ' + b + ' = ?<br><br><input id="pans" type="number" inputmode="numeric"> <button class="btn" id="pok">OK</button> <button class="btn" id="pno">Retour</button>';
  document.querySelectorAll('.screen').forEach(e => { if (e.id !== 'timeup') e.classList.remove('on-par'); }); $('#par').classList.add('on');
  $('#pno').onclick = () => $('#par').classList.remove('on');
  $('#pok').onclick = () => { if (+$('#pans').value === a * b) { box.style.display = 'none'; then(); } else { $('#pans').value = ''; box.firstChild.textContent = 'Essaie encore :'; } };
}
function panel() {
  const p = $('#parpanel'); p.style.display = 'flex'; const set = S.set;
  const draw = () => {
    $('#pSound').textContent = set.mute ? '🔇 Son coupé' : '🔊 Son activé';
    $('#pLimit').textContent = '⏱️ Durée par jour : ' + (set.limit ? set.limit + ' min' : 'sans limite');
    $('#pBig').textContent = set.big ? '🔲 Gros boutons : oui' : '🔲 Gros boutons : non';
    $('#pUsed').textContent = 'Aujourd’hui : ' + Math.round(S.use.s / 60) + ' min de jeu';
  };
  $('#pSound').onclick = () => { set.mute = !set.mute; save(); draw(); };
  $('#pLimit').onclick = () => { set.limit = LIMITS[(LIMITS.indexOf(set.limit) + 1) % LIMITS.length]; save(); draw(); };
  $('#pBig').onclick = () => { set.big = !set.big; save(); applySet(); draw(); };
  $('#pClose').onclick = () => { $('#par').classList.remove('on'); checkTime(); };
  draw();
}
function checkTime() {
  if (S.set.limit && S.use.d === today() && S.use.s >= S.set.limit * 60) { $('#timeup').classList.add('on'); try { if (cur) cur.pause(); } catch (e) {} }
  else $('#timeup').classList.remove('on');
}
$('#bPar').onclick = () => gate(panel);
$('#tuPar').onclick = () => gate(() => { S.use.s = Math.max(0, S.set.limit * 60 - 300); save(); panel(); });
setInterval(() => {
  if (document.hidden) return; if (S.use.d !== today()) S.use = { d: today(), s: 0 };
  if ($('#par').classList.contains('on')) return; S.use.s++; if (S.use.s % 15 === 0) save(); checkTime();
}, 1000);
applySet(); checkTime();
