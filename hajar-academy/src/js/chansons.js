// Les chansons de Hajar : lecteur YouTube intégré (rien n'est copié, la vidéo reste sur YouTube).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as Voice from './voice.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import { burst, shuffle, qcm } from './workshop.js';

const CHANSONS = { espoir: { yt: 'dRvpz02oGtw', t: 'Espoir', a: 'Le Silence des Mosquées', d: 'Un chant doux qui parle d’espoir. Écoute-le bien au calme, avec Papa, Soumaya et Zakaria. 💜' },
  soubhanallah: { yt: 'FrSW9wv0hPs', t: 'Wa Soubhanallah', a: 'Le Silence des Mosquées', d: 'Un chant pour dire merci à Allah et se rappeler Ses beaux noms. Chante-le avec ta famille ! 💜' } };
// Exercices de français P2 inspirés de l'ambiance du chant (voyage, désert, étoiles, espoir) — phrases 100 % originales.
const CONJ = [
  { q: 'Aujourd’hui, Hajar ___ dans le désert.', opts: ['marche', 'marches', 'marchent'], why: 'Hajar = elle → elle marche.' },
  { q: 'Nous ___ un grand voyage.', opts: ['faisons', 'fais', 'font'], why: 'Nous faisons.' },
  { q: 'Tu ___ une étoile dans le ciel.', opts: ['regardes', 'regarde', 'regardons'], why: 'Tu regardes (avec un s).' },
  { q: 'Les chameaux ___ fatigués.', opts: ['sont', 'est', 'es'], why: 'Ils sont : le verbe être au pluriel.' },
  { q: 'Je ___ courageuse !', opts: ['suis', 'es', 'est'], why: 'Je suis : le verbe être avec « je ».' },
  { q: 'Soumaya ___ une gourde d’eau.', opts: ['a', 'as', 'ont'], why: 'Elle a : le verbe avoir.' },
  { q: 'Vous ___ un beau chapeau.', opts: ['avez', 'avons', 'ont'], why: 'Vous avez.' },
  { q: 'J’___ une lampe pour la nuit.', opts: ['ai', 'as', 'a'], why: 'J’ai : le verbe avoir avec « je ».' },
  { q: 'Demain, nous ___ à l’oasis.', opts: ['irons', 'allons', 'sommes allés'], why: '« Demain » = le futur : nous irons.' },
  { q: 'Demain, j’___ voir les dunes.', opts: ['irai', 'vais', 'suis allée'], why: '« Demain » = le futur : j’irai.' },
  { q: 'Hier, Zakaria ___ le soleil se coucher.', opts: ['a regardé', 'regardera', 'regarde'], why: '« Hier » = le passé : il a regardé.' },
  { q: 'Maintenant, je ___ à la maison.', opts: ['rentre', 'rentrerai', 'suis rentrée'], why: '« Maintenant » = le présent : je rentre.' },
  { q: 'Ils ___ au bout du chemin.', opts: ['vont', 'va', 'allons'], why: 'Ils vont : le verbe aller au pluriel.' },
  { q: 'Tu ___ chanter avec moi ?', opts: ['vas', 'va', 'vais'], why: 'Tu vas.' },
];
const NATURE = [['marche', 'un verbe', 'Hajar marche sur le sable.'], ['dune', 'un nom', 'La dune est très haute.'], ['doux', 'un adjectif', 'Le vent est doux.'], ['chante', 'un verbe', 'Soumaya chante le soir.'],
  ['étoile', 'un nom', 'Une étoile brille.'], ['brillante', 'un adjectif', 'La lune est brillante.'], ['dort', 'un verbe', 'Le chameau dort.'], ['chemin', 'un nom', 'Le chemin est long.'], ['petit', 'un adjectif', 'Zakaria a un petit sac.']];
