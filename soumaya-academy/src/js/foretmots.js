// « L'Arbre aux Mille Histoires » (Forêt des Mots, univers 2) : l'ascenseur aux 8 étages, le bureau de Papa (vraies photos),
// le Livre de tous les gens qui t'aiment, la papeterie des elfes, la plume-cheval, les champignons bavards, le Fleuve des histoires
// (reflet, bateau, rapides, renard, boussole), la veillée, l'arbre qui grandit et les 20 cachettes.
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, ES, shuffle } from './escales_kit.js';

const A = (f) => asset('assets/foretm/' + f);
const P = (f) => asset('assets/grandhall/photos/' + f);
const V = (f) => asset('assets/cine/' + f);
const VX = (f) => asset('assets/voice/foretm/' + f);
const F = () => { const b = S.get(); const g = b.foretm || (b.foretm = {}); g.cache = g.cache || []; g.papet = g.papet || []; return g; };
const save = () => S.save();
const game = () => window.__game;
const go = (scene) => { UI.closeDialog(); setTimeout(() => game() && game().goScene(scene), 80); };
const openP = (p) => { UI.closeDialog(); setTimeout(() => game() && game().openPanel(p), 80); };
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
const vids = new Set();
const stopAll = () => { vids.forEach((v) => { try { v.pause(); } catch (e) { /* */ } }); vids.clear(); };

function film(host, src, { subs = [], poster, onEnd, auto = false } = {}) {
  const v = h('video', { class: 'ur-video', src: V(src), controls: '', playsinline: '', preload: 'auto', 'data-testid': 'fm-video', ...(poster ? { poster } : {}) });
  const sub = h('div', { class: 'ur-sub' }); vids.add(v);
  host.append(h('div', { class: 'ur-stage gh-stage' }, v, sub));
  let last = '';
  v.addEventListener('timeupdate', () => { const t = v.currentTime; const s = subs.find(([a, b]) => t >= a && t < b); const k = s ? s[3] : '';
    if (k !== last) { last = k; sub.replaceChildren(...(s ? [h('b', null, s[2] + ' : '), s[3]] : [])); sub.classList.toggle('on', !!s); } });
  v.addEventListener('ended', () => onEnd && onEnd());
  if (auto) { Voice.stop(); v.play().catch(() => {}); }
  return v;
}
function ecoute(f) { stopAll(); Voice.stop(); const a = new Audio(VX(f)); vids.add(a); a.play().catch(() => {}); return a; }
const q1 = (host, talk, it, onOk) => qcm(host, talk, [{ q: it[0], opts: [it[1], ...it[2]], why: it[3] || `C’est « ${it[1]} ».` }], (ok) => ok && onOk && onOk());

// ---------- l'ascenseur aux huit étages ----------
const ETAGES = [
  ['🏪', 'La papeterie des elfes', 'papeterie'], ['💼', 'Le bureau de Papa', 'bureau'], ['📖', 'Le Livre de ceux qui t’aiment', 'livre'], ['🍄', 'Les champignons bavards', 'champi'],
  ['🌙', 'La veillée des histoires', 'veillee'], ['🌱', 'L’arbre qui grandit', 'grandit'], ['🌊', 'Le Fleuve des histoires', '@fleuve'], ['🔭', 'Le sommet : les cachettes', 'cachettes']];
function ascenseur(body, talk, tab) {
  const z = h('div'); body.append(z);
  film(z, 'fm_ascenseur.webm', { auto: true, subs: [[9, 14, 'Soumaya', 'Waouh ! On est au-dessus de toute la forêt !']] });
  body.append(h('p', { class: 'prompt' }, '🛗 Choisis un étage : l’ascenseur de l’arbre t’y emmène.'),
    h('div', { class: 'fm-etages' }, ...ETAGES.map(([ic, t, k], i) => h('button', { class: 'fm-etage', type: 'button', 'data-testid': 'fm-etage-' + (i + 1), onclick: () => { Sfx.tap(); if (k[0] === '@') go(k.slice(1)); else tab(k); } },
      h('span', { class: 'fm-num' }, String(i + 1)), h('span', null, ic + ' ' + t)))));
  talk('Bienvenue dans l’ascenseur de l’Arbre aux Mille Histoires ! Quel étage ?', false);
}

