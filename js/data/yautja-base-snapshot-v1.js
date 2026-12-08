/* Generated from darknigthmare/Yautja_Base @ d12b87a12d94f50c77d2e2fc3d74c2521d346e18 (PR #7, 2026-12-07).
 * Offline documentary reference only; never modifies local IDs, stats, kits, saves or 1:1 status. */
export const YAUTJA_BASE_SNAPSHOT_V1 = {
  "schema": "yautja-base/snapshot-v1",
  "version": "0.1.0",
  "as_of": "2026-11-06",
  "dataset_sha256": "56c92bc4e1195e029b0d66a4a6b252dac441de5bcb053ef91edeac54f9efabc2",
  "policy": {
    "scope": "documentary-reference",
    "canon_universality_asserted": false,
    "visual_fidelity_verified": false,
    "gameplay_balance_included": false,
    "imports_are_not_runtime_installation": true,
    "consumer": "yautja-hive-warriors",
    "include_fan": false,
    "verified_only": false
  },
  "entities": [
    {
      "id": "yautja-culture-honor-code",
      "name": "Code d’honneur yautja — synthèse transversale à instruire",
      "kind": "culture",
      "aliases": [
        "Code de la chasse"
      ],
      "continuity": "multi-œuvres, non réconciliée",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987",
        "work-film-prey-2022",
        "work-film-badlands-2025",
        "work-print-prey-novel",
        "work-print-bad-blood"
      ],
      "source_ids": [],
      "verification": "to_verify",
      "summary": "Règles d’honneur souvent présentées comme communes à l’espèce; aucune source consultée par la base ne les établit encore œuvre par œuvre.",
      "traits": [
        {
          "label": "Règles déclarées par la Bible de La Longue Chasse",
          "value": "Épargner les femmes enceintes et les enfants, choisir des proies dignes, rester caché, armes égales, récupérer matériel et frères tombés, petits groupes, pas de meurtre de Yautja hors Bad Blood, pas d’hybridation (l. 234, d’après une page AvP Central non consultée ici).",
          "source_ids": [
            "src-project-long-chasse-bible-md"
          ],
          "verification": "to_verify"
        },
        {
          "label": "Interdit de la « viande molle » pour les non-initiés",
          "value": "La Bible l’attribue à « Prey » sans préciser le roman de 1994 ou le film de 2022 (l. 224, 408); la page fandom citée n’est pas consultée ici.",
          "source_ids": [
            "src-project-long-chasse-bible-md"
          ],
          "verification": "to_verify"
        }
      ],
      "visual_notes": [],
      "notes": "Fiche d’attente ouverte pour la lacune relevée par l’audit de La Longue Chasse (voir review-longue-chasse-honor-code-ranks). Cas locaux déjà documentés, à ne pas généraliser: yautja-film-sport-hunt-1987, yautja-film-earned-equipment, yautja-film-initiation-avp, yautja-print-tichinde. Correspondance ouverte: T_Y_HUNT_CODE (TCG).",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-culture-ranks",
      "name": "Rangs et titres yautja — synthèse transversale à instruire",
      "kind": "culture",
      "aliases": [],
      "continuity": "multi-œuvres, non réconciliée",
      "origin": "licensed",
      "work_ids": [
        "work-print-hunters-planet",
        "work-print-prey-novel",
        "work-film-avp-2004",
        "work-game-phg"
      ],
      "source_ids": [],
      "verification": "to_verify",
      "summary": "Hiérarchie de rangs (Unblooded, Young Blood, Blooded, Elite, Elder, Leader…) à reconstituer œuvre par œuvre; aucune échelle universelle n’est établie dans la base.",
      "traits": [
        {
          "label": "Échelle utilisée par la Bible de La Longue Chasse",
          "value": "Onze niveaux de Youngling à Black God (l. 339-355); la Bible déclare elle-même Adjudicator et Philosopher comme rangs du projet sans source canon (l. 357).",
          "source_ids": [
            "src-project-long-chasse-bible-md"
          ],
          "verification": "to_verify"
        },
        {
          "label": "Adjutant",
          "value": "La Bible attribue à Hunter’s Planet un Adjutant, second d’un Leader qui supervise les élèves (l. 224, 357); non relevé ici dans le roman.",
          "source_ids": [
            "src-project-long-chasse-bible-md"
          ],
          "verification": "to_verify"
        }
      ],
      "visual_notes": [],
      "notes": "Fiche d’attente ouverte pour la lacune relevée par l’audit de La Longue Chasse. Ne pas mapper un nom de rang sur un individu (voir review-generic-original-classes). Les classes PHG Elder, Father, etc. restent des profils de jeu distincts.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-alien-avp",
      "name": "Aliens de la pyramide",
      "kind": "species",
      "aliases": [
        "Xenomorphs"
      ],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp"
      ],
      "verification": "partial",
      "summary": "Créatures adverses présentes dans le rite de chasse.",
      "traits": [],
      "visual_notes": [],
      "notes": "Biologie détaillée à référencer dans Alien_Base avec le même contexte de continuité.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-anders",
      "name": "Anders",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok-wiki"
      ],
      "verification": "verified",
      "summary": "Fils accompagnant Ursa.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-anna",
      "name": "Anna",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87-wiki"
      ],
      "verification": "verified",
      "summary": "Humaine rencontrée par l’équipe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-baxley",
      "name": "Baxley",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Ancien militaire du groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-berserker",
      "name": "Berserker Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "Predators",
      "origin": "licensed",
      "work_ids": [
        "work-film-predators-2010"
      ],
      "source_ids": [
        "src-film-predators-wiki"
      ],
      "verification": "partial",
      "summary": "Chasseur dont le masque porte une mâchoire décorative.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation de production ou de référence ; ne pas en déduire un nom personnel, un clan ou une sous-espèce scientifique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-billy",
      "name": "Billy Sole",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87-wiki"
      ],
      "verification": "verified",
      "summary": "Pisteur du groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-biological-comparison",
      "name": "Comparaison biologique entre films",
      "kind": "biology",
      "aliases": [],
      "continuity": "Predator ; Predator 2 ; Predators ; The Predator ; Prey ; Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987",
        "work-film-predator-2-1990",
        "work-film-predators-2010",
        "work-film-the-predator-2018",
        "work-film-prey-2022",
        "work-film-badlands-2025"
      ],
      "source_ids": [],
      "verification": "to_verify",
      "summary": "Table de différences observées à construire à partir de plans et de sources de créateurs.",
      "traits": [],
      "visual_notes": [],
      "notes": "Pas de taille moyenne, durée de vie, immunité ou hiérarchie universelle sans preuve précise.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-biomask-1987",
      "name": "Masque du chasseur de 1987",
      "kind": "equipment",
      "aliases": [
        "Biomask",
        "Bio-helmet"
      ],
      "continuity": "Predator (1987)",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-supp-jungle"
      ],
      "verification": "partial",
      "summary": "Masque retiré avant le corps à corps avec Dutch.",
      "traits": [],
      "visual_notes": [],
      "notes": "Les modes de vision, interfaces et fonctions respiratoires doivent être documentés séparément ; le retrait seul ne les prouve pas.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-blain",
      "name": "Blain Cooper",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87-wiki"
      ],
      "verification": "verified",
      "summary": "Spécialiste des armes lourdes.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-boltgun-prey",
      "name": "Lance-projectiles du Feral",
      "kind": "weapon",
      "aliases": [
        "Bolt gun"
      ],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey-flintlock"
      ],
      "verification": "partial",
      "summary": "Ses projectiles convergent vers la visée laser du masque.",
      "traits": [],
      "visual_notes": [],
      "notes": "Décrire le comportement observé ; ne pas inventer portée ou technologie interne.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-bouvetoya",
      "name": "Bouvetøya dans AVP",
      "kind": "location",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-plot"
      ],
      "verification": "partial",
      "summary": "Île liée à la découverte de la structure enfouie.",
      "traits": [],
      "visual_notes": [],
      "notes": "Géographie fictionnelle du film ; ne pas en tirer une description historique réelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-bud",
      "name": "Bud",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-badlands-es"
      ],
      "verification": "partial",
      "summary": "Petit lié au Kalisk dans le récit.",
      "traits": [],
      "visual_notes": [],
      "notes": "Lien de parenté à confirmer par source primaire ou relevé du film.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-cantrell",
      "name": "Leona Cantrell",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-p2"
      ],
      "verification": "verified",
      "summary": "Personnage identifié dans une légende de photographie officielle.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-casey",
      "name": "Casey Bracket",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Biologiste appelée à examiner le chasseur capturé.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-cave-duel",
      "name": "Duel dans la grotte de cristal",
      "kind": "animation",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-cave"
      ],
      "verification": "partial",
      "summary": "Séquence combinant doublures numériques et effets de combat.",
      "traits": [],
      "visual_notes": [],
      "notes": "À annoter par gestes, appuis et plans avant adaptation jouable.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-celtic",
      "name": "Celtic",
      "kind": "character",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-wiki"
      ],
      "verification": "partial",
      "summary": "Un des chasseurs engagés dans le rite.",
      "traits": [],
      "visual_notes": [],
      "notes": "Nom de repérage à distinguer d’un nom prononcé dans le film.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-chopper",
      "name": "Chopper",
      "kind": "character",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-wiki"
      ],
      "verification": "partial",
      "summary": "Un des chasseurs engagés dans le rite.",
      "traits": [],
      "visual_notes": [],
      "notes": "Nom de repérage à distinguer d’un nom prononcé dans le film.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-city-hunter",
      "name": "City Hunter",
      "kind": "character",
      "aliases": [
        "Predator 2 Hunter"
      ],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-winston-p2"
      ],
      "verification": "verified",
      "summary": "Chasseur urbain dont tête et coloration diffèrent du premier costume.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation descriptive employée dans la documentation de production.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-classic",
      "name": "Classic Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "Predators",
      "origin": "licensed",
      "work_ids": [
        "work-film-predators-2010"
      ],
      "source_ids": [
        "src-film-predators-wiki"
      ],
      "verification": "partial",
      "summary": "Chasseur distingué des trois autres dans les crédits et références secondaires.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation de production ou de référence ; ne pas en déduire un nom personnel, un clan ou une sous-espèce scientifique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-cloak-1987",
      "name": "Camouflage du chasseur de 1987",
      "kind": "equipment",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87"
      ],
      "verification": "verified",
      "summary": "Dispositif permettant au chasseur de se dissimuler.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aucune durée, dépense d’énergie ou efficacité universelle n’est déduite du synopsis.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-comanche-prey",
      "name": "Communauté comanche de Prey",
      "kind": "faction",
      "aliases": [],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey"
      ],
      "verification": "verified",
      "summary": "Communauté humaine au centre de l’histoire.",
      "traits": [],
      "visual_notes": [],
      "notes": "Les détails culturels historiques exigent des sources comanches ; ne pas attribuer aux personnes réelles les inventions du film.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-combistick-p2",
      "name": "Combistick de Predator 2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-weapons-p2"
      ],
      "verification": "partial",
      "summary": "Arme de mêlée associée au City Hunter.",
      "traits": [],
      "visual_notes": [],
      "notes": "Fonction détaillée, matériaux et limites à relever dans le film ; aucune statistique de jeu transférée.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-coyle",
      "name": "Coyle",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Ancien militaire du groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dallas",
      "name": "Dallas",
      "kind": "character",
      "aliases": [],
      "continuity": "Aliens vs. Predator: Requiem",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-avpr-wiki"
      ],
      "verification": "verified",
      "summary": "Un des survivants quittant la ville en hélicoptère.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dek",
      "name": "Dek",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-badlands-disney"
      ],
      "verification": "verified",
      "summary": "Jeune chasseur exclu de son clan, engagé dans sa première chasse.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dek-clan",
      "name": "Clan de Dek",
      "kind": "faction",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-badlands"
      ],
      "verification": "partial",
      "summary": "Groupe dont le jeune chasseur est exclu.",
      "traits": [],
      "visual_notes": [],
      "notes": "Nom, étendue et hiérarchie complète non établis.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dek-digital-face",
      "name": "Visage numérique de Dek",
      "kind": "effect",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-badlands"
      ],
      "verification": "verified",
      "summary": "Visage et mandibules numériques complètent le costume pratique.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dek-mandibles",
      "name": "Animation des mandibules de Dek",
      "kind": "animation",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-badlands"
      ],
      "verification": "verified",
      "summary": "Les mandibules participent à une interprétation expressive.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dillon",
      "name": "Dillon",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87-wiki"
      ],
      "verification": "verified",
      "summary": "Membre du groupe associé à Dutch.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dissolving-liquid-wolf",
      "name": "Liquide dissolvant de Wolf",
      "kind": "equipment",
      "aliases": [
        "Solvant",
        "Dissolving liquid"
      ],
      "continuity": "Aliens vs. Predator: Requiem (2007)",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-supp-wolf"
      ],
      "verification": "partial",
      "summary": "Liquide utilisé pour supprimer des traces de Xénomorphes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Composition chimique inconnue ; aucune recette, sélectivité absolue ou vitesse universelle de dissolution déduite.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-drop-pod-1987",
      "name": "Capsule d’insertion de Predator",
      "kind": "vehicle",
      "aliases": [
        "Drop pod"
      ],
      "continuity": "Predator (1987)",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-supp-jungle"
      ],
      "verification": "partial",
      "summary": "Petit véhicule libéré vers la Terre à l’ouverture.",
      "traits": [],
      "visual_notes": [],
      "notes": "Fonction d’insertion décrite par une source secondaire ; pilotage, capacité, réemploi et désignation de classe restent à vérifier.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dual-plasmacasters-wolf",
      "name": "Double canon d’épaule de Wolf",
      "kind": "weapon",
      "aliases": [
        "Dual plasma cannons"
      ],
      "continuity": "Aliens vs. Predator: Requiem (2007)",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-supp-wolf-toy"
      ],
      "verification": "partial",
      "summary": "Deux canons figurent parmi les accessoires du produit Wolf.",
      "traits": [],
      "visual_notes": [],
      "notes": "Le produit confirme sa représentation commerciale ; implantation, emploi simultané et transformation éventuelle doivent être recoupés avec le film.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-dutch",
      "name": "Dutch",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87"
      ],
      "verification": "verified",
      "summary": "Chef de l’équipe militaire envoyée dans la jungle.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-earned-equipment",
      "name": "Équipement à gagner pour Dek",
      "kind": "culture",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-badlands-disney"
      ],
      "verification": "verified",
      "summary": "Dek n’a pas encore gagné camouflage et canon d’épaule.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle de son parcours dans ce film ; généralisation à tous les clans non démontrée.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-elder",
      "name": "Elder / Grayback",
      "kind": "character",
      "aliases": [
        "Grayback",
        "Elder Predator"
      ],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-winston-p2"
      ],
      "verification": "verified",
      "summary": "Ancien chasseur remettant un pistolet à Harrigan.",
      "traits": [],
      "visual_notes": [],
      "notes": "Le nom de repérage n’établit ni biographie complète ni identité commune avec chaque Elder des autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-elder-avp",
      "name": "Elder d’AVP",
      "kind": "character",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-plot"
      ],
      "verification": "partial",
      "summary": "Ancien reconnaissant Lex à la fin de l’affrontement.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité distincte de l’Elder de Predator 2 jusqu’à preuve contraire.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-elder-tusk",
      "name": "Vieillissement du masque de l’Elder",
      "kind": "effect",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-winston-p2"
      ],
      "verification": "verified",
      "summary": "Moule remanié et défense cassée servent à vieillir le personnage.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-emily",
      "name": "Emily McKenna",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Mère de Rory et épouse séparée de Quinn.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-falconer",
      "name": "Falconer Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "Predators",
      "origin": "licensed",
      "work_ids": [
        "work-film-predators-2010"
      ],
      "source_ids": [
        "src-film-predators-wiki"
      ],
      "verification": "partial",
      "summary": "Chasseur associé à un dispositif de reconnaissance volant.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation de production ou de référence ; ne pas en déduire un nom personnel, un clan ou une sous-espèce scientifique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-falconer-drone",
      "name": "Drone du Falconer",
      "kind": "equipment",
      "aliases": [],
      "continuity": "Predators",
      "origin": "licensed",
      "work_ids": [
        "work-film-predators-2010"
      ],
      "source_ids": [
        "src-film-predators-wiki"
      ],
      "verification": "partial",
      "summary": "Dispositif volant de reconnaissance.",
      "traits": [],
      "visual_notes": [],
      "notes": "Autonomie, capteurs et protocole de commande restent à documenter.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-feral",
      "name": "Feral Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey-flintlock"
      ],
      "verification": "partial",
      "summary": "Chasseur opposé à Naru et Taabe.",
      "traits": [],
      "visual_notes": [],
      "notes": "Feral est un nom de repérage ; il ne suffit pas à certifier une sous-espèce ou un rang.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-flintlock-p2",
      "name": "Pistolet à silex remis à Harrigan",
      "kind": "weapon",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-winston-p2"
      ],
      "verification": "verified",
      "summary": "Objet remis par l’Elder après le combat.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas reconstituer automatiquement toute sa trajectoire entre les œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-flintlock-prey",
      "name": "Pistolet Adolini dans Prey",
      "kind": "weapon",
      "aliases": [],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey-flintlock"
      ],
      "verification": "verified",
      "summary": "Pistolet à silex utilisé dans la confrontation finale.",
      "traits": [],
      "visual_notes": [],
      "notes": "Son rapprochement avec Predator 2 ne remplace pas une chaîne de provenance explicitement montrée.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-fugitive",
      "name": "Fugitive Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "partial",
      "summary": "Chasseur capturé après son arrivée sur Terre.",
      "traits": [],
      "visual_notes": [],
      "notes": "Les désignations Fugitive et Upgrade servent à distinguer les individus.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-game-preserve-planet",
      "name": "Planète de chasse de Predators",
      "kind": "location",
      "aliases": [],
      "continuity": "Predators",
      "origin": "licensed",
      "work_ids": [
        "work-film-predators-2010"
      ],
      "source_ids": [
        "src-film-predators"
      ],
      "verification": "verified",
      "summary": "Monde extraterrestre où le groupe humain est traqué.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aucun nom propre de planète n’est imposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-genetic-upgrade",
      "name": "Modification génétique dans The Predator",
      "kind": "biology",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18"
      ],
      "verification": "verified",
      "summary": "Les chasseurs du synopsis sont présentés comme améliorés génétiquement.",
      "traits": [],
      "visual_notes": [],
      "notes": "Proposition propre à ce film ; ne pas la rétroprojeter sur tous les individus.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-great-plains-prey",
      "name": "Grandes Plaines de Prey",
      "kind": "location",
      "aliases": [],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey"
      ],
      "verification": "verified",
      "summary": "Paysage associé aux chasseurs entourant Naru.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-grendel-king",
      "name": "Grendel King",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok-wiki"
      ],
      "verification": "partial",
      "summary": "Chasseur dirigeant les affrontements de l’arène.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation secondaire ; nom et rang à recouper avec crédits ou matériel officiel.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-gunnison",
      "name": "Gunnison dans Requiem",
      "kind": "location",
      "aliases": [],
      "continuity": "Aliens vs. Predator: Requiem",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-avpr-wiki"
      ],
      "verification": "verified",
      "summary": "Ville américaine touchée par la confrontation.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-harrigan",
      "name": "Mike Harrigan",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-p2"
      ],
      "verification": "verified",
      "summary": "Lieutenant du LAPD confronté à des morts liées à la guerre des gangs.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-hawkins",
      "name": "Rick Hawkins",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87-wiki"
      ],
      "verification": "verified",
      "summary": "Opérateur radio du groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-hounds-2018",
      "name": "Chiens des chasseurs de 2018",
      "kind": "species",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "partial",
      "summary": "Deux créatures canines accompagnent la poursuite.",
      "traits": [],
      "visual_notes": [],
      "notes": "Espèce, parenté avec les autres chiens de la franchise et taxonomie non établies.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-human-prey-2010",
      "name": "Groupe de proies humaines de Predators",
      "kind": "faction",
      "aliases": [],
      "continuity": "Predators",
      "origin": "licensed",
      "work_ids": [
        "work-film-predators-2010"
      ],
      "source_ids": [
        "src-film-predators"
      ],
      "verification": "verified",
      "summary": "Mercenaires, criminels et combattants composent l’essentiel du groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-initiation-avp",
      "name": "Rite de passage d’AVP",
      "kind": "culture",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp"
      ],
      "verification": "verified",
      "summary": "La chasse dans la pyramide participe à une initiation.",
      "traits": [],
      "visual_notes": [],
      "notes": "Rituel local à cette œuvre ; ne pas imposer ses règles à tous les Yautja.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-jungle-1987",
      "name": "Jungle de la mission de Dutch",
      "kind": "location",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87"
      ],
      "verification": "verified",
      "summary": "Cadre forestier tropical de la traque.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas confondre lieux de tournage et pays fictionnel ; Val Verde ne reçoit pas ici de statut confirmé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-jungle-hunter",
      "name": "Jungle Hunter",
      "kind": "character",
      "aliases": [
        "Predator (1987)"
      ],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87"
      ],
      "verification": "partial",
      "summary": "Chasseur extraterrestre camouflé poursuivant l’équipe de Dutch.",
      "traits": [],
      "visual_notes": [],
      "notes": "Jungle Hunter est une désignation de repérage ; la fiche officielle ne l’emploie pas comme nom prononcé dans le récit.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-kalisk",
      "name": "Kalisk",
      "kind": "species",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-badlands-disney"
      ],
      "verification": "partial",
      "summary": "Créature décrite comme presque impossible à tuer, recherchée par Dek.",
      "traits": [],
      "visual_notes": [],
      "notes": "La formule promotionnelle ne constitue pas une immortalité absolue ni une fiche de statistiques.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-kelly",
      "name": "Kelly O’Brien",
      "kind": "character",
      "aliases": [],
      "continuity": "Aliens vs. Predator: Requiem",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-avpr-wiki"
      ],
      "verification": "verified",
      "summary": "Militaire revenant auprès de sa famille.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-kenji",
      "name": "Kenji",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok-wiki"
      ],
      "verification": "verified",
      "summary": "Un des deux frères japonais.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-killer-pilot",
      "name": "Chasseur du segment aérien",
      "kind": "character",
      "aliases": [
        "Pilot Predator"
      ],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok"
      ],
      "verification": "partial",
      "summary": "Menace extraterrestre rencontrée par le pilote.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aliases de repérage à vérifier : la fiche officielle décrit les segments sans certifier ces noms. Ne pas confondre le chasseur viking avec Grendel King.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-killer-samurai",
      "name": "Chasseur du segment japonais",
      "kind": "character",
      "aliases": [
        "Ninja Predator"
      ],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok"
      ],
      "verification": "partial",
      "summary": "Adversaire extraterrestre dans le conflit entre les frères.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aliases de repérage à vérifier : la fiche officielle décrit les segments sans certifier ces noms. Ne pas confondre le chasseur viking avec Grendel King.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-killer-viking",
      "name": "Chasseur du segment viking",
      "kind": "character",
      "aliases": [
        "Grendel"
      ],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok"
      ],
      "verification": "partial",
      "summary": "Adversaire extraterrestre de la guerrière et de son fils.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aliases de repérage à vérifier : la fiche officielle décrit les segments sans certifier ces noms. Ne pas confondre le chasseur viking avec Grendel King.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-kiyoshi",
      "name": "Kiyoshi",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok-wiki"
      ],
      "verification": "verified",
      "summary": "Frère opposé à Kenji.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-kok-air-battle",
      "name": "Combat aérien de Killer of Killers",
      "kind": "animation",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok"
      ],
      "verification": "verified",
      "summary": "Affrontement animé entre pilote de guerre et menace extraterrestre.",
      "traits": [],
      "visual_notes": [],
      "notes": "Échelles, accélérations et mécanique du véhicule doivent venir d’un relevé de plans.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-kok-arena",
      "name": "Arène de Killer of Killers",
      "kind": "location",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok-ending"
      ],
      "verification": "partial",
      "summary": "Lieu où les survivants capturés sont amenés à combattre.",
      "traits": [],
      "visual_notes": [],
      "notes": "Localisation astronomique et organisation politique non établies.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-kok-stasis",
      "name": "Biostase des captifs",
      "kind": "equipment",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok-ending"
      ],
      "verification": "partial",
      "summary": "Conservation de combattants capturés avant leur réveil.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aucune durée maximale ou règle biologique universelle n’est déduite.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-kwei",
      "name": "Kwei",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-project"
      ],
      "verification": "partial",
      "summary": "Chasseur représenté aussi par une doublure numérique.",
      "traits": [],
      "visual_notes": [],
      "notes": "Lien familial et rôle détaillé non certifiés par cette seule source de fabrication.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-lambert",
      "name": "Jerry Lambert",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-p2"
      ],
      "verification": "verified",
      "summary": "Personnage identifié dans une légende de photographie officielle.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-lex",
      "name": "Alexa « Lex » Woods",
      "kind": "character",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-plot"
      ],
      "verification": "partial",
      "summary": "Membre de l’expédition, alliée à un chasseur.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-lex-recognition",
      "name": "Reconnaissance de Lex",
      "kind": "culture",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-plot"
      ],
      "verification": "partial",
      "summary": "Un ancien offre une lance après avoir reconnu son parcours.",
      "traits": [],
      "visual_notes": [],
      "notes": "Cas observé ; ne constitue pas un système de rangs universel.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-los-angeles-1997",
      "name": "Los Angeles en 1997",
      "kind": "location",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-p2-wiki"
      ],
      "verification": "verified",
      "summary": "Ville en canicule, traversée par un conflit entre gangs.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-lost-tribe",
      "name": "Groupe de chasseurs du vaisseau de Predator 2",
      "kind": "faction",
      "aliases": [
        "Lost Tribe",
        "Lost Predators"
      ],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-winston-p2"
      ],
      "verification": "partial",
      "summary": "Ensemble de chasseurs aux costumes et têtes différenciés.",
      "traits": [],
      "visual_notes": [],
      "notes": "Lost Tribe est une étiquette de repérage ; rangs et biographies individuelles ne sont pas établis par cette source.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-lynch",
      "name": "Lynch",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Ancien militaire du groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-mac",
      "name": "Mac Eliot",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87-wiki"
      ],
      "verification": "verified",
      "summary": "Membre de l’équipe militaire.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-mask-targeting-prey",
      "name": "Visée du masque du Feral",
      "kind": "equipment",
      "aliases": [],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey-flintlock"
      ],
      "verification": "verified",
      "summary": "Le masque fournit un point de guidage aux projectiles.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-medicomp-1987",
      "name": "Trousse de soins du chasseur de 1987",
      "kind": "equipment",
      "aliases": [
        "Medi-kit",
        "Medicomp"
      ],
      "continuity": "Predator (1987)",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-supp-jungle"
      ],
      "verification": "partial",
      "summary": "Matériel utilisé pour traiter une blessure à la jambe.",
      "traits": [],
      "visual_notes": [],
      "notes": "Medicomp est un alias documentaire. Pas de guérison instantanée, quantité de soins ou efficacité universelle déduite.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-molly",
      "name": "Molly O’Brien",
      "kind": "character",
      "aliases": [],
      "continuity": "Aliens vs. Predator: Requiem",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-avpr-wiki"
      ],
      "verification": "verified",
      "summary": "Fille de Kelly.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-mothership-1987",
      "name": "Vaisseau de l’ouverture de Predator",
      "kind": "vehicle",
      "aliases": [
        "Mothership"
      ],
      "continuity": "Predator (1987)",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-supp-jungle"
      ],
      "verification": "partial",
      "summary": "Vaisseau spatial lançant le petit véhicule vers la Terre.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aucune dimension, propulsion, classe ou identité avec d’autres vaisseaux de la franchise n’est certifiée.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-naru",
      "name": "Naru",
      "kind": "character",
      "aliases": [],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey"
      ],
      "verification": "verified",
      "summary": "Jeune guerrière comanche protégeant les siens contre le chasseur.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-nebraska",
      "name": "Nebraska Williams",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Ancien militaire du groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-netgun",
      "name": "Lance-filet",
      "kind": "weapon",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-weapons-p2"
      ],
      "verification": "partial",
      "summary": "Arme à filet associée au City Hunter.",
      "traits": [],
      "visual_notes": [],
      "notes": "Fonction détaillée, matériaux et limites à relever dans le film ; aucune statistique de jeu transférée.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-nettles",
      "name": "Nettles",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Pilote du groupe de vétérans.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-p2-mechanical-head",
      "name": "Tête mécanique de Predator 2",
      "kind": "effect",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-winston-p2"
      ],
      "verification": "verified",
      "summary": "Tête animatronique dédiée aux mouvements de bouche et à la parole.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-plasmacaster-1987",
      "name": "Canon d’épaule du chasseur de 1987",
      "kind": "weapon",
      "aliases": [
        "Shoulder cannon",
        "Plasmacaster"
      ],
      "continuity": "Predator (1987)",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-supp-jungle"
      ],
      "verification": "partial",
      "summary": "Arme utilisée contre l’équipe et pour se libérer d’un piège.",
      "traits": [],
      "visual_notes": [],
      "notes": "Plasmacaster est un alias de recherche ; portée, énergie et cadence restent non mesurées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-poncho",
      "name": "Jorge « Poncho » Ramirez",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87-wiki"
      ],
      "verification": "verified",
      "summary": "Spécialiste des explosifs.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-predalien",
      "name": "Predalien de Requiem",
      "kind": "species",
      "aliases": [],
      "continuity": "Aliens vs. Predator: Requiem",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-avpr-wiki"
      ],
      "verification": "partial",
      "summary": "Créature affrontée par Wolf dans Requiem.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas universaliser sa reproduction à tous les hybrides de jeux et comics.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-pyramid-avp",
      "name": "Pyramide antarctique d’AVP",
      "kind": "location",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp"
      ],
      "verification": "verified",
      "summary": "Structure ancienne automatisée abritant l’affrontement.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-quinn",
      "name": "Quinn McKenna",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Tireur d’élite impliqué dans la découverte extraterrestre.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-razor-whip-wolf",
      "name": "Fouet de Wolf",
      "kind": "weapon",
      "aliases": [
        "Razor whip",
        "Alien whip"
      ],
      "continuity": "Aliens vs. Predator: Requiem (2007)",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-supp-wolf"
      ],
      "verification": "partial",
      "summary": "Fouet employé pour déchirer un Xénomorphe.",
      "traits": [],
      "visual_notes": [],
      "notes": "Origine des matériaux, résistance à l’acide et mécanisme de stockage non établis. Les aliases ne constituent pas une preuve de fabrication biologique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-reference-archives",
      "name": "Costumes, masques et armes conservés",
      "kind": "effect",
      "aliases": [],
      "continuity": "Predator ; Predator 2 ; Predators ; The Predator ; Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987",
        "work-film-predator-2-1990",
        "work-film-predators-2010",
        "work-film-the-predator-2018",
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-archives"
      ],
      "verification": "verified",
      "summary": "Des archives matérielles ont été consultées pour préparer Badlands.",
      "traits": [],
      "visual_notes": [],
      "notes": "Référence de fidélité visuelle ; aucune autorisation de reproduction des assets n’est implicite.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-ricky",
      "name": "Ricky",
      "kind": "character",
      "aliases": [],
      "continuity": "Aliens vs. Predator: Requiem",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-avpr-wiki"
      ],
      "verification": "verified",
      "summary": "Un des survivants quittant la ville en hélicoptère.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-rory",
      "name": "Rory McKenna",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Fils de Quinn utilisant l’équipement reçu chez lui.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-royce",
      "name": "Royce",
      "kind": "character",
      "aliases": [],
      "continuity": "Predators",
      "origin": "licensed",
      "work_ids": [
        "work-film-predators-2010"
      ],
      "source_ids": [
        "src-film-predators"
      ],
      "verification": "verified",
      "summary": "Mercenaire devenu meneur réticent d’un groupe de combattants.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-scar",
      "name": "Scar",
      "kind": "character",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-wiki"
      ],
      "verification": "partial",
      "summary": "Chasseur central dans la rencontre avec l’expédition.",
      "traits": [],
      "visual_notes": [],
      "notes": "Nom de repérage à distinguer d’un nom prononcé dans le film.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-sebastian",
      "name": "Sebastian De Rosa",
      "kind": "character",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-plot"
      ],
      "verification": "partial",
      "summary": "Archéologue de l’expédition.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-self-destruct-1987",
      "name": "Autodestruction du chasseur de 1987",
      "kind": "equipment",
      "aliases": [
        "Self-destruct device",
        "Wrist bomb"
      ],
      "continuity": "Predator (1987)",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-supp-jungle"
      ],
      "verification": "partial",
      "summary": "Dispositif activé après la blessure mortelle du chasseur.",
      "traits": [],
      "visual_notes": [],
      "notes": "La puissance, le rayon et la nature nucléaire ne sont pas quantifiés ici. L’acte ne certifie pas un code obligatoire pour toute l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-sewers-avpr",
      "name": "Égouts de Requiem",
      "kind": "location",
      "aliases": [],
      "continuity": "Aliens vs. Predator: Requiem",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-avpr-wiki"
      ],
      "verification": "verified",
      "summary": "Lieu où Wolf recherche et affronte les créatures.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-shield-prey",
      "name": "Bouclier du Feral",
      "kind": "equipment",
      "aliases": [],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey-flintlock"
      ],
      "verification": "verified",
      "summary": "Protection de bras utilisée pour dévier les flèches de Taabe.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-ship-forcefield",
      "name": "Champ du vaisseau de The Predator",
      "kind": "equipment",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "partial",
      "summary": "Champ énergétique intervenant dans l’affrontement sur le vaisseau.",
      "traits": [],
      "visual_notes": [],
      "notes": "Fonction et géométrie exactes à vérifier sur séquence.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-ship-p2",
      "name": "Vaisseau de Predator 2",
      "kind": "vehicle",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-winston-p2"
      ],
      "verification": "partial",
      "summary": "Lieu de la rencontre finale entre Harrigan et les chasseurs.",
      "traits": [],
      "visual_notes": [],
      "notes": "Nom de classe, dimensions et propulsion non documentés.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-shuriken-wolf",
      "name": "Shuriken associé à Wolf",
      "kind": "weapon",
      "aliases": [
        "Throwing star"
      ],
      "continuity": "Aliens vs. Predator: Requiem (2007)",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-supp-wolf-toy"
      ],
      "verification": "partial",
      "summary": "Accessoire référencé dans la présentation d’une figurine Wolf.",
      "traits": [],
      "visual_notes": [],
      "notes": "Attestation produit dérivé : la séquence à l’écran, le déploiement et les propriétés de l’arme restent à vérifier. Ne pas fusionner automatiquement avec le smart disc.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-smart-disc-p2",
      "name": "Smart disc de Predator 2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-weapons-p2"
      ],
      "verification": "partial",
      "summary": "Arme de jet associée au City Hunter.",
      "traits": [],
      "visual_notes": [],
      "notes": "Fonction détaillée, matériaux et limites à relever dans le film ; aucune statistique de jeu transférée.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-sport-hunt-1987",
      "name": "Chasse sportive observée en 1987",
      "kind": "culture",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87"
      ],
      "verification": "verified",
      "summary": "Le synopsis décrit l’extraterrestre comme chassant pour le sport.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ce comportement local ne définit pas à lui seul un code universel de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-suit-1987",
      "name": "Interprétation en costume du Predator",
      "kind": "effect",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-p87-wiki"
      ],
      "verification": "verified",
      "summary": "Kevin Peter Hall interprète le chasseur en costume.",
      "traits": [],
      "visual_notes": [],
      "notes": "Fiche de production ; ce n’est pas une propriété biologique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-taabe",
      "name": "Taabe",
      "kind": "character",
      "aliases": [],
      "continuity": "Prey",
      "origin": "licensed",
      "work_ids": [
        "work-film-prey-2022"
      ],
      "source_ids": [
        "src-film-prey"
      ],
      "verification": "verified",
      "summary": "Personnage interprété par Dakota Beavers et identifié dans les photographies officielles.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-tessa",
      "name": "Tessa",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-badlands"
      ],
      "verification": "partial",
      "summary": "Personnage lié à une séquence de réparation chez Weyland-Yutani.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité et rôle narratif complet à recouper avec le film.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-thermal-mud",
      "name": "Boue et perception thermique",
      "kind": "equipment",
      "aliases": [],
      "continuity": "Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [],
      "verification": "to_verify",
      "summary": "Interaction à documenter par observation de séquence.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas transformer ce cas en immunité permanente ou en règle valable pour tous les capteurs.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-thia",
      "name": "Thia",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-badlands"
      ],
      "verification": "verified",
      "summary": "Synthétique Weyland-Yutani privée de la partie inférieure du corps.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-thia-repair",
      "name": "Dispositif de réparation de Thia",
      "kind": "equipment",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-badlands"
      ],
      "verification": "partial",
      "summary": "Dispositif de soin utilisé pour reconnecter les jambes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Fonction détaillée à relever dans la version finale du film.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-thia-rig",
      "name": "Mécanique corporelle de Thia",
      "kind": "animation",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-badlands"
      ],
      "verification": "verified",
      "summary": "La simulation articule colonne et hanches mécaniques.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-torres",
      "name": "John Torres",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok-wiki"
      ],
      "verification": "verified",
      "summary": "Mécanicien et pilote pendant la Seconde Guerre mondiale.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-tracker",
      "name": "Tracker Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "Predators",
      "origin": "licensed",
      "work_ids": [
        "work-film-predators-2010"
      ],
      "source_ids": [
        "src-film-predators-wiki"
      ],
      "verification": "partial",
      "summary": "Un des chasseurs identifiés dans la documentation secondaire.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation de production ou de référence ; ne pas en déduire un nom personnel, un clan ou une sous-espèce scientifique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-traeger",
      "name": "Will Traeger",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "verified",
      "summary": "Agent dirigeant les opérations de récupération.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-trophy-alien-skull",
      "name": "Crâne Alien de la salle des trophées",
      "kind": "equipment",
      "aliases": [],
      "continuity": "Predator 2",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-2-1990"
      ],
      "source_ids": [
        "src-film-winston-p2"
      ],
      "verification": "verified",
      "summary": "Trophée conçu comme clin d’œil à Alien et au rapprochement AVP.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-upgrade",
      "name": "Upgrade Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "The Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-the-predator-2018"
      ],
      "source_ids": [
        "src-film-p18-wiki"
      ],
      "verification": "partial",
      "summary": "Chasseur de grande taille éliminant le Fugitive.",
      "traits": [],
      "visual_notes": [],
      "notes": "Les désignations Fugitive et Upgrade servent à distinguer les individus.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-ursa",
      "name": "Ursa",
      "kind": "character",
      "aliases": [],
      "continuity": "Predator: Killer of Killers",
      "origin": "licensed",
      "work_ids": [
        "work-film-killer-of-killers-2025"
      ],
      "source_ids": [
        "src-film-kok-wiki"
      ],
      "verification": "verified",
      "summary": "Guerrière viking poursuivant une vengeance.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-weyland",
      "name": "Charles Bishop Weyland",
      "kind": "character",
      "aliases": [],
      "continuity": "Alien vs. Predator",
      "origin": "licensed",
      "work_ids": [
        "work-film-avp-2004"
      ],
      "source_ids": [
        "src-film-avp-wiki"
      ],
      "verification": "verified",
      "summary": "Organisateur de l’expédition vers la pyramide.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-weyland-yutani-badlands",
      "name": "Weyland-Yutani dans Badlands",
      "kind": "faction",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-badlands"
      ],
      "verification": "partial",
      "summary": "Organisation associée aux synthétiques et à leur réparation.",
      "traits": [],
      "visual_notes": [],
      "notes": "Un lien de marque ne fusionne pas automatiquement toutes les chronologies Alien et AVP.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-wolf",
      "name": "Wolf",
      "kind": "character",
      "aliases": [],
      "continuity": "Aliens vs. Predator: Requiem",
      "origin": "licensed",
      "work_ids": [
        "work-film-avpr-2007"
      ],
      "source_ids": [
        "src-film-avpr-faq"
      ],
      "verification": "partial",
      "summary": "Chasseur nettoyeur répondant à un signal de détresse.",
      "traits": [],
      "visual_notes": [],
      "notes": "Nom attribué au scénario selon une FAQ secondaire ; vérification du document primaire souhaitable.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-wristblades-1987",
      "name": "Lames de poignet du chasseur de 1987",
      "kind": "weapon",
      "aliases": [
        "Wristblades"
      ],
      "continuity": "Predator (1987)",
      "origin": "licensed",
      "work_ids": [
        "work-film-predator-1987"
      ],
      "source_ids": [
        "src-film-supp-jungle"
      ],
      "verification": "partial",
      "summary": "Lames utilisées au contact, notamment contre Dillon.",
      "traits": [],
      "visual_notes": [],
      "notes": "À relever dans le film pour longueur, nombre et déploiement ; aucune valeur de dégâts importée des jeux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-yautja-language-badlands",
      "name": "Langue yautja interprétée dans Badlands",
      "kind": "culture",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-badlands-language"
      ],
      "verification": "partial",
      "summary": "L’interprète de Dek a travaillé une langue yautja pour le film.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aucun dictionnaire ni grammaire complète n’est établi par cet article.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-film-yautja-prime",
      "name": "Yautja Prime",
      "kind": "location",
      "aliases": [],
      "continuity": "Predator: Badlands",
      "origin": "licensed",
      "work_ids": [
        "work-film-badlands-2025"
      ],
      "source_ids": [
        "src-film-yard-breakdown"
      ],
      "verification": "verified",
      "summary": "Environnement réalisé en images de synthèse pour Badlands.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas déduire carte planétaire, capitale ou régime politique de cette mention de production.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-bg386",
      "name": "BG-386 — AvP 2010",
      "kind": "location",
      "aliases": [],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-index"
      ],
      "verification": "partial",
      "summary": "Monde colonisé portant des ruines Yautja.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-dark",
      "name": "Dark — AvP 2010",
      "kind": "character",
      "aliases": [
        "Dark Predator"
      ],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-dark"
      ],
      "verification": "partial",
      "summary": "Protagoniste de la campagne Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "Nom tiré du skin multijoueur selon la source secondaire; personnage non nommé dans la campagne. Capture du menu multijoueur requise pour valider le libellé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-freyas-prospect",
      "name": "Freya’s Prospect — AvP 2010",
      "kind": "location",
      "aliases": [],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-store"
      ],
      "verification": "verified",
      "summary": "Colonie entourée de jungle et de marais.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-lord",
      "name": "Lord — AvP 2010",
      "kind": "character",
      "aliases": [],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-lord"
      ],
      "verification": "partial",
      "summary": "Ancien dont la mémoire et l’équipement interviennent dans la campagne.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation issue du skin multijoueur selon Xenopedia. Identification de sa parenté et de sa place historique à traiter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-lord-mask",
      "name": "Bio-casque de Lord — AvP 2010",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-lord"
      ],
      "verification": "partial",
      "summary": "Équipement ancien récupéré par le protagoniste.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-lord-sarcophagus",
      "name": "Sarcophage de Lord — AvP 2010",
      "kind": "location",
      "aliases": [],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-lord"
      ],
      "verification": "partial",
      "summary": "Sépulture rencontrée dans la campagne.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comparer le modèle du jeu aux concept arts; ne pas transférer automatiquement la latéralité du concept au modèle final.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-spartan",
      "name": "Spartan — AvP 2010",
      "kind": "character",
      "aliases": [],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-index"
      ],
      "verification": "partial",
      "summary": "Ancien encadrant l’épreuve du protagoniste.",
      "traits": [],
      "visual_notes": [],
      "notes": "Nom et titre à vérifier dans la version du jeu et ses menus.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-trophy-ambush",
      "name": "Chasse et trophées — AvP 2010",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-store"
      ],
      "verification": "verified",
      "summary": "Embuscades depuis les hauteurs et prises de trophées rapprochées.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-2010-young-blood-pack",
      "name": "Young Blood Pack — AvP 2010",
      "kind": "faction",
      "aliases": [],
      "continuity": "avp2010",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2010"
      ],
      "source_ids": [
        "src-game-avp2010-index"
      ],
      "verification": "partial",
      "summary": "Groupe de jeunes chasseurs impliqué dans l’infestation.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-charge-emitter",
      "name": "Charge Emitter — AvP2",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Outil électrique pour dispositifs humains.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-combistick",
      "name": "Combistick — AvP2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Lance de mêlée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-crouch-leap",
      "name": "Crouch Leap — AvP2",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Saut amplifié depuis la position accroupie.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-disc",
      "name": "Disc — AvP2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Disque avec rappel énergétique.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-energy-sift",
      "name": "Energy Sift — AvP2",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Régénération énergétique bruyante et visible.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-medicomp",
      "name": "Medicomp — AvP2",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Soins utilisant l’énergie.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-netgun",
      "name": "Netgun — AvP2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Filet pouvant être coupé.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-plasma-pistol",
      "name": "Plasma Pistol — AvP2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Tirs directs ou projectiles en cloche.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-plasmacaster",
      "name": "Plasmacaster — AvP2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Canon chargeable dépendant du mode de vision.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-prince",
      "name": "Prince — AvP2",
      "kind": "character",
      "aliases": [
        "The Prince"
      ],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-prince"
      ],
      "verification": "partial",
      "summary": "Protagoniste de la campagne Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "Surnom référencé par les guides. Rang royal ou naissance princière non établis et non importés.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-remote-bomb",
      "name": "Remote Bomb — AvP2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Charge à déclenchement distant.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-speargun",
      "name": "Speargun — AvP2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Tir simple ou triple.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-vision-em",
      "name": "Electromagnetic mode — AvP2",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Vision adaptée aux Aliens.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-vision-predtech",
      "name": "PredTech mode — AvP2",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Vision adaptée aux Predators.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-vision-thermal",
      "name": "Thermal mode — AvP2",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Vision adaptée aux humains.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-avp2-wristblades",
      "name": "Wristblades — AvP2",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-2001",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-2001"
      ],
      "source_ids": [
        "src-game-avp2-manual"
      ],
      "verification": "verified",
      "summary": "Lames à attaque chargée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation et comportement du manuel, pages 31–34; valeurs d’équilibrage exclues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-alien-stalker",
      "name": "Stalker Alien — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Ennemi courant.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-alien-warrior",
      "name": "Warrior Alien — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Ennemi courant.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-arachnoid",
      "name": "Arachnoid — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-neca-aliens"
      ],
      "verification": "verified",
      "summary": "Adversaire Alien du jeu arcade.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante d’ennemi, pas espèce biologique universelle. Référence NECA sous licence confirme l’origine arcade; comportement à relever sur la borne.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-chestburster",
      "name": "Chestburster — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Petite forme Alien.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-chrysalis",
      "name": "Chrysalis — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-neca-aliens"
      ],
      "verification": "verified",
      "summary": "Adversaire Alien du jeu arcade.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante d’ennemi, pas espèce biologique universelle. Référence NECA sous licence confirme l’origine arcade; comportement à relever sur la borne.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-defender",
      "name": "Defender — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Variante bloquant des attaques.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-dutch",
      "name": "Major Dutch Schaefer — Capcom arcade",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-avp-arcade"
      ],
      "verification": "partial",
      "summary": "Combattant jouable doté d’un bras cybernétique.",
      "traits": [],
      "visual_notes": [],
      "notes": "Version arcade autonome. Dutch arcade ne doit pas remplacer Dutch cinéma; identité visuelle à vérifier sur les sprites et l’écran de sélection originaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-facehugger",
      "name": "Facehugger — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Parasite ennemi.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-hunter",
      "name": "Predator Hunter — Capcom arcade",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-avp-arcade"
      ],
      "verification": "partial",
      "summary": "L’un des deux Predators jouables.",
      "traits": [],
      "visual_notes": [],
      "notes": "Version arcade autonome. Dutch arcade ne doit pas remplacer Dutch cinéma; identité visuelle à vérifier sur les sprites et l’écran de sélection originaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-hunter-caster",
      "name": "Canon d’épaule du Hunter — Capcom arcade",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Arme secondaire.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-hunter-dash-kick",
      "name": "Dash Kick du Hunter — Capcom arcade",
      "kind": "animation",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Attaque après déplacement rapide.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-hunter-polearm",
      "name": "Arme d’hast du Hunter — Capcom arcade",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Arme de mêlée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-hunter-uppercut",
      "name": "Uppercut du Hunter — Capcom arcade",
      "kind": "animation",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Mouvement offensif.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-hunter-wall-jump",
      "name": "Saut mural du Hunter — Capcom arcade",
      "kind": "animation",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Déplacement depuis une paroi.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-infectoid",
      "name": "Infectoid — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Humain infecté.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-linn",
      "name": "Linn Kurosawa — Capcom arcade",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-avp-arcade"
      ],
      "verification": "partial",
      "summary": "Lieutenant humaine jouable équipée d’une katana.",
      "traits": [],
      "visual_notes": [],
      "notes": "Version arcade autonome. Dutch arcade ne doit pas remplacer Dutch cinéma; identité visuelle à vérifier sur les sprites et l’écran de sélection originaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-mad-predator",
      "name": "Mad Predator — Capcom arcade",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Boss Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-power-loader",
      "name": "Power Loader — Capcom arcade",
      "kind": "vehicle",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Adversaire mécanisé.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-pulse-rifle",
      "name": "Pulse Rifle — Capcom arcade",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Arme ramassable.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-queen",
      "name": "Alien Queen — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Boss reine.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-razor-claws",
      "name": "Razor Claws — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-neca-aliens"
      ],
      "verification": "verified",
      "summary": "Adversaire Alien du jeu arcade.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante d’ennemi, pas espèce biologique universelle. Référence NECA sous licence confirme l’origine arcade; comportement à relever sur la borne.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-rogue-marines",
      "name": "Soldats adverses — Capcom arcade",
      "kind": "faction",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Humains armés.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-smartgun",
      "name": "Smartgun — Capcom arcade",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Arme ramassable.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-smasher",
      "name": "Smasher — Capcom arcade",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-capcom-hunter-guide"
      ],
      "verification": "partial",
      "summary": "Variante chargeant sa cible.",
      "traits": [],
      "visual_notes": [],
      "notes": "Index du guide joueur. Noms, palettes, hitboxes et sprites à vérifier sur une révision identifiée; aucun chiffre de combat transposé.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-capcom-warrior",
      "name": "Predator Warrior — Capcom arcade",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-capcom-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-capcom-1994"
      ],
      "source_ids": [
        "src-game-avp-arcade"
      ],
      "verification": "partial",
      "summary": "L’un des deux Predators jouables.",
      "traits": [],
      "visual_notes": [],
      "notes": "Version arcade autonome. Dutch arcade ne doit pas remplacer Dutch cinéma; identité visuelle à vérifier sur les sprites et l’écran de sélection originaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-cloak-weapons",
      "name": "Armes et camouflage — AvP Classic",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-avp-classic-manual"
      ],
      "verification": "verified",
      "summary": "Wristblades et Plasmacaster utilisables camouflé dans cette édition.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-disc",
      "name": "Disc — AvP Classic",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-avp-classic-manual"
      ],
      "verification": "verified",
      "summary": "Disque guidé; rappel consommant de l’énergie.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-field-energy",
      "name": "Field Energy — AvP Classic",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-avp-classic-manual"
      ],
      "verification": "verified",
      "summary": "Réserve énergétique partagée entre équipements.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-grappling-hook",
      "name": "Grappling Hook — AvP Classic",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-avp-classic-manual"
      ],
      "verification": "verified",
      "summary": "Grappin réservé à certains épisodes bonus.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-medicomp",
      "name": "MediComp — AvP Classic",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-avp-classic-manual"
      ],
      "verification": "verified",
      "summary": "Soins et extinction des flammes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-plasma-pistol",
      "name": "Plasma Pistol — AvP Classic",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-avp-classic-manual"
      ],
      "verification": "verified",
      "summary": "Arme consommant l’énergie commune.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-plasmacaster",
      "name": "Plasmacaster — AvP Classic",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-avp-classic-manual"
      ],
      "verification": "verified",
      "summary": "Canon couplé aux modes de vision.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-speargun",
      "name": "Speargun — AvP Classic",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-classic-manual-archive"
      ],
      "verification": "verified",
      "summary": "Arme tirant des éclats métalliques.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-classic-wristblades",
      "name": "Wristblades — AvP Classic",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-gold-2000",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-gold-2000"
      ],
      "source_ids": [
        "src-game-avp-classic-manual"
      ],
      "verification": "verified",
      "summary": "Lames de mêlée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Comportement décrit par le manuel de Classic; ne pas déduire la même règle pour AvP2 ou PHG.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-alien-vision",
      "name": "Vision Alien — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-arsenal"
      ],
      "verification": "partial",
      "summary": "Mode de vision recensé.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-borgia-industries",
      "name": "Borgia Industries — Concrete Jungle",
      "kind": "faction",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-index"
      ],
      "verification": "partial",
      "summary": "Entreprise impliquée dans l’exploitation de technologie Yautja.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-bruno-borgia",
      "name": "Bruno Borgia — Concrete Jungle",
      "kind": "character",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-index"
      ],
      "verification": "partial",
      "summary": "Chef mafieux rencontré par Scarface.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-combistick",
      "name": "Combistick — Concrete Jungle",
      "kind": "weapon",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough"
      ],
      "verification": "partial",
      "summary": "Lance utilisée notamment face aux Aliens.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-fire-mine",
      "name": "Fire Mine — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-arsenal"
      ],
      "verification": "partial",
      "summary": "Mine recensée dans l’index secondaire.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-glaive",
      "name": "Glaive — Concrete Jungle",
      "kind": "weapon",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough2"
      ],
      "verification": "partial",
      "summary": "Arme récupérable dans la campagne.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-hunter-borgia",
      "name": "Hunter Borgia — Concrete Jungle",
      "kind": "character",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-index"
      ],
      "verification": "partial",
      "summary": "Adversaire hybride de Scarface.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-isabella-borgia",
      "name": "Isabella Borgia / MOTHER — Concrete Jungle",
      "kind": "character",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-index"
      ],
      "verification": "partial",
      "summary": "Personnage lié au système de contrôle de Neonopolis.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-long-spear",
      "name": "Long Spear — Concrete Jungle",
      "kind": "character",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-xenopedia"
      ],
      "verification": "partial",
      "summary": "Yautja modifié affrontant Scarface.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-lucretia-borgia",
      "name": "Lucretia Borgia — Concrete Jungle",
      "kind": "character",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-index"
      ],
      "verification": "partial",
      "summary": "Dirigeante de Borgia Industries.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-maul",
      "name": "Maul — Concrete Jungle",
      "kind": "weapon",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-neca"
      ],
      "verification": "verified",
      "summary": "Arme de Scarface reproduite par NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-medicomp",
      "name": "Medicomp — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough"
      ],
      "verification": "partial",
      "summary": "Équipement de soins collecté en campagne.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-neonopolis",
      "name": "Neonopolis — Concrete Jungle",
      "kind": "location",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-neca"
      ],
      "verification": "verified",
      "summary": "Ville de la chasse de Scarface.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-neuro-scan",
      "name": "Neuro Scan — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough"
      ],
      "verification": "partial",
      "summary": "Identification de cibles humaines.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-new-way-city",
      "name": "New Way City — Concrete Jungle",
      "kind": "location",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-index"
      ],
      "verification": "partial",
      "summary": "Ville antérieure à Neonopolis.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-plasma-mine",
      "name": "Plasma Mine — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-arsenal"
      ],
      "verification": "partial",
      "summary": "Mine recensée dans l’index secondaire.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-plasmacaster",
      "name": "Plasmacaster — Concrete Jungle",
      "kind": "weapon",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough"
      ],
      "verification": "partial",
      "summary": "Canon d’épaule avec tir chargé.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-pulse-mine",
      "name": "Pulse Mine — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough"
      ],
      "verification": "partial",
      "summary": "Mine utilisée pour entraver des groupes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-scarface",
      "name": "Scarface — Concrete Jungle",
      "kind": "character",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-neca"
      ],
      "verification": "verified",
      "summary": "Chasseur exilé revenant récupérer sa technologie dérobée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-smart-disc",
      "name": "Smart Disc — Concrete Jungle",
      "kind": "weapon",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough2"
      ],
      "verification": "partial",
      "summary": "Disque mentionné dans les améliorations.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-sonic-mine",
      "name": "Sonic Mine — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough"
      ],
      "verification": "partial",
      "summary": "Mine utilisée pour entraver des groupes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-speargun",
      "name": "Spear Gun — Concrete Jungle",
      "kind": "weapon",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-neca"
      ],
      "verification": "verified",
      "summary": "Arme de Scarface reproduite par NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-stone-heart",
      "name": "Stone Heart — Concrete Jungle",
      "kind": "character",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-xenopedia"
      ],
      "verification": "partial",
      "summary": "Yautja modifié affrontant Scarface.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-swift-knife",
      "name": "Swift Knife — Concrete Jungle",
      "kind": "character",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-xenopedia"
      ],
      "verification": "partial",
      "summary": "Yautja modifié affrontant Scarface.",
      "traits": [],
      "visual_notes": [],
      "notes": "Personnage ou lieu de Concrete Jungle (jeu 2005); identité et scènes à rattacher à un chapitre/capture avant adaptation 1:1.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-thermal-vision",
      "name": "Vision thermique — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-arsenal"
      ],
      "verification": "partial",
      "summary": "Mode de vision recensé.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-vocal-mimicry",
      "name": "Vocal Mimicry — Concrete Jungle",
      "kind": "equipment",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough"
      ],
      "verification": "partial",
      "summary": "Reproduction de conversations pour attirer des gardes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-concrete-wristblades",
      "name": "Wristblades — Concrete Jungle",
      "kind": "weapon",
      "aliases": [],
      "continuity": "concrete-jungle",
      "origin": "licensed",
      "work_ids": [
        "work-game-concrete-jungle"
      ],
      "source_ids": [
        "src-game-concrete-walkthrough"
      ],
      "verification": "partial",
      "summary": "Lames de mêlée du protagoniste.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé secondaire du jeu; vérifier graphisme, intitulé, animation et conditions dans la version choisie.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-evolution-jungle-clan",
      "name": "Jungle Hunter Clan — Evolution",
      "kind": "faction",
      "aliases": [],
      "continuity": "avp-evolution",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-evolution"
      ],
      "source_ids": [
        "src-game-avp-evolution-story"
      ],
      "verification": "verified",
      "summary": "Clan menacé par les Super Predators.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-evolution-super-predators",
      "name": "Super Predators — Evolution",
      "kind": "faction",
      "aliases": [],
      "continuity": "avp-evolution",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-evolution"
      ],
      "source_ids": [
        "src-game-avp-evolution-story"
      ],
      "verification": "verified",
      "summary": "Adversaires utilisant les Aliens contre le clan rival.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-bleeder-spears",
      "name": "Bleeder Spears — Extinction",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Amélioration du Stalker.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-brawler",
      "name": "Brawler — Extinction",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Combattant aux lames de poignet.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-disc-master",
      "name": "Disc Master — Extinction",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Spécialiste des disques.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-honor-economy",
      "name": "Économie d’honneur — Extinction",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Récompenses liées aux ennemis et trophées collectés.",
      "traits": [],
      "visual_notes": [],
      "notes": "Unité ou mécanique de RTS. Ces classes ne définissent pas une taxonomie universelle de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-hunter",
      "name": "Hunter — Extinction",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-creator"
      ],
      "verification": "verified",
      "summary": "Unité à distance bénéficiant des visions améliorées.",
      "traits": [],
      "visual_notes": [],
      "notes": "Unité ou mécanique de RTS. Ces classes ne définissent pas une taxonomie universelle de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-military-blazer",
      "name": "Military Blazer — Extinction",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-creator"
      ],
      "verification": "verified",
      "summary": "Unité militaire nouvelle identifiée par les concepteurs.",
      "traits": [],
      "visual_notes": [],
      "notes": "Unité ou mécanique de RTS. Ces classes ne définissent pas une taxonomie universelle de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-military-hydra",
      "name": "Military Hydra — Extinction",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-creator"
      ],
      "verification": "verified",
      "summary": "Unité militaire nouvelle identifiée par les concepteurs.",
      "traits": [],
      "visual_notes": [],
      "notes": "Unité ou mécanique de RTS. Ces classes ne définissent pas une taxonomie universelle de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-nanovibronic",
      "name": "Nanovibronic Edge — Extinction",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Amélioration des disques.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-omni-caster",
      "name": "Omni Caster — Extinction",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Amélioration du Hunter.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-phoenix-armor",
      "name": "Phoenix Armor — Extinction",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Armure associée au Spear Master.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-plasma-glaive",
      "name": "Plasma Glaive — Extinction",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Amélioration du Spear Master.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-predgun",
      "name": "PredGun — Extinction",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-creator"
      ],
      "verification": "verified",
      "summary": "Système nouveau identifié par les concepteurs.",
      "traits": [],
      "visual_notes": [],
      "notes": "Unité ou mécanique de RTS. Ces classes ne définissent pas une taxonomie universelle de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-shrine",
      "name": "Shrine — Extinction",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Sanctuaire mobile utilisé pour renforts et améliorations.",
      "traits": [],
      "visual_notes": [],
      "notes": "Unité ou mécanique de RTS. Ces classes ne définissent pas une taxonomie universelle de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-spear-master",
      "name": "Spear Master — Extinction",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Spécialiste de la lance.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-stalker",
      "name": "Stalker — Extinction",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-creator"
      ],
      "verification": "verified",
      "summary": "Unité à distance bénéficiant des visions améliorées.",
      "traits": [],
      "visual_notes": [],
      "notes": "Unité ou mécanique de RTS. Ces classes ne définissent pas une taxonomie universelle de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-vanguard",
      "name": "Vanguard — Extinction",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-creator"
      ],
      "verification": "verified",
      "summary": "Unité nouvelle identifiée par les concepteurs.",
      "traits": [],
      "visual_notes": [],
      "notes": "Unité ou mécanique de RTS. Ces classes ne définissent pas une taxonomie universelle de l’espèce.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-extinction-vydrach",
      "name": "Vy’drach — Extinction",
      "kind": "species",
      "aliases": [],
      "continuity": "avp-extinction",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-extinction"
      ],
      "source_ids": [
        "src-game-avp-extinction-units"
      ],
      "verification": "partial",
      "summary": "Créature mentionnée dans la description de l’armure.",
      "traits": [],
      "visual_notes": [],
      "notes": "Relevé de l’encyclopédie du jeu via une source secondaire; détails et capacités à confirmer directement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-fortnite-biohelmet",
      "name": "Bio-helmet Online — Fortnite",
      "kind": "animation",
      "aliases": [],
      "continuity": "fortnite-predator",
      "origin": "licensed",
      "work_ids": [
        "work-game-fortnite-predator"
      ],
      "source_ids": [
        "src-game-fortnite-predator"
      ],
      "verification": "verified",
      "summary": "Emote intégrée à la tenue Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-fortnite-outfit",
      "name": "Predator Outfit — Fortnite",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "fortnite-predator",
      "origin": "licensed",
      "work_ids": [
        "work-game-fortnite-predator"
      ],
      "source_ids": [
        "src-game-fortnite-predator"
      ],
      "verification": "verified",
      "summary": "Tenue débloquée via Jungle Hunter Quests.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-fortnite-stronghold",
      "name": "Stealthy Stronghold — Fortnite",
      "kind": "location",
      "aliases": [],
      "continuity": "fortnite-predator",
      "origin": "licensed",
      "work_ids": [
        "work-game-fortnite-predator"
      ],
      "source_ids": [
        "src-game-fortnite-predator"
      ],
      "verification": "verified",
      "summary": "Lieu associé à l’arrivée du Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-gb-alpha-centauri3",
      "name": "Alpha Centauri 3 — The Last of His Clan",
      "kind": "location",
      "aliases": [],
      "continuity": "avp-last-clan-1993",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-last-clan-1993"
      ],
      "source_ids": [
        "src-game-avp-gb"
      ],
      "verification": "partial",
      "summary": "Planète de la chasse du survivant.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-gb-last-predator",
      "name": "Dernier survivant du clan — Game Boy",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-last-clan-1993",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-last-clan-1993"
      ],
      "source_ids": [
        "src-game-avp-gb"
      ],
      "verification": "partial",
      "summary": "Predator anonyme recherchant la reine responsable de l’infestation.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-ghosts-predator-form",
      "name": "Forme Predator — Call of Duty: Ghosts",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "ghosts-predator",
      "origin": "licensed",
      "work_ids": [
        "work-game-ghosts-predator"
      ],
      "source_ids": [
        "src-game-ghosts-predator"
      ],
      "verification": "verified",
      "summary": "Transformation obtenue par un Field Order de Ruins.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-ghosts-ruins",
      "name": "Ruins — Call of Duty: Ghosts",
      "kind": "location",
      "aliases": [],
      "continuity": "ghosts-predator",
      "origin": "licensed",
      "work_ids": [
        "work-game-ghosts-predator"
      ],
      "source_ids": [
        "src-game-ghosts-predator"
      ],
      "verification": "verified",
      "summary": "Carte mexicaine du crossover.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-audio-analyzer",
      "name": "Audio Waveform Analyzer — Jaguar",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Indicateur sonore du bio-casque.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-camp-golgotha",
      "name": "Camp Golgotha — Jaguar",
      "kind": "location",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Base d’entraînement coloniale du scénario.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-combistick",
      "name": "Combi-Stick — Jaguar",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Arme débloquée par honneur.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-health-pak",
      "name": "Health-Pak — Jaguar",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Réserve de soins utilisable pendant l’épreuve.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-honor",
      "name": "Points d’honneur — Jaguar",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Les éliminations sous camouflage font perdre des points dans cette version.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-shoulder-cannon",
      "name": "Shoulder Cannon — Jaguar",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Arme énergétique débloquée par honneur.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-smart-disk",
      "name": "Smart Disk — Jaguar",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Disques spéciaux fournis pour l’épreuve.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-spectrum",
      "name": "Multispectrum Filter — Jaguar",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Filtres visuels liés au camouflage dans ce jeu.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-wrist-blade",
      "name": "Wrist Blade — Jaguar",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Arme de départ.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-jaguar-young-warrior",
      "name": "Jeune guerrier de l’épreuve — Jaguar",
      "kind": "character",
      "aliases": [],
      "continuity": "avp-jaguar-1994",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-jaguar-1994"
      ],
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified",
      "summary": "Predator anonyme accomplissant une épreuve pour les anciens.",
      "traits": [],
      "visual_notes": [],
      "notes": "Règle propre à la version Atari Jaguar; ne pas généraliser aux autres œuvres.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-mkx-guest",
      "name": "Predator — Mortal Kombat X",
      "kind": "character",
      "aliases": [],
      "continuity": "mkx-predator",
      "origin": "licensed",
      "work_ids": [
        "work-game-mkx-predator"
      ],
      "source_ids": [
        "src-game-mkx-predator"
      ],
      "verification": "verified",
      "summary": "Combattant invité proposé comme DLC.",
      "traits": [],
      "visual_notes": [],
      "notes": "Crossover licencié; feats, fatalités et cosmologie MK ne deviennent pas des faits communs de Predator.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-alpha-sickle",
      "name": "Alpha Sickle — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-city116"
      ],
      "verification": "verified",
      "summary": "Faucille mentionnée dans le rééquilibrage du patch 1.16.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-ancient-disc",
      "name": "Ancient Disc — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-225"
      ],
      "verification": "verified",
      "summary": "Variante visuelle du Smart Disc associée à Cleopatra.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-battle-axe",
      "name": "Battle Axe — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-viking208"
      ],
      "verification": "verified",
      "summary": "Hache introduite avec Viking.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-bear-trap",
      "name": "Bear Trap — PHG",
      "kind": "equipment",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-feral310"
      ],
      "verification": "verified",
      "summary": "Piège déployable attesté par le patch 3.1.0.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-chain-whip",
      "name": "Chain Whip — PHG",
      "kind": "equipment",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-oni"
      ],
      "verification": "verified",
      "summary": "Équipement attirant une cible pour désorganiser son groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-alpha",
      "name": "Alpha Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-alpha114"
      ],
      "verification": "verified",
      "summary": "Classe déblocable annoncée dans le patch 1.14.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-amazon",
      "name": "Amazon Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party2"
      ],
      "verification": "verified",
      "summary": "Chasseuse associée aux jungles brésiliennes dans la présentation du DLC.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-anubis",
      "name": "Anubis Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-anubis"
      ],
      "verification": "verified",
      "summary": "Chasseur présenté comme prédécesseur de Cleopatra dans ce DLC.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-berserker",
      "name": "Berserker — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Classe lourde, résistante, favorisant le corps à corps.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-bionic",
      "name": "Bionic Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-bionic242"
      ],
      "verification": "verified",
      "summary": "Classe cybernétique du patch 2.42.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-captured",
      "name": "Captured Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party1"
      ],
      "verification": "verified",
      "summary": "Adaptation du prisonnier de la planète de chasse.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-celtic",
      "name": "Celtic Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party3"
      ],
      "verification": "verified",
      "summary": "Adaptation de Celtic dans Hunting Party 3.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-chopper",
      "name": "Chopper Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party3"
      ],
      "verification": "verified",
      "summary": "Adaptation de Chopper dans Hunting Party 3.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-city-hunter-97",
      "name": "City Hunter 97 — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-home"
      ],
      "verification": "verified",
      "summary": "Adaptation jouable du chasseur de Predator 2.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-cleopatra",
      "name": "Cleopatra Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-cleopatra"
      ],
      "verification": "verified",
      "summary": "Chasseuse ayant vaincu Dutch dans le récit de PHG.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-elder",
      "name": "Elder Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-june2020"
      ],
      "verification": "verified",
      "summary": "Classe obtenue historiquement au niveau 150.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-emissary",
      "name": "Emissary Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-home"
      ],
      "verification": "verified",
      "summary": "Classe DLC à équipement inspiré des combattants humains.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-exalted",
      "name": "Exalted Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exalted"
      ],
      "verification": "verified",
      "summary": "Chasseuse adoptant l’ornementation de lames prises comme trophées.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-exiled",
      "name": "Exiled Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-home"
      ],
      "verification": "verified",
      "summary": "Chasseur banni du DLC; arme Hook proposée comme variante.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-falconer",
      "name": "Falconer Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party1"
      ],
      "verification": "verified",
      "summary": "Membre du premier ensemble Hunting Party.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-father",
      "name": "Father Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-father"
      ],
      "verification": "verified",
      "summary": "Chef Elder de clan présenté comme strict partisan du Codex.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-feral",
      "name": "Feral Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-feral300"
      ],
      "verification": "verified",
      "summary": "Classe accompagnant la mise à jour de nouvelle génération.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-gladiator",
      "name": "Gladiator Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-gladiator"
      ],
      "verification": "verified",
      "summary": "Chasseur inspiré des gladiateurs; DLC annoncé le 10 décembre 2024.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-hunter",
      "name": "Hunter — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Classe polyvalente aux caractéristiques équilibrées.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-jotun",
      "name": "Jotun Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-jotun"
      ],
      "verification": "verified",
      "summary": "Chasseur brutal doté d’une prothèse remplaçant une main.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-jungle-hunter-87",
      "name": "Jungle Hunter 87 — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-225"
      ],
      "verification": "verified",
      "summary": "Variante de personnage attestée dans les notes de mise à jour.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-mr-black",
      "name": "Mr. Black Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party1"
      ],
      "verification": "verified",
      "summary": "Adaptation de Berserker dans le premier Hunting Party.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-oni",
      "name": "Oni Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-oni"
      ],
      "verification": "verified",
      "summary": "Chasseur furtif ayant conçu le Chain Whip.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-pirate",
      "name": "Pirate Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party2"
      ],
      "verification": "verified",
      "summary": "Chasseuse associée à la haute mer dans la présentation du DLC.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-samurai",
      "name": "Samurai Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-samurai"
      ],
      "verification": "verified",
      "summary": "Chasseur du DLC associé au Japon féodal et à une katana.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-scar",
      "name": "Scar Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party3"
      ],
      "verification": "verified",
      "summary": "Adaptation de Scar dans Hunting Party 3.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-scout",
      "name": "Scout — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Classe rapide, orientée mobilité et attaques à distance.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-valkyrie",
      "name": "Valkyrie Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-valkyrie"
      ],
      "verification": "verified",
      "summary": "Chasseuse du DLC nordique, associée au Norse Hammer.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-viking",
      "name": "Viking Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-viking208"
      ],
      "verification": "verified",
      "summary": "Classe DLC accompagnant la Battle Axe.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-witch",
      "name": "Witch Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-witch"
      ],
      "verification": "verified",
      "summary": "Chasseuse de type Scout associée à l’ancienne Bretagne.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-class-wolf",
      "name": "Wolf Predator — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-home"
      ],
      "verification": "verified",
      "summary": "Adaptation jouable du chasseur de Requiem.",
      "traits": [],
      "visual_notes": [],
      "notes": "Profil de classe PHG; apparence et biographie du jeu ne remplacent pas la fiche de l’œuvre d’origine. Statistiques de version non importées.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-classic-combistick",
      "name": "Classic Combistick — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-city116"
      ],
      "verification": "verified",
      "summary": "Variante associée au City Hunter.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cloak",
      "name": "Camouflage optique — PHG",
      "kind": "equipment",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Camouflage reposant sur la déviation de la lumière.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-combistick",
      "name": "Combi-Stick — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Lance extensible utilisable au contact ou lancée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-armor-crimson",
      "name": "Crimson — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-june2020"
      ],
      "verification": "verified",
      "summary": "Teinte d’armure.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-armor-gold",
      "name": "Golden — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-june2020"
      ],
      "verification": "verified",
      "summary": "Famille de finitions d’armure et masque.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-armor-platinum",
      "name": "Platinum — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-june2020"
      ],
      "verification": "verified",
      "summary": "Famille de finitions d’armure et masque.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-armor-requiem",
      "name": "Requiem — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-viking208"
      ],
      "verification": "verified",
      "summary": "Teinte d’armure.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-armor-sage",
      "name": "Sage — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-june2020"
      ],
      "verification": "verified",
      "summary": "Teinte d’armure.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-aurora",
      "name": "Aurora — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-emissary239"
      ],
      "verification": "verified",
      "summary": "Motif cutané annoncé en 2.39.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-bone",
      "name": "Bone — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-bionic242"
      ],
      "verification": "verified",
      "summary": "Masque ajouté dans le patch 2.42.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-eclipse",
      "name": "Eclipse — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-deluxe"
      ],
      "verification": "verified",
      "summary": "Masque associé à l’édition deluxe.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-falconer",
      "name": "Falconer Mask — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party1"
      ],
      "verification": "verified",
      "summary": "Masque distinct de la classe Falconer.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-foxtrot",
      "name": "Foxtrot — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exiled228"
      ],
      "verification": "verified",
      "summary": "Masque du patch 2.28.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-journeyman",
      "name": "Journeyman — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exiled228"
      ],
      "verification": "verified",
      "summary": "Masque cité dans les correctifs officiels.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-mors",
      "name": "Mors — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exiled228"
      ],
      "verification": "verified",
      "summary": "Masque du patch 2.28.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-mr-black",
      "name": "Mr. Black Mask — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party1"
      ],
      "verification": "verified",
      "summary": "Masque distinct de la classe Mr. Black.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-prophet",
      "name": "Prophet — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exiled228"
      ],
      "verification": "verified",
      "summary": "Masque cité dans les correctifs officiels.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-rebreather",
      "name": "City Hunter Rebreather — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exiled228"
      ],
      "verification": "verified",
      "summary": "Masque cité dans les correctifs officiels.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-mask-salamander",
      "name": "Salamander — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exiled228"
      ],
      "verification": "verified",
      "summary": "Masque du patch 2.28.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-obsidian",
      "name": "Obsidian — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-june2020"
      ],
      "verification": "verified",
      "summary": "Finition de masques et d’armes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-playstation-warpaint",
      "name": "PlayStation War Paint — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-deluxe"
      ],
      "verification": "verified",
      "summary": "Peinture de guerre de l’édition deluxe.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-skin-cell",
      "name": "Cell — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-alpha114"
      ],
      "verification": "verified",
      "summary": "Teinte de motif cutané.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-skin-hydra",
      "name": "Hydra — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-june2020"
      ],
      "verification": "verified",
      "summary": "Teinte de motif Raptor.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-skin-ivy",
      "name": "Ivy — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-june2020"
      ],
      "verification": "verified",
      "summary": "Teinte de motif cutané.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-skin-slice",
      "name": "Slice — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-viking208"
      ],
      "verification": "verified",
      "summary": "Motif de peau.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-skin-terror",
      "name": "Terror — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-viking208"
      ],
      "verification": "verified",
      "summary": "Motif de peau.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-skin-virus",
      "name": "Virus — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-viking208"
      ],
      "verification": "verified",
      "summary": "Motif de peau.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-tank-predlocks",
      "name": "Tank — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-emissary239"
      ],
      "verification": "verified",
      "summary": "Modèle de predlocks annoncé en 2.39.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-cosmetic-warpaint-rise",
      "name": "Rise — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-viking208"
      ],
      "verification": "verified",
      "summary": "Peinture de guerre.",
      "traits": [],
      "visual_notes": [],
      "notes": "Entrée de famille seulement. Chaque combinaison classe/motif/teinte doit être prouvée par le menu de sa version; aucune multiplication cartésienne automatique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-crossbolt-gun",
      "name": "Crossbolt Gun — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-feral310"
      ],
      "verification": "verified",
      "summary": "Arme projetant des flèches guidées.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-drone",
      "name": "Drone — PHG",
      "kind": "equipment",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-witch"
      ],
      "verification": "verified",
      "summary": "Dispositif jetable camouflé qui marque les proies environnantes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-dual-swords",
      "name": "Dual Swords — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exalted"
      ],
      "verification": "verified",
      "summary": "Paire de lames proposée avec Exalted.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-elder-sword",
      "name": "Elder Sword — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-city116"
      ],
      "verification": "verified",
      "summary": "Arme de mêlée mentionnée dans le patch 1.16.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-eye-of-ra",
      "name": "Eye of Ra — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-anubis"
      ],
      "verification": "verified",
      "summary": "Variante du canon plasma tenu en main.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-faction-fireteam",
      "name": "Fireteam — PHG",
      "kind": "faction",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Équipe humaine chargée de missions paramilitaires.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-faction-guerrillas",
      "name": "Guerrillas — PHG",
      "kind": "faction",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Forces mercenaires présentes dans la jungle.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-faction-pmc",
      "name": "PMC soldiers — PHG",
      "kind": "faction",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Combattants privés équipés pour défendre leurs positions.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-faction-stargazer",
      "name": "Stargazer — PHG",
      "kind": "faction",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Organisation recherchant et défendant la technologie extraterrestre.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-feral-shield",
      "name": "Shield — Feral — PHG",
      "kind": "equipment",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-feral310"
      ],
      "verification": "verified",
      "summary": "Bouclier de bras gauche; les impacts sollicitent l’énergie.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-feral-spear",
      "name": "Feral Spear — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-feral310"
      ],
      "verification": "verified",
      "summary": "Combistick asymétrique aux extrémités différentes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-handheld-plasma",
      "name": "Handheld Plasma Caster — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-anubis"
      ],
      "verification": "verified",
      "summary": "Canon plasma portable distinct du canon d’épaule.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-hook",
      "name": "Hook — PHG",
      "kind": "cosmetic",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exiled228"
      ],
      "verification": "verified",
      "summary": "Variante de War Club associée à Exiled.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-assault",
      "name": "Assault — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-fireteam"
      ],
      "verification": "verified",
      "summary": "Profil Fireteam polyvalent.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-dante",
      "name": "Dante « Beast Mode » Jefferson — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dante"
      ],
      "verification": "verified",
      "summary": "Personnage Fireteam incarné par Marshawn Lynch.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-dutch1987",
      "name": "Dutch 87 — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dutch87"
      ],
      "verification": "verified",
      "summary": "Version classique de Dutch adaptée à la Fireteam.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-dutch2025",
      "name": "Dutch 2025 — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dutch"
      ],
      "verification": "verified",
      "summary": "Version vieillie de Dutch jouable en Fireteam.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-isabelle",
      "name": "Isabelle — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-isabelle"
      ],
      "verification": "verified",
      "summary": "Tireuse d’élite de Predators adaptée en personnage Fireteam.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-owlf-operative",
      "name": "OWLF Operative — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dante"
      ],
      "verification": "verified",
      "summary": "Opérateur équipé d’une combinaison limitant la signature thermique.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-recon",
      "name": "Recon — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-fireteam"
      ],
      "verification": "verified",
      "summary": "Profil de repérage et combat à distance.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-scout",
      "name": "Scout Fireteam — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-fireteam"
      ],
      "verification": "verified",
      "summary": "Profil favorisant vitesse et agilité.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-support",
      "name": "Support — PHG",
      "kind": "character",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-fireteam"
      ],
      "verification": "verified",
      "summary": "Profil lourd de soutien.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner les profils équilibrés du jeu avec les capacités narratives des humains au cinéma.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-weapon-b34s-t",
      "name": "B34S-T — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dante"
      ],
      "verification": "verified",
      "summary": "Lance-roquettes associé à Dante.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-weapon-dutch-knife",
      "name": "Couteau de Dutch — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dutch"
      ],
      "verification": "verified",
      "summary": "Lame récupérée sur un gantelet Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-weapon-emp-mine",
      "name": "EMP Mine — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dante"
      ],
      "verification": "verified",
      "summary": "Mine perturbant camouflage et systèmes Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-weapon-hammerhead",
      "name": "QR5 Hammerhead — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dutch"
      ],
      "verification": "verified",
      "summary": "Fusil de Dutch avec lance-grenades sous le canon.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-weapon-mercenary87",
      "name": "Mercenary 87 — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dutch87"
      ],
      "verification": "verified",
      "summary": "Fusil associé au DLC Dutch 87.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-weapon-nrv-e",
      "name": "NRV-E — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-isabelle"
      ],
      "verification": "verified",
      "summary": "Fusil de précision associé à Isabelle.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-weapon-pdl",
      "name": "PDL — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dante"
      ],
      "verification": "verified",
      "summary": "Lanceur de détecteurs de proximité dérivé de technologie Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-human-weapon-plasma-rifle",
      "name": "Plasma Rifle OWLF — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dante"
      ],
      "verification": "verified",
      "summary": "Fusil automatique utilisant des projectiles énergétiques.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-katana",
      "name": "Predator Katana — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-samurai"
      ],
      "verification": "verified",
      "summary": "Arme introduite avec le DLC Samurai.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-map-airstrip",
      "name": "Airstrip — PHG",
      "kind": "location",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-airstrip"
      ],
      "verification": "verified",
      "summary": "Aérodrome Stargazer mêlant hangars, pistes et couvert jungle.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variantes jour/nuit et toutes les missions restent à relever sur une version précise.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-map-backwater",
      "name": "Backwater — PHG",
      "kind": "location",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-feral310"
      ],
      "verification": "verified",
      "summary": "Carte citée dans les corrections et missions officielles.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variantes jour/nuit et toutes les missions restent à relever sur une version précise.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-map-derailed",
      "name": "Derailed — PHG",
      "kind": "location",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-maps-index"
      ],
      "verification": "partial",
      "summary": "Carte recensée dans l’index communautaire.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variantes jour/nuit et toutes les missions restent à relever sur une version précise.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-map-excavation",
      "name": "Excavation — PHG",
      "kind": "location",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-excavation"
      ],
      "verification": "verified",
      "summary": "Site de fouilles avec cavernes à plusieurs niveaux.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variantes jour/nuit et toutes les missions restent à relever sur une version précise.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-map-headquarters",
      "name": "Headquarters — PHG",
      "kind": "location",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-isabelle"
      ],
      "verification": "verified",
      "summary": "Complexe Stargazer au-dessus d’une cascade.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variantes jour/nuit et toutes les missions restent à relever sur une version précise.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-map-overgrowth",
      "name": "Overgrowth — PHG",
      "kind": "location",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-feral310"
      ],
      "verification": "verified",
      "summary": "Carte citée dans les corrections et missions officielles.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variantes jour/nuit et toutes les missions restent à relever sur une version précise.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-netgun",
      "name": "Net Gun — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-feral310"
      ],
      "verification": "verified",
      "summary": "Arme à filet mentionnée dans les corrections officielles.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-norse-hammer",
      "name": "Norse Hammer — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-valkyrie"
      ],
      "verification": "verified",
      "summary": "Marteau à deux mains associé à Valkyrie.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-plasma-caster",
      "name": "Plasma Caster — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Canon d’épaule lançant des projectiles de plasma.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-shock-gauntlet",
      "name": "Shock Gauntlet — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-jotun"
      ],
      "verification": "verified",
      "summary": "Gantelet à impulsions ultrasoniques repoussant les cibles.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-smart-disc",
      "name": "Smart Disc — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Disque guidé pouvant revenir vers le chasseur.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-analytic",
      "name": "Analytic — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Bonus contre cible entièrement scannée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-assassin",
      "name": "Assassin — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Bonus d’attaque dans le dos.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-brute",
      "name": "Brute — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Dégâts renforcés sur attaque parée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-disciplined",
      "name": "Disciplined — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Supprime les cliquetis sous camouflage.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-enraged",
      "name": "Enraged — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Mobilité améliorée à faible santé.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-fervent",
      "name": "Fervent — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Bonus si tous les adversaires restent debout.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-focused",
      "name": "Focused — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Bonus après isolation de cible.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-ghost",
      "name": "Ghost — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Mêlée améliorée depuis le camouflage.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-savage",
      "name": "Savage — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Prise de trophée restaurant la santé.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-stalker",
      "name": "Stalker — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Bonus avec endurance pleine.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-tactician",
      "name": "Tactician — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Bonus contre cibles entravées ou occupées.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-tracker",
      "name": "Tracker — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Isolation ignorant la boue.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-vicious",
      "name": "Vicious — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Aggrave saignement et réanimation des adversaires.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-warrior",
      "name": "Warrior — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Réduit l’étourdissement après parade.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-specialization-wrathful",
      "name": "Wrathful — spécialisation PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-spec219"
      ],
      "verification": "verified",
      "summary": "Riposte améliorée après un tir dans le dos.",
      "traits": [],
      "visual_notes": [],
      "notes": "Description historique du patch 2.19 (2021). Affectation aux classes, chiffres et effets du patch actuel à revalider; aucune règle de biologie universelle.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-claim",
      "name": "Prise de trophée — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Récupération du crâne; possibilité de conserver la colonne vertébrale.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-clash",
      "name": "Clash — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-excavation"
      ],
      "verification": "verified",
      "summary": "Affrontement de deux équipes de quatre autour de points à capturer.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-custom-private",
      "name": "Custom Private — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-valkyrie"
      ],
      "verification": "verified",
      "summary": "Parties privées avec paramètres personnalisables pour Hunt et Clash.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-dutch-tapes",
      "name": "Enregistrements Dutch — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-dutch"
      ],
      "verification": "verified",
      "summary": "Récit audio distribué par progression.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-fireteam-bots",
      "name": "Bots Fireteam — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-225"
      ],
      "verification": "verified",
      "summary": "Équipiers contrôlés par IA avec assistance et réanimation.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-hunt",
      "name": "Hunt — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Mode asymétrique: un Predator face à une Fireteam de quatre.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-isabelle-tapes",
      "name": "Enregistrements Isabelle — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-cleopatra"
      ],
      "verification": "verified",
      "summary": "Quatre enregistrements de récit déblocables.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-mask-scars",
      "name": "Cicatrices de masque — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-party1"
      ],
      "verification": "verified",
      "summary": "Personnalisation annoncée avec Hunting Party.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-night-maps",
      "name": "Variantes nocturnes — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-exiled228"
      ],
      "verification": "verified",
      "summary": "Déclinaisons de cartes ajoutées dans le patch 2.28.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-owlf-tapes2",
      "name": "Enregistrements OWLF, série 2 — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-isabelle"
      ],
      "verification": "verified",
      "summary": "Renseignements supplémentaires sur Stargazer et Keyes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-predkour",
      "name": "Predkour — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-excavation"
      ],
      "verification": "verified",
      "summary": "Déplacement dans la canopée; fortement limité dans les grottes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-self-destruct",
      "name": "Autodestruction — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Issue possible de l’affrontement avec un Predator vaincu.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-thermal-vision",
      "name": "Vision thermique — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Perception de chaleur utilisée pour repérer les proies.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-system-trophy-scan",
      "name": "Scan de proie — PHG",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-about"
      ],
      "verification": "verified",
      "summary": "Analyse de la valeur d’un adversaire comme trophée.",
      "traits": [],
      "visual_notes": [],
      "notes": "Mécanique ou présentation propre à PHG; besoins de captures et de minutage dans le registre de couverture.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-trident",
      "name": "Trident — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-gladiator"
      ],
      "verification": "verified",
      "summary": "Arme introduite avec Gladiator.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-war-club",
      "name": "War Club — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-city116"
      ],
      "verification": "verified",
      "summary": "Arme de mêlée mentionnée dans le patch 1.16.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-wrist-blades",
      "name": "Wrist Blades — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Lames jumelles de combat rapproché.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-wrist-launcher",
      "name": "Wrist Launcher — PHG",
      "kind": "equipment",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-city116"
      ],
      "verification": "verified",
      "summary": "Équipement ajouté avec City Hunter.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-yautja-bow",
      "name": "Yautja Bow — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-predator"
      ],
      "verification": "verified",
      "summary": "Arc compact déployable.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-phg-yautja-sword",
      "name": "Yautja Sword — PHG",
      "kind": "weapon",
      "aliases": [],
      "continuity": "phg",
      "origin": "licensed",
      "work_ids": [
        "work-game-phg"
      ],
      "source_ids": [
        "src-game-phg-father"
      ],
      "verification": "verified",
      "summary": "Lame à chauffage plasma introduite avec Father.",
      "traits": [],
      "visual_notes": [],
      "notes": "Variante du jeu; réglages de dégâts, cadence, coût et déblocage à versionner dans les adaptateurs locaux.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-primal-ancient",
      "name": "Ancient Predator — Primal Hunt",
      "kind": "character",
      "aliases": [
        "Ancient Predator (LV-1201)"
      ],
      "continuity": "avp2-primal-hunt",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-primal-hunt"
      ],
      "source_ids": [
        "src-game-primal-ancient"
      ],
      "verification": "partial",
      "summary": "Predator jouable de Primal Hunt.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas fusionner avec Ancient Warrior de NECA ni avec Lord d’AvP2010.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-primal-artifact",
      "name": "Artefact — Primal Hunt",
      "kind": "equipment",
      "aliases": [],
      "continuity": "avp2-primal-hunt",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-primal-hunt"
      ],
      "source_ids": [
        "src-game-avp-primal"
      ],
      "verification": "partial",
      "summary": "Objet au centre des trois campagnes.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-primal-energy-flechette",
      "name": "Energy Flechette — Primal Hunt",
      "kind": "weapon",
      "aliases": [],
      "continuity": "avp2-primal-hunt",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-primal-hunt"
      ],
      "source_ids": [
        "src-game-avp-primal"
      ],
      "verification": "partial",
      "summary": "Nouvelle arme Predator de l’extension.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-primal-self-destruct",
      "name": "Autodestruction — Primal Hunt",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "avp2-primal-hunt",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp2-primal-hunt"
      ],
      "source_ids": [
        "src-game-avp-primal"
      ],
      "verification": "partial",
      "summary": "Option Predator multijoueur à faible santé.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-requiem-gunnison",
      "name": "Gunnison — Requiem PSP",
      "kind": "location",
      "aliases": [],
      "continuity": "avp-requiem-psp",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-requiem-psp"
      ],
      "source_ids": [
        "src-game-avp-requiem-psp"
      ],
      "verification": "partial",
      "summary": "Ville visée par la mission d’éradication.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-snes-new-shanghai",
      "name": "New Shanghai — SNES",
      "kind": "location",
      "aliases": [],
      "continuity": "avp-snes-1993",
      "origin": "licensed",
      "work_ids": [
        "work-game-avp-snes-1993"
      ],
      "source_ids": [
        "src-game-avp-snes"
      ],
      "verification": "partial",
      "summary": "Colonie du scénario de la version SNES.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-wildlands-challenge",
      "name": "Predator Challenge — Wildlands",
      "kind": "gameplay",
      "aliases": [],
      "continuity": "wildlands-predator",
      "origin": "licensed",
      "work_ids": [
        "work-game-wildlands-predator"
      ],
      "source_ids": [
        "src-game-wildlands-predator"
      ],
      "verification": "verified",
      "summary": "Défi historique face au Predator, jouable seul ou en coopération.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-game-wildlands-mask",
      "name": "Predator Mask — Wildlands",
      "kind": "equipment",
      "aliases": [],
      "continuity": "wildlands-predator",
      "origin": "licensed",
      "work_ids": [
        "work-game-wildlands-predator"
      ],
      "source_ids": [
        "src-game-wildlands-predator"
      ],
      "verification": "verified",
      "summary": "Récompense comprenant une vision Predator.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-ahab",
      "name": "Ahab",
      "kind": "character",
      "aliases": [],
      "continuity": "fire_and_stone",
      "origin": "licensed",
      "work_ids": [
        "work-print-predator-fire",
        "work-print-neca-ahab"
      ],
      "source_ids": [
        "src-print-neca-ahab-origin",
        "src-print-neca-ahab"
      ],
      "verification": "verified",
      "summary": "Vétéran du cycle Fire and Stone; sa variante Ultimate comporte cape et trophée d’Ingénieur.",
      "traits": [],
      "visual_notes": [],
      "notes": "Les accessoires et la tenue décrits proviennent de la déclinaison NECA; vérifier les pages BD pour chaque apparition.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-ahab-engineer-gun",
      "name": "Fusil d’Ingénieur — accessoire Ahab",
      "kind": "weapon",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca-ahab"
      ],
      "source_ids": [
        "src-print-neca-ahab"
      ],
      "verification": "verified",
      "summary": "Accessoire de la figurine Ultimate Ahab, transportable dans le dos.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aucune statistique de dégâts ni disponibilité universelle déduite du jouet.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-andar",
      "name": "Andar Ciejek",
      "kind": "character",
      "aliases": [],
      "continuity": "hish_novel_portrayal",
      "origin": "licensed",
      "work_ids": [
        "work-print-flesh-blood"
      ],
      "source_ids": [
        "src-print-flesh"
      ],
      "verification": "partial",
      "summary": "Membre de la famille Ciejek entraîné dans une succession conflictuelle.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-arch",
      "name": "Arch",
      "kind": "character",
      "aliases": [],
      "continuity": "planet_of_the_apes_crossover",
      "origin": "licensed",
      "work_ids": [
        "work-print-planet-apes"
      ],
      "source_ids": [
        "src-print-planet-apes"
      ],
      "verification": "verified",
      "summary": "Astronaute humaine du crossover avec Planet of the Apes.",
      "traits": [],
      "visual_notes": [],
      "notes": "Présentation limitée à la sollicitation du premier numéro.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-bad-blood",
      "name": "Bad Blood — individu de la BD",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-bad-blood",
        "work-print-neca-bad-blood"
      ],
      "source_ids": [
        "src-print-neca-bad-blood"
      ],
      "verification": "verified",
      "summary": "Personnage nommé Bad Blood dans la série homonyme et sa figurine.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité individuelle distincte du terme générique bad blood appliqué à d’autres personnages.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-big-mama",
      "name": "Big Mama",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_deadliest",
      "origin": "licensed",
      "work_ids": [
        "work-print-deadliest"
      ],
      "source_ids": [
        "src-print-deadliest"
      ],
      "verification": "partial",
      "summary": "Yautja féminine liée à Caryn Delacroix dans Deadliest of the Species.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ce personnage n’établit pas à lui seul une caste universelle de matriarches.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-blade-fighter",
      "name": "Blade Fighter",
      "kind": "vehicle",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca-blade"
      ],
      "source_ids": [
        "src-print-neca-blade"
      ],
      "verification": "verified",
      "summary": "Véhicule NECA inspiré du modèle Kenner de 1993.",
      "traits": [
        {
          "label": "Fonctions du jouet",
          "value": "Cockpit ouvrant, canons mobiles, lames et armes démontables.",
          "source_ids": [
            "src-print-neca-blade"
          ],
          "verification": "verified"
        }
      ],
      "visual_notes": [],
      "notes": "Les ressorts et mesures du produit décrivent le jouet, pas une fiche technique diégétique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-bloodshed-arena",
      "name": "Arène clandestine de Bloodshed",
      "kind": "location",
      "aliases": [],
      "continuity": "marvel_bloodshed",
      "origin": "licensed",
      "work_ids": [
        "work-print-bloodshed"
      ],
      "source_ids": [
        "src-print-bloodshed"
      ],
      "verification": "verified",
      "summary": "Tournoi d’arts martiaux où l’arrivée d’un Predator transforme la compétition en survie.",
      "traits": [],
      "visual_notes": [],
      "notes": "Intitulé descriptif de la base; nom propre non établi.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-broken-tusk",
      "name": "Broken Tusk",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-original"
      ],
      "source_ids": [
        "src-print-neca18"
      ],
      "verification": "verified",
      "summary": "Chasseur de la BD AVP originale lié au parcours de Machiko.",
      "traits": [],
      "visual_notes": [
        "Contrôler les accessoires BD et les ajouts propres à la figurine séparément."
      ],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-caparis",
      "name": "Caparis VII",
      "kind": "location",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-three-world"
      ],
      "source_ids": [
        "src-print-three-world"
      ],
      "verification": "partial",
      "summary": "Monde minier au cœur de Three World War.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-caryn",
      "name": "Caryn Delacroix / Ash Parnall",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_deadliest",
      "origin": "licensed",
      "work_ids": [
        "work-print-deadliest"
      ],
      "source_ids": [
        "src-print-deadliest"
      ],
      "verification": "partial",
      "summary": "Protagoniste humaine à l’identité reconstruite dans Deadliest of the Species.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-chigusa",
      "name": "Chigusa Corporation",
      "kind": "faction",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-original",
        "work-print-three-world"
      ],
      "source_ids": [
        "src-print-avp-original-story",
        "src-print-three-world"
      ],
      "verification": "partial",
      "summary": "Entreprise liée à Machiko et aux colonies du cycle AVP Dark Horse.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-cracked-tusk",
      "name": "Cracked Tusk Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca13"
      ],
      "source_ids": [
        "src-print-neca13"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-dachande",
      "name": "Dachande / Yeyinde",
      "kind": "character",
      "aliases": [
        "Broken Tusk"
      ],
      "continuity": "avp_novels_machiko",
      "origin": "licensed",
      "work_ids": [
        "work-print-prey-novel"
      ],
      "source_ids": [
        "src-print-prey-story"
      ],
      "verification": "partial",
      "summary": "Noms romanesques associés au chasseur surnommé Broken Tusk.",
      "traits": [],
      "visual_notes": [],
      "notes": "Correspondance d’adaptation à valider par scène; ne pas transférer automatiquement tous les événements de la BD au roman.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-devlin",
      "name": "Scott Devlin",
      "kind": "character",
      "aliases": [],
      "continuity": "hunting_grounds_prequel",
      "origin": "licensed",
      "work_ids": [
        "work-print-stalking"
      ],
      "source_ids": [
        "src-print-stalking"
      ],
      "verification": "verified",
      "summary": "Marine affecté au nettoyage de Los Angeles après Predator 2; s’allie à Dutch.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-elden",
      "name": "Elden",
      "kind": "character",
      "aliases": [],
      "continuity": "fire_and_stone",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-fire"
      ],
      "source_ids": [
        "src-print-avp-fire-story"
      ],
      "verification": "partial",
      "summary": "Synthétique transformé qui pourchasse Francis dans le cycle Fire and Stone.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-enforcer",
      "name": "Enforcer — individu de Bad Blood",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-bad-blood",
        "work-print-neca-bad-blood"
      ],
      "source_ids": [
        "src-print-neca-bad-blood"
      ],
      "verification": "verified",
      "summary": "Adversaire de Bad Blood repris dans le coffret NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne suffit pas à définir une police ou une caste universelle des Yautja.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-enoch",
      "name": "Enoch Nakai",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-big-game-novel",
        "work-print-hunters"
      ],
      "source_ids": [
        "src-print-titan-pred-omni",
        "src-print-hunters-announcement"
      ],
      "verification": "partial",
      "summary": "Soldat navajo de Big Game; repris dans Predator: Hunters.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-felicity",
      "name": "Felicity",
      "kind": "location",
      "aliases": [],
      "continuity": "hish_novel_portrayal",
      "origin": "licensed",
      "work_ids": [
        "work-print-flesh-blood"
      ],
      "source_ids": [
        "src-print-flesh"
      ],
      "verification": "partial",
      "summary": "Planète minière de Flesh and Blood.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-francis",
      "name": "Francis Lane",
      "kind": "character",
      "aliases": [],
      "continuity": "fire_and_stone",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-fire"
      ],
      "source_ids": [
        "src-print-avp-fire-story"
      ],
      "verification": "partial",
      "summary": "Scientifique visé par Elden.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-ghost",
      "name": "Ghost Predator — Kenner/NECA",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca16"
      ],
      "source_ids": [
        "src-print-neca16"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-golden-angel",
      "name": "Golden Angel / Elder de Predator: 1718",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_1718",
      "origin": "licensed",
      "work_ids": [
        "work-print-1718",
        "work-print-neca-golden"
      ],
      "source_ids": [
        "src-print-neca-golden"
      ],
      "verification": "verified",
      "summary": "Représentation du jeune Elder reliée par NECA au récit Predator: 1718.",
      "traits": [],
      "visual_notes": [],
      "notes": "La version de l’histoire du pistolet doit être conservée par œuvre; pas de réconciliation automatique avec Prey.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-hashori",
      "name": "Hashori",
      "kind": "character",
      "aliases": [],
      "continuity": "rage_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-incursion",
        "work-print-invasion",
        "work-print-armageddon"
      ],
      "source_ids": [
        "src-print-hashori"
      ],
      "verification": "partial",
      "summary": "Yautja féminine associée au Widow Clan dans la trilogie Rage War.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identifier les chapitres de chaque apparition avant de valider le rattachement aux trois tomes.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-helios",
      "name": "Helios",
      "kind": "vehicle",
      "aliases": [],
      "continuity": "fire_and_stone",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-fire"
      ],
      "source_ids": [
        "src-print-avp-fire-story"
      ],
      "verification": "partial",
      "summary": "Vaisseau de commandement impliqué dans l’abordage d’Elden.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-hish",
      "name": "Hish-Qu-Ten",
      "kind": "species",
      "aliases": [],
      "continuity": "hish_novel_portrayal",
      "origin": "licensed",
      "work_ids": [
        "work-print-forever-midnight",
        "work-print-flesh-blood"
      ],
      "source_ids": [
        "src-print-midnight",
        "src-print-flesh"
      ],
      "verification": "partial",
      "summary": "Dénomination et portrait des chasseurs dans certains romans DH Press.",
      "traits": [],
      "visual_notes": [],
      "notes": "Conserver comme représentation romanesque. Aucune taxonomie universelle ou équivalence complète avec Yautja n’est validée ici.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-hive-wars",
      "name": "Hive Wars Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca10"
      ],
      "source_ids": [
        "src-print-neca10"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-hornhead",
      "name": "Hornhead",
      "kind": "character",
      "aliases": [],
      "continuity": "life_and_death",
      "origin": "licensed",
      "work_ids": [
        "work-print-predator-life",
        "work-print-neca18"
      ],
      "source_ids": [
        "src-print-neca18"
      ],
      "verification": "verified",
      "summary": "Predator de Life and Death représenté par NECA avec masque et épée dorsale.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-human-sphere",
      "name": "Human Sphere",
      "kind": "location",
      "aliases": [],
      "continuity": "rage_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-invasion",
        "work-print-armageddon"
      ],
      "source_ids": [
        "src-print-invasion",
        "src-print-armageddon"
      ],
      "verification": "verified",
      "summary": "Espace humain menacé par l’offensive de la Rage.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-hunters-tww",
      "name": "Hunters — faction de Three World War",
      "kind": "faction",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-three-world"
      ],
      "source_ids": [
        "src-print-three-world"
      ],
      "verification": "partial",
      "summary": "Hunters avec lesquels Machiko facilite une alliance contre les Killers.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-hybrid-king",
      "name": "Hybrid King",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_deadliest",
      "origin": "licensed",
      "work_ids": [
        "work-print-deadliest"
      ],
      "source_ids": [
        "src-print-deadliest"
      ],
      "verification": "partial",
      "summary": "Hybride de ce seul récit; sa nature précise nécessite une référence de page.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne pas confondre avec un Predalien conventionnel ni l’ériger en caste générale.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-jaya",
      "name": "Jaya Soames",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-hunters"
      ],
      "source_ids": [
        "src-print-hunters-story"
      ],
      "verification": "partial",
      "summary": "Organise une équipe humaine qui chasse les Predators.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-john-gustat",
      "name": "John Gustat",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_dh_press",
      "origin": "licensed",
      "work_ids": [
        "work-print-south-china"
      ],
      "source_ids": [
        "src-print-south-china"
      ],
      "verification": "partial",
      "summary": "Ancien militaire au centre de South China Sea.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-john-schaefer",
      "name": "John Schaefer",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_dark_horse_marvel_link",
      "origin": "licensed",
      "work_ids": [
        "work-print-concrete-jungle-comic",
        "work-print-theta-last"
      ],
      "source_ids": [
        "src-print-marvel-omni1",
        "src-print-theta-last"
      ],
      "verification": "verified",
      "summary": "Frère de Dutch, détective des premières BD; revient dans The Last Hunt.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-killers",
      "name": "Killers — faction de Three World War",
      "kind": "faction",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-three-world"
      ],
      "source_ids": [
        "src-print-three-world"
      ],
      "verification": "partial",
      "summary": "Groupe de Predators employant des Xénomorphes comme armes dans Three World War.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-lasershot",
      "name": "Lasershot Clan Leader",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca-lasershot"
      ],
      "source_ids": [
        "src-print-neca-lasershot"
      ],
      "verification": "verified",
      "summary": "Réinterprétation NECA du Lasershot Kenner.",
      "traits": [
        {
          "label": "Accessoires de figurine",
          "value": "Masque amovible, bouclier de poignet et grappin associé au canon.",
          "source_ids": [
            "src-print-neca-lasershot"
          ],
          "verification": "verified"
        }
      ],
      "visual_notes": [],
      "notes": "L’intitulé Clan Leader vient de la présentation produit; aucune hiérarchie globale n’en est déduite.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-lava-planet",
      "name": "Lava Planet Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca10"
      ],
      "source_ids": [
        "src-print-neca10"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-liberte",
      "name": "Liberté",
      "kind": "vehicle",
      "aliases": [],
      "continuity": "avp_deadliest",
      "origin": "licensed",
      "work_ids": [
        "work-print-deadliest"
      ],
      "source_ids": [
        "src-print-deadliest"
      ],
      "verification": "partial",
      "summary": "Skyliner du récit Deadliest of the Species.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-liliya",
      "name": "Liliya",
      "kind": "character",
      "aliases": [],
      "continuity": "rage_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-armageddon"
      ],
      "source_ids": [
        "src-print-armageddon"
      ],
      "verification": "verified",
      "summary": "Androïde de la Rage dont le rôle est central au dénouement annoncé.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-lv363",
      "name": "LV-363",
      "kind": "location",
      "aliases": [],
      "continuity": "avp_rift_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-rift-war"
      ],
      "source_ids": [
        "src-print-rift-war"
      ],
      "verification": "verified",
      "summary": "Planète aux failles riches en vie, théâtre de Rift War.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-machiko",
      "name": "Machiko Noguchi",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-original",
        "work-print-war-comic",
        "work-print-three-world"
      ],
      "source_ids": [
        "src-print-avp-essential",
        "src-print-neca18"
      ],
      "verification": "verified",
      "summary": "Humaine au centre du cycle AVP original; elle gagne le respect de Broken Tusk et rejoint son groupe.",
      "traits": [],
      "visual_notes": [],
      "notes": "Une légende commerciale «female Predator» ne doit pas transformer son espèce humaine en Yautja.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-mandy",
      "name": "Mandy Graves",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-bad-blood",
        "work-print-hunters"
      ],
      "source_ids": [
        "src-print-hunters-announcement"
      ],
      "verification": "partial",
      "summary": "Survivante de Bad Blood réintroduite dans l’équipe de Hunters.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-marvel-king",
      "name": "Predator King — crossover Marvel",
      "kind": "character",
      "aliases": [],
      "continuity": "marvel_crossover_invasion",
      "origin": "licensed",
      "work_ids": [
        "work-print-marvel-kills"
      ],
      "source_ids": [
        "src-print-marvel-kills"
      ],
      "verification": "verified",
      "summary": "Souverain lançant une invasion avec un arsenal de vibranium dans ce crossover.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ne prouve pas une monarchie identique dans toutes les œuvres Predator.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-meta-predators",
      "name": "Meta-Predators",
      "kind": "faction",
      "aliases": [],
      "continuity": "dc_jla_crossover",
      "origin": "licensed",
      "work_ids": [
        "work-print-jla"
      ],
      "source_ids": [
        "src-print-jla"
      ],
      "verification": "partial",
      "summary": "Predators modifiés reproduisant des pouvoirs de la Justice League.",
      "traits": [],
      "visual_notes": [],
      "notes": "Pouvoirs limités au crossover JLA; aucune extrapolation biologique générale.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-midnight",
      "name": "Midnight",
      "kind": "location",
      "aliases": [],
      "continuity": "hish_novel_portrayal",
      "origin": "licensed",
      "work_ids": [
        "work-print-forever-midnight"
      ],
      "source_ids": [
        "src-print-midnight"
      ],
      "verification": "partial",
      "summary": "Monde colonial de Forever Midnight.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-nightstorm",
      "name": "Nightstorm Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca10"
      ],
      "source_ids": [
        "src-print-neca10"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-perses",
      "name": "Perses",
      "kind": "vehicle",
      "aliases": [],
      "continuity": "fire_and_stone",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-fire",
        "work-print-predator-fire"
      ],
      "source_ids": [
        "src-print-avp-fire-story"
      ],
      "verification": "partial",
      "summary": "Vaisseau du cycle Fire and Stone; plans intérieurs à relever dans la BD.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-predator-archie",
      "name": "Predator-Archie",
      "kind": "character",
      "aliases": [],
      "continuity": "archie_crossover",
      "origin": "licensed",
      "work_ids": [
        "work-print-archie2"
      ],
      "source_ids": [
        "src-print-archie2"
      ],
      "verification": "verified",
      "summary": "Personnage de la suite avec Betty et Veronica dans un Riverdale altéré.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-prosperity",
      "name": "Prosperity Wells",
      "kind": "location",
      "aliases": [],
      "continuity": "avp_novels_machiko",
      "origin": "licensed",
      "work_ids": [
        "work-print-prey-novel"
      ],
      "source_ids": [
        "src-print-titan-avp-omni"
      ],
      "verification": "verified",
      "summary": "Colonie de Ryushi nommée dans le synopsis officiel du recueil.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-rage",
      "name": "La Rage",
      "kind": "faction",
      "aliases": [],
      "continuity": "rage_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-invasion",
        "work-print-armageddon"
      ],
      "source_ids": [
        "src-print-invasion",
        "src-print-armageddon"
      ],
      "verification": "verified",
      "summary": "Force ennemie utilisant des Xénomorphes et menaçant la sphère humaine.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-randall",
      "name": "Randall Ness",
      "kind": "character",
      "aliases": [],
      "continuity": "hish_novel_portrayal",
      "origin": "licensed",
      "work_ids": [
        "work-print-forever-midnight"
      ],
      "source_ids": [
        "src-print-midnight"
      ],
      "verification": "partial",
      "summary": "Commandant humain du récit Forever Midnight.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-rath",
      "name": "Rath Preap",
      "kind": "character",
      "aliases": [],
      "continuity": "predator_dh_press",
      "origin": "licensed",
      "work_ids": [
        "work-print-south-china"
      ],
      "source_ids": [
        "src-print-south-china"
      ],
      "verification": "partial",
      "summary": "Organisateur de la chasse clandestine insulaire de South China Sea.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-reapers",
      "name": "Reapers",
      "kind": "faction",
      "aliases": [],
      "continuity": "the_predator_prequel",
      "origin": "licensed",
      "work_ids": [
        "work-print-hunters-hunted"
      ],
      "source_ids": [
        "src-print-hunters-hunted"
      ],
      "verification": "verified",
      "summary": "Force clandestine de Project Stargazer chargée de capturer un chasseur.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-renegade",
      "name": "Renegade Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca13"
      ],
      "source_ids": [
        "src-print-neca13"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-rhynth",
      "name": "Rhynth",
      "kind": "species",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-original"
      ],
      "source_ids": [
        "src-print-avp-original-story"
      ],
      "verification": "partial",
      "summary": "Bétail de Ryushi associé à l’installation des Xénomorphes dans le récit original.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-rift-flying",
      "name": "Hybrides xénomorphes volants de Rift War",
      "kind": "species",
      "aliases": [],
      "continuity": "avp_rift_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-rift-war"
      ],
      "source_ids": [
        "src-print-rift-war"
      ],
      "verification": "verified",
      "summary": "Certaines formes issues de la faune locale peuvent voler.",
      "traits": [],
      "visual_notes": [],
      "notes": "Désignation descriptive collective; ne pas inventer une caste officielle unique.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-rift-plant",
      "name": "Plante narcotique de LV-363",
      "kind": "species",
      "aliases": [],
      "continuity": "avp_rift_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-rift-war"
      ],
      "source_ids": [
        "src-print-rift-war"
      ],
      "verification": "verified",
      "summary": "Sa fleur est exploitée par des cartels; nom scientifique non établi par la notice.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-rift-seeding",
      "name": "Ensemencement de chasse sur LV-363",
      "kind": "culture",
      "aliases": [],
      "continuity": "avp_rift_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-rift-war"
      ],
      "source_ids": [
        "src-print-rift-war"
      ],
      "verification": "verified",
      "summary": "Les chasseurs déposent des œufs xénomorphes dans les failles pour leur rituel.",
      "traits": [],
      "visual_notes": [],
      "notes": "Attestation de cette œuvre seulement; fréquence et règles universelles inconnues.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-roger",
      "name": "Roger Elliott",
      "kind": "character",
      "aliases": [],
      "continuity": "the_predator_prequel",
      "origin": "licensed",
      "work_ids": [
        "work-print-hunters-hunted"
      ],
      "source_ids": [
        "src-print-hunters-hunted"
      ],
      "verification": "verified",
      "summary": "Survivant d’une rencontre au Vietnam qui entraîne ensuite les Reapers.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-ryushi",
      "name": "Ryushi",
      "kind": "location",
      "aliases": [],
      "continuity": "avp_novels_machiko",
      "origin": "licensed",
      "work_ids": [
        "work-print-prey-novel"
      ],
      "source_ids": [
        "src-print-titan-avp-omni"
      ],
      "verification": "verified",
      "summary": "Monde d’élevage où Machiko prend ses fonctions avant l’affrontement AVP.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-sandpiper",
      "name": "Sandpiper",
      "kind": "vehicle",
      "aliases": [],
      "continuity": "marvel_theta",
      "origin": "licensed",
      "work_ids": [
        "work-print-theta2023"
      ],
      "source_ids": [
        "src-print-theta2023"
      ],
      "verification": "verified",
      "summary": "Vaisseau dont la possession devient l’enjeu de la fin de The Preserve.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-scavage",
      "name": "Scavage Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca13"
      ],
      "source_ids": [
        "src-print-neca13"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-shesh-kuk",
      "name": "Shesh-Kuk",
      "kind": "character",
      "aliases": [],
      "continuity": "hish_novel_portrayal",
      "origin": "licensed",
      "work_ids": [
        "work-print-forever-midnight"
      ],
      "source_ids": [
        "src-print-midnight"
      ],
      "verification": "partial",
      "summary": "Chef de l’expédition Hish dans Forever Midnight.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-shorty-hunters-planet",
      "name": "Lar’nix’va / Shorty — version Hunter’s Planet",
      "kind": "character",
      "aliases": [
        "Lar'nix'va",
        "Shorty"
      ],
      "continuity": "avp_novels_machiko",
      "origin": "licensed",
      "work_ids": [
        "work-print-hunters-planet"
      ],
      "source_ids": [
        "src-print-shorty"
      ],
      "verification": "partial",
      "summary": "Version romanesque de Shorty dans Hunter’s Planet.",
      "traits": [],
      "visual_notes": [],
      "notes": "Fiche séparée de War afin de préserver les divergences de récit.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-shorty-war",
      "name": "Shorty — version War",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-war-comic",
        "work-print-war-novel"
      ],
      "source_ids": [
        "src-print-shorty"
      ],
      "verification": "partial",
      "summary": "Rival de Machiko au sein du groupe de Top-Knot.",
      "traits": [],
      "visual_notes": [],
      "notes": "Cette version et Lar’nix’va dans Hunter’s Planet divergent; aucune fusion des rangs ou du dénouement.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-skinner",
      "name": "Skinner",
      "kind": "character",
      "aliases": [],
      "continuity": "marvel_crossover_spider_man",
      "origin": "licensed",
      "work_ids": [
        "work-print-spider-man"
      ],
      "source_ids": [
        "src-print-spider-man"
      ],
      "verification": "verified",
      "summary": "Predator présenté sans clan ni honneur dans Predator vs. Spider-Man.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-smiley",
      "name": "Smiley",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-civilized-beasts"
      ],
      "source_ids": [
        "src-print-smiley"
      ],
      "verification": "partial",
      "summary": "Surnom donné par les colons au chef de chasse de Civilized Beasts.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-spiked-tail",
      "name": "Spiked Tail Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca16"
      ],
      "source_ids": [
        "src-print-neca16"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-stalker",
      "name": "Stalker Predator — Kenner/NECA",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca16"
      ],
      "source_ids": [
        "src-print-neca16"
      ],
      "verification": "verified",
      "summary": "Design Kenner repris dans une série hommage NECA.",
      "traits": [],
      "visual_notes": [],
      "notes": "Identité de produit sous licence; biographie et éventuelle occurrence en jeu à documenter séparément.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-stargazer",
      "name": "Project Stargazer — préquelle romanesque",
      "kind": "faction",
      "aliases": [],
      "continuity": "the_predator_prequel",
      "origin": "licensed",
      "work_ids": [
        "work-print-hunters-hunted"
      ],
      "source_ids": [
        "src-print-hunters-hunted"
      ],
      "verification": "verified",
      "summary": "Programme auquel sont rattachés les Reapers.",
      "traits": [],
      "visual_notes": [],
      "notes": "Détails de la préquelle à comparer avec le film 2018 avant fusion.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-super-last",
      "name": "Super Predator — The Last Hunt",
      "kind": "character",
      "aliases": [],
      "continuity": "marvel_theta",
      "origin": "licensed",
      "work_ids": [
        "work-print-theta-last"
      ],
      "source_ids": [
        "src-print-theta-last"
      ],
      "verification": "verified",
      "summary": "Adversaire de Theta dans The Last Hunt.",
      "traits": [],
      "visual_notes": [],
      "notes": "Individu local au récit; correspondance anatomique avec les chasseurs du film Predators à vérifier.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-theta",
      "name": "Theta Berwick",
      "kind": "character",
      "aliases": [],
      "continuity": "marvel_theta",
      "origin": "licensed",
      "work_ids": [
        "work-print-theta2022",
        "work-print-theta2023",
        "work-print-theta-last"
      ],
      "source_ids": [
        "src-print-theta2022",
        "src-print-theta-saga"
      ],
      "verification": "verified",
      "summary": "Humaine qui poursuit le Yautja ayant tué sa famille et combat les chasseurs dans l’espace.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-tichinde",
      "name": "Tichinde",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_novels_machiko",
      "origin": "licensed",
      "work_ids": [
        "work-print-prey-novel"
      ],
      "source_ids": [
        "src-print-prey-story"
      ],
      "verification": "partial",
      "summary": "Yautja du roman Prey dont la désobéissance rompt les règles de la chasse.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-top-knot",
      "name": "Top-Knot",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_dark_horse",
      "origin": "licensed",
      "work_ids": [
        "work-print-avp-original",
        "work-print-war-comic"
      ],
      "source_ids": [
        "src-print-top-knot"
      ],
      "verification": "partial",
      "summary": "Rival de Broken Tusk puis chef rencontré dans le cycle de Machiko.",
      "traits": [],
      "visual_notes": [],
      "notes": "Ses scènes et ses équivalents romanesques doivent rester distincts.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-toy",
      "name": "TOY",
      "kind": "character",
      "aliases": [],
      "continuity": "avp_deadliest",
      "origin": "licensed",
      "work_ids": [
        "work-print-deadliest"
      ],
      "source_ids": [
        "src-print-deadliest"
      ],
      "verification": "partial",
      "summary": "Intelligence artificielle au centre des manipulations de cette histoire.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-vibranium",
      "name": "Arsenal Yautja en vibranium",
      "kind": "equipment",
      "aliases": [],
      "continuity": "marvel_crossover_invasion",
      "origin": "licensed",
      "work_ids": [
        "work-print-marvel-kills"
      ],
      "source_ids": [
        "src-print-marvel-kills"
      ],
      "verification": "verified",
      "summary": "Armement propre à l’invasion du crossover Marvel.",
      "traits": [],
      "visual_notes": [],
      "notes": "Matériau crossover; ne doit pas entrer dans un inventaire films par défaut.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-viper",
      "name": "Viper Predator",
      "kind": "character",
      "aliases": [],
      "continuity": "licensed_merchandise",
      "origin": "licensed",
      "work_ids": [
        "work-print-neca-viper"
      ],
      "source_ids": [
        "src-print-neca-viper"
      ],
      "verification": "verified",
      "summary": "Création originale sous licence NECA, présentée comme pilote du Blade Fighter.",
      "traits": [
        {
          "label": "Design de figurine",
          "value": "Lames de poignet sur les deux avant-bras.",
          "source_ids": [
            "src-print-neca-viper"
          ],
          "verification": "verified"
        }
      ],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-wakanda",
      "name": "Wakanda — terrain de chasse crossover",
      "kind": "location",
      "aliases": [],
      "continuity": "marvel_crossover_black_panther",
      "origin": "licensed",
      "work_ids": [
        "work-print-black-panther"
      ],
      "source_ids": [
        "src-print-black-panther"
      ],
      "verification": "verified",
      "summary": "Cible d’un jeune Predator attiré par le vibranium.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-widow-clan",
      "name": "Widow Clan",
      "kind": "faction",
      "aliases": [],
      "continuity": "rage_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-incursion",
        "work-print-invasion",
        "work-print-armageddon"
      ],
      "source_ids": [
        "src-print-hashori"
      ],
      "verification": "partial",
      "summary": "Clan associé à Hashori dans le cycle Rage War.",
      "traits": [],
      "visual_notes": [],
      "notes": "Aucune règle de recrutement, taille ni hiérarchie générale n’est déduite du seul nom.",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-xo-trophy",
      "name": "Casque X-O — trophée du crossover Magnus",
      "kind": "equipment",
      "aliases": [],
      "continuity": "valiant_crossover",
      "origin": "licensed",
      "work_ids": [
        "work-print-magnus"
      ],
      "source_ids": [
        "src-print-magnus-trophy"
      ],
      "verification": "partial",
      "summary": "Trophée volé dont la récupération déclenche le conflit du crossover.",
      "traits": [],
      "visual_notes": [],
      "notes": "",
      "visual_fidelity_verified": false
    },
    {
      "id": "yautja-print-zeere-za",
      "name": "Zeere Za",
      "kind": "vehicle",
      "aliases": [],
      "continuity": "rage_war",
      "origin": "licensed",
      "work_ids": [
        "work-print-incursion",
        "work-print-invasion",
        "work-print-armageddon"
      ],
      "source_ids": [
        "src-print-hashori"
      ],
      "verification": "partial",
      "summary": "Vaisseau lié à Hashori et à la capture de Liliya.",
      "traits": [],
      "visual_notes": [],
      "notes": "Apparition exacte par volume et plan intérieur à vérifier.",
      "visual_fidelity_verified": false
    }
  ],
  "works": [
    {
      "id": "work-film-avp-2004",
      "title": "Alien vs. Predator",
      "year": 2004,
      "medium": "film",
      "continuity": "AVP — cinéma",
      "source_ids": [
        "src-film-avp"
      ],
      "verification": "verified_metadata",
      "notes": "Continuité AVP cinéma, à conserver distincte des comics, jeux et Predator seuls.",
      "origin": "licensed"
    },
    {
      "id": "work-film-avpr-2007",
      "title": "Aliens vs. Predator: Requiem",
      "year": 2007,
      "medium": "film",
      "continuity": "AVP — cinéma",
      "source_ids": [
        "src-film-avpr"
      ],
      "verification": "verified_metadata",
      "notes": "Suite du film AVP de 2004.",
      "origin": "licensed"
    },
    {
      "id": "work-film-badlands-2025",
      "title": "Predator: Badlands",
      "year": 2025,
      "medium": "film",
      "continuity": "Predator — cinéma",
      "source_ids": [
        "src-film-badlands",
        "src-film-badlands-disney",
        "src-film-badlands-stream"
      ],
      "verification": "verified_metadata",
      "notes": "Film effectivement sorti en 2025 ; diffusion Disney+ annoncée pour février 2026.",
      "origin": "licensed"
    },
    {
      "id": "work-film-killer-of-killers-2025",
      "title": "Predator: Killer of Killers",
      "year": 2025,
      "medium": "film",
      "continuity": "Predator — cinéma",
      "source_ids": [
        "src-film-kok"
      ],
      "verification": "verified_metadata",
      "notes": "Film d’animation anthologique ; version et montage à préciser avant annotation plan par plan.",
      "origin": "licensed"
    },
    {
      "id": "work-film-predator-1987",
      "title": "Predator",
      "year": 1987,
      "medium": "film",
      "continuity": "Predator — cinéma",
      "source_ids": [
        "src-film-p87"
      ],
      "verification": "verified_metadata",
      "notes": "",
      "origin": "licensed"
    },
    {
      "id": "work-film-predator-2-1990",
      "title": "Predator 2",
      "year": 1990,
      "medium": "film",
      "continuity": "Predator — cinéma",
      "source_ids": [
        "src-film-p2"
      ],
      "verification": "verified_metadata",
      "notes": "Distinguer l’année de sortie 1990 du Los Angeles fictionnel de 1997.",
      "origin": "licensed"
    },
    {
      "id": "work-film-predators-2010",
      "title": "Predators",
      "year": 2010,
      "medium": "film",
      "continuity": "Predator — cinéma",
      "source_ids": [
        "src-film-predators"
      ],
      "verification": "verified_metadata",
      "notes": "",
      "origin": "licensed"
    },
    {
      "id": "work-film-prey-2022",
      "title": "Prey",
      "year": 2022,
      "medium": "film",
      "continuity": "Predator — cinéma",
      "source_ids": [
        "src-film-prey"
      ],
      "verification": "verified_metadata",
      "notes": "",
      "origin": "licensed"
    },
    {
      "id": "work-film-the-predator-2018",
      "title": "The Predator",
      "year": 2018,
      "medium": "film",
      "continuity": "Predator — cinéma",
      "source_ids": [
        "src-film-p18"
      ],
      "verification": "verified_metadata",
      "notes": "",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-1999",
      "title": "Aliens versus Predator",
      "year": 1999,
      "medium": "game",
      "continuity": "avp-1999",
      "source_ids": [
        "src-game-avp-classic-manual",
        "src-game-avp-snes"
      ],
      "verification": "verified_metadata",
      "notes": "Édition PC originale à distinguer de Gold et Classic 2000; état des cartes bonus à vérifier par édition.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-capcom-1994",
      "title": "Alien vs. Predator — Capcom arcade",
      "year": 1994,
      "medium": "game",
      "continuity": "avp-capcom-1994",
      "source_ids": [
        "src-game-avp-arcade",
        "src-game-avp-arcade-manual"
      ],
      "verification": "verified_metadata",
      "notes": "Beat’em up CPS-2; conversion Capcom Home Arcade référencée par la notice secondaire.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-evolution",
      "title": "Alien vs. Predator: Evolution",
      "year": 2013,
      "medium": "game",
      "continuity": "avp-evolution",
      "source_ids": [
        "src-game-avp-evolution",
        "src-game-avp-evolution-story"
      ],
      "verification": "verified_metadata",
      "notes": "Jeu iOS/Android d’Angry Mob Games.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-extinction",
      "title": "Aliens versus Predator: Extinction",
      "year": 2003,
      "medium": "game",
      "continuity": "avp-extinction",
      "source_ids": [
        "src-game-avp-extinction-creator",
        "src-game-avp-extinction-units"
      ],
      "verification": "verified_metadata",
      "notes": "RTS Zono; unités et économie de clan à garder dans cette continuité.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-gold-2000",
      "title": "Aliens versus Predator Gold Edition / Classic 2000",
      "year": 2000,
      "medium": "game",
      "continuity": "avp-gold-2000",
      "source_ids": [
        "src-game-avp-classic-store"
      ],
      "verification": "verified_metadata",
      "notes": "Gold: 2000; réédition Classic sur Steam: 2010. Le contenu inclut Millennium Expansion Pack, qui ne constitue pas un nouveau univers.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-jaguar-1994",
      "title": "Alien vs. Predator — Atari Jaguar",
      "year": 1994,
      "medium": "game",
      "continuity": "avp-jaguar-1994",
      "source_ids": [
        "src-game-avp-jaguar-manual"
      ],
      "verification": "verified_metadata",
      "notes": "FPS Rebellion; continuité et règle d’honneur propres.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-last-clan-1993",
      "title": "Alien vs. Predator: The Last of His Clan — Game Boy",
      "year": 1993,
      "medium": "game",
      "continuity": "avp-last-clan-1993",
      "source_ids": [
        "src-game-avp-gb"
      ],
      "verification": "verified_metadata",
      "notes": "Alias japonais Alien vs. Predator. Même œuvre que la version Game Boy 1993: ne pas doubler.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-mobile-3d",
      "title": "Alien vs. Predator 3D — mobile",
      "year": 2005,
      "medium": "game",
      "continuity": "avp-mobile-3d",
      "source_ids": [
        "src-game-franchise-game-list"
      ],
      "verification": "to_verify",
      "notes": "Piste bibliographique; obtenir manuel/fiche éditeur et version exacte.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-mobile-elite",
      "title": "Alien vs. Predator — mobile Elite",
      "year": 2004,
      "medium": "game",
      "continuity": "avp-mobile-elite",
      "source_ids": [
        "src-game-avp-mobile2004-elite"
      ],
      "verification": "verified_metadata",
      "notes": "Ne pas fusionner automatiquement les jeux mobiles homonymes.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-mobile-superscape",
      "title": "Alien vs. Predator — mobile Superscape / 3D Wireless Games",
      "year": 2004,
      "medium": "game",
      "continuity": "avp-mobile-superscape",
      "source_ids": [
        "src-game-avp-mobile2004"
      ],
      "verification": "verified_metadata",
      "notes": "Notice distincte de la version Elite et d’AvP 3D; éditions BREW/J2ME à préciser.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-requiem-mobile",
      "title": "AVP: Requiem — mobile",
      "year": 2007,
      "medium": "game",
      "continuity": "avp-requiem-mobile",
      "source_ids": [
        "src-game-avp-mobile-requiem"
      ],
      "verification": "verified_metadata",
      "notes": "Catalogue recense BREW et J2ME; différences entre éditions à documenter.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-requiem-psp",
      "title": "Aliens vs. Predator: Requiem — PSP",
      "year": 2007,
      "medium": "game",
      "continuity": "avp-requiem-psp",
      "source_ids": [
        "src-game-avp-requiem-psp"
      ],
      "verification": "verified_metadata",
      "notes": "Jeu Rebellion, adaptation différente du film et des versions mobiles.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp-snes-1993",
      "title": "Alien vs. Predator — SNES",
      "year": 1993,
      "medium": "game",
      "continuity": "avp-snes-1993",
      "source_ids": [
        "src-game-avp-snes"
      ],
      "verification": "verified_metadata",
      "notes": "Version Jorudan/IGS/Activision; distincte de Capcom et de la version Game Boy.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp2-2001",
      "title": "Aliens versus Predator 2",
      "year": 2001,
      "medium": "game",
      "continuity": "avp2-2001",
      "source_ids": [
        "src-game-avp2-index",
        "src-game-avp2-manual"
      ],
      "verification": "verified_metadata",
      "notes": "Manuel Monolith utilisé pour les outils et capacités; identités narratives restent à contrôler dans la campagne.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp2-primal-hunt",
      "title": "Aliens versus Predator 2: Primal Hunt",
      "year": 2002,
      "medium": "game",
      "continuity": "avp2-primal-hunt",
      "source_ids": [
        "src-game-avp-primal"
      ],
      "verification": "verified_metadata",
      "notes": "Extension Third Law, distincte du jeu Monolith de base.",
      "origin": "licensed"
    },
    {
      "id": "work-game-avp2010",
      "title": "Aliens vs. Predator — Rebellion / SEGA",
      "year": 2010,
      "medium": "game",
      "continuity": "avp2010",
      "source_ids": [
        "src-game-avp2010-store"
      ],
      "verification": "verified_metadata",
      "notes": "Campagnes et modes séparés des titres 1994/1999.",
      "origin": "licensed"
    },
    {
      "id": "work-game-concrete-jungle",
      "title": "Predator: Concrete Jungle",
      "year": 2005,
      "medium": "game",
      "continuity": "concrete-jungle",
      "source_ids": [
        "src-game-concrete-neca",
        "src-game-concrete-index"
      ],
      "verification": "verified_metadata",
      "notes": "Jeu Eurocom distinct du comic et du roman homonymes.",
      "origin": "licensed"
    },
    {
      "id": "work-game-fortnite-predator",
      "title": "Fortnite — Predator / Jungle Hunter Quests",
      "year": 2021,
      "medium": "game",
      "continuity": "fortnite-predator",
      "source_ids": [
        "src-game-fortnite-predator"
      ],
      "verification": "verified_metadata",
      "notes": "Crossover; son contexte Fortnite ne devient pas la chronologie principale de Predator.",
      "origin": "licensed"
    },
    {
      "id": "work-game-ghosts-predator",
      "title": "Call of Duty: Ghosts — Devastation / Ruins",
      "year": 2014,
      "medium": "game",
      "continuity": "ghosts-predator",
      "source_ids": [
        "src-game-ghosts-predator"
      ],
      "verification": "verified_metadata",
      "notes": "Crossover multijoueur; distinguer Predator de la faune du mode Extinction de Call of Duty.",
      "origin": "licensed"
    },
    {
      "id": "work-game-mkx-predator",
      "title": "Mortal Kombat X — Predator DLC",
      "year": 2015,
      "medium": "game",
      "continuity": "mkx-predator",
      "source_ids": [
        "src-game-mkx-predator"
      ],
      "verification": "verified_metadata",
      "notes": "Crossover licencié; variations, fin de personnage et fatalities relèvent de Mortal Kombat.",
      "origin": "licensed"
    },
    {
      "id": "work-game-phg",
      "title": "Predator: Hunting Grounds",
      "year": 2020,
      "medium": "game",
      "continuity": "phg",
      "source_ids": [
        "src-game-phg-home",
        "src-game-phg-dutch",
        "src-game-phg-feral300"
      ],
      "verification": "verified_metadata",
      "notes": "Catalogue vérifié sur publications officielles jusqu’au patch 3.7.0; le corpus ne remplace pas un inventaire de toutes les versions jouées.",
      "origin": "licensed"
    },
    {
      "id": "work-game-predator-1987",
      "title": "Predator — ordinateurs 8/16 bits",
      "year": 1987,
      "medium": "game",
      "continuity": "predator-1987",
      "source_ids": [
        "src-game-predator-classic-index"
      ],
      "verification": "verified_metadata",
      "notes": "Regrouper seulement les portages validés; les versions NES et MSX ne sont pas automatiquement identiques.",
      "origin": "licensed"
    },
    {
      "id": "work-game-predator-mobile-2004",
      "title": "Predator — mobile Indiagames",
      "year": 2004,
      "medium": "game",
      "continuity": "predator-mobile-2004",
      "source_ids": [
        "src-game-franchise-game-list"
      ],
      "verification": "to_verify",
      "notes": "Piste de catalogue; contenu et références visuelles à retrouver.",
      "origin": "licensed"
    },
    {
      "id": "work-game-predator-nes-1988",
      "title": "Predator — NES",
      "year": 1988,
      "medium": "game",
      "continuity": "predator-nes-1988",
      "source_ids": [
        "src-game-predator-classic-index"
      ],
      "verification": "verified_metadata",
      "notes": "Adaptation Pack-In-Video distincte; inventaire détaillé à établir.",
      "origin": "licensed"
    },
    {
      "id": "work-game-predator2-computers",
      "title": "Predator 2 — ordinateurs",
      "year": 1990,
      "medium": "game",
      "continuity": "predator2-computers",
      "source_ids": [
        "src-game-predator2-index"
      ],
      "verification": "verified_metadata",
      "notes": "Rail shooter; sorties/régions et portages à préciser.",
      "origin": "licensed"
    },
    {
      "id": "work-game-predator2-megadrive",
      "title": "Predator 2 — Mega Drive / Genesis",
      "year": 1992,
      "medium": "game",
      "continuity": "predator2-megadrive",
      "source_ids": [
        "src-game-predator2-index"
      ],
      "verification": "verified_metadata",
      "notes": "Jeu distinct des versions ordinateurs et Master System/Game Gear.",
      "origin": "licensed"
    },
    {
      "id": "work-game-predator2-ms-gg",
      "title": "Predator 2 — Master System / Game Gear",
      "year": 1992,
      "medium": "game",
      "continuity": "predator2-ms-gg",
      "source_ids": [
        "src-game-predator2-index"
      ],
      "verification": "verified_metadata",
      "notes": "Jeu à défilement latéral; ne pas reprendre les niveaux Mega Drive comme identiques.",
      "origin": "licensed"
    },
    {
      "id": "work-game-predators-mobile",
      "title": "Predators — mobile",
      "year": 2010,
      "medium": "game",
      "continuity": "predators-mobile",
      "source_ids": [
        "src-game-predators-mobile-creator",
        "src-game-predators-mobile-release"
      ],
      "verification": "to_verify",
      "notes": "Conflit de métadonnées: studio affiche 2011; catalogue de sorties indique iOS 2010 puis Android 2012. Année 2010 provisoire à confirmer par archive boutique.",
      "origin": "licensed"
    },
    {
      "id": "work-game-wildlands-predator",
      "title": "Ghost Recon Wildlands — Predator challenge",
      "year": 2017,
      "medium": "game",
      "continuity": "wildlands-predator",
      "source_ids": [
        "src-game-wildlands-predator"
      ],
      "verification": "verified_metadata",
      "notes": "Événement annoncé en décembre 2017. Présence historique; disponibilité actuelle non inférée.",
      "origin": "licensed"
    },
    {
      "id": "work-print-1718",
      "title": "Predator: 1718",
      "year": 1996,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-neca-golden",
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "A Decade of Dark Horse #1",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-aliens-fire",
      "title": "Aliens: Fire and Stone",
      "year": 2014,
      "medium": "comic",
      "continuity": "fire_and_stone",
      "source_ids": [
        "src-print-fire-stone",
        "src-print-avp-fire-story"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle Fire and Stone; ordre narratif et détail des numéros à relever.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-aliens-life",
      "title": "Aliens: Life and Death",
      "year": 2016,
      "medium": "comic",
      "continuity": "life_and_death",
      "source_ids": [
        "src-print-life-death"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle; métadonnées de chaque mini-série à compléter depuis les crédits.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-annual",
      "title": "Aliens vs. Predator Annual",
      "year": 1999,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Recueil de cinq récits courts",
      "bibliographic_type": "anthology_issue",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-archie",
      "title": "Archie vs. Predator",
      "year": 2015,
      "medium": "comic",
      "continuity": "archie_crossover",
      "source_ids": [
        "src-print-archie"
      ],
      "verification": "verified_metadata",
      "notes": "Titre final à distinguer de l’intitulé d’annonce Archie Meets Predator.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-archie2",
      "title": "Archie vs. Predator II",
      "year": 2019,
      "medium": "comic",
      "continuity": "archie_crossover",
      "source_ids": [
        "src-print-archie2"
      ],
      "verification": "verified_metadata",
      "notes": "Cinq numéros; #1 sorti le 24 juillet 2019.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-armageddon",
      "title": "Alien vs. Predator: Armageddon",
      "year": 2016,
      "medium": "novel",
      "continuity": "rage_war",
      "source_ids": [
        "src-print-armageddon"
      ],
      "verification": "verified_metadata",
      "notes": "The Rage War, tome 3; Tim Lebbon.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-chained",
      "title": "Aliens vs. Predator: Chained to Life and Death",
      "year": 1999,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit de l’Annual; pagination à relever.",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "parent_work_id": "work-print-annual",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-film-novel",
      "title": "Alien vs. Predator — novélisation du film",
      "year": 2004,
      "medium": "novel",
      "continuity": "avp_film_novelization",
      "source_ids": [
        "src-print-avp-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Novélisation par Marc Cerasini, HarperEntertainment, 2004; contrôler l’édition originale avant extraction.",
      "bibliographic_type": "adaptation",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-fire",
      "title": "Alien vs. Predator: Fire and Stone",
      "year": 2014,
      "medium": "comic",
      "continuity": "fire_and_stone",
      "source_ids": [
        "src-print-fire-stone",
        "src-print-avp-fire-story"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle Fire and Stone; ordre narratif et détail des numéros à relever.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-hell-bent",
      "title": "Aliens vs. Predator: Hell-Bent",
      "year": 1999,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit de l’Annual; pagination à relever.",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "parent_work_id": "work-print-annual",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-leftys-revenge",
      "title": "Aliens vs. Predator: Lefty’s Revenge",
      "year": 1999,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit de l’Annual; pagination à relever.",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "parent_work_id": "work-print-annual",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-life",
      "title": "Aliens vs. Predator: Life and Death",
      "year": 2016,
      "medium": "comic",
      "continuity": "life_and_death",
      "source_ids": [
        "src-print-life-death"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle; métadonnées de chaque mini-série à compléter depuis les crédits.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-making",
      "title": "AVP: Alien vs. Predator — livre de fabrication",
      "year": 2004,
      "medium": "reference_book",
      "continuity": "production_reference",
      "source_ids": [
        "src-print-titan-catalog-refs"
      ],
      "verification": "verified_metadata",
      "notes": "Alec Gillis / Tom Woodruff; différencier concept, sculpture et plan filmé.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-novel-omnibus",
      "title": "The Complete Aliens vs. Predator Omnibus",
      "year": 2016,
      "medium": "novel",
      "continuity": "avp_novels_machiko",
      "source_ids": [
        "src-print-titan-avp-omni"
      ],
      "verification": "verified_metadata",
      "notes": "Recueil romanesque, distinct des omnibus de BD.",
      "bibliographic_type": "collection",
      "publication_status": "published",
      "contains_work_ids": [
        "work-print-prey-novel",
        "work-print-hunters-planet",
        "work-print-war-novel"
      ],
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-old-secrets",
      "title": "Aliens vs. Predator: Old Secrets",
      "year": 1999,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit de l’Annual; pagination à relever.",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "parent_work_id": "work-print-annual",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-original",
      "title": "Aliens vs. Predator — série originale",
      "year": 1990,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-30",
        "src-print-avp-essential"
      ],
      "verification": "verified_metadata",
      "notes": "Le prologue Dark Horse Presents 34–36 (1989–1990) et les #0–4 doivent être distingués des rééditions.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-prologue",
      "title": "Aliens vs. Predator — prologue Dark Horse Presents",
      "year": 1989,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "DHP #34–36",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-avp-pursuit",
      "title": "Aliens vs. Predator: Pursuit",
      "year": 1999,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit de l’Annual; pagination à relever.",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "parent_work_id": "work-print-annual",
      "origin": "licensed"
    },
    {
      "id": "work-print-avpr-making",
      "title": "Aliens vs. Predator Requiem: Inside the Monster Shop",
      "year": 2008,
      "medium": "reference_book",
      "continuity": "production_reference",
      "source_ids": [
        "src-print-titan-catalog-refs"
      ],
      "verification": "verified_metadata",
      "notes": "Référence de fabrication; chaque détail exige une page et un statut de production.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-bad-blood",
      "title": "Predator: Bad Blood",
      "year": 1993,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "#1–4; prologue séparé dans Dark Horse Comics #12–14; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-badlands-prequel",
      "title": "Predator: Badlands — préquelle BD",
      "year": 2025,
      "medium": "comic",
      "continuity": "badlands_prequel",
      "source_ids": [
        "src-print-badlands-prequel"
      ],
      "verification": "verified_metadata",
      "notes": "One-shot officiel; sorti le 12 novembre 2025, distinct du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "publication_date": "2025-11-12",
      "origin": "licensed"
    },
    {
      "id": "work-print-batman-collected",
      "title": "DC Comics/Dark Horse Comics: Batman vs. Predator",
      "year": 2017,
      "medium": "comic",
      "continuity": "dc_batman_crossover",
      "source_ids": [
        "src-print-batman-collection"
      ],
      "verification": "verified_metadata",
      "notes": "Recueil des trois séries, pas une quatrième aventure.",
      "bibliographic_type": "collection",
      "publication_status": "published",
      "contains_work_ids": [
        "work-print-batman1",
        "work-print-batman2",
        "work-print-batman3"
      ],
      "origin": "licensed"
    },
    {
      "id": "work-print-batman1",
      "title": "Batman versus Predator",
      "year": 1991,
      "medium": "comic",
      "continuity": "dc_batman_crossover",
      "source_ids": [
        "src-print-batman-collection"
      ],
      "verification": "to_verify",
      "notes": "Première date à confirmer sur les fascicules; année de couverture parfois différente de la mise en vente.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-batman2",
      "title": "Batman versus Predator II: Bloodmatch",
      "year": 1994,
      "medium": "comic",
      "continuity": "dc_batman_crossover",
      "source_ids": [
        "src-print-batman-collection"
      ],
      "verification": "to_verify",
      "notes": "Première date à confirmer sur les fascicules; année de couverture parfois différente de la mise en vente.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-batman3",
      "title": "Batman versus Predator III: Blood Ties",
      "year": 1997,
      "medium": "comic",
      "continuity": "dc_batman_crossover",
      "source_ids": [
        "src-print-batman-collection"
      ],
      "verification": "to_verify",
      "notes": "Première date à confirmer sur les fascicules; année de couverture parfois différente de la mise en vente.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-big-game-comic",
      "title": "Predator: Big Game",
      "year": 1991,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "#1–4; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-big-game-novel",
      "title": "Predator: Big Game — roman",
      "year": 1999,
      "medium": "novel",
      "continuity": "predator_bantam",
      "source_ids": [
        "src-print-titan-pred-omni",
        "src-print-pred-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Repris dans The Complete Predator Omnibus; date originale à contrôler.",
      "bibliographic_type": "adaptation",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-black-panther",
      "title": "Predator vs. Black Panther",
      "year": 2024,
      "medium": "comic",
      "continuity": "marvel_crossover_black_panther",
      "source_ids": [
        "src-print-black-panther"
      ],
      "verification": "verified_metadata",
      "notes": "Mini-série; contrôler chaque numéro pour le détail de l’arsenal.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-blood-feud",
      "title": "Predator: Blood Feud",
      "year": 1992,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Comics #4–7",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-blood-time",
      "title": "Aliens vs. Predator: Blood Time",
      "year": 1994,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Comics #25",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-bloodshed",
      "title": "Predator: Bloodshed",
      "year": 2026,
      "medium": "comic",
      "continuity": "marvel_bloodshed",
      "source_ids": [
        "src-print-bloodshed"
      ],
      "verification": "verified_metadata",
      "notes": "#1 le 25 février 2026; dépouiller la série sans confondre la sollicitation avec une lecture complète.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-bloody-sands",
      "title": "Predator: The Bloody Sands of Time",
      "year": 1992,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "#1–2; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-booty",
      "title": "Aliens vs. Predator: Booty",
      "year": 1995,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Première sérialisation et recueil 1996 à distinguer",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-bump-night",
      "title": "Predator: Bump in the Night",
      "year": 1997,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-dh-backlist"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Presents #124",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-bw-blood",
      "title": "Predator: Black, White & Blood",
      "year": 2025,
      "medium": "comic",
      "continuity": "marvel_anthology",
      "source_ids": [
        "src-print-bw-blood"
      ],
      "verification": "verified_metadata",
      "notes": "#1–4; chaque récit doit avoir sa propre fiche.",
      "bibliographic_type": "anthology_series",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-bw-blood-treasury",
      "title": "Predator: Black, White & Blood — Treasury Edition",
      "year": 2026,
      "medium": "comic",
      "continuity": "marvel_anthology",
      "source_ids": [
        "src-print-bw-blood"
      ],
      "verification": "verified_metadata",
      "notes": "Recueil paru le 29 juillet 2026.",
      "bibliographic_type": "collection",
      "publication_status": "published",
      "contains_work_ids": [
        "work-print-bw-blood"
      ],
      "origin": "licensed"
    },
    {
      "id": "work-print-captive",
      "title": "Predator: Captive",
      "year": 1998,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "One-shot; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-civilized-beasts",
      "title": "Alien vs. Predator: Civilized Beasts",
      "year": 2008,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Date à confirmer: les index mélangent annonce et parution",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-cold-war-comic",
      "title": "Predator: Cold War",
      "year": 1991,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "#1–4; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-cold-war-novel",
      "title": "Predator: Cold War — roman",
      "year": 1997,
      "medium": "novel",
      "continuity": "predator_bantam",
      "source_ids": [
        "src-print-titan-pred-omni",
        "src-print-pred-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Repris dans The Complete Predator Omnibus; date originale à contrôler.",
      "bibliographic_type": "adaptation",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-concrete-jungle-comic",
      "title": "Predator / Predator: Concrete Jungle",
      "year": 1989,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "#1–4; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-concrete-jungle-novel",
      "title": "Predator: Concrete Jungle — roman",
      "year": 1995,
      "medium": "novel",
      "continuity": "predator_bantam",
      "source_ids": [
        "src-print-titan-pred-omni",
        "src-print-pred-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Repris dans The Complete Predator Omnibus; date originale à contrôler.",
      "bibliographic_type": "adaptation",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-dark-river",
      "title": "Predator: Dark River",
      "year": 1996,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "#1–4; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-deadliest",
      "title": "Aliens/Predator: Deadliest of the Species",
      "year": 1993,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-deadliest"
      ],
      "verification": "to_verify",
      "notes": "#1–12",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-deadspace",
      "title": "Aliens vs. Predator: Deadspace",
      "year": 2008,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit court",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-demons-gold",
      "title": "Predator: Demon’s Gold",
      "year": 1998,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-dh-backlist"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Presents #137",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-dredd1997",
      "title": "Predator versus Judge Dredd",
      "year": 1997,
      "medium": "comic",
      "continuity": "judge_dredd_crossover",
      "source_ids": [
        "src-print-dredd",
        "src-print-dredd-1997"
      ],
      "verification": "to_verify",
      "notes": "Trois numéros; version Megazine à indexer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-dredd2016",
      "title": "Predator vs. Judge Dredd vs. Aliens: Splice and Dice",
      "year": 2016,
      "medium": "comic",
      "continuity": "judge_dredd_crossover",
      "source_ids": [
        "src-print-dredd"
      ],
      "verification": "to_verify",
      "notes": "À distinguer du recueil 2014 réunissant les deux anciens crossovers.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-duel",
      "title": "Aliens vs. Predator: Duel",
      "year": 1995,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "#1–2",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-eternal",
      "title": "Aliens vs. Predator: Eternal",
      "year": 1998,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "#1–4",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-eyes-demon",
      "title": "Predator: Eyes of the Demon",
      "year": 2022,
      "medium": "anthology",
      "continuity": "predator_anthology",
      "source_ids": [
        "src-print-eyes-demon",
        "src-print-eyes-contents"
      ],
      "verification": "verified_metadata",
      "notes": "Contributions indexées dans coverage; contenu narratif restant à dépouiller.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-final-life",
      "title": "Prometheus: Life and Death — Final Conflict",
      "year": 2017,
      "medium": "comic",
      "continuity": "life_and_death",
      "source_ids": [
        "src-print-life-death"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle; métadonnées de chaque mini-série à compléter depuis les crédits.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-flesh-blood",
      "title": "Predator: Flesh and Blood",
      "year": 2007,
      "medium": "novel",
      "continuity": "hish_novel_portrayal",
      "source_ids": [
        "src-print-dh-backlist",
        "src-print-flesh"
      ],
      "verification": "to_verify",
      "notes": "Dépouillement du texte nécessaire; ne pas généraliser les particularités du roman.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-forever-midnight",
      "title": "Predator: Forever Midnight",
      "year": 2006,
      "medium": "novel",
      "continuity": "hish_novel_portrayal",
      "source_ids": [
        "src-print-dh-backlist",
        "src-print-midnight"
      ],
      "verification": "to_verify",
      "notes": "Dépouillement du texte nécessaire; ne pas généraliser les particularités du roman.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-fourth-dimension",
      "title": "Predator: Invaders from the Fourth Dimension",
      "year": 1994,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "One-shot; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-gods-truth",
      "title": "Predator: God’s Truth",
      "year": 1990,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Presents #46",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hell-hot-water",
      "title": "Predator: Hell & Hot Water",
      "year": 1997,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–3; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hell-walkin",
      "title": "Predator: Hell Come a-Walkin’",
      "year": 1998,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–2; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-homeworld",
      "title": "Predator: Homeworld",
      "year": 1999,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–4; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hunted-city",
      "title": "Predator: The Hunted City",
      "year": 1993,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Comics #16–18",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hunters",
      "title": "Predator: Hunters",
      "year": 2017,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–5; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hunters-hunted",
      "title": "The Predator: Hunters and Hunted",
      "year": 2018,
      "medium": "novel",
      "continuity": "the_predator_prequel",
      "source_ids": [
        "src-print-hunters-hunted"
      ],
      "verification": "verified_metadata",
      "notes": "Préquelle officielle; James A. Moore.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hunters-planet",
      "title": "Aliens vs. Predator: Hunter’s Planet",
      "year": 1994,
      "medium": "novel",
      "continuity": "avp_novels_machiko",
      "source_ids": [
        "src-print-titan-avp-omni",
        "src-print-avp-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Titre confirmé dans le recueil Titan; année initiale et rapport exact à la BD à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hunters2",
      "title": "Predator: Hunters II",
      "year": 2018,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–4; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hunters3",
      "title": "Predator: Hunters III",
      "year": 2020,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "Conclusion en recueil; vérifier la distinction fascicules/chapitres; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-hunting-heroes",
      "title": "Hunting the Heroes: Predators Attack!",
      "year": 1995,
      "medium": "comic",
      "continuity": "dark_horse_heroes_crossover",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Événement Dark Horse Heroes; numéros à relever",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-if-bleeds",
      "title": "Predator: If It Bleeds",
      "year": 2017,
      "medium": "anthology",
      "continuity": "predator_anthology",
      "source_ids": [
        "src-print-if-bleeds",
        "src-print-if-bleeds-contents"
      ],
      "verification": "verified_metadata",
      "notes": "Contributions indexées dans coverage; contenu narratif restant à dépouiller.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-incursion",
      "title": "Predator: Incursion",
      "year": 2015,
      "medium": "novel",
      "continuity": "rage_war",
      "source_ids": [
        "src-print-incursion"
      ],
      "verification": "verified_metadata",
      "notes": "The Rage War, tome 1; Tim Lebbon.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-invasion",
      "title": "Alien: Invasion",
      "year": 2016,
      "medium": "novel",
      "continuity": "rage_war",
      "source_ids": [
        "src-print-invasion"
      ],
      "verification": "verified_metadata",
      "notes": "The Rage War, tome 2; Tim Lebbon.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-jla",
      "title": "JLA versus Predator",
      "year": 2001,
      "medium": "comic",
      "continuity": "dc_jla_crossover",
      "source_ids": [
        "src-print-jla"
      ],
      "verification": "to_verify",
      "notes": "Date de couverture 2001; mise en vente fin 2000 à confirmer. Métadonnées secondaires.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-jungle-tales",
      "title": "Predator: Jungle Tales",
      "year": 1995,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "One-shot; vérifier lien de réédition à Rite of Passage",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-kindred",
      "title": "Predator: Kindred",
      "year": 1996,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "#1–4; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-magnus",
      "title": "Predator versus Magnus, Robot Fighter",
      "year": 1992,
      "medium": "comic",
      "continuity": "valiant_crossover",
      "source_ids": [
        "src-print-magnus"
      ],
      "verification": "to_verify",
      "notes": "Deux numéros en 1992–1993.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-marvel-kills",
      "title": "Predator Kills the Marvel Universe",
      "year": 2025,
      "medium": "comic",
      "continuity": "marvel_crossover_invasion",
      "source_ids": [
        "src-print-marvel-kills"
      ],
      "verification": "verified_metadata",
      "notes": "Invasion spécifique à ce crossover; ne définit pas toute la société Yautja.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca-ahab",
      "title": "NECA Ultimate Ahab",
      "year": 2018,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca-ahab"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca-bad-blood",
      "title": "NECA Ultimate Bad Blood vs Enforcer",
      "year": 2018,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca-bad-blood"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca-blade",
      "title": "NECA Predator Blade Fighter",
      "year": 2015,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca-blade"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca-golden",
      "title": "NECA Ultimate Elder: The Golden Angel",
      "year": 2019,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca-golden"
      ],
      "verification": "to_verify",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca-lasershot",
      "title": "NECA Ultimate Lasershot Predator",
      "year": 2019,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca-lasershot"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca-viper",
      "title": "NECA Viper Predator",
      "year": 2014,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca-viper"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca10",
      "title": "NECA Predator Series 10 — hommages Kenner",
      "year": 2013,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca10"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca13",
      "title": "NECA Predator Series 13 — hommages Kenner",
      "year": 2015,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca13"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca16",
      "title": "NECA Predator Series 16 — hommages Kenner",
      "year": 2016,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca16"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-neca18",
      "title": "NECA Predator Series 18 — Dark Horse",
      "year": 2018,
      "medium": "toy",
      "continuity": "licensed_merchandise",
      "source_ids": [
        "src-print-neca18"
      ],
      "verification": "verified_metadata",
      "notes": "Notice produit; les accessoires du jouet ne deviennent pas automatiquement des faits du film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-nemesis",
      "title": "Predator: Nemesis",
      "year": 1997,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–2; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-no-beast",
      "title": "Predator: No Beast So Fierce",
      "year": 1996,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-dh-backlist"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Presents #119",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-novel1987",
      "title": "Predator — novélisation",
      "year": 1987,
      "medium": "novel",
      "continuity": "predator_film_novelizations",
      "source_ids": [
        "src-print-pred-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Auteur et édition originale à confirmer; comparer séparément au montage du film.",
      "bibliographic_type": "adaptation",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-novel1990",
      "title": "Predator 2 — novélisation",
      "year": 1990,
      "medium": "novel",
      "continuity": "predator_film_novelizations",
      "source_ids": [
        "src-print-pred-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Auteur et édition originale à confirmer; comparer séparément au montage du film.",
      "bibliographic_type": "adaptation",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-novel2018",
      "title": "The Predator — novélisation officielle",
      "year": 2018,
      "medium": "novel",
      "continuity": "the_predator_novelization",
      "source_ids": [
        "src-print-novel2018"
      ],
      "verification": "verified_metadata",
      "notes": "Christopher Golden et Mark Morris.",
      "bibliographic_type": "adaptation",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-omega-fire",
      "title": "Prometheus: Fire and Stone — Omega",
      "year": 2015,
      "medium": "comic",
      "continuity": "fire_and_stone",
      "source_ids": [
        "src-print-fire-stone",
        "src-print-avp-fire-story"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle Fire and Stone; ordre narratif et détail des numéros à relever.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-planet-apes",
      "title": "Predator vs. the Planet of the Apes",
      "year": 2026,
      "medium": "comic",
      "continuity": "planet_of_the_apes_crossover",
      "source_ids": [
        "src-print-planet-apes"
      ],
      "verification": "verified_metadata",
      "notes": "#1 annoncé/indiqué pour le 29 juillet 2026; contrôler la collection des numéros disponibles.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-pred-novel-omnibus",
      "title": "The Complete Predator Omnibus",
      "year": 2018,
      "medium": "novel",
      "continuity": "predator_bantam",
      "source_ids": [
        "src-print-titan-pred-omni"
      ],
      "verification": "verified_metadata",
      "notes": "Recueil romanesque, distinct des omnibus de BD.",
      "bibliographic_type": "collection",
      "publication_status": "published",
      "contains_work_ids": [
        "work-print-concrete-jungle-novel",
        "work-print-cold-war-novel",
        "work-print-big-game-novel"
      ],
      "origin": "licensed"
    },
    {
      "id": "work-print-predator-fire",
      "title": "Predator: Fire and Stone",
      "year": 2014,
      "medium": "comic",
      "continuity": "fire_and_stone",
      "source_ids": [
        "src-print-fire-stone",
        "src-print-avp-fire-story"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle Fire and Stone; ordre narratif et détail des numéros à relever.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-predator-life",
      "title": "Predator: Life and Death",
      "year": 2016,
      "medium": "comic",
      "continuity": "life_and_death",
      "source_ids": [
        "src-print-life-death"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle; métadonnées de chaque mini-série à compléter depuis les crédits.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-predator2-comic",
      "title": "Predator 2 — adaptation BD",
      "year": 1991,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "#1–2; adaptation du film; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-predator2018-making",
      "title": "The Predator: The Art and Making of the Film",
      "year": 2018,
      "medium": "reference_book",
      "continuity": "production_reference",
      "source_ids": [
        "src-print-titan-catalog2"
      ],
      "verification": "verified_metadata",
      "notes": "Référence concept/fabrication du film 2018; pas preuve que tous les concepts figurent dans le film.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-predators-adaptation",
      "title": "Predators — Film Adaptation",
      "year": 2010,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Adaptation BD; distincte de la préquelle",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-predators-beating",
      "title": "Predators: Beating the Bullet",
      "year": 2010,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "Récit préquelle; édition d’origine à relever; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-predators-preserve",
      "title": "Predators: Preserve the Game",
      "year": 2010,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "One-shot; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-predators2010",
      "title": "Predators — série préquelle",
      "year": 2010,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–4; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-prey-heavens",
      "title": "Predator (2009) / Prey to the Heavens",
      "year": 2009,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–4; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-prey-novel",
      "title": "Aliens vs. Predator: Prey",
      "year": 1994,
      "medium": "novel",
      "continuity": "avp_novels_machiko",
      "source_ids": [
        "src-print-titan-avp-omni",
        "src-print-avp-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Titre confirmé dans le recueil Titan; année initiale et rapport exact à la BD à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-pride-nghasa",
      "title": "Predator: The Pride at Nghasa",
      "year": 1993,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Comics #10–12",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-primal",
      "title": "Predator: Primal",
      "year": 1997,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–2; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-prometheus-fire",
      "title": "Prometheus: Fire and Stone",
      "year": 2014,
      "medium": "comic",
      "continuity": "fire_and_stone",
      "source_ids": [
        "src-print-fire-stone",
        "src-print-avp-fire-story"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle Fire and Stone; ordre narratif et détail des numéros à relever.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-prometheus-life",
      "title": "Prometheus: Life and Death",
      "year": 2016,
      "medium": "comic",
      "continuity": "life_and_death",
      "source_ids": [
        "src-print-life-death"
      ],
      "verification": "to_verify",
      "notes": "Branche du cycle; métadonnées de chaque mini-série à compléter depuis les crédits.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-punisher",
      "title": "Predator vs. Punisher",
      "year": 2026,
      "medium": "comic",
      "continuity": "marvel_crossover_punisher",
      "source_ids": [
        "src-print-punisher"
      ],
      "verification": "verified_metadata",
      "notes": "#1 annoncé au 11 novembre 2026. Au relevé du 6 novembre, conserver le statut à paraître.",
      "bibliographic_type": "original",
      "publication_status": "announced",
      "publication_date": "2026-11-11",
      "origin": "licensed"
    },
    {
      "id": "work-print-race-war",
      "title": "Predator: Race War",
      "year": 1993,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "#0–4; ne pas omettre #0",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-rift-war",
      "title": "Aliens vs. Predators: Rift War",
      "year": 2022,
      "medium": "novel",
      "continuity": "avp_rift_war",
      "source_ids": [
        "src-print-rift-war"
      ],
      "verification": "verified_metadata",
      "notes": "Weston Ochse et Yvonne Navarro.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-rite-passage",
      "title": "Predator: Rite of Passage",
      "year": 1992,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Comics #1–2",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-sand-trap",
      "title": "Alien vs. Predator: Sand Trap",
      "year": 2007,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit court",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-south-china",
      "title": "Predator: South China Sea",
      "year": 2008,
      "medium": "novel",
      "continuity": "predator_dh_press",
      "source_ids": [
        "src-print-south-china"
      ],
      "verification": "to_verify",
      "notes": "Dépouillement du texte nécessaire; ne pas généraliser les particularités du roman.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-spider-man",
      "title": "Predator vs. Spider-Man",
      "year": 2025,
      "medium": "comic",
      "continuity": "marvel_crossover_spider_man",
      "source_ids": [
        "src-print-spider-man"
      ],
      "verification": "verified_metadata",
      "notes": "Mini-série introduisant Skinner.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-stalking",
      "title": "Predator: Stalking Shadows",
      "year": 2020,
      "medium": "novel",
      "continuity": "hunting_grounds_prequel",
      "source_ids": [
        "src-print-stalking"
      ],
      "verification": "verified_metadata",
      "notes": "James A. Moore et Mark Morris; distinguer roman et enregistrements du jeu.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-strange-roux",
      "title": "Predator: Strange Roux",
      "year": 1996,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni1"
      ],
      "verification": "to_verify",
      "notes": "One-shot; année initiale à confirmer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-superman",
      "title": "Superman vs. Predator",
      "year": 2000,
      "medium": "comic",
      "continuity": "dc_superman_crossover",
      "source_ids": [
        "src-print-superman"
      ],
      "verification": "verified_metadata",
      "notes": "Série 2000; la notice consultée décrit le recueil de septembre 2001.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-superman-batman",
      "title": "Superman and Batman vs. Aliens and Predator",
      "year": 2007,
      "medium": "comic",
      "continuity": "dc_avp_crossover",
      "source_ids": [
        "src-print-superman-batman"
      ],
      "verification": "verified_metadata",
      "notes": "Deux numéros.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-tarzan",
      "title": "Tarzan versus Predator: At the Earth’s Core",
      "year": 1996,
      "medium": "comic",
      "continuity": "tarzan_crossover",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "#1–4; référence primaire à retrouver.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-terminator",
      "title": "Aliens vs. Predator vs. The Terminator",
      "year": 2000,
      "medium": "comic",
      "continuity": "terminator_crossover",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "#1–4; hybridations limitées à cette continuité.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-the-web",
      "title": "Aliens vs. Predator: The Web",
      "year": 1999,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "DHP #146–147",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-theta-last",
      "title": "Predator: The Last Hunt",
      "year": 2024,
      "medium": "comic",
      "continuity": "marvel_theta",
      "source_ids": [
        "src-print-theta-last"
      ],
      "verification": "verified_metadata",
      "notes": "#1–4; retour de John Schaefer.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-theta-saga",
      "title": "Predator: The Theta Saga",
      "year": 2025,
      "medium": "comic",
      "continuity": "marvel_theta",
      "source_ids": [
        "src-print-theta-saga"
      ],
      "verification": "verified_metadata",
      "notes": "Recueil des trois séries; ne crée pas quinze nouvelles œuvres.",
      "bibliographic_type": "collection",
      "publication_status": "published",
      "contains_work_ids": [
        "work-print-theta2022",
        "work-print-theta2023",
        "work-print-theta-last"
      ],
      "origin": "licensed"
    },
    {
      "id": "work-print-theta2022",
      "title": "Predator (2022) — Day of the Hunter",
      "year": 2022,
      "medium": "comic",
      "continuity": "marvel_theta",
      "source_ids": [
        "src-print-theta2022",
        "src-print-theta-saga"
      ],
      "verification": "verified_metadata",
      "notes": "#1–6; Ed Brisson / Kev Walker.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-theta2023",
      "title": "Predator (2023) — The Preserve",
      "year": 2023,
      "medium": "comic",
      "continuity": "marvel_theta",
      "source_ids": [
        "src-print-theta2023",
        "src-print-theta-saga"
      ],
      "verification": "verified_metadata",
      "notes": "#1–5; Ed Brisson / Netho Diaz.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-thicker",
      "title": "Alien vs. Predator: Thicker Than Blood",
      "year": 2019,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-thicker"
      ],
      "verification": "to_verify",
      "notes": "Deux fascicules publiés; fin parue dans le recueil 2020. Ne pas inventer deux numéros commercialisés.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-three-world",
      "title": "Aliens vs. Predator: Three World War",
      "year": 2010,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-essential",
        "src-print-three-world"
      ],
      "verification": "verified_metadata",
      "notes": "Six numéros; conclusion du cycle de Machiko.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-thrill-hunt",
      "title": "Alien vs. Predator: Thrill of the Hunt",
      "year": 2004,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Roman graphique",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-trophies",
      "title": "Aliens vs. Predator: Trophies",
      "year": 1991,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit court; édition exacte à contrôler",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-turnabout",
      "title": "Predator: Turnabout",
      "year": 2008,
      "medium": "novel",
      "continuity": "predator_dh_press",
      "source_ids": [
        "src-print-pred-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Dépouillement du texte nécessaire; ne pas généraliser les particularités du roman.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-two-witch",
      "title": "Predator: Blood on Two-Witch Mesa",
      "year": 1994,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-pred-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Dark Horse Comics #20–21",
      "bibliographic_type": "short_story",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-ultimate-prey",
      "title": "Aliens vs. Predators: Ultimate Prey",
      "year": 2022,
      "medium": "anthology",
      "continuity": "avp_anthology",
      "source_ids": [
        "src-print-ultimate-prey",
        "src-print-ultimate-contents"
      ],
      "verification": "verified_metadata",
      "notes": "Contributions indexées dans coverage; contenu narratif restant à dépouiller.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-war-comic",
      "title": "Aliens vs. Predator: War",
      "year": 1995,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-essential",
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "#0–4",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-war-novel",
      "title": "Aliens vs. Predator: War — roman",
      "year": 1999,
      "medium": "novel",
      "continuity": "avp_novels_machiko",
      "source_ids": [
        "src-print-titan-avp-omni",
        "src-print-avp-novels-index"
      ],
      "verification": "to_verify",
      "notes": "Titre confirmé dans le recueil Titan; année initiale et rapport exact à la BD à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-whoever-wins",
      "title": "Alien vs. Predator: Whoever Wins… We Lose",
      "year": 2005,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "Récit court",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-wolverine",
      "title": "Predator vs. Wolverine",
      "year": 2023,
      "medium": "comic",
      "continuity": "marvel_crossover_wolverine",
      "source_ids": [
        "src-print-wolverine"
      ],
      "verification": "verified_metadata",
      "notes": "#1–4; recueil 2024 distinct de la première édition.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-xenogenesis-avp",
      "title": "Aliens vs. Predator: Xenogenesis",
      "year": 1999,
      "medium": "comic",
      "continuity": "avp_dark_horse",
      "source_ids": [
        "src-print-avp-comics-index"
      ],
      "verification": "to_verify",
      "notes": "#1–4; homonyme de Predator: Xenogenesis",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    },
    {
      "id": "work-print-xenogenesis-predator",
      "title": "Predator: Xenogenesis",
      "year": 1999,
      "medium": "comic",
      "continuity": "predator_dark_horse",
      "source_ids": [
        "src-print-marvel-omni2"
      ],
      "verification": "to_verify",
      "notes": "#1–4; date de première édition à contrôler.",
      "bibliographic_type": "original",
      "publication_status": "published",
      "origin": "licensed"
    }
  ],
  "sources": [
    {
      "id": "src-film-archives",
      "title": "Predator Archives",
      "url": "https://thewaltdisneycompany.com/news/predator-archives/",
      "publisher": "The Walt Disney Company",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Conservation de costumes, masques et armes de 1987 à 2018 ; consultation pour Badlands."
    },
    {
      "id": "src-film-avp",
      "title": "Alien vs. Predator — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/alien-vs-predator",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Date, pyramide antarctique automatisée, rite de passage et alliance avec une humaine."
    },
    {
      "id": "src-film-avp-plot",
      "title": "AVP: Alien vs. Predator — plot summaries",
      "url": "https://www.imdb.com/title/tt0370263/plotsummary/",
      "publisher": "IMDb",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Bouvetøya, Alexa Woods, Sebastian De Rosa et reconnaissance finale ; synopsis contributifs."
    },
    {
      "id": "src-film-avp-wiki",
      "title": "Alien vs. Predator (film)",
      "url": "https://en.wikipedia.org/wiki/Alien_vs._Predator_(film)",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Charles Bishop Weyland, chasseurs Scar/Celtic/Chopper, pyramide et expédition."
    },
    {
      "id": "src-film-avpr",
      "title": "Aliens vs. Predator: Requiem — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/aliens-vs-predator-requiem",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Date, réalisateurs, distribution et affrontement terrestre."
    },
    {
      "id": "src-film-avpr-faq",
      "title": "Aliens vs. Predator: Requiem — FAQ",
      "url": "https://www.imdb.com/title/tt0758730/faq/",
      "publisher": "IMDb",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Wolf nommé dans le scénario, rôle de nettoyeur et signal de détresse ; FAQ contributive."
    },
    {
      "id": "src-film-avpr-wiki",
      "title": "Aliens vs. Predator: Requiem",
      "url": "https://en.wikipedia.org/wiki/Aliens_vs._Predator%3A_Requiem",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Wolf, Predalien, Kelly, Molly, Dallas, Ricky et Gunnison."
    },
    {
      "id": "src-film-badlands",
      "title": "Predator: Badlands — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/predator-badlands",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Film, distribution, jeune Predator exclu de son clan et Thia."
    },
    {
      "id": "src-film-badlands-disney",
      "title": "Everything You Need to Know About Predator: Badlands",
      "url": "https://thewaltdisneycompany.com/news/predator-badlands/",
      "publisher": "The Walt Disney Company",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Article du 7 novembre 2025 : Dek, Thia, Kalisk, équipement à gagner, première chasse et récit du point de vue du Predator."
    },
    {
      "id": "src-film-badlands-es",
      "title": "Predator: Badlands — sinopsis",
      "url": "https://es.wikipedia.org/wiki/Predator%3A_Badlands",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Tessa, MU/TH/UR, Bud et liens avec le Kalisk ; vérification primaire encore souhaitable."
    },
    {
      "id": "src-film-badlands-language",
      "title": "Predator: Badlands propels Predator perspective at Comic-Con",
      "url": "https://www.reuters.com/business/media-telecom/predator-badlands-propels-predator-perspective-comic-con-2025-07-26/",
      "publisher": "Reuters",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Travail de Dimitrius Schuster-Koloamatangi sur la langue yautja, présenté au Comic-Con 2025."
    },
    {
      "id": "src-film-badlands-stream",
      "title": "Predator: Badlands streams exclusively on Disney+ February 12",
      "url": "https://press.disney.co.uk/news/predator-badlands-streams-exclusively-on-disney-february-12",
      "publisher": "Disney UK Press",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Annonce de diffusion en février 2026 confirmant une œuvre sortie, et non un projet à venir."
    },
    {
      "id": "src-film-kok",
      "title": "Predator: Killer of Killers — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/predator-killer-of-killers",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Anthologie animée, trois périodes, guerrière viking, frères japonais, pilote de la Seconde Guerre mondiale."
    },
    {
      "id": "src-film-kok-ending",
      "title": "Predator: Killer of Killers ending explained",
      "url": "https://www.radiotimes.com/movies/scifi/predator-killer-of-killers-ending-explained/",
      "publisher": "Radio Times",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Capture, biostase et arène ; protagonistes et relation entre les frères."
    },
    {
      "id": "src-film-kok-wiki",
      "title": "Predator: Killer of Killers",
      "url": "https://en.wikipedia.org/wiki/Predator%3A_Killer_of_Killers",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Ursa, Anders, Kenji, Kiyoshi, John Torres, Grendel King et arène."
    },
    {
      "id": "src-film-p18",
      "title": "The Predator — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/the-predator",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Date, génétique, anciens militaires et biologiste, distribution."
    },
    {
      "id": "src-film-p18-wiki",
      "title": "The Predator (film)",
      "url": "https://en.wikipedia.org/wiki/The_Predator_(film)",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Personnages, Fugitive et Upgrade, chiens, laboratoire, technologie et événements du récit."
    },
    {
      "id": "src-film-p2",
      "title": "Predator 2 — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/predator-2",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Date, Mike Harrigan, LAPD, guerre de gangs, légendes des photographies."
    },
    {
      "id": "src-film-p2-wiki",
      "title": "Predator 2",
      "url": "https://en.wikipedia.org/wiki/Predator_2",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Cadre fictionnel : Los Angeles en 1997 et conflit entre gangs."
    },
    {
      "id": "src-film-p87",
      "title": "Predator — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/predator",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Date, équipe artistique, Dutch, équipe militaire, jungle, camouflage et chasse sportive."
    },
    {
      "id": "src-film-p87-wiki",
      "title": "Predator (film)",
      "url": "https://en.wikipedia.org/wiki/Predator_(film)",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Équipe de Dutch, rôles et production ; source de repérage secondaire."
    },
    {
      "id": "src-film-predators",
      "title": "Predators — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/predators",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Date, Royce, groupe de tueurs, planète extraterrestre, nouvelle génération de chasseurs."
    },
    {
      "id": "src-film-predators-wiki",
      "title": "Predators (2010 film)",
      "url": "https://en.wikipedia.org/wiki/Predators_(2010_film)",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Désignations Classic, Tracker, Falconer, Berserker ; drone et particularité du masque."
    },
    {
      "id": "src-film-prey",
      "title": "Prey — fiche officielle",
      "url": "https://www.20thcenturystudios.com/movies/prey",
      "publisher": "20th Century Studios",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Date, Naru, Comanches, Grandes Plaines, Taabe identifié dans les légendes officielles."
    },
    {
      "id": "src-film-prey-flintlock",
      "title": "I’ll Show You How to Use It: Adolini’s Flintlock in Prey",
      "url": "https://www.avpgalaxy.net/predator-movies/prey/ill-show-you-how-to-use-it-adolinis-flintlock-in-prey/",
      "publisher": "AvP Galaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Pistolet Adolini, projectiles guidés par la visée du masque et bouclier du Feral."
    },
    {
      "id": "src-film-supp-jungle",
      "title": "Jungle Hunter Predator (1987) — biography and equipment",
      "url": "https://www.avpgalaxy.net/predator/jungle-hunter/",
      "publisher": "AvP Galaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Canon d’épaule, lames de poignet, masque, soins, autodestruction et capsule initiale ; source spécialisée secondaire."
    },
    {
      "id": "src-film-supp-wolf",
      "title": "Wolf Predator — biography and equipment",
      "url": "https://www.avpgalaxy.net/predator/wolf/",
      "publisher": "AvP Galaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Fouet, liquide dissolvant et nettoyage de l’épave ; description secondaire de Requiem."
    },
    {
      "id": "src-film-supp-wolf-toy",
      "title": "New S.H. MonsterArts Wolf Predator (Heavy Armed Version) Figure Images",
      "url": "https://toynewsi.com/136-22190",
      "publisher": "Toy News International",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Accessoires d’une figurine Wolf : deux canons, shuriken et fouet. Preuve de contenu du produit dérivé, pas preuve indépendante des propriétés à l’écran."
    },
    {
      "id": "src-film-weapons-p2",
      "title": "Every Version of the Predator Throughout History",
      "url": "https://www.gamespot.com/gallery/every-version-of-the-predator-throughout-history/2900-2226/",
      "publisher": "GameSpot",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Armes associées au chasseur urbain : filet, combistick, smart disc."
    },
    {
      "id": "src-film-winston-p2",
      "title": "Predator 2: Making the Predator Suits",
      "url": "https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits",
      "publisher": "Stan Winston School of Character Arts",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Atelier des costumes, variantes de têtes, Elder, trophée Alien, flintlock et individualisation du chasseur urbain."
    },
    {
      "id": "src-film-yard-badlands",
      "title": "Inside the VFX of Predator: Badlands",
      "url": "https://theyard-vfx.com/2026/01/20/inside-the-vfx-of-predator-badlands/",
      "publisher": "The Yard VFX",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Visage numérique de Dek, mandibules, mécanique de Thia, réparation, Tessa et créatures."
    },
    {
      "id": "src-film-yard-breakdown",
      "title": "Predator: Badlands — VFX breakdown",
      "url": "https://theyard-vfx.com/2026/01/27/predator-badlands-vfx-breakdown/",
      "publisher": "The Yard VFX",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Yautja Prime, créatures et doublures numériques."
    },
    {
      "id": "src-film-yard-cave",
      "title": "Creatures take the lead in Predator: Badlands",
      "url": "https://theyard-vfx.com/2026/04/01/creatures-take-the-lead-in-predator-badlands/",
      "publisher": "The Yard VFX",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Créatures et duel dans la grotte de cristal."
    },
    {
      "id": "src-film-yard-project",
      "title": "Predator: Badlands — projet VFX",
      "url": "https://theyard-vfx.com/title-item/predator-badlands/",
      "publisher": "The Yard VFX",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Dek et Kwei, créatures, effets environnementaux et réparation mécanique de Thia."
    },
    {
      "id": "src-game-avp-arcade",
      "title": "Alien vs. Predator (1994) — Capcom arcade",
      "url": "https://www.mobygames.com/game/63136/alien-vs-predator/",
      "publisher": "MobyGames",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-arcade-manual",
      "title": "Alien vs. Predator — Capcom operator manual",
      "url": "https://manualzz.com/doc/8361957/capcom-alien-vs.-predator-user-manual",
      "publisher": "Capcom, manuel original archivé sur Manualzz",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Document original de borne, millésime 1994. Pas une preuve pour toutes les identités de personnages."
    },
    {
      "id": "src-game-avp-classic-manual",
      "title": "Aliens versus Predator Classic 2000 — manual",
      "url": "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3730/manuals/Aliens%20Versus%20Predator%20Classic%202000%20Manual.pdf?t=1579791217",
      "publisher": "Rebellion / Fox, manuel distribué sur Steam",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Section Predator, pages imprimées 9–11; armes, énergie, camouflage, médecine, grappin."
    },
    {
      "id": "src-game-avp-classic-store",
      "title": "Aliens versus Predator Classic 2000 — Steam",
      "url": "https://store.steampowered.com/app/3730/",
      "publisher": "Rebellion / Steam",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-evolution",
      "title": "Alien vs Predator: Evolution",
      "url": "https://www.angrymobgames.com/avp-evolution/",
      "publisher": "Angry Mob Games",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-evolution-story",
      "title": "Alien vs Predator: Evolution — announcement trailer",
      "url": "https://www.avpgalaxy.net/2013/01/28/new-avp-evolution-trailer-images/",
      "publisher": "Fox / Angry Mob Games, communiqué reproduit par AvP Galaxy",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-extinction-creator",
      "title": "Aliens versus Predator: Extinction — interview Zono",
      "url": "https://www.avpunknown.com/games/2000/avpextinction",
      "publisher": "Zono, entretien reproduit par AvP Unknown",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Entretien avec les développeurs; distinction nouveautés de jeu et références antérieures."
    },
    {
      "id": "src-game-avp-extinction-units",
      "title": "AvP Extinction: Predator Units & Upgrades Guide",
      "url": "https://www.avpgalaxy.net/games/avp-extinction/predators/",
      "publisher": "AvP Galaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Index des unités; détails chiffrés non importés sans contrôle du jeu."
    },
    {
      "id": "src-game-avp-gb",
      "title": "Alien vs Predator: The Last of His Clan (1993)",
      "url": "https://www.mobygames.com/game/24743/alien-vs-predator-the-last-of-his-clan/",
      "publisher": "MobyGames",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-jaguar-manual",
      "title": "Alien vs Predator — Atari Jaguar manual",
      "url": "https://atariage.com/manual_html_page.php?SoftwareID=2538",
      "publisher": "Atari / Rebellion, manuel original archivé sur AtariAge",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Scénario Camp Golgotha; arsenal, rites et système de points propres à la version Jaguar."
    },
    {
      "id": "src-game-avp-mobile-requiem",
      "title": "AVP: Requiem (2007) — mobile",
      "url": "https://www.mobygames.com/game/53286/avp-requiem/",
      "publisher": "MobyGames",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-mobile2004",
      "title": "Alien vs. Predator — Superscape, mobile",
      "url": "https://gamefaqs.gamespot.com/mobile/924209-alien-vs-predator",
      "publisher": "GameFAQs",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-mobile2004-elite",
      "title": "Alien vs. Predator by Elite — mobile",
      "url": "https://gamefaqs.gamespot.com/mobile/927673-alien-vs-predator-by-elite",
      "publisher": "GameFAQs",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-primal",
      "title": "Aliens Versus Predator 2: Primal Hunt (2002)",
      "url": "https://www.mobygames.com/game/8449/aliens-versus-predator-2-primal-hunt/",
      "publisher": "MobyGames",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-requiem-psp",
      "title": "Aliens vs. Predator: Requiem — release details",
      "url": "https://gamefaqs.gamespot.com/psp/942783-aliens-vs-predator-requiem/data",
      "publisher": "GameFAQs, notice commerciale archivée",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp-snes",
      "title": "Alien vs Predator (1993) — SNES",
      "url": "https://www.mobygames.com/game/20503/alien-vs-predator/",
      "publisher": "MobyGames",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp2-index",
      "title": "Aliens versus Predator 2 (2001): Gameplay & Development",
      "url": "https://www.avpgalaxy.net/games/avp2/",
      "publisher": "AvP Galaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp2-manual",
      "title": "Aliens versus Predator 2 — manual",
      "url": "https://manuals.plus/m/80b7f8b338cc0a93dfd1de5b751b4d6e271e91eed31f934119d52710179952f2",
      "publisher": "Fox / Monolith, manuel original archivé sur Manuals+",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Pages imprimées 31–34: arsenal, outils, visions et saut Predator. Archive du document primaire, pas avis du site."
    },
    {
      "id": "src-game-avp2-prince",
      "title": "Prince — character entry",
      "url": "https://avp.fandom.com/wiki/Prince",
      "publisher": "Xenopedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Identifie le protagoniste d’AvP2; les hypothèses de rang et ascendance ne sont pas importées."
    },
    {
      "id": "src-game-avp2010-dark",
      "title": "Dark — character entry",
      "url": "https://avp.fandom.com/wiki/Dark",
      "publisher": "Xenopedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Nomenclature du protagoniste issue du skin multijoueur, et non d’un nom prononcé dans la campagne."
    },
    {
      "id": "src-game-avp2010-index",
      "title": "Aliens vs. Predator (2010 video game)",
      "url": "https://avp.fandom.com/wiki/Aliens_vs._Predator_%282010_video_game%29",
      "publisher": "Xenopedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-avp2010-lord",
      "title": "Lord — character entry",
      "url": "https://avp.fandom.com/wiki/Lord",
      "publisher": "Xenopedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Ancien de la campagne et nom provenant d’un skin multijoueur; sarcophage et bio-casque."
    },
    {
      "id": "src-game-avp2010-store",
      "title": "Aliens vs. Predator — Steam",
      "url": "https://store.steampowered.com/app/10680/Aliens_vs_Predator",
      "publisher": "SEGA / Steam",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-capcom-hunter-guide",
      "title": "Alien vs. Predator — Predator Hunter guide (2006)",
      "url": "https://gamefaqs.gamespot.com/arcade/583716-alien-vs-predator/faqs/41975",
      "publisher": "Kevin He / VicViper_Mk2 / GameFAQs",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Guide joueur: catégories d’ennemis, armes ramassées et gestes du Hunter. Nomenclature à comparer à l’affichage de la borne."
    },
    {
      "id": "src-game-capcom-neca-aliens",
      "title": "Alien vs Predator Arcade — Alien assortment",
      "url": "https://store.necaonline.com/blogs/news/shipping-this-week-it-accessory-set-and-alien-vs-predator-arcade-aliens-assortment-1",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Publication officielle sous licence: Chrysalis, Razor Claws et Arachnoid sont explicitement des adversaires du jeu 1994."
    },
    {
      "id": "src-game-classic-manual-archive",
      "title": "Aliens versus Predator (1999) — manual archive",
      "url": "https://www.mogelpower.de/manuals/Aliens_versus_1999_Predator_Handbuch_Englisch.pdf",
      "publisher": "Fox / Rebellion, manuel original archivé sur Mogelpower",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Précise le Speargun et distingue son fonctionnement de celui d’AvP2."
    },
    {
      "id": "src-game-concrete-arsenal",
      "title": "Predator Concrete Jungle — arsenal index",
      "url": "https://weyland.fandom.com/wiki/Predator%3A_Concrete_Jungle",
      "publisher": "Weyland-Yutani corporation Wiki",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Index secondaire de l’arsenal; noms et propriétés à confronter au menu du jeu."
    },
    {
      "id": "src-game-concrete-index",
      "title": "Predator: Concrete Jungle (2005) | Info & Development",
      "url": "https://www.avpgalaxy.net/games/predator-concrete-jungle/",
      "publisher": "AvP Galaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-concrete-neca",
      "title": "Video Game Appearance Ultimate Scarface Predator",
      "url": "https://store.necaonline.com/blogs/behind-the-scenes/closer-look-video-game-appearance-ultimate-scarface-predator",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Produit sous licence explicitement fondé sur Concrete Jungle; Scarface, Neonopolis, exile et accessoires."
    },
    {
      "id": "src-game-concrete-walkthrough",
      "title": "Predator: Concrete Jungle — guide SubSane",
      "url": "https://gamefaqs.gamespot.com/ps2/920520-predator-concrete-jungle/faqs/36860",
      "publisher": "SubSane / GameFAQs",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Guide joueur du 15 juillet 2005; repérage des niveaux, outils et adversaires à contrôler sur la copie du jeu."
    },
    {
      "id": "src-game-concrete-walkthrough2",
      "title": "Concrete Jungle — walkthrough and unlock guide",
      "url": "https://www.avpgalaxy.net/games/predator-concrete-jungle/walkthrough/",
      "publisher": "AvP Galaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-concrete-xenopedia",
      "title": "Predator: Concrete Jungle (video game)",
      "url": "https://avp.fandom.com/wiki/Predator%3A_Concrete_Jungle_%28video_game%29",
      "publisher": "Xenopedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-fortnite-predator",
      "title": "Predator Joins the Fortnite Chapter 2 Season 5 Battle Pass",
      "url": "https://www.fortnite.com/news/predator-joins-the-fortnite-chapter-2-season-5-battle-pass",
      "publisher": "Epic Games",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-franchise-game-list",
      "title": "List of Alien, Predator, and Alien vs. Predator games",
      "url": "https://en.wikipedia.org/wiki/List_of_Alien%2C_Predator%2C_and_Alien_vs._Predator_games",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Pistes bibliographiques pour titres mobiles anciens; aucune validation de lore détaillé."
    },
    {
      "id": "src-game-ghosts-predator",
      "title": "Call of Duty: Ghosts — Devastation",
      "url": "https://store.steampowered.com/app/259251/Call_of_Duty_Ghosts_Devastation/",
      "publisher": "Activision / Steam",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-mkx-predator",
      "title": "Mortal Kombat X — Predator DLC",
      "url": "https://store.steampowered.com/app/351550/Predator/",
      "publisher": "NetherRealm / Warner Bros. / Steam",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-225",
      "title": "Patch Notes 2.25 — bots and armor styles",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-2-25/23620",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-about",
      "title": "About — missions, factions and trophy hunting",
      "url": "https://predator.illfonic.com/about/",
      "publisher": "IllFonic",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-airstrip",
      "title": "Predator: Hunting Grounds comes to Steam with April update",
      "url": "https://blog.playstation.com/?p=348566",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-alpha114",
      "title": "Patch Notes 1.14 — Alpha, katana and cosmetics",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-1-14/12068",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-anubis",
      "title": "Patch Notes 3.2.0 — Anubis and Eye of Ra",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-3-2-0/36078",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-bionic242",
      "title": "Patch Notes 2.42 — Bionic and Bone mask",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-2-42/28894",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-city116",
      "title": "Patch 1.16 — City Hunter and Wrist Launcher",
      "url": "https://forum.predator.illfonic.com/t/patch-1-16/12536",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-cleopatra",
      "title": "Become the fearsome Cleopatra with this month’s new additions",
      "url": "https://blog.playstation.com/2021/08/31/become-the-fearsome-cleopatra-with-this-months-new-additions-to-predator-hunting-grounds/",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-dante",
      "title": "Marshawn Lynch arrives as Dante Beast Mode Jefferson",
      "url": "https://blog.playstation.com/2020/12/08/marshawn-lynch-arrives-in-predator-hunting-grounds-as-dante-beast-mode-jefferson",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-deluxe",
      "title": "Predator: Hunting Grounds — Édition numérique deluxe",
      "url": "https://store.playstation.com/fr-fr/product/EP9000-CUSA16559_00-PHGDIGITALDELUXE",
      "publisher": "PlayStation Store",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-dutch",
      "title": "Dutch Arrives In Predator: Hunting Grounds",
      "url": "https://blog.playstation.com/2020/05/26/dutch-arrives-in-predator-hunting-grounds/",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-dutch87",
      "title": "Dutch 87 and a Free Trial Coming to Predator: Hunting Grounds",
      "url": "https://blog.playstation.com/2020/08/25/dutch-87-and-a-free-trial-coming-to-predator-hunting-grounds/",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-emissary239",
      "title": "Patch Notes 2.39 — Emissary",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-2-39/27316",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-exalted",
      "title": "Exalted Predator is here!",
      "url": "https://forum.predator.illfonic.com/t/exalted-predator-is-here/36265",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-excavation",
      "title": "New map and mode arrive today in Predator: Hunting Grounds",
      "url": "https://blog.playstation.com/?p=341556",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-exiled228",
      "title": "Patch Notes 2.28 — Exiled, night maps and masks",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-2-28/24642",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-father",
      "title": "The Father Predator joins the hunt! — patch 3.7.0",
      "url": "https://forum.predator.illfonic.com/t/the-father-predator-joins-the-hunt/37649",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-feral300",
      "title": "Patch Notes 3.0.0 — Feral and ninth generation update",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-3-0-0/33939",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-feral310",
      "title": "Patch Notes 3.1.0 — Feral equipment",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-3-1-0/34699",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-fireteam",
      "title": "The Fireteam — classes",
      "url": "https://predator.illfonic.com/the-fireteam/",
      "publisher": "IllFonic",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-gladiator",
      "title": "Gladiator Predator is here!",
      "url": "https://forum.predator.illfonic.com/t/gladiator-predator-is-here/34743",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-home",
      "title": "Predator: Hunting Grounds — catalogue officiel",
      "url": "https://predator.illfonic.com/",
      "publisher": "IllFonic",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Catalogue DLC officiel; noms des classes et ensembles commercialisés."
    },
    {
      "id": "src-game-phg-isabelle",
      "title": "Sniper Isabelle comes to Predator: Hunting Grounds in new DLC",
      "url": "https://blog.playstation.com/2021/06/29/sniper-isabelle-comes-to-predator-hunting-grounds-in-new-dlc/",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-jotun",
      "title": "The Jotun Predator has arrived! — patch 3.6.0",
      "url": "https://forum.predator.illfonic.com/t/the-jotun-predator-has-arrived/37412",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-june2020",
      "title": "June free update now live in Predator: Hunting Grounds",
      "url": "https://blog.playstation.com/2020/06/12/june-free-update-now-live-in-predator-hunting-grounds/",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-maps-index",
      "title": "Maps — Predator: Hunting Grounds",
      "url": "https://hg.yautja.net/newbie/maps/",
      "publisher": "hg.yautja.net",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Index communautaire des six cartes; topographie et variantes à contrôler en jeu."
    },
    {
      "id": "src-game-phg-oni",
      "title": "Oni Predator is here!",
      "url": "https://forum.predator.illfonic.com/t/oni-predator-is-here/36985",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-party1",
      "title": "Predator: Hunting Grounds introduces the Hunting Party",
      "url": "https://blog.playstation.com/2021/12/15/predator-hunting-grounds-introduces-the-hunting-party/",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-party2",
      "title": "Hunting Party DLC Pack 2",
      "url": "https://forum.predator.illfonic.com/t/hunting-party-dlc-pack-2/29712",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-party3",
      "title": "Hunting Party DLC Pack 3 — patch 2.47",
      "url": "https://forum.predator.illfonic.com/t/hunting-party-dlc-pack-3/29879",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-predator",
      "title": "The Predator — classes, weapons and tech",
      "url": "https://predator.illfonic.com/the-predator/",
      "publisher": "IllFonic",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-samurai",
      "title": "The Samurai Predator arrives in Predator: Hunting Grounds",
      "url": "https://blog.playstation.com/2020/06/30/the-samurai-predator-arrives-in-predator-hunting-grounds/",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-spec219",
      "title": "Patch Notes 2.19 — Predator specializations",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-2-19/20975",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Noms et effets qualitatifs des quinze spécialisations introduites en 2.19; état historique, pas chiffres actuels."
    },
    {
      "id": "src-game-phg-valkyrie",
      "title": "New year, new mode, new content for Predator: Hunting Grounds",
      "url": "https://blog.playstation.com/2021/02/16/new-year-new-mode-new-content-for-predator-hunting-grounds/",
      "publisher": "IllFonic / PlayStation Blog",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-viking208",
      "title": "Patch Notes 2.08 — Viking and cosmetic patterns",
      "url": "https://forum.predator.illfonic.com/t/patch-notes-2-08/15883",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-phg-witch",
      "title": "The Witch Predator has arrived!",
      "url": "https://forum.predator.illfonic.com/t/the-witch-predator-has-arrived/36352",
      "publisher": "IllFonic, premier message officiel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-predator-classic-index",
      "title": "Predator (video game)",
      "url": "https://en.wikipedia.org/wiki/Predator_%28video_game%29",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-predator2-index",
      "title": "Predator 2 Games (1990–1992)",
      "url": "https://www.avpgalaxy.net/games/predator-2/",
      "publisher": "AvP Galaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-predators-mobile-creator",
      "title": "Predators",
      "url": "https://www.angrymobgames.com/predators/",
      "publisher": "Angry Mob Games",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-predators-mobile-release",
      "title": "Predators (2010) — releases",
      "url": "https://www.mobygames.com/game/96457/predators/",
      "publisher": "MobyGames",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-primal-ancient",
      "title": "Ancient Predator (LV-1201)",
      "url": "https://avp.fandom.com/wiki/Ancient_Predator_%28LV-1201%29",
      "publisher": "Xenopedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-game-wildlands-predator",
      "title": "Ghost Recon Wildlands — Predator challenge announcement",
      "url": "https://news.ubisoft.com/en-us/article/5bMAmXswrJeBLSlnoResJT/ghost-recon-wildlands-legendary-movie-monster-the-predator-coming-in-free-dlc",
      "publisher": "Ubisoft",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et éléments explicitement nommés dans la publication."
    },
    {
      "id": "src-print-archie",
      "title": "Archie Comics and Dark Horse Unveil the Unthinkable",
      "url": "https://archiecomics.com/archie-comics-and-dark-horse-unveil-the-unthinkable-archie-meets-predator/",
      "publisher": "Archie Comics",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Annonce du crossover 2015; ne pas le classer comme fan fiction.",
      "retrieval_ref": "turn45search0"
    },
    {
      "id": "src-print-archie2",
      "title": "Revenge Comes to Riverdale in Archie vs. Predator 2",
      "url": "https://archiecomics.com/revenge-comes-to-riverdale-in-archie-vs-predator-2/",
      "publisher": "Archie Comics",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Cinq numéros à partir du 24/07/2019; Predator-Archie.",
      "retrieval_ref": "turn45search1"
    },
    {
      "id": "src-print-armageddon",
      "title": "Alien vs. Predator: Armageddon (The Rage War #3)",
      "url": "https://titanbooks.com/8396-alien-vs-predator-armageddon-the-rage-war-3/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Rage, Human Sphere et androïde Liliya.",
      "retrieval_ref": "turn13view4"
    },
    {
      "id": "src-print-avp-30",
      "title": "Aliens vs. Predator: The Original Comics Series — 30th Anniversary Edition",
      "url": "https://digital.darkhorse.com/books/47483ce0aec5466783599e38c9d0ac47/aliens-vs-predator-the-original-comics-series-30th-anniversary-edition",
      "publisher": "Dark Horse",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Édition anniversaire 2020 et crédits du cycle original.",
      "retrieval_ref": "turn8search6"
    },
    {
      "id": "src-print-avp-comics-index",
      "title": "Aliens vs. Predator (comics)",
      "url": "https://en.wikipedia.org/wiki/Aliens_vs._Predator_(comics)",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Index bibliographique de récits AVP; certaines dates sont contradictoires.",
      "retrieval_ref": "turn38view0"
    },
    {
      "id": "src-print-avp-essential",
      "title": "Aliens vs. Predator: The Essential Comics Volume 1",
      "url": "https://digital.darkhorse.com/books/9bb496a44e944fcda26662b44db247be/aliens-vs-predator-the-essential-comics-volume-1",
      "publisher": "Dark Horse",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Trilogie de Machiko: série originale, War, Three World War.",
      "retrieval_ref": "turn8search5"
    },
    {
      "id": "src-print-avp-fire-story",
      "title": "Alien vs. Predator: Fire and Stone",
      "url": "https://www.avpcentral.com/alien-vs-predator-fire-and-stone",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Repérage des quatre numéros, personnages et vaisseaux.",
      "retrieval_ref": "turn28search0"
    },
    {
      "id": "src-print-avp-novels-index",
      "title": "List of Alien vs. Predator novels",
      "url": "https://en.wikipedia.org/wiki/List_of_Alien_vs._Predator_novels",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Bibliographie initiale des romans Machiko et de la novélisation 2004.",
      "retrieval_ref": "turn54search9"
    },
    {
      "id": "src-print-avp-original-story",
      "title": "Aliens vs. Predator (1990): Comic Overview",
      "url": "https://www.avpcentral.com/aliens-vs-predator-1990",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Ryushi, Rhynth, Chigusa et première histoire de Machiko.",
      "retrieval_ref": "turn43search0"
    },
    {
      "id": "src-print-badlands-prequel",
      "title": "Predator: Badlands (2025) #1",
      "url": "https://www.marvel.com/comics/issue/130732/predator_badlands_2025_1",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Préquelle officielle en collaboration avec Dan Trachtenberg; publication 12/11/2025.",
      "retrieval_ref": "turn24search2"
    },
    {
      "id": "src-print-batman-collection",
      "title": "DC Comics/Dark Horse Comics: Batman vs. Predator",
      "url": "https://www.dc.com/graphic-novels/dc-comics/dark-horse-comics-batman-vs-predator",
      "publisher": "DC",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Recueil 2017 réunissant les trois mini-séries Batman/Predator.",
      "retrieval_ref": "turn17search4"
    },
    {
      "id": "src-print-black-panther",
      "title": "Predator vs. Black Panther (2024) #1",
      "url": "https://www.marvel.com/comics/issue/120985/predator_vs_black_panther_2024_1_variant/variant",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Wakanda, vibranium et jeune chasseur.",
      "retrieval_ref": "turn24search5"
    },
    {
      "id": "src-print-bloodshed",
      "title": "Predator: Bloodshed #1",
      "url": "https://prhcomics.com/book/?isbn=75960621517100111",
      "publisher": "Penguin Random House / Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Parution 25/02/2026 et tournoi clandestin d’arts martiaux.",
      "retrieval_ref": "turn26search2"
    },
    {
      "id": "src-print-bw-blood",
      "title": "Predator: Black, White & Blood Treasury Edition",
      "url": "https://www.marvel.com/comics/collection/127227/predator_black_white_blood_treasury_edition_trade_paperback",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Recueil 2026 de la série 2025 #1–4; anthologie graphique.",
      "retrieval_ref": "turn8search1"
    },
    {
      "id": "src-print-deadliest",
      "title": "Aliens vs. Predator: Deadliest of the Species",
      "url": "https://www.avpcentral.com/aliens-vs-predator-deadliest-of-the-species",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Caryn, Big Mama, Toy et Liberté; repérage pour contrôle dans les numéros.",
      "retrieval_ref": "turn43search2"
    },
    {
      "id": "src-print-dh-backlist",
      "title": "Dark Horse Backlist 2009",
      "url": "https://images.darkhorse.com/common/salestools/catalogs/DH_Backlist_2009.pdf",
      "publisher": "Dark Horse",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Catalogue des omnibus et des romans DH Press.",
      "retrieval_ref": "turn20search8"
    },
    {
      "id": "src-print-dredd",
      "title": "Predator vs. Judge Dredd vs. Aliens",
      "url": "https://digital.darkhorse.com/series/755/predator-vs-judge-dredd-vs-aliens",
      "publisher": "Dark Horse",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Distingue les anciennes confrontations et le nouveau crossover triple.",
      "retrieval_ref": "turn17search8"
    },
    {
      "id": "src-print-dredd-1997",
      "title": "Predator vs. Judge Dredd",
      "url": "https://www.avpcentral.com/predator-vs-judge-dredd",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Numéros 1997 et rééditions; contrôle de dates nécessaire.",
      "retrieval_ref": "turn47search1"
    },
    {
      "id": "src-print-eyes-contents",
      "title": "Predator: Eyes of the Demon — table des matières",
      "url": "https://bryanthomasschmidt.net/predator-eyes-of-the-demon/",
      "publisher": "Bryan Thomas Schmidt",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Quinze nouvelles, auteurs et pages initiales publiés par l’anthologiste.",
      "retrieval_ref": "turn57search1"
    },
    {
      "id": "src-print-eyes-demon",
      "title": "Predator: Eyes of the Demon",
      "url": "https://titanbooks.com/70955-predator-predator-eyes-of-the-demon/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Anthologie de quinze nouvelles; auteurs.",
      "retrieval_ref": "turn13view6"
    },
    {
      "id": "src-print-fire-stone",
      "title": "Aliens Predator AVP Prometheus Fire and Stone",
      "url": "https://digital.darkhorse.com/pages/51/aliens-predator-avp-prometheus-fire-and-stone",
      "publisher": "Dark Horse",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Périmètre éditorial du cycle Fire and Stone.",
      "retrieval_ref": "turn16search15"
    },
    {
      "id": "src-print-flesh",
      "title": "Predator: Flesh and Blood",
      "url": "https://avp.fandom.com/wiki/Predator%3A_Flesh_and_Blood",
      "publisher": "Xenopedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Famille Ciejek et Felicity; contrôle dans le roman nécessaire.",
      "retrieval_ref": "turn21search4"
    },
    {
      "id": "src-print-hashori",
      "title": "Hashori: Widow Clan Hunter of the Rage War",
      "url": "https://www.avpcentral.com/hashori-predator",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Hashori, Widow Clan et Zeere Za; référence de chapitre encore requise.",
      "retrieval_ref": "turn54search6"
    },
    {
      "id": "src-print-hunters-announcement",
      "title": "Dark Horse Announces Predator: Hunters",
      "url": "https://www.avpgalaxy.net/2017/02/10/dark-horse-announces-predator-hunters/",
      "publisher": "AvPGalaxy",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Annonce et propos attribués à Chris Warner sur le retour de Nakai et Graves.",
      "retrieval_ref": "turn43search35"
    },
    {
      "id": "src-print-hunters-hunted",
      "title": "The Predator: Hunters and Hunted — Official Movie Prequel",
      "url": "https://titanbooks.com/9076-the-predator-hunters-and-hunted-official-movie-prequel/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Roger Elliott, Reapers et Project Stargazer.",
      "retrieval_ref": "turn40view1"
    },
    {
      "id": "src-print-hunters-story",
      "title": "Predator: Hunters: Plot, Characters & Lore",
      "url": "https://www.avpcentral.com/predator-hunters",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Équipe de Jaya Soames et liens avec Big Game, Bad Blood et Nemesis.",
      "retrieval_ref": "turn43search19"
    },
    {
      "id": "src-print-if-bleeds",
      "title": "Predator: If It Bleeds",
      "url": "https://titanbooks.com/9198-predator-if-it-bleeds/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Anthologie 2017; ne valide pas individuellement ses nouvelles.",
      "retrieval_ref": "turn6search32"
    },
    {
      "id": "src-print-if-bleeds-contents",
      "title": "Predator: If It Bleeds — table des matières de l’éditeur scientifique",
      "url": "https://bryanthomasschmidt.net/writings/anthologies-edited/predator-if-it-bleeds/",
      "publisher": "Bryan Thomas Schmidt",
      "source_type": "creator",
      "checked_at": "2026-11-06",
      "supports": "Liste des seize nouvelles; titre Tin Warrior(s) à contrôler sur l’exemplaire.",
      "retrieval_ref": "turn56search0"
    },
    {
      "id": "src-print-incursion",
      "title": "Predator: Incursion (The Rage War #1)",
      "url": "https://titanbooks.com/8397-predator-incursion-the-rage-war-1/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Trilogie de Tim Lebbon; déplacement de vaisseaux Yautja devant les Xénomorphes.",
      "retrieval_ref": "turn13view2"
    },
    {
      "id": "src-print-invasion",
      "title": "Alien: Invasion (The Rage War #2)",
      "url": "https://titanbooks.com/8125-alien-invasion-the-rage-war-2/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Alliance humains/Predators contre la Rage dans cette trilogie.",
      "retrieval_ref": "turn40view2"
    },
    {
      "id": "src-print-jla",
      "title": "JLA versus Predator — GCD",
      "url": "https://www.comics.org/issue/356506/",
      "publisher": "Grand Comics Database",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Crédits et Predators génétiquement modifiés reproduisant les pouvoirs de la JLA.",
      "retrieval_ref": "turn48search2"
    },
    {
      "id": "src-print-life-death",
      "title": "Aliens Predator Prometheus AVP: The Complete Life and Death",
      "url": "https://digital.darkhorse.com/books/29071bbe51d54a0e915d88c04668669c/aliens-predator-prometheus-avp-the-complete-life-and-death-hc",
      "publisher": "Dark Horse",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Existence du recueil du cycle Life and Death.",
      "retrieval_ref": "turn16search9"
    },
    {
      "id": "src-print-magnus",
      "title": "Predator Versus Magnus, Robot Fighter Vol 1",
      "url": "https://valiant.fandom.com/wiki/Predator_Versus_Magnus%2C_Robot_Fighter_Vol_1",
      "publisher": "Valiant Comics Database",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Bibliographie du crossover de 1992–1993.",
      "retrieval_ref": "turn46search0"
    },
    {
      "id": "src-print-magnus-trophy",
      "title": "Predator Versus Magnus, Robot Fighter — TPB",
      "url": "https://valiant.fandom.com/wiki/Predator_Versus_Magnus%2C_Robot_Fighter_%28TPB%29",
      "publisher": "Valiant Comics Database",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Casque X-O comme trophée au cœur de ce seul crossover.",
      "retrieval_ref": "turn46search1"
    },
    {
      "id": "src-print-marvel-kills",
      "title": "Predator Kills the Marvel Universe (2025) #1",
      "url": "https://www.marvel.com/comics/issue/130320/predator_kills_the_marvel_universe_2025_1_variant/variant",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Predator King, arsenal de vibranium et invasion de la Terre dans ce crossover.",
      "retrieval_ref": "turn26search0"
    },
    {
      "id": "src-print-marvel-omni1",
      "title": "Marvel Previews — Predator: The Original Years Omnibus Vol. 1",
      "url": "https://prhcomics.com/wp-content/uploads/2022/02/PREVIEWS2021006_MAY_2022_FINAL.pdf",
      "publisher": "Marvel / Penguin Random House",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Titres et plages de numéros annoncés dans le premier omnibus.",
      "retrieval_ref": "turn8search10"
    },
    {
      "id": "src-print-marvel-omni2",
      "title": "Marvel Previews — Predator: The Original Years Omnibus Vol. 2",
      "url": "https://prhcomics.com/wp-content/uploads/2023/07/PREVIEWS2021023_FINAL_OCT_2023yjd.pdf",
      "publisher": "Marvel / Penguin Random House",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Contenu annoncé du deuxième omnibus; distinguer prévision et date finale.",
      "retrieval_ref": "turn8search11"
    },
    {
      "id": "src-print-midnight",
      "title": "Predator: Forever Midnight — Novel Plot, Characters & Lore",
      "url": "https://www.avpcentral.com/predator-forever-midnight",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Hish-Qu-Ten, Midnight, Randall Ness et Shesh-Kuk; à contrôler dans le roman.",
      "retrieval_ref": "turn21search1"
    },
    {
      "id": "src-print-neca-ahab",
      "title": "NECA — Ultimate Ahab",
      "url": "https://store.necaonline.com/blogs/news/shipping-this-week-ultimate-ahab-ultimate-dream-sequence-jason-and-chucky-thanos-groot-head-knockers-1",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Design Ultimate Ahab et accessoires; ne pas inférer dimensions réelles depuis le jouet.",
      "retrieval_ref": "turn33search1"
    },
    {
      "id": "src-print-neca-ahab-origin",
      "title": "NECA — Fire and Stone Ahab SDCC 2014",
      "url": "https://store.necaonline.com/blogs/san-diego-comic-con/sdcc-feature-friday-4-exclusive-fire-and-stone-ahab-predator-action-figure",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Lien officiel entre Ahab et Fire and Stone.",
      "retrieval_ref": "turn33search2"
    },
    {
      "id": "src-print-neca-bad-blood",
      "title": "NECA — Ultimate Bad Blood vs Enforcer",
      "url": "https://store.necaonline.com/blogs/news/shipping-this-week-nightmare-on-elm-street-accessory-set-ultimate-bad-blood-enforcer-predator-2-pack-1",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Duo issu de la BD Bad Blood et versions 2018.",
      "retrieval_ref": "turn31search4"
    },
    {
      "id": "src-print-neca-blade",
      "title": "NECA — Predator Blade Fighter Vehicle",
      "url": "https://store.necaonline.com/blogs/news/shipping-this-week-predator-blade-fighter-vehicle",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Reprise du véhicule Kenner 1993, fonctions mécaniques du jouet.",
      "retrieval_ref": "turn36search2"
    },
    {
      "id": "src-print-neca-golden",
      "title": "NECA Toy Fair 2018 — Golden Angel",
      "url": "https://store.necaonline.com/blogs/toy-fair/toy-fair-2018-day-2-reveals-action-figures-from-aliens-series-13-alien-vs-predator-arcade-more",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Golden Angel rattaché à Predator: 1718; distinct d’une biographie universelle du pistolier.",
      "retrieval_ref": "turn31search1"
    },
    {
      "id": "src-print-neca-lasershot",
      "title": "NECA — Ultimate Lasershot Predator",
      "url": "https://store.necaonline.com/blogs/news/shipping-this-week-ultimate-lasershot-predator-8-cloth-new-nightmare-freddy-and-restocks-of-the-life-size-groot-flasher-gremlins-and-e-t-stunt-puppets-1",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Lasershot Clan Leader, accessoires et origine hommage Kenner.",
      "retrieval_ref": "turn36search0"
    },
    {
      "id": "src-print-neca-viper",
      "title": "NECA — Predator Series 12 line-up update",
      "url": "https://store.necaonline.com/blogs/news/174238279-action-figure-update-predators-series-12-line-up-is-changing",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Viper présenté comme création NECA et pilote du Blade Fighter.",
      "retrieval_ref": "turn31search5"
    },
    {
      "id": "src-print-neca10",
      "title": "NECA — Predator Series 10",
      "url": "https://store.necaonline.com/blogs/news/shipping-predators-series-10-action-figures",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Lava Planet, Nightstorm et Hive Wars: hommages Kenner.",
      "retrieval_ref": "turn33search4"
    },
    {
      "id": "src-print-neca13",
      "title": "NECA — Predator Series 13",
      "url": "https://store.necaonline.com/blogs/news/shipping-this-week-predator-7-scale-action-figures-series-13",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Renegade, Scavage et Cracked Tusk: variantes issues des jouets Kenner.",
      "retrieval_ref": "turn34search16"
    },
    {
      "id": "src-print-neca16",
      "title": "NECA — Predator Series 16",
      "url": "https://store.necaonline.com/blogs/news/closer-look-predator-series-16-action-figures-a-kenner-tribute",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Spiked Tail, Stalker et Ghost: hommages Kenner.",
      "retrieval_ref": "turn34search2"
    },
    {
      "id": "src-print-neca18",
      "title": "NECA — Predator Series 18 shipment",
      "url": "https://store.necaonline.com/blogs/news/shipping-this-week-predator-series-18-aliens-ultimate-warriors-chucky-body-knocker-and-ultimate-chucky-restock-1",
      "publisher": "NECA",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Hornhead, Broken Tusk et Machiko; Machiko est explicitement une humaine dans la description.",
      "retrieval_ref": "turn31search0"
    },
    {
      "id": "src-print-novel2018",
      "title": "The Predator: The Official Movie Novelization",
      "url": "https://titanbooks.com/9064-the-predator-the-official-movie-novelization/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Adaptation romanesque 2018; auteurs et édition.",
      "retrieval_ref": "turn40view3"
    },
    {
      "id": "src-print-planet-apes",
      "title": "Predator vs. the Planet of the Apes #1",
      "url": "https://prhcomics.com/book/?isbn=75960621569000111",
      "publisher": "Penguin Random House / Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Publication annoncée 29/07/2026; astronaute Arch.",
      "retrieval_ref": "turn26search7"
    },
    {
      "id": "src-print-pred-comics-index",
      "title": "List of Predator (franchise) comics",
      "url": "https://en.wikipedia.org/wiki/List_of_Predator_(franchise)_comics",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Repérage des récits courts et dates à contrôler sur les éditions.",
      "retrieval_ref": "turn38view1"
    },
    {
      "id": "src-print-pred-novels-index",
      "title": "List of Predator novels",
      "url": "https://en.wikipedia.org/wiki/List_of_Predator_novels",
      "publisher": "Wikipedia",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Repérage des éditions Jove, Bantam et DH Press.",
      "retrieval_ref": "turn21search7"
    },
    {
      "id": "src-print-prey-story",
      "title": "Aliens vs. Predator: Prey — Novel Plot & Lore",
      "url": "https://www.avpcentral.com/aliens-vs-predator-prey",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Noms romanesques de Broken Tusk et Tichinde; différences avec la BD.",
      "retrieval_ref": "turn43search3"
    },
    {
      "id": "src-print-punisher",
      "title": "Predator vs. Punisher #1 Cover A",
      "url": "https://prhcomics.com/book/?isbn=75960621694900111",
      "publisher": "Penguin Random House / Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Sollicitation au 11/11/2026: à paraître lors du relevé 06/11/2026.",
      "retrieval_ref": "turn8search9"
    },
    {
      "id": "src-print-rift-war",
      "title": "Aliens vs. Predators: Rift War",
      "url": "https://titanbooks.com/70752-aliens-vs-predators-rift-war/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "LV-363, plante narcotique, chasse rituelle et hybrides volants.",
      "retrieval_ref": "turn40view0"
    },
    {
      "id": "src-print-shorty",
      "title": "Shorty Predator: Profile of Machiko’s Rival",
      "url": "https://www.avpcentral.com/shorty-predator",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Deux versions narratives de Shorty; le nom Lar’nix’va vient de Hunter’s Planet.",
      "retrieval_ref": "turn54search1"
    },
    {
      "id": "src-print-smiley",
      "title": "Smiley Predator: Civilized Beasts Clan Leader",
      "url": "https://www.avpcentral.com/smiley-predator",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Surnom Smiley dans Civilized Beasts; détails à contrôler dans le roman graphique.",
      "retrieval_ref": "turn54search7"
    },
    {
      "id": "src-print-south-china",
      "title": "Predator: South China Sea — Novel Plot, Characters & Lore",
      "url": "https://www.avpcentral.com/predator-south-china-sea",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Métadonnées et personnages du roman de Jeff VanderMeer.",
      "retrieval_ref": "turn21search0"
    },
    {
      "id": "src-print-spider-man",
      "title": "Predator vs. Spider-Man (2025) #1",
      "url": "https://www.marvel.com/comics/issue/127369/predator_vs_spider-man_2025_1_variant/variant",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Skinner et sa présentation hors clan.",
      "retrieval_ref": "turn24search0"
    },
    {
      "id": "src-print-stalking",
      "title": "Predator: Stalking Shadows",
      "url": "https://titanbooks.com/70289-predator-stalking-shadows/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Préquelle officielle Hunting Grounds; Dutch et Scott Devlin.",
      "retrieval_ref": "turn13view3"
    },
    {
      "id": "src-print-superman",
      "title": "Superman vs. Predator",
      "url": "https://www.dc.com/graphic-novels/superman-vs-predator-2000/superman-vs-predator",
      "publisher": "DC",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Crossover; maladie affaiblissant Superman et vaisseau en Amérique centrale.",
      "retrieval_ref": "turn17search7"
    },
    {
      "id": "src-print-superman-batman",
      "title": "Superman and Batman vs. Aliens and Predator",
      "url": "https://www.dc.com/graphic-novels/superman-and-batman-vs-aliens-and-predators-2007/superman-and-batman-vs-aliens-and-predator",
      "publisher": "DC",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Recueil de la mini-série en deux numéros.",
      "retrieval_ref": "turn17search6"
    },
    {
      "id": "src-print-theta-last",
      "title": "Predator: The Last Hunt — recueil",
      "url": "https://www.marvel.com/comics/issue/110461/predator_the_last_hunt_tpb_trade_paperback",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Quatre numéros, Theta, John Schaefer et Super Predator.",
      "retrieval_ref": "turn23search6"
    },
    {
      "id": "src-print-theta-saga",
      "title": "Predator: The Theta Saga",
      "url": "https://www.penguinrandomhouse.com/books/797775/predator-the-theta-saga-by-ed-brisson/9781302965105/",
      "publisher": "Penguin Random House / Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Recueil: Predator 2022 #1–6, 2023 #1–5, The Last Hunt #1–4.",
      "retrieval_ref": "turn23search12"
    },
    {
      "id": "src-print-theta2022",
      "title": "Predator (2022) #1",
      "url": "https://www.marvel.com/comics/issue/89617/predator",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Début de Theta dans la série 2022.",
      "retrieval_ref": "turn23search0"
    },
    {
      "id": "src-print-theta2023",
      "title": "Predator (2023) #5",
      "url": "https://www.marvel.com/comics/issue/107414/predator_2023_5",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Conclusion de The Preserve; vaisseau Sandpiper.",
      "retrieval_ref": "turn23search4"
    },
    {
      "id": "src-print-thicker",
      "title": "Alien vs. Predator: Thicker Than Blood",
      "url": "https://www.avpcentral.com/aliens-vs-predator-thicker-than-blood",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Publication des deux premiers fascicules puis conclusion en recueil; protagonistes.",
      "retrieval_ref": "turn28search2"
    },
    {
      "id": "src-print-three-world",
      "title": "Aliens vs. Predator: Three World War",
      "url": "https://www.avpcentral.com/aliens-vs-predator-three-world-war",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Machiko, Killers, Hunters et Caparis VII; à vérifier par numéro.",
      "retrieval_ref": "turn28search3"
    },
    {
      "id": "src-print-titan-avp-omni",
      "title": "The Complete Aliens vs. Predator Omnibus",
      "url": "https://titanbooks.com/8792-the-complete-aliens-vs-predator-omnibus/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Recueil 2016: Prey, Hunter’s Planet, War; Machiko, Ryushi et Prosperity Wells.",
      "retrieval_ref": "turn13view1"
    },
    {
      "id": "src-print-titan-catalog-refs",
      "title": "Titan Books — catalogue Predator",
      "url": "https://titanbooks.com/catalog/?q=predator",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Références des ouvrages de fabrication AVP 2004 et AVPR 2008.",
      "retrieval_ref": "turn9view0"
    },
    {
      "id": "src-print-titan-catalog2",
      "title": "Titan Books — catalogue Predator, page 2",
      "url": "https://titanbooks.com/catalog/?page=2&q=predator",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "The Predator: The Art and Making of the Film, 2018.",
      "retrieval_ref": "turn13view7"
    },
    {
      "id": "src-print-titan-pred-omni",
      "title": "The Complete Predator Omnibus",
      "url": "https://titanbooks.com/8986-the-complete-predator-omnibus/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Recueil romanesque 2018: Concrete Jungle, Cold War, Big Game; Schaefer et Nakai.",
      "retrieval_ref": "turn13view0"
    },
    {
      "id": "src-print-top-knot",
      "title": "Top-Knot: Dachande’s Rival and Shell Leader",
      "url": "https://www.avpcentral.com/top-knot-predator",
      "publisher": "AvP Central",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Top-Knot et distinctions roman/BD; aucune fusion automatique des scènes.",
      "retrieval_ref": "turn43search1"
    },
    {
      "id": "src-print-ultimate-contents",
      "title": "Aliens vs. Predator: Ultimate Prey — Siglerpedia",
      "url": "https://siglerpedia.scottsigler.com/index.php/Aliens_vs._Predator%3A_Ultimate_Prey",
      "publisher": "Siglerpedia / Scott Sigler",
      "source_type": "secondary",
      "checked_at": "2026-11-06",
      "supports": "Table des matières consultée; recouper les crédits sur l’exemplaire.",
      "retrieval_ref": "turn59search0"
    },
    {
      "id": "src-print-ultimate-prey",
      "title": "Aliens vs. Predators: Ultimate Prey",
      "url": "https://titanbooks.com/70695-aliens-vs-predators-avp-ultimate-prey/",
      "publisher": "Titan Books",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Anthologie 2022 de quinze histoires; provenance éditeur.",
      "retrieval_ref": "turn13view5"
    },
    {
      "id": "src-print-wolverine",
      "title": "Predator vs. Wolverine — recueil",
      "url": "https://www.marvel.com/comics/collection/110482/predator_vs_wolverine_2024_1",
      "publisher": "Marvel",
      "source_type": "official",
      "checked_at": "2026-11-06",
      "supports": "Quatre numéros et confrontation à Wolverine.",
      "retrieval_ref": "turn24search6"
    },
    {
      "id": "src-project-long-chasse-bible-md",
      "title": "darknigthmare/yautja-la-longue-chasse — docs/campagne/BIBLE_DE_CAMPAGNE.md",
      "url": "https://github.com/darknigthmare/yautja-la-longue-chasse/blob/be87cc81798a454567a3de7c459cfa40f5ed78b8/docs/campagne/BIBLE_DE_CAMPAGNE.md",
      "publisher": "darknigthmare/yautja-la-longue-chasse",
      "source_type": "project",
      "checked_at": "2026-12-05",
      "supports": "Présence des déclarations de la Bible de campagne dans ce fichier public au commit indiqué; les pages fandom et AvP Central qu’elle cite ne sont pas consultées ici. Pas une preuve indépendante du lore."
    }
  ],
  "coverage": [
    {
      "id": "cov-film-avp-2004",
      "work_id": "work-film-avp-2004",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-film-avpr-2007",
      "work_id": "work-film-avpr-2007",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-film-badlands-2025",
      "work_id": "work-film-badlands-2025",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-film-killer-of-killers-2025",
      "work_id": "work-film-killer-of-killers-2025",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-film-predator-1987",
      "work_id": "work-film-predator-1987",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-film-predator-2-1990",
      "work_id": "work-film-predator-2-1990",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-film-predators-2010",
      "work_id": "work-film-predators-2010",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-film-prey-2022",
      "work_id": "work-film-prey-2022",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-film-supp-1987-gear",
      "work_id": "work-film-predator-1987",
      "area": "Équipement fondamental et insertion spatiale",
      "status": "partial",
      "remaining": [
        "Recouper les descriptions secondaires avec plans et minutages du film.",
        "Relever les limites observées sans transférer statistiques des jeux."
      ]
    },
    {
      "id": "cov-film-supp-wolf-gear",
      "work_id": "work-film-avpr-2007",
      "area": "Arsenal et nettoyage de Wolf",
      "status": "partial",
      "remaining": [
        "Confirmer les armes documentées par produits dérivés dans les séquences du film.",
        "Documenter les transformations et les usages de chaque dispositif."
      ]
    },
    {
      "id": "cov-film-the-predator-2018",
      "work_id": "work-film-the-predator-2018",
      "area": "Métadonnées, personnages, motifs et repères visuels",
      "status": "partial",
      "remaining": [
        "Relever plans et minutages dans une édition identifiée.",
        "Compléter chaque accessoire, costume, véhicule et créature à partir de sources précises.",
        "Recouper les noms issus des crédits, produits et sources secondaires.",
        "Documenter les écarts entre versions et les contradictions sans fusionner les continuités."
      ]
    },
    {
      "id": "cov-game-avp-1999-detail",
      "work_id": "work-game-avp-1999",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-capcom-1994-detail",
      "work_id": "work-game-avp-capcom-1994",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Dépouiller les sept stages, tous ennemis/boss, tableaux de coups, projectiles, introductions, fins et voix.",
        "Vérifier visuellement silhouettes et palettes du Warrior/Hunter, Linn et Dutch; ne pas confondre 1994 arcade avec SNES ou Jaguar."
      ]
    },
    {
      "id": "cov-game-avp-evolution-detail",
      "work_id": "work-game-avp-evolution",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Dépouiller niveaux, armures, armes, progression, boss et événements; confirmer variantes de Jungle Hunter et Super Predators à l’écran."
      ]
    },
    {
      "id": "cov-game-avp-extinction-detail",
      "work_id": "work-game-avp-extinction",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter toutes unités, améliorations, clans rivaux, sept missions par espèce, textes de briefing, lieux et économie.",
        "Confirmer le relevé secondaire sur manuel/in-game avant de prétendre catalogue total."
      ]
    },
    {
      "id": "cov-game-avp-gold-2000-detail",
      "work_id": "work-game-avp-gold-2000",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-jaguar-1994-detail",
      "work_id": "work-game-avp-jaguar-1994",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-last-clan-1993-detail",
      "work_id": "work-game-avp-last-clan-1993",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-mobile-3d-detail",
      "work_id": "work-game-avp-mobile-3d",
      "area": "Dépouillement complet de l’œuvre",
      "status": "to_verify",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-mobile-elite-detail",
      "work_id": "work-game-avp-mobile-elite",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-mobile-superscape-detail",
      "work_id": "work-game-avp-mobile-superscape",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-requiem-mobile-detail",
      "work_id": "work-game-avp-requiem-mobile",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-requiem-psp-detail",
      "work_id": "work-game-avp-requiem-psp",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp-snes-1993-detail",
      "work_id": "work-game-avp-snes-1993",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp2-2001-detail",
      "work_id": "work-game-avp2-2001",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Indexer tous personnages de campagne, planète, laboratoires, clans, missions et modes multijoueur.",
        "Les noms communautaires Prince et autres surnoms exigent une provenance explicite; ne pas les traiter comme noms affichés sans preuve."
      ]
    },
    {
      "id": "cov-game-avp2-primal-hunt-detail",
      "work_id": "work-game-avp2-primal-hunt",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-avp2010-detail",
      "work_id": "work-game-avp2010",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Dépouiller campagne Predator, Young Blood/Dark, anciens, espèces, temples, artefacts et scènes; vérifier chaque appellation.",
        "Indexer Swarm et Bughunt ainsi que toutes cartes et modes, puis éléments visuels spécifiques."
      ]
    },
    {
      "id": "cov-game-concrete-jungle-detail",
      "work_id": "work-game-concrete-jungle",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Dépouiller tous niveaux, défis rituels, costumes, gangs, boss, armes et gadgets; chaque fiche doit être ancrée à une capture ou au manuel original.",
        "Comparer Scarface masqué/démasqué, implants des trois Yautja modifiés, intérieurs Borgia, MOTHER et technologie récupérée."
      ]
    },
    {
      "id": "cov-game-fortnite-predator-detail",
      "work_id": "work-game-fortnite-predator",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-ghosts-predator-detail",
      "work_id": "work-game-ghosts-predator",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-mkx-predator-detail",
      "work_id": "work-game-mkx-predator",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-phg-arsenal",
      "work_id": "work-game-phg",
      "area": "Armes Predator et variantes",
      "status": "partial",
      "remaining": [
        "Inventorier toutes animations de sortie/rangement, combos, attaques alternatives, projectiles, effets et matériaux.",
        "Séparer modèle, reskin, arme fonctionnellement différente et équilibrage par patch."
      ]
    },
    {
      "id": "cov-game-phg-classes",
      "work_id": "work-game-phg",
      "area": "Classes Predator et DLC",
      "status": "partial",
      "remaining": [
        "31 profils repérés; contrôler menu de la version possédée, dates par plateforme et éventuels contenus retirés.",
        "Relever spécialisations autorisées, équipement, masque par défaut et divergences film/PHG pour chaque classe."
      ]
    },
    {
      "id": "cov-game-phg-cosmetics",
      "work_id": "work-game-phg",
      "area": "Masques, peaux, predlocks, armures et trophées",
      "status": "partial",
      "remaining": [
        "Familles seulement indexées, pas totalité des teintes ni compatibilités.",
        "Construire une matrice depuis le menu de chaque version, avec captures séparées avant/arrière/côtés et niveaux de déblocage."
      ]
    },
    {
      "id": "cov-game-phg-fireteam",
      "work_id": "work-game-phg",
      "area": "Fireteam, PNJ et factions",
      "status": "partial",
      "remaining": [
        "Compléter toutes armes humaines, accessoires, grenades, perks, spécialisations, voix et skins.",
        "Documenter distinction classes de base, personnages DLC, agents génériques et PNJ de mission."
      ]
    },
    {
      "id": "cov-game-phg-gear",
      "work_id": "work-game-phg",
      "area": "Outils et équipement",
      "status": "partial",
      "remaining": [
        "Compléter inventaire médical, leurres audio, détecteurs, équipements anciens et limites de port.",
        "Valider chaque interaction sous eau, camouflage, surcharge, arbres et perte du biomask."
      ]
    },
    {
      "id": "cov-game-phg-maps",
      "work_id": "work-game-phg",
      "area": "Cartes et variantes",
      "status": "partial",
      "remaining": [
        "Six cartes indexées; relever tous sous-lieux, traversées, perchoirs, alarmes, objectifs, extraction et variantes jour/nuit.",
        "Derailed: compléter par source primaire ou capture."
      ]
    },
    {
      "id": "cov-game-phg-missions",
      "work_id": "work-game-phg",
      "area": "Toutes missions Fireteam",
      "status": "partial",
      "remaining": [
        "Indexer chaque mission par carte, donneur, étapes, objets, lieux et branches.",
        "Les publications de lancement signalent 12 missions Airstrip et 12 Headquarters, sans fournir leur catalogue complet."
      ]
    },
    {
      "id": "cov-game-phg-modes",
      "work_id": "work-game-phg",
      "area": "Modes, progression et options",
      "status": "partial",
      "remaining": [
        "Hunt, Clash et Custom Private indexés; relever toutes conditions de victoire, paramètres, progression, monnaie et Field Lockers."
      ]
    },
    {
      "id": "cov-game-phg-perks",
      "work_id": "work-game-phg",
      "area": "Perks et spécialisations",
      "status": "partial",
      "remaining": [
        "Quinze spécialisations historiques indexées; perks et affectations récentes non intégralement dépouillés.",
        "Faire un relevé exhaustif en jeu avec version, plateforme et capture; ne pas importer des statistiques communautaires comme canon."
      ]
    },
    {
      "id": "cov-game-phg-tapes",
      "work_id": "work-game-phg",
      "area": "Enregistrements et chronologie",
      "status": "partial",
      "remaining": [
        "Relever toutes bandes Dutch, Isabelle et OWLF, titres exacts, ordre, narrateur, dates intradiégétiques et minutages.",
        "Les articles prouvent leur présence; aucune transcription complète ou chronologie détaillée n’est prétendue ici."
      ]
    },
    {
      "id": "cov-game-phg-versions",
      "work_id": "work-game-phg",
      "area": "Versions et preuves",
      "status": "partial",
      "remaining": [
        "Comparer patch 3.7.0 aux plateformes actuelles sans déduire la date de sortie d’une réponse de forum.",
        "Ne citer que les messages officiels: les réactions communautaires servent de pistes QA, pas de faits d’univers."
      ]
    },
    {
      "id": "cov-game-phg-visual",
      "work_id": "work-game-phg",
      "area": "Références visuelles, sons et animations",
      "status": "partial",
      "remaining": [
        "Aucun sprite, modèle, texture ni audio original du jeu n’a été extrait ou joint.",
        "Enregistrer des références autorisées avec version, scène, angle, échelle, matériau, état de camouflage et source; distinguer description de reproduction."
      ]
    },
    {
      "id": "cov-game-predator-1987-detail",
      "work_id": "work-game-predator-1987",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-predator-mobile-2004-detail",
      "work_id": "work-game-predator-mobile-2004",
      "area": "Dépouillement complet de l’œuvre",
      "status": "to_verify",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-predator-nes-1988-detail",
      "work_id": "work-game-predator-nes-1988",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-predator2-computers-detail",
      "work_id": "work-game-predator2-computers",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-predator2-megadrive-detail",
      "work_id": "work-game-predator2-megadrive",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-predator2-ms-gg-detail",
      "work_id": "work-game-predator2-ms-gg",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-predators-mobile-detail",
      "work_id": "work-game-predators-mobile",
      "area": "Dépouillement complet de l’œuvre",
      "status": "to_verify",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-game-wildlands-predator-detail",
      "work_id": "work-game-wildlands-predator",
      "area": "Dépouillement complet de l’œuvre",
      "status": "partial",
      "remaining": [
        "Compléter manuel/fiche éditeur, noms affichés, personnages, armes, lieux, missions, adversaires, capacités et scènes de fin.",
        "Relever les variantes par édition et plateforme; les éléments indexés ne valent pas audit visuel intégral."
      ]
    },
    {
      "id": "cov-print-1718",
      "work_id": "work-print-1718",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-aliens-fire",
      "work_id": "work-print-aliens-fire",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-aliens-life",
      "work_id": "work-print-aliens-life",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-annual",
      "work_id": "work-print-annual",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-archie",
      "work_id": "work-print-archie",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-archie2",
      "work_id": "work-print-archie2",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-armageddon",
      "work_id": "work-print-armageddon",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-chained",
      "work_id": "work-print-avp-chained",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-film-novel",
      "work_id": "work-print-avp-film-novel",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-fire",
      "work_id": "work-print-avp-fire",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-hell-bent",
      "work_id": "work-print-avp-hell-bent",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-leftys-revenge",
      "work_id": "work-print-avp-leftys-revenge",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-life",
      "work_id": "work-print-avp-life",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-making",
      "work_id": "work-print-avp-making",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Consulter l’ouvrage et relever les pages des designs retenus.",
        "Séparer concept abandonné, fabrication et apparence finale."
      ]
    },
    {
      "id": "cov-print-avp-novel-omnibus",
      "work_id": "work-print-avp-novel-omnibus",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-old-secrets",
      "work_id": "work-print-avp-old-secrets",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-original",
      "work_id": "work-print-avp-original",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-prologue",
      "work_id": "work-print-avp-prologue",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avp-pursuit",
      "work_id": "work-print-avp-pursuit",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-avpr-making",
      "work_id": "work-print-avpr-making",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Consulter l’ouvrage et relever les pages des designs retenus.",
        "Séparer concept abandonné, fabrication et apparence finale."
      ]
    },
    {
      "id": "cov-print-bad-blood",
      "work_id": "work-print-bad-blood",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-bad-blood-enforcer-status",
      "work_id": "work-print-bad-blood",
      "area": "Statut des Enforcers et des Bad Bloods",
      "status": "to_verify",
      "remaining": [
        "Relever dans Predator: Bad Blood #1–4 (pages identifiées) si « Enforcer » désigne un individu, une fonction ou un titre; le coffret NECA (src-print-neca-bad-blood) n’établit qu’un adversaire de Bad Blood.",
        "Ne pas déduire police, caste ou chaîne de commandement; la Bible de La Longue Chasse laisse ce statut ouvert (l. 429) et déclare en proposition du projet le mandat et le commandement des Enforcers (yautja-project-longue-chasse-enforcer-command).",
        "Instruire ensuite les correspondances ouvertes Y_ENFORCER et Y_BAD_BLOOD (TCG)."
      ]
    },
    {
      "id": "cov-print-badlands-prequel",
      "work_id": "work-print-badlands-prequel",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-batman-collected",
      "work_id": "work-print-batman-collected",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-batman1",
      "work_id": "work-print-batman1",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-batman2",
      "work_id": "work-print-batman2",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-batman3",
      "work_id": "work-print-batman3",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-big-game-comic",
      "work_id": "work-print-big-game-comic",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-big-game-novel",
      "work_id": "work-print-big-game-novel",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-black-panther",
      "work_id": "work-print-black-panther",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-blood-feud",
      "work_id": "work-print-blood-feud",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-blood-time",
      "work_id": "work-print-blood-time",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-bloodshed",
      "work_id": "work-print-bloodshed",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-bloody-sands",
      "work_id": "work-print-bloody-sands",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-booty",
      "work_id": "work-print-booty",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-bump-night",
      "work_id": "work-print-bump-night",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-bw-blood",
      "work_id": "work-print-bw-blood",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-bw-blood-treasury",
      "work_id": "work-print-bw-blood-treasury",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-captive",
      "work_id": "work-print-captive",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-civilized-beasts",
      "work_id": "work-print-civilized-beasts",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-cold-war-comic",
      "work_id": "work-print-cold-war-comic",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-cold-war-novel",
      "work_id": "work-print-cold-war-novel",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-concrete-jungle-comic",
      "work_id": "work-print-concrete-jungle-comic",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-concrete-jungle-novel",
      "work_id": "work-print-concrete-jungle-novel",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-dark-river",
      "work_id": "work-print-dark-river",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-deadliest",
      "work_id": "work-print-deadliest",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-deadspace",
      "work_id": "work-print-deadspace",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-demons-gold",
      "work_id": "work-print-demons-gold",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-dredd1997",
      "work_id": "work-print-dredd1997",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-dredd2016",
      "work_id": "work-print-dredd2016",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-duel",
      "work_id": "work-print-duel",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-eternal",
      "work_id": "work-print-eternal",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-eyes-demon",
      "work_id": "work-print-eyes-demon",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Lire et relever la pagination, les personnages et les faits de chaque nouvelle indexée.",
        "Conserver les divergences entre éditions et ne pas assimiler table des matières à lore validé."
      ],
      "contributions": [
        {
          "title": "The Titans",
          "author": "Tim Lebbon",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "The Distance in Their Eyes",
          "author": "Stephen Graham Jones",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Aftermath",
          "author": "Bryan Thomas Schmidt",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Proving Ground",
          "author": "Linda D. Addison",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Lion of the Himalayas",
          "author": "Ammar Habib",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "The Fix Is In",
          "author": "Jonathan Maberry",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Bitter Hunt",
          "author": "Kim May",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Field Trip",
          "author": "Robert Greenberger",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Cannon Fodder",
          "author": "Gini Koch",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Little Miss Nightmare",
          "author": "Peter Briggs",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "The Trophy",
          "author": "A. R. Redington",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "The Monster",
          "author": "Michael Kogge",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Ghost Story",
          "author": "Joshua Pruett",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Sly Dark in the Daylight",
          "author": "Yvonne Navarro",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Dead Man’s Switch",
          "author": "Scott Sigler",
          "source_ids": [
            "src-print-eyes-contents"
          ],
          "status": "metadata_only"
        }
      ]
    },
    {
      "id": "cov-print-final-life",
      "work_id": "work-print-final-life",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-flesh-blood",
      "work_id": "work-print-flesh-blood",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-forever-midnight",
      "work_id": "work-print-forever-midnight",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-fourth-dimension",
      "work_id": "work-print-fourth-dimension",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-gods-truth",
      "work_id": "work-print-gods-truth",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hell-hot-water",
      "work_id": "work-print-hell-hot-water",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hell-walkin",
      "work_id": "work-print-hell-walkin",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-homeworld",
      "work_id": "work-print-homeworld",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hunted-city",
      "work_id": "work-print-hunted-city",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hunters",
      "work_id": "work-print-hunters",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hunters-hunted",
      "work_id": "work-print-hunters-hunted",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hunters-planet",
      "work_id": "work-print-hunters-planet",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hunters-planet-ranks",
      "work_id": "work-print-hunters-planet",
      "area": "Rangs et encadrement des jeunes chasseurs",
      "status": "to_verify",
      "remaining": [
        "Vérifier par page le rôle d’Adjutant (second d’un Leader qui supervise les élèves) que la Bible de La Longue Chasse attribue au roman (l. 224, 357).",
        "Relever la succession d’un Élite après défis et l’admission de Machiko Noguchi dans un clan avant d’en tirer des règles (yautja-culture-ranks)."
      ]
    },
    {
      "id": "cov-print-hunters2",
      "work_id": "work-print-hunters2",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hunters3",
      "work_id": "work-print-hunters3",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-hunting-heroes",
      "work_id": "work-print-hunting-heroes",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-if-bleeds",
      "work_id": "work-print-if-bleeds",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Lire et relever la pagination, les personnages et les faits de chaque nouvelle indexée.",
        "Conserver les divergences entre éditions et ne pas assimiler table des matières à lore validé.",
        "Contrôler Tin Warrior / Tin Warriors : variante de titre entre les notices consultées; seize récits listés hors introduction."
      ],
      "contributions": [
        {
          "title": "Devil Dogs",
          "author": "Tim Lebbon",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Stonewall’s Last Stand",
          "author": "Jeremy Robinson",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Rematch",
          "author": "Steve Perry",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "May Blood Pave My Way Home",
          "author": "Weston Ochse",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Storm Blood",
          "author": "Peter J. Wacks et David Boop",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Last Report from the KSS Psychopomp",
          "author": "Jennifer Brozek",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Skeld’s Keep",
          "author": "S. D. Perry",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Indigenous Species",
          "author": "Kevin J. Anderson",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Blood and Sand",
          "author": "Mira Grant",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Tin Warriors",
          "author": "John Shirley",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Three Sparks",
          "author": "Larry Correia",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "The Pilot",
          "author": "Andrew Mayne",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Buffalo Jump",
          "author": "Wendy N. Wagner",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Drug War",
          "author": "Bryan Thomas Schmidt et Holly Roberds",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Recon",
          "author": "Dayton Ward",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Gameworld",
          "author": "Jonathan Maberry",
          "source_ids": [
            "src-print-if-bleeds-contents"
          ],
          "status": "metadata_only"
        }
      ]
    },
    {
      "id": "cov-print-incursion",
      "work_id": "work-print-incursion",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-invasion",
      "work_id": "work-print-invasion",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-jla",
      "work_id": "work-print-jla",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-jungle-tales",
      "work_id": "work-print-jungle-tales",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-kindred",
      "work_id": "work-print-kindred",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-magnus",
      "work_id": "work-print-magnus",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-marvel-kills",
      "work_id": "work-print-marvel-kills",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-neca-ahab",
      "work_id": "work-print-neca-ahab",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca-bad-blood",
      "work_id": "work-print-neca-bad-blood",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca-blade",
      "work_id": "work-print-neca-blade",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca-golden",
      "work_id": "work-print-neca-golden",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca-lasershot",
      "work_id": "work-print-neca-lasershot",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca-viper",
      "work_id": "work-print-neca-viper",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca10",
      "work_id": "work-print-neca10",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca13",
      "work_id": "work-print-neca13",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca16",
      "work_id": "work-print-neca16",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-neca18",
      "work_id": "work-print-neca18",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever chaque référence produit et le texte de sa carte.",
        "Distinguer le design du fabricant de son modèle film/BD/jeu."
      ]
    },
    {
      "id": "cov-print-nemesis",
      "work_id": "work-print-nemesis",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-no-beast",
      "work_id": "work-print-no-beast",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-novel1987",
      "work_id": "work-print-novel1987",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-novel1990",
      "work_id": "work-print-novel1990",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-novel2018",
      "work_id": "work-print-novel2018",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-omega-fire",
      "work_id": "work-print-omega-fire",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-planet-apes",
      "work_id": "work-print-planet-apes",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-pred-novel-omnibus",
      "work_id": "work-print-pred-novel-omnibus",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-predator-fire",
      "work_id": "work-print-predator-fire",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-predator-life",
      "work_id": "work-print-predator-life",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-predator2-comic",
      "work_id": "work-print-predator2-comic",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-predator2018-making",
      "work_id": "work-print-predator2018-making",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Consulter l’ouvrage et relever les pages des designs retenus.",
        "Séparer concept abandonné, fabrication et apparence finale."
      ]
    },
    {
      "id": "cov-print-predators-adaptation",
      "work_id": "work-print-predators-adaptation",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-predators-beating",
      "work_id": "work-print-predators-beating",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-predators-preserve",
      "work_id": "work-print-predators-preserve",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-predators2010",
      "work_id": "work-print-predators2010",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-prey-heavens",
      "work_id": "work-print-prey-heavens",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-prey-novel",
      "work_id": "work-print-prey-novel",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-prey-novel-honor-lexicon",
      "work_id": "work-print-prey-novel",
      "area": "Règles de chasse, rangs, Matriarches et vocabulaire yautja",
      "status": "to_verify",
      "remaining": [
        "Relever chapitre et page des règles attribuées à « Prey » (interdit de la viande molle pour les non-initiés, autorité du chef, désobéissance de Tichinde) et les distinguer du film Prey (2022).",
        "Vérifier la fonction de Matriarche que la Bible de La Longue Chasse attribue à Prey (consort du Roi, affaires internes, l. 596).",
        "Relever avec leur page les termes yautja employés (Kainde Amedha, Pyode Amedha…); la recension AvP Central citée par la Bible n’est pas consultée ici."
      ]
    },
    {
      "id": "cov-print-pride-nghasa",
      "work_id": "work-print-pride-nghasa",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-primal",
      "work_id": "work-print-primal",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-prometheus-fire",
      "work_id": "work-print-prometheus-fire",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-prometheus-life",
      "work_id": "work-print-prometheus-life",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-punisher",
      "work_id": "work-print-punisher",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Confirmer la parution après la date annoncée.",
        "Aucun fait narratif au-delà de la sollicitation ne doit être validé."
      ]
    },
    {
      "id": "cov-print-race-war",
      "work_id": "work-print-race-war",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-rift-war",
      "work_id": "work-print-rift-war",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-rite-passage",
      "work_id": "work-print-rite-passage",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-sand-trap",
      "work_id": "work-print-sand-trap",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-south-china",
      "work_id": "work-print-south-china",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-spider-man",
      "work_id": "work-print-spider-man",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-stalking",
      "work_id": "work-print-stalking",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-strange-roux",
      "work_id": "work-print-strange-roux",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-superman",
      "work_id": "work-print-superman",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-superman-batman",
      "work_id": "work-print-superman-batman",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-tarzan",
      "work_id": "work-print-tarzan",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-terminator",
      "work_id": "work-print-terminator",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-the-web",
      "work_id": "work-print-the-web",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-theta-last",
      "work_id": "work-print-theta-last",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-theta-saga",
      "work_id": "work-print-theta-saga",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-theta2022",
      "work_id": "work-print-theta2022",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-theta2023",
      "work_id": "work-print-theta2023",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-thicker",
      "work_id": "work-print-thicker",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-three-world",
      "work_id": "work-print-three-world",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-thrill-hunt",
      "work_id": "work-print-thrill-hunt",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-trophies",
      "work_id": "work-print-trophies",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-turnabout",
      "work_id": "work-print-turnabout",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-two-witch",
      "work_id": "work-print-two-witch",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-ultimate-prey",
      "work_id": "work-print-ultimate-prey",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Lire et relever la pagination, les personnages et les faits de chaque nouvelle indexée.",
        "Conserver les divergences entre éditions et ne pas assimiler table des matières à lore validé."
      ],
      "contributions": [
        {
          "title": "Below Top Secret",
          "author": "Chris Ryall",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Isla Matanzas",
          "author": "Steven L. Sears",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Homestead",
          "author": "Delilah S. Dawson",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "The Hotel Mariposa",
          "author": "David Barnett",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Planting and Harvest",
          "author": "Mira Grant",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Blood and Honor",
          "author": "Susanne L. Lambdin",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Carbon Rites",
          "author": "Jess Landry",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "First Hunt",
          "author": "Bryan Thomas Schmidt",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Abuse, Interrupted",
          "author": "Yvonne Navarro",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Better Luck to Borrow",
          "author": "Curtis C. Chen",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Film School",
          "author": "Roshni Bhatia",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Night Doctors",
          "author": "Maurice Broaddus",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Scylla and Charybdis",
          "author": "E. C. Myers",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Another Mother",
          "author": "Scott Sigler",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        },
        {
          "title": "Kyōdai",
          "author": "Jonathan Maberry et Louis Ozawa",
          "source_ids": [
            "src-print-ultimate-contents"
          ],
          "status": "metadata_only"
        }
      ]
    },
    {
      "id": "cov-print-war-comic",
      "work_id": "work-print-war-comic",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-war-novel",
      "work_id": "work-print-war-novel",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-whoever-wins",
      "work_id": "work-print-whoever-wins",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-wolverine",
      "work_id": "work-print-wolverine",
      "area": "bibliographie_et_lore",
      "status": "indexed",
      "remaining": [
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-xenogenesis-avp",
      "work_id": "work-print-xenogenesis-avp",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    },
    {
      "id": "cov-print-xenogenesis-predator",
      "work_id": "work-print-xenogenesis-predator",
      "area": "bibliographie_et_lore",
      "status": "to_verify",
      "remaining": [
        "Confirmer les métadonnées sur l’édition originale ou chez l’éditeur.",
        "Relever les pages/numéros de chaque fait avant validation du lore.",
        "Inventorier personnages secondaires, décors, objets, variantes et contradictions."
      ]
    }
  ],
  "relations": [
    {
      "id": "relation-81a4581370fdd33d",
      "from_id": "yautja-print-dachande",
      "to_id": "yautja-print-broken-tusk",
      "relationship": "adaptation_counterpart",
      "verification": "partial",
      "source_ids": [
        "src-print-prey-story",
        "src-print-neca18"
      ],
      "note": "Noms du personnage dans le roman et la BD; leurs événements ne sont pas fusionnés. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-5a5a6ccecec05a9e",
      "from_id": "yautja-game-phg-class-jungle-hunter-87",
      "to_id": "yautja-film-jungle-hunter",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-225",
        "src-film-p87"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-c86ba953691fb238",
      "from_id": "yautja-game-phg-class-city-hunter-97",
      "to_id": "yautja-film-city-hunter",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-home",
        "src-film-winston-p2"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-56eac1c03fe27a76",
      "from_id": "yautja-game-phg-class-wolf",
      "to_id": "yautja-film-wolf",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-home",
        "src-film-avpr-faq"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-b36f427d6899872d",
      "from_id": "yautja-game-phg-class-celtic",
      "to_id": "yautja-film-celtic",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-party3",
        "src-film-avp-wiki"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-36446ed452b921df",
      "from_id": "yautja-game-phg-class-scar",
      "to_id": "yautja-film-scar",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-party3",
        "src-film-avp-wiki"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-57c15622afa4efc7",
      "from_id": "yautja-game-phg-class-chopper",
      "to_id": "yautja-film-chopper",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-party3",
        "src-film-avp-wiki"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-2a78dee337bd2c78",
      "from_id": "yautja-game-phg-class-feral",
      "to_id": "yautja-film-feral",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-feral300",
        "src-film-prey-flintlock"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-069e9a6219424dc5",
      "from_id": "yautja-game-phg-class-mr-black",
      "to_id": "yautja-film-berserker",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-party1",
        "src-film-predators-wiki"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-82da64fbbaec2846",
      "from_id": "yautja-game-phg-class-falconer",
      "to_id": "yautja-film-falconer",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-party1",
        "src-film-predators-wiki"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-b2898f5076971c63",
      "from_id": "yautja-game-phg-class-oni",
      "to_id": "yautja-film-killer-samurai",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-oni",
        "src-film-kok"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    },
    {
      "id": "relation-43f92ecd6b33028c",
      "from_id": "yautja-game-phg-class-jotun",
      "to_id": "yautja-film-killer-viking",
      "relationship": "game_variant_of",
      "verification": "partial",
      "source_ids": [
        "src-game-phg-jotun",
        "src-film-kok"
      ],
      "note": "Variante jouable et référence de film, maintenues comme notices distinctes. Lien documentaire entre notices; les attributs restent propres à chaque œuvre."
    }
  ],
  "bindings": [
    {
      "id": "binding-55ca7e1771b5895b",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-characters",
      "local_id": "alpha_predator",
      "entity_id": "yautja-game-phg-class-alpha",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-characters",
        "local_id": "alpha_predator"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-76dcfa8344d28fc8",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-characters",
      "local_id": "samurai_predator",
      "entity_id": "yautja-game-phg-class-samurai",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-characters",
        "local_id": "samurai_predator"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-78dce1ef9e1d3f47",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-characters",
      "local_id": "viking_predator",
      "entity_id": "yautja-game-phg-class-viking",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-characters",
        "local_id": "viking_predator"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-bf481b7758319268",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-characters",
      "local_id": "jungle_hunter",
      "entity_id": "yautja-film-jungle-hunter",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-characters",
        "local_id": "jungle_hunter"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-b6095f3be7eb8a51",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-characters",
      "local_id": "wolf_predator",
      "entity_id": "yautja-film-wolf",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-characters",
        "local_id": "wolf_predator"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-be34944c25351889",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-characters",
      "local_id": "feral_predator",
      "entity_id": "yautja-film-feral",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-characters",
        "local_id": "feral_predator"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-63f14a974c4d33e2",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-characters",
      "local_id": "city_hunter",
      "entity_id": "yautja-film-city-hunter",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-characters",
        "local_id": "city_hunter"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-d6f799eb9a9b96c1",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "katana",
      "entity_id": "yautja-game-phg-katana",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "katana"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-1a042fceb18feffc",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "alpha_sickle",
      "entity_id": "yautja-game-phg-alpha-sickle",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "alpha_sickle"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-1024cd50c3a65424",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "viking_axe",
      "entity_id": "yautja-game-phg-battle-axe",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "viking_axe"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-de03084f66a9d04a",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "war_club",
      "entity_id": "yautja-game-phg-war-club",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "war_club"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-e9336bd87b7c8f8c",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "compound_bow",
      "entity_id": "yautja-game-phg-yautja-bow",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "compound_bow"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-b003b408c65b593a",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "bear_trap",
      "entity_id": "yautja-game-phg-bear-trap",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "bear_trap"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-b61fb41523a13a49",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "combistick",
      "entity_id": "yautja-film-combistick-p2",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "combistick"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-aec39d67f796463f",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "smart_disc",
      "entity_id": "yautja-film-smart-disc-p2",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "smart_disc"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-b043fbbbd1fde8bd",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "netgun",
      "entity_id": "yautja-film-netgun",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "netgun"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-da9a6ae0134e8d05",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "crossbow",
      "entity_id": "yautja-film-boltgun-prey",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "crossbow"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-e6c0accd4e4d54d2",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "feral_shield",
      "entity_id": "yautja-film-shield-prey",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "feral_shield"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-6724fe3dc6b439c2",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "wristblades",
      "entity_id": "yautja-film-wristblades-1987",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "wristblades"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-6a5790bdb65ea7fb",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "plasma_caster",
      "entity_id": "yautja-film-plasmacaster-1987",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "plasma_caster"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-4faade15d1021968",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "dual_caster",
      "entity_id": "yautja-film-dual-plasmacasters-wolf",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "dual_caster"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-f8b4777a2d1c3dd5",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "medicomp",
      "entity_id": "yautja-film-medicomp-1987",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "medicomp"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-b6b18d37a09bbeed",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "acid_solvent",
      "entity_id": "yautja-film-dissolving-liquid-wolf",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "acid_solvent"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-6f5c9356edb6201c",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "cloak",
      "entity_id": "yautja-film-cloak-1987",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "verified",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "cloak"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-26a6bf8ca86f8cab",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "thermal_mask",
      "entity_id": "yautja-film-biomask-1987",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "thermal_mask"
      },
      "visual_fidelity_verified": false
    },
    {
      "id": "binding-3a687044c53a2155",
      "consumer": "yautja-hive-warriors",
      "collection": "hive-armory",
      "local_id": "nuke_gauntlet",
      "entity_id": "yautja-film-self-destruct-1987",
      "relationship": "documentary_reference",
      "basis": "Rapprochement documentaire contrôlé du nom et de l’œuvre; le preset, ses statistiques et ses accessoires restent locaux.",
      "target_verification": "partial",
      "source": {
        "file": "hive-characters.js",
        "repository": "darknigthmare/Yautja-hive-warriors",
        "path": "js/data/charactersData.js",
        "commit": "aa0048d52eb05624eccab45fa98de16e31a15c4d",
        "blob_sha": "79fc332a11233612d911e8499f7d2ea7bc8ccab6",
        "url": "https://github.com/darknigthmare/Yautja-hive-warriors/blob/aa0048d52eb05624eccab45fa98de16e31a15c4d/js/data/charactersData.js",
        "retrieved_at": "2026-11-06",
        "visibility": "public",
        "symbol": "hive-armory",
        "local_id": "nuke_gauntlet"
      },
      "visual_fidelity_verified": false
    }
  ],
  "external_identities": [
    {
      "id": "external-ad33d0d9ec708658",
      "namespace": "alien_base",
      "external_id": "character.yautja.alpha_predator",
      "entity_id": "yautja-game-phg-class-alpha",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-6504e2ef91095379",
      "namespace": "alien_base",
      "external_id": "character.yautja.samurai_predator",
      "entity_id": "yautja-game-phg-class-samurai",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-5ea46da8812c0edf",
      "namespace": "alien_base",
      "external_id": "character.yautja.viking_predator",
      "entity_id": "yautja-game-phg-class-viking",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-26763efb3348e904",
      "namespace": "alien_base",
      "external_id": "character.yautja.jungle_hunter",
      "entity_id": "yautja-film-jungle-hunter",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-ee0dc2323fbf4539",
      "namespace": "alien_base",
      "external_id": "character.yautja.city_hunter",
      "entity_id": "yautja-film-city-hunter",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-42f1f0ce76bac89e",
      "namespace": "alien_base",
      "external_id": "character.yautja.elder_lost_tribe_1990",
      "entity_id": "yautja-film-elder",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-0f320b8d56e1d9fa",
      "namespace": "alien_base",
      "external_id": "character.yautja.scar_avp_2004",
      "entity_id": "yautja-film-scar",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-24b30693652d059a",
      "namespace": "alien_base",
      "external_id": "character.yautja.celtic_avp_2004",
      "entity_id": "yautja-film-celtic",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-f711d058ef353e6a",
      "namespace": "alien_base",
      "external_id": "character.yautja.chopper_avp_2004",
      "entity_id": "yautja-film-chopper",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-932c4343b9f60479",
      "namespace": "alien_base",
      "external_id": "character.yautja.wolf_predator",
      "entity_id": "yautja-film-wolf",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-e02e1ee93bbed34b",
      "namespace": "alien_base",
      "external_id": "character.yautja.berserker_2010",
      "entity_id": "yautja-film-berserker",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-52db40f63f1c06ef",
      "namespace": "alien_base",
      "external_id": "character.yautja.falconer_2010",
      "entity_id": "yautja-film-falconer",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-9ba6885d5c93d094",
      "namespace": "alien_base",
      "external_id": "character.yautja.tracker_2010",
      "entity_id": "yautja-film-tracker",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-cbd9c45567e4b826",
      "namespace": "alien_base",
      "external_id": "character.yautja.fugitive_2018",
      "entity_id": "yautja-film-fugitive",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-24707feabe73a1fa",
      "namespace": "alien_base",
      "external_id": "character.yautja.feral_predator",
      "entity_id": "yautja-film-feral",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-89dc3daf92c50e9f",
      "namespace": "alien_base",
      "external_id": "character.yautja.kok_viking_hunter_2025",
      "entity_id": "yautja-film-killer-viking",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-cfbef60bfd060797",
      "namespace": "alien_base",
      "external_id": "character.yautja.kok_feudal_hunter_2025",
      "entity_id": "yautja-film-killer-samurai",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-394457df84f75a42",
      "namespace": "alien_base",
      "external_id": "character.yautja.kok_wartime_hunter_2025",
      "entity_id": "yautja-film-killer-pilot",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-b5308acbcf0a9871",
      "namespace": "alien_base",
      "external_id": "character.yautja.dek_badlands_2025",
      "entity_id": "yautja-film-dek",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-bb315f0fc07fa309",
      "namespace": "alien_base",
      "external_id": "character.yautja.kwei_badlands_2025",
      "entity_id": "yautja-film-kwei",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-f64fab93abf21db8",
      "namespace": "alien_base",
      "external_id": "item.yautja.cloak",
      "entity_id": "yautja-film-cloak-1987",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-5f218c7129c6780e",
      "namespace": "alien_base",
      "external_id": "item.yautja.combistick",
      "entity_id": "yautja-film-combistick-p2",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-943061d25ff1abf0",
      "namespace": "alien_base",
      "external_id": "item.yautja.smart_disc",
      "entity_id": "yautja-film-smart-disc-p2",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-4ea8f70a80f9a97d",
      "namespace": "alien_base",
      "external_id": "item.yautja.netgun",
      "entity_id": "yautja-film-netgun",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-46760af050f9f894",
      "namespace": "alien_base",
      "external_id": "item.yautja.feral_bolt_launcher_2022",
      "entity_id": "yautja-film-boltgun-prey",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-687ade4378f18135",
      "namespace": "alien_base",
      "external_id": "vehicle.yautja.city_clan_vessel_1990",
      "entity_id": "yautja-film-ship-p2",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-95806e5f3f721f2b",
      "namespace": "alien_base",
      "external_id": "item.yautja.wristblades",
      "entity_id": "yautja-film-wristblades-1987",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-3b57f924d5532a57",
      "namespace": "alien_base",
      "external_id": "item.yautja.plasma_caster",
      "entity_id": "yautja-film-plasmacaster-1987",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-a33c42b0605c473c",
      "namespace": "alien_base",
      "external_id": "item.yautja.thermal_mask",
      "entity_id": "yautja-film-biomask-1987",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-b5bc8a971be76696",
      "namespace": "alien_base",
      "external_id": "item.yautja.medicomp",
      "entity_id": "yautja-film-medicomp-1987",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-78657dec16b119d0",
      "namespace": "alien_base",
      "external_id": "item.yautja.self_destruct",
      "entity_id": "yautja-film-self-destruct-1987",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-337c15168bc3cb00",
      "namespace": "alien_base",
      "external_id": "item.yautja.wolf_dual_plasma_2007",
      "entity_id": "yautja-film-dual-plasmacasters-wolf",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    },
    {
      "id": "external-0ca24ef345311b2d",
      "namespace": "alien_base",
      "external_id": "vehicle.yautja.jungle_dropcraft_1987",
      "entity_id": "yautja-film-mothership-1987",
      "relationship": "documentary_reference",
      "source": {
        "file": "apex-registry.json",
        "repository": "darknigthmare/yautja-apex-hunt",
        "path": "src/data/alien-base-registry.v2.json",
        "commit": "4d3c7fb746b6fa0dddc96acb821936bf2268eaf0",
        "blob_sha": "7a67f16a96e825b8a169bce507dd3fa892feff66",
        "url": "https://github.com/darknigthmare/yautja-apex-hunt/blob/4d3c7fb746b6fa0dddc96acb821936bf2268eaf0/src/data/alien-base-registry.v2.json",
        "retrieved_at": "2026-11-06",
        "visibility": "public"
      },
      "note": "ID déjà exposé publiquement; ne remplace pas l’identité Alien_base et ne certifie pas le kit ou le visuel du jeu."
    }
  ]
};
export const YAUTJA_BASE_REVIEW_ISSUES_V1 = [
  {
    "id": "review-geography-val-verde",
    "collections": [
      "hive-characters",
      "long-hunters",
      "tcg-cards"
    ],
    "observation": "Certains imports nomment Val Verde pour le premier film.",
    "resolution_rule": "Conserver ce libellé comme déclaration du projet; vérifier séparément ce que le film nomme et l’origine des usages étendus.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-generic-original-classes",
    "collections": [
      "tcg-cards"
    ],
    "observation": "Les cartes génériques de rang ne sont pas toutes des personnes identifiables.",
    "resolution_rule": "Ne pas mapper Elder, Ancient, Clan Leader ou Young Blood sur un individu particulier à partir du nom.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-whip-terminology",
    "collections": [
      "hive-armory",
      "hive-characters"
    ],
    "observation": "Le libellé local « plasma whip » peut confondre nature de l’arme, effet visuel et traduction.",
    "resolution_rule": "Comparer le modèle précis et sa désignation dans la source avant de promouvoir le qualificatif plasma.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-medical-models",
    "collections": [
      "hive-armory"
    ],
    "observation": "Le catalogue associe un modèle unique de Medicomp à plusieurs œuvres.",
    "resolution_rule": "Créer des variantes documentées par œuvre; ne pas prouver l’apparence du kit avec une autre scène.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-pirate-hook",
    "collections": [
      "hive-armory"
    ],
    "observation": "Le libellé « Pirate Arm Hook » nécessite une vérification d’attribution.",
    "resolution_rule": "Distinguer Pirate, Exiled et leurs armes/skins PHG avec source éditeur et version.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-armory-mixed-sources",
    "collections": [
      "hive-armory"
    ],
    "observation": "Plusieurs armes locales citent plusieurs jeux dans la même origine.",
    "resolution_rule": "Vérifier chaque modèle dans son manuel ou sa mission; ne pas assimiler maul, glaive et épée par similarité.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-fan-film-provenance",
    "collections": [
      "apex-skins"
    ],
    "observation": "Dead End est importé comme hommage du projet.",
    "resolution_rule": "Le relier au fan film comme inspiration, jamais comme personnage de la continuité cinéma officielle.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-emissary-cut",
    "collections": [
      "tcg-cards",
      "long-hunters"
    ],
    "observation": "Des Emissary et un laboratoire portent un statut de scène coupée.",
    "resolution_rule": "Conserver coupé/prototype; la classe PHG reste une référence distincte du montage du film.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-kok-versus-phg",
    "collections": [
      "apex-skins",
      "long-hunters"
    ],
    "observation": "Les noms de classes PHG peuvent reprendre des designs de Killer of Killers.",
    "resolution_rule": "Garder une notice film et une notice classe; sourcer l’adaptation explicite sans copier les stats.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-novel-appearance",
    "collections": [
      "long-hunters"
    ],
    "observation": "Certains presets signalent une interprétation visuelle de personnages de romans.",
    "resolution_rule": "Ne pas transformer leurs couleurs, biomasks et armures procédurales en descriptions officielles.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-lost-tribe-aliases",
    "collections": [
      "apex-skins",
      "long-hunters"
    ],
    "observation": "Les surnoms et les détails de figurines peuvent dépasser ce qui apparaît à l’écran.",
    "resolution_rule": "Attribuer chaque surnom à son édition/licence et documenter les différences d’accessoires.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-shared-balance",
    "collections": [
      "hive-characters",
      "tcg-cards"
    ],
    "observation": "Les profils locaux comportent des dégâts, coûts, HP et capacités propres au jeu.",
    "resolution_rule": "Les retirer du corpus commun et garder uniquement une liaison documentaire.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-alien-base-public",
    "collections": [
      "apex-skins"
    ],
    "observation": "Les IDs Alien_base présents dans les snapshots publics sont déjà utilisés ailleurs.",
    "resolution_rule": "Les préserver comme identités externes, sans migrer ni supprimer les données Alien_base.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-future-editions",
    "collections": [
      "tcg-cards"
    ],
    "observation": "Les catalogues peuvent contenir projets annoncés ou annulés.",
    "resolution_rule": "Vérifier la publication réelle à la date du corpus, puis distinguer annonce, prototype et œuvre publiée.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-lost-tribe-neca-bios",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-film-lost-tribe",
      "yautja-film-elder"
    ],
    "source_ids": [
      "src-project-long-chasse-bible-md"
    ],
    "observation": "La Bible (l. 822-834, 1301) déclare « tous canon » les rôles de la Lost Tribe (Greyback chef et fondateur, Warrior, Shaman, Scout, Guardian, Snake, Boar, Stalker, Armored Lost) d’après des biographies NECA citées par un blog fandom, et écrit Greyback. La base garde yautja-film-lost-tribe en partial (rangs et biographies non établis) et l’alias Grayback pour yautja-film-elder.",
    "resolution_rule": "Ne pas reprendre « tous canon ». Ajouter chaque biographie en trait seulement avec la source NECA de la figurine (édition, texte de carte), attribuée au fabricant. Consigner Greyback comme graphie du projet tant qu’aucune source licenciée consultée ne l’emploie.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-flintlock-1715",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-film-flintlock-p2",
      "yautja-film-flintlock-prey",
      "yautja-print-golden-angel"
    ],
    "source_ids": [
      "src-project-long-chasse-bible-md",
      "src-project-long-hunter-lore-ts"
    ],
    "observation": "La Bible date le pistolet de Predator 2 de 1715 (l. 235, 331) et le nomme pistolet Raphael Adolini (l. 1842); hunterLore.ts parle du pistolet à silex de 1715 de Greyback (l. 172). Au commit épinglé, la Bible ne dit pas qu’il est remis en 1719 dans Prey: 1719 y est une autre époque. La base garde des fiches par œuvre, sans date gravée ni réconciliation.",
    "resolution_rule": "Ne pas ajouter 1715 ni Adolini à la fiche Predator 2 sans plan ou source identifiés; src-film-prey-flintlock ne vaut que pour Prey. Garder Predator: 1718 comme version distincte.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-scarface-exile",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-game-concrete-scarface"
    ],
    "source_ids": [
      "src-project-long-chasse-bible-md"
    ],
    "observation": "La Bible associe l’infraction « autodestruction dans une zone habitée » à l’exil de Scarface, de 100 ans (l. 411). La fiche verified décrit un chasseur exilé revenant récupérer sa technologie dérobée, sans durée ni motif d’autodestruction.",
    "resolution_rule": "N’ajouter ni durée ni motif sans chapitre ou capture de Concrete Jungle (2005), distinct du comic homonyme de 1989. Le barème du tribunal reste un système du jeu.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-matriarchs",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-print-big-mama",
      "yautja-film-dek",
      "yautja-project-longue-chasse-matriarch-council"
    ],
    "source_ids": [
      "src-project-long-chasse-bible-md"
    ],
    "observation": "La Bible présente comme canon la Matriarche consort du Roi qui gère les affaires internes (Prey, The Hunt Begins) et la mère de Dek commandant son propre vaisseau (Badlands) (l. 596, 845). La base n’établit pas de caste de matriarches (yautja-print-big-mama), n’a aucune fiche pour la mère de Dek et n’indexe pas The Hunt Begins.",
    "resolution_rule": "Vérifier chaque attestation dans son œuvre: Prey roman (1994) ou film (2022), The Hunt Begins à identifier puis indexer, plan ou source officielle pour Badlands. Le conseil de trois Matriarches nommées est une création du projet (yautja-project-longue-chasse-matriarch-council).",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-badlands-kinship",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-film-kwei",
      "yautja-film-dek",
      "yautja-game-phg-class-father"
    ],
    "source_ids": [
      "src-project-long-hunter-lore-ts",
      "src-project-long-chasse-bible-md"
    ],
    "observation": "hunterLore.ts fait de Kwei le frère de Dek (l. 1129) et nomme Njohrr père de Dek (l. 1139); la Bible rattache la classe PHG Father à Njohrr de Badlands (l. 1607). La base: Kwei en partial (lien familial non certifié), dek-father non résolu, classe Father sans lien avec Badlands.",
    "resolution_rule": "Ajouter la parenté seulement avec une source officielle (Disney, 20th Century Studios) ou un plan identifié. Relire src-game-phg-father (non relue pour ce point) avant de relier Father et Njohrr. Pas de rapprochement automatique de dek-father.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-val-verde-attribution",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-film-jungle-1987"
    ],
    "source_ids": [
      "src-project-long-planet-lore-v148-ts",
      "src-project-long-hunter-lore-ts",
      "src-project-long-chasse-bible-md"
    ],
    "observation": "planetLoreSettingsV148.ts écrit que le film nomme Val Verde (l. 25, 28); hunterLore.ts parle du chasseur classique de Val Verde (l. 116). La Bible ne nomme pas Val Verde. yautja-film-jungle-1987 ne lui donne pas de statut confirmé.",
    "resolution_rule": "Complète review-geography-val-verde: garder Val Verde comme libellé du projet; ne pas en faire un nom donné par le film sans réplique minutée, crédit ou source officielle.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-capcom-queen-name",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-game-capcom-queen"
    ],
    "source_ids": [
      "src-project-long-chasse-bible-md"
    ],
    "observation": "La Bible nomme « San Drad Queen Mother » la reine tuée dans Alien vs. Predator (arcade, 1994) (l. 357). La fiche partial ne donne que « Boss reine ».",
    "resolution_rule": "Vérifier le nom affiché sur une révision identifiée de la borne ou dans le manuel (src-game-avp-arcade-manual) avant tout alias; ne rien importer sur la seule foi de la Bible.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-broken-tusk-mark",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-print-broken-tusk",
      "yautja-print-dachande"
    ],
    "source_ids": [
      "src-project-long-chasse-bible-md",
      "src-project-long-hunter-lore-ts"
    ],
    "observation": "La Bible donne une marque Blooded en éclair « dans les comics » (l. 228); hunterLore.ts décrit Broken Tusk / Dachande avec un masque doré marqué d’un éclair (l. 1397). La fiche Broken Tusk (verified) n’a aucun trait visuel.",
    "resolution_rule": "N’ajouter un trait visuel qu’avec numéro et planche de la BD originale; séparer la figurine NECA (src-print-neca18) de la BD; garder Dachande comme nom romanesque distinct (yautja-print-dachande).",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-enforcer-status",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-print-enforcer",
      "yautja-project-longue-chasse-enforcer-command"
    ],
    "source_ids": [
      "src-project-long-chasse-bible-md"
    ],
    "observation": "La Bible laisse le statut canon des Enforcers ouvert (l. 429), comme la base. Elle ajoute un mandat et un commandement des Enforcers marqués « proposé » (l. 349, 353, 425).",
    "resolution_rule": "Pas de correction de la fiche verified. Le statut reste une lacune suivie dans cov-print-bad-blood-enforcer-status; la voie du jeu est consignée comme création du projet.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  },
  {
    "id": "review-longue-chasse-honor-code-ranks",
    "collections": [
      "long-hunters"
    ],
    "entity_ids": [
      "yautja-culture-honor-code",
      "yautja-culture-ranks"
    ],
    "source_ids": [
      "src-project-long-chasse-bible-md"
    ],
    "observation": "La Bible fonde son code d’honneur, ses rangs et son lexique (l. 224-237, 339-378, 1145-1165) sur AvP Central et fandom, ce qu’elle signale. La base n’avait aucune fiche culture pour ces sujets.",
    "resolution_rule": "Fiches yautja-culture-honor-code et yautja-culture-ranks ouvertes en to_verify, sans source de lore. Les instruire œuvre par œuvre (cov-print-prey-novel-honor-lexicon, cov-print-hunters-planet-ranks) avant toute promotion.",
    "status": "open",
    "automatic_correction_applied_to_games": false
  }
];
export const YAUTJA_BASE_UNRESOLVED_HIVE_WARRIORS_V1 = [
  {
    "intake_id": "intake-hive-armory-single-scythe",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "single_scythe",
    "name": "Extended Single Scythe Wristblade",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-super-cleaver",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "super_cleaver",
    "name": "Super Scythe Arm Cleaver",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-tri-maul",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "tri_maul",
    "name": "Tri-Blade Maul",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-broadsword",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "broadsword",
    "name": "Ceremonial Yautja Broadsword",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-daggers",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "daggers",
    "name": "Ceremonial Yautja Daggers",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-pirate-hook",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "pirate_hook",
    "name": "Pirate Arm Hook",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-glaive",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "glaive",
    "name": "Yautja Glaive Spear",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-shuriken",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "shuriken",
    "name": "6-Blade Telescopic Shuriken",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-speargun",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "speargun",
    "name": "Laser Needle SpearGun",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-plasma-pistol",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "plasma_pistol",
    "name": "Handheld Plasma Pistol",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-gatling-plasma",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "gatling_plasma",
    "name": "Gatling Plasma Heavy Cannon",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-burner-rifle",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "burner_rifle",
    "name": "Burner Plasma Rifle",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-plasma-whip",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "plasma_whip",
    "name": "Vertebrae Plasma Whip",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-plasma-turret",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "plasma_turret",
    "name": "Plasma Deployable Sentry Turret",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-plasma-mines",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "plasma_mines",
    "name": "Proximity Plasma Trip-Mines",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-emp-mine",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "emp_mine",
    "name": "Sonic EMP Disruption Mine",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  },
  {
    "intake_id": "intake-hive-armory-audio-lure",
    "consumer": "yautja-hive-warriors",
    "collection": "hive-armory",
    "local_id": "audio_lure",
    "name": "Audio Lure & Voice Mimicry Module",
    "status": "unresolved",
    "reason": "Identité, œuvre, attribution ou variante à examiner; aucun rapprochement automatique."
  }
];
