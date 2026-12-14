// Le grand défilé de Hajar : la poupée porte vraiment les vêtements choisis (calques par pose), puis défile sur un podium.
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { asset } from './asset.js';
import { shuffle, qcm } from './workshop.js';

const CATS = [['robes', '👗', 'Robes'], ['hauts', '👚', 'Hauts'], ['bas', '🩳', 'Bas'], ['vestes', '🧥', 'Vestes'], ['chaussures', '👟', 'Chaussures'],
  ['sacs', '👜', 'Sacs'], ['coiffures', '💇‍♀️', 'Coiffures'], ['accessoires', '🎀', 'Accessoires'], ['bijoux', '💎', 'Bijoux']];
// ordre d'empilement des calques (du dessous vers le dessus)
const Z = ['bas', 'chaussures', 'hauts', 'robes', 'bijoux', 'vestes', 'sacs', 'coiffures', 'accessoires'];
const PODIUMS = [['palais', '👑 Le palais royal'], ['doudous', '🧸 Le podium des doudous'], ['roses', '🌹 Le jardin des roses'], ['glace', '❄️ Le palais de glace'],
  ['licornes', '🦄 Le royaume des licornes'], ['paris', '🗼 Paris'], ['plage', '🏝️ La plage'], ['medina', '🕌 La médina'], ['voielactee', '🌌 La Voie lactée'], ['hiver', '🎄 Le palais de l’hiver']];
const V = (n) => `assets/defile/voix/${n}.mp3`;
const A = (p) => asset(`assets/defile/${p}`);

let CAT = null;
async function catalogue() { if (!CAT) CAT = await fetch(A('catalog.json')).then((r) => r.json()); return CAT; }
const ST = () => { const b = S.get(); b.defile = b.defile || { tenue: {}, album: [], podium: 'palais', n: 0 }; const d = b.defile; d.tenue = d.tenue || {}; d.album = d.album || []; return d; };

let root = null, music = null, timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const voix = (n, vol = 1) => Voice.playUrl(V(n), { volume: vol, solo: true });
function musique(on) {
  try {
    if (on) { if (!music) { music = new Audio(A('musique.mp3')); music.loop = true; music.volume = 0.28; } music.currentTime = 0; const p = music.play(); if (p && p.catch) p.catch(() => {}); }
    else if (music) music.pause();
  } catch (e) { /* */ }
}

/** Poupée : 3 piles (une par pose) de calques superposés ; on montre la pose voulue. */
function poupee(items, tenue) {
  const el = h('div', { class: 'df-doll' });
  const stacks = [1, 2, 3].map((p) => {
    const st = h('div', { class: 'df-stack', 'data-pose': p }, h('img', { class: 'df-base', src: A(`poupee/base_${p}.webp`), alt: '' }));
    Z.forEach((c) => { const id = tenue[c]; const it = id && items[id]; const b = it && it.p && it.p[p]; if (!b) return;
      st.append(h('img', { class: 'df-lay', src: A(`calques/${id}_${p}.webp`), alt: '', style: `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%` })); });
    return st; });
  el.append(...stacks);
  el.pose = (p) => stacks.forEach((s) => s.classList.toggle('on', +s.dataset.pose === p));
  el.pose(1);
  return el;
}

const nomDe = (items, tenue, c) => (tenue[c] && items[tenue[c]] ? items[tenue[c]].nom : '');

