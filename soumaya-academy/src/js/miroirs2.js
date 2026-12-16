// Le Palais des Miroirs Jumeaux, la grande quête : le reflet de Soumaya s'est enfui dans le royaume des pluriels.
// 7 fragments : les 5 univers (chevaux, vitraux, bijoux, châteaux, carnaval), « Fais comme mon reflet » et les cachettes.
// Le huitième miroir ouvre le royaume des deux sœurs (stockage partagé avec Hajar Academy sur le même appareil).
import { asset } from './asset.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, nombres, shuffle } from './escales_kit.js';

const VX = (f) => asset('assets/voice/miroirs/' + f);
const IMG = (f) => asset('assets/miroirs/' + f);
const M = () => { const b = S.get(); const m = b.mr || (b.mr = {}); m.frag = m.frag || []; m.cache = m.cache || []; m.cheval = m.cheval || {}; m.bijoux = m.bijoux || []; m.cite = m.cite || []; m.rebelles = m.rebelles || []; m.reflet = m.reflet || {}; m.pierres = m.pierres || []; return m; };
const save = () => S.save();
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
let son = null;
const joue = (f) => { try { if (son) Voice.fadeOutEl(son); son = Voice.playUrl(VX(f)); } catch (e) { /* */ } };
const sans = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim().replace(/^des /, '');

export const FRAGS = [['chevaux', '🐎', 'Le domaine équestre'], ['vitraux', '🐋', 'Le palais sous-marin'], ['bijoux', '💎', 'La mine des exceptions'], ['chateaux', '🏰', 'La cité dans les nuages'], ['carnaval', '🎭', 'Le carnaval des rebelles'], ['reflet', '🪞', 'Fais comme mon reflet'], ['cachettes', '🔐', 'Cinq cachettes du palais']];
function fragment(k, host) {
  const m = M(); if (m.frag.includes(k)) return;
  m.frag.push(k); save(); Sfx.win(); if (host) burst(host);
  reussi('mr-' + k, host);
  const n = m.frag.length;
  if (host) host.append(h('p', { class: 'mr-frag-ok' }, `✨ Fragment du miroir retrouvé ! (${n}/7)`, n >= 7 ? h('b', null, ' Le huitième miroir vient d’apparaître entre les deux grands rideaux…') : ''));
}

/** Écrire le pluriel : items [[singulier, pluriel, icône]] ; tolère l'absence d'accents mais montre la bonne orthographe. */
function ecrire(host, talk, items, onEnd, art = 'un') {
  let i = 0, ok = 0; const zone = h('div', { class: 'es-num' }); host.append(zone);
  const ask = () => {
    if (i >= items.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `${ok} / ${items.length} !`)); onEnd && onEnd(ok); return; }
    const [s, p, ic] = items[i]; let essais = 0;
    const inp = h('input', { type: 'text', class: 'es-in', 'aria-label': 'Le pluriel', 'data-testid': 'mr-in', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    const fb = h('p', { class: 'muted' });
    const check = () => { const v = inp.value.trim(); if (!v) return; essais++;
      if (sans(v) === sans(p)) { if (essais === 1) ok++; Sfx.ok(); burst(zone); fb.textContent = `✔️ ${art === 'une' ? 'une' : 'un'} ${s} → des ${p}`; talk(`Oui ! Des ${p}.`, false); i++; setTimeout(ask, 1700); }
      else if (essais >= 2) { Sfx.ko(); fb.textContent = `➡️ On écrit : des ${p}`; talk(`On écrit des ${p}.`, false); i++; setTimeout(ask, 2600); }
      else { Sfx.tap(); fb.textContent = 'Pas encore… Pense à la règle du miroir et recommence !'; inp.select(); } };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    zone.replaceChildren(h('div', { class: 'mr-mot' }, h('span', { class: 'mr-ic' }, ic || '🪞'), h('span', null, `${art} ${s}`), h('span', null, '→ des …')), h('div', { class: 'es-row' }, inp, btn('Valider', check, 'primary', 'mr-ok')), fb, h('small', { class: 'be-score' }, `${i + 1}/${items.length}`));
    setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) { /* */ } }, 60);
  };
  ask();
}
const revision = (k, txt) => h('p', { class: 'muted' }, '📖 ', btn(txt || 'Revoir la règle de ce miroir', () => window.__game && window.__game.openPanel('pluriels-' + k), 'small'));

// ---------- La quête ----------
function quete(body, talk) {
  const m = M();
  body.append(h('div', { class: 'mr-inscription' }, '« Soumaya, ton reflet a disparu dans le royaume des pluriels. Retrouve les sept fragments du miroir pour le libérer. »'),
    h('div', { class: 'mr-frags' }, ...FRAGS.map(([k, ic, n]) => h('div', { class: 'mr-frag' + (m.frag.includes(k) ? ' on' : '') }, h('span', null, ic), h('small', null, n)))),
    h('p', { class: 'prompt' }, `${m.frag.length} / 7 fragments retrouvés`),
    h('p', null, '🐎 Miroir orange · 🐋 miroir violet · 💎 miroir turquoise · 🏰 miroir doré · 🎭 miroir rose · 🪞 miroir blanc · 🔐 et des cachettes partout dans le palais…'),
    m.frag.length >= 7 ? row(btn('🦋 Le huitième miroir', () => open('huitieme'), 'primary', 'mr-8')) : h('p', { class: 'muted' }, `🔒 Le huitième miroir apparaîtra quand tu auras les 7 fragments. Cachettes trouvées : ${m.cache.length}/10.`));
  talk('Retrouve les sept fragments du miroir pour libérer ton reflet !', false);
}

