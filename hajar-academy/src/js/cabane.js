// La cabane des cœurs (en haut de l'arbre de la forêt des mots, par l'ascenseur du tronc) — français P2 :
// écrire une carte (remettre les mots en ordre), les mots doux (accords), la famille (vocabulaire), une histoire (compréhension).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, qcm } from './workshop.js';

const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.cabane = b.cabane || { ok: {} }; return b.cabane; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));

// ---------- 1. la carte pour Papa ou Maman ----------
const CARTES = ['Papa, je t’aime très fort.', 'Maman, tu es la plus gentille.', 'Merci pour le câlin du soir.', 'Je t’offre un dessin plein de cœurs.', 'Tu es mon héros, Papa !', 'Maman, ton sourire me rend heureuse.', 'Je te fais un gros bisou.', 'Tu me lis une histoire ce soir ?'];
function carte(body, talk) {
  const L = shuffle(CARTES).slice(0, 4); let i = 0, ok = 0; const zone = h('div');
  const show = () => {
    if (i >= L.length) { zone.replaceChildren(h('div', { class: 'cb-carte fini' }, h('b', null, '💌 Ma carte'), ...L.map((t) => h('p', null, t)), h('p', { class: 'cb-sign' }, 'Hajar 💜')), h('p', { class: 'prompt' }, `${ok} / ${L.length} phrases parfaites !`)); if (ok >= 3) { done('carte'); Sfx.win(); burst(body); talk('Ta carte est magnifique ! Papa et Maman vont adorer !'); } encore(body, () => carte(body, talk)); return; }
    const ph = L[i]; const fin = ph.slice(-1); const mots = ph.slice(0, -1).trim().split(' '); mots[mots.length - 1] += fin === '.' ? '.' : ' ' + fin; let pris = [], essais = 0;
    const ligne = h('div', { class: 'cf-ligne cb-ligne' }), banque = h('div', { class: 'cf-banque' }), fb = h('p', { class: 'muted' });
    const draw = () => { ligne.replaceChildren(...pris.map((m) => h('span', { class: 'cf-mot pris' }, m)));
      if (pris.length === mots.length) { const g = pris.join(' ') === mots.join(' '); essais++;
        if (g) { if (essais === 1) ok++; Sfx.coin(); burst(zone); fb.textContent = 'Bravo ! Une belle phrase pour ta carte. 💖'; Voice.speak(ph); i++; setTimeout(show, 1900); }
        else { Sfx.tap(); fb.textContent = essais >= 2 ? `La phrase était : ${ph}` : 'Presque ! La majuscule montre le premier mot.'; if (essais >= 2) { i++; setTimeout(show, 2600); } else setTimeout(reset, 1200); } } };
    const reset = () => { pris = []; banque.replaceChildren(...shuffle(mots.slice()).map((m) => { const b = h('button', { class: 'btn cf-mot', type: 'button', onclick: () => { b.disabled = true; pris.push(m); draw(); } }, m); return b; })); draw(); };
    zone.replaceChildren(h('p', { class: 'prompt' }, `💌 Remets les mots en ordre pour écrire ta carte. (${i + 1}/${L.length})`), ligne, banque, h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: reset }, '↩️ Effacer')), fb);
    reset(); };
  body.replaceChildren(zone); talk('J’écris une carte pleine d’amour pour Papa et Maman ! Remets les mots dans l’ordre.'); show();
}

// ---------- 2. les mots doux : accords ----------
const ACCORDS = [
  { q: 'Ma maman est très ___.', opts: ['gentille', 'gentil', 'gentilles'], why: 'Maman → féminin : gentille.' },
  { q: 'Mon papa est ___ et courageux.', opts: ['fort', 'forte', 'forts'], why: 'Papa → masculin singulier : fort.' },
  { q: 'Mes squishies sont tout ___.', opts: ['doux', 'douce', 'douces'], why: 'Les squishies → masculin pluriel : doux.' },
  { q: 'Soumaya est ma ___ sœur.', opts: ['grande', 'grand', 'grands'], why: 'Sœur → féminin : grande.' },
  { q: 'Zakaria est mon petit ___.', opts: ['frère', 'sœur', 'frères'], why: 'Zakaria est un garçon : mon petit frère.' },
  { q: 'Les cœurs de la cabane sont ___.', opts: ['roses', 'rose', 'rosé'], why: 'Les cœurs → pluriel : roses.' },
  { q: 'Hajar est ___ de sa carte.', opts: ['fière', 'fier', 'fiers'], why: 'Hajar est une fille : fière.' },
  { q: 'Les étoiles sont ___ ce soir.', opts: ['brillantes', 'brillant', 'brillante'], why: 'Les étoiles → féminin pluriel : brillantes.' },
  { q: 'Papa et Maman sont ___.', opts: ['heureux', 'heureuse', 'heureuses'], why: 'Un garçon + une fille → masculin pluriel : heureux.' },
];
function mots(body, talk) {
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '💗 Choisis le bon mot doux : attention au masculin, au féminin et au pluriel !'), host);
  talk('Les mots doux ! Choisis le mot bien accordé.');
  qcm(host, talk, shuffle(ACCORDS).slice(0, 6), (ok) => { if (ok >= 5) { done('mots'); Sfx.win(); burst(body); } encore(body, () => mots(body, talk)); });
}

