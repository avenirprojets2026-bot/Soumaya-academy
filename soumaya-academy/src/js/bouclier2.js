// Le Bouclier numérique, 2e partie : la Gare des données, la Ville d'Internet et la Salle des pixels.
// Voyage d'un message, données personnelles, clochette « Papa ou Maman », chemin sûr dans la ville, pièges en ligne,
// empreinte et temps d'écran, boucles de programmation, pixels et coordonnées, code secret, charte, médaille et lettre de Papa.
import { asset } from './asset.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, nombres, ordre, shuffle } from './escales_kit.js';

const BN = () => { const b = S.get(); const v = b.bn || (b.bn = {}); v.ok = v.ok || {}; return v; };
const save = () => S.save();
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
const video = (f) => h('video', { class: 'mr-video', src: asset('assets/cine/' + f), controls: true, playsinline: true });
const PANEL = 'pa-panel md-panel bn-panel';
const MISSIONS = [['voyage', '🚆 Le voyage d’un message'], ['donnees', '🔒 Mes données'], ['clochette', '🔔 La clochette'], ['chemin', '🏙️ Le chemin sûr'], ['pieges', '🎁 Les pièges'], ['empreinte', '👣 Mon empreinte'], ['ecran', '⏰ Le temps d’écran'], ['boucle', '🔁 Les boucles'], ['pixel', '🟪 Les pixels'], ['code', '🔐 Le code secret'], ['charte', '📜 Ma charte']];
function fini(k, host) { const v = BN(); if (!v.ok[k]) { v.ok[k] = Date.now(); save(); } reussi('bn-' + k, host); }
const nbOk = () => Object.keys(BN().ok).length;
const Q = (q, opts, why) => ({ q, opts, why });

// ---------- Gare : le voyage d'un message ----------
function voyage(body, talk) {
  body.append(h('div', { class: 'mr-inscription' }, '« Quand tu envoies un message à Papa, il ne vole pas tout seul : il prend le train des données ! »'));
  const z = h('div'); body.append(z);
  ordre(z, talk, 'Remets dans l’ordre le voyage de ton message, de la première à la dernière étape.', [
    { k: 0, txt: '✍️ J’écris mon message sur la tablette.' },
    { k: 1, txt: '📤 J’appuie sur « Envoyer ».' },
    { k: 2, txt: '✂️ Le message est découpé en tout petits paquets.' },
    { k: 3, txt: '📶 Les paquets partent par le Wi-Fi, les câbles et les antennes.' },
    { k: 4, txt: '🏢 Ils passent par un grand ordinateur appelé « serveur ».' },
    { k: 5, txt: '🧩 Les paquets sont remis ensemble dans le bon ordre.' },
    { k: 6, txt: '📱 Papa lit mon message sur son téléphone.' },
  ], (err) => {
    talk(err ? 'Bravo, ton message est arrivé ! Tu t’es trompée ' + err + ' fois, mais tu as trouvé.' : 'Parfait ! Ton message est arrivé du premier coup !');
    const y = h('div'); z.append(h('h3', null, '🚆 Les questions du chef de gare'), y);
    qcm(y, talk, [
      Q('Comment s’appelle le grand réseau qui relie les ordinateurs du monde entier ?', ['Internet', 'La télévision', 'Le téléphone fixe'], 'Internet relie des milliards d’appareils grâce à des câbles, des antennes et même des satellites.'),
      Q('Par où passent la plupart des données entre les continents ?', ['Par de longs câbles posés au fond des océans', 'Par la poste', 'Par des pigeons voyageurs'], 'Des câbles sous-marins traversent les océans : ils transportent presque toutes les données entre les continents.'),
      Q('Ton message est envoyé. Est-ce qu’on peut toujours le reprendre ?', ['Pas toujours : il peut être copié ou partagé avant', 'Oui, toujours', 'Il disparaît tout seul après une heure'], 'Avant d’envoyer, on réfléchit : un message envoyé peut être gardé, copié ou partagé.'),
    ], (ok) => { if (ok >= 2) fini('voyage', body); });
  });
}