// ---------- 1. Les chevaux ----------
function chSortir(body, talk) {
  body.append(h('img', { class: 'mr-pic', src: IMG('mi_chevaux.webp'), alt: '' }), h('p', null, 'Un cheval blanc attend derrière la glace orange. Pour faire sortir les chevaux, écris le mot CHEVAL au pluriel.'));
  ecrire(body, talk, [['cheval', 'chevaux', '🐎']], (ok) => { body.append(h('p', { class: 'mr-frag-ok' }, '✨ Deux magnifiques chevaux traversent le miroir dans une explosion de lumière dorée !')); Sfx.win(); burst(body); M().chevaux = true; save(); });
}
function chCourse(body, talk) {
  body.append(h('p', null, '🏇 La course royale : pour franchir chaque obstacle, choisis le bon pluriel !'));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    { q: '🚧 Obstacle 1 : un animal → des …', opts: ['animaux', 'animals'], why: 'Les mots en -al font -aux.' },
    { q: '🚧 Obstacle 2 : un journal → des …', opts: ['journaux', 'journals'], why: 'Journal suit la règle : des journaux.' },
    { q: '🚧 Obstacle 3 : un carnaval → des …', opts: ['carnavals', 'carnavaux'], why: 'Carnaval est une exception : il prend un -s.' },
    { q: '🚧 Obstacle 4 : un hôpital → des …', opts: ['hôpitaux', 'hôpitals'], why: 'Hôpital suit la règle : des hôpitaux.' },
    { q: '🚧 Obstacle 5 : un festival → des …', opts: ['festivals', 'festivaux'], why: 'Festival est une exception : des festivals.' },
    { q: '🚧 Obstacle 6 : un bal → des …', opts: ['bals', 'baux'], why: 'Bal est une exception : des bals.' },
  ], (ok) => { if (ok >= 5) { body.append(h('p', { class: 'mr-frag-ok' }, '🏆 Tu franchis la ligne d’arrivée en tête !')); fragment('chevaux', body); } else talk('Recommence la course pour gagner le fragment !', false); });
}
function chMon(body, talk) {
  const m = M(), c = m.cheval;
  const COUL = [['blanc', '#f6f1e8'], ['crème', '#efd9a8'], ['noir', '#2b2626'], ['alezan', '#b5652e']], SELLE = [['rose', '#f07aaa'], ['violette', '#9a6ad8'], ['dorée', '#e8b84a'], ['turquoise', '#3cc6c6']];
  const vue = h('div', { class: 'mr-cheval' }), nom = h('input', { class: 'es-in', type: 'text', placeholder: 'Son prénom…', value: c.nom || '', 'data-testid': 'mr-nom' });
  const dessin = () => { vue.style.setProperty('--robe', (COUL.find((x) => x[0] === c.robe) || COUL[0])[1]); vue.style.setProperty('--selle', (SELLE.find((x) => x[0] === c.selle) || SELLE[0])[1]); vue.replaceChildren(h('span', { class: 'mr-horse' }, '🐎'), h('b', null, c.nom || 'Mon cheval'), h('small', null, `Brossé ${c.brosse || 0} fois`)); };
  body.append(h('p', null, 'Choisis ton cheval, donne-lui un prénom, brosse sa crinière et choisis sa selle.'), vue,
    h('div', { class: 'es-row' }, nom, btn('💾', () => { c.nom = nom.value.trim().slice(0, 20); save(); dessin(); talk(`Bienvenue, ${c.nom} !`, false); }, 'small')),
    h('small', null, 'Robe : '), row(...COUL.map(([k]) => btn(k, () => { c.robe = k; save(); dessin(); }, 'small'))),
    h('small', null, 'Selle : '), row(...SELLE.map(([k]) => btn(k, () => { c.selle = k; save(); dessin(); }, 'small'))),
    row(btn('🪮 Brosser la crinière', () => { c.brosse = (c.brosse || 0) + 1; save(); dessin(); Sfx.tap(); vue.classList.remove('brosse'); void vue.offsetWidth; vue.classList.add('brosse'); }, 'primary', 'mr-brosse')));
  dessin();
}
function chSecret(body, talk) {
  body.append(h('p', null, '💧 Derrière la cascade se cache une écurie secrète. Ici vivent les chevaux rares… qui portent le nom des exceptions !'));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    { q: 'Le cheval « Chacal » galope avec ses amis. On écrit : des …', opts: ['chacals', 'chacaux'], why: 'Chacal est une exception : des chacals.' },
    { q: 'La jument « Récital » chante avec ses sœurs. On écrit : des …', opts: ['récitals', 'récitaux'], why: 'Récital est une exception : des récitals.' },
    { q: 'Le poulain « Régal » mange des carottes. Que de …', opts: ['régals', 'régaux'], why: 'Régal est une exception : des régals.' },
    { q: 'Quelle phrase aide à retenir les exceptions en -al ?', opts: ['Au bal du carnaval, le chacal fait un récital au festival : quel régal !', 'Viens mon chou, mon bijou, sur mes genoux', 'Un landau bleu aux pneus crevés'], why: 'Cette phrase contient les 6 exceptions en -al.' },
  ], () => { M().ecurie = true; save(); });
}

