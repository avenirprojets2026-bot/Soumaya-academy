// Mémoire par compétence (répétition espacée J+1/3/7/14/30) + tableau de bord parent + bilan imprimable.
import * as S from './save.js';
import * as C from './content.js';
import * as UI from './ui.js';

const DAY = 86400000;
const INT = [1, 3, 7, 14, 30];
const NOMS = {
  numeration: 'Nombres', operations: 'Calcul', grandeurs: 'Grandeurs & mesures', problemes: 'Problèmes', fractions: 'Fractions', geometrie: 'Géométrie',
  logique: 'Logique', statistique: 'Tableaux & graphiques', conjugaison: 'Conjugaison', orthographe: 'Orthographe', grammaire: 'Grammaire', lecture: 'Lecture',
  vocabulaire: 'Vocabulaire', ecoute: 'Écoute', expression: 'Expression', sciences: 'Sciences', geographie: 'Géographie', citoyennete: 'Citoyenneté',
  histoire: 'Histoire', artistique: 'Arts', numerique: 'Numérique',
};
export const nom = (d) => NOMS[d] || d;
const jour = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
// Au premier passage, on reprend l'historique déjà enregistré (questions vues) pour ne pas partir de zéro.
const comp = () => { const b = S.get(); if (b.comp) return b.comp; b.comp = {};
  try { const byId = new Map(C.db().questions.map((q) => [q.id, q])); const now = Date.now();
    for (const [id, r] of Object.entries(b.seen || {})) { const q = byId.get(id); if (!q || !q.domain || q.domain === 'religion') continue;
      const k = `${q.subject}/${q.domain}`; const e = b.comp[k] || (b.comp[k] = { n: 0, ok: 0, last: 0, box: 0, serie: 0, due: now, err: [] });
      e.n += (r.ok || 0) + (r.ko || 0); e.ok += r.ok || 0; if (r.ko && !r.ok) e.err.push(id); }
    for (const e of Object.values(b.comp)) { e.err = e.err.slice(-8); const t = e.n ? e.ok / e.n : 0; e.box = t >= 0.9 ? 2 : t >= 0.75 ? 1 : 0; e.due = now + (t >= 0.9 ? 3 : 0) * DAY; }
  } catch (e) { /* ignoré */ }
  return b.comp; };
const log = () => { const b = S.get(); return b.journal || (b.journal = {}); };

/** Enregistre une réponse (appelé par le moteur de quiz et les ateliers de calcul). */
export function record(q, ok) {
  if (!q || !q.subject || !q.domain || q.domain === 'religion') return;
  const k = `${q.subject}/${q.domain}`; const now = Date.now();
  const e = comp()[k] || (comp()[k] = { n: 0, ok: 0, last: 0, box: 0, serie: 0, due: now + DAY, err: [] });
  e.n++; e.last = now;
  if (ok) { e.ok++; e.serie++; if (e.serie >= 3) { e.serie = 0; e.box = Math.min(INT.length - 1, e.box + 1); e.due = now + INT[e.box] * DAY; } }
  else { e.serie = 0; e.box = Math.max(0, e.box - 1); e.due = now + DAY; if (q.id) { e.err = e.err.filter((x) => x !== q.id); e.err.push(q.id); e.err = e.err.slice(-8); } }
  const j = log()[jour(now)] || (log()[jour(now)] = { n: 0, ok: 0 }); j.n++; if (ok) j.ok++;
  const days = Object.keys(log()).sort(); while (days.length > 60) delete log()[days.shift()];
}

const taux = (e) => (e.n ? Math.round((100 * e.ok) / e.n) : 0);
/** Compétences à revoir aujourd'hui : échéance passée, ou fragiles (moins de 60 % sur 5 essais ou plus). */
export function aRevoir() {
  const now = Date.now();
  return Object.entries(comp()).filter(([, e]) => e.n && (e.due <= now || (e.n >= 5 && taux(e) < 60)))
    .sort((a, b) => taux(a[1]) - taux(b[1]) || a[1].due - b[1].due);
}

