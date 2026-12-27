# Modèles sculptés dans Blender

Tous les combattants visibles viennent de fichiers préparés par les scripts de `scripts/blender/` (module Python `bpy`, rendu Cycles sur processeur). Aucun service payant n'est appelé.

| Script | Produit |
| --- | --- |
| `bodies.py` | Castes de la ruche, chasseurs de clan ; point d'entrée de tous les corps d'armée (`python bodies.py <nom…>`) |
| `soldiers.py` | Soldats, gardes, androïdes |
| `beasts.py` | Molosse, faune, grandes proies, Kalisk, Vy'drach, loup, grizzly |
| `faces.py` | Visages glabres sculptés par masses fondues : Ingénieur, Offspring, Working Joe, synthétique de combat ; six visages de soldats (`TROOPERS`), répartis par métier dans `soldiers.py` |
| `oddities.py` | Ingénieur, Offspring, Trilobite, chestburster |
| `egg.py` | Œuf : coque et quatre lèvres que le jeu ouvre |
| `hunters.py` | Garde-robe des chasseurs : onze corps animés, masques, cape, trophées |
| `suits.py` | Armures propres à seize chasseurs, moulées sur leur corps ; une pièce par os (`python suits.py scar …`) |
| `decor.py` (`decorlib.py`, `decor_pieces.py`) | Kit de quarante pièces de décor, de galeries et de véhicules : `public/assets/decor/kit.bin` et `kit.json` |

## Règles

- Un corps d'armée : cinq niveaux de détail dans un GLB, textures WebP, sommets marqués bras/jambe/tronc (`_LIMB`). La marche vient de `js/graphics/Gait.js`, la même de près et dans la foule.
- `js/data/battleBodies.js` relie chaque type à son fichier, sa taille et sa teinte. `RARE_BODIES` n'est chargé que par les missions concernées.
- `js/data/hunterWardrobe.js` donne à chaque chasseur son corps, son masque, son dos et ses couleurs.
- `SUITS` (même fichier) nomme les seize armures : Scar, Celtic, Chopper, Berserker, Tracker, Falconer, Greyback, Dek, Ahab, Broken Tusk, Bad Blood, Big Mama, Enforcer, Kwei, Njohrr, l'Ancien d'AVP. `hangSuit` les attache aux os ; leurs couleurs sont peintes dans l'atelier et une tenue spéciale peut les recouvrir.
- Le décor sculpté garde les collisions et les routes : seule la forme visible change (`js/graphics/DecorKit.js`, `FramedBlocks.js`).
- Fichier absent, ou Node : le modèle écrit en code reste. Identité, collisions et combat ne lisent jamais ces modèles.
- Contrôle : `node --test tests/sculpted-models.test.js`.

## Fidélité

Compétence « fidelity-followers » appliquée en mode local. Rien ici n'est certifié 1:1.

- Études d'après les modèles du dépôt (eux-mêmes tirés de photos de figurines) : Reine, Prétorien, Predalien, Guerrier, Big Chap, Runner, Néomorphe, chasseurs.
- Reine : collerette agrandie et petits bras ajoutés d'après la silhouette de 1986 ; proportions non mesurées sur un original.
- Interprétations : castes issues des jeux, visages de l'Ingénieur, de l'Offspring et des androïdes, équipement des soldats.
- Armures des huit chasseurs et décors : études de silhouettes connues ou créations du jeu, sans mesure d'un original.
- Inventions assumées : faune et proies du mode Ascension.
- Onze corps servent à tous les chasseurs sans modèle propre ; les personnages connus seulement par un texte reçoivent un aspect stable mais non documenté.
