// « La Bibliothèque enchantée, univers 2 » : le château des histoires inachevées (6 salles + la phrase magique),
// l'atelier secret des deux sœurs dans l'horloge (Plume le dragon de papier, la machine à couvertures, la presse à reliure),
// le Woordenwoud (la bibliothèque devient forêt flamande), les 12 cachettes, le livre « Soumaya, l'histoire de ma vie »
// et la bibliothèque après 20 heures (histoires du soir racontées par Papa).
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, S, Sfx, Voice, burst, qcm, reussi, panneau, shuffle, ordre, ES } from './escales_kit.js';

const A = (f) => asset('assets/bibe/' + f);
const V = (f) => asset('assets/cine/' + f);
const VX = (f) => asset('assets/voice/bibe/' + f);
const PH = (f) => asset('assets/grandhall/photos/' + f);
const G = () => { const b = S.get(); const g = b.bibe || (b.bibe = {}); g.salles = g.salles || []; g.cache = g.cache || []; g.cles = g.cles || []; g.plumes = g.plumes || []; g.hist = g.hist || []; g.nl = g.nl || []; g.couv = g.couv || null; return g; };
const save = () => S.save();
const game = () => window.__game;
const go = (scene) => { UI.closeDialog(); setTimeout(() => game() && game().goScene(scene), 80); };
const openP = (p) => { UI.closeDialog(); setTimeout(() => game() && game().openPanel(p), 80); };
const btn = (txt, fn, cls = '', id) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn, ...(id ? { 'data-testid': id } : {}) }, txt);
const row = (...k) => h('div', { class: 'actions wrap' }, ...k);
const vids = new Set();
const stopAll = () => { vids.forEach((v) => { try { v.pause(); } catch (e) { /* */ } }); vids.clear(); };
function film(host, src, { subs = [], onEnd, auto = false, muted = false } = {}) {
  const v = h('video', { class: 'ur-video', src: V(src), controls: '', playsinline: '', preload: 'auto', 'data-testid': 'bb-video' });
  if (muted) v.muted = true;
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
const banner = (f, alt) => h('img', { class: 'pa-banner', src: A(f), alt });
const decouvre = (k) => { const g = G(); if (!g.cache.includes(k)) { g.cache.push(k); save(); UI.toast('🔎 Cachette découverte ! (' + g.cache.length + ' / 12)'); } };
const ajouteHist = (titre, texte) => { const g = G(); g.hist.push({ t: titre, x: texte, d: Date.now() }); if (g.hist.length > 40) g.hist.shift(); save(); };
/** Une phrase bien construite : majuscule au début, point à la fin, au moins n mots. */
function phraseOk(s, n = 5) {
  const t = s.trim(); const mots = t.split(/\s+/).filter(Boolean);
  if (mots.length < n) return `Ta phrase est trop courte : écris au moins ${n} mots.`;
  if (!/^[A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸ]/.test(t.replace(/^[«»—–\-\s]+/, ''))) return 'N’oublie pas la majuscule au début de la phrase !';
  if (!/[.!?…»]$/.test(t)) return 'N’oublie pas le point à la fin de la phrase !';
  return '';
}
function ecrire(host, talk, { consigne, min = 5, ph = 'J’écris ma phrase ici…', ok }) {
  const ta = h('textarea', { class: 'fm-ta', rows: 3, placeholder: ph, 'data-testid': 'bb-ta' }); const fb = h('p', { class: 'muted' });
  host.append(h('p', { class: 'prompt' }, consigne), ta, row(btn('✨ Valider', () => { const err = phraseOk(ta.value, min); if (err) { Sfx.tap(); fb.textContent = err; talk(err, false); return; } fb.textContent = ''; ok(ta.value.trim()); }, 'primary', 'bb-valider')), fb);
  return ta;
}

// ---------- le portail : le livre doré, le bouton caché, le pont des pages ----------
const SUB_PORTAIL = [[1, 4.5, 'Soumaya', 'Un bouton caché derrière le livre doré… J’appuie !'], [13.2, 16.6, 'Hajar', 'Soumaya ! Regarde ! Le château du livre existe vraiment !'], [17, 19.4, 'Soumaya', 'Attends… il lui manque une tour !'], [19.6, 24, 'Une voix mystérieuse', 'Seule celle qui terminera l’histoire pourra reconstruire le royaume.']];
export const PORTAIL_SUB = SUB_PORTAIL.map(([t, f, q, x]) => ({ t, d: f - t, txt: q + ' : « ' + x + ' »' }));

// ---------- le château : les six salles ----------
const SALLES = {
  tour: ['🏰', 'La tour disparue', 'Inventer la suite d’une histoire', 'tour.webp', 'bib_tour.webm'],
  dragon: ['🐉', 'Le donjon du dragon', 'Comprendre un texte et résoudre une énigme', 'dragon.webp', 'bib_dragon.webm'],
  theatre: ['🎭', 'Le théâtre vivant', 'Transformer un récit en dialogue', 'theatre.webp', ''],
  temps: ['🕰️', 'La chambre du temps', 'Voyager entre passé, présent et futur', 'temps.webp', ''],
  jardin: ['🌳', 'Le jardin des synonymes', 'Enrichir son vocabulaire', 'jardin.webp', 'bib_jardin.webm'],
  trone: ['👑', 'La salle du trône', 'Rédiger sa propre aventure', 'trone.webp', ''],
};
function salleGagnee(k, host, talk) {
  const g = G(); const neuf = !g.salles.includes(k); if (neuf) { g.salles.push(k); save(); }
  reussi('bb-' + k, host);
  const [ic, t, , , vid] = SALLES[k];
  const fin = h('div', { class: 'bb-fin' }, h('p', { class: 'prompt' }, `${ic} ${t} : le royaume se reconstruit ! (${g.salles.length} / 6 salles)`));
  host.append(fin);
  if (vid) film(fin, vid, { auto: true });
  if (k !== 'trone' && g.salles.filter((s) => s !== 'trone').length >= 5 && !g.salles.includes('trone')) talk('Les cinq salles brillent ! La salle du trône t’attend.', false);
}

// 1. la tour disparue : la suite logique, puis écrire la fin
const DEBUTS = [
  { d: 'Un matin, Soumaya découvre une petite porte dorée au pied de la tour. Elle tourne la poignée…', ok: 'La porte grince et s’ouvre sur un escalier qui monte en spirale.', f: ['Le soir, elle mange une glace à la fraise.', 'Hier, il a beaucoup neigé en Afrique.'] },
  { d: 'Hajar entend un drôle de bruit derrière les rideaux du château. Elle s’approche sur la pointe des pieds…', ok: 'Elle écarte le rideau et découvre un petit chat endormi sur un livre.', f: ['Le train part à huit heures pour Bruxelles.', 'Les poissons volent au-dessus des nuages.'] },
  { d: 'Le vent souffle si fort que toutes les pages de la tour s’envolent. Soumaya attrape sa plume magique…', ok: 'Elle écrit vite le mot « calme », et le vent s’arrête aussitôt.', f: ['Elle range ses chaussettes dans le frigo.', 'Papa achète une voiture rouge au marché.'] },
];
function tour(body, talk) {
  const items = shuffle(DEBUTS).map((x) => ({ q: '📜 ' + x.d + '  Quelle suite est logique ?', opts: [x.ok, ...x.f], why: 'La suite doit continuer la même situation, avec les mêmes personnages.' }));
  qcm(body, talk, items, (ok) => {
    const z = h('div'); body.append(z);
    talk('Maintenant, écris la dernière phrase de l’histoire de la tour.', false);
    ecrire(z, talk, { consigne: '✍️ « La tour n’avait plus de sommet… » Écris comment l’histoire se termine (au moins 6 mots).', min: 6, ok: (txt) => { ajouteHist('La tour disparue', 'La tour n’avait plus de sommet… ' + txt); salleGagnee('tour', z, talk); talk('Les pages se transforment en pierres : la tour est reconstruite !', false); } });
    if (ok >= 2) Sfx.win();
  });
}

// 2. le donjon du dragon : lire, comprendre, ouvrir le cadenas
const TEXTE_DRAGON = 'Lilas est un dragon qui garde le coffre aux livres du château. Il n’est pas méchant du tout : il a seulement peur qu’on abîme ses livres. Chaque nuit, il compte ses trésors : trente-deux livres, sept cartes et une plume d’or. Un jour, une plume disparaît. Lilas cherche partout, triste et inquiet. Le lendemain matin, il la retrouve sous son aile : il avait dormi dessus ! Depuis, il range toujours sa plume dans le coffre avant de s’endormir.';
function dragon(body, talk) {
  body.append(h('div', { class: 'pa-lettre' }, h('p', null, TEXTE_DRAGON)), row(btn('🔊 Écouter le texte', () => Voice.speak(TEXTE_DRAGON))));
  qcm(body, talk, [
    { q: 'Que garde le dragon Lilas ?', opts: ['le coffre aux livres', 'la porte du château', 'le jardin de roses'], why: 'C’est écrit dans la première phrase.' },
    { q: 'Pourquoi Lilas garde-t-il ses livres ?', opts: ['Il a peur qu’on les abîme.', 'Il veut les vendre.', 'Il ne sait pas lire.'], why: '« Il a seulement peur qu’on abîme ses livres. »' },
    { q: 'Où était la plume d’or ?', opts: ['sous son aile', 'dans la tour', 'dans le jardin'], why: 'Il avait dormi dessus !' },
    { q: 'Comment se sent Lilas quand la plume disparaît ?', opts: ['triste et inquiet', 'joyeux', 'en colère contre Soumaya'], why: 'Le texte dit « triste et inquiet ».' },
    { q: 'Que fait Lilas maintenant avant de dormir ?', opts: ['Il range sa plume dans le coffre.', 'Il éteint les bougies.', 'Il lit une histoire.'], why: 'C’est la dernière phrase : il a appris de son erreur.' },
  ], () => {
    const z = h('div', { class: 'bb-cadenas' }); body.append(z);
    const inp = h('input', { class: 'es-in', type: 'text', maxlength: 5, 'aria-label': 'Le mot du cadenas', 'data-testid': 'bb-cadenas', autocomplete: 'off' }); const fb = h('p', { class: 'muted' });
    z.append(h('p', { class: 'prompt' }, '🔒 Énigme du cadenas : « J’ai des feuilles mais je ne suis pas un arbre, j’ai un dos mais je ne suis pas une personne. Qui suis-je ? » (5 lettres)'), h('div', { class: 'es-row' }, inp, btn('Ouvrir', () => {
      const v = inp.value.trim().toLowerCase(); if (v === 'livre') { salleGagnee('dragon', z, talk); talk('Clic ! Le cadenas s’ouvre, Lilas te sourit.', false); } else { Sfx.tap(); fb.textContent = 'Indice : on en trouve des milliers dans la bibliothèque…'; }
    }, 'primary', 'bb-ouvrir')), fb);
  });
}

// 3. le théâtre vivant : du récit au dialogue
function theatre(body, talk) {
  body.append(h('p', { class: 'muted' }, 'Au théâtre, les personnages parlent eux-mêmes : on utilise le tiret (—) ou les guillemets (« »), et « je », « tu », « nous »…'));
  qcm(body, talk, shuffle([
    { q: 'Récit : « Hajar demande à Soumaya si elle veut jouer. » En dialogue, cela devient…', opts: ['— Soumaya, veux-tu jouer ? demande Hajar.', '— Hajar demande si elle veut jouer.', 'Soumaya, veut-elle jouer ? demande Hajar'], why: 'Hajar parle directement à Soumaya : « veux-tu », avec un tiret et un point d’interrogation.' },
    { q: 'Récit : « Le dragon dit qu’il a faim. » En dialogue…', opts: ['— J’ai faim ! dit le dragon.', '— Il a faim ! dit le dragon.', 'Le dragon dit — qu’il a faim.'], why: 'Le dragon parle de lui-même : « J’ai faim ».' },
    { q: 'Récit : « Soumaya annonce qu’elles vont reconstruire le royaume. » En dialogue…', opts: ['— Nous allons reconstruire le royaume ! annonce Soumaya.', '— Elles vont reconstruire le royaume ! annonce Soumaya.', '— Vous allez reconstruire le royaume, annonce Soumaya.'], why: 'Soumaya parle pour elle et Hajar : « nous ».' },
    { q: 'Quel signe annonce qu’un personnage va parler ?', opts: ['les deux-points ( : )', 'la virgule ( , )', 'le point final ( . )'], why: 'On écrit : Hajar s’écrie : « Regarde ! »' },
    { q: 'Dans « — Viens vite ! crie Soumaya. », qui parle ?', opts: ['Soumaya', 'le narrateur', 'Hajar'], why: 'Le verbe « crie » indique que c’est Soumaya qui parle.' },
  ]), (ok) => {
    if (ok < 3) { talk('Encore un petit effort : rejoue la scène !', false); body.append(row(btn('🔁 Rejouer', () => { body.replaceChildren(); theatre(body, talk); }, 'primary'))); return; }
    const z = h('div'); body.append(z);
    ecrire(z, talk, { consigne: '🎭 À toi ! Écris une réplique pour Plume le dragon de papier, avec un tiret au début (ex. : — Je vole !).', min: 3, ph: '— …', ok: (txt) => { if (!/^[—–-]/.test(txt)) { talk('Commence par un tiret « — » pour montrer que Plume parle !', false); return; } ajouteHist('Le théâtre vivant', txt + ' dit Plume.'); salleGagnee('theatre', z, talk); talk('Le rideau s’ouvre, le public applaudit !', false); } });
  });
}

// 4. la chambre du temps : passé, présent, futur
function temps(body, talk) {
  const L = shuffle([
    ['Hier, Soumaya ___ un livre de contes.', 'a lu', ['lit', 'lira'], 'passé'], ['Demain, nous ___ au château.', 'irons', ['allons', 'sommes allées'], 'futur'],
    ['Aujourd’hui, Hajar ___ avec Plume.', 'joue', ['jouera', 'a joué'], 'présent'], ['Autrefois, les chevaliers ___ dans ce château.', 'vivaient', ['vivent', 'vivront'], 'passé'],
    ['L’année prochaine, tu ___ en cinquième primaire.', 'seras', ['es', 'étais'], 'futur'], ['En ce moment, le dragon ___ ses livres.', 'compte', ['comptait', 'comptera'], 'présent'],
  ]).slice(0, 5);
  body.append(h('p', { class: 'muted' }, 'Les petits mots « hier », « aujourd’hui », « demain » t’indiquent l’époque : passé, présent ou futur.'));
  qcm(body, talk, L.map(([q, a, f, ep]) => ({ q: '🕰️ ' + q, opts: [a, ...f], why: `C’est le ${ep} : « ${q.replace('___', a)} »` })), (ok) => {
    const z = h('div'); body.append(z);
    if (ok < 3) { talk('Les portes du temps sont encore fermées. Réessaie !', false); z.append(row(btn('🔁 Réessayer', () => { body.replaceChildren(); temps(body, talk); }, 'primary'))); return; }
    z.append(h('p', { class: 'prompt' }, 'Range ces moments de ta vie dans l’ordre du temps :'));
    ordre(z, talk, '⏳ Du plus ancien au plus lointain dans le futur :', [{ k: 0, txt: 'Je suis née en 2017.' }, { k: 1, txt: 'J’ai appris à marcher.' }, { k: 2, txt: 'Je suis en quatrième primaire.' }, { k: 3, txt: 'Je fêterai mes 10 ans.' }, { k: 4, txt: 'Je serai grande.' }], () => { salleGagnee('temps', z, talk); talk('Les trois portes du temps s’illuminent !', false); });
  });
}

// 5. le jardin des synonymes
const SYN = [['Le château est <b>magnifique</b>.', 'splendide', ['minuscule', 'triste']], ['Soumaya est très <b>contente</b>.', 'joyeuse', ['fâchée', 'fatiguée']], ['Le dragon est <b>gigantesque</b>.', 'énorme', ['petit', 'rapide']],
  ['Hajar <b>regarde</b> les étoiles.', 'observe', ['écoute', 'oublie']], ['Le chemin est <b>étroit</b>.', 'serré', ['large', 'long']], ['Plume est <b>malin</b>.', 'rusé', ['naïf', 'lent']], ['Il faut <b>commencer</b> l’histoire.', 'débuter', ['terminer', 'cacher']], ['La nuit est <b>calme</b>.', 'paisible', ['bruyante', 'froide']]];
function jardin(body, talk) {
  const L = shuffle(SYN).slice(0, 6);
  qcm(body, talk, L.map(([p, a, f]) => ({ q: '🌹 Quel mot peut remplacer le mot entre guillemets ? ' + p.replace(/<b>/, '« ').replace(/<\/b>/, ' »'), opts: [a, ...f], why: `« ${a} » veut dire presque la même chose : c’est un synonyme.` })), (ok) => {
    const z = h('div'); body.append(z);
    if (ok < 4) { talk('Quelques roses n’ont pas encore fleuri. Réessaie !', false); z.append(row(btn('🔁 Réessayer', () => { body.replaceChildren(); jardin(body, talk); }, 'primary'))); return; }
    qcm(z, talk, [{ q: '🌿 Trouve l’intrus (le mot qui n’est PAS un synonyme des autres) : content, joyeux, heureux, triste', opts: ['triste', 'joyeux', 'heureux'], why: '« Triste » est un contraire, pas un synonyme.' }], () => { salleGagnee('jardin', z, talk); talk('Toutes les roses fleurissent : le jardin est magnifique… pardon, splendide !', false); });
  });
}

// 6. la salle du trône : rédiger sa propre aventure
const CHOIX = { heros: ['Soumaya, l’exploratrice', 'Hajar et Plume', 'Lilas le dragon', 'une petite fée de papier'], lieu: ['dans la forêt enchantée', 'au sommet de la tour', 'au fond de l’océan', 'sur une île flottante'],
  pb: ['un livre a perdu toutes ses lettres', 'le soleil refuse de se lever', 'la clé du royaume a disparu', 'un orage efface les couleurs'] };
function trone(body, talk) {
  const g = G(); const n = g.salles.filter((s) => s !== 'trone').length;
  if (n < 5) { body.append(h('p', { class: 'prompt' }, `🔒 Le trône est encore fermé : réussis d’abord 5 salles du château (${n} / 5).`)); talk('Le trône attend une autrice… Termine d’abord cinq salles !', false); return; }
  const sel = (k, lab) => { const s = h('select', { class: 'es-in', 'data-testid': 'bb-sel-' + k, 'aria-label': lab }, ...CHOIX[k].map((o) => h('option', { value: o }, o))); return [h('label', { class: 'bb-lab' }, lab, s), s]; };
  const [l1, s1] = sel('heros', 'Mon héros : '), [l2, s2] = sel('lieu', 'Où ? '), [l3, s3] = sel('pb', 'Le problème : ');
  body.append(h('p', { class: 'muted' }, 'Une aventure a un début (qui ? où ?), un problème, puis une solution.'), l1, l2, l3);
  const z = h('div'); body.append(z);
  ecrire(z, talk, { consigne: '✍️ Écris la solution : comment le héros résout-il le problème ? (au moins 8 mots)', min: 8, ok: (txt) => {
    const histoire = `Il était une fois ${s1.value} ${s2.value}. Un jour, ${s3.value}. ${txt}`;
    ajouteHist('Mon aventure', histoire);
    z.replaceChildren(h('div', { class: 'pa-lettre bb-livre' }, h('h3', null, '📖 Mon aventure'), h('p', null, histoire)));
    salleGagnee('trone', z, talk);
    film(z, 'bib_couronne.webm', { auto: true, subs: [[0.5, 5, 'Une voix mystérieuse', 'Le royaume est reconstruit. Tu es désormais la Reine des histoires.'], [5.5, 9, 'Soumaya', 'Je suis l’autrice de mon propre univers !']] });
  } });
}

// la phrase magique (cour du château) : chaque phrase bien construite transforme le paysage
const MAGIE = [[/jardin|rose|fleur/i, '🌹🌷🌸', 'bib_jardin.webm'], [/étoile|lune|nuit/i, '⭐🌙✨', ''], [/dragon/i, '🐉💜', ''], [/papillon/i, '🦋🦋🦋', ''], [/arc-en-ciel|arc en ciel|couleur/i, '🌈', ''], [/neige|flocon/i, '❄️☃️', ''], [/fontaine|cascade|eau/i, '⛲💧', ''], [/chat|minou/i, '🐈🐾', '']];
function phraseMagique(body, talk) {
  const g = G();
  body.append(banner('cour.webp', 'La cour du château'), h('p', { class: 'muted' }, 'Ta plume a un pouvoir : chaque phrase bien construite (majuscule, verbe, point) transforme le paysage. Essaie avec un jardin, des étoiles, une fontaine, des papillons, un arc-en-ciel…'));
  const z = h('div'); body.append(z); const scene = h('div', { class: 'bb-magie' }); body.append(scene);
  ecrire(z, talk, { consigne: '🪄 Écris une phrase magique : « Un magnifique jardin de roses apparaît devant le château. »', min: 4, ok: (txt) => {
    const m = MAGIE.find(([re]) => re.test(txt)); ajouteHist('Phrase magique', txt);
    scene.replaceChildren(h('p', { class: 'bb-effet' }, m ? m[1] : '✨📜✨'), h('p', { class: 'prompt' }, '« ' + txt + ' »'));
    burst(scene); Sfx.win();
    if (m && m[2]) film(scene, m[2], { auto: true });
    if (!g.salles.includes('magie')) reussi('bb-magie', scene);
    talk(m ? 'Ta phrase prend vie devant le château !' : 'Ta phrase scintille… Essaie aussi avec un jardin ou des étoiles !', false);
  } });
}

// ---------- l'atelier secret des deux sœurs ----------
function plume(body, talk) {
  const g = G();
  film(body, 'bib_plume.webm', { auto: true, subs: [[0.5, 3, 'Soumaya', 'J’ai dessiné un petit dragon…'], [4, 6.5, 'Hajar', 'Je souffle dessus ! Ffffou !'], [8.5, 11.5, 'Soumaya', 'Il ouvre les yeux ! Bonjour, Plume !']], onEnd: () => { g.plume = 1; save(); } });
  body.append(h('div', { class: 'bb-plume' }, h('img', { src: A('plume.webp'), alt: 'Plume, le dragon de papier' }), h('div', null,
    h('p', { class: 'prompt' }, '🐉 Plume est votre compagnon secret.'),
    h('p', null, 'Il transporte vos messages, retrouve les livres perdus, révèle les écritures invisibles… et se cache dans ton plumier !'))));
  const z = h('div'); body.append(z);
  z.append(h('p', { class: 'prompt' }, '📜 Plume a rapporté une lettre écrite à l’encre invisible. Touche les mots pour les révéler, puis corrige les erreurs !'));
  const ms = ['Chère', 'Soumaya,', 'demain', 'nous', 'irons', 'au', 'château.'];
  const enc = h('p', { class: 'bb-encre' }, ...ms.map((m) => h('span', { class: 'bb-inv', onclick: (e) => { e.currentTarget.classList.add('vu'); Sfx.tap(); } }, m + ' ')));
  z.append(enc);
  qcm(z, talk, [
    { q: 'Plume a aussi retrouvé un livre perdu. Comment écrit-on : « Les dragons ___ des ailes en papier. » ?', opts: ['ont', 'on', 'onts'], why: 'On peut dire « avaient » : c’est le verbe avoir, « ont ».' },
    { q: '« Soumaya ___ Hajar écrivent une histoire. »', opts: ['et', 'est', 'ai'], why: 'On peut dire « et puis » : c’est « et ».' },
    { q: '« Plume ___ caché dans le plumier. »', opts: ['est', 'et', 'ai'], why: 'On peut dire « était » : c’est le verbe être, « est ».' },
  ], (ok) => { if (ok >= 2) reussi('bb-plume', z); talk('Plume fait un looping de joie !', false); });
}
const COULEURS = [['#7b2d8e', 'Violet royal'], ['#1f4e8c', 'Bleu nuit'], ['#b8336a', 'Rose framboise'], ['#2e7d4f', 'Vert forêt'], ['#c58b1b', 'Or']];
const EMBLEMES = ['🐉', '🏰', '🌹', '⭐', '🐈', '🪶', '🌙', '🦋'];
function machine(body, talk) {
  const g = G(); const c = g.couv || { t: 'Les aventures de Soumaya', a: 'Soumaya', col: COULEURS[0][0], e: '🐉' };
  const prev = h('div', { class: 'bb-couv', 'data-testid': 'bb-couv' });
  const maj = () => { prev.style.background = `linear-gradient(135deg,${c.col},#1b0f24)`; prev.replaceChildren(h('div', { class: 'bb-couv-e' }, c.e), h('div', { class: 'bb-couv-t' }, c.t), h('div', { class: 'bb-couv-a' }, 'par ' + c.a)); };
  const ti = h('input', { class: 'es-in', type: 'text', value: c.t, maxlength: 40, 'aria-label': 'Titre du livre', 'data-testid': 'bb-titre' }); ti.oninput = () => { c.t = ti.value; maj(); };
  const au = h('input', { class: 'es-in', type: 'text', value: c.a, maxlength: 30, 'aria-label': 'Autrice' }); au.oninput = () => { c.a = au.value; maj(); };
  body.append(h('p', { class: 'muted' }, 'La machine à fabriquer des couvertures : choisis le titre, la couleur et l’emblème de ton livre. Un bon titre commence par une majuscule !'),
    h('div', { class: 'bb-couv-wrap' }, prev, h('div', { class: 'bb-couv-ctl' }, h('label', { class: 'bb-lab' }, 'Titre : ', ti), h('label', { class: 'bb-lab' }, 'Autrice : ', au),
      row(...COULEURS.map(([col, n]) => h('button', { class: 'bb-pastille', type: 'button', title: n, 'aria-label': n, style: `background:${col}`, onclick: () => { c.col = col; maj(); } }))),
      row(...EMBLEMES.map((e) => btn(e, () => { c.e = e; maj(); }, 'small'))))),
    row(btn('🖨️ Fabriquer la couverture', () => { if (!/^[A-ZÀÂÇÉÈÊÎÔÛ]/.test(c.t.trim())) { talk('Le titre doit commencer par une majuscule !', false); return; } g.couv = c; save(); burst(prev); Sfx.win(); reussi('bb-couv', body); talk('Clac, clac ! La machine imprime ta couverture : « ' + c.t + ' ».', false); }, 'primary', 'bb-fabriquer')));
  maj();
}
function imprimeLivre(g, c) {
  const esc = (t) => String(t || '').replace(/[&<>]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x]));
  const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><title>${esc(c.t)}</title><style>body{font-family:Georgia,serif;color:#3b2a12;max-width:720px;margin:24px auto;padding:0 16px}.couv{text-align:center;padding:60px 20px;border:4px double #b8862b;border-radius:12px;margin-bottom:30px}.couv .e{font-size:80px}.couv h1{font-size:34px;margin:10px 0}h2{color:#7b2d8e;border-bottom:2px solid #e8d49a;page-break-before:auto}p{font-size:18px;line-height:1.6}</style>
<div class="couv"><div class="e">${c.e}</div><h1>${esc(c.t)}</h1><p><i>par ${esc(c.a)}</i></p></div>${g.hist.map((x, i) => `<h2>Chapitre ${i + 1} — ${esc(x.t)}</h2><p>${esc(x.x)}</p>`).join('')}<p style="text-align:center"><small>Relié le ${new Date().toLocaleDateString('fr-BE')} dans l’atelier secret</small></p><script>setTimeout(()=>print(),400)</script></html>`;
  const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); } else UI.toast('Autorise les fenêtres pour imprimer ton livre.');
}
function presse(body, talk) {
  const g = G(); const c = g.couv || { t: 'Mes histoires', a: 'Soumaya', col: '#7b2d8e', e: '📖' };
  if (!g.hist.length) { body.append(h('p', { class: 'prompt' }, '📚 La presse à reliure attend tes histoires : écris dans les salles du château ou avec la phrase magique, puis reviens relier ton livre !')); talk('Il n’y a encore aucune histoire à relier.', false); return; }
  body.append(h('div', { class: 'bb-relie', 'data-testid': 'bb-relie' }, h('div', { class: 'bb-couv petit', style: `background:linear-gradient(135deg,${c.col},#1b0f24)` }, h('div', { class: 'bb-couv-e' }, c.e), h('div', { class: 'bb-couv-t' }, c.t), h('div', { class: 'bb-couv-a' }, 'par ' + c.a)),
    ...g.hist.map((x, i) => h('div', { class: 'pa-lettre' }, h('b', null, `Chapitre ${i + 1} — ${x.t}`), h('p', null, x.x)))),
    row(btn('🖨️ Imprimer mon livre', () => imprimeLivre(g, c), 'primary'), btn('🗑️ Retirer la dernière histoire', () => { g.hist.pop(); save(); body.replaceChildren(); presse(body, talk); })));
  talk(`Ton livre contient ${g.hist.length} histoire${g.hist.length > 1 ? 's' : ''} !`, false);
}
const CADRES = [['papa_hajar_zakaria.jpg', 'Papa, Hajar et Zakaria'], ['papa_zakaria_medecins.jpg', 'Papa et Zakaria, deux docteurs'], ['papa_soiree.jpg', 'Papa']];
function cadres(body, talk) {
  body.append(h('div', { class: 'bb-cadres' }, ...CADRES.map(([f, t]) => h('figure', { class: 'bb-cadre' }, h('img', { src: PH(f), alt: t }), h('figcaption', null, t)))));
  talk('Les cadres de l’atelier : ma famille veille sur nous.', false);
}

