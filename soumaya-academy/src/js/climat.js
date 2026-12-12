// L'Observatoire du Climat (éveil P4-P5) : l'effet de serre, les conséquences du réchauffement, les énergies
// renouvelables, les catastrophes naturelles et les gestes pour la planète. Textes rédigés pour le jeu.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, qcm } from './workshop.js';

const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.climat = b.climat || { ok: {} }; return b.climat; };
const done = (k) => { const st = ST(); st.ok[k] = true; if (Object.keys(st.ok).length >= 5) st.badge = true; S.save(); };

// ---------- 1. l'effet de serre (cartes + serre interactive) ----------
const CARTES = [
  ['☀️', 'Une couverture autour de la Terre', 'L’atmosphère contient des gaz, comme le dioxyde de carbone (CO₂) et la vapeur d’eau, qui retiennent une partie de la chaleur du Soleil. C’est l’effet de serre. Sans lui, il ferait environ −18 °C sur Terre : il est donc utile !'],
  ['🏭', 'Trop de gaz à effet de serre', 'Quand on brûle du charbon, du pétrole ou du gaz (usines, voitures, chauffage), on rejette beaucoup de CO₂. Couper les forêts n’aide pas : les arbres absorbent le CO₂. La couverture devient trop épaisse et la Terre se réchauffe.'],
  ['🧊', 'Les glaces fondent, la mer monte', 'Avec la chaleur, les glaciers et les glaces des pôles fondent. L’eau de mer se dilate aussi en se réchauffant. Le niveau des océans monte et menace les côtes et les îles basses.'],
  ['🌪️', 'Un climat plus extrême', 'Les canicules, les sécheresses, les pluies très fortes et les inondations deviennent plus fréquentes. Certains animaux et plantes ne s’adaptent pas assez vite et sont en danger, comme l’ours polaire ou les coraux.'],
];
function serre(body, talk) {
  let i = 0; const card = h('div', { class: 'cl-card' });
  const co2 = h('input', { type: 'range', min: 0, max: 100, value: 30, class: 'lb-knob', 'aria-label': 'Quantité de CO₂', 'data-testid': 'cl-co2' });
  const sky = h('div', { class: 'cl-sky' }, h('i', { class: 'cl-layer' }), h('span', { class: 'cl-sun' }, '☀️'), h('span', { class: 'cl-earth' }, '🌍'), h('b', { class: 'cl-temp' }));
  const info = h('p', { class: 'muted' }); const seen = new Set();
  const upd = () => { const v = +co2.value, t = (12 + v * 0.06).toFixed(1); sky.querySelector('.cl-layer').style.opacity = 0.15 + v / 120; sky.querySelector('.cl-layer').style.height = 12 + v * 0.5 + 'px'; sky.querySelector('.cl-temp').textContent = `🌡️ ${t.replace('.', ',')} °C`;
    sky.dataset.hot = v > 70 ? '2' : v > 45 ? '1' : '0';
    info.textContent = v < 20 ? 'Peu de gaz : la couche est fine, la chaleur s’échappe facilement.' : v > 70 ? '🔥 Beaucoup de gaz : la couche est épaisse, la chaleur reste piégée et la Terre se réchauffe !' : 'La couche de gaz retient une partie de la chaleur.';
    seen.add(v < 20 ? 'a' : v > 70 ? 'c' : 'b'); if (seen.size === 3 && !ST().ok.serre) { done('serre'); star(2); Sfx.win(); } };
  co2.addEventListener('input', upd);
  const show = () => { const [e, t, d] = CARTES[i]; card.replaceChildren(h('div', { class: 'cl-emo' }, e), h('h3', null, t), h('p', null, d)); talk(t + '. ' + d); };
  body.replaceChildren(card, h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => { i = (i + CARTES.length - 1) % CARTES.length; show(); } }, '◀'), h('button', { class: 'btn primary', type: 'button', onclick: () => { i = (i + 1) % CARTES.length; show(); } }, 'Suivant ▶')),
    h('p', { class: 'prompt' }, '🧪 Expérience : fais varier la quantité de gaz à effet de serre.'), sky, co2, info);
  show(); upd();
}

