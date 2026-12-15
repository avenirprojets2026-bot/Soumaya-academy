// La Papeterie enchantée, version « parc d'attractions scientifique » : le parc des fournitures (toboggan, aimants,
// balançoire des règles), le laboratoire secret de la fontaine (flotte ou coule, couleurs, avions en papier),
// les Olympiades de la papeterie, les défis dans la vraie vie et « Ma papeterie à moi » (budget 50 €, cliente flamande).
import { asset } from './asset.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, nombres, eur } from './escales_kit.js';

const VX = (f) => asset('assets/voice/pp2/' + f);
const P = () => { const b = S.get(); const g = b.pp2 || (b.pp2 = {}); g.defis = g.defis || {}; g.ok = g.ok || []; return g; };
const save = () => S.save();
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
let son = null;
const joue = (f) => { try { if (son) Voice.fadeOutEl(son); son = Voice.playUrl(VX(f)); } catch (e) { /* */ } };
const gagne = (k, host) => { const g = P(); if (!g.ok.includes(k)) { g.ok.push(k); save(); } reussi('pp2-' + k, host); };
const ONE = (titre, fn, sous) => panneau(titre, [['x', titre, (b, t) => fn(b, t)]], { sous, cls: 'pa-panel md-panel pp2-panel' });

// ---------- 1. Le toboggan géant des trombones ----------
function toboggan(body, talk) {
  const SURF = { plastique: ['🧴 Plastique lisse', 0.1], tissu: ['🧣 Tissu', 0.45], sable: ['🏖️ Sable', 0.8] };
  const VEH = { gomme: ['🧽 Gomme', 1], taille: ['✏️ Taille-crayon', 1], voiture: ['🚗 Voiture en papier', 1] };
  let surf = 'plastique', veh = 'gomme', pente = 30;
  const piste = h('div', { class: 'pp2-piste' }), mobile = h('div', { class: 'pp2-mobile' }, VEH[veh][0].split(' ')[0]), res = h('p', { class: 'prompt' });
  piste.append(mobile);
  const slider = h('input', { type: 'range', min: 10, max: 60, step: 5, value: pente, 'aria-label': 'Pente du toboggan', 'data-testid': 'pp2-pente', oninput: (e) => { pente = +e.target.value; dessin(); } });
  const choix = (obj, cur, set) => h('div', { class: 'actions wrap' }, ...Object.entries(obj).map(([k, [l]]) => btn(l, (e) => { set(k); e.currentTarget.parentNode.querySelectorAll('button').forEach((x) => x.classList.remove('primary')); e.currentTarget.classList.add('primary'); dessin(); }, k === cur ? 'small primary' : 'small')));
  const dessin = () => { piste.style.setProperty('--pente', pente + 'deg'); mobile.textContent = VEH[veh][0].split(' ')[0]; };
  const lance = () => { const f = SURF[surf][1], g = Math.sin(pente * Math.PI / 180); const v = Math.max(0, g - f * Math.cos(pente * Math.PI / 180));
    const dist = Math.round(v * 120); mobile.classList.remove('go'); void mobile.offsetWidth; mobile.style.setProperty('--dist', Math.min(100, dist) + '%'); mobile.style.setProperty('--dur', (v ? 2.4 - v : 2.6) + 's'); mobile.classList.add('go');
    Sfx.tap(); setTimeout(() => { res.textContent = v <= 0.02 ? `😮 Ton véhicule ne bouge presque pas : le frottement du ${SURF[surf][0].split(' ')[1].toLowerCase()} est trop fort pour cette pente.` : `🏁 Ton véhicule glisse sur ${dist} cm après le toboggan. ${surf === 'plastique' ? 'Le plastique lisse frotte très peu.' : surf === 'tissu' ? 'Le tissu freine un peu.' : 'Le sable freine beaucoup !'}`; talk(res.textContent, false); }, 1800); };
  body.append(h('p', null, 'Choisis ta surface, ton véhicule et la pente, puis lance-toi avec ton petit chat !'), choix(SURF, surf, (k) => { surf = k; }), choix(VEH, veh, (k) => { veh = k; }), h('label', { class: 'pp2-lab' }, '📐 Pente : ', slider), piste, row(btn('🛝 Glisser !', lance, 'primary', 'pp2-glisser')), res);
  dessin();
  const z = h('div'); body.append(h('h3', null, '🧠 Les questions du toboggan'), z);
  qcm(z, talk, [
    { q: 'Sur quelle surface glisses-tu le plus facilement ?', opts: ['Le plastique lisse', 'Le tissu', 'Le sable'], why: 'Une surface lisse produit moins de frottements.' },
    { q: 'Que se passe-t-il si on augmente la pente ?', opts: ['On va plus vite', 'On va moins vite', 'Rien ne change'], why: 'Plus la pente est forte, plus la gravité nous accélère.' },
    { q: 'Pourquoi ralentit-on en arrivant sur le sable ?', opts: ['À cause des frottements', 'Parce que le sable est chaud', 'Parce qu’on devient plus lourd'], why: 'Le sable frotte beaucoup et freine le mouvement.' },
    { q: 'Quelle force nous attire vers le sol ?', opts: ['La gravité (la pesanteur)', 'Le magnétisme', 'Le vent'], why: 'La Terre attire tous les objets vers elle : c’est la gravité.' },
    { q: 'Comment ralentir ton véhicule ?', opts: ['Diminuer la pente ou mettre une surface qui frotte', 'Le peindre en rouge', 'Le rendre plus brillant'], why: 'Moins de pente ou plus de frottements = moins de vitesse.' },
  ], (ok) => { if (ok >= 3) gagne('toboggan', body); });
}

