/* Offline documentary adapter for darknigthmare/Yautja_Base (snapshot-v1).
 * Pinned to commit 32018b8d4240b2ec550cffc3c40d43a3d111c01f (2026-12-18).
 * Never modifies local IDs, combat stats, reference kits, saves, or 1:1 status. */
import {
  YAUTJA_BASE_SNAPSHOT_V1,
  YAUTJA_BASE_REVIEW_ISSUES_V1,
  YAUTJA_BASE_UNRESOLVED_HIVE_WARRIORS_V1,
  YAUTJA_BASE_SHARED_ARSENAL_LINKS_V1
} from './yautja-base-snapshot-v1.js';
import { EXPANDED_YAUTJA_BINDINGS_V93, EXTENDED_YAUTJA_ARMORY_V93 } from './YautjaBaseExpandedHunters.js';

export const YAUTJA_BASE_SCHEMA = 'yautja-base/snapshot-v1';
export const YAUTJA_BASE_CONSUMER = 'yautja-hive-warriors';

const deepFreeze = value => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return value;
};

const EMPTY_LIST = Object.freeze([]);
const isSafeString = value => typeof value === 'string' && value.length > 0 &&
  !['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty'].includes(value);
const normalize = value => String(value).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export const YAUTJA_BASE_AUTHORITY = deepFreeze({
  repository: 'darknigthmare/Yautja_Base',
  commit: '32018b8d4240b2ec550cffc3c40d43a3d111c01f',
  schema: YAUTJA_BASE_SCHEMA,
  version: YAUTJA_BASE_SNAPSHOT_V1.version,
  asOf: YAUTJA_BASE_SNAPSHOT_V1.as_of,
  datasetSha256: YAUTJA_BASE_SNAPSHOT_V1.dataset_sha256,
  consumer: YAUTJA_BASE_CONSUMER,
  canonUniversalityAsserted: false,
  visualFidelityVerified: false,
  gameplayBalanceIncluded: false
});

export function createYautjaBaseRegistry(input) {
  if (!input || input.schema !== YAUTJA_BASE_SCHEMA || !Array.isArray(input.entities)) {
    throw new TypeError('Expected yautja-base/snapshot-v1');
  }
  const snapshot = deepFreeze(structuredClone(input));
  const entities = new Map();
  for (const entity of snapshot.entities) {
    if (!isSafeString(entity.id) || entities.has(entity.id)) {
      throw new Error(`Duplicate/missing entity: ${String(entity?.id)}`);
    }
    entities.set(entity.id, entity);
  }
  const works = new Map((snapshot.works ?? []).filter(w => isSafeString(w?.id)).map(w => [w.id, w]));
  const sources = new Map((snapshot.sources ?? []).filter(s => isSafeString(s?.id)).map(s => [s.id, s]));
  const bindings = snapshot.bindings ?? EMPTY_LIST;
  const externalIdentities = snapshot.external_identities ?? EMPTY_LIST;
  const relations = snapshot.relations ?? EMPTY_LIST;

  const matchingIds = ids => {
    if (!ids.length) return EMPTY_LIST;
    return Object.freeze([...new Set(ids)].map(id => entities.get(id)).filter(Boolean));
  };

  return Object.freeze({
    schema: snapshot.schema,
    version: snapshot.version,
    asOf: snapshot.as_of,
    datasetSha256: snapshot.dataset_sha256,
    policy: snapshot.policy,
    size: entities.size,
    worksCount: works.size,
    sourcesCount: sources.size,
    bindingsCount: bindings.length,
    get(id) {
      if (!isSafeString(id)) return null;
      return entities.get(id) ?? null;
    },
    work(id) {
      if (!isSafeString(id)) return null;
      return works.get(id) ?? null;
    },
    source(id) {
      if (!isSafeString(id)) return null;
      return sources.get(id) ?? null;
    },
    find(query = '', { kind, medium, verification, origin } = {}) {
      if (typeof query !== 'string') return EMPTY_LIST;
      if (kind !== undefined && !isSafeString(kind)) return EMPTY_LIST;
      if (medium !== undefined && !isSafeString(medium)) return EMPTY_LIST;
      if (verification !== undefined && !isSafeString(verification)) return EMPTY_LIST;
      if (origin !== undefined && !isSafeString(origin)) return EMPTY_LIST;
      const q = normalize(query);
      const matches = [...entities.values()].filter(e =>
        (!kind || e.kind === kind) &&
        (!verification || e.verification === verification) &&
        (!origin || e.origin === origin) &&
        (!medium || e.work_ids.some(id => works.get(id)?.medium === medium)) &&
        normalize([e.name, ...(e.aliases ?? []), e.summary, e.id].join(' ')).includes(q)
      );
      return matches.length ? Object.freeze(matches) : EMPTY_LIST;
    },
    resolveLocal(consumer, localId, collection) {
      if (!isSafeString(consumer) || !isSafeString(localId)) return EMPTY_LIST;
      if (collection !== undefined && !isSafeString(collection)) return EMPTY_LIST;
      const ids = bindings
        .filter(b => b.consumer === consumer && b.local_id === localId && (!collection || b.collection === collection))
        .map(b => b.entity_id);
      return matchingIds(ids);
    },
    resolveExternal(namespace, externalId) {
      if (!isSafeString(namespace) || !isSafeString(externalId)) return EMPTY_LIST;
      const ids = externalIdentities
        .filter(b => b.namespace === namespace && b.external_id === externalId)
        .map(b => b.entity_id);
      return matchingIds(ids);
    },
    relations(id) {
      if (!isSafeString(id)) return EMPTY_LIST;
      const rels = relations.filter(r => r.from_id === id || r.to_id === id);
      return rels.length ? Object.freeze(rels) : EMPTY_LIST;
    }
  });
}

