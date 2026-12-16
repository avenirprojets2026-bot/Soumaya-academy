// « Les Escales de Soumaya » (P4) : le carnet de voyage et ses escales — chalet, papeterie, Fashion Avenue, Alpes de Cristal,
// Gym Academy, aéroport (12 destinations), île des vacances. Panneaux « escales-<lieu>[-onglet] ».
import { asset } from './asset.js';
import * as UI from './ui.js';
import { playNL, nlId } from './nlvoix.js';
import { h, S, Sfx, Voice, burst, shuffle, ri, qcm, pick, eur, num, hm, dur, ES, FOURNITURES, reussi, panneau, encore, nombres, ordre, symetrie } from './escales_kit.js';

const SV = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}, ...k) => { const e = document.createElementNS(SV, tag); for (const [x, y] of Object.entries(a)) e.setAttribute(x, y); k.forEach((c) => c != null && e.append(c)); return e; };

// =================== Intro : le dimanche matin ===================
const INTRO = [['', 'Un dimanche matin, il neige derrière la fenêtre. Soumaya termine un exercice. Muezza dort sur ses cahiers.'],
  ['Papa', '« Soumaya, tu as préparé ta valise ? »'], ['Soumaya', '« Ma valise ? Mais on va où ? »'], ['Papa', '« Cette fois-ci, c’est toi qui choisis notre destination. »'],
  ['', 'Muezza se réveille et pousse le carnet de voyage avec sa patte… La carte entière se déploie dans la chambre !'], ['Muezza', '🐾 (Sur la première page, une petite empreinte de patte : « Soumaya, ce carnet peut t’emmener partout. Mais c’est toi qui vas écrire notre histoire ! »)']];
export function intro(onEnd) {
  let k = 0; const txt = h('p', { class: 'es-intro-txt' }); const btn = h('button', { class: 'btn primary', type: 'button', 'data-testid': 'es-intro-next' }, 'Suivant →');
  const draw = () => { const [qui, t] = INTRO[k]; txt.replaceChildren(qui ? h('b', null, qui + ' : ') : '', t); btn.textContent = k === INTRO.length - 1 ? '📖 Ouvrir le carnet' : 'Suivant →'; Voice.stop(); Voice.playUrl(`assets/voice/es_intro_${k}.ogg`); };
  btn.onclick = () => { if (k < INTRO.length - 1) { k++; draw(); } else { Voice.hush(); ES().introVu = 1; S.save(); UI.closeDialog(); onEnd && onEnd(); } };
  UI.openDialog(h('div', { class: 'panel es-intro' }, h('img', { src: asset('assets/escales/intro.webp'), alt: 'Soumaya à son bureau, un dimanche matin' }), txt,
    h('div', { class: 'actions' }, btn, h('button', { class: 'btn ghost', type: 'button', onclick: () => { ES().introVu = 1; S.save(); UI.closeDialog(); onEnd && onEnd(); } }, 'Passer'))), { kind: 'story', closable: false, label: 'Le carnet de voyage' });
  draw();
}

// =================== La Papeterie des Mille Couleurs ===================
const ART = [['un cahier', 250], ['un classeur', 425], ['un plumier', 1290], ['une trousse de feutres', 875], ['un paquet de surligneurs', 560], ['une gomme', 95], ['un compas', 690], ['une équerre', 310], ['un agenda', 1150], ['un rouleau d’autocollants', 340], ['une règle de 30 cm', 180], ['un cartable', 3490]];
function rentree(body, talk) {
  const L = shuffle(ART.filter((a) => a[0] !== 'un cartable')).slice(0, 5).map(([n, p]) => [n, p, ri(1, 3)]);
  const tot = L.reduce((s, [, p, q]) => s + p * q, 0);
  const liste = h('table', { class: 'es-tab' }, h('tr', null, h('th', null, 'Article'), h('th', null, 'Prix'), h('th', null, 'Quantité')), ...L.map(([n, p, q]) => h('tr', null, h('td', null, n), h('td', null, eur(p)), h('td', null, '× ' + q))));
  body.append(h('p', { class: 'prompt' }, '🎒 Prépare ta rentrée avec 75 € : voici ta liste.'), liste);
  const items = [{ q: `Combien coûte ta liste en tout ?`, a: tot / 100, unit: '€', why: `${L.map(([, p, q]) => (q > 1 ? q + ' × ' : '') + eur(p)).join(' + ')} = ${eur(tot)}.` }];
  if (tot <= 7500) items.push({ q: 'Tu payes avec 75 €. Combien te rend-on ?', a: (7500 - tot) / 100, unit: '€', why: `75 € − ${eur(tot)} = ${eur(7500 - tot)}.` });
  else items.push({ q: 'Combien te manque-t-il pour tout acheter avec 75 € ?', a: (tot - 7500) / 100, unit: '€', why: `${eur(tot)} − 75 € = ${eur(tot - 7500)}.` });
  nombres(body, talk, items, (o) => { if (o >= 2) reussi('pap-rentree', body); encore(body, () => { body.replaceChildren(); rentree(body, talk); }); });
}
function comparer(body, talk) {
  const kit = shuffle(ART).slice(0, 3); const shops = ['La Plume d’Or', 'Crayons & Co', 'Le Coin des Couleurs'];
  const prix = shops.map(() => kit.map(([, p]) => p + ri(-4, 4) * 10));
  const tot = prix.map((L) => L.reduce((a, b) => a + b, 0)); const best = tot.indexOf(Math.min(...tot)), worst = tot.indexOf(Math.max(...tot));
  body.append(h('p', { class: 'prompt' }, `🏪 Compare trois papeteries pour acheter ${kit.map((k) => k[0]).join(', ')}.`),
    h('table', { class: 'es-tab' }, h('tr', null, h('th', null, ''), ...shops.map((s) => h('th', null, s))), ...kit.map(([n], i) => h('tr', null, h('td', null, n), ...prix.map((L) => h('td', null, eur(L[i])))))));
  const host = h('div'); body.append(host);
  qcm(host, talk, [{ q: 'Quelle papeterie est la moins chère pour tout le lot ?', opts: [shops[best], ...shops.filter((_, i) => i !== best)], why: `Totaux : ${shops.map((s, i) => s + ' ' + eur(tot[i])).join(' ; ')}.` }], () => {
    nombres(host, talk, [{ q: `Combien économises-tu en achetant chez « ${shops[best]} » plutôt que chez « ${shops[worst]} » ?`, a: (tot[worst] - tot[best]) / 100, unit: '€', why: `${eur(tot[worst])} − ${eur(tot[best])} = ${eur(tot[worst] - tot[best])}.` }],
      (o) => { if (o) reussi('pap-comparer', body); encore(body, () => { body.replaceChildren(); comparer(body, talk); }); });
  });
}
function crayons(body, talk) {
  const L = shuffle([[95, '95 mm'], [120, '12 cm'], [100, '1 dm'], [73, '7 cm 3 mm'], [150, '15 cm'], [88, '88 mm'], [134, '13,4 cm'], [61, '61 mm']]).slice(0, 5).sort((a, b) => a[0] - b[0]);
  const col = ['#e84a8a', '#2bb3b1', '#f2b632', '#7d5cd6', '#4a90e2'];
  ordre(body, talk, '📏 Range les crayons du plus court au plus long. Attention aux unités : 1 cm = 10 mm, 1 dm = 10 cm !',
    L.map(([mm, t], k) => ({ k, txt: t, pic: h('i', { class: 'es-crayon', style: `width:${mm * 0.9}px;background:${col[k]}` }) })),
    (err) => { talk(err ? `Rangé, avec ${err} erreur${err > 1 ? 's' : ''}. En millimètres : ${L.map((x) => x[0] + ' mm').join(' < ')}.` : 'Parfait ! Tu as bien converti les longueurs.', false); if (err <= 1) reussi('pap-crayons', body); encore(body, () => { body.replaceChildren(); crayons(body, talk); }); });
}
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
function agenda(body, talk) {
  const j0 = ri(0, 6), d = ri(3, 12), dep = ri(8 * 12, 17 * 12) * 5, len = pick([35, 45, 50, 75, 90]);
  const mois = pick([['septembre', 30], ['octobre', 31], ['novembre', 30]]); const a = ri(2, 9), b = a + ri(8, 18);
  body.append(h('p', { class: 'prompt' }, '📅 Crée ton agenda : calendrier et durées.'));
  nombres(body, talk, [
    { q: `Aujourd’hui, nous sommes ${JOURS[j0]}. Quel jour serons-nous dans ${d} jours ?`, a: JOURS[(j0 + d) % 7], why: `${d} jours = ${Math.floor(d / 7)} semaine(s) et ${d % 7} jour(s) : ${JOURS[(j0 + d) % 7]}.` },
    { q: `Ton cours de dessin commence à ${hm(dep)} et dure ${dur(len)}. À quelle heure se termine-t-il ? (écris par exemple 16 h 20)`, a: hm(dep + len), why: `${hm(dep)} + ${dur(len)} = ${hm(dep + len)}.` },
    { q: `Combien de jours y a-t-il du ${a} au ${b} ${mois[0]} (sans compter le ${a}) ?`, a: b - a, unit: 'jours', why: `${b} − ${a} = ${b - a} jours.` },
    { q: `Combien de jours compte le mois de ${mois[0]} ?`, a: mois[1], unit: 'jours', why: `${mois[0]} a ${mois[1]} jours.` },
  ], (o) => { if (o >= 3) reussi('pap-agenda', body); encore(body, () => { body.replaceChildren(); agenda(body, talk); }); });
}
const SOLIDES = [
  { q: 'Une boîte à crayons en forme de pavé droit a combien de faces ?', opts: ['6', '4', '8'], why: 'Un pavé droit a 6 faces rectangulaires.' },
  { q: 'Combien d’arêtes a un cube ?', opts: ['12', '8', '6'], why: 'Le cube a 12 arêtes, 8 sommets et 6 faces.' },
  { q: 'Combien de sommets a un pavé droit ?', opts: ['8', '6', '12'], why: '8 sommets (les « coins »).' },
  { q: 'Un étui à crayons rond et allongé, c’est…', opts: ['un cylindre', 'un cône', 'une pyramide'], why: 'Deux disques et une face courbe : un cylindre.' },
  { q: 'Le patron d’un cube est formé de…', opts: ['6 carrés', '4 carrés et 2 rectangles', '6 rectangles longs'], why: 'Les 6 faces d’un cube sont des carrés identiques.' },
  { q: 'Une boîte en forme de prisme à base triangulaire a combien de faces ?', opts: ['5', '6', '3'], why: '2 triangles + 3 rectangles = 5 faces.' },
  { q: 'Quelle forme a chaque face d’un cube ?', opts: ['un carré', 'un triangle', 'un disque'], why: 'Toutes les faces du cube sont des carrés.' },
  { q: 'Pour fabriquer une boîte sans couvercle en forme de cube, combien de carrés faut-il ?', opts: ['5', '6', '4'], why: '6 faces moins le couvercle = 5 carrés.' },
];
function boite(body, talk) { const host = h('div'); body.append(h('p', { class: 'prompt' }, '📦 Construis ta boîte à crayons : solides et patrons.'), host); qcm(host, talk, shuffle(SOLIDES).slice(0, 5), (o) => { if (o >= 4) reussi('pap-boite', body); encore(body, () => { body.replaceChildren(); boite(body, talk); }); }); }
const NL_PAP = [['Ik wil graag een schrift, alstublieft.', 'Je voudrais un cahier, s’il vous plaît.'], ['Hoeveel kost deze pen?', 'Combien coûte ce stylo ?'], ['Heeft u roze markeerstiften?', 'Avez-vous des surligneurs roses ?'],
  ['Ik zoek een etui met sterren.', 'Je cherche un plumier avec des étoiles.'], ['Dat is te duur.', 'C’est trop cher.'], ['Ik betaal met een briefje van tien euro.', 'Je paie avec un billet de dix euros.'], ['Dank u wel, tot ziens!', 'Merci beaucoup, au revoir !']];
