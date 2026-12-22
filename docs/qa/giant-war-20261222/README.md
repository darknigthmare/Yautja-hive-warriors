# Guerres géantes : foule réelle et combattants légers (22 décembre 2026)

## Constat de départ

La simulation gérait jusqu'à 1 048 identités, mais 32 seulement se battaient à l'écran. Les autres étaient des capsules translucides et immobiles, 320 au plus. À moins de 34 m du joueur elles disparaissaient : jusqu'à 215 ennemis alloués à son front étaient là, invisibles et intouchables.

## Ce qui change

| Avant | Après |
| --- | --- |
| Capsule unique pour toutes les espèces | neuf silhouettes tirées des modèles sculptés du jeu, trois niveaux de détail |
| Immobiles, repositionnées toutes les 0,4 s | marche, attaque, queue, recul et chute animés ; mouvement interpolé |
| 80 par espèce, 320 au total | 240 / 480 / 800 / 1 000 unités lointaines selon la qualité graphique |
| Rien à moins de 34 m hors des 32 détaillés | jusqu'à 240 combattants légers, touchables, qui encerclent le joueur |
| Un coup touche les seuls acteurs détaillés | un coup touche tous les corps hostiles à portée et à vue |

Règles gardées : 32 acteurs détaillés au plus, effectifs finis, une mort par identité, blessures sauvegardées, coups portés au joueur espacés par le `CombatDirector`. Détail des paliers : `docs/BATTLE-SIMULATION.md`.

Une élimination légère rapporte 25 honneur et 100 points, contre 100 et 150 pour un acteur détaillé : il y en a beaucoup plus.

## Mesures CPU

`node scripts/benchmark-musou-crowd.mjs AFF-14 20`, Node 22, conteneur à 4 cœurs, terrain réel construit, 1 048 unités allouées :

| Système | Moyenne par image | 95e centile |
| --- | --- | --- |
| Simulation stratégique | 0,12 ms | 1,33 ms |
| Combattants légers (environ 200) | 0,52 ms | 1,27 ms |
| Rendu de foule, partie CPU | 0,27 ms | 0,55 ms |

`canStand` interroge maintenant la grille de colliders : 18 000 sondages sur 12 terrains, aucune réponse différente de l'ancien parcours complet.

Aucune mesure sur carte graphique : le conteneur n'en a pas. Le nombre d'images par seconde sur une vraie machine reste à relever.

## Captures

- `aff16-assaut.jpg`, `aff27-encerclement.jpg`, `aff14-balayage.jpg`, et `aff14-encerclement-final.jpg` après les corrections d'étage et d'espacement : jeu réel dans Chromium, interface masquée, qualité basse imposée par le rendu logiciel.

## Suite du même jour : arsenal et trajets

- **Arsenal** : grappin, filet, IEM, lance-flammes, grenades, pièges, frappes, tourelle, drone, chiens, blindé et mécanismes de décor atteignent maintenant les combattants légers hostiles. Étourdissement, filet, ralentissement, saignement, projection et leurre agissent sur eux.
- **Deux effets annoncés mais absents, corrigés aussi pour les ennemis détaillés** : le saignement de la faux d'os (50 dégâts par seconde pendant 4 s) et le leurre vocal, qui attire désormais vraiment les xénomorphes.
- **Verrouillage** : il atteint la foule (24 plus proches, à moins de 40 m), préfère un adversaire détaillé à distance voisine et suit un soldat qui devient détaillé.
- **Trajets** : les poursuivants contournent un mur long grâce à une carte de déplacement commune. Coût des combattants légers, même mesure que ci-dessus : 0,55 ms par image en moyenne, 1,16 ms au 95e centile.
- **Étages** : sous une galerie praticable, les unités apparaissaient à l'étage (26 corps sur 240 dans AFF-14). Elles prennent maintenant l'étage du chasseur, et une galerie seulement si aucun sol voisin n'est libre. Mesure après correction dans AFF-08 et AFF-14 : aucun corps en hauteur, légers, lointains ou détaillés.
- **Espacement** : plus aucun corps à l'intérieur du chasseur.
- Au plus dix flaques d'acide par seconde naissent des morts causées par les gadgets.

## Limites

- La carte de déplacement couvre 51 m autour du chasseur et ne sert qu'à le poursuivre ; entre eux, les combattants légers avancent en ligne droite avec contournement court.
- La mini-carte et la jauge de pression ne comptent que les ennemis détaillés, pour ne pas révéler l'effectif adverse.
- Silhouettes adaptées, sans fidélité 1:1 revendiquée.
