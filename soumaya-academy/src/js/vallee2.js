// La Vallée de Belgique, 2e partie : le Balcon des montgolfières, la Salle des quatre saisons et l'Atelier du cartographe.
// Voyage en montgolfière au-dessus des régions naturelles, points cardinaux, saisons et météo, relief, carte (légende, échelle),
// fleuves et rivières, altitudes, puis le coucher de soleil et le diplôme de petite géographe.
import { asset } from './asset.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, nombres, ordre, shuffle } from './escales_kit.js';

const VB = () => { const b = S.get(); const v = b.vb || (b.vb = {}); v.ok = v.ok || {}; v.vols = v.vols || []; v.saisons = v.saisons || []; return v; };
const save = () => S.save();
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
const video = (f, auto) => h('video', { class: 'mr-video', src: asset('assets/cine/' + f), controls: true, playsinline: true, ...(auto ? { autoplay: true } : {}) });
const PANEL = 'pa-panel md-panel vb-panel';
const Q = (q, opts, why) => ({ q, opts, why });
const MISSIONS = [['vol', '🎈 Le voyage en montgolfière'], ['regions', '🗺️ Les régions'], ['longuevue', '🔭 La longue-vue'], ['saisons', '🍂 Les quatre saisons'], ['meteo', '🌦️ La station météo'], ['calendrier', '📅 Le calendrier'], ['bloc', '⛰️ Le relief'], ['carte', '🧭 La carte'], ['fleuves', '🌊 Les cours d’eau'], ['altitude', '📏 Les altitudes']];
function fini(k, host) { const v = VB(); if (!v.ok[k]) { v.ok[k] = Date.now(); save(); } reussi('vb-' + k, host); }
const nbOk = () => Object.keys(VB().ok).length;

// ---------- Balcon : le voyage en montgolfière ----------
const VOLS = {
  ardenne: ['🌲 L’Ardenne', 'vl_ardenne.webm', [
    Q('Comment est le paysage de l’Ardenne ?', ['Des collines et des plateaux couverts de forêts, avec des vallées profondes', 'Une plaine très plate au bord de la mer', 'Des dunes de sable'], 'L’Ardenne est la région la plus haute de Belgique, avec beaucoup de forêts.'),
    Q('Comment appelle-t-on la grande boucle que fait une rivière ?', ['Un méandre', 'Un delta', 'Une falaise'], 'Les rivières ardennaises comme la Semois font de beaux méandres.'),
    Q('Où se trouve le point le plus haut de Belgique, le Signal de Botrange ?', ['En Haute Ardenne, dans la province de Liège', 'À la côte', 'À Bruxelles'], 'Le Signal de Botrange (694 m) est dans les Hautes Fagnes, en province de Liège.'),
  ]],
  plaines: ['🌾 Les plaines et la Campine', 'vl_plaines.webm', [
    Q('Quelle région est réputée pour ses terres très fertiles (betteraves, blé) ?', ['La région limoneuse (Hesbaye, Brabant)', 'L’Ardenne', 'La côte'], 'Le limon est une terre fine et riche : idéale pour les cultures.'),
    Q('Comment est le sol de la Campine ?', ['Sableux, avec des bruyères et des pins', 'Rocheux comme une montagne', 'Couvert de glace'], 'La Campine, au nord-est, a un sol sableux : bruyères, pins et étangs.'),
    Q('Une plaine, c’est…', ['Une grande étendue plate et basse', 'Une montagne pointue', 'Une vallée très profonde'], 'Une plaine est plate et peu élevée, un plateau est plat mais plus haut.'),
  ]],
  cote: ['🌊 Les polders et la côte', 'vl_cote.webm', [
    Q('Quelle mer borde la Belgique ?', ['La mer du Nord', 'La mer Méditerranée', 'L’océan Pacifique'], 'La côte belge est sur la mer du Nord.'),
    Q('Que sont les polders ?', ['Des terres gagnées sur la mer, protégées par des digues', 'Des forêts de sapins', 'Des montagnes de sable'], 'Les polders sont très plats, souvent plus bas que la mer à marée haute.'),
    Q('À quoi servent les dunes ?', ['Elles protègent la terre contre la mer', 'Elles servent de parking', 'Elles fabriquent la pluie'], 'Les dunes sont une barrière naturelle, protégée par des oyats.'),
  ]],
};
function vol(body, talk, k) {
  const v = VB();
  if (!k) {
    body.append(h('div', { class: 'mr-inscription' }, '🎈 Monte dans la montgolfière avec Muezza et survole les paysages de Belgique !'),
      row(...Object.entries(VOLS).map(([c, [t]]) => btn(`${t} ${v.vols.includes(c) ? '✅' : ''}`, () => { body.replaceChildren(); vol(body, talk, c); }, 'primary', 'vb-vol-' + c))));
    if (v.vols.length >= 3) body.append(h('p', { class: 'mr-frag-ok' }, '🎈 Tu as survolé toute la Belgique, de l’Ardenne à la mer !'));
    return;
  }
  const [t, f, qs] = VOLS[k]; const z = h('div');
  body.append(h('h3', null, t), video(f, true), z);
  qcm(z, talk, qs, (ok) => { if (ok >= 2 && !v.vols.includes(k)) { v.vols.push(k); save(); } if (v.vols.length >= 3) fini('vol', body); body.append(row(btn('🎈 Autre voyage', () => { body.replaceChildren(); vol(body, talk); }, 'primary'))); });
}

