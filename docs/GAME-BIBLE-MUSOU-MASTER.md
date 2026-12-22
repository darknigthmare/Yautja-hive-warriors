# Bible maîtresse — plan de production V91
Date 2026-12-16. Complément normatif de GAME-BIBLE-MUSOU.md, sans remplacer le suivi officiel AUD-001..126. Audit statique uniquement.

## Rectifications
- AscensionProgress existe dans js/data/AscensionProgress.js ; main.js importe ce chemin. Le 404 précédent concernait js/engine, chemin erroné. Retirer ce faux blocage.
- AGENTS.md fixe 32 acteurs détaillés provisoires ; les 320 instances distantes ne sont pas 320 acteurs actifs (remplacées le 22 décembre 2026 par la foule sculptée et le palier de combattants légers, voir docs/BATTLE-SIMULATION.md). Ne pas modifier budgets sans comparaison reproductible.
- REPRISE.md archive des tests Node et 16 scénarios Playwright au 15 novembre ; pas de validation nouvelle ni GPU/humaine.
- Le suivi officiel comporte 126 actions : Terminé 78, À valider 36, En cours 12. Les statuts sont ceux du dépôt, pas une réévaluation.

## Références Musou — comparaison de conception
| Référence | Principe à retenir | Adaptation Hive Warriors | Contrat |
|---|---|---|---|
| Dynasty Warriors 3–5 | chaînes charge, officiers, moral, bases | différencier héros et armes, fronts | conserver identités et fenêtres |
| Dynasty Warriors 7–8 | campagnes, armes, attaques spéciales | kits par incarnation, arcs et maîtrise | mode faithful distinct |
| Dynasty Warriors 9 | espaces continus, approche libre | routes, relief, infiltration | ne pas imposer monde ouvert |
| Dynasty Warriors Origins | grandes formations, tactiques, pression collective | ordres, fronts, foule et duels | 32 détaillés provisoires, benchmark |
| Dynasty Warriors Empires | diplomatie, territoires, officiers | étendre arc de clans optionnel | pas de fusion des sauvegardes ni canon universel |
Comparaison conceptuelle, pas une étude exhaustive des titres ni une reproduction de leurs assets.

## Rapports complémentaires
- [CONTENT](qa/V91-CONTENT-AUDIT.md)
- [REFERENCE-ARMORY](qa/V91-REFERENCE-ARMORY-AUDIT.md)
- [TACTICAL-FACTIONS](qa/V91-TACTICAL-FACTIONS-AUDIT.md)
- [VEHICLES-BESTIARY](qa/V91-VEHICLES-BESTIARY-AUDIT.md)
- [PRESENTATION-GAMEFEEL](qa/V91-PRESENTATION-GAMEFEEL-AUDIT.md)
- [PROGRESSION-CAMPAIGN](qa/V91-PROGRESSION-CAMPAIGN-AUDIT.md)

