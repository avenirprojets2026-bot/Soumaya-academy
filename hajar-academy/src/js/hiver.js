// La Clairière de l'Hiver (éveil P2) : quand commence l'hiver, le froid, les arbres, les fleurs, les animaux,
// les fêtes et les légumes. Textes rédigés pour le jeu (idées venant des fiches de classe envoyées par Papa).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, qcm } from './workshop.js';

const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.hiver = b.hiver || { ok: {} }; return b.hiver; };
const done = (k) => { const st = ST(); st.ok[k] = true; if (Object.keys(st.ok).length >= 5) st.badge = true; S.save(); };

// ---------- 1. la leçon en 7 cartes ----------
const CARTES = [
  ['❄️', 'L’hiver arrive !', 'L’hiver commence le 21 ou le 22 décembre et se termine le 20 mars. Cette année, il commence le lundi 21 décembre. Le premier jour de l’hiver, c’est le jour le plus court de l’année : on l’appelle le solstice d’hiver.'],
  ['🔄', 'La ronde des saisons', 'Il y a quatre saisons : le printemps, l’été, l’automne et l’hiver. L’hiver vient après l’automne et avant le printemps. Le 20 mars, à l’équinoxe de printemps, le jour et la nuit durent chacun 12 heures.'],
  ['🌡️', 'Brrr, il fait froid !', 'En hiver, il fait froid. Quand la température descend en dessous de zéro degré, l’eau se transforme en glace : on dit qu’il gèle. On s’habille chaudement avec un manteau, une écharpe, un bonnet et des gants, et on chauffe la maison.'],
  ['🌙', 'Des jours courts', 'Au début de l’hiver, les journées sont très courtes et les nuits très longues. Le soleil reste bas dans le ciel : ses rayons sont penchés et ne chauffent pas beaucoup. Petit à petit, les journées s’allongent. Quand il neige, on fait un bonhomme de neige ou de la luge !'],
  ['🌲', 'Les arbres en hiver', 'Les feuillus, comme le chêne, l’érable ou le bouleau, perdent leurs feuilles avant les grands froids. Les conifères, comme le sapin, l’épicéa ou le pin, gardent leurs aiguilles : ils restent verts tout l’hiver.'],
  ['🌼', 'Des fleurs malgré le froid', 'Il y a peu de fleurs en hiver, mais on peut voir des perce-neige, des crocus, des pensées, des primevères, de la bruyère, des pâquerettes et même des pissenlits.'],
  ['🦔', 'Les animaux et l’hiver', 'Les oiseaux ont des plumes et un duvet tout doux qui gardent la chaleur. La fourrure des mammifères devient plus épaisse. Certains oiseaux partent vers les pays chauds : ils migrent. Le hérisson, la grenouille et le loir dorment tout l’hiver : ils hibernent. L’écureuil fait des provisions, et le pelage de l’hermine devient blanc pour se cacher dans la neige.'],
];
function lecon(body, talk) {
  let i = 0; const card = h('div', { class: 'hv-card' }), dots = h('div', { class: 'hv-dots' });
  const prev = h('button', { class: 'btn', type: 'button', onclick: () => go(i - 1) }, '◀'), next = h('button', { class: 'btn primary', type: 'button', 'data-testid': 'hv-next', onclick: () => go(i + 1) }, 'Suivant ▶');
  const go = (k) => { i = Math.max(0, Math.min(CARTES.length - 1, k)); const [e, t, d] = CARTES[i];
    card.replaceChildren(h('div', { class: 'hv-emo' }, e), h('h3', null, t), h('p', null, d)); talk(t + '. ' + d);
    dots.replaceChildren(...CARTES.map((_, j) => h('i', { class: j === i ? 'on' : '' }))); prev.disabled = i === 0;
    next.textContent = i === CARTES.length - 1 ? '✅ J’ai tout lu !' : 'Suivant ▶';
    next.onclick = i === CARTES.length - 1 ? () => { if (!ST().ok.lecon) { done('lecon'); star(2); } Sfx.win(); burst(body); talk('Bravo Hajar ! Tu connais l’hiver. Essaie maintenant le grand quiz !'); } : () => go(i + 1); };
  body.replaceChildren(card, dots, h('div', { class: 'actions' }, prev, next)); go(0);
}

