// « Le journal d'El Hikma » : Soumaya présente le JT de l'école depuis la Cité des créateurs.
// Générique animé, vidéo présentée par Soumaya (sa voix), incrustations synchronisées, bandeau défilant,
// chapitres, applaudissements, invité surprise (Papa), quiz du journal et mode prompteur (elle lit et s'enregistre).
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, S, Sfx, Voice, burst, qcm, reussi } from './escales_kit.js';

const CHAP = [[0, '🎬 Ouverture'], [12.05, '📖 Le carnet'], [25.1, '🏆 Les examens'], [37.15, '💗 Pourquoi ce jeu ?'], [48.2, '🤵 L’invité']];
// incrustations : [début, fin, image, légende]
const INC = [[3, 11.5, 'escales/intro.webp', 'SOUMAYA ACADEMY'],
  [13, 16, 'escales/carte.webp', 'Page 1 du carnet'], [16, 18.5, 'escales/carte2.webp', 'Page 2'], [18.5, 20.3, 'escales/carte3.webp', 'Page 3'], [20.3, 22, 'escales/carte4.webp', 'Page 4'],
  [22, 23.6, 'escales/gym.webp', 'Gym Academy'], [23.6, 25, 'scenes/carte_v2.webp', 'Les Mondes du Château'],
  [26.5, 32, 'scenes/salle_maths.webp', '+ de 2 000 questions'], [32, 37, 'scenes/examens.webp', 'Salle des examens'],
  [39, 45, 'scenes/ordi_papa.webp', 'Créé par Papa']];
const TIERS = [[0.6, 10.5, 'SOUMAYA', 'Présentatrice · Journal d’El Hikma'], [49.2, 57, 'PAPA', 'Invité · Créateur de Soumaya Academy']];
const TICKER = ['Soumaya Academy : 4 pages d’escales à explorer', 'Plus de 2 000 questions de 4e primaire', 'Évaluations interdiocésaines : entraînement en cours au château', 'Météo du royaume : grand soleil sur les Alpes de Cristal', 'Sport : nouvelle chorégraphie de zumba à la Gym Academy', 'Rédaction : le chat de la présentatrice a été vu sur le bureau', 'Bonne chance à toutes les élèves de P4 !'];
const PROMPT = ['Bonjour à toutes et à tous, et bienvenue au journal d’El Hikma !', 'Je m’appelle Soumaya, et aujourd’hui, je vous présente un jeu rien qu’à moi : Soumaya Academy !',
  'Tout commence dans mon carnet de voyage : quatre pages d’escales, du chalet aux Alpes de Cristal, de la Gym Academy jusqu’au jardin de la Sagesse.', 'Et derrière, il y a les Mondes du Château.',
  'Il y a plus de deux mille questions de quatrième primaire : français, maths, éveil, néerlandais et anglais.', 'Et dans la salle des examens, je m’entraîne pour les interdiocésaines.',
  'Mais pourquoi ce jeu ? C’est mon papa qui l’a créé pour moi, pour que j’apprenne en m’amusant.', 'D’ailleurs… Papa ! Viens nous rejoindre sur le plateau !', 'Merci Papa ! C’était Soumaya, pour le journal d’El Hikma. À bientôt !'];

function applause(n = 26) {
  try {
    const A = window.__jtAc || (window.__jtAc = new (window.AudioContext || window.webkitAudioContext)());
    const len = Math.floor(A.sampleRate * 0.05), buf = A.createBuffer(1, len, A.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len / 6));
    for (let k = 0; k < n * 4; k++) {
      const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 1800; f.Q.value = 0.8;
      const t = A.currentTime + Math.random() * 2.4; g.gain.value = 0.12 * (1 - (t - A.currentTime) / 3); s.connect(f).connect(g).connect(A.destination); s.start(t);
    }
  } catch (e) { /* pas d'audio */ }
}

