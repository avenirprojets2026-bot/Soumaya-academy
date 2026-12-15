// Données du Grand Hall des Mille Destinées : salles des deux univers secrets (questions P4) et régions de l'Atlas vivant.
// Chaque question : [énoncé, bonne réponse, [mauvaises réponses], explication]
export const CITE = [
  { k: 'constellations', t: 'Le Palais des constellations', ic: '✨', m: 'Éveil — se repérer avec les étoiles', d: 'Sous la coupole, les étoiles s’allument une à une et dessinent des animaux, des chariots et des héros.', q: [
    ['Quelle étoile indique toujours le nord ?', 'L’étoile Polaire', ['Le Soleil', 'Vénus'], 'L’étoile Polaire reste presque immobile au-dessus du pôle Nord.'],
    ['Où se lève le Soleil ?', 'À l’est', ['À l’ouest', 'Au nord'], 'Le Soleil se lève à l’est et se couche à l’ouest.'],
    ['Si je regarde le nord, où est l’ouest ?', 'À ma gauche', ['À ma droite', 'Derrière moi'], 'Face au nord : l’est à droite, l’ouest à gauche, le sud derrière.'],
    ['Un groupe d’étoiles qui forme un dessin s’appelle…', 'une constellation', ['une planète', 'une comète'], 'La Grande Ourse est une constellation célèbre.']] },
  { k: 'biblio', t: 'La Bibliothèque des étoiles', ic: '📚', m: 'Français — lire et comprendre', d: 'Les livres flottent comme des étoiles. Un livre doré s’ouvre devant Soumaya : « Chaque nuit, Lina monte sur le toit avec son chat. Elle compte les étoiles filantes et fait un vœu pour sa petite sœur malade. Une nuit, elle en voit sept ! »', q: [
    ['Que fait Lina chaque nuit ?', 'Elle compte les étoiles filantes', ['Elle lit un livre', 'Elle dort dans le jardin'], 'Le texte dit : « Elle compte les étoiles filantes ».'],
    ['Pour qui fait-elle un vœu ?', 'Pour sa petite sœur', ['Pour son chat', 'Pour sa maman'], '« … pour sa petite sœur malade ».'],
    ['Combien d’étoiles filantes voit-elle une nuit ?', 'Sept', ['Trois', 'Dix'], '« Une nuit, elle en voit sept ! »'],
    ['Quel mot du texte veut dire « souhait » ?', 'vœu', ['toit', 'nuit'], 'Faire un vœu, c’est faire un souhait.']] },
  { k: 'gravite', t: 'Le Laboratoire de la gravité', ic: '🪐', m: 'Mathématiques — masses et unités', d: 'Ici, les objets flottent… sauf ceux qu’on pèse sur la grande balance dorée.', q: [
    ['1 kg = … g', '1 000 g', ['100 g', '10 g'], '1 kilogramme = 1 000 grammes.'],
    ['Quel objet pèse environ 1 kg ?', 'Un paquet de sucre', ['Une plume', 'Une voiture'], 'Un paquet de sucre pèse 1 kg.'],
    ['2 kg 300 g = … g', '2 300 g', ['2 030 g', '230 g'], '2 000 g + 300 g = 2 300 g.'],
    ['Quelle masse est la plus lourde ?', '1 kg 200 g', ['950 g', '1 kg 20 g'], '1 200 g > 1 020 g > 950 g.']] },
  { k: 'planetes', t: 'La Galerie des planètes', ic: '🌍', m: 'Éveil — le système solaire', d: 'Les planètes tournent lentement autour d’un soleil de cristal.', q: [
    ['Quelle planète habitons-nous ?', 'La Terre', ['Mars', 'Jupiter'], 'Nous vivons sur la Terre, la 3e planète.'],
    ['Quelle est la plus grande planète ?', 'Jupiter', ['Mercure', 'La Terre'], 'Jupiter est géante !'],
    ['La Terre fait le tour du Soleil en…', 'un an', ['un jour', 'un mois'], 'Un tour complet autour du Soleil = environ 365 jours.'],
    ['La Terre tourne sur elle-même en…', 'un jour (24 h)', ['une semaine', 'un an'], 'C’est ce qui fait le jour et la nuit.']] },
  { k: 'train', t: 'Le Train de la Voie lactée', ic: '🚂', m: 'Mathématiques — heures et durées', d: 'Le petit train glisse sur des rails d’étoiles. Le contrôleur distribue les billets.', q: [
    ['Le train part à 8 h 45 et roule 30 min. À quelle heure arrive-t-il ?', '9 h 15', ['9 h 45', '8 h 75'], '8 h 45 + 15 min = 9 h, + 15 min = 9 h 15.'],
    ['1 h = … min', '60 min', ['100 min', '30 min'], 'Une heure = 60 minutes.'],
    ['Le voyage dure de 14 h 10 à 15 h 40. Combien de temps ?', '1 h 30', ['1 h 50', '2 h 30'], 'De 14 h 10 à 15 h 10 : 1 h ; puis 30 min.'],
    ['Une demi-heure, c’est…', '30 minutes', ['50 minutes', '15 minutes'], '½ h = 30 min ; ¼ h = 15 min.']] },
  { k: 'boutique', t: 'La Boutique des fournitures cosmiques', ic: '🌟', m: 'Mathématiques — monnaie', d: 'Des crayons-comètes, des gommes-lunes et des cahiers-galaxies !', q: [
    ['Un crayon-comète coûte 1,50 €. Combien pour 4 ?', '6 €', ['5 €', '4,50 €'], '4 × 1,50 € = 6 €.'],
    ['Soumaya paie 3,75 € avec 5 €. On lui rend…', '1,25 €', ['2,25 €', '1,75 €'], '5 − 3,75 = 1,25 €.'],
    ['Quel est le moins cher ?', '0,99 €', ['1,09 €', '1,90 €'], '0,99 < 1,09 < 1,90.'],
    ['2 billets de 5 € et 3 pièces de 2 € font…', '16 €', ['13 €', '15 €'], '10 € + 6 € = 16 €.']] },
  { k: 'reves', t: 'La Chambre des rêves', ic: '🌙', m: 'Français — vocabulaire', d: 'Un lit-nuage, des rideaux d’aurore… et des mots qui volent comme des papillons.', q: [
    ['Quel est le synonyme de « rapide » ?', 'vif', ['lent', 'lourd'], 'Rapide et vif ont presque le même sens.'],
    ['Quel est le contraire de « nuit » ?', 'jour', ['soir', 'lune'], 'Nuit ≠ jour.'],
    ['Quel mot est de la même famille que « rêve » ?', 'rêveuse', ['rivière', 'réveil'], 'Rêve, rêver, rêveuse, rêverie.'],
    ['Dans le dictionnaire, quel mot vient en premier ?', 'étoile', ['étoffe', 'étrange'], 'éto-i avant éto-f ? Non : étoffe (f) vient avant étoile (i)… attention !']] },
  { k: 'bureau', t: 'Le Bureau suspendu entre les étoiles', ic: '🪑', m: 'Mathématiques — grands nombres', d: 'Un bureau flotte dans le ciel. Sur le carnet, des nombres immenses comme l’univers.', q: [
    ['Comment s’écrit « deux-cent-quatre-mille-trente » ?', '204 030', ['24 030', '204 300'], '204 mille et 30.'],
    ['Dans 58 417, quel est le chiffre des milliers ?', '8', ['5', '4'], '5 dizaines de mille, 8 milliers, 4 centaines…'],
    ['Quel nombre est le plus grand ?', '100 100', ['99 999', '100 010'], '100 100 > 100 010 > 99 999.'],
    ['Arrondis 7 860 à la centaine.', '7 900', ['7 800', '8 000'], '7 860 est plus proche de 7 900.']] },
];
CITE[6].q[3] = ['Dans le dictionnaire, quel mot vient en premier ?', 'étoffe', ['étoile', 'étrange'], 'é-t-o-f vient avant é-t-o-i, et é-t-r vient après : étoffe, étoile, étrange.'];

