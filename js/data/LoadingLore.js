/* Loading screen texts (spec 003, US2). Each world carries a short original lore card written for
 * this fan game: it situates the hunt without quoting films and states when the place is an
 * adaptation. Tips name the real controls of the controls dossier (index.html, [F1]). */

export const LOADING_LORE = Object.freeze({
  gunnison_forest: { tag: 'TERRE · 2004 · ADAPTATION', lines: [
    'L’orage noie la forêt et couvre les pas. Ici, la pluie efface les traces aussi vite que le sang.',
    'Six secteurs reliés par des chemins forestiers : la carte est une adaptation jouable, pas un relevé du lieu.'] },
  xenomorph_prime: { tag: 'MONDE-RUCHE · CRÉATION', lines: [
    'Les couloirs respirent. La résine vivante se referme derrière ceux qui s’y attardent.',
    'Un monde imaginé pour le jeu : chaque galerie mène plus profond vers la reine.'] },
  antarctic_pyramid: { tag: 'ANTARCTIQUE · 2004 · ADAPTATION', lines: [
    'Sous la glace, la pyramide rejoue son rite : ses murs coulissent et redessinent les chemins.',
    'Les chambres sont recomposées pour le jeu ; le froid, lui, est bien réel.'] },
  la_rooftops: { tag: 'LOS ANGELES · RÉCIT EN 1997 · ADAPTATION', lines: [
    'Canicule, orage et néons : la ville se bat contre elle-même, et quelqu’un chasse au-dessus.',
    'Les toits forment six secteurs jouables reliés par des passerelles ; la topologie est adaptée.'] },
  val_verde_jungle: { tag: 'VAL VERDE · 1987 · ADAPTATION', lines: [
    'La chaleur brouille l’air. Dans la canopée, une silhouette observe sans être vue.',
    'Six secteurs de jungle dense : une adaptation jouable du premier terrain de chasse.'] },
  romulus_station: { tag: 'STATION EN DÉRIVE · 2142 · ADAPTATION', lines: [
    'La station tombe lentement vers les anneaux. Les laboratoires n’ont pas été vidés.',
    'Baie cryogénique et laboratoires sont recomposés en secteurs jouables.'] },
  charon_rogue_base: { tag: 'BASE CHARON · ADAPTATION', lines: [
    'Derrière les blindages, une expérience a dépassé ceux qui la menaient.',
    'Le complexe fortifié est adapté en six secteurs ; ses noms et ses dimensions sont réinterprétés.'] },
  game_preserve_planet: { tag: 'PLANÈTE-RÉSERVE · 2010 · ADAPTATION', lines: [
    'Une jungle qui n’est pas sur Terre, et des chasseurs qui ne chassent plus selon le code.',
    'Totems et pièges jalonnent six secteurs adaptés pour le jeu.'] },
  stargazer_facility: { tag: 'PROJET STARGAZER · 2018 · ADAPTATION', lines: [
    'Forêt d’automne, base souterraine et carcasse en feu : la nuit sera longue.',
    'Les lieux sont recomposés en secteurs jouables autour de l’épave.'] },
  prey_comanche_territory: { tag: 'GRANDES PLAINES · 1719 · ADAPTATION', lines: [
    'Les plaines sentent la fumée des trappeurs. La boue garde les traces de ce qui est passé.',
    'Le profil 1719 exclut tout groupe et tout objet hors d’époque ; la carte est adaptée.'] },
  killer_of_killers_arena: { tag: 'ARÈNE YAUTJA · 2025 · ADAPTATION', lines: [
    'Trois époques de captifs, un seul colisée. Ici, on ne survit qu’en étant digne d’être chassé.',
    'L’arène réunit des époques différentes : ce mélange est assumé par sa source.'] },
  lv223_engineer_structures: { tag: 'LV-223 · 2093 · ADAPTATION', lines: [
    'Sous la tempête de silice, les galeries des Ingénieurs respirent encore. Ne touchez pas aux urnes.',
    'Le film ne montre aucune ruche sur LV-223 : celle-ci est une adaptation de jeu, comme le bouclier de l’Ingénieur.'] },
  hadleys_hope_colony: { tag: 'LV-426 · 2179 · ADAPTATION', lines: [
    'La tempête d’Acheron couvre les balises. Le processeur atmosphérique gronde au cœur de la ruche.',
    'Le film ne montre aucun Yautja à Hadley’s Hope : cette chasse est une adaptation de jeu.'] },
  fiorina_161_foundry: { tag: 'FIORINA 161 · 2179 · ADAPTATION', lines: [
    'Plomb, rouille et suie : la fonderie du pénitencier ne s’éteint jamais tout à fait.',
    'Le film ne montre qu’un seul Xénomorphe : la ruche et le rythme du Runner sont des adaptations.'] },
  nostromo_refinery: { tag: 'NOSTROMO · 2122 · ADAPTATION', lines: [
    'Les coursives ruissellent de condensation. Quelque chose se déplace dans les conduits d’aération.',
    'Le film ne montre qu’un seul Xénomorphe et aucun Yautja : la ruche et la chasse sont des adaptations.'] },
  usm_auriga_labs: { tag: 'USM AURIGA · 2381 · ADAPTATION', lines: [
    'Les cuves des laboratoires sont ouvertes. La Reine clonée a déjà pondu.',
    'Le film ne montre aucun Yautja à bord ; le Nouveau-né n’est pas représenté dans cette chasse.'] },
  sevastopol_station: { tag: 'SEVASTOPOL · 2137 · ADAPTATION', lines: [
    'Les Working Joes de Seegson patrouillent encore. Ils ne distinguent plus un chasseur d’un intrus.',
    'Source : un jeu vidéo. La ruche et le boss repris du Nostromo sont des adaptations.'] },
  gateway_station_labs: { tag: 'GATEWAY · 2179 · CRÉATION', lines: [
    'Le laboratoire de la compagnie a cédé. La sécurité synthétique de Weyland-Yutani tire sur tout ce qui bouge.',
    'Le film ne montre aucun spécimen à bord de Gateway : ce scénario est une création du jeu.'] },
  paradise_covenant: { tag: 'PARADISE · 2104 · ADAPTATION', lines: [
    'Le blé noir couvre la nécropole. Les spores dérivent dans l’orage ; ne les respirez pas.',
    'La ruche et le Néomorphe agrandi en boss sont des adaptations de jeu.'] },
  gunnison_town: { tag: 'GUNNISON · 2007 · ADAPTATION', lines: [
    'Le courant saute dans toute la ville. La Garde nationale tient l’hôpital ; la ruche tient les égouts.',
    'La topologie de la ville est propre au jeu.'] },
  prodigy_city_maginot: { tag: 'PRODIGY CITY · 2120 · ADAPTATION', lines: [
    'L’épave du Maginot fume encore dans la tour. Ses spécimens n’attendaient que l’impact.',
    'Source : une série. La ruche et le boss repris du Nostromo sont des adaptations.'] },
  yautja_clan_ship: { tag: 'VAISSEAU DE CLAN · CRÉATION', lines: [
    'La cale de trophées est devenue une ruche. Un hybride né d’un des vôtres règne sur le pont.',
    'Ce vaisseau et son Predalien sont des créations de Hive Warriors.'] },
  lv426_derelict: { tag: 'ÉPAVE LV-426 · 2122 · ADAPTATION', lines: [
    'Le pilote fossilisé veille encore sous sa lunette. Plus bas, une brume laser bleue couvre des milliers d’œufs.',
    'Le film ne montre aucun Yautja ni ruche active dans l’épave : cette chasse est une adaptation.'] },
  yautja_prime_arena: { tag: 'YAUTJA PRIME · ARÈNE RITUELLE · ADAPTATION', lines: [
    'Deux soleils brûlent les gradins de pierre. Une Reine captive attend au centre de l’épreuve.',
    'Cette arène du monde natal est une interprétation libre inspirée de l’univers étendu.'] },
  ryushi_desert_outpost: { tag: 'RYUSHI · 1989 · ADAPTATION', lines: [
    'Le vent du désert balaie les enclos de la colonie. La première chasse croisée a mal tourné.',
    'Source : la bande dessinée de 1989. La topologie des six secteurs est propre au jeu.'] },
  bg386_freya_prospect: { tag: 'BG-386 · FREYA’S PROSPECT · ADAPTATION', lines: [
    'Les synthétiques de Weyland-Yutani gardent l’excavation de la pyramide. L’Abomination rôde sous la jungle.',
    'Source : le jeu de 2010. La disposition des fouilles et le combat final sont adaptés.'] },
  bouvetoya_whaling_station: { tag: 'BOUVETØYA · 2004 · ADAPTATION', lines: [
    'Le blizzard fouette les hangars baleiniers de Razorback Point. Le puits thermique plonge droit vers la pyramide.',
    'Les combats en surface autour du forage sont une adaptation jouable inspirée du film de 2004.'] },
  la_slaughterhouse_subway: { tag: 'LOS ANGELES · 1997 · ADAPTATION', lines: [
    'Brouillard cryogénique sous les rails de l’abattoir, étincelles dans le métro : la traque se referme sous terre.',
    'Les six secteurs relient abattoir et tunnel de métro sous forme d’adaptation libre.'] },
  genna_badlands: { tag: 'GENNA · TERRES HOSTILES · ADAPTATION', lines: [
    'Sur Genna, même la flore tranche l’armure. Aucun clan ne vient secourir celui qui faiblit ici.',
    'Le terrain et le macro-organisme final sont une adaptation libre inspirée de Predator: Badlands (2025).'] },
  kok_viking_fjord: { tag: 'SCANDINAVIE · 841 · ADAPTATION', lines: [
    'Un drakkar échoué dans la glace, des boucliers fendus et une ombre tombée des étoiles sous l’aurore.',
    'Adaptation libre du récit nordique de 2025 ; la horde croisée et le boss relèvent du mode chroniques.'] },
  kok_feudal_japan: { tag: 'JAPON FÉODAL · 1609 · ADAPTATION', lines: [
    'La pluie ruisselle sur le torii vermillon et les tuiles du donjon. Le chasseur observe depuis les faîtes.',
    'Adaptation libre du récit féodal de 2025 ; les vagues et le duel final sont propres au jeu.'] },
  new_way_city_neonopolis: { tag: 'NEONOPOLIS · 2030 · ADAPTATION', lines: [
    'Les néons de Borgia Industries éclairent une métropole bâtie sur une technologie volée au clan.',
    'Source : Concrete Jungle (2005). Les six secteurs urbains et le boss sont adaptés à Hive Warriors.'] },
  kok_pacific_airfield: { tag: 'PACIFIQUE · 1942 · ADAPTATION', lines: [
    'La piste corallienne fume encore sous les tirs de DCA. Une carlingue brisée marque le début de la traque.',
    'Adaptation terrestre libre du troisième récit de 2025 ; la horde croisée relève du mode chroniques.'] },
  lord_sarcophagus_temple: { tag: 'BG-386 · SARCOPHAGE DE LORD · ADAPTATION', lines: [
    'Sous les échafaudages de Weyland, le tombeau d’un ancien seigneur Yautja veille au-dessus de l’abîme.',
    'Source : le jeu de 2010. Les passerelles et la crypte en six secteurs sont recomposées pour le jeu.'] },
  gunnison_sewers_treatment: { tag: 'GUNNISON · ÉGOUTS 2007 · ADAPTATION', lines: [
    'L’eau noire monte dans les collecteurs. Le liquide dissolvant bleu grésille sur la chitine dissoute.',
    'Adaptation souterraine libre d’AVP: Requiem ; le tracé des galeries est propre à Hive Warriors.'] },
  caparis_vii_outpost: { tag: 'CAPARIS VII · COLONIE MINIÈRE · ADAPTATION', lines: [
    'La pluie acide fouette les portiques de minerai. Les Marines tiennent encore le périmètre intérieur.',
    'Inspiré du cycle Three World War (Dark Horse). La topologie des six secteurs est une création du jeu.'] },
  camp_golgotha_jaguar: { tag: 'CAMP GOLGOTHA · AVP JAGUAR 1994 · ADAPTATION', lines: [
    'Les coursives métalliques de Camp Golgotha clignotent sous l’alarme. La ruche occupe les sous-ponts.',
    'Inspiré du classique Atari Jaguar (1994). Les six secteurs reliés sont une adaptation jouable.'] },
  new_shanghai_snes: { tag: 'NEW SHANGHAI · 2422 · AVP SNES · ADAPTATION', lines: [
    'Sous les néons brisés de New Shanghai, la mégapole de 2422 brûle sous une infestation généralisée.',
    'Hommage jouable au beat’em up de 1993 ; l’architecture et le boss prédalien sont adaptés au jeu.'] },
  prosperity_wells_ryushi: { tag: 'PROSPERITY WELLS · RYUSHI · ADAPTATION', lines: [
    'Les puits d’extraction de Prosperity Wells encerclent le corral principal où Machiko Noguchi a tenu tête à la ruche.',
    'Inspiré de l’Omnibus AVP (Dark Horse). La disposition en six secteurs est propre à Hive Warriors.'] },
  lv363_rift_jungle: { tag: 'LV-363 · RUINES DE LA FAILLE · ADAPTATION', lines: [
    'Jungle dense, monolithes brisés et créatures issues d’une faille de chasse ancienne sur LV-363.',
    'Inspiré d’Aliens vs. Predators: Rift War. La topologie et le combat final contre l’Impératrice sont adaptés.'] },
  phg_overgrowth_jungle: { tag: 'OVERGROWTH · HUNTING GROUNDS · ADAPTATION', lines: [
    'Les ruines précolombiennes disparaissent sous les lianes et les caches guérilla d’Amérique centrale.',
    'Adaptation jouable inspirée de la carte Overgrowth (Predator: Hunting Grounds).'] },
  phg_backwater_swamp: { tag: 'BACKWATER · MARAIS NOCTURNES · ADAPTATION', lines: [
    'Les pontons craquent au-dessus du bayou. La brume masque aussi bien les embuscades que les traces thermiques.',
    'Adaptation jouable inspirée de Backwater (Predator: Hunting Grounds).'] },
  phg_excavation_mines: { tag: 'EXCAVATION · CARRIÈRE · ADAPTATION', lines: [
    'Poussière ocre, concasseurs à l’arrêt et galeries creusées dans la roche : le terrain idéal pour une traque verticale.',
    'Adaptation jouable inspirée de la carrière Excavation (Predator: Hunting Grounds).'] },
  bloodshed_arena_underground: { tag: 'BLOODSHED · FOSSE CLANDESTINE · ADAPTATION', lines: [
    'Projecteurs rouges, cages d’acier et braseros : dans l’arène clandestine, seul le plus fort quitte la fosse.',
    'Inspiré de l’arène de Bloodshed (Marvel). La géométrie des six secteurs et le duel contre le Roi Grendel sont adaptés.'] },
  phg_airstrip_jungle: { tag: 'AIRSTRIP · PISTE CLANDESTINE · ADAPTATION', lines: [
    'La tour de contrôle en tôle veille sur une piste envahie par la boue et les dépôts de carburant.',
    'Adaptation jouable inspirée de la carte Airstrip (Predator: Hunting Grounds).'] },
  phg_headquarters_compound: { tag: 'HEADQUARTERS · QG FORTIFIÉ · ADAPTATION', lines: [
    'Tours radar, bunkers de béton et héliport : le périmètre militaire est verrouillé sous la brume.',
    'Adaptation jouable inspirée de Headquarters (Predator: Hunting Grounds).'] },
  phg_derailed_trainyard: { tag: 'DERAILED · CONVOI DÉRAILLÉ · ADAPTATION', lines: [
    'Les wagons blindés éventrés barrent la gorge. Quelque chose de fou rôde entre les rails tordus.',
    'Adaptation jouable inspirée de Derailed (PHG) avec le duel crossover contre le Mad Predator (Capcom 1994).'] },
  alpha_centauri_3_colony: { tag: 'ALPHA CENTAURI 3 · AVP 1993 · ADAPTATION', lines: [
    'Dômes coloniaux éventrés sous un ciel violet : le dernier chasseur du clan s’avance vers la Reine.',
    'Hommage jouable à Alien vs Predator: The Last of His Clan (Game Boy, 1993).'] },
  wakanda_crossover_hunt: { tag: 'WAKANDA · CROSSOVER MARVEL · ADAPTATION', lines: [
    'Les pylônes de vibranium bourdonnent sous le crépuscule : une traque crossover face aux gardiens d’élite.',
    'Adaptation jouable librement inspirée du terrain crossover documenté dans Yautja_Base.'] },
  human_sphere_rage_war: { tag: 'SPHÈRE HUMAINE · RAGE WAR · ADAPTATION', lines: [
    'Les sas orbitaux de la Sphère Humaine cèdent sous l’assaut conjoint des synthétiques et du Roi Hybride.',
    'Adaptation jouable inspirée de la trilogie Rage War (Titan Books).'] },
  new_way_city_1930: { tag: 'NEW WAY CITY · 1930 · CONCRETE JUNGLE · ADAPTATION', lines: [
    'La pluie ruisselle sur les docks de 1930 où Scarface fut condamné à l’exil. Un colosse cybernétique attend au bout du quai.',
    'Adaptation jouable inspirée de Predator: Concrete Jungle (2005).'] },
  cod_ghosts_mayan_ruins: { tag: 'RUINES MAYAS · CROSSOVER · ADAPTATION', lines: [
    'Sous la canopée mexicaine, la pyramide à degrés dissimule une traque mortelle entre pierre moussue et laser tribal.',
    'Adaptation jouable librement inspirée de la carte Ruins documentée dans Yautja_Base.'] },
  midnight_colony_world: { tag: 'MIDNIGHT · FOREVER MIDNIGHT · ADAPTATION', lines: [
    'La nuit perpétuelle enveloppe les crêtes d’obsidienne de Midnight. Seuls les spectres thermiques trahissent la proie.',
    'Adaptation jouable inspirée du roman Predator: Forever Midnight.'] },
  felicity_mining_outpost: { tag: 'FELICITY · FLESH AND BLOOD · ADAPTATION', lines: [
    'Les tours de forage rouillées de Felicity grondent encore au-dessus des galeries où la ruche s’est réveillée.',
    'Adaptation jouable inspirée du roman Predator: Flesh and Blood.'] },
  stealthy_stronghold_island: { tag: 'STEALTHY STRONGHOLD · CROSSOVER · ADAPTATION', lines: [
    'L’enceinte murée de la jungle dissimule la nacelle Yautja écrasée. Chaque mirador domine un secteur de chasse.',
    'Adaptation jouable librement inspirée du lieu Stealthy Stronghold documenté dans Yautja_Base.'] },
  marvel_invasion_citadel: { tag: 'CITADELLE D’INVASION · PREDATOR KING · ADAPTATION', lines: [
    'Les pylônes souverains pulsent sous l’assaut orbital : le Predator King attend sur son esplanade de vibranium.',
    'Adaptation jouable inspirée du crossover d’invasion Marvel documenté dans Yautja_Base.'] },
  avp_jaguar_colony_decks: { tag: 'CAMP GOLGOTHA · SOUS-PONTS · JAGUAR 1994 · ADAPTATION', lines: [
    'Les alarmes émeraude balaient les sas de sécurité des ponts inférieurs : la Reine a scellé le réacteur.',
    'Hommage jouable aux niveaux souterrains d’Alien vs Predator (Atari Jaguar, 1994).'] },
  last_hunt_frozen_citadel: { tag: 'THE LAST HUNT · RÉSERVE GLACÉE · ADAPTATION', lines: [
    'Sous le blizzard saphir, les caissons de stase cramoisis marquent le bastion du Super Predator.',
    'Adaptation jouable inspirée de Marvel Predator: The Last Hunt (cycle Theta).'] },
  capcom_san_drad_city: { tag: 'SAN DRAD · CAPCOM ARCADE 1994 · ADAPTATION', lines: [
    'Les artères néon de San Drad cèdent sous la marée xénomorphe ; Razor Claws rôde derrière les barricades.',
    'Hommage jouable aux rues urbaines d’Alien vs. Predator (Capcom Arcade, 1994).'] },
  lava_planet_caldera: { tag: 'LAVA PLANET · CALDEIRA VOLCANIQUE · ADAPTATION', lines: [
    'Les failles de magma éclairent les monolithes d’obsidienne où seuls les chasseurs cuirassés résistent.',
    'Adaptation jouable inspirée du chasseur Lava Planet (Kenner / NECA).'] },
  capcom_air_base_hangar: { tag: 'BASE AÉRIENNE · HANGAR · CAPCOM ARCADE 1994 · ADAPTATION', lines: [
    'Les portes de hangar se verrouillent sur le tarmac en alerte ; Chrysalis charge entre les carcasses de transports.',
    'Hommage jouable au hangar d’Alien vs. Predator (Capcom Arcade, 1994).'] },
  hish_prime_hunting_rift: { tag: 'HISH-QU-TEN · FAILLE DE CHASSE · ADAPTATION', lines: [
    'Sous un ciel crépusculaire cramoisi, les obélisques Hish-Qu-Ten délimitent l’enclos des proies hybrides.',
    'Adaptation jouable inspirée du cycle littéraire Hish-Qu-Ten documenté dans Yautja_Base.'] },
  borgia_tower_penthouse: { tag: 'TOUR BORGIA · NEONOPOLIS · CONCRETE JUNGLE · ADAPTATION', lines: [
    'Au sommet de la tour Borgia, les serveurs de MOTHER alimentent l’armure hybride de Hunter Borgia.',
    'Adaptation jouable inspirée de Predator: Concrete Jungle (2005).'] },
  capcom_power_plant: { tag: 'CENTRALE ÉNERGÉTIQUE · CAPCOM ARCADE 1994 · ADAPTATION', lines: [
    'Les bobines de la centrale de San Drad crépitent au milieu des cocons de l’Arachnoid.',
    'Hommage jouable au réacteur d’Alien vs. Predator (Capcom Arcade, 1994).'] },
  lv742_vydrach_wastes: { tag: 'LV-742 · TERRES VY’DRACH · EXTINCTION · ADAPTATION', lines: [
    'Sur les crêtes arides de LV-742, les meutes Vy’drach disputent le territoire au clan Yautja.',
    'Adaptation jouable inspirée d’Aliens versus Predator: Extinction (2003).'] },
  widow_clan_dreadnought: { tag: 'WIDOW CLAN · CUIRASSÉ AMIRAL · RAGE WAR · ADAPTATION', lines: [
    'Les coursives cramoisies du cuirassé du Widow Clan résonnent sous l’abordage de la Rage.',
    'Adaptation jouable inspirée de la trilogie The Rage War documentée dans Yautja_Base.'] },
  lv1201_primal_ruins: { tag: 'LV-1201 · RUINES DES PILOTES & ZETA HIVE · AVP2 PRIMAL HUNT · ADAPTATION', lines: [
    'Au cœur de la jungle de LV-1201, les ruines des Pilotes abritent la chambre de stase et les couvées de la Zeta Hive.',
    'Adaptation jouable inspirée d’Aliens versus Predator 2: Primal Hunt (2002) documenté dans Yautja_Base.'] },
  new_way_south_point_docks: { tag: 'SOUTH POINT DOCKS & CHURCH OF THE DEAD · CONCRETE JUNGLE · ADAPTATION', lines: [
    'Sous la pluie acide de New Way City, les entrepôts portuaires Borgia et la cathédrale en ruines servent de zone de purge.',
    'Adaptation jouable inspirée de Predator: Concrete Jungle (2005) documenté dans Yautja_Base.'] },
  avp_snes_waterfall_hive: { tag: 'WATERFALL HIVE & ORION SPACEPORT · AVP SNES 1993 · ADAPTATION', lines: [
    'Les chutes souterraines d’Orion Spaceport abritent une ruche résineuse gardée par le Crocodile Xenomorph.',
    'Hommage jouable inspiré d’Alien vs. Predator (SNES, 1993) documenté dans Yautja_Base.'] },
  evolution_berserker_arena: { tag: 'ARÈNE BERSERKER · SUPER PREDATOR CLAN · AVP EVOLUTION · ADAPTATION', lines: [
    'Dans l’enceinte rituelle des Super Predators, le River Ghost rôde entre les monolithes d’obsidienne.',
    'Adaptation jouable inspirée d’AVP: Evolution (2013) et Predators (2010) documentés dans Yautja_Base.'] },
  gunnison_hospital_cemetery: { tag: 'CIMETIÈRE & HÔPITAL DE GUNNISON · AVP:R PSP · ADAPTATION', lines: [
    'Entre les pins noyés d’orage et le cimetière de Gunnison, Specimen 6 conduit l’assaut vers l’hôpital.',
    'Adaptation jouable inspirée d’AVP: Requiem (PSP 2007) et AVP (2010) documentés dans Yautja_Base.'] },
  badlands_kalisk_gorge: { tag: 'GORGE DE KALISK · GENNA · PREDATOR: BADLANDS 2025 · ADAPTATION', lines: [
    'Dans les ravins brûlants de Genna, la piste du skiff de Dek mène jusqu’au repaire du prédateur apex Kalisk.',
    'Adaptation jouable inspirée de Predator: Badlands (2025) documenté dans Yautja_Base.'] },
  ascension_ship: { tag: 'LA LAME PATIENTE · CRÉATION', lines: [
    'Le vaisseau de l’Elite Kaedh dérive entre deux mondes. Saar attend vos ordres en silence.',
    'Le pont est interdit aux Unblooded. Le rite, lui, vous attend au bout des huit chasses.'] }
});

