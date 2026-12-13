// Le Jardin des Fables (derrière la porte du château des nuages) — P2/P3 : les fables de La Fontaine (textes du domaine
// public, 1668), la fluence (lecture chronométrée d'une minute), les rimes et syllabes, le poème à compléter (poèmes originaux).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.fables = b.fables || { ok: {}, fluence: [] }; b.fables.fluence = b.fables.fluence || []; return b.fables; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again, label = '🔁 Encore') => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, label)));

// ---------- 1. les fables de La Fontaine ----------
const FABLES = [
  { id: 'cigale', t: 'La Cigale et la Fourmi', e: '🦗🐜', v: ['La Cigale, ayant chanté', 'Tout l’été,', 'Se trouva fort dépourvue', 'Quand la bise fut venue :', 'Pas un seul petit morceau', 'De mouche ou de vermisseau.'],
    m: 'Il faut penser à l’avenir et travailler pendant qu’il est temps.', Q: [
      { q: 'Qu’a fait la Cigale pendant tout l’été ?', opts: ['elle a chanté', 'elle a travaillé', 'elle a dormi'], why: '« La Cigale, ayant chanté tout l’été… »' },
      { q: 'Que veut dire « dépourvue » ?', opts: ['elle n’avait plus rien', 'elle était très riche', 'elle était contente'], why: 'Dépourvue = sans rien du tout, ici sans nourriture.' },
      { q: '« La bise », c’est…', opts: ['le vent froid de l’hiver', 'un bisou', 'un oiseau'], why: 'La bise est un vent froid : l’hiver est arrivé.' },
      { q: 'Quelle est la leçon (la morale) de cette fable ?', opts: ['Il faut prévoir et travailler à temps.', 'Il faut chanter tout le temps.', 'Il ne faut jamais partager.'], why: 'La Fourmi a travaillé l’été : elle a de quoi manger l’hiver.' },
    ] },
  { id: 'corbeau', t: 'Le Corbeau et le Renard', e: '🐦‍⬛🦊', v: ['Maître Corbeau, sur un arbre perché,', 'Tenait en son bec un fromage.', 'Maître Renard, par l’odeur alléché,', 'Lui tint à peu près ce langage :', '« Hé ! bonjour, Monsieur du Corbeau.', 'Que vous êtes joli ! que vous me semblez beau ! »'],
    m: 'Apprenez que tout flatteur vit aux dépens de celui qui l’écoute.', Q: [
      { q: 'Que tient le Corbeau dans son bec ?', opts: ['un fromage', 'une pomme', 'un ver de terre'], why: '« Tenait en son bec un fromage. »' },
      { q: 'Où est le Corbeau ?', opts: ['perché sur un arbre', 'au bord de l’eau', 'dans une maison'], why: '« sur un arbre perché »' },
      { q: 'Pourquoi le Renard dit-il au Corbeau qu’il est beau ?', opts: ['pour avoir le fromage', 'parce qu’il est son ami', 'pour lui faire peur'], why: 'Le Renard flatte le Corbeau pour qu’il ouvre le bec et lâche le fromage.' },
      { q: 'Un « flatteur », c’est quelqu’un qui…', opts: ['fait trop de compliments pour obtenir quelque chose', 'dit toujours la vérité', 'chante très bien'], why: 'Le flatteur fait des compliments… pour en profiter !' },
    ] },
  { id: 'lievre', t: 'Le Lièvre et la Tortue', e: '🐇🐢', v: ['Rien ne sert de courir ; il faut partir à point.', 'Le Lièvre et la Tortue en sont un témoignage.'],
    m: 'Rien ne sert de courir ; il faut partir à point.', Q: [
      { q: 'Qui gagne la course dans cette fable ?', opts: ['la Tortue', 'le Lièvre', 'personne'], why: 'Le Lièvre perd son temps ; la Tortue avance sans s’arrêter et gagne.' },
      { q: '« Partir à point », c’est…', opts: ['partir au bon moment', 'partir en courant très vite', 'ne jamais partir'], why: 'À point = au bon moment.' },
      { q: 'Quelle qualité a la Tortue ?', opts: ['elle est persévérante', 'elle est paresseuse', 'elle est méchante'], why: 'Elle avance doucement mais sans abandonner.' },
    ] },
  { id: 'lion', t: 'Le Lion et le Rat', e: '🦁🐭', v: ['Il faut, autant qu’on peut, obliger tout le monde :', 'On a souvent besoin d’un plus petit que soi.'],
    m: 'On a souvent besoin d’un plus petit que soi.', Q: [
      { q: 'Qui libère le Lion pris dans le filet ?', opts: ['le petit Rat', 'un chasseur', 'un éléphant'], why: 'Le Rat ronge les mailles du filet avec ses dents.' },
      { q: 'Que veut dire la morale ?', opts: ['Même un petit peut nous aider.', 'Les petits ne servent à rien.', 'Il faut toujours être le plus fort.'], why: '« On a souvent besoin d’un plus petit que soi. »' },
      { q: '« Obliger quelqu’un », dans la fable, c’est…', opts: ['lui rendre service', 'le forcer', 'le gronder'], why: 'Ici, obliger = rendre service, être gentil.' },
    ] },
  { id: 'grenouille', t: 'La Grenouille et le Bœuf', e: '🐸🐂', v: ['Une Grenouille vit un Bœuf', 'Qui lui sembla de belle taille.', 'Elle, qui n’était pas grosse en tout comme un œuf,', 'Envieuse, s’étend, et s’enfle, et se travaille', 'Pour égaler l’animal en grosseur.'],
    m: 'Il ne faut pas vouloir être ce qu’on n’est pas.', Q: [
      { q: 'Que veut faire la Grenouille ?', opts: ['devenir aussi grosse que le Bœuf', 'courir plus vite que le Bœuf', 'manger le Bœuf'], why: '« Pour égaler l’animal en grosseur. »' },
      { q: 'La Grenouille est « envieuse » : elle…', opts: ['veut ce que l’autre a', 'est très gentille', 'a peur'], why: 'Envieuse = jalouse de ce qu’a l’autre.' },
      { q: 'Quelle est la leçon ?', opts: ['Il faut s’aimer comme on est.', 'Il faut manger beaucoup.', 'Les grenouilles sont des bœufs.'], why: 'Vouloir être quelqu’un d’autre peut mal finir !' },
    ] },
];
function fables(body, talk) {
  const liste = () => {
    body.replaceChildren(h('p', { class: 'prompt' }, '📜 Choisis une fable de Jean de La Fontaine :'), h('div', { class: 'fb-cartes' }, ...FABLES.map((f) => h('button', { class: 'fb-carte' + (ST().ok['f_' + f.id] ? ' lu' : ''), type: 'button', 'data-testid': 'fb-' + f.id, onclick: () => lire(f) }, h('span', { class: 'fb-emo' }, f.e), h('b', null, f.t), ST().ok['f_' + f.id] ? h('small', null, '⭐ lue') : null))));
    talk('Bienvenue au Jardin des Fables ! Choisis une fable de Jean de La Fontaine.');
  };
  const lire = (f) => {
    const host = h('div'); const txt = f.v.join(' ');
    body.replaceChildren(h('div', { class: 'fb-texte' }, h('b', null, `${f.e} ${f.t}`), ...f.v.map((l) => h('p', null, l)), h('small', null, '— Jean de La Fontaine')),
      h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => Voice.speakNow(txt) }, '🔊 Écouter'), h('button', { class: 'btn small', type: 'button', onclick: liste }, '📜 Autres fables')), host);
    talk('Lis bien la fable, puis réponds aux questions.', false);
    qcm(host, talk, f.Q, (ok) => { body.append(h('p', { class: 'fb-morale' }, '💡 Morale : ' + f.m)); if (ok >= f.Q.length - 1) { done('f_' + f.id); Sfx.win(); burst(body); if (FABLES.every((x) => ST().ok['f_' + x.id])) done('fables'); } encore(body, liste, '📜 Autres fables'); });
  };
  liste();
}