// ---------- le bureau de Papa (vraies photos) ----------
const PHOTOS = [['famille_fete_papa.jpg', 'Papa et ses trois enfants ❤️'], ['papa_hajar_zakaria.jpg', 'Papa, Hajar et Zakaria'], ['../../bibe/vie/2020_selfie1.jpg', 'Papa, Soumaya et Hajar'], ['../../bibe/vie/2020_selfie2.jpg', 'Un gros câlin à trois 🤗'], ['../../bibe/vie/papa_soumaya.jpg', 'Papa et Soumaya'], ['../../bibe/vie/p25.jpg', 'Papa avec Soumaya et Hajar'], ['../../bibe/vie/p15.jpg', 'Papa et sa petite Soumaya'], ['papa_zakaria_medecins.jpg', 'Deux docteurs : Papa et Zakaria 🩺'], ['papa_zakaria_sac.jpg', 'Le sac peint avec Zakaria ⭐'], ['../../bibe/vie/n09.jpg', 'Dans la piscine avec Papa 🏊']];
const MOT_PAPA = 'Ma petite Soumaya, je suis tellement fier de toi. J’aime ta curiosité, ta gentillesse et toutes les questions que tu me poses. Continue à découvrir le monde et à croire en tes rêves. Je t’aime très fort. Papa.';
function bureau(body, talk) {
  const g = F();
  body.append(h('div', { class: 'fm-pjta' }, 'PAPA JE T’AIME ❤️'));
  film(body, 'fm_bureau.webm', { auto: true, subs: [[1, 16, 'Papa', MOT_PAPA]] });
  const big = h('img', { class: 'gh-photo', alt: PHOTOS[0][1], src: P(PHOTOS[0][0]) }); const leg = h('p', { class: 'prompt' }, PHOTOS[0][1]);
  body.append(h('h3', null, '🖼️ Les photos sur le bureau de Papa'), h('div', { class: 'gh-album' }, big, leg),
    h('div', { class: 'gh-mini' }, ...PHOTOS.map(([f, t]) => h('button', { class: 'gh-th', type: 'button', onclick: () => { big.src = P(f); big.alt = t; leg.textContent = t; Sfx.tap(); } }, h('img', { src: P(f), alt: t })))));
  const ta = h('textarea', { class: 'fm-ta', rows: 3, maxlength: 400, placeholder: 'Écris un petit mot pour Papa…', 'data-testid': 'fm-mot' }); ta.value = g.motPapa || '';
  body.append(h('h3', null, '✍️ Un petit mot pour Papa'), ta, row(btn('💌 Glisser le mot dans le tiroir de Papa', () => {
    const t = ta.value.trim(); if (t.length < 3) { talk('Écris d’abord ton petit mot !', false); return; }
    g.motPapa = t; save(); reussi('fm-mot-papa', body); talk('Ton mot est rangé dans le tiroir secret de Papa. Il va adorer !', false); }, 'primary', 'fm-mot-ok')));
  talk('C’est le bureau de Papa ! Regarde, il y a des photos de nous !', false);
}

// ---------- le Livre de tous les gens qui t'aiment ----------
const PAGES = [
  ['Papa', 'papa_soiree.jpg', 'Ma Soumaya, tu es ma fierté. Je t’aime plus que toutes les étoiles de la forêt. ✨'],
  ['Maman', null, 'Ma Soumaya, Maman t’aime de tout son cœur. Elle est si fière de toi ! 🌸', '🌸'],
  ['Hajar', 'papa_hajar_zakaria.jpg', 'Tu es ma best sister ! Merci de jouer avec moi et de me raconter des histoires. 💙'],
  ['Zakaria', 'papa_zakaria_sac.jpg', 'Soumaya, tu viens jouer au ballon avec moi ? Je t’aime ! ⚽'],
  ['Mon petit chat', null, 'Miaou ! (Ça veut dire : tu es la meilleure maîtresse du monde.) 🐾']];
function livre(body, talk) {
  const g = F(); let i = 0;
  film(body, 'fm_livre.webm', { auto: true });
  const page = h('div', { class: 'fm-page' });
  const show = () => {
    if (i < PAGES.length) { const [qui, ph, txt, ic] = PAGES[i];
      page.replaceChildren(h('h3', null, '📖 Page de ' + qui), ph ? h('img', { class: 'fm-pphoto', src: P(ph), alt: qui }) : h('div', { class: 'fm-pchat' }, ic || '🐱'), h('p', { class: 'pa-lettre' }, txt)); }
    else if (i === PAGES.length) {
      const ta = h('textarea', { class: 'fm-ta', rows: 3, maxlength: 300, placeholder: 'À qui veux-tu dire « je t’aime » ? Écris-le ici…', 'data-testid': 'fm-livre-ta' }); ta.value = g.livre || '';
      page.replaceChildren(h('h3', null, '✍️ Ta page à toi'), ta, row(btn('✅ Écrire dans le livre', () => { g.livre = ta.value.trim(); save(); talk('C’est écrit pour toujours dans le livre !', false); i++; show(); }, 'primary', 'fm-livre-ok')));
    } else { page.replaceChildren(h('div', { class: 'fm-pjta' }, 'PAPA JE T’AIME ❤️'), h('p', { class: 'muted' }, 'La dernière page du livre brille plus fort que toutes les autres.')); reussi('fm-livre', page); burst(page); }
    nav.querySelector('[data-p]').textContent = `${Math.min(i + 1, PAGES.length + 2)} / ${PAGES.length + 2}`;
  };
  const nav = row(btn('◀', () => { if (i > 0) { i--; show(); } }, 'small'), h('span', { 'data-p': '1', class: 'muted' }), btn('▶', () => { if (i <= PAGES.length) { i++; show(); Sfx.tap(); } }, 'small', 'fm-page-next'));
  body.append(h('h3', null, '💛 Le Livre de tous les gens qui t’aiment'), page, nav); show();
  talk('Le livre de tous les gens qui m’aiment… Papa, Hajar, Zakaria… Il y a tellement de pages !', false);
}

