// 🔍 La recherche : retrouver un exercice, une salle ou une photo par mot, matière, lieu ou thème,
// puis y aller directement (la salle s'ouvre et l'exercice se lance) ou voir la photo en grand.
import * as UI from './ui.js';
import { h } from './ui.js';
import { SCENES } from './scenes.js';
import { asset } from './asset.js';
import { CHAPITRES } from './bibenchant.js';
import { ALBUM } from './grandhall.js';
import { PH } from './galroyale.js';

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// matières : mots-clés cherchés dans le nom du point, son panneau et la salle
const MATIERES = [
  ['maths', '🔢 Maths', ['math', 'nombre', 'calcul', 'fraction', 'decimal', 'mesure', 'geometr', 'angle', 'heure', 'horloge', 'monnaie', 'euro', 'prix', 'multipl', 'divis', 'addition', 'soustr', 'perimetre', 'aire', 'symetr', 'masse', 'balance', 'degre', 'thermometre', 'graphique', 'donnees', 'tableau', 'solide', 'abaque', 'grandeur', 'litre', 'metre', 'pizza', 'budget', 'compte', 'chiffre', 'omtrek', 'pave', 'passage', 'code secret', 'echelle', 'temperature']],
  ['francais', '✏️ Français', ['francais', 'conjug', 'grammaire', 'orthograph', 'lecture', 'lire', 'mot', 'dictee', 'phrase', 'verbe', 'vocabulaire', 'poeme', 'poesie', 'redaction', 'livre', 'bibliotheque', 'conte', 'histoire de', 'lettre', 'texte', 'pluriel', 'accord', 'syllabe', 'rime', 'prompteur', 'journal', 'expose', 'cite', 'ecri']],
  ['eveil', '🌍 Éveil', ['eveil', 'science', 'corps', 'plante', 'animal', 'saison', 'meteo', 'carte', 'region', 'geograph', 'belgique', 'planete', 'eau', 'energie', 'relief', 'cardinaux', 'boussole', 'globe', 'climat', 'foret', 'ocean', 'vivant', 'europe', 'pays', 'histoire', 'epoque', 'chateau', 'observatoire', 'ciel', 'etoile', 'volcan', 'vallee', 'paysage', 'laboratoire', 'experience', 'machine', 'aimant', 'lumiere', 'son ']],
  ['nl', '🇳🇱 Néerlandais', ['neerlandais', 'nederlands', 'vlaander', 'leesbos', 'kleerkast', 'taal', 'woord', 'nl)', '(nl', 'dag ', 'school']],
  ['en', '🇬🇧 Anglais', ['anglais', 'english', 'london', 'londres']],
  ['num', '💻 Numérique', ['numerique', 'code', 'pixel', 'ordinateur', 'bouclier', 'algorithme', 'robot', 'programm', 'internet', 'ecran', 'tablette', 'mot de passe', 'binaire']],
  ['arts', '🎨 Arts', ['art', 'musique', 'chant', 'dessin', 'peinture', 'danse', 'theatre', 'couleur', 'chanson', 'instrument', 'piano', 'atelier', 'galerie', 'tableau de', 'choree', 'mode', 'dressing', 'couture']],
  ['sport', '🤸 Sport', ['gym', 'sport', 'ski', 'patin', 'saut', 'poutre', 'barres', 'trampo', 'zumba', 'ruban', 'course', 'velo', 'nage', 'piscine']],
  ['exam', '🎓 Examens', ['examen', 'interdio', 'evaluation', 'controle', 'epreuve', 'revision']],
];
const IDEES = ['fractions', 'conjugaison', 'mesures', 'heure', 'code secret', 'saisons', 'carte', 'néerlandais', 'Papa', 'Marrakech', 'ski', 'Grand-père', 'Hajar', 'Zakaria'];