// ---------- le Woordenwoud : la bibliothèque devient forêt flamande ----------
const NL_TEKST = 'Op een zonnige ochtend wandelt Konijn Kato door het bos. Hij zoekt zijn rode sjaal. „Heb jij mijn sjaal gezien?” vraagt hij aan Egel Eppo. „Nee,” zegt Eppo, „maar ik heb iets roods in de grote eik gezien.” Samen lopen ze naar de eik. Daar zit Odiel, de uil. Zij heeft de sjaal in haar nest gevonden. „Hij was nat van de regen,” zegt Odiel. „Ik heb hem laten drogen.” Kato is heel blij. „Dank je wel, Odiel!” Hij doet zijn sjaal om en ze drinken samen warme chocolademelk.';
const NL = {
  odiel: ['🦉', 'Odiel, de uil', 'uil.webp', 'Begrijpend lezen — compréhension à la lecture'],
  eppo: ['🦔', 'Eppo, de egel', 'egel.webp', 'Moeilijke woorden — vocabulaire'],
  kato: ['🐰', 'Kato, het konijn', 'konijn.webp', 'Volgorde — la chronologie du récit'],
};
function nlGagne(k, host) { const g = G(); if (!g.nl.includes(k)) { g.nl.push(k); save(); } reussi('bb-nl-' + k, host); }
function odiel(body, talk) {
  body.append(h('div', { class: 'bb-perso' }, h('img', { src: A('uil.webp'), alt: 'Odiel, de uil' }), h('div', null, h('p', { class: 'prompt' }, '🦉 „Goeiemorgen, Soumaya! Welkom in het Woordenwoud. Luister goed naar mijn verhaal.”'), row(btn('🔊 Odiel', () => ecoute('nl_odiel.mp3'), 'small')))),
    h('div', { class: 'pa-lettre', lang: 'nl' }, h('p', null, NL_TEKST)), row(btn('🔊 Luister naar het verhaal', () => ecoute('nl_verhaal.mp3'), 'primary', 'bb-nl-luister')));
  qcm(body, talk, [
    { q: 'Wat zoekt Kato?', opts: ['zijn rode sjaal', 'zijn muts', 'een wortel'], why: '« Hij zoekt zijn rode sjaal » : il cherche son écharpe rouge.' },
    { q: 'Wie heeft iets roods gezien in de eik?', opts: ['Eppo, de egel', 'Odiel, de uil', 'Kato'], why: 'C’est Eppo qui l’a vu dans le grand chêne (de eik).' },
    { q: 'Waar was de sjaal?', opts: ['in het nest van Odiel', 'onder een steen', 'in de rivier'], why: '« in haar nest » : dans son nid.' },
    { q: 'Waarom heeft Odiel de sjaal laten drogen?', opts: ['Hij was nat van de regen.', 'Hij was vuil.', 'Hij was te groot.'], why: 'Information implicite : elle l’a séchée parce qu’il était mouillé par la pluie.' },
    { q: 'Hoe voelt Kato zich op het einde?', opts: ['heel blij', 'boos', 'moe'], why: '« Kato is heel blij » : très content.' },
  ], (ok) => { if (ok >= 4) { nlGagne('odiel', body); ecoute('nl_bravo.mp3'); talk('Goed gedaan ! Odiel est fière de toi.', false); } else talk('Relis le texte et réessaie : Odiel croit en toi !', false); });
}
const WOORDEN = [['de eik', 'le chêne', ['le lapin', 'la rivière']], ['de sjaal', 'l’écharpe', ['la chaussure', 'le chapeau']], ['het nest', 'le nid', ['la branche', 'le terrier']], ['de regen', 'la pluie', ['le soleil', 'le vent']],
  ['drogen', 'sécher', ['laver', 'chercher']], ['zoeken', 'chercher', ['trouver', 'manger']], ['gevonden', 'trouvé', ['perdu', 'acheté']], ['samen', 'ensemble', ['seul', 'demain']]];