// ---------- Gare : mes données personnelles ----------
const DONNEES = [['🏠 Mon adresse', 's'], ['🔑 Mon mot de passe', 's'], ['📞 Mon numéro de téléphone', 's'], ['🏫 Le nom de mon école', 's'], ['📸 Une photo de moi', 'p'], ['🎂 Ma date de naissance', 'p'], ['🎨 Ma couleur préférée', 'o'], ['🐱 Mon animal préféré', 'o'], ['📚 Le livre que j’ai aimé', 'o']];
const BAC = { s: ['🔒', 'Je garde secret'], p: ['🔔', 'Je demande d’abord à Papa ou Maman'], o: ['✅', 'Je peux le dire'] };
function donnees(body, talk) {
  body.append(h('p', { class: 'prompt' }, '🔒 Tes données personnelles, ce sont les informations qui parlent de toi. Range chaque carte dans la bonne boîte.'));
  const L = shuffle(DONNEES.slice()); let i = 0, ok = 0; const carte = h('div', { class: 'bc-screen' }), fb = h('p', { class: 'muted' });
  const suite = () => {
    if (i >= L.length) { carte.textContent = `🗂️ ${ok} / ${L.length} bien rangées !`; fb.textContent = 'Retiens : ce qui permet de te trouver (adresse, école, téléphone) ou d’entrer chez toi (mot de passe) reste secret.'; if (ok >= 7) fini('donnees', body); return; }
    carte.textContent = L[i][0];
  };
  const choix = h('div', { class: 'bn-bacs' }, ...Object.entries(BAC).map(([k, [ic, t]]) => btn(`${ic} ${t}`, () => {
    if (i >= L.length) return; const bon = L[i][1] === k;
    if (bon) { ok++; Sfx.ok(); fb.textContent = '✔️ Oui !'; } else { Sfx.tap(); fb.textContent = `➡️ Plutôt : ${BAC[L[i][1]][1]}.`; }
    i++; setTimeout(suite, 900);
  }, '', 'bn-bac-' + k)));
  body.append(carte, choix, fb); suite();
  talk('Range chaque information dans la bonne boîte.', false);
}

// ---------- Gare : la clochette « Papa ou Maman » ----------
const CLOCHE = [
  ['Un jeu te demande de créer un compte avec ton nom et ton adresse.', true, 'On sonne la clochette : un adulte doit vérifier avant de créer un compte.'],
  ['Tu veux regarder une vidéo de dessins animés que tu connais, à l’heure prévue.', false, 'Si c’est permis et prévu, pas besoin de sonner.'],
  ['Une fenêtre te demande d’acheter des pierres précieuses pour ton jeu.', true, 'Un achat, c’est toujours avec Papa ou Maman !'],
  ['Quelqu’un que tu ne connais pas t’écrit et veut devenir ton ami.', true, 'On ne parle pas avec des inconnus en ligne sans un adulte.'],
  ['Tu fais tes exercices sur le site conseillé par ta maîtresse.', false, 'Le site de l’école, tu peux l’utiliser comme on te l’a appris.'],
  ['Tu vois une image qui te fait peur.', true, 'Tu sonnes tout de suite : tu n’as rien fait de mal, un adulte t’aide.'],
  ['Une application veut savoir où tu te trouves.', true, 'Ta localisation, c’est une donnée importante : on demande à un adulte.'],
  ['Tu veux dessiner sur l’application de dessin de la tablette.', false, 'Dessiner hors ligne, c’est sans danger.'],
];
function clochette(body, talk) {
  body.append(h('div', { class: 'mr-inscription' }, '🔔 La clochette magique : quand tu hésites, tu la fais sonner… et tu vas voir Papa ou Maman !'));
  const L = shuffle(CLOCHE.slice()); let i = 0, ok = 0; const sit = h('p', { class: 'tb-q', style: 'font-size:clamp(17px,2.6vw,22px)' }), fb = h('p', { class: 'muted' });
  const cloche = h('div', { class: 'bn-cloche' }, '🔔');
  const rep = (sonne) => { if (i >= L.length) return; const [, faut, why] = L[i];
    if (sonne) { cloche.classList.remove('dring'); void cloche.offsetWidth; cloche.classList.add('dring'); Sfx.coin(); }
    if (sonne === faut) { ok++; Sfx.ok(); talk('Bravo ! ' + why, false); } else { Sfx.tap(); talk('Hmm… ' + why, false); }
    fb.textContent = why; i++; setTimeout(suite, 2400); };
  const suite = () => { if (i >= L.length) { sit.textContent = `${ok} / ${L.length} bonnes décisions !`; if (ok >= 6) fini('clochette', body); return; } sit.textContent = '📱 ' + L[i][0]; fb.textContent = ''; talk(L[i][0]); };
  body.append(cloche, sit, row(btn('🔔 Je sonne la clochette', () => rep(true), 'primary', 'bn-sonne'), btn('👍 Je peux le faire seule', () => rep(false), '', 'bn-seule')), fb);
  suite();
}

