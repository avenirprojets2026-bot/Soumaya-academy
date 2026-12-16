// « Het geheim van de molen » : l'histoire de Papa (page intégrée) + « Luister en zoek », mission d'écoute en néerlandais :
// Soumaya entend une consigne et doit toucher le bon endroit du décor (3 décors du moulin, 12 consignes).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst } from './workshop.js';
import { asset } from './asset.js';

const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
// consignes enregistrées (voix flamande) : assets/voice/nl/molen/mNN.ogg — sinon voix néerlandaise de l'appareil
const REC = new Set();
function speakNL(text) {
  try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text);
    const v = speechSynthesis.getVoices().filter((x) => /^nl/i.test(x.lang)).sort((a, b) => (/BE/i.test(b.lang) ? 1 : 0) - (/BE/i.test(a.lang) ? 1 : 0))[0];
    u.lang = v ? v.lang : 'nl-BE'; if (v) u.voice = v; u.rate = 0.8; speechSynthesis.speak(u); } catch (e) { /* sans voix */ }
}
let cur = null;
function sayNL(i, text) {
  if (!Sfx.soundOn()) return; Voice.stop(); try { cur?.pause(); } catch (e) { /* */ }
  if (REC.has(i)) { cur = new Audio(asset(`assets/voice/nl/molen/m${String(i + 1).padStart(2, '0')}.ogg`)); cur.play().catch(() => speakNL(text)); } else speakNL(text);
}
// [décor, consigne NL, traduction FR, cible x, y (fractions de l'image), rayon]
const M = [
  [0, 'Zoek de kleine kat.', 'Cherche le petit chat.', 0.746, 0.23, 0.07],
  [0, 'Klik op de rode brievenbus.', 'Touche la boîte aux lettres rouge.', 0.522, 0.33, 0.07],
  [0, 'Waar zijn de gele tulpen?', 'Où sont les tulipes jaunes ?', 0.06, 0.26, 0.08],
  [0, 'Waar is de molen?', 'Où est le moulin ?', 0.17, 0.2, 0.06],
  [1, 'Zoek de kat in de mand.', 'Cherche le chat dans le panier.', 0.476, 0.56, 0.08],
  [1, 'Klik op de brug.', 'Touche le pont.', 0.65, 0.41, 0.08],
  [1, 'Waar is de roze helm?', 'Où est le casque rose ?', 0.29, 0.13, 0.08],
  [1, 'Fiets naar de molen!', 'Roule jusqu’au moulin !', 0.92, 0.17, 0.08],
  [2, 'Klik op de grote klok.', 'Touche la grande horloge.', 0.165, 0.18, 0.1],
  [2, 'Zoek de kleine kat.', 'Cherche le petit chat.', 0.19, 0.74, 0.07],
  [2, 'Waar is de zandloper?', 'Où est le sablier ?', 0.966, 0.75, 0.05],
  [2, 'Open de schatkist!', 'Ouvre le coffre au trésor !', 0.38, 0.74, 0.1]];
const DECOR = ['assets/molen/molen0.webp', 'assets/molen/molen1.webp', 'assets/molen/molen2.webp'];
const NOM = ['🏠 In de kamer', '🚲 Op de fiets', '⚙️ In de molen'];