function nlCommande(body, talk) {
  const host = h('div'); const L = shuffle(NL_PAP).slice(0, 5);
  body.append(h('p', { class: 'prompt' }, '🌷 Commander en néerlandais : que veut dire la phrase ? (Lis-la à voix haute, comme à la caisse !)'), host);
  qcm(host, talk, L.map(([nl, fr]) => ({ q: `« ${nl} »`, opts: [fr, ...shuffle(NL_PAP.filter((x) => x[1] !== fr)).slice(0, 2).map((x) => x[1])], why: `${nl} = ${fr}` })), (o) => { if (o >= 4) reussi('pap-nl', body); encore(body, () => { body.replaceChildren(); nlCommande(body, talk); }); });
}
const ADJ = ['magique', 'brillant', 'pastel', 'doux', 'pratique', 'élégant', 'coloré', 'solide', 'parfumé', 'unique'];
const IMP = ['Découvre', 'Essaie', 'Viens', 'Choisis', 'Offre', 'Fonce', 'Collectionne'];
function pub(body, talk) {
  const e = ES(); const nom = h('input', { type: 'text', maxlength: 30, class: 'es-in wide', placeholder: 'Nom du produit (ex. : le surligneur Arc-en-ciel)' });
  const choisis = new Set(); const chips = h('div', { class: 'es-chips' }, ...ADJ.map((a) => { const b = h('button', { class: 'btn small', type: 'button' }, a); b.onclick = () => { choisis.has(a) ? choisis.delete(a) : choisis.add(a); b.classList.toggle('primary'); }; return b; }));
  const slogan = h('textarea', { rows: 2, maxlength: 140, class: 'es-in wide', placeholder: 'Ton slogan, avec un verbe à l’impératif : « Découvre le surligneur qui illumine tes cahiers ! »' });
  const out = h('div');
  body.append(h('p', { class: 'prompt' }, '📣 Crée une publicité pour ton article préféré.'), nom, h('p', null, 'Choisis 2 ou 3 adjectifs :'), chips, slogan,
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const s = slogan.value.trim(); const pb = [];
      if (nom.value.trim().length < 3) pb.push('donne un nom à ton produit');
      if (choisis.size < 2) pb.push('choisis au moins 2 adjectifs');
      if (!/^[A-ZÀ-Ý]/.test(s)) pb.push('commence le slogan par une majuscule');
      if (!/[.!?]$/.test(s)) pb.push('termine par un point ou un point d’exclamation');
      if (!IMP.some((v) => s.includes(v)) && !/\b\w+(e|s|ez|ons)\b/.test(s.split(' ')[0] || '')) pb.push('mets un verbe à l’impératif (Découvre, Essaie, Choisis…)');
      if (pb.length) { talk('Presque ! Il faut encore : ' + pb.join(', ') + '.', false); return; }
      const aff = h('div', { class: 'es-affiche' }, h('b', null, nom.value.trim()), h('em', null, [...choisis].join(' · ')), h('p', null, s));
      out.replaceChildren(aff); e.creations.unshift({ t: 'pub', nom: nom.value.trim(), adj: [...choisis], s, at: Date.now() }); e.creations = e.creations.slice(0, 30);
      reussi('pap-pub', body); talk('Superbe affiche ! Elle est rangée dans tes créations.', false); } }, '🖨️ Imprimer l’affiche')), out);
  talk('Crée une publicité : un nom, des adjectifs et un slogan avec un verbe à l’impératif.');
}
function magiques(body) {
  const e = ES(); body.append(h('p', { class: 'prompt' }, '✨ Tes fournitures magiques (une nouvelle toutes les trois missions réussies) :'),
    h('div', { class: 'es-fourn' }, ...FOURNITURES.map(([i, n, p]) => h('div', { class: 'es-f' + (e.fourn.includes(n) ? ' on' : '') }, h('span', null, i), h('b', null, n), h('small', null, e.fourn.includes(n) ? p : '🔒 à gagner')))),
    h('p', { class: 'muted' }, `${Object.keys(e.ok).length} missions des Escales réussies.`));
}
function papeterie(tab) {
  panneau('✏️ La Papeterie des Mille Couleurs', [['rentree', '🎒 Rentrée 75 €', rentree], ['comparer', '🏪 3 papeteries', comparer], ['crayons', '📏 Les crayons', crayons], ['agenda', '📅 Mon agenda', agenda],
    ['boite', '📦 Boîte à crayons', boite], ['nl', '🌷 Bestellen', nlCommande], ['pub', '📣 Ma publicité', pub], ['magie', '✨ Fournitures magiques', magiques]], { first: tab, sous: 'Missions P4 : monnaie, prix, grandeurs, durées, solides, néerlandais, écriture.' });
}

// =================== Soumaya Fashion Avenue ===================
const COUL = [['#ffffff', 'blanc'], ['#ff5aa5', 'framboise'], ['#2bb3b1', 'turquoise'], ['#1d2b53', 'bleu nuit'], ['#f2c14e', 'or'], ['#b48ae6', 'lilas'], ['#e23b3b', 'rouge'], ['#222222', 'noir'], ['#9ad7ff', 'ciel'], ['#c8f08f', 'menthe']];
const MOTIFS = [['', 'uni'], ['★', 'étoiles'], ['♥', 'cœurs'], ['●', 'pois'], ['⚡', 'éclairs'], ['✿', 'fleurs']];
function basket(d, w = 320) {
  const s = sv('svg', { viewBox: '0 0 320 170', width: w, class: 'es-sneaker', role: 'img', 'aria-label': 'Ma basket' });
  s.append(sv('path', { d: 'M18 128 Q16 150 40 152 L292 152 Q312 150 306 130 Z', fill: d.semelle, stroke: '#333', 'stroke-width': 2 }),
    sv('path', { d: 'M22 128 L28 92 Q34 70 70 66 L120 60 Q150 30 190 34 L206 36 Q214 70 250 86 Q300 100 304 128 Z', fill: d.corps, stroke: '#333', 'stroke-width': 2 }),
    sv('path', { d: 'M150 40 Q176 22 200 30 L206 36 Q190 40 172 54 Z', fill: d.languette, stroke: '#333', 'stroke-width': 1.5 }),
    sv('path', { d: 'M230 82 Q262 92 300 112 L302 128 L250 128 Q240 104 230 82 Z', fill: d.renfort, stroke: '#333', 'stroke-width': 1.5 }));
  for (let i = 0; i < 5; i++) s.append(sv('line', { x1: 140 + i * 13, y1: 66 - i * 5, x2: 160 + i * 13, y2: 76 - i * 5, stroke: d.lacets, 'stroke-width': 5, 'stroke-linecap': 'round' }));
  if (d.motif) [[70, 110], [100, 96], [130, 112], [190, 100], [220, 116], [60, 88]].forEach(([x, y]) => s.append(sv('text', { x, y, 'font-size': 16, fill: d.motifC || '#fff', 'text-anchor': 'middle' }, d.motif)));
  if (d.ini) s.append(sv('text', { x: 268, y: 120, 'font-size': 16, 'font-weight': 700, fill: '#333', 'text-anchor': 'middle', 'font-family': 'serif' }, d.ini));
  return s;
}
function sneakerLab(body, talk) {
  const e = ES(); const d = { semelle: '#ffffff', corps: '#2bb3b1', languette: '#ff5aa5', renfort: '#ff5aa5', lacets: '#ffffff', motif: '★', motifC: '#f2c14e', ini: 'SB' };
  const view = h('div', { class: 'es-lab' }); const draw = () => view.replaceChildren(basket(d));
  const row = (lab, key) => h('div', { class: 'es-row' }, h('small', null, lab), ...COUL.map(([c, n]) => h('button', { class: 'es-sw', type: 'button', title: n, style: `background:${c}`, onclick: () => { d[key] = c; draw(); Sfx.tap(); } })));
  const ini = h('input', { type: 'text', maxlength: 2, class: 'es-in', value: 'SB', 'aria-label': 'Initiales' }); ini.oninput = () => { d.ini = ini.value.toUpperCase(); draw(); };
  const nomI = h('input', { type: 'text', maxlength: 24, class: 'es-in wide', placeholder: 'Nom du modèle (ex. : Étoile des Alpes)' });
  const coll = h('div', { class: 'es-coll' });
  const drawColl = () => coll.replaceChildren(...e.collection.map((c) => h('figure', null, basket(c, 150), h('figcaption', null, c.nom || 'Sans nom'))));
  body.append(h('p', { class: 'prompt' }, '👟 Le Sneaker Lab : crée ta paire et lance ta collection « S by Soumaya » !'), view, row('Semelle', 'semelle'), row('Corps', 'corps'), row('Languette', 'languette'), row('Renfort', 'renfort'), row('Lacets', 'lacets'),
    h('div', { class: 'es-row' }, h('small', null, 'Motif'), ...MOTIFS.map(([m, n]) => h('button', { class: 'btn small', type: 'button', onclick: () => { d.motif = m; draw(); } }, m || n))), row('Couleur du motif', 'motifC'),
    h('div', { class: 'es-row' }, h('small', null, 'Initiales'), ini, nomI, h('button', { class: 'btn primary', type: 'button', onclick: () => { e.collection.unshift({ ...d, nom: nomI.value.trim() }); e.collection = e.collection.slice(0, 12); S.save(); drawColl(); reussi('ave-lab', body); talk('Ta paire rejoint la collection S by Soumaya !', false); } }, '💾 Ajouter à ma collection')),
    h('h3', null, '✨ Ma collection S by Soumaya'), coll);
  draw(); drawColl(); talk('Choisis la semelle, les lacets, les couleurs, le motif et tes initiales !');
}
function revient(body, talk) {
  const c = { semelle: ri(4, 9), tissu: ri(8, 15), lacets: ri(1, 3), fab: ri(6, 12) }; const tot = c.semelle + c.tissu + c.lacets + c.fab; const vente = tot + ri(10, 25); const n = ri(3, 8);
  body.append(h('p', { class: 'prompt' }, '🧮 Le prix de revient d’une paire « S by Soumaya »'), h('table', { class: 'es-tab' }, ...[['Semelle', c.semelle], ['Tissu', c.tissu], ['Lacets', c.lacets], ['Fabrication', c.fab]].map(([a, b]) => h('tr', null, h('td', null, a), h('td', null, b + ' €')))));
  nombres(body, talk, [{ q: 'Combien coûte la fabrication d’une paire (prix de revient) ?', a: tot, unit: '€', why: `${c.semelle} + ${c.tissu} + ${c.lacets} + ${c.fab} = ${tot} €.` },
    { q: `Tu la vends ${vente} €. Combien gagnes-tu par paire (le bénéfice) ?`, a: vente - tot, unit: '€', why: `${vente} − ${tot} = ${vente - tot} €.` },
    { q: `Tu vends ${n} paires. Quel est ton bénéfice total ?`, a: n * (vente - tot), unit: '€', why: `${n} × ${vente - tot} = ${n * (vente - tot)} €.` }], (o) => { if (o >= 2) reussi('ave-revient', body); encore(body, () => { body.replaceChildren(); revient(body, talk); }); });
}
function promos(body, talk) {
  const a = ri(4, 9) * 10, b = ri(3, 8) * 10; const ra = pick([['−10 €', (x) => x - 10], ['moitié prix', (x) => x / 2], ['−20 €', (x) => x - 20]]), rb = pick([['un quart de réduction', (x) => x - x / 4], ['−15 €', (x) => x - 15], ['−5 €', (x) => x - 5]]);
  const pa = ra[1](a), pb = rb[1](b);
  body.append(h('p', { class: 'prompt' }, `🏷️ Paire A : ${a} € avec ${ra[0]}. Paire B : ${b} € avec ${rb[0]}.`));
  nombres(body, talk, [{ q: 'Quel est le nouveau prix de la paire A ?', a: pa, unit: '€', why: `${a} € et ${ra[0]} → ${num(pa)} €.` }, { q: 'Quel est le nouveau prix de la paire B ?', a: pb, unit: '€', why: `${b} € et ${rb[0]} → ${num(pb)} €.` },
    { q: 'Quelle est la différence entre les deux nouveaux prix ?', a: Math.abs(pa - pb), unit: '€', why: `${num(Math.max(pa, pb))} − ${num(Math.min(pa, pb))} = ${num(Math.abs(pa - pb))} €.` }], (o) => { if (o >= 2) reussi('ave-promo', body); encore(body, () => { body.replaceChildren(); promos(body, talk); }); });
}
const RAYONS = [['👟 Baskets', [['baskets de course', 45], ['baskets montantes', 58], ['baskets en toile', 29]]], ['🩱 Justaucorps', [['justaucorps turquoise', 32], ['justaucorps pailleté', 41], ['justaucorps uni', 22]]], ['🧥 Veste', [['veste de survêtement', 35], ['coupe-vent', 27], ['sweat à capuche', 30]]], ['🎒 Sac de sport', [['sac à dos', 24], ['sac polochon', 19], ['sac à cordon', 9]]]];
function budgetSport(body, talk) {
  const ch = {}; const tot = h('b', null, '0 €'); const host = h('div');
  const maj = () => { const t = Object.values(ch).reduce((s, x) => s + x[1], 0); tot.textContent = t + ' €'; tot.className = t > 120 ? 'bad' : ''; };
  body.append(h('p', { class: 'prompt' }, '💶 Ta tenue de sport complète avec 120 € maximum (un article par rayon).'), ...RAYONS.map(([r, L]) => h('div', { class: 'es-row' }, h('small', null, r), ...L.map((it) => h('button', { class: 'btn small', type: 'button', onclick: (e) => { ch[r] = it; e.currentTarget.parentNode.querySelectorAll('button').forEach((x) => x.classList.remove('primary')); e.currentTarget.classList.add('primary'); maj(); } }, `${it[0]} · ${it[1]} €`)))),
    h('p', null, 'Total : ', tot), h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const L = Object.values(ch); const t = L.reduce((s, x) => s + x[1], 0);
      if (L.length < 4) { talk('Choisis un article dans chaque rayon !', false); return; } if (t > 120) { talk(`${t} €, c’est plus que 120 € : change un article.`, false); return; }
      host.replaceChildren(); nombres(host, talk, [{ q: `${L.map((x) => x[1]).join(' + ')} = ?`, a: t, unit: '€', why: `Le total est ${t} €.` }, { q: 'Il te reste combien sur 120 € ?', a: 120 - t, unit: '€', why: `120 − ${t} = ${120 - t} €.` }], (o) => { if (o >= 2) reussi('ave-budget', body); }); } }, '🛍️ Passer à la caisse')), host);
}
const MOT = [['011', '111', '011', '001', '011', '111'], ['001', '011', '111', '011', '001', '000'], ['111', '100', '110', '100', '111', '000'], ['010', '011', '111', '111', '011', '010'], ['000', '111', '101', '111', '001', '011']];
function motifsSym(body, talk) {
  const m = pick(MOT), c = pick(['#ff5aa5', '#2bb3b1', '#f2b632', '#7d5cd6']);
  body.append(h('p', { class: 'prompt' }, '🪞 L’atelier des accessoires : complète le motif symétrique de l’autre côté de l’axe (le trait doré).'));
  symetrie(body, talk, m, c, (f) => { talk(f ? `Il reste ${f} case${f > 1 ? 's' : ''} à corriger (en rouge).` : 'Parfaitement symétrique, bravo !', false); if (!f) { reussi('ave-sym', body); encore(body, () => { body.replaceChildren(); motifsSym(body, talk); }); } });
}
const ACC = [['Des baskets ___ (blanc)', 'blanches', ['blancs', 'blanche']], ['Une veste ___ (doux)', 'douce', ['doux', 'douces']], ['Des lacets ___ (fluo, invariable)', 'fluo', ['fluos', 'fluoes']], ['Une semelle ___ (épais)', 'épaisse', ['épais', 'épaises']],
  ['Des sacs ___ (léger)', 'légers', ['légères', 'léger']], ['Une collection ___ (nouveau)', 'nouvelle', ['nouveau', 'nouvel']], ['Des chaussures ___ (confortable)', 'confortables', ['confortable', 'confortabls']], ['Un modèle ___ (original)', 'original', ['originale', 'originaux']]];
