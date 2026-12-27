/* Content inherited from v67, selected by work/era instead of placing every
 * Alien/USCM/Engineer interaction in every historical Predator location.
 * These sets preserve implementations, not a certificate of screen accuracy. */
import { buildReferenceContacts, buildReferenceInterest } from '../graphics/ReferenceWorldContacts.js';
import { decorReady } from '../graphics/DecorKit.js';
import { frameBlocks } from '../graphics/FramedBlocks.js';
import { batchReferenceLandmarks, instanceIdenticalDetails } from '../graphics/ReferenceLandmarkBatching.js';
import { ASCENSION_TERRAINS } from './AscensionWorlds.js';

const PROFILE_DEFINITIONS = {
  gunnison_forest: ['buildCrashedScoutShipProps', 'buildGunnisonForestExpansionProps'],
  xenomorph_prime: ['buildHiveWorldExpansionProps', 'buildBiomechanicalWallResin', 'buildEggNurseries', 'buildChrysalisCocoons', 'buildQueenOvipositor', 'buildResinWebbings', 'buildAcidTrenches', 'buildPressurizedAcidGeysers'],
  // Bouvetøya update (23 Nov 2026, AVP 2004): Yautja weapon shrine, sacrificial chamber eggs, the chained queen's ovipositor and her cryo tanks.
  antarctic_pyramid: ['buildModularPyramidWalls', 'buildPyramidSacrificialProps', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildSubterraneanVents', 'buildShrineOfTheAncients', 'buildEggNurseries', 'buildQueenOvipositor', 'buildLiquidNitrogenTanks'],
  la_rooftops: ['buildLARooftopExpansionProps', 'buildIndustrialCatwalks', 'buildElectricalTransformers'],
  val_verde_jungle: ['buildValVerdeProps', 'buildValVerdeMasterExpansionProps'],
  romulus_station: ['buildRomulusCryoProps', 'buildRomulusStationExpansionProps', 'buildIndustrialCatwalks', 'buildElectricalTransformers', 'buildHydraulicBlastDoors', 'buildCryoMedBays', 'buildCargoCrane', 'buildDecompressionAirlock', 'buildSteamConduits', 'buildCryoSpecimenTubes', 'buildSpecimenStasisTanks', 'buildPlasmaRechargeTerminals', 'buildDecontaminationAirlock', 'buildSubterraneanVents'],
  charon_rogue_base: ['buildCharonGeneticsLabProps', 'buildCharonBaseExpansionProps', 'buildIndustrialCatwalks', 'buildElectricalTransformers', 'buildUSCMSupplyCaches', 'buildHydraulicBlastDoors', 'buildCryoMedBays', 'buildCargoCrane', 'buildSteamConduits', 'buildCryoSpecimenTubes', 'buildPowerLoader', 'buildDrivableAPC', 'buildReactorMeltdownConsole', 'buildElectricFloorGrids', 'buildMountedSmartgun', 'buildFuelLines', 'buildCargoCraneConsole', 'buildCryoStasisSector', 'buildHydraulicCargoLift', 'buildSpecimenStasisTanks', 'buildExplosiveBarrels', 'buildPlasmaRechargeTerminals', 'buildFixedSentryEmplacements', 'buildAmmoniaCoolantPipes', 'buildCollapsibleFloorGrates', 'buildTacticalCoverObstacles'],
  game_preserve_planet: ['buildGamePreserveProps', 'buildGamePreserveExpansionProps'],
  stargazer_facility: ['buildStargazerLabProps', 'buildStargazerFacilityExpansionProps'],
  prey_comanche_territory: ['buildPreyComancheProps', 'buildPreyTerritoryExpansionProps'],
  killer_of_killers_arena: ['buildKillerOfKillersProps', 'buildKillerOfKillersExpansionProps'],
  // The stasis crypt is left out: its proximity trigger spawns a boss, which would replace the hunt's final boss.
  lv223_engineer_structures: ['buildEngineerCityRuins', 'buildEngineerUrnClusters'],
  // Aliens (1986): colony catwalks and blast doors, the processor's steam, USCM supply caches, the hive's resin and eggs.
  hadleys_hope_colony: ['buildColonyProps', 'buildFallenMarines', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildSteamConduits', 'buildElectricalTransformers', 'buildUSCMSupplyCaches', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // Alien 3 (1992): foundry catwalks, cryo-exhaust cooling tower, lead-mould doors, furnace steam and the flammable fuel lines of the tunnels.
  fiorina_161_foundry: ['buildFiorinaMoltenLeadFoundry', 'buildCoolingTowerCryoVent', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildSteamConduits', 'buildFuelLines'],
  // Alien (1979): narrow catwalks, the engine room steam, bulkhead doors and the ship's power plant.
  nostromo_refinery: ['buildIndustrialCatwalks', 'buildSteamConduits', 'buildHydraulicBlastDoors', 'buildElectricalTransformers'],
  // Alien Resurrection (1997): laboratory tanks, decontamination airlocks, bulkheads and the hive's resin and eggs.
  usm_auriga_labs: ['buildAurigaFloodedBasin', 'buildCryoMedBays', 'buildDecontaminationAirlock', 'buildHydraulicBlastDoors', 'buildIndustrialCatwalks', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // Alien: Isolation (2014): station catwalks, bulkheads, steam, power junctions and the hive's resin.
  sevastopol_station: ['buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildSteamConduits', 'buildElectricalTransformers', 'buildBiomechanicalWallResin'],
  // Aliens (1986) location, created scenario: specimen tanks (finite facehuggers), lab tanks, airlocks and bulkheads.
  gateway_station_labs: ['buildSpecimenStasisTanks', 'buildCryoMedBays', 'buildDecontaminationAirlock', 'buildHydraulicBlastDoors', 'buildIndustrialCatwalks'],
  // Alien: Covenant (2017): the Engineer necropolis, David's pathogen urns, rain and the ion storm.
  paradise_covenant: ['buildEngineerCityRuins', 'buildEngineerUrnClusters', 'buildFloodedPuddles', 'buildLightningRods'],
  // AVP: Requiem (2007): wet streets, power transformers, explosive barrels and the hive's resin in the sewers.
  gunnison_town: ['buildFloodedPuddles', 'buildElectricalTransformers', 'buildExplosiveBarrels', 'buildBiomechanicalWallResin'],
  // Alien: Earth (2025): crash debris floors, specimen containment (finite facehuggers), power and bulkheads.
  prodigy_city_maginot: ['buildSpecimenStasisTanks', 'buildCollapsibleFloorGrates', 'buildElectricalTransformers', 'buildHydraulicBlastDoors', 'buildFloodedPuddles'],
  // Creation: Yautja clan ship with its weapon shrine, plasma recharge terminals, energised deck grids, bulkheads, the hive's resin and eggs.
  yautja_clan_ship: ['buildShrineOfTheAncients', 'buildPlasmaRechargeTerminals', 'buildElectricFloorGrids', 'buildHydraulicBlastDoors', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // Alien (1979): Space Jockey telescope dais, 0.45g low-gravity blue-laser egg hold, resin and vents.
  lv426_derelict: ['buildSpaceJockeyDais', 'buildDerelictChamber', 'buildBiomechanicalWallResin', 'buildEggNurseries', 'buildSubterraneanVents'],
  // Expanded-universe Yautja Prime trial coliseum: weapon shrine, modular ritual slabs, stone walkways, plasma terminals and captive eggs.
  yautja_prime_arena: ['buildShrineOfTheAncients', 'buildModularPyramidWalls', 'buildIndustrialCatwalks', 'buildPlasmaRechargeTerminals', 'buildEggNurseries'],
  // Dark Horse AVP (1989): Ryushi desert ranching outpost transformers, fuel/barrels, cover barricades and hive breach.
  ryushi_desert_outpost: ['buildElectricalTransformers', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // AVP (2010): BG-386 Weyland-Yutani excavation above the ancient pyramid: modular slabs, specimen tanks, catwalks, blast doors and power grid.
  bg386_freya_prospect: ['buildModularPyramidWalls', 'buildSpecimenStasisTanks', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildElectricalTransformers'],
  // AVP (2004): Razorback Point surface whaling station above the thermal laser ice-bore shaft.
  bouvetoya_whaling_station: ['buildBouvetoyaWhalingProps', 'buildIndustrialCatwalks', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Predator 2 (1990): OWLF cryogenic meatpacking slaughterhouse and LA Metro subway car.
  la_slaughterhouse_subway: ['buildLASlaughterhouseSubwayProps', 'buildLiquidNitrogenTanks', 'buildIndustrialCatwalks', 'buildSteamConduits', 'buildElectricalTransformers'],
  // Predator: Badlands (2025): Genna deathworld razor-flora spires and Yautja skiff crash site.
  genna_badlands: ['buildGennaBadlandsProps', 'buildAcidTrenches', 'buildPressurizedAcidGeysers', 'buildTacticalCoverObstacles'],
  // Predator: Killer of Killers (2025): 841 Scandinavian fjord, beached Drakkar shield-wall and runestones.
  kok_viking_fjord: ['buildKokVikingFjordProps', 'buildTacticalCoverObstacles'],
  // Predator: Killer of Killers (2025): 1609 feudal Japan castle grounds, vermilion Torii and stone lanterns.
  kok_feudal_japan: ['buildKokFeudalJapanProps', 'buildFloodedPuddles', 'buildTacticalCoverObstacles'],
  // Predator: Concrete Jungle (2005): Borgia Industries New Way City / Neonopolis cyber-cathedral spires.
  new_way_city_neonopolis: ['buildNewWayCityNeonopolisProps', 'buildIndustrialCatwalks', 'buildElectricFloorGrids', 'buildElectricalTransformers', 'buildPlasmaRechargeTerminals'],
  // Predator: Killer of Killers (2025): 1942 Pacific coral island dispersal strip, Quonset hut & downed Warhawk.
  kok_pacific_airfield: ['buildKokPacificAirfieldProps', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Aliens vs. Predator (2010): BG-386 subterranean Sarcophagus of Lord tomb vault & Weyland dig bridge.
  lord_sarcophagus_temple: ['buildLordSarcophagusVaultProps', 'buildShrineOfTheAncients', 'buildModularPyramidWalls', 'buildIndustrialCatwalks', 'buildPlasmaRechargeTerminals'],
  // AVP: Requiem (2007): Gunnison flooded concrete storm sewers, sluice gates & Wolf's blue solvent canisters.
  gunnison_sewers_treatment: ['buildGunnisonSewersSluiceProps', 'buildFloodedPuddles', 'buildSteamConduits', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // Dark Horse Three World War: Caparis VII colonial ore-mining gantries & fortified USCM perimeter.
  caparis_vii_outpost: ['buildCaparisMiningGantryProps', 'buildFallenMarines', 'buildIndustrialCatwalks', 'buildUSCMSupplyCaches', 'buildElectricalTransformers', 'buildTacticalCoverObstacles'],
  // Atari Jaguar (1994): Camp Golgotha military orbital station bulkheads, security lift & hive breach.
  camp_golgotha_jaguar: ['buildCampGolgothaProps', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildElectricalTransformers', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // SNES (1993): New Shanghai 2422 neon megacity avenues, corporate towers & Predalien nest.
  new_shanghai_snes: ['buildNewShanghaiProps', 'buildIndustrialCatwalks', 'buildElectricFloorGrids', 'buildElectricalTransformers', 'buildExplosiveBarrels'],
  // Dark Horse AVP Omnibus: Prosperity Wells frontier drilling derrick & fortified Chigusa corral.
  prosperity_wells_ryushi: ['buildProsperityWellsProps', 'buildElectricalTransformers', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles', 'buildBiomechanicalWallResin'],
  // AVP: Rift War: LV-363 jungle hunting monoliths, rift cairns & Empress resin hive.
  lv363_rift_jungle: ['buildLV363RiftProps', 'buildShrineOfTheAncients', 'buildBiomechanicalWallResin', 'buildEggNurseries', 'buildAcidTrenches'],
  // Predator: Hunting Grounds — Overgrowth jungle ruins, radio mast & guerrilla caches.
  phg_overgrowth_jungle: ['buildPhgOvergrowthProps', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Predator: Hunting Grounds — Backwater nocturnal marsh stilts, distillery & flooded puddles.
  phg_backwater_swamp: ['buildPhgBackwaterProps', 'buildFloodedPuddles', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Predator: Hunting Grounds — Excavation stepped quarry crusher, ore hoppers & catwalks.
  phg_excavation_mines: ['buildPhgExcavationProps', 'buildIndustrialCatwalks', 'buildElectricalTransformers', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Marvel Bloodshed — Clandestine underground fighting pit, iron cage posts & warlord braziers.
  bloodshed_arena_underground: ['buildBloodshedArenaProps', 'buildShrineOfTheAncients', 'buildElectricFloorGrids', 'buildTacticalCoverObstacles'],
  // Predator: Hunting Grounds — Airstrip runway control tower, corrugated hangar & fuel drums.
  phg_airstrip_jungle: ['buildPhgAirstripProps', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Predator: Hunting Grounds — Headquarters fortified radar bunker, catwalks & transformers.
  phg_headquarters_compound: ['buildPhgHeadquartersProps', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildElectricalTransformers', 'buildTacticalCoverObstacles'],
  // Predator: Hunting Grounds — Derailed crashed freight wagon, signal gantry & explosive fuel drums.
  phg_derailed_trainyard: ['buildPhgDerailedProps', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Game Boy (1993) — Alpha Centauri 3 colonial bio-domes, blast doors & Queen hive resin.
  alpha_centauri_3_colony: ['buildAlphaCentauri3Props', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // Marvel Crossover — Wakanda vibranium kinetic pylons, ceremonial dais & tactical cover.
  wakanda_crossover_hunt: ['buildWakandaCrossoverProps', 'buildShrineOfTheAncients', 'buildElectricFloorGrids', 'buildTacticalCoverObstacles'],
  // Titan Books Rage War — Human Sphere orbital armored docks, blast doors, catwalks & transformers.
  human_sphere_rage_war: ['buildHumanSphereProps', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildElectricalTransformers', 'buildSpecimenStasisTanks'],
  // Predator: Concrete Jungle (2005) — 1930 New Way City Prohibition waterfront warehouse, dock gantry & flooded rain puddles.
  new_way_city_1930: ['buildNewWay1930Props', 'buildFloodedPuddles', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Call of Duty: Ghosts Crossover — Mexican Mayan stepped pyramid ruins, ceremonial altar & tactical cover.
  cod_ghosts_mayan_ruins: ['buildMayanRuinsProps', 'buildShrineOfTheAncients', 'buildTacticalCoverObstacles'],
  // Predator: Forever Midnight — Eternal twilight colony beacon spire, obsidian monoliths & tactical cover.
  midnight_colony_world: ['buildMidnightColonyProps', 'buildElectricalTransformers', 'buildTacticalCoverObstacles'],
  // Predator: Flesh and Blood — Felicity mining derrick, ore silo, catwalks & subterranean hive resin.
  felicity_mining_outpost: ['buildFelicityMiningProps', 'buildIndustrialCatwalks', 'buildElectricalTransformers', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // Stealthy Stronghold Crossover — Walled jungle enclosure, crashed Yautja pod, watchtower & cover.
  stealthy_stronghold_island: ['buildStealthyStrongholdProps', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Marvel Invasion Citadel — Sovereign vibranium obelisks, orbital throne dais & tactical cover.
  marvel_invasion_citadel: ['buildInvasionCitadelProps', 'buildShrineOfTheAncients', 'buildElectricFloorGrids', 'buildTacticalCoverObstacles'],
  // Atari Jaguar (1994) Lower Decks — Sealed security elevator bulkhead, terminal core, catwalks & hive resin.
  avp_jaguar_colony_decks: ['buildJaguarDecksProps', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // Marvel The Last Hunt — Frozen preserve stasis vault, crimson tracking spire & tactical cover.
  last_hunt_frozen_citadel: ['buildLastHuntCitadelProps', 'buildCryoMedBays', 'buildSpecimenStasisTanks', 'buildTacticalCoverObstacles'],
  // AvP Capcom Arcade (1994) San Drad — Neon barricade turret post, crashed armored transport & street cover.
  capcom_san_drad_city: ['buildSanDrad1994Props', 'buildElectricalTransformers', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Kenner/NECA Lava Planet Caldera — Obsidian magma vent obelisks, thermal forge shrine & cover.
  lava_planet_caldera: ['buildLavaCalderaProps', 'buildShrineOfTheAncients', 'buildTacticalCoverObstacles'],
  // AvP Capcom Arcade (1994) Air Base Hangar — Armored hangar gantry, amber landing beacon, catwalks & cover.
  capcom_air_base_hangar: ['buildCapcomHangarProps', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Hish-Qu-Ten Hunting Rift — Ritual crimson-stone monoliths, clan hunt spire & tactical cover.
  hish_prime_hunting_rift: ['buildHishRiftProps', 'buildShrineOfTheAncients', 'buildTacticalCoverObstacles'],
  // Concrete Jungle Borgia Tower Penthouse — MOTHER server core, cybernetic spire & rooftop cover.
  borgia_tower_penthouse: ['buildBorgiaPenthouseProps', 'buildElectricalTransformers', 'buildElectricFloorGrids', 'buildTacticalCoverObstacles'],
  // Capcom 1994 Power Plant — High-voltage emerald turbine coil, resin webbing, catwalks & cover.
  capcom_power_plant: ['buildCapcomPowerPlantProps', 'buildIndustrialCatwalks', 'buildElectricalTransformers', 'buildBiomechanicalWallResin', 'buildEggNurseries'],
  // AvP Extinction LV-742 Vy'drach Wastes — Basalt canyon ridge spires, clan beacon & tactical cover.
  lv742_vydrach_wastes: ['buildLv742WastesProps', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // Rage War Widow Clan Dreadnought — Crimson flagship plasma core, armory bulkhead & blast doors.
  widow_clan_dreadnought: ['buildWidowDreadnoughtProps', 'buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildTacticalCoverObstacles'],
  // AvP2 Primal Hunt LV-1201 — Ancient Pilot ruins, resin hive nurseries & jungle cover.
  lv1201_primal_ruins: ['buildEngineerCityRuins', 'buildBiomechanicalWallResin', 'buildEggNurseries', 'buildTacticalCoverObstacles'],
  // Concrete Jungle South Point Docks — Waterfront cranes, transformers, barrels & rooftop/dock cover.
  new_way_south_point_docks: ['buildCargoCrane', 'buildElectricalTransformers', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles'],
  // AvP SNES 1993 Waterfall Hive — Resin cavern walls, nurseries, acid trenches & industrial catwalks.
  avp_snes_waterfall_hive: ['buildBiomechanicalWallResin', 'buildEggNurseries', 'buildAcidTrenches', 'buildIndustrialCatwalks'],
  // AvP Evolution Berserker Arena — Ritual clan shrine, modular monolith walls & arena cover.
  evolution_berserker_arena: ['buildShrineOfTheAncients', 'buildModularPyramidWalls', 'buildTacticalCoverObstacles'],
  // AVP:R PSP Gunnison Hospital & Cemetery — Electrical relays, explosive barrels, vents & tactical cover.
  gunnison_hospital_cemetery: ['buildElectricalTransformers', 'buildExplosiveBarrels', 'buildSubterraneanVents', 'buildTacticalCoverObstacles'],
  // Predator: Badlands 2025 Kalisk Gorge — Arid shrine monoliths, explosive caches & canyon cover.
  badlands_kalisk_gorge: ['buildShrineOfTheAncients', 'buildExplosiveBarrels', 'buildTacticalCoverObstacles']
};

export const REFERENCE_LEVEL_MECHANISMS = Object.freeze(Object.fromEntries(
  Object.entries(PROFILE_DEFINITIONS).map(([id, builders]) => [id, Object.freeze({ id,
    builders: Object.freeze(builders), fidelity: 'source-inspired gameplay adaptation',
    geography: 'original connected-sector layout in game units',
    replacedGenericGeometry: Object.freeze(['small enclosed arena', 'untextured generic vegetation/props']),
  })])
));

const MAP_BUILDERS = {
  'LD-11': ['buildIndustrialCatwalks', 'buildElectricalTransformers', 'buildHydraulicBlastDoors', 'buildSteamConduits', 'buildReactorMeltdownConsole', 'buildCargoCrane', 'buildTacticalCoverObstacles'],
  'LD-12': ['buildShrineOfTheAncients', 'buildModularPyramidWalls'],
  'LD-13': ['buildBiomechanicalWallResin', 'buildEggNurseries', 'buildResinWebbings', 'buildAcidTrenches'],
  'LD-14': ['buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildCargoCrane'],
  'LD-15': [], 'LD-16': [], 'LD-17': [],
  'LD-18': ['buildTacticalCoverObstacles', 'buildCargoCrane'],
  'LD-19': ['buildIndustrialCatwalks', 'buildElectricalTransformers', 'buildSteamConduits', 'buildFuelLines'],
  'LD-20': ['buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildCargoCrane', 'buildDecompressionAirlock'],
  'LD-21': ['buildCryoMedBays', 'buildTacticalCoverObstacles', 'buildElectricalTransformers'],
  'LD-22': ['buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildSteamConduits', 'buildSubterraneanVents'],
  'LD-23': ['buildIndustrialCatwalks', 'buildUSCMSupplyCaches', 'buildMountedSmartgun', 'buildElectricalTransformers', 'buildTacticalCoverObstacles'],
  'LD-24': ['buildModularPyramidWalls', 'buildIndustrialCatwalks'],
  'LD-25': ['buildIndustrialCatwalks', 'buildEngineerCityRuins', 'buildElectricalTransformers'],
  'LD-26': ['buildTacticalCoverObstacles', 'buildElectricalTransformers'],
  'LD-27': ['buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildSubterraneanVents'],
  'LD-28': ['buildIndustrialCatwalks', 'buildHydraulicBlastDoors', 'buildDecontaminationAirlock'],
  'LD-29': ['buildIndustrialCatwalks', 'buildElectricalTransformers', 'buildTacticalCoverObstacles'],
  'LD-30': [], 'LD-31': [], 'LD-32': [], 'LD-33': [],
  'LD-34': ['buildBiomechanicalWallResin', 'buildEggNurseries', 'buildAcidTrenches']
};

export function referenceLevelProfile(id, mapId = null) {
  if (typeof mapId === 'string' && mapId.startsWith('ASC-') && ASCENSION_TERRAINS[mapId.slice(4)])
    return Object.freeze({ id: mapId, builders: ASCENSION_TERRAINS[mapId.slice(4)].builders, fidelity: 'Ascension terrain variant; no installation of another setting' });
  if (MAP_BUILDERS[mapId]) return Object.freeze({ id: mapId, builders: MAP_BUILDERS[mapId],
    fidelity: 'original interpreted variant; generic compatible assets, no borrowed named scene' });
  return REFERENCE_LEVEL_MECHANISMS[id] ?? null;
}

export function buildReferenceLevelMechanisms(environment, level) {
  const profile = referenceLevelProfile(level.id, level.mapId ?? level.auditMapId);
  const built = [];
  for (const name of profile?.builders ?? []) {
    if (typeof environment[name] !== 'function') throw new Error(`Missing reference mechanism ${name}`);
    if (name === 'buildModularPyramidWalls') environment[name](environment.wallMat);
    else if (name === 'buildIndustrialCatwalks') environment[name](level.environmentType === 'temple');
    else if (name === 'buildElectricalTransformers') environment[name](4);
    else if (name === 'buildUSCMSupplyCaches' || name === 'buildCryoMedBays') environment[name](2);
    else if (name === 'buildSteamConduits') environment[name](6);
    else environment[name]();
    built.push(name);
  }
  environment.referenceRoot.updateMatrixWorld(true);
  if (environment.sariiCompanion?.group) {
    environment.root.attach(environment.sariiCompanion.group);
    environment.trackReferenceObject(environment.sariiCompanion.group);
  }
  const contactCount = buildReferenceContacts(environment);
  const interestCells = buildReferenceInterest(environment);
  if (decorReady()) frameBlocks(environment, environment.referenceRoot);
  const batching = batchReferenceLandmarks(environment);
  batching.identicalDetails = instanceIdenticalDetails(environment);
  environment.referenceRoot.userData.referenceContent = { id: level.id,
    sourceCommit: '9c18c19', contactCount, interestCells, mode: level.operationMode ?? 'adaptation', built, ...batching };
  return environment.referenceRoot.userData.referenceContent;
}