function journal(body, talk, goQuiz) {
  const v = h('video', { class: 'jt-video', playsinline: '', preload: 'auto', 'data-testid': 'jt-video', src: asset('assets/cine/jt_elhikma.webm') });
  const live = h('div', { class: 'jt-live' }, h('i'), 'EN DIRECT'), clock = h('div', { class: 'jt-clock' });
  const logo = h('div', { class: 'jt-logo' }, h('b', null, 'JT'), h('span', null, 'd’El Hikma'));
  const tier = h('div', { class: 'jt-tier' }), inc = h('figure', { class: 'jt-inc' });
  const tick = h('div', { class: 'jt-ticker' }, h('b', null, 'INFO'), h('div', { class: 'jt-tk' }, h('span', null, [...TICKER, ...TICKER].join('   ◆   '))));
  const gen = h('div', { class: 'jt-gen', 'data-testid': 'jt-gen' }, h('div', { class: 'jt-gen-ring' }), h('div', { class: 'jt-gen-t' }, h('small', null, 'ÉCOLE EL HIKMA présente'), h('b', null, 'LE JOURNAL'), h('span', null, 'd’El Hikma')), h('button', { class: 'btn primary jt-start', type: 'button', 'data-testid': 'jt-start', onclick: () => start() }, '▶ Lancer le direct'));
  const confetti = h('div', { class: 'jt-conf' });
  const stage = h('div', { class: 'jt-stage' }, v, live, clock, logo, inc, tier, tick, confetti, gen);
  const bar = h('div', { class: 'jt-prog' }, h('i'));
  const chap = CHAP.map(([t, l], k) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'jt-ch-' + k, onclick: () => { gen.remove(); v.currentTime = t; v.play().catch(() => {}); } }, l));
  const pp = h('button', { class: 'btn small', type: 'button', 'data-testid': 'jt-pp', onclick: () => (v.paused ? v.play().catch(() => {}) : v.pause()) }, '⏯️ Pause');
  const clap = h('button', { class: 'btn small', type: 'button', 'data-testid': 'jt-clap', onclick: () => { applause(); confettis(); } }, '👏 Applaudir');
  body.append(stage, bar, h('div', { class: 'actions wrap jt-chap' }, pp, clap, ...chap));

  function confettis() { const C = ['#ff4fa3', '#ffd34f', '#4fc3ff', '#7cf29a', '#fff']; for (let i = 0; i < 40; i++) { const p = h('i', { style: `left:${Math.random() * 100}%;background:${C[i % 5]};animation-delay:${Math.random() * 0.6}s;animation-duration:${1.6 + Math.random() * 1.4}s` }); confetti.append(p); setTimeout(() => p.remove(), 3500); } }
  function start() {
    Voice.hush(); gen.classList.add('go');
    let jingle = null; try { jingle = new Audio(asset('assets/cine/jt_jingle.mp3')); jingle.volume = 0.9; jingle.play().catch(() => {}); } catch (e) { /* ignoré */ }
    setTimeout(() => { gen.remove(); v.play().catch(() => {}); }, 4800);
  }
  let shownT = '', shownI = '', papa = false;
  const upd = () => {
    const t = v.currentTime; const d = new Date(); clock.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    bar.firstChild.style.width = `${(100 * t) / (v.duration || 63)}%`;
    const ti = TIERS.find(([a, b]) => t >= a && t < b); const kt = ti ? ti[2] : '';
    if (kt !== shownT) { shownT = kt; tier.classList.toggle('on', !!ti); if (ti) tier.replaceChildren(h('b', null, ti[2]), h('span', null, ti[3])); }
    const ii = INC.find(([a, b]) => t >= a && t < b); const ki = ii ? ii[2] : '';
    if (ki !== shownI) { shownI = ki; inc.classList.toggle('on', !!ii); if (ii) inc.replaceChildren(h('img', { src: asset('assets/' + ii[2]), alt: ii[3] }), h('figcaption', null, ii[3])); }
    chap.forEach((b, k) => b.classList.toggle('primary', t >= CHAP[k][0] && (k === CHAP.length - 1 || t < CHAP[k + 1][0])));
    if (t >= 48.4 && !papa) { papa = true; confettis(); applause(18); }
    if (t < 48) papa = false;
  };
  v.addEventListener('timeupdate', upd); v.addEventListener('play', () => { pp.textContent = '⏸️ Pause'; }); v.addEventListener('pause', () => { pp.textContent = '▶️ Reprendre'; });
  v.addEventListener('ended', () => { applause(); confettis(); reussi('jt-direct', body); talk('Bravo, présentatrice ! Le direct est terminé. Passe au quiz du journal !', false); body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'jt-to-quiz', onclick: goQuiz }, '❓ Le quiz du journal'))); });
  upd();
}

function quiz(body, talk) {
  body.append(h('p', { class: 'prompt' }, '❓ As-tu bien écouté le journal d’El Hikma ?'));
  qcm(body, talk, [
    { q: 'Combien de pages d’escales compte le carnet de voyage ?', opts: ['4', '2', '6', '10'], why: 'Le carnet a 4 pages d’escales.' },
    { q: 'Combien de questions de 4e primaire le jeu contient-il ?', opts: ['Plus de 2 000', 'Environ 200', 'Exactement 500', 'Moins de 100'], why: 'Il y en a plus de deux mille !' },
    { q: 'Pour quelles évaluations Soumaya s’entraîne-t-elle dans la salle des examens ?', opts: ['Les interdiocésaines', 'Le permis vélo', 'Le CEB de 6e', 'Les olympiades'], why: 'Elle prépare les évaluations interdiocésaines de P4.' },
    { q: 'Qui a créé Soumaya Academy ?', opts: ['Son papa', 'Sa maîtresse', 'Une grande entreprise', 'Le directeur'], why: 'C’est Papa qui l’a créé pour elle.' },
    { q: 'Pourquoi Papa a-t-il créé ce jeu ?', opts: ['Pour qu’elle apprenne en s’amusant', 'Pour le vendre', 'Pour remplacer l’école', 'Pour jouer lui-même'], why: '« Pour que j’apprenne en m’amusant », et parce qu’il croit en elle.' },
    { q: 'Quelle est la dernière phrase de Papa ?', opts: ['« Je suis tellement fier de toi ! »', '« Bonne nuit ! »', '« Range ta chambre ! »', '« À demain ! »'], why: 'Papa a dit : « Je suis tellement fier de toi ! »' },
  ], (o) => { if (o >= 5) reussi('jt-quiz', body); talk(o >= 5 ? `${o}/6 : tu es une vraie journaliste !` : `${o}/6. Revois le direct et réessaie !`, false); });
}

