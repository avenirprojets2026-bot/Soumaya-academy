// « Le Royaume invisible de la Salle des Mille Données » : Statistica (la cité sous le miroir, 6 lieux + la mairie),
// Papéria (la capitale des fournitures dans le bocal violet : la poste royale, le train-trousse, l'usine de surligneurs),
// le QG d'enquête (le mystère des 24 votes), les 10 cachettes de la salle, la lettre de Papa et le carnet des découvertes.
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, shuffle, nombres, ordre, eur, hm } from './escales_kit.js';

const A = (f) => asset('assets/mdon/' + f);
const V = (f) => asset('assets/cine/' + f);
const VX = (f) => asset('assets/voice/mdon/' + f);
const G = () => { const b = S.get(); const g = b.mdon || (b.mdon = {}); g.stat = g.stat || []; g.dec = g.dec || []; g.tiroirs = g.tiroirs || Array(6).fill(''); g.cmd = g.cmd || 0; g.enq = g.enq || 0; return g; };
const save = () => S.save();
const game = () => window.__game;
const go = (scene) => { UI.closeDialog(); setTimeout(() => game() && game().goScene(scene), 80); };
const openP = (p) => { UI.closeDialog(); setTimeout(() => game() && game().openPanel(p), 80); };
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const vids = new Set();
const stopAll = () => { vids.forEach((v) => { try { v.pause(); } catch (e) { /* */ } }); vids.clear(); };
function film(host, src, { subs = [], poster, onEnd, auto = false } = {}) {
  const v = h('video', { class: 'ur-video', src: V(src), controls: '', playsinline: '', preload: 'auto', 'data-testid': 'md-video', ...(poster ? { poster } : {}) });
  const sub = h('div', { class: 'ur-sub' }); vids.add(v);
  host.append(h('div', { class: 'ur-stage gh-stage' }, v, sub));
  let last = '';
  v.addEventListener('timeupdate', () => { const t = v.currentTime; const s = subs.find(([a, b]) => t >= a && t < b); const k = s ? s[3] : '';
    if (k !== last) { last = k; sub.replaceChildren(...(s ? [h('b', null, s[2] + ' : '), s[3]] : [])); sub.classList.toggle('on', !!s); } });
  v.addEventListener('ended', () => onEnd && onEnd());
  if (auto) { Voice.stop(); v.play().catch(() => {}); }
  return v;
}
function ecoute(f) { Voice.stop(); const a = new Audio(VX(f)); vids.add(a); a.play().catch(() => {}); return a; }
const decouvre = (k) => { const g = G(); if (!g.dec.includes(k)) { g.dec.push(k); save(); UI.toast('📔 Nouvelle page dans « Mes découvertes secrètes » !'); } };
const banner = (f, alt) => h('img', { class: 'pa-banner', src: A(f), alt });

// ---------- petits dessins (diagramme en barres, tableau, graphique en ligne, traits de comptage) ----------
const COUL = ['#ff7eb6', '#7ec8ff', '#ffd166', '#8be28b', '#c39bff', '#ff9f5a'];
function barres(cats, vals, { max, pas = 2, unite = '' } = {}) {
  const M = max || Math.ceil(Math.max(...vals) / pas) * pas;
  const grad = []; for (let y = 0; y <= M; y += pas) grad.push(y);
  return h('div', { class: 'md-chart' }, h('div', { class: 'md-axe' }, ...grad.slice().reverse().map((y) => h('span', null, y + unite))),
    h('div', { class: 'md-bars', style: `--n:${grad.length - 1}` }, ...cats.map((c, i) => h('div', { class: 'md-col' }, h('i', { style: `height:${100 * vals[i] / M}%;background:${COUL[i % 6]}` }), h('small', null, c)))));
}
function tableau(tete, lignes) {
  return h('table', { class: 'md-table' }, h('tr', null, ...tete.map((t) => h('th', null, t))), ...lignes.map((l) => h('tr', null, ...l.map((c) => h('td', null, String(c))))));
}
const traits = (n) => h('span', { class: 'md-traits' }, ...Array.from({ length: Math.floor(n / 5) }, () => h('b', null, 'IIII')), n % 5 ? h('i', null, 'I'.repeat(n % 5)) : '');