// ---------- Ville : le chemin sûr ----------
const CARREFOURS = [
  ['Tu cherches des informations sur les abeilles pour un exposé.', ['📚 Un site d’encyclopédie pour enfants', '🎰 « Gagne 1 000 € en 1 clic ! »'], 'Une encyclopédie pour enfants est une source sérieuse.'],
  ['Deux adresses de site : laquelle a l’air la plus sûre ?', ['🔒 Une adresse avec un petit cadenas, bien écrite', '⚠️ Une adresse pleine de chiffres et de fautes'], 'Le cadenas et une adresse bien écrite sont de bons indices (mais on reste prudent).'],
  ['Un bouton clignote : « Ton appareil a un virus ! Clique ici ! »', ['🚪 Je ferme la page et je préviens un adulte', '👆 Je clique vite pour réparer'], 'Ces fausses alertes veulent te faire peur pour que tu cliques.'],
  ['Tu veux une image pour décorer ton exposé.', ['🖼️ Une image libre de droits, en citant d’où elle vient', '📋 Je prends n’importe quelle photo sans rien dire'], 'Les images ont un auteur : on utilise des images autorisées et on cite la source.'],
  ['Une vidéo dit que les chats peuvent voler. Que fais-tu ?', ['🕵️ Je vérifie sur d’autres sites sérieux', '📣 Je la partage à toute la classe'], 'Avant de croire ou de partager, on vérifie.'],
];
function chemin(body, talk) {
  const L = CARREFOURS; let i = 0, ok = 0; const plan = h('div', { class: 'bn-plan' }), zone = h('div');
  const dessine = () => plan.replaceChildren(...L.map((_, k) => h('span', { class: 'bn-pas' + (k < i ? ' ok' : k === i ? ' ici' : '') }, k < i ? '🟩' : k === i ? '🧒' : '⬜')), h('span', { class: 'bn-pas' }, '🏁'));
  const suite = () => { dessine();
    if (i >= L.length) { zone.replaceChildren(h('p', { class: 'mr-frag-ok' }, `🏁 Tu as traversé la Ville d’Internet par le chemin sûr ! (${ok}/${L.length})`)); if (ok >= 4) fini('chemin', body); return; }
    const [s, opts, why] = L[i];
    zone.replaceChildren(h('p', { class: 'prompt' }, '🚦 ' + s), h('div', { class: 'bc-opts' }, ...shuffle(opts.map((o, k) => [o, k])).map(([o, k]) => btn(o, () => {
      if (k === 0) { ok++; Sfx.ok(); talk('Bon chemin ! ' + why, false); } else { Sfx.ko(); talk('Ce chemin est dangereux. ' + why, false); }
      i++; setTimeout(suite, 2300); }, '', k === 0 ? 'bn-ch-ok' : 'bn-ch-ko'))));
    talk(s); };
  body.append(h('p', { class: 'muted' }, 'À chaque carrefour, choisis la rue la plus sûre pour traverser la ville.'), plan, zone); suite();
}

