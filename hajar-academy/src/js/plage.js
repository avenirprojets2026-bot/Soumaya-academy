// La plage de Hajar : château de sable (dizaines/unités), coquillages (comparer), piscine (compter par 10, problèmes), kiosque à gaufres (monnaie).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.plage = b.plage || { ok: {} }; return b.plage; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));

// ---------- 1. château de sable : un seau = 10, une pelletée = 1 ----------
function chateau(body, talk) {
  let manche = 0, ok = 0, d = 0, u = 0, cible = 0; const N = 4;
  const sable = h('div', { class: 'pl-sable' }), compte = h('b', { class: 'pl-compte' }), consigne = h('p', { class: 'prompt' }), aide = h('p', { class: 'muted' });
  const draw = () => { sable.replaceChildren(...Array.from({ length: d }, () => h('span', { class: 'pl-tour' }, h('i'), h('small', null, '10'))), ...Array.from({ length: u }, () => h('span', { class: 'pl-cone' })));
    compte.textContent = `${d} seau${d > 1 ? 'x' : ''} + ${u} pelletée${u > 1 ? 's' : ''} = ${10 * d + u} grains`; };
  const add = (k) => { if (k === 'd' && d < 9) d++; else if (k === 'u' && u < 9) u++; else if (k === 'x') { d = 0; u = 0; } Sfx.tap(); draw(); };
  const verif = () => { const n = 10 * d + u, good = n === cible; if (good) { ok++; Sfx.coin(); burst(sable); } else Sfx.tap();
    talk(good ? `Bravo ! ${cible}, c’est ${Math.floor(cible / 10)} dizaines et ${cible % 10} unités. Ton château est magnifique !` : `Tu as ${n}. Il faut ${cible} : ${Math.floor(cible / 10)} seaux et ${cible % 10} pelletées.`, false);
    manche++; setTimeout(next, 2600); };
  const next = () => { if (manche >= N) { consigne.textContent = `${ok} / ${N} châteaux réussis !`; if (ok >= 3) { done('chateau'); Sfx.win(); burst(body); } encore(body, () => chateau(body, talk)); return; }
    d = 0; u = 0; cible = ri(12, 89); if (cible % 10 === 0) cible++; consigne.textContent = `🏰 Construis un château de ${cible} grains de sable !`; aide.textContent = 'Un seau 🪣 = 10 grains (une dizaine). Une pelletée 🥄 = 1 grain (une unité).'; Voice.speak(`Construis un château de ${cible} grains de sable.`); draw(); };
  body.replaceChildren(consigne, aide, sable, compte, h('div', { class: 'actions wrap' },
    h('button', { class: 'btn', type: 'button', 'data-testid': 'pl-seau', onclick: () => add('d') }, '🪣 + 1 seau (10)'), h('button', { class: 'btn', type: 'button', onclick: () => add('u') }, '🥄 + 1 pelletée (1)'),
    h('button', { class: 'btn small', type: 'button', onclick: () => add('x') }, '🌊 La vague efface'), h('button', { class: 'btn primary', type: 'button', onclick: verif }, '✅ Mon château est fini')));
  talk('Hajar adore les châteaux de sable ! Un seau, c’est dix grains. Une pelletée, c’est un grain.'); next();
}

// ---------- 2. les coquillages : comparer ----------
function coquillages(body, talk) {
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🐚 La chasse aux coquillages : qui en a le plus ?'), host);
  const L = Array.from({ length: 6 }, (_, i) => { let a, b; if (i < 3) { a = ri(3, 12); b = Math.random() < 0.2 ? a : ri(3, 12); } else { a = ri(20, 99); b = Math.random() < 0.15 ? a : ri(20, 99); }
    const s = a > b ? '>' : a < b ? '<' : '='; const opts = [s, ...['<', '>', '='].filter((x) => x !== s)];
    const vis = (n) => (n <= 12 ? h('div', { class: 'pl-shells' }, ...Array.from({ length: n }, () => h('span', null, '🐚'))) : h('div', { class: 'pl-num' }, String(n)));
    return { q: i < 3 ? 'Seau de Hajar ou seau de Soumaya ? Choisis le bon signe.' : 'Compare les deux nombres de coquillages.', opts,
      pic: () => h('div', { class: 'pl-cmp' }, h('div', null, h('small', null, '💜 Hajar'), vis(a)), h('b', { class: 'pl-sign' }, '?'), h('div', null, h('small', null, '🤍 Soumaya'), vis(b))),
      why: `${a} ${s} ${b}. ${s === '=' ? 'Ils sont égaux !' : s === '>' ? 'Le bec du crocodile mange le plus grand.' : 'Le plus petit est à gauche, la pointe vers lui.'}` }; });
  talk('Hajar et Soumaya ramassent des coquillages ! Choisis le bon signe : plus petit, plus grand ou égal.');
  qcm(host, talk, L, (ok) => { if (ok >= 5) { done('coquillages'); Sfx.win(); burst(body); } encore(body, () => coquillages(body, talk)); });
}