// ---------- Statistica : les 6 lieux ----------
const LIEUX = {
  tours: ['🏙️', 'Les tours de cristal', 'Lire et construire un diagramme', 'tours.webp', 'md_tours.webm'],
  telepherique: ['🚡', 'Le téléphérique', 'Comparer des valeurs et calculer des écarts', 'telepherique.webp', 'md_telepherique.webm'],
  pont: ['🌉', 'Le pont suspendu', 'Compléter une suite logique', 'pont.webp', 'md_pont.webm'],
  banque: ['🏦', 'La banque royale', 'Calculer des recettes et des dépenses', 'banque.webp', 'md_banque.webm'],
  palais: ['🏰', 'Le palais rose', 'Résoudre une enquête statistique', 'palais.webp', 'md_palais.webm'],
  redaction: ['📰', 'La rédaction', 'Interpréter les résultats d’un sondage', 'redaction.webp', 'md_redaction.webm'],
};
function gagne(k, host, talk) {
  const g = G(); const neuf = !g.stat.includes(k); if (neuf) { g.stat.push(k); save(); }
  reussi('md-stat-' + k, host); burst(host);
  talk(neuf ? `Bravo ! ${LIEUX[k][1]} s’illumine dans Statistica (${g.stat.length} / 6).` : 'Bravo, encore réussi !', false);
  if (g.stat.length === 6 && neuf) host.append(row(btn('👑 Devenir la maire de Statistica', () => openP('mdon-mairie'), 'primary', 'md-go-mairie')));
}
function tours(body, talk) {
  const cats = shuffle(['🍓 Fraise', '🍫 Chocolat', '🍦 Vanille', '🍋 Citron', '🥭 Mangue']).slice(0, 5); const vals = cats.map(() => ri(1, 6) * 2);
  const z = h('div');
  body.append(h('p', { class: 'prompt' }, '📊 Les habitants de Statistica ont voté pour leur glace préférée. Lis le diagramme.'), barres(cats, vals), z);
  const imax = vals.indexOf(Math.max(...vals)); const j = imax === 1 ? 2 : 1;
  const items = [{ q: `Combien de votes pour ${cats[0].slice(3)} ?`, a: vals[0], why: `La barre monte jusqu’à ${vals[0]}.` },
    { q: 'Combien d’habitants ont voté en tout ?', a: vals.reduce((x, y) => x + y, 0), why: 'On additionne toutes les barres.' },
    { q: `Combien de votes de plus pour ${cats[imax].slice(3)} que pour ${cats[j].slice(3)} ?`, a: vals[imax] - vals[j], why: 'On fait la différence entre les deux barres.' }];
  nombres(z, talk, items, (ok) => {
    if (ok < 2) { talk('Relis bien le diagramme et recommence !', false); return; }
    // construire
    const cible = cats.slice(0, 4).map(() => ri(1, 8)); const cur = [0, 0, 0, 0];
    const zz = h('div'); z.append(h('h3', null, '🏗️ À toi de construire le diagramme'), tableau(['Glace', ...cats.slice(0, 4)], [['Votes', ...cible]]), zz);
    const draw = () => { zz.replaceChildren(barres(cats.slice(0, 4), cur.map((x) => x || 0.0001), { max: 8, pas: 1 }), h('div', { class: 'md-plus' }, ...cats.slice(0, 4).map((c, i) => h('div', null, btn('−', () => { cur[i] = Math.max(0, cur[i] - 1); draw(); }, 'small'), h('b', null, cur[i]), btn('+', () => { cur[i] = Math.min(8, cur[i] + 1); draw(); }, 'small', 'md-plus-' + i)))),
      row(btn('✅ Vérifier mon diagramme', () => { if (cur.every((x, i) => x === cible[i])) { gagne('tours', zz, talk); zz.querySelector('.md-tours-ok') || zz.append(h('p', { class: 'md-ok md-tours-ok' }, '✨ Les tours de cristal grandissent !')); } else talk('Compare chaque barre avec le tableau…', false); }, 'primary', 'md-tours-check'))); };
    draw();
  });
}
function telepherique(body, talk) {
  const cab = ['🔴', '🔵', '🟡', '🟢'].map((c) => [c, ri(9, 48)]);
  const z = h('div');
  body.append(h('p', { class: 'prompt' }, '🚡 Chaque cabine transporte des passagers. Compare-les !'), tableau(['Cabine', ...cab.map((c) => c[0])], [['Passagers', ...cab.map((c) => c[1])]]), z);
  const v = cab.map((c) => c[1]); const mx = Math.max(...v), mn = Math.min(...v);
  nombres(z, talk, [{ q: 'Quel est l’écart entre la cabine la plus remplie et la moins remplie ?', a: mx - mn, why: `${mx} − ${mn} = ${mx - mn}.` },
    { q: `Combien de passagers de plus dans la cabine ${cab[0][0]} que dans la cabine ${cab[1][0]} ? (écris 0 si elle en a moins)`, a: Math.max(0, v[0] - v[1]), why: 'On calcule la différence.' },
    { q: 'Combien de passagers en tout dans les 4 cabines ?', a: v.reduce((x, y) => x + y, 0), why: 'On additionne.' }], (ok) => {
    if (ok < 2) { talk('Réessaie : un écart, c’est une soustraction.', false); return; }
    const o = h('div'); z.append(o);
    ordre(o, talk, 'Range les cabines de la moins remplie à la plus remplie :', [...cab].sort((a, b) => a[1] - b[1]).map((c, k) => ({ k, txt: `${c[0]} ${c[1]}` })), () => gagne('telepherique', o, talk));
  });
}
const SUITES = () => { const d = ri(3, 9), s = ri(2, 20); const a = [0, 1, 2, 3, 4].map((i) => s + i * d); const b0 = ri(2, 5); const b = [b0, b0 * 2, b0 * 4, b0 * 8];
  return [[`${a.slice(0, 4).join(' · ')} · … ?`, String(a[4]), [String(a[4] + 1), String(a[3] + d * 2)], `On ajoute ${d} à chaque fois.`],
    [`${b.slice(0, 3).join(' · ')} · … ?`, String(b[3]), [String(b[2] + b0), String(b[3] + 2)], 'On double à chaque fois.'],
    [`${100 - 7} · ${100 - 14} · ${100 - 21} · … ?`, '72', ['70', '79'], 'On enlève 7 à chaque fois.'],
    ['🔴 🔵 🟡 🔴 🔵 🟡 🔴 … ?', '🔵', ['🟡', '🔴'], 'Le motif rouge-bleu-jaune se répète.'],
    ['🔺 🔺 ⬛ 🔺 🔺 ⬛ 🔺 … ?', '🔺', ['⬛', '⚪'], 'Le motif est triangle, triangle, carré.'],
    ['1 · 4 · 9 · 16 · … ?', '25', ['20', '24'], 'Ce sont 1×1, 2×2, 3×3, 4×4… puis 5×5.']]; };
