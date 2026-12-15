// Carnet, pages 3 et 4 (chapitres 16 à 25, scènes 65 à 104) : Sakura, domaine équestre, pâtisserie, académie des arts, station météo,
// monde animal, grandes civilisations, jardin de la sagesse, la ville de Soumaya, les quatre mondes légendaires
// + la grande intrigue : les dix fragments de l'atlas de l'exploratrice.
import * as UI from './ui.js';
import { dire } from './nlvoix.js';
import { h, S, Sfx, Voice, burst, shuffle, ri, qcm, pick, eur, num, hm, ES, reussi, panneau, encore, nombres, ordre, symetrie } from './escales_kit.js';

const SV = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}, ...k) => { const e = document.createElementNS(SV, tag); for (const [x, y] of Object.entries(a)) e.setAttribute(x, y); k.forEach((c) => c != null && e.append(c)); return e; };
const Qz = (L) => L.map(([q, a, f, why]) => ({ q, opts: [a, ...f], why }));
const P = (t) => h('p', { class: 'prompt' }, t);
const sans = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

// =================== L'atlas de l'exploratrice : un fragment par région ===================
const REGIONS = [['sakura', '🌸', 'Sakura'], ['equestre', '🐎', 'le domaine équestre'], ['patisserie', '🧁', 'la pâtisserie'], ['arts', '🎨', 'l’académie des arts'], ['meteo', '🌦️', 'la station météo'],
  ['animaux', '🦁', 'le monde animal'], ['civil', '🏛️', 'les civilisations'], ['sagesse', '🌙', 'le jardin de la sagesse'], ['ville', '🏙️', 'la ville de Soumaya'], ['legende', '🌌', 'les mondes légendaires']];
const LETTRES = {
  sakura: 'Si tu lis ceci, c’est que mon carnet t’a choisie. Je l’ai rempli de voyages… et j’ai caché mon atlas en dix morceaux. — A.',
  equestre: 'Les chevaux du domaine connaissent un sentier derrière la cascade. C’est là que j’ai appris à ne pas avoir peur de l’inconnu. — A.',
  patisserie: 'Chaque recette est une carte : des quantités, un ordre, une arrivée. Le chocolat belge m’a toujours donné du courage. — A.',
  arts: 'Dessine tes rêves avant de les construire. Mes plans sont devenus des ponts. — A.',
  meteo: 'Le ciel change sans cesse. Observe, note, compare : c’est le secret des explorateurs. — A.',
  animaux: 'Les animaux m’ont appris la patience. Ta Muezza connaît déjà un de mes passages secrets… — A.',
  civil: 'Les savants d’autrefois ont dessiné le monde avec des étoiles et des nombres. Mon atlas leur doit beaucoup. — A.',
  sagesse: 'Le plus beau voyage commence par une bonne action. Garde ton cœur aussi lumineux que ces lanternes. — A.',
  ville: 'Une ville se construit ensemble. Un atlas aussi : merci de l’avoir reconstruit avec moi. — A.',
  legende: 'Les mondes légendaires gardaient le cœur de mon atlas : la boussole dessinée au centre. Quand les dix morceaux seront réunis, retourne l’atlas… — A.' };
const atlas = () => { const e = ES(); return e.atlas || (e.atlas = []); };
/** Mission réussie dans une région : étoiles, fourniture éventuelle et, la première fois, le fragment d'atlas de la région. */
function gagne(k, lieu, host) {
  reussi('e3-' + k, host); const A = atlas();
  if (!A.includes(lieu)) { A.push(lieu); S.save(); const r = REGIONS.find((x) => x[0] === lieu);
    UI.toast(`🗺️ Fragment d’atlas trouvé (${A.length}/10) !`);
    host && host.append(h('div', { class: 'es3-lettre' }, h('b', null, `🗺️ Un fragment d’atlas (${A.length}/10) était caché dans ${r ? r[2] : 'cette région'} !`), h('p', null, '« ' + LETTRES[lieu] + ' »')));
    Voice.speak('Un fragment de l’atlas ! ' + LETTRES[lieu].replace(' — A.', '')); }
}
function atlasPanel() {
  const A = atlas(); const tout = A.length >= 10;
  const grid = h('div', { class: 'es3-atlas' + (tout ? ' complet' : '') }, ...REGIONS.map(([k, ic, n], i) => h('div', { class: 'es3-frag' + (A.includes(k) ? ' on' : ''), style: `--r:${(i * 37) % 13 - 6}deg` }, h('span', null, A.includes(k) ? ic : '❔'), h('small', null, A.includes(k) ? n : 'fragment caché'))));
  const lettres = A.map((k) => h('p', null, h('b', null, (REGIONS.find((x) => x[0] === k) || [])[1] + ' '), '« ' + LETTRES[k] + ' »'));
  const fin = tout ? h('div', { class: 'es3-ile' }, h('h3', null, '🏝️ L’île des Pages Blanches'), h('p', null, 'Les dix fragments s’assemblent et brillent. Au dos de l’atlas, une île apparaît, absente de toutes les cartes du monde. Même Papa n’en avait jamais entendu parler !'),
    h('p', null, 'L’exploratrice y a laissé une seule phrase : « Ici, chacune écrit la suite de son histoire. »'), h('p', null, '⛵ La traversée commencera en 5e primaire… Garde ton carnet bien précieusement !')) : h('p', { class: 'muted' }, `Réussis une mission dans chaque région des pages 3 et 4 pour trouver les fragments (${A.length}/10). Les quatre mondes légendaires s’ouvrent avec 4 fragments.`);
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel es-panel' }, UI.closeButton(), h('h2', null, '🗺️ L’atlas de l’exploratrice'),
    h('p', null, 'Ton carnet appartenait autrefois à une mystérieuse exploratrice, qui signe « A. ». Dans chaque monde, elle a caché un fragment de son immense atlas.'), grid, fin, lettres.length ? h('details', { open: !tout }, h('summary', null, `✉️ Ses messages (${lettres.length})`), ...lettres) : ''), { label: 'L’atlas de l’exploratrice', onClose: () => Voice.stop() });
  Voice.speak(tout ? 'Les dix fragments sont réunis ! Une île apparaît, absente de toutes les cartes.' : `Tu as trouvé ${A.length} fragment${A.length > 1 ? 's' : ''} sur dix.`);
}

// =================== petits outils ===================
/** Réponses en mots (on ignore majuscules, accents et espaces). items = [{ q, a: 'mot' | ['mot', 'variante'], why }] */
function mots(host, talk, items, onEnd) {
  let i = 0, ok = 0; const zone = h('div', { class: 'es-num' }); host.append(zone);
  const ask = () => {
    if (i >= items.length) { zone.replaceChildren(P(`${ok} / ${items.length} !`)); onEnd && onEnd(ok); return; }
    const it = items[i]; let essais = 0; const bons = [].concat(it.a).map(sans);
    const inp = h('input', { type: 'text', class: 'es-in wide', 'aria-label': 'Ta réponse', 'data-testid': 'es-in', autocomplete: 'off', autocapitalize: 'off' }); const fb = h('p', { class: 'muted' });
    const check = () => { const v = inp.value.trim(); if (!v) return; essais++;
      if (bons.includes(sans(v))) { if (essais === 1) ok++; Sfx.ok(); burst(zone); talk('Bravo ! ' + (it.why || ''), false); fb.textContent = '✔️ ' + (it.why || ''); i++; setTimeout(ask, 2200); }
      else if (essais >= 2) { Sfx.tap(); talk('La réponse : ' + [].concat(it.a)[0] + '. ' + (it.why || ''), false); fb.textContent = '➡️ ' + [].concat(it.a)[0] + '. ' + (it.why || ''); i++; setTimeout(ask, 3600); }
      else { Sfx.tap(); fb.textContent = 'Pas encore… Essaie encore une fois !'; inp.select(); } };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    zone.replaceChildren(it.pic ? it.pic() : '', P(it.q), h('div', { class: 'es-row' }, inp, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'es-ok', onclick: check }, 'Valider')), fb, h('small', { class: 'be-score' }, `${i + 1}/${items.length}`));
    dire(it.q);
  };
  ask();
}
/** Classer des cartes dans des boîtes. L = [{ t, k }] ; cats = [[k, libellé]] */
function classer(host, talk, consigne, cats, L, onEnd) {
  let i = 0, err = 0; const items = shuffle(L); const carte = h('div', { class: 'es3-carte' }); const boites = h('div', { class: 'es3-boites' }); const res = h('div', { class: 'es3-ranges' });
  const zones = Object.fromEntries(cats.map(([k, l]) => [k, h('div', { class: 'es3-boite' }, h('b', null, l))]));
  res.append(...Object.values(zones));
  const show = () => { if (i >= items.length) { carte.replaceChildren(P(err ? `Terminé, avec ${err} erreur${err > 1 ? 's' : ''}.` : 'Parfait, tout est bien rangé !')); boites.replaceChildren(); onEnd && onEnd(err); return; } carte.replaceChildren(h('span', null, items[i].t)); };
  boites.append(...cats.map(([k, l]) => h('button', { class: 'btn', type: 'button', 'data-k': k, onclick: (e) => { if (i >= items.length) return; const it = items[i];
    if (it.k === k) { Sfx.ok(); zones[k].append(h('span', null, it.t)); i++; show(); } else { err++; Sfx.tap(); e.currentTarget.classList.add('shake'); const b = e.currentTarget; setTimeout(() => b.classList.remove('shake'), 450); talk('Pas dans cette boîte… réfléchis encore.', false); } } }, l)));
  host.append(P(consigne), carte, boites, res); show();
}
const choix = (vals, cur, onPick) => { const box = h('div', { class: 'es-chips' }); vals.forEach((v) => { const b = h('button', { class: 'btn small' + (v === cur ? ' primary' : ''), type: 'button' }, v); b.onclick = () => { box.querySelectorAll('button').forEach((x) => x.classList.remove('primary')); b.classList.add('primary'); onPick(v); }; box.append(b); }); return box; };

// =================== Chapitre 16 — Sakura ===================
function skEcole(body, talk) {
  const e = ES(); const c = e.casier || (e.casier = { couleur: 'rose', ic: '🌸' });
  const cas = h('div', { class: 'es3-casier' }); const draw = () => cas.replaceChildren(h('span', null, c.ic), h('b', null, 'Soumaya'), h('small', null, 'casier ' + c.couleur));
  draw();
  body.append(P('🏫 Bienvenue à l’école de Sakura ! Ici, on range ses chaussures dans un casier et on met des chaussons d’école. Voici TON casier :'), cas,
    choix(['rose', 'turquoise', 'lilas', 'menthe', 'doré'], c.couleur, (v) => { c.couleur = v; S.save(); draw(); }), choix(['🌸', '🐱', '⭐', '🦋', '🎀', '🍡'], c.ic, (v) => { c.ic = v; S.save(); draw(); }));
  const host = h('div'); body.append(host);
  qcm(host, talk, Qz([['Que font les élèves japonais en arrivant à l’école ?', 'Ils changent de chaussures', ['Ils chantent dans la cour', 'Ils prennent une douche'], 'Ils rangent leurs chaussures dans un casier et mettent des chaussons d’école.'],
    ['Au Japon, qui nettoie souvent la classe ?', 'Les élèves eux-mêmes', ['Un robot', 'Les parents'], 'Chaque jour, les élèves font un petit moment de ménage ensemble.'],
    ['Au Japon, l’année scolaire commence en…', 'avril', ['septembre', 'janvier'], 'Au moment où les cerisiers fleurissent !']]), (o) => {
    host.append(P('📅 Compare ton horaire belge et ton horaire japonais.'));
    nombres(host, talk, [{ q: 'En Belgique, ta journée va de 8 h 25 à 15 h 25. Combien de minutes en tout ?', a: 420, unit: 'min', why: '7 heures = 7 × 60 = 420 minutes.' },
      { q: 'À Sakura, la classe commence à 8 h 30. Tu arrives 10 minutes avant pour changer de chaussures. À quelle heure arrives-tu ?', a: '8 h 20', why: '8 h 30 − 10 min = 8 h 20.' },
      { q: 'À Sakura, il y a 6 leçons de 45 minutes. Combien de minutes de leçons ?', a: 270, unit: 'min', why: '6 × 45 = 270 minutes (4 h 30).' }], (n) => { if (o + n >= 4) gagne('sk-ecole', 'sakura', body); });
  });
  talk('Bienvenue à l’école de Sakura ! Personnalise ton casier.');
}
const MINI = [['Gommes desserts', [['🍰', 'gomme fraisier'], ['🍩', 'gomme donut'], ['🍦', 'gomme glace'], ['🧁', 'gomme cupcake']]], ['Stylos', [['🖊️', 'stylo arc-en-ciel'], ['✒️', 'mini stylo plume'], ['🖋️', 'stylo 4 couleurs'], ['🌈', 'stylo pailleté']]],
  ['Surligneurs parfumés', [['🍓', 'surligneur fraise'], ['🍋', 'surligneur citron'], ['🫐', 'surligneur myrtille'], ['🍑', 'surligneur pêche']]], ['Mini-agendas', [['📔', 'agenda sakura'], ['📒', 'agenda chat'], ['📕', 'agenda étoiles'], ['📗', 'agenda forêt']]],
  ['Taille-crayons insolites', [['🚗', 'taille-crayon voiture'], ['🐱', 'taille-crayon chat'], ['🌍', 'taille-crayon globe'], ['🎹', 'taille-crayon piano']]], ['Autocollants holographiques', [['✨', 'holo étoile'], ['🦋', 'holo papillon'], ['🌙', 'holo lune'], ['💎', 'holo diamant']]]];
