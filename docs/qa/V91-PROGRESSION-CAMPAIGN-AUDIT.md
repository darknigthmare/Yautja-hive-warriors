# V91 — Progression, économie et campagnes
Audit statique du 16 décembre 2026. Aucun test exécuté.

## Progression
YautjaRankProgression : 7 rangs, niveau 50 max, XP = 10*KO + 250*crânes + 8*meilleur combo. Seuils XP/crânes : 0/0, 150/0, 600/1, 1800/3, 4500/8, 10000/18, 22000/35. Ascension Blooded impose un minimum de rang Blooded. Échelle conventionnelle du projet, pas canon universel. Anomalie UX : nextProgressPct ignore le seuil de crânes ; afficher les deux conditions et tester 100% XP sans trophées. Niveau et rang global ne prouvent pas maîtrise individuelle.

## Économie
ForgeShop : HP, dégâts, plasma, cinq niveaux chacun, coût 3500*(niveau+1), 52500 par branche, 157500 pour trois branches. HonorLedger : transactions identifiées, sessions clôturées, récupération et protection des données invalides, solde earned-spent. Ne pas introduire une deuxième monnaie sans besoin. Tester achat double, stockage refusé, reprise, migrations, multi-onglet, cloud et cohérence des reçus. Séparer récompenses de chasse et simulation tactique (contrat 3).

## Campagnes et rejouabilité
StoryCampaign : 5 chapitres legacy. BattleCampaignRecord : arc original AFF-01..05 optionnel, historique individus morts/capturés/évacués, fronts, résultats, jetons de finalisation. Limites 64 reçus détaillés, 512 jetons, 256 individus et fronts, 2 Mio. ClanRecognition : reconnaissance fondée sur preuves de service, filtrable par personnage ; ne change pas automatiquement rang narratif. Ne pas confondre avec conquête persistante de toute la galaxie. Tester limites et sauvegarde sans écrasement.
AscensionWorlds : vara_kesh, eshra, kharuun, terek_va, nereth, oshara, rukh_tal, dharos ; huit mondes et proies, arsenal initial combistick/burner_rifle, récompenses ouvrant outils, hub Lame Patiente. AscensionProgress.js retourne 404 via connecteur malgré import historique dans main.js ; vérifier existence réelle, casse et build avant conclusion.
HuntLeaderboard : 15 records locaux, notes S/A/B/C, défaite plafonnée B, score KO/crânes/combo/vitesse/victoire. Pas de classement réseau certifié. Vérifier répétition des entrées, cohérence des IDs de difficulté avec HuntChallenges, scores par carte et mode.
CloudSaves : push/pull par utilisateur et app_key ; tester autorisations serveur, conflit local/cloud, version, atomicité et perte réseau sans exposer de secrets.

## Priorités de conception (propositions, non implémentées)
P0 : vérifier build et fichier AscensionProgress, cohérence des difficultés et reçus, sauvegardes. P1 : maîtrise individuelle des armes et héros, objectifs de rang diversifiés, affichage XP/trophées, équilibrage coûts/récompenses, débrief par objectif et pertes. P2 : campagne de clan étendue uniquement après validation AFF-01..05 ; conséquences territoriales, choix et embranchements, réutilisation des 27 opérations, modes libres et défis. P2 : progression cosmétique et trophées par œuvre, sans gonfler artificiellement les stats en simulation. P3 : conquête galactique optionnelle après validation du modèle de persistance ; ne pas promettre un système Empires déjà existant.
