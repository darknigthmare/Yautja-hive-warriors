# Intérieurs, huit autres armures, visages des soldats, routes (27 décembre 2026)

Demande : points 2, 3, 4 et 5 du bilan précédent. Compétence de fidélité appliquée en mode local. Aucun service payant.

## Ce qui est fait

- **Armures.** Ahab, Broken Tusk, Bad Blood, Big Mama, Enforcer, Kwei, Njohrr et l'Ancien d'AVP. Choix par défaut annoncé, l'auteur n'ayant pas donné d'autres noms. Seize chasseurs ont maintenant leur armure.
- **Intérieurs.** Les passages entre deux salles d'une station, d'une ruche ou d'un vaisseau de clan sont couverts : parois, voûte, nervures, lampes, portails et porte à deux battants (`js/entities/Galleries.js`). La voûte est solide : elle arrête les tirs, les sauts, l'appui aérien et la caméra, et on tient debout dessus. La largeur du passage ne change pas. Le vaisseau de clan a ses propres murs.
- **Visages.** Six visages inventés pour les soldats et les gardes, avec peau, sourcils, barbe et cheveux ; képi pour l'officier ; casques relevés pour voir les yeux.
- **Portes de front.** Les 23 cartes de bataille ont une porte à chaque front. LD-19, LD-25 et LD-27 en manquaient une : la règle réservait une route fantôme, vers un couloir qui n'ouvre pas sur la salle.
- **Routes.** Les passages faisaient 250 à 2 300 unités avec une porte pour tout décor. Une halte tous les 80 environ : deux abris en quinconce, une balise ou un portique (`js/entities/RoadStops.js`). Le milieu reste libre pour une colonne, un APC et une évacuation. Plus longue route vide : 2 846 unités avant, 112 après.
- **Mesures.** [`docs/LEVEL-SCALE.md`](../../LEVEL-SCALE.md) donne l'échelle des personnages et des passages, les trajets, la densité et les zones. Données : `level-scale.json`. À refaire par `node scripts/level-scale-report.mjs`.

## Ce que les mesures montrent

- Le trajet de salle à salle est souvent plus court que la cible du catalogue. Les distances ne sont pas allongées pour autant : cela n'ajouterait que du vide.
- D'un front à l'autre, il faut jusqu'à 11 minutes à pied sur la plus grande carte (LD-33), 6 en skimmer.
- Les officiers humains et de clan sont plus grands que nature : exception voulue, pour les repérer sans couleur.

## Limites

- Aucune fidélité 1:1 n'est certifiée. Les galeries, portes et haltes sont du level design original, pas un plan de film.
- Les armures sont des études faites de mémoire ; onze corps restent partagés dessous. Les plaques sont rigides et peuvent traverser la peau dans une pose extrême.
- Six visages pour trente corps de soldats : on retrouve le même visage sous un autre équipement.
- Seuls les passages sont couverts ; les grandes salles restent à ciel ouvert.
- LD-01 à LD-10 et LD-13, qu'aucune opération jouable n'utilise, n'ont ni portes de front ni haltes.
- La crête des plus grandes Reines dépasse la voûte et le linteau des portes.
- Fluidité et temps GPU non mesurés ; aucune partie jouée par une personne.

## Images

- `interieurs-en-mission.jpg` : AFF-09 et AFF-14, porte en cours d'ouverture et halte de route.
- `galeries.jpg` : les trois styles, lumière neutre. `armures.jpg` : les huit chasseurs chargés par le jeu. `visages-soldats.jpg` : fichiers livrés, vus de près (rendu Blender).

## Contrôles exécutés

- Suite Node sur une copie sans Git : 2 478 réussis, 12 échecs, tous des recettes qui demandent le dépôt Git ; relancées dans le dépôt, vertes (56 réussis).
- Tests navigateur : 17 réussis. Build, catalogue et suivi d'audit : verts.
