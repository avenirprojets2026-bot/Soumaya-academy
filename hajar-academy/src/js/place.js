// La grande place de la fête (inspirée des soirées de Hajar au Maroc) : tir à l'arc (additionner ses points),
// la danse sur scène (compter les temps, droite/gauche, suites de pas), le rythme des tambours (mémoire doum/tak), les stands (monnaie).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.place = b.place || { ok: {} }; return b.place; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const clip = (f) => { const v = h('video', { class: 'pc-clip', src: `assets/cine/${f}.webm`, playsinline: '', muted: '', autoplay: '' }); v.muted = true; v.play().catch(() => {}); v.addEventListener('click', () => { v.currentTime = 0; v.play().catch(() => {}); }); return v; };
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };

// ---------- 1. tir à l'arc ----------
const ANNEAUX = [[90, '#4d8bff', 1], [68, '#e2574c', 3], [46, '#ffd23f', 5], [22, '#ffffff', 10]];
function arc(body, talk) {
  const svg = sv('svg', { viewBox: '0 0 200 200', class: 'pc-cible' }); ANNEAUX.forEach(([r, c]) => svg.append(sv('circle', { cx: 100, cy: 100, r, fill: c, stroke: '#1f2a44', 'stroke-width': 2 })));
  const visee = sv('circle', { cx: 100, cy: 100, r: 7, fill: 'none', stroke: '#6d3bd1', 'stroke-width': 4 }); svg.append(visee);
  let t = 0, raf = 0, fleches = [], tir = 0; const score = h('b', { class: 'pc-score' }, 'Score : 0'); const host = h('div');
  const anim = () => { t += 0.035; const x = 100 + Math.sin(t * 1.7) * 80, y = 100 + Math.cos(t * 1.1) * 70; visee.setAttribute('cx', x); visee.setAttribute('cy', y); if (svg.isConnected) raf = requestAnimationFrame(anim); };
  const tirer = () => { if (tir >= 3) return; const x = +visee.getAttribute('cx'), y = +visee.getAttribute('cy'), d = Math.hypot(x - 100, y - 100); const pts = d <= 22 ? 10 : d <= 46 ? 5 : d <= 68 ? 3 : d <= 90 ? 1 : 0;
    svg.append(sv('circle', { cx: x, cy: y, r: 5, fill: '#1f2a44' })); fleches.push(pts); tir++; Sfx[pts >= 5 ? 'coin' : 'tap'](); score.textContent = `Flèches : ${fleches.join(' + ') || 0}`;
    talk(pts ? `${pts} point${pts > 1 ? 's' : ''} !` : 'Raté ! La flèche est sortie de la cible.', false);
    if (tir === 3) { cancelAnimationFrame(raf); const tot = fleches.reduce((a, b) => a + b, 0); const s2 = [pick([10, 5, 3]), pick([5, 3, 1]), pick([10, 3, 1])]; const t2 = s2.reduce((a, b) => a + b, 0);
      setTimeout(() => pave(host, talk, [{ q: `Tes flèches : ${fleches.join(' + ')}. Combien de points en tout ?`, a: tot, why: `${fleches.join(' + ')} = ${tot}.` },
        { q: `Soumaya a marqué ${s2.join(' + ')}. Combien de points a-t-elle ?`, a: t2, why: `${s2.join(' + ')} = ${t2}.` },
        { q: `Il faut 30 points pour gagner la peluche. Hajar a ${Math.min(tot, 29)} points. Combien lui manque-t-il ?`, a: 30 - Math.min(tot, 29), why: `${Math.min(tot, 29)} + ${30 - Math.min(tot, 29)} = 30.` }],
      (ok) => { if (ok >= 2) { done('arc'); Sfx.win(); burst(body); } encore(body, () => arc(body, talk)); }), 900); } };
  body.replaceChildren(h('p', { class: 'prompt' }, '🏹 Le tir à l’arc : touche « Tirer » quand le viseur est au centre ! 3 flèches.'), h('div', { class: 'pc-arc' }, clip('place_arc'), svg),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'pc-tirer', onclick: tirer }, '🏹 Tirer !'), score), h('small', { class: 'muted' }, 'Le centre blanc = 10, le jaune = 5, le rouge = 3, le bleu = 1.'), host);
  talk('Hajar adore le tir à l’arc ! Vise bien le centre de la cible.'); anim();
}

