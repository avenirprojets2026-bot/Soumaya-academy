// Carnet, page 2 : la boutique de Soumaya, Soumaya institutrice, le laboratoire des erreurs, une journée avec Papa aux urgences,
// l'agence secrète S9, la capsule temporelle et le livre de mes 9 ans (+ chambre panoramique, studio, monde du futur).
import * as UI from './ui.js';
import { dire } from './nlvoix.js';
import { h, S, Sfx, Voice, burst, shuffle, ri, qcm, pick, eur, num, hm, ES, reussi, panneau, encore, nombres, ordre } from './escales_kit.js';

const SV = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}, ...k) => { const e = document.createElementNS(SV, tag); for (const [x, y] of Object.entries(a)) e.setAttribute(x, y); k.forEach((c) => c != null && e.append(c)); return e; };

// =================== Ma boutique : Soumaya est la patronne ===================
const PROD = [['✏️', 'plumier rose', 600], ['🖍️', 'surligneurs (lot de 4)', 250], ['📓', 'carnet à étoiles', 300], ['🧽', 'gomme kawaii', 80], ['🎒', 'petit sac à dos', 1200], ['📏', 'règle pailletée', 120], ['🖊️', 'stylo à paillettes', 150], ['📒', 'agenda turquoise', 700]];
const CLIENTS = [['Hajar', '👧'], ['Zakaria', '👦'], ['Papa', '👨'], ['Madame Léa', '👩'], ['Inès', '👧🏽'], ['Monsieur Bram', '🧔']];
function boutique(body, talk) {
  const e = ES(); const b = e.boutique || (e.boutique = { nom: '', logo: '⭐', prix: {}, jours: 0, total: 0 });
  PROD.forEach(([, n, c]) => { if (!b.prix[n]) b.prix[n] = Math.round(c * 1.6 / 10) * 10; });
  const nom = h('input', { type: 'text', maxlength: 26, class: 'es-in wide', value: b.nom, placeholder: 'Le nom de ta boutique (ex. : Les Trésors de Soumaya)' });
  const logos = h('div', { class: 'es-chips' }, ...['⭐', '💖', '🌸', '🦋', '👑', '🌈', '✏️', '🐱'].map((l) => { const x = h('button', { class: 'btn small' + (b.logo === l ? ' primary' : ''), type: 'button' }, l); x.onclick = () => { b.logo = l; logos.querySelectorAll('button').forEach((y) => y.classList.remove('primary')); x.classList.add('primary'); S.save(); }; return x; }));
  const rows = PROD.map(([i, n, c]) => { const v = h('b', null, eur(b.prix[n])); const set = (d) => { b.prix[n] = Math.max(c + 10, b.prix[n] + d); v.textContent = eur(b.prix[n]); S.save(); };
    return h('tr', null, h('td', null, `${i} ${n}`), h('td', null, eur(c)), h('td', null, h('button', { class: 'btn small', type: 'button', onclick: () => set(-10) }, '−'), ' ', v, ' ', h('button', { class: 'btn small', type: 'button', onclick: () => set(10) }, '+'))); });
  body.append(h('p', { class: 'prompt' }, '🗝️ Tu reçois les clés d’un local vide : c’est TA boutique ! Choisis le nom, le logo et tes prix de vente (plus chers que le prix d’achat, sinon tu perds de l’argent).'), nom, logos,
    h('table', { class: 'es-tab' }, h('tr', null, h('th', null, 'Produit'), h('th', null, 'Prix d’achat'), h('th', null, 'Mon prix de vente')), ...rows),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'es-ouvrir', onclick: () => { b.nom = nom.value.trim() || 'La boutique de Soumaya'; S.save(); body.replaceChildren(); journee(body, talk, b); } }, '🔓 Ouvrir la boutique')));
  talk('Bienvenue dans ta boutique ! Choisis son nom, son logo et tes prix.');
}
function journee(body, talk, b) {
  const clients = shuffle(CLIENTS).slice(0, 4); clients[0] = ['Hajar', '👧']; let k = 0, rec = 0, cout = 0, ok = 0;
  const head = h('h3', null, `${b.logo} ${b.nom} — c’est ouvert !`); const zone = h('div'); body.append(head, zone);
  const next = () => {
    if (k >= clients.length) {
      zone.replaceChildren(h('p', { class: 'prompt' }, `🧾 Fin de la journée. Recettes : ${eur(rec)}. Prix d’achat des articles vendus : ${eur(cout)}.`));
      nombres(zone, talk, [{ q: 'Quel est ton bénéfice de la journée ?', a: (rec - cout) / 100, unit: '€', why: `${eur(rec)} − ${eur(cout)} = ${eur(rec - cout)}.` }], (o) => { b.jours++; b.total += rec - cout; S.save(); if (o && ok >= 3) reussi('bou-jour', body); zone.append(h('p', null, `📈 Depuis l’ouverture : ${b.jours} journée(s), ${eur(b.total)} de bénéfice.`)); encore(zone, () => { body.replaceChildren(); journee(body, talk, b); }, '☀️ Nouvelle journée'); });
      return;
    }
    const [qui, ic] = clients[k++]; const art = k === 1 ? [PROD[0], PROD[1]] : shuffle(PROD).slice(0, ri(1, 3)); const tot = art.reduce((s, p) => s + b.prix[p[1]], 0);
    const billet = [500, 1000, 2000, 5000].find((x) => x >= tot) || 5000; const argent = qui === 'Hajar' ? 2000 : billet;
    const phrase = qui === 'Hajar' ? `« Bonjour Madame, je cherche un plumier rose et des surligneurs. J’ai 20 euros. »` : `« Bonjour ! Je voudrais ${art.map((p) => p[1]).join(' et ')}, s’il vous plaît. Je paie avec ${eur(argent)}. »`;
    zone.replaceChildren(h('p', { class: 'es-client' }, h('span', null, ic), h('b', null, qui + ' : '), phrase));
    if (argent < tot) { qcm(zone, talk, [{ q: `Le total fait ${eur(tot)}. ${qui} a ${eur(argent)}. Que fais-tu ?`, opts: [`Je dis qu’il manque ${eur(tot - argent)}`, 'Je rends la monnaie', 'Je donne un article gratuit'], why: `${eur(tot)} − ${eur(argent)} = ${eur(tot - argent)} manquants.` }], () => next()); return; }
    nombres(zone, talk, [{ q: `Combien ${qui} doit-il / doit-elle payer ?`, a: tot / 100, unit: '€', why: art.map((p) => eur(b.prix[p[1]])).join(' + ') + ' = ' + eur(tot) + '.' }, { q: `${qui} donne ${eur(argent)}. Combien rends-tu ?`, a: (argent - tot) / 100, unit: '€', why: `${eur(argent)} − ${eur(tot)} = ${eur(argent - tot)}.` }],
      (o) => { if (o >= 2) ok++; rec += tot; cout += art.reduce((s, p) => s + p[2], 0); Sfx.ok(); next(); });
  };
  next(); talk('Ta première cliente arrive… c’est Hajar !');
}

