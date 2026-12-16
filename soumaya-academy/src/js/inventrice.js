// L'Atelier des merveilles, version « jeune inventrice de génie » : la mission Lumia, le phare des aurores,
// le laboratoire de physique (8 expériences + la machine à réactions en chaîne), la grande porte aux quatre symboles,
// les 12 cachettes, le défi bilingue, la capsule de Papa, le carnet d'inventrice et le diplôme imprimable.
import { asset } from './asset.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, nombres } from './escales_kit.js';

const VX = (f) => asset('assets/voice/atelier/' + f);
const IV = () => { const b = S.get(); const v = b.inv || (b.inv = {}); v.labo = v.labo || []; v.salles = v.salles || []; v.cache = v.cache || []; v.carnet = v.carnet || []; v.phare = v.phare || []; v.nl = v.nl || []; return v; };
const save = () => S.save();
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
let son = null;
const joue = (f) => { try { if (son) Voice.fadeOutEl(son); son = Voice.playUrl(VX(f)); } catch (e) { /* */ } };
const video = (f) => h('video', { class: 'mr-video', src: asset('assets/cine/' + f), controls: true, playsinline: true, autoplay: true });
const PANEL = 'pa-panel md-panel iv-panel';
const nomLumia = () => IV().lumia || 'Lumia';

// ---------- 1. La mission Lumia ----------
function lumia(body, talk) {
  const v = IV();
  body.append(h('div', { class: 'mr-inscription' }, '« Soumaya, il existe une machine capable de redonner leurs couleurs aux étoiles. Mais personne n’a encore réussi à l’assembler… »'));
  if (v.lumiaOk) { body.append(video('at_lumia_vie.webm'), h('p', { class: 'mr-frag-ok' }, `✨ ${nomLumia()} vole autour de toi et de Muezza !`)); renomme(body, talk); return; }
  body.append(h('p', null, 'Voici les plans d’une petite raie volante mécanique. Pour l’assembler, réponds à chaque étape de construction.'));
  const z = h('div'); body.append(z);
  nombres(z, talk, [
    { q: '🪽 Les ailes : chaque aile mesure 35 cm. Quelle est leur longueur totale ?', a: 70, unit: 'cm', why: '35 + 35 = 70 cm.' },
    { q: '⚙️ Les engrenages : il faut 6 roues de 8 dents. Combien de dents en tout ?', a: 48, unit: 'dents', why: '6 × 8 = 48.' },
    { q: '🧪 Le réservoir contient 1 L. Combien de flacons de 25 cl faut-il pour le remplir ?', a: 4, unit: 'flacons', why: '1 L = 100 cl et 100 : 25 = 4.' },
    { q: '🔋 La batterie fonctionne 1 h 30. Combien de minutes ?', a: 90, unit: 'min', why: '60 + 30 = 90 minutes.' },
    { q: '💎 Deux cristaux pèsent chacun 250 g. Quelle masse totale ?', a: 500, unit: 'g', why: '250 + 250 = 500 g.' },
    { q: '⭐ Une aile possède 12 étoiles. Combien d’étoiles pour deux ailes identiques ?', a: 24, unit: 'étoiles', why: '2 × 12 = 24.' },
  ], (ok) => {
    if (ok < 4) { z.append(h('p', { class: 'prompt' }, 'Presque ! Recommence pour assembler toutes les pièces.')); return; }
    v.lumiaOk = true; save(); Sfx.win(); burst(body); reussi('inv-lumia', body);
    z.replaceChildren(h('p', { class: 'mr-frag-ok' }, '🌟 Tu insères l’étoile rose dans le mécanisme…'), video('at_lumia_vie.webm'));
    renomme(body, talk);
  });
}
function renomme(body, talk) {
  const v = IV(); const inp = h('input', { class: 'es-in', type: 'text', value: v.lumia || 'Lumia', maxlength: 20, 'data-testid': 'iv-nom' });
  body.append(h('div', { class: 'es-row' }, h('span', null, '🐟 Le prénom de ta raie : '), inp, btn('💾', () => { v.lumia = inp.value.trim() || 'Lumia'; save(); talk(`${v.lumia} est ta compagne pour toujours !`, false); }, 'small')));
}

