// « Mon premier dessin animé » (studio de dessin) — Hajar choisit un décor, ses personnages et leurs actions,
// enregistre sa voix (micro de l'appareil, gardé seulement sur l'appareil) puis regarde son film de 15 secondes.
// Les films sont rangés dans sa vidéothèque (réglages dans la sauvegarde, voix dans IndexedDB « ha-prive »).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst } from './workshop.js';

const DECORS = [['plage', 'La plage', 'plage_hajar'], ['palais', 'Le palais', 'palais_etoiles'], ['foret', 'La forêt', 'foret'], ['nuages', 'Les nuages', 'royaume_nuages'], ['chambre', 'Ma chambre', 'chambre_hajar'], ['ski', 'La neige', 'piste_ski'], ['place', 'La médina', 'place_fete'], ['ocean', 'L’océan', 'ocean']];
const PERSOS = [['hajar', 'Hajar', 'img', 'assets/sprites/soumaya/face.webp'], ['muezza', 'Muezza', 'img', 'assets/sprites/mimi/blanc/joie.webp'], ['soumaya', 'Soumaya', 'img', 'assets/sprites/hajar/face.webp'], ['zakaria', 'Zakaria', 'img', 'assets/sprites/zakaria/face.webp'],
  ['licorne', 'La licorne', 'emo', '🦄'], ['lumina', 'Lumina la fée', 'emo', '🧚'], ['doudou', 'Le doudou', 'emo', '🧸'], ['dragon', 'Le bébé dragon', 'emo', '🐉']];
const ACTIONS = [['danse', '💃 Danser'], ['saute', '🦘 Sauter'], ['marche', '🚶 Marcher'], ['tourne', '🌀 Tourner'], ['vole', '🕊️ Voler'], ['rebond', '🏀 Rebondir'], ['dort', '😴 Dormir'], ['coucou', '👋 Faire coucou']];
const DUR = 15;

const DB = () => new Promise((res, rej) => { const r = indexedDB.open('ha-prive', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const dbGet = async (k) => { try { const d = await DB(); return await new Promise((res) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; } };
const dbSet = async (k, v) => { try { const d = await DB(); await new Promise((res, rej) => { const tx = d.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); } catch (e) { /* stockage indisponible */ } };
const films = () => { const b = S.get(); b.films = b.films || []; return b.films; };

function persoNode(p, act, i, n) {
  const [, nom, kind, src] = PERSOS.find((x) => x[0] === p) || PERSOS[0];
  const el = h('div', { class: 'fm-perso fm-' + act, style: `left:${((i + 1) * 100) / (n + 1)}%;animation-delay:${i * 0.35}s`, title: nom }, kind === 'img' ? h('img', { src, alt: nom }) : h('span', { class: 'fm-emo' }, src));
  return el;
}
function stage(f, small) {
  const dec = DECORS.find((d) => d[0] === f.decor) || DECORS[0];
  return h('div', { class: 'fm-stage' + (small ? ' small' : ''), style: `background-image:url(assets/scenes/${dec[2]}.webp)` }, ...f.persos.map((p, i) => persoNode(p, f.actions[i] || 'danse', i, f.persos.length)));
}

function play(body, talk, f, back) {
  Voice.stop();
  const st = stage(f), title = h('div', { class: 'fm-title' }, '🎬 ' + (f.titre || 'Mon film')), bar = h('div', { class: 'fm-bar' }, h('i'));
  const box = h('div', { class: 'fm-screen' }, st, title, bar);
  body.replaceChildren(box, h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => { stop(); back(); } }, '⏹️ Arrêter')));
  let audio = null, t0 = performance.now(), raf = 0;
  const stop = () => { cancelAnimationFrame(raf); if (audio) { audio.pause(); audio = null; } };
  if (f.voix) dbGet('film-voix-' + f.id).then((blob) => { if (blob && box.isConnected) { audio = new Audio(URL.createObjectURL(blob)); audio.play().catch(() => {}); } });
  else talk('Silence, ça tourne !');
  const tick = () => { const u = Math.min(1, (performance.now() - t0) / (DUR * 1000)); bar.firstChild.style.width = (u * 100) + '%'; if (u < 1 && box.isConnected) raf = requestAnimationFrame(tick); else if (box.isConnected) { stop(); Sfx.win(); burst(body); title.textContent = '⭐ Fin ⭐'; body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => play(body, talk, f, back) }, '🔁 Revoir'), h('button', { class: 'btn', type: 'button', onclick: back }, '📚 Ma vidéothèque'))); } };
  raf = requestAnimationFrame(tick);
}