function skDistrib(body, talk) {
  const e = ES(); e.mini = e.mini || []; if (e.jetons == null) e.jetons = 3;
  const info = h('p', { class: 'prompt' }); const zone = h('div'); const col = h('div', { class: 'es3-collec' });
  const draw = () => { info.textContent = `🪙 Tu as ${e.jetons} jeton${e.jetons > 1 ? 's' : ''}. Ta collection : ${e.mini.length} / 24.`; col.replaceChildren(...MINI.flatMap(([, L]) => L.map(([ic, n]) => h('span', { class: e.mini.includes(n) ? 'on' : '', title: n }, e.mini.includes(n) ? ic : '❔')))); };
  const machines = h('div', { class: 'es3-machines' }, ...MINI.map(([nom, L], i) => h('button', { class: 'es3-machine', type: 'button', style: `--h:${i * 55}`, 'data-testid': 'e3-machine', onclick: () => {
    if (e.jetons < 1) { talk('Plus de jetons ! Gagne-en un avec un petit calcul.', false); return; }
    const reste = L.filter(([, n]) => !e.mini.includes(n)); if (!reste.length) { talk('Tu as déjà toute la collection de cette machine !', false); return; }
    const [ic, n] = pick(reste); e.jetons--; e.mini.push(n); S.save(); Sfx.win(); burst(machines); zone.replaceChildren(h('div', { class: 'es3-capsule' }, h('span', null, ic), h('b', null, n))); talk('Tu as gagné : ' + n + ' !', false); draw();
    if (e.mini.length >= 6) gagne('sk-distrib', 'sakura', body); } }, h('b', null, nom), h('small', null, '1 jeton'))));
  const gagner = h('button', { class: 'btn primary', type: 'button', 'data-testid': 'e3-jeton', onclick: () => { const a = ri(6, 9), b = ri(6, 9); zone.replaceChildren(); nombres(zone, talk, [{ q: `Pour un jeton : ${a} × ${b} = ?`, a: a * b, why: `${a} × ${b} = ${a * b}.` }], (o) => { if (o) { e.jetons++; S.save(); draw(); } }); } }, '🪙 Gagner un jeton');
  body.append(P('🎰 Une salle remplie de distributeurs transparents ! Chaque machine cache une collection de fournitures miniatures.'), info, machines, h('div', { class: 'actions' }, gagner), zone, col); draw();
  talk('Choisis une machine et tourne la poignée !');
}
const ASSIETTES = [['🟢', 'verte', 120], ['🟡', 'jaune', 180], ['🔴', 'rouge', 250], ['🔵', 'bleue', 300]];
function skResto(body, talk) {
  body.append(P('🍣 Le restaurant miniature : les assiettes tournent sur un tapis roulant. La couleur de l’assiette donne le prix.'), h('div', { class: 'es-chips' }, ...ASSIETTES.map(([c, n, p]) => h('span', { class: 'es3-tag' }, `${c} ${n} : ${eur(p)}`))));
  const host = h('div'); body.append(host); let k = 0, bons = 0;
  const next = () => {
    if (k === 3) { host.replaceChildren(P('🐱 Oh non ! Muezza tente discrètement d’attraper une assiette de saumon…'));
      nombres(host, talk, [{ q: '12 assiettes passent sur le tapis. Les clients en prennent 7 et Muezza en attrape 1. Combien en reste-t-il ?', a: 4, why: '12 − 7 − 1 = 4.' }], (o) => { if (bons + o >= 5) gagne('sk-resto', 'sakura', body); encore(host, () => { k = 0; bons = 0; next(); }, '🍣 Nouveau service'); }); return; }
    k++; const cmd = ASSIETTES.map((a) => [a, ri(0, 2)]).filter(([, n]) => n); if (!cmd.length) cmd.push([ASSIETTES[0], 2]);
    const tot = cmd.reduce((s, [a, n]) => s + a[2] * n, 0); const billet = tot <= 1000 ? 1000 : 2000;
    host.replaceChildren(h('p', { class: 'es-client' }, h('span', null, pick(['👩', '👨', '👵', '🧒'])), h('b', null, `Client ${k} : `), `« Je prends ${cmd.map(([a, n]) => `${n} assiette${n > 1 ? 's' : ''} ${a[1]}${n > 1 ? 's' : ''}`).join(', ')}. Je paie avec ${eur(billet)}. »`));
    nombres(host, talk, [{ q: 'Combien coûte son repas ?', a: tot / 100, unit: '€', why: cmd.map(([a, n]) => `${n} × ${eur(a[2])}`).join(' + ') + ' = ' + eur(tot) + '.' }, { q: 'Combien lui rends-tu ?', a: (billet - tot) / 100, unit: '€', why: `${eur(billet)} − ${eur(tot)} = ${eur(billet - tot)}.` }], (o) => { bons += o; next(); });
  };
  next(); talk('Les assiettes tournent ! Sers les clients et calcule l’addition.');
}
function skOrigami(body, talk) {
  const host = h('div');
  body.append(P('🦢 Le jardin des origamis : complète la grue en papier par symétrie. Chaque origami réussi prend vie !'), host);
  symetrie(host, talk, ['0001', '0011', '0111', '1111', '0011', '0001'], '#ff8fb8', (f) => {
    host.append(P(f ? `Encore ${f} case${f > 1 ? 's' : ''} à corriger… mais la grue s’envole quand même !` : '🕊️ La grue s’envole au-dessus de l’étang !'));
    const q = h('div'); host.append(q);
    qcm(q, talk, Qz([['Je plie un carré le long d’une diagonale. J’obtiens…', 'deux triangles', ['deux carrés', 'deux cercles'], 'La diagonale coupe le carré en deux triangles identiques.'],
      ['Combien de diagonales a un carré ?', '2', ['4', '1'], 'Un carré a 2 diagonales, qui se croisent en son centre.'],
      ['Je plie une feuille en 2, puis encore en 2. Chaque partie est…', 'un quart de la feuille', ['un tiers de la feuille', 'une moitié de la feuille'], '2 × 2 = 4 parts égales : des quarts.'],
      ['Consigne : « Rabats le coin du haut vers le bas. » Le coin du haut va…', 'vers le bas', ['vers la gauche', 'nulle part'], 'Il faut bien lire chaque mot de la consigne.']]), (o) => {
      q.append(P('🐸 La grenouille saute dans l’étang, la grue s’envole… et un petit renard en papier te montre un passage secret entre les bambous !'));
      if (o >= 3) gagne('sk-origami', 'sakura', body);
    });
  });
  talk('Complète la grue en papier par symétrie.');
}
function sakura(tab) { panneau('🌸 Le village japonais de Sakura', [['ecole', '🏫 L’école japonaise', skEcole], ['distrib', '🎰 Les distributeurs', skDistrib], ['resto', '🍣 Le restaurant', skResto], ['origami', '🦢 Les origamis', skOrigami]], { first: tab, sous: 'Cerisiers en fleurs, école, collections et origamis.' }); }

// =================== Chapitre 17 — Le domaine équestre ===================
const ROBES = [['🐴', 'alezane (brun-roux)'], ['🦄', 'blanche'], ['🐎', 'pie (taches brunes et blanches)']];
function eqCheval(body, talk) {
  const e = ES(); const c = e.cheval;
  if (c && c.nom) { c.visites = (c.visites || 0) + 1; S.save();
    body.append(h('div', { class: 'es3-casier' }, h('span', null, c.ic), h('b', null, c.nom), h('small', null, `robe ${c.robe} · équipement ${c.couleur} · visite n° ${c.visites}`)), P(`${c.nom} hennit de joie en te voyant ! Prends soin de ton cheval :`));
    const q = h('div'); body.append(q, h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => { e.cheval = null; S.save(); body.replaceChildren(); eqCheval(body, talk); } }, '🔄 Choisir un autre cheval')));
    qcm(q, talk, Qz([['Que mange surtout un cheval ?', 'de l’herbe et du foin', ['de la viande', 'des graines de tournesol seulement'], 'Le cheval est herbivore.'], ['Comment s’appelle le petit du cheval ?', 'le poulain', ['le chevreau', 'le veau'], 'Le poulain (la pouliche si c’est une femelle).'], ['Les pieds du cheval se terminent par…', 'des sabots', ['des griffes', 'des palmes'], 'Le maréchal-ferrant pose des fers sous les sabots.']]), (o) => { if (o >= 2) gagne('eq-cheval', 'equestre', body); });
    talk(`${c.nom} est content de te revoir !`); return; }
  let robe = ROBES[0], couleur = 'turquoise'; const nom = h('input', { type: 'text', maxlength: 20, class: 'es-in wide', placeholder: 'Le prénom de ton cheval' });
  body.append(P('🐴 Papa t’emmène au domaine. Dans l’écurie, trois chevaux t’attendent. Choisis le tien !'), h('div', { class: 'es-chips' }, ...ROBES.map((r) => { const b = h('button', { class: 'btn' + (r === robe ? ' primary' : ''), type: 'button' }, `${r[0]} ${r[1]}`); b.onclick = () => { robe = r; b.parentNode.querySelectorAll('button').forEach((x) => x.classList.remove('primary')); b.classList.add('primary'); }; return b; })),
    nom, P('Couleur de la selle et du tapis :'), choix(['turquoise', 'rose', 'lilas', 'bleu marine', 'doré'], couleur, (v) => { couleur = v; }),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'e3-cheval', onclick: () => { e.cheval = { ic: robe[0], robe: robe[1], nom: nom.value.trim() || 'Cannelle', couleur, visites: 0 }; S.save(); Sfx.win(); body.replaceChildren(); eqCheval(body, talk); } }, '✅ C’est mon cheval !')));
  talk('Choisis ton cheval et donne-lui un prénom.');
}
const CARTE = { '0,4': '🏡', '2,4': '🌳', '4,4': '🪵', '0,2': '🍄', '2,2': '🌉', '4,2': '🦌', '0,0': '⛰️', '2,0': '💧', '4,0': '🌲' };
function grille(pos) { const g = sv('svg', { viewBox: '0 0 250 250', class: 'es3-grille', role: 'img', 'aria-label': 'Carte du domaine' });
  for (let i = 0; i <= 5; i++) { g.append(sv('line', { x1: i * 50, y1: 0, x2: i * 50, y2: 250, stroke: '#c7b28a' }), sv('line', { x1: 0, y1: i * 50, x2: 250, y2: i * 50, stroke: '#c7b28a' })); }
  for (const [k, ic] of Object.entries(CARTE)) { const [x, y] = k.split(',').map(Number); g.append(sv('text', { x: x * 50 + 25, y: y * 50 + 34, 'text-anchor': 'middle', 'font-size': 26 }, ic)); }
  g.append(sv('text', { x: 125, y: 14, 'text-anchor': 'middle', 'font-size': 12, fill: '#7a5a2a' }, 'N ↑'));
  if (pos) g.append(sv('circle', { cx: pos[0] * 50 + 25, cy: pos[1] * 50 + 25, r: 22, fill: 'none', stroke: '#e0448a', 'stroke-width': 4 }));
  return g; }
function eqBalade(body, talk) {
  const host = h('div');
  body.append(P('🌲 Papa et toi partez à cheval. Suivez l’itinéraire sur la carte : chaque case fait 100 mètres. Le nord est en haut.'), host);
  qcm(host, talk, [{ q: 'Départ de la maison 🏡. Avance de 2 cases vers le nord, puis de 2 cases vers l’est. Où arrives-tu ?', opts: ['🦌 la clairière des cerfs', '🌉 le pont', '🍄 les champignons'], why: 'Nord : 🏡 → 🍄 ; est : 🍄 → 🌉 → 🦌.', pic: () => grille([0, 4]) },
    { q: 'Du pont 🌉, avance de 2 cases vers le nord. Que trouves-tu ?', opts: ['💧 la cascade', '🌳 le grand chêne', '⛰️ la montagne'], why: 'Du pont, 2 cases vers le nord : la cascade.', pic: () => grille([2, 2]) },
    { q: 'De la cascade 💧 au sapin 🌲 : combien de mètres vers l’est ?', opts: ['200 m', '100 m', '400 m'], why: '2 cases de 100 m = 200 m.', pic: () => grille([2, 0]) }], (o) => {
    host.append(P('💎 Derrière la cascade, une grotte remplie de cristaux ! Sur le chemin, observe la nature :'));
    const q = h('div'); host.append(q);
    qcm(q, talk, Qz([['Empreinte à 4 doigts avec des griffes, en ligne bien droite dans la neige :', 'le renard', ['le cheval', 'le canard'], 'Le renard pose ses pattes les unes devant les autres.'],
      ['Un arbre qui donne des glands :', 'le chêne', ['le sapin', 'le bouleau'], 'Le gland est le fruit du chêne.'], ['Un arbre qui garde ses aiguilles vertes en hiver :', 'le sapin', ['le chêne', 'le hêtre'], 'Le sapin est un conifère au feuillage persistant.'],
      ['Empreinte en forme de cœur, avec deux pointes :', 'le cerf (ou le chevreuil)', ['le lapin', 'l’ours'], 'Les cervidés laissent la trace de leurs deux sabots.']]), (n) => { if (o + n >= 5) gagne('eq-balade', 'equestre', body); });
  });
  talk('En selle ! Suis l’itinéraire sur la carte.');
}
function eqVeto(body, talk) {
  const e = ES(); const host = h('div');
  body.append(P('🩺 Tu accompagnes la vétérinaire du domaine pendant sa tournée. Complète ton carnet d’observation.'), host);
  classer(host, talk, 'Que mangent ces animaux ?', [['h', '🌿 herbivore'], ['c', '🥩 carnivore'], ['o', '🍽️ omnivore']],
    [{ t: '🐴 cheval', k: 'h' }, { t: '🐄 vache', k: 'h' }, { t: '🦊 renard', k: 'c' }, { t: '🐗 sanglier', k: 'o' }, { t: '🐇 lapin', k: 'h' }, { t: '🦉 chouette', k: 'c' }, { t: '🐓 poule', k: 'o' }], (err) => {
      const q = h('div'); host.append(q);
      qcm(q, talk, Qz([['La vache rumine. Cela veut dire qu’elle…', 'remâche l’herbe qu’elle a déjà avalée', ['dort debout', 'boit beaucoup de lait'], 'L’herbe remonte de son estomac (à plusieurs poches) et elle la mâche encore.'],
        ['Où la chouette effraie aime-t-elle vivre ?', 'dans les granges et les clochers', ['au fond des étangs', 'dans les terriers'], 'Elle chasse la nuit autour des fermes.'], ['Un animal dont le corps est couvert de plumes est…', 'un oiseau', ['un mammifère', 'un reptile'], 'Plumes = oiseau ; poils = mammifère ; écailles = poisson ou reptile.']]), (o) => {
        const t = h('textarea', { rows: 3, class: 'es-in wide', placeholder: 'Mon carnet d’observation : l’animal que j’ai préféré soigner et pourquoi…' }); t.value = e.carnetVeto || ''; t.onchange = () => { e.carnetVeto = t.value; S.save(); };
        q.append(t); if (err <= 2 && o >= 2) gagne('eq-veto', 'equestre', body);
      });
    });
  talk('Range chaque animal selon ce qu’il mange.');
}
function eqConcours(body, talk) {
  const e = ES(); let equipe = e.equipe || 'turquoise';
  const C = [['Soumaya', 1, 62], ['Hajar', 0, 70], ['Inès', 2, 58], ['Léo', 0, 65]];
  body.append(P('🏆 Tu organises le grand concours ! Choisis la couleur de ton équipe, puis calcule les résultats. Chaque barre tombée = 4 points de pénalité. À égalité, le plus rapide gagne.'), choix(['turquoise', 'rose', 'lilas', 'doré'], equipe, (v) => { e.equipe = v; S.save(); }),
    h('table', { class: 'es-tab' }, h('tr', null, h('th', null, 'Cavalier'), h('th', null, 'Barres tombées'), h('th', null, 'Temps')), ...C.map(([n, b, t]) => h('tr', null, h('td', null, n), h('td', null, b), h('td', null, t + ' s')))));
  const host = h('div'); body.append(host);
  nombres(host, talk, [{ q: 'Combien de points de pénalité pour Inès ?', a: 8, why: '2 barres × 4 = 8 points.' }, { q: 'Combien de secondes d’écart entre Hajar et Léo ?', a: 5, unit: 's', why: '70 − 65 = 5 secondes.' }], (o) => {
    ordre(host, talk, '🥇 Range les cavaliers du premier au dernier :', [{ k: 0, txt: 'Léo (0 barre, 65 s)' }, { k: 1, txt: 'Hajar (0 barre, 70 s)' }, { k: 2, txt: 'Soumaya (4 points)' }, { k: 3, txt: 'Inès (8 points)' }], (err) => {
      host.append(P('🏅 Zakaria remet les médailles avec un grand sourire… et en garde une pour Muezza !')); if (o >= 1 && err <= 1) gagne('eq-concours', 'equestre', body); });
  });
}
function equestre(tab) { panneau('🐎 Le domaine équestre', [['cheval', '🐴 Mon cheval', eqCheval], ['balade', '🌲 La promenade', eqBalade], ['veto', '🩺 La vétérinaire', eqVeto], ['concours', '🏆 Le concours', eqConcours]], { first: tab, sous: 'Ton cheval t’attend à chaque visite.' }); }