// ---------- 2. Les vitraux ----------
function viVitraux(body, talk) {
  body.append(h('img', { class: 'mr-pic', src: IMG('mi_vitraux.webp'), alt: '' }), h('p', null, 'Les vitraux du palais sous-marin sont brisés. Chaque bon pluriel en restaure une partie et libère une créature marine.'));
  const mer = h('div', { class: 'mr-mer' }); body.append(mer);
  const CREA = ['🐋', '🐠', '🪼', '🐙', '🐢', '🦀'];
  ecrire(body, talk, [['vitrail', 'vitraux', '🪟'], ['travail', 'travaux', '🛠️'], ['corail', 'coraux', '🪸'], ['détail', 'détails', '🔍'], ['portail', 'portails', '🚪'], ['éventail', 'éventails', '🪭']], (ok) => {
    mer.replaceChildren(...CREA.slice(0, ok).map((c) => h('span', { class: 'mr-crea' }, c)));
    if (ok >= 5) fragment('vitraux', body); else talk('Il reste des vitraux brisés : recommence !', false);
  });
}
function viScience(body, talk) {
  const z = h('div'); body.append(h('p', null, '🔬 Les hippocampes lumineux t’apportent des messages scientifiques.'), z);
  qcm(z, talk, [
    { q: 'Pourquoi les baleines remontent-elles à la surface ?', opts: ['Pour respirer de l’air avec leurs poumons', 'Pour boire de l’eau douce', 'Pour dormir au soleil'], why: 'La baleine est un mammifère : elle respire de l’air.' },
    { q: 'Quelle différence entre un poisson et un mammifère marin ?', opts: ['Le poisson respire avec des branchies, le mammifère avec des poumons', 'Le poisson est toujours plus petit', 'Le mammifère n’a pas de nageoires'], why: 'Les poissons ont des branchies ; les mammifères marins allaitent leurs petits et respirent de l’air.' },
    { q: 'Pourquoi fait-il plus sombre en profondeur ?', opts: ['La lumière du soleil ne descend pas très loin dans l’eau', 'Les poissons éteignent la lumière', 'L’eau devient noire'], why: 'L’eau absorbe la lumière : plus on descend, moins il y en a.' },
    { q: 'Comment un sous-marin peut-il plonger ?', opts: ['Il remplit ses réservoirs d’eau pour devenir plus lourd', 'Il retient sa respiration', 'Il replie ses ailes'], why: 'Il remplit ses ballasts d’eau pour plonger et les vide avec de l’air pour remonter.' },
    { q: 'Pourquoi certains objets flottent-ils ?', opts: ['Ils sont moins denses que l’eau, ou creux comme un bateau', 'Ils sont toujours en plastique', 'Ils sont mouillés'], why: 'La poussée de l’eau est plus forte que leur poids.' },
  ], (ok) => { if (ok >= 4) { M().science = true; save(); reussi('mr-science', body); } });
}
function viBaleine(body, talk) {
  const m = M(); const nom = h('input', { class: 'es-in', type: 'text', placeholder: 'Le prénom de ta baleine…', value: m.baleine || '', 'data-testid': 'mr-baleine' });
  const msg = h('p', { class: 'prompt' }, m.baleine ? `🐋 ${m.baleine} nage autour de toi et te fait un clin d’œil !` : '');
  body.append(h('p', null, 'Une baleine miniature en vitrail veut devenir ta compagne. Elle t’attendra à chaque visite.'), h('div', { class: 'mr-baleine' }, '🐋'), h('div', { class: 'es-row' }, nom, btn('💙 Adopter', () => { m.baleine = nom.value.trim().slice(0, 20) || 'Perle'; save(); msg.textContent = `🐋 ${m.baleine} est ta compagne pour toujours !`; Sfx.win(); talk(msg.textContent, false); }, 'primary')), msg);
}

// ---------- 3. Les bijoux ----------
const PIERRES = [['💎', 'Diamant', 'bijou', 'bijoux'], ['❤️', 'Rubis', 'caillou', 'cailloux'], ['💚', 'Émeraude', 'chou', 'choux'], ['💙', 'Saphir', 'genou', 'genoux'], ['💜', 'Améthyste', 'hibou', 'hiboux'], ['🩷', 'Quartz rose', 'joujou', 'joujoux'], ['🧡', 'Ambre', 'pou', 'poux']];
function biPierres(body, talk) {
  const m = M(); const vit = h('div', { class: 'mr-pierres' });
  const maj = () => vit.replaceChildren(...PIERRES.map(([ic, n, s]) => h('span', { class: 'mr-pierre' + (m.pierres.includes(s) ? ' on' : '') }, ic, h('small', null, n))));
  maj();
  body.append(h('img', { class: 'mr-pic', src: IMG('mi_bijoux.webp'), alt: '' }), h('p', null, 'Chaque pierre précieuse garde une des sept exceptions en -ou. Écris le pluriel pour la libérer !'), vit);
  const reste = PIERRES.filter((p) => !m.pierres.includes(p[2]));
  const liste = (reste.length ? reste : PIERRES).map(([ic, , s, p]) => [s, p, ic]);
  ecrire(body, talk, liste, () => {});
  // on enregistre chaque pierre trouvée au fil des réponses
  const obs = new MutationObserver(() => { const fb = body.querySelector('.es-num .muted'); if (fb && fb.textContent.startsWith('✔️')) { const s = PIERRES.find((p) => fb.textContent.includes(' ' + p[2] + ' →')); if (s && !m.pierres.includes(s[2])) { m.pierres.push(s[2]); save(); maj(); if (m.pierres.length >= 7) { obs.disconnect(); body.append(h('p', { class: 'mr-astuce' }, '🎵 « Viens mon chou, mon bijou, mon joujou, sur mes genoux, et jette des cailloux à ce hibou plein de poux ! »')); fragment('bijoux', body); } } } });
  obs.observe(body, { subtree: true, childList: true, characterData: true });
}
function biAtelier(body, talk) {
  const m = M(); const TYPES = [['📿', 'Bracelet'], ['💍', 'Bague'], ['📿', 'Collier'], ['👑', 'Couronne']];
  let type = 'Bracelet', pierres = [];
  const dispo = PIERRES.filter((p) => m.pierres.includes(p[2]));
  const vue = h('div', { class: 'mr-bijou' }), liste = h('div');
  const maj = () => { vue.replaceChildren(h('b', null, type), h('span', null, pierres.join(' ') || '…')); liste.replaceChildren(h('h3', null, '🎁 Mes créations offertes'), ...(m.bijoux.length ? m.bijoux.map((b) => h('p', null, `${b.type} ${b.p} → pour ${b.pour}`)) : [h('p', { class: 'muted' }, 'Aucune création pour l’instant.')])); };
  if (!dispo.length) { body.append(h('p', { class: 'prompt' }, '🔒 Libère d’abord des pierres précieuses dans la mine pour ouvrir l’atelier de joaillerie.')); return; }
  body.append(h('p', null, 'Bienvenue dans ton atelier de joaillerie ! Choisis un bijou, ajoute tes pierres, puis offre ta création.'), row(...TYPES.map(([ic, n]) => btn(ic + ' ' + n, () => { type = n; maj(); }, 'small'))),
    row(...dispo.map(([ic, n]) => btn(ic + ' ' + n, () => { if (pierres.length < 7) pierres.push(ic); Sfx.tap(); maj(); }, 'small'))), vue,
    row(btn('🎁 Offrir à Hajar', () => offre('Hajar'), 'primary', 'mr-offre-h'), btn('🎁 Offrir à Papa', () => offre('Papa'), 'primary'), btn('↩️ Recommencer', () => { pierres = []; maj(); }, 'small')), liste);
  function offre(pour) { if (!pierres.length) { talk('Ajoute au moins une pierre !', false); return; } m.bijoux.push({ type, p: pierres.join(''), pour }); m.bijoux = m.bijoux.slice(-12); save(); Sfx.win(); burst(body); talk(`Quel joli cadeau pour ${pour} !`, false); pierres = []; maj(); }
  maj();
}

