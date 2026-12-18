# V91 — Audit véhicules et bestiaire transversal
Sources : snapshot Alien_base public local, APCVehicle, APCMarineService, APCSectionManifest, CheyenneDropship, OperationTransport, YautjaSkimmer, ExtinctionCastePolicy, XenomorphHorde, BattleCatalogData. Aucun test ni rendu exécuté. Les seeds Tantalus ne sont pas un périmètre canon obligatoire de Hive Warriors.

## 36 véhicules de référence
| ID | Nom | Famille | Admission |
|---|---|---|---|
| tantalus:vehicle-seed:001 | M577 Armored Personnel Carrier | ground | source-review-required |
| tantalus:vehicle-seed:002 | M577 Command APC | ground | source-review-required |
| tantalus:vehicle-seed:003 | M570 Series APC | ground | source-review-required |
| tantalus:vehicle-seed:004 | M22A3 Jackson Tank | ground | source-review-required |
| tantalus:vehicle-seed:005 | M40 Ridgeway Heavy Tank | ground | source-review-required |
| tantalus:vehicle-seed:006 | M292 Self-Propelled Artillery | ground | source-review-required |
| tantalus:vehicle-seed:007 | P-5000 Powered Work Loader | exosuit | source-review-required |
| tantalus:vehicle-seed:008 | Combat Power Loader | exosuit | source-review-required |
| tantalus:vehicle-seed:009 | UD-4L Cheyenne Dropship | air | source-review-required |
| tantalus:vehicle-seed:010 | UA Northridge UD-4B Cheyenne | air | source-review-required |
| tantalus:vehicle-seed:011 | AD-19D Bearcat VTOL Strikeship | air | source-review-required |
| tantalus:vehicle-seed:012 | UA-571 Remote Sentry Carrier | ground | source-review-required |
| tantalus:vehicle-seed:013 | Narcissus - Nostromo Lifeboat | space | source-review-required |
| tantalus:vehicle-seed:014 | Lander One - Class E Lander-Type Drop Shuttle | air | source-review-required |
| tantalus:vehicle-seed:015 | RT Series Group Transport / RT01 | ground | source-review-required |
| tantalus:vehicle-seed:016 | NR-9 Series All Terrain Vehicle / EUV01 | ground | source-review-required |
| tantalus:vehicle-seed:017 | Seegson Maintenance Tram | rail | source-review-required |
| tantalus:vehicle-seed:018 | Daihotai Tractor / Colony Tractor | ground | source-review-required |
| tantalus:vehicle-seed:019 | Weyland EVA-7C Series Pressure Pod | submersible | source-review-required |
| tantalus:vehicle-seed:020 | Ceto Patrol Boat | maritime | source-review-required |
| tantalus:vehicle-seed:021 | Tantalus Command Skiff | air | source-review-required |
| tantalus:vehicle-seed:022 | Echo-9 Recon Bike | ground | source-review-required |
| tantalus:vehicle-seed:023 | Crucible Caravan Crawler | ground | source-review-required |
| tantalus:vehicle-seed:024 | Neuro-Xeno Transport Rig | ground | source-review-required |
| tantalus:vehicle-seed:025 | USCM Assault Gunship | air | source-review-required |
| tantalus:vehicle-seed:026 | Orbital Lifeboat | space | source-review-required |
| tantalus:vehicle-seed:027 | Colony Cargo Lifter | air | source-review-required |
| tantalus:vehicle-seed:028 | Weyland-Yutani Executive Shuttle | space | source-review-required |
| tantalus:vehicle-seed:029 | UPP Combat Aerodyne | air | source-review-required |
| tantalus:vehicle-seed:030 | Hyperdyne Synthetic Carrier | ground | source-review-required |
| tantalus:vehicle-seed:031 | Mining Bore Crawler | ground | source-review-required |
| tantalus:vehicle-seed:032 | Atmospheric Processor Elevator | rail | source-review-required |
| tantalus:vehicle-seed:033 | Maglev Personnel Car | rail | source-review-required |
| tantalus:vehicle-seed:034 | Ice Driller | ground | source-review-required |
| tantalus:vehicle-seed:035 | Reef Hydrofoil | maritime | source-review-required |
| tantalus:vehicle-seed:036 | Ripper Siege Loader | exosuit | source-review-required |

