/* Human support by location and era (author decision, 23 Nov 2026). USCM support (M577 APC,
 * UD-4L Cheyenne) exists only where the Alien setting fields Colonial Marines. Elsewhere the
 * air slot takes a contemporary equivalent, or stays empty when the period offers none.
 * The Yautja orbital strike is not human support and is not governed here.
 * Budgets are gameplay choices, not measurements of any real or film aircraft. */
export const AIR_SUPPORT_PROFILES = Object.freeze({
  cheyenne: Object.freeze({ id: 'cheyenne', label: 'CHEYENNE', fullName: 'Cheyenne UD-4L', faction: 'uscm', source: 'Aliens (1986)', model: 'dropship',
    maxHp: 1800, ammunition: Object.freeze({ sorties: 2, rockets: 12, napalm: 6 }), perSortie: Object.freeze({ rockets: 6, napalm: 4 }), speed: 65,
    announce: 'CHEYENNE UD-4L EN APPROCHE — SIX ROQUETTES ENGAGÉES.' }),
  // Predator (1987): the team is inserted by UH-1 Huey. An armed gunship run is a gameplay adaptation.
  huey: Object.freeze({ id: 'huey', label: 'HUEY', fullName: 'UH-1 Huey', faction: 'us_army_1987', source: 'Predator (1987), adapted as a rocket gunship', model: 'huey',
    maxHp: 1100, ammunition: Object.freeze({ sorties: 2, rockets: 8, napalm: 0 }), perSortie: Object.freeze({ rockets: 4, napalm: 0 }), speed: 42,
    announce: 'HUEY UH-1 EN APPROCHE — QUATRE ROQUETTES ENGAGÉES.' }),
  // AVP: Requiem (2007) and The Predator (2018): US Army helicopters; their armed run is a gameplay adaptation.
  blackhawk: Object.freeze({ id: 'blackhawk', label: 'BLACK HAWK', fullName: 'UH-60 Black Hawk', faction: 'us_army_modern', source: 'US Army helicopter, adapted for AVP: Requiem (2007) and The Predator (2018)', model: 'blackhawk',
    maxHp: 1300, ammunition: Object.freeze({ sorties: 2, rockets: 10, napalm: 0 }), perSortie: Object.freeze({ rockets: 5, napalm: 0 }), speed: 48,
    announce: 'BLACK HAWK UH-60 EN APPROCHE — CINQ ROQUETTES ENGAGÉES.' })
});