function eppo(body, talk) {
  body.append(h('div', { class: 'bb-perso' }, h('img', { src: A('egel.webp'), alt: 'Eppo, de egel' }), h('div', null, h('p', { class: 'prompt' }, '🦔 „Hallo! Ik ben Eppo. Help je mij de moeilijke woorden te vinden?”'), row(btn('🔊 Eppo', () => ecoute('nl_eppo.mp3'), 'small')))));
  qcm(body, talk, shuffle(WOORDEN).slice(0, 6).map(([nl, fr, f]) => ({ q: `🦔 Que veut dire « ${nl} » ?`, opts: [fr, ...f], why: `« ${nl} » = « ${fr} ».` })), (ok) => { if (ok >= 4) { nlGagne('eppo', body); talk('Eppo a rempli sa sacoche de mots !', false); } else talk('Encore un essai avec Eppo !', false); });
}
function kato(body, talk) {
  body.append(h('div', { class: 'bb-perso' }, h('img', { src: A('konijn.webp'), alt: 'Kato, het konijn' }), h('div', null, h('p', { class: 'prompt' }, '🐰 „Dag Soumaya! Ik ben Kato. Zet jij het verhaal in de juiste volgorde?”'), row(btn('🔊 Kato', () => ecoute('nl_kato.mp3'), 'small')))));
  const z = h('div'); body.append(z);
  ordre(z, talk, 'Touche les phrases dans l’ordre de l’histoire :', [{ k: 0, txt: 'Kato zoekt zijn rode sjaal.' }, { k: 1, txt: 'Eppo heeft iets roods in de eik gezien.' }, { k: 2, txt: 'Ze lopen samen naar de eik.' }, { k: 3, txt: 'Odiel heeft de sjaal laten drogen.' }, { k: 4, txt: 'Ze drinken warme chocolademelk.' }], (err) => { nlGagne('kato', z); talk(err ? 'Bravo ! L’histoire est remise dans l’ordre.' : 'Parfait du premier coup !', false); });
}

