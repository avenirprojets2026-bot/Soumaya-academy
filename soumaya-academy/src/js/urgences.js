// « Papa aux urgences » (épisode 1 : le cœur) : le film où Papa, urgentiste, accueille ses deux petites internes
// Soumaya et Hajar, puis les activités : compter les battements, lire le tracé, remettre les étapes dans l'ordre.
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, S, Voice, burst, shuffle, ri, qcm, reussi, nombres, ordre, encore } from './escales_kit.js';

const SV = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}, ...k) => { const e = document.createElementNS(SV, tag); for (const [x, y] of Object.entries(a)) e.setAttribute(x, y); k.forEach((c) => c != null && e.append(c)); return e; };

// sous-titres : [début, fin, qui, texte]
const SUBS = [[0.4, 8.6, 'Papa', 'Une ambulance arrive ! Mes internes, on se prépare : des gants, le stéthoscope… et un grand sourire pour rassurer le patient.'],
  [9, 10.7, 'Soumaya', 'On est prêtes, Papa !'], [11, 12.2, 'Hajar', 'C’est parti !'],
  [13.5, 22.4, 'Papa', 'Bienvenue aux urgences, mes petites internes ! Ce monsieur a fait beaucoup trop de sport : ses muscles sont épuisés. On va l’aider, ensemble.'],
  [23.4, 29.7, 'Papa', 'Soumaya, pose le stéthoscope sur son cœur. Tu entends ? Boum-boum… boum-boum.'], [30, 32.6, 'Soumaya', 'Oh ! Il bat très vite, Papa !'],
  [32.8, 34.7, 'Hajar', 'Moi aussi, je veux écouter !'], [34.9, 37.2, 'Papa', 'Chacune son tour, ma chérie.'],
  [38.5, 41.6, 'Hajar', 'Papa, c’est quoi, les petites montagnes sur l’écran ?'], [42, 47, 'Papa', 'C’est l’électrocardiogramme, ma chérie. Il dessine le courant électrique du cœur.'],
  [48.5, 52, 'Soumaya', 'Regarde, Papa ! Les pics sont très pointus !'], [52.4, 59.4, 'Papa', 'Bravo, Soumaya ! Il y a trop de potassium dans son sang. On lui donne un médicament qui protège son cœur.'],
  [60.4, 67, 'Papa', 'Pendant que le médicament agit, on surveille l’écran. Hajar, compte les battements pendant quinze secondes.'], [67.2, 68.8, 'Hajar', 'Dix-huit battements !'],
  [69, 74.7, 'Soumaya', 'Alors en une minute, ça fait dix-huit fois quatre… soixante-douze !'],
  [75.6, 81.1, 'Papa', 'Le tracé redevient normal. Son cœur est protégé. Bravo, mes internes !'], [81.4, 83.7, 'Hajar', 'Youpi ! Bravo Papa !'], [84, 85.8, 'Soumaya', 'On a réussi, Papa !']];
const CHAP = [[0, '🚑 L’ambulance'], [13, '🏥 Le patient'], [23.1, '🩺 L’auscultation'], [38.1, '📈 L’ECG'], [60.2, '🔢 Les battements'], [75.2, '🎉 Victoire']];


const SUBS2 = [[0.4, 8.7, 'Papa', 'Les filles, aujourd’hui, vous faites partie de mon équipe ! Soumaya, prends ton carnet. Hajar, prépare la console de simulation.'], [9, 10.5, 'Soumaya', 'Compris, Papa !'],
  [11.4, 13.5, 'Hajar', 'Le robot est installé, Papa !'], [13.9, 21.7, 'Papa', 'Merci, Hajar. Je vous présente Simo, notre patient de simulation. Aujourd’hui, Simo a mal au ventre.'],
  [23.5, 30.8, 'Papa', 'Je pose la sonde d’échographie. Elle envoie des sons très aigus, que nos oreilles n’entendent pas : ce sont les ultrasons.'],
  [32.5, 37.1, 'Soumaya', 'Papa, comment tu arrives à voir à l’intérieur du corps avec cette machine ?'], [37.5, 44.5, 'Papa', 'Les ultrasons rebondissent sur les organes, comme l’écho dans la montagne. Et l’ordinateur dessine une image !'],
  [45.6, 47.5, 'Hajar', 'On peut rentrer dans le corps humain ?'], [47.8, 53.1, 'Papa', 'Dans notre laboratoire magique, tout est possible ! Hajar, appuie sur le bouton !'], [53.4, 56.7, 'Hajar', 'Trois, deux, un… c’est parti !'],
  [57.6, 62.3, 'Soumaya', 'Waouh ! Voilà le foie… et là, la vésicule biliaire !'], [62.6, 66.8, 'Papa', 'Bravo ! Et regarde dedans : un petit caillou est coincé.'], [67, 69.5, 'Hajar', 'C’est pour ça que Simo a mal au ventre !'],
  [70.6, 76.4, 'Papa', 'Mission accomplie : on a trouvé la cause de la douleur. Le chirurgien va pouvoir le soigner.'], [76.6, 78.7, 'Soumaya', 'Je note tout dans mon carnet !'],
  [79.7, 84, 'Papa', 'Félicitations, mes assistantes ! Voici vos badges de l’équipe de Papa.'], [84.3, 85.7, 'Soumaya', 'Merci, Papa !'], [85.8, 87.5, 'Hajar', 'On t’aime, Papa !']];