// ---------- 3. la piscine : nager des longueurs ----------
function piscine(body, talk) {
  const nageuse = h('img', { class: 'pl-nage', src: 'assets/sprites/soumaya/profil_droite.webp', alt: 'Hajar nage' }); let n = 0; const cpt = h('b', null, '0 longueur');
  const bassin = h('div', { class: 'pl-bassin' }, nageuse);
  const nage = () => { n++; nageuse.classList.toggle('back', n % 2 === 0); nageuse.classList.remove('go'); void nageuse.offsetWidth; nageuse.classList.add('go'); cpt.textContent = `${n} longueur${n > 1 ? 's' : ''} = ${10 * n} mètres`; Sfx.coin(); if (n === 5) talk('Cinquante mètres ! Hajar nage comme un dauphin !', false); };
  const host = h('div'); const L = shuffle([
    { q: 'Une longueur de piscine mesure 10 mètres. Hajar nage 4 longueurs. Combien de mètres ?', a: 40, why: '10, 20, 30, 40 : 40 mètres.' },
    { q: 'Hajar nage 30 mètres, puis encore 20 mètres. Combien de mètres en tout ?', a: 50, why: '30 + 20 = 50 mètres.' },
    { q: 'Il y a 15 enfants dans la piscine. 6 sortent pour manger une glace. Combien restent dans l’eau ?', a: 9, why: '15 − 6 = 9 enfants.' },
    { q: 'Les bouées sont rangées par 2. Il y a 5 paquets. Combien de bouées ?', a: 10, why: '2, 4, 6, 8, 10 : 10 bouées.' },
    { q: 'Hajar plonge 7 fois le matin et 6 fois l’après-midi. Combien de plongeons ?', a: 13, why: '7 + 6 = 13 plongeons.' },
    { q: 'Le cours de natation commence à 2 heures et dure 1 heure. À quelle heure finit-il ?', a: 3, why: '2 heures + 1 heure = 3 heures.' },
  ]).slice(0, 4);
  const plong = h('video', { class: 'pc-clip', src: 'assets/cine/plage_plongeon.webm', playsinline: '', muted: '', autoplay: '' }); plong.muted = true; plong.play().catch(() => {}); plong.addEventListener('click', () => { plong.currentTime = 0; plong.play().catch(() => {}); });
  body.replaceChildren(h('p', { class: 'prompt' }, '🏊‍♀️ La piscine : Hajar plonge ! Puis appuie sur « Nage ! » pour faire une longueur.'), plong, bassin, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'pl-nage', onclick: nage }, '🏊‍♀️ Nage !'), cpt), host);
  talk('Hajar adore nager ! Une longueur, c’est dix mètres. Fais-la nager, puis réponds aux questions du maître-nageur.');
  pave(host, talk, L, (ok) => { if (ok >= 3) { done('piscine'); Sfx.win(); burst(body); } encore(body, () => piscine(body, talk)); });
}

// ---------- 4. le kiosque à gaufres ----------
const MENU = [['🧇', 'une gaufre', 6], ['🥞', 'une crêpe', 5], ['🍦', 'une glace à la myrtille', 3], ['☕', 'un chocolat chaud', 4], ['🧃', 'un jus', 2]];
function kiosque(body, talk) {
  const carte = h('div', { class: 'pl-menu' }, ...MENU.map(([e, n, p]) => h('span', null, `${e} ${n} : ${p} €`))); const host = h('div');
  const L = Array.from({ length: 4 }, (_, i) => { const a = pick(MENU), b = pick(MENU.filter((m) => m !== a));
    if (i === 0) return { q: `Hajar commande ${a[1]} et ${b[1]}. Combien doit-elle payer ?`, a: a[2] + b[2], why: `${a[2]} + ${b[2]} = ${a[2] + b[2]} €.` };
    if (i === 1) return { q: `Elle achète 2 fois ${a[1]}. Combien paie-t-elle ?`, a: 2 * a[2], why: `${a[2]} + ${a[2]} = ${2 * a[2]} €.` };
    if (i === 2) return { q: `Elle paie ${a[1]} avec un billet de 10 €. Combien lui rend-on ?`, a: 10 - a[2], why: `10 − ${a[2]} = ${10 - a[2]} €.` };
    const c = pick(MENU.filter((m) => m !== a && m !== b)); return { q: `Pour toute la famille : ${a[1]}, ${b[1]} et ${c[1]}. Combien en tout ?`, a: a[2] + b[2] + c[2], why: `${a[2]} + ${b[2]} + ${c[2]} = ${a[2] + b[2] + c[2]} €.` }; });
  body.replaceChildren(h('p', { class: 'prompt' }, '🧇 Le kiosque de la plage : lis la carte et aide Hajar à payer.'), carte, host);
  talk('Miam, le kiosque de la plage ! Gaufres, crêpes et glaces. Lis bien les prix.');
  pave(host, talk, L, (ok) => { if (ok >= 3) { done('kiosque'); Sfx.win(); burst(body); } encore(body, () => kiosque(body, talk)); });
}

export function open(tab = 'chateau') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['chateau', '🏰 Château de sable', chateau], ['coquillages', '🐚 Coquillages', coquillages], ['piscine', '🏊‍♀️ La piscine', piscine], ['kiosque', '🧇 Le kiosque', kiosque]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'pl-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel pl-panel' }, UI.closeButton(), h('h2', null, '🏖️ La plage de Hajar'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'La plage de Hajar', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); const n = Object.keys(ST().ok).length; head.replaceChildren(h('small', { class: 'muted' }, `${n}/${TABS.length} jeux de plage réussis`));
    tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
