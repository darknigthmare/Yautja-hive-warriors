/* Encounter identities and allowed attacks, not a claim of scanned/1:1 assets.
 * Named individuals never enter the ordinary reinforcement pool. HP, dimensions
 * and phases below are gameplay choices in game units. */
const LABELS = Object.freeze({ xenomorph_queen: 'Reine xénomorphe', praetorian: 'Prétorien', predalien: 'Predalien', predalien_queen: 'Predalien de Gunnison',
  imperial_queen: 'Reine impériale', empress_matriarch: 'Impératrice matriarche', the_offspring: 'Offspring', predalien_abomination: 'Abomination prédalienne',
  predalien_matriarch_titan: 'Titan prédalien', rogue_king_prime: 'Roi de Charon', fiorina_runner: 'Runner de Fiorina', nostromo_drone: 'Xénomorphe du Nostromo', paradise_neomorph: 'Néomorphe de Paradise', hold_predalien: 'Predalien de la cale', awakened_engineer: 'Ingénieur éveillé', trilobite_prime: 'Trilobite',
  berserker_super_predator: 'Berserker', ultimate_upgrade_predator: 'Upgrade Predator', feral_predator_boss: 'Feral', apex_gladiator_predator: 'Gladiateur de l’arène',
  jungle_hunter_boss: 'Jungle Hunter', city_hunter_boss: 'City Hunter',
  grendel_king_boss: 'Roi Grendel', kalisk_apex_boss: 'Kalisk de Genna', mad_predator_boss: 'Mad Predator (Capcom 94)', hybrid_king_boss: 'Roi Hybride (Deadliest)', stone_heart_boss: 'Stone Heart (Concrete Jungle)', predator_king_boss: 'Predator King (Crossover)', super_last_hunt_boss: 'Super Predator (The Last Hunt)', razor_claws_boss: 'Razor Claws (Capcom 94)', chrysalis_boss: 'Chrysalis (Capcom 94)', hunter_borgia_boss: 'Hunter Borgia (Concrete Jungle)', arachnoid_boss: 'Arachnoid (Capcom 94)', vydrach_boss: 'Vy’drach Alpha (Extinction)',
  grid_alpha_xenomorph: 'Grid — Alpha Balafré (AVP 2004)', specimen_six_alpha: 'Specimen 6 — Alpha BG-386 (AVP 2010)', river_ghost_stalker: 'River Ghost — Traqueur (Predators 2010)', snes_crocodile_xenomorph: 'Crocodile Alien — Bestiaire (SNES 93)',
  vara_kesh_reaper: 'Faucheur de Vara-Kesh', eshra_hydra: 'Hydre d’Eshra', kharuun_sand_maw: 'Gueule des sables', terek_va_hive_mind: 'Esprit de ruche des profondeurs',
  nereth_jaw: 'Mâchoire de Nereth', oshara_swimmer: 'Nageur d’Oshara', rukh_tal_spur: 'Éperon de Rukh Tal', dharos_watcher: 'Guetteur de Dharos' });