export const SOUS = [
  { k: 'archives', t: 'Les Archives interdites', ic: '📜', m: 'Éveil — la ligne du temps', d: 'Des parchemins roulés dorment ici depuis des siècles. Ils racontent l’histoire du monde.', q: [
    ['Qu’est-ce qui est le plus ancien ?', 'Les pyramides d’Égypte', ['Les châteaux forts', 'Les voitures'], 'Les pyramides ont environ 4 500 ans.'],
    ['Un siècle, c’est…', '100 ans', ['10 ans', '1 000 ans'], 'Un siècle = 100 ans ; un millénaire = 1 000 ans.'],
    ['L’an 2026 est au…', 'XXIe siècle', ['XXe siècle', 'XIXe siècle'], 'De 2001 à 2100 : le XXIe siècle.'],
    ['Avant l’électricité, on s’éclairait avec…', 'des bougies', ['des ampoules', 'des écrans'], 'Bougies, lampes à huile, torches.']] },
  { k: 'coffre', t: 'Le Coffre des trésors', ic: '💰', m: 'Mathématiques — fractions', d: 'Le coffre s’ouvre : des pièces d’or à partager entre les explorateurs !', q: [
    ['La moitié de 24 pièces, c’est…', '12 pièces', ['6 pièces', '8 pièces'], '24 ÷ 2 = 12.'],
    ['Le quart de 20 pièces, c’est…', '5 pièces', ['4 pièces', '10 pièces'], '20 ÷ 4 = 5.'],
    ['Quelle fraction est la plus grande ?', '3/4', ['1/4', '2/4'], 'Même dénominateur : la plus grande a le plus grand numérateur.'],
    ['1/2 = …', '2/4', ['1/4', '2/2'], 'Une moitié = deux quarts.']] },
  { k: 'inventions', t: 'Le Laboratoire des inventions anciennes', ic: '⚙️', m: 'Éveil — inventions', d: 'Des engrenages tournent tout seuls. Ici sont nées des inventions qui ont changé le monde.', q: [
    ['Quelle invention est la plus ancienne ?', 'La roue', ['Le téléphone', 'L’avion'], 'La roue a plus de 5 000 ans.'],
    ['Avant l’imprimerie, les livres étaient…', 'copiés à la main', ['imprimés', 'enregistrés'], 'Les moines copiaient les livres à la plume.'],
    ['Quelle invention sert à voir les étoiles de près ?', 'La lunette astronomique', ['La boussole', 'Le moulin'], 'Galilée l’a utilisée pour observer le ciel.'],
    ['La boussole sert à…', 'trouver le nord', ['mesurer le temps', 'peser'], 'Son aiguille aimantée montre le nord.']] },
  { k: 'rails', t: 'Le Réseau ferroviaire miniature', ic: '🛤️', m: 'Mathématiques — repérage et géométrie', d: 'Un petit train traverse un quadrillage de rails. Chaque gare a ses coordonnées.', q: [
    ['Une ligne qui ne tourne jamais est…', 'une droite', ['une courbe', 'un cercle'], 'Les rails droits sont des segments de droite.'],
    ['Deux rails qui ne se croisent jamais sont…', 'parallèles', ['perpendiculaires', 'sécants'], 'Comme les deux rails d’une voie ferrée !'],
    ['Deux rails qui se croisent en angle droit sont…', 'perpendiculaires', ['parallèles', 'égaux'], 'Ils forment un angle droit (90°).'],
    ['Sur un quadrillage, B3 veut dire…', 'colonne B, ligne 3', ['ligne B, colonne 3', 'la 3e case B'], 'On lit d’abord la lettre (colonne) puis le chiffre (ligne).']] },
  { k: 'enigmes', t: 'La Salle des énigmes', ic: '🧩', m: 'Mathématiques — logique', d: 'Une porte de pierre ne s’ouvre qu’aux esprits malins.', q: [
    ['Continue la suite : 3 – 6 – 12 – 24 – …', '48', ['36', '30'], 'On double à chaque fois.'],
    ['Continue : 100 – 90 – 81 – 73 – …', '66', ['65', '63'], 'On enlève 10, 9, 8, puis 7.'],
    ['Je suis un nombre : 7 × moi = 56. Qui suis-je ?', '8', ['7', '9'], '7 × 8 = 56.'],
    ['Combien d’angles droits a un carré ?', '4', ['2', '0'], 'Un carré a 4 angles droits.']] },
  { k: 'livres', t: 'La Bibliothèque des livres disparus', ic: '📕', m: 'Français — nature des mots', d: 'Les mots se sont échappés des livres ! Remets-les à leur place.', q: [
    ['Dans « Le chat noir dort », quel mot est un adjectif ?', 'noir', ['chat', 'dort'], 'Noir dit comment est le chat.'],
    ['Dans « Soumaya lit vite », quel mot est un verbe ?', 'lit', ['Soumaya', 'vite'], 'Lire est un verbe.'],
    ['« Muezza » est…', 'un nom propre', ['un verbe', 'un adjectif'], 'Un prénom est un nom propre, avec une majuscule.'],
    ['Quel mot est un déterminant ?', 'les', ['grand', 'courir'], 'Le, la, les, un, une… sont des déterminants.']] },
  { k: 'jardin', t: 'Le Jardin souterrain', ic: '🌱', m: 'Éveil — les plantes', d: 'Des fleurs lumineuses poussent sous la terre grâce à des cristaux de soleil.', q: [
    ['De quoi une plante a-t-elle besoin pour vivre ?', 'D’eau, de lumière et d’air', ['De sucre seulement', 'De rien'], 'Eau, lumière, air (et sels minéraux).'],
    ['Par où la plante boit-elle l’eau ?', 'Par ses racines', ['Par ses fleurs', 'Par ses fruits'], 'Les racines puisent l’eau dans le sol.'],
    ['La graine devient…', 'une plante', ['un caillou', 'une feuille morte'], 'La graine germe et donne une plante.'],
    ['Quelle partie de la fleur donne le fruit ?', 'Le pistil (après la pollinisation)', ['La tige', 'La racine'], 'Le pistil fécondé se transforme en fruit.']] },
  { k: 'riviere', t: 'La Rivière secrète', ic: '💧', m: 'Éveil — le cycle de l’eau', d: 'Une rivière souterraine scintille. D’où vient toute cette eau ?', q: [
    ['Quand l’eau chauffe au soleil, elle…', 's’évapore', ['gèle', 'disparaît pour toujours'], 'Elle devient vapeur et monte dans le ciel.'],
    ['La vapeur d’eau forme…', 'les nuages', ['les cailloux', 'le vent'], 'En refroidissant, elle forme des gouttelettes : les nuages.'],
    ['L’eau tombe du ciel sous forme de…', 'pluie, neige ou grêle', ['vapeur', 'sable'], 'Ce sont les précipitations.'],
    ['L’eau à 0 °C devient…', 'de la glace', ['de la vapeur', 'du sable'], 'À 0 °C l’eau gèle.']] },
  { k: 'papa', t: 'Le Passage vers le bureau de Papa', ic: '🩺', m: 'Français — conjugaison', d: 'Au bout du tunnel, une porte blanche… le bureau de Papa ! Pour l’ouvrir, conjugue bien.', q: [
    ['Papa (soigner) les patients. → présent', 'soigne', ['soignes', 'soignent'], 'Il soigne.'],
    ['Nous (aller) à l’hôpital. → présent', 'allons', ['allez', 'vont'], 'Nous allons.'],
    ['Demain, je (être) médecin. → futur', 'serai', ['serais', 'suis'], 'Je serai.'],
    ['Hier, Hajar (aider) Papa. → passé composé', 'a aidé', ['aidait', 'aidera'], 'Elle a aidé.']] },
];