// ---------- 2. La pêche aux trombones magnétiques ----------
function peche(body, talk) {
  const OBJ = [['📎', 'Trombone en acier', true], ['🧽', 'Gomme', false], ['✏️', 'Crayon en bois', false], ['🔗', 'Attache en plastique', false], ['🔩', 'Clou en fer', true], ['🥫', 'Feuille d’aluminium', false], ['🪙', 'Pièce de 1 centime (acier cuivré)', true], ['🥄', 'Cuillère en inox… à tester !', null]];
  let i = 0, ok = 0; const z = h('div', { class: 'pp2-peche' }); body.append(h('p', null, '🧲 Fais d’abord ton hypothèse : l’aimant va-t-il attraper l’objet ?'), z);
  const next = () => {
    if (i >= OBJ.length) { z.replaceChildren(h('p', { class: 'prompt' }, `${ok} bonnes hypothèses !`));
      const q = h('div'); z.append(q); qcm(q, talk, [{ q: 'Question piège : tous les métaux sont-ils attirés par un aimant ?', opts: ['Non', 'Oui'], why: 'Le fer, l’acier, le nickel et le cobalt sont attirés ; l’aluminium, le cuivre ou l’or ne le sont pas.' }], (o) => { if (o && ok >= 5) gagne('peche', body); }); return; }
    const [ic, n, att] = OBJ[i];
    const rep = (oui) => { const vrai = att === null ? false : att; const bon = oui === vrai; if (bon) { ok++; Sfx.ok(); } else Sfx.tap();
      const exp = att === null ? 'La plupart des cuillères en inox ne sont presque pas attirées : tous les aciers inoxydables ne réagissent pas pareil ! On vérifie toujours par l’expérience.' : vrai ? `L’aimant l’attrape : ${n.toLowerCase()} contient du fer.` : `L’aimant ne l’attrape pas : ${n.toLowerCase()} ne contient pas de fer.`;
      talk((bon ? 'Bonne hypothèse ! ' : 'Observe bien : ') + exp, false); i++; setTimeout(next, 2600); };
    z.replaceChildren(h('div', { class: 'pp2-obj' }, h('span', { class: 'pp2-big' }, ic), h('b', null, n)), row(btn('🧲 Oui, attiré', () => rep(true), 'primary', 'pp2-oui'), btn('🚫 Non, pas attiré', () => rep(false), '', 'pp2-non')));
  };
  next();
}