// ---------- Balcon : les régions naturelles ----------
const REGIONS = [['La plaine maritime (polders)', 'Très plate, au bord de la mer, avec des digues et des canaux'], ['La Campine', 'Sols de sable, bruyères, pins et étangs au nord-est'], ['La région limoneuse', 'Terres fertiles : blé, betteraves, grandes fermes'], ['Le Condroz', 'Alternance de collines (tiges) et de creux (chavées)'], ['La Famenne', 'Une dépression, un creux entre le Condroz et l’Ardenne'], ['L’Ardenne', 'Plateaux élevés et forêts, vallées profondes'], ['La Lorraine belge', 'Tout au sud, près de la France et du Luxembourg']];
function regions(body, talk) {
  body.append(h('p', { class: 'prompt' }, '🗺️ Associe chaque région naturelle à sa description.'));
  const L = shuffle(REGIONS.slice()); let i = 0, ok = 0; const carte = h('div', { class: 'bc-screen' }), opts = h('div', { class: 'bc-opts' }), fb = h('p', { class: 'muted' });
  const suite = () => {
    if (i >= L.length) { carte.textContent = `🗺️ ${ok} / ${L.length} régions reconnues !`; opts.replaceChildren(); if (ok >= 5) fini('regions', body); return; }
    const [nom, desc] = L[i]; carte.textContent = '📍 ' + desc;
    const choix = shuffle([nom, ...shuffle(REGIONS.filter((r) => r[0] !== nom)).slice(0, 2).map((r) => r[0])]);
    opts.replaceChildren(...choix.map((c) => btn(c, () => { if (c === nom) { ok++; Sfx.ok(); fb.textContent = '✔️ ' + nom; } else { Sfx.tap(); fb.textContent = '➡️ C’était : ' + nom; } i++; setTimeout(suite, 1500); }, '', c === nom ? 'vb-rg-ok' : 'vb-rg-ko')));
  };
  body.append(carte, opts, fb, h('div', { class: 'ea-step' }, h('b', null, '💡 Pour retenir'), h('p', null, 'Du nord-ouest au sud-est, la Belgique monte : la mer et les polders (Basse Belgique), puis les plaines et plateaux (Moyenne Belgique), puis l’Ardenne (Haute Belgique).')));
  suite();
}