// ---------- Ville : les pièges ----------
const PIEGES = [
  ['« Bravo, tu es le 1 000 000e visiteur ! Donne ton adresse pour recevoir ton cadeau. »', 'piege', 'Un faux cadeau : c’est un piège pour voler tes informations (on appelle ça l’hameçonnage).'],
  ['Une publicité au milieu d’un jeu pour une boisson sucrée.', 'pub', 'C’est une publicité : elle veut te faire acheter. Tu as le droit de ne pas cliquer.'],
  ['« Achète 500 pièces d’or pour 9,99 € ! »', 'pub', 'Un achat dans un jeu, c’est de l’argent réel : jamais sans un adulte.'],
  ['Un message de ta maîtresse dans l’application de l’école.', 'ok', 'C’est un message normal, d’une personne que tu connais, dans un outil de l’école.'],
  ['« Ton compte va être fermé ! Écris ton mot de passe ici pour le sauver. »', 'piege', 'Personne de sérieux ne te demande ton mot de passe par message.'],
  ['Une influenceuse montre un jouet et dit « Achetez-le vite ! ».', 'pub', 'Même si ça ressemble à une vidéo normale, c’est souvent de la publicité.'],
  ['Papa t’envoie une photo de Muezza endormie.', 'ok', 'Un message de Papa, rien de bizarre : tout va bien.'],
];
const ETIQ = { piege: ['🎣', 'Piège'], pub: ['📢', 'Publicité'], ok: ['✅', 'Normal'] };
function pieges(body, talk) {
  const L = shuffle(PIEGES.slice()); let i = 0, ok = 0; const ecran = h('div', { class: 'bc-screen' }), fb = h('p', { class: 'muted' });
  const suite = () => { if (i >= L.length) { ecran.textContent = `🛡️ ${ok} / ${L.length} pièges démasqués !`; if (ok >= 5) fini('pieges', body); return; } ecran.textContent = L[i][0]; fb.textContent = ''; };
  body.append(h('p', { class: 'prompt' }, '🎁 Le pêcheur de clics cache des pièges partout. Piège, publicité ou message normal ?'), ecran,
    row(...Object.entries(ETIQ).map(([k, [ic, t]]) => btn(`${ic} ${t}`, () => { if (i >= L.length) return; const [, a, why] = L[i];
      if (a === k) { ok++; Sfx.ok(); } else Sfx.tap(); fb.textContent = (a === k ? '✔️ ' : '➡️ ') + why; talk(why, false); i++; setTimeout(suite, 2600); }, '', 'bn-pg-' + k))), fb);
  suite();
}

// ---------- Ville : mon empreinte numérique ----------
function empreinte(body, talk) {
  body.append(h('div', { class: 'mr-inscription' }, '👣 Sur Internet, chaque photo, chaque message, chaque commentaire laisse une trace : c’est ton empreinte numérique.'));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    Q('Tu publies une photo drôle d’une amie sans lui demander. Que se passe-t-il ?', ['Elle peut être blessée, et la photo peut être copiée partout', 'Rien, une photo disparaît vite', 'C’est toujours permis'], 'On demande toujours l’accord avant de publier la photo de quelqu’un.'),
    Q('Avant de publier un commentaire, quelle question te poser ?', ['« Est-ce que je le dirais en face, gentiment ? »', '« Est-ce que c’est assez méchant ? »', '« Combien de personnes vont rire ? »'], 'Derrière chaque écran, il y a une vraie personne avec des émotions.'),
    Q('Que veut dire « une trace numérique » ?', ['Une information qui reste en ligne, même longtemps après', 'Une tache sur l’écran', 'Un dessin fait au doigt'], 'Ce qui est publié peut rester très longtemps.'),
    Q('Qu’est-ce qu’un pseudo ?', ['Un surnom qu’on utilise à la place de son vrai nom', 'Un mot de passe', 'Un virus'], 'Un pseudo protège ton identité : il ne doit pas contenir ton nom complet.'),
    Q('Quel pseudo est le plus prudent ?', ['Licorne_des_étoiles', 'Soumaya_Bruxelles_9ans', 'MonAdresse_rue_des_Fleurs'], 'Un bon pseudo ne dit ni ton nom, ni ton âge, ni où tu habites.'),
  ], (ok) => { if (ok >= 4) fini('empreinte', body); });
}