function pont(body, talk) {
  const z = h('div');
  body.append(h('p', { class: 'prompt' }, '🌉 Une lanterne manque sur le pont ! Trouve ce qui vient ensuite dans chaque suite.'), z);
  qcm(z, talk, shuffle(SUITES()).slice(0, 5).map(([q, a, f, why]) => ({ q, opts: [a, ...f], why })), (ok) => { if (ok >= 4) gagne('pont', z, talk); else talk('Observe ce qui change d’un nombre à l’autre et réessaie.', false); });
}
function banque(body, talk) {
  const J = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi']; const rec = J.map(() => ri(5, 30)), dep = J.map(() => ri(2, 20));
  const R = rec.reduce((a, b) => a + b, 0), D = dep.reduce((a, b) => a + b, 0); const z = h('div');
  body.append(h('p', { class: 'prompt' }, '🏦 Les comptes de la boutique de cristaux cette semaine (en euros) :'), tableau(['', ...J], [['Recettes (gagné)', ...rec], ['Dépenses (payé)', ...dep]]), z);
  nombres(z, talk, [{ q: 'Combien la boutique a-t-elle gagné en tout (recettes) ?', a: R, unit: '€', why: 'On additionne la ligne des recettes.' },
    { q: 'Combien a-t-elle dépensé en tout ?', a: D, unit: '€', why: 'On additionne la ligne des dépenses.' },
    { q: 'Combien reste-t-il (recettes − dépenses) ?', a: R - D, unit: '€', why: `${R} − ${D} = ${R - D} €.` },
    { q: `Le ${J[2].toLowerCase()}, la boutique a-t-elle gagné plus qu’elle n’a dépensé ? Écris oui ou non.`, a: rec[2] > dep[2] ? 'oui' : 'non', why: `${rec[2]} € gagnés, ${dep[2]} € dépensés.` }], (ok) => { if (ok >= 3) gagne('banque', z, talk); else talk('Reprends ligne par ligne et réessaie.', false); });
}
function palais(body, talk) {
  const C = ['🐱 Chat', '🐶 Chien', '🐰 Lapin', '🐠 Poisson']; const n = C.map(() => ri(3, 14)); const z = h('div');
  body.append(h('p', { class: 'prompt' }, '🏰 Enquête au palais : « Quel est ton animal préféré ? » Les réponses sont notées avec des traits (un paquet = 5).'),
    h('div', { class: 'md-comptage' }, ...C.map((c, i) => h('div', null, h('b', null, c), traits(n[i])))), z);
  const imax = n.indexOf(Math.max(...n)); const imin = n.indexOf(Math.min(...n));
  const items = [{ q: `Combien d’habitants préfèrent le ${C[0].slice(3).toLowerCase()} ?`, a: n[0], why: 'Compte les paquets de 5, puis les traits seuls.' },
    { q: 'Combien d’habitants ont répondu en tout ?', a: n.reduce((a, b) => a + b, 0), why: 'On additionne les 4 animaux.' }];
  nombres(z, talk, items, (ok) => {
    const zz = h('div'); z.append(zz);
    qcm(zz, talk, [{ q: 'Quel animal est le plus choisi ?', opts: [C[imax], ...C.filter((_, i) => i !== imax).slice(0, 2)], why: `${C[imax]} a le plus de traits.` },
      { q: 'Quel animal est le moins choisi ?', opts: [C[imin], ...C.filter((_, i) => i !== imin).slice(0, 2)], why: `${C[imin]} a le moins de traits.` }], (ok2) => { if (ok + ok2 >= 3) gagne('palais', zz, talk); else talk('Recompte doucement les traits et réessaie.', false); });
  });
}
function redaction(body, talk) {
  const tot = 30; const f = ri(10, 14), d = ri(6, 9), n = ri(3, 5), ms = tot - f - d - n; const z = h('div');
  const R = [['⚽ Football', f], ['💃 Danse', d], ['🏊 Natation', n], ['🎨 Dessin', ms]];
  body.append(h('p', { class: 'prompt' }, `📰 Le journal de Statistica a interrogé ${tot} élèves : « Quelle activité préfères-tu ? »`), barres(R.map((r) => r[0]), R.map((r) => r[1])), z);
  const V2 = [[`Plus de la moitié des élèves préfèrent le football.`, f > 15], [`La danse a plus de votes que la natation.`, d > n], [`Le dessin a ${ms} votes.`, true], [`${f + d} élèves préfèrent le football ou la danse.`, true], [`La natation est l’activité la plus choisie.`, false]];
  qcm(z, talk, V2.map(([s, ok]) => ({ q: '📰 Vrai ou faux ? « ' + s + ' »', opts: ok ? ['Vrai', 'Faux'] : ['Faux', 'Vrai'], why: ok ? 'C’est bien ce que montre le diagramme.' : 'Le diagramme montre le contraire.' })), (ok) => { if (ok >= 4) gagne('redaction', z, talk); else talk('Un bon journaliste vérifie chaque phrase avec le diagramme. Réessaie !', false); });
}
const ACT = { tours, telepherique, pont, banque, palais, redaction };
function lieu(k) {
  const [ic, t, m, img, vid] = LIEUX[k];
  panneau(ic + ' ' + t, [[k, ic + ' ' + t, (body, talk) => { stopAll(); body.append(banner(img, t), h('p', { class: 'muted' }, '📘 Mission : ' + m)); const z = h('div'); body.append(z);
    film(z, vid, { auto: true }); const ex = h('div'); body.append(ex); ACT[k](ex, talk); }]], { sous: 'Statistica, la cité sous le miroir', cls: 'pa-panel md-panel' });
}
function mairie(body, talk) {
  const g = G(); const n = g.stat.length;
  body.append(h('div', { class: 'md-ville' }, ...Object.entries(LIEUX).map(([k, [ic, t]]) => h('button', { class: 'md-lieu' + (g.stat.includes(k) ? ' on' : ''), type: 'button', 'data-testid': 'md-lieu-' + k, onclick: () => openP('mdon-' + k) }, h('span', { class: 'pa-ic' }, ic), h('b', null, t), h('small', null, g.stat.includes(k) ? '✨ illuminé' : 'à éclairer')))),
    h('p', { class: 'prompt' }, `🏙️ ${n} / 6 lieux illuminés. Chaque bonne réponse transforme la ville.`));
  if (n < 6) { talk('Illumine les six lieux de Statistica pour devenir sa maire !', false); return; }
  const z = h('div'); body.append(h('div', { class: 'fm-pjta' }, '👑 Soumaya, maire de Statistica'), z);
  film(z, 'md_maire.webm', { auto: true, subs: [[0.5, 5, 'Soumaya', 'Je suis la maire de Statistica !']] });
  const proj = [['🎡 Un parc', ri(12, 16)], ['🏊 Une piscine', ri(6, 10)], ['📚 Une bibliothèque', ri(3, 5)]]; const q = h('div');
  body.append(h('h3', null, '🗳️ Ta première décision de maire'), h('p', { class: 'muted' }, 'Les habitants ont voté pour le prochain bâtiment.'), barres(proj.map((p) => p[0]), proj.map((p) => p[1])), q);
  qcm(q, talk, [{ q: 'Quel projet construis-tu, d’après le sondage ?', opts: [proj[0][0], proj[1][0], proj[2][0]], why: 'Une bonne maire suit le choix du plus grand nombre : le parc a le plus de votes.' }], (ok) => { if (ok) { g.maire = true; save(); reussi('md-maire', q); talk('Le parc se construit sous tes yeux ! Les habitants applaudissent leur maire !', false); } });
}

