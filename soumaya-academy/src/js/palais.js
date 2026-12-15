// « Le Palais des Bureaux de Soumaya » : l'univers secret que Papa a préparé, relié à la Papeterie des Mille Couleurs.
// Onze espaces : l'accueil, la surprise de Papa, les 100 tiroirs, le train postal, le bureau escamotable, le dressing des fournitures,
// le bureau qui change de pays, les colis surprises, le Soumaya Studio, le bureau de la première de classe et les 12 cachettes.
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, nombres, eur, ES } from './escales_kit.js';

const A = (f) => asset('assets/palais/' + f);
const V = (f) => asset('assets/cine/' + f);
const VO = (f) => 'assets/voice/palais/' + f;
/** État du palais dans la sauvegarde. */
const P = () => { const b = S.get(); const p = b.palais || (b.palais = {}); p.tir = p.tir || Array(100).fill(''); p.cach = p.cach || []; p.perso = p.perso || {}; p.trousse = p.trousse || []; p.env = p.env || []; return p; };
const save = () => S.save();
let snd = null; const vids = new Set();
const stopAll = () => { vids.forEach((v) => { try { v.pause(); } catch (e) { /* */ } }); vids.clear(); };
const play = (f) => { try { if (snd) Voice.fadeOutEl(snd); snd = Voice.playUrl(VO(f)); } catch (e) { /* sans son */ } return snd; };
const hush = () => { try { if (snd) snd.pause(); } catch (e) { /* */ } snd = null; };

/** Vidéo + sous-titres. subs = [[début, fin, qui, texte]] */
function film(body, src, { subs = [], poster, onEnd, voice } = {}) {
  const v = h('video', { class: 'ur-video', src: V(src), controls: '', playsinline: '', preload: 'auto', 'data-testid': 'pa-video', ...(poster ? { poster: A(poster) } : {}) });
  const sub = h('div', { class: 'ur-sub' }); vids.add(v);
  body.append(h('div', { class: 'ur-stage pa-stage' }, v, sub));
  let last = '';
  v.addEventListener('timeupdate', () => { const t = v.currentTime; const s = subs.find(([a, b]) => t >= a && t < b); const k = s ? s[3] : '';
    if (k !== last) { last = k; sub.replaceChildren(...(s ? [h('b', { class: 'ur-' + s[2].toLowerCase().split(' ')[0] }, s[2] + ' : '), s[3]] : [])); sub.classList.toggle('on', !!s); } });
  if (voice) v.addEventListener('play', () => { if (v.currentTime < 0.4) play(voice); });
  v.addEventListener('ended', () => onEnd && onEnd());
  return v;
}
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
const go = (panel) => { UI.closeDialog(); setTimeout(() => window.__game && window.__game.openPanel(panel), 60); };

// ---------- 0. accueil ----------
function accueil(body, talk) {
  film(body, 'pal_intro.webm', { poster: 'hall.webp',
    subs: [[0.3, 9.9, 'Soumaya', 'Bienvenue dans mon Palais des Bureaux ! Ici, il y a cent tiroirs, un train postal, des colis surprises et douze cachettes secrètes. Tu m’aides à tout découvrir ?']],
    onEnd: () => reussi('pal-accueil', body) });
  body.append(h('p', { class: 'prompt' }, 'Choisis un espace dans les onglets : chaque espace cache une mission. 🗝️'));
  talk('Bienvenue au Palais des Bureaux !', false);
}

// ---------- 1. la surprise de Papa ----------
const SURP = [[0.15, 1.7, 'Hajar et Zakaria', 'SURPRIIISE !'], [1.8, 9.5, 'Papa', 'Soumaya… Je sais que tu pourrais passer des heures à choisir tes crayons. Alors je t’ai préparé ton propre univers.'],
  [9.6, 12.4, 'Soumaya', 'Papa, je peux tout organiser comme je veux ?'], [12.4, 15, 'Papa', 'Absolument tout, ma chérie.']];
const LETTRE = 'Ma chère Soumaya, ce palais est à toi. Chaque tiroir, chaque crayon, chaque cachette attend tes idées. Range-le à ta façon, invente, compte, écris… et n’oublie jamais : une première de classe, c’est d’abord une fille qui aime apprendre. Je suis fier de toi. Papa.';
function surprise(body, talk) {
  film(body, 'pal_surprise.webm', { poster: 'surprise.webp', subs: SURP, onEnd: () => { reussi('pal-surprise', body); talk('Quelle surprise ! Ouvre la lettre de Papa 💌', false); } });
  const lettre = h('div', { class: 'pa-lettre', hidden: true }, h('p', null, LETTRE));
  body.append(row(btn('💌 Lire la lettre de Papa', () => { lettre.hidden = false; Voice.stop(); play('lettre.mp3'); }, 'primary', 'pa-lettre')), lettre);
}

