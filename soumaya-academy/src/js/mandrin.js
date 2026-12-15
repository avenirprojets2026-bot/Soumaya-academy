// « La complainte de Mandrin » : le film (3 plans), la planche de Papa, l'ordre des cases, la compréhension et la langue.
// Fichier partagé entre Hajar Academy (P2) et Soumaya Academy (P4) : seule la constante NIVEAU change.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as Voice from './voice.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import { asset } from './asset.js';
import { burst, shuffle, qcm } from './workshop.js';

const NIVEAU = 'P4';
const P4 = NIVEAU === 'P4';
const CASES = ['Nous étions des brigands déguisés en marchands.', 'J’ai volé la bourse d’un curé.', 'Dans sa chambre, j’ai trouvé mille écus !', 'J’ai rempli trois chariots de vêtements.',
  'À la foire, j’ai tout vendu à petit prix.', 'À Grenoble, les juges m’ont fait comparaître.', 'Ils m’ont condamné à mort.', 'Au loin, j’ai aperçu mes compagnons.', 'Dites à ma mère que je ne reviendrai plus.'];
// sous-titres du film : [plan, début (s), durée (s), texte]
const SUBS = [[1, 0.6, 4.6, "Mandrin et ses compagnons étaient des brigands, déguisés en marchands."], [1, 5.4, 3.6, "Un jour, Mandrin vola la bourse d’un curé."], [1, 10.2, 3.2, "Dans sa chambre, il trouva mille écus !"], [2, 0.6, 3.2, "Puis il remplit trois chariots de vêtements…"], [2, 5.3, 3.4, "… et à la foire, il vendit tout à petit prix."], [2, 10.4, 3.4, "Mais à Grenoble, les juges le firent comparaître."], [3, 0.6, 4.8, "Les juges l’ont condamné. Mandrin releva la tête, courageux."], [3, 5.8, 2.7, "Au loin, il aperçut ses compagnons."], [3, 10.4, 4.1, "Il murmura : « Dites à ma mère que je ne reviendrai plus. »"]];
const img = (k) => asset(`assets/mandrin/case${k}.webp`);
const ST = () => { const b = S.get(); return b.mandrin || (b.mandrin = {}); };
const done = (k) => { if (!ST()[k]) { ST()[k] = 1; const b = S.get(); b.bonusStars = (b.bonusStars || 0) + 2; b.coins += 4; } S.save(); };
const encore = (body, fn) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: fn }, '🔁 Encore')));

function film(body, talk) {
  let plan = 1, raf = 0;
  const v = h('video', { class: 'md-video', playsinline: '', controls: '', preload: 'auto', 'data-testid': 'md-video' });
  const sub = h('div', { class: 'md-sub', 'aria-live': 'polite' });
  const titre = h('small', { class: 'muted' });
  const charge = (n) => { plan = n; v.src = asset(`assets/cine/mandrin_${n}.webm`); titre.textContent = `Plan ${n} / 3`; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  const tick = () => { if (!v.isConnected) return; const t = v.currentTime; const s = SUBS.find(([p, a, d]) => p === plan && t >= a && t < a + d); sub.textContent = s ? s[3] : ''; raf = requestAnimationFrame(tick); };
  v.addEventListener('ended', () => { if (plan < 3) charge(plan + 1); else { sub.textContent = ''; talk(P4 ? 'Fin du film ! Va maintenant remettre les cases dans l’ordre.' : 'Fin du film ! Bravo d’avoir bien regardé.', false); } });
  body.replaceChildren(h('div', { class: 'md-player' }, v, sub), h('div', { class: 'actions' }, titre, ...[1, 2, 3].map((n) => h('button', { class: 'btn small', type: 'button', onclick: () => charge(n) }, `▶️ Plan ${n}`))),
    h('p', { class: 'muted' }, 'Une histoire très ancienne : Louis Mandrin a vraiment existé, il y a presque 300 ans, dans les montagnes du Dauphiné, en France.'));
  Voice.stop(); charge(1); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}

function planche(body, talk) {
  let id = 0;
  const lire = async () => { const me = ++id; for (const [i, t] of CASES.entries()) { if (me !== id || !body.isConnected) return; talk(`${i + 1}. ${t}`, false);
    await new Promise((ok) => { let d = 0; const f = () => { if (!d) { d = 1; setTimeout(ok, 400); } }; const sp = Voice.speak(t, { onEnd: f }); setTimeout(f, sp ? 3000 + t.length * 90 : 1500 + t.length * 45); }); } };
  const im = h('img', { class: 'md-planche', src: asset('assets/mandrin/planche.webp'), alt: 'La complainte de Mandrin en 9 cases', 'data-testid': 'md-planche' });
  im.addEventListener('click', () => { const ov = h('div', { class: 'md-zoom', role: 'dialog', 'aria-label': 'La planche en grand', onclick: () => ov.remove() }, h('img', { src: im.src, alt: '' }), h('button', { class: 'btn ghost md-zx', type: 'button', 'aria-label': 'Fermer' }, '✕')); document.body.append(ov); });
  body.replaceChildren(h('p', { class: 'prompt' }, '🖼️ La planche de Papa : touche-la pour l’agrandir.'), im, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: lire }, '🔊 Lis-moi la planche')));
  talk('Voici la planche de la complainte de Mandrin, en neuf cases.');
}

