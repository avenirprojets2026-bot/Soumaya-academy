// Outils communs des « Escales de Soumaya » : panneau à onglets, questions à nombre, rangement par ordre, grille de symétrie, récompenses.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { dire } from './nlvoix.js';
import { burst, shuffle, ri, qcm } from './workshop.js';

export { h, S, Sfx, Voice, burst, shuffle, ri, qcm };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const eur = (c) => { const e = Math.floor(c / 100), r = c % 100; return r ? `${e},${String(r).padStart(2, '0')} €` : `${e} €`; }; // c en centimes
export const num = (x) => String(x).replace('.', ',');
export const hm = (m) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; // minutes depuis minuit → « 9 h 35 »
export const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`);

/** État des Escales dans la sauvegarde. */
export const ES = () => { const b = S.get(); const e = b.escales || (b.escales = {}); e.ok = e.ok || {}; e.fourn = e.fourn || []; e.tampons = e.tampons || []; e.creations = e.creations || []; e.collection = e.collection || []; e.fiches = e.fiches || []; return e; };
const FOURN = [['🖊️', 'le stylo doré', 'donne vie aux dessins'], ['🖍️', 'le surligneur magique', 'révèle les indices cachés'], ['📏', 'la règle des ponts', 'construit des ponts'],
  ['🧽', 'la gomme du passage', 'efface les obstacles'], ['🧭', 'le compas des portails', 'ouvre des portails'], ['📓', 'le cahier des découvertes', 'conserve les découvertes']];
export const FOURNITURES = FOURN;
/** Mission réussie : étoiles + (la première fois) une fourniture magique. */
export function reussi(k, host) {
  const e = ES(); const b = S.get(); b.bonusStars = (b.bonusStars || 0) + 1; b.coins += 3;
  let msg = '';
  if (!e.ok[k]) { e.ok[k] = Date.now(); b.bonusStars += 1; const f = FOURN.find((x) => !e.fourn.includes(x[1])); if (f && Object.keys(e.ok).length % 3 === 1) { e.fourn.push(f[1]); msg = `${f[0]} Nouvelle fourniture magique : ${f[1]} (${f[2]}) !`; UI.toast(msg); } }
  S.save(); Sfx.win(); host && burst(host); return msg;
}

/** Panneau à onglets. tabs = [[clé, libellé, fn(body, talk)]] */
export function panneau(titre, tabs, { first, sous, cls = '', onClose } = {}) {
  Voice.stop();
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' }); const talk = (t, v = true) => { say.textContent = t; if (v) Voice.speak(t); };
  const body = h('div', { class: 'es-body' }), head = h('small', { class: 'muted' }, sous || '');
  const bt = tabs.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'es-tab-' + k, onclick: () => go(k) }, l));
  function go(k) { Voice.stop(); bt.forEach((t, i) => t.classList.toggle('primary', tabs[i][0] === k)); say.textContent = ''; body.replaceChildren(); (tabs.find((x) => x[0] === k) || tabs[0])[2](body, talk); }
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel es-panel ' + cls }, UI.closeButton(), h('h2', null, titre), head, tabs.length > 1 ? h('div', { class: 'actions wrap es-tabs' }, ...bt) : '', body, say), { label: titre, onClose: () => { Voice.stop(); if (onClose) try { onClose(); } catch (e) { /* */ } } });
  go(first && tabs.some((t) => t[0] === first) ? first : tabs[0][0]);
}
export const encore = (host, fn, txt = '🔁 Encore') => host.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'es-encore', onclick: fn }, txt)));

/** Questions à réponse numérique. items = [{ q, a, unit, why, pic }] ; a peut être un nombre ou une chaîne (« 10 h 10 »). */
export function nombres(host, talk, items, onEnd) {
  let i = 0, ok = 0; const zone = h('div', { class: 'es-num' }); host.append(zone);
  const norm = (s) => String(s).toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(',', '.').replace(/€|euros?|kg|cm|mm|m|min|°c|l|ml|°/g, '').replace(/h/g, ':');
  const ask = () => {
    if (i >= items.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `${ok} / ${items.length} !`)); onEnd && onEnd(ok); return; }
    const it = items[i]; let essais = 0;
    const inp = h('input', { type: 'text', inputmode: typeof it.a === 'number' ? 'decimal' : 'text', class: 'es-in', 'aria-label': 'Ta réponse', 'data-testid': 'es-in', autocomplete: 'off' });
    const fb = h('p', { class: 'muted' });
    const check = () => { const v = inp.value.trim(); if (!v) return; essais++; try { window.dispatchEvent(new CustomEvent('es:reponse')); } catch (er) { /* */ }
      const good = typeof it.a === 'number' ? Math.abs(parseFloat(norm(v)) - it.a) < 0.001 : norm(v) === norm(it.a);
      if (good) { if (essais === 1) ok++; Sfx.ok(); burst(zone); talk('Bravo ! ' + (it.why || ''), false); fb.textContent = '✔️ ' + (it.why || ''); i++; setTimeout(ask, 2200); }
      else if (essais >= 2) { Sfx.tap(); talk('La bonne réponse : ' + (typeof it.a === 'number' ? num(it.a) : it.a) + (it.unit ? ' ' + it.unit : '') + '. ' + (it.why || ''), false); fb.textContent = '➡️ ' + (it.why || ''); i++; setTimeout(ask, 3600); }
      else { Sfx.tap(); fb.textContent = 'Pas encore… Relis bien et recommence !'; inp.select(); } };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    zone.replaceChildren(it.pic ? it.pic() : '', h('p', { class: 'prompt' }, it.q), h('div', { class: 'es-row' }, inp, it.unit ? h('span', { class: 'es-unit' }, it.unit) : '', h('button', { class: 'btn primary', type: 'button', 'data-testid': 'es-ok', onclick: check }, 'Valider')), fb, h('small', { class: 'be-score' }, `${i + 1}/${items.length}`));
    dire(it.q); setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) { /* */ } }, 60);
  };
  ask();
}

/** Ranger des cartes dans l'ordre (on touche de la première à la dernière). L = [{ k (rang), txt, pic? }] */
export function ordre(host, talk, consigne, L, onEnd) {
  let next = 0, err = 0; const pose = h('div', { class: 'md-pose' }); const tas = h('div', { class: 'es-tas' });
  host.append(h('p', { class: 'prompt' }, consigne), pose, tas);
  shuffle(L).forEach((it) => { const b = h('button', { class: 'es-card', type: 'button', 'data-k': it.k }, it.pic || '', h('span', null, it.txt));
    b.onclick = () => { if (it.k === next) { next++; b.remove(); Sfx.tap(); pose.append(h('div', { class: 'md-posee' }, h('b', null, next), h('span', null, it.txt))); if (next === L.length) onEnd && onEnd(err); }
      else { err++; Sfx.tap(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); } };
    tas.append(b); });
}

/** Grille de symétrie : la moitié gauche est donnée, l'enfant colorie la moitié droite. */
export function symetrie(host, talk, motif, couleur, onEnd) {
  const n = motif.length, m = motif[0].length * 2; const cells = []; const g = h('div', { class: 'es-grid', style: `grid-template-columns:repeat(${m},1fr)` });
  for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) {
    const left = c < m / 2; const on = left ? motif[r][c] === '1' : false; const want = !left && motif[r][m - 1 - c] === '1';
    const b = h('button', { class: 'es-cell' + (left ? ' fixe' : '') + (c === m / 2 ? ' axe' : ''), type: 'button', style: on ? `background:${couleur}` : '' });
    b.dataset.on = on ? '1' : ''; b.dataset.want = want ? '1' : '';
    if (!left) b.onclick = () => { b.dataset.on = b.dataset.on ? '' : '1'; b.style.background = b.dataset.on ? couleur : ''; Sfx.tap(); };
    cells.push(b); g.append(b);
  }
  host.append(g, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'es-sym-ok', onclick: () => {
    const fautes = cells.filter((b) => !b.classList.contains('fixe') && !!b.dataset.on !== !!b.dataset.want).length;
    cells.forEach((b) => { if (!b.classList.contains('fixe') && !!b.dataset.on !== !!b.dataset.want) b.classList.add('faux'); });
    onEnd && onEnd(fautes); } }, '🪞 Vérifier la symétrie')));
}