export const YAUTJA_BASE_REGISTRY = createYautjaBaseRegistry(YAUTJA_BASE_SNAPSHOT_V1);
const FROZEN_REVIEW_ISSUES = deepFreeze(structuredClone(YAUTJA_BASE_REVIEW_ISSUES_V1));
const FROZEN_UNRESOLVED_HW = deepFreeze(structuredClone(YAUTJA_BASE_UNRESOLVED_HIVE_WARRIORS_V1));
const FROZEN_SHARED_ARSENAL = deepFreeze(structuredClone(YAUTJA_BASE_SHARED_ARSENAL_LINKS_V1 ?? EMPTY_LIST));
const UNRESOLVED_BY_KEY = new Map(FROZEN_UNRESOLVED_HW.map(entry => [`${entry.collection}:${entry.local_id}`, entry]));
const SHARED_ARSENAL_BY_ID = new Map(FROZEN_SHARED_ARSENAL.map(entry => [entry.hive_local_id, entry]));

const EXTENDED_HIVE_CHARACTER_BINDINGS = Object.freeze({
  scar_predator: ['yautja-film-scar', 'yautja-game-phg-class-scar'],
  celtic_predator: ['yautja-film-celtic', 'yautja-game-phg-class-celtic'],
  chopper_predator: ['yautja-film-chopper', 'yautja-game-phg-class-chopper'],
  berserker_predator: ['yautja-film-berserker', 'yautja-game-phg-class-mr-black'],
  tracker_predator: ['yautja-film-tracker'],
  falconer_predator: ['yautja-film-falconer', 'yautja-game-phg-class-falconer'],
  ahab_predator: ['yautja-print-ahab'],
  scarface_predator: ['yautja-game-concrete-scarface'],
  dek_predator: ['yautja-film-dek'],
  classic_predator: ['yautja-film-classic'],
  fugitive_predator: ['yautja-film-fugitive'],
  greyback_elder_predator: ['yautja-film-elder', 'yautja-print-golden-angel'],
  elder_avp_predator: ['yautja-film-elder-avp'],
  dark_predator: ['yautja-game-2010-dark'],
  kok_pilot_predator: ['yautja-film-killer-pilot'],
  broken_tusk_predator: ['yautja-print-broken-tusk', 'yautja-print-dachande'],
  enforcer_predator: ['yautja-print-enforcer'],
  bad_blood_predator: ['yautja-print-bad-blood'],
  prince_predator: ['yautja-game-avp2-prince'],
  upgrade_predator: ['yautja-film-upgrade'],
  kok_viking_hunter: ['yautja-film-killer-viking'],
  kok_samurai_hunter: ['yautja-film-killer-samurai'],
  stalker_kenner_predator: ['yautja-print-stalker'],
  cleopatra_predator: ['yautja-game-phg-class-cleopatra'],
  anubis_predator: ['yautja-game-phg-class-anubis'],
  valkyrie_predator: ['yautja-game-phg-class-valkyrie'],
  pirate_predator: ['yautja-game-phg-class-pirate'],
  lord_predator: ['yautja-game-2010-lord'],
  big_mama_predator: ['yautja-print-big-mama'],
  bionic_predator: ['yautja-game-phg-class-bionic'],
  emissary_predator: ['yautja-game-phg-class-emissary'],
  oni_predator: ['yautja-game-phg-class-oni'],
  hornhead_predator: ['yautja-print-hornhead'],
  lasershot_predator: ['yautja-print-lasershot'],
  capcom_warrior_predator: ['yautja-game-capcom-warrior'],
  ancient_primal_predator: ['yautja-game-primal-ancient'],
  vanguard_extinction_predator: ['yautja-game-extinction-vanguard'],
  blazer_extinction_predator: ['yautja-game-extinction-military-blazer'],
  hydra_extinction_predator: ['yautja-game-extinction-military-hydra'],
  amazon_predator: ['yautja-game-phg-class-amazon'],
  witch_predator: ['yautja-game-phg-class-witch'],
  spartan_predator: ['yautja-game-2010-spartan'],
  smiley_predator: ['yautja-print-smiley'],
  top_knot_predator: ['yautja-print-top-knot'],
  exiled_predator: ['yautja-game-phg-class-exiled'],
  jotun_predator: ['yautja-game-phg-class-jotun'],
  hive_wars_predator: ['yautja-print-hive-wars'],
  long_spear_predator: ['yautja-game-concrete-long-spear'],
  swift_knife_predator: ['yautja-game-concrete-swift-knife'],
  gladiator_phg_predator: ['yautja-game-phg-class-gladiator'],
  capcom_hunter_predator: ['yautja-game-capcom-hunter'],
  nightstorm_predator: ['yautja-print-nightstorm'],
  spear_master_extinction_predator: ['yautja-game-extinction-spear-master'],
  brawler_extinction_predator: ['yautja-game-extinction-brawler'],
  disc_master_extinction_predator: ['yautja-game-extinction-disc-master'],
  stalker_extinction_predator: ['yautja-game-extinction-stalker'],
  exalted_phg_predator: ['yautja-game-phg-class-exalted'],
  captured_phg_predator: ['yautja-game-phg-class-captured'],
  father_phg_predator: ['yautja-game-phg-class-father'],
  last_clan_gb_predator: ['yautja-game-gb-last-predator'],
  jaguar_warrior_predator: ['yautja-game-jaguar-young-warrior'],
  mkx_predator: ['yautja-game-mkx-guest'],
  kwei_predator: ['yautja-film-kwei'],
  lava_planet_predator: ['yautja-print-lava-planet'],
  viper_predator: ['yautja-print-viper'],
  cracked_tusk_predator: ['yautja-print-cracked-tusk'],
  ghost_predator: ['yautja-print-ghost'],
  scavage_predator: ['yautja-print-scavage'],
  spiked_tail_predator: ['yautja-print-spiked-tail'],
  extinction_hunter_predator: ['yautja-game-extinction-hunter'],
  hashori_predator: ['yautja-print-hashori', 'yautja-print-widow-clan'],
  renegade_predator: ['yautja-print-renegade'],
  shesh_kuk_predator: ['yautja-print-shesh-kuk'],
  shorty_predator: ['yautja-print-shorty-war', 'yautja-print-shorty-hunters-planet'],
  skinner_predator: ['yautja-print-skinner'],
  tichinde_predator: ['yautja-print-tichinde'],
  predator_archie_crossover: ['yautja-print-predator-archie'],
  // v92.0 — Yautja_Base @ 32018b8 additions (Lost Tribe individuals, Rage War, Rift War, Badlands, AVP 2010 & Comics)
  lost_tribe_guardian: ['yautja-reference-lost-tribe-guardian', 'yautja-film-lost-tribe'],
  lost_tribe_warrior: ['yautja-reference-lost-tribe-warrior', 'yautja-film-lost-tribe'],
  lost_tribe_boar: ['yautja-reference-lost-tribe-boar', 'yautja-film-lost-tribe'],
  lost_tribe_shaman: ['yautja-reference-lost-tribe-shaman', 'yautja-film-lost-tribe'],
  lost_tribe_snake: ['yautja-reference-lost-tribe-snake', 'yautja-film-lost-tribe'],
  lost_tribe_stalker: ['yautja-reference-lost-tribe-stalker', 'yautja-film-lost-tribe'],
  lost_tribe_armored: ['yautja-reference-lost-tribe-armored', 'yautja-film-lost-tribe'],
  lost_tribe_scout: ['yautja-reference-lost-tribe-scout', 'yautja-film-lost-tribe'],
  kalakta_elder_predator: ['yautja-print-kalakta'],
  yaquita_wounded_predator: ['yautja-print-yaquita'],
  ny_ytap_battlemaster_predator: ['yautja-print-ny-ytap'],
  wakanda_prince_predator: ['yautja-print-candidate-wakanda-prince'],
  njohrr_badlands_predator: ['yautja-film-badlands25-dek-father', 'yautja-game-phg-class-father'],
  claw_avp2010_predator: ['yautja-game-2010-skin-claw'],
  overkill_predator: ['yautja-print-candidate-overkill'],
  sister_midnight_predator: ['yautja-print-candidate-sister-midnight'],
  // v93.0 — Complete Yautja_Base @ 32018b8 expanded roster (+100 Yautja -> 200 total)
  ...Object.fromEntries(Object.entries(EXPANDED_YAUTJA_BINDINGS_V93).map(([k, ybId]) => [k, [ybId]]))
});