## Suivi officiel restant (lecture seule)
| ID | Priorité | Statut | Domaine | Action |
|---|---|---|---|---|
| AUD-004 | P1 | À valider | Versions et fiabilité | Tracer le SHA du code servi en production |
| AUD-010 | P1 | En cours | Effectifs et foule | Établir des budgets d’agents par plateforme |
| AUD-011 | P1 | À valider | Effectifs et foule | Densifier sans infliger toutes les attaques simultanément |
| AUD-013 | P1 | À valider | Effectifs et foule | Faire entrer les renforts par des accès plausibles |
| AUD-014 | P1 | À valider | Effectifs et foule | Éviter la disparition des survivants entre rencontres |
| AUD-019 | P1 | À valider | Effectifs et foule | Introduire une représentation distante de la bataille |
| AUD-020 | P2 | À valider | Effectifs et foule | Donner une échelle perceptible au champ de bataille |
| AUD-024 | P1 | À valider | Groupes et factions | Donner une vraie réciprocité aux combats entre IA |
| AUD-025 | P1 | En cours | Groupes et factions | Composer des unités xénomorphes biologiquement crédibles |
| AUD-026 | P1 | En cours | Groupes et factions | Former des patrouilles Yautja adaptées au clan |
| AUD-028 | P1 | À valider | Groupes et factions | Séparer synthétiques militaires, industriels et civils |
| AUD-030 | P2 | À valider | Groupes et factions | Préserver la guerre entre ruches comme scénario spécifique |
| AUD-031 | P1 | En cours | Groupes et factions | Distinguer silhouettes, rangs et équipements |
| AUD-032 | P1 | À valider | Groupes et factions | Conserver des identités de groupe persistantes |
| AUD-034 | P1 | À valider | Alliés et commandement | Déléguer un front à un capitaine |
| AUD-036 | P1 | À valider | Alliés et commandement | Proposer des tactiques collectives Yautja |
| AUD-037 | P2 | À valider | Alliés et commandement | Rendre les compagnons spécialisés et équipables |
| AUD-042 | P1 | À valider | Fronts et objectifs | Simuler plusieurs combats simultanés |
| AUD-050 | P2 | À valider | Fronts et objectifs | Gérer lignes de ravitaillement et isolement |
| AUD-051 | P2 | À valider | Fronts et objectifs | Permettre victoire par plusieurs stratégies |
| AUD-055 | P1 | À valider | Level design | Agrandir le terrain par des zones à fonctions distinctes |
| AUD-057 | P1 | En cours | Level design | Définir des échelles de bataille compatibles avec le lieu |
| AUD-059 | P1 | En cours | Level design | Conserver des ancrages fixes pour les lieux iconiques |
| AUD-060 | P1 | À valider | Level design | Filtrer les installations par cohérence de lieu |
| AUD-063 | P1 | À valider | Level design | Gérer l’encombrement aux portes et ponts |
| AUD-066 | P1 | À valider | Level design | Dimensionner des espaces spécifiques aux boss |
| AUD-067 | P2 | À valider | Level design | Guider par le décor et les lignes de vue |
| AUD-069 | P1 | En cours | Level design | Calibrer les dimensions des acteurs et des lieux |
| AUD-070 | P2 | En cours | Level design | Valider la densité utile de chaque grande zone |
| AUD-075 | P1 | À valider | Boss et mini-boss | Distinguer élite, mini-boss et boss |
| AUD-079 | P1 | À valider | Boss et mini-boss | Vérifier les boss hybrides et titres revendiqués canon |
| AUD-086 | P1 | À valider | Combat et rôles | Gérer ressources et fenêtres des attaques de masse |
| AUD-087 | P2 | À valider | Combat et rôles | Créer des réponses adaptées aux formations |
| AUD-089 | P2 | À valider | Combat et rôles | Réviser pouvoirs et gadgets extrapolés |
| AUD-090 | P1 | À valider | Combat et rôles | Rendre coups et tirs respectueux du décor |
| AUD-091 | P1 | À valider | Combat et rôles | Éviter les effets superposés incontrôlables |
| AUD-097 | P2 | À valider | Campagne et progression | Faire varier la rejouabilité par conditions |
| AUD-103 | P2 | À valider | HUD et lisibilité | Préserver la lisibilité pour tous les profils visuels |
| AUD-104 | P1 | À valider | HUD et lisibilité | Adapter la caméra aux combats et au commandement |
| AUD-106 | P1 | En cours | Performance et QA | Établir un budget de rendu des armées |
| AUD-108 | P1 | À valider | Performance et QA | Gérer deux fronts visibles en coopération |
| AUD-109 | P1 | À valider | Performance et QA | Borner les effets secondaires et cadavres |
| AUD-112 | P2 | À valider | Performance et QA | Préparer un chargement par zones |
| AUD-113 | P1 | En cours | Performance et QA | Créer une mesure réelle des performances |
| AUD-119 | P2 | À valider | Performance et QA | Mesurer lisibilité et difficulté lors de playtests |
| AUD-121 | P1 | À valider | Performance et QA | Stabiliser l’expérience de bataille longue |
| AUD-123 | P1 | En cours | Groupes et factions | Définir le scénario Prey de 1719 et ses groupes autorisés |
| AUD-124 | P1 | En cours | Boss et mini-boss | Préserver la singularité du Feral entre personnage et boss |

## Lots transversaux proposés, à rattacher aux AUD existants avant code
- P0 : build et QA reproductible ; conservation des unités, sauvegardes, coop, benchmark ; vérifier divergences de branches et déploiement. Aucun statut AUD modifié.
- P1 : corriger divergence veteran/blooded (compatibilité des records), barre de rang XP/crânes, doublon audio (garder comportement effectif), tests ciblés. 
- P1 : 84 héros dont 77 sans GLB direct ; 42 boss ; modèles, rig, animation, arsenal, audio, LOD ; preuve par incarnation.
- P1 : opérations et fronts, 115 profils, unités Extinction, spécialistes, reproduction, véhicules ; réutiliser systèmes existants.
- P2 : 66 cartes, 50 défis, 8 mondes Ascension ; topologie, relief, navigation, objectifs, cinématiques, HUD.
- P2 : maîtrise et économie, progression cosmétique, débrief ; P3 conquête de clans optionnelle après validation de AFF-01..05.
- P4 : nouveaux contenus uniquement après rapprochement par source, pertinence et absence réelle ; aucune génération payante automatique.

## Definition of done
Source et incarnation, statut documentaire distinct du runtime, asset et provenance, intégration et tests, validation visuelle humaine, performance mesurée, compatibilité sauvegarde et coop. Ne jamais certifier 1:1 à partir d'un test seul. Suivre AGENTS.md et le writer officiel pour tout changement de statut.