function creer(body, talk) {
  const f = { id: Date.now().toString(36), decor: null, persos: [], actions: [], titre: '', voix: false };
  let rec = null, chunks = [], blob = null;
  const step = (n) => {
    if (n === 1) {
      talk('Étape 1 : je choisis mon décor.');
      body.replaceChildren(h('p', { class: 'prompt' }, '🏞️ Étape 1 — Je choisis mon décor'), h('div', { class: 'fm-grid' }, ...DECORS.map(([k, l, img]) => h('button', { class: 'fm-card', type: 'button', onclick: () => { f.decor = k; step(2); } }, h('img', { src: `assets/scenes/${img}.webp`, alt: l, loading: 'lazy' }), h('span', null, l)))));
    } else if (n === 2) {
      talk('Étape 2 : je choisis mes personnages. Jusqu’à trois !');
      const ok = h('button', { class: 'btn primary', type: 'button', disabled: true, onclick: () => step(3) }, 'Suivant →');
      const btns = PERSOS.map(([k, l, kind, src]) => { const b = h('button', { class: 'fm-card perso', type: 'button', onclick: () => { const i = f.persos.indexOf(k); if (i >= 0) f.persos.splice(i, 1); else if (f.persos.length < 3) f.persos.push(k); btns.forEach((x, j) => x.classList.toggle('on', f.persos.includes(PERSOS[j][0]))); ok.disabled = !f.persos.length; } }, kind === 'img' ? h('img', { src, alt: l }) : h('span', { class: 'fm-emo' }, src), h('span', null, l)); return b; });
      body.replaceChildren(h('p', { class: 'prompt' }, '🧸 Étape 2 — Je choisis mes personnages (1 à 3)'), h('div', { class: 'fm-grid' }, ...btns), h('div', { class: 'actions' }, ok));
    } else if (n === 3) {
      talk('Étape 3 : je choisis ce que font mes personnages.');
      f.actions = f.persos.map(() => 'danse');
      const prev = h('div'); const upd = () => prev.replaceChildren(stage(f, true));
      const rows = f.persos.map((p, i) => { const nom = PERSOS.find((x) => x[0] === p)[1]; const bs = ACTIONS.map(([a, l]) => h('button', { class: 'btn small' + (a === 'danse' ? ' primary' : ''), type: 'button', onclick: () => { f.actions[i] = a; bs.forEach((b, j) => b.classList.toggle('primary', ACTIONS[j][0] === a)); upd(); } }, l)); return h('div', { class: 'fm-row' }, h('b', null, nom + ' :'), h('div', { class: 'actions wrap' }, ...bs)); });
      upd();
      body.replaceChildren(h('p', { class: 'prompt' }, '🎭 Étape 3 — Je choisis leurs actions'), prev, ...rows, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => step(4) }, 'Suivant →')));
    } else if (n === 4) {
      talk('Étape 4 : je donne un titre à mon film et j’enregistre ma voix pour raconter l’histoire.');
      const inp = h('input', { class: 'fm-input', type: 'text', maxlength: 40, placeholder: 'Le titre de mon film', value: f.titre, oninput: (e) => { f.titre = e.target.value; } });
      const info = h('small', { class: 'muted' }, 'Ta voix reste seulement sur cet appareil. 15 secondes maximum.');
      const recBtn = h('button', { class: 'btn', type: 'button', onclick: async () => {
        if (rec && rec.state === 'recording') { rec.stop(); return; }
        try {
          const ms = await navigator.mediaDevices.getUserMedia({ audio: true }); chunks = []; rec = new MediaRecorder(ms);
          rec.ondataavailable = (e) => chunks.push(e.data);
          rec.onstop = () => { ms.getTracks().forEach((t) => t.stop()); blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); f.voix = true; recBtn.textContent = '🎙️ Recommencer'; info.textContent = '✅ Voix enregistrée !'; };
          rec.start(); recBtn.textContent = '⏹️ Arrêter l’enregistrement'; info.textContent = '🔴 J’enregistre… raconte ton histoire !'; setTimeout(() => { if (rec && rec.state === 'recording') rec.stop(); }, DUR * 1000);
        } catch (e) { info.textContent = 'Le micro n’est pas disponible : ton film sera muet (ou demande à Papa d’autoriser le micro).'; }
      } }, '🎙️ Enregistrer ma voix');
      body.replaceChildren(h('p', { class: 'prompt' }, '🎙️ Étape 4 — Le titre et ma voix'), inp, h('div', { class: 'actions' }, recBtn), info,
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: async () => { if (rec && rec.state === 'recording') rec.stop(); if (blob) await dbSet('film-voix-' + f.id, blob); f.voix = !!blob; f.date = Date.now(); if (!f.titre) f.titre = 'Mon film n° ' + (films().length + 1); films().unshift(f); films().splice(12); const b = S.get(); b.bonusStars = (b.bonusStars || 0) + 1; S.save(); step(5); } }, '🎬 Regarder mon film')));
    } else {
      play(body, talk, f, () => videotheque(body, talk));
    }
  };
  step(1);
}

function videotheque(body, talk) {
  const L = films();
  talk(L.length ? 'Ta vidéothèque ! Touche un film pour le revoir.' : 'Ta vidéothèque est encore vide. Crée ton premier dessin animé !');
  body.replaceChildren(h('p', { class: 'prompt' }, `📚 Ma vidéothèque — ${L.length} film${L.length > 1 ? 's' : ''}`),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => creer(body, talk) }, '✨ Créer un nouveau film')),
    h('div', { class: 'fm-grid' }, ...L.map((f) => h('button', { class: 'fm-card film', type: 'button', onclick: () => play(body, talk, f, () => videotheque(body, talk)) }, stage(f, true), h('span', null, '🎬 ' + f.titre), h('small', { class: 'muted' }, new Date(f.date).toLocaleDateString('fr-BE') + (f.voix ? ' · 🎙️' : ''))))));
}

export function open(tab = 'creer') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div');
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel fm-panel' }, UI.closeButton(), h('h2', null, '🎬 Mon premier dessin animé'), h('div', { class: 'actions wrap' }, h('button', { class: 'btn small', type: 'button', onclick: () => creer(body, talk) }, '✨ Créer'), h('button', { class: 'btn small', type: 'button', onclick: () => videotheque(body, talk) }, '📚 Ma vidéothèque')), body, say), { label: 'Mon premier dessin animé', onClose: () => Voice.stop() });
  if (tab === 'videotheque') videotheque(body, talk); else creer(body, talk);
}