const EXTENDED_HIVE_WEAPON_BINDINGS = Object.freeze(
  Object.fromEntries(EXTENDED_YAUTJA_ARMORY_V93.map(item => [item.id, item.ybId]))
);

const EXTENDED_HIVE_BIOMASK_BINDINGS = Object.freeze({
  jungle_hunter: 'yautja-film-biomask-1987',
  city_hunter: 'yautja-film-biomask-city-hunter',
  wolf_predator: 'yautja-film-biomask-wolf',
  feral_predator: 'yautja-film-biomask-feral',
  scar_predator: 'yautja-film-biomask-scar',
  celtic_predator: 'yautja-film-biomask-celtic',
  chopper_predator: 'yautja-film-biomask-chopper',
  berserker_predator: 'yautja-film-biomask-berserker',
  tracker_predator: 'yautja-film-biomask-tracker',
  falconer_predator: 'yautja-film-biomask-falconer',
  fugitive_predator: 'yautja-film-biomask-fugitive',
  greyback_elder_predator: 'yautja-film-biomask-elder',
  dek_predator: 'yautja-film-biomask-dek',
  kwei_predator: 'yautja-film-biomask-kwei',
  kok_viking_hunter: 'yautja-film-biomask-killer-viking',
  kok_samurai_hunter: 'yautja-film-biomask-killer-samurai',
  kok_pilot_predator: 'yautja-film-biomask-killer-pilot',
  anubis_predator: 'yautja-game-phg-cosmetic-mask-anubis',
  father_phg_predator: 'yautja-game-phg-cosmetic-mask-father',
  njohrr_badlands_predator: 'yautja-game-phg-cosmetic-mask-father',
  jotun_predator: 'yautja-game-phg-cosmetic-mask-jotun',
  oni_predator: 'yautja-game-phg-cosmetic-mask-oni',
  lord_predator: 'yautja-game-2010-lord-mask',
  lost_tribe_guardian: 'yautja-reference-lost-tribe-mask-guardian',
  lost_tribe_warrior: 'yautja-reference-lost-tribe-mask-warrior',
  lost_tribe_boar: 'yautja-reference-lost-tribe-mask-boar',
  lost_tribe_shaman: 'yautja-reference-lost-tribe-mask-shaman',
  lost_tribe_snake: 'yautja-reference-lost-tribe-mask-snake',
  lost_tribe_stalker: 'yautja-reference-lost-tribe-mask-stalker',
  lost_tribe_armored: 'yautja-reference-lost-tribe-mask-armored',
  lost_tribe_scout: 'yautja-reference-lost-tribe-mask-scout'
});

