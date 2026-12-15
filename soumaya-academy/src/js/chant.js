// La scène des chants : Soumaya chante au micro pendant que la chanson joue.
// « nasheed » : vidéo YouTube intégrée (la chanson n'est jamais copiée dans le jeu) + Soumaya en caftan en boucle.
// « mandrin » : la vidéo chantée fournie par Karim (droits OK) est hébergée dans le jeu.
import { asset } from './asset.js';
import * as UI from './ui.js';
import { h, Sfx, Voice, burst, reussi } from './escales_kit.js';

const SONGS = {
  nasheed: {
    titre: '🎤 La scène des chants', sous: 'Dans le jardin de la Sagesse, Soumaya prend le micro, en caftan.',
    chanson: '« Jeune frère musulman » — Le Silence des Mosquées', yt: 'cefPmOzbUrc', loop: 'assets/cine/chant_caftan.webm', poster: 'assets/escales/chant_caftan.webp', ok: 'chant-nasheed',
  },
  mandrin: {
    titre: '🎤 Soumaya chante la complainte de Mandrin', sous: 'La vraie chanson, avec les gravures d’époque : Soumaya chante avec elle !',
    chanson: '« La complainte de Mandrin »', src: 'assets/mandrin/complainte_chantee.mp4', loop: 'assets/cine/chant_mandrin.webm', poster: 'assets/mandrin/chant_mandrin.webp', ok: 'chant-mandrin',
  },
};

export function open(k = 'nasheed') {
  const s = SONGS[k] || SONGS.nasheed; Voice.hush();
  const v = h('video', { class: 'ch-loop', muted: true, loop: true, playsinline: '', preload: 'auto', poster: asset(s.poster), src: asset(s.loop), 'data-testid': 'ch-loop' });
  v.muted = true;
  const spark = h('div', { class: 'ch-spark' });
  const scene = h('div', { class: 'ch-scene' }, v, spark, h('div', { class: 'ch-now' }, '🎶 ', s.chanson));
  const frame = h('div', { class: 'ch-yt', 'data-testid': 'ch-yt' }, h('div', { class: 'ch-yt-wait' }, '▶ La chanson apparaîtra ici'));
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  let on = false;
  const start = h('button', { class: 'btn primary', type: 'button', 'data-testid': 'ch-start' }, '🎤 Chanter avec Soumaya');
  const stop = h('button', { class: 'btn', type: 'button', 'data-testid': 'ch-stop' }, '⏹️ Arrêter');
  const clap = h('button', { class: 'btn', type: 'button', onclick: () => { Sfx.win(); burst(scene); } }, '👏 Bravo Soumaya !');
  start.onclick = () => {
    on = true; scene.classList.add('on'); v.play().catch(() => {});
    if (s.src) { const m = h('video', { class: 'ch-src', src: asset(s.src), controls: '', playsinline: '', autoplay: '', 'data-testid': 'ch-src' }); frame.replaceChildren(m); m.play().catch(() => {}); m.onended = () => stop.onclick(); } else frame.replaceChildren(h('iframe', { src: `https://www.youtube-nocookie.com/embed/${s.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1`, title: s.chanson, allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin' }));
    say.textContent = 'Prends ton micro (ou ta brosse à cheveux !) et chante avec Soumaya 🎶'; reussi(s.ok, scene);
  };
  stop.onclick = () => { frame.querySelectorAll('video').forEach((m) => m.pause()); on = false; scene.classList.remove('on'); v.pause(); frame.replaceChildren(h('div', { class: 'ch-yt-wait' }, '▶ La chanson apparaîtra ici')); say.textContent = ''; };
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel es-panel ch-panel' }, UI.closeButton(), h('h2', null, s.titre), h('small', { class: 'muted' }, s.sous),
    h('div', { class: 'ch-grid' }, scene, frame), h('div', { class: 'actions wrap' }, start, stop, clap), say),
  { label: s.titre, onClose: () => { v.pause(); frame.querySelectorAll('video').forEach((m) => m.pause()); frame.replaceChildren(); void on; } });
}
