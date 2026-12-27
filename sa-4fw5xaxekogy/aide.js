/* aide.js : la même aide dans tous les questionnaires de Soumaya.
   - 🔊 Écouter et 💡 Indice (indices progressifs) près de chaque question ;
   - 1re erreur : un indice et un deuxième essai ; 2e erreur : la correction du jeu s'affiche.
   Une bonne réponse est repérée par data-k="0", data-ok="1" ou un data-testid « …-ok ».
   Le mode examen (sans data-k) n'est pas modifié. */
(() => {
  'use strict';
  if (window.__aide) return;

  const CHOIX = 'button.choice, button.lx-ans, button.ho-mcard, button.jb-card.mini, button[data-testid$="-ok"], button[data-testid$="-ko"]';
  const CHAMPS = 'input[data-testid="answer-input"], input[data-a], input[data-testid="es-in"], input[data-testid="dc-in"]';
  const QUESTIONS = '[data-testid="prompt"], .prompt, .tb-q, .rb-q, .lb-q, .oc-reco, h3, p, b';

  /* ---------- indices de méthode ---------- */
  // Chaque règle : [expression à trouver dans la question, indice]. La première qui convient est utilisée.
  const MATHS = [
    [/graphique|tableau|diagramme|sondage|temp[ée]rature|\bvotes?\b|pr[ée]f[èe]rent/i, 'Lis le titre, puis suis la ligne et la colonne (ou la graduation) avec ton doigt.'],
    [/\bsuite\b|nombre suivant|\d+, \d+, \d+/i, 'Cherche le bond entre deux nombres voisins, puis refais le même bond.'],
    [/demi-heure|quarts? d[’']heure/i, 'Une heure = 60 minutes. Une demi-heure = 30 minutes. Un quart d’heure = 15 minutes.'],
    [/quelle heure|se termine|commence-t|horloge|combien de temps|\bdure|dur[ée]e|\d ?h ?\d/i, 'Avance d’abord heure par heure, puis par petits bonds de minutes. N’oublie pas : 1 heure = 60 minutes.'],
    [/minutes?.*secondes?|secondes?.*minutes?/i, '1 minute = 60 secondes.'],
    [/\bminutes?\b|\bheures?\b/i, '1 heure = 60 minutes. Enlève 60 minutes pour chaque heure entière.'],
    [/semaine|calendrier|combien de jours/i, 'Une semaine compte 7 jours. Compte par bonds de 7.'],
    [/p[ée]rim[èe]tre|cl[ôo]ture|tour (du|de la|d’un|d'un)/i, 'Le périmètre, c’est le tour de la figure : additionne la longueur de tous les côtés.'],
    [/\baire\b|superficie|cm²|m²|carrelage|carreaux/i, 'L’aire, c’est la place à l’intérieur : compte les carrés, ou fais longueur × largeur.'],
    [/perpendiculaire|parall[èe]le|s[ée]cante/i, 'Perpendiculaires : elles forment un angle droit. Parallèles : elles ne se rencontrent jamais.'],
    [/\bangle/i, 'Compare avec le coin d’une feuille : un angle droit est pareil, un angle aigu est plus fermé, un angle obtus est plus ouvert.'],
    [/sym[ée]tri/i, 'Imagine que tu plies la figure : les deux moitiés doivent se superposer exactement.'],
    [/faces?|ar[êe]tes?|sommets?|solide|cube|pyramide|cylindre|prisme|d[ée]velopp/i, 'Imagine le solide dans tes mains : les faces sont plates, les arêtes sont les bords, les sommets sont les pointes.'],
    [/figure|quadrilat|triangle|losange|rectangle|carr[ée]|polygone|trap[èe]ze|parall[ée]logramme|c[ôo]t[ée]s/i, 'Compte les côtés, puis regarde s’ils sont égaux et s’il y a des angles droits.'],
    [/combien de .*(faut-il|peut-on).* (pour|dans|avec)/i, 'Cherche combien de fois le petit nombre va dans le grand : ajoute-le plusieurs fois, ou utilise une division.'],
    [/combien (pour|co[ûu]tent) (les )?\d/i, 'C’est plusieurs fois le même prix : multiplie d’abord les euros, puis les centimes.'],
    [/\brend(s|re)?\b|monnaie|billet|€|\beuros?\b|\bco[ûu]t|\bprix\b|\bdh\b/i, 'Cherche d’abord le total à payer. Pour rendre la monnaie, avance du prix jusqu’à la somme donnée.'],
    [/moiti[ée]/i, 'La moitié, c’est partager en 2 parts égales : prends la moitié des centaines, puis des dizaines, puis des unités.'],
    [/combien de (bo[îi]tes|paquets|sachets|[ée]quipes|groupes|sacs|bouquets)/i, 'C’est un partage en groupes égaux : cherche combien de fois le petit nombre va dans le grand.'],
    [/fraction|num[ée]rateur|d[ée]nominateur|\d ?\/ ?\d|un quart|tiers|cinqui[èe]me|sixi[èe]me|huiti[èe]me/i, 'Le nombre du bas dit en combien de parts égales on partage. Le nombre du haut dit combien de parts on prend.'],
    [/dixi[èe]mes?|centi[èe]mes?|milli[èe]mes?|\d,\d/i, 'Place les chiffres dans l’abaque : unités, virgule, dixièmes, centièmes. Aligne bien les virgules.'],
    [/\bkm\b|\bcm\b|\bmm\b|\bdm\b|\bm[èe]tres?|centim|kilom|millim|longueur/i, 'Dessine l’abaque des longueurs : km, hm, dam, m, dm, cm, mm. Écris un seul chiffre par colonne.'],
    [/\bkg\b|\bgrammes?\b|\d ?g\b|tonne|masse|p[èe]se/i, '1 kg = 1 000 g et 1 tonne = 1 000 kg. Mets tout dans la même unité avant de calculer.'],
    [/\bcl\b|\bml\b|\bdl\b|litres?|\d ?l\b|capacit/i, '1 litre = 10 dl = 100 cl = 1 000 ml. Mets tout dans la même unité.'],
    [/multiple|diviseur|divisible/i, 'Récite la table du nombre : si tu tombes juste dessus, c’est un multiple.'],
    [/\bpair|impair/i, 'Regarde le chiffre des unités : 0, 2, 4, 6 ou 8 pour un nombre pair.'],
    [/arrondi|environ|estim|la plus proche/i, 'Remplace chaque nombre par un nombre rond tout proche, puis calcule de tête.'],
    [/combien de (centaines|dizaines|milliers|unit)|le chiffre|valeur du chiffre|chiffre des|centaines?|dizaines?|milliers?/i, 'Écris le nombre dans l’abaque : unités, dizaines, centaines, milliers. Regarde la colonne du chiffre.'],
    [/suite|continue|vient (juste )?(apr[èe]s|avant)|pr[ée]c[èe]de|suivant/i, 'Cherche le bond entre deux nombres voisins, puis refais le même bond.'],
    [/plus grand|plus petit|compare|range|croissant|ordre/i, 'Regarde d’abord la longueur des nombres, puis compare les chiffres en partant de la gauche.'],
    [/double/i, 'Le double, c’est deux fois le nombre : ajoute-le à lui-même.'],
    [/triple/i, 'Le triple, c’est trois fois le nombre.'],
    [/[×*] ?(moi|…|\.\.\.|\?|_)|(…|\.\.\.|\?|_) ?[×*]/i, 'Récite la table du nombre que tu connais, jusqu’à tomber sur le résultat.'],
    [/(^|[^\d.,])(\d|10) ?[×*] ?(\d|10)(?![\d.,])/, 'Pars d’une table facile : 5 fois le nombre, puis ajoute ce qui manque. Exemple : 7 × 6, c’est 5 × 6 + 2 × 6.'],
    [/partag|r[ée]parti|chacun|en [ée]quipes|[ée]quipes de|par personne|÷|\d ?: ?\d|divis|quotient|le reste/i, 'C’est un partage en parts égales : cherche combien de fois le petit nombre va dans le grand. La table de multiplication t’aide.'],
    [/[×*]|\d ?x ?\d|fois|multipli|paquets?|bo[îi]tes? de|sachets?|chaque|dans \d+ |\d \S+ de \d/i, 'Décompose : multiplie les dizaines, puis les unités, et additionne les deux résultats.'],
    [/−|\d ?- ?\d|diff[ée]rence|[ée]cart|d[ée]nivel|manque-t-il|de moins|de plus que|reste-t-il|restent|enl[èe]ve|perd|mange/i, 'C’est une soustraction : enlève d’abord les centaines, puis les dizaines, puis les unités.'],
    [/\+|somme|en tout|au total|totale?\b|ajoute|re[çc]oit|gagne/i, 'C’est une addition : regroupe les dizaines ensemble et les unités ensemble.'],
    [/hasard|probab|certain|impossible|chance/i, 'Demande-toi : est-ce que cela arrive toujours, parfois ou jamais ?']
  ];
  const FRANCAIS = [
    [/imparfait/i, 'À l’imparfait, les terminaisons sont : -ais, -ais, -ait, -ions, -iez, -aient. Commence par « Autrefois, … ».'],
    [/pass[ée] compos[ée]/i, 'Le passé composé a deux mots : « avoir » ou « être » au présent, puis le participe passé.'],
    [/futur proche/i, 'Le futur proche : le verbe « aller » au présent, puis l’infinitif (je vais chanter).'],
    [/futur|demain/i, 'Au futur simple, les terminaisons sont : -ai, -as, -a, -ons, -ez, -ont. Commence par « Demain, … ».'],
    [/conditionnel|si j’avais|si j'avais/i, 'Au conditionnel, prends le début du futur et ajoute : -ais, -ais, -ait, -ions, -iez, -aient.'],
    [/imp[ée]ratif/i, 'L’impératif donne un ordre ou un conseil, sans pronom : Chante ! Chantons ! Chantez !'],
    [/nous \S+issons|groupe du verbe|quel groupe appartient|verbe.*quel groupe/i, 'Dis le verbe avec « nous » : s’il finit par « -issons », il est du 2e groupe. Les verbes en -er sont du 1er groupe, sauf « aller ».'],
    [/infinitif|il faut/i, 'Pour trouver l’infinitif, dis « il faut … » devant le verbe.'],
    [/pr[ée]sent\)|au pr[ée]sent|conjug|terminaison|compl[èe]te.*(je|tu|il|elle|nous|vous|ils|elles)\b.*(…|_|\.\.\.)/i, 'Cherche qui fait l’action : tu → -s, nous → -ons, vous → -ez, ils ou elles → -nt.'],
    [/quel(le)? temps|pass[ée], pr[ée]sent/i, 'Dis « Hier », « Maintenant » ou « Demain » devant la phrase : laquelle sonne juste ?'],
    [/\bsujet\b|qui (observe|fait|est-ce qui)/i, 'Pose la question « Qui est-ce qui … ? » devant le verbe : la réponse est le sujet.'],
    [/\bverbe\b/i, 'Mets la phrase à la forme négative : le verbe se trouve entre « ne » et « pas ».'],
    [/adjectif/i, 'L’adjectif dit comment est le nom : grand, rouge, joyeuse… Il s’accorde avec le nom.'],
    [/adverbe/i, 'L’adverbe précise l’action et ne change jamais : vite, beaucoup, doucement…'],
    [/d[ée]terminant/i, 'Le déterminant est le petit mot placé devant le nom : le, une, mes, cette…'],
    [/pronom/i, 'Le pronom remplace un nom. Essaie de remettre le nom à sa place.'],
    [/\bnom\b|nom (propre|commun|principal)|groupe nominal/i, 'Le nom désigne une personne, un animal, une chose ou une idée. On peut mettre « le », « la » ou « un » devant.'],
    [/compl[ée]ment/i, 'Pose les questions « où ? », « quand ? », « comment ? » ou « quoi ? » après le verbe.'],
    [/pluriel|singulier|→ des|: des/i, 'Compte : un seul ou plusieurs ? Au pluriel, on ajoute souvent -s, mais -al devient souvent -aux et -eau prend un -x.'],
    [/f[ée]minin|masculin/i, 'Mets « une » ou « la » devant, puis écoute la fin du mot.'],
    [/contraire|antonyme/i, 'Imagine la situation inverse : si ce n’est pas cela, c’est…'],
    [/synonyme|m[êe]me sens|veut dire|signifie|sens de|remplacer le mot/i, 'Remplace le mot par chaque proposition : laquelle garde le même sens ?'],
    [/famille|radical|pr[ée]fixe|suffixe|mot compos[ée]/i, 'Cherche la partie commune entre les mots : c’est elle qui montre la famille.'],
    [/\b(se ou ce|ce ou se|s’est ou c’est|c’est ou s’est)\b/i, '« se » est devant un verbe (on peut dire « me »). « ce » montre quelque chose.'],
    [/homophone|\b(a ou à|à ou a|et ou est|est ou et|son ou sont|sont ou son|on ou ont|ont ou on|ou ou où|où ou ou)\b/i, 'Mets la phrase à l’imparfait : a → avait, est → était, sont → étaient, ont → avaient. Si cela marche, c’est le verbe.'],
    [/phrase n[ée]gati|forme n[ée]gati/i, 'Une phrase négative contient deux petits mots : ne … pas, ne … plus, ne … jamais.'],
    [/interrogati|exclamati|d[ée]clarati|type de phrase|ponctuation|\bpoint\b|virgule/i, 'Lis la phrase à voix haute : pose-t-elle une question, donne-t-elle un ordre, ou raconte-t-elle ?'],
    [/orthograph|bien [ée]crit|[ée]criture correcte|s’[ée]crit|s'[ée]crit/i, 'Prononce le mot lentement, syllabe par syllabe. Pense aux règles : m devant m, b et p ; ss entre deux voyelles.'],
    [/\brimes?\b|syllabe|strophe|po[èe]me/i, 'Lis à voix haute et écoute bien la fin des mots.'],
    [/_{2,}|…|\.\.\.|compl[èe]te/i, 'Lis la phrase entière à voix haute avec chaque réponse, et garde celle qui sonne juste.'],
    [/^pourquoi.*(il|elle|ils|elles|[A-Z][a-zé]+)\b/, 'Cherche la cause : dis « parce que… » avec chaque réponse, et garde celle qui est logique.'],
    [/^pourquoi/i, 'Cherche dans le texte la cause : souvent après « parce que », « car » ou « comme ».'],
    [/^(o[ùu]|dans quel lieu)/i, 'Cherche dans le texte un nom de lieu.'],
    [/^(quand|quel jour|à quel moment)|juste (apr[èe]s|avant)|d’abord|ensuite/i, 'Cherche dans le texte les mots de temps : d’abord, ensuite, le matin, après…'],
    [/^qui\b|quel personnage/i, 'Cherche dans le texte le nom des personnages et ce que fait chacun.'],
    [/texte|histoire|r[ée]cit|th[èe]me|titre|auteur|interview/i, 'Relis le début et la fin du texte : l’idée principale s’y trouve souvent.']
  ];
  const EVEIL = [
    [/graphique|tableau|diagramme|sondage|temp[ée]rature|\bvotes?\b|pr[ée]f[èe]rent/i, 'Lis le titre, puis suis la ligne et la colonne (ou la graduation) avec ton doigt.'],
    [/plus ancien|plus r[ée]cent|le premier|avant ou apr[èe]s/i, 'Imagine une frise du temps : le plus ancien est tout à gauche, le plus récent tout à droite.'],
    [/voisins?|fronti[èe]re/i, 'Imagine la carte : quels pays touchent la frontière ?'],
    [/drapeau/i, 'Rappelle-toi les couleurs et les symboles du drapeau, dans l’ordre.'],
    [/capitale/i, 'La capitale est la ville où travaille le gouvernement du pays. Pense à la carte d’Europe.'],
    [/boussole|nord|sud|\best\b.*ouest|rose des vents|orient/i, 'Le nord est en haut de la carte. À droite se trouve l’est, à gauche l’ouest.'],
    [/r[ée]gion|province|wallon|flandre|bruxell|partie de la belgique/i, 'La Belgique a 3 régions : la Flandre au nord, la Wallonie au sud, et Bruxelles au centre.'],
    [/fleuve|rivi[èe]re|\bmer\b|oc[ée]an|c[ôo]te/i, 'Un fleuve se jette dans la mer, une rivière se jette dans un autre cours d’eau.'],
    [/moyen [âa]ge|antiquit|pr[ée]histoire|[ée]poque|si[èe]cle|frise|\b1\d{3}\b|p[ée]riode|romain|ch[âa]teau|chevalier/i, 'Range les périodes sur la frise : Préhistoire, Antiquité, Moyen Âge, Temps modernes, Époque contemporaine.'],
    [/plan[èe]te|soleil|lune|[ée]toile|terre tourne|saison|jour et la nuit/i, 'La Terre tourne sur elle-même en 1 jour, et autour du Soleil en 1 an. La Lune tourne autour de la Terre.'],
    [/glace\b|vapeur|solide|liquide|\bgaz\b|\bpluie|nuage|[ée]vapor|condens|\bfond\b|[ée]tat de l/i, 'L’eau peut être solide (glace), liquide, ou en gaz (vapeur). Pense au froid et au chaud.'],
    [/cha[îi]ne alimentaire|herbivore|carnivore|omnivore|pr[ée]dateur|\bmange/i, 'Demande-toi qui mange qui. Une chaîne alimentaire commence par une plante.'],
    [/plante|graine|racine|\bfeuilles\b|\bfleurs?\b|\barbres?\b|germ|pollen|fruit/i, 'Une plante a besoin d’eau, de lumière et d’air. Chaque partie a son rôle : racines, tige, feuilles, fleurs.'],
    [/animal|animaux|mammif|oiseau|poisson|insecte|reptile|vert[ée]br/i, 'Observe l’animal : a-t-il des poils, des plumes, des écailles ? Combien de pattes ?'],
    [/\bc(œ|oe)urs?\b|\bsang\b|poumon|respir|estomac|dig[ée]r|squelette|muscle|\bos\b|cerveau|organe|corps/i, 'Pense à ce que tu sens dans ton corps quand tu cours, manges ou respires.'],
    [/\bsens\b|vue|ou[ïi]e|odorat|toucher|go[ûu]t/i, 'Associe chaque sens à une partie du corps : yeux, oreilles, nez, peau, langue.'],
    [/ampoule|\bpiles?\b|circuit|courant|interrupteur/i, 'Le courant doit pouvoir faire tout le tour : suis le circuit avec ton doigt, de la pile à l’ampoule, puis retour.'],
    [/[ée]nergie|[ée]lectri/i, 'Une énergie renouvelable ne s’épuise pas : soleil, vent, eau. Le pétrole et le charbon s’épuisent.'],
    [/internet|mot de passe|[ée]cran|\bIA\b|en ligne|r[ée]seau|robot|image r[ée]aliste/i, 'Sur Internet, on vérifie toujours, on protège ses informations et on demande à un adulte.'],
    [/\bvot(e|er)\b|d[ée]mocrat|r[èe]gles? de|droits? (de|des|à)\b|\bloi\b|respect|d’accord|d'accord|conflit/i, 'Choisis la réponse qui respecte tout le monde et qui permet de décider ensemble.'],
    [/danger|secours|urgence|[ée]vacu|incendie|s[ée]curit/i, 'Garde ton calme, protège-toi et préviens un adulte. Le numéro d’urgence est le 112.'],
    [/l[ée]gende|\bcartes?\b|\bplan\b|[ée]chelle|croquis/i, 'La légende explique les couleurs et les symboles. Regarde-la avant de répondre.'],
    [/exp[ée]rience|hypoth[èe]se|m[ée]lang|observ/i, 'Une hypothèse est une idée que l’on vérifie avec une expérience. Pense à ce que tu verrais.'],
    [/d[ée]chet|recycl|pollu|biodiversit|environnement|climat/i, 'Cherche le geste qui protège la nature et évite le gaspillage.']
  ];
  const AUTRES = [
    [/^pourquoi/i, 'Dis « parce que… » avec chaque réponse, et garde celle qui est logique.'],
    [/^comment/i, 'Imagine la scène dans ta tête, étape par étape, puis relis chaque réponse.'],
    [/…|\.\.\.|_{2,}/, 'Lis la phrase entière à voix haute avec chaque réponse, et garde celle qui sonne juste.']
  ];
  const DEFAUT = {
    fr: 'Relis la question lentement et repère les mots importants. Enlève ensuite les réponses impossibles.',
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

  function methode(q, info) {
    q = net(q);
    if (info.indice) return info.indice;
    const lg = info.matiere ? 'fr' : langue(q);
    if (/omtrek/i.test(q)) return '« Omtrek », c’est le périmètre : additionne la longueur de tous les côtés.';
    if (lg !== 'fr') return DEFAUT[lg];
    const calcul = info.numerique || /\d|combien (font|de|co)|moiti[ée]|double|triple|\bangles?\b|c[ôo]t[ée]s|p[ée]rim|triangle|rectangle|quadrill|heure|le plus grand nombre|quel nombre/i.test(q);
    const accord = /→ des|: des\b|pluriel|pass[ée] compos|imparfait|futur|conjug|adjectif|\bverbe\b/i.test(q);
    const listes = { maths: [MATHS], francais: [FRANCAIS, AUTRES], eveil: [EVEIL, AUTRES] }[info.matiere]
      || (calcul && !accord ? [MATHS, EVEIL, AUTRES] : [FRANCAIS.filter(([re]) => !/pourquoi|\^|_\{|histoire/.test(re.source)), EVEIL, AUTRES]);
    for (const regles of listes) for (const [re, aide] of regles) if (re.test(q)) return aide;
    return DEFAUT.fr;
  }

  function debut(rep) {
    const r = net(rep);
    if (!r) return 'Vérifie ton calcul en le refaisant dans l’autre sens.';
    if (nombre(r)) {
      const c = r.replace(/\D/g, '');
      return c.length < 2 ? 'La réponse s’écrit avec un seul chiffre.' : `La réponse s’écrit avec ${c.length} chiffres et commence par ${c[0]}.`;
    }
    return `La réponse commence par « ${r[0]} » et compte ${r.length} caractères.`;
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
    const e = etat(cle, champ ? q : '');
    const src = boite.closest('[data-indice]') || boite;
    const rep = champ ? (champ.dataset.a || '') : net(cle.textContent);
    return { boite, cle, liste, champ, q, e, rep, info: { indice: src.dataset.indice || '', matiere: src.dataset.matiere || '', numerique: nombre(rep) } };
  }

  function message(c, txt, cls) {
    const b = barres.get(c.boite); if (!b) return;
    const m = b.querySelector('.aide-msg');
    m.hidden = false; m.className = 'aide-msg ' + (cls || ''); m.textContent = txt;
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
    if (bon(b)) { c.e.clos = true; return; }
    c.e.err++;
    if (c.e.err === 1) {
      ev.stopImmediatePropagation(); ev.preventDefault();
      ecarter(b);
      message(c, '❌ Pas encore. Essaie encore une fois ! 💡 ' + indice(c), 'ko');
      return;
    }
    c.e.clos = true;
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
    let boite = [...barres.keys()].find((x) => x.__champ === champ || x === champ);
    if (!boite) boite = champ.matches('input') ? champ.parentElement : champ;
    const estChamp = champ.matches('input');
    const c = estChamp ? contexte(boite, champ, [], champ) : contexteDe(boite);
    if (!c) return false;
    if (rep != null) c.rep = String(rep);
    if (juste || c.e.err >= 1) { c.e.clos = true; return false; }
    c.e.err++;
    message(c, '❌ Pas encore. Essaie encore une fois ! 💡 ' + indice(c), 'ko');
    if (estChamp) { champ.disabled = false; champ.focus({ preventScroll: true }); champ.select(); }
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
      const p = i.parentElement; p.__champ = i; vus.set(p, i);
    });
    barres.forEach((b, boite) => { if (!vus.has(boite) || !boite.isConnected || !b.isConnected) { b.remove(); barres.delete(boite); } });
    vus.forEach((cle, boite) => {
      let b = barres.get(boite);
      if (!b) {
        if (!boite.parentElement) return;
        b = barre(boite); barres.set(boite, b); boite.before(b);
      }
      const marque = boite.__champ === cle ? question(cle) : cle;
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
