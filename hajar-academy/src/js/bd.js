// Les BD « Sciences Comics » de Papa : affichage, agrandissement et lecture à voix haute bulle par bulle.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as Voice from './voice.js';
import { asset } from './asset.js';

// BD en plein écran : elle surgit en zoom depuis l'endroit touché jusqu'à remplir l'écran ; toucher l'image = zoom ×2 (on glisse pour lire), ✕ pour fermer
export function zoom(src, alt, lire) {
  document.querySelector('.bd-zoom')?.remove();
  let im;
  if (src && typeof src === 'object') { // un élément (carte SVG, etc.) : on en affiche une copie en grand
    const c = src.cloneNode(true); c.removeAttribute('class'); c.querySelectorAll('[data-testid]').forEach((e) => e.removeAttribute('data-testid'));
    im = h('div', { class: 'bdz-img bdz-node', 'data-testid': 'bdz-img' }, c);
  } else im = h('img', { src, alt: alt || '', class: 'bdz-img', 'data-testid': 'bdz-img', draggable: 'false' });
  const box = h('div', { class: 'bdz-box' }, im);
  const close = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 260); document.removeEventListener('keydown', key); };
  const key = (e) => { if (e.key === 'Escape') close(); };
  const ov = h('div', { class: 'bd-zoom', role: 'dialog', 'aria-label': alt || 'BD' }, box,
    h('button', { class: 'bdz-x', type: 'button', 'aria-label': 'Fermer', 'data-testid': 'bdz-close', onclick: close }, '✕'),
    lire ? h('button', { class: 'btn primary bdz-lire', type: 'button', onclick: (e) => { e.stopPropagation(); lire(); } }, '🔊 Lis-moi la BD') : null);
  im.addEventListener('click', (e) => { e.stopPropagation(); box.classList.toggle('big'); });
  document.addEventListener('keydown', key);
  document.body.append(ov);
  return close;
}

// rend une image (ou une carte) touchable pour l'ouvrir en plein écran ; renvoie l'élément
export function zoomable(el, alt, getSrc) {
  el.classList.add('zoomable'); el.setAttribute('title', 'Toucher pour agrandir');
  el.addEventListener('click', (e) => { e.preventDefault(); zoom(getSrc ? getSrc() : (el.tagName === 'IMG' ? el.currentSrc || el.src : el), alt); });
  return el;
}
export function zoomBtn(el, alt, getSrc) {
  return h('button', { class: 'btn small', type: 'button', 'data-testid': 'zoom-btn', onclick: () => zoom(getSrc ? getSrc() : (el.tagName === 'IMG' ? el.currentSrc || el.src : el), alt) }, '🔍 Plein écran');
}

export function show(body, talk, { img, title, alt, lines, after, question, note, autoZoom }) {
  const src = asset(img);
  let id = 0;
  const lire = async () => { const me = ++id; for (const t of lines) { if (me !== id || !body.isConnected) return; talk(t, false); await new Promise((ok) => { let d = 0; const f = () => { if (!d) { d = 1; setTimeout(ok, 500); } }; const sp = Voice.speak(t, { onEnd: f }); setTimeout(f, sp ? 3500 + t.length * 95 : 1500 + t.length * 45); }); } };
  const rep = question ? h('div', { class: 'bd-q' }, h('p', null, h('b', null, '🐱 Muezza te pose une question : '), question[0]), h('details', null, h('summary', null, 'Voir des réponses possibles'), h('p', null, question[1]))) : null;
  body.replaceChildren(
    h('p', { class: 'prompt' }, '📖 ' + title),
    h('a', { href: src, class: 'co-bd-link', title: 'Agrandir', onclick: (e) => { e.preventDefault(); zoom(src, alt, lire); } }, h('img', { src, alt, class: 'co-bd', 'data-testid': 'bd-img', loading: 'lazy' })),
    h('div', { class: 'actions wrap' },
      h('button', { class: 'btn primary', type: 'button', 'data-testid': 'bd-lire', onclick: lire }, '🔊 Lis-moi la BD'),
      h('button', { class: 'btn', type: 'button', onclick: () => { id++; Voice.stop(); talk('', false); } }, '⏹️ Stop'),
      h('button', { class: 'btn', type: 'button', 'data-testid': 'bd-zoom', onclick: () => zoom(src, alt, lire) }, '🔍 Plein écran')),
    note ? h('div', { class: 'bd-note' }, h('b', null, '⚠️ Attention, piège ! '), note) : null,
    rep, after ? h('p', { class: 'muted' }, after) : null);
  talk('Lis la BD, ou appuie sur « Lis-moi la BD ».', false);
  if (autoZoom) setTimeout(() => zoom(src, alt, lire), 150);
}

// ouvre une fenêtre avec une ou plusieurs BD (onglets)
export function openSet(title, items, start = 0) {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (t, v = true) => { say.textContent = t; if (v) Voice.speak(t); };
  const body = h('div');
  const tabs = items.map((it, i) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'bdset-' + i, onclick: () => go(i) }, '📖 ' + it.tab));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel' }, UI.closeButton(), h('h2', null, title), items.length > 1 ? h('div', { class: 'actions wrap' }, ...tabs) : null, body, say), { label: title, onClose: () => Voice.stop() });
  function go(i) { tabs.forEach((t, k) => t.classList.toggle('primary', k === i)); Voice.stop(); show(body, talk, items[i]); }
  go(start);
}
