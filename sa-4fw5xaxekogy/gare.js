// La Gare d’Europe — monde complet (5 lieux) : explorer, découvrir, imaginer, créer + passeport européen.
// Ouvert par window.__gr('gr-…') depuis les hotspots des scènes « gare_eu » et « gr_* » d'app.js.
(() => {
  const A = 'assets/gare_eu/';
  const KEY = 'gare-eu-soumaya';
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
  const NIV = [['n1', 'P4'], ['n2', 'P4 avancé'], ['n3', 'Pré-P5']];
  const LIEUX = { hall: ['🏛️', 'Le grand hall', 'g0'], quai: ['🚉', 'Le quai', 'g1'], tableau: ['🕐', 'Le tableau des départs', 'g2'], compart: ['🛋️', 'Le compartiment', 'g3'], wagon: ['✨', 'Le wagon 13', 'g4'] };
  const COMP = { gr: 'Grandeurs : durées, longueurs, monnaie', nu: 'Numération et opérations', es: 'Espace : cartes, échelles, symétrie', li: 'Lire : comprendre et déduire', ec: 'Écrire : la carte postale', ev: 'Éveil : l’Europe et ses pays' };

  // ---------- les défis (3 niveaux) ----------
  const DEFIS = {
    'hall-capitales': { lieu: 'hall', piece: true, comp: 'ev', titre: '🗺️ La grande carte de l’Europe', dit: 'Sur la grande carte, chaque pays a sa capitale. Tu les connais ?', q: {
      n1: [{ q: 'Quelle est la capitale de la Belgique ?', t: 'c', ch: ['Anvers', 'Bruxelles', 'Liège'], r: 'Bruxelles', ind: ['C’est aussi la capitale de l’Union européenne.'], c: 'Bruxelles.' }, { q: 'Quelle est la capitale de la France ?', t: 'c', ch: ['Lyon', 'Marseille', 'Paris'], r: 'Paris', ind: ['La ville de la tour Eiffel.'], c: 'Paris.' }],
      n2: [{ q: 'Associe : quelle est la capitale des Pays-Bas ?', t: 'c', ch: ['Rotterdam', 'Amsterdam', 'La Haye'], r: 'Amsterdam', ind: ['La ville des canaux.'], c: 'Amsterdam (le gouvernement siège à La Haye).' }, { q: 'Quels pays ont une frontière avec la Belgique ? Touche-les tous.', t: 'm', ch: ['France', 'Espagne', 'Pays-Bas', 'Allemagne', 'Luxembourg', 'Italie'], r: ['France', 'Pays-Bas', 'Allemagne', 'Luxembourg'], ind: ['Il y en a quatre.'], c: 'France, Pays-Bas, Allemagne et Luxembourg.' }],
      n3: [{ q: 'Range ces capitales de la plus au nord à la plus au sud.', t: 'o', ch: ['Rome', 'Bruxelles', 'Stockholm', 'Madrid'], r: ['Stockholm', 'Bruxelles', 'Madrid', 'Rome'], ind: ['Stockholm est en Suède, tout au nord.', 'Madrid et Rome sont au sud, Madrid un peu plus au nord que Rome.'], c: 'Stockholm → Bruxelles → Madrid → Rome (Madrid est à peine plus au nord que Rome).' }] } },
    'hall-monnaie': { lieu: 'hall', comp: 'gr', titre: '💶 Le guichet des billets', dit: 'Au guichet, on paie en euros. Attention à la monnaie !', q: {
      n1: [{ q: 'Un billet coûte 18 €. Soumaya paie avec un billet de 20 €. Combien lui rend-on ?', t: 'n', r: 2, ind: ['20 − 18.'], c: '20 − 18 = 2 €.' }],
      n2: [{ q: 'Billet adulte 34,50 €, billet enfant 17,25 €. Papa et Soumaya voyagent. Combien paient-ils ? (ex. 12,50)', t: 'n', r: 51.75, ind: ['34,50 + 17,25.'], c: '34,50 + 17,25 = 51,75 €.' }, { q: 'Ils paient avec 60 €. Combien rend-on ?', t: 'n', r: 8.25, ind: ['60 − 51,75.'], c: '60 − 51,75 = 8,25 €.' }],
      n3: [{ q: 'Le billet enfant coûte la moitié du billet adulte (34,50 €). Une famille de 2 adultes et 3 enfants paie combien ?', t: 'n', r: 120.75, ind: ['Enfant : 17,25 €.', '2 × 34,50 + 3 × 17,25.'], c: '69 + 51,75 = 120,75 €.' }] } },
    'quai-train': { lieu: 'quai', piece: true, comp: 'gr', titre: '🚆 Le train sur le quai', dit: 'Ce train est très long ! Combien mesure-t-il ?', q: {
      n1: [{ q: 'Le train a 8 wagons de 20 m. Quelle est sa longueur (en m) ?', t: 'n', r: 160, ind: ['8 × 20.'], c: '8 × 20 = 160 m.' }],
      n2: [{ q: 'Le train a 1 locomotive de 18 m et 9 wagons de 24 m. Quelle est sa longueur (en m) ?', t: 'n', r: 234, ind: ['9 × 24 = ?', 'Ajoute la locomotive.'], c: '9 × 24 = 216 ; 216 + 18 = 234 m.' }, { q: 'Le quai mesure 300 m. Combien de mètres de quai reste-t-il libres ?', t: 'n', r: 66, ind: ['300 − 234.'], c: '300 − 234 = 66 m.' }],
      n3: [{ q: 'Chaque wagon a 56 places. Le train a 9 wagons, dont 2 réservés aux bagages (sans places). Combien de voyageurs peuvent s’asseoir ?', t: 'n', r: 392, ind: ['9 − 2 = 7 wagons.', '7 × 56.'], c: '7 × 56 = 392 places.' }] } },
    'tableau-horaires': { lieu: 'tableau', piece: true, comp: 'gr', titre: '🕐 Le tableau des départs', dit: 'Regarde bien les horaires : on ne doit pas rater le train !', q: {
      n1: [{ q: 'Le train part à 9 h 15 et arrive à 11 h 45. Combien de temps dure le trajet ? (ex. 1h30)', t: 'h', r: 150, ind: ['De 9 h 15 à 11 h 15 : 2 h.'], c: '2 h 30.' }],
      n2: [{ q: 'Bruxelles → Paris : 1 h 22. Le train part à 10 h 49. À quelle heure arrive-t-il ? (ex. 12h00)', t: 'h', r: 731, ind: ['10 h 49 + 1 h = 11 h 49.', 'Encore 22 minutes.'], c: '10 h 49 + 1 h 22 = 12 h 11.' }, { q: 'La correspondance part 35 minutes plus tard. À quelle heure ?', t: 'h', r: 766, ind: ['12 h 11 + 35 min.'], c: '12 h 11 + 35 min = 12 h 46.' }],
      n3: [{ q: 'Le TGV roule à 300 km/h. Combien de minutes lui faut-il pour 125 km ?', t: 'n', r: 25, ind: ['300 km en 60 min, donc 5 km par minute.'], c: '300 km/h = 5 km par minute ; 125 ÷ 5 = 25 minutes.' }, { q: 'Et pour 450 km ? (ex. 1h30)', t: 'h', r: 90, ind: ['450 ÷ 5 = ? minutes.'], c: '450 ÷ 5 = 90 minutes = 1 h 30.' }] } },
    'compart-carte': { lieu: 'compart', piece: true, comp: 'es', titre: '🗺️ La carte sur la table', dit: 'Sur la carte du compartiment, 1 cm représente 50 km.', q: {
      n1: [{ q: 'Bruxelles et Paris sont à 6 cm sur la carte. 1 cm = 50 km. Quelle est la distance réelle (en km) ?', t: 'n', r: 300, ind: ['6 × 50.'], c: '6 × 50 = 300 km.' }],
      n2: [{ q: 'Bruxelles → Amsterdam : 4 cm. Amsterdam → Berlin : 12 cm. Quelle distance totale en km ?', t: 'n', r: 800, ind: ['4 + 12 = 16 cm.', '16 × 50.'], c: '16 cm × 50 = 800 km.' }],
      n3: [{ q: 'Sur une autre carte, 2 cm = 150 km. Rome est à 18 cm de Bruxelles. Quelle est la distance réelle (en km) ?', t: 'n', r: 1350, ind: ['1 cm = 75 km.', '18 × 75.'], c: '1 cm = 75 km ; 18 × 75 = 1 350 km.' }] } },
    'compart-lecture': { lieu: 'compart', comp: 'li', titre: '✉️ La carte postale oubliée', dit: 'Quelqu’un a oublié une carte postale sur le siège… lisons-la !', texte: '« Chère Léa, me voici à Amsterdam ! Hier, il pleuvait, alors nous avons visité un musée plein de tableaux de tournesols. Ce matin, le soleil est revenu : nous avons loué des vélos et longé les canaux. Demain, nous prenons le train de 8 h pour Berlin. J’ai hâte ! Bisous, Tom. »', q: {
      n1: [{ q: 'Dans quelle ville est Tom ?', t: 'c', ch: ['Berlin', 'Amsterdam', 'Paris'], r: 'Amsterdam', ind: ['Relis la première phrase.'], c: 'À Amsterdam.' }, { q: 'Qu’a fait Tom ce matin ?', t: 'c', ch: ['il a visité un musée', 'il a fait du vélo le long des canaux', 'il a pris le train'], r: 'il a fait du vélo le long des canaux', ind: ['Cherche « ce matin ».'], c: 'Il a loué un vélo et longé les canaux.' }],
      n2: [{ q: 'Pourquoi Tom a-t-il visité un musée hier ?', t: 'c', ch: ['parce qu’il pleuvait', 'parce que c’était gratuit', 'parce que Léa le voulait'], r: 'parce qu’il pleuvait', ind: ['Cherche le mot « alors ».'], c: 'Parce qu’il pleuvait.' }, { q: 'Où sera Tom demain soir ?', t: 'c', ch: ['à Amsterdam', 'à Berlin', 'chez Léa'], r: 'à Berlin', ind: ['Demain, il prend le train pour…'], c: 'À Berlin.' }],
      n3: [{ q: 'Quels tableaux Tom a-t-il probablement vus ? (Un grand peintre néerlandais a peint des tournesols.)', t: 'c', ch: ['des tableaux de Van Gogh', 'des tableaux de la Joconde', 'des photos'], r: 'des tableaux de Van Gogh', ind: ['Vincent Van Gogh est né aux Pays-Bas.'], c: 'Des tableaux de Van Gogh, célèbre pour ses Tournesols.' }, { q: 'Le train part à 8 h et met 6 h 20 pour Berlin. À quelle heure arrive-t-il ? (ex. 15h00)', t: 'h', r: 860, ind: ['8 h + 6 h = 14 h.'], c: '8 h + 6 h 20 = 14 h 20.' }] } },
    'final': { lieu: 'wagon', piece: true, comp: 'nu', titre: '✨ Le wagon 13', dit: 'La porte du wagon 13 ne s’ouvre qu’aux voyageurs au passeport complet… Une dernière énigme !', q: {
      n1: [{ q: 'Le wagon 13 a 4 rangées de 6 sièges. 9 sont déjà pris. Combien de sièges libres ?', t: 'n', r: 15, ind: ['4 × 6 = 24.'], c: '24 − 9 = 15 sièges libres.' }],
      n2: [{ q: 'Le voyage magique visite 5 capitales. Il reste 3 h 40 min au total, et chaque arrêt dure 35 min. Combien de minutes reste-t-il pour rouler ?', t: 'n', r: 45, ind: ['3 h 40 = 220 min.', '5 × 35 = 175 min.'], c: '220 − 175 = 45 minutes.' }],
      n3: [{ q: 'Le code de la porte est le nombre de pays de l’Union européenne (27) multiplié par le numéro du wagon, moins 1. Quel est le code ?', t: 'n', r: 350, ind: ['27 × 13 = ?', '351 − 1.'], c: '27 × 13 = 351 ; 351 − 1 = 350.' }] } },
  };

  // ---------- fiches « Le sais-tu ? » ----------
  const FICHES = {
    'ue': ['🇪🇺 L’Union européenne', 'L’Union européenne réunit 27 pays qui travaillent ensemble. Son drapeau a 12 étoiles dorées en cercle sur fond bleu : le nombre 12 symbolise l’harmonie, pas le nombre de pays. Bruxelles accueille ses principales institutions.', 'Que représentent les 12 étoiles du drapeau européen ?', ['12 pays', 'l’harmonie et l’unité', '12 capitales'], 'l’harmonie et l’unité'],
    'euro': ['💶 L’euro', 'L’euro est la monnaie de 20 pays de l’Union européenne. Les billets sont les mêmes partout, mais chaque pays dessine sa propre face sur les pièces.', 'Qu’est-ce qui change d’un pays à l’autre ?', ['les billets', 'une face des pièces', 'la valeur'], 'une face des pièces'],
    'langues': ['🗣️ Les langues de Belgique', 'La Belgique a trois langues officielles : le français, le néerlandais et l’allemand. Bruxelles est bilingue : français et néerlandais.', 'Combien de langues officielles a la Belgique ?', ['deux', 'trois', 'quatre'], 'trois'],
    'vapeur': ['🚂 Le train à vapeur', 'Les premiers trains roulaient grâce à la vapeur : on brûlait du charbon pour chauffer de l’eau, et la vapeur poussait des pistons. En 1835, la première ligne de chemin de fer du continent européen a relié Bruxelles à Malines !', 'Quelle ville était reliée à Bruxelles en 1835 ?', ['Anvers', 'Malines', 'Gand'], 'Malines'],
    'drapeaux': ['🏳️ Les drapeaux', 'Le drapeau belge a trois bandes verticales : noir, jaune et rouge. Le drapeau français : bleu, blanc, rouge. Beaucoup de drapeaux ont un axe de symétrie !', 'Combien de bandes a le drapeau belge ?', ['deux', 'trois', 'quatre'], 'trois'],
    'tgv': ['🚄 Les trains à grande vitesse', 'Un train à grande vitesse peut rouler à plus de 300 km/h. Bruxelles–Paris (environ 300 km) se fait en à peine plus d’une heure !', 'À peu près à quelle vitesse roule un train à grande vitesse ?', ['30 km/h', '100 km/h', '300 km/h'], '300 km/h'],
  };
  // objets oubliés dans le grand hall
  const OBJETS = { valise: ['🧳', 'Une valise oubliée', 'Les objets trouvés de la gare sont gardés plusieurs semaines pour leurs propriétaires.'], billet: ['🎫', 'Un billet composté', 'Autrefois, on perçait les billets avec une pince pour montrer qu’ils avaient servi.'], parapluie: ['☂️', 'Un parapluie', 'Les parapluies sont parmi les objets les plus oubliés dans les trains !'], sifflet: ['📯', 'Le sifflet du chef de gare', 'Le coup de sifflet annonce que le train va partir.'], casquette: ['🧢', 'Une casquette de contrôleur', 'Le contrôleur vérifie les billets pendant le voyage.'], montre: ['⌚', 'Une montre à gousset', 'Les gares ont aidé à mettre toutes les villes à la même heure.'], carte: ['🗺️', 'Un plan des lignes', 'Les lignes de train relient entre elles les grandes villes d’Europe.'], journal: ['📰', 'Un journal', 'On lit souvent le journal pendant les longs trajets.'] };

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
    const pc = h('span', { class: 'pc', title: 'Tampons du passeport' }, '🛂 ', Object.keys(LIEUX).map((k) => h('i', { class: S.p[k] ? 'on' : '' }, '◆')));
    root.append(h('img', { class: 'bg', src: A + img + '.webp', alt: '' }), h('div', { class: 'top' }, h('b', null, titre), pc, h('button', { class: 'btn', type: 'button', onclick: fermer }, '✖ Fermer')));
    cur = h('div', { class: 'card' }); root.append(cur); document.body.append(root);
    return cur;
  }
  function gagnePiece(lieu) {
    if (!LIEUX[lieu] || S.p[lieu]) return;
    S.p[lieu] = 1; save(); yay();
    root.append(h('div', { class: 'fly' }, '🛂'));
    root.querySelectorAll('.pc i').forEach((e, i) => e.classList.toggle('on', !!S.p[Object.keys(LIEUX)[i]]));
    const n = pieces();
    const N = Object.keys(LIEUX).length; dire(n < N ? `Un nouveau tampon sur ton passeport ! Il en reste ${N - n}.` : 'Ton passeport est complet ! Bon voyage, Soumaya !');
  }

  // moteur de défi
  function defi(id) {
    const D = DEFIS[id];
    const autres = Object.keys(LIEUX).filter((k) => k !== 'wagon' && !S.p[k]).length; if (id === 'final' && autres) { const c = shell('g4', '✨ Le wagon 13'); c.append(h('h3', null, 'La porte du wagon 13 est fermée…'), h('div', { class: 'say' }, `Il te manque ${autres} tampon(s) sur ton passeport. Visite les autres lieux de la gare !`), listeLieux()); return; }
    const card = shell(LIEUX[D.lieu][2], D.titre);
    let qi = 0;
    const draw = () => {
      const Q = D.q[S.niv][qi];
      card.replaceChildren();
      card.append(h('h3', null, D.titre), h('div', { class: 'say' }, '💬 ' + D.dit));
      if (D.texte) card.append(h('div', { class: 'txt' }, D.texte));
      card.append(h('div', { class: 'lv' }, NIV.map(([k, t]) => h('button', { class: 'btn sec' + (S.niv === k ? ' on' : ''), type: 'button', onclick: () => { S.niv = k; save(); qi = 0; draw(); } }, t)), h('button', { class: 'btn sec', type: 'button', onclick: () => dire((D.texte ? D.texte + ' ' : '') + Q.q) }, '🔊 Écouter')));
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
      if (D.piece) { const deja = S.p[D.lieu]; gagnePiece(D.lieu); card.append(h('div', { class: 'say' }, deja ? 'Tu avais déjà le tampon de ce lieu. Bravo pour l’entraînement !' : `Un nouveau tampon ! ${pieces()} / ${Object.keys(LIEUX).length}`)); }
      if (id === 'final') return finale();
      card.append(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { qi = 0; draw(); } }, '↺ Rejouer'), h('button', { class: 'btn sec', type: 'button', onclick: fermer }, 'Continuer l’exploration')));
    };
    draw();
  }
  function finale() {
    const c = shell('g4', '✨ Le voyage magique');
    S.c.tresor = 1; save(); yay(); setTimeout(yay, 500);
    c.append(h('h3', null, '🎉 Ton passeport européen est complet !'), h('div', { class: 'say' }, 'La porte du wagon 13 s’ouvre : le voyage magique à travers l’Europe commence ! Ton diplôme de grande voyageuse est rangé dans ton carnet.'), h('img', { src: A + 'g4.webp', alt: '', style: 'width:100%;border-radius:14px' }), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: carnet }, '📔 Ouvrir le carnet')));
    dire('Ton passeport européen est complet ! Le voyage magique commence !');
  }
  function listeLieux() { return h('div', { class: 'chips' }, Object.entries(LIEUX).map(([k, [ic, n]]) => h('span', { class: 'chip' + (S.p[k] ? ' sel' : '') }, (S.p[k] ? '✅ ' : ic + ' ') + n))); }

  function fiche(id) {
    const F = FICHES[id]; const c = shell(id === 'vapeur' || id === 'tgv' ? 'g1' : id === 'drapeaux' || id === 'langues' ? 'g3' : 'g0', '📖 Le sais-tu ?');
    c.append(h('h3', null, F[0]), h('div', { class: 'txt' }, F[1]), h('div', { class: 'q' }, '❓ ' + F[2]));
    const fb = h('div', { class: 'fb' });
    c.append(h('div', { class: 'chips' }, F[3].map((x) => h('button', { class: 'chip', type: 'button', onclick: (e) => { if (x === F[4]) { e.target.classList.add('sel'); fb.className = 'fb ok'; fb.textContent = '✅ Fiche ajoutée à ton guide de voyage !'; if (!S.f[id]) { S.f[id] = 1; S.comp.ev = (S.comp.ev || 0) + 1; save(); } yay(); } else { tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = '💡 Relis le texte.'; } } }, x))), fb, h('button', { class: 'btn sec', type: 'button', onclick: () => dire(F[1] + ' ' + F[2]) }, '🔊 Écouter'));
    dire(F[0] + '. ' + F[1]);
  }
  function objet(id) {
    const O = OBJETS[id]; const nouveau = !S.o[id]; S.o[id] = 1; save();
    const n = Object.keys(OBJETS).filter((k) => S.o[k]).length;
    const c = shell('g0', '🔍 Objet trouvé !');
    c.append(h('div', { style: 'font-size:64px;text-align:center' }, O[0]), h('h3', null, O[1]), h('div', { class: 'txt' }, '📖 ' + O[2]), h('div', { class: 'say' }, `Objets trouvés : ${n} / 8` + (n === 8 ? ' 🎉 Tu as tout trouvé !' : '')), h('button', { class: 'btn', type: 'button', onclick: fermer }, 'Continuer'));
    if (nouveau) yay(); dire(O[1] + '. ' + O[2]);
  }

  // ---------- créer ----------
  function postale() {
    const c = shell('g3', '✍️ Ma carte postale d’Europe');
    const villes = ['Paris', 'Amsterdam', 'Berlin', 'Rome', 'Madrid', 'Vienne', 'Lisbonne', 'Prague'];
    const ville = h('select', { 'aria-label': 'Ville' }, villes.map((v) => h('option', null, v))); ville.value = (S.c.postale && S.c.postale.v) || 'Paris'; ville.style.cssText = 'font-size:18px;padding:6px;border-radius:10px';
    const ta = h('textarea', { 'aria-label': 'Ton texte' }); ta.value = (S.c.postale && S.c.postale.t) || '';
    const cnt = h('span', { class: 'hint' }); const maj = () => { const n = (ta.value.match(/\S+/g) || []).length; cnt.textContent = n + ' mots' + (n >= 35 ? ' ✅' : ' (vise au moins 35 mots)'); }; ta.oninput = maj; maj();
    const aides = ['Chère Hajar, me voici à …', 'Hier, nous avons visité …', 'Le temps est …', 'J’ai goûté …', 'Demain, nous irons …', 'Gros bisous, Soumaya'];
    c.append(h('h3', null, 'Écris une carte postale à Hajar'), h('div', { class: 'row' }, h('b', null, 'Je suis à : '), ville),
      h('div', { class: 'q' }, 'Aides (touche pour ajouter) :'), h('div', { class: 'chips' }, aides.map((d) => h('button', { class: 'chip', type: 'button', onclick: () => { ta.value += (ta.value && !/\s$/.test(ta.value) ? '\n' : '') + d.replace(' …', ' ').replace('…', ''); ta.focus(); maj(); } }, d))), ta, cnt,
      h('div', { class: 'corr' }, '🔎 Relis-toi : ☐ une formule pour commencer et pour finir ☐ le lieu et la météo ☐ une activité au passé composé ☐ un projet au futur ☐ des majuscules et des points'),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.c.postale = { v: ville.value, t: ta.value }; if ((ta.value.match(/\S+/g) || []).length >= 35) S.comp.ec = (S.comp.ec || 0) + 1; save(); yay(); cnt.textContent = '💾 Carte postale rangée dans ton carnet !'; } }, '💾 Enregistrer'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(ta.value || 'Ta carte est vide.') }, '🔊 Relire')));
  }
  function drapeau() {
    const c = shell('g0', '🏳️ Mon drapeau symétrique');
    const C = 8, R = 5; const g = (S.c.drapeau && S.c.drapeau.length === C * R) ? S.c.drapeau.slice() : Array(C * R).fill('#ffffff');
    let col = '#1f4fbf', axe = S.niv === 'n1' ? 'v' : S.niv === 'n2' ? 'vh' : 'vhd';
    const grid = h('div', { style: `display:grid;grid-template-columns:repeat(${C},1fr);gap:2px;width:min(420px,100%,80vh);aspect-ratio:${C}/${R};margin:8px auto;background:#333;padding:2px;border-radius:6px` });
    const draw = () => { grid.replaceChildren(...g.map((v, i) => h('div', { style: `background:${v};cursor:pointer`, onclick: () => paint(i) }))); };
    const paint = (i) => { const x = i % C, y = Math.floor(i / C); const pts = [[x, y], [C - 1 - x, y]]; if (axe.includes('h')) pts.push([x, R - 1 - y], [C - 1 - x, R - 1 - y]); pts.forEach(([a, b]) => { g[b * C + a] = col; }); tone(600, 0.06); draw(); };
    const pal = h('div', { class: 'pal' }, ['#1f4fbf', '#ffd23f', '#e63946', '#2a9d4b', '#111111', '#ffffff', '#9b5de5', '#ff8fab'].map((v) => { const b = h('button', { type: 'button', class: v === col ? 'sel' : '', style: `background:${v};width:40px;height:34px` }); b.onclick = () => { col = v; pal.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b)); }; return b; }));
    const ax = h('div', { class: 'lv' }, [['v', '1 axe vertical (P4)'], ['vh', '2 axes (P4 avancé)']].map(([k, t]) => { const b = h('button', { class: 'btn sec' + (axe.startsWith(k) && (k === 'vh') === axe.includes('h') ? ' on' : ''), type: 'button' }, t); b.onclick = () => { axe = k; ax.querySelectorAll('.btn').forEach((x) => x.classList.toggle('on', x === b)); }; return b; }));
    c.append(h('h3', null, 'Invente le drapeau de ton pays imaginaire'), h('div', { class: 'say' }, 'Colorie une case : sa symétrique se colorie toute seule ! Observe les axes de symétrie.'), ax, pal, grid,
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.c.drapeau = g.slice(); S.comp.es = (S.comp.es || 0) + 1; save(); yay(); } }, '💾 Enregistrer'), h('button', { class: 'btn sec', type: 'button', onclick: () => { g.fill('#ffffff'); draw(); } }, '🗑️ Tout effacer')));
    draw();
  }
  function trajet() {
    const c = shell('g2', '🧭 Mon voyage en train');
    const ETAPES = [['Bruxelles → Paris', 82, 39], ['Bruxelles → Amsterdam', 110, 29], ['Bruxelles → Cologne', 108, 34], ['Paris → Lyon', 120, 45], ['Amsterdam → Berlin', 380, 59], ['Cologne → Berlin', 260, 49]];
    const ch = (S.c.trajet && S.c.trajet.slice()) || [];
    const box = h('div'); const BUD = 150;
    const draw = () => {
      const min = ch.reduce((s, i) => s + ETAPES[i][1], 0), eur = ch.reduce((s, i) => s + ETAPES[i][2], 0);
      box.replaceChildren(h('div', { class: 'opt' }, ETAPES.map(([n, m, e], i) => { const on = ch.includes(i); return h('button', { type: 'button', class: on ? 'sel' : '', onclick: () => { if (on) ch.splice(ch.indexOf(i), 1); else ch.push(i); draw(); } }, `${n} · ${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} · ${e} €`); })),
        h('div', { class: 'say' }, `Mon voyage : ${ch.map((i) => ETAPES[i][0]).join(' · ') || '—'}`), h('div', { class: 'q' }, `⏱️ Temps de train : ${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} · 💶 Prix : ${eur} € / budget ${BUD} € ` + (eur > BUD ? `❌ trop cher de ${eur - BUD} €` : `✅ il reste ${BUD - eur} €`)),
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { if (!ch.length) return; if (eur > BUD) { tone(220, 0.25); dire('Attention, ton voyage dépasse le budget !'); return; } S.c.trajet = ch.slice(); S.comp.gr = (S.comp.gr || 0) + 1; save(); yay(); dire('Ton voyage est prêt. Bon voyage !'); } }, '🎫 Réserver mon voyage')));
    };
    c.append(h('h3', null, 'Compose ton voyage avec 150 €'), h('div', { class: 'say' }, 'Choisis des trajets. Calcule le temps total et vérifie le budget !'), box); draw();
  }
  function carnet() {
    const c = shell('g0', '📔 Mon carnet de voyage');
    const nO = Object.keys(OBJETS).filter((x) => S.o[x]).length, nF = Object.keys(FICHES).filter((x) => S.f[x]).length;
    c.append(h('h3', null, 'Tampons du passeport : ' + pieces() + ' / ' + Object.keys(LIEUX).length), listeLieux(),
      h('div', { class: 'q' }, `🔍 Objets trouvés : ${nO} / 8 · 📖 Fiches du guide de voyage : ${nF} / ${Object.keys(FICHES).length}`),
      h('h3', null, 'Tableau des compétences'), h('table', null, h('tr', null, h('th', null, 'Compétence'), h('th', null, 'Réussites')), Object.entries(COMP).map(([k, t]) => h('tr', null, h('td', null, t), h('td', null, '⭐'.repeat(Math.min(5, S.comp[k] || 0)) || '—')))),
      h('h3', null, 'Mes créations'), h('div', { class: 'q' }, (S.c.postale ? '✉️ Carte postale de ' + S.c.postale.v + ' · ' : '') + (S.c.drapeau ? '🏳️ Drapeau · ' : '') + (S.c.trajet ? '🧭 Voyage réservé · ' : '') + (S.c.tresor ? '🎓 Diplôme de grande voyageuse' : '') || 'Pas encore de création !'));
  }

  window.__gr = (p) => {
    const id = String(p || '').replace(/^gr-/, '');
    if (DEFIS[id]) return defi(id);
    if (id.startsWith('fiche-')) return fiche(id.slice(6));
    if (id.startsWith('obj-')) return objet(id.slice(4));
    if (id === 'postale') return postale(); if (id === 'drapeau') return drapeau(); if (id === 'trajet') return trajet(); if (id === 'carnet') return carnet();
  };
})();
