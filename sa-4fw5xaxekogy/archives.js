// Les Archives du Temps — monde complet (5 lieux), niveau P4 : explorer, découvrir, imaginer, créer + réparer la grande horloge.
// Ouvert par window.__ar('ar-…') depuis les scènes « archives_t » et « ar_* » d'app.js.
(() => {
  const A = 'assets/archives_t/';
  const KEY = 'archives-t-soumaya';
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
  const LIEUX = { moyenage: ['🏰', 'Le Moyen Âge', 'a2'], explo: ['⛵', 'Le livre des explorateurs', 'a3'], belgique: ['🇧🇪', 'La carte de la Belgique', 'a4'], jukebox: ['📻', 'Les objets d’hier', 'a5'], horloge: ['🕰️', 'La grande horloge', 'a0'] };
  const COMP = { gr: 'Grandeurs : heures, durées, mesures', nu: 'Numération : grands nombres, chiffres romains', es: 'Espace : carte, orientation', li: 'Lire : comprendre et déduire', ec: 'Écrire : récit au passé', ev: 'Éveil : l’histoire et la ligne du temps' };

  // ---------- les défis (niveau P4) ----------
  const DEFIS = {
    'moyenage-chateau': { lieu: 'moyenage', piece: true, comp: 'ev', titre: '🏰 Le château fort', dit: 'Ce château a été construit il y a très longtemps… calculons son âge !', q: {
      n1: [{ q: 'Le château a été construit en 1180. Quel âge a-t-il en 2026 ?', t: 'n', r: 846, ind: ['2026 − 1180.', 'Commence par 2026 − 1000 = 1026.'], c: '2026 − 1180 = 846 ans.' }, { q: 'L’an 1180 est dans quel siècle ?', t: 'c', ch: ['le XIᵉ siècle', 'le XIIᵉ siècle', 'le XVIIIᵉ siècle'], r: 'le XIIᵉ siècle', ind: ['De 1101 à 1200, c’est le XIIᵉ siècle.'], c: 'Le XIIᵉ siècle (de 1101 à 1200).' }],
      n2: [{ q: 'Sur la porte, une date en chiffres romains : MCLXXX. Quelle année est-ce ? (M = 1000, C = 100, L = 50, X = 10)', t: 'n', r: 1180, ind: ['M = 1000, C = 100, L = 50, puis XXX.'], c: '1000 + 100 + 50 + 30 = 1180.' }, { q: 'Le donjon a 4 étages de 6 m et un toit de 3 m. Quelle est sa hauteur (en m) ?', t: 'n', r: 27, ind: ['4 × 6 = 24.'], c: '24 + 3 = 27 m.' }] } },
    'moyenage-marche': { lieu: 'moyenage', comp: 'gr', titre: '🧺 Le marché du village', dit: 'Au marché, on pèse et on mesure tout !', q: {
      n1: [{ q: 'Le meunier vend un sac de 2 kg de farine et un sac de 500 g. Combien de grammes en tout ?', t: 'n', r: 2500, ind: ['1 kg = 1 000 g.'], c: '2 000 g + 500 g = 2 500 g.' }],
      n2: [{ q: 'Un rouleau de tissu mesure 6 m. On coupe 4 morceaux de 1 m 20. Combien de centimètres reste-t-il ?', t: 'n', r: 120, ind: ['4 × 120 cm = ?', '6 m = 600 cm.'], c: '4 × 120 = 480 cm ; 600 − 480 = 120 cm.' }] } },
    'explo-livre': { lieu: 'explo', piece: true, comp: 'li', titre: '⛵ Le livre des Grands Explorateurs', dit: 'Le grand livre s’ouvre sur l’histoire d’un célèbre voyage…', texte: '« En 1492, Christophe Colomb quitte l’Espagne avec trois navires. Il veut atteindre l’Inde en naviguant vers l’ouest, car il sait que la Terre est ronde. Après plus de deux mois en mer, ses marins aperçoivent enfin une terre : ce n’est pas l’Inde, mais un continent que les Européens ne connaissaient pas encore, l’Amérique. »', q: {
      n1: [{ q: 'Combien de navires Christophe Colomb a-t-il emmenés ?', t: 'n', r: 3, ind: ['Relis la première phrase.'], c: 'Trois navires.' }, { q: 'Quel pays voulait-il atteindre ?', t: 'c', ch: ['l’Amérique', 'l’Inde', 'l’Espagne'], r: 'l’Inde', ind: ['« Il veut atteindre… »'], c: 'L’Inde.' }],
      n2: [{ q: 'Pourquoi part-il vers l’ouest pour aller en Inde, qui est à l’est ?', t: 'c', ch: ['il s’est trompé de direction', 'il sait que la Terre est ronde', 'le vent soufflait vers l’ouest'], r: 'il sait que la Terre est ronde', ind: ['Relis la deuxième phrase.'], c: 'Parce qu’il sait que la Terre est ronde : en allant toujours vers l’ouest, on fait le tour.' }, { q: 'Combien d’années se sont écoulées entre 1492 et 2026 ?', t: 'n', r: 534, ind: ['2026 − 1492.'], c: '2026 − 1492 = 534 ans.' }] } },
    'belgique-carte': { lieu: 'belgique', piece: true, comp: 'es', titre: '🇧🇪 La carte de la Belgique', dit: 'Sur la grande carte, la rose des vents nous aide à nous repérer.', q: {
      n1: [{ q: 'La Belgique est divisée en combien de provinces ?', t: 'n', r: 10, ind: ['5 en Flandre et 5 en Wallonie.'], c: '10 provinces (5 flamandes et 5 wallonnes).' }, { q: 'La mer du Nord est de quel côté de la Belgique ?', t: 'c', ch: ['au nord-ouest', 'au sud-est', 'à l’est'], r: 'au nord-ouest', ind: ['La côte belge est en haut à gauche de la carte.'], c: 'Au nord-ouest.' }],
      n2: [{ q: 'Quelle est la capitale de la province du Hainaut ?', t: 'c', ch: ['Charleroi', 'Mons', 'Tournai'], r: 'Mons', ind: ['Ce n’est pas la plus grande ville de la province.'], c: 'Mons (Charleroi est plus grande, mais c’est Mons le chef-lieu).' }, { q: 'Sur la carte, 1 cm = 20 km. Bruxelles et Namur sont à 3 cm. Quelle est la distance réelle (en km) ?', t: 'n', r: 60, ind: ['3 × 20.'], c: '3 × 20 = 60 km.' }] } },
    'jukebox-hier': { lieu: 'jukebox', piece: true, comp: 'ev', titre: '📻 Les objets d’hier', dit: 'Le juke-box joue la musique de l’époque de Papa ! Remettons les objets dans l’ordre.', q: {
      n1: [{ q: 'Range ces objets du plus ancien au plus récent.', t: 'o', ch: ['smartphone', 'téléphone à cadran', 'cassette audio', 'bougie'], r: ['bougie', 'téléphone à cadran', 'cassette audio', 'smartphone'], ind: ['La bougie éclairait les maisons bien avant l’électricité.'], c: 'bougie → téléphone à cadran → cassette audio → smartphone.' }],
      n2: [{ q: 'La cassette audio date de 1963. Le smartphone de 2007. Combien d’années les séparent ?', t: 'n', r: 44, ind: ['2007 − 1963.'], c: '2007 − 1963 = 44 ans.' }, { q: 'Papa avait 10 ans en 1990. En quelle année est-il né ?', t: 'n', r: 1980, ind: ['1990 − 10.'], c: '1990 − 10 = 1980.' }] } },
    'horloge-lire': { lieu: 'horloge', comp: 'gr', titre: '🕰️ Lire la grande horloge', dit: 'La grande horloge indique l’heure… mais en matin ou en après-midi ?', q: {
      n1: [{ q: 'Il est 3 h de l’après-midi. Comment l’écrit-on sur 24 heures ? (ex. 14h00)', t: 'h', r: 900, ind: ['Après midi, on ajoute 12.'], c: '3 + 12 = 15 h.' }],
      n2: [{ q: 'Il est 19 h 45. Dans 35 minutes, quelle heure sera-t-il ? (ex. 20h00)', t: 'h', r: 1220, ind: ['19 h 45 + 15 min = 20 h.', 'Encore 20 minutes.'], c: '19 h 45 + 35 min = 20 h 20.' }] } },
    'final': { lieu: 'horloge', piece: true, comp: 'gr', titre: '⚙️ Réparer la grande horloge', dit: 'Tu as tous les rouages ! Une dernière énigme pour remettre l’horloge en marche…', q: {
      n1: [{ q: 'L’horloge sonne 1 coup à 1 h, 2 coups à 2 h, 3 coups à 3 h. Combien de coups en tout de 1 h à 4 h ?', t: 'n', r: 10, ind: ['1 + 2 + 3 + 4.'], c: '1 + 2 + 3 + 4 = 10 coups.' }],
      n2: [{ q: 'L’horloge retarde de 5 minutes chaque jour. De combien de minutes aura-t-elle retardé après 2 semaines ?', t: 'n', r: 70, ind: ['2 semaines = 14 jours.', '14 × 5.'], c: '14 × 5 = 70 minutes (1 h 10).' }] } },
  };
  Object.values(DEFIS).forEach((D) => { D.q.p4 = [...(D.q.n1 || []), ...(D.q.n2 || [])]; });
  S.niv = 'p4';
  // ---------- fiches « Le sais-tu ? » ----------
  const FICHES = {
    'chateau': ['🏰 Le château fort', 'Au Moyen Âge, les seigneurs construisaient des châteaux forts pour se protéger : des murs épais, des tours, un pont-levis et des douves remplies d’eau. Le donjon était la tour la plus haute et la plus solide.', 'Comment s’appelle la tour la plus haute du château ?', ['le pont-levis', 'le donjon', 'la douve'], 'le donjon'],
    'imprimerie': ['📜 L’imprimerie', 'Avant l’imprimerie, les livres étaient copiés à la main par des moines : il fallait des mois pour un seul livre ! Vers 1450, Gutenberg invente l’imprimerie avec des lettres en métal.', 'Avant l’imprimerie, comment faisait-on les livres ?', ['avec des machines', 'on les copiait à la main', 'on ne lisait pas'], 'on les copiait à la main'],
    'explorateurs': ['🧭 Les grandes explorations', 'Aux XVᵉ et XVIᵉ siècles, des navigateurs partent explorer le monde avec des boussoles et des cartes. En 1522, l’expédition de Magellan termine le premier tour du monde.', 'Quel instrument aidait les navigateurs à trouver le nord ?', ['la boussole', 'la longue-vue', 'le sablier'], 'la boussole'],
    'belgique': ['🇧🇪 La naissance de la Belgique', 'La Belgique devient un pays indépendant en 1830. Son premier roi, Léopold Iᵉʳ, prête serment le 21 juillet 1831 : c’est pour cela que le 21 juillet est la fête nationale !', 'Quel jour est la fête nationale belge ?', ['le 14 juillet', 'le 21 juillet', 'le 15 août'], 'le 21 juillet'],
    'provinces': ['🗺️ Les provinces', 'La Belgique compte 10 provinces : 5 en Flandre et 5 en Wallonie. Bruxelles n’est dans aucune province : c’est une région à part.', 'Combien de provinces y a-t-il en Wallonie ?', ['3', '5', '10'], '5'],
    'telephone': ['☎️ L’histoire du téléphone', 'Le téléphone a été inventé en 1876. Pendant longtemps, il était accroché au mur avec un cadran à tourner. Les téléphones portables sont apparus vers 1985 et les smartphones en 2007.', 'Les smartphones existent depuis environ…', ['2007', '1876', '1950'], '2007'],
  };
  // objets d'autrefois cachés dans la salle de l'horloge
  const OBJETS = { bougie: ['🕯️', 'Une bougie', 'Avant l’électricité, on s’éclairait à la bougie ou à la lampe à huile.'], plume: ['🪶', 'Une plume d’oie', 'On écrivait avec une plume trempée dans l’encre.'], sablier: ['⏳', 'Un sablier', 'Le sable s’écoule toujours en même temps : on mesurait ainsi la durée.'], cadran: ['☀️', 'Un cadran solaire', 'L’ombre du bâton indique l’heure grâce au Soleil.'], parchemin: ['📜', 'Un parchemin', 'On écrivait sur de la peau d’animal très fine.'], lanterne: ['🏮', 'Une lanterne', 'Les veilleurs de nuit portaient une lanterne dans les rues.'], gramophone: ['📯', 'Un gramophone', 'Il jouait de la musique avec un grand pavillon, sans électricité.'], appareil: ['📷', 'Un vieil appareil photo', 'Il fallait attendre plusieurs jours pour voir ses photos développées.'] };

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
    const pc = h('span', { class: 'pc', title: 'Rouages de l’horloge' }, '⚙️ ', Object.keys(LIEUX).map((k) => h('i', { class: S.p[k] ? 'on' : '' }, '◆')));
    root.append(h('img', { class: 'bg', src: A + img + '.webp', alt: '' }), h('div', { class: 'top' }, h('b', null, titre), pc, h('button', { class: 'btn', type: 'button', onclick: fermer }, '✖ Fermer')));
    cur = h('div', { class: 'card' }); root.append(cur); document.body.append(root);
    return cur;
  }
  function gagnePiece(lieu) {
    if (!LIEUX[lieu] || S.p[lieu]) return;
    S.p[lieu] = 1; save(); yay();
    root.append(h('div', { class: 'fly' }, '⚙️'));
    root.querySelectorAll('.pc i').forEach((e, i) => e.classList.toggle('on', !!S.p[Object.keys(LIEUX)[i]]));
    const n = pieces();
    const N = Object.keys(LIEUX).length; dire(n < N ? `Un nouveau rouage pour la grande horloge ! Il en reste ${N - n}.` : 'La grande horloge est réparée ! Le temps repart !');
  }

  // moteur de défi
  function defi(id) {
    const D = DEFIS[id];
    const autres = Object.keys(LIEUX).filter((k) => k !== 'horloge' && !S.p[k]).length; if (id === 'final' && autres) { const c = shell('a0', '⚙️ La grande horloge'); c.append(h('h3', null, 'L’horloge est encore arrêtée…'), h('div', { class: 'say' }, `Il te manque ${autres} rouage(s). Visite les autres salles des Archives !`), listeLieux()); return; }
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
      if (D.piece) { const deja = S.p[D.lieu]; gagnePiece(D.lieu); card.append(h('div', { class: 'say' }, deja ? 'Tu avais déjà le rouage de ce lieu. Bravo pour l’entraînement !' : `Un nouveau rouage ! ${pieces()} / ${Object.keys(LIEUX).length}`)); }
      if (id === 'final') return finale();
      card.append(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { qi = 0; draw(); } }, '↺ Rejouer'), h('button', { class: 'btn sec', type: 'button', onclick: fermer }, 'Continuer l’exploration')));
    };
    draw();
  }
  function finale() {
    const c = shell('a0', '🕰️ Le temps repart !');
    S.c.tresor = 1; save(); yay(); setTimeout(yay, 500);
    c.append(h('h3', null, '🎉 La grande horloge est réparée !'), h('div', { class: 'say' }, 'Tic-tac ! Le temps repart dans les Archives. Tu reçois le titre de Gardienne du Temps, rangé dans ton carnet.'), h('img', { src: A + 'a0.webp', alt: '', style: 'width:100%;border-radius:14px' }), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: carnet }, '📔 Ouvrir le carnet')));
    dire('La grande horloge est réparée ! Tu es la Gardienne du Temps !');
  }
  function listeLieux() { return h('div', { class: 'chips' }, Object.entries(LIEUX).map(([k, [ic, n]]) => h('span', { class: 'chip' + (S.p[k] ? ' sel' : '') }, (S.p[k] ? '✅ ' : ic + ' ') + n))); }

  function fiche(id) {
    const F = FICHES[id]; const c = shell({ chateau: 'a2', imprimerie: 'a3', explorateurs: 'a3', belgique: 'a4', provinces: 'a4', telephone: 'a5' }[id] || 'a0', '📖 Le sais-tu ?');
    c.append(h('h3', null, F[0]), h('div', { class: 'txt' }, F[1]), h('div', { class: 'q' }, '❓ ' + F[2]));
    const fb = h('div', { class: 'fb' });
    c.append(h('div', { class: 'chips' }, F[3].map((x) => h('button', { class: 'chip', type: 'button', onclick: (e) => { if (x === F[4]) { e.target.classList.add('sel'); fb.className = 'fb ok'; fb.textContent = '✅ Fiche ajoutée au grand livre du temps !'; if (!S.f[id]) { S.f[id] = 1; S.comp.ev = (S.comp.ev || 0) + 1; save(); } yay(); } else { tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = '💡 Relis le texte.'; } } }, x))), fb, h('button', { class: 'btn sec', type: 'button', onclick: () => dire(F[1] + ' ' + F[2]) }, '🔊 Écouter'));
    dire(F[0] + '. ' + F[1]);
  }
  function objet(id) {
    const O = OBJETS[id]; const nouveau = !S.o[id]; S.o[id] = 1; save();
    const n = Object.keys(OBJETS).filter((k) => S.o[k]).length;
    const c = shell('a0', '🔍 Objet d’autrefois trouvé !');
    c.append(h('div', { style: 'font-size:64px;text-align:center' }, O[0]), h('h3', null, O[1]), h('div', { class: 'txt' }, '📖 ' + O[2]), h('div', { class: 'say' }, `Objets trouvés : ${n} / 8` + (n === 8 ? ' 🎉 Tu as tout trouvé !' : '')), h('button', { class: 'btn', type: 'button', onclick: fermer }, 'Continuer'));
    if (nouveau) yay(); dire(O[1] + '. ' + O[2]);
  }

  // ---------- créer ----------
  function recit() {
    const c = shell('a2', '✍️ Une journée au Moyen Âge');
    const ta = h('textarea', { 'aria-label': 'Ton texte' }); ta.value = S.c.recit || '';
    const cnt = h('span', { class: 'hint' }); const maj = () => { const n = (ta.value.match(/\S+/g) || []).length; cnt.textContent = n + ' mots' + (n >= 35 ? ' ✅' : ' (vise au moins 35 mots)'); }; ta.oninput = maj; maj();
    const aides = ['Ce matin-là, au château, …', 'Le chevalier …', 'Au marché, il y avait …', 'Soudain, …', 'Le soir, autour du feu, …'];
    const mots = ['château', 'chevalier', 'pont-levis', 'marché', 'bougie', 'seigneur', 'donjon'];
    c.append(h('h3', null, 'Raconte ta journée au Moyen Âge'), h('div', { class: 'say' }, 'Tu as traversé le portail du temps ! Raconte ce que tu as vu et fait. Écris au passé.'),
      h('div', { class: 'chips' }, aides.map((d) => h('button', { class: 'chip', type: 'button', onclick: () => { ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + d.replace(' …', ' ').replace('…', ''); ta.focus(); maj(); } }, d))), h('div', { class: 'q' }, 'Mots à utiliser : ' + mots.join(' · ')), ta, cnt,
      h('div', { class: 'corr' }, '🔎 Relis-toi : ☐ un début, un événement, une fin ☐ des verbes au passé ☐ au moins 3 mots de la liste ☐ des majuscules et des points'),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.c.recit = ta.value; if ((ta.value.match(/\S+/g) || []).length >= 35) S.comp.ec = (S.comp.ec || 0) + 1; save(); yay(); cnt.textContent = '💾 Récit rangé dans ton carnet !'; } }, '💾 Enregistrer'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(ta.value || 'Ton récit est vide.') }, '🔊 Relire')));
  }
  function ligne() {
    const c = shell('a5', '📏 Ma ligne du temps');
    const ev = (S.c.ligne && S.c.ligne.slice()) || [[2017, 'Ma naissance'], [2023, 'Mon entrée en 1re primaire']];
    const an = h('input', { type: 'text', inputmode: 'numeric', placeholder: 'Année', style: 'width:110px' }), tx = h('input', { type: 'text', placeholder: 'Événement' });
    const box = h('div');
    const draw = () => { ev.sort((a, b) => a[0] - b[0]); const min = ev[0] ? ev[0][0] : 2017, max = ev.length ? ev[ev.length - 1][0] : 2026, span = Math.max(1, max - min);
      box.replaceChildren(h('div', { style: 'position:relative;height:150px;margin:14px 10px' }, h('div', { style: 'position:absolute;left:0;right:0;top:70px;height:6px;background:#ffd166;border-radius:3px' }),
        ...ev.map(([y, t], i) => h('div', { style: `position:absolute;left:${(y - min) / span * 92}%;top:${i % 2 ? 84 : 6}px;width:110px;font-size:12px;text-align:left` }, h('b', null, y), h('div', null, t)))),
        h('div', { class: 'chips' }, ev.map((e, i) => h('button', { class: 'chip', type: 'button', onclick: () => { ev.splice(i, 1); draw(); } }, '✖ ' + e[0] + ' ' + e[1])))); };
    c.append(h('h3', null, 'Construis ta ligne du temps'), h('div', { class: 'say' }, 'Ajoute les grands moments de ta vie (et de ta famille !). Ils se rangent tout seuls dans l’ordre.'),
      h('div', { class: 'row' }, an, tx, h('button', { class: 'btn sec', type: 'button', onclick: () => { const y = parseInt(an.value, 10); if (!y || !tx.value.trim()) return; ev.push([y, tx.value.trim()]); an.value = ''; tx.value = ''; draw(); } }, '➕ Ajouter')), box,
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.c.ligne = ev.slice(); S.comp.ev = (S.comp.ev || 0) + 1; save(); yay(); } }, '💾 Enregistrer')));
    draw();
  }
  function horloge() {
    const c = shell('a0', '🕰️ Régler la grande horloge');
    const cible = [[8, 30], [15, 45], [12, 15], [19, 50], [6, 5], [21, 40]][Math.floor(Math.random() * 6)];
    let m = 12 * 60; const NS = 'http://www.w3.org/2000/svg';
    const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '0 0 200 200'); sv.setAttribute('width', '170'); sv.setAttribute('height', '170');
    let inner = '<circle cx="100" cy="100" r="94" fill="#10164a" stroke="#ffd166" stroke-width="6"/>'; for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; inner += `<text x="${100 + Math.sin(a) * 74}" y="${100 - Math.cos(a) * 74 + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#ffe6a3">${k}</text>`; }
    inner += '<line id="hh" x1="100" y1="100" x2="100" y2="52" stroke="#ffd166" stroke-width="8" stroke-linecap="round"/><line id="mm" x1="100" y1="100" x2="100" y2="26" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#ffd166"/>'; sv.innerHTML = inner;
    const lab = h('div', { class: 'q', style: 'font-weight:800' }); const fb = h('div', { class: 'fb' });
    const maj = () => { const hh = Math.floor(m / 60) % 24, mi = m % 60; sv.querySelector('#hh').setAttribute('transform', `rotate(${(hh % 12) * 30 + mi / 2} 100 100)`); sv.querySelector('#mm').setAttribute('transform', `rotate(${mi * 6} 100 100)`); lab.textContent = 'Horloge : ' + String(hh).padStart(2, '0') + ' h ' + String(mi).padStart(2, '0'); };
    const bt = (t, d) => h('button', { class: 'chip', type: 'button', onclick: () => { m = (m + d + 1440) % 1440; maj(); } }, t);
    const txt = `${cible[0] > 12 ? cible[0] - 12 : cible[0]} h ${cible[1] ? String(cible[1]).padStart(2, '0') : ''} ${cible[0] >= 12 ? (cible[0] >= 18 ? 'du soir' : 'de l’après-midi') : 'du matin'}`;
    c.append(h('h3', null, 'Règle l’horloge sur : ' + txt), h('div', { style: 'display:flex;gap:12px;align-items:center;flex-wrap:wrap' }, sv, h('div', null, lab, h('div', { class: 'chips' }, bt('− 1 h', -60), bt('+ 1 h', 60), bt('− 5 min', -5), bt('+ 5 min', 5)))), fb,
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { if (m === cible[0] * 60 + cible[1]) { yay(); fb.className = 'fb ok'; fb.textContent = '✅ Parfait ! Tic-tac…'; S.c.horloge = 1; S.comp.gr = (S.comp.gr || 0) + 1; save(); } else { tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = '💡 Vérifie : le matin, c’est avant 12 h ; l’après-midi et le soir, on ajoute 12.'; } } }, 'Vérifier ✔'), h('button', { class: 'btn sec', type: 'button', onclick: horloge }, '🔁 Une autre heure')));
    maj();
  }
  function carnet() {
    const c = shell('a0', '📔 Mon carnet du temps');
    const nO = Object.keys(OBJETS).filter((x) => S.o[x]).length, nF = Object.keys(FICHES).filter((x) => S.f[x]).length;
    c.append(h('h3', null, 'Rouages de l’horloge : ' + pieces() + ' / ' + Object.keys(LIEUX).length), listeLieux(),
      h('div', { class: 'q' }, `🔍 Objets trouvés : ${nO} / 8 · 📖 Fiches du grand livre du temps : ${nF} / ${Object.keys(FICHES).length}`),
      h('h3', null, 'Tableau des compétences'), h('table', null, h('tr', null, h('th', null, 'Compétence'), h('th', null, 'Réussites')), Object.entries(COMP).map(([k, t]) => h('tr', null, h('td', null, t), h('td', null, '⭐'.repeat(Math.min(5, S.comp[k] || 0)) || '—')))),
      h('h3', null, 'Mes créations'), h('div', { class: 'q' }, (S.c.recit ? '✍️ Récit du Moyen Âge · ' : '') + (S.c.ligne ? '📏 Ma ligne du temps · ' : '') + (S.c.horloge ? '🕰️ Horloge réglée · ' : '') + (S.c.tresor ? '🏅 Gardienne du Temps' : '') || 'Pas encore de création !'));
  }

  window.__ar = (p) => {
    const id = String(p || '').replace(/^ar-/, '');
    if (DEFIS[id]) return defi(id);
    if (id.startsWith('fiche-')) return fiche(id.slice(6));
    if (id.startsWith('obj-')) return objet(id.slice(4));
    if (id === 'recit') return recit(); if (id === 'ligne') return ligne(); if (id === 'horloge') return horloge(); if (id === 'carnet') return carnet();
  };
})();
