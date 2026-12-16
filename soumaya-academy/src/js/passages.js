// « Les treize passages » : la carte des 13 mondes (création de Papa, intégrée le 16/12/2026).
// 10 mondes à 6 étapes (exploration → 2 énigmes → passage secret → 2 énigmes → souvenir) + 3 mondes déjà dans le jeu :
// le Cœur caché (panneau coeur-cache), la Clé des neiges (cle-neiges) et L'heure envolée (assets/passages/heure.html).
// Images : assets/passages/picNN.webp (la carte = pic20). Progression : S.get().passages.
import * as UI from './ui.js';
import { asset } from './asset.js';
import { h, S, Sfx, Voice, burst, reussi } from './escales_kit.js';
import ROWS from './passages_data.json';

const D = Array.from({ length: 10 }, (_, i) => ROWS.slice(i * 5, i * 5 + 5));
const TITRES = D.map((d) => d[0][0]).concat(['Sanctuaire du corps humain', 'Laboratoire des Trois États', 'Salle de l’heure envolée']);
const COURT = ['Bibliothèque', 'Papeterie', 'Galerie', 'Miroirs', 'Atelier', 'Jardin', 'Bouclier', 'Belgique', 'Forêt', 'Gare', 'Sanctuaire', 'Laboratoire', 'Heure envolée'];
const POS = [[14, 14], [38, 14], [62, 13], [88, 15], [14, 31], [15, 48], [85, 30], [84, 47], [41, 49], [19, 64], [59, 63], [87, 63], [50, 29]];
const SOUV = ['Le cœur d’or', 'La boule à neige', 'La grue de papier'];
// les deux premières paires d'images étaient inversées dans le fichier d'origine (Bibliothèque ↔ Papeterie)
const IMG = (i, second) => { const base = i === 0 ? 2 : i === 1 ? 0 : 2 * i; return asset(`assets/passages/pic${String(base + (second ? 1 : 0)).padStart(2, '0')}.webp`); };
const CARTE = () => asset('assets/passages/pic20.webp');

const ST = () => { const b = S.get(); if (!Array.isArray(b.passages)) b.passages = Array(10).fill(0); return b.passages; };
const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
function fini(i) {
  if (i < 10) return ST()[i] === 6;
  const b = S.get();
  if (i === 10) return !!(b.coeur && b.coeur.won);
  if (i === 11) return !!(b.neige && b.neige.unlocked);
  return !!lire('heure-soumaya-1').open;
}
const total = () => TITRES.filter((_, i) => fini(i)).length;