// ---------- 3. La balançoire des règles géantes ----------
function balancoire(body, talk) {
  const M = { cahier: ['📒 Cahier', 200], gomme: ['🧽 Gomme', 20], trousse: ['👝 Trousse', 100] };
  let droite = []; const gauche = 400; // Hajar a posé 2 cahiers
  const barre = h('div', { class: 'pp2-barre' }), info = h('p', { class: 'prompt' });
  const dessin = () => { const d = droite.reduce((s, k) => s + M[k][1], 0); const ang = Math.max(-14, Math.min(14, (gauche - d) / 25)); barre.style.setProperty('--ang', (-ang) + 'deg');
    info.textContent = `À gauche (Hajar) : 2 cahiers = 400 g · À droite : ${droite.length ? droite.map((k) => M[k][0].split(' ')[0]).join(' ') : 'rien'} = ${d} g`;
    if (d === gauche) { info.textContent += ' — ⚖️ Équilibre parfait !'; Sfx.win(); burst(body); gagne('balancoire', body); } };
  body.append(h('p', null, 'Hajar a posé 2 cahiers (200 g chacun) de son côté. Équilibre la règle géante avec tes fournitures, à la même distance du centre.'), h('div', { class: 'pp2-bal' }, h('span', null, '👧📒📒'), barre, h('span', null, '⬅️ ➡️')), info,
    row(...Object.entries(M).map(([k, [l, g]]) => btn(`${l} (${g} g)`, () => { droite.push(k); dessin(); }, 'small', 'pp2-add-' + k)), btn('↩️ Vider', () => { droite = []; dessin(); }, 'small')));
  dessin();
  const z = h('div'); body.append(h('h3', null, '🧠 Les questions de la balançoire'), z);
  nombres(z, talk, [
    { q: 'Combien de gommes (20 g) faut-il pour obtenir la masse d’un cahier (200 g) ?', a: 10, unit: 'gommes', why: '200 : 20 = 10.' },
    { q: 'Combien de trousses (100 g) pour équilibrer 3 cahiers à la même distance du centre ?', a: 6, unit: 'trousses', why: '3 × 200 g = 600 g et 600 : 100 = 6.' },
  ], () => { const q = h('div'); z.append(q); qcm(q, talk, [
    { q: 'Si Hajar se rapproche du centre, que se passe-t-il ?', opts: ['Son côté remonte : il pèse moins sur la balançoire', 'Son côté descend encore plus', 'Rien du tout'], why: 'Plus on est près du point d’appui, moins on fait pencher le levier.' },
    { q: 'Comment soulever un objet lourd avec un levier ?', opts: ['Mettre l’appui près de l’objet et pousser loin de l’appui', 'Mettre l’appui loin de l’objet', 'Pousser tout près de l’appui'], why: 'Un long bras de levier de ton côté multiplie ta force.' }], () => {}); });
}

