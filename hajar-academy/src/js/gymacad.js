// La Gym Academy de Hajar : même salle que Soumaya, Hajar en justaucorps violet. 7 vidéos 3D + petites questions P2.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Voice from './voice.js';
import { qcm, burst } from './workshop.js';
import { asset } from './asset.js';

const AGRES = [
  ['vestiaire', '👚 Le vestiaire', 'Hajar enfile son justaucorps violet à paillettes !', [{ q: 'Hajar a 3 chouchous lilas et 2 chouchous violets. Combien en tout ?', opts: ['5', '4', '6'], why: '3 + 2 = 5.' }]],
  ['poutre', '📐 La poutre', 'Sur la poutre, il faut garder l’équilibre.', [{ q: 'La poutre mesure 5 mètres. Hajar a marché 2 mètres. Combien de mètres reste-t-il ?', opts: ['3 m', '2 m', '7 m'], why: '5 − 2 = 3 mètres.' }]],
  ['barres', '🔄 Les barres', 'Hajar tourne autour de la barre !', [{ q: 'Il y a 2 barres. Hajar fait 3 tours sur chaque barre. Combien de tours en tout ?', opts: ['6', '5', '9'], why: '3 + 3 = 6 tours.' }]],
  ['sol', '🤸 Le tapis', 'Une roulade, une roue, un pont… bravo Hajar !', [{ q: 'Quelle figure se fait avec le dos en arc ?', opts: ['Le pont', 'La roulade', 'La roue'], why: 'Pour le pont, le dos se courbe comme un arc.' }, { q: 'Roulade, roue, pont : combien de figures ?', opts: ['3', '2', '4'], why: 'Il y a 3 figures.' }]],
  ['trampo', '🏅 Le trampoline', 'Hop, hop, toujours plus haut !', [{ q: 'Hajar saute 10 fois, puis encore 5 fois. Combien de sauts ?', opts: ['15', '10', '50'], why: '10 + 5 = 15 sauts.' }]],
  ['zumba', '💃 La zumba', 'On danse avec le petit chat !', [{ q: 'La zumba commence à 3 heures et dure 1 heure. À quelle heure finit-elle ?', opts: ['À 4 heures', 'À 2 heures', 'À 5 heures'], why: '3 heures + 1 heure = 4 heures.' }]],
  ['ruban', '🎀 Le ruban', 'Le ruban dessine un cœur dans l’air.', [{ q: 'Un cœur a-t-il un axe de symétrie ?', opts: ['Oui, un', 'Non, aucun', 'Oui, quatre'], why: 'Si on plie un cœur au milieu, les deux moitiés se superposent : 1 axe.' }]],
];

export function open(tab) {
  Voice.stop();
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' }); const talk = (t, v = true) => { say.textContent = t; if (v) Voice.speak(t); };
  const body = h('div'); let bt = [];
  const go = (k) => {
    body.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { /* ignoré */ } });
    const a = AGRES.find((x) => x[0] === k) || AGRES[0]; bt.forEach((b, j) => b.classList.toggle('primary', AGRES[j][0] === a[0])); say.textContent = '';
    const z = h('div');
    body.replaceChildren(h('p', { class: 'prompt' }, a[2]), h('video', { class: 'hg-vid', src: asset(`assets/cine/hgym_${a[0]}.webm`), controls: '', playsinline: '', autoplay: '' }), z);
    qcm(z, talk, a[3], (ok) => { if (ok >= a[3].length) { const b = S.get(); b.gymacad = b.gymacad || {}; if (!b.gymacad[a[0]]) { b.gymacad[a[0]] = 1; b.bonusStars = (b.bonusStars || 0) + 1; S.save(); } burst(body); } });
  };
  bt = AGRES.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'hg-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel hg-panel', style: `--hg-bg:url(${asset('assets/scenes/gym_hajar.webp')})` }, UI.closeButton(), h('h2', null, '🤸‍♀️ La Gym Academy de Hajar'), h('div', { class: 'actions wrap' }, ...bt), body, say),
    { label: 'La Gym Academy', onClose: () => { Voice.stop(); body.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { /* ignoré */ } }); } });
  go(tab || 'vestiaire');
}