// ---------- la papeterie des elfes : 10 fournitures magiques ----------
const ELFES = [
  ['🪶', 'la plume-cheval', 'se transforme en cheval blanc quand on écrit une belle phrase', ['Le mot « plume » est…', 'féminin : une plume', ['masculin : un plume']]],
  ['🖍️', 'le crayon arc-en-ciel', 'colore tous les adjectifs', ['Quel mot est un adjectif ?', 'brillant', ['courir', 'forêt']]],
  ['📏', 'la règle des syllabes', 'mesure la longueur des mots', ['Combien de syllabes dans « pa-pi-llon » ?', '3', ['2', '4']]],
  ['🧽', 'la gomme des fautes', 'efface les erreurs d’accord', ['Quelle écriture est juste ?', 'les fleurs rouges', ['les fleur rouge', 'les fleurs rouge']]],
  ['📎', 'le trombone des phrases', 'attache deux phrases ensemble', ['« Il pleut, … je prends mon parapluie. »', 'donc', ['mais', 'ou']]],
  ['🔖', 'le marque-page du temps', 'voyage entre passé, présent et futur', ['« Demain, je … à la mer. »', 'irai', ['vais allé', 'allais']]],
  ['✂️', 'les ciseaux des mots composés', 'découpent les mots en deux', ['« porte-monnaie » est formé de…', 'porte + monnaie', ['port + emonnaie', 'porte + mon']]],
  ['📒', 'le carnet des synonymes', 'trouve les mots qui veulent dire la même chose', ['Un synonyme de « content » ?', 'joyeux', ['triste', 'fâché']]],
  ['🖋️', 'l’encre des contraires', 'écrit le mot opposé', ['Le contraire de « léger » ?', 'lourd', ['petit', 'rapide']]],
  ['🔍', 'la loupe des homophones', 'distingue les mots qui se prononcent pareil', ['« Soumaya … une petite sœur. »', 'a', ['à', 'as']]]];
function papeterie(body, talk) {
  const g = F(); const z = h('div');
  const grid = h('div', { class: 'fm-elfes' }, ...ELFES.map(([ic, n, p, q], i) => h('button', { class: 'fm-elfe' + (g.papet.includes(i) ? ' ok' : ''), type: 'button', 'data-testid': 'fm-elfe-' + i, onclick: (e) => {
    const b = e.currentTarget; z.replaceChildren(h('h3', null, ic + ' ' + n), h('p', { class: 'prompt' }, 'Pouvoir magique : ' + p + '.'));
    const qq = h('div'); z.append(qq); talk(`${n[0].toUpperCase() + n.slice(1)} : ${p}. Réponds à la question des elfes pour l’emporter !`, false);
    q1(qq, talk, q, () => { if (!g.papet.includes(i)) { g.papet.push(i); save(); b.classList.add('ok'); b.querySelector('small').textContent = '✅ dans ton sac'; }
      if (g.papet.length === ELFES.length) { reussi('fm-papeterie', z); talk('Tu as réuni les dix fournitures magiques des elfes !', false); } }); } },
  h('span', { class: 'pa-ic' }, ic), h('b', null, n), h('small', null, g.papet.includes(i) ? '✅ dans ton sac' : 'à découvrir'))));
  body.append(h('p', { class: 'prompt' }, `🧝 Les elfes ont dix fournitures magiques. Touche-en une pour découvrir son pouvoir (${g.papet.length} / 10).`), grid, z,
    h('h3', null, '🐎 La plume-cheval'), row(btn('✨ Voir la plume se transformer', () => { const zz = h('div'); body.append(zz); film(zz, 'fm_cheval.webm', { auto: true, subs: [[5.2, 11, 'Soumaya', 'Mon stylo s’est transformé en cheval blanc ! Écris une jolie phrase… et il va galoper !']] }); zz.scrollIntoView({ behavior: 'smooth' }); }, 'small'),
      btn('🐎 Écrire des phrases avec le cheval', () => openP('foretm-cheval'), 'primary', 'fm-go-cheval')));
}

