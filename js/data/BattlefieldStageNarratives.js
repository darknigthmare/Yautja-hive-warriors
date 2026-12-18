/* Canonical Musou / Dynasty Warriors stage narratives per map and biome.
 * Assigns each connected sector a distinct narrative identity, sub-biome
 * ground palette, and environmental storytelling landmark theme so zones read
 * as continuous geographic stages rather than repeated generic rooms.
 * Note: geographic stages are gameplay adaptations inspired by franchise works,
 * never measured 1:1 reconstructions. */

const TERRAIN_PROFILES = Object.freeze({
  coastal_beach: Object.freeze({ groundTint: [1.18, 1.08, 0.84], trailTint: [1.12, 1.03, 0.82], edgeFade: 0.85, coastal: true }),
  jungle_trail: Object.freeze({ groundTint: [0.88, 0.94, 0.78], trailTint: [0.96, 0.9, 0.76], edgeFade: 0.84 }),
  canopy_wreck: Object.freeze({ groundTint: [0.84, 0.92, 0.74], trailTint: [0.94, 0.88, 0.72], edgeFade: 0.84 }),
  guerrilla_camp: Object.freeze({ groundTint: [0.98, 0.9, 0.74], trailTint: [1.02, 0.93, 0.78], edgeFade: 0.85 }),
  overgrown_ruins: Object.freeze({ groundTint: [0.86, 0.9, 0.82], trailTint: [0.92, 0.9, 0.82], edgeFade: 0.84 }),
  river_crossing: Object.freeze({ groundTint: [0.76, 0.88, 0.92], trailTint: [0.84, 0.89, 0.88], edgeFade: 0.84, waterBed: true }),
  trap_clearing: Object.freeze({ groundTint: [0.82, 0.88, 0.72], trailTint: [0.92, 0.85, 0.7], edgeFade: 0.84 }),
  duel_crater: Object.freeze({ groundTint: [0.9, 0.86, 0.78], trailTint: [0.94, 0.89, 0.8], edgeFade: 0.84 }),
  pine_clearing: Object.freeze({ groundTint: [0.82, 0.9, 0.8], trailTint: [0.92, 0.87, 0.76], edgeFade: 0.84 }),
  crash_site: Object.freeze({ groundTint: [0.84, 0.82, 0.76], trailTint: [0.9, 0.86, 0.78], edgeFade: 0.84 }),
  swamp_bog: Object.freeze({ groundTint: [0.74, 0.84, 0.72], trailTint: [0.84, 0.86, 0.74], edgeFade: 0.84, waterBed: true }),
  plains_meadow: Object.freeze({ groundTint: [1.06, 1.0, 0.78], trailTint: [1.08, 0.98, 0.78], edgeFade: 0.85 }),
  burnt_camp: Object.freeze({ groundTint: [0.76, 0.72, 0.68], trailTint: [0.84, 0.78, 0.72], edgeFade: 0.84 }),
  desert_dune: Object.freeze({ groundTint: [1.1, 0.98, 0.8], trailTint: [1.05, 0.94, 0.78], edgeFade: 0.86 }),
  canyon_pass: Object.freeze({ groundTint: [0.98, 0.86, 0.72], trailTint: [1.02, 0.9, 0.76], edgeFade: 0.86 }),
  snow_ridge: Object.freeze({ groundTint: [1.08, 1.12, 1.18], trailTint: [0.96, 1.02, 1.08], edgeFade: 0.86 }),
  obsidian_sanctum: Object.freeze({ groundTint: [0.84, 0.88, 0.92], trailTint: [0.9, 0.92, 0.96], edgeFade: 0.85 }),
  volcanic_caldera: Object.freeze({ groundTint: [0.88, 0.72, 0.64], trailTint: [0.94, 0.76, 0.66], edgeFade: 0.84 }),
  hive_chamber: Object.freeze({ groundTint: [0.82, 0.78, 0.88], trailTint: [0.86, 0.82, 0.92], edgeFade: 0.84 }),
  urban_avenue: Object.freeze({ groundTint: [0.86, 0.88, 0.92], trailTint: [0.92, 0.92, 0.94], edgeFade: 0.85 }),
  rooftop_helipad: Object.freeze({ groundTint: [0.88, 0.9, 0.92], trailTint: [0.94, 0.94, 0.95], edgeFade: 0.85 }),
  colony_deck: Object.freeze({ groundTint: [0.88, 0.91, 0.9], trailTint: [0.94, 0.95, 0.93], edgeFade: 0.85 })
});

