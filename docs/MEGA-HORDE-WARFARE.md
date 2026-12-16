# Mega Horde Warfare — P0
Demande utilisateur : milliers d'unités réelles Yautja, Xénomorphes, USCM et autres factions, combattant sans joueur. Cibles, non performances mesurées.

## Presets de validation
| Preset | Forces initiales | Total |
|---|---|---:|
| Clan vs Hive | 1000 Yautja / 1000 Xénomorphes | 2000 |
| USCM vs Hive | 1000 USCM / 2000 Xénomorphes | 3000 |
| Clan vs USCM | 1000 Yautja / 1000 USCM | 2000 |
| Hive War | 2500 Xénomorphes / 2500 Xénomorphes (ruches distinctes) | 5000 |
| Three-way | 1000 Yautja / 1000 USCM / 3000 Xénomorphes | 5000 |
| Synthetic siege | 1000 synthétiques / 2000 Xénomorphes | 3000 |
| Clan war | 2000 Yautja / 2000 Yautja (clans distincts) | 4000 |
| Stress | 4 factions de 5000 | 20000 |

Scénarios adaptés/originaux, pas des batailles canoniques. Relations explicites par faction, pas par espèce. Réserves finies séparées des forces initiales. Aucun clone de personnage unique. Joueur facultatif, mode spectateur et intervention en cours de bataille.

## Contrats
- Identité unique, HP, munitions, ordre, groupe, faction, position, état, mort persistante. Un seul propriétaire du dommage par état. Pas de respawn lors du changement de LOD.
- Simulation fixe indépendante de caméra et fréquence de rendu. Pause explicite seulement. Hors écran : affrontements, capture, renforts, moral, logistique et objectifs. Pas de dommage distant sur acteur détaillé ; vérifier interfaces de fronts mixtes pour éviter les unités invulnérables.
- Rendu : conserver plafond détaillé 32 jusqu'au benchmark ; LOD mesh simplifié, instancing animé, impostors orientés et atlas par caste ; frustum par instance ou cellule, union des caméras coop, occlusion conservatrice, hystérésis et interpolation. Aucun changement de simulation dû à visibilité.
- Aujourd'hui BattleCrowdProjection : capsules, 80 par espèce, 320 total, 34–205 distance, rafraîchissement .4 s, frustumCulled=false. Ne pas confondre capacité graphique et effectif.
- Aujourd'hui BattleSimulation._remoteCombat : par front, cibles hostiles, attaque par unité, compteurs de ciblage. Mesurer complexité avant optimisation ; index spatial et listes de cibles par faction, pas de balayage global par attaquant. Conserver déterminisme et règles de portée.
- 2000 puis 5000 puis 10000 puis 20000 identités ; ne pas augmenter budgets de production avant mesures. Agrégation facultative ultérieure seulement si pertes et ressources restent réconciliables.

## Tests bloquants
1. 1000 vs 1000 sans joueur, pertes des deux camps, conservation des effectifs, aucune duplication.
2. Même seed, même commandes, caméra différente : digest stratégique identique hors intervention physique.
3. Traversée de fronts, retour après 60/300 s, morts absents, HP et ressources conservés.
4. Alliés et ennemis détaillés + distants sur même front, aucune double attaque ni immunité de LOD.
5. Coop deux caméras opposées ; sélection visuelle union, budget détaillé partagé.
6. Sauvegarde/reprise 2000/5000/10000/20000, taille et latence mesurées ; aucun tronquage silencieux.
7. Mesurer CPU tick p50/p95/p99, frame p95, mémoire, draw calls, GPU si disponible, nombre d'instances, pertes et backlog. Objectifs proposés 60 FPS à 1080p sur machine de référence à définir, 30 FPS minimum profil bas ; pas de certification sans mesures.
8. Tests de 10 et 30 minutes, stress de rotation caméra, changement de LOD, destruction et nettoyage.

## Lots
A fixtures et benchmark headless ; B optimisation simulation et frontières mixtes ; C frustum/cellules et interpolation ; D assets LOD et impostors animés ; E interface de bataille libre et spectateur ; F validation GPU/humaine. Statuts officiels inchangés jusqu'aux preuves.
