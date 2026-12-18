import { makeTacticalBridgeSpec } from '../entities/TacticalBridge.js';
import { getBattlefieldMapVariant } from './BattlefieldMapVariants.js';
import { variantSectorCenters, createStrategicRoutes, normalizeBattlefieldSeed } from './BattlefieldTopology.js';
import { planBattlefieldSectors } from './BattlefieldSectorPlanning.js';
import { resolveSectorNarrative } from './BattlefieldStageNarratives.js';

/* Connected combat zones with varied counts (4–9), 8 non-overlapping spatial
 * dispositions, non-square aspect ratios, and chamfered/organic polygons. */
const IDS = ['insertion', 'approach', 'relay', 'foundry', 'command', 'overlook', 'citadel', 'breach', 'nest'];

// Eight distinct non-self-adjacent orthogonal grid topologies (every non-consecutive
// pair has Manhattan distance >= 2 so corridors never accidentally graze another zone).
export const BATTLEFIELD_LAYOUT_PATTERNS = Object.freeze({
  canyon_spine: Object.freeze([[0, 0], [0, -1], [0, -2], [1, -2], [1, -3], [1, -4], [2, -4], [2, -5], [2, -6]]),
  l_flank_assault: Object.freeze([[0, 0], [0, -1], [0, -2], [0, -3], [1, -3], [2, -3], [3, -3], [3, -4], [4, -4]]),
  zigzag_ridge: Object.freeze([[0, 0], [1, 0], [1, -1], [2, -1], [2, -2], [3, -2], [3, -3], [4, -3], [4, -4]]),
  west_flank_bastion: Object.freeze([[0, 0], [-1, 0], [-2, 0], [-2, -1], [-2, -2], [-3, -2], [-4, -2], [-4, -3], [-4, -4]]),
  stepped_citadel: Object.freeze([[0, 0], [0, -1], [-1, -1], [-1, -2], [-2, -2], [-2, -3], [-3, -3], [-3, -4], [-4, -4]]),
  crescent_arc: Object.freeze([[0, 0], [1, 0], [2, 0], [2, -1], [2, -2], [2, -3], [1, -3], [0, -3], [-1, -3]]),
  hook_peninsula: Object.freeze([[0, 0], [0, -1], [0, -2], [-1, -2], [-2, -2], [-2, -3], [-2, -4], [-1, -4], [0, -4]]),
  wide_sweep: Object.freeze([[0, 0], [-1, 0], [-1, -1], [-1, -2], [0, -2], [1, -2], [2, -2], [2, -3], [2, -4]])
});
const PATTERN_KEYS = Object.freeze(Object.keys(BATTLEFIELD_LAYOUT_PATTERNS));