// ---------- Balcon : la longue-vue (points cardinaux) ----------
function longuevue(body, talk) {
  body.append(h('div', { class: 'vb-rose' }, h('b', { class: 'n' }, 'N'), h('b', { class: 'e' }, 'E'), h('b', { class: 's' }, 'S'), h('b', { class: 'o' }, 'O'), h('span', null, '🧭')),
    h('p', { class: 'prompt' }, '🔭 Regarde dans la longue-vue : où se trouvent les paysages par rapport à Bruxelles ?'));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    Q('Dans quelle direction se trouve la mer du Nord, depuis Bruxelles ?', ['Au nord-ouest', 'Au sud-est', 'Au sud'], 'La côte belge est au nord-ouest du pays.'),
    Q('Dans quelle direction se trouve l’Ardenne, depuis Bruxelles ?', ['Au sud-est', 'Au nord-ouest', 'À l’ouest'], 'L’Ardenne est au sud-est, vers le Luxembourg et l’Allemagne.'),
    Q('Le soleil se lève…', ['À l’est', 'À l’ouest', 'Au nord'], 'Le soleil se lève à l’est et se couche à l’ouest.'),
    Q('À midi, en Belgique, le soleil est…', ['Au sud', 'Au nord', 'À l’est'], 'En Belgique, à midi, le soleil est du côté sud.'),
    Q('Quel pays est au nord de la Belgique ?', ['Les Pays-Bas', 'La France', 'Le Luxembourg'], 'Les Pays-Bas au nord, l’Allemagne à l’est, le Luxembourg au sud-est, la France au sud et à l’ouest.'),
    Q('Sur une carte, le nord est…', ['En haut', 'En bas', 'À gauche'], 'Par convention, le nord est en haut des cartes.'),
  ], (ok) => { if (ok >= 5) fini('longuevue', body); });
}

// ---------- Saisons : les quatre portes ----------
const SAISONS = {
  printemps: ['🌸 Le printemps', 'vl_printemps.webm', [
    Q('Que se passe-t-il au printemps ?', ['Les arbres bourgeonnent et fleurissent, les jours rallongent', 'Les feuilles tombent', 'Il neige tous les jours'], 'Au printemps, la nature se réveille.'),
    Q('Quels oiseaux reviennent d’Afrique au printemps ?', ['Les hirondelles', 'Les pingouins', 'Les perroquets'], 'Les hirondelles migrent en automne et reviennent au printemps.')]],
  ete: ['☀️ L’été', 'vl_ete.webm', [
    Q('Pourquoi fait-il plus chaud en été ?', ['Le soleil monte plus haut dans le ciel et brille plus longtemps', 'La Terre est plus près des étoiles', 'Il y a plus de nuages'], 'En été, les journées sont les plus longues et le soleil est haut.'),
    Q('Que récolte-t-on dans les champs en été ?', ['Le blé (la moisson)', 'Les sapins de Noël', 'Les châtaignes'], 'La moisson du blé se fait en été.')]],
  automne: ['🍂 L’automne', 'vl_automne.webm', [
    Q('Pourquoi beaucoup d’arbres perdent-ils leurs feuilles en automne ?', ['Pour se protéger du froid et économiser leur énergie', 'Parce qu’ils sont malades', 'Parce que le vent les arrache toutes en un jour'], 'Ce sont les arbres à feuilles caduques ; les sapins gardent leurs aiguilles.'),
    Q('Que fait l’écureuil en automne ?', ['Il fait des réserves de noisettes et de glands', 'Il part en Afrique', 'Il construit un igloo'], 'Il cache des provisions pour l’hiver.')]],
  hiver: ['❄️ L’hiver', 'vl_hiver.webm', [
    Q('En hiver, les journées sont…', ['Courtes : il fait nuit tôt', 'Très longues', 'Sans soleil du tout'], 'Le 21 décembre est la journée la plus courte de l’année.'),
    Q('À quelle température l’eau gèle-t-elle ?', ['0 °C', '10 °C', '100 °C'], 'Sous 0 °C, l’eau devient de la glace.')]],
};
function saisons(body, talk, k) {
  const v = VB();
  if (!k) {
    body.append(h('p', { class: 'prompt' }, '🚪 Quatre portes, quatre saisons. Ouvre-les toutes !'),
      row(...Object.entries(SAISONS).map(([c, [t]]) => btn(`${t} ${v.saisons.includes(c) ? '✅' : ''}`, () => { body.replaceChildren(); saisons(body, talk, c); }, 'primary', 'vb-s-' + c))));
    if (v.saisons.length >= 4) body.append(h('p', { class: 'mr-frag-ok' }, '🌈 Tu as traversé les quatre saisons ! En Belgique, le climat est tempéré : ni trop chaud, ni trop froid, et souvent de la pluie.'));
    return;
  }
  const [t, f, qs] = SAISONS[k]; const z = h('div');
  body.append(h('h3', null, t), video(f, true), z);
  qcm(z, talk, qs, (ok) => { if (ok >= 1 && !v.saisons.includes(k)) { v.saisons.push(k); save(); } if (v.saisons.length >= 4) fini('saisons', body); body.append(row(btn('🚪 Autre porte', () => { body.replaceChildren(); saisons(body, talk); }, 'primary'))); });
}