// ---------- les coulisses : habiller Hajar ----------
function coulisses(items) {
  const st = ST(); let cat = 'robes';
  const scene = h('div', { class: 'df-coul' }, h('img', { class: 'df-bg', src: A('podiums/coulisses.webp'), alt: '' }));
  const holder = h('div', { class: 'df-dollbox' }); scene.append(holder);
  const say = h('div', { class: 'df-say', 'aria-live': 'polite' });
  const grid = h('div', { class: 'df-grid' });
  const tabs = h('div', { class: 'df-tabs' });
  const draw = () => { holder.replaceChildren(poupee(items, st.tenue)); };
  const list = () => {
    tabs.replaceChildren(...CATS.map(([k, e, l]) => h('button', { class: 'btn small' + (k === cat ? ' primary' : ''), type: 'button', 'data-testid': 'df-cat-' + k, onclick: () => { cat = k; list(); Sfx.tap(); } }, `${e} ${l}`)));
    const L = Object.values(items).filter((it) => it.cat === cat);
    grid.replaceChildren(h('button', { class: 'df-item none' + (!st.tenue[cat] ? ' on' : ''), type: 'button', onclick: () => { delete st.tenue[cat]; S.save(); draw(); list(); Sfx.tap(); } }, h('span', null, '🚫'), h('small', null, 'Rien')),
      ...L.map((it) => h('button', { class: 'df-item' + (st.tenue[cat] === it.id ? ' on' : ''), type: 'button', title: it.nom, 'data-testid': 'df-it-' + it.id, onclick: () => {
        st.tenue[cat] = it.id;
        if (cat === 'robes') { delete st.tenue.hauts; delete st.tenue.bas; }
        if (cat === 'hauts' || cat === 'bas') delete st.tenue.robes;
        S.save(); draw(); list(); Sfx.tap(); say.textContent = `✨ ${it.nom}`; } }, h('img', { src: A(`vignettes/${it.id}.webp`), alt: '', loading: 'lazy' }), h('small', null, it.nom))));
  };
  const podSel = h('div', { class: 'df-pods' }, ...PODIUMS.map(([k, l]) => h('button', { class: 'df-pod' + (st.podium === k ? ' on' : ''), type: 'button', 'data-testid': 'df-pod-' + k, onclick: (e) => { st.podium = k; S.save(); podSel.querySelectorAll('.df-pod').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); Sfx.tap(); } },
    h('img', { src: A(`podiums/${k}_mini.webp`), alt: '' }), h('small', null, l))));
  const go = h('button', { class: 'btn primary big', type: 'button', 'data-testid': 'df-go', onclick: () => {
    const n = Object.keys(st.tenue).length; if (n < 2) { say.textContent = 'Choisis au moins deux choses avant de défiler !'; Sfx.tap(); return; }
    defile(items); } }, '✨ C’est parti pour le défilé !');
  const albumBtn = h('button', { class: 'btn small', type: 'button', onclick: () => album(items) }, `📸 Mon album (${st.album.length})`);
  const hasard = h('button', { class: 'btn small', type: 'button', onclick: () => {
    const pick = (c) => { const L = Object.values(items).filter((it) => it.cat === c); return L[Math.floor(Math.random() * L.length)].id; };
    st.tenue = {}; if (Math.random() < 0.5) st.tenue.robes = pick('robes'); else { st.tenue.hauts = pick('hauts'); st.tenue.bas = pick('bas'); }
    ['chaussures', 'sacs', 'coiffures'].forEach((c) => { st.tenue[c] = pick(c); }); if (Math.random() < 0.5) st.tenue.vestes = pick('vestes'); if (Math.random() < 0.6) st.tenue.bijoux = pick('bijoux');
    S.save(); draw(); list(); Sfx.tap(); say.textContent = '🎲 Une tenue surprise !'; } }, '🎲 Surprise');
  const vider = h('button', { class: 'btn small', type: 'button', onclick: () => { st.tenue = {}; S.save(); draw(); list(); } }, '🧺 Tout enlever');
  root.body.replaceChildren(h('div', { class: 'df-wrap' }, scene,
    h('div', { class: 'df-side' }, h('h2', null, '🎀 Les coulisses du défilé'), tabs, grid, h('div', { class: 'df-row' }, hasard, vider, albumBtn), h('h3', null, 'Choisis ton podium'), podSel, say, h('div', { class: 'df-row' }, go))));
  draw(); list();
  if (!st.vu) { st.vu = 1; S.save(); later(() => voix('muezza'), 500); }
}

