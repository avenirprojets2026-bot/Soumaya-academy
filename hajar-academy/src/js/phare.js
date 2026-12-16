// « Le secret du phare » version P2 pour Hajar : de la source à la mer en barque sur la grande carte illustrée (8 escales simples,
// histoire lue à voix haute). Adaptation de la page « Le secret du phare » de Papa.
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import { burst } from './workshop.js';
import { asset } from './asset.js';

const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); kids.forEach((c) => e.append(c)); return e; };
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ROUTE = 'M92 115 Q139 123 99 151 Q76 174 158 187 Q251 203 207 224 Q174 248 317 271 Q475 292 486 339 C467 369 346 399 478 458 Q550 490 579 525 C625 570 749 616 497 663 S403 775 546 790 Q633 806 491 884 L655 935';
// [titre, histoire, choix (textes ou points [x%, y%] sur la carte), bonne réponse, explication, indice, position sur le trajet]
const Q = [
  ['La grotte des sapins', 'Hajar, le phare s’est éteint ! Muezza a trouvé une petite barque près de la grotte. D’où sort l’eau de la rivière ?', ['💧 De la source', '🏖️ De la plage', '🚰 D’un robinet'], 0, 'C’est la source : l’endroit où l’eau sort de la terre. La rivière commence là !', 'Cherche le petit endroit où l’eau sort de la montagne.', 0],
  ['Deux rivières', 'Regarde la carte : une autre rivière arrive. Touche l’endroit où les deux rivières se rejoignent.', [[22, 21], [49, 34], [57, 51]], 1, 'Bravo ! Ici, deux rivières se rencontrent et continuent ensemble.', 'Cherche un Y bleu au milieu des champs.', 0.17],
  ['Les amis de la rivière', 'Dans la rivière, il y a de l’eau douce. Quel animal vit dans la rivière ?', ['🐟 Le poisson', '🐫 Le chameau', '🐧 Le pingouin'], 0, 'Les poissons nagent dans la rivière. Les canards et les grenouilles vivent aussi tout près.', 'Il faut un animal qui nage.', 339],
  ['Le pont fleuri', 'Une feuille tombe dans l’eau sous le pont. Où l’eau va-t-elle l’emmener ?', ['⛰️ Vers la montagne', '🌊 Vers la mer', '☁️ Dans le ciel'], 1, 'L’eau descend toujours : de la montagne vers la mer, comme sur un toboggan.', 'L’eau descend, elle ne remonte jamais.', 525],
  ['Le grand virage', 'La rivière fait un grand virage, comme un serpent. Combien de bords (de rives) a une rivière ?', ['1️⃣ Un', '2️⃣ Deux', '3️⃣ Trois'], 1, 'Une rivière a deux rives : une de chaque côté de l’eau.', 'Un bord à gauche, un bord à droite…', 0.65],
  ['La mer !', 'Muezza sent l’odeur du sel ! Touche l’endroit où la rivière entre dans la mer.', [[49, 34], [56, 51], [51, 84]], 2, 'Bravo ! Ici, la rivière entre dans la mer du Nord, la mer de la Belgique.', 'Regarde tout en bas, entre les deux plages.', 0.78],
  ['Les collines de sable', 'Sur la plage, le vent a fait des petites collines de sable. Comment s’appellent-elles ?', ['⛰️ Des montagnes', '🏜️ Des dunes', '🏰 Des châteaux'], 1, 'Ce sont les dunes. Elles protègent la côte du vent et de la mer.', 'Le mot commence par « du… ».', 0.92],
  ['Le secret du phare', 'Muezza gratte la porte. Une voix demande : « À quoi sert ma lumière, la nuit ? »', ['🛥️ À guider les bateaux', '🌞 À faire lever le soleil', '🍦 À chauffer les glaces'], 0, 'La lumière du phare aide les bateaux à voir la côte et à ne pas se perdre.', 'Pense aux bateaux sur la mer dans le noir.', 1]];