// =================== Chapitre 18 — La pâtisserie ===================
function paMacarons(body, talk) {
  body.append(P('🍬 Ta boutique de macarons reçoit des commandes en français et en néerlandais. Petit lexique : chocolade = chocolat, aardbei = fraise, vanille = vanille, citroen = citron, de helft = la moitié.'));
  nombres(body, talk, [{ q: '« Ik wil graag twaalf macarons, waarvan de helft met chocolade. » Combien de macarons au chocolat ?', a: 6, why: 'Twaalf = 12 ; de helft = la moitié : 6.' },
    { q: '« Ik wil graag acht macarons: drie met aardbei en de rest met vanille. » Combien à la vanille ?', a: 5, why: 'Acht = 8 ; drie = 3 ; 8 − 3 = 5.' },
    { q: '« Zes met citroen en vier met chocolade, alstublieft. » Combien de macarons en tout ?', a: 10, why: 'Zes = 6, vier = 4 : 6 + 4 = 10.' },
    { q: 'Une cliente : « Je voudrais 3 boîtes de 6 macarons. » Combien de macarons ?', a: 18, why: '3 × 6 = 18.' },
    { q: 'Un macaron coûte 1,50 €. Combien coûtent les 18 macarons ?', a: 27, unit: '€', why: '18 × 1,50 € = 27 €.' }], (o) => { if (o >= 4) gagne('pa-macarons', 'patisserie', body); });
}
const RECETTE = [['farine', 200, 'g'], ['sucre', 120, 'g'], ['beurre', 100, 'g'], ['œufs', 3, ''], ['lait', 15, 'cl']];
function paGateau(body, talk) {
  const e = ES();
  body.append(P('🎂 Chut… tu prépares en secret l’anniversaire de Hajar ! La recette est prévue pour 4 personnes, mais il y aura 8 invités.'), h('table', { class: 'es-tab' }, h('tr', null, h('th', null, 'Pour 4 personnes'), h('th', null, '')), ...RECETTE.map(([n, q, u]) => h('tr', null, h('td', null, n), h('td', null, `${q} ${u}`)))));
  const host = h('div'); body.append(host);
  nombres(host, talk, [{ q: 'Pour 8 personnes, combien de grammes de farine ?', a: 400, unit: 'g', why: '8 personnes, c’est 2 fois plus : 200 × 2 = 400 g.' }, { q: 'Pour 8 personnes, combien d’œufs ?', a: 6, why: '3 × 2 = 6 œufs.' }, { q: 'Et pour 6 personnes, combien de grammes de sucre ?', a: 180, unit: 'g', why: '6, c’est 4 + la moitié de 4 : 120 + 60 = 180 g.' }], (o) => {
    const inv = h('textarea', { rows: 4, class: 'es-in wide' }); inv.value = e.invitation || 'Chère … ,\nTu es invitée à l’anniversaire surprise de Hajar le … à … h.\nN’en parle surtout pas à Hajar !\nSoumaya';
    inv.onchange = () => { e.invitation = inv.value; S.save(); };
    host.append(P('💌 Rédige ton invitation (garde le secret !) et choisis la décoration :'), inv, choix(['🎈 ballons', '🌸 fleurs', '⭐ étoiles', '🦋 papillons'], e.deco || '', (v) => { e.deco = v; S.save(); }),
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { e.creations.unshift({ t: 'invit', nom: 'Invitation pour Hajar', s: inv.value.slice(0, 120), at: Date.now() }); S.save(); if (o >= 2) gagne('pa-gateau', 'patisserie', body); talk('Surprise prête ! Hajar va adorer.', true); } }, '🎉 Tout est prêt')));
  });
}
function tablette(n) { const g = sv('svg', { viewBox: '0 0 240 130', class: 'es3-choco', role: 'img', 'aria-label': 'Tablette de 24 carrés' }); for (let i = 0; i < 24; i++) { const x = (i % 6) * 40, y = Math.floor(i / 6) * 32; g.append(sv('rect', { x: x + 2, y: y + 2, width: 36, height: 28, rx: 4, fill: i < n ? '#8a4b2a' : '#e7c9a9', stroke: '#5a2e14' })); } return g; }
function paChocolat(body, talk) {
  const e = ES(); const host = h('div');
  body.append(P('🍫 Bienvenue à la fabrique de chocolat belge ! Remets d’abord le parcours du cacao dans l’ordre.'), host);
  ordre(host, talk, 'De la cabosse à la tablette :', ['On récolte les cabosses sur le cacaoyer', 'Les fèves fermentent quelques jours', 'Les fèves sèchent au soleil', 'On torréfie (grille) les fèves', 'On broie les fèves : la pâte de cacao', 'On mélange avec du sucre (et du lait)', 'On tempère et on verse dans les moules'].map((txt, k) => ({ k, txt })), (err) => {
    const nom = h('input', { type: 'text', maxlength: 16, class: 'es-in', value: e.tablette || 'SOUMAYA', 'aria-label': 'Le prénom sur ta tablette' });
    host.append(P('Ta tablette personnalisée a 24 carrés. Écris le prénom gravé dessus :'), nom, tablette(24));
    const q = h('div'); host.append(q);
    nombres(q, talk, [{ q: 'La moitié de la tablette, c’est combien de carrés ?', a: 12, why: '24 ÷ 2 = 12.', pic: () => tablette(12) }, { q: 'Un tiers ?', a: 8, why: '24 ÷ 3 = 8.', pic: () => tablette(8) }, { q: 'Un quart ?', a: 6, why: '24 ÷ 4 = 6.', pic: () => tablette(6) },
      { q: 'Un sixième ?', a: 4, why: '24 ÷ 6 = 4.', pic: () => tablette(4) }, { q: 'Un huitième ?', a: 3, why: '24 ÷ 8 = 3.', pic: () => tablette(3) }, { q: 'Et les trois quarts ?', a: 18, why: 'Un quart = 6, donc 3 quarts = 18.', pic: () => tablette(18) }], (o) => { e.tablette = nom.value.trim().toUpperCase() || 'SOUMAYA'; S.save(); if (o >= 4 && err <= 2) gagne('pa-chocolat', 'patisserie', body); });
  });
  talk('Remets le parcours du cacao dans l’ordre.');
}
function paCafe(body, talk) {
  body.append(P('🎈 Le café suspendu dans les nuages : les commandes arrivent en petites montgolfières, et chaque table représente un pays.'));
  qcm(body, talk, Qz([['Table 🇲🇦 Maroc : quelle boisson lui sert-on ?', 'un thé à la menthe', ['un chocolat viennois', 'un lassi'], 'Le thé à la menthe est la boisson de l’accueil au Maroc.'],
    ['Table 🇧🇪 Belgique : quelle douceur ?', 'une gaufre', ['des churros', 'un scone'], 'Gaufre de Liège ou de Bruxelles !'], ['Table 🇯🇵 Japon : le thé vert en poudre s’appelle…', 'le matcha', ['le chaï', 'le rooibos'], 'Le matcha se fouette avec un petit fouet en bambou.'],
    ['Table 🇮🇹 Italie : quelle est la capitale ?', 'Rome', ['Milan', 'Venise'], 'Rome est la capitale de l’Italie.'], ['Table 🇳🇱 Pays-Bas : on y parle…', 'le néerlandais', ['l’allemand', 'le danois'], 'Comme en Flandre !'],
    ['Table 🇪🇸 Espagne : on sert des churros. La capitale est…', 'Madrid', ['Barcelone', 'Séville'], 'Madrid est la capitale de l’Espagne.']]), (o) => { if (o >= 4) gagne('pa-cafe', 'patisserie', body); });
}
function patisserie(tab) { panneau('🧁 La pâtisserie de Soumaya', [['macarons', '🍬 Les macarons', paMacarons], ['gateau', '🎂 Le gâteau de Hajar', paGateau], ['chocolat', '🍫 La chocolaterie', paChocolat], ['cafe', '🎈 Le café des nuages', paCafe]], { first: tab, sous: 'Recettes, proportions, fractions et néerlandais.' }); }

// =================== Chapitre 19 — L'académie des arts et du design ===================
function plan(L, l, t) { const k = 30; const g = sv('svg', { viewBox: `0 0 ${L * k + 60} ${l * k + 50}`, class: 'es3-plan', role: 'img', 'aria-label': t }); g.append(sv('rect', { x: 30, y: 20, width: L * k, height: l * k, fill: '#fff3df', stroke: '#2bb3b1', 'stroke-width': 3 }));
  for (let i = 1; i < L; i++) g.append(sv('line', { x1: 30 + i * k, y1: 20, x2: 30 + i * k, y2: 20 + l * k, stroke: '#f1dcc0' })); for (let j = 1; j < l; j++) g.append(sv('line', { x1: 30, y1: 20 + j * k, x2: 30 + L * k, y2: 20 + j * k, stroke: '#f1dcc0' }));
  g.append(sv('text', { x: 30 + L * k / 2, y: 14, 'text-anchor': 'middle', 'font-size': 13 }, L + ' m'), sv('text', { x: 18, y: 24 + l * k / 2, 'text-anchor': 'middle', 'font-size': 13 }, l + ' m'), sv('text', { x: 30 + L * k / 2, y: 40 + l * k, 'text-anchor': 'middle', 'font-size': 12 }, t)); return g; }