let INDEX = null, PHOTOS = null;
function buildIndex() {
  if (INDEX) return;
  INDEX = [];
  for (const [sid, sc] of Object.entries(SCENES)) {
    if (!sc || !sc.hotspots || sid === 'map') continue;
    const salle = sc.title || sid;
    for (const hs of sc.hotspots) {
      if (!hs || !hs.act || !hs.label) continue;
      if (hs.act.type === 'go' && hs.act.scene === 'map') continue;
      const go = hs.act.type === 'go';
      const cle = norm(`${hs.label} ${hs.act.panel || ''} ${salle}`);
      const mat = MATIERES.filter(([, , kw]) => kw.some((k) => cle.includes(k))).map(([k]) => k);
      INDEX.push({ sid, salle, hs, label: hs.label, icon: hs.icon || '✨', go, cible: go ? (SCENES[hs.act.scene] || {}).title || '' : '', mat, txt: norm(`${hs.label} ${salle}`) });
    }
  }
  PHOTOS = [];
  const add = (src, cap) => { if (src && /\.(jpe?g|png|webp)$/i.test(src)) PHOTOS.push({ src, cap: cap || '', txt: norm(cap) }); };
  try { for (const ch of CHAPITRES) for (const it of (ch[3] || [])) if (it[0] === 'p') add('assets/bibe/' + it[1], it[2]); } catch (e) { /* ignoré */ }
  try { for (const [f, c] of ALBUM) add('assets/grandhall/photos/' + f, c); } catch (e) { /* ignoré */ }
  try { for (const [f, c] of PH) add('assets/' + f, c); } catch (e) { /* ignoré */ }
  const vus = new Set(); PHOTOS = PHOTOS.filter((p) => (vus.has(p.src) ? false : vus.add(p.src)));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function allerA(e) {
  UI.closeDialog();
  const G = window.__game; if (!G) return;
  if (G.scene !== e.sid) { G.goScene(e.sid); for (let i = 0; i < 30; i++) { await wait(150); if (G.room && G.room.def && G.room.def.id === e.sid) break; } await wait(700); }
  if (e.hs.act.type === 'panel') { G.openPanel(e.hs.act.panel); return; }
  if (G.room && typeof G.room.activate === 'function') G.room.activate(e.hs);
}

function voirPhoto(list, i) {
  let k = i;
  const img = h('img', { class: 'sr-big', alt: '' }), cap = h('p', { class: 'sr-cap' });
  const show = () => { img.src = asset(list[k].src); img.alt = list[k].cap; cap.textContent = `${list[k].cap}  (${k + 1}/${list.length})`; };
  const nav = (d) => { k = (k + d + list.length) % list.length; show(); };
  UI.openDialog(h('div', { class: 'panel sr-photo' }, UI.closeButton(), img, cap,
    h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => nav(-1) }, '◀'), h('button', { class: 'btn primary', type: 'button', onclick: () => open() }, '🔍 Retour à la recherche'), h('button', { class: 'btn', type: 'button', onclick: () => nav(1) }, '▶'))), { label: 'Photo' });
  show();
}