/** Construit la révision du jour : 6 questions, d'abord les erreurs récentes, puis le même domaine. */
export function revision(size = 6) {
  const db = C.db().questions; const byId = new Map(db.map((q) => [q.id, q]));
  const doms = aRevoir().slice(0, 3); const picked = []; const used = new Set();
  const take = (q) => { if (q && !used.has(q.id) && !q.passage && !q.flag) { picked.push(q); used.add(q.id); } };
  doms.forEach(([, e]) => e.err.slice().reverse().slice(0, 2).forEach((id) => take(byId.get(id))));
  for (const [k] of doms) {
    const [s, d] = k.split('/'); const lvl = S.currentLevel(s);
    const pool = C.shuffle(db.filter((q) => q.subject === s && q.domain === d && Math.abs(q.level - lvl) <= 1 && !q.passage && !q.flag));
    for (const q of pool) { if (picked.length >= size) break; if (picked.filter((x) => x.domain === d).length < Math.ceil(size / doms.length)) take(q); }
  }
  return picked.slice(0, size);
}

export function lancerRevision() {
  const qs = revision();
  if (!qs.length) { UI.toast('Rien à revoir aujourd’hui : tout est à jour ✓'); return; }
  UI.runQuiz({ kind: 'quiz', subject: qs[0].subject, level: qs[0].level, questions: C.shuffle(qs).map(C.prepare) }, {
    title: '📅 Révision du jour', onQuit: () => {},
    onDone: ({ correct, total }) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + correct; b.coins += correct * 2; b.revisionFaite = jour(); S.save(); UI.toast(`Révision : ${correct}/${total} · +${correct} 🌟`); },
  });
}
export const revisionDispo = () => S.get().revisionFaite !== jour() && aRevoir().length > 0;

const quand = (t) => { if (!t) return '—'; const d = Math.round((t - Date.now()) / DAY); return d <= 0 ? 'aujourd’hui' : d === 1 ? 'demain' : `dans ${d} j`; };
const depuis = (t) => { if (!t) return '—'; const d = Math.floor((Date.now() - t) / DAY); return d <= 0 ? 'aujourd’hui' : d === 1 ? 'hier' : `il y a ${d} j`; };
const etoiles = (e) => '★'.repeat(e.box + 1) + '☆'.repeat(INT.length - e.box - 1);

function semaine() {
  const L = log(); let n = 0, ok = 0, jours = 0;
  for (let i = 0; i < 7; i++) { const j = L[jour(Date.now() - i * DAY)]; if (j) { n += j.n; ok += j.ok; jours++; } }
  return { n, ok, jours, pct: n ? Math.round((100 * ok) / n) : 0 };
}

/** Tableau de bord affiché dans l'Espace parent. */
export function tableau() {
  const { h } = UI; const E = Object.entries(comp()).sort((a, b) => a[0].localeCompare(b[0])); const w = semaine(); const R = aRevoir();
  const lignes = E.map(([k, e]) => { const [s, d] = k.split('/'); const t = taux(e);
    return h('tr', { class: t < 60 && e.n >= 5 ? 'mp-faible' : t >= 85 && e.n >= 8 ? 'mp-fort' : '' }, h('td', null, `${UI.SUBJECT_ICON[s] || ''} ${nom(d)}`), h('td', null, String(e.n)), h('td', null, `${t} %`),
      h('td', null, depuis(e.last)), h('td', null, quand(e.due)), h('td', { title: 'Boîte de révision (1 à 5)' }, etoiles(e))); });
  return h('div', { class: 'mp' },
    h('h3', null, '📊 Suivi par compétence'),
    h('p', null, `Cette semaine : ${w.n} réponses sur ${w.jours} jour(s), ${w.pct} % de réussite.`),
    E.length ? h('div', { class: 'mp-scroll' }, h('table', { class: 'mp-tab' }, h('thead', null, h('tr', null, ...['Compétence', 'Essais', 'Réussite', 'Dernière fois', 'À revoir', 'Mémoire'].map((x) => h('th', null, x)))), h('tbody', null, ...lignes)))
      : h('p', { class: 'muted' }, 'Pas encore de données : elles se remplissent dès que Hajar répond aux missions.'),
    h('h3', null, '📅 Révision du jour'),
    h('p', null, R.length ? `À revoir : ${R.slice(0, 4).map(([k]) => nom(k.split('/')[1])).join(', ')}.` : 'Rien à revoir aujourd’hui ✓'),
    h('div', { class: 'actions' },
      h('button', { class: 'btn primary', type: 'button', disabled: !R.length, onclick: () => { UI.closeDialog(); setTimeout(lancerRevision, 250); } }, '▶️ Lancer la révision pour Hajar'),
      h('button', { class: 'btn', type: 'button', onclick: imprimer }, '🖨️ Bilan de la semaine')),
    h('p', { class: 'muted' }, 'Principe : une compétence réussie 3 fois de suite monte d’une boîte et revient plus tard (1, 3, 7, 14 puis 30 jours). Une erreur la fait redescendre et la ramène le lendemain.'));
}