function arArchi(body, talk) {
  body.append(P('📐 On te confie une maison vide ! Dessine les chambres. Chaque carreau du plan = 1 m².'));
  nombres(body, talk, [{ q: 'Ta chambre mesure 4 m sur 3 m. Quel est son périmètre ?', a: 14, unit: 'm', why: '4 + 3 + 4 + 3 = 14 m.', pic: () => plan(4, 3, 'Chambre de Soumaya') },
    { q: 'Quelle est son aire (le nombre de carreaux) ?', a: 12, unit: 'm²', why: '4 × 3 = 12 m².', pic: () => plan(4, 3, 'Chambre de Soumaya') },
    { q: 'La chambre de Hajar est un carré de 3 m de côté. Son aire ?', a: 9, unit: 'm²', why: '3 × 3 = 9 m².', pic: () => plan(3, 3, 'Chambre de Hajar') },
    { q: 'La chambre de Zakaria mesure 5 m sur 2 m. On pose des plinthes tout autour, sauf devant la porte (1 m). Combien de mètres de plinthes ?', a: 13, unit: 'm', why: 'Périmètre 5 + 2 + 5 + 2 = 14 m, moins 1 m de porte = 13 m.', pic: () => plan(5, 2, 'Chambre de Zakaria') }], (o) => { if (o >= 3) gagne('ar-archi', 'arts', body); });
}
function arPoupees(body, talk) {
  const host = h('div');
  body.append(P('🏠 Tu construis une maison de poupées. Appuie sur l’étoile ⭐ pour rétrécir et entrer dedans… mais d’abord, mets chaque meuble dans la bonne pièce !'), host);
  classer(host, talk, 'Où va chaque meuble ?', [['ch', '🛏️ chambre'], ['sdb', '🛁 salle de bain'], ['cu', '🍳 cuisine'], ['sa', '🛋️ salon']],
    [{ t: '🛏️ lit', k: 'ch' }, { t: '🚿 douche', k: 'sdb' }, { t: '🧊 frigo', k: 'cu' }, { t: '🛋️ canapé', k: 'sa' }, { t: '🪥 lavabo', k: 'sdb' }, { t: '🍳 cuisinière', k: 'cu' }, { t: '📺 télévision', k: 'sa' }, { t: '🧸 coffre à jouets', k: 'ch' }], (err) => {
      host.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: (ev) => { ev.currentTarget.remove(); host.append(P('✨ Tu rétrécis… et tu entres dans ta maison ! Tout est à ta taille.'));
        nombres(host, talk, [{ q: 'La maison de poupées est 10 fois plus petite que la réalité. Une vraie porte mesure 2 m. Combien mesure la porte miniature (en cm) ?', a: 20, unit: 'cm', why: '2 m = 200 cm ; 200 ÷ 10 = 20 cm.' }, { q: 'Une vraie table mesure 80 cm de haut. Et la table miniature ?', a: 8, unit: 'cm', why: '80 ÷ 10 = 8 cm.' }], (o) => { if (err <= 2 && o >= 1) gagne('ar-poupees', 'arts', body); }); } }, '⭐ Rétrécir')));
    });
}
const PALETTE = ['#ff8fb8', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#ffffff', '#3a2246'];
function arMusee(body, talk) {
  const e = ES(); const host = h('div');
  body.append(P('🖼️ Le musée des tableaux vivants : touche un tableau… et entre dans le paysage !'), host);
  qcm(host, talk, Qz([['Tu entres dans une forêt peinte avec des couleurs transparentes, diluées dans l’eau. C’est…', 'une aquarelle', ['une sculpture', 'une mosaïque'], 'L’aquarelle se peint avec des couleurs mélangées à l’eau.'],
    ['Un village peint par petites touches de couleur, pour montrer la lumière : c’est l’impressionnisme. Un peintre impressionniste célèbre :', 'Claude Monet', ['Léonard de Vinci', 'Pablo Picasso'], 'Monet a peint des nymphéas et des jardins pleins de lumière.'],
    ['Une ville faite de lignes noires et de rectangles rouges, jaunes et bleus fait penser à…', 'Piet Mondrian', ['Vincent van Gogh', 'Claude Monet'], 'Mondrian peignait avec des lignes droites et des couleurs primaires.'], ['Les trois couleurs primaires en peinture sont…', 'rouge, jaune, bleu', ['vert, orange, violet', 'noir, blanc, gris'], 'En les mélangeant, on obtient les autres couleurs.']]), () => {
    let coul = PALETTE[0]; const cells = []; const g = h('div', { class: 'es-grid es3-toile', style: 'grid-template-columns:repeat(10,1fr)' });
    for (let i = 0; i < 100; i++) { const c = h('button', { class: 'es-cell', type: 'button', 'aria-label': 'case ' + (i + 1) }); c.onclick = () => { c.style.background = coul; c.dataset.c = coul; }; cells.push(c); g.append(c); }
    host.append(P('🎨 À toi de créer ton œuvre ! Choisis une couleur et touche les cases.'), h('div', { class: 'es-chips' }, ...PALETTE.map((p) => { const b = h('button', { class: 'es3-pot', type: 'button', style: `background:${p}`, 'aria-label': 'couleur' }); b.onclick = () => { coul = p; }; return b; })), g,
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const n = cells.filter((c) => c.dataset.c).length; if (n < 10) { talk('Colorie au moins dix cases.', false); return; } e.creations.unshift({ t: 'tableau', nom: 'Mon tableau vivant', s: `${n} cases colorées`, at: Date.now() }); S.save(); gagne('ar-musee', 'arts', body); talk('Ton tableau est accroché au musée !', true); } }, '🖼️ Accrocher mon tableau')));
  });
}
const AFFAIRES = [['trousse', 300], ['3 cahiers', 450], ['livre de lecture', 600], ['gourde pleine', 500], ['boîte à tartines', 350]];
function arCartable(body, talk) {
  const e = ES(); const c = e.cartable || (e.cartable = { couleur: 'turquoise', motif: '🌸', poches: 3, init: 'S.B.' });
  const ini = h('input', { type: 'text', maxlength: 4, class: 'es-in', value: c.init, 'aria-label': 'Initiales brodées' }); ini.onchange = () => { c.init = ini.value; S.save(); };
  body.append(P('🎒 Dessine ton cartable idéal :'), choix(['turquoise', 'rose', 'lilas', 'bleu marine', 'menthe'], c.couleur, (v) => { c.couleur = v; S.save(); }), choix(['🌸', '⭐', '🐱', '🦋', '❄️', '🍓'], c.motif, (v) => { c.motif = v; S.save(); }),
    choix(['2 poches', '3 poches', '4 poches'], `${c.poches} poches`, (v) => { c.poches = +v[0]; S.save(); }), h('div', { class: 'es-row' }, h('small', null, 'Initiales brodées :'), ini),
    P('Vérifie maintenant que tout rentre, et que ce n’est pas trop lourd :'), h('table', { class: 'es-tab' }, ...AFFAIRES.map(([n, g]) => h('tr', null, h('td', null, n), h('td', null, g + ' g')))));
  const host = h('div'); body.append(host);
  nombres(host, talk, [{ q: 'Quelle est la masse totale de ces affaires, en grammes ?', a: 2200, unit: 'g', why: '300 + 450 + 600 + 500 + 350 = 2 200 g.' }, { q: 'Et en kilogrammes ? (écris avec une virgule)', a: 2.2, unit: 'kg', why: '2 200 g = 2,2 kg.' },
    { q: 'Le cartable vide pèse 800 g. Combien pèse le cartable rempli, en kg ?', a: 3, unit: 'kg', why: '2 200 g + 800 g = 3 000 g = 3 kg.' }], (o) => {
    qcm(host, talk, Qz([['Où ranger l’objet le plus lourd (le livre) ?', 'contre le dos, dans la grande poche', ['dans la petite poche de devant', 'accroché à l’extérieur'], 'Le poids près du dos est plus facile à porter.']]), (n) => { if (o + n >= 3) gagne('ar-cartable', 'arts', body); });
  });
}
function arts(tab) { panneau('🎨 L’académie des arts et du design', [['archi', '📐 Architecture', arArchi], ['poupees', '🏠 Maison de poupées', arPoupees], ['musee', '🖼️ Tableaux vivants', arMusee], ['cartable', '🎒 Mon cartable', arCartable]], { first: tab, sous: 'Plans, périmètres, aires, échelles et création.' }); }

// =================== Chapitre 20 — La station météorologique ===================
const SEMAINE = [['lun', 3], ['mar', 5], ['mer', 7], ['jeu', 6], ['ven', 2], ['sam', -1], ['dim', 4]];
function graphe() { const g = sv('svg', { viewBox: '0 0 300 170', class: 'es3-graphe', role: 'img', 'aria-label': 'Températures de la semaine' }); const y0 = 120, k = 12;
  for (let t = -2; t <= 8; t += 2) g.append(sv('line', { x1: 30, y1: y0 - t * k, x2: 295, y2: y0 - t * k, stroke: t === 0 ? '#3a2246' : '#e3d9ee' }), sv('text', { x: 24, y: y0 - t * k + 4, 'text-anchor': 'end', 'font-size': 10 }, t + '°'));
  SEMAINE.forEach(([d, t], i) => { const x = 42 + i * 37; g.append(sv('rect', { x, y: t >= 0 ? y0 - t * k : y0, width: 24, height: Math.abs(t) * k, rx: 3, fill: t < 0 ? '#5aa9e6' : '#ff9f43' }), sv('text', { x: x + 12, y: 160, 'text-anchor': 'middle', 'font-size': 11 }, d)); }); return g; }
function meLabo(body, talk) {
  const host = h('div');
  body.append(P('🌡️ Le laboratoire du climat, tout en haut de la montagne. À quoi sert chaque instrument ?'), host);
  qcm(host, talk, Qz([['Le thermomètre mesure…', 'la température', ['la pluie', 'le vent'], 'En degrés Celsius (°C).'], ['Le pluviomètre mesure…', 'la quantité de pluie', ['la température', 'la pression'], 'En millimètres de pluie.'],
    ['La girouette indique…', 'la direction du vent', ['la vitesse du vent', 'l’heure'], 'Elle tourne pour montrer d’où vient le vent.'], ['L’anémomètre mesure…', 'la vitesse du vent', ['la direction du vent', 'l’humidité'], 'Ses petites coupelles tournent plus vite quand le vent souffle fort.'],
    ['Le baromètre mesure…', 'la pression de l’air', ['la pluie', 'la neige'], 'Quand la pression baisse, le mauvais temps arrive souvent.']]), (o) => {
    host.append(P('📊 Voici les températures de la semaine à la station :'), graphe());
    nombres(host, talk, [{ q: 'Quelle est la température la plus haute ?', a: 7, unit: '°C', why: 'Mercredi : 7 °C.' }, { q: 'Et la plus basse ?', a: -1, unit: '°C', why: 'Samedi : −1 °C, sous zéro.' }, { q: 'Quel est l’écart entre les deux ?', a: 8, unit: '°C', why: 'De −1 °C à 7 °C : 1 + 7 = 8 degrés.' }], (n) => { if (o + n >= 6) gagne('me-labo', 'meteo', body); });
  });
}
const TEMPS = { '☀️': ['ensoleillé', 'het is zonnig'], '⛅': ['nuageux', 'het is bewolkt'], '🌧️': ['il pleuvra', 'het regent'], '❄️': ['il neigera', 'het sneeuwt'], '⛈️': ['orageux', 'er is onweer'] };
const VILLES = [['Bruxelles', 'Brussel'], ['Liège', 'Luik'], ['Ostende', 'Oostende'], ['les Hautes Fagnes', 'de Hoge Venen']];
function mePresente(body, talk) {
  const e = ES(); const b = e.bulletin || (e.bulletin = VILLES.map((_, i) => ({ ic: ['🌧️', '⛅', '☀️', '❄️'][i], t: [7, 6, 8, -2][i] })));
  const out = h('div');
  const rows = VILLES.map(([fr], i) => { const t = h('input', { type: 'number', class: 'es-in', value: b[i].t, 'aria-label': 'Température à ' + fr, style: 'width:5em' }); t.onchange = () => { b[i].t = +t.value; S.save(); };
    return h('tr', null, h('td', null, fr), h('td', null, choix(Object.keys(TEMPS), b[i].ic, (v) => { b[i].ic = v; S.save(); })), h('td', null, t, ' °C')); });
  const phrase = (i, nl) => { const [fr, nlv] = VILLES[i]; const [tf, tn] = TEMPS[b[i].ic]; const deg = Math.abs(b[i].t) > 1 ? 's' : '';
    if (nl) return `In ${nlv} wordt het ${b[i].t} graden en ${tn}.`;
    const ver = tf.startsWith('il ') ? tf : `le temps sera ${tf}`; return `${fr === 'les Hautes Fagnes' ? 'Dans les Hautes Fagnes' : 'À ' + fr}, il fera ${b[i].t} degré${deg} et ${ver}.`; };
  body.append(P('📺 Devant l’écran géant de la Belgique, prépare ton bulletin météo, en français et en néerlandais.'), h('table', { class: 'es-tab' }, ...rows),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'e3-bulletin', onclick: () => {
      const fr = 'Bonjour à tous ! ' + VILLES.map((_, i) => phrase(i, false)).join(' ') + ' Bonne journée !'; const nl = 'Goedemorgen allemaal! ' + VILLES.map((_, i) => phrase(i, true)).join(' ') + ' Fijne dag!';
      out.replaceChildren(h('div', { class: 'es3-bulletin' }, h('h3', null, '🇫🇷 Mon bulletin'), h('p', null, fr), h('h3', null, '🇳🇱 Mijn weerbericht'), h('p', null, nl)));
      Voice.speak(fr); e.creations.unshift({ t: 'meteo', nom: 'Mon bulletin météo', s: fr.slice(0, 120), at: Date.now() }); S.save(); gagne('me-presente', 'meteo', body); } }, '🎙️ Présenter la météo')), out);
  talk('Prépare ton bulletin : choisis le temps et la température de chaque ville.');
}
function meSaisons(body, talk) {
  const host = h('div');
  body.append(P('🎈 La montgolfière des quatre saisons survole quatre paysages. Prépare la bonne tenue et explique ce que fait la nature.'), host);
  qcm(host, talk, Qz([['🍂 Escale dans la forêt d’automne : que font les feuilles ?', 'elles changent de couleur et tombent', ['elles poussent', 'elles deviennent bleues'], 'En automne, beaucoup d’arbres perdent leurs feuilles.'],
    ['🏔️ La montagne enneigée : quelle tenue ?', 'anorak, bonnet et gants', ['maillot et casquette', 'imperméable seulement'], 'Il fait sous 0 °C : il faut se couvrir.'], ['❄️ En hiver, le hérisson…', 'hiberne', ['migre vers l’Afrique', 'change de couleur'], 'Il dort tout l’hiver dans un abri de feuilles.'],
    ['🌷 La prairie au printemps : que voit-on ?', 'des bourgeons et des fleurs', ['des feuilles mortes', 'de la neige partout'], 'La nature se réveille.'], ['🏖️ En été en Belgique, le jour le plus long est vers le…', '21 juin', ['21 décembre', '1er janvier'], 'C’est le solstice d’été.']]), (o) => {
    ordre(host, talk, '🔁 Remets les saisons dans l’ordre, en commençant par l’automne :', [{ k: 0, txt: '🍂 automne' }, { k: 1, txt: '❄️ hiver' }, { k: 2, txt: '🌷 printemps' }, { k: 3, txt: '🏖️ été' }], (err) => { if (o >= 4 && err <= 1) gagne('me-saisons', 'meteo', body); });
  });
}
const PHENO = [['🌈', 'La formation d’un arc-en-ciel', ['Le soleil brille dans ton dos', 'Des gouttes de pluie flottent devant toi', 'La lumière entre dans chaque goutte et se décompose', 'Les couleurs apparaissent : rouge, orange, jaune, vert, bleu, indigo, violet']],
  ['☁️', 'La naissance d’un nuage', ['Le soleil chauffe l’eau des mers', 'L’eau s’évapore : une vapeur invisible', 'La vapeur monte et se refroidit', 'Elle se condense en minuscules gouttelettes : un nuage !']],
  ['❄️', 'La formation d’un flocon', ['Dans un nuage très froid, une gouttelette gèle autour d’une poussière', 'Un petit cristal de glace apparaît', 'Le cristal grandit et forme six branches', 'Le flocon devient lourd et tombe']],
  ['⚡', 'L’apparition d’un orage', ['L’air chaud et humide monte très vite', 'Un énorme nuage se forme : le cumulonimbus', 'Des charges électriques s’accumulent dans le nuage', 'L’éclair jaillit, puis le tonnerre gronde']]];