const CHAP2 = [[0, '🏃 L’équipe'], [11, '🤖 Simo'], [23, '🔊 L’échographie'], [45.1, '🎛️ La console'], [57.2, '🚀 Le voyage'], [70.2, '✅ Mission'], [79.2, '🎖️ Les badges']];
const EP = { 1: { titre: 'Épisode 1 : le cœur', video: 'assets/cine/urg_papa_ep1.webm', subs: SUBS, chap: CHAP, ok: 'urg-film' },
  2: { titre: 'Épisode 2 : l’échographie', video: 'assets/cine/urg_papa_ep2.webm', subs: SUBS2, chap: CHAP2, ok: 'urg2-film' } };

/** Bande d'ECG de 15 secondes : n battements, type 'normal' | 'pointu' | 'rapide'. */
function ecg(n, type = 'normal', w = 640, hh = 130) {
  const base = hh * 0.62, sp = w / n; let d = `M0 ${base}`;
  for (let i = 0; i < n; i++) {
    const x = i * sp + sp * 0.18, tT = type === 'pointu' ? hh * 0.42 : hh * 0.14, tw = type === 'pointu' ? sp * 0.07 : sp * 0.14;
    d += ` L${x} ${base} Q${x + sp * 0.05} ${base - hh * 0.07} ${x + sp * 0.1} ${base}`; // P
    d += ` L${x + sp * 0.16} ${base} L${x + sp * 0.18} ${base + hh * 0.06} L${x + sp * 0.21} ${base - hh * 0.5} L${x + sp * 0.24} ${base + hh * 0.12} L${x + sp * 0.27} ${base}`; // QRS
    const t0 = x + sp * 0.36; d += type === 'pointu' ? ` L${t0} ${base} L${t0 + tw} ${base - tT} L${t0 + 2 * tw} ${base}` : ` L${t0} ${base} Q${t0 + tw} ${base - tT * 2} ${t0 + 2 * tw} ${base}`; // T
  }
  d += ` L${w} ${base}`;
  const grid = []; for (let x = 0; x <= w; x += w / 15) grid.push(sv('line', { x1: x, y1: 0, x2: x, y2: hh, stroke: '#1f5c47', 'stroke-width': 1 }));
  for (let y = 0; y <= hh; y += hh / 5) grid.push(sv('line', { x1: 0, y1: y, x2: w, y2: y, stroke: '#1f5c47', 'stroke-width': 1 }));
  return sv('svg', { viewBox: `0 0 ${w} ${hh}`, class: 'ur-ecg', role: 'img', 'aria-label': `Tracé d’ECG de 15 secondes` }, sv('rect', { width: w, height: hh, fill: '#06170f' }), ...grid, sv('path', { d, fill: 'none', stroke: '#3dff8a', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
}

function film(body, talk, n = 1) {
  const E = EP[n]; const SUBS = E.subs, CHAP = E.chap;
  const v = h('video', { class: 'ur-video', src: asset(E.video), controls: '', playsinline: '', preload: 'auto', 'data-testid': 'ur-video' });
  const sub = h('div', { class: 'ur-sub' });
  const chap = CHAP.map(([t, l], k) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'ur-ch-' + k, onclick: () => { v.currentTime = t; v.play().catch(() => {}); } }, l));
  body.append(h('div', { class: 'ur-stage' }, v, sub), h('div', { class: 'actions wrap' }, ...chap));
  let last = '';
  v.addEventListener('timeupdate', () => { const t = v.currentTime; const s = SUBS.find(([a, b]) => t >= a && t < b); const k = s ? s[3] : '';
    if (k !== last) { last = k; sub.replaceChildren(...(s ? [h('b', { class: 'ur-' + s[2].toLowerCase() }, s[2] + ' : '), s[3]] : [])); sub.classList.toggle('on', !!s); }
    chap.forEach((b, i) => b.classList.toggle('primary', t >= CHAP[i][0] && (i === CHAP.length - 1 || t < CHAP[i + 1][0]))); });
  v.addEventListener('ended', () => { reussi(E.ok, body); talk('Bravo, petite interne ! Maintenant, aide Papa avec les activités.', false); });
  v.play().catch(() => {});
}

function battements(body, talk) {
  const n = ri(15, 28);
  body.append(h('p', { class: 'prompt' }, '💓 Ce tracé dure 15 secondes (une case = 1 seconde). Compte les battements : chaque grand pic, c’est un battement !'), ecg(n));
  nombres(body, talk, [
    { q: 'Combien de battements en 15 secondes ?', a: n, why: `Il y a ${n} grands pics.` },
    { q: 'Combien de battements en 1 minute ? (1 minute = 4 × 15 secondes)', a: n * 4, why: `${n} × 4 = ${n * 4} battements par minute.` },
    { q: 'Et en 10 minutes, à ce rythme ?', a: n * 40, why: `${n * 4} × 10 = ${n * 40} battements.` },
  ], (o) => { if (o >= 2) reussi('urg-battements', body); encore(body, () => { body.replaceChildren(); battements(body, talk); }); });
}

function trace(body, talk) {
  const pics = { normal: () => ecg(18, 'normal', 480, 110), pointu: () => ecg(18, 'pointu', 480, 110), rapide: () => ecg(34, 'normal', 480, 110) };
  body.append(h('p', { class: 'prompt' }, '📈 Deviens experte du tracé, comme Papa !'));
  qcm(body, talk, shuffle([
    { q: 'Ce tracé montre des pics T très pointus. Qu’est-ce que Papa a trouvé ?', pic: pics.pointu, opts: ['Trop de potassium dans le sang', 'Un bras cassé', 'Un rhume', 'Une dent qui bouge'], why: 'Des ondes T très pointues font penser à trop de potassium : il faut protéger le cœur.' },
    { q: 'Ce cœur bat-il lentement, normalement ou très vite ?', pic: pics.rapide, opts: ['Très vite', 'Lentement', 'Il ne bat pas', 'Normalement'], why: 'Il y a beaucoup de battements en 15 secondes : le cœur bat très vite.' },
    { q: 'Ce tracé est régulier, avec de petites ondes arrondies. Comment est-il ?', pic: pics.normal, opts: ['Normal', 'Très pointu', 'Plat', 'Cassé'], why: 'Les battements sont réguliers et les ondes sont douces : c’est un tracé normal.' },
    { q: 'Que dessine l’électrocardiogramme ?', opts: ['Le courant électrique du cœur', 'Les os', 'Les pensées', 'La température'], why: 'Comme Papa l’a expliqué : l’ECG dessine le courant électrique du cœur.' },
    { q: 'Avec quel instrument Soumaya a-t-elle écouté le cœur ?', opts: ['Un stéthoscope', 'Un thermomètre', 'Une loupe', 'Une règle'], why: 'Le stéthoscope permet d’entendre « boum-boum ».' },
  ]), (o) => { if (o >= 4) reussi('urg-trace', body); encore(body, () => { body.replaceChildren(); trace(body, talk); }); });
}

function etapes(body, talk) {
  const L = ['L’ambulance arrive : on met des gants.', 'On rassure le patient avec un sourire.', 'On écoute le cœur avec le stéthoscope.', 'On fait l’électrocardiogramme.', 'On voit des pics pointus : trop de potassium.', 'On donne le médicament qui protège le cœur.', 'On compte les battements et on surveille.', 'Le tracé redevient normal !'];
  ordre(body, talk, '🧩 Remets les étapes de la mission dans l’ordre, de la première à la dernière.', L.map((txt, k) => ({ k, txt })),
    (err) => { talk(err ? `Terminé avec ${err} erreur${err > 1 ? 's' : ''}. Revois le film si besoin !` : 'Parfait ! Tu connais la mission par cœur.', false); if (err <= 1) reussi('urg-etapes', body); encore(body, () => { body.replaceChildren(); etapes(body, talk); }); });
}


function ultrasons(body, talk) {
  body.append(h('p', { class: 'prompt' }, '🔊 Le laboratoire des ultrasons : comprends comment Papa voit à l’intérieur du corps.'));
  qcm(body, talk, shuffle([
    { q: 'Que sont les ultrasons ?', opts: ['Des sons trop aigus pour nos oreilles', 'Des rayons de lumière', 'Des aimants', 'Des petits robots'], why: 'Ce sont des sons très aigus : nos oreilles ne les entendent pas, mais la machine, oui !' },
    { q: 'Que font les ultrasons quand ils touchent un organe ?', opts: ['Ils rebondissent, comme un écho', 'Ils disparaissent', 'Ils deviennent froids', 'Ils changent de couleur'], why: 'Ils rebondissent et reviennent vers la sonde, comme l’écho dans la montagne.' },
    { q: 'Quel animal se sert aussi des ultrasons pour « voir » dans le noir ?', opts: ['La chauve-souris', 'La vache', 'Le poisson rouge', 'Le chat'], why: 'La chauve-souris crie en ultrasons et écoute l’écho pour trouver son chemin.' },
    { q: 'Dans la montagne, tu cries et l’écho revient après 2 secondes. Le mur de rocher est-il plus près ou plus loin que si l’écho revenait après 1 seconde ?', opts: ['Plus loin', 'Plus près', 'À la même distance', 'On ne peut pas savoir'], why: 'Plus l’écho met de temps à revenir, plus l’obstacle est loin.' },
    { q: 'Pourquoi met-on du gel sur la sonde d’échographie ?', opts: ['Pour que les ultrasons passent bien dans la peau', 'Pour que ça sente bon', 'Pour réchauffer le patient', 'Pour décorer'], why: 'L’air bloque les ultrasons : le gel les aide à bien passer.' },
  ]), (o) => { if (o >= 4) reussi('urg2-ultrasons', body); encore(body, () => { body.replaceChildren(); ultrasons(body, talk); }); });
}

const ORG = [['🫀', 'le cœur', 'Il pompe le sang dans tout le corps.'], ['🫁', 'les poumons', 'Ils font entrer l’oxygène quand on respire.'], ['🟤', 'le foie', 'Il nettoie le sang et fabrique la bile.'], ['🟢', 'la vésicule biliaire', 'Elle garde la bile, qui aide à digérer le gras.'], ['🧠', 'le cerveau', 'Il commande tout le corps.'], ['🦴', 'le squelette', 'Il soutient et protège le corps.']];
function organes(body, talk) {
  body.append(h('p', { class: 'prompt' }, '🚀 Le voyage dans le corps : quel organe fait quoi ?'));
  qcm(body, talk, shuffle(ORG).slice(0, 5).map(([ic, n, r]) => ({ q: `${r} De quel organe s’agit-il ?`, opts: [n, ...shuffle(ORG.filter((o) => o[1] !== n)).slice(0, 3).map((o) => o[1])], why: `${ic} C’est ${n} : ${r.charAt(0).toLowerCase() + r.slice(1)}` })),
    (o) => { if (o >= 4) reussi('urg2-organes', body); encore(body, () => { body.replaceChildren(); organes(body, talk); }); });
}

function badge(body) {
  const b = S.get(); const ok = ['urg-film', 'urg-battements', 'urg-trace', 'urg-etapes', 'urg2-film', 'urg2-ultrasons', 'urg2-organes'].filter((k) => (b.escales && b.escales.ok && b.escales.ok[k]));
  const fini = ok.length === 7;
  body.append(h('div', { class: 'ur-badge' + (fini ? ' on' : '') }, h('div', { class: 'ur-badge-c' }, '🩺'), h('b', null, 'INTERNE DES URGENCES'), h('span', null, 'Équipe du Dr Bochouari'), h('small', null, fini ? 'Badge gagné ! Papa est fier de toi.' : `Missions réussies : ${ok.length} / 7`)));
  if (fini) burst(body);
}

export function open(arg = 'film') {
  Voice.hush();
  const n = arg.startsWith('ep2') ? 2 : 1; const tab = arg.replace(/^ep2-?/, '') || 'film';
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' }); const talk = (t) => { say.textContent = t; };
  const body = h('div', { class: 'es-body' });
  const TABS = n === 1
    ? [['film', '🎬 Le film', (b, t) => film(b, t, 1)], ['battements', '💓 Les battements', battements], ['trace', '📈 Lis le tracé', trace], ['etapes', '🧩 Les étapes', etapes], ['badge', '🎖️ Mon badge', badge]]
    : [['film', '🎬 Le film', (b, t) => film(b, t, 2)], ['ultrasons', '🔊 Les ultrasons', ultrasons], ['organes', '🚀 Les organes', organes], ['badge', '🎖️ Mon badge', badge]];
  const bt = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'ur-tab-' + k, onclick: () => go(k) }, l));
  const other = h('button', { class: 'btn small ghost', type: 'button', 'data-testid': 'ur-other', onclick: () => { UI.closeDialog(); setTimeout(() => open(n === 1 ? 'ep2' : 'film'), 60); } }, n === 1 ? '➡️ Épisode 2' : '⬅️ Épisode 1');
  function go(k) { body.querySelectorAll('video').forEach((m) => m.pause()); bt.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); say.textContent = ''; body.replaceChildren(); (TABS.find((x) => x[0] === k) || TABS[0])[2](body, talk); }
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel es-panel ur-panel' }, UI.closeButton(), h('h2', null, '🚑 Papa aux urgences — ' + EP[n].titre), h('small', { class: 'muted' }, 'Soumaya et Hajar, petites assistantes dans l’équipe de Papa.'), h('div', { class: 'actions wrap es-tabs' }, ...bt, other), body, say),
    { label: 'Papa aux urgences', onClose: () => { body.querySelectorAll('video').forEach((m) => m.pause()); } });
  go(tab);
}
