# Décors, visages, huit armures et lumière (27 décembre 2026)

Demande : compléter les techniques de rendu, puis refaire les décors et véhicules, donner un corps propre aux chasseurs préférés et reprendre quatre visages. Compétence de fidélité appliquée en mode local. Aucun service payant.

## Techniques demandées

| Technique | État |
| --- | --- |
| Albédo | Existait sur les modèles ; ajouté aux constructions (neuf matières, `public/assets/textures/construction/`) |
| Instanciation GPU | Existait pour la foule ; étendue aux murs, bunkers et particules |
| Ombres portées | Existaient (bords doux) |
| Diffusion atmosphérique | Existait (ciel Rayleigh et Mie) |
| Diffusion sous la peau | Ajoutée : `SubsurfaceLight.js`. Approximation à une passe, pas une diffusion physique |
| Projections de particules | Ajoutées : `SprayBatch.js`, gouttes, éclats, fumées et taches par lots |
| Rayons de lumière | Existaient en Élevé et Ultra |
| Rendu filmique des tons | Existait (ACES) |

Les nuages de points sans image (lucioles, cendres, poussière du menu) étaient des carrés : ils sont ronds (`GlowTexture.js`).

## Modèles

- Trente pièces de décor et de véhicules, sculptées. Collisions et routes inchangées.
- Huit armures : Scar, Celtic, Chopper, Berserker, Tracker, Falconer, Greyback, Dek. Choix fait par défaut, l'auteur n'ayant pas donné de liste. Le boss Berserker porte la sienne.
- Visages : Ingénieur, Offspring, Working Joe, synthétique de combat. Paupières, narines, lèvres, oreilles. Visages inventés, sans ressemblance recherchée avec un acteur.

## Images

- `chasseurs-huit.jpg` : les huit, chargés par le jeu, lumière neutre.
- `chasseurs-mission.jpg` : trois d'entre eux dans AFF-05, AFF-14 et AFF-15, figés à l'arrivée.
- `decors-en-jeu.jpg` : quatre missions (AFF-01, 10, 14, 17), figées à l’arrivée.
- `visages.jpg` : les quatre fichiers livrés, vus de près (rendu Blender).

## Limites

- Aucune fidélité 1:1 n'est certifiée. Les armures sont des études faites de mémoire de silhouettes connues.
- Le corps sous l'armure reste partagé entre plusieurs chasseurs ; seule l'armure est propre.
- Les plaques sont rigides : elles suivent un os et peuvent traverser la peau dans une pose extrême.
- Fluidité et temps GPU non mesurés.

## Contrôles exécutés

- Suite Node en trois voies sur une copie sans Git : 2 445 réussis, 13 échecs. Douze sont des recettes qui demandent le dépôt Git : relancées dans le dépôt, vertes (74 réussis). Le treizième, la tempête de cendres, isolait une fonction qui utilise maintenant le point rond : test adapté, vert.
- Tests navigateur (`gameplay`, `browser`, `render-browser`), build, catalogue et suivi d'audit : verts.
