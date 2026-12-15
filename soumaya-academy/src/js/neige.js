// « La clé des neiges » (prototype de Karim) : 3 cachettes × 3 énigmes sur les états de l'eau, le thermomètre magique,
// la dalle secrète (glace → eau → vapeur) et le refuge de cristal. Progression dans la sauvegarde (b.neige).
import { asset } from './asset.js';
import { h, S, Sfx, Voice, burst, reussi, panneau } from './escales_kit.js';

const IMG = (f) => asset('assets/etats/' + f);
const N = () => { const b = S.get(); const n = b.neige || (b.neige = {}); n.p = n.p || [0, 0, 0]; return n; };
const save = () => S.save();
let ctx = null;
function chime(f = 660, d = 0.34, t = 0) { if (!Sfx.soundOn()) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); const a = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime + t; a.frequency.value = f; a.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.001, n); g.gain.exponentialRampToValueAtTime(0.14, n + 0.018); g.gain.exponentialRampToValueAtTime(0.001, n + d); a.start(n); a.stop(n + d); } catch (e) { /* */ } }

const LABELS = ['La clé de glace', 'La fiole bleue', 'Le nuage', 'Le thermomètre', 'La dalle', 'L’arc-en-ciel', 'Muezza'];
const TIPS = ['Regarde la clé prisonnière du glaçon.', 'Une goutte danse dans la fiole ronde.', 'Touche le petit nuage au plafond.', 'Regarde où Soumaya pose le doigt.', 'Touche l’arc-en-ciel dans la fenêtre.'];
// [texte, options ou 'temp', bonne réponse, explication, indice]
const Q = [
  [['Règle le laboratoire au-dessus de 0 °C pour libérer la clé.', 'temp', 0, 'La glace fond et devient de l’eau liquide. C’est la fusion.', 'Déplace le curseur vers la droite.'],
    ['Peux-tu refaire un glaçon avec cette eau ?', ['Oui, en la refroidissant assez', 'Non, elle restera liquide'], 0, 'Quand l’eau liquide devient de la glace, on parle de solidification.', 'Pense au bac à glaçons du congélateur.'],
    ['Lequel de ces changements est irréversible ?', ['Faire fondre du chocolat', 'Cuire un œuf', 'Faire fondre la neige'], 1, 'Un œuf cuit ne redevient pas cru en refroidissant. Tu as gagné la clé !', 'Que peux-tu refaire durcir en refroidissant ?']],
  [['Verse l’eau dans une fiole plus large. Que change-t-elle si rien ne se perd ?', ['Sa masse', 'Sa forme', 'Son volume'], 1, 'Un liquide prend la forme du récipient. Son volume reste le même à température constante.', 'La quantité d’eau reste identique.'],
    ['Muezza voit le sel disparaître dans l’eau. Où est-il ?', ['Il est dissous dans l’eau', 'Il est devenu un gaz', 'Il a cessé d’exister'], 0, 'Le sel dissous est toujours présent, même si on ne le voit plus.', 'Il est encore dans la fiole.'],
    ['Comment retrouver les cristaux de sel ?', ['Remuer encore', 'Ajouter de l’eau', 'Laisser l’eau s’évaporer'], 2, 'L’eau s’évapore et le sel reste. Un cristal apparaît dans ton carnet !', 'Il faut laisser partir l’eau.']],
  [['Les gants de ski de Soumaya sèchent sans bouillir. Que devient l’eau ?', ['De la vapeur d’eau', 'Du vent', 'De la glace'], 0, 'L’eau liquide peut s’évaporer même à température ambiante.', 'C’est un gaz invisible.'],
    ['Que vois-tu dans ce petit nuage de pluie ?', ['De la vapeur d’eau pure', 'De minuscules gouttes d’eau'], 1, 'La vapeur d’eau est invisible. Elle peut former de fines gouttelettes en refroidissant.', 'Pense à la buée sur une vitre.'],
    ['Sur une vitre froide, la vapeur d’eau devient liquide. Quel est ce changement ?', ['La fusion', 'L’évaporation', 'La condensation'], 2, 'La condensation forme des gouttelettes. Une goutte tombe sur la dalle !', 'La fusion commence avec de la glace.']]];