// Explicit per-location sector counts (4 to 9) so compact arenas/ships feel tight
// while vast expedition worlds & hive wars span deep multi-front campaigns.
const LEVEL_SECTOR_COUNTS = Object.freeze({
  // Compact & high-tempo locations (4–5 zones)
  borgia_tower_penthouse: 4,
  bloodshed_arena_underground: 4,
  la_rooftops: 5,
  la_slaughterhouse_subway: 5,
  killer_of_killers_arena: 5,
  kok_viking_fjord: 5,
  kok_feudal_japan: 5,
  kok_pacific_airfield: 5,
  new_way_city_1930: 5,
  stealthy_stronghold_island: 5,
  capcom_power_plant: 5,
  capcom_air_base_hangar: 5,
  gunnison_sewers_treatment: 5,
  phg_derailed_trainyard: 5,
  phg_backwater_swamp: 5,
  wakanda_crossover_hunt: 5,
  cod_ghosts_mayan_ruins: 5,
  // Standard & mid-scale operations (6–7 zones)
  gunnison_forest: 6,
  antarctic_pyramid: 6,
  romulus_station: 6,
  fiorina_161_foundry: 6,
  nostromo_refinery: 6,
  usm_auriga_labs: 6,
  gateway_station_labs: 6,
  paradise_covenant: 6,
  gunnison_town: 6,
  prodigy_city_maginot: 6,
  yautja_clan_ship: 6,
  lv426_derelict: 6,
  yautja_prime_arena: 6,
  lv223_engineer_structures: 6,
  bouvetoya_whaling_station: 6,
  lord_sarcophagus_temple: 6,
  phg_airstrip_jungle: 6,
  phg_headquarters_compound: 6,
  felicity_mining_outpost: 6,
  val_verde_jungle: 7,
  stargazer_facility: 7,
  hadleys_hope_colony: 7,
  sevastopol_station: 7,
  ryushi_desert_outpost: 7,
  bg386_freya_prospect: 7,
  genna_badlands: 7,
  new_way_city_neonopolis: 7,
  caparis_vii_outpost: 7,
  camp_golgotha_jaguar: 7,
  new_shanghai_snes: 7,
  prosperity_wells_ryushi: 7,
  phg_overgrowth_jungle: 7,
  phg_excavation_mines: 7,
  alpha_centauri_3_colony: 7,
  midnight_colony_world: 7,
  avp_jaguar_colony_decks: 7,
  capcom_san_drad_city: 7,
  lava_planet_caldera: 7,
  lv742_vydrach_wastes: 7,
  // Expansive expedition / planetary war operations (8–9 zones)
  xenomorph_prime: 8,
  charon_rogue_base: 8,
  game_preserve_planet: 8,
  prey_comanche_territory: 8,
  lv363_rift_jungle: 8,
  last_hunt_frozen_citadel: 8,
  marvel_invasion_citadel: 8,
  hish_prime_hunting_rift: 8,
  widow_clan_dreadnought: 8,
  human_sphere_rage_war: 9,
  // v92.0 — Yautja_Base @ 32018b8 locations
  gunnison_hospital_cemetery: 5,
  new_way_south_point_docks: 6,
  avp_snes_waterfall_hive: 6,
  evolution_berserker_arena: 6,
  lv1201_primal_ruins: 7,
  badlands_kalisk_gorge: 7
});

// Non-square half-dimensions [halfWidth, halfDepth] cycled deterministically per zone.
const ZONE_ASPECT_PROFILES = Object.freeze([
  [52, 80], // elongated canyon / corridor basin
  [80, 54], // wide amphitheater / ridge
  [74, 56], // broad courtyard
  [56, 76], // deep approach gallery
  [78, 62], // fortress terrace
  [60, 74]  // asymmetrical sanctum
]);

const BIOME_SHAPES = Object.freeze({
  forest: 'organic_clearing',
  jungle: 'organic_clearing',
  desert: 'canyon_basin',
  hive: 'hive_cavern',
  temple: 'octagon_sanctum',
  city: 'urban_plaza',
  rooftop: 'urban_plaza',
  station: 'station_octo_bay'
});

const NAMES = {
  forest: ['Clairière d’insertion', 'Avant-poste forestier', 'Relais de surveillance', 'Gorge des chasseurs', 'Crête du guet', 'Camp du commandant', 'Vallon escarpé', 'Brèche des anciens', 'Nid de la vallée'],
  jungle: ['Zone d’insertion', 'Camp avancé', 'Relais radio', 'Ruines envahies', 'Rivière haute', 'Bastion de la jungle', 'Gorge des totems', 'Autel caché', 'Sanctuaire du prédateur'],
  hive: ['Brèche extérieure', 'Couvoir avancé', 'Nœud synaptique', 'Fonderie de résine', 'Galerie chitineuse', 'Garde royale', 'Alvéole profonde', 'Cœur bio-mécanique', 'Chambre de la matriarche'],
  temple: ['Cour des chasseurs', 'Porte des gardiens', 'Autel des glyphes', 'Galerie des épreuves', 'Terrasse monolithique', 'Bastion rituel', 'Parvis sacré', 'Voûte gravée', 'Sanctuaire de la reine'],
  rooftop: ['Héliport d’insertion', 'Terrasse de sécurité', 'Relais des toits', 'Cour industrielle', 'Passerelle haute', 'Poste de commandement', 'Corniche nord', 'Tour d’observation', 'Toit du dernier combat'],
  city: ['Carrefour d’insertion', 'Avenue barricadée', 'Relais urbain', 'Place du secteur', 'Boulevard effondré', 'Poste fortifié', 'Esplanade néon', 'Parvis central', 'Bastion du sommet'],
  desert: ['Canyon d’insertion', 'Avant-poste ocre', 'Relais des dunes', 'Gorge de grès', 'Crête érodée', 'Plateau du commandant', 'Cuvette aride', 'Passe rocheuse', 'Cratère du duel'],
  station: ['Sas d’insertion', 'Hangar de sécurité', 'Relais d’alimentation', 'Ateliers de maintenance', 'Coursive blindée', 'Pont de commandement', 'Baie de confinement', 'Nœud réacteur', 'Laboratoire central']
};