// =================== Soumaya institutrice ===================
const CLASSE = { maths: [
  ['Combien font huit fois sept ?', '56', [['Zakaria', '👦', 'Beaucoup !', 0], ['Hajar', '👧', 'Cinquante-six !', 1], ['Léo', '🧒', '54', 0]], '8 × 7 = 56 (on peut penser 8 × 7 = 7 × 8 = 56).'],
  ['Combien font 1 000 − 1 ?', '999', [['Inès', '👧🏽', '999', 1], ['Zakaria', '👦', '0', 0], ['Léo', '🧒', '9 999', 0]], 'On enlève une unité : 999.'],
  ['La moitié de 50 ?', '25', [['Hajar', '👧', '25', 1], ['Léo', '🧒', '20', 0], ['Zakaria', '👦', 'Un demi-ballon !', 0]], '50 ÷ 2 = 25.'],
  ['Combien de minutes dans 1 heure et quart ?', '75', [['Inès', '👧🏽', '75', 1], ['Léo', '🧒', '115', 0], ['Hajar', '👧', '60', 0]], '60 + 15 = 75 minutes.'],
  ['Quelle fraction est la plus grande : 1/2 ou 1/4 ?', '1/2', [['Zakaria', '👦', '1/4 parce que 4 est plus grand !', 0], ['Inès', '👧🏽', '1/2', 1], ['Léo', '🧒', 'Elles sont pareilles', 0]], 'Un gâteau coupé en 2 donne des parts plus grandes qu’en 4.'],
  ['Combien font 125 × 4 ?', '500', [['Léo', '🧒', '500', 1], ['Hajar', '👧', '480', 0], ['Zakaria', '👦', 'Mille millions', 0]], '125 × 4 = 500 (100 × 4 + 25 × 4).'],
  ['Combien de centimètres dans 2 mètres ?', '200', [['Hajar', '👧', '20', 0], ['Inès', '👧🏽', '200', 1], ['Zakaria', '👦', 'Deux grandes jambes', 0]], '1 m = 100 cm, donc 2 m = 200 cm.']],
francais: [
  ['Conjugue « finir » avec « nous » au présent.', 'nous finissons', [['Hajar', '👧', 'nous finons', 0], ['Inès', '👧🏽', 'nous finissons', 1], ['Zakaria', '👦', 'nous avons fini les bonbons', 0]], 'Finir (2e groupe) : nous finissons.'],
  ['Accorde : des robes (bleu)', 'bleues', [['Léo', '🧒', 'bleues', 1], ['Hajar', '👧', 'bleus', 0], ['Zakaria', '👦', 'bleu-bleu', 0]], 'Robes est féminin pluriel : bleues.'],
  ['Le pluriel de « un cheval » ?', 'des chevaux', [['Zakaria', '👦', 'des chevals', 0], ['Inès', '👧🏽', 'des chevaux', 1], ['Léo', '🧒', 'des cheveux', 0]], '-al devient -aux : des chevaux.'],
  ['Quel est le sujet dans « Le chat de Soumaya dort » ?', 'le chat de Soumaya', [['Hajar', '👧', 'le chat de Soumaya', 1], ['Léo', '🧒', 'dort', 0], ['Zakaria', '👦', 'Muezza !', 0]], 'Qui est-ce qui dort ? Le chat de Soumaya.'],
  ['Passé composé de « aller » avec « elle » ?', 'elle est allée', [['Inès', '👧🏽', 'elle a allé', 0], ['Léo', '🧒', 'elle est allée', 1], ['Zakaria', '👦', 'elle est partie au parc', 0]], 'Aller se conjugue avec être : elle est allée.'],
  ['Le contraire de « courageux » ?', 'peureux', [['Zakaria', '👦', 'pas courageux du tout', 0], ['Hajar', '👧', 'peureux', 1], ['Léo', '🧒', 'rapide', 0]], 'Courageux ↔ peureux.']],
eveil: [
  ['Quelle est la capitale de la Belgique ?', 'Bruxelles', [['Hajar', '👧', 'Bruxelles', 1], ['Zakaria', '👦', 'La maison de Papa', 0], ['Léo', '🧒', 'Anvers', 0]], 'Bruxelles est la capitale.'],
  ['À quelle température l’eau gèle-t-elle ?', '0 °C', [['Léo', '🧒', '100 °C', 0], ['Inès', '👧🏽', '0 °C', 1], ['Zakaria', '👦', 'Quand il fait froid !', 0]], 'L’eau gèle à 0 °C.'],
  ['Quel organe pompe le sang ?', 'le cœur', [['Zakaria', '👦', 'le ventre', 0], ['Hajar', '👧', 'le cœur', 1], ['Léo', '🧒', 'les poumons', 0]], 'Le cœur est une pompe.'],
  ['Combien de provinces compte la Belgique ?', '10', [['Inès', '👧🏽', '10', 1], ['Léo', '🧒', '3', 0], ['Zakaria', '👦', 'Cent !', 0]], '10 provinces (5 flamandes, 5 wallonnes).'],
  ['Les plantes fabriquent leur nourriture grâce à…', 'la lumière du soleil', [['Léo', '🧒', 'la lumière du soleil', 1], ['Zakaria', '👦', 'des frites', 0], ['Hajar', '👧', 'la nuit', 0]], 'La photosynthèse utilise la lumière.']],
neerlandais: [
  ['Comment dit-on « le cahier » ?', 'het schrift', [['Hajar', '👧', 'het schrift', 1], ['Zakaria', '👦', 'le cahier-uh', 0], ['Léo', '🧒', 'de boek', 0]], 'Het schrift.'],
  ['« Ik ben negen jaar » veut dire…', 'J’ai neuf ans', [['Inès', '👧🏽', 'J’ai neuf ans', 1], ['Zakaria', '👦', 'Je suis un nuage', 0], ['Léo', '🧒', 'Il est neuf heures', 0]], 'Ik ben negen jaar = j’ai neuf ans.'],
  ['Compte : twee, drie, …', 'vier', [['Léo', '🧒', 'vijf', 0], ['Hajar', '👧', 'vier', 1], ['Zakaria', '👦', 'quatre !', 0]], 'Twee, drie, vier.']] };