// ---------- Ville : le temps d'écran (maths) ----------
function ecran(body, talk) {
  body.append(h('p', { class: 'prompt' }, '⏰ Les écrans, c’est mieux avec des pauses. Calcule comme une gardienne du temps !'));
  const z = h('div'); body.append(z);
  nombres(z, talk, [
    { q: 'Soumaya joue de 16 h 15 à 16 h 50. Combien de minutes a-t-elle joué ?', a: 35, unit: 'min', why: 'De 16 h 15 à 16 h 50, il y a 35 minutes.' },
    { q: 'Elle a droit à 1 heure d’écran le mercredi. Elle a déjà utilisé 35 minutes. Combien lui reste-t-il ?', a: 25, unit: 'min', why: '60 − 35 = 25 minutes.' },
    { q: 'Après 20 minutes d’écran, on fait une pause pour regarder au loin. Combien de pauses en 1 heure ?', a: 3, unit: 'pauses', why: '60 : 20 = 3.' },
    { q: 'Une vidéo dure 12 minutes. Combien de minutes pour en regarder 3 ?', a: 36, unit: 'min', why: '3 × 12 = 36 minutes.' },
    { q: 'Samedi, Soumaya regarde un film de 1 h 30. Combien de minutes ?', a: 90, unit: 'min', why: '1 h = 60 min, + 30 min = 90 minutes.' },
  ], (ok) => { if (ok >= 4) fini('ecran', body); body.append(h('div', { class: 'ea-step' }, h('b', null, '🌳 La règle d’or'), h('p', null, 'Pas d’écran pendant les repas ni avant de dormir, et chaque jour : bouger, jouer dehors, lire et parler en famille.'))); });
}

// ---------- Pixels : les boucles ----------
const NIV_B = [
  { goal: 4, txt: 'Le robot doit avancer de 4 dalles.', sol: [['➡️', 4]] },
  { goal: 6, txt: 'Le robot doit avancer de 6 dalles, en sautant comme un kangourou (un saut = 2 dalles).', sol: [['🦘', 3]] },
  { goal: 9, txt: 'Le robot doit avancer de 9 dalles avec des sauts de 3 dalles.', sol: [['🚀', 3]] },
];
function boucle(body, talk) {
  body.append(h('div', { class: 'mr-inscription' }, '🔁 Une boucle, c’est une instruction qu’on répète : « Répète 4 fois : avance ». C’est plus court que d’écrire 4 fois « avance » !'));
  let n = 0; const z = h('div'); body.append(z);
  const niveau = () => {
    if (n >= NIV_B.length) {
      const y = h('div'); z.replaceChildren(h('h3', null, '🔁 Les questions de la programmeuse'), y);
      qcm(y, talk, [
        Q('« Répète 5 fois : avance de 2 dalles ». De combien de dalles le robot avance-t-il ?', ['10', '7', '5'], '5 × 2 = 10 dalles.'),
        Q('Le robot doit dessiner un carré. Quel programme est correct ?', ['Répète 4 fois : avance, tourne à droite', 'Répète 3 fois : avance, tourne à droite', 'Avance une seule fois'], 'Un carré a 4 côtés et 4 angles : on répète 4 fois.'),
        Q('Comment appelle-t-on une suite d’instructions dans le bon ordre ?', ['Un algorithme', 'Un pixel', 'Un écran'], 'Une recette de cuisine est aussi un algorithme !'),
        Q('Le programme ne marche pas comme prévu. Comment s’appelle l’erreur ?', ['Un bug', 'Une boucle', 'Une donnée'], 'On cherche le bug, on corrige et on réessaie : c’est normal en programmation.'),
      ], (ok) => { if (ok >= 3) fini('boucle', body); });
      return;
    }
    const L = NIV_B[n]; const [ic, fois] = L.sol[0]; const pas = L.goal / fois;
    const inp = h('input', { class: 'es-in', type: 'number', min: 1, max: 12, 'data-testid': 'bn-fois', style: 'width:5em' });
    const piste = h('div', { class: 'bn-piste' }, ...Array.from({ length: L.goal + 1 }, (_, k) => h('span', { class: 'bn-dalle' }, k === 0 ? '🤖' : k === L.goal ? '⭐' : '')));
    z.replaceChildren(h('p', { class: 'prompt' }, `Niveau ${n + 1} : ${L.txt}`), piste, h('div', { class: 'es-row' }, h('b', null, 'Répète '), inp, h('b', null, ` fois : ${ic} (${pas} dalle${pas > 1 ? 's' : ''})`), btn('▶ Lancer', () => {
      const f = +inp.value; if (!f) return; const cases = [...piste.children]; let pos = 0, k = 0;
      const tick = () => { if (k >= f) { if (pos === L.goal) { Sfx.win(); burst(z); talk('Bravo ! Ta boucle est parfaite.', false); n++; setTimeout(niveau, 1400); } else { Sfx.ko(); talk(pos > L.goal ? 'Oups, le robot est allé trop loin ! Change le nombre de répétitions.' : 'Le robot n’est pas encore arrivé. Répète plus de fois !', false); setTimeout(() => { cases.forEach((c, j) => { c.textContent = j === 0 ? '🤖' : j === L.goal ? '⭐' : ''; }); }, 1200); } return; }
        cases[Math.min(pos, L.goal)].textContent = pos === L.goal ? '⭐' : ''; pos += pas; k++; if (pos <= L.goal) { cases[pos].textContent = '🤖'; cases[pos].classList.add('on'); } Sfx.coin(); setTimeout(tick, 450); };
      tick(); }, 'primary', 'bn-lancer')));
  };
  niveau();
}

