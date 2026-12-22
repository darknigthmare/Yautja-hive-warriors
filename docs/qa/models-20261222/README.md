# Modèles procéduraux améliorés sans dépense (22 décembre 2026)

Demande de l’auteur : améliorer tous les modèles possibles, au niveau « AAA next gen », **sans appel payant**. Aucun crédit Meshy n’a été utilisé : tout est sculpté dans le code, avec les outils existants (`SupportAssembly`, `loftGeometry`, `sweptLimb`, surfaces PBR de `SurfaceLibrary`).

## Modèles traités

| Modèle | Avant | Après | Changement |
| --- | --- | --- | --- |
| Huey UH-1 (appui de Val Verde) | 21 maillages, 808 triangles | 6 maillages, 19 802 triangles | Coque continue sculptée, vitrage épousant la cabine, cadres de portes, moteurs en toiture, paniers de roquettes, patins, dérive en flèche, barre stabilisatrice. Rotors `mainRotor` et `tailRotor` et `supportAircraft` inchangés. |
| Black Hawk UH-60 (Gunnison, Stargazer) | 20 maillages, 808 triangles | 7 maillages, 25 153 triangles | Cabine plus longue, roues, carénages moteurs, rotor de queue incliné propre à l’UH-60. |
| Working Joe de Seegson | 15 maillages, 35 296 triangles | 10 maillages, 28 320 triangles | Modèle dédié : combinaison de service gris caoutchouc, tête lisse, yeux orange lumineux. Il se distingue nettement du synthétique de combat Weyland-Yutani. Noms et données utilisés par le code conservés (bissection, profil). |
| Faune (hardes d’Ascension, proies, loups et grizzly du mode Prey 1719) | 6 maillages, 104 triangles : des boîtes | 2 à 3 maillages, 7 612 triangles | Quadrupède sculpté : torse en tonneau, cou, museau et mâchoire, pattes articulées avec sabots, queue. Plaques dorsales pour les meneurs, cornes pour les grandes proies. La géométrie est construite une fois par variante et partagée (`sharedTemplate`) ; chaque acteur garde ses propres matériaux (flash d’impact, modes de vision). |

Le synthétique de combat Weyland-Yutani n’a pas été changé (16 maillages, 36 084 triangles).

## Comparaisons

Images avant/après dans ce dossier, prises dans Chromium en rendu logiciel :
- `huey-q-*.png` ;
- `blackhawk-q-*.png` ;
- `joe-q-*.png` ;
- `fauna-q-*.png` ;
- `prey-q-*.png`.

## Vérification

- **Suite Node complète** dans le worktree : comparée aux 30 échecs déjà présents sur la base v93 ; résultat consigné dans le commit d’intégration.
- **Mâchoire articulée de la faune** : un ajout commencé mais non terminé a été retiré avant l’intégration.

## Limites

- **Le coût GPU** des triangles supplémentaires n’est pas mesuré. En contrepartie, il y a moins d’appels de dessin par hélicoptère (6 ou 7 au lieu de 20 ou 21) et par animal (2 ou 3 au lieu de 6).
- **Aucune fidélité 1:1** : ce sont des modèles génériques reconnaissables, pas des relevés d’appareils ou de créatures réels.
- **Les autres modèles procéduraux** (œufs, facehuggers, accessoires de décor) ne sont pas encore repris.
