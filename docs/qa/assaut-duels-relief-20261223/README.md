# Assaut allié, duels de capitaines, relief — 23 décembre 2026

Départ : `897722d`. Aucun appel Meshy, aucun soldat ajouté. Bélier, charges, attaques et relief sont un travail original dans le thème de la franchise ; aucune fidélité 1:1 n'est revendiquée.

## Assaut allié (`js/battlefield/GateAssault.js`)

L'auteur a accepté que les alliés ouvrent une base sans lui.

- Dix alliés au plus, déjà présents à moins de 36 m d'une porte fermée, du même côté et sans ennemi à moins de 7 m. Un ennemi qui approche les ramène au combat.
- À quatre, ils portent un bélier (110 points toutes les 2,4 s). Un sur trois pose une charge de sape, une seule par soldat et par bataille (240 points). Les autres frappent (14 points toutes les 1,5 s).
- Si le bélier reste sans porteurs neuf secondes, chacun frappe à la lame.
- Une porte ne se ferme que près d'un chasseur : la guerre lointaine ne change pas.

En vraie bataille (AFF-10, chasseur immobile), la porte est tombée en 31 s sous les seuls coups alliés.

## Duels de capitaines (`js/battlefield/CaptainDuels.js`)

| Peuple | Attaque | Zone annoncée |
| --- | --- | --- |
| Clan rival | Bond du jugement | cercle de 3,4 m sur le chasseur |
| Humains | Tir de barrage | bande de 22 m ; un obstacle ou un relief l'arrête |
| Synthétiques | Frappe de contention | cercle de 4,8 m autour du corps |
| Ruche, guerrier | Ruée de la ruche | bande de 13 m |
| Ruche, coureur | Bond du coureur | cercle de 2,8 m sur le chasseur |

- Entrée en scène de 1,8 s, une fois par capitaine, sans pause.
- La zone est fixée à mi-préparation : la quitter évite le coup, et le capitaine perd de la garde.
- Garde levée, il ne subit que 20 % des dégâts ; brisée, il est ouvert 3,6 s. Ses points de vie et ses dégâts de profil ne changent pas. Neuf coups de 120 ont suffi dans les essais.
- L'attaque prend un tour du `CombatDirector`. `reserve` donne au capitaine le prochain tour libre : la foule le prenait toujours. Le nombre de tours ne change pas, en coopération non plus.
- Front pris après la mort du capitaine : 750 points, 35 % de vie, jauges pleines pour les chasseurs proches, une fois par front.
- Les ennemis nommés (Kher, Raan, Vorrek, Narek) gardent leur combat de boss.

**Défaut corrigé du lot précédent** : à la mort du capitaine, un autre officier du front prenait sa place et les portes restaient fermées. Un seul capitaine tient désormais chaque front, sauvegarde comprise.

## Relief (`js/entities/BattlefieldRelief.js`)

- Cartes pilotes : `LD-30` (AFF-21, jungle), `LD-32` (AFF-23, neige, front humain), `LD-23` (AFF-14, ruche).
- Buttes de 2,8 m, cratères et tranchées de 1,5 m. Une seule fonction de hauteur sert au maillage, aux pas, aux corps, aux tirs et aux regards.
- Les tireurs prennent la banquette d'une tranchée : corps caché, fusil au-dessus du parapet.
- Aucune route stratégique, chaussée ou objectif n'est touché. Les autres cartes restent plates.

## Limites

- Les porteurs entourent le bélier, leurs mains ne le saisissent pas.
- Les synthétiques capitaines n'existent aujourd'hui que dans AFF-13.
- Les tranchées sont à 38–59 m du centre des fronts : elles servent surtout aux approches. Leur occupation par des tireurs est vérifiée par un test sur la vraie carte, pas encore vue en pleine bataille.
- Poses calculées ; ni fluidité ni temps GPU mesurés sur une vraie machine.

Tests : `gate-assault`, `captain-duels`, `battlefield-relief`, `strongholds`. Captures : `assaut-allie.jpg`, `duels.jpg`, `relief.jpg`.
