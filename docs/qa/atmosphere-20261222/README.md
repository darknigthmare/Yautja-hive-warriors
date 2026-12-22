# Ciel vivant, météo dynamique et lumière photométrique (22 décembre 2026)

Demande de l’auteur : rapprocher le rendu d’un jeu « AAA next gen » (ciel, météo réaliste, nuages volumétriques cohérents, lumière en lumens, streaming, LOD).

Choix de l’auteur :
- un nouveau preset **Ultra** ;
- **cycle jour/nuit et météo dynamique** ;
- ordre de travail : ciel et nuages, lumière, météo, streaming et LOD.

## Ce qui est fait

| Domaine | Changement | Fichiers |
| --- | --- | --- |
| Heure et astres | Heure de jeu : une heure toutes les deux minutes réelles. Soleil calculé par latitude et déclinaison (lever à l’est, coucher à l’ouest). Lune opposée, étoiles la nuit. Les cartes nocturnes commencent de nuit. | `js/engine/Atmosphere.js` |
| Météo | États : clair, nuageux, couvert, pluie, orage, brume, poussière. Chaque lieu a un climat tiré de sa météo d’origine, avec des transitions lissées de 35 s toutes les 100 à 220 s. Pluie et éclairs exigent un deck épais et ne précèdent jamais les nuages. Une graine rejoue le même ciel. | `Atmosphere.js` |
| Ciel | Modèle physique de Preetham (three r160). Le deck nuageux de 1,5 à 4 km est calculé par raymarching et éclairé par le soleil : extinction de Beer-Lambert, terme « powder », double phase de Henyey-Greenstein, ombrage vers le soleil. Les nuages s’illuminent à chaque éclair. Teinte propre aux mondes extraterrestres. Le ciel est dessiné après la géométrie, pour que le test de profondeur évite le calcul des pixels cachés. | `js/graphics/PhysicalSky.js` |
| Lumière | Rapports photométriques réels : soleil d’environ 85 000 lx à midi par temps clair, environ 30 000 lx sous l’orage, moins de 1 lx la nuit. Ils pilotent l’intensité du soleil, la lumière du ciel et une adaptation de l’œil d’environ 2 s. La couleur du soleil se réchauffe à l’horizon et se grise sous les nuages ; la couleur clé de chaque carte est conservée à 30 %. Le soleil, ou la lune la nuit, porte les ombres et se déplace. L’éclairage par image est recalculé depuis le ciel réel : toutes les 3 s en Ultra, 8 s en Élevé, 20 s en Équilibré. | `js/engine/Renderer.js` |
| Météo visible | La quantité de pluie suit la précipitation, l’inclinaison suit le vent. Les lieux sans pluie d’origine reçoivent une pluie atmosphérique. Les éclairs et le tonnerre ne partent que d’un deck orageux. Le sol mouillé s’assombrit et devient moins rugueux, puis sèche en environ 5 minutes. | `js/engine/WeatherSystem.js`, `js/entities/Environment.js` |
| Presets | **Ultra** : 40 pas de nuages et 4 vers le soleil, ombres en 4096 sur un cadre de ±48, éclairage du ciel toutes les 3 s. **Élevé** : 18 et 2 pas, ±36. **Équilibré** et **Performance** : couche de nuages 2D, rien de plus lourd. Les GPU logiciels restent en Performance. | `js/graphics/renderQuality.js`, `index.html` |
| Stations et vaisseaux | Ils gardent leur ciel étoilé fixe, sans météo ni jour/nuit. | `Atmosphere.js` (profil `space`) |

## Ce qui a été essayé puis retiré

**Plan lointain borné par le brouillard.** Mesuré sur Val Verde et Prey, vue en hauteur :
- un seul appel de dessin en moins ;
- l’image change sur 2 à 17 % des pixels : le ciel apparaît là où le terrain embrumé se trouvait.

Retiré. Le décor est déjà regroupé et instancié, et le streaming existant (`WorldGeometryStreaming`) gère déjà la résidence GPU par zone.

## Vérification

- **`tests/atmosphere.test.js`** :
  - trajectoire du soleil ;
  - écoulement du temps ;
  - transitions limitées au climat du lieu ;
  - aucune pluie sans deck ;
  - graine reproductible ;
  - éclairement selon le soleil et les nuages ;
  - stations fixes ;
  - presets ;
  - pluie et éclairs couplés à l’atmosphère.
- **Suite Node complète** : les mêmes 30 échecs que sur la base `d883276` (v93), sans mes changements ; aucun nouvel échec. Ces 30 échecs ne viennent pas de ce chantier.
- **Tests navigateur** (`browser`, `gameplay`, `render-browser`) : 8 sur 16 réussis. Les 8 mêmes tests échouent aussi sur la base `d883276`, vérifiée dans un worktree séparé : ce chantier n’en introduit aucun. Les échecs sur la base sont les suivants :
  - démarrage avec des données sauvegardées abîmées ;
  - menus ;
  - partie solo ;
  - victoire de campagne contre un boss ;
  - coopération ;
  - mobile en 390 px ;
  - présentation ;
  - campagne sur cinq cartes.
- **Captures dans Chromium**, rendu logiciel SwiftShader, vues fixes prises par script :
  - `val-verde-day-dusk-storm-night.jpg` : 9 h clair, 15 h 30 nuageux, 18 h 36 coucher de soleil, 13 h orage, 23 h nuit ;
  - `lv223-prey-paradise.jpg` : LV-223 en Élevé, Prey en Équilibré, Paradise en Ultra.

## Ce qui n’est pas mesuré

- **Le coût GPU** des nuages raymarchés, des ombres 4096 et de l’éclairage du ciel. Ce conteneur n’a pas de carte graphique : il faut mesurer les FPS sur votre machine, preset Ultra puis Élevé.
- **Les lux** : ce sont des rapports réels qui pilotent des intensités relatives, pas des lux absolus dans le shader. La nuit reçoit un renfort artistique pour rester jouable.
- **Aucune partie jouée** n’a validé l’ambiance ni la lisibilité de nuit.