// ---------- Saisons : la station météo ----------
const TEMP = [['Lun', 6], ['Mar', 9], ['Mer', 4], ['Jeu', -2], ['Ven', 1], ['Sam', 8], ['Dim', 11]];
function meteo(body, talk) {
  const max = 12, min = -4;
  const g = h('div', { class: 'vb-graph' }, ...TEMP.map(([j, t]) => h('div', { class: 'vb-bar' + (t < 0 ? ' neg' : '') }, h('i', { style: `height:${Math.abs(t) / (max - min) * 100}%;${t < 0 ? 'top:' + (max / (max - min) * 100) + '%' : 'bottom:' + (-min / (max - min) * 100) + '%'}` }), h('b', null, `${t} °C`), h('small', null, j))));
  body.append(h('p', { class: 'prompt' }, '🌦️ Voici les températures relevées à midi pendant une semaine de décembre. Lis le graphique !'), g);
  const z = h('div'); body.append(z);
  nombres(z, talk, [
    { q: 'Quelle température a-t-on relevée le mercredi ?', a: 4, unit: '°C', why: 'Mercredi : 4 °C.' },
    { q: 'Quelle est la température la plus haute de la semaine ?', a: 11, unit: '°C', why: 'Dimanche : 11 °C.' },
    { q: 'Quelle est la température la plus basse ? (écris -2)', a: -2, unit: '°C', why: 'Jeudi : −2 °C, sous zéro : il a gelé !' },
    { q: 'Combien de degrés d’écart entre le jeudi (−2 °C) et le dimanche (11 °C) ?', a: 13, unit: '°C', why: 'De −2 à 0 : 2 degrés, puis de 0 à 11 : 11 degrés. 2 + 11 = 13.' },
  ], () => {
    const y = h('div'); z.append(h('h3', null, '🧰 Les instruments du météorologue'), y);
    qcm(y, talk, [
      Q('Quel instrument mesure la température ?', ['Le thermomètre', 'Le pluviomètre', 'La girouette'], 'Le thermomètre mesure la température en degrés Celsius.'),
      Q('Quel instrument mesure la quantité de pluie tombée ?', ['Le pluviomètre', 'Le thermomètre', 'Le baromètre'], 'Le pluviomètre recueille la pluie, en millimètres.'),
      Q('Quel instrument indique d’où vient le vent ?', ['La girouette', 'L’anémomètre', 'Le thermomètre'], 'La girouette montre la direction ; l’anémomètre mesure la vitesse du vent.'),
    ], (ok) => { if (ok >= 2) fini('meteo', body); });
  });
}

// ---------- Saisons : le calendrier ----------
function calendrier(body, talk) {
  const z = h('div'); body.append(z);
  ordre(z, talk, '📅 Range les saisons dans l’ordre, en commençant par celle qui débute en mars.', [
    { k: 0, txt: '🌸 Printemps (vers le 21 mars)' }, { k: 1, txt: '☀️ Été (vers le 21 juin)' }, { k: 2, txt: '🍂 Automne (vers le 23 septembre)' }, { k: 3, txt: '❄️ Hiver (vers le 21 décembre)' },
  ], () => {
    const y = h('div'); z.append(y);
    qcm(y, talk, [
      Q('Combien de mois dure environ une saison ?', ['3 mois', '1 mois', '6 mois'], '12 mois : 4 saisons = 3 mois par saison.'),
      Q('En quelle saison se trouve le mois de décembre ?', ['Il commence en automne et finit en hiver', 'Au printemps', 'En été'], 'L’hiver commence vers le 21 décembre.'),
      Q('Quel jour est le plus long de l’année ?', ['Vers le 21 juin', 'Vers le 21 décembre', 'Le 1er janvier'], 'Le 21 juin, c’est le solstice d’été.'),
      Q('Pourquoi y a-t-il des saisons ?', ['Parce que la Terre est penchée en tournant autour du Soleil', 'Parce que le Soleil s’éteint parfois', 'Parce que la Lune nous cache'], 'L’inclinaison de la Terre change la hauteur du soleil et la durée du jour.'),
    ], (ok) => { if (ok >= 3) fini('calendrier', body); });
  });
}