// ---------- 2. Le phare des aurores ----------
const PHARE = {
  jaune: ['🟡', 'Les capacités', [
    { q: 'Le réservoir bleu contient 750 ml. Il peut contenir 1 litre. Combien manque-t-il pour le remplir ?', a: 250, unit: 'ml', why: '1 L = 1 000 ml et 1 000 − 750 = 250 ml.' },
    { q: 'Quelle fraction du réservoir est remplie ? (écris 3/4)', a: '3/4', why: '750 ml sur 1 000 ml, c’est trois quarts.' },
    { q: 'Combien de verres de 25 cl contient-il actuellement ?', a: 3, unit: 'verres', why: '750 ml = 75 cl et 75 : 25 = 3.' }]],
  vert: ['🟢', 'Les fractions', [
    { q: 'Soumaya possède huit cristaux. Elle utilise la moitié pour Lumia. Combien en reste-t-il ?', a: 4, unit: 'cristaux', why: 'La moitié de 8, c’est 4.' },
    { q: 'Elle donne un quart des huit cristaux à Hajar. Combien lui en donne-t-elle ?', a: 2, unit: 'cristaux', why: 'Un quart de 8, c’est 8 : 4 = 2.' },
    { q: 'Combien lui reste-t-il après ces deux opérations ?', a: 2, unit: 'cristaux', why: '8 − 4 − 2 = 2.' }]],
  bleu: ['🔵', 'Le temps', [
    { q: 'Lumia décolle à 18 h 45 et revient à 20 h 10. Combien de minutes a duré son voyage ?', a: 85, unit: 'min', why: 'De 18 h 45 à 20 h 10 : 1 h 25, soit 85 minutes.' },
    { q: 'Si elle repart 25 minutes après son retour (20 h 10), à quelle heure repart-elle ? (écris 20h35)', a: '20h35', why: '20 h 10 + 25 min = 20 h 35.' }]],
  rose: ['🩷', 'La logique', [
    { q: 'J’ai quatre côtés égaux et quatre angles droits. Combien de sommets ai-je ?', a: 4, why: 'Le carré a 4 sommets.' },
    { q: 'Lumia dessine une aurore toutes les 15 minutes. Combien en dessine-t-elle en 1 heure ?', a: 4, unit: 'aurores', why: '60 : 15 = 4.' }]],
};
function phare(body, talk, k) {
  const v = IV();
  if (!k) {
    body.append(h('p', null, `Pilote ${nomLumia()} pour redonner ses couleurs au ciel ! Remplis les quatre réservoirs lumineux.`), h('div', { class: 'iv-aurore' + (v.phare.length >= 4 ? ' on' : '') }, ...Object.entries(PHARE).map(([c, [ic]]) => h('span', { class: 'iv-ruban iv-' + c + (v.phare.includes(c) ? ' on' : '') }))),
      row(...Object.entries(PHARE).map(([c, [ic, n]]) => btn(`${ic} ${n} ${v.phare.includes(c) ? '✅' : ''}`, () => { body.replaceChildren(); phare(body, talk, c); }, 'small', 'iv-phare-' + c))));
    if (v.phare.length >= 4) body.append(h('p', { class: 'mr-frag-ok' }, `🌌 Les aurores boréales brillent à nouveau ! ${nomLumia()} dessine des rubans de lumière.`));
    return;
  }
  const [ic, n, items] = PHARE[k]; const z = h('div'); body.append(h('h3', null, `${ic} Réservoir ${n}`), z);
  nombres(z, talk, items, (ok) => { if (ok >= items.length - 1 && !v.phare.includes(k)) { v.phare.push(k); save(); Sfx.win(); burst(body); } body.append(row(btn('↩️ Retour au phare', () => { body.replaceChildren(); phare(body, talk); }, 'primary'))); if (v.phare.length >= 4) reussi('inv-phare', body); });
}