## M577 — 14 points historiques
| ID | Point | État historique du snapshot |
|---|---|---|
| yhw:vehicle-check:M577-001 | 2 membres d'équipage, 12 passagers | réalisé mécaniquement; plans des sièges non modélisés |
| yhw:vehicle-check:M577-002 | Quatre roues blindées | géométrie réelle du prop, textures et dimensions exactes non vérifiées |
| yhw:vehicle-check:M577-003 | Accélération et conduite d'un APC lourd | pas de conversion fiable en km/h, inertie/traction mécanique exacte absentes |
| yhw:vehicle-check:M577-004 | Pression pneumatique réglable selon terrain | sol meuble, hauteur de châssis et terrain spécifiques nécessaires |
| yhw:vehicle-check:M577-005 | Garde au sol hydraulique et débattement | ressorts, cinématique et mesure sol réelle 1:1 à faire |
| yhw:vehicle-check:M577-006 | Train directeur quatre roues du véhicule de tournage | mécanique quatre roues directrices à vérifier sur sources primaires avant ajout |
| yhw:vehicle-check:M577-007 | Tourelle arrière coulissante repliable | géométrie du rail, course, matériaux et chronologie exactes non certifiés |
| yhw:vehicle-check:M577-008 | Tourelle avant indépendante et variantes d'armes | séparer munitions, profils M577A/A2/A3, portées et restrictions |
| yhw:vehicle-check:M577-009 | TOC, écrans bio-signaux et caméras | intérieur visitable, 14 places cohérentes, consoles et accès |
| yhw:vehicle-check:M577-010 | Porte latérale coulissante et descente réelle | animation de porte et disposition de cabine source non reproduites |
| yhw:vehicle-check:M577-011 | M577 arrimé en soute du UD-4L, tourelle rangée | aire d'atterrissage, rampe, arrimage et trajet physique non implémentés |
| yhw:vehicle-check:M577-012 | Blindage léger et composants destructibles | plaques, composants, réactions et matériaux mesurés non implémentés |
| yhw:vehicle-check:M577-013 | Un groupe existant embarque sans apparition de soldats | animé 1:1 et balance source non revendiqués |
| yhw:vehicle-check:M577-014 | Maintien du gameplay Musou et fronts simultanés | QA coop et visuels/castes non certifiés |

### État du code actuel
APCSectionManifest impose 2 équipiers + 12 passagers issus d'identités existantes, sans création d'unités ; APCMarineService embarque, déplace, débarque avec placements atomiques, gère destruction et checkpoint. APCVehicle expose animation roues, hauteur, direction, déploiement et visée tourelle, collisions, dégâts. Ne pas assimiler ces interfaces à une physique complète de suspension ou à une reconstruction intérieure. CheyenneDropship : soutien aérien, dégâts, sauvegarde, napalm et micro-roquettes ; transport réel M577 en soute à vérifier. YautjaSkimmer : montage et déplacement ; OperationTransport : trajet via fronts alliés sûrs, annulation et débarquement. Priorité P1 : intérieur M577, siège et animation équipage, articulation tourelles, suspension, arrimage Cheyenne, transport physique et tests sous charge. Ne pas remplacer le service de transport existant.

