// Le jardin des animaux de Hajar : Muezza le chat (croquettes, heures), les chatons (partager, pattes),
// le lapin (compléments à 10, suites), prendre soin des animaux (petits, cris, nourriture).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.animaux = b.animaux || { ok: {} }; return b.animaux; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));

// ---------- 1. Muezza le chat : la gamelle ----------
function chat(body, talk) {
  let manche = 0, ok = 0, n = 0, cible = 0; const N = 3;
  const gamelle = h('div', { class: 'an-gamelle' }), cpt = h('b', { class: 'an-cpt' }), cons = h('p', { class: 'prompt' }), host = h('div');
  const draw = () => { gamelle.replaceChildren(...Array.from({ length: n }, () => h('span', { class: 'an-croq' }))); cpt.textContent = `${n} croquette${n > 1 ? 's' : ''}`; };
  const next = () => { if (manche >= N) return suite(); n = 0; cible = ri(6, 15); cons.textContent = `🐱 Muezza a faim ! Mets exactement ${cible} croquettes dans sa gamelle.`; Voice.speak(`Mets exactement ${cible} croquettes dans la gamelle de Muezza.`); draw(); };
  const verif = () => { const g = n === cible; if (g) { ok++; Sfx.coin(); burst(gamelle); } else Sfx.tap(); talk(g ? 'Miaou ! Muezza ronronne de bonheur !' : `Tu as mis ${n} croquettes. Il en fallait ${cible}.`, false); manche++; setTimeout(next, 2000); };
  const suite = () => { cons.textContent = '🐱 Les questions de Muezza'; gamelle.replaceChildren(); cpt.textContent = ''; bar.hidden = true;
    const a = ri(3, 6), b = ri(2, 5), h1 = ri(1, 4), d = ri(2, 4);
    pave(host, talk, [{ q: `Muezza mange ${a} croquettes le matin et ${b} le soir. Combien en tout ?`, a: a + b, why: `${a} + ${b} = ${a + b} croquettes.` },
      { q: `Muezza dort de ${h1} heure${h1 > 1 ? 's' : ''} à ${h1 + d} heures. Combien d’heures dort-il ?`, a: d, why: `De ${h1} à ${h1 + d}, il y a ${d} heures.` },
      { q: 'Dans le sac, il y a 20 croquettes. Muezza en mange 8. Combien en reste-t-il ?', a: 12, why: '20 − 8 = 12 croquettes.' }],
    (ok2) => { if (ok + ok2 >= 5) { done('chat'); Sfx.win(); burst(body); } encore(body, () => chat(body, talk)); }); };
  const bar = h('div', { class: 'actions wrap' }, h('button', { class: 'btn', type: 'button', 'data-testid': 'an-plus', onclick: () => { if (n < 20) { n++; Sfx.tap(); draw(); } } }, '➕ 1 croquette'),
    h('button', { class: 'btn', type: 'button', onclick: () => { if (n > 0) { n--; Sfx.tap(); draw(); } } }, '➖ Enlever'), h('button', { class: 'btn primary', type: 'button', onclick: verif }, '🍽️ Servir Muezza'));
  body.replaceChildren(cons, h('div', { class: 'an-coin' }, h('span', { class: 'an-big' }, '🐈'), gamelle), cpt, bar, host);
  talk('Voici Muezza, le chat de Hajar ! Il adore ses croquettes.'); next();
}

// ---------- 2. les chatons : partager ----------
function chatons(body, talk) {
  let manche = 0, ok = 0; const N = 3; const zone = h('div'), host = h('div');
  const next = () => { if (manche >= N) return quiz(); const k = ri(2, 4), part = ri(2, 4), tot = k * part; let donne = 0; const tas = h('div', { class: 'an-tas' }), paniers = Array.from({ length: k }, () => h('div', { class: 'an-panier' }, h('span', null, '🐱')));
    const croqs = Array.from({ length: tot }, () => h('button', { class: 'an-croq btn-croq', type: 'button', onclick: (e) => { e.currentTarget.remove(); paniers[donne % k].append(h('span', { class: 'an-croq' })); donne++; Sfx.tap();
      if (donne === tot) { const opts = shuffle([part, part + 1, part - 1 || part + 2]); zone.append(h('p', { class: 'prompt' }, 'Combien de croquettes pour chaque chaton ?'), h('div', { class: 'actions' }, ...opts.map((o) => h('button', { class: 'choice', type: 'button', onclick: () => {
        const g = o === part; if (g) { ok++; Sfx.coin(); burst(zone); } else Sfx.tap(); talk(g ? `Oui ! ${tot} partagé en ${k}, ça fait ${part} chacun.` : `Non : ${tot} croquettes pour ${k} chatons, ça fait ${part} chacun.`, false); manche++; setTimeout(next, 2300); } }, String(o))))); } } }));
    tas.append(...croqs);
    zone.replaceChildren(h('p', { class: 'prompt' }, `🐾 ${k} chatons, ${tot} croquettes. Touche les croquettes pour les distribuer, une par une, à chaque chaton !`), tas, h('div', { class: 'an-paniers' }, ...paniers)); Voice.speak('Distribue les croquettes, une par une, à chaque chaton.'); };
  const quiz = () => { zone.replaceChildren(h('p', { class: 'prompt' }, '🐾 Les pattes des chatons')); qcm(host, talk, shuffle([
    { q: 'Un chaton a 4 pattes. Combien de pattes pour 3 chatons ?', opts: ['12', '7', '9'], why: '4 + 4 + 4 = 12 pattes.' },
    { q: 'Combien d’oreilles pour 5 chatons ?', opts: ['10', '5', '15'], why: '2 + 2 + 2 + 2 + 2 = 10 oreilles.' },
    { q: 'Il y a 6 chatons. La moitié dort. Combien dorment ?', opts: ['3', '2', '4'], why: 'La moitié de 6, c’est 3.' },
    { q: 'Le bébé du chat s’appelle…', opts: ['le chaton', 'le lapereau', 'le chiot'], why: 'Le petit du chat, c’est le chaton.' },
  ]).slice(0, 3), (ok2) => { if (ok + ok2 >= 5) { done('chatons'); Sfx.win(); burst(body); } encore(body, () => chatons(body, talk)); }); };
  body.replaceChildren(zone, host); talk('Les chatons ont faim ! Partage les croquettes pour que chacun en ait autant.'); next();
}