// ---------- 2. la danse sur scène ----------
function danse(body, talk) {
  const host = h('div'); const p = ri(2, 4), c = ri(2, 5);
  body.replaceChildren(h('p', { class: 'prompt' }, '💃 La danse sur la scène : compte les temps et les pas !'), clip('place_danse'), host);
  talk('En piste, Hajar ! Les danseuses comptent toujours : un, deux, trois, quatre, cinq, six, sept, huit !');
  qcm(host, talk, shuffle([
    { q: 'Les danseuses comptent 1, 2, 3, 4, 5, 6, 7… Quel nombre vient ensuite ?', opts: ['8', '9', '6'], why: 'On compte les temps de 1 à 8.' },
    { q: `Hajar fait ${p} tours et ${c} claps. Combien de mouvements en tout ?`, opts: [String(p + c), String(p + c + 1), String(p * c + 1)], why: `${p} + ${c} = ${p + c} mouvements.` },
    { q: 'Continue la chorégraphie : 👏 👏 💃 👏 👏 💃 👏 …', opts: ['👏', '💃', '🦶'], why: 'Deux claps, un tour… il manque encore un clap.' },
    { q: 'Hajar lève le bras droit. Puis elle fait pareil de l’autre côté. Quel bras lève-t-elle ?', opts: ['le bras gauche', 'le bras droit', 'les deux jambes'], why: 'L’autre côté du droit, c’est le gauche.' },
    { q: 'La danse dure 3 minutes. Hajar la danse 2 fois. Combien de minutes danse-t-elle ?', opts: ['6', '5', '9'], why: '3 + 3 = 6 minutes.' },
    { q: 'Sur la scène, il y a 4 danseuses. Chacune fait 2 sauts. Combien de sauts ?', opts: ['8', '6', '4'], why: '2 + 2 + 2 + 2 = 8 sauts.' },
    { q: 'Hajar est la 3e danseuse en partant de la gauche. Combien de danseuses sont à sa gauche ?', opts: ['2', '3', '1'], why: 'Si elle est 3e, il y en a 2 avant elle.' },
  ]).slice(0, 5), (ok) => { if (ok >= 4) { done('danse'); Sfx.win(); burst(body); } encore(body, () => danse(body, talk)); });
}

// ---------- 3. le rythme des tambours (doum / tak) ----------
let ctx = null;
function son(type) { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type === 'doum' ? 'sine' : 'triangle'; o.frequency.setValueAtTime(type === 'doum' ? 110 : 520, ctx.currentTime);
  if (type === 'doum') o.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.25); g.gain.setValueAtTime(0.6, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (type === 'doum' ? 0.35 : 0.12)); o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.4); } catch (e) { /* pas d'audio */ } }
