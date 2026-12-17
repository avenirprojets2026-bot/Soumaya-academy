# REPRISE_PROJET — Soumaya Academy (et Maissa Academy)

Document de reprise rédigé le 9 novembre 2026, en fin de conversation. Légende :
- **[V]** fait vérifié par une commande ou un test dans cette conversation ;
- **[C]** information venant de la conversation (décision ou demande de Karim), non revérifiable dans le code ;
- **[?]** incertitude.

---

## 1. L'application

**Soumaya Academy — La Quête des Savoirs** est un jeu éducatif web (navigateur, hors ligne après le premier chargement) qui prépare Soumaya (9 ans, P4, école El Hikma, Belgique francophone) aux évaluations interdiocésaines de fin de P4. [C]

Soumaya, dessinée, explore un château de 27 mondes ; chaque objet touché ouvre un exercice ; corrections expliquées, étoiles, pièces, badges, cinématiques, voix de Papa (clonée). [V dans le code]

**Maissa Academy** est une copie séparée pour Maissa (8 ans) et Mohamed (7 ans) : leurs prénoms et photos, École belge de Rabat, voix du papa de Maissa, anglais à la place du néerlandais. [C][V : dossier `maissa/` du site]

## 2. Où se trouve quoi

| Élément | Emplacement | Statut |
|---|---|---|
| Code source Soumaya (travail) | `/home/claude/work/soumaya-academy` (conteneur cloud de la session, **pas un dépôt git**) | [V] contient aussi une modification non publiée (voir §6) |
| Code source Maissa (travail) | `/home/claude/work/maissa-academy` (idem) | [V] |
| **Sauvegarde des sources** | dépôt GitHub `avenirprojets2026-bot/Soumaya-academy`, **branche `sauvegarde-source-2026-11-09`** (dossiers `soumaya-academy/` et `maissa-academy/`, sans `node_modules`, `dist`, `dist-single`, `backups`, `reports`) | [V] poussée, commit `ed66672` (2 011 fichiers, ≈450 Mo) |
| Site publié (dépôt de publication) | même dépôt, branche `main`, clone local `/home/claude/soumaya-academy` | [V] |
| Point de restauration du site | branche `sauvegarde-site-2026-11-09` = commit `c80f574` de `main` (état publié) | [V] poussée ; aucun déploiement déclenché |
| **Soumaya Academy en ligne** | https://avenirprojets2026-bot.github.io/Soumaya-academy/sa-4fw5xaxekogy/ | [V] déployée (commit c80f574, run GitHub Pages « success ») |
| Maissa Academy en ligne | https://avenirprojets2026-bot.github.io/Soumaya-academy/maissa/ | [V] |
| Ancienne adresse `…/premium/` et racine `…/Soumaya-academy/` | page « Ce lien n'est plus disponible » + service worker qui vide le cache | [V] |
| Anciennes versions Replit | `SoumayaAcademyCarteCinematiqueInteractive-1zip` (soumaya-academy-carte-cinematique-interactive-1-zip.replit.app) et `Maissa-Academy-V2` (maissa-academy-v-2.replit.app) | [V] encore publiées ; Karim doit les couper lui-même (Deployments → Shut down) [C] |
| Carte d'accès dans Jarvis | artefact « J.A.R.V.I.S. 12 » (claude.ai/artifact/YRKnuRYvWnkF3ekLYkhfoS), Famille → Enfants → Scolarité et Jeux, carte « 🏰 Soumaya Academy » visible seulement pour Soumaya | [V] publiée (version 1794220232-9f86 ; version précédente 1792981315-b2e7 dans l'historique) |
| Fiches Docs | « Soumaya Academy — Table des matières et chemins » (claude.ai/artifact/4syS8rqDmqVcF1dfX5zJJj) et « Soumaya Academy — Présentation » (claude.ai/artifact/Ec61jJEZz8fHSpVDYVembG) | [V] |

**Attention [V]** : le dépôt `Soumaya-academy` est **public** ; le nom du dossier secret `sa-4fw5xaxekogy` y est visible pour qui cherche le dépôt.