// Les 10 régions de l'Atlas vivant : destinations existantes du jeu (go = scène, panel = panneau)
export const REGIONS = [
  { k: 'savoirs', t: '📚 Royaume des savoirs', c: 'Connaissance', col: '#7fb3ff', dest: [['Bibliothèque enchantée', 'go', 'biblio'], ['Salle des examens', 'go', 'examens'], ['Questions interdiocésaines', 'panel', 'interdio'], ['Mon cahier', 'panel', 'cahier']] },
  { k: 'creatrices', t: '✏️ Royaume des créatrices', c: 'Créativité', col: '#ff9ad0', dest: [['Papeterie des Mille Couleurs', 'go', 'es-papeterie'], ['Palais des Bureaux', 'go', 'es-palais'], ['La Forêt des Mots', 'go', 'foret']] },
  { k: 'mode', t: '👗 Royaume de la mode', c: 'Générosité', col: '#f7a8ff', dest: [['Soumaya Fashion Avenue', 'go', 'es-avenue']] },
  { k: 'montagnes', t: '⛷️ Royaume des montagnes', c: 'Courage', col: '#bfe8ff', dest: [['Les Alpes de Cristal', 'go', 'es-alpes']] },
  { k: 'sports', t: '🤸‍♀️ Royaume des sports', c: 'Persévérance', col: '#ffd27a', dest: [['Gym Academy', 'go', 'es-gym']] },
  { k: 'voyageurs', t: '🌍 Royaume des voyageurs', c: 'Découverte', col: '#9ff0c8', dest: [['Soumaya World Travel', 'go', 'es-aeroport'], ['L’île des Vacances', 'go', 'es-ile'], ['Les Escales (carnet de voyage)', 'go', 'carnet']] },
  { k: 'sciences', t: '🔬 Royaume des sciences', c: 'Sciences', col: '#a8f0ff', dest: [['Le laboratoire', 'panel', 'labo'], ['L’observatoire', 'go', 'observatoire'], ['La Forêt des Mystères Vivants', 'go', 'vivant']] },
  { k: 'papa', t: '🏥 Royaume de Papa', c: 'Logique', col: '#ffffff', dest: [['Papa aux urgences — épisode 1', 'panel', 'urgences-papa'], ['Papa aux urgences — épisode 2', 'panel', 'urgences-papa-ep2']] },
  { k: 'createurs', t: '🎬 Royaume des créateurs', c: 'Langues', col: '#ffb86b', dest: [['Le JT d’El Hikma', 'panel', 'jt'], ['La scène des chants', 'panel', 'chant-nasheed'], ['La Maison du néerlandais', 'go', 'neerlandais']] },
  { k: 'souvenirs', t: '❤️ Royaume des souvenirs', c: 'Famille', col: '#ff8fa3', dest: [['L’album de famille', 'panel', 'hall-album'], ['Le message secret de Papa', 'panel', 'hall-secret-papa']] },
];