function institutrice(body, talk) {
  const zone = h('div'); body.append(h('p', { class: 'prompt' }, '👩‍🏫 Soumaya est l’institutrice ! Choisis la matière, pose la question, puis corrige tes élèves : touche ✔️ ou ✘ pour chacun.'), h('div', { class: 'es-chips' }, ...[['maths', '🔢 Maths'], ['francais', '📖 Français'], ['eveil', '🌍 Éveil'], ['neerlandais', '🌷 Néerlandais']].map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'es-mat-' + k, onclick: () => lecon(k) }, l))), zone);
  function lecon(mat) {
    const L = shuffle(CLASSE[mat]).slice(0, 4); let i = 0, bon = 0;
    const q = () => {
      if (i >= L.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `📋 Fin de la leçon : ${bon} / ${L.length} corrections parfaites !`)); if (bon >= 3) reussi('ins-' + mat, body); return; }
      const [ques, rep, el, why] = L[i++]; const marks = new Map();
      const cartes = el.map(([n, ic, r, ok]) => { const c = h('div', { class: 'es-eleve' }, h('span', { class: 'ic' }, ic), h('b', null, n), h('em', null, '« ' + r + ' »'));
        const by = h('button', { class: 'btn small', type: 'button' }, '✔️'), bn = h('button', { class: 'btn small', type: 'button' }, '✘');
        by.onclick = () => { marks.set(n, 1); by.classList.add('primary'); bn.classList.remove('primary'); }; bn.onclick = () => { marks.set(n, 0); bn.classList.add('primary'); by.classList.remove('primary'); };
        c.append(h('span', { class: 'mk' }, by, bn)); return c; });
      zone.replaceChildren(h('div', { class: 'es-tableau' }, ques), h('div', { class: 'es-eleves' }, ...cartes), h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'es-corriger', onclick: () => {
        if (marks.size < el.length) { talk('Corrige chaque élève !', false); return; }
        const g = el.every(([n, , , ok]) => marks.get(n) === ok); if (g) { bon++; Sfx.win(); burst(zone); }
        talk((g ? 'Parfait, maîtresse Soumaya ! ' : 'Attention à la correction. ') + `La bonne réponse : ${rep}. ${why}`, false); setTimeout(q, 3400); } }, '✅ Corriger')));
      dire(ques);
    };
    q();
  }
}
function tableau(body, talk) {
  const num0 = h('input', { type: 'number', min: 1, max: 12, value: 3, class: 'es-in' }), den = h('input', { type: 'number', min: 2, max: 12, value: 4, class: 'es-in' }); const out = h('div', { class: 'es-row center' });
  const draw = () => { const a = Math.max(0, Math.min(+num0.value || 0, 12)), b = Math.max(2, Math.min(+den.value || 2, 12)); const s = sv('svg', { viewBox: '-110 -110 220 220', width: 200 });
    for (let i = 0; i < b; i++) { const t0 = (i / b) * 2 * Math.PI - Math.PI / 2, t1 = ((i + 1) / b) * 2 * Math.PI - Math.PI / 2; s.append(sv('path', { d: `M0 0 L${100 * Math.cos(t0)} ${100 * Math.sin(t0)} A100 100 0 0 1 ${100 * Math.cos(t1)} ${100 * Math.sin(t1)} Z`, fill: i < a ? '#ff8fbf' : '#fff6e5', stroke: '#8a4b2a', 'stroke-width': 2 })); }
    out.replaceChildren(s, h('div', null, h('b', { class: 'es-frac' }, `${a}/${b}`), h('p', null, a > b ? 'Plus qu’un gâteau entier !' : a === b ? 'Le gâteau entier !' : `${a} part${a > 1 ? 's' : ''} sur ${b}.`), h('p', { class: 'muted' }, b % 2 === 0 && a % 2 === 0 && a ? `= ${a / 2}/${b / 2} (fraction égale)` : ''))); };
  num0.oninput = draw; den.oninput = draw;
  body.append(h('p', { class: 'prompt' }, '🪄 Le tableau noir magique : écris une fraction… et un gâteau apparaît !'), h('div', { class: 'es-row' }, num0, h('b', null, '/'), den), out);
  draw(); const host = h('div'); body.append(host);
  qcm(host, talk, shuffle([{ q: 'Quelle fraction est égale à 1/2 ?', opts: ['2/4', '1/3', '2/3'], why: '2/4 = 1/2.' }, { q: 'Dans 3/8, combien de parts a-t-on coupées ?', opts: ['8', '3', '11'], why: 'Le dénominateur (8) indique en combien de parts on coupe.' }, { q: 'Quelle fraction est la plus petite ?', opts: ['1/10', '1/5', '1/2'], why: 'Plus on coupe de parts, plus elles sont petites.' }, { q: '4/4, c’est…', opts: ['un entier', 'la moitié', 'rien'], why: '4 parts sur 4 = le gâteau entier.' }]), (o) => { if (o >= 3) reussi('ins-tableau', body); });
}
const ERREURS = [
  { copie: '7 × 6 = 48', opts: ['7 × 6 = 42', '7 × 6 = 49', '7 × 6 = 36'], why: '7 × 6 = 42.' },
  { copie: 'Mes sœurs sont gentils.', opts: ['Mes sœurs sont gentilles.', 'Mes sœur sont gentils.', 'Mes sœurs est gentilles.'], why: 'Sœurs est féminin pluriel : gentilles.' },
  { copie: 'Ma règle mesure 30 km.', opts: ['Ma règle mesure 30 cm.', 'Ma règle mesure 30 kg.', 'Ma règle mesure 30 l.'], why: 'Une règle mesure 30 cm.' },
  { copie: 'Ik ben tien jaar oud en ik woon in Brussel. (Soumaya a 9 ans)', opts: ['Ik ben negen jaar oud…', 'Ik ben tien jaren…', 'Ik bent negen…'], why: '9 = negen.' },
  { copie: 'Sur la carte, la mer du Nord est au sud de la Belgique.', opts: ['La mer du Nord est au nord-ouest de la Belgique.', 'Elle est à l’est.', 'Elle est au centre.'], why: 'La côte belge est au nord-ouest.' },
  { copie: 'L’horloge indique 7 h 30 : la grande aiguille est sur le 3.', opts: ['Pour 7 h 30, la grande aiguille est sur le 6.', 'Elle est sur le 12.', 'Elle est sur le 7.'], why: '30 minutes = la moitié du cadran : le 6.' },
  { copie: '350 + 250 = 500', opts: ['350 + 250 = 600', '350 + 250 = 550', '350 + 250 = 650'], why: '300 + 200 = 500, et 50 + 50 = 100 : 600.' },
  { copie: 'Hier, nous mangerons des crêpes.', opts: ['Hier, nous avons mangé des crêpes.', 'Hier, nous mangeons…', 'Hier, nous mangerez…'], why: '« Hier » demande un temps du passé.' },
];
function erreurs(body, talk) {
  const L = shuffle(ERREURS).slice(0, 6); let lum = 0; const labo = h('div', { class: 'es-labo' }, ...L.map(() => h('i', { class: 'lamp' }))); const host = h('div');
  body.append(h('p', { class: 'prompt' }, '🔍 Le laboratoire des erreurs : tu es détective pédagogique ! Chaque erreur corrigée rallume une lampe.'), labo, host);
  qcm(host, talk, L.map((x) => ({ q: `La copie dit : « ${x.copie} ». Quelle est la bonne correction ?`, opts: x.opts, why: x.why })), (o) => { lum = o; [...labo.children].forEach((l, i) => l.classList.toggle('on', i < lum)); if (o >= 5) reussi('labo-erreurs', body); encore(body, () => { body.replaceChildren(); erreurs(body, talk); }); });
  const obs = new MutationObserver(() => { const r = host.querySelectorAll('.choice.right').length; [...labo.children].forEach((l, i) => l.classList.toggle('on', i < r + lum)); }); obs.observe(host, { subtree: true, attributes: true, attributeFilter: ['class'] });
}
function ecole(tab) { panneau('🎓 L’école extraordinaire', [['prof', '👩‍🏫 Soumaya institutrice', institutrice], ['tableau', '🪄 Le tableau magique', tableau], ['erreurs', '🔍 Le labo des erreurs', erreurs]], { first: tab, sous: 'Enseigner, c’est apprendre deux fois !' }); }