// ---------- 2. la roue des saisons ----------
const SAISONS = [['🌷', 'le printemps'], ['☀️', 'l’été'], ['🍂', 'l’automne'], ['❄️', 'l’hiver']];
function roue(body, talk) {
  const Q = shuffle([
    { q: 'Quelle saison vient juste après l’automne ?', r: 3 }, { q: 'Quelle saison vient juste avant l’hiver ?', r: 2 },
    { q: 'Quelle saison vient juste après l’hiver ?', r: 0 }, { q: 'En quelle saison est Noël ?', r: 3 },
    { q: 'En quelle saison les feuilles tombent-elles des arbres ?', r: 2 }, { q: 'En quelle saison fait-il le plus chaud ?', r: 1 },
  ]).slice(0, 5);
  let k = 0, ok = 0; const q = h('p', { class: 'prompt' }), msg = h('p', { class: 'muted' });
  const wheel = h('div', { class: 'hv-wheel' }, ...SAISONS.map(([e, n], j) => h('button', { class: 'hv-season s' + j, type: 'button', 'data-testid': 'hv-s' + j, onclick: (ev) => pick(j, ev.currentTarget) }, h('span', null, e), h('small', null, n))));
  const ask = () => { if (k >= Q.length) { q.textContent = `${ok} / ${Q.length} !`; msg.textContent = 'La ronde ne s’arrête jamais : printemps, été, automne, hiver… et on recommence !'; talk(msg.textContent); if (ok >= 4) { done('roue'); star(1); Sfx.win(); burst(body); } return; }
    q.textContent = Q[k].q; Voice.speak(Q[k].q); wheel.querySelectorAll('button').forEach((b) => b.classList.remove('right', 'wrong')); };
  const pick = (j, b) => { if (k >= Q.length) return; const good = j === Q[k].r; b.classList.add(good ? 'right' : 'wrong');
    if (good) { ok++; Sfx.coin(); talk('Oui ! C’est ' + SAISONS[j][1] + '.', false); } else { Sfx.tap(); talk('Non, c’est ' + SAISONS[Q[k].r][1] + '.', false); }
    k++; setTimeout(ask, 1600); };
  body.replaceChildren(h('p', { class: 'muted' }, 'Touche la bonne saison dans la ronde.'), q, wheel, msg); ask();
}

// ---------- petit jeu de tri à deux ou plusieurs paniers ----------
function tri(body, talk, { intro, bins, items, key, bravo }) {
  const pool = shuffle(items); let k = 0, ok = 0;
  const card = h('div', { class: 'hv-item' }), why = h('p', { class: 'muted' }), sc = h('span', { class: 'be-score' });
  const btns = bins.map(([lab], j) => h('button', { class: 'btn hv-bin', type: 'button', 'data-testid': 'hv-bin' + j, onclick: (ev) => pick(j, ev.currentTarget) }, lab));
  const show = () => { if (k >= pool.length) { card.replaceChildren(h('b', null, `${ok} / ${pool.length} !`)); why.textContent = bravo; talk(bravo); btns.forEach((b) => { b.disabled = true; });
      if (ok >= pool.length - 1) { done(key); star(2); Sfx.win(); burst(body); } return; }
    const it = pool[k]; card.replaceChildren(h('span', { class: 'hv-big' }, it[0]), h('b', null, it[1])); sc.textContent = `${k + 1}/${pool.length}`; why.textContent = ''; Voice.speak(it[1]);
    btns.forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); }); };
  const pick = (j, b) => { const it = pool[k]; btns.forEach((x) => { x.disabled = true; }); const good = j === it[2]; b.classList.add(good ? 'right' : 'wrong');
    if (good) { ok++; Sfx.coin(); } else Sfx.tap(); why.textContent = (good ? 'Bravo ! ' : 'Pas tout à fait. ') + it[3]; talk(why.textContent, false); k++; setTimeout(show, 2300); };
  body.replaceChildren(h('p', { class: 'prompt' }, intro), card, h('div', { class: 'actions wrap' }, ...btns), sc, why); talk(intro); show();
}

