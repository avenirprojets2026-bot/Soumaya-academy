// Le Dressing enchanté de Hajar (plan de Papa, 14/12) : collections de tenues gagnées dans les mondes,
// boutique en euros, paires de chaussures, couture (cm), motifs, symétrie, inventaire, accords du pluriel,
// consignes à lire, étiquettes, néerlandais, météo, valise, dressing secret de Muezza et album de mode.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as S from './save.js';
import * as Sfx from './sfx.js';
import * as Voice from './voice.js';
import { burst, shuffle, ri, qcm } from './workshop.js';
import { pave } from './maths2.js';
import { billet, piece } from './europe.js';
import { SCENES } from './scenes.js';
import { asset } from './asset.js';
import * as DEFILE from './defile.js';
import { meteoFilm, METEO } from './chambre.js';

const pick = (a) => a[ri(0, a.length - 1)];
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
export const ST = () => { const b = S.get(); b.dressing = b.dressing || { ok: {}, album: [], bijoux: [], muezza: [] }; const d = b.dressing; d.album = d.album || []; d.bijoux = d.bijoux || []; d.muezza = d.muezza || []; d.ok = d.ok || {}; return d; };
const done = (k) => { const st = ST(); if (!st.ok[k]) { st.ok[k] = true; star(2); } S.save(); };
const encore = (body, again) => body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: again }, '🔁 Encore')));
const card = (emo, txt, extra = {}) => h('button', { class: 'dr-card', type: 'button', ...extra }, h('span', { class: 'dr-emo' }, emo), h('small', null, txt));

// ---------- les collections de tenues (une par monde) ----------
export const TENUES = [
  ['palais', 'Princesse royale', 'Le Palais des Étoiles'], ['ocean', 'Princesse des océans', 'La Cité sous l’Océan'], ['foret', 'Fée des bois', 'La Forêt des Mots'],
  ['nombres', 'Magicienne des chiffres', 'La Salle des Nombres'], ['observatoire', 'Princesse des galaxies', 'L’Observatoire'], ['studio', 'Artiste arc-en-ciel', 'Le studio de dessin'],
  ['theatre', 'Star de la scène', 'Le Théâtre des Harmonies'], ['atelier', 'Petite alchimiste', 'L’Atelier des merveilles'], ['corps', 'Petite doctoresse comme Papa', 'Le Sanctuaire du Corps Humain'],
  ['placefete', 'Caftan royal marocain', 'La Médina'], ['gare', 'Voyageuse élégante', 'La Gare d’Europe'], ['tour', 'Héroïne du futur', 'La Tour numérique'],
  ['miroirs', 'Princesse de cristal', 'Le Palais des Miroirs'], ['biblio', 'Gardienne des histoires', 'La Bibliothèque enchantée'], ['vallee', 'Exploratrice de la nature', 'La Vallée de Belgique'],
];
const tenueImg = (id) => asset(`assets/tenues/${id}.webp`);
const cinesDe = (w) => [...new Set(((SCENES[w] && SCENES[w].hotspots) || []).map((x) => x.act && x.act.cine).filter(Boolean).map((c) => c.split('/').pop().replace(/\.webm$/, '')))];
const vus = () => S.get().cinesVus || {};
// une tenue est gagnée quand Hajar a découvert 2 scènes en vidéo de ce monde (ou toutes s'il y en a moins)
export function progres(w) { const c = cinesDe(w); const n = c.filter((x) => vus()[x]).length; return { n, max: Math.min(2, c.length || 1) }; }
export const gagnee = (w) => !!S.get().tenuesForce || (() => { const p = progres(w); return p.n >= p.max; })();
// renvoie la tenue nouvellement gagnée par la vidéo qui vient d'être vue (appelé par world.js)
export function verifier() {
  const st = ST(); st.annonce = st.annonce || {};
  const t = TENUES.find(([w]) => gagnee(w) && !st.annonce[w]); if (!t) return null;
  st.annonce[t[0]] = Date.now(); S.save(); return t;
}

function tenues(body, talk) {
  const st = ST(); const nb = TENUES.filter(([w]) => gagnee(w)).length;
  const scene = h('div', { class: 'dr-stage' }); const info = h('p', { class: 'muted' });
  const show = (t) => { const ok = gagnee(t[0]);
    scene.replaceChildren(h('img', { class: 'dr-stage-img' + (ok ? ' on' : ' lock'), src: tenueImg(t[0]), alt: t[1] }));
    if (ok) { info.replaceChildren(h('b', null, `👗 ${t[1]}`), ` — gagnée dans ${t[2]}. `, h('button', { class: 'btn small primary', type: 'button', onclick: () => { st.porte = t[0]; S.save(); Sfx.win(); burst(scene); talk(`Hajar porte maintenant la tenue ${t[1]} ! Elle la verra sur le podium et dans son album.`); } }, st.porte === t[0] ? '✅ Je la porte' : '✨ Je la porte'));
      talk(`${t[1]} ! Tu l’as gagnée dans ${t[2]}.`); }
    else { const p = progres(t[0]); info.textContent = `🔒 ${t[1]} : découvre ${p.max} scènes en vidéo dans ${t[2]} (${p.n}/${p.max}).`; talk(`Cette tenue se gagne dans ${t[2]}. Découvre ${p.max} scènes secrètes là-bas !`); Sfx.tap(); } };
  const grid = h('div', { class: 'dr-tenues' }, ...TENUES.map((t) => h('button', { class: 'dr-tenue' + (gagnee(t[0]) ? '' : ' lock') + (st.porte === t[0] ? ' porte' : ''), type: 'button', onclick: () => show(t) },
    h('img', { src: tenueImg(t[0]), alt: '', loading: 'lazy' }), h('small', null, gagnee(t[0]) ? t[1] : '🔒 ' + t[1]))));
  body.replaceChildren(h('p', { class: 'prompt' }, `👗 Mes collections : ${nb} / ${TENUES.length} tenues gagnées`), h('div', { class: 'dr-col' }, scene, h('div', null, info, grid)));
  const cur = TENUES.find((t) => t[0] === st.porte) || TENUES.find((t) => gagnee(t[0])) || TENUES[0]; show(cur);
  if (nb >= 1) done('tenues');
}

