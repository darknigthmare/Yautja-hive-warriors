# Correctifs et améliorations du 22 décembre 2026

Point de départ : `66fb5db`, 30 tests Node et 8 tests navigateur en échec depuis v93.

## Défauts de jeu corrigés

| Défaut | Cause | Correction |
| --- | --- | --- |
| Six tests navigateur bloqués par des erreurs CSP | attributs `onerror` dans le HTML généré | un écouteur d'erreurs unique dans `ModernAaaVisualAssets.js` |
| Unités immobiles autour de l'héliport de Los Angeles (45 départs sur 195) et à l'entrée de Xenomorph Prime (8 sur 56) | arrêt dans la marge d'une rampe ou d'une tranchée d'acide | sortie de marge et reprise de route dans `BattlefieldNavigation.js` et `ReferenceWalkSurfaces.js` ; 0 blocage après correction |
| Sauvegardes d'avant v92 refusées | portes renommées, signature différente | `LegacyAreaNames.js` ; 25 opérations jouables sur 26 reprennent |
| Rien ne sortait des œufs du couvoir, de la ponte de la Reine ni des cocons | `horde.spawnAlien` était appelée mais n'existait pas | méthode créée : quatre facehuggers vivants au plus, position praticable, aucune naissance dans les opérations à effectif fini |
| Cocons impossibles à ouvrir | arguments dans le mauvais ordre et distance mesurée en hauteur | appel corrigé, distance horizontale |
| Capsule de ravitaillement orbitale : 2 500 honneur dépensés sans rien recevoir | arguments dans le mauvais ordre | appel corrigé |
| Sas de décompression : ni son ni annonce | arguments dans le mauvais ordre | appel corrigé |
| Téléphone : volets de terrains écrasés à 3 px, listes de 140 px | mise en page à hauteur fixe | la page défile, cartes compactes, bouton principal toujours visible |

## Visuel

- Un seul œuf sculpté remplace trois anciens modèles à base de sphères (couvoirs, nids de la ruche, trace de Dharos).
- Rempart du couvoir en résine nervurée.
- Bassin de l'Auriga : eau au-dessus des marquages au sol, rebords bas sur les deux côtés d'entrée.

Ces formes sont des adaptations ; aucune fidélité 1:1 n'est revendiquée.

## Tests adaptés à des choix v91-v92 du jeu

Largeur du couloir de lance, volets des menus, nombre de secteurs, routes, boss Jungle Hunter annoncé dans six niveaux, décors extérieurs. Les tests ajoutés sont `scenery-births.test.js` et `navigation-margin-escape.test.js` ; ce dernier échoue sur l'ancien code.

## Limites

- AFF-08 : les anciennes sauvegardes restent refusées, car le terrain a réellement changé.
- L'eau ne reflète que le ciel, pas les objets proches.
- Rendu vérifié en rasterisation logicielle ; aucune mesure de temps GPU.

## Résultats

- Suite Node complète (2 332 tests) : 2 330 réussis, 1 ignoré, 1 échec. L'échec venait du faux jeu de `plasma-pistol-electric-grid.test.js`, où manquait `_cauterizeThermal` ; ce fichier, corrigé puis relancé seul, passe entièrement.
- Suites navigateur (`browser`, `render-browser`, `gameplay`) : 16 sur 16.
- Trajets de foule sur toutes les cartes : 527 cas, aucun blocage. Ce balayage a porté sur le code de navigation final, avant les changements d'œufs et de bassin.