// ---------- 3. feuillus ou conifères ----------
const ARBRES = [
  ['🌳', 'le chêne', 0, 'Le chêne est un feuillu : il perd ses feuilles en hiver.'], ['🍁', 'l’érable', 0, 'L’érable est un feuillu : ses feuilles tombent en automne.'],
  ['🌳', 'le bouleau', 0, 'Le bouleau, avec son écorce blanche, perd ses feuilles : c’est un feuillu.'], ['🌳', 'le hêtre', 0, 'Le hêtre est un feuillu.'],
  ['🌰', 'le marronnier', 0, 'Le marronnier perd ses grandes feuilles : c’est un feuillu.'],
  ['🌲', 'le sapin', 1, 'Le sapin garde ses aiguilles : c’est un conifère, il reste vert.'], ['🌲', 'l’épicéa', 1, 'L’épicéa est un conifère : il garde ses aiguilles tout l’hiver.'],
  ['🌲', 'le pin', 1, 'Le pin a de longues aiguilles qu’il garde en hiver : c’est un conifère.'],
];
const arbres = (body, talk) => tri(body, talk, { intro: 'Cet arbre perd-il ses feuilles en hiver ? Range-le dans le bon groupe.', key: 'arbres',
  bins: [['🍂 Feuillu (perd ses feuilles)'], ['🌲 Conifère (reste vert)']], items: ARBRES, bravo: 'Les feuillus perdent leurs feuilles, les conifères gardent leurs aiguilles !' });

// ---------- 4. comment les animaux passent l'hiver ----------
const ASTUCES = [['😴 Il hiberne'], ['✈️ Il migre'], ['🌰 Il fait des provisions'], ['🧥 Son pelage ou ses plumes le protègent']];
const BETES = [
  ['🦔', 'le hérisson', 0, 'Le hérisson dort tout l’hiver sous un tas de feuilles : il hiberne.'], ['🐸', 'la grenouille', 0, 'La grenouille vit au ralenti et dort dans la boue : elle hiberne.'],
  ['🐭', 'le loir', 0, 'Le loir est un grand dormeur : il hiberne tout l’hiver.'],
  ['🐦', 'l’hirondelle', 1, 'L’hirondelle part vers les pays chauds : elle migre.'], ['🦢', 'la cigogne', 1, 'La cigogne s’envole vers l’Afrique : elle migre.'],
  ['🐿️', 'l’écureuil', 2, 'L’écureuil cache des noisettes et des glands : il fait des provisions.'], ['🐦', 'le geai', 2, 'Le geai cache des glands dans le sol : il fait des provisions.'],
  ['🦊', 'le renard', 3, 'La fourrure du renard devient plus épaisse : elle le protège du froid.'], ['🐦', 'le rouge-gorge', 3, 'Le rouge-gorge gonfle ses plumes et son duvet garde la chaleur.'],
  ['🤍', 'l’hermine', 3, 'Le pelage de l’hermine devient blanc : elle se cache dans la neige !'],
];
const animaux = (body, talk) => tri(body, talk, { intro: 'Comment cet animal passe-t-il l’hiver ?', key: 'animaux', bins: ASTUCES, items: shuffle(BETES).slice(0, 8),
  bravo: 'Hiberner, migrer, faire des provisions, une fourrure plus épaisse : les animaux ont plein d’astuces contre le froid !' });

// ---------- 5. légumes, fleurs et fêtes ----------
const PANIER = [
  ['🥬', 'le chicon', 0, 'Le chicon (l’endive) est un légume d’hiver.'], ['🥬', 'le chou', 0, 'Le chou pousse même quand il fait froid.'],
  ['🎃', 'le potiron', 0, 'Le potiron se mange en soupe en hiver.'], ['🥕', 'la carotte', 0, 'La carotte se garde tout l’hiver.'], ['🧅', 'le poireau', 0, 'Le poireau est un légume d’hiver.'],
  ['🌼', 'le perce-neige', 1, 'Le perce-neige fleurit à la fin de l’hiver, parfois dans la neige !'], ['🌷', 'le crocus', 1, 'Le crocus annonce la fin de l’hiver.'], ['🌸', 'la primevère', 1, 'La primevère fleurit dès la fin de l’hiver.'],
  ['🎄', 'Noël', 2, 'Noël, c’est le 25 décembre : en hiver.'], ['🎆', 'le Nouvel An', 2, 'Le Nouvel An, c’est le 1er janvier : en hiver.'], ['🥞', 'la Chandeleur', 2, 'À la Chandeleur, le 2 février, on mange des crêpes !'], ['🎭', 'le carnaval', 2, 'Le carnaval a lieu en hiver, en février.'],
];
const panier = (body, talk) => tri(body, talk, { intro: 'Est-ce un légume, une fleur ou une fête d’hiver ?', key: 'panier',
  bins: [['🥕 Légume'], ['🌼 Fleur'], ['🎉 Fête']], items: shuffle(PANIER).slice(0, 9), bravo: 'Même en hiver, il y a de bons légumes, des fleurs courageuses et de belles fêtes !' });