// ---------- 1. la boutique (20 € fictifs) ----------
const ART = [['👗', 'la robe rose', 8], ['👟', 'les baskets', 7], ['👜', 'le sac à main', 5], ['🎀', 'le nœud', 2], ['💍', 'la bague', 3], ['🕶️', 'les lunettes', 4], ['🧦', 'les chaussettes', 2], ['👑', 'la couronne', 6]];
const etal = (onPick) => h('div', { class: 'dr-etal' }, ...ART.map((a) => card(a[0], `${a[1]} · ${a[2]} €`, { onclick: (e) => onPick && onPick(a, e.currentTarget) })));
function boutique(body, talk) {
  let etape = 0, ok = 0; const zone = h('div'); const N = 7;
  const fin = () => { zone.replaceChildren(h('p', { class: 'prompt' }, `🛍️ ${ok} / ${N} ! Quelle bonne vendeuse !`)); if (ok >= 6) { done('boutique'); Sfx.win(); burst(body); } encore(zone, () => boutique(body, talk)); };
  const next = () => { etape++; if (etape > N) return fin(); PLAN[etape - 1](); };
  const calc = () => { const [a, b] = shuffle(ART).slice(0, 2);
    zone.replaceChildren(h('p', { class: 'prompt' }, 'Hajar a 20 € dans sa bourse.'), etal()); const host = h('div'); zone.append(host);
    pave(host, talk, [{ q: `Achète ${a[1]} et ${b[1]}. Combien dois-tu payer ?`, a: a[2] + b[2], why: `${a[2]} + ${b[2]} = ${a[2] + b[2]} €.` }], (o) => { ok += o; next(); }); };
  const rendre = () => { const a = pick(ART.filter((x) => x[2] < 10)); const host = h('div');
    zone.replaceChildren(h('p', { class: 'prompt' }, `Tu achètes ${a[1]} (${a[2]} €) avec ce billet :`), h('div', { class: 'dr-money' }, billet(10)), host);
    pave(host, talk, [{ q: `Combien la vendeuse doit-elle te rendre ?`, a: 10 - a[2], why: `10 − ${a[2]} = ${10 - a[2]} €.` }], (o) => { ok += o; next(); }); };
  const panier = (cible, nbArt, txt) => { const pris = new Set(); const tot = h('b', null, '0 €'); const sel = h('div', { class: 'dr-panier' });
    const maj = () => { const s = [...pris].reduce((x, a) => x + a[2], 0); tot.textContent = s + ' €'; sel.replaceChildren(...[...pris].map((a) => h('span', null, a[0]))); };
    zone.replaceChildren(h('p', { class: 'prompt' }, txt), etal((a, el) => { if (pris.has(a)) { pris.delete(a); el.classList.remove('on'); } else { pris.add(a); el.classList.add('on'); } Sfx.tap(); maj(); }),
      h('p', null, '🧺 Mon panier : ', sel, ' Total : ', tot),
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const s = [...pris].reduce((x, a) => x + a[2], 0);
        const good = s === cible && (!nbArt || pris.size === nbArt);
        if (good) { ok++; Sfx.win(); burst(zone); talk(`Bravo ! ${[...pris].map((a) => a[2]).join(' + ')} = ${cible} €.`, false); } else { Sfx.tap(); talk(`Ton panier fait ${s} € avec ${pris.size} article${pris.size > 1 ? 's' : ''}. Il fallait ${nbArt ? nbArt + ' articles pour ' : ''}${cible} €.`, false); }
        setTimeout(next, 2600); } }, '✅ Je paie'))); maj(); talk(txt); };
  const trois = () => panier(15, 3, 'Trouve trois articles qui coûtent ensemble exactement 15 €.');
  const dix = () => panier(10, 0, 'Dépense exactement 10 € : choisis les articles !');
  const assez = () => { zone.replaceChildren(h('p', { class: 'prompt' }, 'Hajar a 20 €.'), etal()); const host = h('div'); zone.append(host);
    qcm(host, talk, [{ q: 'Peut-elle acheter la robe rose, les baskets et le sac à main ?', opts: ['Oui, juste : 8 + 7 + 5 = 20 €', 'Non, il manque de l’argent', 'Oui, et il reste 5 €'], why: '8 + 7 + 5 = 20 € : c’est exactement ce qu’elle a.' }], (o) => { ok += o; next(); }); };
  const payer = () => { const a = pick(ART); let tot = 0; const t = h('b', null, '0 €'); const hand = h('div', { class: 'eu-hand' });
    const add = (v, el) => { tot += v; t.textContent = tot + ' €'; hand.append(el); Sfx.coin(); if (tot >= a[2]) { const g = tot === a[2]; if (g) { ok++; Sfx.win(); burst(zone); } talk(g ? `Parfait ! Tu as donné exactement ${a[2]} €.` : `Oups, tu as donné ${tot} € au lieu de ${a[2]} €.`, false); setTimeout(next, 2400); } };
    zone.replaceChildren(h('p', { class: 'prompt' }, `Paie ${a[1]} (${a[2]} €) avec les pièces et les billets, sans dépasser !`), h('div', { class: 'dr-money' },
      piece([100, '1', '€', 'bi1'], { onclick: () => add(1, piece([100, '1', '€', 'bi1'], { class: 'eu-piece mini bi1' })) }),
      piece([200, '2', '€', 'bi2'], { onclick: () => add(2, piece([200, '2', '€', 'bi2'], { class: 'eu-piece mini bi2' })) }),
      billet(5, { onclick: () => add(5, billet(5, { class: 'eu-note mini' })) })), h('p', null, 'Donné : ', t), hand); talk(`Paie ${a[1]} : ${a[2]} euros.`); };
  const deux = () => { const avoir = pick([20, 25, 30]), a = ri(6, 12), b = ri(4, 9); const host = h('div');
    zone.replaceChildren(h('p', { class: 'prompt' }, `Hajar a ${avoir} € dans sa bourse.`), h('div', { class: 'dr-etal' }, card('👜', `un sac · ${a} €`), card('👟', `des chaussures · ${b} €`)), host);
    pave(host, talk, [{ q: `Elle achète un sac à ${a} € et des chaussures à ${b} €. Combien lui reste-t-il ?`, a: avoir - a - b, why: `D’abord ${a} + ${b} = ${a + b} €, puis ${avoir} − ${a + b} = ${avoir - a - b} €.` }], (o) => { ok += o; next(); }); };
  const PLAN = [calc, rendre, trois, payer, deux, assez, dix];
  body.replaceChildren(zone); talk('Bienvenue dans la boutique de Hajar ! Tu as 20 euros pour faire tes achats.'); next();
}

// ---------- 2. retrouve les paires ----------
const CH = ['👟', '👠', '🥿', '🩰', '👢', '🩴', '👞', '🥾'];
function paires(body, talk) {
  const st0 = ST(); const k = Math.min(8, st0.niveauPaires || 4); const zone = h('div'); const types = shuffle(CH).slice(0, k);
  const pieds = shuffle(types.flatMap((e) => [[e, 'G'], [e, 'D']])); let sel = null, trouve = 0;
  const grid = h('div', { class: 'dr-paires' }, ...pieds.map(([e, c]) => { const b = h('button', { class: 'dr-pied' + (c === 'G' ? ' g' : ''), type: 'button', 'aria-label': `${e} pied ${c === 'G' ? 'gauche' : 'droit'}` }, h('span', null, e), h('small', null, c === 'G' ? 'gauche' : 'droit'));
    b.onclick = () => { if (b.classList.contains('ok')) return; Sfx.tap();
      if (!sel) { sel = [b, e, c]; b.classList.add('sel'); return; }
      const [b0, e0, c0] = sel; sel = null; b0.classList.remove('sel'); if (b0 === b) return;
      if (e0 === e && c0 !== c) { b0.classList.add('ok'); b.classList.add('ok'); trouve++; Sfx.coin(); talk(`Une paire ! Un pied gauche et un pied droit.`, false);
        if (trouve === k) { Sfx.win(); burst(zone); questions(); } }
      else talk(e0 === e ? 'Ce sont deux pieds pareils ! Il faut un gauche et un droit.' : 'Ces deux chaussures ne sont pas pareilles.', false); }; return b; }));
  const questions = () => { const host = h('div'); zone.append(host); const a = ri(3, 6), b = ri(5, 9) * 2, c = ri(3, 6), d = ri(1, 3), e = ri(5, 8) * 2 + 1;
    pave(host, talk, [{ q: `Combien de chaussures y a-t-il dans ${a} paires ?`, a: 2 * a, why: `${a} paires = ${a} fois 2 = ${2 * a} chaussures.` },
      { q: `Combien de paires peux-tu former avec ${b} chaussures assorties ?`, a: b / 2, why: `${b} chaussures, c’est ${b / 2} paires de 2.` },
      { q: `Hajar a ${c} paires et en reçoit ${d}. Combien a-t-elle de chaussures ?`, a: 2 * (c + d), why: `${c} + ${d} = ${c + d} paires, donc ${2 * (c + d)} chaussures.` },
      { q: `Avec ${e} chaussures, combien de paires complètes au maximum ?`, a: (e - 1) / 2, why: `${e - 1} chaussures font ${(e - 1) / 2} paires ; il en reste une toute seule.` }],
    (o) => { if (o >= 3) { done('paires'); burst(body); const st = ST(); st.niveauPaires = Math.min(8, k + 1); S.save(); } encore(zone, () => paires(body, talk)); }); };
  zone.append(h('p', { class: 'prompt' }, `👟 Muezza a renversé les boîtes ! Retrouve les ${k} paires : un pied gauche et un pied droit.`), grid);
  body.replaceChildren(zone); talk('Oh non, Muezza a renversé toutes les boîtes ! Retrouve les paires : un pied gauche avec un pied droit.');
}

// ---------- 3. la petite couturière (cm) ----------
function regle(cm, longueurs) { const W = 330, u = W / 32;
  const s = `<svg viewBox="0 0 ${W + 20} ${40 + longueurs.length * 22}" class="dr-regle"><rect x="10" y="4" width="${W}" height="26" rx="4" fill="#ffe9a8" stroke="#c9a23a"/>` +
    Array.from({ length: cm + 1 }, (_, i) => `<line x1="${10 + i * u}" y1="4" x2="${10 + i * u}" y2="${i % 5 ? 12 : 18}" stroke="#7a5a10"/>${i % 5 ? '' : `<text x="${10 + i * u}" y="27" font-size="9" text-anchor="middle" fill="#5b3f00">${i}</text>`}`).join('') +
    longueurs.map((l, k) => `<rect x="10" y="${38 + k * 22}" width="${l[0] * u}" height="12" rx="6" fill="${l[1]}"/>`).join('') + '</svg>';
  const d = h('div', { class: 'dr-regle-w' }); d.innerHTML = s; return d; }