// ---------- la plume-cheval : remettre les mots dans l'ordre ----------
const PHRASES = ['Le cheval blanc galope dans la forêt.', 'Soumaya écrit une histoire magique.', 'Hajar et Zakaria jouent près du fleuve.', 'Papa lit un conte le soir.', 'Le petit chat dort sur le fauteuil.', 'Les lucioles brillent dans la nuit.'];
function cheval(body, talk) {
  let n = 0;
  const zone = h('div');
  body.append(h('p', { class: 'prompt' }, '🐎 Touche les mots dans le bon ordre : quand la phrase est juste, le cheval blanc galope !'), zone);
  const tour = () => {
    if (n >= PHRASES.length) { zone.replaceChildren(h('p', { class: 'fm-pjta' }, '🐎 Six phrases parfaites !')); reussi('fm-cheval', zone); talk('Bravo ! Le cheval blanc a galopé à travers toute la forêt !'); return; }
    const mots = PHRASES[n].replace('.', '').split(' '); let k = 0;
    const out = h('div', { class: 'fm-phrase' }); const horse = h('div', { class: 'fm-horse' }, '🐎');
    const tiles = h('div', { class: 'fm-tiles' }, ...shuffle(mots.map((m, i) => ({ m, i }))).map(({ m }) => h('button', { class: 'fm-tile', type: 'button', onclick: (e) => {
      if (m === mots[k]) { k++; e.currentTarget.disabled = true; out.append(h('span', null, m)); Sfx.tap();
        if (k === mots.length) { out.append('.'); horse.classList.add('run'); talk('Bravo ! « ' + PHRASES[n] + ' »', false); n++; setTimeout(tour, 2300); } }
      else { const bb = e.currentTarget; bb.classList.add('non'); setTimeout(() => bb.classList.remove('non'), 500); talk('Ce n’est pas ce mot-là… Une phrase commence par une majuscule !', false); } } }, m)));
    zone.replaceChildren(h('small', { class: 'muted' }, `Phrase ${n + 1} / ${PHRASES.length}`), out, tiles, h('div', { class: 'fm-piste' }, horse));
  };
  tour();
}

// ---------- les champignons bavards (conjugaison) ----------
const CONJ = [['Nous … dans la forêt.', 'sommes', ['sont', 'êtes']], ['Vous … un panier de champignons.', 'avez', ['avons', 'ont']], ['Ils … à la rivière.', 'vont', ['allons', 'va']],
  ['Tu … très courageuse.', 'es', ['est', 'et']], ['Hajar … un ballon doré.', 'a', ['à', 'as']], ['Je … au marché des elfes.', 'vais', ['vas', 'va']],
  ['Elles … contentes.', 'sont', ['son', 'sommes']], ['J’… faim !', 'ai', ['es', 'est']], ['Zakaria … au parc.', 'va', ['vas', 'vont']], ['Nous … un secret.', 'avons', ['avez', 'ont']]];
function champi(body, talk) {
  film(body, 'fm_champi.webm', { auto: true, subs: [[0.8, 3.8, 'Champignon 1', 'C’est moi le plus important ! Je suis !'], [3.8, 6.3, 'Champignon 2', 'Non, c’est moi ! Tu es !'], [6.3, 9, 'Champignon 3', 'Pas du tout ! Il est, elle est !'],
    [9, 19, 'Champignon 4', 'Arrêtez ! Ensemble, on forme une famille : je suis, tu es, il est, nous sommes, vous êtes, ils sont !']] });
  const z = h('div');
  body.append(h('p', { class: 'prompt' }, '🍄 Les champignons se disputent les verbes être, avoir et aller. Aide-les à bien conjuguer au présent !'),
    h('div', { class: 'fm-conj' }, ...[['être', 'je suis · tu es · il/elle est · nous sommes · vous êtes · ils/elles sont'], ['avoir', 'j’ai · tu as · il/elle a · nous avons · vous avez · ils/elles ont'], ['aller', 'je vais · tu vas · il/elle va · nous allons · vous allez · ils/elles vont']].map(([v, c]) => h('div', null, h('b', null, '🍄 ' + v), h('small', null, c)))),
    row(btn('🍄 Réconcilier les champignons', () => { z.replaceChildren(); qcm(z, talk, shuffle(CONJ).slice(0, 6).map(([q, a, f]) => ({ q, opts: [a, ...f], why: `On écrit « ${a} ».` })), (ok) => {
      if (ok >= 5) { reussi('fm-champi', z); talk('Les champignons se font un câlin : ils forment une vraie famille !', false); } else talk('Presque ! Relis le tableau des champignons et réessaie.', false); }); }, 'primary', 'fm-champi-go')), z);
}

// ---------- le Fleuve des histoires ----------
const HOMO = [['« Soumaya … une clé dorée. »', 'a', ['à']], ['« Elle va … la rivière. »', 'à', ['a']], ['« Le pont … très vieux. »', 'est', ['et']], ['« Hajar … Zakaria jouent. »', 'et', ['est']],
  ['« Les renards … malins. »', 'sont', ['son']], ['« Le chat joue avec … ballon. »', 'son', ['sont']]];