// ---------- 4. Les châteaux ----------
function chIles(body, talk) {
  const iles = h('div', { class: 'mr-iles' }); const B = ['🏰', '⛵', '🚩', '🎁', '🐦', '🎂'];
  body.append(h('img', { class: 'mr-pic', src: IMG('mi_chateaux.webp'), alt: '' }), h('p', null, 'Ta montgolfière survole les îles flottantes. Chaque bon pluriel reconstruit le bâtiment d’une île.'), iles);
  ecrire(body, talk, [['château', 'châteaux', '🏰'], ['bateau', 'bateaux', '⛵'], ['drapeau', 'drapeaux', '🚩'], ['cadeau', 'cadeaux', '🎁'], ['oiseau', 'oiseaux', '🐦'], ['gâteau', 'gâteaux', '🎂']], (ok) => {
    iles.replaceChildren(...B.slice(0, ok).map((b) => h('span', { class: 'mr-ile' }, b)));
    const z = h('div'); body.append(h('h3', null, '🧮 Le défi des tours'), z);
    nombres(z, talk, [
      { q: 'Chaque château possède quatre tours. Combien de tours faut-il construire pour sept châteaux ?', a: 28, unit: 'tours', why: '7 × 4 = 28.' },
      { q: 'Il te reste 36 tours. Combien de châteaux à 4 tours peux-tu encore construire ?', a: 9, unit: 'châteaux', why: '36 : 4 = 9.' },
    ], (n) => { if (ok >= 5 && n >= 1) fragment('chateaux', body); });
  });
}
function chCite(body, talk) {
  // Construire sa cité… en écrivant le pluriel de chaque élément (règle des noms en -eau, -s et cas particuliers).
  const m = M(); const EL = [['🏰', 'un château', 'des châteaux'], ['🐦', 'un oiseau', 'des oiseaux'], ['🚩', 'un drapeau', 'des drapeaux'], ['⛵', 'un bateau volant', 'des bateaux volants'], ['🌉', 'un pont suspendu', 'des ponts suspendus'], ['⛲', 'une fontaine', 'des fontaines'], ['🌷', 'un jardin', 'des jardins'], ['🎈', 'une montgolfière', 'des montgolfières'], ['🏡', 'une maison', 'des maisons'], ['🌳', 'un arbre', 'des arbres'], ['🌈', 'un arc-en-ciel', 'des arcs-en-ciel']];
  const cite = h('div', { class: 'mr-cite' }), zone = h('div');
  const maj = () => cite.replaceChildren(...(m.cite.length ? m.cite.map((e) => h('span', null, e)) : [h('small', { class: 'muted' }, 'Ta cité est encore vide…')]));
  const norm = (x) => x.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[’']/g, '');
  const demande = ([e, sg, pl]) => {
    if (m.cite.length >= 24) { talk('Ta cité est pleine ! Retire un élément pour en ajouter un autre.', false); return; }
    const inp = h('input', { class: 'es-in', type: 'text', autocomplete: 'off', 'data-testid': 'cite-in', placeholder: 'des …' }); const fb = h('p', { class: 'muted' });
    const ok = () => { if (norm(inp.value) === norm(pl) || norm('des ' + inp.value) === norm(pl)) { for (let k = 0; k < 2; k++) m.cite.push(e); save(); maj(); Sfx.ok(); zone.replaceChildren(h('p', { class: 'mr-frag-ok' }, `✔️ Bravo : ${pl} ! Tu en places deux dans ta cité.`)); } else { Sfx.tap(); fb.textContent = `Pas encore… Indice : ${/eau\b/.test(sg) ? 'les noms en -eau prennent un x au pluriel.' : sg.includes('arc-en-ciel') ? 'seul le premier mot (arc) prend un s.' : 'la plupart des noms prennent un s au pluriel (et l’adjectif aussi !).'}`; } };
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ok(); });
    zone.replaceChildren(h('p', { class: 'prompt' }, `${e} Pour placer deux éléments, écris le pluriel : ${sg} → des … ?`), h('div', { class: 'es-row' }, inp, btn('Valider', ok, 'primary')), fb);
    setTimeout(() => inp.focus(), 50);
  };
  body.append(h('p', null, 'Construis ta cité dans les nuages ! Touche un élément, écris son pluriel correctement, et il apparaît deux fois dans ta cité.'), row(...EL.map((x) => btn(x[0] + ' ' + x[1].replace(/^une? /, ''), () => demande(x), 'small'))), zone, cite, row(btn('↩️ Retirer le dernier', () => { m.cite.pop(); save(); maj(); }, 'small')));
  maj();
}