function couture(body, talk) {
  const zone = h('div'); body.replaceChildren(zone); let ok = 0;
  const a = ri(6, 16), b = ri(6, 16) === a ? a + 3 : ri(6, 16), tot = 30, use = ri(7, 18);
  const steps = [
    (fin) => pave(zone, talk, [{ q: 'Mesure le ruban rose avec la règle. Combien de centimètres ?', a, pic: () => regle(30, [[a, '#ff7eb6']]), why: `Le ruban commence à 0 et s’arrête à ${a} cm.` }], fin),
    (fin) => qcm(zone, talk, [{ q: 'Quel ruban est le plus court ?', pic: () => regle(30, [[a, '#ff7eb6'], [b, '#8e7dff']]), opts: a < b ? ['le ruban rose', 'le ruban violet', 'ils sont pareils'] : ['le ruban violet', 'le ruban rose', 'ils sont pareils'], why: `Rose : ${a} cm, violet : ${b} cm.` }], fin),
    (fin) => pave(zone, talk, [{ q: `Hajar a un ruban de ${tot} cm. Elle utilise ${use} cm pour décorer son sac. Combien de centimètres lui reste-t-il ?`, a: tot - use, why: `${tot} − ${use} = ${tot - use} cm.` }], fin),
    (fin) => { const cible = pick([10, 12, 15, 20]); const out = h('b', null, '0 cm'); const r = h('input', { type: 'range', min: 0, max: 30, value: 0, class: 'dr-range', 'aria-label': 'longueur à couper' }); const pic = h('div');
      const draw = () => { out.textContent = r.value + ' cm'; pic.replaceChildren(regle(30, [[+r.value, '#3fbf8f']])); }; r.oninput = draw; draw();
      zone.append(h('p', { class: 'prompt' }, `✂️ Coupe une bande de ${cible} cm : glisse les ciseaux.`), pic, h('p', null, r, ' ', out),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const g = +r.value === cible; if (g) { Sfx.win(); burst(zone); talk(`Parfait, ${cible} centimètres !`, false); } else talk(`Tu as coupé ${r.value} cm au lieu de ${cible} cm.`, false); setTimeout(() => fin(g ? 1 : 0), 2000); } }, '✂️ Je coupe')));
      talk(`Coupe une bande de ${cible} centimètres.`); },
  ];
  let i = 0; const run = () => { if (i >= steps.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🧵 ${ok} / ${steps.length} ! Belle couturière !`)); if (ok >= 3) { done('couture'); burst(body); } encore(zone, () => couture(body, talk)); return; }
    zone.replaceChildren(); steps[i++]((o) => { ok += o; setTimeout(run, 300); }); };
  talk('Bienvenue dans l’atelier de couture ! Prends la règle : on mesure en centimètres.'); run();
}

// ---------- 4. la créatrice de motifs (bracelets) ----------
const MOTIFS = [['🔴', '🔵'], ['💎', '💎', '🌸'], ['🎀', '⭐', '⭐'], ['💜', '💗'], ['🌸', '🌼', '🌷'], ['⭐', '🌙', '🌙', '⭐']];
function motifs(body, talk) {
  let n = 0, ok = 0; const zone = h('div'); body.replaceChildren(zone);
  const ask = () => { if (n >= 5) { zone.replaceChildren(h('p', { class: 'prompt' }, `📿 ${ok} / 5 !`), bijoux()); if (ok >= 4) { done('motifs'); burst(body); } encore(zone, () => motifs(body, talk)); return; }
    n++; const m = pick(MOTIFS); const L = m.length * 2 + ri(0, m.length - 1); const seq = Array.from({ length: L + 3 }, (_, k) => m[k % m.length]);
    const vu = seq.slice(0, L), rep = seq.slice(L).join(' ');
    const faux = shuffle([seq.slice(L + 1).concat(m[0]).join(' '), [...seq.slice(L)].reverse().join(' '), Array(3).fill(seq[L]).join(' ')]).filter((x) => x !== rep);
    const host = h('div'); zone.replaceChildren(h('p', { class: 'prompt' }, '📿 Continue le bracelet : quelles sont les 3 perles suivantes ?'), h('div', { class: 'dr-seq' }, ...vu.map((e) => h('span', null, e)), h('span', { class: 'q' }, '❓ ❓ ❓')), host);
    qcm(host, talk, [{ q: 'Quelles perles viennent ensuite ?', opts: [rep, ...faux.slice(0, 2)], why: `Le motif se répète : ${m.join(' ')}.` }], (o) => { ok += o; if (o) { const st = ST(); st.bijoux.push(seq.slice(0, m.length * 3).join('')); st.bijoux = st.bijoux.slice(-12); S.save(); } setTimeout(ask, 300); }); };
  const bijoux = () => h('div', { class: 'dr-bijoux' }, h('b', null, '💎 Mes bracelets : '), ...ST().bijoux.map((x) => h('span', { class: 'dr-bracelet' }, x)));
  talk('Complète les suites de perles : chaque suite réussie devient un vrai bracelet pour Hajar !'); ask();
}

// ---------- 5. la symétrie magique ----------
const FORMES = { robe: ['0011', '0111', '0011', '0001', '0011', '0111', '1111'], papillon: ['1100', '1110', '0111', '0011', '0111', '1110', '1100'], couronne: ['1001', '1001', '1011', '1111', '1111', '0000', '0000'],
  sac: ['0001', '0010', '0010', '1111', '1111', '1111', '1111'], noeud: ['0000', '1100', '1110', '1111', '1110', '1100', '0000'], ballerine: ['0000', '0000', '0001', '0011', '1111', '1111', '0110'] };
const NOMS = { robe: 'la robe', papillon: 'le papillon', couronne: 'la couronne', sac: 'le sac à main', noeud: 'le nœud', ballerine: 'la ballerine' };
function symetrie(body, talk) {
  const nom = pick(Object.keys(FORMES)); const F = FORMES[nom]; const rows = F.length, half = 4; const want = new Set(); const mine = new Set();
  F.forEach((r, y) => r.split('').forEach((c, x) => { if (c === '1') want.add(`${y}:${2 * half - 1 - x}`); }));
  const grid = h('div', { class: 'dr-sym', style: `grid-template-columns:repeat(${2 * half},1fr)` });
  for (let y = 0; y < rows; y++) for (let x = 0; x < 2 * half; x++) { const left = x < half; const on = left && F[y][x] === '1';
    const c = h('button', { class: 'dr-cell' + (left ? ' l' : '') + (on ? ' on' : ''), type: 'button', disabled: left ? '' : null, 'aria-label': `case ${y + 1}-${x + 1}` });
    if (!left) c.onclick = () => { const k = `${y}:${x}`; mine.has(k) ? mine.delete(k) : mine.add(k); c.classList.toggle('on'); Sfx.tap(); }; grid.append(c); }
  const check = () => { const good = want.size === mine.size && [...want].every((k) => mine.has(k));
    if (good) { done('symetrie'); Sfx.win(); burst(body); talk(`Magnifique ! ${NOMS[nom]} est parfaitement symétrique. C’est un nouvel accessoire !`); }
    else { const manque = [...want].filter((k) => !mine.has(k)).length, trop = [...mine].filter((k) => !want.has(k)).length; talk(`Presque ! ${manque ? `Il manque ${manque} case${manque > 1 ? 's' : ''}. ` : ''}${trop ? `${trop} case${trop > 1 ? 's sont' : ' est'} en trop.` : ''} Regarde comme dans un miroir.`); } };
  body.replaceChildren(h('p', { class: 'prompt' }, `🪞 Dessine l’autre moitié de ${NOMS[nom]}, comme dans un miroir.`), h('div', { class: 'dr-symw' }, grid),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: check }, '✨ Vérifier'), h('button', { class: 'btn', type: 'button', onclick: () => symetrie(body, talk) }, '🔁 Une autre forme')));
  talk(`Voici la moitié de ${NOMS[nom]}. Colorie les cases de droite pour faire l’autre moitié, comme dans un miroir.`);
}

// ---------- 6. l'inventaire du dressing (tableau à double entrée) ----------
function inventaire(body, talk) {
  const T = ['👟 Baskets', '👢 Bottes', '🩴 Sandales'], C = ['roses', 'bleues', 'violettes']; const V = T.map(() => C.map(() => ri(1, 5)));
  const tab = h('table', { class: 'dr-tab' }, h('tr', null, h('th', null, 'Paires'), ...C.map((c) => h('th', null, c))), ...T.map((t, i) => h('tr', null, h('th', null, t), ...V[i].map((v) => h('td', null, String(v))))));
  const ti = ri(0, 2), ci = ri(0, 2), tj = ri(0, 2); const col = C.map((_, j) => V.reduce((a, r) => a + r[j], 0)); const maxc = col.indexOf(Math.max(...col));
  const tot = V.flat().reduce((a, b) => a + b, 0); const host = h('div'); const diag = h('div', { class: 'dr-diag' });
  body.replaceChildren(h('p', { class: 'prompt' }, '📊 L’inventaire du dressing (toutes les quantités sont des paires)'), h('div', { class: 'dr-tabw' }, tab), host, diag);
  const fin = (ok) => { diag.replaceChildren(h('b', null, '📦 Le diagramme des boîtes à chaussures'), ...C.map((c, j) => h('div', { class: 'dr-bar' }, h('span', null, c), h('i', { style: `width:${col[j] * 8}%` }), h('b', null, String(col[j])))));
    if (ok >= 3) { done('inventaire'); burst(body); } encore(body, () => inventaire(body, talk)); };
  pave(host, talk, [{ q: `Combien y a-t-il de paires de ${T[ti].split(' ')[1].toLowerCase()} ${C[ci]} ?`, a: V[ti][ci], why: `Ligne ${T[ti].split(' ')[1]}, colonne ${C[ci]} : ${V[ti][ci]}.` },
    { q: `Combien y a-t-il de paires de ${T[tj].split(' ')[1].toLowerCase()} en tout ?`, a: V[tj].reduce((a, b) => a + b, 0), why: `${V[tj].join(' + ')} = ${V[tj].reduce((a, b) => a + b, 0)}.` },
    { q: `Combien de paires ${C[maxc]} y a-t-il en tout ?`, a: col[maxc], why: `${V.map((r) => r[maxc]).join(' + ')} = ${col[maxc]}. C’est la couleur la plus représentée${col.filter((x) => x === col[maxc]).length > 1 ? ' (à égalité)' : ''}.` },
    { q: 'Combien Hajar possède-t-elle de paires au total ?', a: tot, why: `On additionne tout le tableau : ${tot} paires.` }], fin);
  talk('Voici l’inventaire du dressing. Lis bien le tableau : une ligne pour chaque sorte de chaussures, une colonne pour chaque couleur.');
}

// ---------- 7. le miroir des accords (singulier → pluriel) ----------
const ACC = [['👗', 'une robe rose', 'des robes roses', ['des robe rose', 'des robes rose']], ['👜', 'un joli sac', 'des jolis sacs', ['des joli sacs', 'des jolis sac']], ['🎩', 'un chapeau', 'des chapeaux', ['des chapeaus', 'des chapeau']],
  ['💎', 'un bijou', 'des bijoux', ['des bijous', 'des bijou']], ['👟', 'une chaussure blanche', 'des chaussures blanches', ['des chaussure blanches', 'des chaussures blanche']], ['🧥', 'un manteau bleu', 'des manteaux bleus', ['des manteaus bleus', 'des manteaux bleu']],
  ['🧣', 'une écharpe douce', 'des écharpes douces', ['des écharpe douces', 'des écharpes douce']], ['🎀', 'un nœud doré', 'des nœuds dorés', ['des nœud dorés', 'des nœuds doré']], ['👑', 'une couronne', 'des couronnes', ['des couronnes s', 'des couronne']]];
function accords(body, talk) {
  const L = shuffle(ACC).slice(0, 6); const host = h('div'); body.replaceChildren(h('p', { class: 'prompt' }, '🪞 Le miroir magique met tout au pluriel ! Choisis la bonne écriture.'), host);
  qcm(host, talk, L.map(([e, s, p, f]) => ({ q: `${s} → dans le miroir, il y en a plusieurs : comment écrit-on ?`, pic: () => h('div', { class: 'dr-mir' }, h('span', null, e), h('span', { class: 'm' }, e + e + e)), opts: [p, ...f], why: `On écrit « ${p} » : ${p.endsWith('x') || p.includes('x ') ? 'mots en -eau, -ou ou -eu : on ajoute souvent un x !' : 'on ajoute un s au nom et à l’adjectif.'}` })),
    (ok) => { if (ok >= 5) { done('accords'); burst(body); } encore(body, () => accords(body, talk)); });
}

// ---------- 8. la styliste qui sait lire (consignes) ----------
const OBJ = [['robe', 'une robe', 'f', '👗'], ['chaussures', 'des chaussures', 'fp', '👟'], ['sac', 'un sac', 'm', '👜'], ['serre', 'un serre-tête', 'm', '🎀'], ['chapeau', 'un chapeau', 'm', '👒']];
const COUL = [['violet', 'violette', 'violets', 'violettes', '#9b5cff'], ['rose', 'rose', 'roses', 'roses', '#ff7eb6'], ['blanc', 'blanche', 'blancs', 'blanches', '#ffffff'], ['bleu', 'bleue', 'bleus', 'bleues', '#4a90ff'], ['doré', 'dorée', 'dorés', 'dorées', '#f2c14e']];
const accorde = (o, c) => ({ m: c[0], f: c[1], mp: c[2], fp: c[3] })[o[2]];
function consignes(body, talk) {
  let n = 0, ok = 0; const zone = h('div'); body.replaceChildren(zone);
  const ask = () => { if (n >= 4) { zone.replaceChildren(h('p', { class: 'prompt' }, `📜 ${ok} / 4 ! Tu lis comme une vraie styliste !`)); if (ok >= 3) { done('consignes'); burst(body); } encore(zone, () => consignes(body, talk)); return; }
    n++; const nb = Math.min(4, n + 1); const objs = shuffle(OBJ).slice(0, nb); const cible = objs.map((o) => [o, pick(COUL)]);
    const txt = 'Choisis ' + cible.map(([o, c]) => `${o[1]} ${accorde(o, c)}`).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.';
    const choix = shuffle(objs.flatMap((o) => shuffle(COUL).slice(0, 3).map((c) => [o, c]).concat(cible.filter((x) => x[0] === o)).filter((v, i, a) => a.findIndex((w) => w[1] === v[1]) === i)));
    const pris = new Set();
    zone.replaceChildren(h('p', { class: 'prompt dr-consigne' }, '📜 ' + txt, ' ', h('button', { class: 'btn small', type: 'button', onclick: () => Voice.speak(txt) }, '🔊')),
      h('div', { class: 'dr-etal' }, ...choix.map(([o, c]) => { const b = h('button', { class: 'dr-card', type: 'button' }, h('span', { class: 'dr-emo' }, o[3]), h('i', { class: 'dr-sw', style: `background:${c[4]}` }), h('small', null, `${o[1].split(' ').slice(1).join(' ')} ${accorde(o, c)}`));
        b.onclick = () => { const k = o[0] + c[0]; pris.has(k) ? pris.delete(k) : pris.add(k); b.classList.toggle('on'); Sfx.tap(); }; return b; })),
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const want = new Set(cible.map(([o, c]) => o[0] + c[0])); const g = want.size === pris.size && [...want].every((k) => pris.has(k));
        if (g) { ok++; Sfx.win(); burst(zone); talk('Bravo, tu as tout bien lu !', false); } else talk('Relis bien la consigne : ' + txt, false); setTimeout(ask, 2800); } }, '✅ C’est prêt')));
    if (n === 1) talk('Lis la consigne et choisis exactement ce qui est demandé. Tu peux toucher le haut-parleur pour l’écouter.'); };
  ask();
}

// ---------- 9. les étiquettes mélangées (vocabulaire + orthographe) ----------
const MOTS = [['👗', 'une', 'robe'], ['🩳', 'un', 'short'], ['👖', 'un', 'pantalon'], ['🧥', 'une', 'veste'], ['🧣', 'une', 'écharpe'], ['👟', 'des', 'chaussures'], ['📿', 'un', 'bracelet'], ['🎩', 'un', 'chapeau'], ['🧦', 'des', 'chaussettes'], ['👜', 'un', 'sac'], ['🧤', 'des', 'gants']];
function etiquettes(body, talk) {
  let n = 0, ok = 0; const zone = h('div'); body.replaceChildren(zone); const L = shuffle(MOTS).slice(0, 6);
  const ask = () => { if (n >= L.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🏷️ ${ok} / ${L.length} !`)); if (ok >= 5) { done('etiquettes'); burst(body); } encore(zone, () => etiquettes(body, talk)); return; }
    const [e, d, m] = L[n++]; const even = n % 2 === 0;
    if (!even) { const host = h('div'); zone.replaceChildren(h('p', { class: 'prompt' }, '🏷️ Muezza a mélangé les étiquettes ! Remets la bonne.'), host);
      qcm(host, talk, [{ q: 'Quelle étiquette va sur ce vêtement ?', pic: () => h('div', { class: 'ch-big' }, e), opts: [`${d} ${m}`, ...shuffle(MOTS.filter((x) => x[2] !== m)).slice(0, 2).map((x) => `${x[1]} ${x[2]}`)], why: `C’est ${d} ${m}.` }], (o) => { ok += o; setTimeout(ask, 200); }); return; }
    const lettres = shuffle(m.split('')); let pose = ''; const ligne = h('div', { class: 'ch-bline' }); const tas = h('div', { class: 'ch-btas' });
    const draw = () => ligne.replaceChildren(...m.split('').map((_, i) => h('span', { class: 'ch-bslot' }, pose[i] || '')));
    tas.append(...lettres.map((l) => h('button', { class: 'ch-bisc', type: 'button', onclick: (ev) => { ev.currentTarget.disabled = true; ev.currentTarget.classList.add('pris'); pose += l; Sfx.tap(); draw();
      if (pose.length === m.length) { const g = pose === m; if (g) { ok++; Sfx.win(); burst(zone); } talk(g ? `Bravo ! ${d} ${m}.` : `Presque : on écrit ${m}.`, false); setTimeout(ask, 2300); } } }, l)));
    zone.replaceChildren(h('p', { class: 'prompt' }, `🔊 Écoute et écris le mot : ${e}`, ' ', h('button', { class: 'btn small', type: 'button', onclick: () => Voice.speak(`${d} ${m}`) }, '🔊')), ligne, tas); draw(); Voice.speak(`Écris le mot : ${d} ${m}`); };
  ask();
}