const define = (id, species, source, hp, height, attacks, levels = [], extra = {}) => Object.freeze({
  label: LABELS[id],
  id, species, source, hp, height, attacks: Object.freeze(attacks), levels: Object.freeze(levels),
  unique: true, ordinarySpawn: false, assetFidelity: 'interpreted-game-model', ...extra
});
export const BOSS_REGISTRY = Object.freeze({
  // 7 500 PV (author, 23 Nov 2026): at 3 000 the queen fell in 14.5 s, against 37-50 s for the other APEX finals.
  xenomorph_queen: define('xenomorph_queen', 'xenomorph', 'Aliens (1986) / Alien vs. Predator (2004)', 7500, 6.2, ['tail', 'spit', 'melee'], ['antarctic_pyramid', 'hadleys_hope_colony', 'usm_auriga_labs', 'ryushi_desert_outpost', 'bouvetoya_whaling_station', 'caparis_vii_outpost', 'camp_golgotha_jaguar', 'prosperity_wells_ryushi', 'alpha_centauri_3_colony', 'avp_jaguar_colony_decks'], { importedModel: 'boss_xenomorph_queen' }),
  praetorian: define('praetorian', 'xenomorph', 'Praetorian game caste; encounter adaptation', 3000, 5.2, ['tail', 'spit', 'melee'], ['gateway_station_labs', 'lord_sarcophagus_temple']),
  predalien: define('predalien', 'xenomorph', 'Alien vs. Predator game hybrid', 3000, 5.4, ['tail', 'spit', 'leap', 'melee']),
  predalien_queen: define('predalien_queen', 'xenomorph', 'AVP: Requiem (2007), gameplay adaptation of the Predalien; queen title is not a film caste', 5000, 5.8, ['tail', 'embryos', 'melee'], ['gunnison_forest', 'gunnison_town', 'gunnison_sewers_treatment', 'felicity_mining_outpost']),
  imperial_queen: define('imperial_queen', 'xenomorph', 'AVP: Extinction game encounter adaptation', 8000, 8.2, ['tail', 'spit', 'slam', 'melee'], ['yautja_prime_arena']),
  empress_matriarch: define('empress_matriarch', 'xenomorph', 'AVP game/comic encounter adaptation; flight is a project mechanic', 6000, 7.5, ['tail', 'spit', 'gale', 'melee'], ['xenomorph_prime', 'lv363_rift_jungle']),
  the_offspring: define('the_offspring', 'hybrid', 'Alien: Romulus (2024)', 4500, 6.0, ['shriek', 'melee'], ['romulus_station']),
  predalien_abomination: define('predalien_abomination', 'xenomorph', 'AVP: Requiem-inspired project encounter', 6500, 6.2, ['tail', 'embryos', 'leap', 'melee'], ['bg386_freya_prospect', 'new_shanghai_snes']),
  predalien_matriarch_titan: define('predalien_matriarch_titan', 'xenomorph', 'Original project titan inspired by AVP game roles', 10000, 8.0, ['tail', 'embryos', 'slam', 'melee'], [], { original: true }),
  rogue_king_prime: define('rogue_king_prime', 'xenomorph', 'Aliens: Rogue (1993), game adaptation of the King', 9500, 7.5, ['slam', 'charge', 'melee'], ['charon_rogue_base']),
  fiorina_runner: define('fiorina_runner', 'xenomorph', 'Alien 3 (1992), the Runner of Fiorina 161; boss scale and hit-and-run rhythm are gameplay adaptations', 7800, 4.4, ['leap', 'melee'], ['fiorina_161_foundry'], { adaptedFrom: 'runner creature model', importedModel: 'fiorina_runner' }),
  nostromo_drone: define('nostromo_drone', 'xenomorph', 'Alien (1979), the creature aboard the Nostromo; boss scale and vent-ambush rhythm are gameplay adaptations', 6800, 4.8, ['melee'], ['nostromo_refinery', 'sevastopol_station', 'prodigy_city_maginot', 'lv426_derelict'], { adaptedFrom: 'warrior creature model' }),
  paradise_neomorph: define('paradise_neomorph', 'neomorph', 'Alien: Covenant (2017), a neomorph of Planet 4; enlarged boss scale and spore clouds are gameplay adaptations', 7200, 4.6, ['leap', 'melee'], ['paradise_covenant'], { adaptedFrom: 'neomorph creature model', importedModel: 'boss_paradise_neomorph' }),
  hold_predalien: define('hold_predalien', 'xenomorph', 'Hive Warriors creation: a predalien born in an infested Yautja clan ship, after the AVP hybrid; its deck-splitting lanes are a gameplay creation', 8200, 5.3, ['leap', 'melee'], ['yautja_clan_ship'], { creation: true, adaptedFrom: 'predalien creature model' }),
  awakened_engineer: define('awakened_engineer', 'engineer', 'Prometheus (2012), original shield/vortex encounter mechanics', 8500, 5.8, ['vortex', 'slam', 'melee'], ['lv223_engineer_structures'], { adaptedArsenal: ['phase-shield', 'gravity-vortex'] }),
  trilobite_prime: define('trilobite_prime', 'organism', 'Prometheus (2012), enlarged project encounter', 7000, 4.7, ['constrict', 'leap', 'melee'], ['genna_badlands']),
  berserker_super_predator: define('berserker_super_predator', 'yautja', 'Predators (2010), Berserker / Mr. Black', 8800, 5.2, ['plasma', 'charge', 'melee'], ['game_preserve_planet', 'kok_viking_fjord', 'phg_excavation_mines', 'midnight_colony_world', 'lava_planet_caldera']),
  ultimate_upgrade_predator: define('ultimate_upgrade_predator', 'yautja', 'The Predator (2018), Upgrade Predator', 9200, 6.2, ['charge', 'slam', 'melee'], ['stargazer_facility', 'new_way_city_neonopolis', 'phg_headquarters_compound']),
  feral_predator_boss: define('feral_predator_boss', 'yautja', 'Prey (2022), Feral', 8600, 4.6, ['bolt', 'leap', 'melee'], ['prey_comanche_territory'], { shield: true, maskGuidedBolts: true }),
  apex_gladiator_predator: define('apex_gladiator_predator', 'yautja', 'Predator: Killer of Killers (2025), project gladiator encounter', 9000, 5.8, ['charge', 'leap', 'melee'], ['killer_of_killers_arena', 'kok_pacific_airfield', 'wakanda_crossover_hunt']),
  jungle_hunter_boss: define('jungle_hunter_boss', 'yautja', 'Predator (1987), Jungle Hunter', 7500, 4.6, ['plasma', 'leap', 'melee'], ['val_verde_jungle', 'kok_feudal_japan', 'phg_overgrowth_jungle', 'phg_airstrip_jungle', 'cod_ghosts_mayan_ruins', 'stealthy_stronghold_island'], { hunterProfile: 'jungle_hunter' }),
  city_hunter_boss: define('city_hunter_boss', 'yautja', 'Predator 2 (1990), City Hunter', 7600, 4.6, ['plasma', 'disc', 'melee'], ['la_rooftops', 'la_slaughterhouse_subway', 'phg_backwater_swamp'], { hunterProfile: 'city_hunter' }),
  grendel_king_boss: define('grendel_king_boss', 'yautja', 'Predator: Killer of Killers (2025), Grendel King warlord; arena stats and shockwave slam are gameplay adaptations', 9600, 6.0, ['charge', 'slam', 'leap', 'melee'], ['killer_of_killers_arena', 'kok_viking_fjord', 'bloodshed_arena_underground']),
  kalisk_apex_boss: define('kalisk_apex_boss', 'organism', 'Predator: Badlands (2025), Kalisk apex predator of Genna; scale and regenerative pounce are gameplay adaptations', 8400, 5.4, ['constrict', 'charge', 'leap', 'melee'], ['genna_badlands', 'badlands_kalisk_gorge']),
  mad_predator_boss: define('mad_predator_boss', 'yautja', 'Alien vs. Predator (Capcom Arcade 1994), Mad Predator berserk encounter; twin-flurry rush is a gameplay adaptation', 8600, 5.4, ['charge', 'leap', 'melee'], ['phg_derailed_trainyard', 'bloodshed_arena_underground']),
  hybrid_king_boss: define('hybrid_king_boss', 'hybrid', 'AVP: Deadliest of the Species (Dark Horse), Hybrid King sovereign encounter; acid charge shockwave is a gameplay adaptation', 9400, 6.4, ['charge', 'spit', 'slam', 'melee'], ['human_sphere_rage_war', 'alpha_centauri_3_colony', 'hish_prime_hunting_rift', 'widow_clan_dreadnought']),
  stone_heart_boss: define('stone_heart_boss', 'yautja', 'Predator: Concrete Jungle (2005), Stone Heart cyber-augmented Yautja juggernaut; cyber shockwave slam is a gameplay adaptation', 9600, 5.8, ['charge', 'slam', 'plasma', 'melee'], ['new_way_city_1930', 'new_way_city_neonopolis', 'new_way_south_point_docks']),
  predator_king_boss: define('predator_king_boss', 'yautja', 'Marvel Crossover Invasion, Predator King sovereign warlord; vibranium plasma cleave shockwave is a gameplay adaptation', 9800, 6.2, ['charge', 'slam', 'plasma', 'melee'], ['marvel_invasion_citadel', 'wakanda_crossover_hunt']),
  super_last_hunt_boss: define('super_last_hunt_boss', 'yautja', 'Marvel Predator: The Last Hunt, Super Predator apex nemesis; crimson overload charge is a gameplay adaptation', 9700, 6.0, ['charge', 'slam', 'plasma', 'melee'], ['last_hunt_frozen_citadel', 'game_preserve_planet']),
  razor_claws_boss: define('razor_claws_boss', 'xenomorph', 'Alien vs. Predator (Capcom Arcade 1994), Razor Claws boss; scythe rending charge is a gameplay adaptation', 8900, 5.4, ['charge', 'slam', 'leap', 'melee'], ['capcom_san_drad_city', 'new_shanghai_snes']),
  chrysalis_boss: define('chrysalis_boss', 'xenomorph', 'Alien vs. Predator (Capcom Arcade 1994), Chrysalis armored-shell boss; seismic shell-roll charge is a gameplay adaptation', 9300, 5.8, ['charge', 'slam', 'melee'], ['capcom_air_base_hangar', 'capcom_san_drad_city']),
  hunter_borgia_boss: define('hunter_borgia_boss', 'hybrid', 'Predator: Concrete Jungle (2005), Hunter Borgia Yautja-DNA hybrid antagonist; cyber-plasma overload charge is a gameplay adaptation', 9900, 6.0, ['charge', 'slam', 'plasma', 'melee'], ['borgia_tower_penthouse', 'new_way_city_neonopolis']),
  arachnoid_boss: define('arachnoid_boss', 'xenomorph', 'Alien vs. Predator (Capcom Arcade 1994), Arachnoid agile spider-caste boss; acid web pounce shockwave is a gameplay adaptation', 8700, 5.2, ['charge', 'leap', 'spit', 'melee'], ['capcom_power_plant', 'capcom_san_drad_city']),
  vydrach_boss: define('vydrach_boss', 'organism', 'AvP: Extinction (2003), LV-742 native Vy’drach apex predator; rift trampling charge is a gameplay adaptation', 9100, 5.6, ['charge', 'slam', 'melee'], ['lv742_vydrach_wastes', 'genna_badlands']),
  grid_alpha_xenomorph: define('grid_alpha_xenomorph', 'xenomorph', 'Alien vs. Predator (2004) / Yautja_Base yautja-film-avp04-grid, net-scarred Xenomorph Alpha; pounce shockwave is a gameplay adaptation', 8200, 4.9, ['charge', 'leap', 'tail', 'melee'], ['lv1201_primal_ruins', 'antarctic_pyramid']),
  specimen_six_alpha: define('specimen_six_alpha', 'xenomorph', 'Aliens vs. Predator (2010) / Yautja_Base yautja-game-2010-character-specimen-6, Specimen 6 Alpha; acid ambush wave is a gameplay adaptation', 8600, 5.1, ['charge', 'leap', 'spit', 'melee'], ['gunnison_hospital_cemetery', 'bg386_freya_prospect']),
  river_ghost_stalker: define('river_ghost_stalker', 'organism', 'Predators (2010) / Yautja_Base yautja-film-predators10-river-ghost, optical-shimmer Game Preserve stalker; lunge shockwave is a gameplay adaptation', 8000, 4.7, ['charge', 'leap', 'melee'], ['evolution_berserker_arena', 'game_preserve_planet']),
  snes_crocodile_xenomorph: define('snes_crocodile_xenomorph', 'xenomorph', 'Alien vs. Predator (SNES 1993) / Yautja_Base yautja-game-bestiarum-avp-snes-crocodile-alien, Crocodile Alien bio-hybrid; jaw surge wave is a gameplay adaptation', 8800, 5.0, ['charge', 'slam', 'spit', 'melee'], ['avp_snes_waterfall_hive', 'new_shanghai_snes']),
  // Great prey of the Ascension mode (HW-DEC-106): Bible V6 fauna where it exists, otherwise creations.
  vara_kesh_reaper: define('vara_kesh_reaper', 'fauna', 'Bible V6 FAU-21 (Yautja : La Longue Chasse)', 2500, 3.4, ['leap', 'melee'], [], { ascension: true, faunaLook: { color: 0x3a4a20, size: 2.8, body: 'prey-reaper' } }),
  eshra_hydra: define('eshra_hydra', 'fauna', 'Création Hive Warriors (Eshra)', 3000, 3.6, ['melee'], [], { ascension: true, creation: true, faunaLook: { color: 0x2e3326, size: 3, body: 'prey-hydra' } }),
  kharuun_sand_maw: define('kharuun_sand_maw', 'fauna', 'Création Hive Warriors (Kharuun)', 3400, 3.8, ['charge', 'melee'], [], { ascension: true, creation: true, faunaLook: { color: 0x6b5236, size: 3.2, body: 'prey-sand-maw' } }),
  terek_va_hive_mind: define('terek_va_hive_mind', 'fauna', 'Création Hive Warriors (Terek-Va)', 3800, 4, ['melee'], [], { ascension: true, creation: true, faunaLook: { color: 0x4b1f2a, size: 3.3, body: 'prey-hive-mind' } }),
  nereth_jaw: define('nereth_jaw', 'fauna', 'Bible V6 FAU-22 (Yautja : La Longue Chasse)', 4200, 3.8, ['charge', 'melee'], [], { ascension: true, faunaLook: { color: 0xc2ccd4, size: 3.1, body: 'prey-ice-jaw' } }),
  oshara_swimmer: define('oshara_swimmer', 'fauna', 'Bible V6 FAU-23 (Yautja : La Longue Chasse)', 4800, 3.6, ['leap', 'melee'], [], { ascension: true, faunaLook: { color: 0x5e2a20, size: 3.1, body: 'prey-swimmer' } }),
  rukh_tal_spur: define('rukh_tal_spur', 'fauna', 'Bible V6 FAU-24 (Yautja : La Longue Chasse)', 5400, 4, ['charge', 'melee'], [], { ascension: true, faunaLook: { color: 0x241f1d, size: 3.4, body: 'prey-spur' } }),
  dharos_watcher: define('dharos_watcher', 'fauna', 'Bible V6 FAU-26 (Yautja : La Longue Chasse)', 6000, 4.2, ['leap', 'melee'], [], { ascension: true, faunaLook: { color: 0x3a3833, size: 3.5, body: 'prey-watcher' } })
});

export function getBossDefinition(id) {
  const key = id === 'queen' ? 'xenomorph_queen' : id;
  if (!Object.hasOwn(BOSS_REGISTRY, key)) throw new RangeError(`Unknown boss identity: ${String(id)}`);
  return BOSS_REGISTRY[key];
}

export function bossAllowedInLevel(id, levelId, { mode = 'reconstruction' } = {}) {
  const boss = getBossDefinition(id);
  // Great prey exist only in the Ascension mode, and nothing else enters it as a boss.
  if (boss.ascension || mode === 'ascension') return boss.ascension === true && mode === 'ascension';
  return mode === 'crossover' || mode === 'adaptation' || mode === 'adapted' || boss.levels.includes(levelId);
}

export function bossCanAttack(id, attack) { return getBossDefinition(id).attacks.includes(attack); }