function mePheno(body, talk) {
  const e = ES(); const vus = e.pheno || (e.pheno = []); const host = h('div');
  const portes = h('div', { class: 'es-chips' }, ...PHENO.map(([ic, t, L], i) => h('button', { class: 'btn' + (vus.includes(i) ? ' primary' : ''), type: 'button', onclick: () => { host.replaceChildren(h('h3', null, ic + ' ' + t), h('small', { class: 'muted' }, '⏸️ Le phénomène est ralenti : remets les étapes dans l’ordre.'));
    ordre(host, talk, 'Les étapes, de la première à la dernière :', L.map((txt, k) => ({ k, txt })), (err) => { if (!vus.includes(i)) { vus.push(i); S.save(); } portes.children[i].classList.add('primary'); host.append(P(err ? 'Bien observé !' : 'Parfait, tu as tout compris !'));
      if (vus.length === 4) { const q = h('div'); host.append(q); qcm(q, talk, Qz([['Tu vois l’éclair, puis tu entends le tonnerre 3 secondes plus tard. Le son parcourt environ 340 m par seconde. L’orage est à environ…', '1 km', ['100 m', '10 km'], '3 × 340 m = 1 020 m, environ 1 km.']]), () => gagne('me-pheno', 'meteo', body)); } }); } }, `${ic} ${t}`)));
  body.append(P('🚪 Quatre portes mènent à des simulations des phénomènes naturels. Ouvre-les toutes !'), portes, host);
}
function meteo(tab) { panneau('🌦️ La station météorologique', [['labo', '🌡️ Le laboratoire', meLabo], ['presente', '📺 Je présente la météo', mePresente], ['saisons', '🎈 Les quatre saisons', meSaisons], ['phenomenes', '🌈 Les phénomènes', mePheno]], { first: tab, sous: 'Instruments, graphiques, saisons et phénomènes naturels.' }); }

// =================== Chapitre 21 — Le monde animal ===================
const SAFARI = [['🦁', 'le lion', 'Il vit en groupe (une troupe) dans la savane. Ce sont surtout les lionnes qui chassent.'], ['🐘', 'l’éléphant', 'C’est le plus gros animal terrestre. Sa trompe lui sert de nez, de main et de douche !'],
  ['🦒', 'la girafe', 'C’est l’animal le plus haut : jusqu’à 5 mètres et plus. Elle mange les feuilles des acacias.'], ['🦓', 'le zèbre', 'Ses rayures sont uniques, comme nos empreintes digitales.'],
  ['🦛', 'l’hippopotame', 'Il passe ses journées dans l’eau pour se protéger du soleil et sort la nuit pour brouter.'], ['🐆', 'le guépard', 'C’est l’animal terrestre le plus rapide : il dépasse les 100 km/h en pointe.']];
function anSafari(body, talk) {
  const e = ES(); e.photos = e.photos || []; const enc = h('div', { class: 'es3-collec' }); const zone = h('div'); let i = 0;
  const drawEnc = () => enc.replaceChildren(...SAFARI.map(([ic, n]) => h('span', { class: e.photos.includes(n) ? 'on' : '', title: n }, e.photos.includes(n) ? ic : '📷')));
  const next = () => { if (i >= SAFARI.length) { zone.replaceChildren(P(`📔 Ton encyclopédie contient ${e.photos.length} fiches.`)); if (e.photos.length >= 5) gagne('an-safari', 'animaux', body); return; }
    const [ic, n, fiche] = SAFARI[i]; const autres = shuffle(SAFARI.filter((x) => x[1] !== n)).slice(0, 2).map((x) => x[1]);
    zone.replaceChildren(h('div', { class: 'es3-photo' }, ic)); const q = h('div'); zone.append(q);
    qcm(q, talk, [{ q: '📸 Clic ! Quel animal as-tu photographié ?', opts: [n, ...autres], why: fiche }], (o) => { if (o && !e.photos.includes(n)) { e.photos.push(n); S.save(); drawEnc(); } i++; setTimeout(next, 300); }); };
  body.append(P('📸 En route pour le safari avec Papa et le guide ! Photographie les animaux pour compléter ton encyclopédie.'), enc, zone); drawEnc(); next();
}
function anBebes(body, talk) {
  qcm(body, talk, Qz([['Le petit de l’éléphant est…', 'l’éléphanteau', ['le poulain', 'le faon'], 'L’éléphanteau reste longtemps près de sa mère.'], ['Le petit de la girafe est…', 'le girafon', ['le chevreau', 'le lionceau'], 'Il mesure déjà presque 2 mètres à la naissance !'],
    ['Le petit du lion est…', 'le lionceau', ['le louveteau', 'l’ourson'], 'Les lionceaux jouent beaucoup pour apprendre à chasser.'], ['Le petit du loup est…', 'le louveteau', ['le renardeau', 'le marcassin'], 'Les louveteaux naissent dans une tanière.'],
    ['Le panda géant vit…', 'dans les forêts de bambous de Chine', ['dans la savane africaine', 'sur la banquise'], 'Il mange surtout du bambou, beaucoup de bambou !'], ['Le petit du sanglier est…', 'le marcassin', ['le chevreau', 'le veau'], 'Le marcassin a un pelage rayé.'],
    ['Le kangourou porte son petit…', 'dans sa poche (la poche ventrale)', ['sur sa tête', 'dans un nid'], 'Le kangourou est un marsupial.']]), (o) => { if (o >= 5) gagne('an-bebes', 'animaux', body); });
  talk('Bienvenue au sanctuaire des bébés animaux !');
}
function anCabane(body, talk) {
  const host = h('div');
  body.append(P('🔭 La nuit tombe sur la cabane dans la jungle. Avec tes jumelles et ton carnet, range les animaux : actifs le jour ☀️ ou la nuit 🌙 ?'), host);
  classer(host, talk, 'Diurne (le jour) ou nocturne (la nuit) ?', [['j', '☀️ diurne'], ['n', '🌙 nocturne']], [{ t: '🦉 le hibou', k: 'n' }, { t: '🦇 la chauve-souris', k: 'n' }, { t: '🦅 l’aigle', k: 'j' }, { t: '🐿️ l’écureuil', k: 'j' }, { t: '🦔 le hérisson', k: 'n' }, { t: '🦋 le papillon', k: 'j' }, { t: '🐒 le singe', k: 'j' }], (err) => {
    const q = h('div'); host.append(P('👂 Tu entends des cris dans la nuit… Qui fait ce bruit ?'), q);
    qcm(q, talk, Qz([['Le hibou…', 'hulule', ['rugit', 'coasse'], 'Hou-hou !'], ['Le loup…', 'hurle', ['barrit', 'hennit'], 'Aouuuh !'], ['La grenouille…', 'coasse', ['hulule', 'brait'], 'Croâ croâ !'], ['L’éléphant…', 'barrit', ['miaule', 'aboie'], 'Avec sa trompe, comme une trompette.'], ['Le lion…', 'rugit', ['bêle', 'gazouille'], 'On l’entend à plusieurs kilomètres.']]), (o) => { if (err <= 2 && o >= 4) gagne('an-cabane', 'animaux', body); });
  });
}
function anMuezza(body, talk) {
  body.append(P('🐱 Muezza disparaît derrière un arbre… Tu la suis et découvres un village miniature habité par des chats ! Ici, Muezza est une célébrité.'), h('p', { class: 'es-client' }, h('span', null, '🐱'), h('b', null, 'Muezza : '), '« Tu sais pourquoi je remue parfois le bout de ma queue quand je regarde par la fenêtre ? »'));
  const host = h('div'); body.append(host);
  qcm(host, talk, Qz([['Quand Muezza remue le bout de sa queue en regardant un oiseau, elle est…', 'concentrée, prête à chasser', ['en train de dormir', 'malade'], '« Je suis une chasseuse, même à la fenêtre ! »'],
    ['Quand un chat cligne lentement des yeux en te regardant, il dit…', '« Je te fais confiance »', ['« J’ai sommeil »', '« Je suis fâché »'], '« Cligne lentement toi aussi : c’est un bisou de chat ! »'],
    ['Oreilles aplaties en arrière et queue qui fouette : le chat est…', 'inquiet ou fâché', ['très heureux', 'affamé'], '« Dans ce cas, laisse-moi tranquille un moment. »'], ['Quand un chat pétrit une couverture avec ses pattes, il…', 'se sent bien, comme quand il était chaton', ['veut faire du pain', 'a froid'], '« Les chatons pétrissent le ventre de leur maman. »'],
    ['Quel chat n’a presque pas de poils ?', 'le sphynx', ['le persan', 'le maine coon'], 'Le persan a de longs poils ; le maine coon est très grand.'], ['Quel chat a les yeux bleus et le bout des pattes, des oreilles et de la queue plus foncé ?', 'le siamois', ['le chartreux', 'le sphynx'], 'Le chartreux, lui, est tout gris-bleu.']]), (o) => {
    if (o >= 4) gagne('an-muezza', 'animaux', body); host.append(P('🐾 Les chats du village organisent une fête en l’honneur de Muezza… et de toi !')); });
  talk('Muezza t’emmène dans son royaume secret !');
}
function animaux(tab) { panneau('🦁 L’expédition autour du monde animal', [['safari', '📸 Le safari', anSafari], ['bebes', '🐘 Les bébés animaux', anBebes], ['cabane', '🔭 La cabane', anCabane], ['muezza', '🐱 Le royaume de Muezza', anMuezza]], { first: tab, sous: 'Observer, classer et comprendre les animaux.' }); }

// =================== Chapitre 22 — Les grandes civilisations ===================
const CODE = { A: '🦅', E: '🪶', I: '🌿', O: '🪢', U: '🐤', S: '🧣', P: '🟫', H: '🌀', N: '🌊', X: '🧺', L: '🦁', R: '👄', T: '🍞', M: '🦉' };
const coder = (m) => [...m].map((c) => CODE[c] || c).join(' ');
function cvEgypte(body, talk) {
  const host = h('div');
  body.append(P('📜 Tu deviens apprentie scribe au bord du Nil ! Voici le code du scribe (un alphabet simplifié, inspiré des hiéroglyphes ; les vrais signes notaient surtout des sons).'),
    h('div', { class: 'es3-code' }, ...Object.entries(CODE).map(([l, s]) => h('span', null, h('b', null, s), l))), host);
  mots(host, talk, [{ q: 'Décode ce mot : ' + coder('NIL'), a: 'nil', why: 'Le Nil, le fleuve qui fait vivre l’Égypte.' }, { q: 'Et celui-ci : ' + coder('SPHINX'), a: 'sphinx', why: 'Le Sphinx, corps de lion et tête humaine.' }, { q: 'Le message secret : ' + coder('SOUS LE SPHINX'), a: 'sous le sphinx', why: 'La salle cachée est sous le Sphinx !' }], (o) => {
    const q = h('div'); host.append(P('🗝️ La salle cachée s’ouvre…'), q);
    qcm(q, talk, Qz([['Sur quoi écrivaient les scribes ?', 'sur du papyrus', ['sur du plastique', 'sur des écrans'], 'Le papyrus est fabriqué avec une plante des bords du Nil.'], ['Les grandes pyramides de Gizeh étaient…', 'des tombeaux de pharaons', ['des greniers à blé', 'des phares'], 'Elles ont été construites il y a environ 4 500 ans.'], ['Le roi de l’Égypte ancienne s’appelait…', 'le pharaon', ['l’empereur', 'le bourgmestre'], 'Toutânkhamon est un pharaon célèbre.']]), (n) => { if (o + n >= 4) gagne('cv-egypte', 'civil', body); });
  });
}
function cvRome(body, talk) {
  const host = h('div');
  body.append(P('🏛️ Une journée dans une ville romaine : thermes, marché, aqueduc, mosaïques… Dans une boutique, les prix sont écrits en chiffres romains.'), h('div', { class: 'es-chips' }, ...[['I', 1], ['V', 5], ['X', 10], ['L', 50], ['C', 100], ['D', 500], ['M', 1000]].map(([r, n]) => h('span', { class: 'es3-tag' }, `${r} = ${n}`))), host);
  nombres(host, talk, [{ q: 'Une amphore d’huile coûte XII sesterces. Combien ?', a: 12, why: 'X + I + I = 10 + 1 + 1 = 12.' }, { q: 'Un pain coûte IX as. Combien ? (un I devant le X, on l’enlève)', a: 9, why: 'IX = 10 − 1 = 9.' }, { q: 'Une tunique coûte XL sesterces.', a: 40, why: 'XL = 50 − 10 = 40.' }, { q: 'Une mosaïque coûte LXV sesterces.', a: 65, why: 'L + X + V = 50 + 10 + 5 = 65.' }], (o) => {
    mots(host, talk, [{ q: 'Écris 19 en chiffres romains :', a: 'xix', why: 'XIX = 10 + 9.' }, { q: 'Écris 2026 en chiffres romains :', a: 'mmxxvi', why: 'MM = 2 000, XX = 20, VI = 6.' }], (n) => {
      const q = h('div'); host.append(q); qcm(q, talk, Qz([['À quoi servait un aqueduc ?', 'à transporter l’eau vers la ville', ['à garder les chevaux', 'à faire de la musique'], 'Comme le pont du Gard, en France.'], ['Les thermes romains étaient…', 'des bains publics', ['des écoles', 'des temples'], 'On s’y lavait, on y discutait, on y faisait du sport.']]), (p) => { if (o + n + p >= 6) gagne('cv-rome', 'civil', body); }); });
  });
}
function cvChateau(body, talk) {
  const host = h('div');
  body.append(P('🏰 Tu franchis le pont-levis du château médiéval. Le seigneur te confie l’organisation de la grande fête ! Qui fait quoi ?'), host);
  qcm(host, talk, Qz([['Qui ferre les chevaux et forge les outils ?', 'le forgeron', ['le copiste', 'le ménestrel'], 'Dans sa forge, le fer chauffé devient rouge.'], ['Qui recopie les manuscrits à la main ?', 'le moine copiste', ['l’écuyer', 'le boulanger'], 'Il n’y avait pas encore d’imprimerie.'],
    ['Qui joue de la musique pendant le banquet ?', 'le ménestrel', ['le forgeron', 'le meunier'], 'Il chante des histoires de chevaliers.'], ['Qui aide le chevalier et s’occupe de son armure ?', 'l’écuyer', ['le cuisinier', 'le copiste'], 'Un jour, il deviendra peut-être chevalier.'], ['À quoi sert le pont-levis ?', 'à fermer l’entrée en cas d’attaque', ['à pêcher dans les douves', 'à décorer la façade'], 'On le relève avec des chaînes.']]), (o) => {
    nombres(host, talk, [{ q: '60 invités au banquet. Chaque table accueille 8 personnes. Combien de tables faut-il au minimum ?', a: 8, why: '7 tables = 56 places : il en faut une 8e pour les 4 derniers.' }, { q: 'Chaque invité mange 2 pains. Combien de pains le boulanger doit-il préparer ?', a: 120, why: '60 × 2 = 120 pains.' }], (n) => { if (o + n >= 5) gagne('cv-chateau', 'civil', body); });
  });
}
function cvSciences(body, talk) {
  const host = h('div');
  body.append(P('🔭 Une grande bibliothèque inspirée des maisons du savoir du monde arabo-musulman. Des guides te présentent des savantes et des savants célèbres.'), host);
  qcm(host, talk, Qz([['Al-Khwârizmî, mathématicien à Bagdad, a donné son nom à un mot que l’on utilise encore. Lequel ?', 'algorithme', ['ordinateur', 'géométrie'], 'Il a aussi écrit un livre célèbre sur l’algèbre.'],
    ['Fatima al-Fihriya a fondé à Fès, en 859, la Qarawiyyin. C’est…', 'l’une des plus anciennes universités du monde encore ouvertes', ['un grand marché', 'un palais royal'], 'Elle l’a fondée avec son héritage.'],
    ['Ibn al-Haytham a étudié…', 'la lumière et la vision', ['les volcans', 'les dinosaures'], 'Il a expliqué que nous voyons grâce à la lumière qui entre dans nos yeux.'], ['Al-Idrîsî était un géographe célèbre pour…', 'ses cartes du monde', ['ses recettes', 'ses chansons'], 'Il a dessiné une grande carte du monde connu au XIIe siècle.'],
    ['Ibn Sînâ (Avicenne) a écrit un grand livre sur…', 'la médecine', ['la cuisine', 'la danse'], 'Son « Canon de la médecine » a été étudié pendant des siècles, jusqu’en Europe.'], ['L’astrolabe est un instrument qui sert à…', 'repérer les étoiles et calculer l’heure', ['peser les épices', 'mesurer la pluie'], 'Mariam al-Ijliya, à Alep, était réputée pour fabriquer des astrolabes.']]), (o) => {
    host.append(P('✨ Complète ce motif géométrique, inspiré de l’art islamique, par symétrie :'));
    symetrie(host, talk, ['0001', '0010', '0111', '1101', '0111', '0010', '0001'], '#1f8f8a', (f) => { if (o >= 4 && f <= 2) gagne('cv-sciences', 'civil', body); host.append(P(f ? 'Presque ! Regarde bien l’axe.' : '🌟 Magnifique étoile !')); });
  });
}
function civil(tab) { panneau('🏛️ Les grandes civilisations', [['egypte', '📜 L’Égypte', cvEgypte], ['rome', '🏛️ Rome', cvRome], ['chateau', '🏰 Le Moyen Âge', cvChateau], ['sciences', '🔭 L’âge d’or des sciences', cvSciences]], { first: tab, sous: 'Égypte, Rome, Moyen Âge et savants du monde arabo-musulman.' }); }

