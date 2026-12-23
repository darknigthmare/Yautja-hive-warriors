# Prise de base, coups et chutes, sols — 23 décembre 2026

Départ : `c1dbe3b`. Aucun appel Meshy. Portes, coups, chutes et sols sont un travail original dans le thème de la franchise ; aucune fidélité 1:1 n'est revendiquée. La prise de base emprunte sa structure aux *Dynasty Warriors*.

## Coups, blessures et chutes

`js/graphics/CombatPoses.js` et `Gait.js`, pour la foule comme pour les acteurs détaillés :

- le bras s'arme tant que le coup est annoncé, frappe, puis revient ; un bras puis l'autre, le torse tourne avec le coup ; un fusil recule ;
- une blessure rejette le buste en arrière ;
- à la mort, les genoux cèdent, puis le corps bascule sur le dos, sur le ventre, ou sur le flanc pour quatre pattes, et se pose.

Les fenêtres, dégâts et budgets du `CombatDirector` ne changent pas. Un acteur détaillé disparaissait à sa mort : `SkirmishCrowd.layDown` lui laisse un corps, avec la même identité et dans la même liste bornée à 96 corps et 9 secondes que la foule. Vues : `coups-et-chutes.jpg`, `bataille.jpg`.

Limites : poses calculées, sans capture de mouvement ; les boss et les synthétiques coupés en deux gardent leurs propres fins ; le corps au sol prend le modèle de foule, un peu plus simple que l'acteur détaillé.

## Prise de base (`js/battlefield/Strongholds.js`)

1. Un front hostile est tenu par un capitaine : l'officier vivant qui s'y trouve déjà.
2. Tant qu'il vit, les portes du front se ferment à 46 m d'un chasseur et bloquent les corps, les tirs et les chemins. Jamais sur quelqu'un.
3. Elles cèdent aux coups (1 500 points, 13 coups de 120 dans l'essai) et tombent vers l'intérieur : les groupes hostiles du front perdent 8 de moral, sauf la ruche, qui n'a pas de peur humaine.
4. Abattre le capitaine ouvre toutes les portes du front.

L'enceinte reste ouverte entre les portes : on peut contourner. Loin de tout chasseur, les portes sont ouvertes et les routes stratégiques ne dépendent jamais d'elles (test dédié) : la guerre se déroule pareil où que l'on soit. Les dégâts d'une porte sont sauvegardés. Les alliés ne frappent pas les portes. Vues : `portes-fermees.jpg`.

## Lieux ajoutés (`FrontPlaces.js`)

| Lieu | Effet | Règle |
| --- | --- | --- |
| Conteneurs, halle, réserve, convoi | énergie et endurance refaites, un tiers des munitions et soins finis | 3 s, front tenu, 2 usages ; jamais plus qu'au départ |
| Train, navette | un groupe allié existant, au repos sur un front calme, rejoint ce front par la route, plus vite | 4 s, front tenu, 2 usages |

Aucune unité créée ni téléportée. LD-15, LD-19 et LD-28 ont maintenant des lieux utiles.

## Sols et ombres

`js/graphics/GroundSurface.js` : plaques d'herbe, de boue, de neige ou d'usure et flaques peintes par le shader en mètres du monde, sans répétition, puis touffes, cailloux et débris autour de chaque chasseur sur les cartes de guerre (deux dessins par chasseur, sans collision). Le sol reste plat. L'ombre de la foule proche suit la pose du corps. Vues : `sols.jpg`.

Budget de la jungle de Val Verde inchangé : 499 556 triangles pour un plafond de 500 000.

## Coût

Combat AFF-14, même graine, 150 images, les deux versions lancées ensemble : médiane 15,7 ms avant, 16,9 ms après ; 95e centile 29,4 et 28,4 ms. Temps de calcul d'une étape dans un conteneur, sans l'affichage : ni cadence d'images, ni temps GPU. Le shader du sol coûte davantage à la carte graphique ; ce coût n'a pas été mesuré.
