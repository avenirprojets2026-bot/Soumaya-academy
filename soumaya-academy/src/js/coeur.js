// « Le cœur caché » (prototype de Karim) : 3 salles × 3 énigmes sur le corps humain, le code du stéthoscope TOUM·TA·TOUM
// et la lettre de Papa. Progression gardée dans la sauvegarde (b.coeur).
import { asset } from './asset.js';
import { h, S, Sfx, Voice, burst, reussi, panneau } from './escales_kit.js';

const IMG = (f) => asset('assets/corps/' + f);
const C = () => { const b = S.get(); const c = b.coeur || (b.coeur = {}); c.p = c.p || [0, 0, 0]; return c; };
const save = () => S.save();
let ctx = null, son = null;
function chime(f = 660, d = 0.34, t = 0) { if (!Sfx.soundOn()) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); const a = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime + t; a.frequency.value = f; a.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.001, n); g.gain.exponentialRampToValueAtTime(0.14, n + 0.018); g.gain.exponentialRampToValueAtTime(0.001, n + d); a.start(n); a.stop(n + d); } catch (e) { /* */ } }
const beat = (k, t = 0) => chime(k === 1 ? 554 : 247, k === 1 ? 0.18 : 0.44, t);

const NAMES = ['La bibliothèque des os', 'Les jardins du souffle', 'Les miroirs des sens', 'Le bureau de Papa'];
const IMGS = ['coeur_os.webp', 'coeur_souffle.webp', 'coeur_sens.webp', 'coeur_bureau.webp'];
const BITS = ['TOUM', 'TA', 'TOUM'];
const CLUES = ['Un livre de la bibliothèque brille plus fort que les autres…', 'Le mannequin cache un jardin dans sa poitrine.', 'Cherche le symbole de la vue sur le mur.', 'Le cœur du vitrail bat au-dessus de la porte.'];
const SUITE = ['Une page indique le mannequin de verre.', 'Une bulle reflète un œil doré.', 'Le miroir te montre le vitrail du cœur.'];
// [question, options, bonne réponse (-1 = remettre dans l'ordre), explication, indice]
const QUESTS = [
  [['Une étagère pivote ! Quel os protège le cerveau ?', ['Le fémur', 'Le crâne', 'Une côte'], 1, 'Le crâne forme une boîte solide autour du cerveau.', 'Pose les mains sur ta tête.'],
    ['Plie le bras comme en gymnastique. Quelle articulation bouge entre ton épaule et ton poignet ?', ['Le coude', 'Le genou', 'La cheville'], 0, 'Le coude relie le bras à l’avant-bras.', 'Imagine que tu remontes ta main vers ton épaule.'],
    ['Muezza a mélangé les os ! Touche les parties du corps de haut en bas.', ['Crâne', 'Côtes', 'Bassin', 'Genou'], -1, 'De la tête aux jambes, tu as remis le squelette en ordre.', 'Commence par la tête, puis descends vers la poitrine.']],
  [['Une bulle d’air t’emporte ! Remets son trajet dans l’ordre, en entrant par le nez.', ['Nez', 'Trachée', 'Bronches', 'Poumons (alvéoles)'], -1, 'Au bout des petites branches des poumons, l’air arrive dans les alvéoles.', 'Le grand tube vient avant les deux branches.'],
    ['Dans les alvéoles, quel gaz de l’air passe dans le sang pour alimenter tes muscles ?', ['La vapeur d’eau', 'Le gaz carbonique', 'L’oxygène'], 2, 'Le sang transporte l’oxygène jusqu’aux muscles.', 'Son autre nom est le dioxygène.'],
    ['Après un enchaînement de gym, tu respires plus vite. Pourquoi ?', ['Mes muscles ont besoin de plus d’oxygène', 'Mes os s’allongent', 'Mes poumons disparaissent'], 0, 'À l’effort, les muscles consomment plus d’oxygène et produisent plus de gaz carbonique.', 'Pense à ce que le sang apporte aux muscles.']],
  [['Ferme les yeux un instant. Tu reconnais le grelot de Muezza. Quel sens t’a guidée ?', ['La vue', 'L’ouïe', 'L’odorat'], 1, 'Tes oreilles captent le son et ton cerveau le reconnaît.', 'Quel organe perçoit les sons ?'],
    ['Dans le noir, tu reconnais une écharpe toute douce du bout des doigts. Quel organe te renseigne ?', ['La peau', 'La langue', 'Le nez'], 0, 'La peau détecte notamment le contact et la température.', 'Cet organe recouvre tout ton corps.'],
    ['Une fraise a moins de saveur quand ton nez est bouché. Quels sens travaillent ensemble ?', ['La vue et le toucher', 'L’ouïe et la vue', 'Le goût et l’odorat'], 2, 'Ta langue détecte le goût sucré et ton nez reconnaît les arômes de la fraise.', 'L’un reconnaît le sucré, l’autre les parfums.']]];