// ---------- 10. le dressing en néerlandais (voix flamande enregistrée) ----------
const NL = [['👗', 'la robe', 'de jurk'], ['🩱', 'la jupe', 'de rok'], ['👖', 'le pantalon', 'de broek'], ['🧥', 'le manteau', 'de jas'], ['👟', 'les chaussures', 'de schoenen'], ['👢', 'les bottes', 'de laarzen'],
  ['🧦', 'les chaussettes', 'de sokken'], ['👜', 'le sac à main', 'de handtas'], ['📿', 'le bracelet', 'de armband'], ['🎩', 'le chapeau', 'de hoed'], ['🪞', 'le miroir', 'de spiegel'], ['🚪', 'la garde-robe', 'de kleerkast'], ['👓', 'les lunettes', 'de bril'], ['🪢', 'la ceinture', 'de riem']];
const NLF = [['Trek de blauwe jurk aan.', 'Mets la robe bleue.', '👗', 'bleue', ['👗 rose', '👖 bleu']], ['Waar zijn mijn schoenen?', 'Où sont mes chaussures ?', '👟', '', ['🧦', '🎩']], ['Geef me de roze handtas.', 'Donne-moi le sac à main rose.', '👜', 'rose', ['👗 rose', '👜 bleu']],
  ['Doe je jas aan. Het is koud buiten.', 'Mets ton manteau. Il fait froid dehors.', '🧥', '', ['🩱', '👓']], ['Welke schoenen vind jij mooi?', 'Quelles chaussures trouves-tu jolies ?', '👟', '', ['👜', '🧥']]];