// ---------- 3. la famille : vocabulaire ----------
const FAMILLE = [
  { q: 'Le papa de mon papa, c’est mon…', opts: ['grand-père', 'oncle', 'cousin'], pic: '👴', why: 'Le père de mon père est mon grand-père.' },
  { q: 'La maman de ma maman, c’est ma…', opts: ['grand-mère', 'tante', 'cousine'], pic: '👵', why: 'La mère de ma mère est ma grand-mère.' },
  { q: 'La sœur de Maman, c’est ma…', opts: ['tante', 'cousine', 'grand-mère'], pic: '👩', why: 'La sœur de mon parent est ma tante.' },
  { q: 'Le fils de mon oncle, c’est mon…', opts: ['cousin', 'frère', 'neveu'], pic: '👦', why: 'L’enfant de mon oncle est mon cousin.' },
  { q: 'Zakaria est le ___ de Hajar.', opts: ['frère', 'cousin', 'papa'], pic: '👦', why: 'Ils ont les mêmes parents : Zakaria est son frère.' },
  { q: 'Hajar est la ___ de Soumaya.', opts: ['sœur', 'tante', 'maman'], pic: '👧', why: 'Hajar et Soumaya sont sœurs.' },
  { q: 'Le frère de Papa, c’est mon…', opts: ['oncle', 'cousin', 'grand-père'], pic: '🧔', why: 'Le frère de mon parent est mon oncle.' },
  { q: 'Papa, Maman, Soumaya, Hajar et Zakaria : c’est une…', opts: ['famille', 'classe', 'équipe'], pic: '👨‍👩‍👧‍👧‍👦', why: 'Ensemble, ils forment une famille.' },
].map((x) => ({ ...x, pic: (({ pic }) => () => h('div', { class: 'nu-big' }, pic))(x) }));
function famille(body, talk) {
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🖼️ Les cadres photo de la famille : qui est qui ?'), host);
  talk('Regarde les cadres photo ! Trouve les mots de la famille.');
  qcm(host, talk, shuffle(FAMILLE).slice(0, 6), (ok) => { if (ok >= 5) { done('famille'); Sfx.win(); burst(body); } encore(body, () => famille(body, talk)); });
}

// ---------- 4. une histoire (compréhension) ----------
const TEXTE = 'Ce matin, Hajar monte dans l’ascenseur de l’arbre. Dans la cabane, elle trouve une enveloppe rose. Dedans, il y a un dessin de Zakaria : trois cœurs et un petit chat. Hajar sourit. Elle écrit une carte pour Papa et une carte pour Maman. Puis elle range ses squishies et regarde le coucher du soleil avec la longue-vue.';
const QUESTIONS = [
  { q: 'Comment Hajar monte-t-elle dans la cabane ?', opts: ['par l’ascenseur', 'par une échelle', 'en volant'], why: '« Hajar monte dans l’ascenseur de l’arbre. »' },
  { q: 'De quelle couleur est l’enveloppe ?', opts: ['rose', 'bleue', 'verte'], why: '« elle trouve une enveloppe rose »' },
  { q: 'Qui a fait le dessin ?', opts: ['Zakaria', 'Soumaya', 'Papa'], why: '« un dessin de Zakaria »' },
  { q: 'Combien de cœurs y a-t-il sur le dessin ?', opts: ['trois', 'deux', 'cinq'], why: '« trois cœurs et un petit chat »' },
  { q: 'Pour qui Hajar écrit-elle des cartes ?', opts: ['pour Papa et Maman', 'pour sa maîtresse', 'pour Soumaya'], why: '« une carte pour Papa et une carte pour Maman »' },
  { q: 'Avec quoi regarde-t-elle le coucher du soleil ?', opts: ['la longue-vue', 'des lunettes', 'un miroir'], why: '« avec la longue-vue »' },
];
function histoire(body, talk) {
  const host = h('div');
  body.replaceChildren(h('div', { class: 'cb-texte' }, h('b', null, '📖 La surprise de la cabane'), h('p', null, TEXTE)), h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => Voice.speakNow(TEXTE) }, '🔊 Écouter le texte')), host);
  talk('Lis bien l’histoire, puis réponds aux questions.', false);
  qcm(host, talk, QUESTIONS, (ok) => { if (ok >= 5) { done('histoire'); Sfx.win(); burst(body); } encore(body, () => histoire(body, talk)); });
}

export function open(tab = 'carte') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['carte', '💌 Ma carte', carte], ['mots', '💗 Mots doux', mots], ['famille', '🖼️ La famille', famille], ['histoire', '📖 L’histoire', histoire]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'cb-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel cb-panel' }, UI.closeButton(), h('h2', null, '💖 La cabane des cœurs'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'La cabane des cœurs', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); say.textContent = ''; head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(ST().ok).length}/${TABS.length} jeux réussis`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