function description(body, talk) {
  const host = h('div'); body.append(h('p', { class: 'prompt' }, '✍️ La description commerciale : accorde bien les adjectifs, puis écris la tienne.'), host);
  qcm(host, talk, shuffle(ACC).slice(0, 5).map(([q, a, f]) => ({ q, opts: [a, ...f], why: `On écrit « ${q.split(' ___')[0]} ${a} ».` })), (o) => {
    const t = h('textarea', { rows: 3, maxlength: 240, class: 'es-in wide', placeholder: 'Décris ta paire préférée en 2 phrases : « Ces baskets turquoise sont légères. Leur semelle blanche brille dans le noir. »' });
    host.append(t, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const s = t.value.trim(); const ph = s.split(/[.!?]/).filter((x) => x.trim()).length;
      if (ph < 2 || !/^[A-ZÀ-Ý]/.test(s) || !/[.!?]$/.test(s)) { talk('Écris au moins 2 phrases, avec une majuscule au début et un point à la fin.', false); return; }
      ES().creations.unshift({ t: 'description', s, at: Date.now() }); S.save(); reussi('ave-desc', body); talk('Belle description ! Elle est rangée dans tes créations.', false); } }, '💾 Enregistrer'))); if (o >= 4) reussi('ave-accords'); });
}
const NL_MODE = [['de schoenen', 'les chaussures'], ['de veters', 'les lacets'], ['de zool', 'la semelle'], ['de kleur', 'la couleur'], ['de jas', 'la veste'], ['de tas', 'le sac'], ['nieuw', 'nouveau'], ['mooi', 'beau, joli'], ['licht', 'léger'], ['Dit is mijn collectie.', 'Voici ma collection.'], ['Ze zijn roze en blauw.', 'Elles sont roses et bleues.'], ['Ze kosten veertig euro.', 'Elles coûtent quarante euros.']];
function nlMode(body, talk) { const host = h('div'); body.append(h('p', { class: 'prompt' }, '🌷 Présente ta collection en néerlandais : que veut dire… ?'), host); qcm(host, talk, shuffle(NL_MODE).slice(0, 6).map(([nl, fr]) => ({ q: `« ${nl} »`, opts: [fr, ...shuffle(NL_MODE.filter((x) => x[1] !== fr)).slice(0, 2).map((x) => x[1])], why: `${nl} = ${fr}` })), (o) => { if (o >= 5) reussi('ave-nl', body); encore(body, () => { body.replaceChildren(); nlMode(body, talk); }); }); }
function avenue(tab) {
  panneau('👟 Soumaya Fashion Avenue', [['lab', '👟 Sneaker Lab', sneakerLab], ['revient', '🧮 Prix de revient', revient], ['promo', '🏷️ Promotions', promos], ['budget', '💶 Budget sport', budgetSport],
    ['sym', '🪞 Motifs symétriques', motifsSym], ['desc', '✍️ Description', description], ['nl', '🌷 Mijn collectie', nlMode]], { first: tab, sous: 'Créer, compter, comparer, écrire et présenter.' });
}

// =================== Les Alpes de Cristal ===================
function thermo(t) { const s = sv('svg', { viewBox: '0 0 130 250', width: 130, class: 'es-thermo', role: 'img', 'aria-label': 'Thermomètre gradué de −10 °C à 10 °C' });
  const Y = (v) => 118 - v * 9; // 1 degré = 9 unités
  s.append(sv('rect', { x: 2, y: 2, width: 126, height: 246, rx: 14, fill: '#fffdf6', stroke: '#c9a13b', 'stroke-width': 2 }), sv('text', { x: 92, y: 18, 'font-size': 13, 'font-weight': 700, fill: '#7a2a2a', 'text-anchor': 'middle' }, '°C'),
    sv('rect', { x: 36, y: 22, width: 18, height: 196, rx: 9, fill: '#fff', stroke: '#555', 'stroke-width': 1.5 }), sv('circle', { cx: 45, cy: 226, r: 17, fill: '#e23b3b', stroke: '#a11', 'stroke-width': 1.5 }));
  for (let v = -10; v <= 10; v++) { const y = Y(v), big = v % 2 === 0;
    s.append(sv('line', { x1: 54, y1: y, x2: v === 0 ? 76 : big ? 70 : 62, y2: y, stroke: v === 0 ? '#1d4fa0' : '#333', 'stroke-width': v === 0 ? 2.5 : big ? 1.6 : 1 }));
    if (big) s.append(sv('text', { x: 80, y: y + 5, 'font-size': v === 0 ? 15 : 13, 'font-weight': v === 0 ? 800 : 600, fill: v < 0 ? '#1d4fa0' : v > 0 ? '#b42318' : '#111' }, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v))); }
  s.append(sv('rect', { x: 40, y: Y(t), width: 10, height: 226 - Y(t), fill: '#e23b3b' }), sv('line', { x1: 30, y1: Y(t), x2: 54, y2: Y(t), stroke: '#e23b3b', 'stroke-width': 2 })); return s; }
function telecabine(body, talk) {
  const b0 = ri(9, 14) * 100 + pick([0, 50]), b1 = b0 + ri(6, 12) * 100, d0 = ri(8 * 12, 10 * 12) * 5, d = pick([15, 20, 25, 35, 40]);
  body.append(h('p', { class: 'prompt' }, `🚡 Soumaya ouvre ses rideaux : il a neigé ! Elle rejoint Papa et prend la télécabine. Station : ${b0} m. Sommet : ${b1} m.`));
  nombres(body, talk, [{ q: 'Quel est le dénivelé entre la station et le sommet ?', a: b1 - b0, unit: 'm', why: `${b1} − ${b0} = ${b1 - b0} m.` },
    { q: `Départ à ${hm(d0)}, arrivée à ${hm(d0 + d)}. Combien de minutes dure la montée ?`, a: d, unit: 'min', why: `De ${hm(d0)} à ${hm(d0 + d)} : ${d} min.` },
    { q: 'Combien de mètres manque-t-il pour atteindre 3 000 m ?', a: 3000 - b1, unit: 'm', why: `3 000 − ${b1} = ${3000 - b1} m.` }], (o) => { if (o >= 2) reussi('alp-cabine', body); encore(body, () => { body.replaceChildren(); telecabine(body, talk); }); });
}
function meteo(body, talk) {
  const t1 = ri(-8, -1), t2 = ri(1, 6); const box = h('div', { class: 'es-row center' }, h('figure', null, thermo(t1), h('figcaption', null, 'Le matin')), h('figure', null, thermo(t2), h('figcaption', null, 'L’après-midi')));
  body.append(h('p', { class: 'prompt' }, '🌡️ Lis les thermomètres de la station. Chaque petit trait vaut 1 degré ; les nombres bleus sont sous zéro (−), les rouges au-dessus de zéro (+).'), box);
  nombres(body, talk, [{ q: 'Quelle température indique le thermomètre du matin ? (Sous zéro, écris le signe moins : par exemple −3.)', a: t1, unit: '°C', why: `Le liquide s’arrête à ${t1} °C (sous zéro).` }, { q: 'Et l’après-midi ?', a: t2, unit: '°C', why: `${t2} °C.` },
    { q: 'De combien de degrés la température a-t-elle monté ?', a: t2 - t1, unit: '°C', why: `De ${t1} à 0 : ${-t1} degrés, puis de 0 à ${t2} : ${t2} degrés. Total ${t2 - t1}.` }], (o) => { if (o >= 2) reussi('alp-thermo', body); encore(body, () => { body.replaceChildren(); meteo(body, talk); }); });
}
function plan(body, talk) {
  const s = sv('svg', { viewBox: '0 0 300 200', class: 'es-plan', role: 'img', 'aria-label': 'Plan des pistes' });
  s.append(sv('rect', { width: 300, height: 200, fill: '#eef6ff' }), sv('polygon', { points: '150,15 30,185 270,185', fill: '#fff', stroke: '#9bb' }));
  [['#2a7de1', 'M150 20 Q100 90 60 180'], ['#e23b3b', 'M150 20 Q160 100 150 180'], ['#222', 'M150 20 Q210 80 250 180'], ['#2bb35e', 'M110 120 Q90 150 70 182']].forEach(([c, d]) => s.append(sv('path', { d, stroke: c, 'stroke-width': 5, fill: 'none' })));
  s.append(sv('text', { x: 150, y: 14, 'text-anchor': 'middle', 'font-size': 11 }, '⛰️ Sommet'), sv('text', { x: 20, y: 196, 'font-size': 10 }, 'O ←'), sv('text', { x: 268, y: 196, 'font-size': 10 }, '→ E'), sv('text', { x: 284, y: 30, 'font-size': 12 }, 'N↑'),
    sv('text', { x: 40, y: 180, 'font-size': 10 }, '🏠 Village'), sv('text', { x: 236, y: 176, 'font-size': 10 }, '⛸️'), sv('text', { x: 142, y: 196, 'font-size': 10 }, '🚡'));
  const host = h('div'); body.append(h('p', { class: 'prompt' }, '🗺️ Le plan des pistes : bleue, rouge, noire (très difficile), verte (facile).'), s, host);
  qcm(host, talk, [{ q: 'Quelle piste mène au village, à l’ouest ?', opts: ['la bleue', 'la noire', 'la rouge'], why: 'La bleue descend vers l’ouest jusqu’au village.' }, { q: 'La piste noire descend vers…', opts: ['l’est', 'l’ouest', 'le nord'], why: 'Elle part du sommet vers la droite : l’est.' },
    { q: 'Hajar débute au ski. Quelle piste lui conseilles-tu ?', opts: ['la verte', 'la noire', 'la rouge'], why: 'La verte est la plus facile.' }, { q: 'Le sommet est au…', opts: ['nord', 'sud', 'est'], why: 'Le nord est en haut du plan.' }], (o) => { if (o >= 3) reussi('alp-plan', body); encore(body, () => { body.replaceChildren(); plan(body, talk); }); });
}
function forfaits(body, talk) {
  const ad = ri(40, 55), en = ri(25, 35), j = ri(2, 4); body.append(h('p', { class: 'prompt' }, `🎟️ Forfait d’une journée : adulte ${ad} €, enfant ${en} €. Papa, Soumaya, Hajar et Zakaria skient ${j} jours.`));
  nombres(body, talk, [{ q: 'Combien coûtent les forfaits pour UNE journée (1 adulte, 3 enfants) ?', a: ad + 3 * en, unit: '€', why: `${ad} + 3 × ${en} = ${ad + 3 * en} €.` }, { q: `Et pour ${j} jours ?`, a: j * (ad + 3 * en), unit: '€', why: `${j} × ${ad + 3 * en} = ${j * (ad + 3 * en)} €.` },
    { q: 'Le pack famille coûte 400 €. Combien économise-t-on par rapport aux forfaits séparés (si c’est plus cher, écris 0) ?', a: Math.max(0, j * (ad + 3 * en) - 400), unit: '€', why: `${j * (ad + 3 * en)} − 400.` }], (o) => { if (o >= 2) reussi('alp-forfait', body); encore(body, () => { body.replaceChildren(); forfaits(body, talk); }); });
}
const EAU = [{ q: 'La neige qui fond devient de l’eau : c’est…', opts: ['la fusion', 'la solidification', 'la condensation'], why: 'Solide → liquide : la fusion.' }, { q: 'À quelle température l’eau gèle-t-elle ?', opts: ['0 °C', '10 °C', '−20 °C'], why: 'L’eau gèle à 0 °C.' },
  { q: 'La patinoire : l’eau devient de la glace. C’est…', opts: ['la solidification', 'l’évaporation', 'la fusion'], why: 'Liquide → solide : la solidification.' }, { q: 'La buée sur la vitre du chalet, c’est…', opts: ['la condensation', 'la fusion', 'la solidification'], why: 'La vapeur d’eau redevient liquide au contact du froid.' },
  { q: 'Pourquoi un glaçon flotte-t-il ?', opts: ['la glace est plus légère que l’eau pour un même volume', 'il est creux', 'il y a de l’air dedans à chaque fois'], why: 'L’eau prend plus de place quand elle gèle : la glace est moins dense.' }, { q: 'Un flocon de neige a généralement…', opts: ['6 branches', '4 branches', '10 branches'], why: 'Les cristaux de neige sont hexagonaux : 6 branches.' },
  { q: 'L’eau qui bout se transforme en…', opts: ['vapeur', 'glace', 'neige'], why: 'Liquide → gaz : l’évaporation (ébullition à 100 °C).' }];