const PTS = [[17, 39], [49, 39], [50, 15], [92, 35], [55, 85], [76, 20], [73, 77]], PTS_FIN = [[50, 65], [76, 37], [17, 33]];

export function open() {
  Voice.hush();
  panneau('❄️ La clé des neiges', [['x', 'La clé des neiges', (body, talk) => jeu(body, talk)]], { sous: 'Le Laboratoire des Trois États', cls: 'pa-panel md-panel cc2-panel' });
}

function jeu(body, talk) {
  const n = N();
  const art = h('div', { class: 'cc2-art' }), txt = h('div', { class: 'cc2-txt' });
  body.append(h('div', { class: 'cc2-wrap' }, art, txt));
  const b = (t, fn, gold, id) => h('button', { class: 'btn ' + (gold ? 'primary' : ''), type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, t);
  const box = (titre, contenu, boutons) => txt.replaceChildren(h('small', { class: 'cc2-titre' }, titre), h('div', { class: 'cc2-p' }, ...[].concat(contenu)), h('div', { class: 'actions wrap cc2-nav' }, ...boutons), h('p', { class: 'cc2-fb', 'aria-live': 'polite' }));
  const note = (t) => { const f = txt.querySelector('.cc2-fb'); if (f) f.textContent = t; };
  const back = () => b('Retour au labo', home);

  function stage(end = false) {
    art.style.backgroundImage = `url(${IMG(end ? 'neige_refuge.webp' : 'neige_labo.webp')})`;
    art.replaceChildren(h('div', { class: 'cc2-head' }, h('small', null, `SOUMAYA ✦ ${n.p.reduce((a, c) => a + c, 0)} / 9`), h('b', null, end ? 'Le refuge de cristal' : 'La clé des neiges')), h('div', { class: 'nj-flocons' }));
    (end ? PTS_FIN : PTS).forEach(([x, y], i) => {
      const s = h('button', { class: 'cc2-spot' + (!end && i === 3 ? ' haut' : ''), type: 'button', style: `left:${x}%;top:${y}%`, 'aria-label': end ? ['Boule à neige', 'Chalet', 'Télescope'][i] : LABELS[i], 'data-testid': (end ? 'nj-fin-' : 'nj-spot-') + i, onclick: () => { chime(); if (end) bonus(i); else visit(i); } },
        h('span', { class: !end && n.p[i] === 3 ? 'cc2-found' : 'cc2-spark' }, !end && n.p[i] === 3 ? '✓' : '✦'));
      art.append(s);
    });
  }
  function home() {
    stage();
    box('LABORATOIRE DES TROIS ÉTATS', n.p.every((v) => v === 3) ? 'La dalle est prête. Suis le doigt de Soumaya !' : 'Soumaya, qui a enfermé cette clé dans la glace ? Explore le glaçon, la fiole et le nuage pour le découvrir.',
      [b('🐾 Indice de Muezza', help, true), b('🌡️ Thermomètre', meter), ...(n.unlocked ? [b('🏔️ Mon refuge', finish)] : [])]);
  }
  function help() { let i = n.p.findIndex((v) => v < 3); if (i < 0) i = n.unlocked ? 4 : 3; note('🐾 ' + TIPS[i]); const s = art.querySelectorAll('.cc2-spot')[i < 3 ? i : i + 1]; if (s) s.replaceChildren(h('span', { class: 'cc2-show' }, '✦')); }
  function visit(i) {
    if (i < 3) return quiz(i);
    if (i === 3) return meter();
    if (i === 6) { home(); help(); return; }
    if (i === 5 && n.unlocked) return finish();
    if (n.p.some((v) => v < 3) || i === 5) { home(); help(); return; }
    order([]);
  }
  function slider(t) { const out = h('output', { class: 'nj-deg' }, t + ' °C'); const inp = h('input', { type: 'range', min: -10, max: 30, value: t, 'aria-label': 'Température', 'data-testid': 'nj-temp', class: 'nj-temp', oninput: () => { out.textContent = inp.value + ' °C'; } }); return [h('br'), out, h('br'), inp]; }
  function quiz(i) {
    const k = n.p[i];
    if (k === 3) { box(LABELS[i], 'Tu as résolu les trois énigmes de cette cachette.', [back()]); return; }
    const [t, a] = Q[i][k];
    if (a === 'temp') { const sl = slider(-8); box(`${LABELS[i]} · ${k + 1}/3`, [t, ...sl], [b('Tester', () => answer(i, +sl[3].value), true, 'nj-tester'), back()]); }
    else box(`${LABELS[i]} · ${k + 1}/3`, t, [...a.map((v, j) => b(v, () => answer(i, j), false, 'nj-opt-' + j)), back()]);
    talk(t, false);
  }
  function answer(i, k) {
    const a = Q[i][n.p[i]], idx = n.p[i];
    if (a[1] === 'temp' ? k <= 0 : k !== a[2]) { Sfx.ko(); note(a[4]); return; }
    n.p[i]++; save(); chime(523); chime(784, 0.4, 0.15); stage(); burst(txt);
    box('BRAVO, SOUMAYA !', a[3], idx === 2 ? [back()] : [b('Suite', () => quiz(i), true, 'nj-suite')]);
    talk(a[3], false);
  }
  function meter() {
    const sl = slider(5);
    const observe = () => { const t = +sl[3].value; note(t < 0 ? '❄️ Glace solide.' : t === 0 ? 'À 0 °C, la glace et l’eau liquide peuvent coexister.' : '💧 Eau liquide. Une partie peut aussi s’évaporer.'); chime(440 + t * 10); };
    box('LE THERMOMÈTRE MAGIQUE', ['Essaie plusieurs températures. Que devient l’eau pure après un long moment, à pression normale ?', ...sl], [b('👀 Observer', observe, true), back()]);
    observe();
  }
  function order(a) {
    const NAMES = ['Glace', 'Eau liquide', 'Vapeur d’eau'];
    if (a.length === 3) { n.unlocked = true; save(); reussi('neige-cle', txt); box('UN DÉCLIC SOUS TES PIEDS', 'La dalle glisse. Un escalier de lumière monte vers l’arc-en-ciel. Touche-le dans la fenêtre !', [b('✨ Ouvrir le passage', finish, true, 'nj-passage')]); return; }
    box('LA DALLE SECRÈTE', ['On chauffe de la glace jusqu’à la transformer entièrement en vapeur. Touche les trois états dans l’ordre.', h('br'), a.map((v) => NAMES[v]).join(' → ')],
      [...[2, 0, 1].filter((k) => !a.includes(k)).map((k) => b(NAMES[k], () => (k === a.length ? order([...a, k]) : note('Cherche le solide, puis le liquide et enfin le gaz.')), false, 'nj-etat-' + k)), back()]);
  }
  function finish() {
    stage(true); [392, 494, 587, 784].forEach((v, i) => chime(v, 0.8, i * 0.18));
    box('TON REFUGE SECRET', 'Muezza avait caché la clé pour te faire une surprise ! Touche la boule à neige, le chalet et le télescope.', [back(), b('🔁 Rejouer', () => { n.p = [0, 0, 0]; n.unlocked = false; save(); home(); })]);
  }
  function bonus(i) {
    if (i === 0) { const l = art.querySelector('.nj-flocons'); l.replaceChildren(...Array.from({ length: 52 }, () => h('b', { style: `left:${Math.random() * 100}%;animation-delay:-${Math.random() * 5}s;font-size:${9 + Math.random() * 14}px` }, '❄'))); }
    if (i === 1) { try { Voice.playUrl(asset('assets/voice/etats/papa_neige.mp3')); } catch (e) { /* */ } }
    const T = ['LA BOULE À NEIGE', 'UN MOT DE PAPA', 'LE TÉLESCOPE'][i];
    const X = ['Il neige dans le refuge ! Les flocons sont des cristaux de glace. À quel état de l’eau correspondent-ils ?', 'Ma Soumaya, si on pouvait mettre un souvenir de nos vacances dans cette boule à neige, lequel choisirais-tu ? Raconte-le-moi ce soir. Je t’aime, Papa.', 'Au sommet, il fait −6 °C. Dans la vallée, il fait 4 °C. De combien de degrés la température a-t-elle augmenté ?'][i];
    box(T, X, i === 1 ? [back()] : [b('Voir la réponse', () => note(i ? '10 °C ! Six degrés pour arriver à zéro, puis quatre de plus.' : 'À l’état solide !'), true), back()]);
  }
  home();
}
