/* aide.js : la même aide dans tous les questionnaires de Hajar (niveau P2 ; même fonctionnement que chez Soumaya).
   - 🔊 Écouter et 💡 Indice (indices progressifs) près de chaque question ;
   - 1re erreur : un indice et un deuxième essai ; 2e erreur : la correction du jeu s'affiche.
   Une bonne réponse est repérée par data-k="0", data-ok="1" ou un data-testid « …-ok ».
   Le mode examen (sans data-k) n'est pas modifié. */
(() => {
  'use strict';
  if (window.__aide) return;

  const CHOIX = 'button.choice, button.lx-ans, button.ho-mcard, button.jb-card.mini, button.hm-opt, button[data-testid$="-ok"], button[data-testid$="-ko"]';
  const CHAMPS = 'input[data-testid="answer-input"], input[data-a], .m2-disp[data-a]';
  const QUESTIONS = '[data-testid="prompt"], .prompt, .tb-q, .rb-q, .lb-q, .oc-reco, h3, p, b';

  /* ---------- indices de méthode (niveau P2) ---------- */
  // Chaque règle : [expression à trouver dans la question, indice]. La première qui convient est utilisée.
  const MATHS = [
    [/(minutes|secondes) .*(dans|compte)? ?une (minute|demi-heure|heure)|une (demi-)?heure,? c’est/i, 'Imagine la grande aiguille qui fait le tour de l’horloge : compte de 5 en 5.'],
    [/combien .*(jours|mois).*(semaine|ann[ée]e)|semaine compte/i, 'Récite-les dans l’ordre en comptant sur tes doigts.'],
    [/combien de (moiti[ée]s|quarts)|(quarts|moiti[ée]s) d’une/i, 'Dessine l’objet, coupe-le en parts égales, puis compte les parts.'],
    [/moiti[ée] (de )?\d|\d.*moiti[ée]/i, 'Partage en deux tas pareils : un pour toi, un pour moi. Combien dans un tas ?'],
    [/1 m[èe]tre, c’est combien|centim[èe]tres.*dans/i, 'Pense à la grande règle du tableau. C’est 10 fois 10 centimètres.'],
    [/en lettres|en chiffres/i, 'Dis le nombre à voix haute, morceau par morceau : d’abord les dizaines, puis les unités.'],
    [/comment [ée]crit-on .* heures? »/i, 'Dans l’heure, la lettre « h » remplace le mot « heures ».'],
    [/le plus grand nombre|le plus petit nombre|plus (long|court).*\d|gagne|le (plus|moins) de|y a-t-il le (plus|moins)/i, 'Compare les nombres : regarde d’abord les dizaines. Si elles sont pareilles, regarde les unités.'],
    [/graphique|tableau|diagramme|sondage|b[âa]tons|\bvotes?\b|pr[ée]f[èe]r/i, 'Suis la ligne ou la colonne avec ton doigt, puis lis le nombre.'],
    [/impossible|certain|possible|hasard/i, 'Demande-toi : est-ce que cela arrive toujours, parfois ou jamais ?'],
    [/quelle heure est-il|horloge|aiguille|et demie/i, 'La petite aiguille montre l’heure. Grande aiguille sur 12 : heure juste. Grande aiguille sur 6 : et demie.'],
    [/dure|finit|se termine|commence|quelle heure|combien de temps|\d ?h\b/i, 'Avance heure par heure sur une horloge, en comptant sur tes doigts.'],
    [/minutes?|secondes?|\bheures?\b/i, '1 heure = 60 minutes. 1 minute = 60 secondes. Une demi-heure = 30 minutes.'],
    [/semaine|calendrier|jours dans|\bmois\b/i, 'Une semaine a 7 jours. Une année a 12 mois. Récite-les dans l’ordre.'],
    [/sym[ée]tri|\bpli|miroir/i, 'Imagine que tu plies la feuille : les deux côtés doivent se toucher exactement.'],
    [/faces?\b|ar[êe]tes?|sommets?|solide|\bcube|cylindre|sph[èe]re|\bboule|parall[ée]l[ée]pip/i, 'Imagine l’objet dans tes mains : est-ce qu’il roule ? Est-ce qu’il a des faces plates et des pointes ?'],
    [/moiti[ée]|\bquarts?\b|parts? [ée]gales?|\bdemi\b|fraction/i, 'La moitié : on partage en 2 parts égales. Un quart : on partage en 4 parts égales.'],
    [/triangle|rectangle|carr[ée]|disque|cercle|figure|c[ôo]t[ée]s/i, 'Compte les côtés avec ton doigt, puis regarde s’ils ont la même longueur.'],
    [/\bcm\b|\bm[èe]tres?\b|centim[èe]tre|\blong|longueur|\d ?m\b|\bmesure/i, '1 mètre = 100 centimètres. Un doigt est large d’environ 1 cm. Une porte est haute d’environ 2 m.'],
    [/\bkg\b|kilos?|p[èe]se|lourd|l[ée]ger/i, 'Pense à un kilo de sucre : est-ce plus lourd ou plus léger ?'],
    [/\blitres?\b|\d ?l\b/i, 'Pense à une bouteille d’eau d’un litre.'],
    [/\brend|monnaie/i, 'Pars du prix et avance jusqu’à la somme donnée. Compte ce que tu ajoutes.'],
    [/vaut le chiffre|le chiffre|combien de dizaines|dizaines? et|\bunit[ée]s?\b|dizaines?/i, 'Le chiffre de gauche montre les dizaines. Le chiffre de droite montre les unités.'],
    [/juste (avant|apr[èe]s)|entre \d+ et \d+|pr[ée]c[èe]de|nombre suivant/i, 'Compte dans ta tête et regarde les voisins du nombre : un de moins, un de plus.'],
    [/\bsuite\b|continue|\d+ ?[,–-] ?\d+ ?[,–-] ?\d+|manque dans|compte de \d+ en/i, 'Cherche le bond entre deux nombres voisins, puis refais le même bond.'],
    [/plus grand|plus petit|compare|range|croissant|dans l’ordre|[<>]/i, 'Regarde d’abord les dizaines. Si elles sont pareilles, regarde les unités.'],
    [/\bpair|impair/i, 'Un nombre pair finit par 0, 2, 4, 6 ou 8.'],
    [/double/i, 'Le double, c’est le nombre plus encore une fois le même nombre.'],
    [/partag|chacun|r[ée]parti|÷|\d ?: ?\d/i, 'Distribue un par un, comme des bonbons, jusqu’à ce qu’il n’y en ait plus.'],
    [/[×*]|\d ?x ?\d|\bfois\b|chaque|paquets? de|bo[îi]tes? de|sachets? de|sacs? de|\d \S+ de \d/i, 'Compte par bonds sur tes doigts : un bond pour chaque groupe.'],
    [/−|\d ?- ?\d|reste|enl[èe]ve|perd|mange|donne|de moins|diff[ée]rence|de plus que|manque|s’envole|descend/i, 'On enlève, ou on cherche ce qui manque. Recule d’abord des dizaines, puis des unités.'],
    [/\+|en tout|total|ajoute|re[çc]oit|gagne|encore|ensemble|coûte/i, 'On met ensemble : ajoute les dizaines, puis les unités. Tu peux passer par la dizaine.'],
    [/€|\beuros?\b|pi[èe]ces?|billets?/i, 'Compte d’abord les plus gros billets, puis les pièces.']
  ];
  const FRANCAIS = [
    [/combien de syllabes|syllabe/i, 'Dis le mot lentement et frappe dans tes mains à chaque morceau.'],
    [/\brimes?\b|\bson\b (?!ou|et)|entend/i, 'Dis les mots à voix haute et écoute bien.'],
    [/infinitif/i, 'Dis « il faut … » devant le verbe : il faut chanter, il faut finir.'],
    [/futur proche|\bva\b.*\bvais\b/i, 'Le futur proche : « je vais », « tu vas », « il va »… puis le verbe à l’infinitif.'],
    [/cette phrase parle|pass[ée],? (le )?(ou )?(pr[ée]sent|futur)|quand se passe|\bhier\b|\bdemain\b|quel temps|pass[ée], pr[ée]sent/i, 'Dis « Hier », « Maintenant » ou « Demain » devant la phrase : laquelle va bien ?'],
    [/pr[ée]sent|conjug|\((je|tu|il|elle|nous|vous|ils|elles)|(je|tu|il|elle|nous|vous|ils|elles) (…|_|\.\.\.)/i, 'Cherche qui fait l’action. Souvent : tu → -s, nous → -ons, vous → -ez, ils ou elles → -nt.'],
    [/\bsujet\b|qui est-ce qui/i, 'Demande « Qui est-ce qui … ? » devant le verbe : la réponse est le sujet.'],
    [/\bverbe\b/i, 'Le verbe dit ce que l’on fait. On peut le mettre entre « ne » et « pas ».'],
    [/adjectif/i, 'L’adjectif dit comment est la personne, l’animal ou la chose : grand, rouge, gentil…'],
    [/d[ée]terminant/i, 'Le déterminant est le petit mot devant le nom : le, la, un, une, des, mes…'],
    [/\bnom\b/i, 'Le nom désigne une personne, un animal ou une chose. On peut mettre « le », « la » ou « un » devant.'],
    [/pluriel|singulier|→ des|: des|plusieurs/i, 'Compte : un seul ou plusieurs ? Avec plusieurs, on ajoute souvent un -s. Après -eau, on met un -x.'],
    [/f[ée]minin|masculin/i, 'Mets « une » ou « la » devant, puis écoute la fin du mot.'],
    [/contraire/i, 'Imagine l’inverse : si ce n’est pas cela, c’est…'],
    [/synonyme|m[êe]me sens|veut dire|m[êe]me chose|signifie/i, 'Mets chaque réponse à la place du mot : laquelle veut dire pareil ?'],
    [/m[êe]me famille/i, 'Cherche le morceau de mot que l’on retrouve partout.'],
    [/ordre alphab|alphabet/i, 'Récite l’alphabet et regarde la première lettre de chaque mot.'],
    [/n[ée]gati/i, 'Une phrase négative contient deux petits mots : ne … pas.'],
    [/interrogative|une question|d’une question/i, 'Lis à voix haute : quelle phrase demande quelque chose ? On attend une réponse.'],
    [/interrogati|type de phrase|ponctuation|\bpoint\b|majuscule|question \?/i, 'Lis à voix haute. Une phrase commence par une majuscule et finit par un point.'],
    [/orthograph|bien [ée]crit|correctement|s[’']?[ée]crit|[ée]crit/i, 'Dis le mot lentement, morceau par morceau. Devant m, b et p, on écrit souvent m.'],
    [/_{2,}|…|\.\.\.|compl[èe]te/i, 'Lis la phrase entière à voix haute avec chaque réponse, et garde celle qui sonne juste.'],
  ];
  const LECTURE = [
    [/^pourquoi/i, 'Cherche dans le texte ce qui explique. Dis « parce que… » avec chaque réponse.'],
    [/^o[ùu]\b/i, 'Cherche dans le texte un nom de lieu.'],
    [/^quand|quel jour|quel moment|d’abord|ensuite|[àa] la fin/i, 'Cherche dans le texte les mots de temps : d’abord, ensuite, le matin, après…'],
    [/^(avec |[àa] |chez )?qui\b/i, 'Cherche dans le texte les personnages et ce que fait chacun.'],
    [/texte|histoire|titre|personnage/i, 'Relis le début et la fin du texte, puis choisis.'],
    [/./, 'Relis ou réécoute le texte. Cherche l’endroit où l’on parle des mots de la question.']
  ];
  const EVEIL = [
    [/graphique|\bvotes? ?:/i, 'Suis la ligne ou la colonne avec ton doigt, puis lis le nombre.'],
    [/plus ancien|autrefois|il y a longtemps|avant ou apr[èe]s|grands-parents|frise/i, 'Demande-toi : est-ce que cela existait quand mes grands-parents étaient petits ?'],
    [/drapeau/i, 'Rappelle-toi les couleurs du drapeau, dans l’ordre.'],
    [/capitale|belgique|bruxelles|pays|europe/i, 'Pense à la carte : où se trouve la Belgique ? Quels pays la touchent ?'],
    [/\bplan(?![a-zà-ÿ])|\bcartes?\b|l[ée]gende|vue? d’en haut|vu du ciel/i, 'Un plan montre les choses vues d’en haut. La légende explique les couleurs et les dessins.'],
    [/\bmer\b|rivi[èe]re|fleuve|montagne|campagne|paysage|\bville\b/i, 'Imagine le paysage : que vois-tu autour de toi ?'],
    [/saison|printemps|\b[ée]t[ée]\b|automne|hiver/i, 'Récite les saisons dans l’ordre : printemps, été, automne, hiver. Fait-il chaud ou froid ?'],
    [/d[ée]chet|poubelle|\btri|recycl|pollu|gaspill|[ée]conomis/i, 'Cherche le geste qui protège la nature.'],
    [/\bmange|herbivore|carnivore|cha[îi]ne alimentaire/i, 'Demande-toi qui mange qui.'],
    [/plante|graine|racine|\bfeuilles?\b|\bfleurs?\b|\barbres?\b|fruit|l[ée]gume/i, 'Une plante a besoin d’eau, de lumière et d’air. Pense aux racines, à la tige et aux feuilles.'],
    [/animal|animaux|mammif|oiseau|poisson|insecte|\bpattes?\b/i, 'Observe l’animal : a-t-il des poils, des plumes ou des écailles ? Combien de pattes ?'],
    [/glace\b|gla[çc]on|vapeur|liquide|\bpluie|nuage|\bfond|g[èe]le|\beau\b/i, 'Pense au froid et au chaud : l’eau gèle au froid, la glace fond au chaud.'],
    [/soleil|lune|[ée]toile|\bnuit\b|plan[èe]te|\bterre\b/i, 'Pense au ciel : que vois-tu le jour ? Que vois-tu la nuit ?'],
    [/yeux|oreille|\bnez\b|langue|\bsens\b|odorat|toucher|go[ûu]t/i, 'Chaque sens a sa partie du corps : les yeux, les oreilles, le nez, la peau, la langue.'],
    [/\bc(œ|oe)ur\b|poumon|respir|estomac|squelette|muscle|\bos\b|cerveau|corps|dents?\b/i, 'Pense à ce que tu sens dans ton corps quand tu cours, manges ou respires.'],
    [/internet|mot de passe|[ée]cran|\bIA\b|en ligne|robot|ordinateur|tablette/i, 'Sur un écran, on vérifie, on garde ses secrets et on demande à un adulte.'],
    [/danger|secours|urgence|s[ée]curit|\brue\b|traverse/i, 'Garde ton calme, protège-toi et préviens un adulte. Le numéro d’urgence est le 112.'],
    [/r[èe]gles?\b|respect|d’accord|dispute|\bamis?\b|partager|\bdroits?\b/i, 'Choisis la réponse qui respecte tout le monde.'],
    [/couleur|peint|m[ée]lang|musique|instrument|tableau/i, 'Ferme les yeux et imagine : que vois-tu, ou qu’entends-tu ?']
  ];
  const AUTRES = [
    [/^pourquoi/i, 'Dis « parce que… » avec chaque réponse, et garde celle qui va bien.'],
    [/…|\.\.\.|_{2,}/, 'Lis la phrase entière à voix haute avec chaque réponse, et garde celle qui sonne juste.']
  ];
  const DEFAUT = {
    fr: 'Relis la question lentement. Enlève d’abord la réponse impossible.',
    en: 'Écoute encore une fois et cherche un mot que tu connais déjà.',
    nl: 'Écoute encore une fois et cherche un mot que tu connais déjà.'
  };

  const net = (t) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  const nombre = (t) => /^[−-]?\d[\d\s.,\u00a0\u202f]*$/.test(net(t));

  function langue(q) {
    if (/[«»éèêàçùœ]|\b[ldcjnsm][’'][a-zà-ÿ]{2}|\b(du|au|aux|sous|sur|et|ce|cette|se|le|la|les|un|une|des|est|quel|quelle|combien|que|qui|dans|pour|tu|je|sont|calcule|sauts?|compl[èe]te|choisis|[ée]cris|convertis|font|mesure)\b/i.test(q)) return 'fr';
    if (/\b(het|een|ik|jij|wat|waar|hoe|van|niet|zijn|heeft|dit|dat|wie)\b/i.test(q) && !/\b(the|what|you|are|this|where|how|who|my)\b/i.test(q)) return 'nl';
    if (/\b(the|what|is|are|you|this|where|how|who|my|a|do|it)\b/i.test(q)) return 'en';
    return 'fr';
  }

  // Vrai si l'indice contient déjà la réponse (un nombre ou une seule lettre).
  const dit = (aide, rep) => {
    const r = net(rep).toLowerCase();
    return (nombre(r) || r.length === 1) && aide.toLowerCase().split(/[^a-zà-ÿ0-9]+/).includes(r);
  };

  function methode(q, info) {
    q = net(q);
    if (info.indice && !dit(info.indice, info.rep)) return info.indice;
    const lg = info.matiere ? 'fr' : langue(q);
    if (lg !== 'fr') return DEFAUT[lg];
    const calcul = info.numerique || /\d|combien (font|de|co)|moiti[ée]|double|triple|c[ôo]t[ée]s|triangle|rectangle|quadrill|heure|le plus grand nombre|quel nombre/i.test(q);
    const accord = /→ des|: des\b|pluriel|futur|conjug|adjectif|\bverbe\b/i.test(q);
    const listes = { lecture: [LECTURE], maths: [MATHS], francais: [FRANCAIS, AUTRES], eveil: [EVEIL, AUTRES] }[info.matiere]
      || (calcul && !accord ? [MATHS, EVEIL, AUTRES] : [FRANCAIS.filter(([re]) => !/pourquoi|\^|_\{|histoire/.test(re.source)), EVEIL, AUTRES]);
    for (const regles of listes) for (const [re, aide] of regles) if (re.test(q) && !dit(aide, info.rep)) return aide;
    return DEFAUT.fr;
  }

  function debut(rep) {
    const r = net(rep);
    if (!r) return 'Vérifie ton calcul en le refaisant dans l’autre sens.';
    if (nombre(r)) {
      const c = r.replace(/\D/g, '');
      return c.length < 2 ? 'La réponse s’écrit avec un seul chiffre.' : `La réponse commence par ${c[0]} et s’écrit avec ${c.length} chiffres.`;
    }
    return `La réponse commence par « ${r[0]} » et a ${r.length} lettres.`;
  }

  /* ---------- petites aides DOM ---------- */
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; };
  const visible = (n) => !!(n && n.isConnected && n.getClientRects().length);
  const bon = (b) => b.dataset.ok === '1' || b.dataset.k === '0' || /-ok$/.test(b.dataset.testid || '');
  const connu = (b) => b.dataset.ok != null || b.dataset.k != null || /-(ok|ko)$/.test(b.dataset.testid || '');
  const multiple = (b) => b.hasAttribute('aria-pressed');

  // Groupe de réponses d'un bouton : le plus petit parent qui contient une bonne et une mauvaise réponse.
  function groupe(b) {
    let p = b.parentElement;
    for (let i = 0; p && i < 3; i++, p = p.parentElement) {
      const l = [...p.querySelectorAll(CHOIX)].filter(connu);
      if (l.length > 1 && l.some((x) => !bon(x)) && l.some(bon)) return { boite: p, liste: l };
    }
    return null;
  }

  const sansCompteur = (t) => t.replace(/^((?:calcul|question|verbe|défi|manche)\s*)?\d+\s*\/\s*\d+\s*[:·—-]\s*/i, '$1').replace(/\s*\(\d+\s*\/\s*\d+\)$/, '');

  // Texte de la question : le dernier texte visible placé avant les réponses (ou avant le champ).
  function question(depart) {
    let n = depart;
    for (let i = 0; n && i < 5 && n !== document.body; i++, n = n.parentElement) {
      for (let f = n.previousElementSibling; f; f = f.previousElementSibling) {
        if (f.classList.contains('aide-barre') || f.matches('button, .quiz-top, .progress')) continue;
        const l = f.matches(QUESTIONS) ? [f] : [...f.querySelectorAll(QUESTIONS)];
        for (let k = l.length - 1; k >= 0; k--) {
          const t = net(l[k].textContent);
          if (visible(l[k]) && t.length > 5 && /[a-zà-ÿ]{2}|\d.*[=?×+−:]/i.test(t)) return sansCompteur(t);
        }
      }
    }
    return '';
  }

  function lire(q) {
    const v = window.__voix; if (!v || !q) return;
    v[langue(q)](q.replace(/_{2,}|…|\.{3}/g, ' … ').replace(/(\d)\s*×\s*(\d)/g, '$1 fois $2').replace(/(\d)\s*[÷:]\s*(\d)/g, '$1 divisé par $2').replace(/(\d)\s*−\s*(\d)/g, '$1 moins $2'));
  }

  /* ---------- état et barre d'aide ---------- */
  const etats = new WeakMap();   // clé : bouton de la bonne réponse, ou champ de saisie + question
  const barres = new Map();      // clé : boîte de réponses → barre

  function etat(cle, q) {
    let e = etats.get(cle);
    if (!e || e.q !== q) { e = { q, err: 0, niv: 0, clos: false }; etats.set(cle, e); }
    return e;
  }

  function contexte(boite, cle, liste, champ) {
    const q = question(champ || boite);
    const e = etat(cle, champ ? q + (champ.dataset.n || '') : '');
    const src = (champ && champ.dataset.indice ? champ : boite.closest('[data-indice]')) || boite;
    const rep = champ ? (champ.dataset.a || '') : net(cle.textContent);
    return { boite, cle, liste, champ, q, e, rep, info: { indice: src.dataset.indice || '', matiere: (boite.closest('[data-matiere]') || boite).dataset.matiere || '', numerique: nombre(rep), rep } };
  }

  function message(c, txt, cls) {
    const b = barres.get(c.boite); if (!b) return;
    const m = b.querySelector('.aide-msg');
    m.hidden = false; m.className = 'aide-msg ' + (cls || ''); m.textContent = txt;
  }

  // La question est finie : l'encouragement « Essaie encore » n'a plus de sens.
  function clore(c) {
    c.e.clos = true;
    const b = barres.get(c.boite);
    if (b) b.querySelector('.aide-msg').hidden = true;
  }

  function indice(c) {
    const e = c.e; e.niv++;
    if (e.niv === 1) return methode(c.q, c.info);
    if (c.champ) return debut(c.rep);
    const faux = c.liste.filter((b) => !bon(b) && !b.disabled && !b.classList.contains('aide-non') && visible(b));
    if (faux.length > 1) {
      const b = faux[Math.floor(Math.random() * faux.length)];
      ecarter(b); return `Tu peux écarter « ${net(b.textContent).replace(/^[A-E](?=[A-ZÀ-Ÿ\d«])/, '')} ».`;
    }
    if (!faux.length) return 'Il ne reste qu’une réponse. Dis-la à voix haute et demande-toi pourquoi elle est juste.';
    return 'Il reste deux réponses possibles. Relis la question et garde celle qui y répond vraiment.';
  }

  function ecarter(b) { b.classList.add('aide-non'); b.setAttribute('aria-disabled', 'true'); }

  function contexteDe(boite) {
    const champ = boite.__champ;
    if (champ) return contexte(boite, champ, [], champ);
    const l = [...boite.querySelectorAll(CHOIX)].filter(connu), k = l.find(bon);
    return k ? contexte(boite, k, l, null) : null;
  }

  function barre(boite) {
    const b = el('div', 'aide-barre');
    const zone = boite.parentElement ? boite.parentElement.textContent : '';
    if (!/Écouter|Réécouter/.test(zone) && window.speechSynthesis) {
      const o = el('button', 'btn small aide-ecoute', '🔊 Écouter'); o.type = 'button';
      o.onclick = () => { const c = contexteDe(boite); if (c) lire(c.q); };
      b.append(o);
    }
    if (!/Indice/.test(zone)) {
      const i = el('button', 'btn small aide-indice', '💡 Indice'); i.type = 'button';
      i.onclick = () => { const c = contexteDe(boite); if (c && !c.e.clos) message(c, '💡 ' + indice(c)); };
      b.append(i);
    }
    const m = el('p', 'aide-msg'); m.hidden = true; m.setAttribute('aria-live', 'polite'); b.append(m);
    return b;
  }

  /* ---------- 1re erreur : indice et 2e essai ---------- */
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest(CHOIX);
    if (!b || !connu(b) || multiple(b)) return;
    if (b.classList.contains('aide-non')) { ev.stopImmediatePropagation(); ev.preventDefault(); return; }
    const g = groupe(b); if (!g || b.disabled) return;
    scan();
    const c = contexteDe(g.boite); if (!c) return;
    if (bon(b)) { clore(c); return; }
    c.e.err++;
    if (c.e.err === 1) {
      ev.stopImmediatePropagation(); ev.preventDefault();
      ecarter(b);
      message(c, '❌ Pas encore. Essaie encore une fois ! 💡 ' + indice(c), 'ko');
      return;
    }
    clore(c);
    // Certains jeux laissent chercher sans montrer la réponse : on la montre après la 2e erreur.
    setTimeout(() => {
      const k = c.cle;
      if (visible(k) && !k.disabled && !/\b(right|ok|good)\b/.test(k.className)) {
        k.classList.add('aide-bonne');
        message(c, '📘 La bonne réponse : ' + net(k.textContent) + '. Touche-la pour continuer.', 'ok');
      }
    }, 500);
  }, true);

  // Réponses écrites (appelé par le jeu). Renvoie true quand il faut laisser un 2e essai.
  function essai(champ, juste, rep) {
    scan();
    const saisie = champ.matches('input'), c = contexte(saisie ? champ.parentElement : champ, champ, [], champ);
    if (rep != null) c.rep = String(rep);
    if (juste || c.e.err >= 1) { clore(c); return false; }
    c.e.err++;
    message(c, '❌ Pas encore. Essaie encore une fois ! 💡 ' + indice(c), 'ko');
    if (saisie) { champ.disabled = false; champ.focus({ preventScroll: true }); champ.select(); }
    return true;
  }

  /* ---------- repérage des questions affichées ---------- */
  function scan() {
    const vus = new Map();
    document.querySelectorAll(CHOIX).forEach((b) => {
      if (!connu(b) || vus.has(b.parentElement)) return;
      const g = groupe(b); if (g) vus.set(g.boite, g.liste.find(bon));
    });
    document.querySelectorAll(CHAMPS).forEach((i) => {
      if (i.dataset.testid === 'answer-input' && i.dataset.a == null) return; // mode examen
      const p = i.matches('input') ? i.parentElement : i; p.__champ = i; vus.set(p, i);
    });
    barres.forEach((b, boite) => { if (!vus.has(boite) || !boite.isConnected || !b.isConnected) { b.remove(); barres.delete(boite); } });
    vus.forEach((cle, boite) => {
      let b = barres.get(boite);
      if (!b) {
        if (!boite.parentElement) return;
        b = barre(boite); barres.set(boite, b); boite.before(b);
      }
      const marque = boite.__champ === cle ? question(cle) + (cle.dataset.n || '') : cle;
      if (b.__cle !== marque) { b.__cle = marque; const m = b.querySelector('.aide-msg'); m.hidden = true; m.textContent = ''; }
    });
  }

  let prevu = 0;
  const planifier = () => { if (!prevu) prevu = setTimeout(() => { prevu = 0; scan(); }, 60); };

  const css = el('style');
  css.textContent = `.aide-barre{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;flex:1 0 100%;width:100%;margin:6px 0;box-sizing:border-box}
.aide-barre .btn{min-height:44px;font-size:15px}
.aide-msg{flex:1 0 100%;margin:4px 0;padding:10px 12px;border-radius:14px;background:#fff6d6;color:#4a3800;font-weight:700;font-size:16px;line-height:1.4;text-align:left;box-sizing:border-box}
.aide-msg[hidden]{display:none}.aide-msg.ko{background:#ffe9e4;color:#6b2414}.aide-msg.ok{background:#e2f7e6;color:#14532d}
.aide-non{opacity:.45!important;text-decoration:line-through;filter:grayscale(.6)}
.aide-bonne{outline:4px solid #2fae66!important;outline-offset:2px}`;
  document.head.append(css);
  window.__aide = { essai, scan, methode };
  new MutationObserver(planifier).observe(document.body, { childList: true, subtree: true });
  scan();
})();
