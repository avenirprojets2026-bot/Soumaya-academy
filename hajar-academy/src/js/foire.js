// La fête foraine de Hajar : barbe à papa (compter, problèmes), carrousel des nombres (suites), confiserie (dizaines), pêche aux canards (compléments).
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';

const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const ST = () => { const b = S.get(); b.foire = b.foire || { ok: {} }; return b.foire; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));

// ---------- 1. la barbe à papa ----------
function barbe(body, talk) {
  let t = 0; const nuage = h('div', { class: 'fo-nuage' }); const cpt = h('b', null, '0 tour');
  const tourne = () => { if (t >= 10) { talk('Elle est énorme ! Comme celle de Hajar à la foire !', false); return; } t++; nuage.style.setProperty('--s', 0.3 + t * 0.07); nuage.classList.remove('spin'); void nuage.offsetWidth; nuage.classList.add('spin'); cpt.textContent = `${t} tour${t > 1 ? 's' : ''}`; Sfx.coin(); };
  const host = h('div'); const p = ri(2, 4), n = ri(2, 4);
  const L = shuffle([
    { q: `Une barbe à papa coûte ${p} €. Hajar en achète ${n} pour la famille. Combien paie-t-elle ?`, a: p * n, why: `${Array(n).fill(p).join(' + ')} = ${p * n} €.` },
    { q: 'Le marchand a 20 bâtons. Il fait 8 barbes à papa. Combien de bâtons lui reste-t-il ?', a: 12, why: '20 − 8 = 12 bâtons.' },
    { q: 'Il fait 5 barbes roses et 7 barbes violettes. Combien en tout ?', a: 12, why: '5 + 7 = 12 barbes à papa.' },
    { q: 'Hajar, Soumaya et Zakaria ont chacun 1 barbe à papa et 2 sucettes. Combien de sucettes en tout ?', a: 6, why: '2 + 2 + 2 = 6 sucettes.' },
    { q: 'La machine fait 10 tours par barbe. Combien de tours pour 3 barbes ?', a: 30, why: '10, 20, 30 : 30 tours.' },
  ]).slice(0, 4);
  body.replaceChildren(h('p', { class: 'prompt' }, '🍭 La barbe à papa : fais tourner la machine !'), h('div', { class: 'fo-machine' }, nuage, h('span', { class: 'fo-baton' })),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'fo-tourne', onclick: tourne }, '🌀 Tourne !'), cpt), host);
  talk('Hajar adore la barbe à papa ! Fais tourner la machine, puis aide le marchand à calculer.');
  pave(host, talk, L, (ok) => { if (ok >= 3) { done('barbe'); Sfx.win(); burst(body); } encore(body, () => barbe(body, talk)); });
}

// ---------- 2. le carrousel des nombres : suites ----------
function carrousel(body, talk) {
  const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🎠 Le carrousel des nombres : un cheval a perdu son numéro !'), host);
  const L = Array.from({ length: 5 }, (_, i) => { const pas = [1, 2, 5, 10, 2][i], dep = pas === 10 ? ri(1, 4) * 10 + (i === 3 ? ri(0, 9) : 0) : ri(1, 60); const s = Array.from({ length: 6 }, (_, k) => dep + k * pas); const m = ri(1, 4); const a = s[m];
    const pic = () => h('div', { class: 'fo-car' }, ...s.map((v, k) => h('span', { class: 'fo-cheval' + (k === m ? ' miss' : '') }, h('i', null, k % 2 ? '🦄' : '🐴'), h('b', null, k === m ? '?' : String(v)))));
    return { q: `Les chevaux avancent de ${pas} en ${pas}. Quel numéro manque ?`, opts: (pas === 1 ? [a, a + 10, a > 10 ? a - 10 : a + 20] : [a, a + 1, a - 1]).map(String), pic, why: `${s[m - 1]} + ${pas} = ${a}.` }; });
  talk('Bienvenue au carrousel ! Chaque cheval porte un numéro. Trouve celui qui manque.');
  qcm(host, talk, L, (ok) => { if (ok >= 4) { done('carrousel'); Sfx.win(); burst(body); } encore(body, () => carrousel(body, talk)); });
}