const EXTENDED_HIVE_VEHICLE_BINDINGS = Object.freeze({
  pod: 'yautja-film-reference-vehicle-avp-clan-ship',
  avp_clan_ship: 'yautja-film-reference-vehicle-avp-clan-ship',
  scout: 'yautja-film-reference-vehicle-wolf-cleaner-ship',
  prey_ship: 'yautja-film-reference-vehicle-feral-scout',
  super_predator_ship: 'yautja-film-reference-vehicle-game-preserve-ship',
  fugitive_pod: 'yautja-film-reference-vehicle-fugitive-escape-craft',
  badlands_skiff: 'yautja-film-badlands25-skiff',
  kok_aerial_craft: 'yautja-film-kok25-aerial-hunter-spacecraft'
});

const EXTENDED_HIVE_LOCATION_BINDINGS = Object.freeze({
  lv1201_primal_ruins: 'yautja-game-location-avp2-primal-hunt-lv-1201',
  new_way_south_point_docks: 'yautja-game-location-concrete-jungle-south-point-docks',
  avp_snes_waterfall_hive: 'yautja-game-location-avp-snes-waterfall-hive',
  evolution_berserker_arena: 'yautja-game-location-avp-evolution-berserker-arena',
  gunnison_hospital_cemetery: 'yautja-game-location-avp-requiem-psp-cemetery',
  badlands_kalisk_gorge: 'yautja-film-reference-vehicle-badlands-clan-craft'
});