export const LOADING_TIPS = Object.freeze([
  '[Q] verrouille une cible, puis la suivante.',
  '[ESPACE] déclenche le Musou quand la jauge est pleine.',
  '[E] exécute un ennemi chancelant et prend son trophée.',
  '[F] active le camouflage ; [⇧ + F] prépare une parade de lames.',
  '[V] fait défiler les modes de vision du bio-masque.',
  '[ALT] esquive ; [⇧ + ESPACE] bondit.',
  '[MAJ] maintenu tire au canon plasma d’épaule, si votre rang le permet.',
  '[TAB] ou [R] ouvre la roue d’armes, et ralentit le temps.',
  '[Z] utilise le Medicomp quand vos PV baissent.',
  '[²] ouvre la carte de commandement sur les fronts.',
  '[O] passe en mode photo ; le temps s’arrête.',
  '[F1] affiche tout le dossier des commandes.',
  'Un chef abattu fait fuir sa harde, mais une bête qui fuit reste dans le monde.',
  'Les renforts ennemis sont finis : chaque mort compte, de part et d’autre.'
]);

export function loadingCard(levelId, { shipHub = false, seed = Date.now() } = {}) {
  const lore = LOADING_LORE[shipHub ? 'ascension_ship' : levelId] ?? null;
  const tip = LOADING_TIPS[Math.abs(Math.floor(seed)) % LOADING_TIPS.length];
  return { lore, tip };
}