// ---------- les 12 cachettes de la bibliothèque ----------
const CACHES = {
  echelle: ['🪜', 'Le passage derrière les livres', 'passage.webp'], rouge: ['📕', 'Le bouton mécanique du livre rouge', 'bouton.webp'], lys: ['⚜️', 'Le coffre souterrain', 'souterrain.webp'],
  plumes: ['🪶', 'La plume qui donne vie aux dessins', 'plumes.webp'], coussin: ['🛋️', 'Le journal intime', 'journal.webp'], globe: ['🌍', 'La bibliothèque des langues', 'langues.webp'],
  bougies: ['🕯️', 'La carte fluorescente', 'carte.webp'], rampe: ['🌀', 'Le toboggan secret', 'toboggan.webp'], vitrail: ['🪟', 'Le pont des pages volantes', 'pont.webp'],
  coffre: ['🧳', 'Les fournitures légendaires', 'fournitures.webp'], lierre: ['🌿', 'La petite porte du chat', 'porte_chat.webp'], rayon: ['📚', 'Le dernier rayon', 'rayon.webp'],
};
const cle = (k, host, talk) => { const g = G(); if (!g.cles.includes(k)) { g.cles.push(k); save(); } host.append(h('p', { class: 'prompt bb-cle' }, `🗝️ Tu as trouvé une clé ! (${g.cles.length} / 3) — elle ouvre le coffre en bois.`)); talk('Une clé dorée ! Il en faut trois pour le coffre en bois.', false); };
const ACT = {
  echelle: (z, talk) => { z.append(h('p', null, 'Tu as poussé l’échelle jusqu’au dernier rayon : une étagère pivote et révèle un passage vers l’horloge !')); z.append(row(btn('⏱️ Monter jusqu’à l’atelier secret', () => go('atelier2'), 'primary', 'bb-vers-atelier'))); talk('Un passage secret vers l’horloge !', false); },
  rouge: (z, talk) => { z.append(h('p', null, 'Le livre rouge, tiré à moitié, déclenche un mécanisme : clic, clac… un petit tiroir s’ouvre.')); cle('rouge', z, talk); },
  lys: (z, talk) => { z.append(h('p', null, 'La fleur de lys du pupitre a pivoté : une trappe s’ouvre sur un coffre rempli de parchemins. Pour l’ouvrir, range les mots dans l’ordre alphabétique !'));
    ordre(z, talk, 'Du premier au dernier dans le dictionnaire :', shuffle(['bougie', 'château', 'dragon', 'étoile', 'plume']).sort().map((t, k) => ({ k, txt: t })), () => cle('lys', z, talk)); },
  plumes: (z, talk) => { const g = G(); if (g.plumes.length < 3) { z.append(h('p', { class: 'prompt' }, `🪶 Tu as réuni ${g.plumes.length} plume${g.plumes.length > 1 ? 's' : ''} sur 3. Cherche les autres dans la bibliothèque !`)); talk('Il me manque encore des plumes…', false); return; }
    z.append(h('p', null, 'Les trois plumes se fondent en une plume arc-en-ciel : ce que tu écris prend vie !'), row(btn('🪄 Écrire une phrase magique', () => openP('bibe-magie'), 'primary'))); talk('Une plume qui donne vie aux dessins !', false); },
  coussin: (z, talk) => { let txt = ''; try { txt = localStorage.getItem('bibe-journal') || ''; } catch (e) { /* */ }
    const ta = h('textarea', { class: 'fm-ta', rows: 5, placeholder: 'Cher journal, aujourd’hui…', 'data-testid': 'bb-journal' }); ta.value = txt;
    z.append(h('p', { class: 'muted' }, 'Ton journal intime : ce que tu écris ici reste sur cet appareil, rien que pour toi.'), ta, row(btn('💾 Ranger mon journal sous le coussin', () => { try { localStorage.setItem('bibe-journal', ta.value); } catch (e) { /* */ } Sfx.win(); talk('Ton journal est bien caché.', false); }, 'primary')));
  },
  globe: (z, talk) => qcm(z, talk, [{ q: 'Comment dit-on « bonjour » en néerlandais ?', opts: ['goeiedag', 'hello', 'hola'], why: 'En Flandre, on dit « goeiedag » ou « hallo ».' }, { q: 'Comment dit-on « merci » en anglais ?', opts: ['thank you', 'dank je', 'gracias'], why: '« Thank you » !' }, { q: '« Gracias » est un mot…', opts: ['espagnol', 'néerlandais', 'anglais'], why: 'C’est « merci » en espagnol.' }, { q: 'Comment dit-on « livre » en néerlandais ?', opts: ['het boek', 'de appel', 'the book'], why: '« Het boek » !' }], (ok) => ok >= 3 && reussi('bb-globe', z)),
  bougies: (z, talk) => { const N = [3, 1, 5, 2, 4]; let i = 1; const aff = h('p', { class: 'prompt' }, 'Éteins les bougies dans l’ordre, de la plus petite (1) à la plus grande (5).');
    const zz = h('div', { class: 'actions wrap' }, ...N.map((n) => h('button', { class: 'bb-bougie', type: 'button', style: `--h:${30 + n * 12}px`, 'aria-label': 'bougie ' + n, onclick: (e) => { if (n === i) { e.currentTarget.classList.add('off'); Sfx.tap(); i++; if (i > 5) { z.append(h('img', { class: 'pa-banner', src: A('carte.webp'), alt: 'La carte fluorescente' }), carteCaches()); reussi('bb-bougies', z); talk('Dans le noir, une carte fluorescente apparaît !', false); } } else { Sfx.tap(); talk('Oups, ce n’est pas la bonne bougie !', false); } } }, h('i'), h('b', null, n))));
    z.append(aff, zz); },
  rampe: (z, talk) => { film(z, 'bib_toboggan.webm', { auto: true }); talk('Wiiiii ! L’escalier devient un toboggan !', false); },
  vitrail: (z, talk) => { z.append(h('p', null, 'Tu touches le château du vitrail : il s’ouvre, et les pages forment un pont dans les nuages.'), row(btn('🏰 Traverser le pont des pages', () => go('chateau'), 'primary', 'bb-vers-chateau'))); talk('Le pont des pages volantes !', false); },
  coffre: (z, talk) => { const g = G(); if (g.cles.length < 3) { z.append(h('p', { class: 'prompt' }, `🔒 Le coffre a trois serrures. Clés trouvées : ${g.cles.length} / 3.`), h('p', { class: 'muted' }, 'Indices : un livre rouge, une fleur de lys, une petite porte cachée dans le lierre…')); talk('Il me faut trois clés…', false); return; }
    const e = ES(); const leg = ['🖋️ le stylo-plume en or', '🌈 les surligneurs pastel', '💎 la règle de cristal']; leg.forEach((x) => { if (!e.fourn.includes(x)) e.fourn.push(x); }); save();
    z.append(h('p', { class: 'prompt' }, 'Le coffre s’ouvre ! Tu reçois des fournitures légendaires :'), h('ul', null, ...leg.map((x) => h('li', null, x)))); reussi('bb-coffre', z); talk('Des fournitures légendaires !', false); },
  lierre: (z, talk) => { z.append(h('p', null, 'Derrière le lierre, une toute petite porte, juste à la taille d’un chat. Ton petit chat en sort fièrement… avec une clé dans la gueule !')); cle('lierre', z, talk); },
  rayon: (z, talk) => ordre(z, talk, '📚 Range les livres du dernier rayon par ordre alphabétique des auteurs :', shuffle(['Andersen', 'Grimm', 'La Fontaine', 'Perrault', 'Verne']).sort().map((t, k) => ({ k, txt: t })), () => { z.append(h('p', { class: 'prompt' }, 'Le rayon recule : un escalier monte vers l’atelier des deux sœurs !'), row(btn('⏱️ Monter à l’atelier', () => go('atelier2'), 'primary'))); reussi('bb-rayon', z); talk('Un escalier secret !', false); }),
};
function carteCaches() { const g = G(); return h('div', { class: 'md-carnet' }, ...Object.entries(CACHES).map(([k, [ic, t]]) => h('div', { class: 'md-page' + (g.cache.includes(k) ? ' on' : '') }, h('div', { class: 'md-q' }, g.cache.includes(k) ? ic : '❔'), h('small', null, g.cache.includes(k) ? t : 'à découvrir')))); }
function cachette(k) {
  const [ic, t, img] = CACHES[k]; decouvre(k);
  panneau(ic + ' ' + t, [[k, ic + ' ' + t, (body, talk) => { body.append(banner(img, t)); const z = h('div'); body.append(z); ACT[k](z, talk); }]], { sous: `Une cachette de la bibliothèque (${G().cache.length} / 12)`, cls: 'pa-panel md-panel' });
}
export function plumeTrouvee(n) { const g = G(); if (!g.plumes.includes(n)) { g.plumes.push(n); save(); } UI.toast(`🪶 Plume ${g.plumes.length} / 3 trouvée !`); if (g.plumes.length >= 3) setTimeout(() => cachette('plumes'), 600); }