// ---------- 4. Le laboratoire secret de la fontaine ----------
function flotte(body, talk) {
  const OBJ = [['🍾', 'Un bouchon en liège', true, 'Le liège est léger et plein d’air : il flotte.'], ['🪙', 'Une pièce de monnaie', false, 'Le métal est très dense : la pièce coule.'], ['✏️', 'Un crayon en bois', true, 'Le bois est moins dense que l’eau : il flotte.'], ['⚫', 'Une boule de pâte à modeler', false, 'La boule est compacte : elle coule.'], ['⛵', 'Un bateau fait avec la même pâte', true, 'Même masse, mais la forme creuse déplace beaucoup d’eau : le bateau flotte !']];
  let i = 0, ok = 0; const z = h('div'); body.append(h('p', null, '🔬 Pour chaque objet : fais d’abord ton hypothèse, puis observe le bassin.'), z);
  const next = () => {
    if (i >= OBJ.length) { z.replaceChildren(h('p', { class: 'prompt' }, `${ok} / ${OBJ.length} hypothèses justes.`)); const q = h('div'); z.append(q);
      qcm(q, talk, [{ q: 'Question exceptionnelle : comment faire flotter un objet qui coulait, sans changer sa masse ?', opts: ['Changer sa forme pour qu’il soit creux, comme un bateau', 'Le peindre', 'Le couper en deux et jeter un morceau'], why: 'Une forme creuse déplace plus d’eau : la poussée de l’eau devient assez forte (poussée d’Archimède).' }], (o) => { if (o) gagne('flotte', body); }); return; }
    const [ic, n, fl, exp] = OBJ[i]; const bassin = h('div', { class: 'pp2-bassin' }, h('span', { class: 'pp2-big pp2-tombe' }, ic));
    const rep = (oui) => { const bon = oui === fl; if (bon) { ok++; Sfx.ok(); } else Sfx.tap(); bassin.firstChild.classList.add(fl ? 'flotte' : 'coule'); talk((bon ? 'Hypothèse vérifiée ! ' : 'Hypothèse fausse, mais on apprend ! ') + exp, false); i++; setTimeout(next, 3000); };
    z.replaceChildren(h('b', null, n), bassin, row(btn('🛟 Il va flotter', () => rep(true), 'primary', 'pp2-flotte'), btn('⚓ Il va couler', () => rep(false), '', 'pp2-coule')));
  };
  next();
}
function couleurs(body, talk) {
  const C = { bleu: '#1e6fd9', jaune: '#ffd21f', rouge: '#e2232b', blanc: '#ffffff', violet: '#7b3fb5' };
  let pot = []; const vue = h('div', { class: 'pp2-pot' }), nom = h('b');
  const MIX = { 'bleu+jaune': ['vert', '#2e9e45'], 'jaune+rouge': ['orange', '#f28a1a'], 'blanc+rouge': ['rose', '#f59cb7'], 'blanc+violet': ['violet clair (lilas)', '#c8a6e6'], 'bleu+rouge': ['violet', '#7b3fb5'] };
  const maj = () => { const k = [...pot].sort().join('+'); const m = MIX[k]; vue.style.background = m ? m[1] : pot.length ? C[pot[0]] : '#eee'; nom.textContent = m ? '🎨 ' + m[0] : pot.length ? pot.join(' + ') : 'Choisis deux couleurs'; if (m) { Sfx.ok(); talk(`${pot[0]} + ${pot[1]} = ${m[0]} !`, false); } };
  body.append(h('p', null, 'Verse deux peintures dans le pot pour découvrir la couleur obtenue.'), row(...Object.keys(C).map((k) => h('button', { class: 'pp2-peinture', type: 'button', style: `background:${C[k]}`, 'aria-label': k, onclick: () => { pot = pot.length >= 2 ? [k] : [...pot, k]; maj(); } }))), vue, nom);
  maj(); const z = h('div'); body.append(z);
  qcm(z, talk, [
    { q: 'Bleu + jaune = ?', opts: ['Vert', 'Orange', 'Violet'], why: 'Le bleu et le jaune donnent du vert.' },
    { q: 'Rouge + jaune = ?', opts: ['Orange', 'Rose', 'Marron'], why: 'Le rouge et le jaune donnent de l’orange.' },
    { q: 'Blanc + rouge = ?', opts: ['Rose', 'Violet', 'Orange'], why: 'Le blanc éclaircit le rouge : on obtient du rose.' },
    { q: 'Comment obtenir un violet plus clair ?', opts: ['Ajouter du blanc', 'Ajouter du noir', 'Ajouter du vert'], why: 'Le blanc éclaircit toutes les couleurs.' },
    { q: 'Le cartable de Hajar est lilas. Comment reproduire sa couleur ?', opts: ['Violet + un peu de blanc', 'Jaune + vert', 'Rouge + noir'], why: 'Le lilas est un violet clair.' },
  ], (ok) => { if (ok >= 4) gagne('couleurs', body); });
}
function avions(body, talk) {
  const AILES = { droites: ['✈️ Ailes droites', 0], pointues: ['🛩️ Ailes pointues', 30], larges: ['🪁 Ailes larges', -20] }; let ailes = 'pointues', essais = [];
  const tab = h('div', { class: 'pp2-tab' });
  const maj = () => tab.replaceChildren(h('table', null, h('tr', null, h('th', null, 'Essai'), h('th', null, 'Distance')), ...essais.map((d, i) => h('tr', null, h('td', null, String(i + 1)), h('td', null, d)))));
  body.append(h('p', null, 'Choisis la forme des ailes et lance trois fois ton avion. Les mesures du carnet de Soumaya : 250 cm, 3 m et 280 cm.'), row(...Object.entries(AILES).map(([k, [l]]) => btn(l, () => { ailes = k; talk('Ailes choisies : ' + l, false); }, 'small'))),
    row(btn('🚀 Lancer', () => { if (essais.length >= 3) return; essais.push(['250 cm', '3 m', '280 cm'][essais.length]); Sfx.tap(); maj(); if (essais.length === 3) quiz(); }, 'primary', 'pp2-lancer')), tab);
  maj(); const z = h('div'); body.append(z);
  const quiz = () => nombres(z, talk, [
    { q: 'Convertis 3 m en centimètres.', a: 300, unit: 'cm', why: '1 m = 100 cm, donc 3 m = 300 cm.' },
    { q: 'Quel essai est allé le plus loin ? (numéro)', a: 2, why: '3 m = 300 cm, c’est plus que 280 cm et 250 cm.' },
    { q: 'Quelle différence entre le meilleur et le moins bon essai ?', a: 50, unit: 'cm', why: '300 − 250 = 50 cm.' },
  ], (ok) => { if (ok >= 2) gagne('avions', body); body.append(h('p', { class: 'muted' }, '💡 Pour améliorer ton avion : des ailes bien symétriques, des plis nets et un lancer doux, bien droit.')); });
}