// ---------- Papéria ----------
const CATA = [['📒', 'cahier rose', 250], ['🖊️', 'stylo', 125], ['👝', 'trousse', 800], ['🧽', 'gomme', 90], ['✏️', 'crayon', 60], ['🖍️', 'surligneur', 175], ['📏', 'règle', 140], ['📎', 'boîte de trombones', 110]];
const CLIENTS = [['Hajar', '👧'], ['Zakaria', '👦'], ['Papa', '👨'], ['Mon petit chat', '🐱']];
const pl = (n, mot) => { if (n < 2) return mot; const w = mot.split(' '); w[0] += 's'; if (w[1] === 'rose') w[1] = 'roses'; return w.join(' '); };
function commande(premiere) {
  if (premiere) return { qui: CLIENTS[0], l: [[3, CATA[0]], [4, CATA[1]], [1, CATA[2]]], donne: 2500 };
  const l = shuffle(CATA).slice(0, ri(2, 3)).map((c) => [ri(1, 4), c]); const tot = l.reduce((a, [n, c]) => a + n * c[2], 0);
  const donne = [500, 1000, 2000, 5000].find((b) => b >= tot + 10) || 5000; return { qui: pick(CLIENTS), l, donne };
}
function poste(body, talk) {
  const g = G(); const c = commande(g.cmd === 0); const tot = c.l.reduce((a, [n, it]) => a + n * it[2], 0);
  body.append(banner('poste.webp', 'Le bureau de la directrice de la poste royale'), h('h3', null, '✉️ Nouvelle commande'),
    h('div', { class: 'pa-lettre md-cmd' }, h('p', null, `${c.qui[1]} Commande de ${c.qui[0]} :`), ...c.l.map(([n, it]) => h('p', null, `${it[0]} ${n} ${pl(n, it[1])} à ${eur(it[2])}`)), h('p', null, `💶 « Je te donne ${eur(c.donne)}. »`)));
  if (g.cmd === 0) ecoute('hajar_commande.mp3');
  const z = h('div'); body.append(z);
  nombres(z, talk, [{ q: 'Quel est le prix total de la commande ? (en euros)', a: tot / 100, unit: '€', why: c.l.map(([n, it]) => `${n} × ${eur(it[2])}`).join(' + ') + ` = ${eur(tot)}.` },
    { q: `${c.qui[0]} donne ${eur(c.donne)}. Combien dois-tu rendre ?`, a: (c.donne - tot) / 100, unit: '€', why: `${eur(c.donne)} − ${eur(tot)} = ${eur(c.donne - tot)}.` }], (ok) => {
    if (ok < 1) { talk('Reprends le calcul article par article.', false); return; }
    g.cmd++; save(); reussi('md-poste', z);
    const zz = h('div'); z.append(h('p', { class: 'md-ok' }, `📦 Commande envoyée par le tube transparent jusqu’au chalet de ${c.qui[0] === 'Hajar' ? 'Hajar' : c.qui[0]} !`), zz);
    if (g.cmd === 1) film(zz, 'md_tube.webm', { auto: true });
    zz.append(row(btn('✉️ Commande suivante', () => { body.replaceChildren(); poste(body, talk); }, 'primary', 'md-cmd-next')));
  });
  // les tiroirs à décorer + le dernier tiroir
  const DECO = ['', '🌸', '⭐', '💎', '🦋', '🎀', '🍓', '🌈', '🐱', '📚'];
  body.append(h('h3', null, '🗄️ Mes tiroirs (touche un tiroir pour le décorer)'), h('div', { class: 'md-tiroirs' }, ...g.tiroirs.map((d, i) => { const b = h('button', { class: 'md-tiroir', type: 'button', 'data-testid': 'md-tiroir-' + i }, d || '·');
    b.onclick = () => { const k = (DECO.indexOf(g.tiroirs[i]) + 1) % DECO.length; g.tiroirs[i] = DECO[k]; b.textContent = DECO[k] || '·'; save(); Sfx.tap(); }; return b; }),
  h('button', { class: 'md-tiroir md-dernier', type: 'button', 'data-testid': 'md-dernier', onclick: () => { if (G().cmd < 1) { talk('Le dernier tiroir est fermé à clé… Termine d’abord une commande !', false); return; } openP('mdon-lettre'); } }, '🔒 Le dernier tiroir')),
  h('p', { class: 'muted' }, `📦 Commandes préparées : ${g.cmd}. Ton bureau reste rangé comme tu l’as laissé.`));
}
function train(body, talk) {
  const dep = ri(8 * 60, 10 * 60 + 30); const d1 = pick([25, 35, 40, 45, 55, 75, 90]); const arr = dep + d1; const d2 = pick([15, 20, 30]);
  body.append(banner('train.webp', 'La gare du train-trousse'), h('p', { class: 'prompt' }, '🚂 L’horaire du train-trousse de Papéria :'), tableau(['Gare', 'Heure'], [['Rue des Gommes (départ)', hm(dep)], ['Tour des Crayons', hm(arr)], ['Grande Poste', hm(arr + d2)]]));
  const z = h('div'); body.append(z);
  nombres(z, talk, [{ q: 'Combien de minutes dure le trajet de la Rue des Gommes à la Tour des Crayons ?', a: d1, unit: 'min', why: `De ${hm(dep)} à ${hm(arr)} : ${d1} minutes.` },
    { q: 'Et de la Tour des Crayons à la Grande Poste ?', a: d2, unit: 'min', why: `De ${hm(arr)} à ${hm(arr + d2)} : ${d2} minutes.` },
    { q: 'Combien de minutes dure le trajet complet ?', a: d1 + d2, unit: 'min', why: `${d1} + ${d2} = ${d1 + d2} minutes.` }], (ok) => { if (ok >= 2) { reussi('md-train', z); decouvre('train'); } });
  film(body, 'md_train.webm', {});
}
function usine(body, talk) {
  const n = pick([4, 6, 8]); const b = ri(3, 9); const p = pick([150, 175, 200, 225]);
  body.append(banner('usine.webp', 'L’usine de surligneurs'), h('p', { class: 'prompt' }, `🖍️ Une boîte contient ${n} surligneurs. Une boîte coûte ${eur(p)}.`));
  const choix = h('div', { class: 'md-surl' }, ...['#ff7eb6', '#ffe14d', '#7ee27e', '#7ec8ff', '#ffab5e', '#c39bff'].map((c) => h('button', { type: 'button', class: 'md-surl-b', style: `background:${c}`, onclick: (e) => { e.currentTarget.classList.toggle('on'); Sfx.tap(); } }, '🖍️')));
  const z = h('div'); body.append(h('small', { class: 'muted' }, 'Choisis les couleurs de ta boîte personnalisée :'), choix, z);
  nombres(z, talk, [{ q: `Combien de surligneurs dans ${b} boîtes ?`, a: n * b, why: `${b} × ${n} = ${n * b}.` }, { q: `Combien coûtent ${b} boîtes ?`, a: (p * b) / 100, unit: '€', why: `${b} × ${eur(p)} = ${eur(p * b)}.` },
    { q: `L’usine a fabriqué ${n * 12} surligneurs. Combien de boîtes pleines peut-elle remplir ?`, a: 12, why: `${n * 12} : ${n} = 12.` }], (ok) => { if (ok >= 2) { reussi('md-usine', z); decouvre('usine'); } });
}
function tube(body, talk) {
  const g = G();
  if (g.enq < 2) { body.append(banner('paperia.webp', 'Les tubes pneumatiques de Papéria'), h('p', { class: 'prompt' }, '📮 Des enveloppes filent dans les tubes transparents… Rien d’étrange pour l’instant.')); talk('Les tubes de la poste transportent les lettres partout dans Papéria !', false); return; }
  film(body, 'md_bulletin.webm', { auto: true, subs: [[1, 7, 'Soumaya', 'Le voilà ! Le dernier bulletin était coincé dans le tube de Papéria !']] });
  if (g.enq < 3) { g.enq = 3; save(); }
  body.append(h('div', { class: 'pa-lettre' }, h('p', null, '🗳️ Bulletin de vote retrouvé : « 🐠 Aquarium »')), row(btn('🕵️ Retourner au QG d’enquête', () => openP('mdon-enquete'), 'primary', 'md-retour-qg')));
}