// ---------- Atelier : le relief (bloc-diagramme) ----------
const MOTS = [['Le sommet', 'Le point le plus haut d’une colline'], ['Le versant', 'La pente d’une colline, entre le sommet et la vallée'], ['La vallée', 'Le creux où coule la rivière'], ['Le plateau', 'Une étendue plate, mais en hauteur'], ['La source', 'L’endroit où naît un cours d’eau'], ['Le confluent', 'L’endroit où deux cours d’eau se rejoignent'], ['L’embouchure', 'L’endroit où un fleuve se jette dans la mer'], ['L’affluent', 'Une rivière qui se jette dans une autre']];
function bloc(body, talk) {
  body.append(h('div', { class: 'mr-inscription' }, '⛰️ La maquette prend vie : la pluie coule sur les versants, forme une rivière et creuse la vallée.'));
  const L = shuffle(MOTS.slice()); let i = 0, ok = 0; const carte = h('div', { class: 'bc-screen' }), opts = h('div', { class: 'bc-opts' }), fb = h('p', { class: 'muted' });
  const suite = () => {
    if (i >= L.length) { carte.textContent = `⛰️ ${ok} / ${L.length} mots du relief !`; opts.replaceChildren(); if (ok >= 6) fini('bloc', body); return; }
    const [mot, def] = L[i]; carte.textContent = '❓ ' + def;
    opts.replaceChildren(...shuffle([mot, ...shuffle(MOTS.filter((m) => m[0] !== mot)).slice(0, 2).map((m) => m[0])]).map((c) => btn(c, () => { if (c === mot) { ok++; Sfx.ok(); fb.textContent = '✔️ ' + mot + ' : ' + def; } else { Sfx.tap(); fb.textContent = '➡️ ' + mot + ' : ' + def; } i++; setTimeout(suite, 1800); }, '', c === mot ? 'vb-mot-ok' : 'vb-mot-ko')));
  };
  body.append(carte, opts, fb); suite();
}

// ---------- Atelier : la carte (légende, échelle) ----------
function carte(body, talk) {
  body.append(h('div', { class: 'vb-legende' }, ...[['🌲', 'forêt'], ['〰️', 'rivière'], ['🏘️', 'village'], ['⛪', 'église'], ['🛤️', 'chemin de fer'], ['🏰', 'château']].map(([ic, t]) => h('span', null, ic + ' ' + t))),
    h('p', { class: 'prompt' }, '🧭 Sur la carte du cartographe, l’échelle indique : 1 cm sur la carte = 1 km en réalité.'));
  const z = h('div'); body.append(z);
  nombres(z, talk, [
    { q: 'Sur la carte, le village est à 4 cm du château. Quelle est la vraie distance ?', a: 4, unit: 'km', why: '4 cm × 1 km = 4 km.' },
    { q: 'La rivière mesure 12 cm sur la carte. Combien de kilomètres en réalité ?', a: 12, unit: 'km', why: '12 cm = 12 km.' },
    { q: 'Sur une autre carte, 1 cm = 2 km. Deux villes sont à 5 cm. Quelle distance réelle ?', a: 10, unit: 'km', why: '5 × 2 = 10 km.' },
    { q: 'Avec 1 cm = 2 km, la forêt est à 8 km. Combien de centimètres sur la carte ?', a: 4, unit: 'cm', why: '8 : 2 = 4 cm.' },
  ], () => {
    const y = h('div'); z.append(y);
    qcm(y, talk, [
      Q('À quoi sert la légende d’une carte ?', ['À expliquer ce que veulent dire les symboles et les couleurs', 'À raconter une histoire', 'À décorer la carte'], 'Sans la légende, on ne comprend pas les symboles.'),
      Q('Sur une carte du relief, quelle couleur montre souvent les régions basses ?', ['Le vert', 'Le brun foncé', 'Le blanc'], 'Les régions basses sont en vert, les hautes en jaune, orange puis brun.'),
      Q('Sur une carte, la mer est généralement…', ['En bleu', 'En rouge', 'En noir'], 'L’eau est représentée en bleu.'),
    ], (ok) => { if (ok >= 2) fini('carte', body); });
  });
}