const EXTENDED_HIVE_BOSS_BINDINGS = Object.freeze({
  grid_alpha_xenomorph: 'yautja-film-avp04-grid',
  specimen_six_alpha: 'yautja-game-2010-character-specimen-6',
  river_ghost_stalker: 'yautja-film-predators10-river-ghost',
  snes_crocodile_xenomorph: 'yautja-game-bestiarum-avp-snes-crocodile-alien',
  xenomorph_queen: 'yautja-film-avp04-alien-queen'
});

export function resolveYautjaBaseLocal(localId, collection) {
  const direct = YAUTJA_BASE_REGISTRY.resolveLocal(YAUTJA_BASE_CONSUMER, localId, collection);
  if (direct.length > 0) return direct;
  if (!isSafeString(localId)) return EMPTY_LIST;
  if (collection !== undefined && collection !== 'hive-characters') return EMPTY_LIST;
  if (!Object.hasOwn(EXTENDED_HIVE_CHARACTER_BINDINGS, localId)) return EMPTY_LIST;
  const entities = EXTENDED_HIVE_CHARACTER_BINDINGS[localId]
    .map(id => YAUTJA_BASE_REGISTRY.get(id))
    .filter(Boolean);
  return entities.length ? Object.freeze(entities) : EMPTY_LIST;
}

export function resolveYautjaBaseExternal(externalId, namespace = 'alien_base') {
  return YAUTJA_BASE_REGISTRY.resolveExternal(namespace, externalId);
}

export function resolveYautjaBaseBiomask(hunterId) {
  if (!isSafeString(hunterId) || !Object.hasOwn(EXTENDED_HIVE_BIOMASK_BINDINGS, hunterId)) return null;
  return YAUTJA_BASE_REGISTRY.get(EXTENDED_HIVE_BIOMASK_BINDINGS[hunterId]);
}