function reflet(body, talk) {
  const g = F();
  film(body, 'fm_reflet.webm', { auto: true, subs: [[0.5, 6, 'Soumaya', 'Regarde mon reflet dans l’eau… Et là, sous le pont, une clé qui brille !']] });
  const z = h('div');
  body.append(h('p', { class: 'prompt' }, '🪞 Dans le reflet, les mots ont des jumeaux qui se prononcent pareil : a / à, et / est, son / sont. Choisis le bon jumeau !'),
    row(btn('🗝️ Gagner la clé du reflet', () => { z.replaceChildren(); qcm(z, talk, shuffle(HOMO).map(([q, a, f]) => ({ q, opts: [a, ...f], why: `On écrit « ${a} ».` })), (ok) => {
      if (ok >= 5) { g.cleFleuve = true; save(); reussi('fm-reflet', z); UI.toast('🗝️ La clé du reflet est à toi !'); talk('La clé du reflet est à toi ! Elle ouvre le coffre du renard.', false); } else talk('Le reflet se trouble… Réessaie !', false); }); }, 'primary', 'fm-reflet-go')), z);
}
const TEXTE = 'Le petit bateau de papier s’appelle Plume. Un matin, Soumaya le pose sur le fleuve. Plume glisse sous le pont de pierre, passe devant les champignons géants et salue le renard de papier. Le soir, il revient au ponton, rempli de lettres dorées.';
function bateau(body, talk) {
  film(body, 'fm_bateau.webm', { auto: true });
  const z = h('div');
  body.append(h('h3', null, '⛵ Lis l’histoire du bateau'), h('p', { class: 'pa-lettre' }, TEXTE), row(btn('🔊 Écouter', () => Voice.speak(TEXTE), 'small'),
    btn('❓ Répondre aux questions', () => { z.replaceChildren(); qcm(z, talk, [['Comment s’appelle le bateau ?', 'Plume', ['Papier', 'Soumaya']], ['Qui pose le bateau sur l’eau ?', 'Soumaya', ['le renard', 'Papa']], ['Sous quoi glisse-t-il ?', 'le pont de pierre', ['les champignons', 'le ponton']], ['Quand revient-il ?', 'le soir', ['le matin', 'à midi']], ['Que rapporte-t-il ?', 'des lettres dorées', ['des poissons', 'des fleurs']]].map(([q, a, f]) => ({ q, opts: [a, ...f], why: `Relis le texte : « ${a} ».` })), (ok) => { if (ok >= 4) reussi('fm-bateau', z); }); }, 'primary', 'fm-bateau-go')), z);
}
const RAP = { noms: ['bateau', 'rivière', 'renard', 'lanterne', 'pont', 'étoile'], verbes: ['nager', 'courir', 'flotter', 'chanter', 'lire', 'sauter'], adjectifs: ['brillant', 'rapide', 'doux', 'joyeuse', 'petit', 'magique'] };
function rapides(body, talk) {
  film(body, 'fm_rapides.webm', { auto: true });
  const z = h('div'); const cats = ['noms', 'verbes', 'adjectifs']; let c = 0;
  const manche = () => {
    if (c >= cats.length) { z.replaceChildren(h('p', { class: 'fm-pjta' }, '🌊 Tous les mots attrapés !')); reussi('fm-rapides', z); talk('Bravo ! Tu as attrapé tous les mots des rapides !'); return; }
    const cat = cats[c]; const bons = RAP[cat]; const tous = shuffle([...bons, ...cats.filter((x) => x !== cat).flatMap((x) => shuffle(RAP[x]).slice(0, 3))]); let pris = 0;
    const eau = h('div', { class: 'fm-eau' }, ...tous.map((m, i) => h('button', { class: 'fm-flot', type: 'button', style: `--d:${(i % 4) * 0.7}s;--y:${(i * 37) % 80}%`, onclick: (e) => {
      const b = e.currentTarget; if (b.classList.contains('ok')) return;
      if (bons.includes(m)) { b.classList.add('ok'); pris++; Sfx.tap(); if (pris === bons.length) { c++; talk('Bien joué !', false); setTimeout(manche, 900); } }
      else { b.classList.add('non'); setTimeout(() => b.classList.remove('non'), 500); talk(`« ${m} » n’est pas un ${cat.slice(0, -1)}…`, false); } } }, m)));
    z.replaceChildren(h('p', { class: 'prompt' }, `🌊 Attrape seulement les ${cat.toUpperCase()} ! (${bons.length} à trouver)`), eau);
  };
  body.append(z); manche(); talk('Attrape vite les mots qui sautent sur les rapides !', false);
}
const CONTES = [
  { d: 'Un petit hérisson avait perdu son chemin dans la forêt. Il faisait de plus en plus sombre…', f: [['Une luciole l’a guidé jusqu’à sa maison grâce à sa lumière.', true], ['Il a pris le bus pour aller à la plage.', false], ['Il a mangé une pizza au chocolat.', false]] },
  { d: 'Le bateau de papier de Soumaya prenait l’eau au milieu du fleuve. Elle était inquiète…', f: [['Le renard de papier a plié une nouvelle voile et le bateau est reparti.', true], ['Le bateau s’est transformé en avion supersonique.', false], ['Soumaya est allée dormir sans rien faire.', false]] },
  { d: 'Hajar voulait offrir un cadeau à Papa, mais elle n’avait pas d’argent…', f: [['Elle lui a écrit une jolie lettre et fait un dessin plein de cœurs.', true], ['Elle a acheté une voiture.', false], ['Elle a oublié l’anniversaire.', false]] }];