export function phare(body, talk) {
  let n = 0, done = false, busy = false, pos = 0, raf = 0;
  const route = sv('path', { d: ROUTE, fill: 'none', stroke: '#fff9cd', 'stroke-width': 5, 'stroke-dasharray': '6 12', 'stroke-linecap': 'round' });
  const beam = sv('path', { class: 'ph-beam', display: 'none', fill: '#fff9abac', d: 'M925 570 L30 440 L30 690Z' });
  const boat = sv('g', {}, sv('ellipse', { cy: 19, rx: 39, ry: 9, fill: '#06314766' }), sv('path', { d: 'M-23 6L0 -22L24 6', fill: '#df2482' }), sv('circle', { cx: -9, cy: -13, r: 18, fill: '#572e25' }), sv('circle', { cx: -9, cy: -11, r: 13, fill: '#ffcd9b' }),
    sv('path', { fill: '#ffcf44', d: 'M-22 -26l-3 -12 10 6 6 -11 6 11 10 -6 -3 12Z' }), sv('path', { d: 'M10 -6L11 -22L20 -16L30 -22L31 -6 Q22 9 10 -6', fill: '#ceb59c', stroke: '#563929', 'stroke-width': 3 }),
    sv('path', { stroke: '#302026', 'stroke-width': 4, 'stroke-linecap': 'round', d: 'M-14 -12h0M-4 -12h0M16 -9h0M25 -9h0' }), sv('path', { d: 'M-42 2Q0 10 44 0L27 22H-25Z', fill: '#a74b22', stroke: '#ffdc70', 'stroke-width': 5 }));
  const svg = sv('svg', { viewBox: '0 0 1000 1000' }, route, beam, boat);
  const pins = h('div', { class: 'ph-pins' });
  const map = h('div', { class: 'ph-map', style: `background-image:url(${asset('assets/vallee_phare.webp')})` }, svg, pins);
  const count = h('strong'), stars = h('span'), bar = h('div', { class: 'ph-bar' }), phase = h('small', { class: 'ph-phase' }), title = h('h3'), story = h('p'), choices = h('div', { class: 'ph-choices' }), fb = h('div', { class: 'ph-fb' });
  body.append(h('div', { class: 'ph-wrap hph' }, map, h('div', { class: 'ph-side' }, h('div', { class: 'ph-row' }, count, stars), bar, h('article', { class: 'ph-card', 'aria-live': 'polite' }, phase, title, story, choices, fb))));
  let L = 0; const pt = (t) => route.getPointAtLength(t * L);
  const place = (t) => { if (!L) return; const p = pt(t); boat.setAttribute('transform', `translate(${p.x} ${p.y}) scale(1.15)`); boat.style.opacity = Math.abs(p.y - 492) < 14 ? 0.15 : 1; };
  const btn = (s, f, parent = choices) => { const b = h('button', { class: 'btn', type: 'button', onclick: f }, s); parent.append(b); return b; };
  const clear = () => { choices.replaceChildren(); fb.replaceChildren(); pins.replaceChildren(); };
  const score = () => { const a = n + (done ? 1 : 0); count.textContent = `Escale ${n + 1} sur 8`; stars.textContent = `✦ ${a} / 8`; bar.replaceChildren(...Q.map((q, i) => h('i', { class: i < a ? 'on' : '' }))); };
  function render() {
    clear(); score(); place(pos); const [t, s, opts] = Q[n];
    phase.textContent = n < 6 ? '🚣 Le voyage de la rivière' : '🗼 Le littoral et le phare'; title.textContent = t; story.textContent = s; talk(s);
    opts.forEach((v, i) => { if (typeof v === 'string') btn(v, () => answer(i)).dataset.ok = i === Q[n][3] ? '1' : '0'; else { const b = btn('ABC'[i], () => answer(i), pins); b.className = 'ph-spot'; b.dataset.ok = i === Q[n][3] ? '1' : '0'; b.style.left = v[0] + '%'; b.style.top = v[1] + '%'; } });
    if (typeof opts[0] !== 'string') fb.textContent = 'Touche A, B ou C sur la carte.';
    btn('🔊 Réécouter', () => talk(s), fb);
  }
  function answer(i) {
    if (busy || done) return; const q = Q[n];
    if (i !== q[3]) { fb.textContent = '🐾 Essaie encore ! ' + q[5]; Sfx.tap(); talk('Essaie encore ! ' + q[5]); return; }
    done = true; clear(); score(); story.textContent = q[4]; phase.textContent = '✦ Bravo, Hajar !'; Sfx.win(); star(1); talk('Bravo ! ' + q[4]);
    if (n < 7) { const b = btn('🚣 On continue ➜', next); b.classList.add('primary'); b.dataset.testid = 'ph-next'; }
    else { story.textContent += ' Touche l’étoile sur le phare pour rallumer sa lumière !'; const b = btn('✦', finish, pins); b.className = 'ph-spot ph-lanterne'; b.style.left = '92%'; b.style.top = '57%'; b.setAttribute('aria-label', 'Allumer le phare'); b.dataset.testid = 'ph-lanterne'; }
  }
  function next() {
    busy = true; clear(); story.textContent = 'En route vers ' + Q[n + 1][0].toLowerCase() + '…';
    const start = performance.now(), end = Q[n + 1][6];
    const tick = (now) => { const t = Math.min(1, (now - start) / 1600); place(pos + (end - pos) * (0.5 - 0.5 * Math.cos(t * Math.PI))); if (t < 1) raf = requestAnimationFrame(tick); else { pos = end; n++; done = busy = false; render(); } };
    raf = requestAnimationFrame(tick);
  }
  function finish() {
    clear(); beam.removeAttribute('display'); title.textContent = 'La gardienne du phare';
    story.textContent = 'La lumière tourne à nouveau ! Muezza trouve une boussole dorée avec ton nom : « Hajar, capitaine du phare ». Un marin te fait coucou depuis son bateau !';
    const st = S.get(); st.phare = st.phare || {}; if (!st.phare.fini) { st.phare.fini = Date.now(); S.save(); star(3); }
    Sfx.win(); burst(body); talk('Le phare brille à nouveau ! Tu es la capitaine du phare !');
    btn('📖 Relire mes découvertes', carnet); btn('🔁 Rejouer', () => { n = 0; pos = 0; done = false; beam.setAttribute('display', 'none'); render(); });
  }
  function carnet() { const pages = Q.slice(0, n + Number(done)).map((q) => h('p', null, '✦ ' + q[4])); story.replaceChildren(h('b', null, '📖 Mon carnet de voyage'), ...pages); }
  // la longueur du tracé n'est connue qu'une fois le SVG affiché
  requestAnimationFrame(() => { L = route.getTotalLength(); for (const q of Q) if (q[6] > 1) { const y = q[6]; q[6] = Array.from({ length: 1001 }, (_, i) => i / 1000).find((t) => pt(t).y >= y); } render(); });
  return () => cancelAnimationFrame(raf);
}