export function open() {
  Voice.stop();
  const art = h('div', { class: 'ps-art', 'data-testid': 'ps-art' }), sheet = h('section', { class: 'ps-sheet', 'aria-live': 'polite' });
  const feed = () => sheet.querySelector('.ps-feed');
  const note = (t) => { const f = feed(); if (f) f.textContent = t; };
  const B = (t, fn, cls = '', tid) => h('button', { class: 'btn small ' + cls, type: 'button', ...(tid ? { 'data-testid': tid } : {}), onclick: fn }, t);
  const decor = (src, cls = '') => { art.className = 'ps-art ' + cls; art.style.backgroundImage = `url(${src})`; art.replaceChildren(...Array.from({ length: 14 }, () => h('i', { style: `left:${Math.random() * 99}%;top:${15 + Math.random() * 84}%;animation-delay:-${Math.random() * 5}s` }))); };
  const pin = (x, y, html, fn, cls = '', label = '') => { const b = h('button', { class: 'ps-pin ' + cls, type: 'button', style: `left:${x}%;top:${y}%`, 'aria-label': label, onclick: fn }); b.innerHTML = html; art.append(b); return b; };
  const show = (k, t, kids, boutons) => { sheet.replaceChildren(h('small', null, k), h('h3', null, t), ...kids, h('div', { class: 'actions wrap' }, ...boutons), h('p', { class: 'ps-feed' })); };
  let idx = 0, seq = [];

  function carte() {
    decor(CARTE());
    POS.forEach(([x, y], i) => pin(x, y, `<strong>${fini(i) ? '✓' : i + 1}</strong><span>${COURT[i]}</span>`, () => entrer(i), fini(i) ? 'ok' : '', TITRES[i]));
    pin(88, 88, '🧭', tresor, 'compass', 'Rose des vents');
    show(`P4 · ${total()} / 13 mondes`, 'Les treize passages', [h('p', null, 'Soumaya, choisis une étape sur la carte. Muezza garde un dernier secret dans la rose des vents.')],
      [B('📜 Liste des mondes', liste), B('📔 Mon carnet', carnet), B(total() === 13 ? '🎁 Ouvrir le trésor' : '▶ Continuer', () => (total() === 13 ? tresor() : entrer(TITRES.findIndex((_, i) => !fini(i)))), 'primary', 'ps-continuer')]);
  }
  function liste() {
    decor(CARTE(), 'dim');
    show('Voyage libre', 'Les treize mondes', [h('div', { class: 'ps-list' }, ...TITRES.map((t, i) => B(`${fini(i) ? '✓' : i + 1} · ${COURT[i]}`, () => entrer(i), fini(i) ? 'ok' : '', 'ps-monde-' + i)))], [B('🗺️ Carte', carte)]);
  }
  function carnet() {
    decor(CARTE(), 'dim'); const P = ST();
    show(`Collection · ${total()} / 13`, 'Le carnet de Soumaya', [h('div', { class: 'ps-list' }, ...TITRES.map((t, i) => B(fini(i) ? '✦ ' + (i < 10 ? D[i][0][8] : SOUV[i - 10]) : t + (i < 10 ? ` · ${P[i]}/6` : ''), () => entrer(i), fini(i) ? 'ok' : '')))], [B('🧭 La rose des vents', tresor, 'primary'), B('🗺️ Carte', carte)]);
  }
  function entrer(i) {
    if (i < 0) return tresor();
    idx = i; Sfx.tap();
    if (i === 10 || i === 11) { UI.closeDialog(); window.__game.openPanel(i === 10 ? 'coeur-cache' : 'cle-neiges'); return; }
    if (i === 12) {
      decor(CARTE(), 'dim');
      art.replaceChildren(h('iframe', { class: 'ps-frame', title: 'L’heure envolée', src: asset('assets/passages/heure.html'), allow: 'autoplay' }));
      art.className = 'ps-art ps-iframe'; art.style.backgroundImage = 'none';
      show('Monde 13', 'L’heure envolée', [h('p', null, 'Retrouve les soixante minutes envolées en résolvant douze énigmes de français, de mathématiques, de néerlandais et d’éveil.')], [B('🗺️ Carte', carte)]);
      return;
    }
    salle();
  }
  function salle() {
    const i = idx, P = ST(), n = P[i], r = D[i][0], second = n >= 3;
    if (n === 0 || n === 3) {
      decor(IMG(i, second));
      const [x, y] = r[second ? 7 : 4].split(',').map(Number);
      pin(x, y, '', () => { P[i]++; S.save(); Sfx.ok(); salle(); }, 'target', r[second ? 6 : 3]);
      art.onclick = (e) => { if (e.target === art) note('Muezza secoue la tête… Essaie un peu plus loin ou demande un indice.'); };
      const txt = r[second ? 5 : 2];
      show(`${r[0]} · ${second ? 'Passage secret' : 'Exploration'}`, r[1], [h('p', null, txt), h('p', { class: 'ps-step' }, r[second ? 6 : 3])],
        [B('🐾 Indice de Muezza', () => { const t = art.querySelector('.target'); if (t) t.innerHTML = '<strong>✧</strong>'; note('Touche le reflet doré sur le décor.'); }), B('🗺️ Carte', carte)]);
      Voice.speak(txt + ' ' + r[second ? 6 : 3]);
      return;
    }
    art.onclick = null;
    if (n === 6) {
      decor(IMG(i, true));
      show(`Souvenir obtenu · ${r[0]}`, r[8], [h('blockquote', null, r[9]), h('p', { class: 'muted' }, 'Défi facultatif à faire loin de l’écran.')],
        [B('🔁 Rejouer', (e) => { const b = e.currentTarget; if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Sûre ? Touche encore'; return; } P[i] = 0; S.save(); salle(); }), B('📔 Carnet', carnet), B('▶ Monde suivant', suivant, 'primary')]);
      return;
    }
    const k = n < 3 ? n : n - 1, q = D[i][k], a = q[1].split('/'), type = q[2]; seq = [];
    decor(IMG(i, second), 'dim');
    const seqEl = h('p', { class: 'ps-step' });
    let ctrl;
    if (type === 'n') {
      const inp = h('input', { class: 'ps-num', inputmode: 'decimal', autocomplete: 'off', placeholder: '?', 'aria-label': 'Ta réponse', 'data-testid': 'ps-num' });
      ctrl = h('form', { class: 'actions', onsubmit: (e) => { e.preventDefault(); const s = inp.value.trim().replace(',', '.').replace(/[€\s]/g, ''); if (!s) { note('✏️ Écris ta réponse dans la case, puis touche « Valider ».'); return; } if (Number(s) === Number(q[1])) succes(); else { try { Sfx.ko(); } catch (er) { /* */ } inp.classList.remove('ps-faux'); void inp.offsetWidth; inp.classList.add('ps-faux'); note('❌ « ' + inp.value.trim() + ' », ce n’est pas encore la bonne réponse. Essaie encore ! 💡 ' + q[3]); } } }, inp, h('button', { class: 'btn primary', type: 'submit', 'data-testid': 'ps-ok' }, 'Valider'));
    } else {
      const ordre = type === 'o' ? a.map((_, j) => (j + 1) % a.length) : a.map((_, j) => j);
      ctrl = h('div', { class: 'ps-choix' }, ...ordre.map((j) => B(a[j], (e) => choisir(j, e.currentTarget), '', 'ps-c' + j)));
    }
    function choisir(j, b) {
      if (type === 'o') { if (j !== seq.length) { note(q[3]); Sfx.ko(); return; } seq.push(a[j]); b.disabled = true; Sfx.tap(); seqEl.textContent = seq.join(' → '); note(''); if (seq.length < a.length) return; }
      else if (type !== 'a' && j !== Number(type)) { b.disabled = true; Sfx.ko(); note(q[3]); return; }
      succes();
    }
    function succes() {
      const nn = ++P[i]; S.save(); Sfx.win();
      if (nn === 6) { reussi('passage-' + i, sheet); }
      show(r[0], type === 'a' ? 'À toi de défendre ton idée' : 'Bien joué, Soumaya !', [h('blockquote', null, q[4])],
        [B(nn === 3 ? '🚪 Ouvrir le passage secret' : nn === 6 ? '🎁 Prendre le souvenir' : '▶ Énigme suivante', salle, 'primary', 'ps-suite')]);
      if (nn === 6) burst(sheet);
      Voice.speak(q[4]);
    }
    show(`${r[0]} · ${k} / 4`, r[1], [h('div', { class: 'ps-strip' }, ...[1, 2, 3, 4].map((v) => h('b', { class: v <= k ? 'lit' : '' }))), h('p', { class: 'prompt' }, q[0]), seqEl, ctrl],
      [B('💡 Un indice', () => note(q[3])), B('🗺️ Carte', carte)]);
    Voice.speak(q[0]);
  }
  function suivant() { for (let j = 1; j <= 13; j++) { const i = (idx + j) % 13; if (!fini(i)) return entrer(i); } tresor(); }
  function tresor() {
    decor(CARTE(), 'dim');
    if (total() < 13) { show('Le coffre de Muezza', 'La rose des vents', [h('p', null, `Il reste ${13 - total()} monde(s) à terminer. Chaque souvenir allume une étoile sur la carte.`)], [B('📔 Carnet', carnet), B('▶ Continuer', suivant, 'primary')]); return; }
    [392, 494, 587, 784, 988].forEach((v, k) => setTimeout(() => Sfx.tap(), k * 180)); burst(sheet);
    const souv = D.map((d) => d[0][8]).concat(SOUV).join(' • ');
    const imprimer = () => { const w = window.open('', '_blank'); if (!w) return; w.document.write(`<!doctype html><meta charset="utf-8"><title>Diplôme</title><body style="font-family:Georgia;text-align:center;padding:40px;border:12px double #c9a24a"><p>✦ SOUMAYA ACADEMY ✦</p><h1 style="font-size:54px">Soumaya</h1><p>Exploratrice des treize mondes</p><p>${souv}</p><br><p>Mon prochain voyage avec Papa</p><p>_______________________________</p></body>`); w.document.close(); w.print(); };
    show('13 étoiles · La lettre de Papa', 'Ma Soumaya', [h('blockquote', null, 'Tu as retrouvé une heure, ouvert un cœur et fait pousser des ailes à une graine. Maintenant, ferme les yeux et invente un quatorzième monde. Je veux le découvrir avec toi.', h('br'), h('br'), 'Papa')],
      [B('🔊 Écouter Papa', ecoute), B('🖨️ Imprimer mon diplôme', imprimer, 'primary'), B('🗺️ Carte', carte)]);
    ecoute();
  }
  let lettre = null;
  function ecoute() { Voice.stop(); try { if (lettre) lettre.pause(); lettre = new Audio(asset('assets/voice/passages/papa_lettre.mp3')); lettre.play().catch(() => {}); } catch (e) { /* ignoré */ } }

  UI.openDialog(h('div', { class: 'panel ps-panel' }, UI.closeButton(), h('h2', null, '🗺️ Les treize passages'), h('div', { class: 'ps-wrap' }, art, sheet)), { label: 'Les treize passages', onClose: () => { Voice.stop(); try { if (lettre) lettre.pause(); } catch (e) { /* ignoré */ } } });
  carte();
}