function etats(body, talk) { const host = h('div'); body.append(h('p', { class: 'prompt' }, '❄️ Observe la neige : les états de l’eau.'), host); qcm(host, talk, shuffle(EAU).slice(0, 5), (o) => { if (o >= 4) reussi('alp-eau', body); encore(body, () => { body.replaceChildren(); etats(body, talk); }); }); }
const MENU = [['Soupe à l’oignon', 750], ['Croque-monsieur', 950], ['Fondue (par personne)', 1850], ['Pâtes au fromage', 1150], ['Crêpe au chocolat', 550], ['Chocolat chaud', 380], ['Jus de pomme', 320], ['Tarte aux myrtilles', 490]];
function restaurant(body, talk) {
  const cmd = shuffle(MENU).slice(0, 4).map(([n, p]) => [n, p, ri(1, 3)]); const tot = cmd.reduce((s, [, p, q]) => s + p * q, 0); const billet = tot <= 5000 ? 5000 : 10000;
  body.append(h('p', { class: 'prompt' }, '🍽️ Le restaurant panoramique. Lis le menu et la commande de la famille.'), h('table', { class: 'es-tab' }, ...MENU.map(([n, p]) => h('tr', null, h('td', null, n), h('td', null, eur(p))))),
    h('p', null, 'Commande : ' + cmd.map(([n, , q]) => `${q} × ${n}`).join(', ') + '.'));
  nombres(body, talk, [{ q: 'Combien coûte la commande ?', a: tot / 100, unit: '€', why: cmd.map(([, p, q]) => `${q} × ${eur(p)}`).join(' + ') + ' = ' + eur(tot) }, { q: `Papa paie avec un billet de ${billet / 100} €. Combien lui rend-on ?`, a: (billet - tot) / 100, unit: '€', why: `${billet / 100} € − ${eur(tot)} = ${eur(billet - tot)}.` }], (o) => { if (o >= 2) reussi('alp-resto', body); encore(body, () => { body.replaceChildren(); restaurant(body, talk); }); });
}
const GLACE = [{ q: 'Énigme 1 : Je suis de l’eau, mais tu peux marcher sur moi. Qui suis-je ?', opts: ['la glace', 'la vapeur', 'la pluie'], why: 'La glace, de l’eau à l’état solide.' }, { q: 'Énigme 2 : plus on monte en montagne, plus il fait…', opts: ['froid', 'chaud', 'pareil'], why: 'La température baisse avec l’altitude (environ 6 °C par 1 000 m).' },
  { q: 'Énigme 3 : un glacier avance de 50 cm par jour. En 10 jours ?', opts: ['5 m', '50 m', '500 cm… non, 5 cm'], why: '10 × 50 cm = 500 cm = 5 m.' }, { q: 'Énigme 4 : quel animal change de pelage et devient blanc l’hiver ?', opts: ['le lièvre variable', 'le sanglier', 'le renard roux'], why: 'Le lièvre variable (et l’hermine) blanchissent l’hiver.' },
  { q: 'Énigme 5 : pourquoi met-on du sel sur les routes ?', opts: ['pour faire fondre la glace', 'pour qu’elle brille', 'pour nourrir les animaux'], why: 'L’eau salée gèle à une température plus basse.' }, { q: 'Énigme 6 : la lumière du soleil sur la neige est très forte. Il faut…', opts: ['des lunettes de soleil', 'une lampe', 'un parapluie'], why: 'La neige renvoie la lumière : on protège ses yeux.' }];
function palaisGlace(body, talk) { const host = h('div'); body.append(h('p', { class: 'prompt' }, '💎 La piste secrète mène au Palais de Glace. Résous les énigmes scientifiques pour ouvrir la porte de cristal.'), host); qcm(host, talk, shuffle(GLACE).slice(0, 5), (o) => { talk(o >= 4 ? 'La porte de cristal s’ouvre… Bravo, Soumaya !' : 'La porte reste fermée. Réessaie !', false); if (o >= 4) reussi('alp-glace', body); encore(body, () => { body.replaceChildren(); palaisGlace(body, talk); }); }); }
// Dès la première réponse dans les Alpes (une fois par visite) : la fenêtre se ferme, Soumaya patine sur la patinoire, puis la fenêtre revient.
let patineVu = null;
function patiner(onglet) {
  const g = window.__game, room = g && g.room;
  if (!room || !room.def || room.def.id !== 'es-alpes' || patineVu === room) return;
  patineVu = room;
  setTimeout(() => {
    if (!UI.isOpen() || g.room !== room) return;
    UI.toast('⛸️ Bravo ! Soumaya part patiner !'); UI.closeDialog();
    setTimeout(() => room.doAction && room.doAction({ kind: 'cross', hold: 60, cine: 'assets/cine/alpes_patin.webm', path: [{ x: 0.27, y: 0.86 }], say: 'Bravo ! Maintenant, je vais patiner !', endSay: 'Waouh, j’adore patiner ! ⛸️', cineSub: Object.assign([{ t: 0.5, d: 4, txt: 'Soumaya enfile ses patins… ⛸️' }, { t: 9, d: 4, txt: 'Une pirouette sur la glace ! ✨' }], { always: true }) },
      () => { if (g.room === room && !UI.isOpen()) alpes(onglet); }), 350);
  }, 2600);
}
function alpes(tab) {
  let onglet = tab || 'cabine';
  const ecoute = () => patiner(onglet);
  window.addEventListener('es:reponse', ecoute);
  const surOnglet = (e) => { const b = e.target.closest && e.target.closest('[data-testid^=es-tab-]'); if (b) onglet = b.dataset.testid.slice(7); };
  document.addEventListener('click', surOnglet, true);
  panneau('⛷️ Les Alpes de Cristal', [['cabine', '🚡 Télécabine', telecabine], ['thermo', '🌡️ Météo', meteo], ['plan', '🗺️ Plan des pistes', plan], ['forfait', '🎟️ Forfaits', forfaits], ['eau', '❄️ La neige', etats], ['resto', '🍽️ Restaurant', restaurant], ['glace', '💎 Palais de Glace', palaisGlace]],
    { first: tab, sous: 'Dénivelés, durées, thermomètre, orientation, problèmes et sciences.', onClose: () => { window.removeEventListener('es:reponse', ecoute); document.removeEventListener('click', surOnglet, true); } });
}