// ---------- petit jeu de tri ----------
function tri(body, talk, { intro, bins, items, key, bravo, n = 8 }) {
  const pool = shuffle(items).slice(0, n); let k = 0, ok = 0;
  const card = h('div', { class: 'cl-item' }), why = h('p', { class: 'muted' }), sc = h('span', { class: 'be-score' });
  const btns = bins.map((lab, j) => h('button', { class: 'btn cl-bin', type: 'button', 'data-testid': 'cl-bin' + j, onclick: (ev) => pick(j, ev.currentTarget) }, lab));
  const show = () => { if (k >= pool.length) { card.replaceChildren(h('b', null, `${ok} / ${pool.length} !`)); why.textContent = bravo; talk(bravo); btns.forEach((b) => { b.disabled = true; });
      if (ok >= pool.length - 1) { done(key); star(2); Sfx.win(); burst(body); } return; }
    const it = pool[k]; card.replaceChildren(h('span', { class: 'cl-big' }, it[0]), h('b', null, it[1])); sc.textContent = `${k + 1}/${pool.length}`; why.textContent = ''; Voice.speak(it[1]);
    btns.forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); }); };
  const pick = (j, b) => { const it = pool[k]; btns.forEach((x) => { x.disabled = true; }); const good = j === it[2]; b.classList.add(good ? 'right' : 'wrong');
    if (good) { ok++; Sfx.coin(); } else Sfx.tap(); why.textContent = (good ? 'Bravo ! ' : 'Pas tout à fait. ') + it[3]; talk(why.textContent, false); k++; setTimeout(show, 2600); };
  body.replaceChildren(h('p', { class: 'prompt' }, intro), card, h('div', { class: 'actions wrap' }, ...btns), sc, why); talk(intro); show();
}

// ---------- 2. les énergies ----------
const ENERGIES = [
  ['☀️', 'l’énergie solaire', 0, 'Les panneaux solaires transforment la lumière du Soleil en électricité : le Soleil ne s’épuise pas.'],
  ['🌬️', 'l’énergie éolienne', 0, 'Les éoliennes utilisent la force du vent : c’est renouvelable.'],
  ['💧', 'l’énergie hydraulique', 0, 'Les barrages utilisent la force de l’eau qui coule : c’est renouvelable.'],
  ['🌋', 'la géothermie', 0, 'La géothermie utilise la chaleur du sous-sol de la Terre : elle est renouvelable, mais seulement dans certaines régions.'],
  ['🌾', 'la biomasse (bois, déchets végétaux)', 0, 'Le bois et les déchets végétaux repoussent : la biomasse est renouvelable si on replante.'],
  ['🌊', 'l’énergie des vagues et des marées', 0, 'La mer bouge sans cesse : c’est une énergie renouvelable.'],
  ['⛏️', 'le charbon', 1, 'Le charbon s’est formé en des millions d’années : ses réserves s’épuisent et il rejette beaucoup de CO₂.'],
  ['🛢️', 'le pétrole', 1, 'Le pétrole est une énergie fossile : il s’épuise et pollue.'],
  ['🔥', 'le gaz naturel', 1, 'Le gaz naturel est fossile : il n’est pas renouvelable.'],
  ['☢️', 'l’uranium des centrales nucléaires', 1, 'L’uranium est un minerai qui s’épuise : le nucléaire n’est pas renouvelable, même s’il rejette peu de CO₂.'],
];
const energies = (body, talk) => tri(body, talk, { intro: 'Cette énergie est-elle renouvelable (elle ne s’épuise pas) ?', key: 'energies', bins: ['♻️ Renouvelable', '⛔ Non renouvelable'], items: ENERGIES,
  bravo: 'Les énergies renouvelables (Soleil, vent, eau, chaleur de la Terre, biomasse) rejettent peu de gaz à effet de serre !' });

