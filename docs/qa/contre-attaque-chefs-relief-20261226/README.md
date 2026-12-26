# Contre-attaque ennemie, chefs nommés, relief — 26 décembre 2026

Départ : `1e69990`. Aucun appel Meshy, aucun soldat ajouté. Contre-attaque, signatures et relief sont un travail original dans le thème de la franchise ; aucune fidélité 1:1 n'est revendiquée.

## Contre-attaque (`js/battlefield/HostileCounterattack.js`)

L'auteur a accepté qu'un front pris puisse être reperdu.

- Une à la fois, sur un front que le joueur a pris (jamais sur une base alliée de départ). Trois groupes ennemis au plus, déjà alloués, venus d'un même front qui garde sa garnison ; à défaut, un groupe de réserve.
- Délai après la prise, puis entre deux attaques :

| Difficulté tactique | Après la prise | Entre deux |
| --- | --- | --- |
| Intervalle de décision 30 s | 180 s | 360 s |
| 20 s | 120 s | 240 s |
| 10 s | 60 s | 120 s |

- La difficulté ne change que ces délais : ni effectifs, ni PV, ni dégâts.
- Annonces : départ, arrivée en vue, porte attaquée, puis repoussée ou front perdu. Aucun effectif n'est affiché.
- Des alliés sur place ferment la porte. Les humains apportent bélier et charges ; la ruche pousse de tout son poids, griffe et crache l'acide, sans outil.
- Contre-attaque repoussée : 500 points et 20 % de vie pour les chasseurs à moins de 90 m, une seule fois.
- Une base dont la route ne passe par aucune porte se défend à découvert.

## Chefs nommés (`js/battlefield/CaptainDuels.js`)

Kher, Raan, Vorrek et Narek étaient des soldats détaillés ordinaires, sans combat propre. Ils ont maintenant la garde, l'entrée et la jauge des capitaines, avec 480 PV comme avant.

| Chef | Opérations | Signature | Zone annoncée |
| --- | --- | --- | --- |
| Kher (BOS-26) | AFF-01, 03, 11 | Trois pistes | trois bandes en éventail, puis il se décale de 6 m |
| Raan (BOS-27) | AFF-02, 12 | Salve de siège | trois cercles, frappés l'un après l'autre |
| Vorrek (BOS-37) | AFF-21 | Chaîne de récupération | une bande ; touché, le chasseur est tiré vers lui |
| Narek (BOS-38) | AFF-22 | Cercle du gardien | un anneau ; tout près de lui, on est à l'abri |

À 65 % puis 30 % de vie, le chef attaque plus souvent. Les attaques passent par les tours du `CombatDirector`.

## Relief (`js/entities/BattlefieldRelief.js`)

| Carte | Opération montrée | Relief | Raison |
| --- | --- | --- | --- |
| LD-12, 16, 24 | AFF-02, 04, 15 | congères | neige sur un dallage qu'on ne creuse pas |
| LD-19, 25, 27 | AFF-07, 16, 18 | tas de terre | cour industrielle en tôle, déblais posés dessus |
| LD-15 | AFF-03 | buttes, tranchée, cratère | sol naturel, embuscade |
| LD-17 | AFF-05 | buttes seules | trêve : pas d'ouvrage de guerre |
| LD-31, 33 | AFF-22, 24 | buttes, cratères | sol naturel |
| LD-34 | AFF-27 | buttes, cratères, tranchée | front humain contre la ruche |

Restent plates : vaisseaux, stations et quais (LD-11, 14, 20, 22, 28), villes pavées (LD-18, 21, 26, 29). Sur LD-32, les tranchées creusées dans le dallage montrent maintenant la terre au lieu de dalles pliées.

Les tireurs se postent aussi derrière une crête. **Défaut corrigé** : un tireur abandonnait son abri dès qu'il l'avait choisi si l'ennemi était hors de portée de l'endroit où il se tenait ; la portée se mesure maintenant depuis l'abri.

## Vu en vraie bataille (navigateur, rendu logiciel)

| Essai | Résultat |
| --- | --- |
| AFF-15, ruche, solo et coop | annonce à 120 s, en vue à 312 s, porte refermée, 8 xénomorphes dessus ; porte tombée en 338 s, front perdu à 575 s une fois les chasseurs partis |
| AFF-07, humains | annonce à 120 s, en vue à 299 s, 6 soldats et un bélier à 319 s |
| AFF-15, bande éliminée | repoussée, +500 points, vie de 50 à 70 % |
| Quatre chefs, solo | entrée, jauge et signature vues pour chacun |
| Vorrek et Raan, coop | tournant à 60 % de vie, 2 signatures chacun, dégâts reçus par les chasseurs |
| AFF-07, tas de terre | 3 tireurs derrière la crête 6 s après le repli du chasseur |
| AFF-23, tranchée | un tireur sur la banquette, à 1,2 m sous le sol |

Pour ces essais, la garnison a été retirée et deux groupes alliés placés par script ; la marche ennemie, les portes et les coups sont ceux du jeu. Le chasseur était invulnérable et déplacé par script.

Images : [contre-attaque](contre-attaque.jpg), [chefs](chefs-nommes.jpg), [relief](relief-cartes.jpg), [tireurs](tireurs-relief.jpg).

## Limites

- Aucune partie jouée par une personne, aucune mesure de fluidité matérielle.
- Dix opérations simulées sans joueur : la contre-attaque part dans sept. Aucune sur AFF-03, AFF-04 et AFF-23 ; sur les deux premières, l'ennemi a repris des fronts par ses ordres habituels, sans cette annonce. La cause n'a pas été cherchée.
- Sans aide, une base reprise tombe souvent : six de ces sept contre-attaques ont réussi, une a été repoussée. L'équilibrage reste à juger en jouant.
- Sur AFF-27, les tireurs n'ont pas utilisé la tranchée pendant l'essai : la mêlée avec la ruche était trop proche.
- Les vues d'AFF-02 et AFF-04 datent d'avant le dernier réglage des congères (teinte plus sombre, bord plus fondu) ; celle d'AFF-15 est à jour.