// ---------- « Soumaya, l'histoire de ma vie » ----------
const NAISSANCE = new Date(2017, 8, 8);
const DIX_ANS = new Date(2027, 8, 8);
const CHAPITRES = [
  ['👶', 'Ma naissance', 'Je suis née le 8 septembre 2017. Papa dit que ce jour-là, il est devenu le papa le plus heureux du monde.', [['p', 'vie/n01.jpg', 'Toute petite (décembre 2017)'], ['p', 'vie/n02.jpg', 'Dans mon beau caftan'], ['p', 'vie/n03.jpg', 'Mon petit bonnet'], ['p', 'vie/n04.jpg', 'Ma marinière'], ['p', 'vie/n10.jpg', 'Mon pull rouge']]],
  ['🧸', 'Mes premières aventures', '2019 : je découvre le monde ! Un petit pain, le piano, la danse, le jardin, l’eau… et mon premier puzzle.', [['p', 'vie/p19.jpg', 'Le petit pain (mars 2019)'], ['p', 'vie/p02.jpg', 'Au jardin (avril 2019)'], ['p', 'vie/p04.jpg', 'Le tuyau d’arrosage'], ['p', 'vie/p01.jpg', 'Dans le carton'], ['p', 'vie/p13.jpg', 'Le bol jaune'], ['p', 'vie/p08.jpg', 'Le puzzle (pull jaune)'], ['p', 'vie/n05.jpg', 'Au bord de la piscine'], ['p', 'vie/n06.jpg', 'Prête à plonger !'], ['p', 'vie/n07.jpg', 'Papa me tient la main'], ['v', 'vie_tapis.webm', 'Sur le tapis de prière (août 2019)'], ['v', 'vie_puzzle.webm', 'Mon premier puzzle (août 2019)'], ['v', 'vie_cuisine.webm', 'Dans la cuisine (mars 2019)'], ['v', 'vie_piano.webm', 'Au piano (avril 2019)'], ['v', 'vie_danse.webm', 'Je danse ! (mai 2019)'], ['p', 'vie/2019_pois.jpg', 'Mon pull à pois (2019)'], ['p', 'vie/2019_marin.jpg', 'Ma marinière (août 2019)'], ['p', 'vie/2019_caftan.jpg', 'En caftan pour la fête (août 2019)'], ['v', 'vie_jardin.webm', 'La fête au jardin (août 2019)']]],
  ['🌱', 'Mes 2 ans', 'Je roule sur ma draisienne comme une championne, je me promène, je joue, je colorie…', [['p', 'vie/2ans_crocodiles.jpg', 'Le jour de mes 2 ans, chez les crocodiles (8 septembre 2019)'], ['p', 'vie/2ans_glace.jpg', 'Une grande glace pour mes 2 ans'], ['p', 'vie/2ans_gateau.jpg', 'La fête de mes 2 ans : je souffle les bougies !'], ['p', 'vie/2019_draisienne.jpg', 'Sur ma draisienne (septembre 2019)'], ['p', 'vie/2019_palmier.jpg', 'Sous les palmiers'], ['p', 'vie/2019_place.jpg', 'En balade sur la grande place'], ['p', 'vie/2019_chaise.jpg', 'Sur ma petite chaise (octobre 2019)'], ['p', 'vie/2019_robe.jpg', 'Ma robe à carreaux (octobre 2019)'], ['p', 'vie/2019_polaroid.jpg', 'Mon sourire du 21 octobre 2019'], ['p', 'vie/2019_frites.jpg', 'Frites et œuf dur (novembre 2019)'], ['p', 'vie/2019_paillettes.jpg', 'Plein d’étoiles (novembre 2019)'], ['p', 'vie/2019_sapin.jpg', 'Devant le grand sapin (décembre 2019)'], ['p', 'vie/p09.jpg', 'En promenade (janvier 2020)'], ['p', 'vie/p03.jpg', 'Les lunettes rouges'], ['p', 'vie/p10.jpg', 'Le petit canard'], ['p', 'vie/p11.jpg', 'Je me brosse les dents'], ['p', 'vie/p20.jpg', 'La grosse bouteille'], ['p', 'vie/p05.jpg', 'Le trampoline'], ['p', 'vie/p06.jpg', 'Au salon'], ['p', 'vie/p23.jpg', 'Je colorie'], ['p', 'vie/p24.jpg', 'Je colorie encore']]],
  ['❄️', 'Bientôt 3 ans', 'Hiver et printemps 2020 : mon caftan, mes lunettes, mon casque… et le grand éléphant !', [['p', 'vie/2020_elephant.jpg', 'Le grand éléphant (janvier 2020)'], ['p', 'vie/2020_caftan.jpg', 'Mon joli caftan (janvier 2020)'], ['p', 'vie/2020_gilet.jpg', 'Ma robe rose (février 2020)'], ['p', 'vie/2020_lunettes.jpg', 'Mes lunettes rouges (février 2020)'], ['p', 'vie/2020_casque.jpg', 'Casque et genouillères ! (février 2020)'], ['p', 'vie/2020_fiere.jpg', 'Toute fière (février 2020)'], ['p', 'vie/2020_jean.jpg', 'Ma robe en jean (mars 2020)'], ['p', 'vie/2020_pouce.jpg', 'Pouce levé ! (mars 2020)']]],
  ['👭', 'Avec Hajar et Zakaria', 'Quand Hajar est arrivée, j’ai eu une petite sœur à protéger. Puis Zakaria nous a rejointes !', [['p', 'vie/p25.jpg', 'Avec Papa et bébé Hajar (octobre 2019)'], ['p', 'vie/p31.jpg', 'Avec ma petite sœur Hajar'], ['p', 'vie/p32.jpg', 'Hajar et moi, sages comme des images'], ['p', 'vie/2020_selfie1.jpg', 'Avec Papa et Hajar (janvier 2020)'], ['p', 'vie/2020_selfie2.jpg', 'Un gros câlin à trois'], ['p', 'vie/hajar_automne.jpg', 'Promenade d’automne avec bébé Hajar (novembre 2019)'], ['p', 'vie/hajar_sorciere.jpg', 'Hajar, la petite sorcière (janvier 2020)'], ['p', 'vie/hajar_petitspapas.jpg', 'Avec Hajar… et plein de petits Papas ! (avril 2020)'], ['p', 'vie/ski_hajar.jpg', 'Au ski avec Hajar'], ['p', 'vie/trois_2024.jpg', 'Nous trois (mai 2024)'], ['p', 'vie/hajar_foot.jpg', 'Foot au jardin avec Hajar (mai 2024)'], ['p', 'vie/zak_dos.jpg', 'Zakaria sur mon dos (juin 2024)'], ['p', 'vie/zak_velo.jpg', 'J’aide Zakaria à faire du vélo (juin 2024)'], ['p', 'vie/p29.jpg', 'Février 2026']]],
  ['🧔', 'Avec Papa', 'La pâte à modeler, les livres, les câlins, les grimaces… et les visites à Grand-père.', [['p', 'vie/p15.jpg', 'Pâte à modeler avec Papa'], ['p', 'vie/p28.jpg', 'Papa me lit un livre'], ['p', 'vie/p26.jpg', 'Avec Papa'], ['p', 'vie/p27.jpg', 'Avec Papa et Grand-père'], ['p', 'vie/n08.jpg', 'À la piscine avec Papa'], ['p', 'vie/n09.jpg', 'Je nage avec Papa !'], ['p', 'vie/n11.jpg', 'Dans les bras de Grand-père'], ['p', 'vie/papa_soumaya.jpg', 'Papa et moi (pull jaune)'], ['p', 'vie/papa_docteur.jpg', 'Avec Papa le docteur, tous les deux masqués'], ['p', 'vie/papa_lunettes.jpg', 'Dans les bras de Papa, avec mes lunettes de star'], ['v', 'vie_harmonica.webm', 'L’harmonica avec Papa (juillet 2019)', 1], ['p', 'vie/2ans_pinata.jpg', 'Avec Papa et la piñata licorne (septembre 2019)'], ['p', 'vie/papa_clown.jpg', 'Papa fait le clown (mars 2020)'], ['p', 'vie/papa_bascule.jpg', 'Les animaux à bascule avec Papa (mars 2020)'], ['p', 'vie/grandpere_hajar.jpg', 'Grand-père et bébé Hajar'], ['p', 'vie/grandpere_2.jpg', 'Avec Grand-père et bébé Hajar'], ['p', 'vie/aid_2024.jpg', 'L’Aïd avec Papa, Hajar et Zakaria (juin 2024)'], ['p', 'vie/papa_hajar_2024.jpg', 'Selfie avec Papa et Hajar (août 2024)']]],
  ['🎠', 'Je grandis', 'Le manège, la voiture, la gym… et mon plus beau sourire !', [['p', 'vie/p22.jpg', 'Le manège (juillet 2024)'], ['p', 'vie/p21.jpg', 'Le manège'], ['p', 'vie/p07.jpg', 'Dans la voiture'], ['p', 'vie/p12.jpg', 'Lecture en voiture'], ['p', 'vie/p14.jpg', 'Au cours de gym'], ['p', 'vie/2024_ete.jpg', 'En été (juin 2024)'], ['p', 'vie/2024_voiture.jpg', 'Ma voiture rose (juin 2024)'], ['v', 'vie_dessins.webm', 'Je montre mes dessins (juin 2024)', 1], ['p', 'vie/2024_construit.jpg', 'Je construis (juillet 2024)'], ['p', 'vie/2024_dents.jpg', 'Mes dents de lait tombent ! (juillet 2024)'], ['p', 'vie/2024_coeur.jpg', 'Un cœur pour Papa (août 2024)'], ['p', 'vie/2024_meow.jpg', 'Miaou ! (août 2024)'], ['p', 'vie/p30.jpg', 'Mon portrait (février 2026)']]],
  ['🏖️', 'Mes vacances de 2024', 'Le manège au bord de la mer, Marrakech, les gilets de sauvetage, les gaufres, le cinéma… et le vent dans les cheveux !', [['p', 'vie/papa_gilets_2024.jpg', 'Les gilets de sauvetage avec Papa (août 2024)'], ['p', 'vie/papa_vent_2024.jpg', 'Du vent plein les cheveux avec Papa (août 2024)'], ['p', 'vie/trois_ete2024.jpg', 'Nous trois au bord de la mer (août 2024)'], ['p', 'vie/carrousel_2024.jpg', 'Le carrousel (août 2024)'], ['p', 'vie/petitdej_2024.jpg', 'Le petit-déjeuner des vacances (août 2024)'], ['p', 'vie/zak_manege.jpg', 'Zakaria au volant (août 2024)'], ['p', 'vie/glace_2024.jpg', 'Glace bleue et gaufre ! (septembre 2024)'], ['p', 'vie/cinema_2024.jpg', 'Au cinéma (septembre 2024)'], ['p', 'vie/fete_oct2024.jpg', 'Toutes belles pour la fête (octobre 2024)'], ['p', 'vie/resto_marrakech.jpg', 'Dîner à Marrakech avec Papa (octobre 2024)'], ['p', 'vie/papa_marrakech1.jpg', 'Papa et moi à Marrakech'], ['p', 'vie/papa_marrakech2.jpg', 'Un grand sourire avec Papa'], ['p', 'vie/papa_jemaa.jpg', 'Sur la place Jemaa el-Fna avec Papa']]],
  ['🌟', 'Mes aventures de 2025', 'Le Nouvel An, le ski avec Papa, la fête foraine, la piscine… et un bras de fer avec Hajar !', [['p', 'vie/trois_2025.jpg', 'Nous trois pour le Nouvel An (janvier 2025)'], ['p', 'vie/ski_papa_2025.jpg', 'Au ski avec Papa et Hajar (février 2025)'], ['p', 'vie/maquillage_2025.jpg', 'Maquillée en petit faon (mai 2025)'], ['v', 'vie_bras_de_fer.webm', 'Bras de fer avec Hajar (juin 2025)', 1], ['p', 'vie/piscine_toise_2025.jpg', 'Assez grande pour la piscine ! (juillet 2025)'], ['p', 'vie/barbe_papa_2025.jpg', 'Barbe à papa à la fête foraine (septembre 2025)']]],
  ['🌈', 'Encore des souvenirs avec Hajar et Zakaria', 'De 2019 à 2026 : les caftans, Marrakech, le ski, Saint-Nicolas… toujours ensemble !', [['p', 'vie/h19_caftans.jpg', 'En caftan avec bébé Hajar (août 2019)'], ['p', 'vie/h19_grandpere_sept.jpg', 'Avec Grand-père et Hajar (septembre 2019)'], ['p', 'vie/h19_carton.jpg', 'Je promène Hajar dans le chariot (novembre 2019)'], ['p', 'vie/h20_selfie_papa.jpg', 'Un câlin avec Papa et Hajar (janvier 2020)'], ['v', 'vie_papa_canape.webm', 'Sur le canapé avec Papa et Hajar (août 2019)', 1], ['v', 'vie_banane.webm', 'Ma banane et bébé Hajar (janvier 2020)', 1], ['p', 'vie/h24_eid_tshirt.jpg', 'Nos t-shirts de l’Aïd'], ['p', 'vie/h24_aid_violet.jpg', 'L’Aïd en violet avec Hajar et Zakaria'], ['p', 'vie/h24_papa_caftans.jpg', 'En caftan avec Papa et Hajar (août 2024)'], ['p', 'vie/h24_glace_plage.jpg', 'Une glace à la plage (août 2024)'], ['p', 'vie/h24_marrakech_chapeaux.jpg', 'Les chapeaux des porteurs d’eau à Marrakech (octobre 2024)'], ['p', 'vie/h24_robes_blanches.jpg', 'Toutes belles en blanc (octobre 2024)'], ['p', 'vie/h24_fete_voiture.jpg', 'La fête et la voiture ancienne (octobre 2024)'], ['p', 'vie/h24_avion.jpg', 'Devant l’avion ! (octobre 2024)'], ['p', 'vie/h24_sport_doudou.jpg', 'À la salle de sport avec Hajar (décembre 2024)'], ['p', 'vie/h25_ski_soumaya.jpg', 'Au ski avec Hajar (février 2025)'], ['p', 'vie/h25_barbe_papa_trois.jpg', 'Barbe à papa à la foire'], ['p', 'vie/h25_trois_chambre.jpg', 'Nous trois (novembre 2025)'], ['p', 'vie/h25_saint_nicolas.jpg', 'Saint-Nicolas (décembre 2025)'], ['p', 'vie/h25_ourson_noel.jpg', 'L’ourson lumineux (décembre 2025)'], ['p', 'vie/h25_grandpere.jpg', 'Chez Grand-père (décembre 2025)'], ['p', 'vie/h26_oursons.jpg', 'Deux petits oursons (janvier 2026)'], ['p', 'vie/h26_pyramide_ski.jpg', 'La pyramide du ski (janvier 2026)'], ['p', 'vie/h26_ski_calin.jpg', 'Un câlin sur les pistes (janvier 2026)'], ['p', 'vie/h26_papa_hiver.jpg', 'Papa et nous trois en hiver (janvier 2026)'], ['p', 'vie/h26_papa_bisou.jpg', 'Le bisou de Zakaria à Papa (février 2026)'], ['p', 'vie/h26_deguisements.jpg', 'Le jour des déguisements (février 2026)'], ['v', 'vie_rouleaux.webm', 'Les gros rouleaux de mousse (février 2026)', 1], ['p', 'vie/h26_granites.jpg', 'Les granités avec Hajar (avril 2026)'], ['p', 'vie/h26_lunettes.jpg', 'Lunettes de star avec Hajar (avril 2026)'], ['p', 'vie/h26_foulards.jpg', 'En foulard avec Hajar (juillet 2026)']]],
  ['📷', 'Encore des trésors', 'Des déguisements, des danses, des glaces, la montagne et des fous rires avec Papa, Hajar et Zakaria.', [['p', 'vie/tableau_craie.jpg', 'Je dessine au tableau, à l’école'], ['p', 'vie/policiere.jpg', 'Déguisée en policière'], ['p', 'vie/robe_rouge.jpg', 'Ma robe rouge et mon plus beau sourire'], ['p', 'vie/pyjama_pois.jpg', 'En pyjama à pois'], ['v', 'vie_bagarre_papa.webm', 'La grande bagarre de coussins avec Papa (décembre 2024)', 1], ['p', 'vie/yoga_duo.jpg', 'Yoga avec Hajar (26 décembre 2024)'], ['p', 'vie/tenues_noires.jpg', 'Toutes belles pour le Nouvel An, avec Hajar et Zakaria'], ['p', 'vie/montagne_trois.jpg', 'À la montagne avec Hajar et Zakaria (février 2025)'], ['p', 'vie/oeufs_paques.jpg', 'La chasse aux œufs avec Hajar et Zakaria'], ['p', 'vie/glaces_trois.jpg', 'Trois glaces pour trois gourmands (avril 2025)'], ['p', 'vie/robe_fleurie.jpg', 'Ma jolie robe de chambre fleurie (mai 2025)'], ['p', 'vie/tapis_trois.jpg', 'On se repose sur le tapis (mai 2025)'], ['p', 'vie/toque_2025.jpg', 'Ma toque de diplômée, sur la Grand-Place (2025)'], ['p', 'vie/bureau_pull.jpg', 'Au bureau, comme une grande'], ['p', 'vie/sortie_trois.jpg', 'À la sortie de l’école avec Hajar et Zakaria'], ['p', 'vie/foot_bresil.jpg', 'Soumaya footballeuse (image créée par ordinateur)'], ['v', 'vie_danses_ia.webm', 'Nos danses de champions (vidéo créée par ordinateur)', 1]]],
  ['🏫', 'L’école', 'Décembre 2024 : mon premier exposé, « La pomme ». J’apprends aussi l’arabe au tableau et je peins. Aujourd’hui, je suis en quatrième primaire et je prépare les évaluations avec courage.', [['v', 'vie_pomme.webm', 'Mon exposé « La pomme » (décembre 2024)', 1], ['p', 'vie/ecole_2024.jpg', 'En classe (avril 2024)'], ['p', 'vie/p16.jpg', 'Les lettres arabes (janvier 2025)'], ['p', 'vie/p17.jpg', 'Au tableau'], ['p', 'vie/p18.jpg', 'Ma peinture']]],
  ['🏆', 'Mes plus belles réussites', '', []],
  ['✍️', 'Mes premières histoires', '', []],
];
function joursAvant(d) { return Math.ceil((d - Date.now()) / 864e5); }
function vie(body, talk) {
  const g = G(); const b = S.get(); let i = 0;
  const page = h('div', { class: 'bb-vie-page', 'data-testid': 'bb-vie-page' }); const nav = h('div', { class: 'actions bb-vie-nav' });
  const pages = [...CHAPITRES, ['🎁', 'Mes 10 ans', '', []], ['🖍️', 'Mes dessins et ma voix', '', []]];
  const montre = () => {
    const [ic, t, txt, med] = pages[i]; page.replaceChildren(h('h3', null, `${ic} ${t}`));
    if (txt) page.append(h('p', { class: 'bb-vie-txt' }, txt));
    if (t === 'Mes plus belles réussites') page.append(h('ul', null, h('li', null, `⭐ ${b.bonusStars || 0} étoiles bonus gagnées`), h('li', null, `🏰 ${g.salles.length} / 6 salles du château reconstruites`), h('li', null, `🔎 ${g.cache.length} / 12 cachettes de la bibliothèque`), h('li', null, `🌳 ${g.nl.length} / 3 amis du Woordenwoud aidés`)));
    if (t === 'Mes premières histoires') page.append(...(g.hist.length ? g.hist.slice(-4).map((x) => h('div', { class: 'pa-lettre' }, h('b', null, x.t), h('p', null, x.x))) : [h('p', { class: 'muted' }, 'Écris des histoires dans le château : elles apparaîtront ici.')]));
    if (t === 'Mes 10 ans') { const n = joursAvant(DIX_ANS);
      page.append(n > 0 ? h('div', { class: 'bb-cadenas-vie' }, h('div', { class: 'bb-gros' }, '🔒'), h('p', { class: 'prompt' }, 'Cette page s’ouvrira le jour de tes 10 ans, le 8 septembre 2027.'), h('p', null, `Encore ${n} jour${n > 1 ? 's' : ''}… Papa y a caché un message rien que pour toi.`)) : h('div', { class: 'pa-lettre' }, ...MESSAGE_10_ANS.split('\n\n').map((x) => h('p', null, x)), h('div', { class: 'actions bb-doua', hidden: '' }, btn('🤲 La du’a de Papa (sa vraie voix)', () => ecoute('papa_doua.mp3'), 'primary')))); fetch(VX('papa_doua.mp3'), { method: 'HEAD' }).then((r) => { if (r.ok) page.querySelectorAll('.bb-doua').forEach((e) => { e.hidden = false; }); }).catch(() => {}); }
    if (t === 'Mes dessins et ma voix') mesAjouts(page, talk);
    med.forEach(([k, f, cap, son]) => { const fig = h('figure', { class: 'bb-vie-fig' }); page.append(fig);
      if (k === 'p') fig.append(h('img', { src: A(f), alt: cap, loading: 'lazy' }), h('figcaption', null, cap)); else { film(fig, f, { muted: !son }); fig.append(h('figcaption', null, cap)); } });
    nav.replaceChildren(btn('◀', () => { if (i > 0) { stopAll(); i--; montre(); } }, 'small', 'bb-vie-prec'), h('span', { class: 'muted' }, `${i + 1} / ${pages.length}`), btn('▶', () => { if (i < pages.length - 1) { stopAll(); i++; montre(); } }, 'small', 'bb-vie-suiv'));
  };
  body.append(h('img', { class: 'bb-vie-couv', src: A('livre_vie.webp'), alt: 'Soumaya, l’histoire de ma vie' }), row(btn('🔊 Le mot de Papa', () => ecoute('papa_livre.mp3'), 'small')), page, nav);
  montre(); ecoute('soumaya_livre.mp3');
}
// Message des 10 ans, validé par Papa le 15/12/2026 (page verrouillée jusqu'au 8 septembre 2027). La du'a enregistrée par Papa : assets/voice/bibe/papa_doua.mp3.
const MESSAGE_10_ANS = 'Ma Soumaya,\n\nAujourd’hui, tu as 10 ans. Dix ans que tu illumines ma vie.\n\nJe me souviens de la petite fille aux boucles qui roulait sur sa draisienne, qui faisait ses premiers puzzles et qui voulait tout comprendre. Aujourd’hui, je vois une grande fille courageuse et curieuse : tu présentes tes exposés avec assurance, tu écris des histoires, tu apprends le néerlandais et l’arabe, et tu prends soin de Hajar et de Zakaria comme une vraie grande sœur.\n\nTu as le droit de te tromper, d’hésiter, d’avoir peur parfois. Ce qui compte, c’est que tu restes toi-même : gentille, honnête et pleine de rêves.\n\nOù que tu ailles, je serai toujours là pour t’encourager, te consoler et être fier de toi.\n\nQu’Allah te protège et te guide.\n\nJoyeux anniversaire, ma princesse. Je t’aime plus que tous les livres de cette bibliothèque.\n\nPapa ❤️';
// les ajouts de Soumaya (dessins/photos et enregistrements) : gardés sur l'appareil (IndexedDB)
function db() { return new Promise((res, rej) => { try { const r = indexedDB.open('bibe-vie', 1); r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'id', autoIncrement: true }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); }
async function dbAll() { try { const d = await db(); return await new Promise((res) => { const q = d.transaction('items').objectStore('items').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); } catch (e) { return []; } }
async function dbAdd(it) { try { const d = await db(); await new Promise((res) => { const t = d.transaction('items', 'readwrite'); t.objectStore('items').add(it); t.oncomplete = res; t.onerror = res; }); return true; } catch (e) { return false; } }
async function dbDel(id) { try { const d = await db(); await new Promise((res) => { const t = d.transaction('items', 'readwrite'); t.objectStore('items').delete(id); t.oncomplete = res; t.onerror = res; }); } catch (e) { /* */ } }
function reduit(file) { return new Promise((res) => { const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.82)); }; im.onerror = () => res(null); im.src = fr.result; }; fr.readAsDataURL(file); }); }
function mesAjouts(page, talk) {
  const liste = h('div', { class: 'bb-ajouts' });
  const rafraichit = async () => { const L = await dbAll(); liste.replaceChildren(...(L.length ? L.map((it) => h('figure', { class: 'bb-vie-fig' }, it.t === 'img' ? h('img', { src: it.d, alt: it.c || 'Mon dessin' }) : h('audio', { src: it.d, controls: '' }), h('figcaption', null, it.c || ''), btn('🗑️', async () => { await dbDel(it.id); rafraichit(); }, 'small'))) : [h('p', { class: 'muted' }, 'Ajoute tes dessins, tes photos et ta voix : ils restent sur cet appareil.')])); };
  const fi = h('input', { type: 'file', accept: 'image/*', class: 'bb-file', 'aria-label': 'Ajouter un dessin ou une photo' });
  fi.onchange = async () => { const f = fi.files && fi.files[0]; if (!f) return; const d = await reduit(f); if (d && await dbAdd({ t: 'img', d, c: 'Mon dessin du ' + new Date().toLocaleDateString('fr-BE') })) { Sfx.win(); rafraichit(); } fi.value = ''; };
  let rec = null; const bRec = btn('🎙️ Enregistrer ma voix (30 s max)', async () => {
    if (rec) { rec.stop(); return; }
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const ch = []; rec = new MediaRecorder(st); rec.ondataavailable = (e) => ch.push(e.data);
      rec.onstop = () => { st.getTracks().forEach((t) => t.stop()); const bl = new Blob(ch, { type: rec.mimeType || 'audio/webm' }); rec = null; bRec.textContent = '🎙️ Enregistrer ma voix (30 s max)'; const fr = new FileReader(); fr.onload = async () => { await dbAdd({ t: 'aud', d: fr.result, c: 'Ma voix le ' + new Date().toLocaleDateString('fr-BE') }); rafraichit(); }; fr.readAsDataURL(bl); };
      rec.start(); bRec.textContent = '⏹️ Arrêter'; setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 30000); } catch (e) { talk('Le micro n’est pas disponible sur cet appareil.', false); }
  }, 'small');
  page.append(h('label', { class: 'btn small' }, '🖼️ Ajouter un dessin ou une photo', fi), bRec, liste); rafraichit();
}