function ordre(body, talk) {
  const zone = h('div'); let next = 0, erreurs = 0;
  const ordreCases = shuffle(CASES.map((t, i) => i));
  const pose = h('div', { class: 'md-pose' });
  const draw = () => {
    const tas = h('div', { class: 'md-tas' }, ...ordreCases.map((i) => {
      const b = h('button', { class: 'md-card' + (P4 ? ' txt' : ''), type: 'button', 'data-k': i, 'data-testid': 'md-card' },
        P4 ? h('span', null, CASES[i]) : h('img', { src: img(i + 1), alt: '' }), P4 ? '' : h('small', null, CASES[i]));
      b.onclick = () => {
        if (i === next) { next++; Sfx.ok(); b.remove(); pose.append(h('div', { class: 'md-posee' }, h('b', null, next), P4 ? h('span', null, CASES[i]) : h('img', { src: img(i + 1), alt: '' })));
          if (!P4) Voice.speak(CASES[i]);
          if (next === CASES.length) { const g = erreurs <= (P4 ? 2 : 4); talk(g ? `Bravo ! L’histoire est dans l’ordre${erreurs ? ` (${erreurs} erreur${erreurs > 1 ? 's' : ''})` : ', sans erreur'} !` : 'L’histoire est dans l’ordre ! Recommence pour faire moins d’erreurs.', false); if (g) { done('ordre'); Sfx.win(); burst(body); } encore(zone, () => ordre(body, talk)); } }
        else { erreurs++; Sfx.tap(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500); talk(next === 0 ? 'Non, ce n’est pas le début. Qui sont Mandrin et ses amis au départ ?' : `Pas encore ! Que se passe-t-il juste après : « ${CASES[next - 1]} » ?`, false); } };
      return b; }));
    zone.replaceChildren(h('p', { class: 'prompt' }, P4 ? '🧩 Remets les 9 phrases de l’histoire dans l’ordre : touche-les de la première à la dernière.' : '🧩 Remets les cases dans l’ordre : touche d’abord la case du début, puis la suivante…'), pose, tas);
  };
  body.replaceChildren(zone); draw(); talk(P4 ? 'Lis bien chaque phrase et remets l’histoire dans l’ordre.' : 'Remets les images dans l’ordre de l’histoire. Touche la première case !');
}