function luister(body, talk) {
  let n = 0, miss = 0, ok = 0, lock = false;
  const img = h('img', { class: 'ml-img', alt: '', draggable: 'false' });
  const ring = h('i', { class: 'ml-ring' });
  const scene = h('div', { class: 'ml-scene' }, img, ring);
  const head = h('div', { class: 'ml-head' }), nl = h('b', { class: 'ml-nl' }), fr = h('div', { class: 'ml-fr' });
  const again = h('button', { class: 'btn small', type: 'button', 'data-testid': 'ml-again', onclick: () => sayNL(n, M[n][1]) }, '🔊 Nog een keer');
  const bar = h('div', { class: 'ph-bar' });
  body.append(h('div', { class: 'ml-wrap' }, h('div', { class: 'ml-top' }, head, again), bar, scene, h('div', { class: 'ml-say' }, nl, fr)));
  const score = () => bar.replaceChildren(...M.map((_, i) => h('i', { class: i < n ? 'on' : '' })));
  function show() {
    const [d, t] = M[n]; miss = 0; lock = false; ring.style.display = 'none';
    if (img.dataset.d !== String(d)) { img.src = asset(DECOR[d]); img.dataset.d = d; }
    head.textContent = `${NOM[d]} · ${n + 1}/${M.length}`; nl.textContent = '🎧 Luister…'; fr.textContent = '';
    score(); talk('Écoute la consigne en néerlandais, puis touche le bon endroit !', false); setTimeout(() => sayNL(n, t), 350);
  }
  scene.addEventListener('click', (e) => {
    if (lock || n >= M.length) return; const r = img.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const [, t, f, tx, ty, rad] = M[n]; const dx = x - tx, dy = (y - ty) * (r.height / r.width);
    if (Math.hypot(dx, dy) <= rad) {
      lock = true; ok += miss === 0 ? 1 : 0; Sfx.ok(); star(1);
      ring.style.left = tx * 100 + '%'; ring.style.top = ty * 100 + '%'; ring.style.width = rad * 200 + '%'; ring.style.display = 'block';
      nl.textContent = '✅ ' + t; fr.textContent = f; talk('Goed zo ! « ' + t + ' » veut dire : ' + f, false);
      setTimeout(() => { n++; if (n < M.length) show(); else fin(); }, 2200);
    } else {
      miss++; Sfx.ko();
      if (miss === 1) { nl.textContent = '🙈 Nee, probeer opnieuw!'; sayNL(n, 'Nee. ' + t); }
      else { nl.textContent = t; fr.textContent = '💡 ' + f; talk('Indice : ' + f, false); sayNL(n, t); }
    }
  });
  function fin() {
    score(); lock = true; ring.style.display = 'none'; img.src = asset(DECOR[2]);
    head.textContent = '🌷 Goed gedaan, Soumaya!'; nl.textContent = `Tu as réussi ${ok} consignes sur ${M.length} du premier coup !`;
    fr.textContent = 'Le coffre s’ouvre et les ailes du moulin se remettent à tourner. Muezza ronronne de fierté.';
    const st = S.get(); st.molen = st.molen || {}; if (!st.molen.luister || ok > st.molen.luister) { st.molen.luister = ok; S.save(); }
    if (ok >= 10) star(2); Sfx.win(); burst(body); talk('Goed gedaan ! Tu comprends très bien le néerlandais !', false); speakNL('Goed gedaan, Soumaya!');
    again.replaceWith(h('button', { class: 'btn small primary', type: 'button', onclick: () => { n = 0; ok = 0; body.replaceChildren(); luister(body, talk); } }, '🔁 Rejouer'));
  }
  show();
}

export function open(tab = 'histoire') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div');
  const T = [['histoire', '📜 L’histoire du moulin'], ['luister', '🎧 Luister en zoek']];
  const tabs = T.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'ml-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel es-panel pg-panel' }, UI.closeButton(), h('h2', null, '🏡 Het geheim van de molen'), h('div', { class: 'actions wrap' }, ...tabs), body, say),
    { label: 'Le secret du moulin', onClose: () => { Voice.stop(); try { speechSynthesis.cancel(); cur?.pause(); } catch (e) { /* */ } } });
  function go(k) {
    try { speechSynthesis.cancel(); cur?.pause(); } catch (e) { /* */ } tabs.forEach((t, i) => t.classList.toggle('primary', T[i][0] === k)); body.replaceChildren(); say.textContent = '';
    if (k === 'histoire') body.append(h('iframe', { class: 'pg-frame', src: 'assets/molen/index.html', title: 'Le secret du moulin', allow: 'microphone' }));
    else luister(body, talk);
  }
  go(tab);
}
