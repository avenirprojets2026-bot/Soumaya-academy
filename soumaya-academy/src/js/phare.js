// « Le secret du phare » : de la source à la mer en barque sur une grande carte illustrée (8 escales : source, confluent,
// affluent, aval, méandre, embouchure, dune, phare). Version intégrée de la page « Soumaya • Le secret du phare » de Papa.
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
  ['La grotte des sapins', 'Soumaya, le phare s’est éteint ! Muezza a trouvé une barque près de la grotte. Comment appelle-t-on l’endroit où l’eau sort de terre et donne naissance au cours d’eau ?', ['Le pont', 'La source', 'La plage'], 1, 'La source est le point de départ du cours d’eau.', 'Cherche le mot qui désigne une origine.', 0],
  ['Deux chemins d’eau', 'Muezza voit un autre cours d’eau arriver par la droite. Touche sur la carte le confluent, là où les deux cours d’eau se rejoignent.', [[22, 21], [49, 34], [57, 51]], 1, 'Le confluent est le point de rencontre de deux cours d’eau.', 'Cherche un Y bleu au milieu des champs.', 0.17],
  ['Un invité dans la vallée', 'Le petit cours d’eau qui arrive des champs se jette dans celui de Soumaya. Comment s’appelle-t-il ?', ['Un affluent', 'Une rive', 'Un canal souterrain'], 0, 'Un affluent est un cours d’eau qui se jette dans un autre.', 'La rive est le bord. Ici, on cherche le nom du cours d’eau.', 339],
  ['Le pont fleuri', 'Un message flotte sous le pont. Il suit le courant vers la mer. Dans quelle direction va-t-il ?', ['Vers l’amont', 'Vers la source', 'Vers l’aval'], 2, 'L’aval suit le sens du courant. L’amont est du côté de la source.', 'L’amont te ramènerait vers les sapins.', 525],
  ['Le grand virage', 'Le message dit « Suis la courbe après le pont. » Quel nom donne-t-on à une grande courbe du cours d’eau ?', ['Un méandre', 'Une île', 'Une cascade'], 0, 'Un méandre est un virage dessiné par un cours d’eau.', 'Imagine le tracé d’un grand S.', 0.65],
  ['Un goût de sel', 'Muezza aperçoit un voilier ! Touche sur la carte l’embouchure, là où le cours d’eau débouche dans la mer du Nord.', [[49, 34], [56, 51], [51, 84]], 2, 'Ici, l’embouchure est le passage du fleuve à la mer.', 'Regarde entre les deux plages.', 0.78],
  ['Le sable qui voyage', 'Nous voici sur le littoral, là où la terre rencontre la mer. Le vent a empilé du sable derrière la plage. Que forme ce sable ?', ['Une falaise', 'Une dune', 'Un affluent'], 1, 'Les dunes sont des reliefs de sable formés par le vent.', 'Regarde les petites collines blondes au pied du phare.', 0.92],
  ['Le secret du phare', 'Muezza gratte la porte. Une voix demande : « Pourquoi les marins cherchent-ils ma lumière dans la nuit ? »', ['Pour connaître la température', 'Pour faire lever le soleil', 'Pour se repérer près des côtes'], 2, 'La lumière du phare aide les marins à se repérer.', 'Pense à un point de repère visible de loin.', 1]];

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
  body.append(h('div', { class: 'ph-wrap' }, map, h('div', { class: 'ph-side' }, h('div', { class: 'ph-row' }, count, stars), bar, h('article', { class: 'ph-card', 'aria-live': 'polite' }, phase, title, story, choices, fb))));
  let L = 0; const pt = (t) => route.getPointAtLength(t * L);
  const place = (t) => { if (!L) return; const p = pt(t); boat.setAttribute('transform', `translate(${p.x} ${p.y}) scale(1.15)`); boat.style.opacity = Math.abs(p.y - 492) < 14 ? 0.15 : 1; };
  const btn = (s, f, parent = choices) => { const b = h('button', { class: 'btn', type: 'button', onclick: f }, s); parent.append(b); return b; };
  const clear = () => { choices.replaceChildren(); fb.replaceChildren(); pins.replaceChildren(); };
  const score = () => { const a = n + (done ? 1 : 0); count.textContent = `Escale ${n + 1} sur 8`; stars.textContent = `✦ ${a} / 8`; bar.replaceChildren(...Q.map((q, i) => h('i', { class: i < a ? 'on' : '' }))); };
  function render() {
    clear(); score(); place(pos); const [t, s, opts] = Q[n];
    phase.textContent = n < 6 ? '🚣 Le voyage de la rivière' : '🗼 Le littoral et le phare'; title.textContent = t; story.textContent = s; talk(s, false);
    opts.forEach((v, i) => { if (typeof v === 'string') btn(v, () => answer(i)).dataset.ok = i === Q[n][3] ? '1' : '0'; else { const b = btn('ABC'[i], () => answer(i), pins); b.className = 'ph-spot'; b.dataset.ok = i === Q[n][3] ? '1' : '0'; b.style.left = v[0] + '%'; b.style.top = v[1] + '%'; } });
    if (typeof opts[0] !== 'string') fb.textContent = 'Choisis A, B ou C sur le paysage.';
  }
  function answer(i) {
    if (busy || done) return; const q = Q[n];
    if (i !== q[3]) { fb.textContent = '🐾 ' + q[5]; Sfx.tap(); return; }
    done = true; clear(); score(); story.textContent = q[4]; phase.textContent = '✦ Bravo, Soumaya !'; Sfx.win(); star(1); talk('Bravo ! ' + q[4], false);
    if (n < 7) { const b = btn('Descendre la rivière ➜', next); b.classList.add('primary'); b.dataset.testid = 'ph-next'; }
    else { story.textContent += ' Touche la lanterne pour ouvrir la cachette de Muezza.'; const b = btn('✦', finish, pins); b.className = 'ph-spot ph-lanterne'; b.style.left = '92%'; b.style.top = '57%'; b.setAttribute('aria-label', 'Allumer le phare'); b.dataset.testid = 'ph-lanterne'; }
  }
  function next() {
    busy = true; clear(); story.textContent = 'En route vers ' + Q[n + 1][0].toLowerCase() + '…';
    const start = performance.now(), end = Q[n + 1][6];
    const tick = (now) => { const t = Math.min(1, (now - start) / 1600); place(pos + (end - pos) * (0.5 - 0.5 * Math.cos(t * Math.PI))); if (t < 1) raf = requestAnimationFrame(tick); else { pos = end; n++; done = busy = false; render(); } };
    raf = requestAnimationFrame(tick);
  }
  function finish() {
    clear(); beam.removeAttribute('display'); title.textContent = 'La gardienne du phare';
    story.textContent = 'La lentille pivote. Derrière elle, Muezza découvre une boussole gravée « Soumaya, capitaine des huit escales ». Sur le pont du voilier, un marin te fait signe !';
    const st = S.get(); st.phare = st.phare || {}; if (!st.phare.fini) { st.phare.fini = Date.now(); S.save(); star(3); }
    Sfx.win(); burst(body); talk('Le phare brille à nouveau ! Tu es la capitaine des huit escales !', false);
    btn('📖 Relire mes découvertes', carnet); btn('🔁 Rejouer', () => { n = 0; pos = 0; done = false; beam.setAttribute('display', 'none'); render(); });
  }
  function carnet() { const pages = Q.slice(0, n + Number(done)).map((q) => h('p', null, '✦ ' + q[4])); story.replaceChildren(h('b', null, '📖 Mon carnet de voyage'), ...pages); }
  // la longueur du tracé n'est connue qu'une fois le SVG affiché
  requestAnimationFrame(() => { L = route.getTotalLength(); for (const q of Q) if (q[6] > 1) { const y = q[6]; q[6] = Array.from({ length: 1001 }, (_, i) => i / 1000).find((t) => pt(t).y >= y); } render(); });
  return () => cancelAnimationFrame(raf);
}