const COMP_P2 = [
  { q: 'Qui est le héros de l’histoire ?', opts: ['Mandrin', 'le curé', 'le juge'], why: 'C’est Mandrin.' },
  { q: 'Mandrin et ses amis étaient déguisés en…', opts: ['marchands', 'princes', 'soldats'], why: 'Ils étaient déguisés en marchands.' },
  { q: 'À qui Mandrin a-t-il volé une bourse ?', opts: ['à un curé', 'à un boulanger', 'à sa mère'], why: 'Il a volé la bourse d’un curé.' },
  { q: 'Combien d’écus a-t-il trouvés ?', opts: ['mille', 'dix', 'cent'], why: 'Mille écus : 1 000 !' },
  { q: 'Combien de chariots de vêtements ?', opts: ['trois', 'deux', 'neuf'], why: 'Trois chariots.' },
  { q: 'Où a-t-il vendu les vêtements ?', opts: ['à la foire', 'à l’école', 'à la plage'], why: 'À la foire, à petit prix.' },
  { q: 'Dans quelle ville sont les juges ?', opts: ['Grenoble', 'Bruxelles', 'Paris'], why: 'À Grenoble, en France.' },
  { q: 'À qui pense Mandrin à la fin ?', opts: ['à sa mère', 'au curé', 'à son chariot'], why: 'Il pense à sa mère.' },
  { q: 'À la fin, Mandrin est…', opts: ['triste', 'joyeux', 'fâché contre sa mère'], why: 'Il pleure : il est triste.' },
  { q: 'Voler, c’est…', opts: ['prendre ce qui n’est pas à soi', 'acheter au magasin', 'faire un cadeau'], why: 'Voler, c’est mal : on prend ce qui appartient à quelqu’un d’autre.' },
];
const COMP_P4 = [
  { q: 'Pourquoi les brigands étaient-ils « déguisés en marchands » ?', opts: ['pour ne pas être reconnus', 'pour aller à une fête', 'parce qu’il faisait froid'], why: 'Un déguisement sert à cacher qui l’on est vraiment.' },
  { q: 'Un « écu », c’est…', opts: ['une ancienne pièce de monnaie', 'un bouclier de chevalier seulement', 'un vêtement'], why: 'Ici, l’écu est une pièce de monnaie d’autrefois.' },
  { q: '« Les juges m’ont fait comparaître » veut dire…', opts: ['ils l’ont fait venir devant le tribunal', 'ils l’ont fait disparaître', 'ils l’ont invité à manger'], why: 'Comparaître = se présenter devant un tribunal.' },
  { q: '« J’ai aperçu mes compagnons » : « apercevoir » veut dire…', opts: ['voir de loin, rapidement', 'écouter', 'appeler très fort'], why: 'Apercevoir = voir un instant, souvent de loin.' },
  { q: 'Qui raconte l’histoire (qui dit « je ») ?', opts: ['Mandrin lui-même', 'le curé', 'la mère de Mandrin'], why: 'C’est Mandrin qui parle : « J’ai volé… », « Dites à ma mère… ».' },
  { q: 'Pourquoi peut-il vendre « à petit prix » ?', opts: ['les vêtements ne lui ont rien coûté', 'les vêtements étaient abîmés', 'il voulait se faire arrêter'], why: 'Il ne les avait pas payés : il pouvait les vendre moins cher.' },
  { q: 'Que ressent Mandrin dans la dernière case ?', opts: ['du regret et de la tristesse', 'de la colère', 'de la fierté'], why: 'Il pleure et pense à sa mère : il regrette.' },
  { q: 'Une « complainte », c’est…', opts: ['une chanson triste qui raconte une histoire', 'une recette de cuisine', 'un poème drôle'], why: 'La complainte est une chanson plaintive qui raconte souvent un malheur.' },
  { q: 'Dans quelle région se passe l’histoire ?', opts: ['dans les Alpes françaises (le Dauphiné)', 'en Belgique', 'au Maroc'], why: 'Grenoble est dans les Alpes, en France.' },
  { q: 'Quelle est la morale qu’on peut tirer de l’histoire ?', opts: ['voler finit par coûter très cher', 'il faut toujours aller à la foire', 'les juges sont méchants'], why: 'Mandrin a été puni : le vol mène au malheur.' },
];
function comprendre(body, talk) {
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '📖 As-tu bien compris l’histoire ?'), host);
  qcm(host, talk, shuffle(P4 ? COMP_P4 : COMP_P2).slice(0, 6), (o) => { if (o >= 5) { done('comp'); burst(body); } encore(body, () => comprendre(body, talk)); });
  talk('Réponds aux questions sur l’histoire de Mandrin.');
}