// ---------- 5. Les Olympiades de la papeterie ----------
function course(body, talk) {
  const T = [['Soumaya', 42], ['Hajar', 48], ['Zakaria', 55], ['Papa', 46]];
  body.append(h('p', null, '🏃 La course en famille sur la règle géante :'), h('div', { class: 'pp2-tab' }, h('table', null, h('tr', null, h('th', null, 'Participant'), h('th', null, 'Temps')), ...T.map(([n, t]) => h('tr', null, h('td', null, n), h('td', null, t + ' s'))))));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    { q: 'Qui a gagné la course ?', opts: ['Soumaya', 'Papa', 'Hajar'], why: 'Le plus petit temps gagne : 42 s.' },
    { q: 'Qui est arrivé troisième ?', opts: ['Hajar', 'Papa', 'Zakaria'], why: 'Ordre : Soumaya 42 s, Papa 46 s, Hajar 48 s, Zakaria 55 s.' },
  ], () => nombres(z, talk, [
    { q: 'Quelle différence de temps sépare Soumaya de Zakaria ?', a: 13, unit: 's', why: '55 − 42 = 13 s.' },
    { q: 'Combien de secondes Papa doit-il gagner pour égaler Soumaya ?', a: 4, unit: 's', why: '46 − 42 = 4 s.' },
  ], (ok) => { const pod = h('div', { class: 'pp2-podium' }, h('div', { class: 'p2' }, '🥈', h('b', null, 'Papa')), h('div', { class: 'p1' }, '🥇', h('b', null, 'Soumaya')), h('div', { class: 'p3' }, '🥉', h('b', null, 'Hajar')));
    z.append(h('p', null, '🏅 Classement du plus rapide au plus lent : Soumaya, Papa, Hajar, Zakaria.'), pod); Sfx.win(); burst(body); if (ok >= 1) gagne('course', body); }));
}
function lancer(body, talk) {
  let tirs = 0, dedans = 0; const terrain = h('div', { class: 'pp2-terrain' }), corb = h('div', { class: 'pp2-corbeille' }, '🗑️'), boule = h('div', { class: 'pp2-boule' }, '⚪'), sc = h('p', { class: 'prompt' });
  terrain.append(corb, boule); let x = 0, dir = 1; const t = setInterval(() => { if (!terrain.isConnected) { clearInterval(t); return; } x += dir * 2.2; if (x > 85 || x < 0) dir *= -1; corb.style.left = x + '%'; }, 30);
  const tire = () => { if (tirs >= 5) return; tirs++; boule.classList.remove('vole'); void boule.offsetWidth; boule.classList.add('vole'); const ok = Math.abs(x + 7 - 50) < 9; if (ok) { dedans++; Sfx.ok(); } else Sfx.tap();
    sc.textContent = `${ok ? '🎯 Dans la corbeille !' : '💨 Raté…'} ${dedans} / ${tirs}`; if (tirs === 5) { clearInterval(t); talk(`Tu as mis ${dedans} boules sur 5 dans la corbeille !`, false); if (dedans >= 2) gagne('lancer', body); } };
  body.append(h('p', null, '🎯 Lance ta boule de papier quand la corbeille passe au milieu ! 5 essais.'), terrain, row(btn('🎯 Lancer !', tire, 'primary', 'pp2-tir')), sc);
}
function parachute(body, talk) {
  const T = { petit: ['🪂 Petit parachute', 1.2], moyen: ['🪂 Moyen', 2.2], grand: ['🪂 Grand parachute', 3.4] };
  const ciel = h('div', { class: 'pp2-ciel' }), p = h('div', { class: 'pp2-para' }, '🪂'); ciel.append(p, h('div', { class: 'pp2-cible' }, '🎯'));
  const lache = (k) => { p.classList.remove('tombe'); void p.offsetWidth; p.style.setProperty('--dur', T[k][1] + 's'); p.classList.add('tombe'); Sfx.tap(); setTimeout(() => talk(k === 'grand' ? 'Le grand parachute freine beaucoup : il touche la cible en douceur !' : k === 'petit' ? 'Le petit parachute tombe vite : il freine peu.' : 'Le parachute moyen freine un peu.', false), T[k][1] * 1000); };
  body.append(h('p', null, 'Choisis un parachute et lâche-le : lequel tombe le plus lentement ?'), ciel, row(...Object.entries(T).map(([k, [l]]) => btn(l, () => lache(k), 'small', 'pp2-para-' + k))));
  const z = h('div'); body.append(z);
  qcm(z, talk, [{ q: 'Pourquoi un grand parachute ralentit-il davantage la chute ?', opts: ['Il prend plus d’air : la résistance de l’air est plus grande', 'Il est plus lourd', 'Il attire les nuages'], why: 'Plus la surface est grande, plus l’air freine la chute.' }], (o) => { if (o) gagne('parachute', body); });
}