// =================== Une journée avec Papa aux urgences ===================
const METIERS = [{ q: 'Qui soigne les patients dans l’ambulance, avant l’hôpital ?', opts: ['les ambulanciers et l’équipe du SMUR', 'le boulanger', 'le facteur'], why: 'Les ambulanciers (et le médecin du SMUR) soignent sur place.' }, { q: 'Qui prend les radiographies ?', opts: ['le technologue en imagerie', 'le cuisinier', 'le jardinier'], why: 'Le technologue fait les images, le radiologue les lit.' },
  { q: 'L’infirmière ou l’infirmier…', opts: ['soigne, surveille et rassure les patients', 'conduit les trains', 'répare les voitures'], why: 'Les infirmiers sont au cœur des soins.' }, { q: 'Le médecin urgentiste, comme Papa…', opts: ['soigne les urgences, jour et nuit', 'construit des maisons', 'vend des chaussures'], why: 'Les urgences sont ouvertes 24 heures sur 24.' },
  { q: 'Le kinésithérapeute aide à…', opts: ['bien bouger et respirer', 'faire la cuisine', 'écrire des livres'], why: 'Le kiné fait travailler les muscles et la respiration.' }, { q: 'Quel numéro appelle-t-on en Belgique pour une urgence ?', opts: ['112', '911', '007'], why: 'En Belgique et en Europe : le 112.' }];
function badge(body, talk) {
  body.append(h('div', { class: 'es-badge' }, h('span', null, '🩺'), h('b', null, 'SOUMAYA'), h('small', null, 'Petite exploratrice des sciences médicales'), h('em', null, 'Service des urgences · avec Papa')),
    h('p', { class: 'prompt' }, 'Papa te remet ton badge. Découvre les métiers de l’hôpital !'));
  const host = h('div'); body.append(host); qcm(host, talk, shuffle(METIERS).slice(0, 5), (o) => { if (o >= 4) reussi('urg-metiers', body); });
  talk('Papa te remet ton badge : petite exploratrice des sciences médicales !');
}
const ORG = [['coeur', 'Le cœur', 'Il bat environ 90 fois par minute chez un enfant : on le voit bouger !', 50, 38], ['foie', 'Le foie', 'Le plus gros organe dans le ventre, à droite (à gauche sur l’écran).', 40, 52], ['diaph', 'Le diaphragme', 'Ce muscle monte et descend quand on respire.', 58, 46],
  ['reins', 'Les reins', 'Deux haricots qui filtrent le sang et fabriquent l’urine.', 62, 58], ['vessie', 'La vessie', 'Le réservoir de l’urine, en bas du ventre.', 50, 76]];
