# Extinction — validation des assets spécialisés
Les huit identités sont désormais exposées par ExtinctionYautjaRoles et BattleActorBridge. Aucun modèle spécifique ni capacité nouvelle n'est livré par cette étape.

## Matrice de production
| ID | Unité | Éléments à vérifier sur captures originales | Test de jeu cible |
|---|---|---|---|
| YAU-030 | Hunter | Silhouette, masque, arme de tir, portage | Tir et déplacement |
| YAU-029 | Brawler | Armure, armes de contact, posture | Contact et récupération |
| YAU-031 | Spear Master | Lance, longueur, prise, armure | Portée et passage |
| YAU-032 | Stalker | Masque, équipement de traque, camouflage | Détection et repositionnement |
| YAU-033 | Disc Master | Disques, rangement, prise | Trajectoire et retour |
| YAU-034 | Vanguard | Protection, arme et silhouette | Défense d'axe |
| YAU-035 | Hydra | Armement lourd, articulations, alimentation | Tir et récupération |
| YAU-036 | Blazer | Armement énergétique, portage, effets | Zone et avertissement |

Ces éléments sont des questions de recherche et cibles Musou, pas des descriptions canoniques certifiées.

## Pipeline
- Captures de référence par unité, vue et état d'amélioration ; provenance et droit d'usage.
- Modèle neutre puis équipement séparé, pivots, rig, animations, matériaux et LOD.
- Comparaison silhouette et proportions ; ne pas substituer un simple recolor au modèle spécifique.
- Import via bibliothèque existante après vérification des contrats ; conserver profileId et actorType.
- Test de projection, disparition, retour, destruction, nettoyage et sauvegarde ; vérifier les deux formations GRP-61.
- Mesurer coût par acteur et par groupe au plafond actuel de 32 détaillés ; ne pas augmenter le plafond pour masquer un défaut.
- Validation humaine sur captures comparatives avant toute revendication 1:1.

## Blocage actuel
Les références originales détaillées et les modèles individuels n'ont pas été inspectés dans cette passe. SupportModels.createHonorGuardModel délègue à buildClanHunterModel ; ne pas présenter cette base commune comme huit assets terminés. Aucun crédit de génération engagé.
