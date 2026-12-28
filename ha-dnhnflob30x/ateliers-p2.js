// Hajar Academy — ateliers de niveau P2.
// Ils remplacent les ateliers de niveau P4 : app.js appelle window.__p2.ouvrir(panneau) avant son propre aiguillage.
// Limites (référentiel FWB, mathématiques P2) : nombres ≤ 100, tables de 2, 5 et 10, doubles ≤ 20,
// moitiés et quarts d'un objet partagé, unités m, cm, kg, l, €, h et min, heures et demi-heures.
// app.js fournit ses outils dans window.__p2h : Y (dialogue), K (bouton fermer), i (élément), Lt (réponse au clavier),
// se (choix, la bonne réponse en premier), T et R (fête), W (voix), B (couper la voix), k (partie), O (sauver).
(() => {
  const H = window.__p2h;
  if (!H) return;
  const { i } = H;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const un = (l) => l[R(0, l.length - 1)];
  const mele = (l) => { const t = l.slice(); for (let j = t.length - 1; j > 0; j--) { const n = R(0, j); [t[j], t[n]] = [t[n], t[j]]; } return t; };
  const s1 = (n) => (n > 1 ? 's' : '');
  const maj = (t) => t[0].toUpperCase() + t.slice(1);
  const bouton = (t, f, cl = 'btn') => i('button', { class: cl, type: 'button', onclick: f }, t);
  const NS = 'http://www.w3.org/2000/svg';
  const v = (tag, at = {}, ...en) => { const e = document.createElementNS(NS, tag); for (const [c, x] of Object.entries(at)) e.setAttribute(c, x); en.forEach((x) => x != null && e.append(x)); return e; };
  const dessin = (w, h, ...en) => v('svg', { viewBox: `0 0 ${w} ${h}`, class: 'p2-svg', style: `width:min(${w * 1.5}px,100%);max-height:38vh` }, ...en);

  const css = document.createElement('style');
  css.textContent = `
  .p2-svg{display:block;margin:6px auto;background:#fffdf6;border-radius:16px;box-shadow:0 3px 10px #0003}
  .p2-pic{font-size:clamp(28px,6vw,46px);text-align:center;line-height:1.3;margin:6px 0}
  .p2-zone{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;margin:10px 0}
  .p2-total{font-size:clamp(20px,4vw,30px);font-weight:800;text-align:center;margin:6px 0}
  .p2-piece{display:inline-flex;align-items:center;justify-content:center;font-weight:800;color:#2b2440;border:3px solid #0003;cursor:pointer;font-family:inherit;background:#f4d37a;padding:0}
  .p2-piece.r{width:58px;height:58px;border-radius:50%;font-size:17px;background:radial-gradient(circle,#f7e7b0 55%,#c9ced8 57%)}
  .p2-piece.b{width:104px;height:56px;border-radius:8px;font-size:20px}
  .p2-grille{display:grid;gap:3px;justify-content:center;margin:10px auto;touch-action:manipulation}
  .p2-case{width:clamp(34px,8.5vw,50px);height:clamp(34px,8.5vw,50px);border:1px solid #b9b2d6;border-radius:6px;background:#fffdf6;color:#2b2440;font-size:24px;padding:0;cursor:pointer}
  .p2-case.axe{border-right:5px dashed #e0407a}
  .p2-rang{display:inline-flex;margin:3px;padding:8px 14px;border-radius:14px;background:#fffdf6;color:#2b2440;font-weight:700}`;
  document.head.append(css);

  // ——— progression : une étoile bonus la première fois qu'un jeu est réussi ———
  const partie = () => { const e = H.k(); return (e.p2 = e.p2 || { ok: {} }); };
  const reussi = (id, hote) => { const p = partie(); if (!p.ok[id]) { p.ok[id] = 1; const e = H.k(); e.bonusStars = (e.bonusStars || 0) + 2; e.coins += 4; } H.O(); H.T(); H.R(hote); };

  // Indices lus par aide.js : une phrase par jeu quand la règle générale d'aide.js ne suffit pas.
  const INDICES = {
    lire: 'Compte les barres : ce sont les dizaines. Puis compte les petits cubes : ce sont les unités.',
    comparer: 'La bouche du crocodile s’ouvre toujours vers le plus grand nombre.',
    compterPieces: 'Commence par le plus gros billet, puis ajoute les autres un par un.',
    groupes: 'Compte d’abord les groupes, puis les objets dans un groupe. On écrit : groupes × objets.',
    bonCalcul: 'On ajoute : +. On enlève ou on compare : −. Des groupes pareils : ×. On partage en deux : la moitié.',
    recipients: 'Imagine que tu remplis l’objet avec une bouteille d’eau : faut-il plus ou moins d’une bouteille ?',
    plusLourd: 'La balance descend du côté le plus lourd.',
    solides: 'Imagine l’objet dans tes mains : est-ce qu’il roule ? Est-ce qu’il a des coins ?',
    faces: 'Prends une vraie boîte et touche : les faces sont plates, les arêtes sont les bords, les sommets sont les coins.',
    parts: 'Compte toutes les parts, puis compte les parts orange.',
    figures: 'Compte les côtés : sont-ils droits ? Sont-ils tous de la même longueur ?',
    cotes: 'Suis le bord de la figure avec ton doigt et compte les côtés droits et les coins.',
    tour: 'Pars d’un coin et compte chaque petit côté, jusqu’à revenir au départ.',
    surface: 'Compte les carreaux bleus ligne par ligne.',
    compareTour: 'Compare les deux nombres de pas : regarde d’abord les dizaines.',
    unites: 'Mètre et centimètre : longueur. Kilo : poids. Litre : liquide. Heure et minute : temps.',
    mesurer: 'Regarde le nombre écrit sous le bout du ruban.',
    vormen: 'Dis le mot à voix haute : il ressemble parfois au mot français.',
    phrase: 'Une phrase commence par une majuscule et finit par un point.',
    natures: 'Le nom : on peut dire « le » ou « la » devant. Le verbe : ce que l’on fait. L’adjectif : comment est la chose.',
    sujet: 'Demande « Qui est-ce qui … ? ». Un garçon : il. Une fille : elle. Plusieurs : ils ou elles. Et moi : nous.',
    infinitif: 'Dis « il faut … » devant : il faut chanter, il faut finir.',
    quand: 'Cherche le petit mot de temps : hier, maintenant, demain…',
    motsOutils: 'Ferme les yeux et pense au mot déjà vu dans un livre.',
    bienEcrit: 'Dis le mot lentement et écoute le son qui manque.',
    accords: 'Un seul ou plusieurs ? Avec plusieurs, le verbe finit souvent par -nt et l’adjectif par -s.',
    undes: 'Avec « des » ou « les », il y en a plusieurs : regarde bien la fin du mot.',
    determinants: 'Un garçon : le. Une fille : la. Plusieurs : les. Devant a, e, i, o, u : l’.',
    jours: 'Récite les jours, les mois ou les saisons dans l’ordre.',
    autrefois: 'Demande-toi : est-ce que je peux encore voir cela aujourd’hui ?',
    loupe: 'Imagine que tu regardes avec une grosse loupe.',
    paysages: 'Ferme les yeux et imagine que tu te promènes dans cet endroit.',
    riviere: 'Suis l’eau : elle descend de la montagne jusqu’à la mer.',
    moments: 'Pense à ta journée : le matin, le midi, l’après-midi, le soir.',
    famille: 'Pense à ta propre famille et cherche qui est cette personne.',
    images: 'Sur un écran, on réfléchit, on garde ses secrets et on demande à un adulte.',
    espace: 'Pense au ciel : que vois-tu le jour ? Que vois-tu la nuit ?',
    jourNuit: 'Le côté de la Terre tourné vers le Soleil est éclairé. L’autre côté est dans le noir.',
    gestes: 'Cherche le geste qui protège la mer et les animaux.',
    temperature: 'Plus le nombre de degrés est grand, plus il fait chaud.',
  };
  const FRANCAIS = ['present', 'feminin'];

  // Série de questions sans répétition. clavier = réponse au clavier, sinon choix multiples.
  const serie = (consigne, gen, { n = 6, clavier = false } = {}) => (hote, dire, id) => {
    const lance = () => {
      let qs;
      if (Array.isArray(gen)) qs = mele(gen).slice(0, n).map((x) => (typeof x === 'function' ? x() : x));
      else { qs = []; const vus = new Set(); for (let t = 0; qs.length < n && t < 200; t++) { const q = gen(qs.length); const c = q.cle || q.q; if (!vus.has(c)) { vus.add(c); qs.push(q); } } }
      const z = i('div', { 'data-indice': INDICES[id], 'data-matiere': FRANCAIS.includes(id) ? 'francais' : null });
      hote.replaceChildren(i('p', { class: 'prompt' }, consigne), z);
      dire(consigne, false);
      const fin = (ok) => { if (ok >= Math.ceil(qs.length * 0.7)) reussi(id, hote); hote.append(i('div', { class: 'actions' }, bouton('🔁 Encore', lance, 'btn primary'))); };
      (clavier ? H.Lt : H.se)(z, dire, qs, fin);
    };
    lance();
  };
  const q = (texte, opts, why, pic) => ({ q: texte, opts: opts.map(String), why, pic });
  const nb = (texte, a, why, pic) => ({ q: texte, a, why, pic, domain: 'operations' });
  const image = (t) => () => i('div', { class: 'p2-pic' }, t);
  // deux erreurs plausibles, jamais négatives ni au-dessus de 100
  const faux = (r, ...pistes) => { const l = []; for (const x of [...mele(pistes), r + 1, r - 1, r + 2]) if (x >= 0 && x <= 100 && x !== r && !l.includes(x) && l.length < 2) l.push(x); return [r, ...l]; };

  // Manipulation : jeu(tour, suite) dessine un défi et appelle suite(true/false)
  const defis = (consigne, n, jeu, aide) => (hote, dire, id) => {
    let tour = 0, ok = 0;
    const suivant = () => {
      if (tour >= n) { hote.replaceChildren(i('p', { class: 'prompt' }, `${ok} / ${n} réussis !`), i('div', { class: 'actions' }, bouton('🔁 Encore', () => { tour = 0; ok = 0; suivant(); }, 'btn primary'))); if (ok >= Math.ceil(n * 0.7)) reussi(id, hote); return; }
      const z = i('div'), astuce = i('p', { class: 'aide-msg', hidden: true, 'aria-live': 'polite' }, `💡 ${aide}`);
      let dernier = consigne;
      const dit = (t, ...reste) => { dernier = t; dire(t, ...reste); };
      hote.replaceChildren(i('p', { class: 'muted' }, `${consigne} (${tour + 1}/${n})`),
        i('div', { class: 'aide-barre' }, bouton('🔊 Écouter', () => H.W(dernier, { force: true }), 'btn small'), bouton('💡 Indice', () => { astuce.hidden = false; }, 'btn small'), astuce), z);
      let fini = false;
      jeu(z, dit, (juste) => { if (fini) return; fini = true; tour++; if (juste) { ok++; H.T(); } setTimeout(() => z.isConnected && suivant(), 2400); });
    };
    suivant();
  };
  // Deux essais : la première erreur donne un indice, la deuxième montre la réponse.
  const essais = (dire, suite) => { let e = 0; return (juste, bravo, indice, reponse) => { if (juste) { dire('Bravo ! ' + bravo); suite(true); } else if (++e < 2) dire('Pas encore. ' + indice); else { dire(reponse); suite(false); } }; };

  // ——— dessins ———
  const PIECES = [[1, 'r'], [2, 'r'], [5, 'b', '#cfd6d3'], [10, 'b', '#f3a08e'], [20, 'b', '#9cc3ef'], [50, 'b', '#f5b567']];
  const piece = (val, f) => { const p = PIECES.find((x) => x[0] === val); return i('button', { class: 'p2-piece ' + p[1], type: 'button', style: p[2] ? `background:${p[2]}` : '', 'aria-label': `${val} euros`, onclick: f }, `${val} €`); };
  const monnaie = (l) => () => i('div', { class: 'p2-zone' }, ...l.map((x) => piece(x)));
  const barres = (d, u) => { const e = []; for (let a = 0; a < d; a++) { e.push(v('rect', { x: 10 + a * 20, y: 10, width: 15, height: 100, rx: 4, fill: '#8a6be0', stroke: '#4b3a8a' })); for (let b = 1; b < 10; b++) e.push(v('line', { x1: 10 + a * 20, x2: 25 + a * 20, y1: 10 + b * 10, y2: 10 + b * 10, stroke: '#fff', 'stroke-width': 1 })); } for (let a = 0; a < u; a++) e.push(v('rect', { x: 215 + (a % 3) * 22, y: 18 + Math.floor(a / 3) * 30, width: 16, height: 16, rx: 3, fill: '#ffb43a', stroke: '#a86a00' })); return dessin(290, 120, ...e); };
  const horloge = (h, m) => { const e = [v('circle', { cx: 100, cy: 100, r: 92, fill: '#fff', stroke: '#8a6be0', 'stroke-width': 7 })]; for (let a = 1; a <= 12; a++) { const t = v('text', { x: 100 + 74 * Math.sin(a * Math.PI / 6), y: 107 - 74 * Math.cos(a * Math.PI / 6), 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#2b2440' }); t.textContent = a; e.push(t); } const g = (deg, l, w, c) => v('line', { x1: 100, y1: 100, x2: 100 + l * Math.sin(deg * Math.PI / 180), y2: 100 - l * Math.cos(deg * Math.PI / 180), stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }); e.push(g((h % 12) * 30 + m / 2, 42, 9, '#e0407a'), g(m * 6, 64, 5, '#3b2d7a'), v('circle', { cx: 100, cy: 100, r: 6, fill: '#2b2440' })); return dessin(200, 200, ...e); };
  const FIG = {
    'un carré': [4, () => v('rect', { x: 50, y: 20, width: 100, height: 100, fill: '#b07cff' })],
    'un rectangle': [4, () => v('rect', { x: 25, y: 35, width: 150, height: 70, fill: '#5fd3f3' })],
    'un triangle': [3, () => v('polygon', { points: '100,18 175,120 25,120', fill: '#ff9ad5' })],
    'un disque': [0, () => v('circle', { cx: 100, cy: 70, r: 54, fill: '#ffd23f' })],
  };
  const figure = (n) => () => dessin(200, 140, FIG[n][1]());
  const part = (n, col, forme = 'rond') => { const e = []; for (let a = 0; a < n; a++) { const f = a < col ? '#ff9a5c' : '#fff3dd'; if (forme === 'rond') { const p = (x) => [90 + 70 * Math.sin(x * 2 * Math.PI / n), 80 - 70 * Math.cos(x * 2 * Math.PI / n)].map((y) => y.toFixed(1)); e.push(v('path', { d: `M90 80L${p(a)}A70 70 0 0 1 ${p(a + 1)}Z`, fill: f, stroke: '#7a4a14', 'stroke-width': 3 })); } else e.push(v('rect', { x: 20 + a * (140 / n), y: 45, width: 140 / n, height: 70, fill: f, stroke: '#7a4a14', 'stroke-width': 3 })); } return dessin(180, 160, ...e); };
  const graduation = (cm) => { const e = [v('rect', { x: 10, y: 40, width: cm * 26, height: 14, rx: 6, fill: '#e0407a' }), v('rect', { x: 2, y: 62, width: 280, height: 44, rx: 5, fill: '#ffe9a8', stroke: '#a88a30' })]; for (let a = 0; a <= 10; a++) { e.push(v('line', { x1: 10 + a * 26, x2: 10 + a * 26, y1: 62, y2: 78, stroke: '#2b2440', 'stroke-width': 2 })); const t = v('text', { x: 10 + a * 26, y: 96, 'text-anchor': 'middle', 'font-size': 14, fill: '#2b2440' }); t.textContent = a; e.push(t); } return dessin(286, 116, ...e); };
  const quadri = (l, h, plein = false) => { const e = []; for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) e.push(v('rect', { x: 20 + x * 26, y: 20 + y * 26, width: 26, height: 26, fill: plein ? '#cfe8ff' : '#fff', stroke: '#b9b2d6' })); e.push(v('rect', { x: 20, y: 20, width: l * 26, height: h * 26, fill: 'none', stroke: '#e0407a', 'stroke-width': 5 })); return dessin(40 + l * 26, 40 + h * 26, ...e); };

  // ——— données ———
  const PRENOMS = ['Hajar', 'Soumaya', 'Zakaria', 'Papa', 'Maman'];
  const PERS = ['je', 'tu', 'elle', 'nous', 'vous', 'ils'];
  const VERBES = {
    être: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
    aller: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], faire: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
    dire: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'],
  };
  const ER = { chanter: 'une chanson', jouer: 'dans la cour', danser: 'sur la scène', regarder: 'les étoiles', dessiner: 'un chat', sauter: 'très haut', marcher: 'dans la forêt', donner: 'une fleur', parler: 'à Muezza', trouver: 'un trésor' };
  const SUITE = { être: 'à la maison', avoir: 'un beau livre', aller: 'à l’école', faire: 'un dessin', dire: 'bonjour' };
  const conj = (inf) => VERBES[inf] || ['e', 'es', 'e', 'ons', 'ez', 'ent'].map((t) => inf.slice(0, -2) + t);

  const problemes = [
    () => { const a = R(12, 45), b = R(5, 30); return nb(`${un(PRENOMS)} a ${a} perles et en reçoit ${b}. Combien de perles en tout ?`, a + b, `${a} + ${b} = ${a + b}.`); },
    () => { const a = R(20, 60), b = R(3, 15); return nb(`Il y a ${a} oiseaux dans l’arbre. ${b} s’envolent. Combien en reste-t-il ?`, a - b, `${a} − ${b} = ${a - b}.`); },
    () => { const a = R(3, 9), b = un([2, 5, 10]); return nb(`Hajar prépare ${a} paquets de ${b} biscuits. Combien de biscuits ?`, a * b, `${a} × ${b} = ${a * b}.`); },
    () => { const a = R(4, 12), b = R(3, 9); return nb(`Un livre coûte ${a} € et un jeu ${b} €. Combien paie-t-on ?`, a + b, `${a} + ${b} = ${a + b} €.`); },
    () => { const p = R(3, 9); return nb(`Hajar achète un ballon à ${p} €. Elle donne un billet de 10 €. Combien lui rend-on ?`, 10 - p, `10 − ${p} = ${10 - p} €.`); },
    () => { const a = R(2, 10); return nb(`Hajar et Soumaya se partagent ${2 * a} billes. Chacune en a autant. Combien de billes chacune ?`, a, `La moitié de ${2 * a}, c’est ${a}.`); },
    () => { const a = R(14, 40), b = R(3, 12); return nb(`Hajar a ${a} images. Soumaya en a ${b} de plus. Combien d’images a Soumaya ?`, a + b, `${a} + ${b} = ${a + b}.`); },
    () => { const a = R(2, 5), b = R(2, 5), c = R(2, 5); return nb(`Au marché : des pommes à ${a} €, du pain à ${b} € et du lait à ${c} €. Combien en tout ?`, a + b + c, `${a} + ${b} + ${c} = ${a + b + c} €.`); },
    () => { const h = R(1, 9), d = R(1, 3); return nb(`La fête commence à ${h} heure${s1(h)} et dure ${d} heure${s1(d)}. À quelle heure finit-elle ?`, h + d, `${h} + ${d} = ${h + d} heures.`); },
    () => { const a = R(20, 50), b = R(5, 19); return nb(`La tour de Hajar mesure ${a} cm. Elle ajoute un bloc de ${b} cm. Quelle est sa hauteur, en cm ?`, a + b, `${a} + ${b} = ${a + b} cm.`); },
  ];

  // ——— manipulations ———
  const boulier = defis('Construis le nombre avec des dizaines et des unités.', 5, (z, dire, suite) => {
    const but = R(12, 99), juge = essais(dire, suite); let d = 0, u = 0;
    const pic = i('div'), tot = i('div', { class: 'p2-total' });
    const maj2 = () => { pic.replaceChildren(barres(d, u)); tot.textContent = `${d} dizaine${s1(d)} et ${u} unité${s1(u)}`; };
    const plus = (a, b) => () => { d = Math.max(0, Math.min(9, d + a)); u = Math.max(0, Math.min(9, u + b)); maj2(); };
    z.append(i('p', { class: 'prompt' }, `Montre le nombre ${but}.`), pic, tot,
      i('div', { class: 'actions wrap' }, bouton('− 1 dizaine', plus(-1, 0)), bouton('+ 1 dizaine', plus(1, 0)), bouton('− 1 unité', plus(0, -1)), bouton('+ 1 unité', plus(0, 1))),
      i('div', { class: 'actions' }, bouton('✅ C’est prêt', () => juge(10 * d + u === but, `${but}, c’est ${Math.floor(but / 10)} dizaines et ${but % 10} unités.`, `Tu as fait ${10 * d + u}. Regarde le premier chiffre : ce sont les dizaines.`, `${but}, c’est ${Math.floor(but / 10)} dizaines et ${but % 10} unités.`), 'btn primary')));
    maj2(); dire(`Montre le nombre ${but}.`);
  }, 'Le premier chiffre montre les dizaines, le deuxième montre les unités.');

  const payer = defis('Touche les pièces et les billets pour payer le juste prix.', 5, (z, dire, suite) => {
    const [ic, nom] = un([['🧸', 'l’ours'], ['📕', 'le livre'], ['🎒', 'le cartable'], ['⚽', 'le ballon'], ['🎨', 'les peintures'], ['🚲', 'le vélo']]);
    const prix = nom === 'le vélo' ? R(60, 99) : R(6, 48), juge = essais(dire, suite); let main = [];
    const tas = i('div', { class: 'p2-zone', style: 'min-height:66px' }), tot = i('div', { class: 'p2-total' });
    const aff = () => { tas.replaceChildren(...main.map((x, j) => piece(x, () => { main.splice(j, 1); aff(); }))); tot.textContent = `Dans ta main : ${main.reduce((a, b) => a + b, 0)} €`; };
    z.append(i('p', { class: 'prompt' }, `${ic} ${maj(nom)} coûte${nom.startsWith('les') ? 'nt' : ''} ${prix} €.`), tas, tot, i('p', { class: 'muted' }, 'Touche une pièce de ta main pour la reprendre.'),
      i('div', { class: 'p2-zone' }, ...PIECES.map(([x]) => piece(x, () => { if (main.length < 12) { main.push(x); aff(); } }))),
      i('div', { class: 'actions' }, bouton('🛒 Payer', () => { const t = main.reduce((a, b) => a + b, 0); juge(t === prix, `Tu as payé ${prix} €.`, t > prix ? `Tu donnes ${t - prix} € de trop.` : `Il manque ${prix - t} €.`, `Il fallait ${prix} €. Commence par les plus gros billets.`); }, 'btn primary')));
    aff(); dire(`${maj(nom)} coûte ${prix} euros. Paie le juste prix.`);
  }, 'Commence par le plus gros billet qui ne dépasse pas le prix, puis complète.');

  const peser = defis('Ajoute des poids pour que la balance soit droite.', 5, (z, dire, suite) => {
    const [ic, nom, a, b] = un([['🎃', 'la citrouille', 4, 12], ['🐕', 'le chien', 11, 30], ['🎒', 'le cartable', 3, 8], ['🍉', 'la pastèque', 3, 9], ['👧', 'Hajar', 22, 28]]);
    const but = R(a, b), juge = essais(dire, suite); let poids = [];
    const pic = i('div'), tot = i('div', { class: 'p2-total' });
    const aff = () => {
      const t = poids.reduce((x, y) => x + y, 0), pente = Math.max(-14, Math.min(14, (t - but) * 2));
      const g = v('text', { x: 45, y: 88 - pente, 'font-size': 44, 'text-anchor': 'middle' }); g.textContent = ic;
      const p = v('text', { x: 235, y: 80 + pente, 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', fill: '#3b2d7a' }); p.textContent = `${t} kg`;
      pic.replaceChildren(dessin(280, 150, v('polygon', { points: '140,92 165,140 115,140', fill: '#c9a24a' }), v('line', { x1: 30, y1: 94 - pente, x2: 250, y2: 94 + pente, stroke: '#7a5a14', 'stroke-width': 7, 'stroke-linecap': 'round' }), g, p));
      tot.textContent = t ? `Poids posés : ${poids.join(' + ')}` : 'Aucun poids posé';
    };
    z.append(i('p', { class: 'prompt' }, `Combien pèse ${nom} ?`), pic, tot,
      i('div', { class: 'actions wrap' }, ...[1, 2, 5, 10].map((x) => bouton(`+ ${x} kg`, () => { if (poids.length < 10) { poids.push(x); aff(); } })), bouton('↺ Enlever le dernier', () => { poids.pop(); aff(); }, 'btn small')),
      i('div', { class: 'actions' }, bouton('⚖️ C’est droit !', () => { const t = poids.reduce((x, y) => x + y, 0); juge(t === but, `${maj(nom)} pèse ${but} kilos.`, t < but ? 'La balance penche du côté de l’image : ajoute des poids.' : 'La balance penche du côté des poids : enlèves-en.', `${maj(nom)} pèse ${but} kilos.`); }, 'btn primary')));
    aff(); dire(`Combien pèse ${nom} ? Ajoute des poids.`);
  }, 'Pose d’abord un gros poids. Si la balance penche du côté des poids, enlève-le et prends-en un plus petit.');

  const colorier = defis('Touche les parts pour les colorier.', 6, (z, dire, suite) => {
    const [txt, n, but] = un([['la moitié', 2, 1], ['un quart', 4, 1], ['deux quarts', 4, 2], ['trois quarts', 4, 3], ['la moitié', 4, 2]]);
    const juge = essais(dire, suite), forme = un(['rond', 'barre']), coul = new Set(), pic = i('div');
    const aff = () => { const d = part(n, 0, forme); [...d.children].forEach((e, j) => { e.style.cursor = 'pointer'; if (coul.has(j)) e.setAttribute('fill', '#ff9a5c'); e.addEventListener('click', () => { coul.has(j) ? coul.delete(j) : coul.add(j); aff(); }); }); pic.replaceChildren(d); };
    z.append(i('p', { class: 'prompt' }, `Colorie ${txt} ${forme === 'rond' ? 'de la tarte' : 'du chocolat'}.`), pic,
      i('div', { class: 'actions' }, bouton('✅ C’est prêt', () => juge(coul.size === but, `Tu as colorié ${txt}.`, `Il y a ${n} parts égales. ${n === 4 && txt === 'la moitié' ? 'La moitié, c’est autant de parts coloriées que de parts blanches.' : 'Compte les parts à colorier.'}`, `Il fallait colorier ${but} part${s1(but)} sur ${n}.`), 'btn primary')));
    aff(); dire(`Colorie ${txt}.`);
  }, 'La moitié : 2 parts égales, on en prend 1. Un quart : 4 parts égales, on en prend 1.');

  const verser = defis('Verse des seaux et des bouteilles pour remplir le bac.', 4, (z, dire, suite) => {
    const but = R(6, 19), juge = essais(dire, suite); let t = 0; const pic = i('div'), tot = i('div', { class: 'p2-total' });
    const aff = () => { const h = Math.min(20, t) * 6; pic.replaceChildren(dessin(180, 150, v('rect', { x: 40, y: 136 - h, width: 100, height: h, fill: '#6ec8ff' }), v('path', { d: 'M40 12V136H140V12', fill: 'none', stroke: '#3b2d7a', 'stroke-width': 5 }), v('line', { x1: 34, x2: 146, y1: 136 - but * 6, y2: 136 - but * 6, stroke: '#e0407a', 'stroke-width': 4, 'stroke-dasharray': '8 5' }))); tot.textContent = `${t} litre${s1(t)}`; };
    z.append(i('p', { class: 'prompt' }, `Mets ${but} litres d’eau dans le bac.`), pic, tot,
      i('div', { class: 'actions wrap' }, bouton('🧴 + 1 litre', () => { t = Math.min(20, t + 1); aff(); }), bouton('🫙 + 2 litres', () => { t = Math.min(20, t + 2); aff(); }), bouton('🪣 + 5 litres', () => { t = Math.min(20, t + 5); aff(); }), bouton('↺ Vider', () => { t = 0; aff(); }, 'btn small')),
      i('div', { class: 'actions' }, bouton('✅ C’est prêt', () => juge(t === but, `Il y a ${but} litres.`, t < but ? `Il manque ${but - t} litre${s1(but - t)}.` : `Il y a ${t - but} litre${s1(t - but)} de trop.`, `Il fallait ${but} litres.`), 'btn primary')));
    aff(); dire(`Mets ${but} litres d’eau dans le bac.`);
  }, 'Verse d’abord les seaux de 5 litres, puis complète avec les bouteilles.');

  const miroir = defis('Complète le dessin de l’autre côté du miroir.', 4, (z, dire, suite) => {
    const L = 3, HT = 4, montre = (ok) => { if (!ok) g.querySelectorAll('[data-c]').forEach((b) => { b.style.background = mod.has(+b.dataset.c) ? '#7fd36b' : ''; }); suite(ok); }, juge = essais(dire, montre), mod = new Set(); while (mod.size < 5) mod.add(R(0, HT - 1) * L + R(0, L - 1));
    const fait = new Set(), g = i('div', { class: 'p2-grille', style: `grid-template-columns:repeat(${2 * L},max-content)` });
    for (let y = 0; y < HT; y++) for (let x = 0; x < 2 * L; x++) {
      const gauche = x < L, b = i('button', { class: 'p2-case' + (x === L - 1 ? ' axe' : ''), type: 'button', 'aria-label': `ligne ${y + 1}, case ${x + 1}` });
      if (gauche) { b.disabled = true; if (mod.has(y * L + x)) b.style.background = '#b07cff'; } else { const c = y * L + (2 * L - 1 - x); b.dataset.c = c; b.addEventListener('click', () => { fait.has(c) ? fait.delete(c) : fait.add(c); b.style.background = fait.has(c) ? '#b07cff' : ''; }); }
      g.append(b);
    }
    z.append(i('p', { class: 'prompt' }, 'La ligne rose est le pli. Colorie les cases qui se touchent quand on plie.'), g,
      i('div', { class: 'actions' }, bouton('🦋 Plier', () => { const ok = fait.size === mod.size && [...mod].every((c) => fait.has(c)); juge(ok, 'Les deux côtés sont pareils.', 'Une case près du pli reste près du pli.', 'Regarde le bon dessin.'); }, 'btn primary')));
    dire('Complète le dessin de l’autre côté du pli.');
  }, 'Compte les cases à partir du pli : la case qui touche le pli à gauche touche aussi le pli à droite.');

  const chemin = defis('Guide Muezza jusqu’à la souris avec les flèches.', 4, (z, dire, suite) => {
    const N = 5; let x = R(0, N - 1), y = R(0, N - 1), bx, by; do { bx = R(0, N - 1); by = R(0, N - 1); } while (Math.abs(bx - x) + Math.abs(by - y) < 3);
    const pas = Math.abs(bx - x) + Math.abs(by - y); let n = 0;
    const g = i('div', { class: 'p2-grille', style: `grid-template-columns:repeat(${N},max-content)` }), tot = i('div', { class: 'p2-total' });
    const aff = () => { g.replaceChildren(...Array.from({ length: N * N }, (_, c) => i('div', { class: 'p2-case', style: 'display:grid;place-items:center' }, c === y * N + x ? '🐱' : c === by * N + bx ? '🐭' : ''))); tot.textContent = `${n} pas`; };
    const va = (a, b) => () => { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= N || Y >= N || (x === bx && y === by)) return; x = X; y = Y; n++; aff(); if (x === bx && y === by) { dire(n === pas ? `Bravo ! ${n} pas : c’est le chemin le plus court.` : `Arrivée en ${n} pas ! On pouvait le faire en ${pas} pas.`); suite(true); } };
    z.append(g, tot, i('div', { class: 'actions wrap' }, bouton('⬅️ à gauche', va(-1, 0)), bouton('⬆️ en haut', va(0, -1)), bouton('⬇️ en bas', va(0, 1)), bouton('➡️ à droite', va(1, 0))));
    aff(); dire('Guide Muezza jusqu’à la souris.');
  }, 'Regarde si la souris est à gauche ou à droite de Muezza, puis en haut ou en bas.');

  // Ranger : liste déjà dans le bon ordre
  const ranger = (consigne, listes) => defis(consigne, 4, (z, dire, suite) => {
    const l = typeof listes === 'function' ? listes() : un(listes); let k = 0, err = 0; const fait = i('div', { class: 'p2-zone', style: 'min-height:52px' }), choix = i('div', { class: 'actions wrap' });
    mele(l).forEach((m) => choix.append(bouton(m, (e) => { if (m === l[k]) { e.currentTarget.remove(); fait.append(i('span', { class: 'p2-rang' }, m)); if (++k === l.length) { dire('Bravo ! Tout est dans l’ordre.'); suite(err < 2); } } else { err++; dire(err === 1 ? 'Pas encore. Cherche ce qui vient avant.' : `Ici, c’est « ${l[k]} ».`); } })));
    z.append(i('p', { class: 'prompt' }, consigne), fait, choix); dire(consigne);
  }, 'Cherche d’abord ce qui vient en tout premier. Puis demande-toi : et après ?');

  // ——— les jeux ———
  const JEUX = {
    boulier: ['🧮 Construire', boulier],
    lire: ['👀 Lire le nombre', serie('Compte les dizaines, puis les unités.', () => { const n = R(11, 99); return { ...nb('Quel est ce nombre ?', n, `${Math.floor(n / 10)} dizaines et ${n % 10} unités : ${n}.`, () => barres(Math.floor(n / 10), n % 10)), cle: n }; }, { clavier: true })],
    comparer: ['🐊 Comparer', serie('Choisis le bon signe.', () => { const a = R(10, 100), b = R(0, 5) ? R(10, 100) : a, c = a > b ? '>' : a < b ? '<' : '='; return { ...q(`${a} … ${b}`, [c, ...['<', '>', '='].filter((x) => x !== c)], `${a} ${c} ${b}.`) }; })],
    decomposer: ['🧩 Décomposer', serie('Trouve le nombre.', () => { const d = R(1, 9), u = R(1, 9); return un([() => nb(`${d} dizaine${s1(d)} et ${u} unité${s1(u)}, c’est quel nombre ?`, 10 * d + u, `${10 * d} + ${u} = ${10 * d + u}.`), () => nb(`${10 * d} + ${u} = ?`, 10 * d + u, `${10 * d} + ${u} = ${10 * d + u}.`), () => nb(`Combien y a-t-il de dizaines dans ${10 * d + u} ?`, d, `${10 * d + u}, c’est ${d} dizaine${s1(d)} et ${u} unité${s1(u)}.`)])(); }, { clavier: true })],
    suites: ['🐸 Les bonds', serie('Compte par bonds et trouve la suite.', () => { const p = un([2, 5, 10]), d = p * R(0, p === 2 ? 5 : p === 5 ? 5 : 5); const l = [0, 1, 2, 3].map((x) => d + p * x); return nb(`${l.join(', ')}, … Quel nombre vient ensuite ?`, d + 4 * p, `On ajoute ${p} : ${l[3]} + ${p} = ${d + 4 * p}.`); }, { clavier: true })],
    payer: ['🛒 Payer', payer],
    compterPieces: ['💶 Compter', serie('Combien d’argent y a-t-il ? Compte d’abord les gros billets.', () => { const l = []; const n = R(3, 5); while (l.length < n) { const p = un([1, 2, 2, 5, 10, 20, 50]); if (l.reduce((a, b) => a + b, p) <= 100) l.push(p); else break; } l.sort((a, b) => b - a); const t = l.reduce((a, b) => a + b, 0); return { ...nb('Combien d’euros en tout ?', t, `${l.join(' + ')} = ${t} €.`, monnaie(l)), cle: l.join() }; }, { clavier: true })],
    rendre: ['🪙 Rendre', serie('Calcule ce que le marchand rend.', () => { const b = un([10, 20]), p = R(b === 10 ? 2 : 8, b - 1), o = un(['un livre', 'un ballon', 'un jeu', 'une peluche']); return nb(`Hajar achète ${o} à ${p} €. Elle donne ${b} €. Combien lui rend-on ?`, b - p, `${p} + ${b - p} = ${b} : on rend ${b - p} €.`); }, { clavier: true })],
    amis10: ['🤝 Les amis de 10', serie('Trouve le nombre qui manque.', () => { const t = un([10, 10, 20, 100]), a = t === 100 ? 10 * R(1, 9) : R(1, t - 1); return nb(`${a} + … = ${t}`, t - a, `${a} + ${t - a} = ${t}.`); }, { clavier: true, n: 8 })],
    passer10: ['🪜 Passer par la dizaine', serie('Va d’abord jusqu’à la dizaine, puis ajoute le reste.', () => { const d = R(0, 7), u = R(6, 9), b = R(11 - u, 9), a = 10 * d + u, r = 10 - u; return nb(`${a} + ${b} = ?`, a + b, `${a} + ${r} = ${a + r}, puis ${a + r} + ${b - r} = ${a + b}.`); }, { clavier: true })],
    doubles: ['👯 Doubles et moitiés', serie('Double : deux fois le même nombre. Moitié : on partage en deux.', () => { const n = R(1, 10); return R(0, 1) ? nb(`Le double de ${n} ?`, 2 * n, `${n} + ${n} = ${2 * n}.`) : nb(`La moitié de ${2 * n} ?`, n, `${n} + ${n} = ${2 * n}.`); }, { clavier: true, n: 8 })],
    groupes: ['📦 Des groupes égaux', serie('Compte les groupes pareils.', () => { const g = R(2, 5), c = un([2, 5]), e = un(['🍎', '⭐', '🐚', '🌸']); return { ...q('Quel calcul va avec le dessin ?', [`${g} × ${c}`, `${g} + ${c}`, `${g + 1} × ${c}`], `${g} groupes de ${c} : ${g} × ${c} = ${g * c}.`, () => i('div', { class: 'p2-zone' }, ...Array.from({ length: g }, () => i('span', { class: 'p2-rang' }, e.repeat(c))))), cle: `${g}${c}` }; })],
    problemes: ['🧠 Les problèmes', serie('Lis bien l’histoire, puis calcule.', problemes, { clavier: true })],
    bonCalcul: ['✏️ Le bon calcul', serie('Choisis le calcul qui va avec l’histoire.', [
      () => { const a = R(20, 50), b = R(5, 15); return q(`Hajar a ${a} billes. Elle en perd ${b}. Combien lui en reste-t-il ?`, [`${a} − ${b}`, `${a} + ${b}`, `${b} + ${b}`], `Elle en perd : on enlève. ${a} − ${b} = ${a - b}.`); },
      () => { const a = R(20, 50), b = R(5, 15); return q(`Zakaria a ${a} autos. Papa lui en donne ${b}. Combien en a-t-il ?`, [`${a} + ${b}`, `${a} − ${b}`, `${a} + ${a}`], `Il en reçoit : on ajoute. ${a} + ${b} = ${a + b}.`); },
      () => { const a = R(3, 9); return q(`Il y a ${a} boîtes de 10 crayons. Combien de crayons ?`, [`${a} × 10`, `${a} + 10`, `10 − ${a}`], `${a} fois 10 = ${a * 10}.`); },
      () => { const a = R(3, 9); return q(`${a} enfants ont chacun 2 gants. Combien de gants ?`, [`${a} × 2`, `${a} + 2`, `${a} − 2`], `${a} fois 2 = ${a * 2}.`); },
      () => { const a = R(3, 9); return q(`Hajar range ${2 * a} livres sur 2 étagères, autant sur chacune. Combien par étagère ?`, [`la moitié de ${2 * a}`, `le double de ${2 * a}`, `${2 * a} + 2`], `On partage en deux : ${a} livres.`); },
      () => { const a = R(25, 50), b = 7; return q(`La maîtresse a ${a} ans et Hajar a 7 ans. Combien d’années de plus a la maîtresse ?`, [`${a} − ${b}`, `${a} + ${b}`, `${b} × 2`], `Pour comparer, on enlève : ${a - b}.`); },
    ])],
    litres: ['🥛 Compter les litres', serie('Le litre sert à mesurer l’eau, le lait ou le jus.', [
      () => { const a = R(3, 9), b = R(2, 9); return nb(`Hajar verse ${a} litres, puis ${b} litres. Combien de litres en tout ?`, a + b, `${a} + ${b} = ${a + b} litres.`); },
      () => { const a = R(10, 20), b = R(2, 9); return nb(`Le seau contient ${a} litres. On enlève ${b} litres. Combien en reste-t-il ?`, a - b, `${a} − ${b} = ${a - b} litres.`); },
      () => { const n = R(2, 9); return nb(`${n} bouteilles de 2 litres. Combien de litres ?`, 2 * n, `${n} × 2 = ${2 * n} litres.`); },
      () => { const n = R(2, 6); return nb(`${n} bidons de 5 litres. Combien de litres ?`, 5 * n, `${n} × 5 = ${5 * n} litres.`); },
      () => { const n = R(2, 8); return nb(`Combien de seaux de 10 litres faut-il pour verser ${10 * n} litres ?`, n, `${n} × 10 = ${10 * n}.`); },
      () => { const n = R(2, 9); return nb(`Il faut 20 litres pour l’aquarium. Hajar en a versé ${n}. Combien en manque-t-il ?`, 20 - n, `${n} + ${20 - n} = 20.`); },
    ], { clavier: true })],
    verser: ['🪣 Verser', verser],
    recipients: ['🥤 Plus ou moins d’un litre', serie('Devine ce que contient chaque objet.', [
      q('Lequel contient le plus d’eau ?', ['une baignoire', 'un seau', 'un verre'], 'La baignoire est la plus grande.', image('🛁 🪣 🥛')),
      q('Lequel contient le moins d’eau ?', ['une cuillère', 'un bol', 'une casserole'], 'La cuillère est la plus petite.', image('🥄 🥣 🍲')),
      q('Une grande bouteille d’eau contient environ…', ['1 litre', '20 litres', '100 litres'], 'Une grande bouteille contient 1 litre ou 1 litre et demi.', image('🍾')),
      q('Un verre contient…', ['moins d’un litre', 'plus d’un litre', '10 litres'], 'Il faut plusieurs verres pour faire un litre.', image('🥛')),
      q('Un seau contient environ…', ['10 litres', '1 litre', '100 litres'], 'Un seau contient environ 10 litres.', image('🪣')),
      q('Pour mesurer du lait, on utilise…', ['le litre', 'le mètre', 'le kilo'], 'Le litre mesure ce qu’un objet contient.', image('🥛')),
      q('Avec 2 demi-litres, on remplit…', ['1 litre', '2 litres', '4 litres'], 'Deux moitiés font un entier.', image('🧃🧃')),
    ])],
    peser: ['⚖️ Peser', peser],
    plusLourd: ['🐘 Le plus lourd', serie('Compare les poids.', [
      q('Quel est le plus lourd ?', ['l’éléphant', 'le chat', 'la souris'], 'L’éléphant est très lourd.', image('🐘 🐱 🐭')),
      q('Quel est le plus léger ?', ['la plume', 'la pomme', 'la brique'], 'Une plume ne pèse presque rien.', image('🪶 🍎 🧱')),
      q('Quel objet pèse environ 1 kilo ?', ['un paquet de sucre', 'une plume', 'une voiture'], 'Un paquet de sucre pèse 1 kilo.', image('📦')),
      () => { const a = R(10, 50), b = a + R(1, 20); return q(`Le chien de Lina pèse ${a} kg. Celui de Tom pèse ${b} kg. Quel chien est le plus lourd ?`, ['celui de Tom', 'celui de Lina', 'ils pèsent pareil'], `${b} est plus grand que ${a}.`, image('🐕')); },
      q('Pour savoir combien pèse un melon, on utilise…', ['une balance', 'une règle', 'une montre'], 'La balance sert à peser.', image('🍈')),
      q('La balance penche à gauche. De quel côté est l’objet le plus lourd ?', ['à gauche', 'à droite', 'au milieu'], 'La balance descend du côté le plus lourd.', image('⚖️')),
    ])],
    kilos: ['🧮 Calculer en kilos', serie('Calcule en kilos.', [
      () => { const a = R(2, 9), b = R(2, 9); return nb(`Un sac de ${a} kg et un sac de ${b} kg. Combien de kilos en tout ?`, a + b, `${a} + ${b} = ${a + b} kg.`); },
      () => { const n = R(2, 9); return nb(`${n} sacs de 5 kg. Combien de kilos ?`, 5 * n, `${n} × 5 = ${5 * n} kg.`); },
      () => { const n = R(2, 9); return nb(`${n} sacs de 10 kg. Combien de kilos ?`, 10 * n, `${n} × 10 = ${10 * n} kg.`); },
      () => { const a = R(20, 28), b = R(2, 6); return nb(`Hajar pèse ${a} kg. Avec son cartable, la balance montre ${a + b} kg. Combien pèse le cartable ?`, b, `${a + b} − ${a} = ${b} kg.`); },
      () => { const n = R(2, 9); return nb(`${n} melons de 2 kg. Combien de kilos ?`, 2 * n, `${n} × 2 = ${2 * n} kg.`); },
    ], { clavier: true, n: 5 })],
    solides: ['🧊 Les solides', serie('À quel solide ressemble l’objet ?', [
      ...[['⚽', 'le ballon', 'la boule'], ['🎲', 'le dé', 'le cube'], ['🥫', 'la boîte de conserve', 'le cylindre'], ['📦', 'la boîte en carton', 'le parallélépipède (la boîte)'], ['🧻', 'le rouleau de papier', 'le cylindre'], ['🍊', 'l’orange', 'la boule']].map(([e, n, r]) => q(`${maj(n)} ressemble à…`, [r, ...mele(['la boule', 'le cube', 'le cylindre', 'le parallélépipède (la boîte)'].filter((x) => x !== r)).slice(0, 2)], `${maj(n)} ressemble à ${r.replace(/^le /, 'un ').replace(/^la /, 'une ')}.`, image(e))),
      q('Quel solide roule de tous les côtés ?', ['la boule', 'le cube', 'la boîte'], 'La boule n’a pas de face plate.', image('⚽ 🎲 📦')),
    ])],
    faces: ['🔍 Faces, arêtes, sommets', serie('Observe bien les solides.', [
      q('Combien de faces a un cube ?', [6, 4, 8], 'Un dé a 6 faces : de 1 à 6.', image('🎲')),
      q('Quelle forme ont les faces d’un cube ?', ['des carrés', 'des triangles', 'des disques'], 'Toutes les faces du cube sont des carrés.', image('🎲')),
      q('Combien de sommets (coins) a un cube ?', [8, 6, 4], '4 en haut et 4 en bas : 8 sommets.', image('🎲')),
      q('Combien de faces a une boîte en carton ?', [6, 4, 2], 'Dessus, dessous et 4 côtés : 6 faces.', image('📦')),
      q('Quelle forme ont les deux bouts d’un cylindre ?', ['des disques', 'des carrés', 'des triangles'], 'Le cylindre a deux disques.', image('🥫')),
      q('Quel solide n’a aucun sommet ?', ['la boule', 'le cube', 'la boîte'], 'La boule est toute ronde.', image('⚽')),
      q('Une arête, c’est…', ['le bord entre deux faces', 'un coin', 'le milieu'], 'L’arête est la ligne où deux faces se touchent.', image('📦')),
    ])],
    colorier: ['🖍️ Colorier', colorier],
    parts: ['🥧 Quelle part ?', serie('Quelle part est coloriée ?', () => { const [n, c, r] = un([[2, 1, 'la moitié'], [4, 1, 'un quart'], [4, 3, 'trois quarts'], [4, 2, 'deux quarts']]), f = un(['rond', 'barre']); return { ...q('Quelle part est orange ?', [r, ...['la moitié', 'un quart', 'trois quarts'].filter((x) => x !== r && !(r === 'deux quarts' && x === 'la moitié'))].slice(0, 3), n === 2 ? '2 parts égales : une part, c’est la moitié.' : `4 parts égales, ${c} coloriée${s1(c)} : ${r}.`, () => part(n, c, f)), cle: n + '' + c + f }; }, { n: 6 })],
    moities: ['✂️ Partager', serie('Partage en parts égales.', [
      q('On coupe une pomme en 2 parts égales. Une part, c’est…', ['la moitié', 'un quart', 'la pomme entière'], '2 parts égales : des moitiés.', image('🍎')),
      q('On coupe une tarte en 4 parts égales. Une part, c’est…', ['un quart', 'la moitié', 'deux tartes'], '4 parts égales : des quarts.', image('🥧')),
      q('Combien de moitiés faut-il pour faire une pizza entière ?', [2, 4, 1], 'Deux moitiés font un entier.', image('🍕')),
      q('Combien de quarts faut-il pour faire une tarte entière ?', [4, 2, 3], 'Quatre quarts font un entier.', image('🥧')),
      q('Deux quarts, c’est pareil que…', ['la moitié', 'un quart', 'une tarte entière'], 'Deux quarts couvrent la moitié.', () => part(4, 2)),
      q('Le ruban est coupé en deux parts différentes. Est-ce que ce sont des moitiés ?', ['non', 'oui'], 'Des moitiés sont toujours pareilles.', image('🎀')),
      q('Hajar mange un quart de la tarte. Combien de quarts reste-t-il ?', [3, 2, 1], '4 quarts − 1 quart = 3 quarts.', () => part(4, 1)),
    ])],
    figures: ['🔷 Reconnaître', serie('Quelle est cette figure ?', () => { const n = un(Object.keys(FIG)); return { ...q('Comment s’appelle cette figure ?', [n, ...mele(Object.keys(FIG).filter((x) => x !== n)).slice(0, 2)], `C’est ${n}.`, figure(n)), cle: n }; }, { n: 4 })],
    cotes: ['📐 Côtés et coins', serie('Compte les côtés et les coins.', [
      q('Combien de côtés a un triangle ?', [3, 4, 2], 'Tri veut dire trois.', figure('un triangle')),
      q('Quelle figure a 4 côtés pareils et 4 angles droits ?', ['le carré', 'le triangle', 'le disque'], 'C’est le carré.'),
      q('Quelle figure a 2 grands côtés et 2 petits côtés ?', ['le rectangle', 'le carré', 'le disque'], 'C’est le rectangle.'),
      q('Combien de sommets a un rectangle ?', [4, 3, 2], 'Il y a 4 coins, donc 4 sommets.', figure('un rectangle')),
      q('Quelle figure n’a aucun côté droit ?', ['le disque', 'le carré', 'le triangle'], 'Le disque est rond.'),
      q('Le coin d’une feuille est…', ['un angle droit', 'un côté', 'un disque'], 'On vérifie un angle droit avec le coin d’une feuille.', image('📄')),
      q('Une assiette ressemble à…', ['un disque', 'un carré', 'un triangle'], 'Elle est ronde.', image('🍽️')),
    ])],
    tour: ['🚶 Le tour', serie('Fais le tour de la figure avec ton doigt et compte les petits côtés roses.', () => { const l = R(1, 5), h = R(1, 4), t = 2 * (l + h); return { ...nb('Combien de petits côtés pour faire tout le tour ?', t, `${l} + ${h} + ${l} + ${h} = ${t}.`, () => quadri(l, h)), cle: l + 'x' + h }; }, { clavier: true, n: 5 })],
    surface: ['🟦 Les carreaux', serie('Combien de carreaux faut-il peindre ? Compte-les.', () => { const c = un([2, 5]), l = R(2, 5), n = l * c; return { ...nb('Combien de carreaux bleus ?', n, `${c} rangées de ${l} carreaux : ${n}.`, () => quadri(l, c, true)), cle: l + 'x' + c }; }, { clavier: true, n: 5 })],
    compareTour: ['📏 Le plus long tour', serie('Quel chemin est le plus long ?', () => { const a = R(6, 20), b = a + R(2, 10); return q(`Le tour du jardin fait ${a} pas. Le tour de la cour fait ${b} pas. Quel tour est le plus long ?`, ['celui de la cour', 'celui du jardin', 'ils sont pareils'], `${b} est plus grand que ${a}.`, image('🌳 🏫')); }, { n: 4 })],
    potion: ['✨ La recette', serie('Suis la recette de la potion.', [
      () => { const a = R(3, 9); return nb(`Mets ${a} étoiles roses et autant d’étoiles bleues. Combien d’étoiles ?`, 2 * a, `${a} + ${a} = ${2 * a}.`, image('⭐')); },
      () => { const a = R(2, 9); return nb(`Verse ${a} fois 2 litres d’eau magique. Combien de litres ?`, 2 * a, `${a} × 2 = ${2 * a}.`, image('💧')); },
      () => { const a = R(2, 9); return nb(`Ajoute ${a} sachets de 10 pétales. Combien de pétales ?`, 10 * a, `${a} × 10 = ${10 * a}.`, image('🌸')); },
      () => { const a = R(2, 10); return nb(`Il y a ${2 * a} perles. Mets-en la moitié dans le chaudron. Combien de perles ?`, a, `La moitié de ${2 * a} est ${a}.`, image('🔮')); },
      () => { const a = R(20, 60), b = R(5, 9); return nb(`La potion a ${a} bulles. ${b} éclatent. Combien de bulles reste-t-il ?`, a - b, `${a} − ${b} = ${a - b}.`, image('🫧')); },
      () => { const a = R(1, 9); return nb(`Il faut 10 gouttes de lune. Tu en as ${a}. Combien en manque-t-il ?`, 10 - a, `${a} + ${10 - a} = 10.`, image('🌙')); },
    ], { clavier: true })],
    miroir: ['🦋 Le miroir', miroir],
    symetrie: ['✂️ Plier en deux', serie('Si on plie au milieu, les deux côtés sont-ils pareils ?', [
      ...[['🦋', 'le papillon', 1], ['❤️', 'le cœur', 1], ['🐌', 'l’escargot vu de côté', 0], ['🍁', 'la feuille d’érable', 1], ['🔑', 'la clé', 0], ['👓', 'les lunettes', 1], ['☕', 'la tasse avec son anse', 0]].map(([e, n, o]) => q(`On plie au milieu : ${n}. Les deux côtés sont-ils pareils ?`, o ? ['oui', 'non'] : ['non', 'oui'], o ? 'Les deux côtés se posent l’un sur l’autre.' : 'Les deux côtés sont différents.', image(e))),
    ])],
    chemin: ['🐱 Le chemin', chemin],
    unites: ['🧰 Le bon outil', serie('Choisis l’outil ou l’unité.', [
      q('Pour mesurer un crayon, on compte en…', ['centimètres', 'kilos', 'litres'], 'Le crayon est petit : on mesure en centimètres.', image('✏️')),
      q('Pour mesurer la classe, on compte en…', ['mètres', 'litres', 'heures'], 'La classe est grande : on mesure en mètres.', image('🏫')),
      q('Pour peser un sac de pommes, on compte en…', ['kilos', 'centimètres', 'minutes'], 'Le poids se compte en kilos.', image('🍎')),
      q('Pour savoir combien de temps dure la récréation, on compte en…', ['minutes', 'litres', 'mètres'], 'Le temps se compte en minutes ou en heures.', image('⏱️')),
      q('Pour savoir l’heure, on regarde…', ['une montre', 'une balance', 'une règle'], 'La montre donne l’heure.', image('⌚')),
      q('Pour mesurer une ligne dans ton cahier, tu prends…', ['une latte', 'une balance', 'un verre'], 'La latte montre les centimètres.', image('📏')),
      q('Pour savoir si on a de la fièvre, on prend…', ['un thermomètre', 'une latte', 'une montre'], 'Le thermomètre mesure la température.', image('🌡️')),
    ])],
    mesurer: ['📏 Mesurer en cm', serie('Lis la latte : où s’arrête le ruban rose ?', () => { const n = R(2, 10); return { ...nb('Combien de centimètres mesure le ruban ?', n, `Le ruban va de 0 à ${n} : ${n} cm.`, () => graduation(n)), cle: n }; }, { clavier: true, n: 5 })],
    metre: ['🦒 Mètre ou centimètre', serie('Un mètre, c’est 100 centimètres.', [
      q('Combien de centimètres dans 1 mètre ?', [100, 10, 50], '1 m = 100 cm.'),
      q('Une porte mesure environ…', ['2 m', '2 cm', '50 m'], 'Une porte est un peu plus haute que Papa.', image('🚪')),
      q('Une gomme mesure environ…', ['4 cm', '4 m', '90 cm'], 'Une gomme tient dans la main.', image('🧽')),
      q('Qui est le plus grand ?', ['1 mètre', '80 centimètres', '50 centimètres'], '1 mètre, c’est 100 centimètres.'),
      () => { const a = 10 * R(2, 8); return q(`Un ruban de 1 mètre. On coupe ${a} cm. Combien reste-t-il ?`, [`${100 - a} cm`, `${a} cm`, '1 cm'].filter((x, j, l) => l.indexOf(x) === j).concat(a === 50 ? ['60 cm'] : []), `100 − ${a} = ${100 - a} cm.`, image('🎀')); },
      q('Un lit d’enfant mesure environ…', ['2 m', '20 m', '2 cm'], 'On peut s’y coucher.', image('🛏️')),
    ])],
    vormen: ['🔷 Vormen', serie('Kies het goede woord. Choisis le bon mot.', [
      q('Un carré, c’est…', ['een vierkant', 'een cirkel', 'een driehoek'], 'Een vierkant : un carré.', figure('un carré')),
      q('Un cercle, c’est…', ['een cirkel', 'een vierkant', 'een rechthoek'], 'Een cirkel : un cercle.', figure('un disque')),
      q('Un triangle, c’est…', ['een driehoek', 'een cirkel', 'een vierkant'], 'Een driehoek : un triangle.', figure('un triangle')),
      q('Un rectangle, c’est…', ['een rechthoek', 'een driehoek', 'een cirkel'], 'Een rechthoek : un rectangle.', figure('un rectangle')),
      q('« Groot », c’est…', ['grand', 'petit', 'rond'], 'Groot : grand.', image('🐘')),
      q('« Klein », c’est…', ['petit', 'grand', 'bleu'], 'Klein : petit.', image('🐭')),
    ])],
    phrase: ['📝 La phrase', serie('Une phrase commence par une majuscule et finit par un point.', [
      q('Quelle phrase est bien écrite ?', ['Le chat dort.', 'le chat dort.', 'Le chat dort'], 'Une majuscule au début, un point à la fin.'),
      q('Quelle phrase est une question ?', ['Où est Muezza ?', 'Muezza est là.', 'Muezza dort !'], 'Elle finit par un point d’interrogation.'),
      q('Quelle phrase dit « non » ?', ['Hajar ne dort pas.', 'Hajar dort.', 'Hajar dort-elle ?'], '« ne … pas » : la phrase est négative.'),
      q('Remets en ordre : « joue / Zakaria / ballon / au ».', ['Zakaria joue au ballon.', 'Joue ballon Zakaria au.', 'Au Zakaria joue ballon.'], 'La phrase doit avoir un sens.'),
      q('Quelle suite de mots est une phrase ?', ['Papa prépare le repas.', 'le repas Papa', 'prépare repas le'], 'Elle a un sens, une majuscule et un point.'),
      q('Quel signe met-on à la fin d’une question ?', ['?', '.', ','], 'C’est le point d’interrogation.'),
      q('Combien y a-t-il de phrases ? « Il pleut. Hajar prend son parapluie. »', [2, 1, 3], 'On compte les points : 2 phrases.'),
    ])],
    natures: ['🏷️ Nom, verbe, adjectif', serie('Le nom : une personne, un animal, une chose. Le verbe : ce qu’on fait. L’adjectif : comment c’est.', () => { const [n, a, f] = un([['chat', 'petit', 'dort'], ['fille', 'gentille', 'chante'], ['lion', 'gros', 'saute'], ['fleur', 'jolie', 'pousse'], ['lapin', 'blanc', 'court'], ['étoile', 'belle', 'brille']]); const ph = { chat: 'Le petit chat dort.', fille: 'La gentille fille chante.', lion: 'Le gros lion saute.', fleur: 'La jolie fleur pousse.', lapin: 'Le lapin blanc court.', étoile: 'La belle étoile brille.' }[n]; const t = un([['le nom', n, [a, f]], ['le verbe', f, [n, a]], ['l’adjectif', a, [n, f]]]); return q(`« ${ph} » Quel mot est ${t[0]} ?`, [t[1], ...t[2]], `« ${t[1]} » est ${t[0]}.`); })],
    sujet: ['👉 Qui fait l’action ?', serie('Cherche qui fait l’action : c’est le sujet.', [
      q('« Hajar lit un livre. » Qui lit ?', ['Hajar', 'un livre', 'lit'], 'C’est Hajar qui lit.'), q('« Le chien mange un os. » Qui mange ?', ['Le chien', 'un os', 'mange'], 'C’est le chien qui mange.'),
      q('« Les oiseaux chantent. » Quel est le sujet ?', ['Les oiseaux', 'chantent', 'les'], 'Ce sont les oiseaux qui chantent.'), q('« Papa et Zakaria jouent. » On peut dire…', ['Ils jouent.', 'Elle joue.', 'Nous jouons.'], 'Papa et Zakaria : ils.'),
      q('« Soumaya danse. » On peut dire…', ['Elle danse.', 'Il danse.', 'Ils dansent.'], 'Soumaya : elle.'), q('« Hajar et moi mangeons. » On peut dire…', ['Nous mangeons.', 'Ils mangent.', 'Vous mangez.'], 'Hajar et moi : nous.'),
    ])],
    present: ['🎬 Au présent', serie('Choisis le verbe au présent.', () => { const inf = R(0, 1) ? un(Object.keys(VERBES)) : un(Object.keys(ER)), p = R(0, 5), c = conj(inf), r = c[p]; const pr = p === 0 && /^[aeiouéê]/.test(r) ? 'J’' : maj(PERS[p]) + ' '; return q(`${pr}… ${SUITE[inf] || ER[inf]}. (${inf})`, [r, ...mele([...new Set(c)].filter((x) => x !== r)).slice(0, 2)], `${pr}${r} ${SUITE[inf] || ER[inf]}.`); }, { n: 8 })],
    infinitif: ['🔎 Le nom du verbe', serie('L’infinitif est le nom du verbe : chanter, être, avoir…', () => { const inf = R(0, 1) ? un(Object.keys(VERBES)) : un(Object.keys(ER)), p = R(0, 5), f = conj(inf)[p]; const pr = p === 0 && /^[aeiouéê]/.test(f) ? 'j’' : PERS[p] + ' '; return q(`« ${pr}${f} » : quel est ce verbe ?`, [inf, ...mele([...Object.keys(VERBES), ...Object.keys(ER)].filter((x) => x !== inf)).slice(0, 2)], `« ${pr}${f} », c’est le verbe ${inf}.`); })],
    quand: ['🕰️ Hier, maintenant, demain', serie('Quand se passe l’action ?', [
      ...[['Hier, nous avons joué au parc.', 'hier : c’est fini'], ['La semaine passée, Papa est allé à la mer.', 'c’est fini'], ['Quand elle était bébé, Hajar dormait beaucoup.', 'c’est fini']].map(([p, w]) => q(p, ['avant (le passé)', 'maintenant (le présent)', 'plus tard (le futur)'], maj(w) + '.')),
      ...[['Maintenant, Muezza boit son lait.'], ['En ce moment, il pleut.'], ['Aujourd’hui, je suis à l’école.']].map(([p]) => q(p, ['maintenant (le présent)', 'avant (le passé)', 'plus tard (le futur)'], 'Cela se passe maintenant.')),
      ...[['Demain, nous allons nager.'], ['Bientôt, ce sera la fête.'], ['Ce soir, Maman va lire une histoire.']].map(([p]) => q(p, ['plus tard (le futur)', 'avant (le passé)', 'maintenant (le présent)'], 'Ce n’est pas encore arrivé.')),
    ])],
    motsOutils: ['⭐ Les mots de tous les jours', serie('Quel mot est bien écrit ?', [['avec', 'avèque', 'avek'], ['dans', 'dan', 'dants'], ['toujours', 'toujour', 'tousjour'], ['maison', 'maizon', 'méson'], ['beaucoup', 'boucou', 'beaucou'], ['aujourd’hui', 'aujourdhui', 'ojourd’hui'], ['maintenant', 'mintenan', 'maintenent'], ['école', 'ékole', 'écolle'], ['petit', 'peti', 'ptit'], ['après', 'aprè', 'apprès'], ['quand', 'quan', 'kand'], ['trois', 'troi', 'troix'], ['jamais', 'jamai', 'jamet'], ['bonjour', 'bonjoure', 'bonjor']].map((l) => q('Quel mot est bien écrit ?', l, `On écrit : ${l[0]}.`)), { n: 8 })],
    bienEcrit: ['🎵 Les sons', serie('Complète le mot avec les bonnes lettres.', [
      ['ch_t (l’animal)', 'a', 'ou', '🐱', 'chat'], ['l_p (l’animal)', 'ou', 'on', '🐺', 'loup'], ['lap_ (l’animal)', 'in', 'ou', '🐰', 'lapin'], ['ball_ (le jouet)', 'on', 'an', '⚽', 'ballon'], ['m_son', 'ai', 'oi', '🏠', 'maison'], ['p_sson', 'oi', 'ai', '🐟', 'poisson'], ['b_teau', 'a', 'i', '⛵', 'bateau'], ['ch_val', 'e', 'o', '🐴', 'cheval'], ['mout_', 'on', 'in', '🐑', 'mouton'], ['_toile', 'é', 'è', '⭐', 'étoile'], ['monta_e', 'gn', 'ill', '⛰️', 'montagne'],
    ].map(([m, r, f, e, w]) => q(`Complète : ${m}`, [r, f], `On écrit : ${w}.`, image(e))))],
    accords: ['👭 Un ou plusieurs', serie('Accorde bien les mots.', [
      q('Les fleurs … jolies.', ['sont', 'est', 'suis'], 'Plusieurs fleurs : elles sont.'), q('Les enfants …', ['jouent', 'joue', 'joues'], 'Plusieurs enfants : ils jouent.'), q('Des chats …', ['noirs', 'noir', 'noire'], 'Plusieurs chats : noirs, avec un s.'),
      q('Une fille …', ['contente', 'content', 'contents'], 'Une fille : contente, avec un e.'), q('Trois …', ['pommes', 'pomme', 'ponmes'], 'Plusieurs : on ajoute un s.'), q('Mes … livres', ['petits', 'petit', 'petite'], 'Plusieurs livres : petits.'), q('Le chien …', ['aboie', 'aboient', 'aboies'], 'Un seul chien : il aboie.'),
    ])],
    undes: ['🪞 Un devient des', serie('Regarde dans le miroir : un seul, puis plusieurs.', () => { const [a, b, f] = un([['un chat', 'des chats', 'des chat'], ['une fleur', 'des fleurs', 'des fleur'], ['un ami', 'des amis', 'des ami'], ['une étoile', 'des étoiles', 'des étoile'], ['le livre', 'les livres', 'les livre'], ['la pomme', 'les pommes', 'les pomme'], ['ma robe', 'mes robes', 'mes robe'], ['mon doudou', 'mes doudous', 'mes doudou'], ['le lapin blanc', 'les lapins blancs', 'les lapin blanc'], ['la petite souris', 'les petites souris', 'les petite souris']]); return q(`${maj(a)} → ?`, [b, f, a.replace(/^(une?|la?e?|ma|mon) /, (m) => (/^m/.test(m) ? 'mes ' : /^l/.test(m) ? 'les ' : 'des ')) + 'x'], `${maj(a)}, ${b}.`); }, { n: 7 })],
    feminin: ['👫 Il ou elle', serie('Mets au féminin.', [['un ami', 'une amie', 'une ami'], ['un voisin', 'une voisine', 'une voisin'], ['un garçon', 'une fille', 'une garçone'], ['petit', 'petite', 'petitte'], ['grand', 'grande', 'grante'], ['content', 'contente', 'contante'], ['un cousin', 'une cousine', 'une cousin'], ['bleu', 'bleue', 'bleuse'], ['un marchand', 'une marchande', 'une marchante'], ['le roi', 'la reine', 'la roie']].map(([m, f, x]) => q(`${maj(m)} → au féminin ?`, [f, x, m], `${maj(m)}, ${f}.`)))],
    determinants: ['🔤 Le, la, les', serie('Quel petit mot va devant le nom ?', [['maison', 'la', 'le', 'les'], ['chat', 'le', 'la', 'les'], ['oiseaux', 'les', 'la', 'le'], ['école', 'l’', 'le', 'la'], ['soleil', 'le', 'la', 'les'], ['fleurs', 'les', 'le', 'la'], ['lune', 'la', 'le', 'les'], ['arbre', 'l’', 'la', 'les'], ['ballon', 'le', 'la', 'l’']].map(([n, r, a, b]) => q(`… ${n}`, [r, a, b], `On dit : ${r}${r === 'l’' ? '' : ' '}${n}.`)))],
    ordreVie: ['👶 La vie', ranger('Range du début à la fin.', [['un bébé', 'un enfant', 'un adulte', 'un grand-père'], ['le matin', 'le midi', 'l’après-midi', 'le soir'], ['la graine', 'la petite pousse', 'la fleur'], ['l’œuf', 'le poussin', 'la poule'], ['je me réveille', 'je m’habille', 'je vais à l’école', 'je me couche'], ['le printemps', 'l’été', 'l’automne', 'l’hiver']])],
    jours: ['📅 Les jours et les mois', serie('Pense à la comptine des jours et des mois.', [
      () => { const j = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], n = R(0, 6); return q(`Quel jour vient après ${j[n]} ?`, [j[(n + 1) % 7], j[(n + 6) % 7], j[(n + 3) % 7]], `Après ${j[n]}, c’est ${j[(n + 1) % 7]}.`); },
      () => { const j = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], n = R(0, 6); return q(`Quel jour est juste avant ${j[n]} ?`, [j[(n + 6) % 7], j[(n + 1) % 7], j[(n + 4) % 7]], `Avant ${j[n]}, c’est ${j[(n + 6) % 7]}.`); },
      () => { const m = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], n = R(0, 11); return q(`Quel mois vient après ${m[n]} ?`, [m[(n + 1) % 12], m[(n + 11) % 12], m[(n + 4) % 12]], `Après ${m[n]}, c’est ${m[(n + 1) % 12]}.`); },
      q('Combien de jours dans une semaine ?', [7, 5, 12], 'De lundi à dimanche : 7 jours.'), q('Combien de mois dans une année ?', [12, 7, 10], 'De janvier à décembre : 12 mois.'), q('Combien de saisons ?', [4, 2, 12], 'Printemps, été, automne, hiver.'), q('Aujourd’hui c’est mardi. Hier, c’était…', ['lundi', 'mercredi', 'dimanche'], 'Le jour avant mardi est lundi.'),
    ])],
    autrefois: ['🏺 Autrefois ou aujourd’hui', serie('Cet objet, c’est autrefois ou aujourd’hui ?', [['📱', 'le téléphone portable', 0], ['🕯️', 's’éclairer toujours à la bougie', 1], ['🐎', 'voyager tous les jours en charrette', 1], ['💻', 'l’ordinateur', 0], ['🪶', 'écrire à l’école avec une plume', 1], ['🚗', 'la voiture électrique', 0], ['🏰', 'vivre dans un château fort', 1], ['📺', 'la télévision à grand écran', 0]].map(([e, n, a]) => q(`${maj(n)} :`, a ? ['autrefois', 'aujourd’hui'] : ['aujourd’hui', 'autrefois'], a ? 'C’était il y a longtemps.' : 'C’est de notre temps.', image(e))))],
    tailles: ['🐜 Du petit au grand', ranger('Range du plus petit au plus grand.', [['la fourmi', 'la souris', 'le chat', 'l’éléphant'], ['la graine', 'la pomme', 'le panier', 'l’arbre'], ['la gomme', 'le livre', 'la chaise', 'la maison'], ['la maison', 'la rue', 'la ville', 'le pays'], ['5 cm', '30 cm', '80 cm', '1 m'], ['le bébé', 'l’enfant', 'le papa', 'la girafe']])],
    rangerNombres: ['🔢 Ranger', ranger('Range les nombres du plus petit au plus grand.', () => { const e = new Set(); while (e.size < 4) e.add(R(10, 99)); return [...e].sort((a, b) => a - b).map(String); })],
    loupe: ['🔍 À la loupe', serie('La loupe grossit les petites choses. Que voit-on ?', [
      q('Combien de pattes a une fourmi ?', [6, 4, 8], 'La fourmi est un insecte : 6 pattes.', image('🐜')), q('Combien de pattes a une araignée ?', [8, 6, 4], 'L’araignée a 8 pattes : ce n’est pas un insecte.', image('🕷️')),
      q('Que transporte l’abeille de fleur en fleur ?', ['du pollen', 'du sable', 'du lait'], 'La poudre jaune des fleurs, c’est le pollen.', image('🐝')), q('Où la coccinelle cache-t-elle ses ailes ?', ['sous sa carapace rouge', 'dans la terre', 'elle n’en a pas'], 'Elle ouvre sa carapace pour voler.', image('🐞')),
      q('Que devient la chenille ?', ['un papillon', 'un oiseau', 'un ver'], 'Elle se transforme en papillon.', image('🐛')), q('Pourquoi se lave-t-on les mains ?', ['pour enlever les microbes', 'pour les colorier', 'pour grandir'], 'Les microbes sont trop petits pour être vus.', image('🧼')),
      q('Quelle forme peut avoir un flocon de neige ?', ['une étoile', 'un cube', 'une boule rouge'], 'À la loupe, on dirait une étoile de glace.', image('❄️')),
    ])],
    paysages: ['🏞️ Les paysages', serie('Observe les paysages de Belgique.', [
      q('Où trouve-t-on des vagues et du sable ?', ['à la mer', 'à la montagne', 'en ville'], 'La mer du Nord borde la Belgique.', image('🏖️')), q('Où y a-t-il beaucoup de maisons, de magasins et de voitures ?', ['en ville', 'dans la forêt', 'à la mer'], 'C’est la ville.', image('🏙️')),
      q('Où voit-on des champs, des vaches et des tracteurs ?', ['à la campagne', 'à la mer', 'en ville'], 'C’est la campagne.', image('🚜')), q('Quel endroit est plein d’arbres ?', ['la forêt', 'la plage', 'la rue'], 'L’Ardenne a de grandes forêts.', image('🌲')),
      q('Qui a construit le pont ?', ['les hommes', 'la nature', 'les poissons'], 'Un pont est construit par les hommes.', image('🌉')), q('Qu’est-ce qui est naturel ?', ['une rivière', 'une route', 'un immeuble'], 'La rivière existe sans l’homme.', image('🏞️')), q('Bruxelles, c’est…', ['une ville', 'une mer', 'une montagne'], 'C’est la capitale de la Belgique.', image('🏙️')),
    ])],
    riviere: ['🚣 La rivière et la mer', serie('Suis l’eau de la rivière.', [
      q('Où commence une rivière ?', ['à la source', 'à la mer', 'dans une bouteille'], 'La source est le début de la rivière.', image('💧')), q('Où va l’eau des fleuves ?', ['à la mer', 'dans le ciel', 'sur la Lune'], 'Les fleuves finissent dans la mer.', image('🌊')),
      q('Dans quel sens coule l’eau ?', ['du haut vers le bas', 'du bas vers le haut', 'elle ne bouge pas'], 'L’eau descend la pente.', image('⛰️')), q('Qu’est-ce qui guide les bateaux la nuit ?', ['le phare', 'le pont', 'le château'], 'La lumière du phare montre la côte.', image('🗼')),
      q('Comment traverse-t-on une rivière à pied ?', ['sur un pont', 'sur un phare', 'sur un nuage'], 'Le pont relie les deux bords.', image('🌉')), q('Comment est l’eau de la mer ?', ['salée', 'sucrée', 'verte comme de la peinture'], 'L’eau de mer est salée.', image('🌊')),
    ])],
    heures: ['🕐 Lire l’heure', serie('Grande aiguille sur 12 : heure juste. Grande aiguille sur 6 : et demie.', () => { const h = R(1, 11), d = R(0, 1), n = (x, y) => (y ? `${x} h 30` : `${x} h`); return { ...q('Quelle heure est-il ?', [n(h, d * 30), n(h, d ? 0 : 30), n(h + 1, d * 30)], `Il est ${h} heure${s1(h)}${d ? ' et demie' : ''}.`, () => horloge(h, d * 30)), cle: h + '-' + d }; })],
    durees: ['⏳ Combien de temps ?', serie('Calcule des heures.', [
      () => { const h = R(1, 8), d = R(1, 4); return nb(`Il est ${h} heure${s1(h)}. Dans ${d} heure${s1(d)}, quelle heure sera-t-il ?`, h + d, `${h} + ${d} = ${h + d}.`, () => horloge(h, 0)); },
      () => { const h = R(1, 7), d = R(1, 4); return nb(`Hajar joue de ${h} h à ${h + d} h. Combien d’heures joue-t-elle ?`, d, `De ${h} à ${h + d} : ${d} heure${s1(d)}.`); },
      nb('Combien de minutes dans une heure ?', 60, 'La grande aiguille fait un tour : 60 minutes.'), nb('Combien de secondes dans une minute ?', 60, '1 minute = 60 secondes.'), nb('Combien de minutes dans une demi-heure ?', 30, 'La moitié de 60 minutes est 30.'),
      () => { const a = 5 * R(1, 6); return nb(`Hajar lit ${a} minutes le matin et 10 minutes le soir. Combien de minutes en tout ?`, a + 10, `${a} + 10 = ${a + 10} minutes.`); },
    ], { clavier: true, n: 6 })],
    moments: ['🌞 Le bon moment', serie('Que fait-on à cette heure-là ?', [q('À 8 heures du matin, Hajar…', ['part à l’école', 'dort depuis longtemps', 'mange le souper'], 'Le matin, on part à l’école.', image('🎒')), q('À midi, on…', ['mange', 'se couche', 'se réveille'], 'Midi, c’est l’heure du repas.', image('🍽️')), q('À 8 heures du soir, Hajar…', ['va au lit', 'part à l’école', 'est en récréation'], 'Le soir, on va dormir.', image('🌙')), q('Se laver les dents dure environ…', ['3 minutes', '3 heures', '3 jours'], 'C’est court : quelques minutes.', image('🪥')), q('Une journée d’école dure…', ['quelques heures', 'quelques secondes', 'quelques mois'], 'On y va le matin, on revient l’après-midi.', image('🏫')), q('Que fait-on pendant plusieurs heures ?', ['dormir la nuit', 'éternuer', 'cligner des yeux'], 'La nuit est longue.', image('😴'))])],
    famille: ['👨‍👩‍👧 La famille', serie('Qui est qui dans la famille ?', [q('La maman de ta maman, c’est…', ['ta grand-mère', 'ta sœur', 'ta cousine'], 'La maman de Maman est la grand-mère.', image('👵')), q('Le papa de ton papa, c’est…', ['ton grand-père', 'ton frère', 'ton oncle'], 'Le papa de Papa est le grand-père.', image('👴')), q('Soumaya est la … de Hajar.', ['sœur', 'maman', 'tante'], 'Elles ont les mêmes parents.', image('👧👧')), q('Zakaria est le … de Hajar.', ['frère', 'papa', 'cousin'], 'Ils ont les mêmes parents.', image('👦')), q('Le frère de ton papa, c’est…', ['ton oncle', 'ton frère', 'ton grand-père'], 'Le frère de Papa est ton oncle.', image('👨')), q('Qui est né en premier ?', ['le grand-père', 'le papa', 'l’enfant'], 'Le grand-père est le plus âgé.', image('👴👨👦'))])],
    images: ['🖼️ Vrai ou inventé ?', serie('Un ordinateur peut inventer des images. Réfléchis !', [q('Tu vois une photo d’un chat bleu sur la Lune. C’est…', ['une image inventée', 'une vraie photo', 'un miroir'], 'Un chat ne peut pas vivre sur la Lune.', image('🐱🌙')), q('Une image est très jolie. Est-elle toujours vraie ?', ['non', 'oui'], 'Une image peut être inventée.', image('🖼️')), q('Tu n’es pas sûre qu’une image est vraie. Que fais-tu ?', ['je demande à un adulte', 'je l’envoie à tous', 'j’y crois tout de suite'], 'On vérifie avec un adulte.', image('🙋‍♀️')), q('L’ordinateur demande ton adresse. Que fais-tu ?', ['j’appelle Papa ou Maman', 'je l’écris', 'j’invente un jeu'], 'On ne donne jamais son adresse sans ses parents.', image('💻')), q('Un robot qui parle peut-il se tromper ?', ['oui', 'non'], 'Une machine peut dire des bêtises.', image('🤖')), q('Une image te fait peur. Que fais-tu ?', ['je ferme et j’en parle à un adulte', 'je la garde en secret', 'je continue seule'], 'On en parle toujours à un adulte.', image('😨'))])],
    espace: ['🚀 L’espace', serie('Regarde le ciel.', [q('Qu’est-ce qui nous éclaire le jour ?', ['le Soleil', 'la Lune', 'une lampe'], 'Le Soleil est une étoile.', image('☀️')), q('Où vivons-nous ?', ['sur la Terre', 'sur la Lune', 'sur le Soleil'], 'La Terre est notre planète.', image('🌍')), q('Comment s’appelle une personne qui voyage dans l’espace ?', ['un ou une astronaute', 'un facteur', 'un boulanger'], 'Les astronautes voyagent en fusée.', image('👩‍🚀')), q('Dans la station de l’espace, les objets…', ['flottent', 'tombent toujours', 'chantent'], 'Là-haut, tout flotte !', image('🛰️')), q('Quelle forme a la Terre ?', ['une boule', 'un cube', 'une assiette plate'], 'La Terre est ronde comme une boule.', image('🌍')), q('Quand voit-on le mieux les étoiles ?', ['la nuit', 'à midi', 'quand il pleut'], 'La nuit, le ciel est noir.', image('🌌'))])],
    jourNuit: ['🌗 Le jour et la nuit', serie('La Terre tourne comme une toupie.', [q('Quand notre côté de la Terre est face au Soleil, il fait…', ['jour', 'nuit', 'noir'], 'Le Soleil nous éclaire.', image('🌞🌍')), q('Quand il fait nuit chez nous, de l’autre côté de la Terre il fait…', ['jour', 'nuit aussi', 'toujours froid'], 'Le Soleil éclaire l’autre côté.', image('🌍')), q('Combien d’heures dure une journée entière, avec la nuit ?', [24, 12, 60], 'Un jour entier dure 24 heures.', image('🕛')), q('Le matin, le Soleil…', ['se lève', 'se couche', 'dort'], 'Le jour commence.', image('🌅')), q('Le soir, le Soleil…', ['se couche', 'se lève', 'gèle'], 'La nuit arrive.', image('🌇'))], { n: 5 })],
    eau: ['💧 L’eau', serie('L’eau est partout !', [q('Quand l’eau gèle, elle devient…', ['de la glace', 'du sable', 'de la fumée'], 'Quand il fait très froid, l’eau devient dure.', image('🧊')), q('Quand la glace a chaud, elle…', ['fond', 'grandit', 'vole'], 'Elle redevient de l’eau.', image('🧊☀️')), q('D’où vient la pluie ?', ['des nuages', 'des arbres', 'des maisons'], 'Les nuages sont faits de petites gouttes.', image('🌧️')), q('Comment économiser l’eau ?', ['fermer le robinet', 'laisser couler', 'prendre dix bains'], 'On ferme le robinet quand on se brosse les dents.', image('🚰')), q('Qui a besoin d’eau pour vivre ?', ['les plantes, les animaux et nous', 'seulement les poissons', 'personne'], 'Tous les êtres vivants ont besoin d’eau.', image('🌱🐶👧')), q('Quelle eau peut-on boire ?', ['l’eau du robinet', 'l’eau de la mer', 'l’eau d’une flaque'], 'L’eau de mer est salée et une flaque est sale.', image('🥛'))])],
    gestes: ['🐚 Les bons gestes', serie('Comment protéger la mer ?', [
      q('Sur la plage, tu finis ta collation. Où va l’emballage ?', ['à la poubelle', 'dans le sable', 'dans l’eau'], 'On ne laisse rien sur la plage.', image('🏖️🗑️')), q('Tu vois un crabe vivant. Que fais-tu ?', ['je le regarde et je le laisse', 'je le mets dans mon sac', 'je l’écrase'], 'Le crabe vit dans la mer.', image('🦀')),
      q('Pourquoi les sacs en plastique sont-ils dangereux ?', ['les tortues peuvent les manger', 'ils font du bruit', 'ils sont trop jolis'], 'Une tortue croit que c’est à manger.', image('🐢')), q('Pour boire à la plage, tu prends…', ['une gourde', 'dix bouteilles en plastique', 'l’eau de la mer'], 'La gourde sert plusieurs fois.', image('💧')),
      q('Que peux-tu ramasser avec des gants et un adulte ?', ['des déchets', 'des méduses', 'des mouettes'], 'On nettoie avec un adulte.', image('🧤')), q('Le robinet coule pour rien. Que fais-tu ?', ['je le ferme', 'je pars', 'je l’ouvre plus fort'], 'L’eau est précieuse.', image('🚰')),
    ])],
    fete: ['🎉 Préparer la fête', serie('Calcule pour préparer la fête.', [
      () => { const n = R(3, 9); return nb(`${n} enfants viennent. Chacun reçoit 2 ballons. Combien de ballons ?`, 2 * n, `${n} × 2 = ${2 * n}.`, image('🎈')); },
      () => { const n = R(2, 6); return nb(`Il y a ${n} assiettes de 5 crêpes. Combien de crêpes ?`, 5 * n, `${n} × 5 = ${5 * n}.`, image('🥞')); },
      () => { const a = R(5, 9), b = R(4, 9); return nb(`Les guirlandes coûtent ${a} € et le gâteau ${b} €. Combien paie-t-on ?`, a + b, `${a} + ${b} = ${a + b} €.`, image('🎂')); },
      () => { const a = R(6, 16); return nb(`Tu as 20 € pour la fête. Tu dépenses ${a} €. Combien reste-t-il ?`, 20 - a, `20 − ${a} = ${20 - a} €.`, image('💶')); },
      () => { const n = R(2, 5); return nb(`Pour 4 personnes, il faut ${2 * n} œufs. Pour 2 personnes, il en faut la moitié. Combien ?`, n, `La moitié de ${2 * n} est ${n}.`, image('🥚')); },
      () => { const n = R(2, 9); return nb(`Il y a ${n} paquets de 10 bougies. Combien de bougies ?`, 10 * n, `${n} × 10 = ${10 * n}.`, image('🕯️')); },
    ], { clavier: true })],
    temperature: ['🌡️ Chaud ou froid', serie('Plus le nombre est grand, plus il fait chaud.', [
      () => { const a = R(2, 15), b = a + R(3, 15); return q(`Lundi il fait ${a} degrés. Mardi il fait ${b} degrés. Quel jour fait-il le plus chaud ?`, ['mardi', 'lundi', 'c’est pareil'], `${b} est plus grand que ${a}.`, image('🌡️')); },
      q('Il fait 30 degrés. Hajar met…', ['un t-shirt', 'un manteau', 'une écharpe'], '30 degrés, c’est très chaud.', image('☀️')), q('Il fait 2 degrés. Hajar met…', ['un manteau et un bonnet', 'un maillot', 'des sandales'], '2 degrés, c’est froid.', image('❄️')), q('À 0 degré, l’eau…', ['gèle', 'bout', 'disparaît'], 'L’eau devient de la glace.', image('🧊')), q('Quand il fait plus chaud, le liquide du thermomètre…', ['monte', 'descend', 'change de maison'], 'La chaleur le fait monter.', image('🌡️⬆️')),
      () => { const a = R(5, 15), b = R(2, 9); return q(`Le matin il fait ${a} degrés. À midi, il fait ${b} degrés de plus. Combien ?`, faux(a + b, a + b + 1, a, a + b - 1).map((x) => x + ' degrés'), `${a} + ${b} = ${a + b} degrés.`, image('🌡️')); },
    ])],
  };

  // ——— les panneaux : ancien nom de panneau → titre et jeux ———
  const P = {
    alchimiste: ['🥛 La fontaine aux litres', 'verser litres recipients'], balance: ['⚖️ La balance enchantée', 'peser plusLourd kilos'], solides: ['🧊 L’atelier des solides', 'solides faces'],
    fractions: ['🥧 Moitiés et quarts', 'colorier parts moities'], porte: ['🔷 L’atelier des figures', 'figures cotes tour'], potion: ['✨ La potion des étoiles', 'potion verser peser'],
    dessin: ['🦋 La table à dessin magique', 'miroir symetrie chemin'], 'abaque-grandeurs': ['📏 L’atelier des mesures', 'mesurer unites metre'], omtrek: ['🚶 Le tour des figures', 'tour compareTour'],
    'nl-omtrek': ['🇧🇪 Vormen — Les formes', 'vormen'], cercle: ['🔷 L’atelier des figures', 'figures cotes tour'], boulier: ['🧮 Le boulier magique', 'boulier lire comparer'],
    decimaux: ['💶 Le comptoir des pièces', 'payer compterPieces rendre'], probleme: ['🪜 L’escalier des problèmes', 'problemes bonCalcul'], 'abaque-nombres': ['🔢 Dizaines et unités', 'decomposer rangerNombres suites'],
    'bd-operations': ['➕ Les astuces de calcul', 'amis10 passer10 doubles groupes'], 'bd-francais': ['📖 La phrase', 'phrase natures sujet'], verbes: ['🪜 L’escalier des verbes', 'present infinitif quand'],
    plume: ['🪶 La plume enchantée', 'motsOutils bienEcrit accords'], 'pluriels-al': ['🪞 Le miroir un et des', 'undes accords'], 'pluriels-ail': ['🪞 Le miroir des filles et des garçons', 'feminin'], 'pluriels-rare': ['🪞 Le miroir des petits mots', 'determinants'],
    frise: ['⏳ La machine à remonter le temps', 'ordreVie jours autrefois'], echelles: ['🐜 Du plus petit au plus grand', 'tailles rangerNombres'], micro: ['🔍 Le monde à la loupe', 'loupe'],
    paysages: ['🏞️ Les paysages', 'paysages riviere chemin'], riviere: ['🚣 La rivière et la mer', 'riviere eau'], 'village-peinture': ['🖌️ Peindre la maison', 'surface tour'],
    'village-marche': ['🧺 Le marché', 'payer compterPieces rendre'], 'village-horloge': ['🕰️ L’horloge du village', 'heures durees moments'], 'village-bdfamille': ['👨‍👩‍👧 La famille', 'famille ordreVie'],
    'europe-euro': ['💶 L’euro', 'compterPieces payer rendre'], ia: ['🤖 La machine à images', 'images'], livre: ['📖 Le Livre-Monde', 'eau espace loupe'], 'ciel-globe': ['🌗 Le jour et la nuit', 'jourNuit espace'],
    'etats-thermo': ['🌡️ Le thermomètre', 'temperature eau'],
  };
  const vers = (s) => {
    if (P[s]) return s;
    if (s === 'contour-deplie') return 'porte';
    if (s === 'dessin-bdcoord') return 'paysages';
    if (s.startsWith('dessin-')) return 'dessin';
    if (s.startsWith('abaque-grandeurs-')) return 'abaque-grandeurs';
    if (s === 'etats-lire') return 'etats-thermo';
    if (['vallee-bloc', 'vallee-bd', 'vallee-bdville', 'vallee-croquis', 'vallee-photo'].includes(s)) return 'paysages';
    if (['vallee-riviere', 'vallee-bdriviere'].includes(s)) return 'riviere';
    if (s.startsWith('actu-')) return 'livre';
    return null;
  };
  // Épreuves et documents officiels de P4 : on ouvre à la place le Grand Défi, qui puise dans les questions de P2.
  const EXAMENS = /^(examens-|cahier$|interdio$|examblanc$|fractions-simples$|doc202[56]$)/;

  // Un onglet P2 à placer dans un panneau d'app.js : window.__p2.onglet('payer')
  const onglet = (id) => (hote, dire) => { JEUX[id][1](hote, dire, id); };

  function ouvrir(s) {
    const id = vers(s);
    if (!id) return false;
    const [titre, liste] = P[id], ids = liste.split(' ');
    const parole = i('div', { class: 'be-say cc-say', 'aria-live': 'polite' }), dire = (t, voix = true) => { parole.textContent = t; if (voix) H.W(t); };
    const zone = i('div');
    const btns = ids.map((j) => i('button', { class: 'btn small', type: 'button', 'data-testid': 'p2-tab-' + j, onclick: () => choisir(j) }, (partie().ok[j] ? '⭐ ' : '') + JEUX[j][0]));
    H.Y(i('div', { class: 'panel be-panel ws-panel p2-panel' }, H.K(), i('h2', null, titre), i('div', { class: 'actions wrap' }, ...btns), zone, parole), { label: titre, onClose: () => H.B() });
    function choisir(j) { H.B(); btns.forEach((b, n) => b.classList.toggle('primary', ids[n] === j)); zone.replaceChildren(); parole.textContent = ''; JEUX[j][1](zone, dire, j); }
    choisir(ids[0]);
    return true;
  }
  window.__p2 = { ouvrir, onglet, estExamen: (s) => EXAMENS.test(s), jeux: JEUX, panneaux: P };
})();