// ---------- 3. le lapin : carottes et fraises ----------
function lapin(body, talk) {
  const host = h('div'); const L = Array.from({ length: 5 }, (_, i) => { if (i < 3) { const a = ri(1, 9); const c = i === 2 ? 20 : 10; const x = i === 2 ? ri(11, 19) : a;
      return { q: `Le lapin veut ${c} carottes. Il en a déjà ${x}. Combien en manque-t-il ?`, a: c - x, pic: () => h('div', { class: 'ch-coins' }, ...Array.from({ length: Math.min(x, 20) }, () => h('span', null, '🥕'))), why: `${x} + ${c - x} = ${c}.` }; }
    if (i === 3) { const f = ri(2, 5); return { q: `Hajar donne ${f} fraises au lapin chaque jour. Combien en 3 jours ?`, a: 3 * f, why: `${f} + ${f} + ${f} = ${3 * f} fraises.` }; }
    return { q: 'La cabane du lapin a 4 côtés de 2 mètres. Quel est le tour de la cabane, en mètres ?', a: 8, why: '2 + 2 + 2 + 2 = 8 mètres.' }; });
  body.replaceChildren(h('p', { class: 'prompt' }, '🐰 Le lapin a faim : compte les carottes !'), host);
  talk('Le lapin de Hajar adore les carottes et les fraises. Aide-le à compter !');
  pave(host, talk, L, (ok) => { if (ok >= 4) { done('lapin'); Sfx.win(); burst(body); } encore(body, () => lapin(body, talk)); });
}

// ---------- 4. prendre soin des animaux ----------
function soins(body, talk) {
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '💜 Prendre soin des animaux'), host);
  talk('Hajar aime tous les animaux. Sais-tu comment prendre soin d’eux ?');
  qcm(host, talk, shuffle([
    { q: 'Que mange le lapin ?', opts: ['🥕 des carottes et du foin', '🍫 du chocolat', '🍟 des frites'], why: 'Le lapin mange du foin, des légumes et un peu de fruits.' },
    { q: 'Le chat…', opts: ['miaule', 'aboie', 'hennit'], why: 'Le chat miaule, le chien aboie, le cheval hennit.' },
    { q: 'Le petit du lapin s’appelle…', opts: ['le lapereau', 'le chaton', 'le poulain'], why: 'Le petit du lapin, c’est le lapereau.' },
    { q: 'Que faut-il donner chaque jour au chat ?', opts: ['💧 de l’eau fraîche', '🥤 du soda', 'rien du tout'], why: 'Les animaux ont besoin d’eau fraîche chaque jour.' },
    { q: 'Comment prend-on un chaton ?', opts: ['doucement, avec les deux mains', 'par la queue', 'par une patte'], why: 'On le porte doucement, en soutenant tout son corps.' },
    { q: 'Le chat a le corps couvert de…', opts: ['poils', 'plumes', 'écailles'], why: 'Le chat est un mammifère couvert de poils.' },
    { q: 'Le petit de la poule s’appelle…', opts: ['le poussin', 'le chiot', 'le veau'], why: 'Le petit de la poule, c’est le poussin.' },
  ]).slice(0, 5), (ok) => { if (ok >= 4) { done('soins'); Sfx.win(); burst(body); } encore(body, () => soins(body, talk)); });
}

export function open(tab = 'chat') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['chat', '🐈 Muezza le chat', chat], ['chatons', '🐾 Les chatons', chatons], ['lapin', '🐰 Le lapin', lapin], ['soins', '💜 Prendre soin', soins]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'an-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel an-panel' }, UI.closeButton(), h('h2', null, '🐾 Le jardin des animaux'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'Le jardin des animaux', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(ST().ok).length}/${TABS.length} jeux réussis`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
