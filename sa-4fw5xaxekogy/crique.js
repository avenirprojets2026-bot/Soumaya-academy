// La Crique des Sirènes — monde complet (6 lieux) : explorer, découvrir, imaginer, créer + chasse au trésor.
// Ouvert par window.__cq('cq-…') depuis les hotspots des scènes « crique » et « cq_* » d'app.js.
(() => {
  const A = 'assets/crique/';
  const KEY = 'crique-soumaya';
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
  const LIEUX = { plage: ['🏖️', 'La crique', 'c2'], phare: ['🗼', 'Le phare', 'c3'], grotte: ['💎', 'La grotte aux cristaux', 'c4'], epave: ['⚓', 'L’épave du Nautilette', 'c5'], lagon: ['🐠', 'Le lagon', 'c6'], atelier: ['🐚', 'L’atelier des coquillages', 'c7'] };
  const COMP = { gr: 'Grandeurs : longueurs, durées, monnaie', nu: 'Numération et opérations', es: 'Espace : quadrillage, orientation, symétrie', li: 'Lire : comprendre et déduire', ec: 'Écrire : récit au passé', ev: 'Éveil : le vivant, l’environnement' };

  // ---------- les défis (3 niveaux) ----------
  const DEFIS = {
    'plage-bouteille': { lieu: 'plage', piece: true, comp: 'gr', titre: '🍾 Le message de la bouteille', dit: 'Un message du capitaine ! Il parle de pas… on calcule ?', q: {
      n1: [{ q: '« Je suis parti du ponton, j’ai marché 30 pas vers le nord puis 20 pas vers l’est. » Combien de pas en tout ?', t: 'n', r: 50, ind: ['Additionne les deux trajets.'], c: '30 + 20 = 50 pas.' }, { q: 'Un pas du capitaine mesure 60 cm. Combien de centimètres pour 10 pas ?', t: 'n', r: 600, ind: ['10 fois 60.'], c: '10 × 60 cm = 600 cm (soit 6 m).' }],
      n2: [{ q: 'Il a marché 50 pas. Un pas mesure 60 cm. Quelle distance, en mètres ?', t: 'n', r: 30, ind: ['50 × 60 cm = ? cm', '100 cm = 1 m.'], c: '50 × 60 = 3 000 cm = 30 m.' }, { q: 'Il revient au ponton en ligne droite. Ce chemin est-il « plus long » ou « plus court » que 50 pas ?', t: 'c', ch: ['plus long', 'plus court', 'pareil'], r: 'plus court', ind: ['Dessine le trajet en « L » puis la diagonale.'], c: 'Plus court : la ligne droite est le chemin le plus court entre deux points (environ 36 pas).' }],
      n3: [{ q: 'Soumaya a des pas de 45 cm. Combien de pas lui faut-il pour parcourir les mêmes 30 m ? (arrondis au pas supérieur)', t: 'n', r: 67, ind: ['30 m = 3 000 cm.', '3 000 ÷ 45 ≈ 66,7.'], c: '3 000 ÷ 45 ≈ 66,7 → 67 pas.' }, { q: 'Elle marche 1 pas par seconde. Combien de temps met-elle, en minutes et secondes ? (ex. 1min10)', t: 't', r: ['1min7', '1min07', '1 min 7', '1min 7s', '1min7s', '67s', '67'], ind: ['67 secondes = 60 s + ? s'], c: '67 s = 1 min 7 s.' }] } },
    'plage-flaques': { lieu: 'plage', comp: 'ev', titre: '🦀 Les flaques : classer le vivant', dit: 'Regarde dans la flaque ! Qui a un squelette à l’intérieur ?', q: {
      n1: [{ q: 'Touche les VERTÉBRÉS (animaux avec une colonne vertébrale).', t: 'm', ch: ['crabe', 'poisson', 'étoile de mer', 'mouette', 'moule'], r: ['poisson', 'mouette'], ind: ['Le crabe a une carapace, pas d’os.'], c: 'Vertébrés : le poisson et la mouette. Crabe, étoile de mer et moule sont des invertébrés.' }],
      n2: [{ q: 'Touche les animaux qui respirent dans l’EAU grâce à des branchies.', t: 'm', ch: ['crabe', 'poisson', 'mouette', 'phoque', 'moule'], r: ['crabe', 'poisson', 'moule'], ind: ['Le phoque remonte respirer à la surface.'], c: 'Crabe, poisson et moule ont des branchies. Le phoque et la mouette ont des poumons.' }],
      n3: [{ q: 'Pourquoi faut-il remettre le crabe exactement où on l’a trouvé ? Choisis la meilleure raison.', t: 'c', ch: ['pour qu’il ne s’ennuie pas', 'c’est son abri et son milieu de vie', 'parce que c’est la règle'], r: 'c’est son abri et son milieu de vie', ind: ['Pense à l’humidité, à la nourriture, aux prédateurs.'], c: 'Son abri sous la pierre le protège du soleil et des prédateurs : c’est son milieu de vie.' }] } },
    'phare-carte': { lieu: 'phare', piece: true, comp: 'es', titre: '🗺️ La carte marine', dit: 'Sur cette carte, chaque carreau vaut 100 mètres.', q: {
      n1: [{ q: 'L’épave est à 4 carreaux du phare. 1 carreau = 100 m. À quelle distance est-elle (en m) ?', t: 'n', r: 400, ind: ['4 × 100.'], c: '4 × 100 m = 400 m.' }, { q: 'Le bateau est dans la colonne D, ligne 3. Écris sa case.', t: 't', r: ['d3', 'd 3'], ind: ['La lettre, puis le chiffre.'], c: 'D3.' }],
      n2: [{ q: 'Le bateau part de B2, va 3 carreaux à l’est puis 2 carreaux vers le bas (sud). Sur quelle case arrive-t-il ?', t: 't', r: ['e4', 'e 4'], ind: ['B → C → D → E.', 'Ligne 2 → 3 → 4.'], c: 'E4.' }, { q: 'Quelle distance a-t-il parcourue (en m) ?', t: 'n', r: 500, ind: ['3 + 2 carreaux.'], c: '5 carreaux × 100 m = 500 m.' }],
      n3: [{ q: 'Sur une autre carte, 2 cm représentent 500 m. Le lagon est à 7 cm du phare. Quelle est la distance réelle (en m) ?', t: 'n', r: 1750, ind: ['1 cm = 250 m.', '7 × 250.'], c: '2 cm → 500 m donc 1 cm → 250 m ; 7 × 250 = 1 750 m.' }] } },
    'phare-lanterne': { lieu: 'phare', comp: 'nu', titre: '💡 Les éclats du phare', dit: 'Le phare fait un éclat toutes les 6 secondes…', q: {
      n1: [{ q: 'Un éclat toutes les 6 secondes. Combien d’éclats en 1 minute ?', t: 'n', r: 10, ind: ['1 minute = 60 secondes.'], c: '60 ÷ 6 = 10 éclats.' }],
      n2: [{ q: 'Combien d’éclats en 2 minutes et demie ?', t: 'n', r: 25, ind: ['2 min 30 = 150 s.'], c: '150 ÷ 6 = 25 éclats.' }],
      n3: [{ q: 'Combien d’éclats en un quart d’heure ? Et si le phare tourne de 8 h du soir à 7 h du matin, combien d’heures fonctionne-t-il ? Réponds au nombre d’éclats en un quart d’heure.', t: 'n', r: 150, ind: ['15 min = 900 s.'], c: '900 ÷ 6 = 150 éclats. (Et de 20 h à 7 h : 11 heures.)' }] } },
    'grotte-maree': { lieu: 'grotte', piece: true, comp: 'gr', titre: '🌊 Le tableau des marées', dit: 'La mer monte dans la grotte ! Il faut calculer le temps qu’il nous reste !', q: {
      n1: [{ q: 'Marée basse à 13 h 40. La grotte est sûre pendant 1 h 30 après. Jusqu’à quelle heure ? (ex. 15h10)', t: 'h', r: 910, ind: ['13 h 40 + 1 h = 14 h 40.', 'Encore 30 min.'], c: '13 h 40 + 1 h 30 = 15 h 10.' }],
      n2: [{ q: 'La mer monte de 18 cm toutes les 10 minutes. L’entrée est noyée à 90 cm. Combien de minutes a Soumaya ?', t: 'n', r: 50, ind: ['Combien de fois 18 dans 90 ?', '5 fois 10 minutes.'], c: '90 ÷ 18 = 5 ; 5 × 10 min = 50 minutes.' }],
      n3: [{ q: 'Entre la marée basse (13 h 40) et la marée haute, il y a 6 h 12 min. À quelle heure est la marée haute ? (ex. 19h00)', t: 'h', r: 1192, ind: ['13 h 40 + 6 h = 19 h 40.', 'Encore 12 minutes.'], c: '13 h 40 + 6 h 12 = 19 h 52.' }, { q: 'Combien de minutes cela fait-il, 6 h 12 min ?', t: 'n', r: 372, ind: ['6 × 60 + 12.'], c: '6 × 60 + 12 = 372 minutes.' }] } },
    'grotte-mur': { lieu: 'grotte', comp: 'nu', titre: '🐚 Le mur gravé', dit: 'Les symboles suivent une règle… la porte s’ouvre avec le nombre suivant !', q: {
      n1: [{ q: 'Suite gravée : 5 – 10 – 15 – 20 – … Quel est le nombre suivant ?', t: 'n', r: 25, ind: ['On ajoute toujours la même chose.'], c: '+5 à chaque fois : 25.' }],
      n2: [{ q: 'Suite gravée : 3 – 6 – 12 – 24 – … Quel est le nombre suivant ?', t: 'n', r: 48, ind: ['On ne fait pas +3 à chaque fois…', 'On double.'], c: 'On double : 24 × 2 = 48.' }],
      n3: [{ q: 'Suite gravée : 1 – 3 – 6 – 10 – 15 – … Quel est le nombre suivant ? Explique la règle dans ta tête.', t: 'n', r: 21, ind: ['Regarde les écarts : +2, +3, +4…'], c: 'Les écarts augmentent de 1 : +2, +3, +4, +5, puis +6 → 21.' }] } },
    'epave-coffre': { lieu: 'epave', piece: true, comp: 'nu', titre: '🔐 Le coffre du capitaine', dit: 'Le coffre a un code à trois chiffres. Les indices sont dans le journal !', q: {
      n1: [{ q: 'Mon chiffre des centaines est 3, celui des dizaines est le double de 3, celui des unités est 5. Quel est le code ?', t: 'n', r: 365, ind: ['Centaines 3, dizaines 6…'], c: '365.' }],
      n2: [{ q: 'Nombre de 3 chiffres entre 700 et 800, multiple de 10, dont la somme des chiffres vaut 18. Quel est le code ?', t: 'n', r: 790, ind: ['Il commence par 7 et finit par 0.', '7 + ? + 0 = 18.'], c: '7 ? 0 avec 7 + ? = 18 → 9 : le code est 790.' }],
      n3: [{ q: 'Le code est le plus petit nombre de 3 chiffres divisible à la fois par 6 et par 15. Quel est-il ?', t: 'n', r: 120, ind: ['Divisible par 6 et 15 → multiple de 30.', '30, 60, 90, 120…'], c: 'Les multiples communs de 6 et 15 sont les multiples de 30 ; le premier à 3 chiffres est 120.' }] } },
    'epave-journal': { lieu: 'epave', comp: 'li', titre: '📔 Le journal du capitaine', dit: 'Lis bien la page du journal : elle cache des indices.', texte: '« 12 mai. La tempête a cassé notre grand mât. Le cuisinier, qui avait le mal de mer depuis trois jours, a enfin retrouvé l’appétit. Nous avons jeté l’ancre dans une crique abritée, au pied d’un phare blanc. Demain, à marée basse, je cacherai le coffre là où personne n’ira le chercher : au milieu des cristaux qui chantent. »', q: {
      n1: [{ q: 'Qu’est-ce que la tempête a cassé ?', t: 'c', ch: ['le gouvernail', 'le grand mât', 'le phare'], r: 'le grand mât', ind: ['Relis la deuxième phrase.'], c: 'Le grand mât.' }, { q: 'Où le bateau a-t-il jeté l’ancre ?', t: 'c', ch: ['en pleine mer', 'dans une crique abritée', 'dans un port'], r: 'dans une crique abritée', ind: ['Cherche « ancre ».'], c: 'Dans une crique abritée, au pied d’un phare blanc.' }],
      n2: [{ q: 'Où le capitaine va-t-il cacher le coffre ? (un lieu de la Crique)', t: 'c', ch: ['le phare', 'la grotte aux cristaux', 'le lagon'], r: 'la grotte aux cristaux', ind: ['« Les cristaux qui chantent »…'], c: 'Dans la grotte aux cristaux : « au milieu des cristaux qui chantent ».' }, { q: 'Pourquoi le cuisinier mangeait-il peu ?', t: 'c', ch: ['il n’aimait pas la cuisine', 'il avait le mal de mer', 'il n’y avait plus de nourriture'], r: 'il avait le mal de mer', ind: ['Relis la phrase sur le cuisinier.'], c: 'Il avait le mal de mer depuis trois jours.' }],
      n3: [{ q: 'Pourquoi le capitaine attend-il la marée basse pour cacher le coffre ?', t: 'c', ch: ['parce qu’il fait plus clair', 'parce que la grotte n’est accessible qu’à marée basse', 'parce qu’il est fatigué'], r: 'parce que la grotte n’est accessible qu’à marée basse', ind: ['Souviens-toi de ce qui arrive à la grotte quand la mer monte.'], c: 'À marée haute, l’entrée de la grotte est noyée : on ne peut y entrer qu’à marée basse.' }, { q: 'Le 12 mai était un mardi. Quel jour sera le 20 mai ?', t: 'c', ch: ['mardi', 'mercredi', 'jeudi', 'lundi'], r: 'mercredi', ind: ['Le 19 mai est aussi un mardi (12 + 7).'], c: '12 + 7 = 19 : mardi ; le 20 mai est donc un mercredi.' }] } },
    'lagon-chaine': { lieu: 'lagon', piece: true, comp: 'ev', titre: '🪸 La chaîne alimentaire du récif', dit: 'La sirène : « Prouve-moi que tu comprends l’océan. »', q: {
      n1: [{ q: 'Remets dans l’ordre « est mangé par » : touche du premier au dernier.', t: 'o', ch: ['requin', 'plancton', 'petit poisson', 'thon'], r: ['plancton', 'petit poisson', 'thon', 'requin'], ind: ['Le plus petit est mangé en premier.'], c: 'plancton → petit poisson → thon → requin.' }],
      n2: [{ q: 'Si les thons disparaissent, que se passe-t-il d’abord pour les petits poissons ?', t: 'c', ch: ['ils disparaissent aussi', 'ils deviennent plus nombreux', 'rien ne change'], r: 'ils deviennent plus nombreux', ind: ['Qui mangeait les petits poissons ?'], c: 'Ils deviennent plus nombreux (plus de prédateur), puis ils risquent de manger tout le plancton.' }],
      n3: [{ q: 'Un sac plastique ressemble à une méduse. Touche TOUTES les conséquences possibles.', t: 'm', ch: ['la tortue l’avale', 'la tortue s’étouffe ou s’intoxique', 'il y a plus de méduses', 'la mer devient plus chaude'], r: ['la tortue l’avale', 'la tortue s’étouffe ou s’intoxique', 'il y a plus de méduses'], ind: ['Les tortues mangent des méduses.'], c: 'La tortue confond le sac et une méduse, l’avale et s’étouffe ; moins de tortues, donc plus de méduses : toute la chaîne est déséquilibrée.' }] } },
    'atelier-bateau': { lieu: 'atelier', piece: true, comp: 'gr', titre: '⛵ Le budget du bateau', dit: 'Pour construire mon bateau, j’ai 50 € !', q: {
      n1: [{ q: 'Coque 22 €, voile 15 €, rame 6 €. Combien dépenses-tu ?', t: 'n', r: 43, ind: ['22 + 15 + 6.'], c: '22 + 15 + 6 = 43 €.' }, { q: 'Combien reste-t-il sur 50 € ?', t: 'n', r: 7, ind: ['50 − 43.'], c: '50 − 43 = 7 €.' }],
      n2: [{ q: 'Coque à 22 € ou 28 €, voile à 15 € ou 19 €, et une lanterne à 8 €, sans dépasser 50 €. Combien de combinaisons sont possibles ?', t: 'n', r: 2, ind: ['Teste les 4 possibilités.', '28 + 15 + 8 = 51…'], c: '22+15+8 = 45 ✔ ; 22+19+8 = 49 ✔ ; 28+15+8 = 51 ✘ ; 28+19+8 = 55 ✘ → 2 combinaisons.' }],
      n3: [{ q: 'La voile à 19 € est en solde à −25 %. Combien coûte-t-elle maintenant ? (ex. 12,50)', t: 'n', r: 14.25, ind: ['25 % = un quart.', '19 ÷ 4 = 4,75.'], c: '19 − 4,75 = 14,25 €.' }, { q: 'Avec la coque à 28 € et la lanterne à 8 €, combien manque-t-il pour avoir les trois sur 50 € ? (en €)', t: 'n', r: 0.25, ind: ['28 + 14,25 + 8 = ?'], c: '28 + 14,25 + 8 = 50,25 € : il manque 0,25 €.' }] } },
    'final': { lieu: 'final', comp: 'nu', titre: '🏴‍☠️ Le coffre du Trésor des Marées', dit: 'La carte est complète ! Un dernier problème pour ouvrir le coffre…', q: {
      n1: [{ q: 'Dans le coffre : 4 sacs de 25 perles. Soumaya en offre 30 à Hajar. Combien lui en reste-t-il ?', t: 'n', r: 70, ind: ['4 × 25 = 100.'], c: '100 − 30 = 70 perles.' }],
      n2: [{ q: 'Il y a 144 perles. Soumaya en enfile 12 par collier. Elle garde 3 colliers et partage le reste entre 3 amies. Combien de colliers par amie ?', t: 'n', r: 3, ind: ['144 ÷ 12 = 12 colliers.', '12 − 3 = 9 ; 9 ÷ 3.'], c: '12 colliers ; 12 − 3 = 9 ; 9 ÷ 3 = 3 colliers chacune.' }],
      n3: [{ q: 'Le trésor pèse 3,6 kg. La couronne pèse 450 g et le livre 1,2 kg. Le reste, ce sont des pièces de 15 g. Combien de pièces y a-t-il ?', t: 'n', r: 130, ind: ['Tout en grammes : 3 600 − 450 − 1 200.', '1 950 ÷ 15.'], c: '3 600 − 450 − 1 200 = 1 950 g ; 1 950 ÷ 15 = 130 pièces.' }] } },
  };

  // ---------- fiches « Le sais-tu ? » (Livre de la Mer) ----------
  const FICHES = {
    'phare': ['💡 Comment fonctionne un phare ?', 'La lumière d’une lampe passe par une énorme lentille (lentille de Fresnel) qui la concentre en un faisceau visible à plus de 30 km. Chaque phare a son propre rythme d’éclats : les marins le reconnaissent la nuit, comme une signature.', 'Pourquoi chaque phare a-t-il un rythme différent ?', ['pour être plus joli', 'pour que les marins le reconnaissent', 'pour économiser l’électricité'], 'pour que les marins le reconnaissent'],
    'marees': ['🌊 Les marées', 'La Lune attire l’eau des océans. Deux fois par jour, la mer monte (marée haute) puis descend (marée basse). Entre les deux, il y a environ 6 heures.', 'Combien de marées hautes y a-t-il environ par jour ?', ['une', 'deux', 'quatre'], 'deux'],
    'corail': ['🪸 Le corail', 'Le corail n’est pas une plante ni un caillou : c’est un animal minuscule qui vit en colonie et construit un squelette de calcaire. Les récifs abritent un quart des espèces marines.', 'Le corail est…', ['une plante', 'un animal', 'une roche'], 'un animal'],
    'tortue': ['🐢 La tortue marine', 'Les tortues marines respirent de l’air avec des poumons : elles remontent à la surface. Elles reviennent pondre sur la plage où elles sont nées, parfois après 30 ans !', 'Comment respire la tortue marine ?', ['avec des branchies', 'avec des poumons', 'par la peau'], 'avec des poumons'],
    'cristaux': ['💎 Les cristaux', 'Un cristal se forme quand des minéraux dissous dans l’eau se rangent lentement en formes régulières. Le sel de mer, en séchant, forme aussi de petits cristaux en cubes !', 'Quelle forme ont les cristaux de sel ?', ['des boules', 'des cubes', 'des étoiles'], 'des cubes'],
    'boussole': ['🧭 La boussole', 'L’aiguille d’une boussole est un petit aimant. Elle s’oriente toujours vers le nord magnétique de la Terre. Avec elle, on retrouve le nord, même dans le brouillard.', 'Vers où l’aiguille d’une boussole indique-t-elle ?', ['le sud', 'le nord', 'le soleil'], 'le nord'],
  };
  // objets cachés de la crique
  const OBJETS = { ancre: ['⚓', 'Une ancre rouillée', 'Une ancre empêche le bateau de dériver en s’accrochant au fond.'], etoile: ['⭐', 'Une étoile de mer', 'L’étoile de mer peut faire repousser un bras perdu !'], coquille: ['🐚', 'Un coquillage spiralé', 'Il servait de maison à un escargot de mer.'], verre: ['🟢', 'Un verre de mer', 'Un morceau de verre poli par les vagues pendant des années.'], plume: ['🪶', 'Une plume de mouette', 'Les plumes protègent la mouette de l’eau grâce à une huile.'], algue: ['🌿', 'Une algue', 'Les algues produisent une grande partie de l’oxygène que nous respirons.'], corde: ['🪢', 'Un bout de corde', 'Les marins connaissent des dizaines de nœuds différents.'], crabe: ['🦀', 'Un petit crabe', 'Le crabe marche de côté grâce à ses pattes articulées.'] };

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
    const pc = h('span', { class: 'pc', title: 'Morceaux de carte' }, '🗺️ ', Object.keys(LIEUX).map((k) => h('i', { class: S.p[k] ? 'on' : '' }, '◆')));
    root.append(h('img', { class: 'bg', src: A + img + '.webp', alt: '' }), h('div', { class: 'top' }, h('b', null, titre), pc, h('button', { class: 'btn', type: 'button', onclick: fermer }, '✖ Fermer')));
    cur = h('div', { class: 'card' }); root.append(cur); document.body.append(root);
    return cur;
  }
  function gagnePiece(lieu) {
    if (!LIEUX[lieu] || S.p[lieu]) return;
    S.p[lieu] = 1; save(); yay();
    root.append(h('div', { class: 'fly' }, '🗺️'));
    root.querySelectorAll('.pc i').forEach((e, i) => e.classList.toggle('on', !!S.p[Object.keys(LIEUX)[i]]));
    const n = pieces();
    dire(n < 6 ? `Bravo ! Un morceau de la carte ! Il en reste ${6 - n}.` : 'Les six morceaux sont réunis ! Le trésor t’attend sur la plage.');
  }

  // moteur de défi
  function defi(id) {
    const D = DEFIS[id];
    if (id === 'final' && pieces() < 6) { const c = shell('c8', '🏴‍☠️ Le Trésor des Marées'); c.append(h('h3', null, 'Le coffre est fermé…'), h('div', { class: 'say' }, `Il te manque ${6 - pieces()} morceau(x) de carte. Explore les lieux de la Crique !`), listeLieux()); return; }
    const card = shell(id === 'final' ? 'c8' : LIEUX[D.lieu][2], D.titre);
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
      if (D.piece) { const deja = S.p[D.lieu]; gagnePiece(D.lieu); card.append(h('div', { class: 'say' }, deja ? 'Tu avais déjà le morceau de carte de ce lieu. Bravo pour l’entraînement !' : `Un nouveau morceau de carte ! ${pieces()} / 6`)); }
      if (id === 'final') return finale();
      card.append(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { qi = 0; draw(); } }, '↺ Rejouer'), h('button', { class: 'btn sec', type: 'button', onclick: fermer }, 'Continuer l’exploration')));
    };
    draw();
  }
  function finale() {
    const c = shell('c8', '👑 Le Trésor des Marées');
    S.c.tresor = 1; save(); yay(); setTimeout(yay, 500);
    c.append(h('h3', null, '👑 Le trésor est à toi !'), h('div', { class: 'say' }, 'La couronne de perles et le Livre de la Mer ! Toutes tes découvertes sont rangées dans le carnet.'), h('img', { src: A + 'c8.webp', alt: '', style: 'width:100%;border-radius:14px' }), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: carnet }, '📔 Ouvrir le carnet')));
    dire('Le trésor est à toi ! La couronne de perles et le Livre de la Mer !');
  }
  function listeLieux() { return h('div', { class: 'chips' }, Object.entries(LIEUX).map(([k, [ic, n]]) => h('span', { class: 'chip' + (S.p[k] ? ' sel' : '') }, (S.p[k] ? '✅ ' : ic + ' ') + n))); }

  function fiche(id) {
    const F = FICHES[id]; const c = shell(id === 'tortue' || id === 'corail' ? 'c6' : id === 'phare' || id === 'boussole' ? 'c3' : 'c4', '📖 Le sais-tu ?');
    c.append(h('h3', null, F[0]), h('div', { class: 'txt' }, F[1]), h('div', { class: 'q' }, '❓ ' + F[2]));
    const fb = h('div', { class: 'fb' });
    c.append(h('div', { class: 'chips' }, F[3].map((x) => h('button', { class: 'chip', type: 'button', onclick: (e) => { if (x === F[4]) { e.target.classList.add('sel'); fb.className = 'fb ok'; fb.textContent = '✅ Fiche ajoutée au Livre de la Mer !'; if (!S.f[id]) { S.f[id] = 1; S.comp.ev = (S.comp.ev || 0) + 1; save(); } yay(); } else { tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = '💡 Relis le texte.'; } } }, x))), fb, h('button', { class: 'btn sec', type: 'button', onclick: () => dire(F[1] + ' ' + F[2]) }, '🔊 Écouter'));
    dire(F[0] + '. ' + F[1]);
  }
  function objet(id) {
    const O = OBJETS[id]; const nouveau = !S.o[id]; S.o[id] = 1; save();
    const n = Object.keys(OBJETS).filter((k) => S.o[k]).length;
    const c = shell('c2', '🔍 Objet trouvé !');
    c.append(h('div', { style: 'font-size:64px;text-align:center' }, O[0]), h('h3', null, O[1]), h('div', { class: 'txt' }, '📖 ' + O[2]), h('div', { class: 'say' }, `Objets trouvés : ${n} / 8` + (n === 8 ? ' 🎉 Tu as tout trouvé !' : '')), h('button', { class: 'btn', type: 'button', onclick: fermer }, 'Continuer'));
    if (nouveau) yay(); dire(O[1] + '. ' + O[2]);
  }

  // ---------- créer ----------
  function journal() {
    const c = shell('c5', '✍️ La page manquante du journal');
    const debuts = ['Le lendemain matin, …', 'Soudain, un bruit étrange…', 'Le capitaine prit sa lanterne et…', 'Au fond de la grotte, il découvrit…', 'Pour finir, …'];
    const mots = ['tempête', 'lanterne', 'cristaux', 'marée', 'coffre', 'mouette', 'courageux', 'mystérieux'];
    const ta = h('textarea', { 'aria-label': 'Ton texte' }); ta.value = S.c.journal || '';
    const cnt = h('span', { class: 'hint' });
    const maj = () => { const n = (ta.value.match(/\S+/g) || []).length; cnt.textContent = n + ' mots' + (n >= 40 ? ' ✅' : ' (vise au moins 40 mots)'); };
    ta.oninput = maj; maj();
    c.append(h('h3', null, 'Écris la page du 13 mai'), h('div', { class: 'say' }, 'Que s’est-il passé le jour où le capitaine a caché le coffre ? Écris au passé (imparfait et passé simple).'),
      h('div', { class: 'q' }, 'Débuts de phrase (touche pour ajouter) :'), h('div', { class: 'chips' }, debuts.map((d) => h('button', { class: 'chip', type: 'button', onclick: () => { ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + d.replace('…', ''); ta.focus(); maj(); } }, d))),
      h('div', { class: 'q' }, 'Mots à utiliser : ' + mots.join(' · ')), ta, cnt,
      h('div', { class: 'corr' }, '🔎 Relis-toi : ☐ une majuscule au début de chaque phrase ☐ un point à la fin ☐ des verbes au passé ☐ au moins 3 mots de la liste ☐ un début, un problème, une fin'),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.c.journal = ta.value; if ((ta.value.match(/\S+/g) || []).length >= 40) S.comp.ec = (S.comp.ec || 0) + 1; save(); yay(); cnt.textContent = '💾 Enregistré dans ton carnet !'; } }, '💾 Enregistrer'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(ta.value || 'Ton texte est vide.') }, '🔊 Relire mon texte')));
  }
  function mandala() {
    const c = shell('c7', '🌀 Le mandala de coquillages');
    const W = Math.max(220, Math.min(420, innerWidth - 60, innerHeight * 0.45));
    const cv = h('canvas', { width: W, height: W }); const g = cv.getContext('2d');
    const items = S.c.mandala || []; let ico = '🐚', axes = S.niv === 'n1' ? 2 : S.niv === 'n2' ? 4 : 8;
    const draw = () => { g.clearRect(0, 0, W, W); g.strokeStyle = '#d2b48c'; g.lineWidth = 1; for (let k = 0; k < axes; k++) { const a = k * Math.PI / axes * 2 / 2; g.beginPath(); g.moveTo(W / 2 - Math.cos(a) * W / 2, W / 2 - Math.sin(a) * W / 2); g.lineTo(W / 2 + Math.cos(a) * W / 2, W / 2 + Math.sin(a) * W / 2); g.stroke(); }
      g.font = `${W / 13}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      items.forEach(([x, y, e, ax]) => { const dx = x - 0.5, dy = y - 0.5, r = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx); for (let k = 0; k < ax; k++) { const a = a0 + k * 2 * Math.PI / ax; g.fillText(e, W / 2 + Math.cos(a) * r * W, W / 2 + Math.sin(a) * r * W); if (ax > 2) { const m = -a0 + k * 2 * Math.PI / ax; g.fillText(e, W / 2 + Math.cos(m) * r * W, W / 2 + Math.sin(m) * r * W); } } }); };
    cv.onpointerdown = (e) => { const b = cv.getBoundingClientRect(); items.push([(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, ico, axes]); tone(660 + items.length * 10, 0.08); draw(); };
    const pal = h('div', { class: 'pal' }, ['🐚', '⭐', '🦪', '🪸', '💠', '🌸', '🟣', '🔵'].map((e) => { const b = h('button', { type: 'button', class: e === ico ? 'sel' : '' }, e); b.onclick = () => { ico = e; pal.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b)); }; return b; }));
    const ax = h('div', { class: 'lv' }, [[2, '1 axe (P4)'], [4, '2 axes (P4 avancé)'], [8, '4 axes (Pré-P5)']].map(([n, t]) => { const b = h('button', { class: 'btn sec' + (n === axes ? ' on' : ''), type: 'button' }, t); b.onclick = () => { axes = n; ax.querySelectorAll('.btn').forEach((x) => x.classList.toggle('on', x === b)); draw(); }; return b; }));
    c.append(h('h3', null, 'Pose un coquillage : le jeu dessine ses symétriques !'), h('div', { class: 'say' }, 'Observe : chaque coquillage a son « reflet » de l’autre côté de chaque axe de symétrie.'), ax, pal, h('div', { style: 'text-align:center' }, cv),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.c.mandala = items; S.comp.es = (S.comp.es || 0) + 1; save(); yay(); } }, '💾 Enregistrer'), h('button', { class: 'btn sec', type: 'button', onclick: () => { items.pop(); draw(); } }, '↶ Annuler'), h('button', { class: 'btn sec', type: 'button', onclick: () => { items.length = 0; draw(); } }, '🗑️ Tout effacer')));
    draw();
  }
  function bateau() {
    const c = shell('c7', '⛵ Mon bateau');
    const CAT = { coque: [['Barque', 18, '🛶'], ['Voilier', 28, '⛵'], ['Navire', 35, '🚢']], voile: [['Blanche', 6, '⬜'], ['Rose étoilée', 11, '🌸'], ['Arc-en-ciel', 15, '🌈']], equip: [['Lanterne', 8, '🏮'], ['Longue-vue', 9, '🔭'], ['Drapeau', 4, '🚩']] };
    const ch = S.c.bateau || { coque: null, voile: null, equip: [], nom: '' };
    const box = h('div');
    const draw = () => {
      const tot = (ch.coque != null ? CAT.coque[ch.coque][1] : 0) + (ch.voile != null ? CAT.voile[ch.voile][1] : 0) + ch.equip.reduce((s, i) => s + CAT.equip[i][1], 0);
      box.replaceChildren(
        h('div', { class: 'boat' }, (ch.coque != null ? CAT.coque[ch.coque][2] : '❔') + ' ' + (ch.voile != null ? CAT.voile[ch.voile][2] : '') + ch.equip.map((i) => CAT.equip[i][2]).join('')),
        ...Object.entries({ coque: 'La coque', voile: 'La voile', equip: 'L’équipement (plusieurs possibles)' }).map(([k, t]) => h('div', null, h('div', { class: 'q' }, t), h('div', { class: 'opt' }, CAT[k].map(([n, p, e], i) => { const on = k === 'equip' ? ch.equip.includes(i) : ch[k] === i; return h('button', { type: 'button', class: on ? 'sel' : '', onclick: () => { if (k === 'equip') { ch.equip = on ? ch.equip.filter((x) => x !== i) : [...ch.equip, i]; } else ch[k] = i; draw(); } }, `${e} ${n} · ${p} €`); })))),
        h('div', { class: 'say' }, `Total : ${tot} € · Budget : 50 € · ` + (tot > 50 ? `❌ Tu dépasses de ${tot - 50} €` : `✅ Il te reste ${50 - tot} €`)),
        h('div', { class: 'row' }, h('input', { type: 'text', placeholder: 'Nom du bateau', value: ch.nom, oninput: (e) => { ch.nom = e.target.value; } }),
          h('button', { class: 'btn', type: 'button', onclick: () => { if (tot > 50) { tone(220, 0.25); dire('Attention, tu dépasses le budget !'); return; } if (ch.coque == null || ch.voile == null) { dire('Choisis une coque et une voile.'); return; } S.c.bateau = ch; S.comp.gr = (S.comp.gr || 0) + 1; save(); yay(); dire('Ton bateau ' + (ch.nom || '') + ' est prêt à prendre la mer !'); } }, '⚓ Mettre à l’eau')));
    };
    c.append(h('h3', null, 'Construis ton bateau avec 50 €'), box); draw();
  }
  function code() {
    const c = shell('c7', '✉️ Le message codé pour Hajar');
    let k = S.niv === 'n1' ? 1 : S.niv === 'n2' ? 3 : 5;
    const enc = (t, d) => t.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[A-Z]/g, (L) => String.fromCharCode((L.charCodeAt(0) - 65 + d + 26) % 26 + 65));
    const inp = h('textarea', { style: 'min-height:70px', placeholder: 'Écris ton message secret…' }); inp.value = S.c.code || '';
    const out = h('div', { class: 'txt', style: 'font-family:monospace;font-size:20px;letter-spacing:2px' });
    const lab = h('b'); const maj = () => { out.textContent = enc(inp.value, k) || '…'; lab.textContent = `Décalage : ${k} (A → ${String.fromCharCode(65 + k)})`; };
    inp.oninput = maj;
    c.append(h('h3', null, 'Invente un message secret'), h('div', { class: 'say' }, 'Chaque lettre avance dans l’alphabet. Hajar pourra le décoder en reculant du même nombre !'), inp,
      h('div', { class: 'row' }, h('button', { class: 'btn sec', type: 'button', onclick: () => { k = (k + 25) % 26 || 25; maj(); } }, '−'), lab, h('button', { class: 'btn sec', type: 'button', onclick: () => { k = k % 25 + 1; maj(); } }, '+')), out,
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.c.code = inp.value; S.comp.li = (S.comp.li || 0) + 1; save(); yay(); try { navigator.clipboard.writeText(out.textContent + `  (décalage ${k})`); } catch (e) { /* */ } } }, '📋 Copier le message codé')));
    maj();
  }
  function carnet() {
    const c = shell('c1', '📔 Mon carnet d’exploration');
    const nO = Object.keys(OBJETS).filter((x) => S.o[x]).length, nF = Object.keys(FICHES).filter((x) => S.f[x]).length;
    c.append(h('h3', null, 'Morceaux de carte : ' + pieces() + ' / 6'), listeLieux(),
      h('div', { class: 'q' }, `🔍 Objets trouvés : ${nO} / 8 · 📖 Fiches du Livre de la Mer : ${nF} / ${Object.keys(FICHES).length}`),
      h('h3', null, 'Tableau des compétences'), h('table', null, h('tr', null, h('th', null, 'Compétence'), h('th', null, 'Réussites')), Object.entries(COMP).map(([k, t]) => h('tr', null, h('td', null, t), h('td', null, '⭐'.repeat(Math.min(5, S.comp[k] || 0)) || '—')))),
      h('h3', null, 'Mes créations'), h('div', { class: 'q' }, (S.c.journal ? '✍️ Page du journal · ' : '') + (S.c.mandala ? '🌀 Mandala · ' : '') + (S.c.bateau ? '⛵ Bateau « ' + (S.c.bateau.nom || 'sans nom') + ' » · ' : '') + (S.c.code ? '✉️ Message codé · ' : '') + (S.c.tresor ? '👑 Couronne de perles' : '') || 'Pas encore de création : va à l’atelier !'));
  }

  window.__cq = (p) => {
    const id = String(p || '').replace(/^cq-/, '');
    if (DEFIS[id]) return defi(id);
    if (id.startsWith('fiche-')) return fiche(id.slice(6));
    if (id.startsWith('obj-')) return objet(id.slice(4));
    if (id === 'journal') return journal(); if (id === 'mandala') return mandala(); if (id === 'bateau') return bateau(); if (id === 'code') return code(); if (id === 'carnet') return carnet();
    if (id === 'tresor') return defi('final');
  };
})();