// ---------- Atelier : les cours d'eau ----------
function fleuves(body, talk) {
  body.append(h('p', { class: 'prompt' }, '🌊 Les deux grands fleuves de Belgique sont la Meuse et l’Escaut. Ils prennent leur source en France et se jettent dans la mer du Nord.'));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    Q('Quelle est la différence entre un fleuve et une rivière ?', ['Le fleuve se jette dans la mer, la rivière dans un autre cours d’eau', 'Le fleuve est toujours plus court', 'Il n’y a aucune différence'], 'La Meuse et l’Escaut sont des fleuves ; la Sambre est une rivière.'),
    Q('Dans quelle ville la Sambre se jette-t-elle dans la Meuse ?', ['Namur', 'Ostende', 'Arlon'], 'À Namur, la Sambre rejoint la Meuse : c’est un confluent.'),
    Q('Quel fleuve traverse Anvers ?', ['L’Escaut', 'La Meuse', 'La Semois'], 'Le port d’Anvers est sur l’Escaut.'),
    Q('Quel fleuve traverse Liège, Namur et Dinant ?', ['La Meuse', 'L’Escaut', 'La Senne'], 'La Meuse traverse la Wallonie avant d’entrer aux Pays-Bas.'),
    Q('Quelle rivière passe sous Bruxelles ?', ['La Senne', 'La Lesse', 'L’Ourthe'], 'La Senne a été voûtée : elle coule sous la ville.'),
    Q('L’Ourthe, la Lesse et la Sambre sont des affluents…', ['De la Meuse', 'De l’Escaut', 'De la mer du Nord'], 'Elles se jettent toutes dans la Meuse.'),
  ], (ok) => { if (ok >= 4) fini('fleuves', body); });
}

// ---------- Atelier : les altitudes ----------
function altitude(body, talk) {
  const z = h('div'); body.append(z);
  ordre(z, talk, '📏 Range ces endroits du plus bas au plus haut.', [
    { k: 0, txt: '🏖️ La plage d’Ostende (0 m)' }, { k: 1, txt: '🏙️ Bruxelles (environ 50 m)' }, { k: 2, txt: '🌾 La Hesbaye (environ 150 m)' }, { k: 3, txt: '🌲 Bastogne (environ 500 m)' }, { k: 4, txt: '⛰️ Le Signal de Botrange (694 m)' },
  ], () => {
    const y = h('div'); z.append(y);
    nombres(y, talk, [
      { q: 'Le Signal de Botrange culmine à 694 m. Une tour de 6 m y est construite. Quelle altitude atteint-on au sommet de la tour ?', a: 700, unit: 'm', why: '694 + 6 = 700 m.' },
      { q: 'Bastogne est à environ 500 m et Bruxelles à environ 50 m. Quelle différence d’altitude ?', a: 450, unit: 'm', why: '500 − 50 = 450 m.' },
      { q: 'On dit Basse Belgique sous 100 m, Moyenne Belgique de 100 à 200 m, Haute Belgique au-dessus de 200 m. Combien de mètres sépare 100 m de 200 m ?', a: 100, unit: 'm', why: '200 − 100 = 100 m.' },
    ], (ok) => { if (ok >= 2) fini('altitude', body); });
  });
}