function renard(body, talk) {
  const g = F();
  film(body, 'fm_renard.webm', { auto: true, subs: [[0.5, 9, 'Le renard de papier', 'Bonjour, petite exploratrice. Je suis le renard de papier. Chaque histoire a besoin d’une belle fin. Aide-moi à choisir la meilleure !']] });
  const z = h('div'); let n = 0, bon = 0;
  const conte = () => {
    if (n >= CONTES.length) { z.replaceChildren(h('p', { class: 'prompt' }, `🦊 ${bon} / ${CONTES.length} belles fins !`));
      const ta = h('textarea', { class: 'fm-ta', rows: 3, maxlength: 400, placeholder: 'Invente ta propre histoire pour le renard…', 'data-testid': 'fm-conte-ta' }); ta.value = g.conte || '';
      z.append(h('h3', null, '✍️ Ton histoire à toi'), ta, row(btn('🦊 Offrir mon histoire au renard', () => { g.conte = ta.value.trim(); save(); talk('Le renard plie ton histoire en origami et la garde précieusement !', false); }, 'primary')));
      if (bon >= 2) { reussi('fm-renard', z); if (g.cleFleuve) z.prepend(h('p', { class: 'fm-pjta' }, '🗝️ Ta clé du reflet ouvre le coffre du renard : une plume dorée ! 🪶')); }
      return; }
    const c = CONTES[n];
    z.replaceChildren(h('h3', null, `📜 Histoire ${n + 1}`), h('p', { class: 'pa-lettre' }, c.d), h('p', { class: 'prompt' }, 'Quelle est la plus belle fin, celle qui va avec le début ?'),
      h('div', { class: 'fm-fins' }, ...shuffle(c.f).map(([t, ok]) => btn(t, () => { if (ok) { bon++; Sfx.tap(); talk('Oui ! Cette fin va parfaitement avec le début de l’histoire.', false); } else talk('Hum… cette fin ne va pas avec le début. Le renard t’explique : une bonne fin répond au problème de l’histoire.', false); n++; setTimeout(conte, 1600); }, 'fm-fin'))));
  };
  body.append(z); conte();
}
const DIRS = [['Le soleil se lève à…', 'l’est', ['l’ouest', 'au nord']], ['Le soleil se couche à…', 'l’ouest', ['l’est', 'au sud']], ['À midi, en Belgique, le soleil est vers…', 'le sud', ['le nord', 'l’est']],
  ['Je regarde le nord. Derrière moi, il y a…', 'le sud', ['l’est', 'l’ouest']], ['Je regarde le nord. À ma droite, il y a…', 'l’est', ['l’ouest', 'le sud']], ['L’aiguille de la boussole montre toujours…', 'le nord', ['le sud', 'la maison']]];
function boussole(body, talk) {
  film(body, 'fm_boussole.webm', { auto: true, subs: [[1, 7, 'Soumaya', 'La boussole montre le nord. Le soleil se lève à l’est et se couche à l’ouest !']] });
  const z = h('div');
  body.append(h('div', { class: 'fm-rose' }, h('b', { class: 'n' }, 'N'), h('b', { class: 'e' }, 'E'), h('b', { class: 's' }, 'S'), h('b', { class: 'o' }, 'O'), h('span', null, '🧭')),
    row(btn('🧭 Le défi de la boussole', () => { z.replaceChildren(); qcm(z, talk, shuffle(DIRS).slice(0, 5).map(([q, a, f]) => ({ q, opts: [a, ...f], why: `C’est « ${a} ».` })), (ok) => { if (ok >= 4) reussi('fm-boussole', z); }); }, 'primary', 'fm-boussole-go')), z);
}

// ---------- la veillée des histoires ----------
const HISTOIRES = [
  ['👨', 'L’histoire de Papa : le petit arbre qui voulait toucher les étoiles', 'histoire_papa.mp3'],
  ['👧', 'L’histoire de Hajar : la petite étoile qui avait peur du noir', 'histoire_hajar.mp3'],
  ['👦', 'Soumaya raconte à Zakaria : le petit lion et le ballon doré', 'histoire_zakaria.mp3']];