// ---------- le QG d'enquête : le mystère des 24 votes ----------
const VOTES = [['🎢 Parc d’attractions', 8], ['🐠 Aquarium', 6], ['⛸️ Patinoire', 5], ['🏛️ Musée', 4]];
function enquete(body, talk) {
  const g = G(); decouvre('qg');
  body.append(banner('qg.webp', 'Le quartier général des enquêtes'));
  const z = h('div'); body.append(z);
  const etape = () => {
    z.replaceChildren();
    if (g.enq === 0) {
      z.append(h('h3', null, '🗳️ Le mystère des 24 votes'), h('p', { class: 'prompt' }, 'La classe a voté pour la prochaine sortie. 24 élèves ont voté. Voici le dépouillement :'), tableau(['Destination', 'Votes'], VOTES));
      const q = h('div'); z.append(q);
      nombres(q, talk, [{ q: 'Combien de votes as-tu comptés en tout ?', a: 23, why: '8 + 6 + 5 + 4 = 23.' }], () => { g.enq = 1; save(); ecoute('enquete_manque.mp3'); talk('Il manque un bulletin ! 24 élèves ont voté, mais je n’en compte que 23…', false); setTimeout(etape, 2600); });
    } else if (g.enq === 1) {
      const vus = new Set();
      const ind = h('div', { class: 'md-indices' });
      const T = [['👧 Interroger Hajar', 'hajar_enquete.mp3', 'Hajar : « Moi, j’ai vu un papier rose s’envoler vers les bocaux ! »'], ['👦 Interroger Zakaria', null, 'Zakaria : « Le petit chat jouait avec un papier près du grand bocal violet ! »'], ['🐾 Suivre les empreintes du petit chat', null, 'Les empreintes mènent au bocal violet… et disparaissent à l’intérieur, près d’un tube de la poste de Papéria !']];
      z.append(h('h3', null, '🔎 Les indices'), h('p', { class: 'prompt' }, 'Un bulletin a disparu ! Interroge les témoins et suis les traces.'), ind, ...T.map(([l, au, t], i) => btn(l, () => { if (au) ecoute(au); vus.add(i); ind.append(h('p', { class: 'pa-lettre' }, t)); talk(t, !au); if (vus.size === 3) { g.enq = 2; save(); setTimeout(etape, 1800); } }, 'small', 'md-indice-' + i)));
    } else if (g.enq === 2) {
      z.append(h('p', { class: 'prompt' }, '🫙 Tous les indices mènent au bocal violet… Le bulletin est sûrement coincé dans un tube pneumatique de Papéria !'),
        h('p', { class: 'muted' }, 'Entre dans Papéria (le bocal violet de la salle) et touche les tubes de la poste.'), row(btn('🫙 Aller à Papéria', () => go('paperia'), 'primary', 'md-go-paperia')));
    } else {
      const V2 = VOTES.map(([d, n]) => [d, n + (d.includes('Aquarium') ? 1 : 0)]);
      z.append(h('h3', null, '✅ Le dépouillement complet'), tableau(['Destination', 'Votes'], V2), barres(V2.map((v) => v[0].split(' ')[0]), V2.map((v) => v[1])));
      const q = h('div'); z.append(q);
      nombres(q, talk, [{ q: 'Combien de votes en tout maintenant ?', a: 24, why: '8 + 7 + 5 + 4 = 24 : il ne manque plus rien !' }, { q: 'Combien de votes d’écart entre le parc et l’aquarium ?', a: 1, why: '8 − 7 = 1.' }], () => {
        const q2 = h('div'); q.append(q2);
        qcm(q2, talk, [{ q: 'Quelle sortie gagne l’élection ?', opts: ['🎢 Parc d’attractions', '🐠 Aquarium', '⛸️ Patinoire'], why: 'Le parc a 8 votes, c’est le plus grand nombre.' }], () => { if (g.enq < 4) { g.enq = 4; save(); } reussi('md-enquete', q2); burst(q2); talk('Enquête résolue ! Le parc d’attractions gagne avec 8 votes. Bravo, détective Soumaya !', false); });
      });
    }
  };
  etape();
}