function tambour(body, talk) {
  let niv = 3, seq = [], pos = 0, lock = true; const ecran = h('div', { class: 'pc-tambour' }, '🥁'); const info = h('p', { class: 'muted' });
  const flash = (k) => { ecran.textContent = k === 'doum' ? '🟣 DOUM' : '🟡 TAK'; ecran.classList.remove('pop'); void ecran.offsetWidth; ecran.classList.add('pop'); son(k); };
  const joue = () => { lock = true; pos = 0; let i = 0; const t = setInterval(() => { if (!ecran.isConnected) { clearInterval(t); return; } if (i >= seq.length) { clearInterval(t); ecran.textContent = '❓ À toi !'; lock = false; return; } flash(seq[i]); i++; }, 650); };
  const nouvelle = () => { seq = Array.from({ length: niv }, () => (Math.random() < 0.5 ? 'doum' : 'tak')); info.textContent = `Niveau : ${niv} coups à retenir`; setTimeout(joue, 700); };
  const frappe = (k) => { if (lock) return; flash(k); if (k !== seq[pos]) { lock = true; Sfx.tap(); talk('Oups ! Écoute encore une fois.', false); setTimeout(joue, 1200); return; } pos++;
    if (pos === seq.length) { lock = true; Sfx.coin(); if (niv >= 6) { done('tambour'); Sfx.win(); burst(body); talk('Bravo ! Tu as le rythme dans la peau, comme les musiciens de la place !'); encore(body, () => tambour(body, talk)); } else { niv++; talk(`Super ! Maintenant ${niv} coups.`, false); setTimeout(nouvelle, 1100); } } };
  body.replaceChildren(h('p', { class: 'prompt' }, '🥁 Le rythme des tambours : écoute « doum » (grave) et « tak » (aigu), puis rejoue-les !'), ecran, info,
    h('div', { class: 'actions' }, h('button', { class: 'btn pc-doum', type: 'button', onclick: () => frappe('doum') }, '🟣 DOUM'), h('button', { class: 'btn pc-tak', type: 'button', onclick: () => frappe('tak') }, '🟡 TAK')));
  talk('Écoute bien les tambours de la place, puis rejoue le rythme !'); setTimeout(nouvelle, 2200);
}

// ---------- 4. les stands ----------
const STANDS = [['🍵', 'un thé à la menthe', 2], ['🥞', 'un msemen', 3], ['🍊', 'un jus d’orange', 4], ['🍪', 'une chebakia', 1], ['🌽', 'un épi de maïs', 2], ['🎈', 'un ballon lumineux', 5]];
function stands(body, talk) {
  const L = Array.from({ length: 4 }, (_, i) => { const a = pick(STANDS), b = pick(STANDS.filter((x) => x !== a));
    if (i === 0) return { q: `Hajar prend ${a[1]} et ${b[1]}. Combien paie-t-elle ?`, a: a[2] + b[2], why: `${a[2]} + ${b[2]} = ${a[2] + b[2]} €.` };
    if (i === 1) return { q: `Papa achète 3 fois ${a[1]}. Combien paie-t-il ?`, a: 3 * a[2], why: `${a[2]} + ${a[2]} + ${a[2]} = ${3 * a[2]} €.` };
    if (i === 2) return { q: `Hajar a 10 €. Elle achète ${a[1]}. Combien lui reste-t-il ?`, a: 10 - a[2], why: `10 − ${a[2]} = ${10 - a[2]} €.` };
    return { q: `Pour toute la famille : ${a[1]}, ${b[1]} et une chebakia. Combien en tout ?`, a: a[2] + b[2] + 1, why: `${a[2]} + ${b[2]} + 1 = ${a[2] + b[2] + 1} €.` }; });
  body.replaceChildren(h('p', { class: 'prompt' }, '🏮 Les stands de la place : lis les prix et aide Hajar.'), h('div', { class: 'pl-menu' }, ...STANDS.map(([e, n, p]) => h('span', null, `${e} ${n} : ${p} €`))), h('div', { class: 'pc-host' }));
  talk('Hmm, ça sent bon sur la place ! Thé à la menthe, msemen, jus d’orange…');
  pave(body.querySelector('.pc-host'), talk, L, (ok) => { if (ok >= 3) { done('stands'); Sfx.win(); burst(body); } encore(body, () => stands(body, talk)); });
}

export function open(tab = 'arc') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['arc', '🏹 Tir à l’arc', arc], ['danse', '💃 La danse', danse], ['tambour', '🥁 Les tambours', tambour], ['stands', '🏮 Les stands', stands]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'pc-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel pc-panel' }, UI.closeButton(), h('h2', null, '🏮 La grande place de la fête'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'La grande place de la fête', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); head.replaceChildren(h('small', { class: 'muted' }, `${Object.keys(ST().ok).length}/${TABS.length} jeux réussis`)); tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