const RELAY_OPERATIONS = {
  forest: { position: [12, -16], defenseTarget: 8, label: 'Réactivez le relais de surveillance', defenseLabel: 'Repoussez la contre-attaque du relais' },
  jungle: { position: [-16, 14], defenseTarget: 10, label: 'Rétablissez la radio du camp', defenseLabel: 'Repoussez les chasseurs de la jungle' },
  hive: { position: [-16, -12], defenseTarget: 12, label: 'Surchargez le nœud synaptique', defenseLabel: 'Repoussez la réponse de la ruche' },
  temple: { position: [16, 14], defenseTarget: 10, label: 'Activez les glyphes de l’autel', defenseLabel: 'Repoussez les gardiens de l’autel' },
  rooftop: { position: [-16, 12], defenseTarget: 8, label: 'Déverrouillez le relais des toits', defenseLabel: 'Repoussez la contre-attaque des terrasses' },
  city: { position: [16, -14], defenseTarget: 10, label: 'Rétablissez le relais du boulevard', defenseLabel: 'Repoussez l’assaut urbain' },
  desert: { position: [-14, -14], defenseTarget: 10, label: 'Activez la balise du canyon', defenseLabel: 'Repoussez la vague des dunes' },
  station: { position: [16, -12], defenseTarget: 12, label: 'Rétablissez l’alimentation du sas', defenseLabel: 'Repoussez la contre-attaque du hangar' }
};