const GENRE = [['oasis', 'une'], ['soleil', 'un'], ['étoile', 'une'], ['voyage', 'un'], ['lune', 'une'], ['chameau', 'un'], ['tente', 'une'], ['sable', 'un'], ['prière', 'une'], ['nuage', 'un']];
const PLUR = [['une dune', 'des dunes'], ['un chameau', 'des chameaux'], ['une étoile', 'des étoiles'], ['un ange', 'des anges'], ['un voyage', 'des voyages'], ['un oiseau', 'des oiseaux']];
const ORDRE = ['Hajar regarde les étoiles.', 'Le soleil se lève sur les dunes.', 'Soumaya donne de l’eau au chameau.', 'Nous marchons vers l’oasis.', 'Zakaria fait un vœu ce soir.', 'Le vent souffle sur le sable.', 'Je garde l’espoir dans mon cœur.', 'La lune éclaire la tente.'];
const VOCA = [
  { q: 'Le contraire de « jour » ?', opts: ['nuit', 'soleil', 'matin'], why: 'Le jour ↔ la nuit.' },
  { q: 'Le contraire de « haut » ?', opts: ['bas', 'grand', 'loin'], why: 'Haut ↔ bas.' },
  { q: 'Le contraire de « triste » ?', opts: ['joyeux', 'fatigué', 'calme'], why: 'Triste ↔ joyeux.' },
  { q: 'Le contraire de « commencer » ?', opts: ['finir', 'partir', 'courir'], why: 'Commencer ↔ finir.' },
  { q: 'Un endroit avec de l’eau et des palmiers dans le désert ?', opts: ['une oasis', 'une dune', 'une tente'], pic: () => h('span', { class: 'ch-big' }, '🌴'), why: 'C’est une oasis.' },
  { q: 'Une colline de sable ?', opts: ['une dune', 'une vague', 'une grotte'], pic: () => h('span', { class: 'ch-big' }, '🏜️'), why: 'C’est une dune.' },
  { q: 'L’animal qui traverse le désert avec ses bosses ?', opts: ['le chameau', 'le cheval', 'le zèbre'], pic: () => h('span', { class: 'ch-big' }, '🐪'), why: 'Le chameau (ou le dromadaire).' },
  { q: '« Espérer », c’est…', opts: ['attendre une belle chose', 'avoir peur', 'dormir'], why: 'Espérer = attendre une chose qu’on aime, avec confiance. C’est l’espoir !' },
  { q: 'Quel mot est de la même famille que « voyage » ?', opts: ['voyageur', 'voiture', 'visage'], why: 'Voyage → voyager → voyageur.' },
  { q: 'Range dans l’ordre alphabétique : quel mot vient en premier ?', opts: ['ange', 'dune', 'soleil'], why: 'a vient avant d et s.' },
];
const ST = () => { const b = S.get(); return b.chansonFr || (b.chansonFr = {}); };
const done = (k) => { ST()[k] = 1; S.save(); };
const encore = (body, fn) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: fn }, '🔁 Encore')));
function conj(body, talk) {
  const host = h('div'); const L = shuffle(CONJ).slice(0, 6);
  body.replaceChildren(h('p', { class: 'prompt' }, '🔤 Choisis la bonne forme du verbe. Regarde bien qui fait l’action… et quand !'), host);
  talk('Conjugaison ! Choisis la bonne forme du verbe.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('conj'); Sfx.win(); burst(body); } encore(body, () => conj(body, talk)); });
}
function gram(body, talk) {
  const host = h('div'); const n = shuffle(NATURE).slice(0, 3), g = shuffle(GENRE).slice(0, 2), pl = shuffle(PLUR)[0];
  const L = shuffle([
    ...n.map(([m, nat, ph]) => ({ q: `Dans « ${ph} », le mot « ${m} » est…`, opts: [nat, ...['un nom', 'un verbe', 'un adjectif'].filter((x) => x !== nat)], why: nat === 'un verbe' ? `« ${m} » dit ce que l’on fait : c’est un verbe.` : nat === 'un nom' ? `On peut dire « le » ou « la » devant « ${m} » : c’est un nom.` : `« ${m} » dit comment est la chose : c’est un adjectif.` })),
    ...g.map(([m, d]) => ({ q: `On dit « ___ ${m} » ?`, opts: [d, d === 'un' ? 'une' : 'un'], why: `On dit « ${d} ${m} » : ${d === 'un' ? 'masculin' : 'féminin'}.` })),
    { q: `Au pluriel, « ${pl[0]} » devient…`, opts: [pl[1], pl[1].slice(0, -1), pl[1].endsWith('x') ? pl[1].slice(0, -1) + 's' : pl[0] + 's'], why: `${pl[1]} : n’oublie pas la marque du pluriel !` },
  ]);
  body.replaceChildren(h('p', { class: 'prompt' }, '📚 Nom, verbe ou adjectif ? Un ou une ? Singulier ou pluriel ?'), host);
  talk('Grammaire ! Trouve la nature des mots, le genre et le pluriel.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('gram'); Sfx.win(); burst(body); } encore(body, () => gram(body, talk)); });
}
function ordre(body, talk) {
  const L = shuffle(ORDRE).slice(0, 4); let i = 0, ok = 0; const zone = h('div');
  const show = () => {
    if (i >= L.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🧩 ${ok} / ${L.length} phrases bien construites !`)); if (ok >= 3) { done('ordre'); Sfx.win(); burst(body); } encore(body, () => ordre(body, talk)); return; }
    const ph = L[i]; const mots = ph.replace(/\.$/, '').split(' '); mots[mots.length - 1] += '.'; let pris = []; let essais = 0;
    const ligne = h('div', { class: 'cf-ligne', 'data-testid': 'cf-ligne' }), banque = h('div', { class: 'cf-banque' }), fb = h('p', { class: 'muted' });
    const draw = () => { ligne.replaceChildren(...pris.map((m) => h('span', { class: 'cf-mot pris' }, m)));
      if (pris.length === mots.length) { const g = pris.join(' ') === ph; essais++;
        if (g) { ok += essais === 1 ? 1 : 0; Sfx.coin(); burst(zone); fb.textContent = 'Bravo ! Majuscule au début, point à la fin. ✨'; Voice.speak(ph); i++; setTimeout(show, 1800); }
        else { Sfx.tap(); fb.textContent = essais >= 2 ? `La phrase était : ${ph}` : 'Presque ! Recommence : la majuscule montre le premier mot.'; if (essais >= 2) { i++; setTimeout(show, 2600); } else setTimeout(reset, 1200); } } };
    const reset = () => { pris = []; banque.replaceChildren(...shuffle(mots.map((m, k) => [m, k])).map(([m]) => { const b = h('button', { class: 'btn cf-mot', type: 'button', onclick: () => { b.disabled = true; pris.push(m); draw(); } }, m); return b; })); draw(); };
    zone.replaceChildren(h('p', { class: 'prompt' }, `🧩 Remets les mots dans l’ordre pour faire une phrase. (${i + 1}/${L.length})`), ligne, banque, h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: reset }, '↩️ Effacer')), fb);
    reset(); };
  body.replaceChildren(zone); talk('Remets les mots dans l’ordre. Le mot avec la majuscule commence la phrase !'); show();
}
function voca(body, talk) {
  const host = h('div'); const L = shuffle(VOCA).slice(0, 6);
  body.replaceChildren(h('p', { class: 'prompt' }, '🌙 Les mots du voyage : contraires, familles et définitions.'), host);
  talk('Vocabulaire ! Les mots du voyage dans le désert.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('voca'); Sfx.win(); burst(body); } encore(body, () => voca(body, talk)); });
}
function ecoute(body, c) {
  const q = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1', playsinline: '1' });
  body.replaceChildren(h('div', { class: 'lb-player' }, h('iframe', { src: `https://www.youtube-nocookie.com/embed/${c.yt}?${q}`, title: `${c.t} — ${c.a}`, allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin' }),
    h('a', { class: 'lb-yt', href: `https://youtu.be/${c.yt}`, target: '_blank', rel: 'noopener' }, 'La vidéo ne s’affiche pas ? Ouvrir sur YouTube ↗')),
  h('p', null, c.d), h('p', { class: 'muted' }, '✏️ Après la chanson, essaie les exercices de français juste au-dessus !'));
}
export function open(id = 'espoir') {
  const c = CHANSONS[id] || CHANSONS.espoir; Voice.stop();
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' }); const talk = (t, v = true) => { say.textContent = t; if (v) Voice.speak(t); };
  const body = h('div'), head = h('small', { class: 'muted' });
  const TABS = [['ecoute', '🎵 Écouter', () => ecoute(body, c)], ['conj', '🔤 Conjugaison', conj], ['gram', '📚 Grammaire', gram], ['ordre', '🧩 Phrases', ordre], ['voca', '🌙 Vocabulaire', voca]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'cf-tab-' + k, onclick: () => go(k) }, l));
  function go(k) { Voice.stop(); head.textContent = `${Object.keys(ST()).length}/4 exercices réussis`; tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); say.textContent = ''; TABS.find((x) => x[0] === k)[2](body, talk); }
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel ch-chanson' }, UI.closeButton(), h('h2', null, `🎵 ${c.t}`), h('p', { class: 'muted' }, c.a), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: c.t, onClose: () => Voice.stop() });
  go('ecoute');
}