// ---------- 6. Les défis dans la vraie vie ----------
const DEFIS = [['mesure', '📏', 'L’exploratrice', 'Mesure ton bureau, ton cahier et ta trousse avec une règle ou un mètre.', 'Note la longueur de ton cahier (en cm) :'],
  ['formes', '🔍', 'La chasse aux formes', 'Trouve cinq objets rectangulaires dans la maison.', 'Écris les objets trouvés :'],
  ['pese', '⚖️', 'La scientifique', 'Pèse ton cartable avec un adulte.', 'Combien pèse ton cartable ?'],
  ['sauts', '🏃', 'La sportive', 'Fais dix petits sauts sur place, dans un espace bien dégagé.', 'Comment te sens-tu après ?'],
  ['corbeille', '🎯', 'La championne', 'Lance cinq boules de papier dans une corbeille.', 'Combien sont rentrées ?'],
  ['memoire', '🧠', 'La mémoire', 'Observe dix fournitures, ferme les yeux et cite-les.', 'Combien en as-tu retrouvé ?'],
  ['pont', '🏗️', 'L’architecte', 'Construis un pont avec deux livres et une feuille. Combien de crayons peut-il porter ?', 'Ton résultat :'],
  ['inventer', '🎨', 'L’artiste', 'Invente une nouvelle fourniture scolaire et dessine-la sur papier.', 'Comment s’appelle ton invention ?']];