// ---------- 5. Le carnaval des mots rebelles ----------
const LIEUX = { roue: ['🎡', 'La grande roue', [['carnaval', 's'], ['bijou', 'x']]], laby: ['🪞', 'Le labyrinthe de miroirs', [['festival', 's'], ['caillou', 'x']]], autos: ['🚗', 'Les auto-tamponneuses', [['pneu', 's'], ['hibou', 'x']]], maison: ['🏚️', 'La maison renversée', [['landau', 's'], ['vitrail', 'x']]], carrousel: ['🎠', 'Le carrousel de chevaux', [['bal', 's'], ['genou', 'x']]], pince: ['🧸', 'La machine à peluches', [['bleu', 's'], ['corail', 'x']]] };
const PLUR = { carnaval: 'carnavals', bijou: 'bijoux', festival: 'festivals', caillou: 'cailloux', pneu: 'pneus', hibou: 'hiboux', landau: 'landaus', vitrail: 'vitraux', bal: 'bals', genou: 'genoux', bleu: 'bleus', corail: 'coraux' };
function caLieu(body, talk, k) {
  const m = M(); const [ic, n, mots] = LIEUX[k];
  body.append(h('p', null, `${ic} ${n} : deux mots rebelles s’y cachent ! Range chacun dans sa famille : pluriel en -s ou pluriel en -x.`));
  const z = h('div'); body.append(z); let i = 0;
  const next = () => {
    if (i >= mots.length) { z.replaceChildren(h('p', { class: 'prompt' }, `Mots rebelles retrouvés : ${m.rebelles.length} / 12`)); if (m.rebelles.length >= 12) fragment('carnaval', body); else talk('Cherche les autres mots rebelles dans le carnaval !', false); return; }
    const [mot, fam] = mots[i];
    const rep = (f) => { if (f === fam) { Sfx.ok(); if (!m.rebelles.includes(mot)) { m.rebelles.push(mot); save(); } talk(`Oui ! Des ${PLUR[mot]}.`, false); i++; setTimeout(next, 1500); } else { Sfx.ko(); talk(`Attention, c’est un mot rebelle ! On écrit des ${PLUR[mot]}.`, false); } };
    z.replaceChildren(h('div', { class: 'mr-rebelle' }, h('span', { class: 'mr-ic' }, '😜'), h('b', null, 'un ' + mot)), row(btn('Famille du -s', () => rep('s'), 'primary', 'mr-fam-s'), btn('Famille du -x', () => rep('x'), 'primary', 'mr-fam-x')));
  };
  next();
}
function caLieux(body, talk) {
  const m = M();
  body.append(h('img', { class: 'mr-pic', src: IMG('mi_carnaval.webp'), alt: '' }), h('p', null, `Les mots rebelles refusent de suivre les règles et se cachent dans le carnaval. Retrouvés : ${m.rebelles.length} / 12.`),
    row(...Object.entries(LIEUX).map(([k, [ic, n, mots]]) => btn(`${ic} ${n} ${mots.every(([w]) => m.rebelles.includes(w)) ? '✅' : ''}`, () => { body.replaceChildren(); caLieu(body, talk, k); }, 'small', 'mr-lieu-' + k))));
}
function caMonsieur(body, talk) {
  joue('monsieur_carnaval.mp3');
  body.append(h('div', { class: 'mr-monsieur' }, h('span', { class: 'mr-big' }, '🎩'), h('p', { class: 'gr-bulle' }, '« Carnavaux ? Jamais de la vie ! Moi, je suis un mot rebelle : au pluriel, on dit des carnavals, avec un s ! »')));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    { q: 'Monsieur Carnaval te met au défi : un festival → des …', opts: ['festivals', 'festivaux'], why: 'Festival est rebelle comme Carnaval : des festivals.' },
    { q: 'Et un œil → des … ?', opts: ['yeux', 'œils', 'œux'], why: 'Œil change complètement : des yeux.' },
    { q: 'Un ciel → des … ?', opts: ['cieux', 'ciels', 'cielx'], why: 'Dans les poèmes et les prières, on dit des cieux.' },
    { q: 'Monsieur → … ?', opts: ['messieurs', 'monsieurs', 'messieux'], why: 'Monsieur devient messieurs.' },
  ], () => { M().monsieur = true; save(); });
}

// ---------- 6. Fais comme mon reflet ----------
const REFLET = [['bras', '🙋‍♀️', 'Ton reflet lève le bras DROIT. Toi, lève le bras opposé… le GAUCHE !', 0], ['pied', '🦩', 'Tiens-toi sur un pied pendant 5 secondes, comme un flamant rose.', 5], ['choré', '💃', 'Petite chorégraphie : 2 pas à droite, 2 pas à gauche, un tour sur toi-même, les bras en l’air !', 0], ['sauts', '🐸', 'Fais trois petits sauts sur place, dans un endroit bien dégagé.', 0], ['visage', '😮', 'Reproduis l’expression de ton reflet : la surprise, puis un grand sourire !', 0], ['animal', '🐈', 'Mime un chat qui s’étire, puis un éléphant qui marche lentement.', 0], ['hajar', '👭', 'Joue au miroir avec Hajar : l’une fait un geste, l’autre l’imite en même temps.', 0]];
function reflet(body, talk) {
  const m = M(); const glass = h('div', { class: 'mr-reflet' }); const info = h('p', { class: 'prompt' });
  const maj = () => { const n = Object.keys(m.reflet).length; info.textContent = `Défis réussis : ${n} / 7`; if (n >= 5) fragment('reflet', body); };
  body.append(h('p', null, 'Ton double apparaît dans le miroir blanc et te lance des défis. Pose ta tablette, recule un peu et bouge !'), glass, info,
    h('div', { class: 'mr-defis' }, ...REFLET.map(([k, ic, txt, sec]) => h('button', { class: 'mr-defi' + (m.reflet[k] ? ' on' : ''), type: 'button', 'data-testid': 'mr-reflet-' + k, onclick: (e) => lance(k, ic, txt, sec, e.currentTarget) }, h('span', null, ic), h('small', null, txt.split(':')[0].split('.')[0])))));
  function lance(k, ic, txt, sec, el) {
    glass.replaceChildren(h('span', { class: 'mr-double' }, ic), h('p', null, txt)); talk(txt, false);
    const fin = () => glass.append(btn('✅ Je l’ai fait !', () => { m.reflet[k] = true; save(); el.classList.add('on'); Sfx.ok(); burst(glass); maj(); }, 'primary', 'mr-fait'));
    if (sec) { let t = sec; const c = h('b', { class: 'mr-chrono' }, String(t)); glass.append(c); const iv = setInterval(() => { t--; c.textContent = t > 0 ? String(t) : '⭐'; if (t <= 0) { clearInterval(iv); fin(); } }, 1000); } else fin();
  }
  maj();
}