function imprimer() {
  const { h } = UI; const w = semaine(); const E = Object.entries(comp()).filter(([, e]) => e.n);
  const fortes = E.filter(([, e]) => e.n >= 5).sort((a, b) => taux(b[1]) - taux(a[1])).slice(0, 3);
  const faibles = aRevoir().slice(0, 4);
  const byId = new Map(C.db().questions.map((q) => [q.id, q]));
  const erreurs = faibles.flatMap(([, e]) => e.err.slice(-2).map((id) => byId.get(id)).filter(Boolean));
  const old = document.getElementById('print-bilan'); if (old) old.remove();
  const box = h('div', { id: 'print-bilan' },
    h('h1', null, `Bilan de la semaine — ${S.get().name || 'Hajar'}`), h('p', null, `Du ${new Date(Date.now() - 6 * DAY).toLocaleDateString('fr-BE')} au ${new Date().toLocaleDateString('fr-BE')}`),
    h('p', null, `${w.n} réponses sur ${w.jours} jour(s) · ${w.pct} % de réussite · ${S.totalStars()} étoiles au total.`),
    h('h2', null, '💪 Points forts'), h('ul', null, ...(fortes.length ? fortes.map(([k, e]) => h('li', null, `${nom(k.split('/')[1])} : ${taux(e)} % (${e.n} essais)`)) : [h('li', null, 'Pas encore assez de données.')])),
    h('h2', null, '🎯 À retravailler'), h('ul', null, ...(faibles.length ? faibles.map(([k, e]) => h('li', null, `${nom(k.split('/')[1])} : ${taux(e)} % (${e.n} essais)`)) : [h('li', null, 'Rien de particulier ✓')])),
    erreurs.length ? h('h2', null, '✏️ Questions ratées à refaire ensemble') : '', erreurs.length ? h('ol', null, ...erreurs.map((q) => h('li', null, q.prompt))) : '',
    h('h2', null, '📋 Toutes les compétences'), h('table', null, h('tr', null, ...['Compétence', 'Essais', 'Réussite', 'À revoir'].map((x) => h('th', null, x))),
      ...E.map(([k, e]) => h('tr', null, h('td', null, `${UI.SUBJECT_LABEL[k.split('/')[0]] || ''} · ${nom(k.split('/')[1])}`), h('td', null, String(e.n)), h('td', null, `${taux(e)} %`), h('td', null, quand(e.due))))));
  document.body.append(box); document.body.classList.add('printing');
  const fin = () => { document.body.classList.remove('printing'); box.remove(); window.removeEventListener('afterprint', fin); };
  window.addEventListener('afterprint', fin);
  try { window.print(); } catch (e) { fin(); }
  setTimeout(() => { if (!matchMedia('print').matches) fin(); }, 60000);
}