function echo(body, talk) {
  const vus = new Set(); const ecran = h('div', { class: 'es-echo' }, h('p', null, 'Déplace la sonde : touche une zone du mannequin.'));
  const s = sv('svg', { viewBox: '0 0 100 100', class: 'es-mannequin' }); s.append(sv('ellipse', { cx: 50, cy: 14, rx: 9, ry: 10, fill: '#f6d2b8' }), sv('rect', { x: 32, y: 24, width: 36, height: 60, rx: 14, fill: '#f6d2b8' }));
  ORG.forEach(([k, n, t, x, y]) => { const c = sv('circle', { cx: x, cy: y, r: 6, fill: 'rgba(43,179,177,.35)', stroke: '#2bb3b1', class: 'es-zone', 'data-k': k }); c.addEventListener('click', () => { vus.add(k); c.setAttribute('fill', 'rgba(255,90,165,.5)'); Sfx.tap();
    ecran.replaceChildren(h('div', { class: 'es-ondes' }, h('i'), h('i'), h('i')), h('b', null, n), h('p', null, t)); talk(n + '. ' + t, false);
    if (vus.size === ORG.length) { const host = h('div'); ecran.append(host); qcm(host, talk, [{ q: '« Papa, comment tu fais pour voir à travers le ventre ? » — L’échographe envoie…', opts: ['des ultrasons qui reviennent en écho', 'des rayons de lumière', 'de l’eau chaude'], why: 'Comme la chauve-souris ou le dauphin : un son trop aigu pour nos oreilles rebondit sur les organes, et l’écho dessine l’image.' }, { q: 'Quel animal utilise aussi l’écho pour « voir » ?', opts: ['la chauve-souris', 'la vache', 'le poisson rouge'], why: 'La chauve-souris se repère grâce à l’écho de ses cris.' }], (o) => { if (o >= 1) reussi('urg-echo', body); }); } }); s.append(c); });
  body.append(h('p', { class: 'prompt' }, '🖥️ La salle d’échographie : Papa te montre l’appareil. Explore les 5 organes avec la sonde.'), h('div', { class: 'es-row center' }, s, ecran));
}
const OS = [['le crâne', 50, 10], ['la clavicule', 38, 22], ['les côtes', 50, 32], ['l’humérus', 26, 34], ['la colonne vertébrale', 50, 46], ['le bassin', 50, 58], ['le fémur', 42, 72], ['le tibia', 42, 88]];
function radio(body, talk) {
  const s = sv('svg', { viewBox: '0 0 100 100', class: 'es-radio' }); s.append(sv('rect', { width: 100, height: 100, fill: '#0b1d2e' }));
  const sk = [['circle', { cx: 50, cy: 10, r: 7 }], ['line', { x1: 50, y1: 18, x2: 50, y2: 56 }], ['line', { x1: 34, y1: 22, x2: 66, y2: 22 }], ['line', { x1: 34, y1: 22, x2: 24, y2: 48 }], ['line', { x1: 66, y1: 22, x2: 76, y2: 48 }], ['ellipse', { cx: 50, cy: 32, rx: 12, ry: 8 }], ['ellipse', { cx: 50, cy: 58, rx: 12, ry: 5 }], ['line', { x1: 44, y1: 62, x2: 42, y2: 80 }], ['line', { x1: 56, y1: 62, x2: 58, y2: 80 }], ['line', { x1: 42, y1: 80, x2: 42, y2: 96 }], ['line', { x1: 58, y1: 80, x2: 58, y2: 96 }]];
  sk.forEach(([t, a]) => s.append(sv(t, { ...a, stroke: '#dfeaf5', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' })));
  const L = shuffle(OS).slice(0, 6); const mark = sv('circle', { r: 4, fill: 'none', stroke: '#ff5aa5', 'stroke-width': 2 }); s.append(mark); const host = h('div');
  body.append(h('p', { class: 'prompt' }, '🩻 La salle des radiographies : reconstitue le squelette en nommant chaque os entouré en rose.'), h('div', { class: 'es-row center' }, s), host);
  let i = 0; const L2 = L.map(([n, x, y]) => ({ q: 'Quel est cet os ?', opts: [n, ...shuffle(OS.filter((o) => o[0] !== n)).slice(0, 2).map((o) => o[0])], why: `C’est ${n}.`, _x: x, _y: y }));
  const show = () => { if (L2[i]) { mark.setAttribute('cx', L2[i]._x); mark.setAttribute('cy', L2[i]._y); } };
  const obs = new MutationObserver(() => { const n = host.querySelector('.be-score'); const m = n && /^(\d+)\//.exec(n.textContent); if (m) { i = +m[1] - 1; show(); } }); obs.observe(host, { subtree: true, childList: true, characterData: true });
  show(); qcm(host, talk, L2, (o) => { obs.disconnect(); host.append(h('div', { class: 'es-muezza-radio' }, h('span', null, '🐱🩻'), h('p', null, 'Une radiographie mystérieuse apparaît… avec des moustaches, une longue queue et quatre pattes. C’est celle de Muezza !'))); if (o >= 5) reussi('urg-radio', body); });
}
const DOUDOUS = [['Lapinou, le lapin de Hajar', '🐰', 'l’oreille', 385], ['Nounours, l’ours de Zakaria', '🧸', 'la patte', 372], ['Coco, le chat en peluche', '🐱', 'le ventre', 379]];
function peluches(body, talk) {
  let k = 0; const zone = h('div'); body.append(h('p', { class: 'prompt' }, '🧸 L’hôpital des peluches : Hajar et Zakaria arrivent avec leurs doudous. Accueille-les, remplis leur fiche et rassure-les.'), zone);
  const next = () => {
    if (k >= DOUDOUS.length) { zone.replaceChildren(h('div', { class: 'es-diplome' }, h('b', null, '🎓 DIPLÔME'), h('p', null, 'de petite scientifique'), h('p', null, 'décerné à SOUMAYA'), h('small', null, 'pour son écoute, son calme et sa précision — signé : Papa, médecin urgentiste')), h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => window.print() }, '🖨️ Imprimer le diplôme'))); reussi('urg-peluches', body); talk('Bravo ma chérie ! Voici ton diplôme de petite scientifique.'); return; }
    const [n, ic, mal, t10] = DOUDOUS[k++]; const host = h('div');
    zone.replaceChildren(h('p', { class: 'es-client' }, h('span', null, ic), h('b', null, n)), host);
    qcm(host, talk, [{ q: `Que dis-tu d’abord pour rassurer ${n.split(',')[0]} ?`, opts: ['« Bonjour, je m’appelle Soumaya, je vais bien m’occuper de toi. »', '« Dépêche-toi, j’ai d’autres patients ! »', '« Oh là là, c’est très grave ! »'], why: 'On se présente, on parle doucement, on explique.' },
      { q: `Où a-t-il mal ? (Hajar te dit : « à ${mal} »). Que notes-tu sur la fiche ?`, opts: [mal, 'nulle part', 'partout'], why: 'On écrit exactement ce que dit le patient.' },
      { q: `Le thermomètre indique ${num((t10 / 10).toFixed(1))} °C. C’est…`, opts: t10 >= 380 ? ['de la fièvre', 'normal', 'très froid'] : ['normal', 'de la fièvre', 'très froid'], why: 'Entre 36,5 et 37,5 °C c’est normal ; à partir de 38 °C, c’est de la fièvre.' }], () => { Sfx.ok(); next(); });
  };
  next();
}
function urgences(tab) { panneau('🏥 Une journée avec Papa aux urgences', [['badge', '🪪 Mon badge et les métiers', badge], ['echo', '🖥️ L’échographie', echo], ['radio', '🩻 Les radiographies', radio], ['peluches', '🧸 L’hôpital des peluches', peluches]], { first: tab, sous: 'Une journée rassurante pour découvrir le métier de Papa.' }); }

// =================== L'agence secrète S9 ===================
const AFFAIRES = [{ titre: 'L’affaire du carnet disparu', lieu: 'la bibliothèque', ferme: '14 h', t: [['Madame Léa, la bibliothécaire', '« J’ai fermé la bibliothèque à 14 h pile, puis je suis partie déjeuner. »'], ['Léo', '« J’ai vu le carnet de Soumaya sur la table de la bibliothèque à 14 h 30 ! »'], ['Hajar', '« À 13 h 45, Soumaya lisait à la bibliothèque, son carnet à côté d’elle. »'], ['Zakaria', '« Muezza dormait sur un carnet turquoise dans le salon à 15 h. »'], ['Papa', '« Muezza adore emporter les objets doux dans son panier. »']], q: [['Qui ne peut pas dire la vérité (ou se trompe) ?', 'Léo', ['Madame Léa', 'Hajar'], 'À 14 h 30, la bibliothèque était fermée depuis 14 h : Léo ne pouvait pas y être.'], ['À quelle heure la bibliothèque a-t-elle fermé ?', '14 h', ['14 h 30', '13 h 45'], 'Madame Léa l’a fermée à 14 h.'], ['Où est sans doute le carnet ?', 'dans le panier de Muezza', ['à la bibliothèque', 'à l’école'], 'Zakaria l’a vu sous Muezza, et Papa dit que Muezza emporte les objets doux.']],
  ordre: [['13 h 45', 'Soumaya lit avec son carnet'], ['14 h', 'La bibliothèque ferme'], ['15 h', 'Muezza dort sur le carnet']] }];
function affaire(body, talk) {
  const A = AFFAIRES[0]; const host = h('div');
  body.append(h('h3', null, '🕵️ Agent S9 — ' + A.titre), h('p', null, 'Le carnet de Soumaya a disparu ! Lis les cinq témoignages et compare les horaires.'), h('div', { class: 'es-temoins' }, ...A.t.map(([n, t]) => h('div', { class: 'es-temoin' }, h('b', null, n), h('p', null, t)))), host);
  qcm(host, talk, A.q.map(([q, a, f, w]) => ({ q, opts: [a, ...f], why: w })), (o) => {
    ordre(host, talk, '⏱️ Remets les événements dans l’ordre chronologique :', A.ordre.map(([hh, t], k) => ({ k, txt: `${hh} — ${t}` })), (err) => { if (o >= 2 && err <= 1) { reussi('s9-carnet', body); host.append(h('p', { class: 'prompt' }, '🐾 Affaire résolue ! Le carnet était dans le panier de Muezza, ton assistante.')); } });
  });
  talk('Agent S9, une nouvelle affaire : le carnet a disparu. Lis bien chaque témoignage.');
}
const PORTES = [['🔢 Calcul mental', '25 × 4 = ?', '100', ['80', '125']], ['📐 Géométrie', 'Combien d’angles droits a un rectangle ?', '4', ['2', '0']], ['🔤 Conjugaison', 'Futur de « être » avec « nous » ?', 'nous serons', ['nous étions', 'nous sommes']], ['🌷 Néerlandais', '« de deur » veut dire…', 'la porte', ['la fenêtre', 'le toit']],
  ['📖 Lecture', '« Le manoir était si sombre qu’on n’y voyait goutte. » Il y faisait…', 'très noir', ['très chaud', 'très humide']], ['🍰 Fractions', 'Le quart de 20 ?', '5', ['4', '10']], ['📏 Grandeurs', '1 kg = ?', '1 000 g', ['100 g', '10 g']], ['🔬 Sciences', 'L’eau bout à…', '100 °C', ['50 °C', '0 °C']],
  ['🏛️ Histoire', 'Qui construisait les châteaux forts au Moyen Âge ?', 'les seigneurs', ['les astronautes', 'les Égyptiens']], ['🌍 Géographie', 'Quel fleuve traverse Liège et Namur ?', 'la Meuse', ['la Seine', 'le Nil']], ['🧩 Logique', '2, 4, 8, 16… ?', '32', ['20', '24']], ['👑 Grande énigme', 'Je suis un nombre : la moitié de 30, moins 5, multipliée par 10. Qui suis-je ?', '100', ['150', '50']]];
function manoir(body, talk) {
  const e = ES(); const ouv = e.portes || (e.portes = []); const grid = h('div', { class: 'es-portes' }); const host = h('div');
  const draw = () => grid.replaceChildren(...PORTES.map(([m], i) => h('button', { class: 'es-porte' + (ouv.includes(i) ? ' on' : ''), type: 'button', disabled: !ouv.includes(i) && i !== ouv.length, onclick: () => porte(i) }, h('b', null, i + 1), h('small', null, ouv.includes(i) ? m : i === ouv.length ? 'à ouvrir' : '🔒'))));
  function porte(i) { const [m, q, a, f] = PORTES[i]; host.replaceChildren(); qcm(host, talk, [{ q: `Porte ${i + 1} — ${m} : ${q}`, opts: [a, ...f], why: `Réponse : ${a}.` }], (o) => { if (o && !ouv.includes(i)) { ouv.push(i); S.save(); Sfx.win(); burst(grid); } draw(); if (ouv.length === 12) { host.append(h('p', { class: 'prompt' }, '🗝️ La douzième porte s’ouvre : une pièce secrète rien qu’à toi !')); reussi('s9-manoir', body); } }); }
  body.append(h('p', { class: 'prompt' }, `🏰 Le manoir aux douze portes : chaque porte s’ouvre avec une compétence différente (${ouv.length}/12).`), grid, host); draw();
}
function agence(tab) { panneau('🕵️ L’agence secrète S9', [['carnet', '📓 Le carnet disparu', affaire], ['manoir', '🏰 Le manoir aux 12 portes', manoir]], { first: tab, sous: 'Nom de code : Agent S9. Assistante : Muezza.' }); }

// =================== La capsule temporelle et le livre de mes 9 ans ===================
const PASSIONS = ['la gymnastique', 'le ski', 'les fournitures', 'la mode', 'la lecture', 'les voyages', 'la danse', 'les sciences', 'le néerlandais', 'cuisiner'];
function capsule(body, talk) {
  const e = ES(); const c = e.capsule || (e.capsule = {});
  if (c.scelle) {
    const d = new Date(c.ouvre); const auj = new Date(); const ok = auj >= d;
    body.append(h('div', { class: 'es-capsule' }, h('span', null, '⏳📦'), h('b', null, ok ? 'La capsule peut être ouverte !' : `Capsule scellée jusqu’au ${d.toLocaleDateString('fr-BE')}`), h('small', null, `Scellée le ${new Date(c.scelle).toLocaleDateString('fr-BE')}`)));
    if (ok) { body.append(h('div', { class: 'es-lettre' }, h('h3', null, '✉️ Ma lettre'), h('p', null, c.lettre), h('p', null, '💗 Mes passions : ' + (c.passions || []).join(', ')), h('p', null, '🌟 Mes rêves : ' + (c.reves || '')), c.papa ? h('p', null, '👨 Message de Papa : ' + c.papa) : '', c.photo ? h('img', { src: c.photo, alt: '', class: 'es-capphoto' }) : '')); return; }
    const a = ri(12, 19), b = ri(6, 9); const rep = h('input', { type: 'number', class: 'es-in', 'aria-label': 'Calcul de Papa' });
    body.append(h('details', null, h('summary', null, '👨 Espace de Papa'), h('p', null, `Pour ouvrir la capsule plus tôt, Papa calcule ${a} × ${b} :`), rep, h('button', { class: 'btn small', type: 'button', onclick: () => { if (+rep.value === a * b) { c.ouvre = Date.now() - 1000; S.save(); body.replaceChildren(); capsule(body, talk); } else talk('Ce n’est pas le bon calcul.', false); } }, 'Ouvrir'),
      h('p', null, 'Ou ajouter ton message dans la capsule :'), (() => { const t = h('textarea', { rows: 3, class: 'es-in wide', placeholder: 'Le message de Papa…' }); t.value = c.papa || ''; t.onchange = () => { c.papa = t.value.trim(); S.save(); }; return t; })()));
    return;
  }
  const lettre = h('textarea', { rows: 5, maxlength: 1500, class: 'es-in wide', placeholder: 'Chère Soumaya de 12 ans, aujourd’hui j’ai 9 ans et…' }); lettre.value = c.lettre || '';
  const pas = new Set(c.passions || []); const chips = h('div', { class: 'es-chips' }, ...PASSIONS.map((p) => { const x = h('button', { class: 'btn small' + (pas.has(p) ? ' primary' : ''), type: 'button' }, p); x.onclick = () => { pas.has(p) ? pas.delete(p) : pas.add(p); x.classList.toggle('primary'); }; return x; }));
  const reves = h('input', { type: 'text', maxlength: 200, class: 'es-in wide', placeholder: 'Mes rêves (métier, voyage, défi…)' }); reves.value = c.reves || '';
  const photo = h('input', { type: 'file', accept: 'image/*', class: 'es-in' }); let ph = c.photo || '';
  photo.onchange = () => { const f = photo.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 480 / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ph = cv.toDataURL('image/jpeg', 0.7); talk('Photo ajoutée à la capsule.', false); }; im.src = r.result; }; r.readAsDataURL(f); };
  const ans = h('select', { class: 'es-in' }, ...[1, 2, 3, 4].map((n) => h('option', { value: n }, `dans ${n} an${n > 1 ? 's' : ''}`))); ans.value = '3';
  body.append(h('p', { class: 'prompt' }, '⏳ La capsule temporelle : prépare une boîte que tu ouvriras plus tard (à 12 ans).'), h('p', null, '✉️ Une lettre à ton « futur toi » :'), lettre, h('p', null, '💗 Tes passions :'), chips, reves, h('p', null, '📷 Une photo (facultatif) :'), photo,
    h('div', { class: 'es-row' }, h('small', null, 'Ouvrir la capsule :'), ans),
    h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => { Object.assign(c, { lettre: lettre.value, passions: [...pas], reves: reves.value, photo: ph }); S.save(); talk('Brouillon enregistré.', false); } }, '💾 Enregistrer le brouillon'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => { if (lettre.value.trim().length < 30) { talk('Écris une vraie lettre (quelques phrases) avant de sceller la capsule.', false); return; } Object.assign(c, { lettre: lettre.value.trim(), passions: [...pas], reves: reves.value.trim(), photo: ph, scelle: Date.now(), ouvre: Date.now() + (+ans.value) * 365 * 86400000 }); S.save(); reussi('cap-scelle', body); body.replaceChildren(); capsule(body, talk); } }, '🔒 Sceller la capsule')));
  talk('Écris une lettre à la Soumaya de douze ans. Papa pourra ajouter un message.');
}
function livre(body) {
  const st = S.get(); const e = ES(); const stars = S.totalStars() + (st.bonusStars || 0);
  const niv = (S.SUBJECTS || []).map((s) => `${{ francais: 'Français', maths: 'Maths', eveil: 'Éveil' }[s] || s} : niveau ${S.currentLevel(s)}`).join(' · ');
  const pages = [['🌟 Mes progrès', [`${stars} étoiles gagnées`, niv, `${Object.keys(e.ok).length} missions des Escales réussies`]], ['✈️ Mes voyages', e.tampons.length ? e.tampons.map((t) => '🛂 ' + t) : ['Aucun voyage pour l’instant']], ['👟 Ma collection S by Soumaya', e.collection.length ? e.collection.map((c) => '👟 ' + (c.nom || 'Sans nom')) : ['À créer dans le Sneaker Lab']],
    ['✍️ Mes créations', e.creations.length ? e.creations.slice(0, 8).map((c) => (c.nom ? c.nom + ' — ' : '') + c.s) : ['Mes publicités et descriptions apparaîtront ici']], ['🗂️ Mes fiches', e.fiches.length ? e.fiches.slice(0, 10).map((f) => `${f.m} : ${f.t}`) : ['Mes fiches de révision']], ['✨ Mes fournitures magiques', e.fourn.length ? e.fourn : ['À gagner dans les Escales']], ['🏪 Ma boutique', e.boutique ? [`${e.boutique.logo} ${e.boutique.nom}`, `${e.boutique.jours} journée(s) · ${eur(e.boutique.total)} de bénéfice`] : ['Pas encore ouverte']]];
  const book = h('div', { class: 'es-livre' }, h('h2', null, 'Soumaya, l’année de mes 9 ans'), ...pages.map(([t, L]) => h('section', null, h('h3', null, t), h('ul', null, ...L.map((x) => h('li', null, x))))));
  body.append(book, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const w = window.open('', '_blank'); if (!w) return; w.document.write(`<!doctype html><meta charset="utf-8"><title>Soumaya, l’année de mes 9 ans</title><style>body{font-family:Georgia,serif;margin:30px;color:#2d1d40}h2{text-align:center;color:#c2185b}section{page-break-inside:avoid;margin:18px 0;border-left:6px solid #2bb3b1;padding-left:12px}</style>${book.innerHTML}`); w.document.close(); setTimeout(() => w.print(), 300); } }, '🖨️ Imprimer mon livre')));
}
function souvenirs(tab) { panneau('💫 La salle des mille souvenirs', [['livre', '📖 Le livre de mes 9 ans', livre], ['capsule', '⏳ La capsule temporelle', capsule]], { first: tab, sous: 'Tes aventures, tes progrès et tes rêves.' }); }