// points sur l'image du sanctuaire : [x %, y %, cible] (0-2 salles, 3 porte, 4 Muezza, 5 clé)
const SPOTS = [[16, 38, 0], [79, 34, 1], [93, 24, 2], [50, 21, 3], [50, 46, 3], [75, 81, 4], [59, 88, 5], [28, 44, 0], [94, 43, 2]];
// texte lu par la voix de Papa (assets/voice/corps/papa_coeur.mp3)
export const LETTRE = 'Ma Soumaya, avec mon stéthoscope, j’écoute les cœurs. Mais pour savoir ce que tu as dans le tien, mon moment préféré, c’est quand tu me racontes ta journée. Ce soir, à toi de m’interroger ! Quelle question sur le corps humain vas-tu me poser ? Je t’aime. Papa';

export function open() {
  Voice.hush();
  panneau('💗 Le cœur caché', [['x', 'Le cœur caché', (body, talk) => jeu(body, talk)]], { sous: 'Le Sanctuaire du Corps Humain', cls: 'pa-panel md-panel cc2-panel' });
}

function jeu(body, talk) {
  const c = C();
  const art = h('div', { class: 'cc2-art' }), txt = h('div', { class: 'cc2-txt' });
  body.append(h('div', { class: 'cc2-wrap' }, art, txt));
  let seq = [];
  const total = () => c.p.reduce((a, b) => a + b, 0);
  const decor = (r) => { art.style.backgroundImage = `url(${IMG(r < 0 ? 'coeur_hall.webp' : IMGS[r])})`; art.classList.toggle('room', r >= 0); art.replaceChildren(h('div', { class: 'cc2-head' }, h('small', null, `SOUMAYA ✦ ${total()}/9`), h('b', null, NAMES[r] || 'Le cœur caché'))); };
  const box = (titre, texte, boutons) => { txt.replaceChildren(h('small', { class: 'cc2-titre' }, titre), h('p', null, texte), h('div', { class: 'actions wrap cc2-nav' }, ...boutons), h('p', { class: 'cc2-fb', 'aria-live': 'polite' })); };
  const note = (t) => { const f = txt.querySelector('.cc2-fb'); if (f) f.textContent = t; };
  const b = (t, fn, gold, id) => h('button', { class: 'btn ' + (gold ? 'primary' : ''), type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, t);

  function home() {
    decor(-1); const done = c.p.filter((x) => x === 3).length;
    SPOTS.forEach(([x, y, r], j) => {
      const s = h('button', { class: 'cc2-spot' + ([2, 8].includes(j) ? ' haut' : ''), type: 'button', style: `left:${x}%;top:${y}%`, 'aria-label': NAMES[r] || ['Muezza', 'La clé'][r - 4], 'data-testid': 'cc2-spot-' + j, onclick: () => { chime(); if (r < 3) room(r); else if (r === 3) door(); else if (r === 4) help(); else note('La clé est trop petite ! Muezza montre les trois passages de la patte. Touche le chat pour un indice.'); } });
      if (j < 4) s.append(h('span', { class: c.p[r] === 3 ? 'cc2-found' : 'cc2-spark' }, c.p[r] === 3 ? '✓' : '✦'));
      art.append(s);
    });
    box(`LES SECRETS DU SANCTUAIRE · ${done} / 3`, c.won ? 'Soumaya, tu peux retrouver la lettre de Papa derrière le vitrail.' : done === 3 ? 'Les trois sons sont réunis ! Touche le stéthoscope sur la porte.' : 'Soumaya, trois passages se cachent dans ce décor. Touche les reflets pour retrouver les sons de la porte.',
      [b('🐾 Indice de Muezza', help), b(c.won ? '💌 Relire la lettre' : '🚪 La porte', door, true, 'cc2-porte'), ...(c.won ? [b('🔁 Rejouer', () => { c.won = false; c.p = [0, 0, 0]; save(); home(); })] : [])]);
  }
  function help() { let n = c.p.findIndex((x) => x < 3); if (n < 0) n = 3; const s = art.querySelectorAll('.cc2-spot')[n]; if (s) s.replaceChildren(h('span', { class: 'cc2-show' }, '✦')); note('🐾 ' + CLUES[n]); chime(770); }
  function room(r) {
    decor(r); seq = []; const n = c.p[r];
    if (n === 3) { box(`FRAGMENT ${r + 1} SUR 3`, `Le son de cette salle est « ${BITS[r]} ». ${SUITE[r]}`, [b('Retour au sanctuaire', home, true), b('🔊 Réécouter', () => beat(r))]); beat(r); return; }
    const [q, opts, ans] = QUESTS[r][n]; const order = ans < 0 ? [2, 0, 3, 1] : [0, 1, 2];
    box(`ÉNIGME ${n + 1} SUR 3`, q, [...order.map((k) => b(opts[k], (e) => choose(r, k, e.currentTarget), false, 'cc2-opt-' + k)), b('💡 Un indice', () => note(QUESTS[r][c.p[r]][4]))]);
    talk(q, false);
  }
  function choose(r, k, el) {
    const n = c.p[r], q = QUESTS[r][n];
    if (q[2] < 0) { if (k !== seq.length) { note('Essaie une autre étape. ' + q[4]); Sfx.ko(); return; } seq.push(k); el.disabled = true; chime(330 + 90 * k); note(seq.map((i) => q[1][i]).join(' → ')); if (seq.length < 4) return; }
    else if (k !== q[2]) { el.disabled = true; Sfx.ko(); note(q[4]); return; }
    c.p[r]++; save(); chime(523); chime(784, 0.5, 0.15); burst(txt);
    box('BIEN VU, SOUMAYA !', q[3], [b(n === 2 ? '🔊 Récupérer le son' : 'Continuer', () => room(r), true, 'cc2-suite')]);
    talk(q[3], false);
  }
  function door() {
    if (c.won) { end(); return; }
    if (c.p.some((x) => x < 3)) { help(); return; }
    seq = [];
    box('LE STÉTHOSCOPE DE PAPA', 'Rejoue le code de la porte : TOUM · TA · TOUM', [b('👂 Écouter', listen), b('TOUM', () => tap(0), true, 'cc2-toum'), b('TA', () => tap(1), true, 'cc2-ta'), b('Retour', home)]);
    listen();
  }
  function listen() { [0, 1, 0].forEach((v, i) => beat(v, i * 0.45)); }
  function tap(v) {
    beat(v);
    if (v !== [0, 1, 0][seq.length]) { seq = []; note('Encore un essai ! Commence par TOUM.'); return; }
    seq.push(BITS[v]); note(seq.join(' · '));
    if (seq.length === 3) { c.won = true; save(); reussi('coeur-cache', txt); end(); }
  }
  function end() {
    decor(3); [392, 494, 587, 784].forEach((v, i) => chime(v, 0.8, i * 0.17));
    box('UNE ENVELOPPE À TON NOM', 'Muezza a laissé une empreinte dorée sur le bureau. Touche l’enveloppe pour l’ouvrir.', [b('💌 Ouvrir la lettre', letter, true, 'cc2-lettre')]);
    art.append(h('button', { class: 'cc2-spot', type: 'button', style: 'left:59%;top:52%', 'aria-label': 'Enveloppe', onclick: letter }, h('span', { class: 'cc2-spark' }, '✦')));
  }
  function letter() {
    chime();
    txt.replaceChildren(h('small', { class: 'cc2-titre' }, 'POUR SOUMAYA'), h('div', { class: 'cc2-lettre' }, h('p', null, 'Ma Soumaya,'), h('p', null, 'Avec mon stéthoscope, j’écoute les cœurs. Mais pour savoir ce que tu as dans le tien, mon moment préféré, c’est quand tu me racontes ta journée.'), h('p', null, 'Ce soir, à toi de m’interroger ! Quelle question sur le corps humain vas-tu me poser ?'), h('p', null, h('b', null, 'Je t’aime. Papa'))), h('div', { class: 'actions wrap cc2-nav' }, b('Retour au sanctuaire', home, true)));
    // la voix de Papa, si le fichier existe
    const url = asset('assets/voice/corps/papa_coeur.mp3');
    fetch(url, { method: 'HEAD' }).then((r) => { if (r.ok) { try { if (son) Voice.fadeOutEl(son); son = Voice.playUrl(url); } catch (e) { /* */ } } }).catch(() => {});
  }
  home();
}