const nlSlug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');
const nlUrl = (s) => asset(`assets/nl/dressing/${nlSlug(s)}.mp3`);
const nlPlay = (s) => { try { Voice.playUrl(nlUrl(s)); } catch (e) { /* */ } };
function neerlandais(body, talk) {
  let n = 0, ok = 0; const zone = h('div'); body.replaceChildren(zone); const L = shuffle(NL).slice(0, 5); const F = shuffle(NLF).slice(0, 3);
  const lex = h('div', { class: 'dr-lex' }, ...NL.map(([e, f, nl]) => h('button', { class: 'dr-lexi', type: 'button', onclick: () => { nlPlay(nl); talk(`${f} : ${nl}`, false); } }, h('span', null, e), h('b', null, nl), h('small', null, f))));
  const ask = () => { if (n >= L.length + F.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🌷 ${ok} / ${L.length + F.length} ! Heel goed, Hajar!`), lex); if (ok >= 6) { done('nl'); burst(body); } encore(zone, () => neerlandais(body, talk)); return; }
    const host = h('div');
    if (n < L.length) { const [e, f, nl] = L[n++]; zone.replaceChildren(h('p', { class: 'prompt' }, '🔊 Écoute le mot en néerlandais et touche le bon vêtement.', ' ', h('button', { class: 'btn small', type: 'button', onclick: () => nlPlay(nl) }, '🔊 Encore')), host); nlPlay(nl);
      const opts = [e, ...shuffle(NL.filter((x) => x[0] !== e)).slice(0, 3).map((x) => x[0])];
      qcm(host, () => {}, [{ q: '', opts, why: `${nl} = ${f}.` }], (o) => { ok += o; talk(`${nl} = ${f}`, false); setTimeout(ask, 1500); }); return; }
    const [nlt, fr, e, c, faux] = F[n++ - L.length]; zone.replaceChildren(h('p', { class: 'prompt' }, '🔊 Mission vocale : écoute et choisis !', ' ', h('button', { class: 'btn small', type: 'button', onclick: () => nlPlay(nlt) }, '🔊 Encore')), h('p', { class: 'dr-nl' }, '« ' + nlt + ' »'), host); nlPlay(nlt);
    qcm(host, () => {}, [{ q: '', opts: [`${e}${c ? ' ' + c : ''}`, ...faux], why: `${nlt} → ${fr}` }], (o) => { ok += o; talk(`${nlt} : ${fr}`, false); setTimeout(ask, 2200); }); };
  zone.append(h('p', { class: 'muted' }, 'Touche un mot pour l’écouter, puis lance le jeu.'), lex, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: ask }, '▶️ Jouer')));
  talk('De kleerkast : les vêtements en néerlandais ! Touche chaque mot pour l’écouter.');
}

// ---------- 11. comment m'habiller aujourd'hui ? ----------
const HAB = { veste: '🧥 la veste à capuche', pull: '🧶 le pull chaud', impermeable: '🧥 l’imperméable', bottes: '👢 les bottes', parapluie: '☂️ le parapluie', bonnet: '🧢 le bonnet', gants: '🧤 les gants', echarpe: '🧣 l’écharpe', chapeau: '👒 le chapeau de soleil', short: '🩳 le short', lunettes: '🕶️ les lunettes de soleil', maillot: '🩱 le maillot', sandales: '🩴 les sandales', pyjama: '🛌 le pyjama', doudou: '🧸 le doudou', robefete: '👗 la robe de fête', jogging: '🏃 le jogging', baskets: '👟 les baskets', cartable: '🎒 le cartable', palmes: '🤿 les palmes' };
const SIT = [['🍂', 'Il y a du vent, c’est l’automne !', ['veste', 'pull', 'echarpe']], ['🌧️', 'Il pleut !', ['impermeable', 'bottes', 'parapluie']], ['❄️', 'Il neige !', ['bonnet', 'gants', 'echarpe', 'bottes']], ['☀️', 'Grand soleil !', ['chapeau', 'short', 'lunettes']], ['🏫', 'C’est l’école !', ['cartable', 'baskets']],
  ['🏖️', 'Direction la plage !', ['maillot', 'sandales', 'chapeau']], ['🎂', 'C’est un anniversaire !', ['robefete']], ['🏃', 'C’est le sport !', ['jogging', 'baskets']], ['🌙', 'C’est l’heure du coucher !', ['pyjama', 'doudou']]];
const FILM = { '☀️': 'soleil', '🌧️': 'pluie', '❄️': 'neige', '🍂': 'vent' };
function meteo(body, talk) {
  let n = 0, ok = 0; const zone = h('div'); body.replaceChildren(zone); const MET = SIT.filter((x) => FILM[x[0]]), AUT = SIT.filter((x) => !FILM[x[0]]); const L = shuffle([...shuffle(MET).slice(0, 3), ...shuffle(AUT).slice(0, 1)]);
  const ask = () => { if (n >= L.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🌦️ ${ok} / ${L.length} !`)); if (ok >= 3) { done('meteo'); burst(body); } encore(zone, () => meteo(body, talk)); return; }
    const [e, t, need] = L[n++]; const choix = shuffle([...need, ...shuffle(Object.keys(HAB).filter((k) => !need.includes(k))).slice(0, 6 - need.length + 2)]); const pris = new Set();
    zone.replaceChildren(h('div', { class: 'dr-fen' }, h('span', null, e), h('b', null, t)), h('p', { class: 'prompt' }, `Choisis tout ce qu’il faut (${need.length} choses).`),
      h('div', { class: 'dr-etal' }, ...choix.map((k) => { const b = card(HAB[k].split(' ')[0], HAB[k].split(' ').slice(1).join(' ')); b.onclick = () => { pris.has(k) ? pris.delete(k) : pris.add(k); b.classList.toggle('on'); Sfx.tap(); }; return b; })),
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const g = need.length === pris.size && need.every((k) => pris.has(k));
        if (g) { ok++; Sfx.win(); burst(zone); talk('Parfait, Hajar est prête !', false); const fm = FILM[e] && METEO.find((m) => m.k === FILM[e]); if (fm) { setTimeout(() => meteoFilm(fm, ask), 1200); return; } }
        else if (e === '❄️' && (pris.has('lunettes') || pris.has('palmes'))) talk('Ha ha ! On dirait Muezza : des lunettes de soleil et des palmes dans la neige ! Il fallait ' + need.map((k) => HAB[k].split(' ').slice(1).join(' ')).join(', ') + '.', false);
        else talk('Il fallait : ' + need.map((k) => HAB[k].split(' ').slice(1).join(' ')).join(', ') + '.', false); setTimeout(ask, 3000); } }, '✅ Je m’habille')));
    talk(t + ' Que met Hajar ?'); };
  talk('Regarde par la fenêtre magique : quel temps fait-il ?'); ask();
}