// =================== Chapitre 23 — Le jardin de la sagesse ===================
// Textes coraniques en écriture arabe courante, entièrement vocalisée ; traduction française du sens (approchée).
const SOURATES = [
  { n: 'Al-Fâtiha (L’Ouverture) · 1', v: [['بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ', 'Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux.'], ['الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', 'Louange à Allah, Seigneur des mondes,'], ['الرَّحْمَنِ الرَّحِيمِ', 'le Tout Miséricordieux, le Très Miséricordieux,'], ['مَالِكِ يَوْمِ الدِّينِ', 'Maître du Jour de la rétribution.'], ['إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'C’est Toi seul que nous adorons, et c’est Toi seul dont nous implorons le secours.'], ['اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', 'Guide-nous vers le droit chemin,'], ['صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', 'le chemin de ceux que Tu as comblés de bienfaits, non pas de ceux qui ont encouru Ta colère, ni des égarés.']] },
  { n: 'Al-Ikhlâs (Le Monothéisme pur) · 112', v: [['قُلْ هُوَ اللَّهُ أَحَدٌ', 'Dis : « Il est Allah, Unique.'], ['اللَّهُ الصَّمَدُ', 'Allah, Celui vers qui tout se tourne.'], ['لَمْ يَلِدْ وَلَمْ يُولَدْ', 'Il n’a jamais engendré et n’a pas été engendré,'], ['وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', 'et nul n’est égal à Lui. »']] },
  { n: 'Al-Falaq (L’Aube naissante) · 113', v: [['قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', 'Dis : « Je cherche protection auprès du Seigneur de l’aube naissante,'], ['مِنْ شَرِّ مَا خَلَقَ', 'contre le mal de ce qu’Il a créé,'], ['وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ', 'contre le mal de l’obscurité quand elle s’étend,'], ['وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', 'contre le mal de celles qui soufflent sur les nœuds,'], ['وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', 'et contre le mal de l’envieux quand il envie. »']] },
  { n: 'An-Nâs (Les Hommes) · 114', v: [['قُلْ أَعُوذُ بِرَبِّ النَّاسِ', 'Dis : « Je cherche protection auprès du Seigneur des hommes,'], ['مَلِكِ النَّاسِ', 'le Roi des hommes,'], ['إِلَهِ النَّاسِ', 'le Dieu des hommes,'], ['مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', 'contre le mal du mauvais conseiller qui se cache,'], ['الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', 'qui souffle le mal dans le cœur des hommes,'], ['مِنَ الْجِنَّةِ وَالنَّاسِ', 'qu’il soit djinn ou humain. »']] }];
function sgCoran(body, talk) {
  const e = ES(); e.sourates = e.sourates || []; const host = h('div');
  body.append(P('📖 La bibliothèque de lumière : apprends pas à pas de courtes sourates, avec le texte arabe vocalisé et le sens en français. Récite-les avec Papa et vérifie avec ton mushaf.'),
    h('div', { class: 'es-chips' }, ...SOURATES.map((s, i) => h('button', { class: 'btn' + (e.sourates.includes(i) ? ' primary' : ''), type: 'button', 'data-testid': 'e3-sourate', onclick: () => lire(i) }, (e.sourates.includes(i) ? '✅ ' : '') + s.n))), host);
  function lire(i) { const s = SOURATES[i]; let cache = false;
    const liste = h('ol', { class: 'es3-versets' }, ...s.v.map(([ar, fr]) => h('li', null, h('p', { class: 'es3-ar', lang: 'ar', dir: 'rtl' }, ar), h('p', { class: 'es3-fr' }, fr))));
    host.replaceChildren(h('h3', null, s.n), liste, h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: (ev) => { cache = !cache; liste.classList.toggle('cache', cache); ev.currentTarget.textContent = cache ? '👁️ Tout montrer' : '🙈 Cacher le texte arabe (je récite)'; } }, '🙈 Cacher le texte arabe (je récite)'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => { const z = h('div'); host.append(z); ordre(z, talk, 'Remets les versets dans l’ordre :', s.v.map(([ar], k) => ({ k, txt: ar })), (err) => { if (err <= 1) { if (!e.sourates.includes(i)) { e.sourates.push(i); S.save(); } gagne('sg-coran-' + i, 'sagesse', body); z.append(P('🌟 Ma shâ’ Allâh ! Tu connais l’ordre des versets.')); } else z.append(P('Relis encore une fois, puis réessaie.')); }); z.querySelectorAll('.es-card span').forEach((x) => { x.setAttribute('dir', 'rtl'); x.setAttribute('lang', 'ar'); x.classList.add('es3-ar'); }); } }, '🧩 Remettre les versets dans l’ordre')));
  }
}
const ACTIONS = [['Hajar n’arrive pas à fermer son cartable.', 'Je l’aide à le fermer', ['Je me moque d’elle', 'Je pars sans rien dire'], 'Aider sa sœur, c’est une belle action.'], ['Zakaria regarde ton paquet de biscuits.', 'Je partage avec lui', ['Je cache le paquet', 'Je mange tout très vite'], 'Partager rend deux personnes heureuses.'],
  ['Tu as promis à Papa de ranger ta chambre.', 'Je tiens ma promesse', ['J’attends qu’il oublie', 'Je dis que c’est fait'], 'Une promesse tenue, c’est la confiance.'], ['Tu as cassé un verre sans faire exprès.', 'Je dis la vérité', ['J’accuse Muezza', 'Je cache les morceaux'], 'Dire la vérité demande du courage.'],
  ['Une nouvelle élève est seule dans la cour.', 'Je l’invite à jouer', ['Je l’ignore', 'Je chuchote sur elle'], 'Respecter et accueillir les autres.'], ['La gamelle de Muezza est vide.', 'Je lui donne à manger et de l’eau fraîche', ['Je la laisse attendre', 'Je lui donne du chocolat'], 'Prendre soin des animaux (et jamais de chocolat pour un chat !).'],
  ['Ton voisin âgé porte de lourdes courses.', 'Je propose de l’aider', ['Je fais semblant de ne pas le voir', 'Je cours devant lui'], 'Aider ses voisins est une grande valeur.'], ['Ton amie a mieux réussi que toi.', 'Je la félicite sincèrement', ['Je boude', 'Je dis que c’était facile'], 'Se réjouir pour les autres rend le cœur léger.']];