function prompteur(body, talk) {
  body.append(h('p', { class: 'prompt' }, '🎙️ À toi de présenter ! Le texte défile sur le prompteur : lis-le à voix haute, comme une vraie présentatrice.'));
  const roll = h('div', { class: 'jt-roll' }, ...PROMPT.map((p) => h('p', null, p)));
  const box = h('div', { class: 'jt-prompt', 'data-testid': 'jt-prompt' }, roll);
  let vit = 26, raf = 0, y = 0, last = 0;
  const step = (ts) => { if (last) y += ((ts - last) / 1000) * vit; last = ts; roll.style.transform = `translateY(${-y}px)`; if (y < roll.scrollHeight + 40) raf = requestAnimationFrame(step); else stop(); };
  const go = h('button', { class: 'btn primary', type: 'button', 'data-testid': 'jt-roll-go', onclick: () => { cancelAnimationFrame(raf); y = -box.clientHeight * 0.6; last = 0; raf = requestAnimationFrame(step); } }, '▶ Démarrer le prompteur');
  const stop = () => { cancelAnimationFrame(raf); };
  const sp = h('select', { 'aria-label': 'Vitesse', onchange: (e) => { vit = +e.target.value; } }, h('option', { value: 18 }, '🐢 Lent'), h('option', { value: 26, selected: '' }, '🙂 Normal'), h('option', { value: 38 }, '🐇 Rapide'));
  // enregistrement de sa propre voix (si le micro est disponible)
  const rec = h('button', { class: 'btn', type: 'button', 'data-testid': 'jt-rec' }, '🔴 M’enregistrer'); const out = h('div', { class: 'jt-out' });
  let mr = null, chunks = [];
  rec.onclick = async () => {
    if (mr && mr.state === 'recording') { mr.stop(); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }); chunks = []; mr = new MediaRecorder(st);
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => { st.getTracks().forEach((t) => t.stop()); rec.textContent = '🔴 Recommencer'; const url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); out.replaceChildren(h('p', null, '🎧 Ton journal :'), h('audio', { controls: '', src: url })); reussi('jt-prompteur', body); talk('Superbe ! Écoute-toi : tu présentes comme une pro.', false); };
      mr.start(); rec.textContent = '⏹️ Arrêter'; go.click();
    } catch (e) { talk('Le micro n’est pas disponible ici : lis simplement le texte à voix haute !', false); go.click(); }
  };
  body.append(box, h('div', { class: 'actions wrap' }, go, sp, rec), out);
}

export function open() {
  Voice.stop();
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' }); const talk = (t) => { say.textContent = t; };
  const body = h('div', { class: 'es-body' });
  const tabs = [['direct', '📺 Le direct', (b) => journal(b, talk, () => go('quiz'))], ['quiz', '❓ Quiz du journal', quiz], ['prompteur', '🎙️ Le prompteur', prompteur]];
  const bt = tabs.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'jt-tab-' + k, onclick: () => go(k) }, l));
  function go(k) { Voice.hush(); body.querySelectorAll('video,audio').forEach((m) => m.pause()); bt.forEach((t, i) => t.classList.toggle('primary', tabs[i][0] === k)); say.textContent = ''; body.replaceChildren(); tabs.find((x) => x[0] === k)[2](body, talk); }
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel es-panel jt-panel' }, UI.closeButton(), h('h2', null, '📺 Le journal d’El Hikma'), h('small', { class: 'muted' }, 'Soumaya au bureau du JT : présente l’école et son jeu !'), h('div', { class: 'actions wrap es-tabs' }, ...bt), body, say),
    { label: 'Le journal d’El Hikma', onClose: () => { body.querySelectorAll('video,audio').forEach((m) => m.pause()); Voice.hush(); } });
  go('direct');
  const b = S.get(); b.jtVu = (b.jtVu || 0) + 1; S.save(); Sfx.chime && Sfx.chime(); void burst;
}