// ---------- 2. les 100 tiroirs ----------
const OBJ = ['✏️', '🖊️', '🖍️', '📏', '📐', '🧽', '✂️', '📎', '🧷', '🖌️'];
const PATTE = 57;
function tiroirs(body, talk) {
  const p = P(); let sel = OBJ[0];
  const info = h('p', { class: 'prompt' });
  const pal = h('div', { class: 'pa-palette' }, ...OBJ.map((o) => h('button', { class: 'pa-obj' + (o === sel ? ' on' : ''), type: 'button', onclick: (e) => { sel = o; pal.querySelectorAll('.pa-obj').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, o)),
    h('button', { class: 'pa-obj', type: 'button', title: 'Vider', onclick: (e) => { sel = ''; pal.querySelectorAll('.pa-obj').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, '🧹'));
  const grid = h('div', { class: 'pa-tir', 'data-testid': 'pa-tir' });
  const maj = () => { const n = p.tir.filter(Boolean).length; info.textContent = `${n} tiroir${n > 1 ? 's' : ''} rempli${n > 1 ? 's' : ''} sur 100 : c’est ${n}/100, soit ${n} %.`; };
  p.tir.forEach((v, i) => { const d = h('button', { class: 'pa-dr' + (i === PATTE ? ' patte' : ''), type: 'button', 'aria-label': 'Tiroir ' + (i + 1), 'data-i': i }, v || (i === PATTE ? '🐾' : ''));
    d.onclick = () => {
      if (i === PATTE && !p.cle) { p.cle = true; save(); cle(); return; }
      p.tir[i] = sel; d.textContent = sel || (i === PATTE ? '🐾' : ''); Sfx.tap(); save(); maj(); };
    grid.append(d); });
  const cle = () => { const box = h('div', { class: 'pa-pop' }); body.prepend(box); const v = film(box, 'pal_tiroirs.webm', { poster: 'tiroirs.webp', onEnd: () => { box.append(h('p', { class: 'prompt' }, '🔑 Tu as trouvé la clé dorée sous la patte de Muezza ! Elle ouvre une cachette secrète…')); reussi('pal-cle', box); } }); v.play().catch(() => {}); talk('Le tiroir à la patte de Muezza s’ouvre…', false); };
  body.append(h('p', { class: 'muted' }, 'Choisis une fourniture puis touche un tiroir pour la ranger. Ton rangement est sauvegardé. Un tiroir porte la patte de Muezza… 🐾'), pal, grid, info,
    row(btn('🔢 Mission des tiroirs', () => { const z = h('div'); body.append(z); nombres(z, talk, [
      { q: 'Le bureau a 10 rangées de 10 tiroirs. Combien de tiroirs en tout ?', a: 100, why: '10 × 10 = 100.' },
      { q: 'Soumaya remplit 4 rangées entières. Combien de tiroirs sont remplis ?', a: 40, why: '4 × 10 = 40.' },
      { q: 'Écris cette quantité en fraction de 100 (exemple : 7/100).', a: '40/100', why: '40 tiroirs sur 100 = 40/100.' },
      { q: '25 tiroirs sur 100, c’est quel pourcentage ?', a: 25, unit: '%', why: '25/100 = 25 %, c’est un quart du bureau.' },
      { q: 'Elle range 6 crayons dans chacun des 8 tiroirs du haut. Combien de crayons ?', a: 48, why: '6 × 8 = 48.' }], (ok) => { if (ok >= 3) reussi('pal-tiroirs', z); }); }, 'primary', 'pa-tir-mission')));
  maj();
}

// ---------- 3. le train postal ----------
const ENV = [
  ['papa', '💌', 'La lettre de Papa', (z, talk) => { z.append(h('div', { class: 'pa-lettre' }, h('p', null, LETTRE))); play('lettre.mp3'); reussi('pal-env-papa', z); talk('Une lettre de Papa…', false); }],
  ['hajar', '🎀', 'L’invitation de Hajar', (z, talk) => { z.append(h('div', { class: 'pa-lettre' }, h('p', null, 'Soumaya ! Tu es invitée à mon goûter des crayons, samedi à 16 heures, dans ma chambre. Apporte ton plus beau stylo ! Bisous, Hajar.'))); play('hajar_inv.mp3');
    const q = h('div'); z.append(q); setTimeout(() => nombres(q, talk, [{ q: 'Le goûter commence à 16 h et dure 1 h 30. À quelle heure finit-il ?', a: '17 h 30', why: '16 h + 1 h 30 = 17 h 30.' }], (ok) => ok && reussi('pal-env-hajar', q)), 400); }],
  ['zakaria', '🧩', 'La devinette de Zakaria', (z, talk) => { qcm(z, talk, [{ q: 'Zakaria demande : « Je suis tout petit, je mange les erreurs et plus je travaille, plus je deviens petit. Qui suis-je ? »', opts: ['La gomme', 'Le crayon', 'La latte', 'Le cahier'], why: 'C’est la gomme : elle s’use en effaçant !' }], (ok) => ok && reussi('pal-env-zakaria', z)); }],
  ['ticket', '🎟️', 'Le billet de train', (z, talk) => { z.append(h('div', { class: 'pa-ticket' }, h('b', null, '🚄 Bruxelles-Midi → Paris-Nord'), h('span', null, 'Départ 9 h 46 · Arrivée 11 h 08'), h('span', null, 'Voiture 4 · Place 57')));
    const q = h('div'); z.append(q); nombres(q, talk, [{ q: 'Combien de temps dure le voyage ? (écris par exemple 1 h 05)', a: '1 h 22', why: 'De 9 h 46 à 10 h 46 : 1 h. Puis de 10 h 46 à 11 h 08 : 22 min. Total : 1 h 22.' }], (ok) => ok && reussi('pal-env-ticket', q)); }],
  ['ecole', '🏫', 'La mission de l’école', (z, talk) => { qcm(z, talk, [
    { q: 'Conjugue au futur simple : « Nous (ranger) nos tiroirs. »', opts: ['rangerons', 'rangeons', 'rangions', 'rangerions'], why: 'Futur simple : nous rangerons.' },
    { q: 'Quel est le pluriel de « un crayon bleu clair » ?', opts: ['des crayons bleu clair', 'des crayons bleus clairs', 'des crayons bleus clair', 'des crayon bleu clair'], why: 'Un adjectif de couleur composé reste invariable : bleu clair.' }], (ok) => ok && reussi('pal-env-ecole', z)); }]];
function train(body, talk) {
  const p = P();
  film(body, 'pal_train.webm', { poster: 'train.webp', subs: [[0.3, 6.2, 'Soumaya', 'Tchou tchou ! Le train postal arrive ! Il m’apporte cinq enveloppes. Laquelle j’ouvre en premier ?']] });
  const zone = h('div', { class: 'pa-zone' });
  const env = h('div', { class: 'pa-env' }, ...ENV.map(([k, ic, t, fn]) => { const b = h('button', { class: 'pa-card' + (p.env.includes(k) ? ' lu' : ''), type: 'button', 'data-testid': 'pa-env-' + k }, h('span', { class: 'pa-ic' }, ic), h('span', null, t));
    b.onclick = () => { Voice.stop(); hush(); if (!p.env.includes(k)) { p.env.push(k); save(); } b.classList.add('lu'); zone.replaceChildren(h('h3', null, ic + ' ' + t)); fn(zone, talk); }; return b; }));
  body.append(env, zone);
}

// ---------- 4. le bureau escamotable ----------
const COUL = [['rose', '#ffc7e0'], ['menthe', '#bdf0dc'], ['lavande', '#dccbff'], ['doré', '#f5dc95']];
const LAMPE = ['🌙', '⭐', '🌸', '💡'], STICK = ['🐱', '🦄', '🌈', '🦋', '🍓'];
function escamotable(body, talk) {
  const p = P(); const pe = p.perso; pe.c = pe.c || 'rose'; pe.l = pe.l || '🌙'; pe.s = pe.s || '🐱'; pe.n = pe.n || 'Soumaya';
  film(body, 'pal_escamotable.webm', { poster: 'escamotable.webp', onEnd: () => talk('Le mur s’est transformé en bureau ! Personnalise-le 🎨', false) });
  const prev = h('div', { class: 'pa-desk' });
  const draw = () => { const c = (COUL.find((x) => x[0] === pe.c) || COUL[0])[1]; prev.style.setProperty('--pa-c', c);
    prev.replaceChildren(h('div', { class: 'pa-lamp' }, pe.l), h('div', { class: 'pa-top' }, h('span', null, '📚'), h('span', null, '✏️'), h('span', null, pe.s)), h('div', { class: 'pa-plate' }, 'Le bureau de ' + pe.n)); };
  const opt = (lab, list, key, show = (x) => x) => h('div', { class: 'pa-opt' }, h('b', null, lab), ...list.map((x) => { const v = Array.isArray(x) ? x[0] : x; return h('button', { class: 'btn small', type: 'button', onclick: () => { pe[key] = v; save(); draw(); Sfx.tap(); } }, show(x)); }));
  const nom = h('input', { class: 'es-in', value: pe.n, maxlength: 18, 'aria-label': 'Nom sur la plaque', oninput: (e) => { pe.n = e.target.value.trim() || 'Soumaya'; save(); draw(); } });
  body.append(h('div', { class: 'pa-perso' }, prev, h('div', null, opt('Couleur', COUL, 'c', (x) => x[0]), opt('Lampe', LAMPE, 'l'), opt('Autocollant', STICK, 's'), h('div', { class: 'pa-opt' }, h('b', null, 'Plaque'), nom))),
    row(btn('✅ J’ai fini mon bureau', () => { reussi('pal-escam', body); talk('Ton bureau est magnifique !'); }, 'primary', 'pa-escam-ok'),
      btn('📐 Mission du plateau', () => { const z = h('div'); body.append(z); nombres(z, talk, [{ q: 'Déplié, le plateau mesure 120 cm sur 60 cm. Quel est son périmètre ?', a: 360, unit: 'cm', why: '120 + 60 + 120 + 60 = 360 cm.' },
        { q: 'Et son aire, en cm² ?', a: 7200, unit: 'cm²', why: '120 × 60 = 7 200 cm².' }], (ok) => ok && reussi('pal-escam-math', z)); })));
  draw();
}

// ---------- 5. le dressing des fournitures ----------
const VIT = [['🖊️', 'le stylo-plume', 650, 'écrire proprement à l’encre'], ['✏️', 'le crayon HB', 80, 'écrire et dessiner'], ['🖍️', '12 crayons de couleur', 490, 'colorier les cartes et les schémas'], ['📏', 'la latte de 30 cm', 150, 'mesurer et tracer droit'],
  ['📐', 'l’équerre', 120, 'tracer des angles droits'], ['🧭', 'le compas', 390, 'tracer des cercles'], ['🧽', 'la gomme', 90, 'effacer au crayon'], ['✂️', 'les ciseaux', 240, 'découper'], ['🖍️', '4 surligneurs', 360, 'surligner l’essentiel'], ['📓', 'le cahier A4', 220, 'écrire ses leçons']];
const ESSENT = [0, 1, 3, 4, 5, 6];
function dressing(body, talk) {
  const p = P();
  const tot = h('p', { class: 'prompt' }); const tr = h('div', { class: 'pa-trousse' });
  const maj = () => { const s = p.trousse.reduce((a, i) => a + VIT[i][2], 0); tot.textContent = `👝 Ma trousse : ${p.trousse.length} objet(s) — ${eur(s)}`; tr.replaceChildren(...p.trousse.map((i) => h('span', null, VIT[i][0]))); return s; };
  const fiche = h('div', { class: 'pa-fiche' }, 'Touche une vitrine pour voir sa fiche.');
  const vit = h('div', { class: 'pa-vit' }, ...VIT.map(([ic, n, pr, u], i) => h('button', { class: 'pa-card', type: 'button', 'data-testid': 'pa-vit-' + i, onclick: () => {
    fiche.replaceChildren(h('b', null, ic + ' ' + n), h('span', null, 'À quoi ça sert : ' + u), h('span', null, 'Prix : ' + eur(pr)),
      btn(p.trousse.includes(i) ? '↩️ Retirer de ma trousse' : '👝 Essayer dans ma trousse', () => { const k = p.trousse.indexOf(i); if (k >= 0) p.trousse.splice(k, 1); else p.trousse.push(i); save(); maj(); Sfx.tap(); fiche.lastChild.textContent = p.trousse.includes(i) ? '↩️ Retirer de ma trousse' : '👝 Essayer dans ma trousse'; }, 'primary'));
    talk(`${n} : ${u}. ${eur(pr)}.`, false); } }, h('span', { class: 'pa-ic' }, ic), h('small', null, n), h('small', { class: 'muted' }, eur(pr)))),
  h('button', { class: 'pa-card pa-or', type: 'button', 'data-testid': 'pa-stylo', onclick: () => { const box = h('div', { class: 'pa-pop' }); body.prepend(box); box.append(h('h3', null, '🌟 L’atelier du stylo doré'));
    const v = film(box, 'pal_stylo.webm', { poster: 'stylo.webp', onEnd: () => { box.append(h('p', { class: 'prompt' }, '✨ Ton stylo doré est prêt ! Il écrit tes plus belles idées.')); reussi('pal-stylo', box); } }); v.play().catch(() => {}); } }, h('span', { class: 'pa-ic' }, '🌟'), h('small', null, 'le stylo doré'), h('small', { class: 'muted' }, 'vitrine secrète')));
  body.append(h('p', { class: 'muted' }, 'Dix vitrines de fournitures… et une vitrine secrète tout en or.'), vit, fiche, tot, tr,
    row(btn('🎯 Mission trousse', () => { const s = maj(); const ok = ESSENT.every((i) => p.trousse.includes(i)) && s <= 1500;
      if (ok) { reussi('pal-trousse', body); talk(`Parfait ! Ta trousse contient tout l’essentiel pour ${eur(s)}, sans dépasser 15 €.`); }
      else talk('Mission : mets dans ta trousse le stylo-plume, le crayon, la latte, l’équerre, le compas et la gomme, sans dépasser 15 €.'); }, 'primary', 'pa-trousse-ok'),
    btn('🧮 Calculs de vitrine', () => { const z = h('div'); body.append(z); nombres(z, talk, [{ q: 'Combien coûtent 3 cahiers A4 à 2,20 € ?', a: 6.6, unit: '€', why: '3 × 2,20 € = 6,60 €.' },
      { q: 'Soumaya paie un compas (3,90 €) avec un billet de 5 €. Combien lui rend-on ?', a: 1.1, unit: '€', why: '5 € − 3,90 € = 1,10 €.' }], (ok) => ok && reussi('pal-vitrine-math', z)); })));
  maj();
}

// ---------- 6. le bureau qui change de pays ----------
const PAYS = [
  ['tokyo', '🗼 Tokyo', 'tokyo.webp', 'du masking-tape fleuri, une gomme en forme de sushi, un stylo à encre pailletée', { q: 'À Tokyo, il est 8 heures de plus qu’à Bruxelles (en hiver). Il est 10 h à Bruxelles : quelle heure est-il à Tokyo ?', a: '18 h', why: '10 h + 8 h = 18 h.' }],
  ['paris', '🗼 Paris', 'paris.webp', 'un carnet à couverture dorée, une plume et son encrier, des crayons pastel', { q: 'Quel fleuve traverse Paris ?', opts: ['La Seine', 'La Loire', 'Le Rhône', 'La Meuse'], why: 'Paris est traversée par la Seine.' }],
  ['suisse', '🏔️ La Suisse', 'suisse.webp', 'des crayons en bois de sapin, une gomme edelweiss, un carnet de randonnée', { q: 'Le Cervin mesure 4 478 m. Arrondis cette hauteur à la centaine.', a: 4500, unit: 'm', why: '4 478 est plus proche de 4 500 que de 4 400.' }],
  ['marrakech', '🕌 Marrakech', 'marrakech.webp', 'un carnet en cuir, un calame (plume en roseau), une encre couleur safran', { q: 'Marrakech se trouve au pied de quelle chaîne de montagnes ?', opts: ['L’Atlas', 'Les Alpes', 'Les Pyrénées', 'Les Andes'], why: 'Le Haut Atlas se voit depuis Marrakech.' }],
  ['londres', '🎡 Londres', 'londres.webp', 'un agenda, un stylo-plume, du papier à lettres', { q: 'Comment dit-on « crayon » en anglais ?', opts: ['pencil', 'pen', 'rubber', 'ruler'], why: 'Crayon = pencil (pen = stylo, rubber = gomme, ruler = latte).' }],
  ['maldives', '🏝️ Les Maldives', 'maldives.webp', 'un carnet étanche, des crayons aquarelle, un marque-page coquillage', { q: 'L’île mesure 800 m de long. Combien de kilomètres ? (exemple : 0,5)', a: 0.8, unit: 'km', why: '800 m = 0,8 km, car 1 km = 1 000 m.' }],
  ['newyork', '🗽 New York', 'newyork.webp', 'un bloc-notes, des surligneurs fluo, des petits papiers collants', { q: 'L’Empire State Building a 102 étages. Soumaya est au 37e. Combien d’étages reste-t-il jusqu’en haut ?', a: 65, why: '102 − 37 = 65.' }],
  ['espace', '🚀 L’espace', 'espace.webp', 'un stylo qui écrit à l’envers, un carnet magnétique, des étoiles phosphorescentes', { q: 'Quelle planète est la plus proche du Soleil ?', opts: ['Mercure', 'Vénus', 'Mars', 'La Terre'], why: 'Mercure est la planète la plus proche du Soleil.' }]];
function pays(body, talk) {
  let cur = 1;
  const img = h('img', { class: 'pa-pays-img', alt: '', src: A(PAYS[cur][2]) });
  const vid = h('video', { class: 'pa-pays-vid', muted: true, playsinline: '', preload: 'auto', src: V('pal_pays.webm') }); vid.muted = true; vids.add(vid);
  const stage = h('div', { class: 'pa-pays' }, img, vid, h('div', { class: 'pa-mol', 'aria-hidden': 'true' }, '🎡'));
  const nom = h('h3'), fourn = h('p', { class: 'muted' }), zone = h('div');
  const show = (i) => { const [k, n, f, fo, mi] = PAYS[i]; nom.textContent = n; fourn.textContent = '🧰 Les fournitures du pays : ' + fo + '.'; zone.replaceChildren(btn('🎯 Mission ' + n, () => { zone.replaceChildren();
    const done = (ok) => ok && reussi('pal-pays-' + k, zone); if (mi.opts) qcm(zone, talk, [mi], done); else nombres(zone, talk, [mi], done); }, 'primary', 'pa-pays-mission')); };
  const turn = (d) => { const nx = (cur + d + PAYS.length) % PAYS.length; Sfx.tap();
    if (PAYS[cur][0] === 'paris' && PAYS[nx][0] === 'tokyo') { vid.classList.add('on'); vid.currentTime = 0; vid.play().catch(() => {}); vid.onended = () => { vid.classList.remove('on'); }; }
    else { stage.classList.remove('spin'); void stage.offsetWidth; stage.classList.add('spin'); }
    cur = nx; setTimeout(() => { img.src = A(PAYS[cur][2]); show(cur); }, 350); talk('Le bureau part pour ' + PAYS[cur][1].slice(2) + ' !', false); };
  body.append(stage, row(btn('⟲ Molette', () => turn(-1), '', 'pa-mol-g'), btn('Tourner la molette ⟳', () => turn(1), 'primary', 'pa-mol-d')), nom, fourn, zone,
    h('div', { class: 'pa-flags' }, ...PAYS.map((x, i) => btn(x[1], () => { const d = i - cur; if (d) turn(d); }, 'small'))));
  show(cur);
}

// ---------- 7. les colis surprises ----------
const COL = [[1, '🍓🍩🐻', 'Les gommes kawaii'], [3, '🌸🎀🌷', 'Les masking-tapes fleuris'], [6, '🌈🖊️✨', 'Les stylos gel arc-en-ciel'], [9, '🐱🦊🐼', 'Les autocollants animaux'],
  [12, '📔🔒🗝️', 'Les carnets secrets'], [15, '⭐🌙☀️', 'Les tampons du ciel'], [19, '🪶🖋️📜', 'Les plumes de calligraphie'], [24, '👑✨🏆', 'La collection dorée']];
const nbPal = () => Object.keys(ES().ok).filter((k) => k.startsWith('pal-')).length;
function colis(body, talk) {
  film(body, 'pal_colis.webm', { poster: 'colis.webp', onEnd: () => reussi('pal-colis', body) });
  const n = nbPal();
  body.append(h('p', { class: 'prompt' }, `🏅 Tu as réussi ${n} mission${n > 1 ? 's' : ''} du palais. Chaque palier débloque un colis !`),
    h('div', { class: 'pa-col' }, ...COL.map(([s, ic, t]) => { const ok = n >= s; return h('button', { class: 'pa-card' + (ok ? '' : ' lock'), type: 'button', disabled: !ok, onclick: (e) => { burst(e.currentTarget); Sfx.win(); talk('Tu ouvres : ' + t + ' !'); } },
      h('span', { class: 'pa-ic' }, ok ? ic : '📦'), h('small', null, ok ? t : `${s} mission${s > 1 ? 's' : ''}`)); })));
}

// ---------- 8. le Soumaya Studio ----------
const CATA = [['un plumier', 'een pennenzak'], ['un crayon', 'een potlood'], ['une gomme', 'een gom'], ['une latte', 'een lat'], ['un cahier', 'een schrift'], ['un stylo', 'een pen'], ['des ciseaux', 'een schaar'], ['de la colle', 'lijm']];
function studio(body, talk) {
  body.append(h('img', { class: 'pa-banner', alt: 'Soumaya derrière son stand de plumiers', src: A('studio.webp') }));
  play('studio.mp3');
  const z = h('div');
  body.append(row(btn('💶 Mon commerce de plumiers', () => { z.replaceChildren(); nombres(z, talk, [
    { q: 'Soumaya fabrique 30 plumiers. Chacun lui coûte 4 €. Combien dépense-t-elle en tout ?', a: 120, unit: '€', why: '30 × 4 € = 120 €.' },
    { q: 'Elle vend chaque plumier 9 €. Combien gagne-t-elle sur UN plumier ?', a: 5, unit: '€', why: '9 € − 4 € = 5 € de bénéfice par plumier.' },
    { q: 'Elle en vend 18. Combien d’argent reçoit-elle ?', a: 162, unit: '€', why: '18 × 9 € = 162 €.' },
    { q: 'Combien de plumiers reste-t-il en stock ?', a: 12, why: '30 − 18 = 12 plumiers.' },
    { q: 'Avec ces 18 ventes, a-t-elle déjà remboursé ses 120 € ? Combien lui reste-t-il après avoir tout payé ?', a: 42, unit: '€', why: '162 € − 120 € = 42 € : elle est déjà gagnante !' },
    { q: 'Et si elle vend les 30 plumiers, quel sera son bénéfice total ?', a: 150, unit: '€', why: '30 × 5 € = 150 € (ou 270 € − 120 €).' }], (ok) => { if (ok >= 4) reussi('pal-studio', z); }); }, 'primary', 'pa-studio'),
  btn('🇳🇱 Mon catalogue FR / NL', () => { z.replaceChildren(h('div', { class: 'pa-cata' }, ...CATA.map(([f, n]) => h('div', { class: 'pa-cata-it' }, h('b', null, f), h('span', null, n), btn('🔊', () => { Voice.stop(); try { const u = new SpeechSynthesisUtterance(n); u.lang = 'nl-BE'; speechSynthesis.speak(u); } catch (e) { /* */ } }, 'small')))));
    const q = h('div'); z.append(q); qcm(q, talk, [{ q: 'Comment dit-on « un plumier » en néerlandais ?', opts: ['een pennenzak', 'een potlood', 'een schrift', 'een schaar'], why: 'Un plumier = een pennenzak.' },
      { q: 'Que veut dire « een potlood » ?', opts: ['un crayon', 'une gomme', 'un cahier', 'un stylo'], why: 'Een potlood = un crayon.' },
      { q: 'Comment écrire le prix sur le catalogue néerlandais : « 9 euros » ?', opts: ['negen euro', 'zes euro', 'tien euro', 'acht euro'], why: 'Negen = neuf.' }], (ok) => ok >= 2 && reussi('pal-catalogue', q)); })), z);
}

// ---------- 9. le bureau de la première de classe ----------
const FLASH = [['7 × 8', '56'], ['6 × 9', '54'], ['8 × 8', '64'], ['9 × 7', '63'], ['Futur : je (finir)', 'je finirai'], ['Futur : ils (aller)', 'ils iront'], ['Imparfait : nous (chanter)', 'nous chantions'],
  ['NL : de boekentas', 'le cartable'], ['NL : het potlood', 'le crayon'], ['1 km = … m', '1 000 m'], ['1/4 de 100', '25'], ['Le pluriel de « un travail »', 'des travaux']];
function premiere(body, talk) {
  body.append(h('img', { class: 'pa-banner', alt: 'Soumaya révise, Muezza dort sur son coussin', src: A('premiere.webp') }));
  // minuteur
  const aff = h('div', { class: 'pa-timer', 'data-testid': 'pa-timer' }, '⏳ 00:00'); let tm = null, rest = 0;
  const run = (min) => { clearInterval(tm); rest = min * 60; const tick = () => { if (!aff.isConnected) { clearInterval(tm); return; } const m = Math.floor(rest / 60), s = rest % 60; aff.textContent = `⏳ ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; if (rest <= 0) { clearInterval(tm); Sfx.win(); burst(aff); talk('Temps écoulé ! Bravo pour ta concentration. Fais une petite pause.'); reussi('pal-minuteur', aff); } rest--; }; tick(); tm = setInterval(tick, 1000); };
  body.append(h('h3', null, '⏱️ Mon minuteur de révision'), row(aff, btn('5 min', () => run(5), 'small'), btn('10 min', () => run(10), 'small'), btn('15 min', () => run(15), 'small'), btn('⏹️', () => { clearInterval(tm); aff.textContent = '⏳ 00:00'; }, 'small')));
  // fiches flash
  let i = 0, su = 0; const card = h('button', { class: 'pa-flash', type: 'button', 'data-testid': 'pa-flash' }); const sc = h('small', { class: 'be-score' });
  const show = (dos) => { const [r, v] = FLASH[i]; card.classList.toggle('dos', dos); card.textContent = dos ? v : r; sc.textContent = `${i + 1}/${FLASH.length} · je savais : ${su}`; };
  card.onclick = () => show(!card.classList.contains('dos'));
  const next = (ok) => { if (ok) su++; i++; if (i >= FLASH.length) { card.textContent = `🏆 ${su}/${FLASH.length} fiches sues !`; card.onclick = null; if (su >= 8) reussi('pal-flash', card); return; } show(false); };
  body.append(h('h3', null, '🃏 Mes fiches flash'), h('small', { class: 'muted' }, 'Touche la fiche pour la retourner.'), card, row(btn('✔️ Je savais', () => next(true), 'primary'), btn('🔁 À revoir', () => next(false))), sc,
    h('h3', null, '🎓 Mes missions de première de classe'), row(btn('📝 Les questions interdiocésaines', () => go('interdio'), 'primary'), btn('🎓 La salle des examens', () => { UI.closeDialog(); setTimeout(() => window.__game && window.__game.goScene('examens'), 60); }), btn('📚 Mon cahier', () => go('cahier'))));
  show(false);
}

// ---------- 10. les 12 cachettes ----------
const CACH = [[0.07, 0.62, 'Le tiroir secret du bureau', 'une clé dorée avec une breloque patte de chat'], [0.36, 0.2, 'Derrière le tableau', 'une carte au trésor roulée dans un ruban'], [0.6, 0.18, 'Le livre creux', 'des stylos gel arc-en-ciel'],
  [0.22, 0.86, 'Sous le coussin', 'une enveloppe au cachet en étoile'], [0.19, 0.44, 'Le globe qui s’ouvre', 'une boule à neige des montagnes'], [0.52, 0.88, 'La latte du plancher', 'une boîte pleine d’autocollants'],
  [0.03, 0.47, 'Le pot à crayons à double fond', 'un message secret et une loupe'], [0.94, 0.5, 'Derrière le rideau', 'une petite porte de chat avec une clochette'], [0.27, 0.36, 'Le pied de la lampe', 'un cristal en forme de crayon'],
  [0.78, 0.12, 'La boîte à chapeau', 'un carnet doré à cadenas'], [0.86, 0.36, 'Le pot de fleurs', 'une boîte à musique et son stylo ballerine'], [0.7, 0.64, 'Le bouton rose du tiroir', 'la médaille de la meilleure organisatrice']];
function cachettes(body, talk) {
  const p = P(); play('cachettes.mp3');
  const cnt = h('p', { class: 'prompt' }); const pop = h('div', { class: 'pa-reveal', hidden: true });
  const maj = () => { cnt.textContent = `🔎 Cachettes trouvées : ${p.cach.length} / 12`; };
  const hall = h('div', { class: 'pa-hall', 'data-testid': 'pa-hall' }, h('img', { src: A('hall.webp'), alt: 'Le grand hall du palais' }),
    ...CACH.map(([x, y, t, d], i) => { const b = h('button', { class: 'pa-spot' + (p.cach.includes(i) ? ' found' : ''), type: 'button', style: `left:${x * 100}%;top:${y * 100}%`, 'aria-label': 'Cachette ' + (i + 1), 'data-testid': 'pa-spot-' + i }, p.cach.includes(i) ? '✔' : '✨');
      b.onclick = () => {
        if (i === 11 && !p.cle) { talk('Ce bouton rose est verrouillé… Il faut la clé dorée cachée sous la patte de Muezza, dans les 100 tiroirs !'); Sfx.tap(); return; }
        if (!p.cach.includes(i)) { p.cach.push(i); save(); b.classList.add('found'); b.textContent = '✔'; Sfx.win(); }
        pop.hidden = false; pop.replaceChildren(h('img', { src: A(`cachette_${i + 1}.webp`), alt: t }), h('div', null, h('b', null, `${i + 1}. ${t}`), h('p', null, 'Tu as trouvé ' + d + ' !'), btn('Fermer', () => { pop.hidden = true; }, 'small')));
        talk(t + ' : tu as trouvé ' + d + ' !', false); maj();
        if (p.cach.length === 12) { reussi('pal-cachettes', hall); UI.toast('🏆 Les 12 cachettes du palais sont trouvées !'); } };
      return b; }), pop);
  body.append(h('p', { class: 'muted' }, 'Touche les petites étincelles ✨ du grand hall : chacune cache un trésor.'), hall, cnt);
  maj();
}

const TABS = [['accueil', '🏛️ Accueil', accueil], ['surprise', '🎁 La surprise de Papa', surprise], ['tiroirs', '🗄️ 100 tiroirs', tiroirs], ['train', '🚂 Train postal', train], ['escamotable', '🪄 Bureau magique', escamotable],
  ['dressing', '💎 Dressing', dressing], ['pays', '🌍 Bureau voyageur', pays], ['colis', '📦 Colis', colis], ['studio', '🧵 Soumaya Studio', studio], ['premiere', '🏆 Première de classe', premiere], ['cachettes', '🔎 12 cachettes', cachettes]];

export function open(tab = 'accueil') {
  Voice.hush(); hush(); stopAll();
  panneau('🏛️ Le Palais des Bureaux de Soumaya', TABS.map(([k, l, fn]) => [k, l, (body, talk) => { hush(); stopAll(); fn(body, talk); }]), { first: tab, sous: 'Le cadeau secret de Papa : un palais rien que pour tes fournitures.', cls: 'pa-panel' });
  const panel = document.querySelector('.pa-panel');
  if (panel) { const mo = new MutationObserver(() => { if (!panel.isConnected) { mo.disconnect(); hush(); stopAll(); } }); mo.observe(document.body, { childList: true, subtree: true }); }
}