// ---------- 6. le grand quiz ----------
const QUIZ = [
  { q: 'Quand commence l’hiver ?', opts: ['Le 21 ou le 22 décembre', 'Le 1er janvier', 'Le 20 mars'], why: 'L’hiver commence le 21 ou le 22 décembre.' },
  { q: 'Quand se termine l’hiver ?', opts: ['Le 20 mars', 'Le 31 décembre', 'Le 21 juin'], why: 'L’hiver se termine le 20 mars : le printemps commence.' },
  { q: 'Quand dit-on qu’il gèle ?', opts: ['Quand il fait moins de 0 degré', 'Quand il pleut', 'Quand il y a du vent'], why: 'Il gèle quand la température descend en dessous de zéro degré.' },
  { q: 'Comment est le soleil en hiver ?', opts: ['Bas dans le ciel, il chauffe peu', 'Très haut, il chauffe fort', 'Il ne se lève plus'], why: 'Le soleil est bas, ses rayons penchés chauffent peu.' },
  { q: 'Comment sont les journées au début de l’hiver ?', opts: ['Très courtes', 'Très longues', 'Comme en été'], why: 'Au début de l’hiver, les jours sont courts et les nuits longues.' },
  { q: 'Que fait un feuillu en hiver ?', opts: ['Il a perdu ses feuilles', 'Il reste tout vert', 'Il fait des fleurs'], why: 'Le feuillu perd ses feuilles avant les grands froids.' },
  { q: 'Que fait un conifère en hiver ?', opts: ['Il garde ses aiguilles, il reste vert', 'Il perd toutes ses aiguilles', 'Il fait des fruits'], why: 'Le conifère garde ses aiguilles.' },
  { q: 'Quelle fleur peut pousser en hiver ?', opts: ['Le perce-neige', 'Le tournesol', 'Le coquelicot'], why: 'Le perce-neige fleurit à la fin de l’hiver.' },
  { q: 'Que fait le hérisson en hiver ?', opts: ['Il hiberne', 'Il migre', 'Il change de couleur'], why: 'Le hérisson dort tout l’hiver : il hiberne.' },
  { q: 'Que font certains oiseaux, comme l’hirondelle ?', opts: ['Ils migrent vers les pays chauds', 'Ils hibernent', 'Ils perdent leurs plumes'], why: 'L’hirondelle part vers les pays chauds : elle migre.' },
  { q: 'Comment te protèges-tu du froid ?', opts: ['Je mets un bonnet et des gants', 'Je mets un maillot', 'J’ouvre les fenêtres'], why: 'On s’habille chaudement et on chauffe la maison.' },
  { q: 'Quelle fête a lieu en hiver ?', opts: ['Noël', 'Pâques', 'La fête nationale du 21 juillet'], why: 'Noël, le 25 décembre, est en hiver.' },
  { q: 'Quel est un légume d’hiver ?', opts: ['Le poireau', 'La tomate', 'La courgette'], why: 'Le poireau est un légume d’hiver.' },
  { q: 'Que fait l’écureuil avant l’hiver ?', opts: ['Il cache des provisions', 'Il part en Afrique', 'Il devient blanc'], why: 'L’écureuil cache des noisettes et des glands.' },
];
function quiz(body, talk) {
  const host = h('div'); body.replaceChildren(host);
  qcm(host, talk, shuffle(QUIZ).slice(0, 10), (ok) => { if (ok >= 8) { done('quiz'); star(3); } const b = h('button', { class: 'btn primary', type: 'button', onclick: () => quiz(body, talk) }, '🔁 Rejouer'); host.append(b); });
}

export function open(tab = 'lecon') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div');
  const T = [['lecon', '📖 La leçon', lecon], ['roue', '🔄 Les saisons', roue], ['arbres', '🌲 Les arbres', arbres], ['animaux', '🦔 Les animaux', animaux], ['panier', '🥕 Légumes, fleurs, fêtes', panier], ['quiz', '❄️ Le grand quiz', quiz]];
  const tabs = T.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'hv-tab-' + k, onclick: () => go(k) }, l));
  const head = h('div');
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel hv-panel' }, UI.closeButton(), h('h2', null, '❄️ La Clairière de l’Hiver'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'La Clairière de l’Hiver', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); const st = ST(); head.replaceChildren(st.badge ? h('b', { class: 'tb-badge' }, '❄️ Reine de l’hiver !') : h('small', { class: 'muted' }, `${Object.keys(st.ok).length}/6 défis réussis`));
    tabs.forEach((t, i) => t.classList.toggle('primary', T[i][0] === k)); T.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