// ---------- la lettre de Papa ----------
const LETTRE = 'Ma Soumaya, chaque cachette que tu découvres me rappelle combien tu es courageuse et curieuse. Les chiffres, les cartes et les énigmes n’ont plus de secrets pour toi… mais le plus beau trésor, c’est toi. Je suis fier de toi, aujourd’hui et pour toujours. Papa.';
function lettre(body) {
  decouvre('lettre');
  film(body, 'md_lettre.webm', { auto: true, onEnd: () => ecoute('papa_lettre.mp3') });
  body.append(h('div', { class: 'md-lettre' }, h('img', { class: 'gh-photo', src: A('papa_soumaya.jpg'), alt: 'Papa et Soumaya' }), h('div', { class: 'pa-lettre' }, h('p', null, LETTRE))),
    row(btn('🔊 Écouter la voix de Papa', () => ecoute('papa_lettre.mp3'), 'primary', 'md-papa-voix')));
  reussi('md-lettre', body);
}

// ---------- les cachettes de la salle ----------
const CACHE = {
  dossiers: ['📚', 'La bibliothèque des dossiers confidentiels', 'dossiers.webp', 'md_c_dossiers.webm'],
  marche: ['🍎', 'Le marché miniature', 'marche.webp', 'md_c_marche.webm'],
  carte: ['⭐', 'Le coffre à la carte ancienne', 'carte.webp', 'md_c_carte.webm'],
  nacelle: ['🕯️', 'La nacelle du lustre', 'nacelle.webp', 'md_c_nacelle.webm'],
  escalier: ['🪜', 'L’escalier sous la salle', 'escalier.webp', 'md_c_escalier.webm'],
  terrasse: ['🌿', 'La terrasse panoramique', 'terrasse.webp', 'md_c_terrasse.webm'],
};
const ACT_C = {
  dossiers: (z, talk) => qcm(z, talk, shuffle([
    ['Pour montrer le nombre de votes de chaque glace, j’utilise…', 'un diagramme en barres', ['une carte routière', 'une recette']],
    ['Pour suivre la température jour après jour, j’utilise…', 'un graphique en ligne', ['un dictionnaire', 'un plan de classe']],
    ['Pour croiser deux informations (classe et sport), j’utilise…', 'un tableau à double entrée', ['une phrase', 'un dessin libre']],
    ['Pour compter vite les votes pendant un sondage, j’utilise…', 'des traits (bâtons) par paquets de 5', ['des mots croisés', 'une boussole']]]).map(([q, a, f]) => ({ q, opts: [a, ...f], why: `C’est « ${a} ».` })), (ok) => ok >= 3 && reussi('md-c-dossiers', z)),
  marche: (z, talk) => { const p = pick([180, 240, 320]), k = ri(2, 4), m = pick([90, 120, 150]); nombres(z, talk, [{ q: `Les pommes coûtent ${eur(p)} le kilo. Combien pour ${k} kg ?`, a: p * k / 100, unit: '€', why: `${k} × ${eur(p)} = ${eur(p * k)}.` }, { q: `Un melon coûte ${eur(m)}. Tu paies avec 5 €. On te rend… ?`, a: (500 - m) / 100, unit: '€', why: `5 € − ${eur(m)} = ${eur(500 - m)}.` }], (ok) => ok >= 1 && reussi('md-c-marche', z)); },
  carte: (z, talk) => { const G2 = [['', 'A', 'B', 'C', 'D'], ['1', '', '🌲', '', ''], ['2', '🏰', '', '', '💧'], ['3', '', '', '❌', ''], ['4', '', '🐉', '', '']];
    z.append(h('table', { class: 'md-table md-grille' }, ...G2.map((l) => h('tr', null, ...l.map((c) => h('td', null, c))))));
    qcm(z, talk, [['Où se trouve le trésor ❌ ?', 'C3', ['B3', 'C2']], ['Où se trouve le château 🏰 ?', 'A2', ['B2', 'A1']], ['Qu’y a-t-il en B4 ?', '🐉', ['🌲', '💧']], ['Où se trouve le lac 💧 ?', 'D2', ['D1', 'C2']]].map(([q, a, f]) => ({ q, opts: [a, ...f], why: 'On lit d’abord la lettre de la colonne, puis le numéro de la ligne.' })), (ok) => ok >= 3 && reussi('md-c-carte', z)); },
  nacelle: (z, talk) => { const C = ['🔴', '🔵', '🟡', '🟢']; const seq = Array.from({ length: 4 }, () => pick(C)); let i = 0;
    const aff = h('p', { class: 'fm-pjta' }, seq.join(' ')); z.append(h('p', { class: 'prompt' }, 'Mémorise la suite des couleurs du lustre…'), aff);
    setTimeout(() => { aff.textContent = '❔ ❔ ❔ ❔'; z.append(h('p', { class: 'prompt' }, 'Touche les cristaux dans le même ordre !'), row(...C.map((c) => btn(c, () => { if (c === seq[i]) { i++; Sfx.tap(); aff.textContent = seq.slice(0, i).join(' ') + ' ❔'.repeat(4 - i); if (i === 4) { reussi('md-c-nacelle', z); talk('La nacelle s’envole jusqu’au plafond !', false); } } else { i = 0; aff.textContent = '❔ ❔ ❔ ❔'; talk('Oups ! On recommence depuis le début.', false); } }, 'md-cristal')))); }, 3500); },
  escalier: (z, talk) => qcm(z, talk, [['Les marches portent 2, 4, 6, 8… Quel nombre sur la 7e marche ?', '14', ['12', '16']], ['Et sur la 10e marche ?', '20', ['18', '22']], ['Une marche porte 30. C’est la combientième ?', 'la 15e', ['la 30e', 'la 10e']]].map(([q, a, f]) => ({ q, opts: [a, ...f], why: 'Chaque marche porte le double de son numéro.' })), (ok) => ok >= 2 && reussi('md-c-escalier', z)),
  terrasse: (z, talk) => { const J = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven']; const T = J.map(() => ri(2, 14)); const W = 300, H = 150, M = 16;
    const pts = T.map((t, i) => `${30 + i * 65},${H - 10 - t * 8}`).join(' ');
    z.append(h('div', { class: 'md-ligne' }), h('p', { class: 'muted' }, 'Températures relevées sur la terrasse (°C).'));
    const svg = `<svg viewBox="0 0 ${W + 20} ${H + 20}" class="md-svg">${[0, 4, 8, 12, M].map((y) => `<line x1="24" x2="${W}" y1="${H - 10 - y * 8}" y2="${H - 10 - y * 8}" stroke="#ccc"/><text x="2" y="${H - 6 - y * 8}" font-size="10">${y}</text>`).join('')}<polyline points="${pts}" fill="none" stroke="#e05297" stroke-width="3"/>${T.map((t, i) => `<circle cx="${30 + i * 65}" cy="${H - 10 - t * 8}" r="4" fill="#e05297"/><text x="${22 + i * 65}" y="${H + 12}" font-size="11">${J[i]}</text>`).join('')}</svg>`;
    z.querySelector('.md-ligne').innerHTML = svg;
    const imax = T.indexOf(Math.max(...T));
    nombres(z, talk, [{ q: `Quelle température le ${['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'][0]} ?`, a: T[0], unit: '°C', why: `Le point du lundi est à ${T[0]} °C.` }, { q: 'Quel est l’écart entre le jour le plus chaud et le lundi ?', a: T[imax] - T[0], unit: '°C', why: `${T[imax]} − ${T[0]} = ${T[imax] - T[0]}.` }], (ok) => ok >= 1 && reussi('md-c-terrasse', z)); },
};
function cachette(k) {
  const [ic, t, img, vid] = CACHE[k]; decouvre(k);
  panneau(ic + ' ' + t, [[k, ic + ' ' + t, (body, talk) => { body.append(banner(img, t)); const z = h('div'); body.append(z); film(z, vid, { auto: true }); const ex = h('div'); body.append(ex); ACT_C[k](ex, talk); talk('Une cachette secrète ! ' + t + '.', false); }]], { sous: 'Une cachette de la Salle des Mille Données', cls: 'pa-panel md-panel' });
}