## 3. Technologies et organisation du code

- JavaScript sans framework (modules ES), CSS, HTML ; build `esbuild` via `tools/build.mjs` ; serveur local `server.js` (Node, sans dépendance). [V]
- `npm run build` → `content/content.json` (fusion du contenu) + `dist/` (site PWA avec service worker) + `dist-single/` (un seul fichier HTML ~112 Mo). [V]
- Les assets (décors `.webp`, cinématiques `.webm` VP9, voix `.ogg` opus) sont dans `public/assets/`. [V]

Fichiers principaux (`src/js/`, 78 fichiers) :

| Fichier | Rôle |
|---|---|
| `main.js`, `game.js` | démarrage ; `openPanel(p)` route chaque objet vers son module (`else if (p === …)`) |
| `scenes.js` | scènes (décor, objets cliquables `hotspots` avec x/y, actions `panel`/`go`/`action`, cinématiques `intro`) et la Carte des mondes |
| `world.js` | déplacement, `WORLD_ORDER` (ordre « Monde suivant », finit par `examens`), voix d'arrivée |
| `content.js` + `content/content.json` | banque principale (≈2 109 questions, dont 322 inspirées des interdiocésaines 2025) |
| `save.js` | sauvegarde locale (localStorage) : étoiles, pièces, badges, `reussites` |
| `voice.js`, `sfx.js` | voix et sons |
| `examens.js` | Salle des Examens (amis, surveillante, tableau) |
| `examblanc.js` | examens blancs : évaluations décimaux CM1/CM2 (A/PA/NA), Mes réussites P1→P4, Fractions simples (leçon, 5 entraînements, test) |
| `interdio.js` | interdiocésaines 2022 et 2024 (épreuves + entraînements) |
| `cahier.js` | cahier d'exercices par matière |
| `abaque.js`, `grandeurs.js`, `decimals.js`, `infinitif.js` | maths et français spécifiques |
| `leesbos.js` + `leesbos_data.js` | lecture néerlandaise (5 livres de meester Bart, vidéos YouTube intégrées) |
| `neerlandais.js`, `vlaanderen*.js` | Maison du Néerlandais |
| `vivant.js` | Forêt des Mystères Vivants (régimes, chaînes, documentaire, jour/nuit, eau) |
| `papeterie.js`, `rabat.js` | mondes cachés Papeterie et El Hikma |
| `tools/build.mjs` | build ; le service worker télécharge `.js/.css/.html` avec `cache:'no-cache'` |

Table des matières complète (chaque matière, son chemin, sa position) : fiche Docs citée au §2.

## 4. Fonctionnalités opérationnelles [V : tests du §8]

