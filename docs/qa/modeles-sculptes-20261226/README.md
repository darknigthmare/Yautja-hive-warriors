# Modèles sculptés, 26 décembre 2026

Captures du jeu construit, rendu logiciel (SwiftShader), donc sans valeur pour la fluidité.

- `bataille-ruche.jpg` (AFF-14), `soldats-et-chasseurs.jpg` (AFF-09), `cooperation.jpg` (AFF-15) : opérations réelles, simulation avancée image par image.
- `reine-en-jeu.jpg` : la Reine ajoutée dans AFF-14 pour la capture, caméra déplacée d'un coup ; les guerriers proches montrent donc leur version lointaine.
- `chasseurs-jouables.jpg`, `boss-creatures.jpg`, `oeuf-avant-apres.jpg` : planches de contrôle.

Cause du héros « cubique » : corps et masque pesaient 88 Mo, et l'écran de chargement n'attend que 14 secondes. Ils pèsent maintenant 24 Mo et sont ouverts avant la mission (30 secondes au plus ; au-delà, le corps codé reste possible).

Méthode et limites de fidélité : [docs/MODELS-BLENDER.md](../../MODELS-BLENDER.md).