// ---------- Pixels : pixel art par coordonnées ----------
const PIX = { titre: 'un cœur', cases: ['B2', 'C2', 'E2', 'F2', 'A3', 'B3', 'C3', 'D3', 'E3', 'F3', 'G3', 'A4', 'B4', 'C4', 'D4', 'E4', 'F4', 'G4', 'B5', 'C5', 'D5', 'E5', 'F5', 'C6', 'D6', 'E6', 'D7'] };
function pixel(body, talk) {
  const COLS = 'ABCDEFG', NL = 7; const want = new Set(PIX.cases); const on = new Set();
  body.append(h('p', { class: 'prompt' }, '🟪 Une image numérique est faite de petits carrés : les pixels. Colorie les cases données par leurs coordonnées (lettre = colonne, chiffre = ligne).'),
    h('p', { class: 'bn-coords' }, PIX.cases.join(' · ')));
  const g = h('div', { class: 'bn-pixgrid' });
  g.append(h('span'), ...[...COLS].map((c) => h('b', null, c)));
  for (let r = 1; r <= NL; r++) { g.append(h('b', null, String(r)));
    for (const c of COLS) { const id = c + r; const b = h('button', { class: 'bn-px', type: 'button', 'data-id': id, onclick: () => { if (on.has(id)) { on.delete(id); b.classList.remove('on'); } else { on.add(id); b.classList.add('on'); } Sfx.tap(); } }); g.append(b); } }
  const fb = h('p', { class: 'muted' });
  body.append(g, row(btn('✅ Vérifier mon dessin', () => {
    const faux = [...g.querySelectorAll('.bn-px')].filter((b) => on.has(b.dataset.id) !== want.has(b.dataset.id));
    g.querySelectorAll('.bn-px').forEach((b) => b.classList.toggle('faux', faux.includes(b)));
    if (!faux.length) { Sfx.win(); burst(body); fb.textContent = `💖 Bravo ! Tu as dessiné ${PIX.titre} avec ${want.size} pixels.`; talk(fb.textContent, false); fini('pixel', body); }
    else { Sfx.tap(); fb.textContent = `Encore ${faux.length} case${faux.length > 1 ? 's' : ''} à corriger (en rouge).`; }
  }, 'primary', 'bn-pxok')), fb);
}