- 27 mondes, carte, « Monde suivant », cinématiques, voix, récompenses.
- Français, maths, éveil, langues (néerlandais, anglais, Leesbos), numérique, arts.
- Salle des Examens (dernier monde) : cahier, tableau des évaluations, interdiocésaines 2022/2024, examens blancs, fractions simples.
- Grimoire des interdiocésaines 2025 dans les Archives (parchemin puis horloge sur 9 h).
- Forêt vivante : onglet « 📖 Leçon + autres régimes » (granivore, frugivore, nectarivore, folivore, insectivore, piscivore ; 6 types d'exercices) — **publié**.

## 5. Choix validés à préserver [C]

- Tout en **français** ; réponses concises.
- Soumaya **dessinée** partout (pas de 3D) ; elle saute de joie plutôt que faire coucou ; dit « Waouh, c'est trop beau » en arrivant.
- Chat **Muezza** (jamais « Mimi ») ; **aucune voix de chat**.
- Voix de **Papa** clonée (version v5) ; alterner « Soumaya », « ma chérie »… Voix guides : Gommette = preset Zoe, Bellarej = preset Luna (Higgsfield).
- Qualité « premium » des décors ; les voix ne se chevauchent pas (attente de la voix d'arrivée).
- Amis de Soumaya dans la Salle des Examens : Ihsane, Sayaline, Sakaïna, Zayd, Ismaël, Souhaib, Souhayb, Naïla, Kamilia, Assia, Aya, Layan, Bilal, Maïssa.
- **Droits d'auteur** : on ne publie pas les fiches d'éditeurs (Averbode, Pass-Education, Magnard, ACCÈS, MDI…) ; on recrée les exercices avec de nouveaux nombres ; pas d'extraction de l'audio YouTube (vidéos intégrées). Les documents interdiocésains officiels, eux, sont publiés tels quels.
- Appareils : Samsung Galaxy Z Fold (Samsung Internet / Chrome), PC, tablette.

## 6. Contraintes et état en cours

- **Pas de dépense** (crédits Higgsfield, Replit…) sans estimation et accord.
- **Pas de publication** sans accord explicite (« Publie ») ; montrer des maquettes avant.
- Ne jamais supprimer les voix enregistrées ; garder une sauvegarde de l'ancienne version.
- **Modification construite mais NON publiée** [V] : onglet néerlandais **« 🦊 Wat eten de dieren? »** dans `src/js/neerlandais.js` (leçon nl/fr avec 🔊, 10 questions de 6 types). Elle est dans le dossier de travail et dans `dist/` local, pas dans le site en ligne. Maquettes montrées ; **Karim n'a pas encore validé la publication**.
- Maissa Academy n'a pas reçu les derniers ajouts de Soumaya (examens blancs, fractions, régimes) [V : pas de commit maissa depuis b125b64].

## 7. Services externes (aucun secret ici)

- **GitHub** : dépôt `avenirprojets2026-bot/Soumaya-academy`, GitHub Pages depuis `main`. Les jetons d'accès sont fournis par l'environnement de session ; ne jamais les recopier.
- **Higgsfield / Lovable MCP** : images (gpt_image), vidéos (kling), voix (seed_audio, voix clonées de Papa et des guides).
- **Replit** : anciennes versions encore publiées (§2).
- **Cloudflare** (prévu, non fait) : protection par e-mail (Cloudflare Pages + Access). En attente : Karim doit créer le compte et fournir un jeton API + Account ID. Adresses à autoriser proposées : avenir.projets2026@gmail.com et soumaya.bochouari@gmail.com (Soumaya) ; avenir.projets2026@gmail.com (Maissa, + papa de Maissa si Karim le souhaite).

## 8. Vérifications réellement faites (9 nov. 2026)

- `node tests/content.test.mjs` → 24/24 [V] ; `SOFTGL=1 node tests/e2e.mjs desktop` → 21/21 [V, avant les derniers ajouts examens blancs/fractions].
- Générateurs examens blancs : 50 000 tirages, 0 erreur ; fractions : 54 000 tirages, 0 erreur [V].
- Parcours Playwright : examens blancs, fractions, régimes, Wat eten de dieren? — sans erreur JavaScript [V].
- Déploiements GitHub Pages c80f574, 48745db, 5a64fc4 : « success » [V].
- Les tags git sont refusés par le proxy de la session (HTTP 403) : la restauration passe par la branche `sauvegarde-site-2026-11-09`.
- **Non vérifié** : rendu sur le vrai Galaxy Z Fold ; écoute des voix (impossible pour Claude) ; affichage du site en ligne depuis le conteneur (inaccessible).

## 9. Prochaines actions (par priorité)

1. Faire valider puis publier « Wat eten de dieren? » (Maison du Néerlandais).
2. Protection par e-mail (Cloudflare) dès que Karim fournit le jeton et l'Account ID.
3. Couper les deux anciennes versions Replit (action de Karim).
4. Si Karim le demande : reporter les ajouts récents dans Maissa Academy.
5. Offres en suspens, à ne lancer que sur demande : refaire 3 images de la Papeterie (≈6 crédits), vrai décor de forêt pour le Leesbos (≈30–40 crédits), minutage de la vidéo « Kies maar iets », audio « Écouter » 2022.

## 10. Démarrer, tester, publier, restaurer

```bash
# Récupérer les sources sauvegardées (nouvelle session)
git clone -b sauvegarde-source-2026-11-09 https://github.com/avenirprojets2026-bot/Soumaya-academy src-backup
cd src-backup/soumaya-academy && npm install        # esbuild
npm run build                                       # → dist/ et dist-single/
node tests/content.test.mjs                         # 24/24 attendu
node server.js                                      # http://localhost:3000

# Publier Soumaya (seulement avec l'accord de Karim)
git clone https://github.com/avenirprojets2026-bot/Soumaya-academy pub && cd pub
rm -rf sa-4fw5xaxekogy/* && cp -r <sources>/dist/* sa-4fw5xaxekogy/
git add -A && git commit -m "…" && git push      # puis suivre le run GitHub Pages
# Maissa : même chose avec maissa-academy/dist/* → maissa/

# Restaurer le site à l'état sauvegardé
git fetch origin sauvegarde-site-2026-11-09 && git checkout origin/sauvegarde-site-2026-11-09 -- sa-4fw5xaxekogy maissa && git commit -m "Restauration" && git push
```

Après chaque modification, vérifier : build, `content.test`, ouverture du panneau concerné (`window.__game.openPanel('<route>')` dans Playwright), absence d'erreur console.

## Mise à jour du 15 décembre 2026 (publié, commit 0c06e64)
- **Salle des Mille Données** (mdonnees.js, panneaux `mdon-*`, scènes statistica/paperia) et correctif auscultation épisode 1 : publiés (23df53a).
- **Bibliothèque enchantée, univers 2** (bibenchant.js, panneaux `bibe-*`) : portail du livre doré (cine bib_portail, voix Soumaya/Hajar/voix mystérieuse Grady), scène `chateau` (6 salles : tour, dragon, théâtre, temps, jardin, trône + phrase magique), scène `atelier2` (Plume, machine à couvertures, presse à reliure + impression, cadres Papa/Hajar/Zakaria — pas de Maman), scène `bos` (Woordenwoud : Odiel la chouette, Eppo le hérisson, Kato le lapin ; personnages inventés, pas « Het Leesbos »), 12 cachettes `hs-secret` + 3 plumes, décor de nuit auto après 20 h (biblio_nuit.webp) + 3 histoires du soir voix de Papa.
- **Livre « Soumaya, l'histoire de ma vie »** (`bibe-vie`) : 30 photos validées par Karim (assets/bibe/vie/pNN.jpg, métadonnées retirées, logos/personnages recadrés), vidéos vie_tapis/vie_puzzle (muettes), exposé vie_pomme (avec son). Page des 10 ans verrouillée jusqu'au 08/09/2027 : message validé + du'a enregistrée par Papa (voice/bibe/papa_doua.mp3). Ajouts de Soumaya (dessins, voix) en IndexedDB sur l'appareil.
- **Hajar Academy** : exposé « La pomme » (cine/expose_pomme.webm) dans sa chambre, hotspot `ch-expose`.
- À faire : photos de bébé de Soumaya (Karim les cherche) ; retouche Minnie des 2 photos cuisine (non faite).

## Mise à jour du 16 décembre 2026
- **Bouclier numérique 2** (`src/js/bouclier2.js`, panneaux `bn-…`) : scènes `bn-gare` (Gare des données : voyage d’un message, données personnelles, clochette « Papa ou Maman »), `bn-ville` (Ville d’Internet : chemin sûr, pièges/publicités, empreinte numérique, temps d’écran), `bn-pixels` (Salle des pixels : boucles, pixel art par coordonnées, code secret, charte, médaille + lettre de Papa en voix clonée). Accès : zone 🚆 du Bouclier. 8 vidéos `bn_*.webm`.
- **Vallée 2** (`src/js/vallee2.js`, panneaux `vb-…`) : scènes `vb-balcon` (montgolfière : Ardenne, plaines/Campine, polders/côte ; régions naturelles ; points cardinaux ; coucher de soleil + diplôme), `vb-saisons` (4 portes-saisons, station météo, calendrier), `vb-relief` (bloc-diagramme, carte/échelle, fleuves, altitudes). Accès : zone 🎈 de la Vallée. 11 vidéos `vl_*.webm`.
- Publié le 16/12 (commit `234e526`, « success ») ; sources `5570122`.

## 16/12/2026 (après-midi) — publié (commit dc2ae66)
- Soumaya : boutons « 📝 Examens blancs » / « 🎓 Examens interdiocésains » dans le menu (passeport, événement `menu:open` → XB/IDIO). Avion : le PREMIER film (dessin animé) est remis — Karim le préfère ; une version « vrais visages » en style dessin animé reste à faire (maquette d'abord, ~90 cr).
- Albums : photo h19_grandpere_sept retirée (c'était l'hôtelier) ; h19_papa_porte = « Grand-père avec Soumaya et sa cousine ».
- Hajar : gym poutre/barres/tapis refaites (tête toujours visible ; anciennes dans le scratchpad hgcut/old). Dressing météo : 4 films hdress_{soleil,pluie,neige,vent}.webm, onglet chambre « La météo du dressing » + film dans Dressing enchanté → fenêtre magique (situation « vent » ajoutée).
- À faire : moteur de recherche (maquette validée « Lance la maquette », pas encore codé) ; Londres invisible (14e monde, maquettes v2 faites, attente validation).
- 16/12 soir (commit 14f34c3) : avion = version dessin animé avec vrais visages (avion4/, sous-titres 15.4/17.7 s) ; recherche 🔍 (src/js/search.js, bouton #btn-search + menu ; index des hotspots de SCENES + photos CHAPITRES/ALBUM/PH exportés). Limite : ne cherche pas dans les questions internes ; filtre « À revoir » non fait. Londres : maquettes v2 réalistes, choix du style en attente.
- 16/12 soir : 🇬🇧 « Londres invisible » codé (NON publié) : londres.js + londres_scenes.js, décors réalistes assets/londres/*.webp (salon jour/soir selon l'heure réelle via getters img/hotspots). Entrée : Maison de l'Anglais → « Le Londres invisible » (en-londres). Panneaux 'ldn-<salle>-<onglet>' (mots/ecoute/dialogue/mission/habille/pass), gym (simon/consignes), labo (prononciation 3 niveaux + MediaRecorder, dico), palais (7 clés → diplôme + lettre de Papa EN/FR), secrets 'ldn-secret-<k>' (corgi ×3, pendule 17 h, vase→tiroir/passeport, tableau, canapé→gym, tasses do-mi-sol-do→palais, casque→labo). Sauvegarde S.get().londres {keys, heard, secrets, lab}. Vidéos (12 × 15 s ≈ 540 cr) : en attente d'accord.
- 16/12 20h (commit 1ebafe1) : Londres — 12 films publiés (assets/londres/ldn_*.webm), point 🎬 dans chaque salle.

## 17/12 (nuit) — 3D et maquettes de direction artistique
- Publiés le 16/12 : Hajar (lettres arabes voix Hana, Le secret du phare P2), Soumaya (moulin sur le panneau du Jardin des Philosophes). Prêt mais NON publié : « 🎧 Luister en zoek » (src/js/molen.js, onglet du panneau nl-molen).
- Dossier maquettes3d/ (hors build) : soumaya.glb (Meshy 7 riggé, d'après le sprite validé face.webp ; réf. image soumaya3d_C.png), muezza.glb (non riggé, réf. muezza_sit.png), main.js + shell.html (maquette Three.js « Le chemin des tulipes » : vélo, 7 consignes NL, Soumaya pédale par rotation d'os, textures en data URI pour l'aperçu de l'app), shrink.py/datauri.py (allègement GLB).
- Leçon : la 1re Soumaya 3D (d'après une image régénérée) faisait adulte → toujours partir du sprite validé du jeu.
- maquettes3d/scenes/ : 10 maquettes validées par Karim (01 porte de lune … 08 grenier, 09 hall de côté, 10 hall portrait Fold), avec action sportive + énigme corsée par scène.
- Suite décidée : prototype 3D jouable de la porte de lune (sans crédits), hors jeu, puis les 7 autres scènes, puis intégration après « Publie ».
