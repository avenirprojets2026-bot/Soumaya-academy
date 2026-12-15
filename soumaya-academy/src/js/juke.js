// Le juke-box de l'époque de Papa (Archives du temps) : une chanson d'autrefois en lecteur YouTube intégré
// (la chanson n'est jamais copiée dans le jeu) et un petit voyage dans l'hiver d'autrefois.
import { h, Voice, Sfx, qcm, reussi, panneau } from './escales_kit.js';

const CARTES = [
  ['🧤', 'Les moufles attachées par une ficelle, pour ne jamais les perdre.', 'La ficelle passait dans les manches du manteau, d’une moufle à l’autre.'],
  ['🛷', 'La luge en bois sur la neige du village.', 'Les luges étaient souvent fabriquées à la main, avec des patins en métal.'],
  ['🌰', 'Les marrons chauds achetés au marchand dans la rue.', 'On les recevait dans un cornet de papier : ils réchauffaient les mains !'],
  ['☕', 'Le chocolat chaud, avec une tartine à tremper.', 'Le soir, toute la famille se réchauffait autour du poêle.'],
  ['🪟', 'Les dessins du bout du doigt sur la vitre pleine de buée.', 'Sans double vitrage, les vitres étaient froides : parfois, du givre y dessinait des fougères.'],
  ['📻', 'La radio et le tourne-disque pour écouter de la musique.', 'Un disque vinyle tourne : une petite aiguille lit le son gravé dans le sillon.'],
];

const SONG = { titre: '« Les Feuilles mortes » — Yves Montand', yt: '8Na0VbDT9BI' };

function ecouter(body, talk) {
  body.append(h('p', null, 'Papa adore cette chanson d’autrefois. Écoute-la avec lui !'),
    h('div', { class: 'ch-yt jk-yt' }, h('iframe', { src: `https://www.youtube-nocookie.com/embed/${SONG.yt}?rel=0&modestbranding=1&playsinline=1`, title: SONG.titre, allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin' })),
    h('p', { class: 'muted' }, '🎶 ', SONG.titre, ' — paroles du poète Jacques Prévert, musique de Joseph Kosma (1945).'));
  const z = h('div'); body.append(h('h3', null, '🎵 Les questions du juke-box'), z);
  qcm(z, talk, [
    { q: 'Qui chante cette version de la chanson ?', opts: ['Yves Montand', 'Jacques Brel', 'Édith Piaf'], why: 'C’est Yves Montand qui l’a rendue célèbre.' },
    { q: 'Qui a écrit les paroles ?', opts: ['Le poète Jacques Prévert', 'Victor Hugo', 'Jean de La Fontaine'], why: 'Jacques Prévert est un poète : tu étudieras peut-être aussi ses poèmes à l’école.' },
    { q: 'En quelle saison tombent les feuilles mortes ?', opts: ['En automne', 'Au printemps', 'En été'], why: 'En automne, les feuilles changent de couleur et tombent des arbres.' },
    { q: 'La chanson date de 1945. Quel âge avait-elle en 1970 ?', opts: ['25 ans', '35 ans', '15 ans'], why: '1970 − 1945 = 25 ans.' },
  ], (ok) => { if (ok >= 3) reussi('juke-feuilles', body); });
}
function hiver(body, talk) {
  body.append(h('p', null, '❄️ Comment les enfants vivaient-ils l’hiver, il y a plus de cinquante ans ?'),
    h('div', { class: 'jk-cartes' }, ...CARTES.map(([ic, t, plus]) => { const c = h('button', { type: 'button', class: 'jk-carte', 'data-testid': 'jk-carte', 'aria-pressed': 'false' }, h('span', null, ic), h('p', null, t), h('p', { class: 'jk-plus' }, '💡 ', plus));
      c.onclick = () => { const on = !c.classList.contains('vu'); c.classList.toggle('vu', on); c.setAttribute('aria-pressed', String(on)); Sfx.tap(); if (on) talk(plus); }; return c; })),
    h('p', { class: 'muted' }, '👆 Touche une carte pour découvrir un secret d’autrefois.'));
  const z = h('div'); body.append(z);
  qcm(z, talk, [
    { q: 'En 1970, comment écoutait-on de la musique à la maison ?', opts: ['Avec un tourne-disque ou la radio', 'Avec un smartphone', 'Avec une tablette'], why: 'Les smartphones et les tablettes n’existaient pas encore !' },
    { q: 'Pourquoi attachait-on les moufles avec une ficelle ?', opts: ['Pour ne pas les perdre', 'Pour faire joli seulement', 'Pour les faire sécher'], why: 'La ficelle passait dans les manches : impossible de les perdre !' },
    { q: 'Pourquoi y a-t-il de la buée sur la vitre en hiver ?', opts: ['L’air chaud et humide de la maison touche la vitre froide', 'Il pleut à l’intérieur', 'La vitre est sale'], why: 'La vapeur d’eau de l’air se condense en gouttelettes sur la vitre froide.' },
    { q: 'Interroge Papa : quel était son jeu préféré quand il était enfant ?', opts: ['Je lui pose la question ce soir !', 'Je ne veux pas savoir'], why: 'Les souvenirs de Papa sont un trésor : demande-lui de te les raconter.' },
  ], (ok) => { if (ok >= 3) reussi('juke-hiver', body); });
}

export function open(tab) {
  Voice.hush();
  panneau('📻 Le juke-box de l’époque de Papa', [['chanson', '🎶 La chanson', ecouter], ['hiver', '❄️ L’hiver d’autrefois', hiver]], { first: tab, sous: 'Archives du temps', cls: 'pa-panel md-panel' });
}