// ---------- 3. la confiserie : sachets de 10 ----------
const BONBONS = ['🍬', '🍭', '🍫', '🧁', '🍡'];
function confiserie(body, talk) {
  const host = h('div');
  const L = Array.from({ length: 5 }, (_, i) => { const e = BONBONS[i]; const d = ri(1, 7), u = ri(0, 9); const n = 10 * d + u;
    if (i === 4) { const prix = ri(2, 5), q = ri(2, 4); return { q: `Un sachet de ${e} coûte ${prix} €. Hajar en prend ${q}. Combien paie-t-elle ?`, a: prix * q, why: `${Array(q).fill(prix).join(' + ')} = ${prix * q} €.` }; }
    return { q: `Combien de ${e} dans la vitrine ? (un sachet = 10)`, a: n, pic: () => h('div', { class: 'fo-vitrine' }, ...Array.from({ length: d }, () => h('span', { class: 'fo-sachet' }, e, h('small', null, '10'))), ...Array.from({ length: u }, () => h('span', { class: 'fo-un' }, e))),
      why: `${d} sachet${d > 1 ? 's' : ''} de 10 et ${u} bonbon${u > 1 ? 's' : ''} : ${n}.` }; });
  body.replaceChildren(h('p', { class: 'prompt' }, '🍬 La confiserie : les bonbons sont rangés par sachets de 10 !'), host);
  talk('Miam, la confiserie ! Chaque sachet contient dix bonbons. Compte les dizaines, puis les bonbons tout seuls.');
  pave(host, talk, L, (ok) => { if (ok >= 4) { done('confiserie'); Sfx.win(); burst(body); } encore(body, () => confiserie(body, talk)); });
}

// ---------- 4. la pêche aux canards : deux canards qui font la cible ----------
function peche(body, talk) {
  let manche = 0, ok = 0, sel = []; const N = 4; const mare = h('div', { class: 'fo-mare' }), consigne = h('p', { class: 'prompt' });
  const next = () => { if (manche >= N) { mare.replaceChildren(); consigne.textContent = `${ok} / ${N} pêches réussies !`; if (ok >= 3) { done('peche'); Sfx.win(); burst(body); } encore(body, () => peche(body, talk)); return; }
    const cible = [10, 10, 20, 15][manche] || 10; const a = ri(1, cible - 1); const nums = new Set([a, cible - a]);
    for (const x of shuffle(Array.from({ length: cible + 5 }, (_, k) => k + 1))) { if (nums.size >= 8) break; if (x === cible || nums.has(x)) continue; if (x < cible && nums.has(cible - x)) continue; nums.add(x); }
    sel = []; consigne.textContent = `🦆 Pêche 2 canards qui font ${cible} ensemble !`; Voice.speak(`Pêche deux canards qui font ${cible} ensemble.`);
    mare.replaceChildren(...shuffle([...nums]).map((v) => h('button', { class: 'fo-canard', type: 'button', onclick: (e) => { const b = e.currentTarget; if (b.disabled) return; b.classList.add('on'); sel.push([v, b]); Sfx.tap();
      if (sel.length === 2) { const s = sel[0][0] + sel[1][0]; const g = s === cible; mare.querySelectorAll('button').forEach((x) => { x.disabled = true; }); sel.forEach(([, x]) => x.classList.add(g ? 'right' : 'wrong'));
        if (g) { ok++; Sfx.coin(); burst(mare); } talk(g ? `Bravo ! ${sel[0][0]} + ${sel[1][0]} = ${cible}. Tu gagnes une peluche !` : `${sel[0][0]} + ${sel[1][0]} = ${s}, pas ${cible}. Essaie au prochain tour !`, false); manche++; setTimeout(next, 2400); } } }, '🦆', h('b', null, String(v))))); };
  body.replaceChildren(consigne, mare); talk('La pêche aux canards ! Attrape deux canards dont les nombres font le total demandé.'); next();
}