// P4 : passé composé (repérer l'infinitif, l'auxiliaire, conjuguer) — P2 : remettre les mots dans l'ordre
const PC = [['J’ai volé la bourse.', 'voler', 'avoir'], ['J’ai trouvé mille écus.', 'trouver', 'avoir'], ['J’ai rempli trois chariots.', 'remplir', 'avoir'], ['J’ai tout vendu.', 'vendre', 'avoir'], ['J’ai aperçu mes compagnons.', 'apercevoir', 'avoir'], ['Ils m’ont condamné.', 'condamner', 'avoir']];
const CONJ4 = [
  { q: 'Hier, nous ___ trois chariots.', opts: ['avons rempli', 'avons remplis', 'sommes remplis'], why: 'Remplir → participe passé « rempli », avec l’auxiliaire avoir : nous avons rempli.' },
  { q: 'Les brigands ___ à la foire.', opts: ['sont allés', 'ont allé', 'sont allé'], why: 'Aller se conjugue avec être : ils sont allés (accord avec le sujet).' },
  { q: 'Tu ___ la bourse du curé.', opts: ['as volé', 'a volé', 'as volée'], why: 'Tu as volé : avoir avec « tu » prend un s.' },
  { q: 'Mandrin ___ devant les juges.', opts: ['est venu', 'a venu', 'est venue'], why: 'Venir → être : il est venu.' },
  { q: 'Les juges ___ Mandrin.', opts: ['ont condamné', 'sont condamnés', 'a condamné'], why: 'Ils ont condamné : auxiliaire avoir au pluriel.' },
  { q: 'J’___ mes compagnons au loin.', opts: ['ai aperçu', 'ai aperçus', 'suis aperçu'], why: 'Apercevoir → participe passé « aperçu » : j’ai aperçu.' },
  { q: 'Dans la phrase « Je ne reviendrai plus », le verbe est au…', opts: ['futur', 'passé composé', 'présent'], why: 'Reviendrai : terminaison -rai du futur.' },
  { q: 'Dans « Nous étions des brigands », le verbe est à…', opts: ['l’imparfait', 'au futur', 'au présent'], why: 'Étions : terminaison -ions de l’imparfait du verbe être.' },
];
function langue(body, talk) {
  if (P4) {
    const host = h('div'); const p = shuffle(PC).slice(0, 3);
    const L = shuffle([...p.map(([ph, inf]) => ({ q: `« ${ph} » : quel est l’infinitif du verbe ?`, opts: [inf, ...shuffle(PC.map((x) => x[1]).filter((x) => x !== inf)).slice(0, 2)], why: `Le verbe est « ${inf} », conjugué au passé composé.` })), ...shuffle(CONJ4).slice(0, 4)]);
    body.replaceChildren(h('p', { class: 'prompt' }, '✏️ Les temps de la complainte : passé composé, imparfait, futur.'), host);
    qcm(host, talk, L, (o) => { if (o >= 5) { done('langue'); burst(body); } encore(body, () => langue(body, talk)); });
    talk('Conjugaison ! Repère l’infinitif et choisis la bonne forme.');
    return;
  }
  const PH = ['Mandrin a volé une bourse.', 'Il a trouvé mille écus.', 'Il va à la foire.', 'Les juges sont à Grenoble.', 'Mandrin pense à sa mère.', 'Il a trois chariots.'];
  const L = shuffle(PH).slice(0, 4); let i = 0, ok = 0; const zone = h('div');
  const show = () => {
    if (i >= L.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🧩 ${ok} / ${L.length} phrases bien construites !`)); if (ok >= 3) { done('langue'); Sfx.win(); burst(body); } encore(zone, () => langue(body, talk)); return; }
    const ph = L[i]; const mots = ph.replace(/\.$/, '').split(' '); mots[mots.length - 1] += '.'; let pris = []; let essais = 0;
    const ligne = h('div', { class: 'cf-ligne' }), banque = h('div', { class: 'cf-banque' }), fb = h('p', { class: 'muted' });
    const draw = () => { ligne.replaceChildren(...pris.map((m) => h('span', { class: 'cf-mot pris' }, m)));
      if (pris.length === mots.length) { const g = pris.join(' ') === ph; essais++;
        if (g) { ok += essais === 1 ? 1 : 0; Sfx.win(); burst(zone); fb.textContent = 'Bravo ! Majuscule au début, point à la fin.'; Voice.speak(ph); i++; setTimeout(show, 1800); }
        else { Sfx.tap(); fb.textContent = essais >= 2 ? `La phrase était : ${ph}` : 'Presque ! Recommence : la majuscule montre le premier mot.'; if (essais >= 2) { i++; setTimeout(show, 2600); } else setTimeout(reset, 1200); } } };
    const reset = () => { pris = []; banque.replaceChildren(...shuffle(mots.map((m, k) => [m, k])).map(([m]) => { const b = h('button', { class: 'btn cf-mot', type: 'button', onclick: () => { b.disabled = true; pris.push(m); draw(); } }, m); return b; })); draw(); };
    zone.replaceChildren(h('p', { class: 'prompt' }, `🧩 Remets les mots dans l’ordre. (${i + 1}/${L.length})`), ligne, banque, h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: reset }, '↩️ Effacer')), fb);
    reset(); };
  body.replaceChildren(zone); talk('Remets les mots dans l’ordre pour écrire une phrase sur Mandrin.'); show();
}

export function open(tab = 'film') {
  Voice.stop();
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' }); const talk = (t, v = true) => { say.textContent = t; if (v) Voice.speak(t); };
  const body = h('div'), head = h('small', { class: 'muted' });
  const TABS = [['film', '🎬 Le film', film], ['planche', '🖼️ La planche', planche], ['ordre', '🧩 Dans l’ordre', ordre], ['comp', '📖 Compréhension', comprendre], ['langue', P4 ? '✏️ Conjugaison' : '✏️ Les phrases', langue], ['chant', '🎤 Chanter', () => { UI.closeDialog(); setTimeout(() => window.__game && window.__game.openPanel('chant-mandrin'), 60); }]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'md-tab-' + k, onclick: () => go(k) }, l));
  function go(k) { Voice.stop(); body.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { /* */ } }); head.textContent = `${Object.keys(ST()).length}/3 exercices réussis`; tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); say.textContent = ''; TABS.find((x) => x[0] === k)[2](body, talk); }
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel md-panel' }, UI.closeButton(), h('h2', null, '🎻 La complainte de Mandrin'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say),
    { label: 'La complainte de Mandrin', onClose: () => { Voice.stop(); document.querySelectorAll('.md-video').forEach((v) => { try { v.pause(); } catch (e) { /* */ } }); } });
  go(TABS.some((t) => t[0] === tab) ? tab : 'film');
}