function defis(body, talk) {
  joue('muezza_tablette.mp3');
  body.append(h('p', { class: 'gr-bulle' }, '🐾 « Soumaya, pose ta tablette ! On va faire une vraie expérience ensemble ! »'));
  const g = P(); body.append(h('div', { class: 'pp2-defis' }, ...DEFIS.map(([k, ic, t, txt, q]) => { const inp = h('input', { class: 'es-in', type: 'text', placeholder: '…', value: g.defis[k] || '', 'data-testid': 'pp2-defi-' + k });
    return h('div', { class: 'pp2-defi' + (g.defis[k] ? ' on' : '') }, h('b', null, `${ic} ${t}`), h('p', null, txt), h('small', null, q), inp, btn(g.defis[k] ? '✅ Défi réussi' : '✔️ J’ai réussi !', (e) => { if (!inp.value.trim()) { talk('Écris d’abord ton résultat.', false); return; } g.defis[k] = inp.value.trim(); save(); e.currentTarget.textContent = '✅ Défi réussi'; e.currentTarget.parentNode.classList.add('on'); gagne('defi-' + k, body); }, 'small primary')); })));
  talk('Choisis un défi, fais-le dans la vraie vie, puis reviens écrire ton résultat.', false);
}

// ---------- 7. Ma papeterie à moi ----------
const PRIX = [['🎒', 'Cartable', 2490], ['👝', 'Trousse', 850], ['📒', 'Cahier', 240], ['🖊️', 'Stylo', 175], ['🧽', 'Gomme', 95], ['🖍️', 'Boîte de crayons', 680]];
function boutique(body, talk) {
  body.append(h('p', null, '🛍️ Papa te confie 50 € pour ta propre papeterie. Voici tes prix :'), h('div', { class: 'pp2-tab' }, h('table', null, ...PRIX.map(([i, n, c]) => h('tr', null, h('td', null, i + ' ' + n), h('td', null, eur(c)))))));
  const z = h('div'); body.append(z);
  qcm(z, talk, [{ q: 'Peux-tu acheter un exemplaire de chaque article avec 50 € ?', opts: ['Oui, il faut 45,30 €', 'Non, il faut plus de 50 €', 'Oui, il faut exactement 50 €'], why: '24,90 + 8,50 + 2,40 + 1,75 + 0,95 + 6,80 = 45,30 €.' }], () => nombres(z, talk, [
    { q: 'Combien te restera-t-il sur 50 € ?', a: 4.7, unit: '€', why: '50 − 45,30 = 4,70 €.' },
    { q: 'Combien coûtent 4 cahiers ?', a: 9.6, unit: '€', why: '4 × 2,40 = 9,60 €.' },
    { q: 'Quelle différence de prix entre le cartable et la trousse ?', a: 16.4, unit: '€', why: '24,90 − 8,50 = 16,40 €.' },
  ], () => commande(z, talk)));
}
function commande(z, talk) {
  let panier = []; const tot = h('p', { class: 'prompt' });
  const maj = () => { const s = panier.reduce((a, k) => a + PRIX[k][2], 0); tot.textContent = `Commande pour Hajar : ${panier.map((k) => PRIX[k][0]).join(' ') || '—'} = ${eur(s)} ${s > 1500 ? '❌ trop cher (budget 15 €)' : ''}`; };
  z.append(h('h3', null, '📦 Prépare une commande pour Hajar avec un budget de 15 €'), row(...PRIX.map(([i, n], k) => btn(i + ' ' + n, () => { panier.push(k); maj(); }, 'small'))), tot,
    row(btn('↩️ Vider', () => { panier = []; maj(); }, 'small'), btn('✅ Valider la commande', () => { const s = panier.reduce((a, k) => a + PRIX[k][2], 0); if (!panier.length) return; if (s <= 1500) { Sfx.win(); burst(z); talk(`Commande parfaite : ${eur(s)}, il reste ${eur(1500 - s)} à Hajar !`, false); gagne('boutique', z); } else talk('C’est plus que 15 € : enlève un article.', false); }, 'primary', 'pp2-valider')));
  maj();
}
function klant(body, talk) {
  const L = [['Goedemiddag! Ik wil graag twee blauwe schriften en een rode pen.', 'Bonjour ! Je voudrais deux cahiers bleus et un stylo rouge.', 'nl_klant1.mp3'], ['Ja, een gom, alstublieft. Hoeveel kost dat samen?', 'Oui, une gomme, s’il vous plaît. Combien ça coûte en tout ?', 'nl_klant2.mp3']];
  body.append(h('p', null, '🇳🇱 Une cliente flamande entre dans ta papeterie. Écoute-la :'));
  L.forEach(([nl, fr, f], i) => body.append(h('div', { class: 'pp2-nl' }, h('b', null, (i ? '' : '👩 ') + nl), h('small', null, fr), btn('🔊', () => joue(f), 'small'))));
  body.append(h('div', { class: 'pp2-nl' }, h('b', null, '👧 Soumaya : Natuurlijk! Wilt u nog iets anders?'), h('small', null, 'Bien sûr ! Voulez-vous autre chose ?')));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    { q: 'Que veut la cliente en premier ?', opts: ['2 cahiers bleus et 1 stylo rouge', '2 stylos bleus et 1 cahier rouge', '1 cartable'], why: '« twee blauwe schriften » = deux cahiers bleus, « een rode pen » = un stylo rouge.' },
    { q: 'Que veut dire « een gom » ?', opts: ['Une gomme', 'Un crayon', 'Une trousse'], why: '« de gom » = la gomme.' },
  ], () => nombres(z, talk, [{ q: 'Combien cela coûte-t-il en tout ? (2 cahiers à 2,40 €, 1 stylo à 1,75 €, 1 gomme à 0,95 €)', a: 7.5, unit: '€', why: '4,80 + 1,75 + 0,95 = 7,50 €. En néerlandais : « Dat kost zeven euro vijftig. »' }], (ok) => { if (ok) gagne('klant', body); body.append(h('p', { class: 'gr-bulle' }, '👧 « Dat kost zeven euro vijftig, alstublieft! »')); }));
}