const USCM = Object.freeze({ ground: 'apc', air: 'cheyenne', reason: 'Colonial Marines present in the setting' });
const NONE = reason => Object.freeze({ ground: null, air: null, reason });
const ERA_SUPPORT = Object.freeze({
  xenomorph_prime: USCM, romulus_station: USCM, charon_rogue_base: USCM, hadleys_hope_colony: USCM,
  val_verde_jungle: Object.freeze({ ground: null, air: 'huey', reason: '1987: Central American operation, UH-1 insertion' }),
  gunnison_forest: Object.freeze({ ground: null, air: 'blackhawk', reason: '2007: Colorado National Guard and US Army' }),
  stargazer_facility: Object.freeze({ ground: null, air: 'blackhawk', reason: '2018: Project Stargazer military' }),
  la_rooftops: NONE('1997: LAPD and a federal team; no armed aircraft'),
  prey_comanche_territory: NONE('1719: no period equivalent'),
  game_preserve_planet: NONE('alien preserve: no human command'),
  antarctic_pyramid: NONE('2004: civilian Weyland expedition'),
  killer_of_killers_arena: NONE('Yautja arena: no human command'),
  lv223_engineer_structures: NONE('2093: civilian Prometheus expedition'),
  fiorina_161_foundry: NONE('2179: prison colony, no Colonial Marines'),
  nostromo_refinery: NONE('2122: commercial towing crew of seven'),
  usm_auriga_labs: NONE('2381: United Systems Military, not USCM; no support vehicle'),
  sevastopol_station: NONE('2137: Seegson trading station, no military'),
  gateway_station_labs: NONE('2179: Weyland-Yutani station; company security, not USCM'),
  paradise_covenant: NONE('2104: colony ship crew, no military command'),
  gunnison_town: Object.freeze({ ground: null, air: 'blackhawk', reason: '2007: Colorado National Guard and US Army' }),
  prodigy_city_maginot: NONE('2120: Prodigy corporate city; no USCM'),
  yautja_clan_ship: NONE('Yautja clan ship: no human command'),
  lv426_derelict: NONE('2122: commercial Nostromo survey party; no military command'),
  yautja_prime_arena: NONE('Yautja homeworld arena: no human command'),
  ryushi_desert_outpost: NONE('civilian Chigusa ranching outpost on Ryushi; no USCM command'),
  bg386_freya_prospect: NONE('Weyland-Yutani BG-386 excavation; company security synthetics, no USCM air wing'),
  bouvetoya_whaling_station: NONE('2004: civilian Weyland expedition at Razorback Point; no military air wing'),
  la_slaughterhouse_subway: NONE('1997: enclosed slaughterhouse and subway tunnels; no air support'),
  genna_badlands: NONE('extra-solar deathworld Genna; no human command'),
  kok_viking_fjord: NONE('841 Scandinavia: historical era, no modern support'),
  kok_feudal_japan: NONE('1609 feudal Japan: historical era, no modern support'),
  new_way_city_neonopolis: NONE('2030 Borgia corporate metropolis; private security, no USCM'),
  kok_pacific_airfield: NONE('1942 Pacific airfield: historical era, no modern helicopter or USCM support'),
  lord_sarcophagus_temple: NONE('Weyland-Yutani BG-386 subterranean tomb; enclosed, no air support'),
  gunnison_sewers_treatment: NONE('2007 Gunnison subterranean sewer tunnels; enclosed, no air support'),
  caparis_vii_outpost: NONE('Caparis VII mining frontier: remote colonial extraction site; no standing USCM air wing'),
  camp_golgotha_jaguar: NONE('Camp Golgotha orbital installation (AvP Jaguar 1994): interior military decks; no air support'),
  new_shanghai_snes: NONE('New Shanghai 2422 (AvP SNES 1993): occupied megacity; no USCM air wing'),
  prosperity_wells_ryushi: NONE('Prosperity Wells on Ryushi (AVP Omnibus): frontier ranching settlement; no military air wing'),
  lv363_rift_jungle: NONE('LV-363 jungle ruins (AVP: Rift War): uncharted exoplanet; no human military command'),
  phg_overgrowth_jungle: NONE('Overgrowth (PHG): covert jungle operation; no heavy military air wing'),
  phg_backwater_swamp: NONE('Backwater (PHG): covert nocturnal marshland; no military air wing'),
  phg_excavation_mines: NONE('Excavation (PHG): remote quarry dig site; no standing air support'),
  bloodshed_arena_underground: NONE('Bloodshed clandestine underground pit: enclosed subterranean arena; no air support'),
  phg_airstrip_jungle: NONE('Airstrip (PHG): covert cartel jungle strip; no standing military air wing'),
  phg_headquarters_compound: NONE('Headquarters (PHG): contested fortified base; no heavy military air wing'),
  phg_derailed_trainyard: NONE('Derailed (PHG): steep jungle ravine derailment; no air support'),
  alpha_centauri_3_colony: NONE('Alpha Centauri 3 (AvP Game Boy 1993): isolated frontier colony; no USCM air wing'),
  wakanda_crossover_hunt: NONE('Wakanda crossover hunting grounds (Marvel): sovereign defensive shield; no USCM support'),
  human_sphere_rage_war: NONE('Human Sphere orbital station (Rage War): enclosed deep-space dock; no planetary air support'),
  new_way_city_1930: NONE('New Way City 1930 (Concrete Jungle): Prohibition-era docks; no futuristic military support'),
  cod_ghosts_mayan_ruins: NONE('Mayan Ruins crossover (Ghosts): dense jungle temple; no USCM support'),
  midnight_colony_world: NONE('Midnight (Forever Midnight): isolated nocturnal colony; no USCM air wing'),
  felicity_mining_outpost: NONE('Felicity (Flesh and Blood): frontier mining outpost; no USCM air wing'),
  stealthy_stronghold_island: NONE('Stealthy Stronghold crossover: walled island hunting enclosure; no USCM support'),
  marvel_invasion_citadel: NONE('Invasion Citadel crossover: sovereign orbital drop zone; no USCM air wing'),
  avp_jaguar_colony_decks: NONE('Camp Golgotha lower decks (Atari Jaguar 1994): sealed interior station decks; no air support'),
  last_hunt_frozen_citadel: NONE('Frozen Preserve Citadel (The Last Hunt): hostile off-world preserve; no USCM support'),
  capcom_san_drad_city: NONE('San Drad (AvP Capcom Arcade 1994): infested urban quarantine zone; no standard USCM air wing'),
  lava_planet_caldera: NONE('Lava Planet Caldera (Kenner/NECA): extreme volcanic ash atmosphere; no planetary air wing'),
  capcom_air_base_hangar: NONE('Air Base Hangar (AvP Capcom Arcade 1994): grounded quarantine tarmac; no external air wing'),
  hish_prime_hunting_rift: NONE('Hish-Qu-Ten Hunting Rift (Forever Midnight): isolated clan hunting rift; no USCM support'),
  borgia_tower_penthouse: NONE('Borgia Tower Penthouse (Concrete Jungle 2005): corporate rooftop fortress; no USCM support'),
  capcom_power_plant: NONE('San Drad Power Plant (AvP Capcom Arcade 1994): enclosed turbine facility; no air support'),
  lv742_vydrach_wastes: NONE('LV-742 Vy’drach Wastes (AvP Extinction 2003): disputed clan hunting canyons; no USCM wing'),
  widow_clan_dreadnought: NONE('Widow Clan Dreadnought (The Rage War): deep-space Yautja flagship interior; no atmospheric air wing'),
  lv1201_primal_ruins: NONE('LV-1201 Primal Ruins (AvP 2 2001): hostile exoplanet jungle temple; no USCM air wing'),
  new_way_south_point_docks: NONE('New Way City South Point Docks (Concrete Jungle 2005): corporate waterfront under Borgia control; no USCM'),
  avp_snes_waterfall_hive: NONE('Waterfall Hive (AvP SNES 1993): subterranean waterfall cavern infested by Xenomorphs; no air support'),
  evolution_berserker_arena: NONE('Super Predator Arena (AvP Evolution): off-world clan proving ground; no human command'),
  gunnison_hospital_cemetery: Object.freeze({ ground: null, air: 'blackhawk', reason: '2007 Gunnison Hospital and Cemetery (AVP: Requiem): Colorado National Guard and US Army' }),
  badlands_kalisk_gorge: NONE('Kalisk Gorge on Genna (Predator: Badlands 2025): apex deathworld canyon; no human command')
});

/** { ground, air } for a location: 'apc' or null, and an air profile or null. Unknown places get none. */
export function eraSupportFor(levelId) {
  const entry = ERA_SUPPORT[levelId] ?? NONE('unknown location');
  return Object.freeze({ ground: entry.ground, air: entry.air ? AIR_SUPPORT_PROFILES[entry.air] : null, reason: entry.reason });
}
export const ERA_SUPPORT_LEVELS = Object.freeze(Object.keys(ERA_SUPPORT));