// ---------- le carnet « Mes découvertes secrètes » ----------
const PAGES = [['statistica', '🏙️ Statistica', 'statistica.webp'], ['paperia', '🫙 Papéria', 'paperia.webp'], ['qg', '🕵️ Le QG d’enquête', 'qg.webp'], ['lettre', '💌 La lettre de Papa', 'papa_soumaya.jpg'],
  ['train', '🚂 Le train-trousse', 'train.webp'], ['usine', '🖍️ L’usine de surligneurs', 'usine.webp'], ...Object.entries(CACHE).map(([k, [ic, t, img]]) => [k, ic + ' ' + t, img])];
function carnet(body, talk) {
  const g = G();
  body.append(h('p', { class: 'prompt' }, `📔 ${g.dec.filter((k) => PAGES.some((p) => p[0] === k)).length} / ${PAGES.length} découvertes secrètes.`),
    h('div', { class: 'md-carnet' }, ...PAGES.map(([k, t, img]) => h('div', { class: 'md-page' + (g.dec.includes(k) ? ' on' : '') }, g.dec.includes(k) ? h('img', { src: A(img), alt: t }) : h('div', { class: 'md-q' }, '❔'), h('small', null, g.dec.includes(k) ? t : 'Lieu secret à découvrir')))),
    h('p', { class: 'muted' }, 'Astuce : observe bien la salle… les livres bleus, les paniers, le lustre, les marches, les plantes, le reflet du sol…'));
  talk('Mon carnet de découvertes secrètes !', false);
}