// ---------- 7. Les cachettes du palais ----------
const CACHES = {
  lustre: ['💡', 'L’ascenseur du lustre', (b, t) => { b.append(h('p', null, 'L’ascenseur t’emmène au-dessus du plafond, sous un ciel plein d’étoiles. Ici, les mots rebelles du ciel se cachent.')); const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Un ciel étoilé, des … étoilés (dans les poèmes)', opts: ['cieux', 'ciels'], why: 'Des cieux.' }, { q: 'Une étoile → des …', opts: ['étoiles', 'étoilex'], why: 'Règle générale : on ajoute -s.' }], () => {}); }],
  cristal: ['🧊', 'La grotte de glace', (b, t) => { b.append(h('p', null, 'Le cristal bleu ouvre une grotte de glace qui scintille.')); const z = h('div'); b.append(z); qcm(z, t, [{ q: 'À quelle température l’eau pure gèle-t-elle ?', opts: ['0 °C', '10 °C', '100 °C'], why: 'L’eau gèle à 0 °C.' }, { q: 'Un glaçon qui fond devient…', opts: ['de l’eau liquide', 'de la vapeur', 'du sable'], why: 'La fusion : solide → liquide.' }], () => {}); }],
  rideau: ['🎭', 'Le petit théâtre privé', (b, t) => { b.append(h('p', null, 'Joue cette petite scène à voix haute, avec Hajar ou avec Papa !'), h('div', { class: 'mr-scene' }, h('p', null, h('b', null, 'Soumaya : '), 'Bonjour, Monsieur Carnaval ! On dit des carnavaux ?'), h('p', null, h('b', null, 'Monsieur Carnaval : '), 'Jamais de la vie ! Je suis un mot rebelle : des carnavals !'), h('p', null, h('b', null, 'Soumaya : '), 'Et vos amis Bal et Festival ?'), h('p', null, h('b', null, 'Monsieur Carnaval : '), 'Des bals et des festivals ! Nous adorons le -s !'), h('p', null, h('b', null, 'Soumaya : '), 'Alors je vous applaudis… des deux mains !')), row(btn('👏 J’ai joué la scène !', () => { Sfx.win(); burst(b); t('Bravo, quelle comédienne !', false); }, 'primary'))); }],
  cadre: ['🚪', 'La porte dissimulée', (b, t) => { b.append(h('p', null, 'Une porte cachée dans le cadre ! Pour l’ouvrir, résous les devinettes du miroir.')); const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Je vis la nuit et je hulule. Au pluriel, je prends un x : je suis…', opts: ['des hiboux', 'des hibous'], why: 'Hibou fait partie des 7 exceptions en -ou.' }, { q: 'On me plie quand on s’assied. Au pluriel : des…', opts: ['genoux', 'genous'], why: 'Genou → genoux.' }, { q: 'Je roule sous les voitures. Au pluriel : des…', opts: ['pneus', 'pneux'], why: 'Pneu est une exception : il prend un -s.' }], () => {}); }],
  vase: ['🗝️', 'La clé miniature', (b, t) => { const m = M(); m.cle = true; save(); b.append(h('p', null, '🗝️ Tu as trouvé une clé miniature parmi les pétales ! Elle est rangée dans ton trésor.'), h('p', { class: 'muted' }, 'On raconte qu’elle ouvre un coffre dans le royaume des deux sœurs…')); t('Une clé miniature ! Je la garde précieusement.', false); }],
  sol: ['🌀', 'Le labyrinthe des reflets', (b, t) => { b.append(h('p', null, 'Le labyrinthe n’apparaît que dans les reflets du sol. À chaque carrefour, prends le chemin du bon pluriel !')); const z = h('div'); b.append(z); qcm(z, t, [{ q: '🔀 Carrefour 1', opts: ['des travaux', 'des travails'], why: 'Travail → travaux.' }, { q: '🔀 Carrefour 2', opts: ['des clous', 'des cloux'], why: 'Clou suit la règle : des clous.' }, { q: '🔀 Carrefour 3', opts: ['des jeux', 'des jeus'], why: 'Jeu → jeux.' }, { q: '🔀 Carrefour 4', opts: ['des souris', 'des sourisses'], why: 'Souris finit déjà par -s : il ne change pas.' }], (ok) => { if (ok >= 3) b.append(h('p', { class: 'mr-frag-ok' }, '⭐ Tu as atteint le centre du labyrinthe !')); }); }],
  bougies: ['🕯️', 'La combinaison lumineuse', (b, t) => simon(b, t)],
  marche: ['📜', 'Les lettres anciennes', (b, t) => { b.append(h('div', { class: 'mr-lettre' }, h('p', null, 'Chère visiteuse,'), h('p', null, 'Il y a très longtemps, une princesse vivait dans ce palais. Chaque soir, elle écrivait les mots qu’elle aimait sur les miroirs. Les miroirs aimaient tant ses mots qu’ils se mirent à les garder… même au pluriel !'), h('p', null, 'Si tu lis ces lignes, c’est que tu es curieuse et courageuse, comme elle.'), h('p', null, 'La gardienne des miroirs'))); const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Que faisait la princesse chaque soir ?', opts: ['Elle écrivait des mots sur les miroirs', 'Elle dansait au bal', 'Elle nourrissait les chevaux'], why: 'Relis la lettre : elle écrivait les mots qu’elle aimait.' }, { q: 'Qui a écrit la lettre ?', opts: ['La gardienne des miroirs', 'La princesse', 'Monsieur Carnaval'], why: 'La signature est à la fin de la lettre.' }], () => {}); }],
  chat: ['🐈', 'Le royaume des chats', (b, t) => { joue('muezza_royaume.mp3'); b.append(h('p', { class: 'gr-bulle' }, '🐾 « Bienvenue dans mon royaume, Soumaya ! Ici, tous les chats portent une couronne… et la reine, c’est moi ! »')); const z = h('div'); b.append(z); qcm(z, t, [{ q: 'Un chat → des …', opts: ['chats', 'chatx'], why: 'Règle générale : -s.' }, { q: 'Un animal → des …', opts: ['animaux', 'animals'], why: '-al → -aux.' }, { q: 'Un chaton joue avec un caillou. Ils jouent avec des …', opts: ['cailloux', 'caillous'], why: 'Caillou est une des 7 exceptions en -ou.' }], () => {}); }],
  principal: ['⏳', 'La chambre où le temps s’arrête', (b, t) => { const c = h('div', { class: 'mr-souffle' }); b.append(h('p', null, 'Ici, le temps s’arrête. Prends une pause : inspire quand le cercle grandit, souffle quand il rapetisse.'), c); let n = 0; const iv = setInterval(() => { if (!c.isConnected) { clearInterval(iv); return; } n++; c.textContent = n % 2 ? 'Inspire…' : 'Souffle…'; c.classList.toggle('grand', n % 2 === 1); if (n >= 8) { clearInterval(iv); c.textContent = '😊'; const z = h('div'); b.append(z); nombres(z, t, [{ q: 'Dans la chambre du temps, une minute dure 60 secondes. Combien de secondes dans 3 minutes ?', a: 180, unit: 's', why: '3 × 60 = 180.' }], () => {}); } }, 4000); c.textContent = 'Prête ?'; }],
};
function simon(b, t) {
  const C = ['#ffd24a', '#ff7aa8', '#7ad0ff', '#9be27a']; const seq = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4)); let pos = 0, bloque = true;
  const bs = C.map((c, i) => h('button', { class: 'mr-bougie', type: 'button', style: `--c:${c}`, 'aria-label': 'Bougie ' + (i + 1), onclick: () => tape(i) }, '🕯️'));
  const info = h('p', { class: 'prompt' }, 'Regarde bien l’ordre des bougies…');
  b.append(h('p', null, 'Les bougies s’allument dans un ordre secret. Retiens la combinaison et rallume-les dans le même ordre !'), h('div', { class: 'mr-bougies' }, ...bs), info, row(btn('🔁 Revoir', () => montre(), 'small')));
  const flash = (i) => { bs[i].classList.add('on'); Sfx.tap(); setTimeout(() => bs[i].classList.remove('on'), 500); };
  function montre() { bloque = true; pos = 0; seq.forEach((i, k) => setTimeout(() => flash(i), 700 * k + 400)); setTimeout(() => { bloque = false; info.textContent = 'À toi !'; }, 700 * seq.length + 500); }
  function tape(i) { if (bloque) return; flash(i); if (i === seq[pos]) { pos++; if (pos === seq.length) { bloque = true; info.textContent = '✨ Combinaison trouvée !'; Sfx.win(); burst(b); t('Bravo, tu as trouvé la combinaison secrète !', false); } } else { Sfx.ko(); info.textContent = 'Oups ! Regarde encore…'; setTimeout(montre, 900); } }
  montre();
}
function cachette(k) {
  const m = M(); const c = CACHES[k]; if (!c) return;
  if (!m.cache.includes(k)) { m.cache.push(k); save(); }
  panneau(`${c[0]} ${c[1]}`, [['x', c[1], (b, t) => { b.append(h('p', { class: 'muted' }, `🔐 Cachettes trouvées : ${m.cache.length} / 10`)); c[2](b, t); if (m.cache.length >= 5) fragment('cachettes', b); }]], { cls: 'pa-panel md-panel mr-panel' });
}
function cachettes(body) {
  const m = M();
  body.append(h('p', null, 'Dix secrets sont cachés dans le palais. Observe bien chaque détail du décor !'), h('div', { class: 'mr-frags' }, ...Object.entries(CACHES).map(([k, [ic, n]]) => h('div', { class: 'mr-frag' + (m.cache.includes(k) ? ' on' : '') }, h('span', null, m.cache.includes(k) ? ic : '❔'), h('small', null, m.cache.includes(k) ? n : '…')))));
}

// ---------- 8. Le huitième miroir : le royaume des deux sœurs ----------
const RK = 'royaume-des-soeurs';
const R = () => { try { return JSON.parse(localStorage.getItem(RK) || '{}'); } catch (e) { return {}; } };
const RS = (r) => { try { localStorage.setItem(RK, JSON.stringify(r)); } catch (e) { /* */ } };
function huitieme(body, talk) {
  const m = M();
  if (m.frag.length < 7) { body.append(h('p', { class: 'prompt' }, `🔒 Il te manque encore ${7 - m.frag.length} fragment(s) du miroir.`)); return; }
  const v = h('video', { class: 'mr-video', src: asset('assets/cine/mi_soeurs.webm'), controls: true, playsinline: true, autoplay: true });
  body.append(v, h('div', { class: 'mr-scene' }, h('p', null, h('b', null, 'Soumaya : '), 'Hajar ? Mais qu’est-ce que tu fais dans mon miroir ?'), h('p', null, h('b', null, 'Hajar : '), 'Je cherche la sortie depuis tout à l’heure !'), h('p', null, h('b', null, 'Soumaya : '), 'Attends… pose ta main contre la mienne.')),
    row(btn('🦋 Entrer dans le royaume des deux sœurs', () => { v.pause(); open('royaume'); }, 'primary', 'mr-royaume')));
  if (!m.soeurs) { m.soeurs = true; save(); reussi('mr-soeurs', body); }
}
function royaume(body, talk) {
  const r = R(); r.msgS = r.msgS || []; r.msgH = r.msgH || []; r.maison = r.maison || [];
  const cle = h('div', { class: 'mr-cles' }, h('span', { class: r.cleS ? 'on' : '' }, '🗝️ Moitié de Soumaya'), h('span', { class: r.cleH ? 'on' : '' }, '🗝️ Moitié de Hajar'));
  body.append(h('p', null, 'Un royaume rien qu’à vous deux, accessible depuis Soumaya Academy et Hajar Academy sur cette tablette. Chacune possède une moitié de clé.'), cle);
  // la moitié de clé de Soumaya : des exercices de son niveau P4
  if (!r.cleS) { const z = h('div'); body.append(h('h3', null, '🗝️ Gagne ta moitié de clé (niveau P4)'), z);
    qcm(z, talk, [{ q: 'Un vitrail → des …', opts: ['vitraux', 'vitrails'], why: 'Vitrail est une des 7 exceptions en -ail.' }, { q: '8 × 7 = ?', opts: ['56', '54', '63'], why: '8 × 7 = 56.' }, { q: 'Quel mot est un verbe ?', opts: ['briller', 'brillant', 'brillance'], why: 'Briller se conjugue : je brille, tu brilles…' }], (ok) => { if (ok >= 2) { const x = R(); x.cleS = true; RS(x); Sfx.win(); burst(body); talk('Ta moitié de clé brille ! Hajar doit maintenant trouver la sienne.', false); } }); }
  else body.append(h('p', { class: 'prompt' }, r.cleH ? '✨ Les deux moitiés sont réunies : le passage est ouvert !' : '⏳ Ta moitié est prête. La moitié de Hajar arrivera bientôt depuis son Academy.'));
  // la maison commune
  const maison = h('div', { class: 'mr-cite' }); const EL = ['🏠', '🛋️', '🛏️', '🖼️', '🪴', '🧸', '📚', '🎨', '🐈', '🌸'];
  const majM = () => maison.replaceChildren(...(R().maison || []).map((e) => h('span', null, e)));
  body.append(h('h3', null, '🏡 Notre maison commune'), row(...EL.map((e) => btn(e, () => { const x = R(); x.maison = (x.maison || []).concat(e).slice(-30); RS(x); majM(); Sfx.tap(); }, 'small'))), maison);
  majM();
  // les messages surprises
  const box = h('div', { class: 'mr-msgs' });
  const majMsg = () => { const x = R(); box.replaceChildren(h('b', null, '💌 Messages de Hajar'), ...((x.msgH || []).length ? x.msgH.slice(-5).map((mm) => h('p', null, mm.t)) : [h('p', { class: 'muted' }, 'Pas encore de message… Hajar pourra t’écrire depuis son Academy.')]), h('b', null, '✉️ Mes messages pour Hajar'), ...((x.msgS || []).slice(-5).map((mm) => h('p', null, mm.t)))); };
  const inp = h('input', { class: 'es-in', type: 'text', placeholder: 'Un petit mot pour Hajar…', maxlength: 140, 'data-testid': 'mr-msg' });
  body.append(h('h3', null, '💌 Les messages surprises'), h('div', { class: 'es-row' }, inp, btn('Envoyer', () => { const t = inp.value.trim(); if (!t) return; const x = R(); x.msgS = (x.msgS || []).concat({ t, d: Date.now() }).slice(-20); RS(x); inp.value = ''; Sfx.ok(); majMsg(); }, 'primary', 'mr-envoyer')), box);
  majMsg();
}

// ---------- routes ----------
const PAGES = {
  quete: ['🪞 La quête du reflet disparu', [['quete', '🪞 Les fragments', quete], ['cachettes', '🔐 Les cachettes', cachettes]], 'Le Palais des Miroirs Jumeaux'],
  chevaux: ['🐎 Le domaine équestre royal', [['sortir', '🐎 Faire sortir les chevaux', chSortir], ['course', '🏇 La course royale', chCourse], ['mon', '🪮 Mon cheval', chMon], ['secret', '💧 L’écurie secrète', chSecret]], 'Le miroir des chevaux (-al)', 'al'],
  vitraux: ['🐋 Le palais sous-marin', [['vitraux', '🪟 Les vitraux brisés', viVitraux], ['science', '🔬 Les messages des hippocampes', viScience], ['baleine', '🐋 Ma baleine', viBaleine]], 'Le miroir des vitraux (-ail)', 'ail'],
  bijoux: ['💎 La mine des sept exceptions', [['pierres', '💎 Les 7 pierres', biPierres], ['atelier', '💍 L’atelier de joaillerie', biAtelier]], 'Le miroir des bijoux (-ou)', 'ou'],
  chateaux: ['🏰 La cité dans les nuages', [['iles', '🎈 Les îles flottantes', chIles], ['cite', '🌉 Ma cité', chCite]], 'Le miroir des châteaux (-eau)', 'eau'],
  carnaval: ['🎭 Le carnaval des mots rebelles', [['lieux', '😜 Les mots rebelles', caLieux], ['monsieur', '🎩 Monsieur Carnaval', caMonsieur]], 'Le miroir des mots rebelles', 'rare'],
  reflet: ['🪞 Fais comme mon reflet', [['reflet', '🪞 Les défis du reflet', reflet]], 'Bouge devant ta tablette !'],
  huitieme: ['🦋 Le huitième miroir', [['h', '🦋 Le secret des deux sœurs', huitieme]], 'Le secret des deux sœurs'],
  royaume: ['👭 Le royaume des deux sœurs', [['r', '👭 Notre royaume', royaume]], 'Soumaya & Hajar'],
};
export function open(arg = 'quete') {
  Voice.hush(); M();
  if (arg.startsWith('c-')) { cachette(arg.slice(2)); return; }
  if (arg.startsWith('lieu-')) { const k = arg.slice(5); panneau('🎭 Le carnaval des mots rebelles', [['l', LIEUX[k] ? LIEUX[k][1] : 'Carnaval', (b, t) => (LIEUX[k] ? caLieu(b, t, k) : caLieux(b, t))]], { cls: 'pa-panel md-panel mr-panel' }); return; }
  const [k, sub] = arg.split('-'); const p = PAGES[k] || PAGES.quete;
  const tabs = p[3] ? [...p[1], ['revision', '📖 La règle', (b) => b.append(revision(p[3]))]] : p[1];
  panneau(p[0], tabs, { first: sub, sous: p[2], cls: 'pa-panel md-panel mr-panel' });
}
export { shuffle };
