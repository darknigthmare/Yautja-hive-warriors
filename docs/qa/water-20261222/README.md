# Eau next-gen (22 décembre 2026)

Demande de l’auteur : améliorer l’eau au niveau « AAA next gen », sans dépense.

## Avant

Sept surfaces d’eau utilisaient des matériaux plats et immobiles :
- l’océan côtier ;
- le bassin inondé de l’Auriga ;
- les flaques ;
- la rivière, le bassin et la cascade de Val Verde ;
- la cascade de Royce ;
- le réservoir de la tour.

La plupart étaient « métalliques » (metalness 0,8 à 0,85), ce qui est physiquement faux pour de l’eau.

## Après

Un matériau commun, `js/graphics/WaterSurface.js`, en cinq variantes : océan, bassin, flaque, rivière, cascade.

- **Diélectrique** (metalness 0, rugosité 0,04 à 0,12). Le BRDF physique donne le vrai effet de Fresnel : l’eau reflète le ciel de plus en plus en lumière rasante. Le reflet vient de la sonde d’éclairage recalculée depuis le ciel vivant (voir `docs/qa/atmosphere-20261222/`).
- **Vagues procédurales** : deux couches croisées et un clapot fin, entraînés par le vent de la météo. Le clapot est coupé en Performance.
- **Houle** de l’océan dans la géométrie, sur une grille de 96 × 96 au plus. Elle est purement visuelle : le sol de collision reste plat.
- **Absorption** : couleur profonde vue d’en haut, couleur claire et plus opaque en lumière rasante.
- **Impacts de pluie** : des anneaux qui s’élargissent, en proportion de la précipitation réelle de l’atmosphère.
- **Cascades** : l’eau défile vers le bas, plus claire et mousseuse.
- **Bassin de l’Auriga** : la lueur cyan est réservée à l’électrification, qui reste lisible. Au repos, l’eau ne fait que refléter.
- **Coût** : un seul jeu d’uniformes anime toute l’eau, et chaque variante n’a qu’un programme.

## Vérification

- **`tests/water-surface.test.js`** :
  - matériau diélectrique et transparent ;
  - shader compilé avec les vagues et la pluie ;
  - horloge partagée ;
  - grille de l’océan ;
  - pluie et vent pris dans l’atmosphère ;
  - eau de Val Verde construite avec ce matériau.
- **Suite Node complète** : comparée aux 30 échecs déjà présents sur la base v93 ; aucun nouvel échec.
- **Captures** (`ocean-basin-puddles-clear-rain.jpg`) : océan de Val Verde, bassin de l’Auriga et flaques de Paradise, par temps clair et sous la pluie. Rendu logiciel, preset Ultra, vues fixes prises par script.

## Limites

- **Pas de réflexion plane ni de réflexion en espace écran** : l’eau reflète le ciel et l’éclairage, pas les objets voisins. C’est un chantier distinct et coûteux.
- **Pas d’écume de rivage calculée en profondeur** : l’océan garde sa bande d’écume existante.
- **Décalques au sol du laboratoire de l’Auriga** : ils se dessinent par-dessus l’eau du bassin, à cause de leurs propres réglages de profondeur.
- **Coût GPU non mesuré** dans ce conteneur.