// ---------- Pixels : le code secret de Muezza ----------
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const decale = (s, d) => s.toUpperCase().replace(/[A-Z]/g, (c) => ALPHA[(ALPHA.indexOf(c) + d + 26) % 26]);
const SECRETS = [['ETOILE', 'Elle brille dans le ciel la nuit.'], ['BRAVO', 'Un mot qu’on dit quand on réussit.'], ['JE T AIME', 'Le message préféré de Papa.']];
function code(body, talk) {
  body.append(h('div', { class: 'mr-inscription' }, '🔐 Muezza a codé ses messages : il a remplacé chaque lettre par la lettre suivante de l’alphabet (A devient B, B devient C…). À toi de faire le chemin inverse !'),
    h('p', { class: 'prompt' }, '🔑 Pour décoder, chaque lettre recule d’une place dans l’alphabet. Exemple : « QBQB » → Q devient P, B devient A → « PAPA ».'), h('p', { class: 'bn-alpha' }, ALPHA.split('').map((c) => `${c}→${decale(c, -1)}`).join('  ')));
  let i = 0; const z = h('div'); body.append(z);
  const suite = () => {
    if (i >= SECRETS.length) { z.replaceChildren(h('p', { class: 'mr-frag-ok' }, '🕵️ Tous les messages sont décodés ! Les espions utilisent ce genre de code depuis plus de 2 000 ans.')); fini('code', body); return; }
    const [mot, aide] = SECRETS[i]; const inp = h('input', { class: 'es-in', type: 'text', 'data-testid': 'bn-code', autocomplete: 'off' }); const fb = h('p', { class: 'muted' }, '💡 ' + aide);
    const ok = () => { if (inp.value.trim().toUpperCase().replace(/\s+/g, ' ') === mot) { Sfx.win(); burst(z); i++; setTimeout(suite, 1200); } else { Sfx.tap(); fb.textContent = 'Pas encore… Regarde le tableau : cherche chaque lettre du code à gauche de la flèche, et écris la lettre à droite.'; } };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); });
    z.replaceChildren(h('p', { class: 'bn-secret' }, decale(mot, 1)), h('div', { class: 'es-row' }, inp, btn('Décoder', ok, 'primary', 'bn-decode')), fb);
  };
  suite();
}

// ---------- Pixels : ma charte de gardienne ----------
const REGLES = [['Je garde mes mots de passe secrets, sauf pour Papa et Maman.', 1], ['Je demande avant de publier la photo de quelqu’un.', 1], ['Je parle à un adulte si quelque chose me fait peur.', 1], ['Je vérifie une information avant de la partager.', 1], ['Je fais des pauses et je ne joue pas avant de dormir.', 1], ['Je donne mon adresse à un nouvel ami en ligne.', 0], ['Je clique sur toutes les publicités.', 0], ['Je réponds méchamment si on m’embête.', 0]];
function charte(body, talk) {
  const v = BN(); const pris = new Set(v.charte || []);
  body.append(h('p', { class: 'prompt' }, '📜 Choisis les règles de ta charte de gardienne du numérique, puis signe-la.'));
  const liste = h('div', { class: 'bn-charte' }, ...REGLES.map(([t], k) => { const b = btn((pris.has(k) ? '☑️ ' : '⬜ ') + t, () => { if (pris.has(k)) pris.delete(k); else pris.add(k); b.textContent = (pris.has(k) ? '☑️ ' : '⬜ ') + t; Sfx.tap(); }, 'bn-regle'); return b; }));
  const nom = h('input', { class: 'es-in', type: 'text', placeholder: 'Ta signature', value: v.signe || '', maxlength: 24, 'data-testid': 'bn-signe' }); const fb = h('p', { class: 'muted' });
  body.append(liste, h('div', { class: 'es-row' }, nom, btn('✍️ Signer ma charte', () => {
    const faux = REGLES.filter(([, bon], k) => pris.has(k) !== !!bon);
    if (faux.length) { Sfx.tap(); fb.textContent = `Relis bien : ${faux.length} règle${faux.length > 1 ? 's ne sont' : ' n’est'} pas encore juste${faux.length > 1 ? 's' : ''}.`; return; }
    if (!nom.value.trim()) { fb.textContent = 'N’oublie pas de signer !'; return; }
    v.charte = [...pris]; v.signe = nom.value.trim(); save(); Sfx.win(); burst(body); fb.textContent = `🛡️ Charte signée par ${v.signe}. Tu es une vraie gardienne !`; talk(fb.textContent, false); fini('charte', body);
  }, 'primary', 'bn-signer')), fb);
}