const PAGES = {
  parc: ['🎢 Le parc des fournitures', [['toboggan', '🛝 Toboggan', toboggan], ['peche', '🧲 Pêche aux aimants', peche], ['balancoire', '⚖️ Balançoire', balancoire]], 'Physique en s’amusant : gravité, frottements, aimants et leviers.', 'gm_parc.mp3'],
  labo: ['🧪 Le laboratoire de la fontaine', [['flotte', '🛟 Flotte ou coule ?', flotte], ['couleurs', '🎨 Les couleurs', couleurs], ['avions', '✈️ Les avions en papier', avions]], 'Hypothèse, observation, explication.', 'gm_labo.mp3'],
  jo: ['🏅 Les Olympiades de la papeterie', [['course', '🏃 Course en famille', course], ['lancer', '🎯 Lancer de boules', lancer], ['parachute', '🪂 Parachutes', parachute]], 'Records, podium et médailles.', 'gm_jo.mp3'],
  defis: ['🏠 Les défis dans la vraie vie', [['defis', '🏠 Mes défis', defis]], 'Pose ta tablette et relève le défi !'],
  boutique: ['🛍️ Ma papeterie à moi', [['boutique', '💶 Mon budget', boutique], ['klant', '🇳🇱 De klant', klant]], 'Tu es la propriétaire de ta papeterie.'],
};
export function open(arg = 'parc') {
  Voice.hush(); P();
  const [k, sub] = arg.split('-'); const p = PAGES[k] || PAGES.parc;
  panneau(p[0], p[1], { first: sub, sous: p[2], cls: 'pa-panel md-panel pp2-panel' });
}