// =================== La Gym Academy ===================
function angleSvg(deg) { const s = sv('svg', { viewBox: '0 0 260 140', width: 260, class: 'es-angle' }); const r = (deg * Math.PI) / 180, X = 120, Y = 125; s.append(sv('rect', { width: 260, height: 140, rx: 12, fill: '#fff' }), sv('line', { x1: X, y1: Y, x2: 250, y2: Y, stroke: '#7a3fb0', 'stroke-width': 5, 'stroke-linecap': 'round' }), sv('line', { x1: X, y1: Y, x2: X + 110 * Math.cos(r), y2: Y - 110 * Math.sin(r), stroke: '#ff5aa5', 'stroke-width': 5, 'stroke-linecap': 'round' }), sv('path', { d: `M${X + 30} ${Y} A30 30 0 0 0 ${X + 30 * Math.cos(r)} ${Y - 30 * Math.sin(r)}`, fill: 'none', stroke: '#f2b632', 'stroke-width': 3 })); return s; }
function angles(body, talk) {
  const L = shuffle([[90, 'droit'], [ri(20, 70), 'aigu'], [ri(110, 160), 'obtus'], [180, 'plat'], [ri(25, 80), 'aigu'], [ri(100, 170), 'obtus']]).slice(0, 5); const host = h('div');
  body.append(h('p', { class: 'prompt' }, '📐 Sur la poutre, Soumaya lève la jambe. Quel est cet angle ? (droit = 90°, aigu = plus petit, obtus = plus grand, plat = 180°)'), host);
  qcm(host, talk, L.map(([d, t]) => ({ q: 'Cet angle est…', pic: () => angleSvg(d), opts: [t, ...['droit', 'aigu', 'obtus', 'plat'].filter((x) => x !== t).slice(0, 2)], why: `Il mesure environ ${d}° : c’est un angle ${t}.` })), (o) => { if (o >= 4) reussi('gym-angles', body); encore(body, () => { body.replaceChildren(); angles(body, talk); }); });
}
const DIR = ['le public', 'les barres', 'le miroir', 'la fenêtre'];
function rotations(body, talk) {
  const L = Array.from({ length: 5 }, () => { const d0 = ri(0, 3), t = pick([[90, 'un quart de tour'], [180, 'un demi-tour'], [270, 'trois quarts de tour'], [360, 'un tour complet']]); return { q: `Soumaya regarde ${DIR[d0]}. Elle fait ${t[1]} vers la droite. Que regarde-t-elle ? (ordre vers la droite : public → barres → miroir → fenêtre)`, opts: [DIR[(d0 + t[0] / 90) % 4], ...shuffle(DIR.filter((x) => x !== DIR[(d0 + t[0] / 90) % 4])).slice(0, 2)], why: `${t[1]} = ${t[0]}°.` }; });
  L.push({ q: 'Un demi-tour, c’est…', opts: ['180°', '90°', '360°'], why: 'Un tour = 360°, un demi-tour = 180°.' }, { q: 'Deux quarts de tour font…', opts: ['un demi-tour', 'un tour complet', 'trois quarts de tour'], why: '90° + 90° = 180°.' });
  const host = h('div'); body.append(h('p', { class: 'prompt' }, '🔄 Les barres asymétriques : les rotations de 90°, 180° et 360°.'), host); qcm(host, talk, L, (o) => { if (o >= 5) reussi('gym-rot', body); encore(body, () => { body.replaceChildren(); rotations(body, talk); }); });
}
function scores(body, talk) {
  const notes = Array.from({ length: 4 }, () => ri(70, 98) / 10); const s = notes.reduce((a, b) => a + b, 0); const mx = Math.max(...notes), mn = Math.min(...notes);
  body.append(h('p', { class: 'prompt' }, `🏅 Au trampoline, les 4 juges donnent : ${notes.map(num).join(' ; ')}.`));
  nombres(body, talk, [{ q: 'Quel est le total des 4 notes ?', a: Math.round(s * 10) / 10, why: `${notes.map(num).join(' + ')} = ${num(Math.round(s * 10) / 10)}.` }, { q: 'Quelle est la différence entre la meilleure et la moins bonne note ?', a: Math.round((mx - mn) * 10) / 10, why: `${num(mx)} − ${num(mn)} = ${num(Math.round((mx - mn) * 10) / 10)}.` },
    { q: 'On enlève la meilleure et la moins bonne note. Quel est le total des deux autres ?', a: Math.round((s - mx - mn) * 10) / 10, why: `${num(Math.round(s * 10) / 10)} − ${num(mx)} − ${num(mn)}.` }], (o) => { if (o >= 2) reussi('gym-scores', body); encore(body, () => { body.replaceChildren(); scores(body, talk); }); });
}
function classement(body, talk) {
  const noms = ['Soumaya', 'Léa', 'Inès', 'Yasmine', 'Emma']; const pts = noms.map(() => ri(28, 39)); const order = noms.map((n, i) => [n, pts[i]]).sort((a, b) => b[1] - a[1]);
  const g = sv('svg', { viewBox: '0 0 300 170', class: 'es-chart' }); noms.forEach((n, i) => { const hgt = (pts[i] - 20) * 6; g.append(sv('rect', { x: 20 + i * 56, y: 150 - hgt, width: 36, height: hgt, fill: i === 0 ? '#ff5aa5' : '#2bb3b1', rx: 4 }), sv('text', { x: 38 + i * 56, y: 164, 'font-size': 10, 'text-anchor': 'middle' }, n), sv('text', { x: 38 + i * 56, y: 146 - hgt, 'font-size': 10, 'text-anchor': 'middle' }, String(pts[i]))); });
  const host = h('div'); body.append(h('p', { class: 'prompt' }, '📊 La galerie des médailles : le classement de la compétition (points).'), g, host);
  qcm(host, talk, [{ q: 'Qui gagne la médaille d’or ?', opts: [order[0][0], order[1][0], order[2][0]], why: `${order[0][0]} a ${order[0][1]} points.` }, { q: 'Qui est troisième (bronze) ?', opts: [order[2][0], order[0][0], order[4][0]], why: `${order[2][0]} : ${order[2][1]} points.` },
    { q: `Combien de points d’écart entre la 1re et la dernière ?`, opts: [String(order[0][1] - order[4][1]), String(order[0][1] - order[4][1] + 2), String(order[0][1] - order[3][1] + 1)], why: `${order[0][1]} − ${order[4][1]} = ${order[0][1] - order[4][1]}.` }], (o) => { if (o >= 2) reussi('gym-classement', body); encore(body, () => { body.replaceChildren(); classement(body, talk); }); });
}
const CORPS = [{ q: 'Quand Soumaya plie le bras, le muscle qui se contracte devant le bras s’appelle…', opts: ['le biceps', 'le mollet', 'l’abdominal'], why: 'Le biceps se contracte, le triceps se relâche.' }, { q: 'Les os sont reliés entre eux par…', opts: ['les articulations', 'les veines', 'les nerfs seulement'], why: 'Genou, coude, épaule : ce sont des articulations.' },
  { q: 'Quel os protège le cerveau ?', opts: ['le crâne', 'le fémur', 'la colonne'], why: 'Le crâne.' }, { q: 'Le plus long os du corps est…', opts: ['le fémur', 'le tibia', 'l’humérus'], why: 'Le fémur, dans la cuisse.' }, { q: 'Les muscles sont attachés aux os par…', opts: ['les tendons', 'les ongles', 'les cheveux'], why: 'Les tendons, comme le tendon d’Achille.' },
  { q: 'Pendant l’effort, le cœur…', opts: ['bat plus vite', 's’arrête', 'bat moins vite'], why: 'Il envoie plus de sang (et d’oxygène) aux muscles.' }, { q: 'Combien d’os a environ un adulte ?', opts: ['206', '50', '1 000'], why: 'Environ 206 os.' }, { q: 'Pour éviter de se blesser, avant la gym, on fait…', opts: ['un échauffement', 'une sieste', 'un repas copieux'], why: 'L’échauffement prépare les muscles et les articulations.' }];
function corps(body, talk) { const host = h('div'); body.append(h('p', { class: 'prompt' }, '💪 Muscles et squelette : comprendre le corps qui bouge.'), host); qcm(host, talk, shuffle(CORPS).slice(0, 6), (o) => { if (o >= 5) reussi('gym-corps', body); encore(body, () => { body.replaceChildren(); corps(body, talk); }); }); }
const MOUV = [['🤸 Roue', 360], ['🌀 Pirouette (demi-tour)', 180], ['↪️ Quart de tour', 90], ['⭐ Saut groupé', 0], ['🔄 Tour complet', 360], ['🦢 Équilibre', 0]];
function choree(body, talk) {
  // Chaque bouton montre sa rotation ; le total n'est plus affiché (c'est la réponse à trouver). Un seul bloc de questions à la fois.
  const seq = []; const ligne = h('div', { class: 'es-chips' }); const compte = h('b', null, '0 / 5'); const host = h('div');
  const maj = () => { ligne.replaceChildren(...seq.map((m) => h('span', { class: 'cf-mot pris' }, `${m[0]} (${m[1]}°)`))); compte.textContent = `${seq.length} / 5`; host.replaceChildren(); };
  body.append(h('p', { class: 'prompt' }, '🎵 La salle de chorégraphie : 1) touche 5 mouvements ; 2) touche « Présenter mon enchaînement » ; 3) additionne les degrés de tes 5 mouvements et écris le total.'),
    h('div', { class: 'es-chips' }, ...MOUV.map((m) => h('button', { class: 'btn small', type: 'button', onclick: () => { if (seq.length < 5) { seq.push(m); maj(); Sfx.tap(); } else talk('Tu as déjà 5 mouvements : touche « Présenter » ou « Effacer ».', false); } }, `${m[0]} · ${m[1]}°`))),
    h('p', null, 'Mon enchaînement : ', compte), ligne,
    h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => { seq.length = 0; maj(); } }, '↩️ Effacer'), h('button', { class: 'btn primary', type: 'button', onclick: () => { if (seq.length < 5) { talk(`Choisis encore ${5 - seq.length} mouvement${5 - seq.length > 1 ? 's' : ''} !`, false); return; } if (host.childElementCount) return; const t = seq.reduce((s2, m) => s2 + m[1], 0);
      host.append(h('p', { class: 'muted' }, '💡 Additionne : ' + seq.map((m) => m[1] + '°').join(' + ') + ' = ?'));
      nombres(host, talk, [{ q: 'Combien de degrés de rotation fait ton enchaînement ?', a: t, unit: '°', why: seq.map((m) => m[1]).join(' + ') + ' = ' + t + '°.' }, { q: 'Combien de tours complets cela représente-t-il ? (360° = 1 tour ; arrondis vers le bas)', a: Math.floor(t / 360), unit: 'tours', why: `${t} ÷ 360 → ${Math.floor(t / 360)} tour(s) complet(s).` }], (o) => { if (o >= 1) reussi('gym-choree', body); }); } }, '✅ Présenter mon enchaînement')), host);
}
function gymSym(body, talk) { body.append(h('p', { class: 'prompt' }, '🪞 Le praticable : reproduis la figure de l’autre côté de l’axe de symétrie.')); symetrie(body, talk, pick(MOT), '#ff5aa5', (f) => { talk(f ? `Encore ${f} case${f > 1 ? 's' : ''} à corriger.` : 'Symétrie parfaite !', false); if (!f) { reussi('gym-sym', body); encore(body, () => { body.replaceChildren(); gymSym(body, talk); }); } }); }
function zumba(body, talk) {
  body.append(h('p', { class: 'prompt' }, '💃 La zumba, c’est du rythme… et des maths ! Compte les temps de la musique.'));
  nombres(body, talk, [{ q: 'La musique a 128 battements par minute. Combien de battements en 30 secondes ?', a: 64, why: '30 secondes = une demi-minute : 128 ÷ 2 = 64.' },
    { q: 'Le refrain dure 8 temps et on le danse 4 fois. Combien de temps en tout ?', a: 32, why: '8 × 4 = 32 temps.' },
    { q: 'Le cours de zumba commence à 16 h 20 et dure 45 minutes. À quelle heure finit-il ?', a: '17 h 05', why: '16 h 20 + 40 min = 17 h 00, + 5 min = 17 h 05.' },
    { q: 'Tu fais 3 cours de 45 minutes par semaine. Combien de minutes de zumba ?', a: 135, unit: 'min', why: '3 × 45 = 135 minutes (2 h 15).' }], (o) => { if (o >= 3) reussi('gym-zumba', body); });
}
function gym(tab) {
  panneau('🤸‍♀️ La Gym Academy', [['angles', '📐 Poutre et angles', angles], ['zumba', '💃 Zumba', zumba], ['rot', '🔄 Rotations', rotations], ['sym', '🪞 Symétries', gymSym], ['scores', '🏅 Les scores', scores], ['class', '📊 Classement', classement], ['corps', '💪 Muscles et os', corps], ['choree', '🎵 Mon enchaînement', choree]],
    { first: tab, sous: 'Angles, rotations, symétrie, décimaux, graphiques et corps humain.' });
}