// ---------- 12. prépare ta valise ----------
const VAL = [['🏖️', 'Nous partons trois jours à la mer.', { tshirt: 3, maillot: 1, chapeau: 1, sandales: 1, pyjama: 1 }, 8], ['⛷️', 'Nous partons deux jours à la montagne, il neige.', { pull: 2, bonnet: 1, gants: 1, bottes: 1, pyjama: 1 }, 7],
  ['🏙️', 'Nous partons quatre jours à Paris, il fait doux.', { tshirt: 4, pantalon: 2, baskets: 1, pyjama: 1 }, 9], ['🇲🇦', 'Nous partons trois jours au Maroc, il fait chaud.', { tshirt: 3, short: 2, chapeau: 1, sandales: 1, pyjama: 1 }, 9]];
const VO = { tshirt: '👕 t-shirt', maillot: '🩱 maillot', chapeau: '👒 chapeau', sandales: '🩴 sandales', pyjama: '🛌 pyjama', pull: '🧶 pull', bonnet: '🧢 bonnet', gants: '🧤 gants', bottes: '👢 bottes', pantalon: '👖 pantalon', baskets: '👟 baskets', short: '🩳 short', robefete: '👗 robe de fête', palmes: '🤿 palmes' };
function valise(body, talk) {
  const [e, t, need, cap] = pick(VAL); const cnt = {}; const tot = () => Object.values(cnt).reduce((a, b) => a + b, 0);
  const keys = shuffle([...Object.keys(need), ...shuffle(Object.keys(VO).filter((k) => !need[k])).slice(0, 3)]);
  const vis = h('div', { class: 'dr-valise' }); const jauge = h('b');
  const draw = () => { vis.replaceChildren(...Object.entries(cnt).flatMap(([k, n]) => Array(n).fill(VO[k].split(' ')[0]).map((x) => h('span', null, x)))); jauge.textContent = `${tot()} / ${cap}`; jauge.className = tot() > cap ? 'bad' : ''; };
  const rows = keys.map((k) => h('div', { class: 'dr-vrow' }, h('span', null, VO[k]), h('button', { class: 'btn small', type: 'button', onclick: () => { if (cnt[k]) cnt[k]--; if (!cnt[k]) delete cnt[k]; Sfx.tap(); draw(); } }, '−'), h('button', { class: 'btn small', type: 'button', onclick: () => { cnt[k] = (cnt[k] || 0) + 1; Sfx.tap(); draw(); } }, '+')));
  body.replaceChildren(h('div', { class: 'dr-fen' }, h('span', null, e), h('b', null, t)), h('p', { class: 'prompt' }, `🧳 Prépare ta valise ! Elle peut contenir ${cap} affaires au maximum. Une tenue par jour !`), h('div', { class: 'dr-vcol' }, h('div', null, ...rows), h('div', null, h('p', null, 'Ma valise : ', jauge), vis)),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const bon = Object.entries(need).every(([k, n]) => cnt[k] === n) && Object.keys(cnt).every((k) => need[k]) && tot() <= cap;
      if (bon) { done('valise'); Sfx.win(); burst(body); talk('Bravo ! La valise est parfaite. Bon voyage, Hajar !'); }
      else { const manque = Object.entries(need).filter(([k, n]) => (cnt[k] || 0) < n).map(([k, n]) => `${n - (cnt[k] || 0)} ${VO[k].split(' ').slice(1).join(' ')}`); const trop = Object.keys(cnt).filter((k) => !need[k] || cnt[k] > need[k]).map((k) => VO[k].split(' ').slice(1).join(' '));
        talk(`${manque.length ? 'Il manque : ' + manque.join(', ') + '. ' : ''}${trop.length ? 'En trop : ' + trop.join(', ') + '.' : ''}${tot() > cap ? ' La valise déborde !' : ''}`); } } }, '✅ Fermer la valise'), h('button', { class: 'btn', type: 'button', onclick: () => valise(body, talk) }, '🔁 Un autre voyage')));
  draw(); talk(t + ' Prépare ta valise !');
}

// ---------- le paradis des chaussures ----------
const COLL = [['👑', 'Princesse', 'ballerines dorées et souliers scintillants', '🥿'], ['🌈', 'Arc-en-ciel', 'baskets multicolores', '👟'], ['🦄', 'Licorne', 'baskets pastel avec petites étoiles', '👟'], ['🐱', 'Chaton', 'chaussons avec oreilles de chat', '🥿'],
  ['💜', 'Kawaii', 'bottines violettes et noires', '👢'], ['❄️', 'Reine des glaces', 'bottes argentées', '👢'], ['🌸', 'Printemps', 'ballerines fleuries', '🥿'], ['🏖️', 'Vacances', 'sandales colorées', '🩴'],
  ['🎤', 'K-pop', 'baskets de scène', '👟'], ['🇲🇦', 'Palais marocain', 'babouches brodées', '🥿'], ['🩰', 'Danseuse', 'chaussons de ballet', '🩰'], ['🌙', 'Nuit étoilée', 'chaussures lumineuses', '👟']];
function collections(body, talk) {
  const st = ST(); st.chaussures = st.chaussures || {}; const stage = h('div', { class: 'dr-boite' }, h('span', { class: 'dr-box' }, '🎁'));
  const grid = h('div', { class: 'dr-etal' }, ...COLL.map((c) => card(c[0], c[1], { onclick: () => { st.chaussures[c[1]] = 1; S.save(); Sfx.win();
    stage.replaceChildren(h('span', { class: 'dr-box open' }, '📦'), h('span', { class: 'dr-fly' }, c[3]), h('span', { class: 'dr-fly b' }, c[3]), h('b', null, `${c[0]} ${c[1]} : ${c[2]}`)); burst(stage);
    talk(`Collection ${c[1]} : ${c[2]} ! La boîte s’ouvre et les chaussures viennent se placer aux pieds de Hajar.`);
    if (Object.keys(st.chaussures).length >= 6) done('collections'); } })));
  body.replaceChildren(h('p', { class: 'prompt' }, '👠 Le paradis des chaussures : touche une collection pour ouvrir sa boîte !'), stage, grid, h('p', { class: 'muted' }, `${Object.keys(st.chaussures).length} / ${COLL.length} collections essayées`));
  talk('Bienvenue au paradis des chaussures ! Choisis une collection.');
}

// ---------- le dressing secret de Muezza ----------
const MZ = [['👑', 'couronne miniature'], ['🎀', 'nœud papillon'], ['🧢', 'casquette de contrôleur'], ['🦸', 'petite cape royale'], ['👓', 'lunettes rondes'], ['🎩', 'chapeau de magicien'], ['🎒', 'mini sac à dos'], ['⭐', 'collier étoilé']];
function muezza(body, talk) {
  const st = ST(); const pose = h('div', { class: 'dr-mz' }, h('img', { src: asset('assets/sprites/mimi/blanc/joie.webp'), alt: 'Muezza' }), h('span', { class: 'dr-mzacc' }));
  const draw = () => { pose.querySelector('.dr-mzacc').textContent = st.muezza.map((k) => MZ.find((m) => m[1] === k)?.[0] || '').join(''); };
  body.replaceChildren(h('p', { class: 'prompt' }, '🐱 Le dressing secret de Muezza ! Choisis ses accessoires (3 au maximum).'), pose,
    h('div', { class: 'dr-etal' }, ...MZ.map(([e, n]) => { const b = card(e, n); if (st.muezza.includes(n)) b.classList.add('on');
      b.onclick = () => { const i = st.muezza.indexOf(n); if (i >= 0) { st.muezza.splice(i, 1); b.classList.remove('on'); } else { if (st.muezza.length >= 3) { talk('Trois accessoires, c’est déjà beaucoup pour un petit chat !', false); return; } st.muezza.push(n); b.classList.add('on'); }
        S.save(); Sfx.tap(); draw(); talk(st.muezza.length ? `Muezza porte : ${st.muezza.join(', ')}. Miaou !` : 'Muezza n’a plus d’accessoires.', false); }; return b; })));
  draw(); done('muezza'); talk('Tu as trouvé le dressing secret de Muezza ! Habille ton petit compagnon.');
}

