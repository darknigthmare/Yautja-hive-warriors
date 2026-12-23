# Places fortes, lieux utiles et démarches — 23 décembre 2026

Départ : `942a4a6`. Aucun appel Meshy, aucune fidélité 1:1 revendiquée : les portes et les démarches sont un travail original dans le thème de la franchise, organisé comme les bases d'un *Dynasty Warriors*.

## Démarches

`js/graphics/Gait.js` calcule les pas à partir du sol réellement parcouru : deux segments par jambe, genou vers l'avant ou jarret vers l'arrière, pied d'appui immobile dans le monde, phase de vol à la course. La même démarche sert à la foule, aux silhouettes lointaines, aux acteurs détaillés, aux boss, aux chiens de chasse et au chasseur du joueur. Les corps importés dont les os de jambe sont identifiés plient leurs propres genoux ; City Hunter garde sa correction de semelle mesurée.

Mesuré (`tests/gait.test.js`) : le pied d'appui glisse de moins de 35 % d'un pas d'image, à 30 % et 80 % de l'allure de chaque famille, et ne descend pas sous le sol. Vues : `marche-ruche-chasseur.jpg`.

Limites : les ombres de la foule proche gardent la pose de repos ; les Facehuggers rampent sans pattes articulées ; les coups restent des poses simples, sans capture de mouvement.

## Places fortes

`js/entities/FrontScenery.js` pose jusqu'à quatre portes par front, à cheval sur les routes qui y entrent, avec un mur de chaque côté et des bannières à la couleur du camp qui tient le front. Sept styles suivent la carte : ruche, station, temple, jungle, ville, industrie, toundra. Le passage garde sa largeur, l'enceinte reste ouverte entre deux portes. 159 portes en tout, sur 75 des 78 fronts ; le premier front de LD-19, LD-25 et LD-27 n'a pas la place d'en recevoir. Vues : `portes.jpg`.

## Lieux utiles

| Lieu | Effet | Règle |
| --- | --- | --- |
| Poste médical, camp, habitat | rend 40 % des points de vie aux chasseurs présents | 3 s, front tenu, 3 usages, 45 s de repos |
| Antenne, poste de contrôle, données, vigie, vaisseau de clan, balises | révèle les groupes hostiles d'un front pendant 45 s, sans donner leur nombre | 4 s, front tenu, 3 usages, 60 s de repos |
| Ouverture de ruche | détruit la source de renforts de la ruche sur ce front | 6 s, front hostile, définitif |

Un coup reçu relance l'attente, et un front disputé ne compte pas comme tenu : il faut d'abord le nettoyer. Essayé en partie réelle : soin sur AFF-10 (400 à 800 PV, front maintenu calme pour l'essai) et scellement sur AFF-14. Rien n'est créé : ni unité, ni renfort. Les usages et le scellement sont sauvegardés ; une ancienne sauvegarde reprend avec tous ses usages. Conteneurs, trains et navettes n'ont pas d'effet : LD-15, LD-19 et LD-28 n'ont donc aucun lieu utile.

## Lumière et végétation

- Les faces à l'ombre reçoivent la lumière renvoyée par le ciel et le sol : murs et caisses ne sont plus noirs.
- Les couronnes des arbres du pourtour sont découpées en touffes par le shader (`LeafClusters.js`), à nombre de triangles égal.
- Les neuf cartes restantes ont été vues (LD-11, 12, 15, 17, 20, 25, 28, 29, 33), par deux fronts chacune : `cartes.jpg` pour la plupart.

## Coût

Même combat AFF-14, même graine, 150 images, les deux versions lancées ensemble puis la nouvelle version finale à côté d'une suite de tests : médiane 32,6 ms avant, 19,8 ms après ; 95e centile 45,0 et 32,8 ms. C'est le temps de calcul d'une étape de jeu dans un conteneur, sans l'affichage : ni une cadence d'images, ni un temps GPU. Une part du gain de la mini-carte vient d'un recalcul de page forcé par le texte, que le navigateur peut avoir à refaire ailleurs.