function veillee(body, talk) {
  const nuit = (() => { const hh = new Date().getHours(); return hh >= 19 || hh < 7; })();
  body.append(h('img', { class: 'pa-banner', src: A('coucher.webp'), alt: 'Soumaya en pyjama dans son fauteuil avec son petit chat' }),
    h('p', { class: 'prompt' }, nuit ? '🌙 C’est l’heure de la veillée : installe-toi, choisis une histoire et ferme les yeux…' : '🌙 La veillée commence à la tombée de la nuit… mais tu peux déjà écouter les histoires !'),
    h('div', { class: 'fm-histoires' }, ...HISTOIRES.map(([ic, t, f], i) => h('button', { class: 'fm-hist', type: 'button', 'data-testid': 'fm-hist-' + i, onclick: () => { ecoute(f); talk(t, false); if (i === 0) reussi('fm-veillee', body); } }, h('span', { class: 'pa-ic' }, ic), h('b', null, t)))),
    row(btn('💌 Le message de Hajar', () => { ecoute('hajar_invitation.mp3'); talk('Soumaya ! Viens dans la forêt ce soir, je vais te raconter une histoire avant de dormir !', false); }, 'small'),
      btn('🌌 Voir la forêt s’endormir', () => { const zz = h('div'); body.append(zz); film(zz, 'fm_nuit.webm', { auto: true, subs: [[1, 6, 'Soumaya', 'La forêt s’endort… et les lucioles s’allument !']] }); }, 'small'),
      btn('⏹️ Arrêter', () => stopAll(), 'small')));
  const zz = h('div'); body.append(zz); film(zz, 'fm_coucher.webm', { poster: A('coucher.webp') });
}