// =================== Petits plus : chambre panoramique, studio ===================
function journeeOrga(body, talk) {
  const L = [['🛏️ Réveil', 7 * 60], ['🥣 Petit-déjeuner', 7 * 60 + 15], ['🏫 École', 8 * 60 + 20], ['🍽️ Dîner', 12 * 60 + 5], ['🤸 Gym', 16 * 60 + 30], ['📚 Devoirs', 18 * 60], ['🌙 Dodo', 20 * 60 + 30]];
  body.append(h('p', { class: 'prompt' }, '⏰ Le réveil : organise ta journée.'), h('table', { class: 'es-tab' }, ...L.map(([a, m]) => h('tr', null, h('td', null, a), h('td', null, hm(m))))));
  nombres(body, talk, [{ q: 'Combien de temps entre le réveil et le départ à l’école ?', a: 80, unit: 'min', why: 'De 7 h 00 à 8 h 20 : 1 h 20 = 80 min.' }, { q: 'La gym dure 1 h 15. À quelle heure finit-elle ?', a: '17 h 45', why: '16 h 30 + 1 h 15 = 17 h 45.' }, { q: 'Combien d’heures dors-tu entre 20 h 30 et 7 h 00 ? (écris par exemple 10 h 30)', a: '10 h 30', why: 'De 20 h 30 à minuit : 3 h 30, puis 7 h : 10 h 30.' }], (o) => { if (o >= 2) reussi('ch-journee', body); });
}
function etoile(body, talk) { body.append(h('div', { class: 'es-nuit' }, h('i', { class: 'filante' }), h('p', null, 'Tu ouvres la fenêtre la nuit… une étoile filante tombe dans ton jardin ! ✨'), h('p', null, 'Fais un vœu, Soumaya. 💫'))); talk('Une étoile filante tombe dans ton jardin ! Fais un vœu.'); const e = ES(); if (!e.etoile) { e.etoile = 1; S.save(); reussi('ch-etoile', body); } }
function cle(body, talk) { const e = ES(); body.append(h('p', { class: 'prompt' }, e.cle ? '🗝️ Tu as déjà la clé de Muezza : elle ouvre la trappe sous le tapis (l’agence S9) !' : '🐾 Sous le coussin de Muezza… une petite clé dorée ! Elle ouvre la trappe cachée sous le tapis.')); if (!e.cle) { e.cle = 1; S.save(); reussi('ch-cle', body); } talk('Une clé dorée sous le coussin de Muezza !'); }
function chambre(tab) { panneau('🌙 La chambre panoramique', [['journee', '⏰ Ma journée', journeeOrga], ['etoile', '🌠 La fenêtre de nuit', etoile], ['cle', '🗝️ Le coussin de Muezza', cle]], { first: tab }); }
function magazine(body, talk) {
  const e = ES(); const f = (p) => h('input', { type: 'text', maxlength: 80, class: 'es-in wide', placeholder: p }); const t = f('Titre de la une (ex. : Soumaya au sommet des Alpes !)'), s = f('Article scientifique : le sujet'), m = f('Page mode : la tenue du mois'), d = f('Destination vacances'), j = f('Jeu ou énigme');
  const out = h('div');
  body.append(h('p', { class: 'prompt' }, '📰 La rédaction du magazine Soumaya : prépare ta une et ton sommaire.'), t, s, m, d, j, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { if (t.value.trim().length < 5) { talk('Écris au moins le titre de la une.', false); return; }
    out.replaceChildren(h('div', { class: 'es-mag' }, h('small', null, 'MAGAZINE SOUMAYA · n° ' + (e.creations.filter((c) => c.t === 'mag').length + 1)), h('h2', null, t.value.trim()), h('ul', null, ...[['🔬', s], ['👗', m], ['✈️', d], ['🧩', j]].filter(([, x]) => x.value.trim()).map(([i, x]) => h('li', null, i + ' ' + x.value.trim())))));
    e.creations.unshift({ t: 'mag', nom: 'Magazine : ' + t.value.trim(), s: [s, m, d, j].map((x) => x.value.trim()).filter(Boolean).join(' · '), at: Date.now() }); S.save(); reussi('st-mag', body); } }, '🗞️ Créer ma une'), h('button', { class: 'btn small', type: 'button', onclick: () => window.print() }, '🖨️ Imprimer')), out);
}
function studio(tab) { panneau('🎬 La cité des créateurs', [['mag', '📰 Mon magazine', magazine]], { first: tab, sous: 'Le journal télévisé, le podcast et le magazine de Soumaya.' }); }

export function open(p) {
  const [lieu, tab] = p.split('-');
  ({ boutique: (t) => panneau('🛍️ Ma boutique', [['b', '🛍️ Ma boutique', boutique]], { first: t }), ecole, urgences, agence, souvenirs, chambre, studio }[lieu] || souvenirs)(tab);
}