// ---------- mon album de mode ----------
const DECORS = [['Le château', 'assets/scenes/palais_etoiles.webp'], ['La plage', 'assets/scenes/plage_hajar.webp'], ['La médina marocaine', 'assets/scenes/place_fete.webp'], ['La forêt enchantée', 'assets/scenes/foret.webp'], ['Le podium illuminé', 'assets/scenes/dressing_royal.webp'], ['La Belgique', 'assets/scenes/vallee.webp']];
function album(body, talk) {
  const st = ST(); const dispo = TENUES.filter(([w]) => gagnee(w)); let tenue = (dispo.find((t) => t[0] === st.porte) || dispo[0] || [null])[0]; let decor = 0; let sticker = '';
  const photo = h('div', { class: 'dr-photo' }); const nom = h('input', { type: 'text', maxlength: 28, placeholder: 'Nom de ma création', class: 'dr-nom', 'aria-label': 'Nom de la création' });
  const desc = h('textarea', { maxlength: 160, rows: 2, placeholder: 'Décris ta tenue : « Ma robe est violette. Mes chaussures brillent. »', class: 'dr-desc', 'aria-label': 'Description de la tenue' });
  const draw = () => photo.replaceChildren(h('img', { class: 'bg', src: asset(DECORS[decor][1]), alt: '' }), tenue ? h('img', { class: 'fg', src: tenueImg(tenue), alt: '' }) : h('img', { class: 'fg', src: asset('assets/sprites/soumaya/face.webp'), alt: '' }), sticker ? h('span', { class: 'st' }, sticker) : '', st.muezza.length ? h('span', { class: 'mz' }, '🐱' + st.muezza.map((k) => MZ.find((m) => m[1] === k)?.[0] || '').join('')) : '');
  const liste = h('div', { class: 'dr-album' });
  const drawAlbum = () => liste.replaceChildren(...st.album.slice().reverse().map((p) => h('figure', null, h('div', { class: 'dr-photo mini' }, h('img', { class: 'bg', src: asset(DECORS[p.d] ? DECORS[p.d][1] : DECORS[0][1]), alt: '' }), h('img', { class: 'fg', src: p.t ? tenueImg(p.t) : asset('assets/sprites/soumaya/face.webp'), alt: '' }), p.s ? h('span', { class: 'st' }, p.s) : ''), h('figcaption', null, h('b', null, p.n || 'Sans titre'), p.desc ? h('small', null, ' ' + p.desc) : ''))));
  body.replaceChildren(h('p', { class: 'prompt' }, '📸 Mon album de mode : choisis une tenue, un décor, un autocollant, puis donne un nom à ta création.'), photo,
    h('div', { class: 'dr-row' }, h('small', null, 'Tenue :'), ...(dispo.length ? dispo : [[null, 'Ma robe lilas']]).map((t) => h('button', { class: 'btn small', type: 'button', onclick: () => { tenue = t[0]; draw(); Sfx.tap(); } }, t[1]))),
    h('div', { class: 'dr-row' }, h('small', null, 'Décor :'), ...DECORS.map((d, i) => h('button', { class: 'btn small', type: 'button', onclick: () => { decor = i; draw(); Sfx.tap(); } }, d[0]))),
    h('div', { class: 'dr-row' }, h('small', null, 'Autocollant :'), ...['', '⭐', '💖', '🌸', '🦋', '👑', '🌈'].map((s) => h('button', { class: 'btn small', type: 'button', onclick: () => { sticker = s; draw(); } }, s || 'aucun'))),
    h('div', { class: 'dr-row' }, desc),
    h('div', { class: 'dr-row' }, nom, h('button', { class: 'btn primary', type: 'button', onclick: () => { st.album.push({ t: tenue, d: decor, s: sticker, n: nom.value.trim().slice(0, 28), desc: desc.value.trim().slice(0, 160), at: Date.now() }); desc.value = ''; st.album = st.album.slice(-12); S.save(); done('album'); Sfx.win(); burst(photo); drawAlbum(); talk('Clic ! Ta création est rangée dans ton album.'); } }, '📸 Prendre la photo')),
    h('h3', null, '📒 Mon catalogue'), liste);
  draw(); drawAlbum(); talk('Choisis une tenue et un décor, puis prends ta photo pour ton album !');
}

// ---------- le budget shopping (50 €) ----------
const CAT = [['👗 La robe', [['robe princesse', 22], ['robe à fleurs', 15], ['robe pailletée', 18]]], ['👟 Les chaussures', [['ballerines dorées', 12], ['baskets lumineuses', 14], ['sandales', 9]]],
  ['👜 Le sac', [['petit sac rose', 8], ['sac étoilé', 11], ['pochette', 6]]], ['🎀 L’accessoire', [['nœud', 3], ['serre-tête', 5], ['couronne', 7]]]];
function budget(body, talk) {
  const choix = {}; const tot = h('b', null, '0 €'); const reste = h('b', null, '50 €'); const host = h('div');
  const maj = () => { const t = Object.values(choix).reduce((a, x) => a + x[1], 0); tot.textContent = t + ' €'; reste.textContent = (50 - t) + ' €'; tot.className = t > 50 ? 'bad' : ''; };
  const rows = CAT.map(([cat, L]) => h('div', { class: 'dr-row' }, h('small', null, cat + ' :'), ...L.map((it) => h('button', { class: 'btn small', type: 'button', onclick: (e) => { choix[cat] = it; e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.classList.remove('primary')); e.currentTarget.classList.add('primary'); Sfx.tap(); maj(); } }, `${it[0]} · ${it[1]} €`))));
  body.replaceChildren(h('p', { class: 'prompt' }, '💶 Mon budget shopping : compose une tenue complète (une robe, des chaussures, un sac, un accessoire) avec 50 € maximum.'), ...rows,
    h('p', null, 'Total : ', tot, ' · Il reste : ', reste),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const L = Object.values(choix); const t = L.reduce((a, x) => a + x[1], 0);
      if (L.length < 4) { talk('Choisis une chose dans chaque rayon !', false); return; }
      if (t > 50) { talk(`Oh là là, ${t} euros ! C’est plus que 50. Change un article.`, false); return; }
      host.replaceChildren(); pave(host, talk, [{ q: `Ta tenue coûte ${L.map((x) => x[1]).join(' + ')}. Combien cela fait-il en tout ?`, a: t, why: `${L.map((x) => x[1]).join(' + ')} = ${t} €.` }, { q: `Tu avais 50 €. Combien te reste-t-il ?`, a: 50 - t, why: `50 − ${t} = ${50 - t} €.` }],
        (o) => { if (o >= 2) { done('budget'); burst(body); } encore(host, () => budget(body, talk)); }); } }, '🛍️ Je passe à la caisse')), host);
  talk('Tu as 50 euros. Compose une tenue complète sans dépasser ton budget !');
}

// ---------- l'invitation de Soumaya (lecture) ----------
const INV = [{ txt: 'Chère Hajar,\nJe t’invite à mon anniversaire samedi à 15 heures, au parc des roses.\nViens habillée en princesse !\nBisous, Soumaya', jour: 'samedi', heure: '15 heures', lieu: 'au parc des roses', tenue: ['👑', 'une tenue de princesse'], faux: [['🩱', 'un maillot de bain'], ['🛌', 'un pyjama']] },
  { txt: 'Coucou Hajar,\nOn va à la plage dimanche à 10 heures avec Papa et Zakaria.\nN’oublie pas ton maillot et ton chapeau !\nSoumaya', jour: 'dimanche', heure: '10 heures', lieu: 'à la plage', tenue: ['🩱', 'un maillot et un chapeau'], faux: [['🧥', 'un manteau et des bottes'], ['👑', 'une robe de princesse']] },
  { txt: 'Hajar,\nGrand spectacle de danse mercredi à 14 heures, dans la salle du château.\nMets ta jupe de danse et tes chaussons !\nTa sœur Soumaya', jour: 'mercredi', heure: '14 heures', lieu: 'dans la salle du château', tenue: ['🩰', 'une jupe de danse et des chaussons'], faux: [['🥾', 'des bottes de neige'], ['🩱', 'un maillot de bain']] }];