// ---------- l'arbre qui grandit + carnet imprimable ----------
const NIV = [[0, '🌰', 'une petite graine'], [10, '🌱', 'une jeune pousse'], [25, '🌿', 'un arbuste'], [45, '🌳', 'un bel arbre'], [70, '🌲', 'un arbre majestueux'], [100, '✨🌳✨', 'l’Arbre de Lumière']];
function grandit(body, talk) {
  const n = Object.keys(ES().ok).length; const niv = [...NIV].reverse().find(([s]) => n >= s); const next = NIV.find(([s]) => s > n);
  film(body, 'fm_grandit.webm', { auto: true, subs: [[0.5, 4, 'Soumaya', 'Mon arbre grandit chaque fois que je réussis !']] });
  body.append(h('div', { class: 'fm-arbre-niv' }, h('span', { class: 'fm-big' }, niv[1]), h('div', null, h('b', null, `Ton arbre est ${niv[2]}.`), h('small', null, `${n} réussite${n > 1 ? 's' : ''} dans Soumaya Academy${next ? ` · encore ${next[0] - n} pour devenir ${next[2]}` : ' · niveau maximum !'}`),
    h('div', { class: 'fm-barre' }, h('i', { style: `width:${next ? Math.round(100 * (n - niv[0]) / (next[0] - niv[0])) : 100}%` })))),
  row(btn('🖨️ Imprimer « L’Arbre de Soumaya — L’année de mes 9 ans »', () => imprimer(n, niv), 'primary', 'fm-print')));
  talk(`Ton arbre est ${niv[2]} ! Chaque réussite lui fait pousser une nouvelle feuille.`, false);
}
function imprimer(n, niv) {
  const b = S.get(); const g = F(); const cris = (b.grandhall && b.grandhall.cris || []).length;
  const esc = (t) => String(t || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><title>L’Arbre de Soumaya</title><style>body{font-family:Georgia,serif;color:#4a2f1a;max-width:720px;margin:24px auto;padding:0 16px}h1{text-align:center;color:#7a4a12}h2{color:#2f6b3a;border-bottom:2px solid #e8d49a}.big{font-size:90px;text-align:center}.p{font-size:28px;text-align:center;color:#c0392b;letter-spacing:2px}li{margin:6px 0}</style>
<h1>🌳 L’Arbre de Soumaya<br><small>L’année de mes 9 ans</small></h1><div class="big">${niv[1]}</div><p style="text-align:center">Mon arbre est <b>${niv[2]}</b> !</p>
<h2>Mes trésors</h2><ul><li>⭐ Réussites : <b>${n}</b></li><li>💎 Cristaux du Grand Hall : <b>${cris} / 10</b></li><li>🔎 Cachettes de la forêt : <b>${g.cache.length} / ${CACHES.length}</b></li><li>🧝 Fournitures des elfes : <b>${g.papet.length} / 10</b></li></ul>
${g.motPapa ? `<h2>Mon mot pour Papa</h2><p>${esc(g.motPapa)}</p>` : ''}${g.livre ? `<h2>Ma page du Livre</h2><p>${esc(g.livre)}</p>` : ''}${g.conte ? `<h2>Mon histoire pour le renard</h2><p>${esc(g.conte)}</p>` : ''}
<p class="p">PAPA JE T’AIME ❤️</p><p style="text-align:center"><small>Imprimé le ${new Date().toLocaleDateString('fr-BE')}</small></p><script>setTimeout(()=>print(),400)</script></html>`;
  const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); } else UI.toast('Autorise les fenêtres pour imprimer ton carnet.');
}

// ---------- les 20 cachettes ----------
export const CACHES = [['P', 'P'], ['A', 'A'], ['P', 'P'], ['A', 'A'], ['J', 'J'], ['E', 'E'], ['T', 'T'], ['’', '’'], ['A', 'A'], ['I', 'I'], ['M', 'M'], ['E', 'E'],
  ['🐾', 'une empreinte de mon petit chat'], ['🦋', 'un papillon de papier'], ['🪶', 'une plume dorée'], ['⭐', 'une étoile tombée'], ['🍄', 'un mini-champignon'], ['🐚', 'un coquillage du fleuve'], ['🔑', 'une petite clé'], ['💌', 'une lettre de Papa']];
function cachettes(body, talk) {
  const g = F(); const mot = CACHES.slice(0, 12);
  body.append(h('p', { class: 'prompt' }, `🔎 ${g.cache.length} / ${CACHES.length} cachettes trouvées dans la forêt, l’arbre et le fleuve. Les douze premières forment un message secret !`),
    h('div', { class: 'fm-mot' }, ...mot.map(([l], i) => h('span', { class: g.cache.includes(i) ? 'on' : '' }, g.cache.includes(i) ? l : '?'))),
    h('div', { class: 'fm-tresors' }, ...CACHES.slice(12).map(([ic, t], j) => h('span', { class: 'fm-tr' + (g.cache.includes(j + 12) ? ' on' : ''), title: t }, g.cache.includes(j + 12) ? ic : '❔'))),
    h('p', { class: 'muted' }, 'Astuce : les cachettes sont invisibles… promène ta souris (ou ton doigt) partout dans les décors. 🐾'));
  if (mot.every((_, i) => g.cache.includes(i))) body.append(h('div', { class: 'fm-pjta' }, 'PAPA JE T’AIME ❤️'));
  if (g.cache.length === CACHES.length) talk('J’ai trouvé toutes les cachettes de la forêt ! Je suis une vraie exploratrice !', false);
}
function trouve(i) {
  const g = F(); const [ic, t] = CACHES[i] || []; if (!ic) return;
  const neuf = !g.cache.includes(i); if (neuf) { g.cache.push(i); save(); }
  UI.toast(neuf ? (i < 12 ? `🔎 Une lettre cachée : « ${ic} » !` : `🔎 Tu as trouvé ${t} ${ic} !`) : 'Tu as déjà trouvé cette cachette.');
  if (g.cache.length === CACHES.length && neuf) { const b = h('div'); reussi('fm-cachettes', b); ecoute('cachettes.mp3'); }
  return neuf;
}

const TABS = {
  ascenseur: ['🛗 L’ascenseur', null], bureau: ['💼 Le bureau de Papa', bureau], livre: ['💛 Le Livre', livre], papeterie: ['🧝 La papeterie des elfes', papeterie],
  champi: ['🍄 Les champignons', champi], veillee: ['🌙 La veillée', veillee], grandit: ['🌱 L’arbre qui grandit', grandit], cachettes: ['🔎 Les cachettes', cachettes]};
const FLEUVE = { reflet: ['🪞 Le reflet', reflet], bateau: ['⛵ Le bateau', bateau], rapides: ['🌊 Les rapides', rapides], renard: ['🦊 Le renard', renard], boussole: ['🧭 La boussole', boussole] };

function watch(sel) { const panel = document.querySelector(sel); if (panel) { const mo = new MutationObserver(() => { if (!panel.isConnected) { mo.disconnect(); stopAll(); } }); mo.observe(document.body, { childList: true, subtree: true }); } }
export function open(arg) {
  Voice.hush(); stopAll();
  if (/^c\d+$/.test(arg)) { trouve(+arg.slice(1)); arg = 'cachettes'; }
  if (arg === 'cheval') { panneau('🐎 La plume-cheval', [['cheval', '🐎 Écrire', cheval]], { sous: 'Remets les mots dans l’ordre : le cheval blanc galope à chaque phrase juste.', cls: 'pa-panel' }); return; }
  if (FLEUVE[arg]) {
    panneau('🌊 Le Fleuve des histoires', Object.entries(FLEUVE).map(([k, [l, fn]]) => [k, l, (b, t) => { stopAll(); fn(b, t); }]), { first: arg, sous: 'Lire, comprendre et jouer avec les mots au fil de l’eau.', cls: 'pa-panel' });
    watch('.pa-panel'); return; }
  const k = TABS[arg] ? arg : 'ascenseur';
  let tab = () => {};
  const list = Object.entries(TABS).map(([x, [l, fn]]) => [x, l, (b, t) => { stopAll(); if (x === 'ascenseur') ascenseur(b, t, (y) => tab(y)); else fn(b, t); }]);
  panneau('🌳 L’Arbre aux Mille Histoires', list, { first: k, sous: 'Le cœur de la Forêt des Mots : Papa, les elfes, les histoires et les cachettes.', cls: 'pa-panel fm-panel' });
  tab = (x) => { const b = document.querySelector('[data-testid="es-tab-' + x + '"]'); if (b) b.click(); };
  watch('.pa-panel');
}
