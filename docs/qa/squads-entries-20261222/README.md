# Officiers, silhouettes par rôle et entrées de renforts — 22 décembre 2026

Parcours assistés par script dans le vrai jeu (Chromium sans carte graphique) : ils ne remplacent ni une partie jouée, ni une mesure de FPS. Les vagues ont été demandées par le script au moyen de `requestReinforcements`, près du chasseur.

| Vérification | Résultat |
| --- | --- |
| AFF-08, officier abattu | distance moyenne de l'escouade au chasseur : 7,6 m, puis 18,5 m après 2 s ; 7 soldats sur 7 sans cible ; message affiché |
| AFF-14, officier abattu | 10,6 m, puis 10,1 m : la ruche ne fuit pas ; 7 sur 7 désorganisés |
| AFF-27, officier abattu | 6,1 m, puis 7,9 m ; 7 sur 7 désorganisés |
| Sauvegarde relue juste après, trois opérations | effectifs, morts et conservation identiques |
| Entrées vues | largage AFF-08, trappe AFF-08 et AFF-10, terrier AFF-14, clan AFF-05 ; aucune erreur de page |

Temps CPU, `scripts/benchmark-musou-crowd.mjs`, moyenne / p95 en ms par image :

| Scénario | Simulation | Foule légère | Dessin de la foule |
| --- | --- | --- | --- |
| AFF-14, 20 s, version livrée | 0,072 / 0,808 | 0,574 / 1,330 | 0,204 / 0,419 |
| AFF-14, 20 s, avant la correction de teinte | 0,093 / 0,954 | 0,768 / 1,681 | 0,282 / 0,563 |
| AFF-08, 12 s, avant la correction de teinte | 0,078 / 0,592 | 0,144 / 0,373 | 0,177 / 0,336 |

Avant ce lot, AFF-14 20 s donnait 0,549 / 1,159 pour la foule légère et 0,175 pour son dessin. L'écart entre les deux passages AFF-14 donne une idée de la variabilité de la machine. Aucun temps GPU n'est disponible.

Captures : `aff08-officier-avant.jpg`, `aff08-deroute-2s.jpg`, `aff08-largage-cordes.jpg`, `aff05-arrivee-clan.jpg`, `aff14-terrier.jpg` (prise avant la correction de teinte), `aff27-castes.jpg`.

Suite complète sur le code livré : Node 2 353 réussis, 1 ignoré, 0 échec ; navigateur 16 sur 16.