// ---------- la bibliothèque après 20 heures ----------
const HISTOIRES = [
  ['☁️', 'Le petit nuage qui voulait voir la mer', 'soir_nuage.mp3', 'soir_nuage.webp'],
  ['📘', 'La bibliothèque qui ne dormait jamais', 'soir_livre.mp3', 'nuit.webp'],
  ['⭐', 'L’étoile qui avait perdu sa lumière', 'soir_etoile.mp3', 'nuit.webp'],
];
export const estNuit = () => { const hh = new Date().getHours(); return hh >= 20 || hh < 7; };
function soir(body, talk) {
  body.append(banner('nuit.webp', 'La bibliothèque après 20 heures'), h('p', { class: 'muted' }, 'Enfile ton pyjama, choisis une couverture, installe-toi sur le canapé… et écoute une histoire racontée par Papa.'));
  const lect = h('div'); body.append(h('div', { class: 'bb-soir' }, ...HISTOIRES.map(([ic, t, f, img]) => h('button', { class: 'bb-soir-h', type: 'button', 'data-testid': 'bb-soir-' + f, onclick: () => { lect.replaceChildren(h('img', { class: 'pa-banner', src: A(img), alt: t }), h('p', { class: 'prompt' }, ic + ' ' + t)); ecoute(f); talk('Bonne écoute… et douce nuit.', false); } }, h('span', { class: 'bb-gros' }, ic), h('b', null, t)))), lect);
}