// ---------- 3. les catastrophes naturelles ----------
const CATA = [
  { n: 'un ouragan (cyclone, typhon)', d: 'Une énorme tempête qui tourne, avec des vents très violents et des pluies intenses. Elle se forme au-dessus des océans chauds.', e: '🌀' },
  { n: 'une éruption volcanique', d: 'De la roche fondue (la lave), des cendres et des gaz sortent d’un volcan.', e: '🌋' },
  { n: 'un tremblement de terre (séisme)', d: 'Le sol tremble brusquement parce que des morceaux de l’écorce terrestre bougent.', e: '🏚️' },
  { n: 'un tsunami', d: 'Une série de vagues géantes provoquée par un séisme sous la mer, qui envahit les côtes.', e: '🌊' },
  { n: 'une inondation', d: 'L’eau d’une rivière déborde et recouvre des terres et des maisons, souvent après de très fortes pluies.', e: '🏞️' },
  { n: 'une sécheresse', d: 'Il ne pleut pas pendant très longtemps : les sols se craquellent et les récoltes meurent.', e: '🏜️' },
  { n: 'un glissement de terrain', d: 'Un pan de colline ou de montagne glisse vers le bas, souvent après de fortes pluies.', e: '⛰️' },
];
function catastrophes(body, talk) {
  const host = h('div'); body.replaceChildren(h('div', { class: 'cl-grid' }, ...CATA.map((c) => h('div', { class: 'cl-mini' }, h('span', null, c.e), h('small', null, c.n)))), host);
  qcm(host, talk, shuffle(CATA).slice(0, 6).map((c) => ({ q: c.d + ' Qu’est-ce que c’est ?', opts: [c.n, ...shuffle(CATA.filter((x) => x !== c)).slice(0, 2).map((x) => x.n)], why: `C’est ${c.n}.` })),
    (ok) => { if (ok >= 5) { done('cata'); star(2); } host.append(h('button', { class: 'btn primary', type: 'button', onclick: () => catastrophes(body, talk) }, '🔁 Rejouer')); });
  talk('Lis bien la description et trouve la catastrophe naturelle.');
}

// ---------- 4. les gestes pour la planète ----------
const GESTES = [
  ['🚲', 'Aller à l’école à vélo ou à pied', 0, 'Pas de moteur, pas de CO₂ : excellent pour la planète et pour la santé !'], ['💡', 'Éteindre la lumière en quittant une pièce', 0, 'On économise l’électricité.'],
  ['🌳', 'Planter un arbre', 0, 'Les arbres absorbent le CO₂.'], ['🧥', 'Mettre un pull plutôt que monter le chauffage', 0, 'Moins de chauffage = moins d’énergie brûlée.'],
  ['🍎', 'Manger des fruits de saison et de chez nous', 0, 'Ils n’ont pas fait le tour du monde en avion ou en bateau.'], ['♻️', 'Trier ses déchets', 0, 'Le recyclage économise des matières premières et de l’énergie.'],
  ['🚿', 'Prendre une douche courte plutôt qu’un bain', 0, 'On économise l’eau et l’énergie pour la chauffer.'],
  ['🚗', 'Prendre la voiture pour 200 mètres', 1, 'Pour un si petit trajet, on peut marcher : la voiture rejette du CO₂.'], ['📺', 'Laisser la télé allumée sans la regarder', 1, 'C’est de l’électricité gaspillée.'],
  ['🥤', 'Utiliser une bouteille en plastique jetable chaque jour', 1, 'Une gourde réutilisable, c’est beaucoup mieux.'], ['🪟', 'Chauffer avec la fenêtre ouverte', 1, 'La chaleur s’en va dehors : quel gaspillage !'],
];
const gestes = (body, talk) => tri(body, talk, { intro: 'Ce geste est-il bon pour la planète ?', key: 'gestes', bins: ['👍 Bon geste', '👎 Mauvais geste'], items: GESTES, bravo: 'Chaque petit geste compte pour limiter le réchauffement !' });