function sgActions(body, talk) {
  const e = ES(); e.fleurs = e.fleurs || 0; const jardin = h('div', { class: 'es3-jardin' }); const draw = () => jardin.replaceChildren(...Array.from({ length: Math.min(e.fleurs, 40) }, (_, i) => h('span', null, ['🌷', '🌸', '🌼', '🌺', '🌻', '💐'][i % 6])), h('small', null, `${e.fleurs} fleur${e.fleurs > 1 ? 's' : ''}`));
  const host = h('div'); body.append(P('🌷 Le jardin des bonnes actions : chaque bonne action fait pousser une fleur.'), jardin, host); draw();
  qcm(host, talk, shuffle(ACTIONS).slice(0, 5).map(([q, a, f, w]) => ({ q, opts: [a, ...f], why: w })), (o) => { e.fleurs += o; S.save(); draw();
    host.append(h('p', { class: 'es-client' }, h('span', null, '👴'), h('b', null, 'Le vieux jardinier : '), '« Tu vois, une bonne action ne coûte presque rien… et pourtant elle fait fleurir tout un jardin. Laquelle as-tu déjà faite cette semaine ? »'));
    if (o >= 4) gagne('sg-actions', 'sagesse', body); encore(host, () => { body.replaceChildren(); sgActions(body, talk); }, '🌱 D’autres situations'); });
}
// Invocations authentifiées (texte vocalisé, sens, source). À vérifier avec un adulte.
const DOUAS = [['Pour rompre le jeûne', 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', 'La soif est partie, les veines sont humidifiées, et la récompense est acquise, si Allah le veut.', 'Abû Dâwûd (2357)'],
  ['Avant de manger', 'بِسْمِ اللَّهِ', 'Au nom d’Allah.', 'al-Bukhârî (5376) et Muslim (2022)'],
  ['Après avoir mangé', 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', 'Louange à Allah qui m’a nourri de ceci et me l’a accordé sans force ni puissance de ma part.', 'Abû Dâwûd (4023) et at-Tirmidhî (3458)'],
  ['En sortant de la maison', 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'Au nom d’Allah, je place ma confiance en Allah ; il n’y a de force ni de puissance qu’en Allah.', 'Abû Dâwûd (5095) et at-Tirmidhî (3426)'],
  ['Avant de dormir', 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'C’est en Ton nom, ô Allah, que je meurs et que je vis.', 'al-Bukhârî'],
  ['Au réveil', 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', 'Louange à Allah qui nous a redonné la vie après nous avoir fait mourir (le sommeil), et c’est vers Lui la résurrection.', 'al-Bukhârî'],
  ['Pour ce monde et l’au-delà', 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', 'Notre Seigneur, accorde-nous une belle part ici-bas, une belle part dans l’au-delà, et protège-nous du châtiment du Feu.', 'Coran, sourate 2, verset 201 ; l’invocation la plus fréquente du Prophète ﷺ (al-Bukhârî 6389, Muslim 2690)'],
  ['Pour apprendre', 'رَبِّ زِدْنِي عِلْمًا', 'Mon Seigneur, augmente-moi en savoir.', 'Coran, sourate 20, verset 114'],
  ['Pendant les dernières nuits (Laylat al-Qadr)', 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', 'Ô Allah, Tu es Celui qui pardonne et Tu aimes le pardon, alors pardonne-moi.', 'at-Tirmidhî (3513)']];
const VALEURS = [['صَبْر', 'la patience', 'Attendre l’iftar sans se plaindre.', 'Aide à mettre la table sans qu’on te le demande.'], ['كَرَم', 'la générosité', 'Offre un de tes jouets à un enfant qui en a besoin.', 'Préparez ensemble un colis pour une association.'], ['شُكْر', 'la gratitude', 'Dis merci à trois personnes aujourd’hui.', 'Chacun dit à table une chose dont il est reconnaissant.'],
  ['صِدْق', 'la sincérité', 'Dis toujours la vérité, même quand c’est difficile.', 'Racontez une histoire où la vérité a tout arrangé.'], ['رَحْمَة', 'la miséricorde', 'Sois douce avec Zakaria toute la journée.', 'Pensez ensemble à quelqu’un qui est malade.'], ['أَمَانَة', 'l’honnêteté', 'Rends quelque chose que tu as emprunté.', 'Jouez à « garder un secret pour une surprise ».'],
  ['عِلْم', 'le savoir', 'Apprends un nouveau mot arabe et explique-le à Hajar.', 'Lisez une histoire ensemble avant de dormir.'], ['سَلَام', 'la paix', 'Salue chaleureusement tes voisins.', 'Réconciliez-vous si vous vous êtes disputés.'], ['بِرّ', 'la bonté envers les parents', 'Fais une surprise à Papa.', 'Écris un petit mot doux pour un grand-parent.'],
  ['تَعَاوُن', 'l’entraide', 'Aide Hajar à faire ses devoirs.', 'Cuisinez l’iftar en équipe.'], ['تَوَاضُع', 'l’humilité', 'Félicite quelqu’un qui a mieux réussi que toi.', 'Chacun dit une qualité d’un autre membre de la famille.'], ['عَدْل', 'la justice', 'Partage le dessert en parts vraiment égales.', 'Inventez ensemble les règles d’un jeu juste.'],
  ['وَفَاء', 'la fidélité aux promesses', 'Tiens une promesse faite cette semaine.', 'Chacun fait une promesse pour la fin du Ramadan.'], ['ابْتِسَامَة', 'le sourire', 'Souris à chaque personne que tu croises.', 'Faites un concours de blagues gentilles.'], ['هَدِيَّة', 'le cadeau', 'Fabrique un petit cadeau pour quelqu’un.', 'Préparez des cartes pour l’Aïd.'],
  ['جَار', 'le voisin', 'Apporte quelques dattes à un voisin.', 'Invitez un voisin à partager l’iftar.'], ['صَدَقَة', 'l’aumône', 'Mets une pièce dans la tirelire de la générosité.', 'Décidez ensemble à qui donner la tirelire.'], ['نَظَافَة', 'la propreté', 'Range ta chambre sans qu’on te le rappelle.', 'Grand rangement de la maison en musique douce.'],
  ['إِحْسَان', 'faire le bien avec excellence', 'Fais tes devoirs avec ta plus belle écriture.', 'Chacun fait une chose « encore mieux que d’habitude ».'], ['حِلْم', 'la douceur et le calme', 'Respire trois fois avant de te fâcher.', 'Moment calme en famille, lumière douce.'], ['إِفْطَار', 'le repas de rupture du jeûne', 'Prépare les dattes et le lait pour toute la famille.', 'Décorez la table de l’iftar ensemble.']];
function jour(d) { if (d % 3 === 1 && d < 28) { const [t, ar, fr, src] = DOUAS[(d - 1) / 3]; return h('div', { class: 'es3-maison' }, h('h3', null, `🏮 Jour ${d} · invocation`), h('b', null, t), h('p', { class: 'es3-ar', lang: 'ar', dir: 'rtl' }, ar), h('p', null, fr), h('small', { class: 'muted' }, 'Source : ' + src)); }
  const [ar, v, defi, fam] = VALEURS[d - 1 - Math.min(Math.floor((d + 2) / 3), 9)]; return h('div', { class: 'es3-maison' }, h('h3', null, `🏮 Jour ${d} · ${v}`), h('p', null, h('span', { class: 'es3-ar', lang: 'ar', dir: 'rtl' }, ar), ` : ${v}`), h('p', null, '💝 Défi : ' + defi), h('p', null, '👨‍👧‍👧 En famille : ' + fam)); }
function sgRamadan(body, talk) {
  const e = ES(); e.ramadan = e.ramadan || []; const vue = h('div');
  const grid = h('div', { class: 'es3-village' }, ...Array.from({ length: 30 }, (_, i) => h('button', { class: 'es3-lanterne' + (e.ramadan.includes(i + 1) ? ' on' : ''), type: 'button', 'data-testid': 'e3-jour', onclick: (ev) => { const d = i + 1; vue.replaceChildren(jour(d)); ev.currentTarget.classList.add('on');
    if (!e.ramadan.includes(d)) { e.ramadan.push(d); S.save(); } if (e.ramadan.length >= 5) gagne('sg-ramadan', 'sagesse', body); vue.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, h('span', null, '🏠'), h('b', null, i + 1))));
  body.append(P('🏮 Un village nocturne avec trente petites maisons illuminées. Chaque maison cache une découverte : une invocation authentifiée, une valeur, un mot arabe, un défi de générosité et une activité en famille.'), grid, vue,
    h('small', { class: 'muted' }, 'Les invocations sont données avec leur source ; lis-les avec Papa.'));
  talk('Ouvre une maison du village du Ramadan.');
}
function sgGlobe(body, talk) {
  qcm(body, talk, Qz([['La péninsule Arabique est bordée à l’ouest par…', 'la mer Rouge', ['la mer du Nord', 'l’océan Atlantique'], 'Et au sud par la mer d’Arabie, à l’est par le golfe Persique.'], ['Dans quelle ville se trouve la Kaaba ?', 'La Mecque', ['Médine', 'Le Caire'], 'C’est vers la Kaaba que les musulmans se tournent pour prier.'],
    ['Vers quelle ville a eu lieu l’Hégire, l’émigration du Prophète ﷺ et de ses compagnons ?', 'Médine', ['Damas', 'Jérusalem'], 'L’Hégire a eu lieu en 622.'], ['Le calendrier musulman (hégirien) commence avec…', 'l’Hégire, en 622', ['la construction des pyramides', 'l’an 1000'], 'C’est pour cela qu’on compte les années « de l’Hégire ».'],
    ['Quelle grande mosquée se trouve à Médine ?', 'la mosquée du Prophète', ['la Mosquée bleue', 'la Qarawiyyin'], 'Elle a été construite à l’arrivée du Prophète ﷺ à Médine.'], ['Le grand voyageur Ibn Battûta est né en 1304 dans une ville du Maroc. Laquelle ?', 'Tanger', ['Marrakech', 'Agadir'], 'Il a voyagé près de 30 ans, de l’Afrique jusqu’à la Chine.'],
    ['Les caravanes de la route de l’encens transportaient…', 'de l’encens, de la myrrhe et des épices', ['des voitures', 'du pétrole'], 'Des chameaux traversaient le désert d’oasis en oasis.']]), (o) => { if (o >= 5) gagne('sg-globe', 'sagesse', body); });
  talk('Fais tourner le grand globe des voyages historiques.');
}
function sagesse(tab) { panneau('🌙 Le jardin de la sagesse', [['coran', '📖 La bibliothèque de lumière', sgCoran], ['actions', '🌷 Les bonnes actions', sgActions], ['ramadan', '🏮 Le calendrier du Ramadan', sgRamadan], ['globe', '🌍 Les voyages historiques', sgGlobe]], { first: tab, sous: 'Apprendre, grandir et faire le bien.' }); }

// =================== Chapitre 24 — Soumaya construit sa ville ===================
const POSTES = [['écoles', '🏫'], ['parcs', '🌳'], ['transports', '🚌'], ['hôpital', '🏥']];
function viMairie(body, talk) {
  const e = ES(); const v = e.ville || (e.ville = { nom: '', bandes: ['turquoise', 'blanc', 'rose'], embleme: '⭐', parts: [40, 15, 20, 25] });
  const COUL = { turquoise: '#2bb3b1', blanc: '#ffffff', rose: '#ff8fb8', lilas: '#b78cf2', doré: '#f2b632', bleu: '#3a6fd8', vert: '#3fbf6f', rouge: '#e45b5b' };
  const drap = h('div', { class: 'es3-drapeau' }); const drawD = () => drap.replaceChildren(...v.bandes.map((c) => h('i', { style: `background:${COUL[c]}` })), h('span', null, v.embleme));
  const nom = h('input', { type: 'text', maxlength: 24, class: 'es-in wide', value: v.nom, placeholder: 'Le nom de ta commune (ex. : Soumayaville)' }); nom.onchange = () => { v.nom = nom.value.trim(); S.save(); };
  const bandes = [0, 1, 2].map((k) => choix(Object.keys(COUL), v.bandes[k], (c) => { v.bandes[k] = c; S.save(); drawD(); }));
  const total = h('b'); const sliders = POSTES.map(([n, ic], k) => { const out = h('span'); const r = h('input', { type: 'range', min: 0, max: 100, step: 5, value: v.parts[k], 'aria-label': n }); const upd = () => { out.textContent = `${ic} ${n} : ${v.parts[k]} % = ${(20000 * v.parts[k]).toLocaleString('fr-BE')} €`; const s = v.parts.reduce((a, b) => a + b, 0); total.textContent = `Total : ${s} %` + (s === 100 ? ' ✅' : ' (il faut 100 %)'); };
    r.oninput = () => { v.parts[k] = +r.value; S.save(); upd(); sliders.forEach((f) => f.upd()); }; const row = h('div', { class: 'es3-slider' }, out, r); row.upd = upd; return row; });
  body.append(P('🏛️ Tu es la bourgmestre de ta propre commune ! Choisis son nom et dessine son drapeau.'), nom, drap, ...bandes, choix(['⭐', '🌸', '🦁', '🐱', '👑', '🌙'], v.embleme, (x) => { v.embleme = x; S.save(); drawD(); }),
    P('💶 Le budget de la commune est de 2 000 000 €. Répartis-le (1 % = 20 000 €) :'), ...sliders, total); drawD(); sliders.forEach((f) => f.upd());
  const host = h('div'); body.append(host);
  nombres(host, talk, [{ q: 'Si les écoles reçoivent un quart du budget de 2 000 000 €, combien reçoivent-elles ?', a: 500000, unit: '€', why: '2 000 000 ÷ 4 = 500 000 €.' }, { q: 'Et 10 % pour les parcs ?', a: 200000, unit: '€', why: '10 % = un dixième : 2 000 000 ÷ 10 = 200 000 €.' }], (o) => { if (o >= 1 && v.parts.reduce((a, b) => a + b, 0) === 100) gagne('vi-mairie', 'ville', body); else if (o >= 1) host.append(P('Il te reste à équilibrer le budget : le total doit faire 100 %.')); });
}
const SALLES = ['📚 bibliothèque aux fauteuils suspendus', '🤸 salle de gymnastique', '🔬 laboratoire', '🏊 piscine', '✏️ papeterie', '🌳 cour végétalisée', '🍽️ restaurant scolaire', '🎬 cinéma éducatif'];
function viEcole(body, talk) {
  const e = ES(); const sel = new Set(e.ecoleIdeale || []);
  body.append(P('🏫 Construis ton école idéale : choisis les salles.'), h('div', { class: 'es-chips' }, ...SALLES.map((s) => { const b = h('button', { class: 'btn small' + (sel.has(s) ? ' primary' : ''), type: 'button' }, s); b.onclick = () => { sel.has(s) ? sel.delete(s) : sel.add(s); b.classList.toggle('primary'); e.ecoleIdeale = [...sel]; S.save(); }; return b; })),
    P('⏰ Organise maintenant l’horaire : les cours commencent à 8 h 30. Il y a 2 leçons de 50 minutes, une récréation de 15 minutes, puis encore 2 leçons de 50 minutes.'));
  const host = h('div'); body.append(host);
  nombres(host, talk, [{ q: 'À quelle heure commence la récréation ?', a: '10 h 10', why: '8 h 30 + 100 min = 10 h 10.' }, { q: 'À quelle heure finit la matinée ?', a: '12 h 05', why: '10 h 10 + 15 min = 10 h 25 ; + 100 min = 12 h 05.' }, { q: 'La piscine accueille 24 élèves par groupe. Combien de groupes pour 96 élèves ?', a: 4, why: '96 ÷ 24 = 4.' }], (o) => { if (o >= 2 && sel.size >= 3) gagne('vi-ecole', 'ville', body); else if (o >= 2) host.append(P('Choisis au moins trois salles pour ton école.')); });
}
function viBanque(body, talk) {
  const e = ES(); const nom = (S.get().name || 'Soumaya').toUpperCase();
  body.append(P('💳 La banque des petits projets te remet une carte… entièrement fictive, rien qu’à ton nom !'), h('div', { class: 'es3-cb' }, h('small', null, 'BANQUE DES PETITS PROJETS · carte de jeu'), h('b', null, '•••• •••• •••• 2026'), h('span', null, nom), h('small', null, 'Solde : 45 €')),
    P('🎿 Ton objectif : une paire de skis à 180 € dans le jeu. Tu as déjà 45 € et tu épargnes 15 € par semaine.'));
  const host = h('div'); body.append(host);
  nombres(host, talk, [{ q: 'Combien te manque-t-il ?', a: 135, unit: '€', why: '180 − 45 = 135 €.' }, { q: 'Combien de semaines d’épargne faut-il ?', a: 9, why: '135 ÷ 15 = 9 semaines.' }], (o) => {
    host.append(P('🏷️ Trois magasins proposent des skis : A à 180 € ; B à 210 € avec 20 % de réduction ; C à 150 €, mais il faut ajouter 40 € de fixations.'));
    nombres(host, talk, [{ q: 'Quel est le prix au magasin B après la réduction ?', a: 168, unit: '€', why: '20 % de 210 = 42 ; 210 − 42 = 168 €.' }, { q: 'Et le prix total au magasin C ?', a: 190, unit: '€', why: '150 + 40 = 190 €.' }], (n) => {
      const q = h('div'); host.append(q); qcm(q, talk, Qz([['Quel magasin est le moins cher ?', 'le magasin B (168 €)', ['le magasin A (180 €)', 'le magasin C (190 €)'], '168 € < 180 € < 190 €.']]), (p) => { e.banque = { objectif: 'skis', ok: true }; S.save(); if (o + n + p >= 4) gagne('vi-banque', 'ville', body); }); });
  });
}
const ATTR = [['🎡 grande roue', 30000], ['🎢 montagnes russes', 45000], ['🎠 carrousel', 12000], ['🚂 train panoramique', 20000], ['🌊 rivière enchantée', 25000], ['🪞 maison des illusions', 15000], ['🎬 cinéma immersif', 18000], ['🏰 château gonflable', 5000]];
function viParc(body, talk) {
  const e = ES(); const sel = new Set(e.parc || []); const info = h('p', { class: 'prompt' });
  const budget = 100000; const draw = () => { const t = ATTR.filter(([n]) => sel.has(n)).reduce((s, [, c]) => s + c, 0); info.textContent = `Budget : ${budget.toLocaleString('fr-BE')} € · dépensé : ${t.toLocaleString('fr-BE')} € · reste : ${(budget - t).toLocaleString('fr-BE')} €`; return t; };
  body.append(P('🎡 Pour ta centième scène, tu ouvres ton propre parc d’attractions ! Choisis tes attractions sans dépasser le budget.'), h('div', { class: 'es-chips' }, ...ATTR.map(([n, c]) => { const b = h('button', { class: 'btn small' + (sel.has(n) ? ' primary' : ''), type: 'button' }, `${n} · ${c.toLocaleString('fr-BE')} €`);
    b.onclick = () => { if (sel.has(n)) sel.delete(n); else { sel.add(n); if (draw() > budget) { sel.delete(n); talk('Attention, cela dépasse le budget !', false); } } b.classList.toggle('primary', sel.has(n)); e.parc = [...sel]; S.save(); draw(); }; return b; })), info); draw();
  const host = h('div'); body.append(host);
  nombres(host, talk, [{ q: 'La grande roue a 24 nacelles de 4 personnes. Combien de personnes par tour ?', a: 96, why: '24 × 4 = 96.' }, { q: 'Un tour dure 12 minutes. Il y a 192 personnes dans la file. Combien de minutes attend la dernière avant de monter ?', a: 12, unit: 'min', why: '192 = 2 tours de 96 : elle monte au 2e tour, après 1 tour d’attente, donc 12 minutes.' },
    { q: 'Ce matin, 350 billets à 8 € ont été vendus. Quelle est la recette ?', a: 2800, unit: '€', why: '350 × 8 = 2 800 €.' }], (o) => { if (o >= 2 && sel.size >= 3) { gagne('vi-parc', 'ville', body); host.append(h('div', { class: 'es3-fete' }, '🎉🎆 Grande fête d’inauguration ! Papa, Hajar, Zakaria et Muezza coupent le ruban. Bravo pour ta 100e scène ! 🎆🎉')); burst(host); } else if (o >= 2) host.append(P('Choisis au moins trois attractions pour ouvrir le parc.')); });
}
function ville(tab) { panneau('🏙️ Soumaya construit sa propre ville', [['mairie', '🏛️ La mairie', viMairie], ['ecole', '🏫 Mon école idéale', viEcole], ['banque', '💳 La banque', viBanque], ['parc', '🎡 Le parc d’attractions', viParc]], { first: tab, sous: 'Budget, pourcentages, horaires et épargne.' }); }

// =================== Chapitre 25 — Les quatre mondes légendaires ===================
function lgCristal(body, talk) {
  const host = h('div');
  body.append(P('🫧 Un ascenseur transparent descend sous l’océan, jusqu’à une ville protégée par un immense dôme de cristal. Range les zones traversées, de la surface vers le fond.'), host);
  ordre(host, talk, 'De la surface vers les abysses :', [{ k: 0, txt: '☀️ La zone éclairée (0 à 200 m) : coraux et poissons colorés' }, { k: 1, txt: '🌆 La zone crépusculaire (200 à 1 000 m)' }, { k: 2, txt: '🌑 La zone de minuit (1 000 à 4 000 m) : poissons lumineux' }, { k: 3, txt: '🕳️ La zone abyssale (plus de 4 000 m)' }], (err) => {
    nombres(host, talk, [{ q: 'L’ascenseur descend de 25 mètres par minute. Combien de minutes pour atteindre 200 m ?', a: 8, unit: 'min', why: '200 ÷ 25 = 8 minutes.' }], (o) => {
      const q = h('div'); host.append(P('🐋 Depuis ta chambre sous-marine, tu observes les baleines…'), q);
      qcm(q, talk, Qz([['La baleine est…', 'un mammifère', ['un poisson', 'un reptile'], 'Elle allaite ses petits et respire de l’air.'], ['Par où la baleine respire-t-elle ?', 'par l’évent, sur sa tête', ['par des branchies', 'par la queue'], 'Elle remonte à la surface pour souffler.'], ['Le plus grand animal ayant jamais vécu est…', 'la baleine bleue', ['le requin baleine', 'le diplodocus'], 'Elle peut mesurer près de 30 mètres.']]), (n) => { if (err <= 1 && o + n >= 3) gagne('lg-cristal', 'legende', body); });
    });
  });
}
function regle(a, b) { const g = sv('svg', { viewBox: '0 0 330 70', class: 'es3-regle', role: 'img', 'aria-label': 'Règle graduée' }); g.append(sv('rect', { x: 5, y: 20, width: 320, height: 40, rx: 6, fill: '#ffe08a', stroke: '#b8860b' }));
  for (let i = 0; i <= 150; i++) { const x = 15 + i * 2; g.append(sv('line', { x1: x, y1: 20, x2: x, y2: i % 10 === 0 ? 40 : i % 5 === 0 ? 33 : 28, stroke: '#5a3a00' })); if (i % 10 === 0) g.append(sv('text', { x, y: 54, 'text-anchor': 'middle', 'font-size': 10 }, i / 10)); }
  g.append(sv('text', { x: 15 + a * 20, y: 16, 'text-anchor': 'middle', 'font-size': 16 }, '🚗'), sv('text', { x: 15 + b * 20, y: 16, 'text-anchor': 'middle', 'font-size': 16 }, '🏁')); return g; }
function lgFourn(body, talk) {
  const host = h('div');
  body.append(P('✏️ La ville entièrement faite de fournitures ! Les gratte-ciel sont des crayons, les routes des règles graduées, les ponts des rapporteurs. Tu roules dans un surligneur-voiture…'), host);
  nombres(host, talk, [{ q: 'Ta voiture part de 3,5 cm et s’arrête au drapeau à 11 cm. Quelle distance a-t-elle parcourue ?', a: 7.5, unit: 'cm', why: '11 − 3,5 = 7,5 cm.', pic: () => regle(3.5, 11) }, { q: 'Un gratte-ciel-crayon mesure 18 cm. On le taille de 2,5 cm. Combien mesure-t-il ?', a: 15.5, unit: 'cm', why: '18 − 2,5 = 15,5 cm.' }, { q: 'Combien de millimètres dans 7,5 cm ?', a: 75, unit: 'mm', why: '1 cm = 10 mm, donc 75 mm.' }], (o) => {
    const q = h('div'); host.append(q); qcm(q, talk, Qz([['Le pont-rapporteur forme un angle de 90°. C’est un angle…', 'droit', ['aigu', 'obtus'], '90° = angle droit.'], ['Un pont de 120° forme un angle…', 'obtus', ['aigu', 'droit'], 'Plus grand qu’un angle droit.'], ['Un pont de 45° forme un angle…', 'aigu', ['obtus', 'droit'], 'Plus petit qu’un angle droit : la moitié !']]), (n) => { if (o + n >= 5) gagne('lg-fourn', 'legende', body); });
  });
}
function lgZip(body, talk) {
  const e = ES();
  body.append(h('div', { class: 'es3-zip' }, h('span', null, '🤐'), h('p', null, 'Tu tires sur l’immense fermeture éclair dans le ciel…'), h('p', null, h('b', null, 'Surprise : toute la ville se trouve à l’intérieur de ton propre cartable !'), ' Les nuages sont tes gommes, les rivières tes feutres, et la lumière vient de ta lampe de poche.')));
  if (!e.zip) { e.zip = 1; S.save(); gagne('lg-zip', 'legende', body); }
  talk('Toute la ville est dans ton cartable !');
}
const MONDES = [['🙃 La Terre à l’envers', 'Ici, on lit les mots à l’envers. « ERUTIOV » veut dire…', 'voiture', ['virtuose', 'trottoir']], ['🔬 Le monde minuscule', 'Tu mesures 1,35 m. Ici, tout est 100 fois plus petit : tu mesures…', '1,35 cm', ['13,5 cm', '135 m']],
  ['🏝️ L’île des animaux néerlandophones', 'Le chat te dit : « Ik heb honger. » Il veut dire…', 'J’ai faim', ['J’ai froid', 'Je suis content']], ['🕯️ La ville sans électricité', 'Quel objet fonctionne encore ?', 'la bougie', ['la télévision', 'le grille-pain']],
  ['🔷 L’univers géométrique', 'La porte s’ouvre avec une figure à 4 côtés égaux et 4 angles droits :', 'le carré', ['le losange (sans angle droit)', 'le triangle']], ['⏳ Le château où le temps s’est arrêté', 'L’horloge s’est arrêtée à 11 h 50, il y a 25 minutes. Quelle heure est-il ?', '12 h 15', ['12 h 05', '11 h 25']],
  ['🌕 L’école sur la Lune', 'Sur la Lune, on pèse environ 6 fois moins lourd. Un cartable de 6 kg semble peser…', '1 kg', ['36 kg', '12 kg']], ['📚 La planète où les livres poussent sur les arbres', 'Un livre qui explique la vie des animaux avec des faits vrais est…', 'un documentaire', ['un conte', 'une bande dessinée de fantasy']]];
function lgPortes(body, talk) {
  const e = ES(); const ouv = e.portes3 || (e.portes3 = []); const grid = h('div', { class: 'es-portes' }); const host = h('div');
  const draw = () => grid.replaceChildren(...MONDES.map(([m], i) => h('button', { class: 'es-porte' + (ouv.includes(i) ? ' on' : ''), type: 'button', onclick: () => porte(i) }, h('b', null, m.split(' ')[0]), h('small', null, ouv.includes(i) ? 'compris !' : m.slice(m.indexOf(' ') + 1)))));
  function porte(i) { const [m, q, a, f] = MONDES[i]; host.replaceChildren(h('h3', null, m)); qcm(host, talk, [{ q: 'Pour revenir, comprends la règle de ce monde : ' + q, opts: [a, ...f], why: `Réponse : ${a}.` }], (o) => { if (o && !ouv.includes(i)) { ouv.push(i); S.save(); burst(grid); } draw(); if (ouv.length === MONDES.length) { host.append(P('🚪 Tu as compris la règle de chaque monde : toutes les portes te ramènent chez toi !')); gagne('lg-portes', 'legende', body); } }); }
  body.append(P(`🚪 Le palais des portes infinies : chaque porte mène à une réalité différente. Pour revenir, il faut comprendre sa règle (${ouv.length}/${MONDES.length}).`), grid, host); draw();
}
const METIERS = [['🩺', 'médecin', 'Comme Papa aux urgences : écouter, examiner, rassurer et soigner.', 'Une patiente a 39 °C de fièvre. La température normale est d’environ 37 °C. Combien de degrés en trop ?', 2],
  ['📐', 'architecte', 'Tu dessines une maison, tu calcules ses surfaces et tu choisis la lumière.', 'Une terrasse de 6 m sur 4 m : quelle est son aire en m² ?', 24], ['🔬', 'scientifique', 'Tu observes, tu fais des hypothèses et des expériences.', 'Une plante grandit de 3 cm par semaine. Combien de cm en 5 semaines ?', 15],
  ['👩‍🏫', 'enseignante', 'Tu expliques, tu encourages et tu corriges avec patience.', 'Ta classe a 24 élèves. Tu fais des groupes de 4. Combien de groupes ?', 6], ['🤸‍♀️', 'sportive', 'Entraînement, persévérance… et esprit d’équipe.', 'Tu cours 400 m, 5 fois. Combien de mètres en tout ?', 2000],
  ['👗', 'styliste', 'Tu dessines des collections et tu choisis des tissus.', 'Une robe demande 3 m de tissu. Combien de mètres pour 4 robes ?', 12], ['🧭', 'exploratrice', 'Cartes, boussole et découvertes, comme la mystérieuse A. !', 'Tu marches 8 km par jour pendant 6 jours. Combien de km ?', 48],
  ['🚀', 'entrepreneuse', 'Tu crées ton entreprise, tu imagines des produits et tu gères un budget.', 'Tu vends 30 carnets à 4 €. Combien d’euros ?', 120]];
function lgFutur(body, talk) {
  const e = ES(); const vus = e.miroirs || (e.miroirs = []); const host = h('div');
  const grid = h('div', { class: 'es3-miroirs' }, ...METIERS.map(([ic, m], i) => h('button', { class: 'es3-miroir' + (vus.includes(i) ? ' on' : ''), type: 'button', 'data-testid': 'e3-miroir', onclick: () => entrer(i) }, h('span', null, ic), h('small', null, 'Soumaya ' + m))));
  function entrer(i) { const [ic, m, d, q, a] = METIERS[i]; host.replaceChildren(h('h3', null, `${ic} Une journée de Soumaya ${m}`), P(d));
    nombres(host, talk, [{ q, a, why: `Réponse : ${num(a)}.` }], () => { if (!vus.includes(i)) { vus.push(i); S.save(); } grid.children[i].classList.add('on');
      if (vus.length >= 3) host.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'e3-banc', onclick: banc }, '🪑 Revenir dans la salle principale'))); }); }
  function banc() {
    const D = [['Soumaya', 'Papa, tu aimerais que je fasse quoi quand je serai grande ?'], ['Papa', 'J’aimerais surtout que tu découvres ce que tu aimes vraiment. Tu as encore tellement de choses à explorer.'], ['Soumaya', 'Même si je change plusieurs fois d’avis ?'], ['Papa', 'Autant de fois que tu veux, ma chérie. Je serai toujours là pour toi.']];
    host.replaceChildren(P('Papa t’attend sur un banc.'), ...D.map(([q, t]) => h('p', { class: 'es-client' }, h('span', null, q === 'Papa' ? '👨' : '👧'), h('b', null, q + ' : '), '« ' + t + ' »')),
      h('div', { class: 'es3-page' }, h('p', null, 'Tu refermes ton carnet. Une nouvelle page blanche apparaît, avec cette inscription :'), h('b', null, '« La suite de mon histoire, c’est moi qui vais l’écrire. »')));
    Voice.stop(); Voice.playUrl('assets/voice/es3_banc.ogg'); gagne('lg-futur', 'legende', body);
  }
  body.append(P('🪞 Une salle remplie de miroirs. Dans chacun, une version possible de ton avenir. Entre dans au moins trois miroirs pour découvrir une journée de ce métier.'), grid, host);
}
function legendeOuverte(onOk) {
  const e = ES(); const n = atlas().filter((k) => k !== 'legende').length;
  if (n >= 4 || e.legendeOuverte) { onOk(); return; }
  const a = ri(12, 19), b = ri(6, 9); const rep = h('input', { type: 'number', class: 'es-in', 'aria-label': 'Calcul de Papa' });
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel es-panel' }, UI.closeButton(), h('h2', null, '🌌 Les quatre mondes légendaires'),
    P(`🔒 Ces mondes s’ouvrent avec 4 fragments de l’atlas. Tu en as ${n}. Réussis des missions dans les autres régions des pages 3 et 4 !`),
    h('details', null, h('summary', null, '👨 Espace de Papa'), h('p', null, `Pour ouvrir dès maintenant, Papa calcule ${a} × ${b} :`), rep, h('button', { class: 'btn small', type: 'button', onclick: () => { if (+rep.value === a * b) { e.legendeOuverte = 1; S.save(); UI.closeDialog(); onOk(); } } }, 'Ouvrir'))), { label: 'Mondes légendaires', onClose: () => Voice.stop() });
  Voice.speak(`Il te faut quatre fragments de l’atlas. Tu en as ${n}.`);
}
function legende(tab) { legendeOuverte(() => panneau('🌌 Les quatre mondes légendaires', [['cristal', '🫧 La cité de cristal', lgCristal], ['fournitures', '✏️ La ville des fournitures', lgFourn], ['portes', '🚪 Les portes infinies', lgPortes], ['futur', '🪞 Soumaya du futur', lgFutur], ['zip', '🤐 Le secret du ciel', lgZip]], { first: tab, sous: 'Les mondes cachés de l’exploratrice.' })); }

export function open(p) {
  if (p === 'atlas') { atlasPanel(); return; }
  const [lieu, tab] = p.split('-');
  ({ sakura, equestre, patisserie, arts, meteo, animaux, civil, sagesse, ville, legende }[lieu] || atlasPanel)(tab);
}
