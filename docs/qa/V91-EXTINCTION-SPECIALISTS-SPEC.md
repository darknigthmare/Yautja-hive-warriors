# Extinction — huit spécialistes Yautja : spécification de production
Statut : proposition de conception, non implémentée, non certifiée 1:1. Sources internes : BattleCatalogData.js YAU-029..036, SourceBattleRoster.js GRP-61, BattleActorBridge.js, FactionSquadRoles.js. Les fiches confirment les noms du roster mais pas les équipements exacts ni toutes les capacités.

| ID | Slot | Rôle cible | Critère de comportement |
|---|---|---|---|
| YAU-030 | Y-CHASSE 0 Hunter | Appui de tir | Cherche ligne de tir, respecte obstacles et alliés |
| YAU-029 | Y-CHASSE 1 Brawler | Mêlée | Approche et frappe avec fenêtre lisible |
| YAU-031 | Y-CHASSE 2 Spear Master | Garde de passage | Défend accès sans traverser obstacles |
| YAU-032 | Y-CHASSE 3 Stalker | Traque à distance | Repositionnement et détection selon règles de furtivité |
| YAU-033 | Y-APPUI 0 Disc Master | Contrôle de ligne | Projectile et trajectoire validés, pas de dégâts fictifs |
| YAU-034 | Y-APPUI 1 Vanguard | Protection d'axe | Interposition et défense, sans invulnérabilité |
| YAU-035 | Y-APPUI 2 Hydra | Appui lourd | Tir spécialisé, ressources et récupération |
| YAU-036 | Y-APPUI 3 Blazer | Interdiction de zone | Effet borné, avertissement et contre-jeu |

## Ordre de réalisation
1. Vérifier les sources originales par unité : captures de jeu, manuel, équipement, proportions, animations, améliorations et variantes. Ne pas inventer d'arme ou de silhouette présentée comme canon.
2. Présentation : dériver les slots de GRP-61 et du preset exact ; conserver actorType clan_hunter, profileId, digest et identités. Ajouter un adaptateur de présentation analogue à SourceActorPresentation. Les prototypes éventuels portent fidelity=false.
3. Combat : implémenter chaque spécialiste dans le gestionnaire propriétaire, réutiliser BattleActorSupport et CombatDirector ; préserver ordres de retraite, ligne de tir, navigation et budgets. Ne pas modifier HP/dégâts stratégiques par difficulté.
4. Persistance : conserver ressources, état et pertes lors de projection distante, retour et checkpoint ; tester chaque slot et les deux presets.
5. Validation : comparer captures par incarnation, tests de spawn/despawn, aucune duplication, échec de spawn atomique, coop, benchmark et test humain.

## Risque identifié dans BattleActorBridge
spawnGroup enregistre l'acteur dans added après l'application des métadonnées et du gear. Si cette étape lève une exception, le rollback ne connaît pas encore l'acteur. Vérifier par test de faute injectée et déplacer l'enregistrement avant les enrichissements si confirmé. Ne pas modifier la stratégie de rollback sans test.

## Rattachement au suivi
AUD-026 patrouilles, AUD-031 silhouettes, AUD-036 tactiques, AUD-086 fenêtres de masse, AUD-087 réponses aux formations, AUD-106 budget de rendu. Aucun statut officiel modifié.