// ---------- 5. le quiz ----------
const QUIZ = [
  { q: 'Qu’est-ce que l’effet de serre ?', opts: ['Des gaz qui retiennent une partie de la chaleur du Soleil autour de la Terre', 'Une serre pour faire pousser des tomates', 'Un trou dans le ciel'], why: 'Les gaz de l’atmosphère retiennent la chaleur, comme les vitres d’une serre.' },
  { q: 'Sans aucun effet de serre, la Terre serait…', opts: ['beaucoup trop froide', 'beaucoup trop chaude', 'exactement pareille'], why: 'Il ferait environ −18 °C : l’effet de serre naturel est utile. C’est son excès qui pose problème.' },
  { q: 'Quel gaz à effet de serre rejette-t-on en brûlant du pétrole ?', opts: ['le dioxyde de carbone (CO₂)', 'l’oxygène', 'l’hélium'], why: 'Brûler charbon, pétrole et gaz rejette du CO₂.' },
  { q: 'Pourquoi le niveau de la mer monte-t-il ?', opts: ['Les glaces fondent et l’eau chaude prend plus de place', 'Il pleut plus sur la mer', 'Les poissons sont plus nombreux'], why: 'Fonte des glaciers et dilatation de l’eau.' },
  { q: 'Pourquoi couper les forêts aggrave-t-il le réchauffement ?', opts: ['Les arbres absorbent le CO₂', 'Les arbres font de l’ombre au Soleil', 'Les arbres fabriquent de la pluie acide'], why: 'Moins d’arbres = plus de CO₂ dans l’air.' },
  { q: 'Quelle énergie est renouvelable ?', opts: ['le vent', 'le charbon', 'le pétrole'], why: 'Le vent ne s’épuise pas.' },
  { q: 'Quel animal est menacé par la fonte de la banquise ?', opts: ['l’ours polaire', 'le chameau', 'le pigeon'], why: 'L’ours polaire chasse sur la banquise.' },
  { q: 'Que se passe-t-il lors d’une sécheresse ?', opts: ['Il ne pleut pas pendant très longtemps', 'La mer envahit la côte', 'Le sol tremble'], why: 'Pas de pluie : les sols et les récoltes souffrent.' },
  { q: 'Un tsunami est provoqué le plus souvent par…', opts: ['un séisme sous la mer', 'un orage', 'la marée haute'], why: 'Un tremblement de terre sous l’océan soulève d’énormes vagues.' },
  { q: 'Quel geste aide à limiter le réchauffement ?', opts: ['Aller à l’école à vélo', 'Laisser les lumières allumées', 'Prendre l’avion pour les petits trajets'], why: 'Le vélo ne rejette pas de CO₂.' },
];
function quiz(body, talk) { const host = h('div'); body.replaceChildren(host); qcm(host, talk, shuffle(QUIZ).slice(0, 8), (ok) => { if (ok >= 7) { done('quiz'); star(3); } host.append(h('button', { class: 'btn primary', type: 'button', onclick: () => quiz(body, talk) }, '🔁 Rejouer')); }); }

export function open(tab = 'serre') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const T = [['serre', '🌍 L’effet de serre', serre], ['energies', '⚡ Les énergies', energies], ['cata', '🌋 Catastrophes naturelles', catastrophes], ['gestes', '🌱 Les bons gestes', gestes], ['quiz', '❓ Le quiz du climat', quiz]];
  const tabs = T.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'cl-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel cl-panel' }, UI.closeButton(), h('h2', null, '🌍 L’Observatoire du Climat'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'L’Observatoire du Climat', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); const st = ST(); head.replaceChildren(st.badge ? h('b', { class: 'tb-badge' }, '🌍 Gardienne du climat !') : h('small', { class: 'muted' }, `${Object.keys(st.ok).length}/5 défis réussis`));
    tabs.forEach((t, i) => t.classList.toggle('primary', T[i][0] === k)); T.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