// ---------- le défilé ----------
function defile(items) {
  const st = ST(); clearTimers(); st.n = (st.n || 0) + 1; S.save();
  const stage = h('div', { class: 'df-stage' }, h('img', { class: 'df-bg', src: A(`podiums/${st.podium}.webp`), alt: '' }));
  const spots = h('div', { class: 'df-spots', 'aria-hidden': 'true' }, h('i'), h('i'));
  const walker = h('div', { class: 'df-walker' }); const doll = poupee(items, st.tenue); walker.append(doll);
  const rideau = h('div', { class: 'df-rideau', 'aria-hidden': 'true' }, h('i'), h('i'));
  const fx = h('div', { class: 'df-fx', 'aria-hidden': 'true' });
  const bulle = h('div', { class: 'df-bulle', 'aria-live': 'polite' });
  const btns = h('div', { class: 'df-btns' });
  stage.append(spots, walker, fx, rideau, bulle);
  root.body.replaceChildren(h('div', { class: 'df-show' }, stage, btns, h('div', { class: 'df-row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { musique(false); clearTimers(); coulisses(items); } }, '⬅️ Retour aux coulisses'))));
  const parle = (qui, txt, n) => { bulle.replaceChildren(h('b', null, qui + ' : '), txt); bulle.classList.add('on'); if (n) voix(n); };
  const confettis = (k = 40) => { for (let i = 0; i < k; i++) { const c = h('span', { class: 'df-conf' }, ['✨', '🌟', '💖', '🎀', '💜', '⭐'][i % 6]); c.style.cssText = `left:${Math.random() * 100}%;--d:${1.6 + Math.random() * 1.6}s;--x:${(Math.random() - 0.5) * 120}px`; fx.append(c); setTimeout(() => c.remove(), 3600); } };
  // marche : on alterne les poses 1 et 2 pendant l'avancée sur le podium
  let pas = null;
  const marche = (on) => { clearInterval(pas); if (on) { let k = 0; pas = setInterval(() => { k++; doll.pose(k % 2 ? 2 : 1); walker.style.setProperty('--bob', k % 2 ? '-1.2%' : '0%'); }, 380); timers.push(pas); } else doll.pose(1); };
  musique(true);
  later(() => { rideau.classList.add('open'); Sfx.tap(); }, 300);
  later(() => parle('La présentatrice', '« Mesdames et messieurs, les doudous ! Voici le grand défilé de Hajar ! »', 'p1'), 1100);
  later(() => { walker.classList.add('go'); marche(true); parle('Hajar', '« J’arrive ! Comment tu trouves mes chaussures ? »', 'hajar1'); }, 6400);
  later(() => parle('La présentatrice', '« Applaudissez bien fort notre styliste : Hajar ! »', 'p2'), 10200);
  later(() => { marche(false); doll.pose(3); confettis(); Sfx.win(); parle('Hajar', '« Tadaaa ! Merci tout le monde ! »', 'hajar2'); }, 14600);
  later(() => { doll.pose(1); parle('Soumaya', '« Waouh Hajar ! J’adore ta tenue ! »', 'soumaya'); }, 17600);
  later(() => { parle('La présentatrice', '« Quelle tenue magnifique ! Bravo Hajar ! »', 'p3'); boutons(); }, 20400);

  function boutons() {
    const b = (e, l, f, id) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'df-b-' + id, onclick: () => { Sfx.tap(); f(); } }, `${e} ${l}`);
    const zoom = (cls, ms = 2600) => { walker.classList.add(cls); later(() => walker.classList.remove(cls), ms); };
    btns.replaceChildren(
      b('👋', 'Saluer', () => { doll.pose(3); voix('hajar2'); later(() => doll.pose(1), 2200); }, 'saluer'),
      b('🔄', 'Tourner', () => zoom('turn', 1300), 'tourner'),
      b('💃', 'Danser', () => { zoom('dance', 2600); let k = 0; const t = setInterval(() => { doll.pose(++k % 3 + 1); if (k > 6) { clearInterval(t); doll.pose(1); } }, 330); timers.push(t); }, 'danser'),
      b('👟', 'Mes chaussures', () => { zoom('zfeet'); voix('hajar1'); }, 'chaussures'),
      st.tenue.sacs ? b('👜', 'Mon sac', () => { zoom('zbag'); voix('hajar3'); }, 'sac') : '',
      b('😘', 'Bisou', () => { for (let i = 0; i < 8; i++) { const c = h('span', { class: 'df-coeur' }, '💖'); c.style.cssText = `left:${42 + Math.random() * 16}%;--x:${(Math.random() - 0.5) * 200}px`; fx.append(c); setTimeout(() => c.remove(), 2200); } }, 'bisou'),
      b('🐱', 'Muezza', () => { const m = h('img', { class: 'df-mz', src: asset('assets/sprites/mimi/blanc/joie.webp'), alt: 'Muezza' }); stage.append(m); voix('muezza'); later(() => m.remove(), 5200); }, 'muezza'),
      b('👦', 'Zakaria', () => parle('Zakaria', '« Moi aussi, je veux défiler ! »', 'zakaria'), 'zakaria'),
      b('👨', 'Papa', () => { parle('Papa', '« Bravo ma princesse ! Je suis fier de toi ! »', 'papa'); confettis(24); }, 'papa'),
      b('📸', 'Photo', () => { stage.classList.add('flash'); later(() => stage.classList.remove('flash'), 500); st.album.push({ t: { ...st.tenue }, p: st.podium, at: Date.now() }); st.album = st.album.slice(-24); S.save(); Sfx.win(); parle('📸', 'Clic ! La photo est rangée dans ton album.'); }, 'photo'),
      b('📝', 'Le carnet de la styliste', () => carnet(items), 'carnet'));
  }
}

// ---------- après le défilé : lecture et compréhension ----------
function carnet(items) {
  const st = ST(); musique(false); clearTimers();
  const t = st.tenue; const tous = Object.values(items);
  const autres = (c, n = 2) => shuffle(tous.filter((it) => it.cat === c && it.id !== t[c])).slice(0, n).map((it) => it.nom);
  const Q = [];
  if (t.chaussures) Q.push({ q: 'Qu’est-ce que Hajar porte aux pieds ?', opts: [nomDe(items, t, 'chaussures'), ...autres('chaussures')], why: `Elle porte : ${nomDe(items, t, 'chaussures')}.` });
  if (t.robes) Q.push({ q: 'Quelle robe Hajar a-t-elle choisie ?', opts: [nomDe(items, t, 'robes'), ...autres('robes')], why: `C’est : ${nomDe(items, t, 'robes')}.` });
  if (t.hauts) Q.push({ q: 'Quel haut Hajar porte-t-elle ?', opts: [nomDe(items, t, 'hauts'), ...autres('hauts')], why: `C’est : ${nomDe(items, t, 'hauts')}.` });
  if (t.sacs) Q.push({ q: 'Que tient Hajar dans sa main ?', opts: [nomDe(items, t, 'sacs'), ...autres('sacs')], why: `Son sac : ${nomDe(items, t, 'sacs')}.` });
  if (t.coiffures) Q.push({ q: 'Quelle est sa coiffure ?', opts: [nomDe(items, t, 'coiffures'), ...autres('coiffures')], why: `Sa coiffure : ${nomDe(items, t, 'coiffures')}.` });
  if (t.vestes) Q.push({ q: 'Quelle veste porte-t-elle ?', opts: [nomDe(items, t, 'vestes'), ...autres('vestes')], why: `Sa veste : ${nomDe(items, t, 'vestes')}.` });
  const pod = (PODIUMS.find((p) => p[0] === st.podium) || PODIUMS[0])[1];
  Q.push({ q: 'Où se passait le défilé ?', opts: [pod.replace(/^\S+\s/, ''), ...shuffle(PODIUMS.filter((p) => p[0] !== st.podium)).slice(0, 2).map((p) => p[1].replace(/^\S+\s/, ''))], why: `Le défilé avait lieu : ${pod.replace(/^\S+\s/, '')}.` });
  const say = h('div', { class: 'df-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const fiche = h('div', { class: 'df-fiche' }, h('h3', null, '📝 Le carnet de la styliste'), h('p', null, 'Aujourd’hui, Hajar a défilé. Elle portait :'),
    h('ul', null, ...CATS.filter(([c]) => t[c]).map(([c, e]) => h('li', null, `${e} ${nomDe(items, t, c)}`))));
  const host = h('div');
  root.body.replaceChildren(h('div', { class: 'df-carnet' }, h('div', { class: 'df-mini' }, poupee(items, t)), h('div', null, fiche, h('div', { class: 'df-row' }, h('button', { class: 'btn small', type: 'button', onclick: () => Voice.speak('Aujourd’hui, Hajar a défilé. Elle portait : ' + CATS.filter(([c]) => t[c]).map(([c]) => nomDe(items, t, c)).join(', ') + '.') }, '🔊 Écouter')), host, say,
    h('div', { class: 'df-row' }, h('button', { class: 'btn small', type: 'button', onclick: () => coulisses(items) }, '⬅️ Retour aux coulisses')))));
  qcm(host, talk, shuffle(Q).slice(0, 4), (o) => { if (o >= 3) { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + 2; b.coins += 4; S.save(); Sfx.win(); } });
}

// ---------- l'album des défilés ----------
function album(items) {
  const st = ST(); clearTimers();
  const L = st.album.slice().reverse();
  root.body.replaceChildren(h('div', { class: 'df-album' }, h('h2', null, `📸 Mon album de défilés (${L.length})`),
    L.length ? h('div', { class: 'df-agrid' }, ...L.map((p) => h('figure', null, h('div', { class: 'df-polo' }, h('img', { class: 'df-bg', src: A(`podiums/${p.p}_mini.webp`), alt: '' }), poupee(items, p.t)),
      h('figcaption', null, (PODIUMS.find((x) => x[0] === p.p) || ['', ''])[1], h('br'), h('button', { class: 'btn small', type: 'button', onclick: () => { st.tenue = { ...p.t }; st.podium = p.p; S.save(); coulisses(items); } }, '👗 Remettre cette tenue')))))
      : h('p', null, 'Ton album est vide : prends une photo pendant le défilé !'),
    h('div', { class: 'df-row' }, h('button', { class: 'btn small', type: 'button', onclick: () => coulisses(items) }, '⬅️ Retour aux coulisses'))));
}

function fermer() { musique(false); clearTimers(); Voice.stop(); if (root) { root.remove(); root = null; } document.removeEventListener('keydown', esc); }
function esc(e) { if (e.key === 'Escape') fermer(); }

export async function open() {
  if (root) fermer();
  root = h('div', { class: 'df-root', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Le grand défilé de Hajar' });
  root.body = h('div', { class: 'df-body' }, h('p', { class: 'df-load' }, '✨ Les coulisses s’ouvrent…'));
  root.append(h('button', { class: 'btn ghost df-x', type: 'button', 'aria-label': 'Fermer', 'data-testid': 'df-close', onclick: fermer }, '✕'), root.body);
  document.body.append(root); document.addEventListener('keydown', esc);
  const items = await catalogue().then((c) => Object.fromEntries(c.items.filter((it) => it.p && it.p[1]).map((it) => [it.id, it])));
  if (root) coulisses(items);
}