// ---------- Le coucher de soleil et le diplôme ----------
function final(body, talk) {
  const n = nbOk();
  body.append(h('p', { class: 'muted' }, `🌄 Missions réussies : ${n} / ${MISSIONS.length}`), h('div', { class: 'bn-missions' }, ...MISSIONS.map(([k, t]) => h('span', { class: VB().ok[k] ? 'ok' : '' }, (VB().ok[k] ? '✅ ' : '⬜ ') + t))));
  if (n < 7) { body.append(h('p', { class: 'prompt' }, `🔒 Réussis au moins 7 missions pour admirer le coucher de soleil et recevoir ton diplôme (encore ${7 - n}).`)); return; }
  const v = VB(); if (!v.diplome) { v.diplome = Date.now(); save(); reussi('vb-diplome', body); }
  body.append(video('vl_coucher.webm', true), h('p', { class: 'mr-frag-ok' }, '🌠 Une étoile filante traverse le ciel de la vallée… Fais un vœu !'), row(btn('🖨️ Imprimer mon diplôme', imprimer, 'primary', 'vb-imprimer')));
}
function imprimer() {
  const w = window.open('', '_blank'); if (!w) return; const d = new Date(VB().diplome || Date.now()).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' });
  w.document.write(`<!doctype html><html lang="fr"><meta charset="utf-8"><title>Petite géographe de Belgique</title><style>@page{size:A4 landscape;margin:12mm}body{margin:0;font-family:Georgia,serif;color:#2d4a1e;display:grid;place-items:center;min-height:100vh}.c{width:100%;max-width:1000px;padding:48px;border:10px double #6a9a3a;border-radius:24px;text-align:center;background:linear-gradient(#f6fbef,#fff7ec)}small{letter-spacing:6px;color:#6a9a3a}h1{font-size:42px;margin:.3em 0;color:#3f6b1f}.n{font-size:64px;color:#c2185b;display:block;margin:.2em 0}p{font-size:20px}</style><div class="c"><small>SOUMAYA ACADEMY · LA VALLÉE DE BELGIQUE</small><h1>🎈 Diplôme de Petite géographe de Belgique</h1><p>Décerné à</p><b class="n">Soumaya</b><p>pour avoir survolé les paysages de Belgique, compris les saisons, lu les cartes et suivi les fleuves jusqu’à la mer.</p><small>${d}</small></div><script>setTimeout(()=>print(),400)<\/script></html>`);
  w.document.close();
}

const PAGES = {
  vol: ['🎈 Le voyage en montgolfière', (b, t) => vol(b, t), 'Le Balcon des montgolfières'],
  regions: ['🗺️ Les régions naturelles', regions, 'Le Balcon des montgolfières'],
  longuevue: ['🔭 La longue-vue', longuevue, 'Le Balcon des montgolfières'],
  saisons: ['🚪 Les quatre saisons', (b, t) => saisons(b, t), 'La Salle des quatre saisons'],
  meteo: ['🌦️ La station météo', meteo, 'La Salle des quatre saisons'],
  calendrier: ['📅 Le calendrier des saisons', calendrier, 'La Salle des quatre saisons'],
  bloc: ['⛰️ La maquette du relief', bloc, 'L’Atelier du cartographe'],
  carte: ['🧭 La carte du cartographe', carte, 'L’Atelier du cartographe'],
  fleuves: ['🌊 Les fleuves et les rivières', fleuves, 'L’Atelier du cartographe'],
  altitude: ['📏 Les altitudes', altitude, 'L’Atelier du cartographe'],
  final: ['🌄 Le coucher de soleil', final, 'La Vallée de Belgique'],
};
export function open(arg = 'vol') {
  Voice.hush(); VB();
  if (arg.startsWith('vol-')) { const k = arg.slice(4); panneau('🎈 Le voyage en montgolfière', [['v', 'Vol', (b, t) => vol(b, t, VOLS[k] ? k : undefined)]], { cls: PANEL }); return; }
  if (arg.startsWith('saison-')) { const k = arg.slice(7); panneau('🚪 Les quatre saisons', [['s', 'Saison', (b, t) => saisons(b, t, SAISONS[k] ? k : undefined)]], { cls: PANEL }); return; }
  const p = PAGES[arg] || PAGES.vol;
  panneau(p[0], [['x', p[0], p[1]]], { sous: p[2], cls: PANEL });
}