let etat = { q: '', tab: 'tout', mat: '', lieu: '' };
export function open() {
  buildIndex();
  const input = h('input', { class: 'sr-in', type: 'search', placeholder: 'Tape un mot : fractions, Papa, ski…', 'data-testid': 'sr-in', value: etat.q, autocomplete: 'off' });
  const tabsEl = h('div', { class: 'sr-tabs' }), chips = h('div', { class: 'sr-chips' }), res = h('div', { class: 'sr-res', 'aria-live': 'polite' });
  const TABS = [['tout', '✨ Tout'], ['matieres', '📚 Matières'], ['lieux', '🗺️ Lieux'], ['photos', '📸 Photos']];
  const lieux = [...new Map(INDEX.map((e) => [e.sid, e.salle])).entries()].sort((a, b) => a[1].localeCompare(b[1], 'fr'));

  const carte = (e) => h('button', { class: 'sr-card', type: 'button', 'data-testid': 'sr-res', onclick: () => allerA(e) },
    h('span', { class: 'sr-ic' }, e.icon), h('span', { class: 'sr-t' }, h('b', null, e.label), h('small', null, e.go ? `${e.salle} → ${e.cible}` : e.salle)), h('span', { class: 'sr-go' }, 'Y aller ➜'));

  const render = () => {
    tabsEl.replaceChildren(...TABS.map(([k, l]) => h('button', { class: 'btn small' + (etat.tab === k ? ' primary' : ''), type: 'button', 'data-testid': 'sr-tab-' + k, onclick: () => { etat.tab = k; render(); } }, l)));
    if (etat.tab === 'matieres') chips.replaceChildren(...MATIERES.map(([k, l]) => h('button', { class: 'sr-chip' + (etat.mat === k ? ' on' : ''), type: 'button', 'data-testid': 'sr-mat-' + k, onclick: () => { etat.mat = etat.mat === k ? '' : k; render(); } }, l)));
    else if (etat.tab === 'lieux') chips.replaceChildren(h('select', { class: 'sr-sel', 'data-testid': 'sr-lieu', onchange: (ev) => { etat.lieu = ev.target.value; render(); } },
      h('option', { value: '' }, '— Choisis une salle —'), ...lieux.map(([id, t]) => h('option', { value: id, selected: etat.lieu === id ? '' : null }, t))));
    else chips.replaceChildren(...(etat.q ? [] : IDEES.map((t) => h('button', { class: 'sr-chip idee', type: 'button', onclick: () => { input.value = t; etat.q = t; render(); } }, '💡 ' + t))));

    const q = norm(etat.q.trim()), mots = q.split(/\s+/).filter(Boolean);
    const okTxt = (txt) => mots.every((m) => txt.includes(m));
    const out = [];
    if (etat.tab !== 'photos') {
      let L = INDEX;
      if (etat.tab === 'matieres' && etat.mat) L = L.filter((e) => e.mat.includes(etat.mat));
      if (etat.tab === 'lieux' && etat.lieu) L = L.filter((e) => e.sid === etat.lieu);
      if (mots.length) L = L.filter((e) => okTxt(e.txt));
      else if (etat.tab === 'tout') L = [];
      if (etat.tab === 'tout' || etat.tab === 'matieres') L = L.filter((e) => !e.go);
      if (L.length) out.push(h('p', { class: 'sr-count' }, `${L.length} résultat${L.length > 1 ? 's' : ''}`), ...L.slice(0, 60).map(carte));
      if (L.length > 60) out.push(h('p', { class: 'muted' }, `… et ${L.length - 60} autres : précise ta recherche.`));
    }
    if (etat.tab === 'photos' || (etat.tab === 'tout' && mots.length)) {
      const P = mots.length ? PHOTOS.filter((p) => okTxt(p.txt)) : PHOTOS;
      if (P.length) out.push(h('p', { class: 'sr-count' }, `📸 ${P.length} photo${P.length > 1 ? 's' : ''}`),
        h('div', { class: 'sr-grid' }, ...P.slice(0, etat.tab === 'photos' ? 120 : 12).map((p, i) => h('button', { class: 'sr-ph', type: 'button', 'data-testid': 'sr-ph', title: p.cap, onclick: () => voirPhoto(P, i) }, h('img', { src: asset(p.src), alt: p.cap, loading: 'lazy' })))));
    }
    if (!out.length) out.push(h('p', { class: 'muted' }, mots.length || etat.mat || etat.lieu ? '😕 Rien trouvé… essaie un autre mot !' : etat.tab === 'matieres' ? 'Choisis une matière.' : etat.tab === 'lieux' ? 'Choisis une salle.' : 'Tape un mot ou touche une idée.'));
    res.replaceChildren(...out);
  };
  let tmr = 0; input.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { etat.q = input.value; render(); }, 180); });
  UI.openDialog(h('div', { class: 'panel sr-panel' }, UI.closeButton(),
    h('h2', null, '🔍 Rechercher'), h('p', { class: 'muted' }, 'Un mot, une matière, une salle ou une photo… et je t’y emmène !'),
    input, tabsEl, chips, res), { label: 'Rechercher' });
  render(); setTimeout(() => { try { input.focus(); } catch (e) { /* ignoré */ } }, 200);
}