// =================== Soumaya World Travel ===================
const DEST = [
  { k: 'maroc', d: '🇲🇦 Maroc', t: 24, h: 3 * 60 + 15, p: 'Bruxelles → Marrakech', f: ['Les médinas sont des vieilles villes aux ruelles étroites.', 'Le zellige est une mosaïque de petits carreaux de céramique.', 'Le Toubkal, dans l’Atlas, est le plus haut sommet d’Afrique du Nord (4 167 m).'], q: [['Comment s’appelle la mosaïque marocaine ?', 'le zellige', ['le tapis', 'le tajine']], ['Quelle chaîne de montagnes traverse le Maroc ?', 'l’Atlas', ['les Alpes', 'l’Himalaya']]] },
  { k: 'espagne', d: '🇪🇸 Espagne', t: 27, h: 2 * 60 + 5, p: 'Bruxelles → Barcelone', f: ['Madrid est la capitale de l’Espagne.', 'La paella est un plat de riz, souvent aux fruits de mer.', 'À Barcelone, une immense église est en construction depuis plus de 140 ans.'], q: [['Quelle est la capitale de l’Espagne ?', 'Madrid', ['Barcelone', 'Séville']], ['La paella est un plat à base de…', 'riz', ['pâtes', 'pain']]] },
  { k: 'suisse', d: '🇨🇭 Suisse', t: -3, h: 60 + 10, p: 'Bruxelles → Genève', f: ['La Suisse a quatre langues nationales.', 'Les glaciers des Alpes sont des fleuves de glace qui avancent lentement.', 'Le Cervin est une montagne célèbre en forme de pyramide.'], q: [['Combien de langues nationales a la Suisse ?', '4', ['1', '2']], ['Un glacier est…', 'un fleuve de glace', ['un lac chaud', 'une forêt']]] },
  { k: 'paris', d: '🇫🇷 Paris', t: 11, h: 60 + 22, p: 'Bruxelles → Paris (en train)', f: ['La tour Eiffel mesure environ 330 mètres.', 'Le Louvre est l’un des plus grands musées du monde.', 'La Seine traverse Paris.'], q: [['Quel fleuve traverse Paris ?', 'la Seine', ['le Rhône', 'la Meuse']], ['Le Louvre est…', 'un musée', ['un stade', 'une gare']]] },
  { k: 'japon', d: '🇯🇵 Japon', t: 14, h: 14 * 60, p: 'Bruxelles → Tokyo', f: ['L’origami est l’art de plier le papier.', 'Le Japon est un archipel de milliers d’îles.', 'Le mont Fuji est un volcan.'], q: [['L’origami, c’est l’art de…', 'plier le papier', ['peindre', 'cuisiner']], ['Le mont Fuji est…', 'un volcan', ['un désert', 'un lac']]] },
  { k: 'italie', d: '🇮🇹 Italie', t: 19, h: 2 * 60 + 5, p: 'Bruxelles → Rome', f: ['Le Colisée de Rome a presque 2 000 ans.', 'À Venise, on circule en bateau sur des canaux.', 'L’Italie a la forme d’une botte.'], q: [['Dans quelle ville circule-t-on en gondole ?', 'Venise', ['Rome', 'Milan']], ['La forme de l’Italie ressemble à…', 'une botte', ['un cœur', 'une étoile']]] },
  { k: 'paysbas', d: '🇳🇱 Pays-Bas', t: 9, h: 2 * 60 + 40, p: 'Bruxelles → Amsterdam (en train)', f: ['Aux Pays-Bas, on parle néerlandais, comme en Flandre.', 'Il y a plus de vélos que d’habitants.', 'Les moulins pompaient l’eau pour assécher les terres.'], q: [['Quelle langue parle-t-on aux Pays-Bas ?', 'le néerlandais', ['l’allemand', 'l’anglais']], ['À quoi servaient beaucoup de moulins ?', 'pomper l’eau', ['faire du pain seulement', 'produire de la neige']]] },
  { k: 'egypte', d: '🇪🇬 Égypte', t: 31, h: 4 * 60 + 40, p: 'Bruxelles → Le Caire', f: ['Les pyramides de Gizeh ont environ 4 500 ans.', 'Les hiéroglyphes sont l’écriture des anciens Égyptiens.', 'Le Nil est l’un des plus longs fleuves du monde.'], q: [['Quel fleuve traverse l’Égypte ?', 'le Nil', ['l’Amazone', 'le Danube']], ['L’écriture des anciens Égyptiens s’appelle…', 'les hiéroglyphes', ['l’alphabet latin', 'le braille']]] },
  { k: 'londres', d: '🇬🇧 Londres', t: 10, h: 2 * 60, p: 'Bruxelles → Londres (en train)', f: ['Big Ben est le nom de la grosse cloche de la tour de l’horloge.', 'Les bus de Londres sont rouges et à deux étages.', 'La Tamise traverse Londres.'], q: [['De quelle couleur sont les bus de Londres ?', 'rouges', ['jaunes', 'verts']], ['Comment dit-on « bonjour » en anglais ?', 'hello', ['hallo', 'hola']]] },
  { k: 'canada', d: '🇨🇦 Canada', t: 2, h: 8 * 60, p: 'Bruxelles → Montréal', f: ['On parle français et anglais au Canada.', 'La feuille d’érable est sur le drapeau.', 'L’orignal est un grand cerf des forêts canadiennes.'], q: [['Quelle feuille est sur le drapeau du Canada ?', 'l’érable', ['le chêne', 'le palmier']], ['Au Canada, on parle…', 'français et anglais', ['espagnol', 'japonais']]] },
  { k: 'newyork', d: '🇺🇸 New York', t: 6, h: 8 * 60 + 30, p: 'Bruxelles → New York', f: ['La statue de la Liberté a été offerte par la France.', 'Les gratte-ciel sont des immeubles très hauts.', 'Central Park est un immense parc au milieu de la ville.'], q: [['Quel pays a offert la statue de la Liberté ?', 'la France', ['l’Espagne', 'la Chine']], ['Un gratte-ciel est…', 'un immeuble très haut', ['une montagne', 'un avion']]] },
  { k: 'maldives', d: '🇲🇻 Maldives', t: 30, h: 11 * 60, p: 'Bruxelles → Malé', f: ['Les Maldives sont plus de 1 000 petites îles.', 'Les récifs de corail abritent des milliers d’espèces.', 'Les tortues de mer y pondent leurs œufs.'], q: [['Les récifs de corail sont…', 'des maisons pour beaucoup d’animaux marins', ['des rochers sans vie', 'des plantes de désert']], ['Les Maldives sont…', 'un ensemble de petites îles', ['un grand désert', 'une chaîne de montagnes']]] },
];
const VALISE = [['👕 5 t-shirts', 1], ['👖 2 pantalons', 2], ['🧥 un manteau chaud', 3], ['👟 des baskets', 2], ['🩱 un maillot', 1], ['📚 3 livres', 3], ['🧴 la trousse de toilette', 2], ['🎒 le sac de gym', 4], ['🧸 un doudou', 1], ['⛷️ la combinaison de ski', 4], ['🕶️ des lunettes de soleil', 1], ['📓 le carnet de voyage', 1]];
function voyage(body, talk) {
  const e = ES(); const zone = h('div'); body.append(zone);
  const choix = () => zone.replaceChildren(h('p', { class: 'prompt' }, '✈️ Choisis ta destination :'), h('div', { class: 'es-dest' }, ...DEST.map((d) => h('button', { class: 'es-dcard' + (e.tampons.includes(d.k) ? ' on' : ''), type: 'button', 'data-testid': 'es-dest-' + d.k, onclick: () => etape(d, 0) }, h('b', null, d.d), h('small', null, e.tampons.includes(d.k) ? '✅ tampon' : d.p)))));
  function etape(d, n) {
    zone.replaceChildren(); const host = h('div'); const next = () => etape(d, n + 1);
    const head = h('p', { class: 'es-step' }, `${d.d} · étape ${n + 1}/6`);
    zone.append(head, host);
    if (n === 0) { host.append(h('p', { class: 'prompt' }, `🌦️ La météo à destination : ${d.t} °C.`)); qcm(host, talk, [{ q: 'Que mets-tu dans ta valise en priorité ?', opts: d.t < 8 ? ['un manteau chaud et un bonnet', 'un maillot et des sandales', 'un short seulement'] : d.t > 22 ? ['un maillot et un chapeau', 'un manteau d’hiver', 'des bottes de neige'] : ['un pull et une veste', 'une combinaison de ski', 'seulement un maillot'], why: `À ${d.t} °C, il faut s’habiller en conséquence.` }], next); }
    else if (n === 1) {
      const pris = new Set(); const poids = h('b', null, '0 kg');
      const maj = () => { const p = [...pris].reduce((s, i) => s + VALISE[i][1], 0); poids.textContent = p + ' kg'; poids.className = p > 15 ? 'bad' : ''; return p; };
      host.append(h('p', { class: 'prompt' }, '🧳 Prépare ta valise : 15 kg maximum (vérifie sur la balance !). Choisis au moins 5 objets.'), h('div', { class: 'es-chips' }, ...VALISE.map(([n2, kg], i) => { const b = h('button', { class: 'btn small', type: 'button' }, `${n2} · ${kg} kg`); b.onclick = () => { pris.has(i) ? pris.delete(i) : pris.add(i); b.classList.toggle('primary'); maj(); }; return b; })),
        h('p', null, 'Poids : ', poids), h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const p = maj(); if (pris.size < 5) talk('Prends au moins 5 objets.', false); else if (p > 15) talk(`${p} kg : trop lourd ! Enlève ${p - 15} kg.`, false); else { talk(`${p} kg : parfait, ta valise passe !`, false); next(); } } }, '⚖️ Peser la valise')));
    } else if (n === 2) {
      const dep = ri(7 * 12, 15 * 12) * 5, porte = pick(['A', 'B', 'C']) + ri(2, 48);
      host.append(h('div', { class: 'es-billet' }, h('b', null, '✈️ CARTE D’EMBARQUEMENT'), h('span', null, 'Passagère : SOUMAYA'), h('span', null, d.p), h('span', null, 'Départ : ' + hm(dep)), h('span', null, 'Porte : ' + porte), h('span', null, 'Embarquement : 30 min avant le départ')));
      qcm(host, talk, [{ q: 'À quelle porte dois-tu aller ?', opts: [porte, pick(['A', 'B', 'C']) + ri(2, 48), pick(['D', 'E']) + ri(2, 48)], why: `C’est écrit : porte ${porte}.` }, { q: 'À quelle heure commence l’embarquement ?', opts: [hm(dep - 30), hm(dep), hm(dep + 30)], why: `30 min avant ${hm(dep)} : ${hm(dep - 30)}.` }], () => { d._dep = dep; next(); });
    } else if (n === 3) { const dep = d._dep || 600; nombres(host, talk, [{ q: `Le voyage dure ${dur(d.h)}. Tu pars à ${hm(dep)} (heure belge). À quelle heure arrives-tu (heure belge) ? Écris par exemple 14 h 05.`, a: hm((dep + d.h) % 1440), why: `${hm(dep)} + ${dur(d.h)} = ${hm((dep + d.h) % 1440)}.` }], next); }
    else if (n === 4) { const j = ri(3, 7), pj = ri(4, 9) * 10; nombres(host, talk, [{ q: `🗓️ Budget vacances : ${j} jours à ${pj} € par jour pour la famille. Combien faut-il prévoir ?`, a: j * pj, unit: '€', why: `${j} × ${pj} = ${j * pj} €.` }], next); }
    else { host.append(h('div', { class: 'es-decouv' }, h('h3', null, `📖 Découvertes : ${d.d}`), h('ul', null, ...d.f.map((x) => h('li', null, x))), h('button', { class: 'btn small', type: 'button', onclick: () => Voice.speak(d.f.join(' ')) }, '🔊 Écouter')));
      const q2 = h('div'); host.append(q2);
      qcm(q2, talk, d.q.map(([q, a, f]) => ({ q, opts: [a, ...f], why: `C’est « ${a} ».` })), (o) => { if (o >= 1) { if (!e.tampons.includes(d.k)) e.tampons.push(d.k); S.save(); reussi('voy-' + d.k, body); zone.replaceChildren(h('div', { class: 'es-tampon' }, '🛂 ' + d.d), h('p', { class: 'prompt' }, `Tampon ajouté dans ton passeport ! (${e.tampons.length}/12 destinations)`)); encore(zone, choix, '✈️ Nouveau voyage'); } else { talk('Relis les découvertes et réessaie !', false); encore(zone, () => etape(d, 5), '🔁 Réessayer'); } });
    }
  }
  choix(); talk('Bienvenue à l’aéroport ! Où partons-nous ?');
}
function passeport(body) { const e = ES(); body.append(h('p', { class: 'prompt' }, `🛂 Mon passeport de voyage : ${e.tampons.length}/12 tampons.`), h('div', { class: 'es-dest' }, ...DEST.map((d) => h('div', { class: 'es-dcard' + (e.tampons.includes(d.k) ? ' on' : '') }, h('b', null, e.tampons.includes(d.k) ? d.d : '🔒 ???'), h('small', null, e.tampons.includes(d.k) ? '✅ visité' : 'à découvrir'))))); }
// ⚖️ La balance à bagages : Soumaya pose ses valises, l'aiguille tourne, puis exercices de mesures (masses).
function cadran(v) {
  const s = sv('svg', { viewBox: '0 0 260 170', width: 260, class: 'es-balance', role: 'img', 'aria-label': 'Balance de 0 à 30 kg' });
  s.append(sv('rect', { x: 4, y: 4, width: 252, height: 162, rx: 22, fill: '#1d2440', stroke: '#d4a93b', 'stroke-width': 4 }), sv('path', { d: 'M30 140 A100 100 0 0 1 230 140', fill: '#fffdf6', stroke: '#888' }));
  for (let k = 0; k <= 30; k++) { const a = Math.PI - (k / 30) * Math.PI, r1 = k % 5 ? 90 : 82, x1 = 130 + 98 * Math.cos(a), y1 = 140 - 98 * Math.sin(a), x2 = 130 + r1 * Math.cos(a), y2 = 140 - r1 * Math.sin(a);
    s.append(sv('line', { x1, y1, x2, y2, stroke: k > 23 ? '#c0392b' : '#333', 'stroke-width': k % 5 ? 1.2 : 2.4 }));
    if (k % 5 === 0) s.append(sv('text', { x: 130 + 70 * Math.cos(a), y: 140 - 70 * Math.sin(a) + (Math.sin(a) < 0.3 ? -6 : 5), 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: '#1d2440' }, String(k))); }
  s.append(sv('text', { x: 130, y: 118, 'font-size': 13, 'text-anchor': 'middle', fill: '#555' }, 'kg'), sv('text', { x: 218, y: 158, 'font-size': 10, 'text-anchor': 'end', fill: '#c0392b' }, 'max 23 kg'));
  const ai = sv('line', { x1: 130, y1: 140, x2: 130, y2: 50, stroke: '#e23b3b', 'stroke-width': 4, 'stroke-linecap': 'round', class: 'es-aiguille' }); s.append(ai, sv('circle', { cx: 130, cy: 140, r: 8, fill: '#e23b3b' }));
  const met = (x) => { ai.style.transform = `rotate(${-90 + (x / 30) * 180}deg)`; }; met(0); if (v != null) setTimeout(() => met(v), 80); s.met = met; return s;
}
function balance(body, talk) {
  const VAL = shuffle([['🧳 La valise rose', ri(15, 21)], ['🧳 La valise turquoise', ri(24, 27)], ['🧳 La valise dorée', ri(9, 14)]]);
  const sc = cadran(null), plat = h('div', { class: 'es-plateau' }, '⬜'), host = h('div');
  body.append(h('p', { class: 'prompt' }, '⚖️ Soumaya pèse ses bagages avant d’embarquer. En soute, une valise ne peut pas dépasser 23 kg. Chaque petit trait vaut 1 kg.'), h('div', { class: 'es-pesee' }, sc, plat), host);
  let i = 0; const lus = [];
  const suite = () => {
    if (i >= VAL.length) return exos();
    const [nom, kg] = VAL[i]; plat.textContent = '🧳'; plat.classList.remove('pose'); void plat.offsetWidth; plat.classList.add('pose'); Sfx.tap(); sc.met(kg); setTimeout(() => Sfx.coin(), 900);
    host.replaceChildren(); const z = h('div'); host.append(h('p', null, h('b', null, nom), ' est posée sur la balance…'), z);
    nombres(z, talk, [{ q: `Lis la balance : combien pèse ${nom.slice(3).toLowerCase()} ?`, a: kg, unit: 'kg', why: `L’aiguille montre ${kg} kg.` }], () => { lus.push([nom, kg]); i++; setTimeout(suite, 900); });
  };
  const exos = () => {
    sc.met(0); plat.textContent = '⬜';
    const [a, b, c] = lus, lourde = lus.find((x) => x[1] > 23), tot = a[1] + b[1] + c[1];
    host.replaceChildren(h('div', { class: 'es-step' }, h('b', null, '📋 Mes pesées : '), lus.map(([n, k]) => `${n.slice(3)} ${k} kg`).join(' · ')));
    const z = h('div'); host.append(z);
    nombres(z, talk, [
      { q: `Combien pèsent les trois valises ensemble ?`, a: tot, unit: 'kg', why: `${a[1]} + ${b[1]} + ${c[1]} = ${tot} kg.` },
      { q: `${lourde[0].slice(3)} pèse ${lourde[1]} kg. Combien de kilos faut-il enlever pour arriver à 23 kg ?`, a: lourde[1] - 23, unit: 'kg', why: `${lourde[1]} − 23 = ${lourde[1] - 23} kg.` },
      { q: 'Combien de grammes dans 1 kg ?', a: 1000, unit: 'g', why: '1 kg = 1 000 g.' },
      { q: 'Le sac de Muezza pèse 2 kg 500 g. Combien de grammes ?', a: 2500, unit: 'g', why: '2 kg = 2 000 g, + 500 g = 2 500 g.' },
      { q: 'La trousse de toilette pèse 750 g, le livre 450 g. Combien de grammes en tout ?', a: 1200, unit: 'g', why: '750 + 450 = 1 200 g, c’est-à-dire 1 kg 200 g.' },
    ], () => {
      const y = h('div'); z.append(h('h3', null, '📏 Les unités de mesure'), y);
      qcm(y, talk, [
        { q: 'Quelle unité pour peser une valise ?', opts: ['le kilogramme (kg)', 'le mètre (m)', 'le litre (l)'], why: 'Une masse se mesure en grammes ou en kilogrammes.' },
        { q: 'Quelle unité pour la longueur de la piste de l’avion ?', opts: ['le kilomètre (km)', 'le gramme (g)', 'le centilitre (cl)'], why: 'Une grande longueur se mesure en kilomètres.' },
        { q: 'Quelle unité pour la bouteille d’eau du voyage ?', opts: ['le litre (l)', 'le kilogramme (kg)', 'le centimètre (cm)'], why: 'Une contenance se mesure en litres.' },
        { q: 'Qu’est-ce qui est le plus lourd ?', opts: ['3 kg', '2 500 g', '900 g'], why: '3 kg = 3 000 g, plus que 2 500 g.' },
        { q: '1 kg de plumes ou 1 kg de cailloux : lequel est le plus lourd ?', opts: ['Ils pèsent pareil', 'Les cailloux', 'Les plumes'], why: '1 kg, c’est 1 kg ! Les plumes prennent juste plus de place.' },
      ], (ok) => { if (ok >= 4) { reussi('ae-balance', body); burst(body); } });
    });
  };
  suite();
}
// ✈️ Première bonne réponse à l'aéroport (une fois par visite) : Soumaya monte dans l'avion pour le Maroc, Papa commandant la félicite.
let avionVu = null;
function avionFilm() {
  const g = window.__game, room = g && g.room;
  if (!room || !room.def || room.def.id !== 'es-aeroport' || avionVu === room) return;
  avionVu = room;
  setTimeout(() => {
    if (g.room !== room) return;
    try { Voice.stop(); } catch (e) { /* */ }
    const v = h('video', { src: asset('assets/cine/avion_maroc.webm'), autoplay: true, playsinline: true, controls: true, 'data-testid': 'avion-film' });
    const fin = () => { try { v.pause(); } catch (e) { /* */ } wrap.remove(); };
    const sous = h('p', null, '✈️ Bravo ! Soumaya embarque…');
    const wrap = h('div', { class: 'es-film', role: 'dialog', 'aria-label': 'Le voyage au Maroc' }, sous, v, h('button', { class: 'btn primary', type: 'button', onclick: fin, 'data-testid': 'avion-fin' }, 'Continuer ▶'));
    v.addEventListener('timeupdate', () => { sous.textContent = v.currentTime < 15.4 ? '✈️ Bravo ! Soumaya embarque pour un voyage surprise…' : v.currentTime < 17.7 ? '🎉 Surprise ! Hajar et Zakaria sont déjà là !' : '👨‍✈️ « Bravo ma Soumaya ! Tu as mérité ton voyage au Maroc ! »'; });
    v.addEventListener('ended', () => setTimeout(fin, 800));
    document.body.append(wrap);
  }, 1500);
}
function aeroport(tab) {
  const ecoute = (e) => { if (!e.detail || e.detail.ok !== false) avionFilm(); };
  window.addEventListener('es:reponse', ecoute);
  panneau('✈️ Soumaya World Travel', [['voyage', '✈️ Partir en voyage', voyage], ['balance', '⚖️ La balance à bagages', balance], ['passeport', '🛂 Mon passeport', passeport]], { first: tab, sous: 'Météo, valise, pesée, billet, durée, budget et découvertes du monde.', onClose: () => window.removeEventListener('es:reponse', ecoute) });
}