// ---------- 2. la fluence : lire pendant une minute ----------
const TEXTES = [
  { t: 'Le chaton de Hajar', x: 'Hajar a un petit chaton blanc. Il s’appelle Flocon. Le matin, Flocon saute sur le lit et miaule doucement. Hajar rit et lui caresse le dos. Ensemble, ils descendent à la cuisine. Papa prépare le petit déjeuner. Flocon boit un peu de lait dans son bol bleu. Puis il joue avec une balle de laine rose. La balle roule sous la table. Flocon court, glisse et tombe sur le tapis. Hajar le prend dans ses bras. Ce soir, elle lui lira une histoire avant de dormir. Flocon ronronne déjà de bonheur.' },
  { t: 'La fête au jardin', x: 'Aujourd’hui, c’est la fête au jardin. Soumaya accroche des guirlandes dans les arbres. Zakaria gonfle des ballons rouges et verts. Hajar pose des gâteaux sur la grande table. Il y a des tartes aux fraises, des biscuits et du jus d’orange. Les amis arrivent avec des fleurs. On chante, on danse et on joue à cache-cache. Le soleil brille très fort. Après le goûter, tout le monde s’assoit sur l’herbe. Papa raconte une histoire drôle. Les enfants rient aux éclats. Quelle belle journée !' },
  { t: 'Le voyage dans les nuages', x: 'Un matin, Hajar trouve une plume dorée dans le jardin. Elle souffle dessus et la plume grandit, grandit, grandit. Elle devient un tapis volant ! Hajar monte dessus et s’envole au-dessus des maisons. Elle voit l’école, le parc et la rivière. Les oiseaux volent à côté d’elle. Un nuage tout rose lui dit bonjour. Hajar s’arrête sur le nuage et goûte un morceau. Il a le goût de la barbe à papa ! Le soir, le tapis la ramène à la maison. Elle range la plume sous son oreiller.' },
];
function fluence(body, talk) {
  const T = pick(TEXTES); const mots = T.x.split(' ');
  let t0 = 0, tm = null, fin = false;
  const chrono = h('b', { class: 'fl-chrono' }, '1:00');
  const zone = h('div', { class: 'fl-texte' }, ...mots.map((m, i) => h('span', { class: 'fl-mot', 'data-i': i, onclick: () => choisir(i) }, m + ' ')));
  const info = h('p', { class: 'prompt' }, '⏱️ Appuie sur « Commencer » et lis le texte à voix haute pendant 1 minute.');
  const startBtn = h('button', { class: 'btn primary', type: 'button', 'data-testid': 'fl-start', onclick: () => start() }, '▶️ Commencer');
  zone.classList.add('cache');
  const start = () => { startBtn.disabled = true; zone.classList.remove('cache'); t0 = Date.now(); Sfx.tap(); info.textContent = '📖 Lis à voix haute, bien distinctement !';
    tm = setInterval(() => { const r = Math.max(0, 60 - Math.floor((Date.now() - t0) / 1000)); chrono.textContent = `0:${String(r).padStart(2, '0')}`; if (r <= 0) stop(); if (!chrono.isConnected) clearInterval(tm); }, 250); };
  const stop = () => { clearInterval(tm); fin = true; Sfx.coin(); info.textContent = '⏰ Stop ! Touche le DERNIER mot que tu as lu.'; zone.classList.add('choix'); talk('Stop ! Touche le dernier mot que tu as lu.'); };
  const choisir = (i) => { if (!fin) return; fin = false; zone.classList.remove('choix'); zone.querySelectorAll('.fl-mot').forEach((s, k) => s.classList.toggle('lu', k <= i));
    const n = i + 1; const st = ST(); st.fluence.push({ n, d: Date.now() }); st.fluence = st.fluence.slice(-20); const best = Math.max(...st.fluence.map((x) => x.n)); S.save();
    if (n >= 40) done('fluence'); Sfx.win(); burst(body);
    const msg = n >= 70 ? 'Super lecture, très fluide !' : n >= 45 ? 'Très bien, continue à t’entraîner !' : 'Bien essayé ! Relis-le encore, tu iras plus vite.';
    info.textContent = `🎉 Tu as lu ${n} mots en 1 minute ! ${msg} (record : ${best} mots)`; talk(`Tu as lu ${n} mots en une minute. ${msg}`);
    encore(body, () => fluence(body, talk), '🔁 Un autre texte'); };
  body.replaceChildren(info, h('div', { class: 'fl-tete' }, h('b', null, '📖 ' + T.t), chrono, startBtn), zone,
    h('p', { class: 'muted' }, 'Conseil pour les parents : faites lire le même texte plusieurs jours de suite et notez les progrès.'));
  talk('La fluence ! Tu vas lire un texte pendant une minute. Prête ?');
}