// ---------- les onglets ----------
const ONE = (titre, fn, sous) => panneau(titre, [['x', titre, (b, t) => { stopAll(); fn(b, t); }]], { sous, cls: 'pa-panel md-panel bb-panel' });
export function open(arg) {
  Voice.hush(); stopAll(); G();
  if (SALLES[arg]) { const [ic, t, s, img] = SALLES[arg]; const f = { tour, dragon, theatre, temps, jardin, trone }[arg]; return ONE(ic + ' ' + t, (b, tk) => { b.append(banner(img, t)); f(b, tk); }, s); }
  if (CACHES[arg.replace('c-', '')]) return cachette(arg.replace('c-', ''));
  if (NL[arg]) { const [ic, t, , s] = NL[arg]; return ONE(ic + ' ' + t, { odiel, eppo, kato }[arg], s); }
  if (arg === 'magie') return ONE('🪄 La phrase magique', phraseMagique, 'Chaque phrase bien construite transforme le paysage.');
  if (arg === 'plume') return ONE('🐉 Plume, le dragon de papier', plume, 'Un soir, Soumaya dessine un petit dragon…');
  if (arg === 'machine') return ONE('🖨️ La machine à couvertures', machine, 'Fabrique la couverture de ton livre.');
  if (arg === 'presse') return ONE('📚 La presse à reliure', presse, 'Toutes tes histoires reliées en un seul livre.');
  if (arg === 'cadres') return ONE('🖼️ Les cadres de l’atelier', cadres, 'Papa, Hajar et Zakaria.');
  if (arg === 'vie') return ONE('📖 Soumaya, l’histoire de ma vie', vie, 'Un livre tout blanc, entre deux encyclopédies…');
  if (arg === 'soir') return ONE('🌙 L’histoire du soir', soir, 'La bibliothèque après 20 heures.');
  if (arg.startsWith('plume')) return plumeTrouvee(+arg.slice(5));
  return ONE('🗺️ Les cachettes de la bibliothèque', (b, t) => { b.append(carteCaches()); t(`Tu as trouvé ${G().cache.length} cachettes sur 12.`, false); }, 'Observe bien chaque objet de la bibliothèque…');
}