## 52 familles ennemies transversales
Rapprochement lexical simple avec noms du catalogue tactique ; un résultat n'est pas une identité validée, aucun résultat ne prouve une absence. Les concepts Tantalus/Crucible et créations doivent rester optionnels et séparés du canon.
| ID | Nom | Caste de jeu | Candidats catalogue |
|---|---|---|---|
| tantalus:enemy-family:001 | Ovomorph | egg | XEN-001 |
| tantalus:enemy-family:002 | Facehugger | parasite | XEN-002 |
| tantalus:enemy-family:003 | Chestburster | juvenile | XEN-003 |
| tantalus:enemy-family:004 | Drone / Big Chap | stalker | XEN-004 |
| tantalus:enemy-family:005 | Warrior | assault | XEN-005, XEN-031 |
| tantalus:enemy-family:006 | Runner | runner | XEN-006, XEN-016 |
| tantalus:enemy-family:007 | Praetorian | guardian | XEN-008 |
| tantalus:enemy-family:008 | Queen | royal | XEN-019, XEN-032 |
| tantalus:enemy-family:009 | Crusher | siege | XEN-014 |
| tantalus:enemy-family:010 | Spitter | ranged | XEN-012 |
| tantalus:enemy-family:011 | Lurker | ambush | à rapprocher manuellement |
| tantalus:enemy-family:012 | Carrier | carrier | XEN-009 |
| tantalus:enemy-family:013 | Ravager | assault | XEN-010 |
| tantalus:enemy-family:014 | Boiler | explosive | à rapprocher manuellement |
| tantalus:enemy-family:015 | Prowler | ambush | XEN-015 |
| tantalus:enemy-family:016 | Burster | explosive | XEN-003, XEN-013 |
| tantalus:enemy-family:017 | Monica Line | stalker | à rapprocher manuellement |
| tantalus:enemy-family:018 | Specimen Six Line | adaptive | à rapprocher manuellement |
| tantalus:enemy-family:019 | Red Xenomorph | rival-hive | à rapprocher manuellement |
| tantalus:enemy-family:020 | K-Series Yellow Xenomorph | rival-hive | à rapprocher manuellement |
| tantalus:enemy-family:021 | Neuro-Xeno Drone | controlled | à rapprocher manuellement |
| tantalus:enemy-family:022 | Xenoborg | cybernetic | à rapprocher manuellement |
| tantalus:enemy-family:023 | ATARAX Ripper | armored | à rapprocher manuellement |
| tantalus:enemy-family:024 | Ripper Queen | royal | à rapprocher manuellement |
| tantalus:enemy-family:025 | Foundry Drone | concept-acm | à rapprocher manuellement |
| tantalus:enemy-family:026 | Foundry Crusher | concept-acm | à rapprocher manuellement |
| tantalus:enemy-family:027 | Reef Stalker | concept-acm | à rapprocher manuellement |
| tantalus:enemy-family:028 | Reef Spitter | concept-acm | à rapprocher manuellement |
| tantalus:enemy-family:029 | Siege Royal | concept-acm | à rapprocher manuellement |
| tantalus:enemy-family:030 | Pale Crucible Hunter | concept-crucible | à rapprocher manuellement |
| tantalus:enemy-family:031 | Dust Runner | concept-crucible | à rapprocher manuellement |
| tantalus:enemy-family:032 | Salvage Hive Brute | concept-crucible | à rapprocher manuellement |
| tantalus:enemy-family:033 | Arcology Lurker | concept-crucible | à rapprocher manuellement |
| tantalus:enemy-family:034 | Caravan Stalker | concept-crucible | à rapprocher manuellement |
| tantalus:enemy-family:035 | Trilobite Echo | apex | à rapprocher manuellement |
| tantalus:enemy-family:036 | Deacon Line | apex | à rapprocher manuellement |
| tantalus:enemy-family:037 | Neomorph | stalker | XEN-022 |
| tantalus:enemy-family:038 | Protomorph | assault | à rapprocher manuellement |
| tantalus:enemy-family:039 | Abomination | brute | à rapprocher manuellement |
| tantalus:enemy-family:040 | Pathogen Mimic | adaptive | à rapprocher manuellement |
| tantalus:enemy-family:041 | Working Joe | security | HUM-016 |
| tantalus:enemy-family:042 | Combat Synthetic | assault | à rapprocher manuellement |
| tantalus:enemy-family:043 | Weyland-Yutani Commando | assault | à rapprocher manuellement |
| tantalus:enemy-family:044 | UPP Vanguard | assault | à rapprocher manuellement |
| tantalus:enemy-family:045 | Seegson Security | security | à rapprocher manuellement |
| tantalus:enemy-family:046 | Colonial Raider | ambush | à rapprocher manuellement |
| tantalus:enemy-family:047 | ATARAX Controller | controller | à rapprocher manuellement |
| tantalus:enemy-family:048 | Cult Host | cult | à rapprocher manuellement |
| tantalus:enemy-family:049 | Wild Boar Host | host | à rapprocher manuellement |
| tantalus:enemy-family:050 | Korari Stalker | predator | à rapprocher manuellement |
| tantalus:enemy-family:051 | Ceto Reef Predator | aquatic | à rapprocher manuellement |
| tantalus:enemy-family:052 | Tantalus Tunnel Vermin | swarm | à rapprocher manuellement |

## Plan de validation
P0 : rapprocher par œuvre et identité plutôt que nom ; distinguer espèce, caste, individu, variante, concept et création. P1 : Ovomorph/Facehugger/Chestburster et hôtes, Drone/Warrior/Runner, Praetorian/Queen, Carrier/Ravager ; contrôler stock fini, reproduction, animation, acide, navigation et transition active/distant. P1 : différencier spécialistes humains et synthétiques. P2 : variantes rares et véhicules supplémentaires seulement après preuve de pertinence, références et rôle tactique. Chaque véhicule doit avoir modèle, dimensions, rig, collisions, équipage, entrée/sortie, IA, dégâts, audio/VFX, LOD, sauvegarde et preuve de parcours. Chaque créature : anatomie, locomotion, attaque, cycle, comportement, source, compatibilité et validation visuelle. Aucun asset certifié par cet audit.