export function open(arg) {
  Voice.hush(); stopAll();
  if (LIEUX[arg]) { G(); return lieu(arg); }
  if (CACHE[arg.replace('c-', '')]) return cachette(arg.replace('c-', ''));
  const one = (titre, fn, sous) => { panneau(titre, [['x', titre, (b, t) => { stopAll(); fn(b, t); }]], { sous, cls: 'pa-panel md-panel' }); };
  if (arg === 'mairie') { decouvre('statistica'); return one('👑 La mairie de Statistica', mairie, 'Illumine les 6 lieux et deviens la maire de la ville.'); }
  if (arg === 'poste') { decouvre('paperia'); return one('✉️ La poste royale de Papéria', poste, 'Tu es la directrice : prépare les commandes et rends la monnaie.'); }
  if (arg === 'train') return one('🚂 Le train-trousse', train, 'Lire un horaire et calculer des durées.');
  if (arg === 'usine') return one('🖍️ L’usine de surligneurs', usine, 'Multiplier et partager par boîtes.');
  if (arg === 'tube') return one('📮 Les tubes pneumatiques', tube, 'La poste de Papéria.');
  if (arg === 'enquete') return one('🕵️ Le QG d’enquête', enquete, 'Le mystère des 24 votes.');
  if (arg === 'lettre') return one('💌 Le dernier tiroir', lettre, 'Une enveloppe à ton prénom…');
  return one('📔 Mes découvertes secrètes', carnet, 'Tous les lieux secrets que tu as trouvés.');
}
/** Appelée quand on arrive dans Statistica ou Papéria. */
export function arrive(k) { decouvre(k); }
