# Coopération sur deux fronts et guerre lointaine (23 décembre 2026)

Jeu réel compilé, Chromium, rendu logiciel, 1280 × 720. Deux chasseurs, chacun sur son front. Script de recette : invincibilité, insertion passée, 4 relevés de 8 s. Le quatrième relevé est pris après le départ du joueur 1 vers un autre front. Ce n'est ni un playtest humain ni une mesure de FPS sur machine de jeu.

| Opération | Combattants légers J1 / J2 | Coups reçus par relevé J1 / J2 | Mise à jour, médiane / p95 |
| --- | --- | --- | --- |
| AFF-14 | 180 / 180 | 1 à 3 / 0 à 3 | 21 à 24 ms / 40 à 49 ms |
| AFF-08 | 110 / 34 à 46 | 4 à 5 / 5 | 9 à 10 ms / 14 à 23 ms |

En AFF-08, le second front contient moins de soldats : le joueur 2 reçoit tous ceux qui sont présents. Les deux captures ont tourné en parallèle, d'où des temps majorés.

## Guerre lointaine, avant et après

Simulation seule, joueur passif, pertes alliées / ennemies.

| Opération | Avant, 10 s | Avant, 10 min | Après, 10 s | Après, 10 min |
| --- | --- | --- | --- | --- |
| AFF-14 | 32 / 0 | 40 / 1 | 5 / 12 | 32 / 71 |
| AFF-08 | 16 / 1 | 24 / 4 | 1 / 5 | 16 / 71 |

Règle finale : trois places par cible, libérées en huit secondes, pour le camp en surnombre seulement.

## Équilibrage d'AFF-14

Robot simple, 20 s d'attaque sans esquive, 1 000 PV, trois graines, avant la correction de la guerre lointaine : AFF-14 270 à 330 PV perdus, AFF-16 297 à 310, AFF-27 397 à 427. Après correction : 240 et 315 en AFF-14. En s'enfuyant, le robot sort du cercle en 5 s avec 2 à 8 PV perdus. AFF-14 n'est pas une exception, donc aucun réglage propre à cette opération.

## Fichiers

- `aff14-enregistrement.json`, `aff08-enregistrement.json` : pertes et décisions de chaque front.
- `aff*-image-0/2/3.jpg` : captures des mêmes relevés.
- `aff06-poses.jpg`, `aff08-blesses-portes.jpg` : postures.
- `tests.txt` : tests ciblés.

Limites : l'abri a été compté (jusqu'à 5 soldats en AFF-08), mais aucune capture rapprochée ne le montre.