// ---------- 3. Le laboratoire de physique ----------
function marqueLabo(k, host) { const v = IV(); if (!v.labo.includes(k)) { v.labo.push(k); save(); } if (host) burst(host); if (v.labo.length >= 8) reussi('inv-labo', host); }
const LABO = {
  aimant: ['🧲', 'Magnétisme', (b, t) => { b.append(h('p', null, 'Approche l’aimant de chaque objet métallique.')); const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Pourquoi la canette en aluminium reste-t-elle immobile ?', opts: ['L’aimant n’attire que certains métaux, comme le fer', 'Elle est trop lourde', 'L’aimant est cassé'], why: 'Le fer, le nickel et le cobalt sont attirés ; l’aluminium et le cuivre non.' }], (o) => o && marqueLabo('aimant', b)); }],
  circuit: ['💡', 'Électricité', (b, t) => circuit(b, t)],
  levier: ['⚖️', 'Équilibre', (b, t) => { const z = h('div'); b.append(h('p', null, 'Une masse de 2 kg à gauche, une masse de 1 kg à droite.'), z); qcm(z, t, [{ q: 'Comment équilibrer le levier ?', opts: ['Placer la masse de 1 kg deux fois plus loin du point d’appui', 'Placer les deux masses au même endroit', 'Retirer le point d’appui'], why: 'Plus une masse est loin du point d’appui, plus elle fait pencher le levier.' }], (o) => o && marqueLabo('levier', b)); }],
  prisme: ['🌈', 'Lumière', (b, t) => { b.append(h('div', { class: 'iv-prisme' }, h('span', null, '◀︎ lumière blanche'), h('b', null, '🔺'), h('span', { class: 'iv-arc' }))); const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Quelles couleurs composent la lumière blanche ?', opts: ['Toutes les couleurs de l’arc-en-ciel', 'Seulement le blanc', 'Le noir et le blanc'], why: 'Le prisme sépare la lumière blanche en rouge, orange, jaune, vert, bleu, indigo et violet.' }], (o) => o && marqueLabo('prisme', b)); }],
  air: ['🪂', 'Air', (b, t) => { const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Pourquoi un grand parachute ralentit-il davantage la chute ?', opts: ['Il prend plus d’air : la résistance de l’air est plus grande', 'Il est plus lourd', 'Il est plus coloré'], why: 'Plus la surface est grande, plus l’air freine.' }], (o) => o && marqueLabo('air', b)); }],
  son: ['🔊', 'Son', (b, t) => { const ctx = () => (window.__ivctx = window.__ivctx || new (window.AudioContext || window.webkitAudioContext)()); const pince = (f) => { try { const c = ctx(); const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0.15, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.8); o.start(); o.stop(c.currentTime + 0.8); } catch (e) { /* */ } };
    b.append(h('p', null, 'Pince les élastiques : du plus détendu au plus tendu.'), row(...[['Détendu', 196], ['Moyen', 262], ['Tendu', 392], ['Très tendu', 523]].map(([n, f]) => btn('🎸 ' + n, () => pince(f), 'small'))));
    const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Comment obtenir un son plus aigu ?', opts: ['Tendre davantage l’élastique', 'Le détendre', 'Le peindre'], why: 'Un élastique plus tendu vibre plus vite : le son est plus aigu.' }], (o) => o && marqueLabo('son', b)); }],
  glace: ['🧊', 'Matière', (b, t) => { const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Comment appelle-t-on le passage du solide au liquide ?', opts: ['La fusion', 'La solidification', 'La condensation'], why: 'Le glaçon qui fond : c’est la fusion.' }], (o) => o && marqueLabo('glace', b)); }],
  miroirs: ['🪞', 'Optique', (b, t) => miroirs(b, t)],
};
function circuit(b, t) {
  let fils = [true, true, true]; const amp = h('div', { class: 'iv-ampoule' }, '💡');
  const maj = () => { const on = fils.every(Boolean); amp.classList.toggle('on', on); };
  b.append(h('p', null, 'Coupe ou rebranche les fils du circuit.'), amp, row(...fils.map((_, i) => btn(`✂️ Fil ${i + 1}`, (e) => { fils[i] = !fils[i]; e.currentTarget.textContent = (fils[i] ? '✂️ Fil ' : '🔌 Rebrancher fil ') + (i + 1); maj(); Sfx.tap(); }, 'small'))));
  maj(); const z = h('div'); b.append(z);
  qcm(z, t, [{ q: 'Pourquoi l’ampoule s’éteint-elle si on retire un fil ?', opts: ['Le circuit est ouvert : le courant ne peut plus circuler', 'L’ampoule a peur', 'La pile se vide d’un coup'], why: 'Le courant électrique a besoin d’un circuit fermé.' }], (o) => o && marqueLabo('circuit', b));
}
function miroirs(b, t) {
  const ang = [0, 0, 0], BON = [45, 135, 45]; const etat = h('p', { class: 'prompt' });
  const maj = () => { const ok = ang.every((a, i) => a === BON[i]); etat.textContent = ok ? '✨ Le rayon atteint le coffre caché ! Il s’ouvre.' : 'Le rayon se perd contre le mur…'; if (ok) { Sfx.win(); marqueLabo('miroirs', b); } };
  b.append(h('p', null, 'Oriente les trois miroirs pour éclairer le coffre caché derrière le mur (essaie 45° et 135°).'), row(...ang.map((_, i) => btn(`🪞 Miroir ${i + 1} : 0°`, (e) => { ang[i] = (ang[i] + 45) % 180; e.currentTarget.textContent = `🪞 Miroir ${i + 1} : ${ang[i]}°`; Sfx.tap(); maj(); }, 'small', 'iv-mir-' + i))), etat);
  maj();
  t('Comment éclairer un coffre caché derrière un mur ? En faisant rebondir la lumière sur des miroirs !', false);
}
function machine(body, talk) {
  let pente = 20, dist = 6, masse = 1; const res = h('p', { class: 'prompt' }), piste = h('div', { class: 'iv-machine' });
  const sl = (lab, min, max, val, set, unit) => h('label', { class: 'pp2-lab' }, lab + ' ', h('input', { type: 'range', min, max, value: val, oninput: (e) => { set(+e.target.value); e.target.nextSibling.textContent = e.target.value + unit; } }), h('b', null, val + unit));
  body.append(h('p', null, 'Une bille descend une rampe, pousse des dominos, fait tourner une roue, libère un ballon… et ouvre le coffre ! Règle la machine, puis lance-la.'), h('div', { class: 'ea-step' }, h('b', null, '🎯 Ton but : '), 'que toute la chaîne fonctionne jusqu’au coffre. 1) Déplace les 3 curseurs. 2) Touche « Lancer la machine ». 3) Si une étape devient rouge ❌, elle t’indique le réglage à changer : modifie-le et relance. Comme une vraie scientifique, tu essaies, tu observes et tu corriges !'),
    sl('📐 Pente de la rampe', 5, 45, pente, (x) => { pente = x; }, '°'), sl('🁢 Écart entre les dominos', 2, 12, dist, (x) => { dist = x; }, ' cm'), sl('⚪ Masse de la bille', 1, 5, masse, (x) => { masse = x; }, ' (×10 g)'), piste,
    row(btn('▶️ Lancer la machine', () => {
      const etapes = ['⚪ La bille roule', '🁢 Les dominos tombent', '🎡 La roue tourne', '🎈 Le ballon s’envole', '🔓 Le coffre s’ouvre !'];
      let fail = -1, why = '';
      if (pente < 15) { fail = 0; why = 'La pente est trop faible : la bille n’a pas assez de vitesse.'; }
      else if (dist > 8) { fail = 1; why = 'Les dominos sont trop éloignés : le premier ne touche pas le suivant.'; }
      else if (masse < 2) { fail = 2; why = 'La bille est trop légère pour faire tourner la roue.'; }
      piste.replaceChildren(); etapes.forEach((e, i) => setTimeout(() => { if (fail >= 0 && i > fail) return; piste.append(h('span', { class: 'iv-etape' + (i === fail ? ' ko' : '') }, i === fail ? '❌ ' + e : e)); Sfx.tap(); if (i === etapes.length - 1 && fail < 0) { Sfx.win(); burst(body); res.textContent = '🎉 Ta machine fonctionne parfaitement !'; marqueLabo('machine', body); reussi('inv-machine', body); } }, i * 700));
      if (fail >= 0) setTimeout(() => { res.textContent = `🔍 La machine s’arrête à l’étape « ${etapes[fail].slice(2)} ». Quel réglage faut-il changer ?`; const ind = h('p', { class: 'muted' }); res.append(h('br'), btn('💡 Un indice', () => { ind.textContent = '💡 ' + why + ' Change ce curseur, puis relance.'; talk(why, false); }, 'small'), ind); }, (fail + 1) * 700);
    }, 'primary', 'iv-lancer')), res);
}
function labo(body, talk, k) {
  const v = IV();
  if (!k) { body.append(h('p', null, 'Expérimente, trompe-toi, recommence et observe !'), h('div', { class: 'mr-defis' }, ...[...Object.entries(LABO).map(([c, [ic, n]]) => [c, ic, n]), ['machine', '⚙️', 'La machine à réactions en chaîne']].map(([c, ic, n]) => h('button', { class: 'mr-defi' + (v.labo.includes(c) ? ' on' : ''), type: 'button', 'data-testid': 'iv-labo-' + c, onclick: () => { body.replaceChildren(); labo(body, talk, c); } }, h('span', null, ic), h('small', null, n))))); return; }
  if (k === 'machine') machine(body, talk); else { const [ic, n, fn] = LABO[k]; body.append(h('h3', null, `${ic} ${n}`)); fn(body, talk); }
  body.append(row(btn('↩️ Toutes les expériences', () => { body.replaceChildren(); labo(body, talk); }, 'small')));
}

// ---------- 4. La grande porte aux quatre symboles ----------
const SALLES = {
  temps: ['🟡', 'La chambre du temps', 'nombres', [
    { q: 'Combien de minutes dans trois quarts d’heure ?', a: 45, unit: 'min', why: '60 : 4 × 3 = 45 minutes.' },
    { q: 'Combien de secondes dans cinq minutes ?', a: 300, unit: 's', why: '5 × 60 = 300 secondes.' },
    { q: 'Quelle heure sera-t-il 45 minutes après 14 h 35 ? (écris 15h20)', a: '15h20', why: '14 h 35 + 25 min = 15 h ; + 20 min = 15 h 20.' },
    { q: 'Combien de quarts d’heure dans deux heures ?', a: 8, why: '4 quarts d’heure par heure × 2 = 8.' }]],
  geometrie: ['🔷', 'Le temple de la géométrie', 'nombres', [
    { q: 'Un triangle équilatéral a un côté de 8 cm. Quel est son périmètre ?', a: 24, unit: 'cm', why: '3 × 8 = 24 cm.' },
    { q: 'Combien d’angles droits possède un rectangle ?', a: 4, why: 'Un rectangle a 4 angles droits.' },
    { q: 'Combien de faces possède un cube ?', a: 6, unit: 'faces', why: 'Un cube a 6 faces carrées.' }],
    [{ q: 'Quelle différence entre un carré et un rectangle non carré ?', opts: ['Le carré a 4 côtés égaux ; le rectangle a des longueurs et des largeurs différentes', 'Le carré n’a pas d’angle droit', 'Le rectangle a 5 côtés'], why: 'Les deux ont 4 angles droits, mais seul le carré a 4 côtés égaux.' }]],
  architectes: ['🟩', 'La ville des architectes', 'nombres', [
    { q: 'Ta pièce secrète mesure 6 m sur 4 m. Quel est son périmètre ?', a: 20, unit: 'm', why: '(6 + 4) × 2 = 20 m.' },
    { q: 'Combien de mètres de guirlande faut-il pour en faire le tour ?', a: 20, unit: 'm', why: 'Faire le tour, c’est le périmètre : 20 m.' },
    { q: 'Quelle est sa superficie, en mètres carrés ?', a: 24, unit: 'm²', why: '6 × 4 = 24 m².' },
    { q: 'Combien de dalles carrées de 1 m de côté faut-il pour couvrir le sol ?', a: 24, unit: 'dalles', why: 'Une dalle par mètre carré : 24 dalles.' }]],
  genies: ['⭐', 'La salle des génies', 'qcm', [
    { q: 'J’ai quatre côtés égaux et quatre angles droits. Qui suis-je ?', opts: ['Un carré', 'Un losange quelconque', 'Un triangle'], why: 'Quatre côtés égaux et quatre angles droits : le carré.' },
    { q: 'Je suis un nombre entre 30 et 40, divisible par 4 et par 9. Qui suis-je ?', opts: ['36', '32', '39'], why: '36 = 4 × 9.' },
    { q: 'Trois machines fabriquent chacune trois cristaux en trois minutes. Combien de cristaux fabriquent six machines en trois minutes ?', opts: ['18', '9', '27'], why: 'Chaque machine fait 3 cristaux : 6 × 3 = 18.' }]],
};
function salle(body, talk, k) {
  const v = IV(); const [ic, n, type, items, extra] = SALLES[k];
  body.append(h('h3', null, `${ic} ${n}`)); const z = h('div'); body.append(z);
  const fin = (ok) => { if (ok >= items.length - 1 && !v.salles.includes(k)) { v.salles.push(k); save(); Sfx.win(); burst(body); reussi('inv-' + k, body); } };
  if (type === 'qcm') qcm(z, talk, items, fin);
  else nombres(z, talk, items, (ok) => { if (extra) { const y = h('div'); z.append(y); qcm(y, talk, extra, (o) => fin(ok + o - 1)); } else fin(ok); });
}

// ---------- 5. Les 12 cachettes ----------
const CACHES = {
  globe: ['🌍', 'Une planète miniature', 'Le globe s’ouvre en deux : une planète miniature flotte à l’intérieur !', { q: 'Combien de continents compte-t-on sur la Terre ?', opts: ['6 ou 7, selon la façon de les compter', '2', '20'], why: 'On compte souvent 6 continents en Europe (ou 7 en séparant les Amériques).' }],
  tabouret: ['🪑', 'L’ascenseur souterrain', 'Le tabouret pivote… et descend comme un ascenseur !', { q: 'Un ascenseur descend de 3 étages, puis remonte de 5. De combien d’étages est-il monté au total depuis le départ ?', opts: ['2', '8', '3'], why: '−3 + 5 = 2 étages plus haut.' }],
  regle: ['📏', 'Le tiroir invisible', 'Sous le bureau, un tiroir invisible apparaît !', { q: 'Combien de millimètres dans 3 cm ?', opts: ['30 mm', '3 mm', '300 mm'], why: '1 cm = 10 mm, donc 3 cm = 30 mm.' }],
  fioles: ['🧪', 'L’aquarium secret', 'Les fioles rangées par capacité ouvrent un aquarium secret !', { q: 'Range de la plus petite à la plus grande : 1 L, 50 cl, 200 ml. Laquelle est la plus petite ?', opts: ['200 ml', '50 cl', '1 L'], why: '200 ml = 20 cl, plus petit que 50 cl et 100 cl.' }],
  balance: ['⚖️', 'La salle des mécanismes', 'La balance indique exactement 1 kg : une pièce pleine de mécanismes s’ouvre !', { q: 'Combien de poids de 250 g faut-il pour faire 1 kg ?', opts: ['4', '2', '10'], why: '1 kg = 1 000 g et 1 000 : 250 = 4.' }],
  lanterne: ['🏮', 'Le message invisible', 'La lanterne tournée révèle un message invisible sur le mur : « Les plus grandes découvertes commencent par un pourquoi. »', null],
  parchemins: ['📜', 'La carte secrète', 'Les trois plans superposés dessinent une carte secrète !', { q: 'Sur une carte, quel point cardinal est en haut ?', opts: ['Le nord', 'Le sud', 'L’ouest'], why: 'Par convention, le nord est en haut des cartes.' }],
  cristal: ['🔮', 'Le télescope interdimensionnel', 'Le cristal violet tourne et devient un télescope vers d’autres mondes !', { q: 'Quelle est la planète la plus proche du Soleil ?', opts: ['Mercure', 'Mars', 'Jupiter'], why: 'Mercure est la plus proche du Soleil.' }],
  cuillere: ['🥄', 'L’orchestre mécanique', 'Le rythme de la cuillère réveille un orchestre mécanique !', { q: 'Un tambour bat 4 coups par mesure. Combien de coups en 5 mesures ?', opts: ['20', '9', '45'], why: '4 × 5 = 20.' }],
  bobine: ['🧶', 'Le passage secret', 'Le fil déroulé ouvre un passage derrière l’étagère !', { q: 'Le fil mesure 3 m 50. Combien de centimètres ?', opts: ['350 cm', '35 cm', '3 500 cm'], why: '3 m = 300 cm, + 50 cm = 350 cm.' }],
  banniere: ['🌙', 'L’observatoire nocturne', 'Sous le croissant de lune, un observatoire nocturne apparaît !', { q: 'Pourquoi voit-on la Lune changer de forme ?', opts: ['Parce que le Soleil l’éclaire différemment selon sa position', 'Parce qu’elle rétrécit', 'Parce que des nuages la cachent toujours'], why: 'Ce sont les phases de la Lune : on voit une partie plus ou moins grande de sa face éclairée.' }],
  empreinte: ['🐾', 'Le laboratoire des chats', 'Les traces de Muezza mènent au laboratoire miniature des chats !', { q: 'Un chat a 4 pattes. Combien de pattes pour 7 chats ?', opts: ['28', '11', '24'], why: '7 × 4 = 28.' }],
};
function cachette(k) {
  const v = IV(); const c = CACHES[k]; if (!c) return;
  if (!v.cache.includes(k)) { v.cache.push(k); save(); }
  panneau(`${c[0]} ${c[1]}`, [['x', c[1], (b, t) => { b.append(h('p', { class: 'muted' }, `🔐 Cachettes de l’atelier : ${v.cache.length} / 12`), h('p', { class: 'prompt' }, c[2])); if (c[3]) { const z = h('div'); b.append(z); qcm(z, t, [c[3]], () => {}); } if (v.cache.length >= 12) reussi('inv-cachettes', b); }]], { cls: PANEL });
}

// ---------- 6. La capsule de Papa (sanctuaire) ----------
function capsule(body, talk) {
  body.append(h('p', null, '👨‍⚕️ Papa, en blouse blanche, t’emmène avec Hajar dans une capsule médicale miniature, à travers le corps humain !'),
    h('div', { class: 'iv-dest' }, ...['❤️ Le cœur', '🫁 Les poumons', '🧠 Le cerveau', '🦴 Les os', '🍎 La digestion', '🦠 Les défenses'].map((d) => h('span', null, d))));
  const z = h('div'); body.append(h('h3', null, '🩺 Les questions de Papa'), z);
  qcm(z, talk, [
    { q: 'Pourquoi notre cœur bat-il plus vite quand on court ?', opts: ['Les muscles ont besoin de plus d’oxygène, apporté par le sang', 'Parce qu’on a peur', 'Pour faire du bruit'], why: 'Le cœur pompe plus vite pour envoyer plus de sang riche en oxygène aux muscles.' },
    { q: 'Quel organe nous permet de respirer ?', opts: ['Les poumons', 'L’estomac', 'Le foie'], why: 'L’air entre dans les poumons.' },
    { q: 'Pourquoi avons-nous un squelette ?', opts: ['Pour soutenir le corps, protéger les organes et permettre de bouger', 'Pour digérer', 'Pour voir'], why: 'Les os soutiennent, protègent (le crâne, les côtes) et travaillent avec les muscles.' },
    { q: 'Quel est le rôle du sang ?', opts: ['Transporter l’oxygène et la nourriture dans tout le corps', 'Faire pousser les cheveux', 'Fabriquer les os'], why: 'Le sang circule partout et apporte ce dont les organes ont besoin.' },
    { q: 'Quel organe commande nos mouvements ?', opts: ['Le cerveau', 'Le cœur', 'Les reins'], why: 'Le cerveau envoie des messages aux muscles par les nerfs.' },
    { q: 'Pourquoi faut-il se laver les mains ?', opts: ['Pour enlever les microbes qui peuvent nous rendre malades', 'Pour avoir les mains froides', 'Pour les faire grandir'], why: 'Le savon élimine les microbes.' },
    { q: 'Quelle différence entre une inspiration et une expiration ?', opts: ['On fait entrer l’air, puis on le fait sortir', 'C’est la même chose', 'On mange, puis on boit'], why: 'Inspirer = l’air entre ; expirer = l’air sort.' },
  ], () => {
    const y = h('div'); z.append(h('h3', null, '💓 L’expérience du cœur'), h('p', null, 'Pose deux doigts sur ton poignet ou ton cou et compte les battements pendant 15 secondes, au repos. Puis fais 20 petits sauts et recommence. Compare avec Papa !'), y);
    const r1 = h('input', { class: 'es-in', type: 'number', placeholder: 'Au repos' }), r2 = h('input', { class: 'es-in', type: 'number', placeholder: 'Après les sauts' }), out = h('p', { class: 'prompt' });
    y.append(h('div', { class: 'es-row' }, r1, r2, btn('Comparer', () => { const a = +r1.value, b2 = +r2.value; if (!a || !b2) return; out.textContent = `Au repos : environ ${a * 4} battements par minute. Après l’effort : environ ${b2 * 4}. ${b2 > a ? 'Ton cœur bat plus vite après l’effort : tes muscles demandent plus d’oxygène !' : 'Refais quelques sauts et recompte !'}`; reussi('inv-capsule', body); }, 'primary')), out);
  });
}

// ---------- 7. Le défi bilingue ----------
const NL = [['Meet de lengte van de vleugel.', 'Mesure la longueur de l’aile.', 'nl_vleugel.mp3', { q: 'De vleugel meet 35 cm. Twee vleugels meten samen… ?', opts: ['70 cm', '35 cm', '53 cm'], why: '35 + 35 = 70 cm (zeventig centimeter).' }],
  ['Hoeveel milliliter zit er in één liter?', 'Combien de millilitres y a-t-il dans un litre ?', 'nl_liter.mp3', { q: 'Hoeveel milliliter zit er in één liter?', opts: ['1 000 ml', '100 ml', '10 ml'], why: '1 l = 1 000 ml (duizend milliliter).' }],
  ['Bereken de omtrek van het vierkant.', 'Calcule le périmètre du carré.', 'nl_omtrek.mp3', { q: 'Een vierkant heeft zijden van 5 cm. De omtrek is… ?', opts: ['20 cm', '25 cm', '10 cm'], why: '4 × 5 = 20 cm.' }],
  ['Welke fles is het zwaarst?', 'Quelle bouteille est la plus lourde ?', 'nl_fles.mp3', { q: 'Welke fles is het zwaarst?', opts: ['De fles van 2 kg', 'De fles van 500 g', 'De fles van 1 kg'], why: '2 kg = 2 000 g : c’est la plus lourde (de zwaarste).' }],
  ['Verdeel de kristallen in vier gelijke groepen.', 'Répartis les cristaux en quatre groupes égaux.', 'nl_kristallen.mp3', { q: 'Je hebt 12 kristallen. Hoeveel in elke groep?', opts: ['3', '4', '6'], why: '12 : 4 = 3.' }]];
function bilingue(body, talk) {
  const v = IV();
  body.append(h('p', null, '🇳🇱 Les missions de l’inventrice, en néerlandais ! Écoute la consigne, puis réponds.'));
  NL.forEach(([nl, fr, f, q], i) => {
    const mots = nl.split(' ').map((m) => h('span', { class: 'iv-mot' }, m + ' '));
    const lire = () => { joue(f); mots.forEach((m, j) => setTimeout(() => { mots.forEach((x) => x.classList.remove('on')); m.classList.add('on'); }, j * 420)); setTimeout(() => mots.forEach((x) => x.classList.remove('on')), mots.length * 420 + 300); };
    const z = h('div');
    body.append(h('div', { class: 'pp2-nl' + (v.nl.includes(i) ? ' iv-ok' : '') }, h('b', null, ...mots), btn('🔊', lire, 'small', 'iv-nl-' + i), h('small', null, fr), z));
    qcm(z, talk, [q], (o) => { if (o && !v.nl.includes(i)) { v.nl.push(i); save(); if (v.nl.length >= 5) reussi('inv-nl', body); } });
  });
}

// ---------- 8. Le carnet d'inventrice ----------
function carnet(body, talk) {
  const v = IV();
  const TYPES = ['💡 Une idée d’invention', '🔬 Une hypothèse', '🧪 Une expérience', '🌟 Une découverte avec Papa'];
  let type = TYPES[0];
  const ta = h('textarea', { class: 'es-in iv-ta', rows: 4, placeholder: 'Écris ici…', 'data-testid': 'iv-carnet' }), liste = h('div', { class: 'iv-pages' });
  const maj = () => liste.replaceChildren(...(v.carnet.length ? v.carnet.slice().reverse().map((p) => h('div', { class: 'iv-page' }, h('small', null, `${p.t} — ${new Date(p.d).toLocaleDateString('fr-BE')}`), h('p', null, p.x))) : [h('p', { class: 'muted' }, 'Ton carnet est encore vide.')]));
  body.append(h('p', null, '📓 Ton carnet d’inventrice : tes idées, tes hypothèses, tes expériences et tes découvertes.'), row(...TYPES.map((t) => btn(t, () => { type = t; talk(t, false); }, 'small'))), ta,
    row(btn('💾 Ajouter au carnet', () => { const x = ta.value.trim(); if (!x) return; v.carnet.push({ t: type, x: x.slice(0, 600), d: Date.now() }); v.carnet = v.carnet.slice(-60); save(); ta.value = ''; Sfx.ok(); maj(); }, 'primary', 'iv-ajout')), liste);
  maj();
}

// ---------- 9. Le diplôme ----------
function progres() { const v = IV(); return (v.lumiaOk ? 1 : 0) + Math.min(v.labo.length, 4) / 4 + Math.min(v.salles.length, 2) / 2 + (v.phare.length >= 4 ? 1 : 0); }
function diplome(body, talk) {
  const v = IV(); const p = progres();
  if (p < 3) { body.append(h('p', { class: 'prompt' }, '🔒 Termine tes premières inventions pour recevoir ton diplôme :'), h('ul', null, h('li', null, (v.lumiaOk ? '✅' : '⬜') + ` Construire ${nomLumia()}`), h('li', null, (v.labo.length >= 4 ? '✅' : '⬜') + ` 4 expériences au laboratoire (${v.labo.length}/4)`), h('li', null, (v.salles.length >= 2 ? '✅' : '⬜') + ` 2 salles de la grande porte (${v.salles.length}/2)`), h('li', null, (v.phare.length >= 4 ? '✅' : '⬜') + ' Les aurores du phare'))); return; }
  if (!v.diplome) { v.diplome = Date.now(); save(); reussi('inv-diplome', body); }
  body.append(video('at_diplome.webm'), diplomeCarte(), row(btn('🖨️ Imprimer mon diplôme', imprimer, 'primary', 'iv-imprimer')));
}
const TXT_DIPLOME = () => ({ titre: 'Diplôme de Grande Inventrice Royale', nom: 'Soumaya', corps: 'pour sa curiosité, son imagination, sa persévérance et son talent à transformer ses idées en inventions.', mot: 'Continue de poser des questions. Les plus grandes découvertes commencent toujours par un « pourquoi ».', date: new Date(IV().diplome || Date.now()).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' }) });
function diplomeCarte() { const d = TXT_DIPLOME(); return h('div', { class: 'iv-diplome' }, h('small', null, 'SOUMAYA ACADEMY'), h('h3', null, d.titre), h('p', null, 'Décerné à'), h('b', { class: 'iv-nom' }, d.nom), h('p', null, d.corps), h('p', { class: 'iv-devise' }, d.mot), h('small', null, d.date)); }
function imprimer() {
  const d = TXT_DIPLOME(); const w = window.open('', '_blank'); if (!w) return;
  w.document.write(`<!doctype html><html lang="fr"><meta charset="utf-8"><title>${d.titre}</title><style>@page{size:A4 landscape;margin:12mm}body{margin:0;font-family:Georgia,serif;color:#3a2346;display:grid;place-items:center;min-height:100vh}.c{width:100%;max-width:1000px;padding:48px;border:10px double #c9a13b;border-radius:24px;text-align:center;background:linear-gradient(#fffaf0,#fff2f8)}small{letter-spacing:6px;color:#9a6c1d}h1{font-size:42px;margin:.3em 0;color:#7b2d8e}.n{font-size:64px;color:#c2185b;display:block;margin:.2em 0}p{font-size:20px}.m{font-style:italic;color:#6b4a7a}</style><div class="c"><small>SOUMAYA ACADEMY</small><h1>${d.titre}</h1><p>Décerné à</p><b class="n">${d.nom}</b><p>${d.corps}</p><p class="m">${d.mot}</p><small>${d.date}</small></div><script>setTimeout(()=>print(),400)<\/script></html>`);
  w.document.close();
}

const PAGES = {
  lumia: ['🐟 La mission Lumia', [['l', '🐟 Construire Lumia', lumia]], 'L’atelier secret des inventions'],
  phare: ['🌌 Le phare des aurores boréales', [['p', '🌌 Les réservoirs lumineux', (b, t) => phare(b, t)]], 'Redonne ses couleurs au ciel'],
  labo: ['🧪 Le laboratoire de physique', [['l', '🧪 Les expériences', (b, t) => labo(b, t)], ['machine', '⚙️ La machine à réactions en chaîne', machine]], 'Expérimente, observe, recommence'],
  capsule: ['🩺 La capsule de Papa', [['c', '🩺 Le voyage dans le corps', capsule]], 'Le sanctuaire du corps humain avec Papa'],
  bilingue: ['🇳🇱 Le défi bilingue de l’inventrice', [['b', '🇳🇱 De uitvindster', bilingue]], 'Nederlands'],
  carnet: ['📓 Mon carnet d’inventrice', [['c', '📓 Mon carnet', carnet]], 'Mes idées et mes découvertes'],
  diplome: ['🎓 Mon diplôme d’inventrice', [['d', '🎓 Le diplôme', diplome]], 'Soumaya Academy'],
};
export function open(arg = 'lumia') {
  Voice.hush(); IV();
  if (arg.startsWith('c-')) { cachette(arg.slice(2)); return; }
  if (arg.startsWith('salle-')) { const k = arg.slice(6); if (SALLES[k]) panneau(`${SALLES[k][0]} ${SALLES[k][1]}`, [['s', SALLES[k][1], (b, t) => salle(b, t, k)]], { sous: 'La grande porte aux quatre symboles', cls: PANEL }); return; }
  if (arg.startsWith('labo-')) { const k = arg.slice(5); panneau('🧪 Le laboratoire de physique', [['l', 'Expérience', (b, t) => labo(b, t, k)]], { cls: PANEL }); return; }
  if (arg.startsWith('phare-')) { const k = arg.slice(6); panneau('🌌 Le phare des aurores boréales', [['p', 'Réservoir', (b, t) => phare(b, t, PHARE[k] ? k : undefined)]], { cls: PANEL }); return; }
  const [k, sub] = arg.split('-'); const p = PAGES[k] || PAGES.lumia;
  panneau(p[0], p[1], { first: sub, sous: p[2], cls: PANEL });
}