// ---------- 3. les rimes et les syllabes ----------
const RIMES = [['chat', ['rat', 'chien', 'lune']], ['bateau', ['gâteau', 'maison', 'fleur']], ['étoile', ['voile', 'soleil', 'arbre']], ['lune', ['plume', 'ciel', 'nuage']], ['papillon', ['ballon', 'jardin', 'fraise']],
  ['château', ['chapeau', 'tour', 'roi']], ['fleur', ['cœur', 'rose', 'feuille']], ['souris', ['tapis', 'fromage', 'trou']], ['jardin', ['lapin', 'fleur', 'herbe']], ['nuit', ['lit', 'jour', 'rêve']]];
const SYL = [['chat', 1], ['lapin', 2], ['tortue', 2], ['papillon', 3], ['éléphant', 3], ['crocodile', 4], ['fée', 1], ['princesse', 3], ['coccinelle', 3], ['hippopotame', 5]];
function rimes(body, talk) {
  const L = shuffle([
    ...shuffle(RIMES).slice(0, 4).map(([m, [r, ...f]]) => ({ q: `Quel mot rime avec « ${m} » ?`, opts: [r, ...f], pic: () => h('div', { class: 'nu-big' }, '🎵'), why: `${m} / ${r} : ils finissent par le même son.` })),
    ...shuffle(SYL).slice(0, 2).map(([m, n]) => ({ q: `Frappe dans tes mains : combien de syllabes dans « ${m} » ?`, opts: [String(n), String(n + 1), String(Math.max(1, n - 1) === n ? n + 2 : n - 1)], pic: () => h('div', { class: 'nu-big' }, '👏'), why: `${m} a ${n} syllabe${n > 1 ? 's' : ''}.` })),
  ]);
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🎵 Les poètes jouent avec les sons : trouve les rimes et compte les syllabes !'), host);
  talk('Les rimes et les syllabes ! Écoute bien la fin des mots.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('rimes'); Sfx.win(); burst(body); } encore(body, () => rimes(body, talk)); });
}

// ---------- 4. le poème à compléter (poèmes originaux) ----------
const POEMES = [
  { t: 'La petite étoile', v: ['Dans le ciel tout noir', 'Brille une petite étoile,', 'Elle dit bonsoir', 'Au bateau à la grande ___.'], a: 'voile', f: ['porte', 'maison'] },
  { t: 'Mon chat', v: ['Mon chat dort sur le tapis,', 'Il rêve d’une grosse ___,', 'Quand il ouvre un œil gris,', 'Elle part dans son abri.'], a: 'souris', f: ['pomme', 'balle'] },
  { t: 'Le jardin', v: ['Dans le jardin fleuri', 'Danse un petit ___,', 'Il saute sur le chemin', 'Et cherche son gros pain.'], a: 'lapin', f: ['oiseau', 'chien'] },
  { t: 'La lune', v: ['La lune ronde et blanche', 'Se pose sur la branche,', 'Elle chante pour la nuit', 'Et je m’endors dans mon ___.'], a: 'lit', f: ['bain', 'sac'] },
  { t: 'Le bateau', v: ['Sur l’eau glisse un bateau,', 'Il porte un grand ___,', 'Le vent souffle très fort,', 'Il arrive au port.'], a: 'drapeau', f: ['arbre', 'livre'] },
];
function poeme(body, talk) {
  const L = shuffle(POEMES).slice(0, 4).map((p) => ({ q: `Quel mot complète le poème « ${p.t} » ? (il doit rimer !)`, opts: [p.a, ...p.f], pic: () => h('div', { class: 'fb-poeme' }, ...p.v.map((l) => h('p', null, l))), why: `On dit : « ${p.v.find((l) => l.includes('___')).replace('___', p.a)} » — ça rime !` }));
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '✍️ Complète le poème avec le mot qui rime.'), host);
  talk('Complète les poèmes ! Le mot qui manque doit rimer.');
  qcm(host, talk, L, (ok) => { if (ok >= 3) { done('poeme'); Sfx.win(); burst(body); } encore(body, () => poeme(body, talk)); });
}

export function open(tab = 'fables') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['fables', '📜 Les fables', fables], ['fluence', '⏱️ La fluence', fluence], ['rimes', '🎵 Rimes et syllabes', rimes], ['poeme', '✍️ Le poème', poeme]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'fb-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel fb-panel' }, UI.closeButton(), h('h2', null, '📜 Le Jardin des Fables'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le Jardin des Fables', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); say.textContent = ''; const st = ST(); head.replaceChildren(h('small', { class: 'muted' }, `${['fables', 'fluence', 'rimes', 'poeme'].filter((x) => st.ok[x]).length}/4 jeux réussis · ${FABLES.filter((f) => st.ok['f_' + f.id]).length}/${FABLES.length} fables lues`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