// =================== L'île des Vacances ===================
function glacier(body, talk) {
  const pb = ri(18, 26) / 10, pc = ri(30, 45) / 10; const nb = ri(4, 8), nc = ri(2, 4); const t = Math.round((nb * pb + nc * pc) * 100) / 100;
  body.append(h('p', { class: 'prompt' }, `🍦 Le glacier et la crêperie : une boule de glace coûte ${num(pb.toFixed(2))} €, une crêpe ${num(pc.toFixed(2))} €. La famille prend ${nb} boules et ${nc} crêpes.`));
  nombres(body, talk, [{ q: 'Combien coûtent les boules de glace ?', a: Math.round(nb * pb * 100) / 100, unit: '€', why: `${nb} × ${num(pb.toFixed(2))} €.` }, { q: 'Et le total avec les crêpes ?', a: t, unit: '€', why: `Total : ${num(t.toFixed(2))} €.` }, { q: 'Papa donne 50 €. Combien lui rend-on ?', a: Math.round((50 - t) * 100) / 100, unit: '€', why: `50 − ${num(t.toFixed(2))} = ${num((50 - t).toFixed(2))} €.` }],
    (o) => { if (o >= 2) reussi('ile-glacier', body); encore(body, () => { body.replaceChildren(); glacier(body, talk); }); });
}
function aquaparc(body, talk) {
  const tob = ri(40, 90), v = pick([2, 3, 4]), bas = pick([[10, 5, 2], [12, 6, 2], [20, 10, 1]]); const tours = ri(3, 6), att = pick([5, 8, 10, 12]);
  body.append(h('p', { class: 'prompt' }, '🌊 Le parc aquatique des mathématiques : résous les problèmes pour ouvrir les attractions.'));
  nombres(body, talk, [{ q: `Le toboggan mesure ${tob} m. Soumaya glisse ${v} m par seconde. Combien de secondes dure la descente (arrondis à l’unité) ?`, a: Math.round(tob / v), unit: 's', why: `${tob} ÷ ${v} ≈ ${Math.round(tob / v)} s.` },
    { q: `Le petit bassin mesure ${bas[0]} m de long et ${bas[1]} m de large. Quel est son périmètre ?`, a: 2 * (bas[0] + bas[1]), unit: 'm', why: `2 × (${bas[0]} + ${bas[1]}) = ${2 * (bas[0] + bas[1])} m.` },
    { q: `Elle fait ${tours} descentes et attend ${att} min avant chacune. Combien de minutes d’attente en tout ?`, a: tours * att, unit: 'min', why: `${tours} × ${att} = ${tours * att} min.` },
    { q: 'Une bouteille contient 1,5 l. Combien de verres de 25 cl peut-on remplir ? (1 l = 100 cl)', a: 6, unit: 'verres', why: '1,5 l = 150 cl ; 150 ÷ 25 = 6.' }], (o) => { if (o >= 3) reussi('ile-aqua', body); encore(body, () => { body.replaceChildren(); aquaparc(body, talk); }); });
}
const SOUV = [['une carte postale', 120], ['un porte-clés tortue', 350], ['un coquillage peint', 280], ['un bracelet de perles', 450], ['un magnet', 250], ['une petite tortue en bois', 790], ['un carnet de voyage', 590]];
function souvenirs(body, talk) {
  const pris = []; const tot = h('b', null, '0 €'); const maj = () => { const t = pris.reduce((s, i) => s + SOUV[i][1], 0); tot.textContent = eur(t); tot.className = t > 2000 ? 'bad' : ''; return t; };
  body.append(h('p', { class: 'prompt' }, '🐢 La boutique de souvenirs : achète un souvenir pour Papa, Hajar, Zakaria et toi, avec 20 € (4 souvenirs).'), h('div', { class: 'es-chips' }, ...SOUV.map(([n, p], i) => h('button', { class: 'btn small', type: 'button', onclick: () => { if (pris.length < 4) { pris.push(i); maj(); Sfx.tap(); } } }, `${n} · ${eur(p)}`))), h('p', null, 'Panier : ', tot),
    h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => { pris.length = 0; maj(); } }, '↩️ Vider'), h('button', { class: 'btn primary', type: 'button', onclick: () => { const t = maj(); if (pris.length < 4) talk('Il faut 4 souvenirs.', false); else if (t > 2000) talk(`${eur(t)}, c’est trop ! Change un souvenir.`, false); else { const host = h('div'); body.append(host); nombres(host, talk, [{ q: 'Combien te reste-t-il sur 20 € ?', a: (2000 - t) / 100, unit: '€', why: `20 € − ${eur(t)} = ${eur(2000 - t)}.` }], (o) => { if (o) reussi('ile-souv', body); }); } } }, '💳 Payer')));
}
const HOTEL = [['Heeft u een kamer met uitzicht op zee?', 'Avez-vous une chambre avec vue sur la mer ?'], ['Wij zijn met vier personen.', 'Nous sommes quatre personnes.'], ['Hoe laat is het ontbijt?', 'À quelle heure est le petit-déjeuner ?'], ['Waar is het zwembad?', 'Où est la piscine ?'], ['Mag mijn kat mee?', 'Mon chat peut-il venir ?'], ['Ik wil graag een extra handdoek.', 'Je voudrais une serviette en plus.']];
// Clients flamands : voix flamande enregistrée (nlvoix.js) ; jamais la voix française pour le néerlandais
const sayH = (i) => playNL(nlId(HOTEL[i][0]));
function hotel(body, talk) {
  const host = h('div'); const ch = ri(18, 30), fam = ri(4, 9);
  body.append(h('p', { class: 'prompt' }, '🏨 Soumaya est la directrice de l’hôtel ! Les clients flamands arrivent : écoute-les et choisis la bonne traduction.'), host);
  const list = shuffle(HOTEL.map((x, i) => [...x, i])).slice(0, 4); let k = 0, ok = 0;
  const q = h('div', { class: 'es-client' }), ans = h('div', { class: 'answers' }), sc = h('span', { class: 'be-score' }); host.append(q, ans, sc);
  const ask = () => {
    if (k >= list.length) { q.replaceChildren(h('p', { class: 'prompt' }, `${ok} / ${list.length} !`)); ans.replaceChildren(); sc.textContent = '';
      const z = h('div'); host.append(z);
      nombres(z, talk, [{ q: `L’hôtel a ${ch} chambres. ${fam} familles arrivent et prennent chacune 2 chambres. Combien de chambres restent libres ?`, a: ch - 2 * fam, why: `${ch} − ${fam} × 2 = ${ch - 2 * fam}.` }], (o2) => { if (ok + o2 >= 4) reussi('ile-hotel', body); encore(body, () => { body.replaceChildren(); hotel(body, talk); }); });
      return; }
    const [nl, fr, i] = list[k];
    q.replaceChildren(h('p', { class: 'prompt' }, '🧳 Une cliente flamande te parle :'), h('p', { class: 'es-nl' }, h('button', { class: 'btn small', type: 'button', 'aria-label': 'Réécouter', 'data-testid': 'hotel-ecoute', onclick: () => sayH(i) }, '🔊'), ' « ', h('b', { lang: 'nl-BE' }, nl), ' »'));
    say_(i); sc.textContent = `${k + 1}/${list.length}`;
    const opts = [fr, ...shuffle(HOTEL.filter((x) => x[1] !== fr)).slice(0, 2).map((x) => x[1])];
    ans.replaceChildren(...shuffle(opts.map((o, j) => [o, j])).map(([o, j]) => h('button', { class: 'choice', type: 'button', onclick: (e) => {
      ans.querySelectorAll('button').forEach((b) => { b.disabled = true; }); e.currentTarget.classList.add(j === 0 ? 'right' : 'wrong');
      if (j === 0) { ok++; Sfx.win(); burst(host); talk(`Bravo ! « ${nl} » veut dire : ${fr}`, false); } else { Sfx.tap(); talk(`Pas tout à fait. « ${nl} » veut dire : ${fr}`, false); }
      k++; setTimeout(ask, 2600); } }, o)));
  };
  const say_ = (i) => setTimeout(() => sayH(i), 250);
  ask();
}
function coucher(body, talk) {
  const e = ES(); const fam = [['👨', 'Papa'], ['👧', 'Hajar'], ['👦', 'Zakaria'], ['🐱', 'Muezza']]; const inv = new Set(e.invites || []);
  const zone = h('div', { class: 'es-coucher' });
  const draw = () => zone.replaceChildren(h('div', { class: 'es-sun' }, '🌅'), h('p', null, [...inv].length ? `Sur la plage, au coucher du soleil : Soumaya, ${[...inv].join(', ')}.` : 'Invite ta famille à te rejoindre sur la plage.'));
  body.append(h('p', { class: 'prompt' }, '🌴 La promenade au coucher du soleil — un moment de détente, sans exercice.'), h('div', { class: 'es-chips' }, ...fam.map(([i, n]) => { const b = h('button', { class: 'btn small' + (inv.has(n) ? ' primary' : ''), type: 'button' }, `${i} ${n}`); b.onclick = () => { inv.has(n) ? inv.delete(n) : inv.add(n); b.classList.toggle('primary'); e.invites = [...inv]; S.save(); draw(); }; return b; })), zone);
  draw(); talk('Le soleil se couche sur la mer. Qui invites-tu à marcher avec toi sur la plage ?');
}
function ile(tab) { panneau('🌴 L’île des Vacances', [['glacier', '🍦 Glacier et crêperie', glacier], ['aqua', '🌊 Parc aquatique', aquaparc], ['souv', '🐢 Souvenirs', souvenirs], ['hotel', '🏨 Directrice de l’hôtel', hotel], ['coucher', '🌅 Coucher de soleil', coucher]], { first: tab, sous: 'Détente, budget, problèmes et néerlandais.' }); }