const MAP_STAGE_NARRATIVES = Object.freeze({
  val_verde_jungle: Object.freeze([
    { name: 'Plage côtière de Val Verde', terrainKind: 'coastal_beach', landmarkTheme: 'coastal_landing', coastalInsertion: true },
    { name: 'Clairière de l’hélico d’Hopper', terrainKind: 'canopy_wreck', landmarkTheme: 'hopper_huey_canopy' },
    { name: 'Camp des guérilleros & Relais', terrainKind: 'guerrilla_camp', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Ruines enfouies de la vallée', terrainKind: 'overgrown_ruins', landmarkTheme: 'jungle_ruins' },
    { name: 'Gué & Cascade de la rivière', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Clairière des pièges de Dutch', terrainKind: 'trap_clearing', landmarkTheme: 'dutch_traps' },
    { name: 'Cratère du duel final', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  gunnison_forest: Object.freeze([
    { name: 'Clairière du crash du Scout Ship', terrainKind: 'crash_site', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Sentier des sapins & Épave', terrainKind: 'pine_clearing', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Relais de la centrale forestière', terrainKind: 'pine_clearing', landmarkTheme: 'field_relay' },
    { name: 'Rivière & Pont de Gunnison', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Lisière & Cimetière de Gunnison', terrainKind: 'pine_clearing', landmarkTheme: 'timber_camp' },
    { name: 'Antre forestier de la Predalien', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' }
  ]),
  prey_comanche_territory: Object.freeze([
    { name: 'Plaine du campement Comanche', terrainKind: 'plains_meadow', landmarkTheme: 'comanche_camp' },
    { name: 'Sentier des trembles & Gué', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Clairière de chasse & Relais', terrainKind: 'plains_meadow', landmarkTheme: 'comanche_camp' },
    { name: 'Tourbière brumeuse de la forêt', terrainKind: 'swamp_bog', landmarkTheme: 'dutch_traps' },
    { name: 'Camp des trappeurs incendié', terrainKind: 'burnt_camp', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Crête rocheuse des bisons', terrainKind: 'canyon_pass', landmarkTheme: 'natural_cairn' },
    { name: 'Sous-bois de la traque', terrainKind: 'pine_clearing', landmarkTheme: 'dutch_traps' },
    { name: 'Clairière de l’embuscade du Feral', terrainKind: 'duel_crater', landmarkTheme: 'predator_totems' }
  ]),
  game_preserve_planet: Object.freeze([
    { name: 'Clairière de largage en chute libre', terrainKind: 'jungle_trail', landmarkTheme: 'natural_cairn' },
    { name: 'Piste des Hell-Hounds & Cages', terrainKind: 'canopy_wreck', landmarkTheme: 'predator_totems' },
    { name: 'Relais de la falaise alien', terrainKind: 'overgrown_ruins', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Ravin de la cascade étrangère', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Savane des hautes herbes', terrainKind: 'plains_meadow', landmarkTheme: 'natural_cairn' },
    { name: 'Refuge de la foreuse de Noland', terrainKind: 'crash_site', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Colline des trophées', terrainKind: 'trap_clearing', landmarkTheme: 'predator_totems' },
    { name: 'Camp aux totems Super Predators', terrainKind: 'duel_crater', landmarkTheme: 'predator_totems' }
  ]),
  phg_overgrowth_jungle: Object.freeze([
    { name: 'Lisière côtière de la jungle', terrainKind: 'coastal_beach', landmarkTheme: 'coastal_landing', coastalInsertion: true },
    { name: 'Épave d’hélicoptère envahie', terrainKind: 'canopy_wreck', landmarkTheme: 'hopper_huey_canopy' },
    { name: 'Camp de mercenaires & Relais', terrainKind: 'guerrilla_camp', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Temple enfoui des lianes', terrainKind: 'overgrown_ruins', landmarkTheme: 'jungle_ruins' },
    { name: 'Rivière basse & Barrage', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Sentier des pièges de canopée', terrainKind: 'trap_clearing', landmarkTheme: 'dutch_traps' },
    { name: 'Sanctuaire de l’extraction', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  phg_backwater_swamp: Object.freeze([
    { name: 'Berge du bayou', terrainKind: 'swamp_bog', landmarkTheme: 'river_cascade' },
    { name: 'Quai englouti & Épave', terrainKind: 'canopy_wreck', landmarkTheme: 'hopper_huey_canopy' },
    { name: 'Relais sur pilotis', terrainKind: 'guerrilla_camp', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Marécage des racines', terrainKind: 'swamp_bog', landmarkTheme: 'dutch_traps' },
    { name: 'Îlot du prédateur', terrainKind: 'duel_crater', landmarkTheme: 'predator_totems' }
  ]),
  stealthy_stronghold_island: Object.freeze([
    { name: 'Plage d’accostage de l’île', terrainKind: 'coastal_beach', landmarkTheme: 'coastal_landing', coastalInsertion: true },
    { name: 'Piste côtière & Épave', terrainKind: 'canopy_wreck', landmarkTheme: 'hopper_huey_canopy' },
    { name: 'Relais de la forteresse', terrainKind: 'guerrilla_camp', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Ruines de la muraille', terrainKind: 'overgrown_ruins', landmarkTheme: 'jungle_ruins' },
    { name: 'Cœur du bastion de la jungle', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  kok_viking_fjord: Object.freeze([
    { name: 'Rivage glacé du fjord', terrainKind: 'coastal_beach', landmarkTheme: 'coastal_landing', coastalInsertion: true },
    { name: 'Sentier des pins & Drakkar', terrainKind: 'snow_ridge', landmarkTheme: 'timber_camp' },
    { name: 'Halle du clan & Relais', terrainKind: 'pine_clearing', landmarkTheme: 'comanche_camp' },
    { name: 'Passe rocheuse du glacier', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Promontoire du duel viking', terrainKind: 'duel_crater', landmarkTheme: 'predator_totems' }
  ]),
  kok_pacific_airfield: Object.freeze([
    { name: 'Plage de débarquement du Pacifique', terrainKind: 'coastal_beach', landmarkTheme: 'coastal_landing', coastalInsertion: true },
    { name: 'Piste de jungle & Carlingue écrasée', terrainKind: 'canopy_wreck', landmarkTheme: 'hopper_huey_canopy' },
    { name: 'Tour radio & Bunker', terrainKind: 'guerrilla_camp', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Tranchées de la palmeraie', terrainKind: 'trap_clearing', landmarkTheme: 'dutch_traps' },
    { name: 'Clairière de la piste finale', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  antarctic_pyramid: Object.freeze([
    { name: 'Parvis glaciaire de l’île Bouvet', terrainKind: 'snow_ridge', landmarkTheme: 'temple_ruins' },
    { name: 'Galerie des statues Yautja', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Chambre des glyphes coulissants', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Dédale sacrificiel', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Vestibule des Plasma Casters', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Chambre glacée de la Reine', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' }
  ]),
  ryushi_desert_outpost: Object.freeze([
    { name: 'Passe sablonneuse de Ryushi', terrainKind: 'desert_dune', landmarkTheme: 'desert_outpost' },
    { name: 'Convoi brisé de Chigusa', terrainKind: 'canyon_pass', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Relais de Prosperity Wells', terrainKind: 'desert_dune', landmarkTheme: 'desert_outpost' },
    { name: 'Canyon des rhynth', terrainKind: 'canyon_pass', landmarkTheme: 'natural_cairn' },
    { name: 'Gorge des chasseurs sang-neuf', terrainKind: 'canyon_pass', landmarkTheme: 'predator_totems' },
    { name: 'Enclos fortifié de l’avant-poste', terrainKind: 'desert_dune', landmarkTheme: 'desert_outpost' },
    { name: 'Cratère du duel de Dachande', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  hadleys_hope_colony: Object.freeze([
    { name: 'Rampe d’accès d’Hadley’s Hope', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Corridor de la colonie & Barricades', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Centre des opérations & Relais', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Laboratoire médical', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Processeur atmosphérique', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Sous-niveaux infestés de résine', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Nid du réacteur principal', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' }
  ]),
  la_rooftops: Object.freeze([
    { name: 'Héliport d’Eastern Columbia', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Terrasse des néons & Climatiseurs', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Relais de la tour radio', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Passerelle des gratte-ciels', terrainKind: 'urban_avenue', landmarkTheme: 'urban_roof' },
    { name: 'Flèche du duel du City Hunter', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' }
  ]),
  xenomorph_prime: Object.freeze([
    { name: 'Brèche extérieure de la ruche', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Couvoir des éclaireurs', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Nœud synaptique de résine', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Galerie des cocons', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Fosse acide des prétoriens', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Bastion de la garde royale', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Alvéole profonde de la reine', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Trône de la Matriarche', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' }
  ]),
  lava_planet_caldera: Object.freeze([
    { name: 'Corniche basaltique de la caldeira', terrainKind: 'volcanic_caldera', landmarkTheme: 'natural_cairn' },
    { name: 'Gué de cendres & Épave', terrainKind: 'volcanic_caldera', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Autel de forge & Relais', terrainKind: 'volcanic_caldera', landmarkTheme: 'temple_ruins' },
    { name: 'Faille magmatique', terrainKind: 'volcanic_caldera', landmarkTheme: 'predator_totems' },
    { name: 'Terrasse d’obsidienne', terrainKind: 'volcanic_caldera', landmarkTheme: 'temple_ruins' },
    { name: 'Rempart du volcan', terrainKind: 'volcanic_caldera', landmarkTheme: 'predator_totems' },
    { name: 'Cratère du duel ardent', terrainKind: 'volcanic_caldera', landmarkTheme: 'predator_sanctum' }
  ]),
  lv1201_primal_ruins: Object.freeze([
    { name: 'Clairière du Pod 5 (LV-1201)', terrainKind: 'jungle_trail', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Ruines des Pilotes envahies', terrainKind: 'overgrown_ruins', landmarkTheme: 'jungle_ruins' },
    { name: 'Relais de la chambre d’artefacts', terrainKind: 'overgrown_ruins', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Passe de Korari & Gué acide', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Chambre de stase profanée', terrainKind: 'canopy_wreck', landmarkTheme: 'dutch_traps' },
    { name: 'Puits des œufs de la Zeta Hive', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Cœur de la Zeta Hive (Duel Grid)', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' }
  ]),
  new_way_south_point_docks: Object.freeze([
    { name: 'Quais de South Point', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Dépôt Borgia & Conteneurs', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Relais d’Uptown South', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Ruines de New Way', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Parvis de la Church of the Dead', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Nef effondrée — Duel Stone Heart', terrainKind: 'duel_crater', landmarkTheme: 'urban_street' }
  ]),
  avp_snes_waterfall_hive: Object.freeze([
    { name: 'Égouts d’accès SNES 93', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Caverne des cascades de résine', terrainKind: 'river_crossing', landmarkTheme: 'hive_breach' },
    { name: 'Relais du spatioport d’Orion', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Crête montagneuse infestée', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Couvoir du bestiaire hybride', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Bassin du Crocodile Alien', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' }
  ]),
  evolution_berserker_arena: Object.freeze([
    { name: 'Parvis du Temple Berserker', terrainKind: 'volcanic_caldera', landmarkTheme: 'temple_ruins' },
    { name: 'Hangars du vaisseau Super Predator', terrainKind: 'obsidian_sanctum', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Autel des trophées & Relais', terrainKind: 'obsidian_sanctum', landmarkTheme: 'predator_totems' },
    { name: 'Infirmerie de capture', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Galerie des épreuves du clan', terrainKind: 'volcanic_caldera', landmarkTheme: 'predator_totems' },
    { name: 'Arène Berserker (Embuscade River Ghost)', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  gunnison_hospital_cemetery: Object.freeze([
    { name: 'Lisière du crash de Gunnison', terrainKind: 'crash_site', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Sentier des sapins sous l’orage', terrainKind: 'pine_clearing', landmarkTheme: 'timber_camp' },
    { name: 'Cimetière brumeux & Relais', terrainKind: 'pine_clearing', landmarkTheme: 'field_relay' },
    { name: 'Rivière haute vers la ville', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Parvis de l’hôpital (Specimen 6)', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' }
  ]),
  badlands_kalisk_gorge: Object.freeze([
    { name: 'Piste d’atterrissage du Skiff', terrainKind: 'desert_dune', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Canyon rouge de Genna', terrainKind: 'canyon_pass', landmarkTheme: 'natural_cairn' },
    { name: 'Avant-poste du clan de Dek & Relais', terrainKind: 'desert_dune', landmarkTheme: 'desert_outpost' },
    { name: 'Crête des totems de Njohrr', terrainKind: 'canyon_pass', landmarkTheme: 'predator_totems' },
    { name: 'Ravin calciné des épreuves', terrainKind: 'volcanic_caldera', landmarkTheme: 'natural_cairn' },
    { name: 'Passe des ossements arides', terrainKind: 'canyon_pass', landmarkTheme: 'predator_totems' },
    { name: 'Gorge du Kalisk Apex', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ])
});

const BIOME_FALLBACK_STAGES = Object.freeze({
  jungle: Object.freeze([
    { name: 'Lisière d’insertion', terrainKind: 'jungle_trail', landmarkTheme: 'natural_cairn' },
    { name: 'Clairière de l’épave en canopée', terrainKind: 'canopy_wreck', landmarkTheme: 'hopper_huey_canopy' },
    { name: 'Camp de terrain & Relais radio', terrainKind: 'guerrilla_camp', landmarkTheme: 'guerrilla_outpost' },
    { name: 'Ruines envahies par la jungle', terrainKind: 'overgrown_ruins', landmarkTheme: 'jungle_ruins' },
    { name: 'Gué de la rivière haute', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Clairière des pièges', terrainKind: 'trap_clearing', landmarkTheme: 'dutch_traps' },
    { name: 'Gorge des totems', terrainKind: 'canopy_wreck', landmarkTheme: 'predator_totems' },
    { name: 'Autel caché de la vallée', terrainKind: 'overgrown_ruins', landmarkTheme: 'jungle_ruins' },
    { name: 'Sanctuaire du prédateur', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  forest: Object.freeze([
    { name: 'Clairière d’insertion', terrainKind: 'pine_clearing', landmarkTheme: 'natural_cairn' },
    { name: 'Sentier boisé & Épave', terrainKind: 'crash_site', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Relais de surveillance', terrainKind: 'pine_clearing', landmarkTheme: 'field_relay' },
    { name: 'Gué de la vallée', terrainKind: 'river_crossing', landmarkTheme: 'river_cascade' },
    { name: 'Crête du campement', terrainKind: 'pine_clearing', landmarkTheme: 'timber_camp' },
    { name: 'Clairière des embuscades', terrainKind: 'trap_clearing', landmarkTheme: 'dutch_traps' },
    { name: 'Vallon escarpé', terrainKind: 'canyon_pass', landmarkTheme: 'natural_cairn' },
    { name: 'Brèche des anciens', terrainKind: 'overgrown_ruins', landmarkTheme: 'predator_totems' },
    { name: 'Cœur de la vallée', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  desert: Object.freeze([
    { name: 'Passe d’insertion', terrainKind: 'desert_dune', landmarkTheme: 'desert_outpost' },
    { name: 'Avant-poste ocre', terrainKind: 'canyon_pass', landmarkTheme: 'crashed_scout_ship' },
    { name: 'Relais des dunes', terrainKind: 'desert_dune', landmarkTheme: 'desert_outpost' },
    { name: 'Gorge de grès', terrainKind: 'canyon_pass', landmarkTheme: 'natural_cairn' },
    { name: 'Crête érodée', terrainKind: 'canyon_pass', landmarkTheme: 'predator_totems' },
    { name: 'Plateau du commandant', terrainKind: 'desert_dune', landmarkTheme: 'desert_outpost' },
    { name: 'Cuvette aride', terrainKind: 'canyon_pass', landmarkTheme: 'natural_cairn' },
    { name: 'Passe rocheuse', terrainKind: 'canyon_pass', landmarkTheme: 'desert_outpost' },
    { name: 'Cratère du duel', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  hive: Object.freeze([
    { name: 'Brèche extérieure', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Couvoir avancé', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Nœud synaptique', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Fonderie de résine', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Galerie chitineuse', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Garde royale', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Alvéole profonde', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Cœur bio-mécanique', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' },
    { name: 'Chambre de la matriarche', terrainKind: 'hive_chamber', landmarkTheme: 'hive_breach' }
  ]),
  temple: Object.freeze([
    { name: 'Cour des chasseurs', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Porte des gardiens', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Autel des glyphes', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Galerie des épreuves', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Terrasse monolithique', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Bastion rituel', terrainKind: 'obsidian_sanctum', landmarkTheme: 'predator_totems' },
    { name: 'Parvis sacré', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Voûte gravée', terrainKind: 'obsidian_sanctum', landmarkTheme: 'temple_ruins' },
    { name: 'Sanctuaire de la reine', terrainKind: 'duel_crater', landmarkTheme: 'predator_sanctum' }
  ]),
  rooftop: Object.freeze([
    { name: 'Héliport d’insertion', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Terrasse de sécurité', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Relais des toits', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Cour industrielle', terrainKind: 'urban_avenue', landmarkTheme: 'urban_roof' },
    { name: 'Passerelle haute', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Poste de commandement', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Corniche nord', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Tour d’observation', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' },
    { name: 'Toit du dernier combat', terrainKind: 'rooftop_helipad', landmarkTheme: 'urban_roof' }
  ]),
  city: Object.freeze([
    { name: 'Carrefour d’insertion', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Avenue barricadée', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Relais urbain', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Place du secteur', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Boulevard effondré', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Poste fortifié', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Esplanade néon', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Parvis central', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' },
    { name: 'Bastion du sommet', terrainKind: 'urban_avenue', landmarkTheme: 'urban_street' }
  ]),
  station: Object.freeze([
    { name: 'Sas d’insertion', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Hangar de sécurité', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Relais d’alimentation', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Ateliers de maintenance', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Coursive blindée', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Pont de commandement', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Baie de confinement', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Nœud réacteur', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' },
    { name: 'Laboratoire central', terrainKind: 'colony_deck', landmarkTheme: 'colony_ops' }
  ])
});

export function getTerrainProfile(terrainKind) {
  return TERRAIN_PROFILES[terrainKind] ?? TERRAIN_PROFILES.jungle_trail;
}

/**
 * Resolves the narrative stage metadata (name, sub-biome ground tint, hero
 * landmark theme, coastal shoreline flag) for sector `index` of `sectorCount`.
 */
export function resolveSectorNarrative(level = {}, type = 'forest', index = 0, sectorCount = 6) {
  const mapStages = level?.id ? MAP_STAGE_NARRATIVES[level.id] : null;
  const fallbackStages = BIOME_FALLBACK_STAGES[type] ?? BIOME_FALLBACK_STAGES.forest;
  const list = mapStages ?? fallbackStages;

  let entry;
  if (index === sectorCount - 1 && list.length > 0) {
    entry = list[list.length - 1];
  } else if (index < list.length) {
    entry = list[index];
  } else {
    entry = fallbackStages[index % fallbackStages.length];
  }

  let terrainKind = entry.terrainKind;
  if (level?.weather === 'snow' && terrainKind !== 'coastal_beach') terrainKind = 'snow_ridge';
  else if ((level?.weather === 'ash' || /lava|caldera|hish_prime/i.test(level?.id ?? '')) && !entry.coastalInsertion) {
    terrainKind = 'volcanic_caldera';
  }

  const profile = getTerrainProfile(terrainKind);
  return Object.freeze({
    name: entry.name,
    terrainKind,
    landmarkTheme: entry.landmarkTheme,
    coastalInsertion: Boolean(entry.coastalInsertion && index === 0),
    waterBed: Boolean(profile.waterBed),
    groundTint: profile.groundTint,
    trailTint: profile.trailTint,
    edgeFade: profile.edgeFade
  });
}

export { MAP_STAGE_NARRATIVES, BIOME_FALLBACK_STAGES, TERRAIN_PROFILES };