function hashString(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/**
 * Builds a non-square 8-vertex chamfered / organic polygon footprint inside
 * the sector bounds (used for both 3D non-box floor geometry and tactical maps).
 */
export function buildSectorFootprint(bounds, cornerCut = 18, shape = 'octagon_sanctum', hash = 0) {
  const { minX, maxX, minZ, maxZ } = bounds;
  const hw = (maxX - minX) * 0.5;
  const hd = (maxZ - minZ) * 0.5;
  const maxCut = Math.max(8, Math.min(hw - 16, hd - 16));
  const baseCut = Math.min(maxCut, Math.max(10, cornerCut));
  // Slight organic asymmetry per corner for natural biomes so clearings/canyons/caverns aren't symmetrical boxes
  const asymmetric = shape === 'organic_clearing' || shape === 'canyon_basin' || shape === 'hive_cavern';
  const c = idx => {
    if (!asymmetric) return baseCut;
    const jitter = (((hash >>> (idx * 4)) & 15) / 15 - 0.5) * 0.36;
    return Math.round(Math.min(maxCut, Math.max(10, baseCut * (1 + jitter))));
  };
  const c0 = c(0), c1 = c(1), c2 = c(2), c3 = c(3);
  return [
    [minX + c0, minZ],
    [maxX - c1, minZ],
    [maxX, minZ + c1],
    [maxX, maxZ - c2],
    [maxX - c2, maxZ],
    [minX + c3, maxZ],
    [minX, maxZ - c3],
    [minX, minZ + c0]
  ];
}

/* AUD-057: each hunt location has its own scale (sector size and spacing), the insertion sector
 * keeping its detailed 66-unit size. Bounded so every corridor keeps a positive length. */
export const SECTOR_SCALE_LIMITS = Object.freeze({ min: .85, max: 1.2 });
export const sectorScaleOf = level => {
  const value = Number(level?.sectorScale ?? 1);
  return Number.isFinite(value) ? Math.min(SECTOR_SCALE_LIMITS.max, Math.max(SECTOR_SCALE_LIMITS.min, value)) : 1;
};
const rectangle = (x, z, halfWidth, halfDepth) => ({ minX: x - halfWidth, maxX: x + halfWidth, minZ: z - halfDepth, maxZ: z + halfDepth });
export const pointInBattlefieldRect = (position, bounds, inset = 0) => position.x >= bounds.minX + inset && position.x <= bounds.maxX - inset && position.z >= bounds.minZ + inset && position.z <= bounds.maxZ - inset;

export function createBattlefieldLayout(level = {}) {
  const type = level.environmentType ?? 'forest';
  const variant = getBattlefieldMapVariant(level.mapId ?? level.auditMapId);
  const mapSeed = normalizeBattlefieldSeed(level.mapSeed ?? 0);
  const scale = variant ? 1 : sectorScaleOf(level);
  const levelHash = hashString(`${level.id ?? type}:${level.seed ?? 0}:${mapSeed}`);

  // Determine sector count (4..9) & spatial disposition per map
  let sectorCount;
  let patternKey = variant?.pattern ?? level.layoutPattern ?? null;
  let sourceCenters;
  if (variant) {
    sourceCenters = variantSectorCenters(variant, mapSeed);
    sectorCount = sourceCenters.length;
  } else {
    const explicitCount = Number.isInteger(level.sectorCount) ? Math.max(4, Math.min(9, level.sectorCount)) : null;
    sectorCount = explicitCount ?? (level.id ? (LEVEL_SECTOR_COUNTS[level.id] ?? (5 + (levelHash % 4))) : 6);
    if (!patternKey || !BATTLEFIELD_LAYOUT_PATTERNS[patternKey]) {
      patternKey = level.id === 'gunnison_forest' ? 'canyon_spine' : PATTERN_KEYS[levelHash % PATTERN_KEYS.length];
    }
    const grid = BATTLEFIELD_LAYOUT_PATTERNS[patternKey].slice(0, sectorCount);
    // Spacing guarantees >= 34u corridor clearance even between two elongated 80u rooms.
    const gridStep = Math.round(202 * scale);
    sourceCenters = grid.map(([gx, gz]) => [gx * gridStep, gz * gridStep]);
  }

  const ids = sourceCenters.map((_, index) => {
    if (index === 0) return 'insertion';
    if (index === sourceCenters.length - 1) return 'nest';
    if (index < IDS.length - 1) return IDS[index];
    return `area-${index}`;
  });

  const corridorWidth = variant?.corridorWidth ?? (type === 'station' || type === 'hive' ? 18 : type === 'city' || type === 'desert' ? 22 : 20);
  const orientation = variant
    ? ({ forest: 0, hive: 1, temple: 0, rooftop: 2, jungle: 3, station: 1, city: 2, desert: 3 }[type] ?? 0)
    : (level.id === 'gunnison_forest' ? 0 : ((levelHash >>> 3) % 4));
  const mirror = variant
    ? (type === 'temple' || type === 'hive' ? -1 : 1)
    : ((levelHash >>> 5) & 1 ? -1 : 1);
  const transform = ([originalX, originalZ]) => {
    let x = originalX * mirror, z = originalZ;
    for (let turn = 0; turn < orientation; turn++) [x, z] = [-z, x];
    return [x === 0 ? 0 : x, z === 0 ? 0 : z];
  };

  const names = NAMES[type] ?? NAMES.forest;
  const relayIndex = Math.min(2, Math.max(1, sectorCount - 2));
  const relay = RELAY_OPERATIONS[type] ?? RELAY_OPERATIONS.forest;
  const baseShape = BIOME_SHAPES[type] ?? 'organic_clearing';

  const sectors = ids.map((id, index) => {
    const center = transform(sourceCenters[index]);
    const final = index === ids.length - 1;
    let kind;
    if (index === 0) kind = 'kills';
    else if (final) kind = 'boss';
    else if (index === relayIndex) kind = 'interact';
    else if (index === 1 || index === ids.length - 2) kind = 'commander';
    else kind = index % 2 === 1 ? 'kills' : 'commander';

    const target = kind === 'kills' ? (index === 0 ? 12 : 24 + (index % 3) * 6) : 1;

    let halfWidth, halfDepth;
    if (index === 0) {
      halfWidth = 66;
      halfDepth = 66;
    } else if (variant) {
      halfWidth = [62, 74, 82, 68][(index + Number(variant.id.slice(3))) % 4];
      halfDepth = [72, 60, 80, 68][(index * 3 + Number(variant.id.slice(3))) % 4];
    } else if (final) {
      // Boss sanctum: wide dramatic arena or deep amphitheater, never a generic 66x66 box
      const bossWide = (levelHash >>> 7) & 1;
      halfWidth = Math.round((bossWide ? 80 : 66) * scale);
      halfDepth = Math.round((bossWide ? 66 : 80) * scale);
    } else {
      const profile = ZONE_ASPECT_PROFILES[(levelHash + index * 5) % ZONE_ASPECT_PROFILES.length];
      halfWidth = Math.round(profile[0] * scale);
      halfDepth = Math.round(profile[1] * scale);
    }

    const bounds = rectangle(...center, halfWidth, halfDepth);
    const cornerCut = index === 0 ? 18 : Math.round((18 + ((levelHash + index * 7) % 10)) * Math.min(1.1, scale));
    const footprint = buildSectorFootprint(bounds, cornerCut, baseShape, levelHash ^ Math.imul(index + 1, 2654435761));

    const rawOffset = index === relayIndex ? transform(relay.position) : [0, 0];
    const clampX = Math.max(0, halfWidth - 16);
    const clampZ = Math.max(0, halfDepth - 16);
    const actionOffset = [
      Math.max(-clampX, Math.min(clampX, rawOffset[0])),
      Math.max(-clampZ, Math.min(clampZ, rawOffset[1]))
    ];

    const label = index === relayIndex
      ? relay.label
      : final
        ? 'Vainquez le boss du secteur final'
        : index === 0
          ? 'Éliminez 12 ennemis pour ouvrir le passage'
          : kind === 'commander'
            ? (index === 1 ? 'Vainquez le commandant de l’avant-poste' : 'Vainquez le gardien du bastion')
            : `Éliminez ${target} ennemis dans cette zone`;

    const narrative = resolveSectorNarrative(level, type, index, ids.length);
    return {
      id,
      index,
      name: narrative.name ?? names[index] ?? `${variant?.name ?? level.name ?? type} · Zone ${index + 1}`,
      narrative,
      center,
      bounds,
      shape: baseShape,
      cornerCut,
      footprint,
      objective: {
        type: kind,
        target,
        label,
        position: [center[0] + actionOffset[0], center[1] + actionOffset[1]],
        radius: index === relayIndex ? 4.5 : 8,
        ...(index === relayIndex ? { defenseTarget: relay.defenseTarget, defenseLabel: relay.defenseLabel } : {})
      },
      recommendedEnemies: [18, 22, 16, 34, 26, 28, 30, 24, 20][index] ?? (kind === 'kills' ? target + 6 : 20)
    };
  });

  const corridors = [], gates = [];
  for (let index = 0; index < sectors.length - 1; index++) {
    const from = sectors[index], to = sectors[index + 1];
    const center = [(from.center[0] + to.center[0]) / 2, (from.center[1] + to.center[1]) / 2];
    const axis = from.center[0] === to.center[0] ? 'z' : 'x';
    // Six units overlap each room so radius-based movement crosses the join smoothly.
    const distance = Math.hypot(to.center[0] - from.center[0], to.center[1] - from.center[1]);
    const fromHalf = axis === 'x' ? (from.bounds.maxX - from.bounds.minX) / 2 : (from.bounds.maxZ - from.bounds.minZ) / 2;
    const toHalf = axis === 'x' ? (to.bounds.maxX - to.bounds.minX) / 2 : (to.bounds.maxZ - to.bounds.minZ) / 2;
    const fromEdge = (axis === 'x' ? from.center[0] : from.center[1]) + Math.sign(axis === 'x' ? to.center[0] - from.center[0] : to.center[1] - from.center[1]) * fromHalf;
    const toEdge = (axis === 'x' ? to.center[0] : to.center[1]) - Math.sign(axis === 'x' ? to.center[0] - from.center[0] : to.center[1] - from.center[1]) * toHalf;
    center[axis === 'x' ? 0 : 1] = (fromEdge + toEdge) / 2;
    const halfLength = Math.max(8, (distance - fromHalf - toHalf) / 2 + 6);
    const bounds = rectangle(...center, axis === 'x' ? halfLength : corridorWidth / 2, axis === 'z' ? halfLength : corridorWidth / 2);
    const id = `${from.id}-${to.id}`;
    corridors.push({ id: `corridor-${id}`, from: from.id, to: to.id, center, axis, bounds });
    gates.push({
      id: `gate-${id}`,
      from: from.id,
      to: to.id,
      center: [...center],
      axis,
      bounds: rectangle(...center, axis === 'x' ? 1 : corridorWidth / 2, axis === 'z' ? 1 : corridorWidth / 2),
      corridorId: `corridor-${id}`
    });
  }

  const bounds = {
    minX: Math.min(...sectors.map(sector => sector.bounds.minX)),
    maxX: Math.max(...sectors.map(sector => sector.bounds.maxX)),
    minZ: Math.min(...sectors.map(sector => sector.bounds.minZ)),
    maxZ: Math.max(...sectors.map(sector => sector.bounds.maxZ))
  };
  const layout = {
    version: variant ? 2 : 2,
    id: `battlefield-${variant?.id ?? level.id ?? type}`,
    entrySectorId: ids[0],
    layoutPattern: patternKey,
    sectors,
    corridors,
    gates,
    bounds,
    dimensions: { width: bounds.maxX - bounds.minX, depth: bounds.maxZ - bounds.minZ },
    sectorHalfSize: 66,
    sectorScale: scale,
    corridorWidth,
    strategicMode: level.strategicMode === true,
    coastalInsertion: Boolean(sectors[0]?.narrative?.coastalInsertion),
    mapSeed,
    generation: {
      seed: mapSeed,
      pattern: patternKey,
      algorithm: 'non-uniform-polygonal-sectors-v2',
      coordinates: 'original-game-units',
      insertionAnchorFixed: true
    },
    ...(variant ? { variant, mapId: variant.id } : {})
  };
  const strategic = createStrategicRoutes(layout);
  layout.strategicRoutes = strategic.routes;
  layout.frontAnchorIds = strategic.frontAnchorIds;
  layout.corridors.push(...strategic.tactical);
  layout.gates.push(...strategic.tacticalGates);
  const tacticalBridge = makeTacticalBridgeSpec(layout);
  layout.tacticalBridges = tacticalBridge ? [tacticalBridge] : [];
  for (const corridor of strategic.tactical) {
    layout.bounds.minX = Math.min(layout.bounds.minX, corridor.bounds.minX);
    layout.bounds.maxX = Math.max(layout.bounds.maxX, corridor.bounds.maxX);
    layout.bounds.minZ = Math.min(layout.bounds.minZ, corridor.bounds.minZ);
    layout.bounds.maxZ = Math.max(layout.bounds.maxZ, corridor.bounds.maxZ);
  }
  layout.dimensions = { width: layout.bounds.maxX - layout.bounds.minX, depth: layout.bounds.maxZ - layout.bounds.minZ };
  return planBattlefieldSectors(layout);
}