// ---------- La médaille et la lettre de Papa ----------
let lettre = null;
function ecoute() { try { if (lettre) { lettre.pause(); lettre.currentTime = 0; } Voice.stop(); lettre = new Audio(asset('assets/voice/bouclier/papa_lettre.mp3')); lettre.play().catch(() => {}); } catch (e) { /* */ } }
const LETTRE = 'Ma Soumaya, ma gardienne du numérique. Tu as appris à protéger tes secrets, à reconnaître les pièges et à donner des ordres à un robot. Internet est un monde immense, plein de belles choses à découvrir et à apprendre. Souviens-toi : si quelque chose te semble bizarre ou te fait peur, tu viens m’en parler, toujours, sans avoir peur d’être grondée. Je suis tellement fier de toi. Je t’aime. Papa.';
function medaille(body, talk) {
  const n = nbOk();
  body.append(h('p', { class: 'muted' }, `🛡️ Missions réussies : ${n} / ${MISSIONS.length}`), h('div', { class: 'bn-missions' }, ...MISSIONS.map(([k, t]) => h('span', { class: BN().ok[k] ? 'ok' : '' }, (BN().ok[k] ? '✅ ' : '⬜ ') + t))));
  if (n < 8) { body.append(h('p', { class: 'prompt' }, `🔒 Réussis au moins 8 missions pour recevoir la médaille du Bouclier (encore ${8 - n}).`)); return; }
  const v = BN(); if (!v.medaille) { v.medaille = Date.now(); save(); reussi('bn-medaille', body); }
  body.append(video('bn_medaille.webm'), h('div', { class: 'gr-lettre' }, h('h3', null, '💌 La lettre de Papa'), h('p', null, LETTRE)), row(btn('🔊 Écouter Papa', ecoute, 'primary', 'bn-papa'), btn('🖨️ Imprimer mon diplôme', imprimer, '', 'bn-imprimer')));
  setTimeout(ecoute, 600);
}
function imprimer() {
  const w = window.open('', '_blank'); if (!w) return; const d = new Date(BN().medaille || Date.now()).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' });
  w.document.write(`<!doctype html><html lang="fr"><meta charset="utf-8"><title>Gardienne du numérique</title><style>@page{size:A4 landscape;margin:12mm}body{margin:0;font-family:Georgia,serif;color:#12305e;display:grid;place-items:center;min-height:100vh}.c{width:100%;max-width:1000px;padding:48px;border:10px double #3a7bd5;border-radius:24px;text-align:center;background:linear-gradient(#f3f8ff,#fff6fb)}small{letter-spacing:6px;color:#3a7bd5}h1{font-size:42px;margin:.3em 0;color:#1d4fa0}.n{font-size:64px;color:#c2185b;display:block;margin:.2em 0}p{font-size:20px}</style><div class="c"><small>SOUMAYA ACADEMY · LE BOUCLIER NUMÉRIQUE</small><h1>🛡️ Diplôme de Gardienne du numérique</h1><p>Décerné à</p><b class="n">Soumaya</b><p>pour avoir appris à protéger ses secrets, à déjouer les pièges d’Internet et à programmer comme une vraie ingénieure.</p><small>${d}</small></div><script>setTimeout(()=>print(),400)<\/script></html>`);
  w.document.close();
}

const PAGES = {
  voyage: ['🚆 Le voyage d’un message', voyage, 'La Gare des données'],
  donnees: ['🔒 Mes données personnelles', donnees, 'La Gare des données'],
  clochette: ['🔔 La clochette « Papa ou Maman »', clochette, 'La Gare des données'],
  chemin: ['🏙️ Le chemin sûr', chemin, 'La Ville d’Internet'],
  pieges: ['🎁 Le pêcheur de clics', pieges, 'La Ville d’Internet'],
  empreinte: ['👣 Mon empreinte numérique', empreinte, 'La Ville d’Internet'],
  ecran: ['⏰ Le temps d’écran', ecran, 'La Ville d’Internet'],
  boucle: ['🔁 Les dalles des boucles', boucle, 'La Salle des pixels'],
  pixel: ['🟪 Le dessin en pixels', pixel, 'La Salle des pixels'],
  code: ['🔐 Le code secret de Muezza', code, 'La Salle des pixels'],
  charte: ['📜 Ma charte de gardienne', charte, 'La Salle des pixels'],
  medaille: ['🏅 La médaille du Bouclier', medaille, 'Le Bouclier numérique'],
};
export function open(arg = 'voyage') {
  Voice.hush(); BN();
  const p = PAGES[arg] || PAGES.voyage;
  panneau(p[0], [['x', p[0], p[1]]], { sous: p[2], cls: PANEL, onClose: () => { try { if (lettre) lettre.pause(); } catch (e) { /* */ } } });
}
