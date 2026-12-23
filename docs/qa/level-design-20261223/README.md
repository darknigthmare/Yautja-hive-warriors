# Collisions, rôles de loin et décors des 23 terrains

Mesures prises dans le jeu construit, en vue fixe pilotée par script, sur un rendu logiciel. Ce ne sont pas des parties jouées, et aucun chiffre ne vaut pour une carte graphique réelle.

## Chevauchement des corps

Paires de corps dont l'écart est inférieur à 80 % de la place des deux corps, moyenne de 16 relevés espacés de 20 images.

| Opération | Entre détaillés | Détaillé – foule | Dans la foule | Chasseur | Total avant | Total après |
| --- | --- | --- | --- | --- | ---: | ---: |
| AFF-14 | 29 → 2,9 | 39,3 → 5,4 | 11,8 → 1,7 | 1,9 → 0,3 | 82 | 10,3 |
| AFF-08 | 30,1 → 0,4 | 5,1 → 0,2 | 0,1 → 0 | 2,8 → 0,2 | 38 | 0,8 |

Les silhouettes lointaines sont hors de ce total : 1,1 paire avant et 0,8 après sur AFF-14.

Cause principale : plusieurs escouades recevaient les mêmes places de formation. Chaque corps reçoit maintenant la sienne.

## Coût

| Opération | Appels de dessin | Triangles rendus (millions) |
| --- | --- | --- |
| AFF-14 | 619 → 629 | 3,28 → 3,93 |
| AFF-10 | 741 → 771 | 4,02 → 3,94 |
| AFF-22 | 658 → 679 | 3,39 → 3,90 (avant le retour à l'ancien feuillage) |

Mise à jour d'AFF-14, profilée côte à côte : 28,0 ms contre 27,9 ms en médiane, 43,6 contre 37,5 ms au 95e centile. Ces deux profils ont tourné en même temps. D'autres relevés, pris séparément et donc moins comparables, vont de 22 ms avant à 30,8 – 37,7 ms après en médiane : un surcoût réel n'est pas exclu. À confirmer sur la machine de l'auteur.

## Décors

- `lieux.jpg` : neuf des lieux de front, sur huit cartes.
- `avant-apres.jpg` : AFF-10 puis AFF-22, avant à gauche, après à droite.

Conception originale à partir du descriptif de chaque carte. Aucun lieu n'est mesuré sur un film, et aucune fidélité 1:1 n'est revendiquée.