export function resolveYautjaBaseVehicle(entryId) {
  if (!isSafeString(entryId) || !Object.hasOwn(EXTENDED_HIVE_VEHICLE_BINDINGS, entryId)) return null;
  return YAUTJA_BASE_REGISTRY.get(EXTENDED_HIVE_VEHICLE_BINDINGS[entryId]);
}

export function resolveYautjaBaseLocation(levelId) {
  if (!isSafeString(levelId) || !Object.hasOwn(EXTENDED_HIVE_LOCATION_BINDINGS, levelId)) return null;
  return YAUTJA_BASE_REGISTRY.get(EXTENDED_HIVE_LOCATION_BINDINGS[levelId]);
}

export function resolveYautjaBaseBoss(bossId) {
  if (!isSafeString(bossId) || !Object.hasOwn(EXTENDED_HIVE_BOSS_BINDINGS, bossId)) return null;
  return YAUTJA_BASE_REGISTRY.get(EXTENDED_HIVE_BOSS_BINDINGS[bossId]);
}

export function resolveYautjaBaseWeapon(weaponId) {
  if (!isSafeString(weaponId)) return null;
  if (Object.hasOwn(EXTENDED_HIVE_WEAPON_BINDINGS, weaponId)) {
    return YAUTJA_BASE_REGISTRY.get(EXTENDED_HIVE_WEAPON_BINDINGS[weaponId]);
  }
  const direct = resolveYautjaBaseLocal(weaponId, 'hive-armory');
  return direct.length ? direct[0] : null;
}

export function getYautjaBaseSharedArsenalLinks() {
  return FROZEN_SHARED_ARSENAL;
}

export function getYautjaBaseSharedArsenalCandidate(localId) {
  if (!isSafeString(localId)) return null;
  const record = SHARED_ARSENAL_BY_ID.get(localId);
  if (!record) return null;
  return Object.freeze({ ...record, entity: YAUTJA_BASE_REGISTRY.get(record.entity_id) });
}

export function getYautjaBaseUnresolvedEntry(localId, collection = 'hive-armory') {
  if (!isSafeString(localId) || !isSafeString(collection)) return null;
  return UNRESOLVED_BY_KEY.get(`${collection}:${localId}`) ?? null;
}

export function getYautjaBaseUnresolvedArmory() {
  return FROZEN_UNRESOLVED_HW;
}

export function getYautjaBaseReviewIssues({ collection, entityId } = {}) {
  if (collection !== undefined && !isSafeString(collection)) return EMPTY_LIST;
  if (entityId !== undefined && !isSafeString(entityId)) return EMPTY_LIST;
  const filtered = FROZEN_REVIEW_ISSUES.filter(issue =>
    (!collection || (issue.collections ?? []).includes(collection)) &&
    (!entityId || (issue.entity_ids ?? []).includes(entityId))
  );
  return filtered.length ? Object.freeze(filtered) : EMPTY_LIST;
}

export function getYautjaBaseDossierSummary(entityId) {
  const entity = YAUTJA_BASE_REGISTRY.get(entityId);
  if (!entity) return null;
  const works = (entity.work_ids ?? []).map(id => YAUTJA_BASE_REGISTRY.work(id)).filter(Boolean);
  const sources = (entity.source_ids ?? []).map(id => YAUTJA_BASE_REGISTRY.source(id)).filter(Boolean);
  const reviewIssues = getYautjaBaseReviewIssues({ entityId: entity.id });
  return deepFreeze({
    id: entity.id,
    name: entity.name,
    kind: entity.kind,
    continuity: entity.continuity,
    origin: entity.origin,
    verification: entity.verification,
    visualFidelityVerified: false,
    summary: entity.summary,
    notes: entity.notes ?? '',
    works: works.map(w => ({ id: w.id, title: w.title, year: w.year ?? null, medium: w.medium })),
    sources: sources.map(s => ({ id: s.id, title: s.title, url: s.url ?? null, kind: s.kind ?? null })),
    reviewIssueIds: reviewIssues.map(r => r.id)
  });
}
