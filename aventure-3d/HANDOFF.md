# Academy Adventure Engine 3D (AAE3D) — prototype v0.2 (21/12/2026)

En ligne : https://avenirprojets2026-bot.github.io/soumaya-academy/aventure-3d/

Prototype **indépendant** des trois académies, qui n'ont pas été modifiées. Pages statiques en Three.js r170, sans étape de compilation, le même modèle que les académies (fichiers statiques sur GitHub Pages).

## Fichiers
- `index.html` : choix de l'enfant
- `play.html?kid=soumaya|hajar|zakaria` : le jeu
- `flight.js` : vol énergétique de Zakaria. Grand paysage 3D (plaines, plateaux rocheux, arbres, nuages, montagnes), aura, tourbillons de vent, lignes de vitesse, anneaux d'énergie à étoiles, sphères à ramasser, 3 dragons serpentins originaux animés, Soumaya et Hajar qui volent à ses côtés.
- `engine.js` : moteur commun. Rendu, piste à 3 couloirs, obstacles, collecte, portails pédagogiques, ralenti pendant les questions, caméra de poursuite, saut et glissade, vol (Zakaria), score, sauvegarde, commandes tactiles, clavier et boutons, pause, qualité, réduction des mouvements
- `content.js` : configurations par enfant et générateurs de questions déterministes
- `tests.mjs` : 30 000 questions vérifiées automatiquement (`node tests.mjs`)
- `models/` : personnages 3D allégés (1,9 à 2,5 Mo, format glTF JSON avec données intégrées) ; `models/src/` : originaux de 12 à 13 Mo, non publiés

## ASSET_MANIFEST
| Ressource | Origine | État |
|---|---|---|
| soumaya.gltf.json (cape rose) | Meshy (Higgsfield), depuis sprites/soumaya/face.webp | riggé, animation de course RunFast |
| hajar.gltf.json (cape lilas) | Meshy, depuis le sprite de Hajar Academy | riggé, course |
| hajar_or.gltf.json (tenue dorée) | Meshy, depuis sprites/hajar/face.webp de Soumaya Academy | riggé, course ; tenue au choix |
| zakaria.gltf.json (maillot n°7) | Meshy, depuis sprites/zakaria/face.webp | riggé, course ; trace du ballon sur le bras gauche |
| Décors de fond | peintures existantes des académies (foret_vivante, jardin_fables, carte de Zakaria Academy) | panorama |
| muezza.gltf.json | Muezza de Soumaya Academy (mimi.glb), choix de Karim | sans squelette : petits bonds calculés par le code, à côté de Soumaya |
| *_t1 / *_t2 / *_t3 (acrobaties) | Meshy : Backflip, Handstand Flip, Backflip and Rise (filles) ; Kick a Soccer Ball, Rising Flying Kick, Backflip Sweep Kick (Zakaria) | bouton 🤸/⚽, touche T, combos |
| dragon.glb | Meshy 6 texte→3D, dragon original vert et or | 3 exemplaires teintés, vol plané procédural |
| *_jump / *_slide / *_win.anim.json | Meshy, animations Jump_Run, slide_light, Victory_Cheer, recalées par nom d'os | squelettiques, 3 par personnage (12 au total) |

Coût engagé : 4 modèles × 38 = 152 + 12 animations (saut, glissade, victoire) × 8 = 96 + 12 acrobaties × 8 = 96 + 1 dragon 3D = 25, soit **369 crédits** Higgsfield (accords de Karim du 21/12).

## VALIDATION (ce qui a été réellement testé)
- Navigateur sans écran, rendu logiciel (SwiftShader) : les 3 jeux se chargent sans erreur.
- Parcours complet automatisé pour les 3 enfants : une mauvaise réponse, puis l'explication, un nouvel essai, de bonnes réponses, l'écran de fin, la sauvegarde séparée par enfant et le passage au niveau 2. Le vol de Zakaria s'est déclenché.
- Générateurs : 30 000 questions, aucune erreur de calcul, de doublon ou d'ambiguïté.
- **Pas encore testé** : sur un vrai téléphone (Galaxy Z Fold, Samsung Internet), donc les images par seconde ne sont pas mesurées. Le rendu logiciel donne 7 à 9 images/s, ce qui ne dit rien d'un vrai téléphone. Voix française du téléphone non testée.

## Simulé ou simplifié (honnêtement)
- Course, saut, glissade et victoire sont de vraies animations squelettiques, avec un fondu entre elles. Vol : pose de super-héros réglée os par os dans le code (poseFlight), légère ondulation ; caméra de trois quarts ; traînées lumineuses ; dragons 3D générés qui planent (ailes fixes, pas de battement).
- Muezza n'a pas de squelette : ses bonds sont calculés par le code.
- Décor : piste, buissons, lanternes et portails sont des formes simples faites par le code, avec la peinture de l'académie en fond. Ce ne sont pas encore de vrais décors 3D modélisés.
- Voix : synthèse vocale du téléphone, pas la voix de papa.
- Pas encore de compagnon (Muezza), ni d'inventaire, de tableau parental, de modes exploration/aventure/boss, de PWA, ni de répétition espacée (seul le compteur par compétence existe).

## Prochaines étapes proposées
1. Test de Karim sur le Fold et retours.
3. Vrais décors 3D (arbres, doudous, cristaux, portails sculptés) générés en 3D et allégés (coût à estimer).
5. Voix de papa (enregistrements existants de Zakaria Academy ou nouveaux).