// =================== Le chalet ===================
function fiches(body, talk) {
  const e = ES(); const mat = h('select', { class: 'es-in' }, ...['Français', 'Mathématiques', 'Éveil', 'Néerlandais', 'Anglais'].map((m) => h('option', null, m)));
  const tit = h('input', { type: 'text', maxlength: 40, class: 'es-in wide', placeholder: 'Titre (ex. : Le participe passé)' }); const txt = h('textarea', { rows: 4, maxlength: 600, class: 'es-in wide', placeholder: 'Ce que je dois retenir, avec un exemple.' });
  const liste = h('div', { class: 'es-fiches' }); const draw = () => liste.replaceChildren(...e.fiches.map((f, i) => h('details', null, h('summary', null, `${f.m} · ${f.t}`), h('p', null, f.c), h('button', { class: 'btn small', type: 'button', onclick: () => { e.fiches.splice(i, 1); S.save(); draw(); } }, '🗑️ Supprimer'))));
  body.append(h('p', { class: 'prompt' }, '🗂️ Mon bureau : je crée mes propres fiches de révision.'), h('div', { class: 'es-row' }, mat, tit), txt, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { if (tit.value.trim().length < 3 || txt.value.trim().length < 10) { talk('Écris un titre et au moins une phrase à retenir.', false); return; } e.fiches.unshift({ m: mat.value, t: tit.value.trim(), c: txt.value.trim(), at: Date.now() }); e.fiches = e.fiches.slice(0, 60); S.save(); tit.value = ''; txt.value = ''; draw(); reussi('cha-fiche', body); } }, '💾 Ranger ma fiche'), h('button', { class: 'btn small', type: 'button', onclick: () => window.print() }, '🖨️ Imprimer')), h('h3', null, `📚 Mes fiches (${e.fiches.length})`), liste);
  draw();
}
const SEMAINE = [['lundi', '🏫 école', '🌧️', ['imperméable et bottes', 'maillot de bain', 'robe de soirée']], ['mardi', '🤸 gym', '☀️', ['justaucorps et baskets', 'combinaison de ski', 'pyjama']], ['mercredi', '⛷️ ski', '❄️', ['combinaison de ski et bonnet', 'short et sandales', 'robe légère']],
  ['jeudi', '🏫 école', '☁️', ['uniforme bleu et blanc d’El Hikma', 'maillot de bain', 'déguisement']], ['vendredi', '🎂 anniversaire', '🌤️', ['jolie robe et ballerines', 'combinaison de ski', 'tenue de gym']], ['samedi', '🏖️ piscine', '☀️', ['maillot et serviette', 'manteau d’hiver', 'uniforme']], ['dimanche', '📚 révisions au chalet', '🌨️', ['pull douillet et chaussons', 'maillot', 'robe de bal']]];
// À chaque bonne réponse du dressing : un film (3 tenues en rotation) où Soumaya entre dans son dressing, en ressort habillée et choisit ses plus belles baskets.
function dressFilm(n) {
  try { Voice.stop(); } catch (e) { /* */ }
  const v = h('video', { src: asset(`assets/cine/dressing_${n + 1}.webm`), autoplay: true, playsinline: true, controls: true, 'data-testid': 'dress-film' });
  const fin = () => { try { v.pause(); } catch (e) { /* */ } wrap.remove(); };
  const wrap = h('div', { class: 'es-film', role: 'dialog', 'aria-label': 'Soumaya dans son dressing' }, h('p', null, ['👗 Bravo ! Soumaya file dans son dressing…', '❄️ Bravo ! Une nouvelle tenue d’hiver…', '✨ Bravo ! Une tenue de fête !'][n]), v, h('button', { class: 'btn primary', type: 'button', onclick: fin, 'data-testid': 'dress-fin' }, 'Continuer ▶'));
  v.addEventListener('ended', () => setTimeout(fin, 600));
  document.body.append(wrap);
}
function dressing(body, talk) {
  const ecoute = (e) => { if (!body.isConnected) { window.removeEventListener('es:reponse', ecoute); return; } if (!e.detail || !e.detail.ok) return; const st = S.get(); const n = (st.dressVid || 0) % 3; st.dressVid = n + 1; S.save(); setTimeout(() => dressFilm(n), 1300); };
  window.addEventListener('es:reponse', ecoute);
  const host = h('div'); body.append(h('p', { class: 'prompt' }, '👗 Mon dressing : prépare tes tenues de la semaine selon ton agenda et la météo.'), host); qcm(host, talk, SEMAINE.map(([j, a, m, o]) => ({ q: `${j} : ${a}, météo ${m}. Quelle tenue ?`, opts: o, why: `Pour ${a} avec ${m} : ${o[0]}.` })), (o) => { if (o >= 6) reussi('cha-dressing', body); }); }
function jacuzzi(body, talk) {
  const L = ri(6, 9) * 100, d = ri(15, 30); body.append(h('p', { class: 'prompt' }, `🛁 La terrasse : le jacuzzi familial contient ${L} litres. Le robinet verse ${d} litres par minute.`));
  nombres(body, talk, [{ q: 'Combien de minutes faut-il pour le remplir (arrondis vers le haut) ?', a: Math.ceil(L / d), unit: 'min', why: `${L} ÷ ${d} ≈ ${num((L / d).toFixed(1))} → ${Math.ceil(L / d)} min.` }, { q: 'Combien de seaux de 10 litres faudrait-il ?', a: L / 10, unit: 'seaux', why: `${L} ÷ 10 = ${L / 10}.` }, { q: '1 litre = combien de millilitres ?', a: 1000, unit: 'ml', why: '1 l = 1 000 ml.' }], (o) => { if (o >= 2) reussi('cha-jacuzzi', body); });
}
function souvenirsMur(body) {
  const e = ES(); body.append(h('p', { class: 'prompt' }, '🖼️ Mon mur de souvenirs'), h('p', null, `🛂 ${e.tampons.length}/12 tampons de voyage · ✨ ${e.fourn.length}/6 fournitures magiques · 👟 ${e.collection.length} paires créées · 🗂️ ${e.fiches.length} fiches · ✍️ ${e.creations.length} créations`),
    h('div', { class: 'es-coll' }, ...e.collection.slice(0, 6).map((c) => h('figure', null, basket(c, 130), h('figcaption', null, c.nom || 'S by Soumaya')))),
    h('div', { class: 'es-fiches' }, ...e.creations.slice(0, 8).map((c) => h('div', { class: 'es-affiche small' }, h('b', null, c.nom || (c.t === 'description' ? 'Description' : 'Création')), h('p', null, c.s)))));
}
function chalet(tab) { panneau('🏡 Le Chalet de Soumaya', [['fiches', '🗂️ Mes fiches', fiches], ['dressing', '👗 Tenues de la semaine', dressing], ['jacuzzi', '🛁 La terrasse', jacuzzi], ['mur', '🖼️ Mur de souvenirs', souvenirsMur]], { first: tab, sous: 'Ton quartier général : réviser, t’organiser, te détendre.' }); }

export function open(p) {
  const [lieu, tab] = p.split('-');
  ({ papeterie, avenue, alpes, gym, aeroport, ile, chalet }[lieu] || chalet)(tab);
}