function invitation(body, talk) {
  const I = pick(INV); const host = h('div');
  body.replaceChildren(h('p', { class: 'prompt' }, '💌 Soumaya t’a écrit une invitation ! Lis-la bien.'), h('div', { class: 'dr-carte' }, ...I.txt.split('\n').map((l) => h('p', null, l))), h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => Voice.speak(I.txt.replace(/\n/g, ' ')) }, '🔊 Écouter')), host);
  const jours = shuffle(['samedi', 'dimanche', 'mercredi', 'lundi'].filter((x) => x !== I.jour)).slice(0, 2);
  qcm(host, talk, [{ q: 'Qui a écrit l’invitation ?', opts: ['Soumaya', 'Zakaria', 'Muezza'], why: 'C’est signé : Soumaya.' },
    { q: 'Quel jour ?', opts: [I.jour, ...jours], why: `C’est écrit : ${I.jour}.` },
    { q: 'À quelle heure ?', opts: [I.heure, ...shuffle(['9 heures', '11 heures', '16 heures', '18 heures']).slice(0, 2)], why: `C’est à ${I.heure}.` },
    { q: 'Où ?', opts: [I.lieu, ...shuffle(INV.filter((x) => x !== I).map((x) => x.lieu))], why: `C’est ${I.lieu}.` },
    { q: 'Quelle tenue faut-il mettre ?', opts: [`${I.tenue[0]} ${I.tenue[1]}`, ...I.faux.map((f) => `${f[0]} ${f[1]}`)], why: `L’invitation demande ${I.tenue[1]}.` }],
  (o) => { if (o >= 4) { done('invitation'); burst(body); } encore(host, () => invitation(body, talk)); });
}

// ---------- de winkel : la vendeuse néerlandophone ----------
const WINKEL = [['Ik wil graag de rode schoenen en de blauwe tas.', [['👟', 'rode', '#e23b3b'], ['👜', 'blauwe', '#3b72e2']], 'des chaussures rouges et un sac bleu'],
  ['Ik wil graag de roze jurk en de gele hoed.', [['👗', 'roze', '#ff7eb6'], ['👒', 'gele', '#f2d03b']], 'une robe rose et un chapeau jaune'],
  ['Ik wil graag de groene jas en de witte sokken.', [['🧥', 'groene', '#38b56a'], ['🧦', 'witte', '#ffffff']], 'une veste verte et des chaussettes blanches'],
  ['Ik wil graag de paarse rok en de zwarte laarzen.', [['🩱', 'paarse', '#9b5cff'], ['👢', 'zwarte', '#222222']], 'une jupe violette et des bottes noires']];
const KL = [['rode', '#e23b3b'], ['blauwe', '#3b72e2'], ['roze', '#ff7eb6'], ['gele', '#f2d03b'], ['groene', '#38b56a'], ['witte', '#ffffff'], ['paarse', '#9b5cff'], ['zwarte', '#222222']];
function winkel(body, talk) {
  let n = 0, ok = 0; const zone = h('div'); body.replaceChildren(zone); const L = shuffle(WINKEL).slice(0, 3);
  const ask = () => { if (n >= L.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🛒 ${ok} / ${L.length} ! Dank je wel, Hajar!`)); if (ok >= 2) { done('winkel'); burst(body); } encore(zone, () => winkel(body, talk)); return; }
    const [nl, want, fr] = L[n++]; const types = [...new Set(want.map((w) => w[0]).concat(shuffle(['👟', '👜', '👗', '👒', '🧥', '🧦', '🩱', '👢']).slice(0, 2)))];
    const items = shuffle(types.flatMap((t) => shuffle(KL).slice(0, 2).map((k) => [t, k[0], k[1]]).concat(want.filter((w) => w[0] === t)))).filter((v, i, a) => a.findIndex((x) => x[0] === v[0] && x[1] === v[1]) === i);
    const pris = new Set();
    zone.replaceChildren(h('p', { class: 'prompt' }, '🛒 Tu es la vendeuse ! Écoute la cliente et donne-lui ce qu’elle demande.', ' ', h('button', { class: 'btn small', type: 'button', onclick: () => nlPlay(nl) }, '🔊 Encore')), h('p', { class: 'dr-nl' }, '« ' + nl + ' »'),
      h('div', { class: 'dr-etal' }, ...items.map(([t, c, col]) => { const b = h('button', { class: 'dr-card', type: 'button' }, h('span', { class: 'dr-emo' }, t), h('i', { class: 'dr-sw', style: `background:${col}` })); b.onclick = () => { const k = t + c; pris.has(k) ? pris.delete(k) : pris.add(k); b.classList.toggle('on'); Sfx.tap(); }; return b; })),
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { const g = pris.size === 2 && want.every((w) => pris.has(w[0] + w[1]));
        if (g) { ok++; Sfx.win(); burst(zone); } talk((g ? 'Bravo ! ' : 'Pas tout à fait. ') + `La cliente voulait ${fr}.`, false); setTimeout(ask, 2800); } }, '🛍️ Voilà, madame !')));
    nlPlay(nl); };
  talk('De winkel ! Une cliente parle néerlandais. Écoute bien les couleurs : rood, blauw, roze, geel, groen, wit, paars, zwart.'); setTimeout(ask, 3500);
}

function defileTab(body, talk) {
  body.replaceChildren(h('p', { class: 'prompt' }, '✨ Le grand défilé : habille Hajar avec 165 vêtements, choisis ton podium, puis défile devant les doudous, Soumaya, Zakaria et Papa !'),
    h('div', { class: 'dr-photo' }, h('img', { class: 'bg', src: asset('assets/defile/podiums/palais_mini.webp'), alt: '' }), h('img', { class: 'fg', src: asset('assets/defile/poupee/base_3.webp'), alt: '' })),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary big', type: 'button', 'data-testid': 'dr-defile-go', onclick: () => { done('defile'); DEFILE.open(); } }, '🎀 Entrer dans les coulisses')));
  talk('Entre dans les coulisses du grand défilé !');
}

const TABS = [['tenues', '👗 Mes tenues', tenues], ['defile', '✨ Le grand défilé', defileTab], ['boutique', '🛍️ La boutique', boutique], ['budget', '💶 Mon budget', budget], ['invitation', '💌 L’invitation', invitation], ['paires', '👟 Les paires', paires], ['couture', '🧵 La couture', couture], ['motifs', '📿 Les motifs', motifs], ['symetrie', '🪞 La symétrie', symetrie],
  ['inventaire', '📊 L’inventaire', inventaire], ['accords', '🪞 Les accords', accords], ['consignes', '📜 Les consignes', consignes], ['etiquettes', '🏷️ Les étiquettes', etiquettes], ['nl', '🌷 De kleerkast', neerlandais], ['winkel', '🛒 De winkel', winkel],
  ['meteo', '🌦️ La météo', meteo], ['valise', '🧳 La valise', valise], ['collections', '👠 Les chaussures', collections], ['album', '📸 Mon album', album]];
const SECRETS = { muezza: ['🐱 Le dressing de Muezza', muezza] };

export function open(tab = 'tenues') {
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const talk = (s, v = true) => { say.textContent = s; if (v) Voice.speak(s); };
  const body = h('div'), head = h('div');
  const tabs = TABS.map(([k, l]) => h('button', { class: 'btn small', type: 'button', 'data-testid': 'dr-tab-' + k, onclick: () => go(k) }, l));
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel dr-panel' }, UI.closeButton(), h('h2', null, '👗 Le Dressing enchanté'), head, h('div', { class: 'actions wrap dr-tabs' }, ...tabs), body, say), { label: 'Le Dressing enchanté', onClose: () => Voice.stop() });
  function go(k) { Voice.stop(); const n = TABS.filter(([x]) => ST().ok[x]).length; head.replaceChildren(h('small', { class: 'muted' }, `${n}/${TABS.length} coins du dressing réussis · ${TENUES.filter(([w]) => gagnee(w)).length}/${TENUES.length} tenues gagnées`));
    tabs.forEach((t, i) => t.classList.toggle('primary', TABS[i][0] === k)); const T = TABS.find((x) => x[0] === k) || [k, '', (SECRETS[k] || [])[1]]; if (T[2]) T[2](body, talk); }
  go(tab);
}
