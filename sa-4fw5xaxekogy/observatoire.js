// L’Observatoire — monde complet (5 lieux), niveau P4 : explorer, découvrir, imaginer, créer + le vaisseau des étoiles.
// Ouvert par window.__ob('ob-…') depuis les scènes « obs_m » et « ob_* » d'app.js.
(() => {
  const A = 'assets/obs_m/';
  const KEY = 'obs-m-soumaya';
  const S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  S.p = S.p || {}; S.f = S.f || {}; S.o = S.o || {}; S.c = S.c || {}; S.niv = S.niv || 'n2'; S.comp = S.comp || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* */ } };
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } kids.flat().forEach((c) => c != null && e.append(c instanceof Node ? c : document.createTextNode(c))); return e; };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
  const num = (s) => { const t = String(s || '').replace(/\s/g, '').replace(',', '.').replace(/[€a-z]+$/i, ''); const n = parseFloat(t); return isNaN(n) ? null : n; };
  const heure = (s) => { const m = String(s || '').toLowerCase().replace(/\s/g, '').match(/^(\d{1,2})(?:[h:.](\d{0,2}))?(?:min)?$/); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : null; };
  const dire = (t) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 0.95; const v = speechSynthesis.getVoices().filter((x) => /^fr/i.test(x.lang)); if (v.length) u.voice = v.find((x) => /google/i.test(x.name)) || v[0]; speechSynthesis.speak(u); } catch (e) { /* */ } };
  const tone = (f, d = 0.15) => { try { const C = tone.c || (tone.c = new (window.AudioContext || window.webkitAudioContext)()); const o = C.createOscillator(), g = C.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.12, C.currentTime); g.gain.exponentialRampToValueAtTime(0.001, C.currentTime + d); o.connect(g).connect(C.destination); o.start(); o.stop(C.currentTime + d); } catch (e) { /* */ } };
  const yay = () => { tone(784); setTimeout(() => tone(988), 110); setTimeout(() => tone(1318, 0.3), 220); };
  const NIV = [['p4', 'P4']];
  const LIEUX = { globe: ['🌍', 'Le globe terrestre', 'o1'], constell: ['✨', 'Les constellations', 'o2'], planetes: ['🪐', 'Lune, Saturne et Soleil', 'o3'], micro: ['🔬', 'Le microscope', 'o4'], coupole: ['🔭', 'La grande coupole', 'o0'] };
  const COMP = { gr: 'Grandeurs : durées, longueurs, grossissements', nu: 'Numération et opérations', es: 'Espace : repérage, symétrie', li: 'Lire : comprendre et déduire', ec: 'Écrire : le journal de bord', ev: 'Éveil : la Terre, le ciel, le vivant' };

  // ---------- les défis (niveau P4) ----------
  const DEFIS = {
    'globe-jour': { lieu: 'globe', piece: true, comp: 'ev', titre: '🌍 Le jour et la nuit', dit: 'Le globe tourne… c’est pour cela qu’il fait jour d’un côté et nuit de l’autre !', q: {
      n1: [{ q: 'En combien d’heures la Terre fait-elle un tour sur elle-même ?', t: 'n', r: 24, ind: ['C’est la durée d’une journée entière.'], c: '24 heures : c’est une journée.' }, { q: 'Quand il fait jour en Belgique, la partie de la Terre qui ne voit pas le Soleil est…', t: 'c', ch: ['dans la nuit', 'aussi dans le jour', 'sous la pluie'], r: 'dans la nuit', ind: ['Le Soleil n’éclaire qu’une moitié de la Terre.'], c: 'Dans la nuit : le Soleil n’éclaire qu’une moitié du globe.' }],
      n2: [{ q: 'Il est 14 h à Bruxelles. Au Japon, il est 8 heures de plus. Quelle heure est-il au Japon ? (ex. 10h00)', t: 'h', r: 1320, ind: ['14 + 8.'], c: '14 h + 8 h = 22 h.' }, { q: 'À 22 h, fait-il jour ou nuit au Japon ?', t: 'c', ch: ['jour', 'nuit'], r: 'nuit', ind: ['22 h, c’est 10 h du soir.'], c: 'Il fait nuit.' }] } },
    'globe-continents': { lieu: 'globe', comp: 'ev', titre: '🗺️ Océans et continents', dit: 'Sur le globe, il y a beaucoup plus d’eau que de terre !', q: {
      n1: [{ q: 'Sur quel continent se trouve la Belgique ?', t: 'c', ch: ['l’Afrique', 'l’Europe', 'l’Asie'], r: 'l’Europe', ind: ['Bruxelles est la capitale de l’Union…'], c: 'L’Europe.' }],
      n2: [{ q: 'Quel est le plus grand océan du monde ?', t: 'c', ch: ['l’océan Atlantique', 'l’océan Pacifique', 'l’océan Indien'], r: 'l’océan Pacifique', ind: ['Il est entre l’Asie et l’Amérique.'], c: 'L’océan Pacifique.' }, { q: 'L’eau couvre environ 7 parties sur 10 de la Terre. Combien de parties sur 10 pour la terre ferme ?', t: 'n', r: 3, ind: ['10 − 7.'], c: '10 − 7 = 3 parties sur 10.' }] } },
    'constell-etoiles': { lieu: 'constell', piece: true, comp: 'nu', titre: '✨ Compter les étoiles', dit: 'Regarde la Grande Ourse : on dirait une casserole d’étoiles !', q: {
      n1: [{ q: 'La « casserole » de la Grande Ourse a 7 étoiles. Combien d’étoiles pour 4 casseroles ?', t: 'n', r: 28, ind: ['4 × 7.'], c: '4 × 7 = 28 étoiles.' }],
      n2: [{ q: 'Sur la carte du ciel, il y a 6 constellations de 9 étoiles et 3 constellations de 12 étoiles. Combien d’étoiles en tout ?', t: 'n', r: 90, ind: ['6 × 9 = 54.', '3 × 12 = 36.'], c: '54 + 36 = 90 étoiles.' }, { q: 'Soumaya a vu 3 étoiles filantes par heure pendant 4 heures. Combien d’étoiles filantes ?', t: 'n', r: 12, ind: ['3 × 4.'], c: '3 × 4 = 12 étoiles filantes.' }] } },
    'planetes-ordre': { lieu: 'planetes', piece: true, comp: 'ev', titre: '🪐 Les planètes', dit: 'Le Soleil, la Lune, Saturne… mettons de l’ordre dans le système solaire !', q: {
      n1: [{ q: 'Range ces planètes de la plus proche à la plus éloignée du Soleil.', t: 'o', ch: ['Mars', 'Terre', 'Mercure', 'Vénus'], r: ['Mercure', 'Vénus', 'Terre', 'Mars'], ind: ['Mercure est la plus proche du Soleil.'], c: 'Mercure → Vénus → Terre → Mars.' }, { q: 'Le Soleil est…', t: 'c', ch: ['une planète', 'une étoile', 'un satellite'], r: 'une étoile', ind: ['Il produit sa propre lumière.'], c: 'Une étoile : il produit sa propre lumière et sa chaleur.' }],
      n2: [{ q: 'La Lune fait le tour de la Terre en environ 4 semaines. Combien de jours ?', t: 'n', r: 28, ind: ['4 × 7.'], c: '4 × 7 = 28 jours.' }, { q: 'Combien de jours pour 3 tours de la Lune ?', t: 'n', r: 84, ind: ['3 × 28.'], c: '3 × 28 = 84 jours.' }] } },
    'micro-cellules': { lieu: 'micro', piece: true, comp: 'gr', titre: '🔬 Le microscope', dit: 'Le microscope grossit tout ! Une puce devient un géant…', q: {
      n1: [{ q: 'Une fourmi mesure 3 mm. La loupe la grossit 10 fois. Quelle taille paraît-elle (en mm) ?', t: 'n', r: 30, ind: ['3 × 10.'], c: '3 × 10 = 30 mm (3 cm).' }],
      n2: [{ q: 'Un grain de pollen mesure 2 mm sous la loupe qui grossit 10 fois. Quelle est sa vraie taille ? (en mm, ex. 0,5)', t: 'n', r: 0.2, ind: ['On divise par 10.'], c: '2 ÷ 10 = 0,2 mm.' }, { q: 'Le microscope grossit 100 fois. Un cheveu de 0,1 mm paraît mesurer combien de mm ?', t: 'n', r: 10, ind: ['0,1 × 100.'], c: '0,1 × 100 = 10 mm (1 cm).' }] } },
    'coupole-lunette': { lieu: 'coupole', comp: 'gr', titre: '🔭 La grande lunette', dit: 'La grande lunette est faite de trois tubes emboîtés.', q: {
      n1: [{ q: 'Les tubes mesurent 45 cm, 38 cm et 27 cm. Quelle est la longueur totale (en cm) ?', t: 'n', r: 110, ind: ['45 + 38 = 83.'], c: '45 + 38 + 27 = 110 cm.' }],
      n2: [{ q: '110 cm, c’est combien de mètres et de centimètres ? Écris le nombre de centimètres restants après 1 m.', t: 'n', r: 10, ind: ['1 m = 100 cm.'], c: '110 cm = 1 m 10 cm.' }] } },
    'final': { lieu: 'coupole', piece: true, comp: 'gr', titre: '🚀 Le vaisseau des étoiles', dit: 'Toutes les pièces du vaisseau sont réunies ! Prépare le départ…', q: {
      n1: [{ q: 'Le vaisseau a 4 réservoirs de 125 litres. Combien de litres en tout ?', t: 'n', r: 500, ind: ['4 × 125.', '125 + 125 = 250.'], c: '4 × 125 = 500 litres.' }],
      n2: [{ q: 'Le vaisseau part à 20 h 50 et vole pendant 1 h 35. À quelle heure arrive-t-il ? (ex. 21h00)', t: 'h', r: 1345, ind: ['20 h 50 + 1 h = 21 h 50.', 'Encore 35 minutes.'], c: '20 h 50 + 1 h 35 = 22 h 25.' }] } },
  };
  Object.values(DEFIS).forEach((D) => { D.q.p4 = [...(D.q.n1 || []), ...(D.q.n2 || [])]; });
  S.niv = 'p4';
  // ---------- fiches « Le sais-tu ? » ----------
  const FICHES = {
    'jour': ['☀️ Le jour et la nuit', 'La Terre tourne sur elle-même en 24 heures. La moitié tournée vers le Soleil est dans le jour, l’autre moitié dans la nuit. Le Soleil ne bouge pas : c’est nous qui tournons !', 'Pourquoi y a-t-il le jour et la nuit ?', ['parce que le Soleil s’éteint', 'parce que la Terre tourne sur elle-même', 'parce que la Lune cache le Soleil'], 'parce que la Terre tourne sur elle-même'],
    'lune': ['🌙 Les phases de la Lune', 'La Lune ne brille pas toute seule : elle est éclairée par le Soleil. Selon sa position, on en voit une partie plus ou moins grande : nouvelle lune, croissant, pleine lune…', 'D’où vient la lumière de la Lune ?', ['de la Lune elle-même', 'du Soleil', 'des étoiles'], 'du Soleil'],
    'systeme': ['🪐 Le système solaire', 'Huit planètes tournent autour du Soleil : Mercure, Vénus, la Terre, Mars, Jupiter, Saturne, Uranus et Neptune. Jupiter est la plus grande ; Saturne est célèbre pour ses anneaux.', 'Combien de planètes tournent autour du Soleil ?', ['6', '8', '10'], '8'],
    'etoiles': ['✨ Les étoiles', 'Les étoiles sont d’énormes boules de gaz très chaudes, comme le Soleil, mais très loin. Les constellations sont des dessins imaginaires que l’on trace en reliant les étoiles.', 'Le Soleil est…', ['une planète', 'une étoile', 'une comète'], 'une étoile'],
    'cellule': ['🔬 La cellule', 'Tous les êtres vivants sont faits de cellules, si petites qu’on ne les voit qu’au microscope. Notre corps en contient des milliards !', 'Avec quel instrument voit-on les cellules ?', ['un télescope', 'un microscope', 'une boussole'], 'un microscope'],
    'saturne': ['💫 Les anneaux de Saturne', 'Les anneaux de Saturne sont faits de milliards de morceaux de glace et de roche qui tournent autour de la planète. Certains sont aussi petits qu’un grain de sable, d’autres aussi grands qu’une maison !', 'De quoi sont faits les anneaux de Saturne ?', ['de gaz', 'de glace et de roche', 'de lumière'], 'de glace et de roche'],
  };
  // instruments cachés dans la grande coupole
  const OBJETS = { astrolabe: ['🧭', 'Un astrolabe', 'Autrefois, il servait à mesurer la hauteur des étoiles pour se repérer.'], carteciel: ['🗺️', 'Une carte du ciel', 'Elle montre les constellations visibles selon la saison.'], carnet: ['📓', 'Un carnet d’astronome', 'Les astronomes notent chaque nuit ce qu’ils observent.'], meteorite: ['☄️', 'Une météorite', 'C’est un caillou venu de l’espace qui est tombé sur la Terre.'], fusee: ['🚀', 'Une maquette de fusée', 'Une fusée doit aller très vite pour échapper à l’attraction de la Terre.'], lampe: ['🔴', 'Une lampe rouge', 'La lumière rouge permet de lire sans s’éblouir la nuit.'], jumelles: ['🔭', 'Des jumelles', 'Avec des jumelles, on voit déjà les cratères de la Lune.'], aimant: ['🧲', 'Un aimant', 'La Terre elle-même agit comme un énorme aimant : c’est pour cela que la boussole marche.'] };

  // ---------- interface ----------
  const CSS = `#cq{position:fixed;inset:0;z-index:2147483000;background:#061423;color:#f2fbff;font-family:Nunito,system-ui,sans-serif;overflow:hidden}
  #cq .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.55) blur(1px);transform:scale(1.04)}
  #cq .top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;background:linear-gradient(#000b,#0000);z-index:3}
  #cq .top b{flex:1;font-size:clamp(15px,2.4vw,22px)}
  #cq .pc{display:flex;gap:3px;background:#fff3dccc;color:#5a3a12;border-radius:14px;padding:3px 8px;font-weight:800}#cq .pc i{font-style:normal;opacity:.3}#cq .pc i.on{opacity:1}
  #cq .btn{background:#ffd166;color:#241a05;font-weight:800;font-size:clamp(14px,2vw,17px);padding:9px 14px;border:0;border-radius:14px;cursor:pointer;box-shadow:0 4px 0 #b8860b}
  #cq .btn.sec{background:#164a6e;color:#fff;box-shadow:0 4px 0 #0b2638}#cq .btn.on{outline:3px solid #fff}
  #cq .card{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);width:min(680px,94vw);max-height:84vh;overflow:auto;background:#0b2238f0;border:2px solid #8fe3ff66;border-radius:20px;padding:14px 16px;z-index:3;box-shadow:0 10px 30px #000a}
  #cq h3{margin:4px 0 8px;font-size:clamp(17px,2.4vw,23px);color:#8fe3ff}
  #cq .say{background:#fffbe9;color:#173048;border-radius:14px;padding:8px 12px;font-weight:700;margin-bottom:8px}
  #cq .txt{background:#fff8e6;color:#3a2a10;border-radius:12px;padding:10px 12px;font-family:Georgia,serif;line-height:1.5;margin:6px 0}
  #cq .lv{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}#cq .lv .btn{font-size:clamp(12px,1.6vw,15px);padding:6px 10px}
  #cq .q{font-size:clamp(15px,2vw,19px);line-height:1.4;margin:6px 0}
  #cq input,#cq textarea{font-size:clamp(16px,2.2vw,19px);padding:8px 10px;border-radius:10px;border:2px solid #8fe3ff;background:#fff;color:#102030;width:min(260px,70%)}
  #cq textarea{width:100%;min-height:140px;font-family:Georgia,serif;line-height:1.5}
  #cq .chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
  #cq .chip{background:#14476b;color:#fff;border:2px solid #4fc3f7;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:clamp(13px,1.8vw,17px)}#cq .chip.sel{background:#ffd166;color:#241a05;border-color:#ffd166}
  #cq .fb{margin-top:8px;font-weight:700;min-height:1.4em}#cq .ok{color:#7dffb1}#cq .ko{color:#ffb3b3}#cq .hint{color:#ffe6a3}
  #cq .corr{margin-top:6px;padding:8px 10px;border-radius:10px;background:#ffffff14;color:#e2f4ff}
  #cq .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}
  #cq table{width:100%;border-collapse:collapse;font-size:14px}#cq td,#cq th{border-bottom:1px solid #ffffff22;padding:6px;text-align:left}
  #cq canvas{background:#f6e7cf;border-radius:50%;touch-action:none;max-width:100%}
  #cq .pal{display:flex;gap:6px;flex-wrap:wrap}#cq .pal button{font-size:24px;background:#ffffff18;border:2px solid transparent;border-radius:12px;padding:4px 8px;cursor:pointer}#cq .pal button.sel{border-color:#ffd166}
  #cq .opt{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}#cq .opt button{background:#14476b;color:#fff;border:2px solid #4fc3f7;border-radius:14px;padding:8px;font-weight:700;cursor:pointer}#cq .opt button.sel{background:#ffd166;color:#241a05}
  #cq .boat{font-size:64px;text-align:center;margin:6px 0}
  #cq .fly{position:absolute;left:50%;top:50%;font-size:60px;z-index:5;animation:cqf 1.6s ease-in forwards;pointer-events:none}@keyframes cqf{0%{transform:translate(-50%,-50%) scale(.5)}40%{transform:translate(-50%,-60%) scale(1.4)}100%{transform:translate(40vw,-45vh) scale(.4);opacity:.2}}`;
  let root, cur;
  const pieces = () => Object.keys(LIEUX).filter((k) => S.p[k]).length;
  function fermer() { try { speechSynthesis.cancel(); } catch (e) { /* */ } if (root) root.remove(); root = null; }
  function shell(img, titre) {
    if (!document.getElementById('cqcss')) document.head.append(h('style', { id: 'cqcss' }, CSS));
    fermer();
    root = h('div', { id: 'cq', role: 'dialog', 'aria-label': titre });
    const pc = h('span', { class: 'pc', title: 'Pièces du vaisseau' }, '🚀 ', Object.keys(LIEUX).map((k) => h('i', { class: S.p[k] ? 'on' : '' }, '◆')));
    root.append(h('img', { class: 'bg', src: A + img + '.webp', alt: '' }), h('div', { class: 'top' }, h('b', null, titre), pc, h('button', { class: 'btn', type: 'button', onclick: fermer }, '✖ Fermer')));
    cur = h('div', { class: 'card' }); root.append(cur); document.body.append(root);
    return cur;
  }
  function gagnePiece(lieu) {
    if (!LIEUX[lieu] || S.p[lieu]) return;
    S.p[lieu] = 1; save(); yay();
    root.append(h('div', { class: 'fly' }, '🚀'));
    root.querySelectorAll('.pc i').forEach((e, i) => e.classList.toggle('on', !!S.p[Object.keys(LIEUX)[i]]));
    const n = pieces();
    const N = Object.keys(LIEUX).length; dire(n < N ? `Une nouvelle pièce pour le vaisseau des étoiles ! Il en reste ${N - n}.` : 'Le vaisseau des étoiles est prêt à décoller !');
  }

  // moteur de défi
  function defi(id) {
    const D = DEFIS[id];
    const autres = Object.keys(LIEUX).filter((k) => k !== 'coupole' && !S.p[k]).length; if (id === 'final' && autres) { const c = shell('o0', '🚀 Le vaisseau des étoiles'); c.append(h('h3', null, 'Le vaisseau n’est pas encore complet…'), h('div', { class: 'say' }, `Il te manque ${autres} pièce(s). Visite les autres salles de l’Observatoire !`), listeLieux()); return; }
    const card = shell(LIEUX[D.lieu][2], D.titre);
    let qi = 0;
    const draw = () => {
      const Q = D.q[S.niv][qi];
      card.replaceChildren();
      card.append(h('h3', null, D.titre), h('div', { class: 'say' }, '💬 ' + D.dit));
      if (D.texte) card.append(h('div', { class: 'txt' }, D.texte));
      card.append(h('div', { class: 'lv' }, h('span', { class: 'chip sel', style: 'cursor:default' }, 'Niveau P4'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire((D.texte ? D.texte + ' ' : '') + Q.q) }, '🔊 Écouter')));
      card.append(h('div', { class: 'q' }, `${qi + 1}/${D.q[S.niv].length} · ${Q.q}`));
      let zone, lire;
      if (Q.t === 'n' || Q.t === 't' || Q.t === 'h') { const inp = h('input', { type: 'text', inputmode: Q.t === 't' ? 'text' : 'decimal', autocomplete: 'off', 'aria-label': 'Ta réponse' }); inp.onkeydown = (e) => { if (e.key === 'Enter') ok(); }; zone = inp; lire = () => inp.value; }
      else if (Q.t === 'c' || Q.t === 'm') { const sel = new Set(); zone = h('div', { class: 'chips' }, Q.ch.map((x) => { const b = h('button', { class: 'chip', type: 'button' }, x); b.onclick = () => { if (Q.t === 'c') { sel.clear(); zone.querySelectorAll('.chip').forEach((y) => y.classList.remove('sel')); } if (sel.has(x)) { sel.delete(x); b.classList.remove('sel'); } else { sel.add(x); b.classList.add('sel'); } }; return b; })); lire = () => [...sel]; }
      else if (Q.t === 'o') { const ord = []; const aff = h('div', { class: 'q' }, 'Ton ordre : —'); zone = h('div', null, h('div', { class: 'chips' }, Q.ch.map((x) => { const b = h('button', { class: 'chip', type: 'button' }, x); b.onclick = () => { if (ord.includes(x)) return; ord.push(x); b.classList.add('sel'); aff.textContent = 'Ton ordre : ' + ord.join(' → '); }; return b; })), aff, h('button', { class: 'btn sec', type: 'button', onclick: () => { ord.length = 0; aff.textContent = 'Ton ordre : —'; zone.querySelectorAll('.chip').forEach((y) => y.classList.remove('sel')); } }, '↺ Recommencer')); lire = () => ord; }
      const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
      let essais = 0, fini = false;
      const juste = (v) => { if (Q.t === 'n') { const n = num(v); return n != null && Math.abs(n - Q.r) < 1e-6; } if (Q.t === 't') return Q.r.map(norm).includes(norm(v)); if (Q.t === 'h') return heure(v) === Q.r; if (Q.t === 'c') return v.length === 1 && v[0] === Q.r; if (Q.t === 'm') return v.length === Q.r.length && Q.r.every((x) => v.includes(x)); if (Q.t === 'o') return v.join('|') === Q.r.join('|'); return false; };
      const suiv = h('button', { class: 'btn', type: 'button', style: 'display:none', onclick: () => { qi++; if (qi < D.q[S.niv].length) draw(); else fin(); } }, 'Suivant ▶');
      function ok() {
        if (fini) return; const v = lire(); if (v === '' || (Array.isArray(v) && !v.length)) { fb.className = 'fb hint'; fb.textContent = 'Écris ou choisis une réponse.'; return; }
        if (juste(v)) { fini = true; yay(); fb.className = 'fb ok'; fb.textContent = '✅ Bravo !'; card.append(h('div', { class: 'corr' }, '✏️ ' + Q.c)); suiv.style.display = ''; S.comp[D.comp] = (S.comp[D.comp] || 0) + 1; save(); return; }
        essais++; tone(220, 0.25);
        if (essais === 1) { fb.className = 'fb hint'; fb.textContent = '💡 Indice : ' + Q.ind[0]; }
        else if (essais === 2 && Q.ind[1]) { fb.className = 'fb hint'; fb.textContent = '💡 Indice : ' + Q.ind[1]; }
        else { fini = true; fb.className = 'fb ko'; fb.textContent = 'Regarde la correction, puis continue.'; card.append(h('div', { class: 'corr' }, '✏️ Correction : ' + Q.c)); suiv.style.display = ''; }
      }
      card.append(zone, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: ok }, 'Valider ✔'), suiv), fb);
      dire(Q.q);
    };
    const fin = () => {
      card.replaceChildren(h('h3', null, '🎉 Défi réussi !'));
      if (D.piece) { const deja = S.p[D.lieu]; gagnePiece(D.lieu); card.append(h('div', { class: 'say' }, deja ? 'Tu avais déjà la pièce de ce lieu. Bravo pour l’entraînement !' : `Une nouvelle pièce du vaisseau ! ${pieces()} / ${Object.keys(LIEUX).length}`)); }
      if (id === 'final') return finale();
      card.append(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { qi = 0; draw(); } }, '↺ Rejouer'), h('button', { class: 'btn sec', type: 'button', onclick: fermer }, 'Continuer l’exploration')));
    };
    draw();
  }
  function finale() {
    const c = shell('o0', '🚀 Décollage !');
    S.c.tresor = 1; save(); yay(); setTimeout(yay, 500);
    c.append(h('h3', null, '🎉 Le vaisseau des étoiles décolle !'), h('div', { class: 'say' }, '3… 2… 1… Le vaisseau s’envole vers les étoiles ! Tu reçois le badge d’Astronome de l’Observatoire, rangé dans ton carnet.'), h('img', { src: A + 'o0.webp', alt: '', style: 'width:100%;border-radius:14px' }), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: carnet }, '📔 Ouvrir le carnet')));
    dire('Trois, deux, un, décollage ! Tu es une vraie astronome !');
  }
  function listeLieux() { return h('div', { class: 'chips' }, Object.entries(LIEUX).map(([k, [ic, n]]) => h('span', { class: 'chip' + (S.p[k] ? ' sel' : '') }, (S.p[k] ? '✅ ' : ic + ' ') + n))); }

  function fiche(id) {
    const F = FICHES[id]; const c = shell({ jour: 'o1', lune: 'o3', systeme: 'o3', saturne: 'o3', etoiles: 'o2', cellule: 'o4' }[id] || 'o0', '📖 Le sais-tu ?');
    c.append(h('h3', null, F[0]), h('div', { class: 'txt' }, F[1]), h('div', { class: 'q' }, '❓ ' + F[2]));
    const fb = h('div', { class: 'fb' });
    c.append(h('div', { class: 'chips' }, F[3].map((x) => h('button', { class: 'chip', type: 'button', onclick: (e) => { if (x === F[4]) { e.target.classList.add('sel'); fb.className = 'fb ok'; fb.textContent = '✅ Fiche ajoutée à ton atlas du ciel !'; if (!S.f[id]) { S.f[id] = 1; S.comp.ev = (S.comp.ev || 0) + 1; save(); } yay(); } else { tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = '💡 Relis le texte.'; } } }, x))), fb, h('button', { class: 'btn sec', type: 'button', onclick: () => dire(F[1] + ' ' + F[2]) }, '🔊 Écouter'));
    dire(F[0] + '. ' + F[1]);
  }
  function objet(id) {
    const O = OBJETS[id]; const nouveau = !S.o[id]; S.o[id] = 1; save();
    const n = Object.keys(OBJETS).filter((k) => S.o[k]).length;
    const c = shell('o0', '🔍 Instrument trouvé !');
    c.append(h('div', { style: 'font-size:64px;text-align:center' }, O[0]), h('h3', null, O[1]), h('div', { class: 'txt' }, '📖 ' + O[2]), h('div', { class: 'say' }, `Objets trouvés : ${n} / 8` + (n === 8 ? ' 🎉 Tu as tout trouvé !' : '')), h('button', { class: 'btn', type: 'button', onclick: fermer }, 'Continuer'));
    if (nouveau) yay(); dire(O[1] + '. ' + O[2]);
  }

  // ---------- créer ----------
  function bord() {
    const c = shell('o3', '✍️ Mon journal de bord sur la Lune');
    const ta = h('textarea', { 'aria-label': 'Ton texte' }); ta.value = S.c.bord || '';
    const cnt = h('span', { class: 'hint' }); const maj = () => { const n = (ta.value.match(/\S+/g) || []).length; cnt.textContent = n + ' mots' + (n >= 35 ? ' ✅' : ' (vise au moins 35 mots)'); }; ta.oninput = maj; maj();
    const aides = ['Jour 1 : notre fusée s’est posée …', 'Par le hublot, je vois …', 'Je marche en faisant des bonds car …', 'La Terre ressemble à …', 'Demain, nous allons …'];
    const mots = ['cratère', 'fusée', 'gravité', 'scaphandre', 'étoiles', 'Terre', 'poussière'];
    c.append(h('h3', null, 'Tu es astronaute sur la Lune !'), h('div', { class: 'say' }, 'Écris ton journal de bord : ce que tu vois, ce que tu ressens, ce que tu fais.'),
      h('div', { class: 'chips' }, aides.map((d) => h('button', { class: 'chip', type: 'button', onclick: () => { ta.value += (ta.value && !/\s$/.test(ta.value) ? '\n' : '') + d.replace(' …', ' ').replace('…', ''); ta.focus(); maj(); } }, d))), h('div', { class: 'q' }, 'Mots à utiliser : ' + mots.join(' · ')), ta, cnt,
      h('div', { class: 'corr' }, '🔎 Relis-toi : ☐ la date ou le jour ☐ ce que tu vois et ressens ☐ au moins 3 mots de la liste ☐ des majuscules et des points'),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.c.bord = ta.value; if ((ta.value.match(/\S+/g) || []).length >= 35) S.comp.ec = (S.comp.ec || 0) + 1; save(); yay(); cnt.textContent = '💾 Journal rangé dans ton carnet !'; } }, '💾 Enregistrer'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(ta.value || 'Ton journal est vide.') }, '🔊 Relire')));
  }
  function constellation() {
    const c = shell('o2', '✨ Ma constellation');
    const W = Math.max(240, Math.min(460, innerWidth - 60)), H = Math.round(W * 0.62);
    const cv = h('canvas', { width: W, height: H, style: 'border-radius:14px;background:radial-gradient(#1b2a6b,#070b24)' }); const g = cv.getContext('2d');
    const pts = (S.c.constel && S.c.constel.p) || []; const nom = h('input', { type: 'text', placeholder: 'Nom de ma constellation', value: (S.c.constel && S.c.constel.n) || '' });
    const draw = () => { g.clearRect(0, 0, W, H); g.strokeStyle = '#9fd8ff'; g.lineWidth = 2; g.beginPath(); pts.forEach(([x, y], i) => { i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H); }); g.stroke();
      pts.forEach(([x, y]) => { g.fillStyle = '#fff6c2'; g.beginPath(); g.arc(x * W, y * H, 5, 0, 7); g.fill(); }); };
    cv.onpointerdown = (e) => { const b = cv.getBoundingClientRect(); pts.push([(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]); tone(900 + pts.length * 30, 0.08); draw(); };
    c.append(h('h3', null, 'Invente ta constellation'), h('div', { class: 'say' }, 'Touche le ciel pour poser des étoiles : elles se relient toutes seules. Donne-lui un nom et raconte son histoire !'), h('div', { style: 'text-align:center' }, cv),
      h('div', { class: 'q' }, `Étoiles : `, h('b', { id: 'obn' }, String(pts.length))), h('div', { class: 'row' }, nom, h('button', { class: 'btn sec', type: 'button', onclick: () => { pts.pop(); draw(); } }, '↶ Annuler'), h('button', { class: 'btn', type: 'button', onclick: () => { S.c.constel = { p: pts.slice(), n: nom.value }; S.comp.es = (S.comp.es || 0) + 1; save(); yay(); dire('Ta constellation ' + (nom.value || '') + ' brille dans le ciel !'); } }, '💾 Enregistrer')));
    const o = cv.onpointerdown; cv.onpointerdown = (e) => { o(e); const n = root.querySelector('#obn'); if (n) n.textContent = pts.length; };
    draw();
  }
  function maquette() {
    const c = shell('o3', '🪐 Ma maquette du système solaire');
    const P = [['☿️ Mercure', 1], ['🟠 Vénus', 2], ['🌍 Terre', 3], ['🔴 Mars', 4], ['🟤 Jupiter', 5], ['🪐 Saturne', 6], ['🔵 Uranus', 7], ['🔷 Neptune', 8]];
    const ord = []; const aff = h('div', { class: 'q' }, 'Ma maquette : ☀️'); const fb = h('div', { class: 'fb' });
    const melange = P.slice().sort(() => Math.random() - 0.5);
    const chips = h('div', { class: 'chips' }, melange.map(([n]) => { const b = h('button', { class: 'chip', type: 'button' }, n); b.onclick = () => { if (ord.includes(n)) return; ord.push(n); b.classList.add('sel'); aff.textContent = 'Ma maquette : ☀️ → ' + ord.join(' → '); }; return b; }));
    c.append(h('h3', null, 'Place les planètes autour du Soleil'), h('div', { class: 'say' }, 'Touche les planètes dans l’ordre, de la plus proche du Soleil à la plus lointaine. Astuce : « Me Voici Toute Mouillée, J’ai Suivi Un Nuage. »'), chips, aff, fb,
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { const ok = ord.length === 8 && ord.every((n, i) => n === P[i][0]); if (ok) { yay(); fb.className = 'fb ok'; fb.textContent = '✅ Parfait ! Ta maquette est juste.'; S.c.maquette = 1; S.comp.ev = (S.comp.ev || 0) + 1; save(); } else { tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = '💡 Pas encore : regarde la première lettre de chaque mot de l’astuce.'; } } }, 'Vérifier ✔'), h('button', { class: 'btn sec', type: 'button', onclick: maquette }, '↺ Recommencer')));
  }
  function carnet() {
    const c = shell('o0', '📔 Mon carnet d’astronome');
    const nO = Object.keys(OBJETS).filter((x) => S.o[x]).length, nF = Object.keys(FICHES).filter((x) => S.f[x]).length;
    c.append(h('h3', null, 'Pièces du vaisseau : ' + pieces() + ' / ' + Object.keys(LIEUX).length), listeLieux(),
      h('div', { class: 'q' }, `🔍 Objets trouvés : ${nO} / 8 · 📖 Fiches de l’atlas du ciel : ${nF} / ${Object.keys(FICHES).length}`),
      h('h3', null, 'Tableau des compétences'), h('table', null, h('tr', null, h('th', null, 'Compétence'), h('th', null, 'Réussites')), Object.entries(COMP).map(([k, t]) => h('tr', null, h('td', null, t), h('td', null, '⭐'.repeat(Math.min(5, S.comp[k] || 0)) || '—')))),
      h('h3', null, 'Mes créations'), h('div', { class: 'q' }, (S.c.bord ? '✍️ Journal de bord · ' : '') + (S.c.constel ? '✨ Constellation « ' + (S.c.constel.n || 'sans nom') + ' » · ' : '') + (S.c.maquette ? '🪐 Maquette du système solaire · ' : '') + (S.c.tresor ? '🏅 Badge d’Astronome' : '') || 'Pas encore de création !'));
  }

  window.__ob = (p) => {
    const id = String(p || '').replace(/^ob-/, '');
    if (DEFIS[id]) return defi(id);
    if (id.startsWith('fiche-')) return fiche(id.slice(6));
    if (id.startsWith('obj-')) return objet(id.slice(4));
    if (id === 'bord') return bord(); if (id === 'constellation') return constellation(); if (id === 'maquette') return maquette(); if (id === 'carnet') return carnet();
  };
})();