// ---------- 5. l'horloge géante : lire l'heure ----------
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
function horlogeSvg(hh, mm) { const s = sv('svg', { viewBox: '0 0 200 200', class: 'fo-clock' });
  s.append(sv('circle', { cx: 100, cy: 100, r: 92, fill: '#fff', stroke: '#b07cff', 'stroke-width': 8 }));
  for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; const t = sv('text', { x: 100 + 72 * Math.cos(a), y: 100 + 72 * Math.sin(a) + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#1f2a44' }); t.textContent = i; s.append(t); }
  const ah = ((hh % 12) * 30 + mm / 2 - 90) * Math.PI / 180, am = (mm * 6 - 90) * Math.PI / 180;
  s.append(sv('line', { x1: 100, y1: 100, x2: 100 + 45 * Math.cos(ah), y2: 100 + 45 * Math.sin(ah), stroke: '#e0407a', 'stroke-width': 8, 'stroke-linecap': 'round' }),
    sv('line', { x1: 100, y1: 100, x2: 100 + 66 * Math.cos(am), y2: 100 + 66 * Math.sin(am), stroke: '#6d3bd1', 'stroke-width': 5, 'stroke-linecap': 'round' }), sv('circle', { cx: 100, cy: 100, r: 6, fill: '#1f2a44' }));
  return s; }
const dit = (hh, mm) => (mm === 30 ? `${hh} heures et demie` : `${hh} heures`).replace(/^1 heures/, '1 heure');
function horloge(body, talk) {
  const host = h('div'); const ACT = ['le carrousel ouvre', 'le spectacle commence', 'Hajar mange sa barbe à papa', 'la grande roue tourne', 'la pêche aux canards ferme', 'papa achète les gaufres'];
  const L = shuffle(ACT).slice(0, 5).map((act, i) => { const hh = ri(1, 12), mm = i < 3 ? 0 : 30; const bon = dit(hh, mm);
    const faux = [dit(hh % 12 + 1, mm), mm ? dit(hh, 0) : dit(hh, 30), dit((hh + 5) % 12 + 1, mm)].filter((v, k, a) => v !== bon && a.indexOf(v) === k).slice(0, 2);
    return { q: `À la fête, ${act}. Quelle heure est-il ?`, opts: [bon, ...faux], pic: () => horlogeSvg(hh, mm), why: mm ? `La grande aiguille est sur le 6 : c’est la demie. La petite est entre le ${hh} et le ${hh % 12 + 1}.` : `La grande aiguille est sur le 12, la petite sur le ${hh} : il est ${bon}.` }; });
  body.replaceChildren(h('p', { class: 'prompt' }, '🕐 L’horloge géante de la fête : lis l’heure !'), h('p', { class: 'muted' }, 'La petite aiguille (rose) montre les heures. La grande aiguille (violette) montre les minutes.'), host);
  talk('Voici l’horloge géante de la fête ! La petite aiguille montre l’heure, la grande montre les minutes.');
  qcm(host, talk, L, (ok) => { if (ok >= 4) { done('horloge'); Sfx.win(); burst(body); } encore(body, () => horloge(body, talk)); });
}

export function open(tab = 'barbe') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const TABS = [['barbe', '🍭 Barbe à papa', barbe], ['carrousel', '🎠 Le carrousel', carrousel], ['confiserie', '🍬 La confiserie', confiserie], ['peche', '🦆 Pêche aux canards', peche], ['horloge', '🕐 L’horloge géante', horloge]];
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'fo-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel fo-panel' }, UI.closeButton(), h('h2', null, '🎡 La fête foraine'), head, h('div', { class: 'actions wrap' }, ...tabs), body, say), { label: 'La fête foraine', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); const n = Object.keys(ST().ok).length; head.replaceChildren(h('small', { class: 'muted' }, `${n}/${TABS.length} attractions réussies`));
    tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); TABS.find((x) => x[0] === k)[2](body, talk); }
  go(tab);
}
