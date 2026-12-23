import { sourceSquadSlots, sourceCommanderSlot, SOURCE_BOSS_SPECIES } from './SourceBattleRoster.js';
import { getOriginalMusouFrontPlan } from './OriginalMusouFrontAllocations.js';
/* PR #3 source catalogue. A sourced profile, a proposed operation and a rendered
 * character are separate records; none of these exports certifies a 1:1 asset. */
import { BATTLE_CATALOG_DATA as source } from './BattleCatalogData.js';
import { getAlienBaseProfile } from './AlienBaseRegistry.js';
import { ULTIMATE_YAUTJA_ARMORY } from './charactersData.js';
import { createOperationObjectiveSpec } from '../battlefield/OperationObjectiveSpecs.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const fail = message => { throw new Error(`BattleCatalog: ${message}`); };
const clone = value => structuredClone(value);
export const BATTLE_CATALOG_PROVENANCE = freeze({ ...source.provenance,
  auditPath: 'docs/audits/2026-10-26/audit-data.json', catalogueIsRenderedContent: false });
export const BATTLE_SOURCES = freeze(source.sources.map(row => ({ ...row })));
const sourceIndex = new Map(BATTLE_SOURCES.map(row => [row.id, row]));

function eligibility(row) {
  const text = row.spawnEligibility, lower = text.toLocaleLowerCase('fr');
  const excluded = lower.includes('exclu'), unique = lower.includes('unique') || lower.includes('nommée');
  const equipment = lower.includes('matériel'), civilian = /civils|civile|pas horde|hors horde/.test(lower);
  const classification = lower.includes('classification');
  const structure = row.id === 'XEN-001', juvenile = row.id === 'XEN-003';
  const rosterUnverified = lower.includes('composition exacte à documenter') || lower.includes('personnages uniques + groupe');
  const contextual = lower.includes('preset') || lower.includes('variante originale') || lower.includes('sur preuve');
  return { sourceLabel: text, category: excluded ? 'excluded' : structure ? 'structure' : juvenile ? 'juvenile' : unique ? 'unique' : equipment ? 'equipment' : civilian ? 'civilian' : classification ? 'classification' : contextual ? 'contextual' : lower === 'élite' ? 'elite' : 'common',
    excludedFromSpawn: excluded || equipment || classification || rosterUnverified, unique, rosterUnverified,
    combatant: !excluded && !equipment && !civilian && !classification && !structure && !juvenile,
    genericReserveAllowed: !excluded && !unique && !equipment && !civilian && !classification && !structure && !juvenile,
    requiresSourcePreset: lower.includes('preset'), originalWarOnly: lower.includes('variante originale') };
}
function species(row) {
  if (row.faction === 'Yautja' || row.faction === 'Matériel Yautja') return 'yautja';
  if (row.faction.includes('Synthétiques')) return 'synthetic';
  if (row.id.startsWith('HUM-')) return 'human';
  if (row.faction === 'Xénomorphes') return 'xeno';
  return 'other'; // Pathogen, Neomorph, Deacon, Trilobite and Eye remain distinct.
}
export const BATTLE_PROFILES = freeze(source.profiles.map(row => ({
  id: row.id, name: row.name, species: species(row), sourceFamily: row.faction, kind: row.kind,
  sharedAlienBaseId: getAlienBaseProfile(row.id)?.id ?? null,
  work: row.work, medium: row.medium, continuity: row.continuity, eligibility: eligibility(row),
  evidence: { status: row.evidenceStatus, fact: row.evidenceFact, sourceIds: [...row.sourceIds],
    urls: [...new Set(row.sourceIds.map(id => sourceIndex.get(id)?.url).filter(Boolean))] },
  design: { role: row.combatRole, groupRule: row.groupRule, compatiblePlaces: row.compatiblePlaces,
    allowedMatchups: row.allowedMatchups, restrictions: row.restrictions, remainingWork: row.missingWork },
  auditCodeStatus: row.codeStatus, visualFidelity1to1Verified: false, renderedAssetVerified: false,
})));

const levelBindings = ['gunnison_forest', 'xenomorph_prime', 'antarctic_pyramid', 'la_rooftops',
  'val_verde_jungle', 'romulus_station', 'charon_rogue_base', 'game_preserve_planet', 'stargazer_facility', 'prey_comanche_territory'];
const biomeHints = ['forest', 'hive', 'temple', 'city', 'jungle', 'station', 'industrial', 'jungle', 'industrial', 'forest',
  'industrial', 'temple', 'hive', 'station', 'jungle', 'temple', 'temple', 'industrial', 'industrial', 'station', 'city',
  'station', 'industrial', 'jungle', 'industrial', 'city', 'industrial', 'station', 'city', 'jungle', 'jungle', 'forest', 'industrial', 'hive'];
export const BATTLE_MAPS = freeze(source.maps.map((row, index) => ({ ...row, name: row.place,
  codeLevelId: levelBindings[index] ?? null, biomeHint: biomeHints[index],
  dimensions: { width: row.width, length: row.length, unit: 'game_unit', status: 'proposed_design_envelope' },
  geometryFidelity: 'not_measured', designOrigin: 'project_adaptation',
})));
export const BATTLE_GROUPS = freeze(source.groups.map(row => ({ ...row })));
export const BATTLE_BUDGETS = freeze(source.budgets.map(row => ({ ...row,
  enemy: { active: row.enemyActive, distant: row.enemyDistant, reserve: row.enemyReserve, total: row.enemyActive + row.enemyDistant + row.enemyReserve },
  ally: { active: row.allyActive, distant: row.allyDistant, reserve: row.allyReserve, total: row.allyActive + row.allyDistant + row.allyReserve },
  populationBasis: 'non_player_combatants', playersCountedSeparately: true, hardwareValidated: false,
})));
export const BATTLE_FRONTS = freeze(source.fronts.map(row => ({ ...row })));
export const BATTLE_BOSSES = freeze(source.bosses.map(row => ({ ...row, renderedAssetVerified: false })));
export const BATTLE_FIDELITY_RULES = freeze(source.fidelityRules.map(row => ({ ...row })));
export const BATTLE_MEDIA_PLACES = freeze(source.mediaPlaces.map(row => ({ ...row })));
export const BATTLE_OPERATIONS = freeze(source.operations.map(row => ({ ...row,
  mode: 'original', scenarioOrigin: 'audit_design_proposal', visualFidelity1to1Verified: false,
  playerSpecies: ['AFF-25', 'AFF-26'].includes(row.id) ? 'human' : 'yautja',
  requiresHumanController: ['AFF-25', 'AFF-26'].includes(row.id),
  runtimeStatus: 'catalogue_configuration_requires_scene_binding',
})));
const indexes = new Map();
function lookup(rows, id, label) {
  if (!indexes.has(rows)) indexes.set(rows, new Map(rows.map(row => [row.id, row])));
  const value = indexes.get(rows).get(id); if (!value) fail(`unknown ${label}: ${id}`); return value;
}
export const getBattleProfile = id => lookup(BATTLE_PROFILES, id, 'profile');
export const getBattleMap = id => lookup(BATTLE_MAPS, id, 'map');
/* Post-audit adaptations (HW-DEC-90/99). The 27 audited operations are unchanged; an adapted
 * operation reuses one of them and declares what it changes. Not a certified reconstruction. */
export const ADAPTED_OPERATIONS = freeze([...source.operations.filter(row => row.id === 'AFF-18').map(base => ({ ...clone(base),
  id: 'ADP-01', baseOperationId: base.id, budgetId: 'EFF-06', title: 'Tobler-9 — la trêve du refuge',
  playerSide: 'Un joueur Yautja, 12 chasseurs alliés PNJ originaux et, sous trêve, 108 survivants armés de Tobler-9 (GRP-52).',
  forceAllocation: null, adaptedFrom: base.id, adaptationDecision: 'HW-DEC-99',
  adaptation: 'Variante d’AFF-18 au budget EFF-06 : même ruche et mêmes réserves ; la trêve avec les survivants est expliquée, révocable, et commence neutre.' })),
...source.operations.filter(row => row.id === 'AFF-27').map(base => ({ ...clone(base), id: 'ADP-02', baseOperationId: base.id, title: 'LV-742 — la nuit des trois armées',
  adaptedFrom: base.id, adaptationDecision: 'Demande de l’auteur du 23 décembre 2026',
  adaptation: 'Bataille scénarisée en quatre actes sur les forces exactes d’AFF-27 : siège du sanctuaire, coupure des deux armées, retournement, puis la Reine. Aucun combattant ajouté.' }))]);
export const PLAYABLE_OPERATIONS = freeze([...BATTLE_OPERATIONS, ...ADAPTED_OPERATIONS]);
export const getBattleOperation = id => lookup(PLAYABLE_OPERATIONS, id, 'operation');
export const getBattleBudget = id => lookup(BATTLE_BUDGETS, id, 'budget');
export const getBattleGroup = id => lookup(BATTLE_GROUPS, id, 'group');
export const getBattleFront = id => lookup(BATTLE_FRONTS, id, 'front');
export const getBattleBoss = id => lookup(BATTLE_BOSSES, id, 'boss');
export function getBattleOperationScene(operationId) {
  const operation = getBattleOperation(operationId), map = getBattleMap(operation.mapId);
  const fallback = { forest: 'gunnison_forest', hive: 'xenomorph_prime', temple: 'antarctic_pyramid',
    city: 'la_rooftops', jungle: 'val_verde_jungle', station: 'romulus_station', industrial: 'stargazer_facility' };
  return { levelId: map.codeLevelId ?? fallback[map.biomeHint], mapId: map.id, mapName: map.name,
    adaptedBiome: map.codeLevelId === null, exactGeometryVerified: false,
    label: `${operation.title} — opération originale${map.codeLevelId ? '' : ', terrain de biome adapté'}` };
}

/** Validate explicit deployments. A named or excluded profile can never become
 * an anonymous reserve template, even in free/crossover play. */
export function validateBattleRoster(deployments, { mode = 'original', works = [], reserve = false } = {}) {
  const errors = [], divergences = [], unique = new Set();
  if (!['original', 'clan_war', 'crossover', 'reconstruction'].includes(mode)) errors.push('unknown scenario mode');
  if (!Array.isArray(deployments)) return { valid: false, errors: ['roster must be an array'] };
  for (const deployment of deployments) {
    let profile;
    try { profile = getBattleProfile(deployment.profileId); } catch { errors.push(`unknown profile ${deployment.profileId}`); continue; }
    const count = deployment.count ?? 1, e = profile.eligibility;
    if (!Number.isInteger(count) || count < 1) errors.push(`${profile.id}: count must be a positive integer`);
    if (e.excludedFromSpawn) errors.push(`${profile.id}: excluded from combat spawn`);
    if (!e.combatant && !['civilian', 'structure', 'life_cycle'].includes(deployment.purpose)) errors.push(`${profile.id}: not a generic combatant`);
    if (reserve && !e.genericReserveAllowed) errors.push(`${profile.id}: cannot enter a generic reserve`);
    if (e.unique) {
      if (count !== 1 || unique.has(profile.id)) errors.push(`${profile.id}: named identity must occur once`);
      unique.add(profile.id);
    }
    if (mode === 'reconstruction' && !works.includes(profile.work)) errors.push(`${profile.id}: work is outside the selected reconstruction`);
    if (e.originalWarOnly && mode === 'reconstruction' && count > 1) errors.push(`${profile.id}: mass warfare is an original variant`);
    if (e.requiresSourcePreset && !works.includes(profile.work)) errors.push(`${profile.id}: source-game preset is required`);
    // A hypothetical mode may allow what a reconstruction refuses, but it says so (REC-007).
    if (mode === 'crossover' && works.length && profile.work && !works.includes(profile.work)) divergences.push(`${profile.id}: from ${profile.work}, outside ${works.join(', ')} (hypothetical crossover)`);
  }
  return { valid: errors.length === 0, errors, divergences };
}

// Conservative adaptation rules, linked to the audit rather than a claim that
// every film prop and scene has been reconstructed. IDs match charactersData.
export const CHARACTER_ARSENAL_RULES = freeze({
  jungle_hunter: { profileId: 'YAU-001', work: 'Predator (1987)', weapons: ['wristblades', 'plasma_caster'], gadgets: ['medicomp', 'cloak', 'thermal_mask', 'audio_lure', 'nuke_gauntlet'], evidenceRules: ['LORE-017', 'FID-AR-01'] },
  city_hunter: { profileId: 'YAU-002', work: 'Predator 2', weapons: ['wristblades', 'combistick', 'smart_disc', 'netgun', 'speargun', 'plasma_caster'], gadgets: ['medicomp', 'cloak', 'thermal_mask', 'nuke_gauntlet'], evidenceRules: ['LORE-017', 'FID-AR-02'] },
  wolf_predator: { profileId: 'YAU-003', work: 'AVP Requiem', weapons: ['wristblades', 'combistick', 'shuriken', 'dual_caster', 'plasma_pistol'], gadgets: ['medicomp', 'cloak', 'thermal_mask', 'acid_solvent'], evidenceRules: ['LORE-014', 'FID-AR-03'] },
  feral_predator: { profileId: 'YAU-004', work: 'Prey', weapons: ['wristblades', 'feral_shield', 'crossbow'], gadgets: ['cloak', 'thermal_mask'], evidenceRules: ['LORE-018', 'FID-AR-04'] },
  alpha_predator: { profileId: 'YAU-005', work: 'Predator: Hunting Grounds', weapons: ['wristblades', 'alpha_sickle'], gadgets: ['medicomp', 'cloak', 'thermal_mask'], evidenceRules: ['LORE-019', 'FID-AR-05'] },
  samurai_predator: { profileId: 'YAU-006', work: 'Predator: Hunting Grounds', weapons: ['wristblades', 'katana'], gadgets: ['medicomp', 'cloak', 'thermal_mask'], evidenceRules: ['LORE-019', 'FID-AR-05'] },
  viking_predator: { profileId: 'YAU-007', work: 'Predator: Hunting Grounds', weapons: ['wristblades', 'viking_axe'], gadgets: ['medicomp', 'cloak', 'thermal_mask'], evidenceRules: ['LORE-019', 'FID-AR-05'] },
});
export function validateCharacterArsenal(characterId, equipment, { mode = 'reconstruction' } = {}) {
  const rule = CHARACTER_ARSENAL_RULES[characterId]; if (!rule) return { valid: false, errors: ['unknown character arsenal'] };
  const items = Array.isArray(equipment) ? equipment : [equipment?.primary, equipment?.secondary, ...(equipment?.gadgets ?? [])].filter(Boolean);
  const allowed = new Set([...rule.weapons, ...rule.gadgets]), known = new Set(ULTIMATE_YAUTJA_ARMORY.map(item => item.id));
  const errors = items.filter(id => !known.has(id)).map(id => `unknown equipment: ${id}`);
  if (mode === 'reconstruction') errors.push(...items.filter(id => !allowed.has(id)).map(id => `${characterId}: ${id} requires an adapted/free loadout`));
  return { valid: errors.length === 0, errors, fidelity1to1Verified: false, rule: clone(rule) };
}

function allocatedCamp(entry, side, playerSpecies) {
  if (side === 'ally') return { id: 'player_clan', species: playerSpecies };
  const group = getBattleGroup(entry.groupId), hint = `${entry.camp ?? ''} ${group.faction}`.toLocaleLowerCase('fr');
  if (/xénom|xenom|ruche/.test(hint)) return { id: 'hive', species: 'xeno' };
  if (/yautja|clan rival/.test(hint) && !/force humaine/.test(hint)) return { id: 'rival_clan', species: 'yautja' };
  return { id: 'human_force', species: 'human' };
}
function proposedAllocation(operation, deploymentPlan = 'authored') {
  if (operation.forceAllocation) return operation.forceAllocation;
  const authored = deploymentPlan === 'authored'
    ? getOriginalMusouFrontPlan(operation.id) : null;
  if (authored) return authored;
  // AFF-06..10 describe exact counts in prose rather than forceAllocation.
  // This is a reviewed translation of those five rows, not a text parser.
  const small = ['AFF-06', 'AFF-07'].includes(operation.id);
  const active = small ? [32, 16, 16] : [48, 32, 24, 24], distant = small ? [32, 48, 48] : [96, 96, 96, 96];
  const troopId = operation.enemyGroupIds[0], commandFront = operation.id === 'AFF-06' ? 2 : operation.id === 'AFF-10' ? 1 : 0;
  const entry = (groupId, npc, unitSize) => ({ groupId, npc, squads: npc / unitSize });
  const placements = (counts, category) => counts.map((npc, index) => {
    const command = category === 'active' && index === commandFront;
    const enemy = [entry(troopId, npc - (command ? 8 : 0), 8)]; if (command) enemy.push(entry('GRP-42', 8, 8));
    let ally = [];
    if (small) { if (category === 'active' && index === 0) ally = [entry('GRP-13', 4, 4)]; if (category === 'distant' && index > 0) ally = [entry('GRP-12', 2, 2)]; }
    else if (category === 'active' && index === 0 || category === 'distant' && index === 2) ally = [entry('GRP-11', 8, 8)];
    else if (category === 'active' && index === 1 || category === 'distant' && index === 3) ally = [entry('GRP-13', 4, 4)];
    return { front: String.fromCharCode(65 + index), enemy, ally };
  });
  return { active: placements(active, 'active'), distant: placements(distant, 'distant'), reserve: [{ front: 'Réserve', enemy: [entry(troopId, small ? 64 : 256, 8)], ally: small ? [] : [entry('GRP-11', 8, 8)] }] };
}
function genericProfile(speciesId, role = 'soldier') {
  return { id: `original_${speciesId}_${role}`, species: speciesId, role,
    actorType: speciesId === 'xeno' ? 'warrior' : speciesId === 'yautja' ? 'clan_hunter' : 'marine',
    maxHp: role === 'officer' ? 480 : speciesId === 'yautja' ? 300 : speciesId === 'xeno' ? 200 : 160,
    damage: role === 'officer' ? 32 : 18, attackInterval: speciesId === 'human' ? 2.4 : 2.0,
    rare: role === 'officer', unique: false, excludedFromSpawn: false, allowedWorks: [], allowedEras: [], allowedFactions: [],
    fidelity: 'original', provenance: 'project battlefield archetype, not a named media individual', visualFidelity1to1Verified: false };
}
function commanderProfile(speciesId, boss) {
  const profile = { ...genericProfile(speciesId, 'officer'), id: `original_commander_${boss.id}`, name: boss.name, unique: true, sourceBossId: boss.id };
  if (boss.id === 'BOS-39') Object.assign(profile, { actorType: 'queen', sourceBossType: 'xenomorph_queen', maxHp: 3000,
    provenance: 'Original LV-742 operation queen; native queen rendering is required, not a renamed Warrior.' });
  if (boss.id === 'BOS-32') Object.assign(profile, { actorType: 'praetorian', sourceBossType: 'praetorian', maxHp: 1200 });
  if (boss.id === 'BOS-33') Object.assign(profile, { actorType: 'spitter', sourceBossType: null });
  return profile;
}

// A new battle may use source-role presets. Legacy checkpoints still reconstruct
// the original generic profiles and exact config digest.
// Affiliation is carried apart from species, role and camp (CTRL-086, HW-DEC-104): a USCM synthetic is
// not Weyland-Yutani, and no USCM–WY opposition exists unless a scene chooses it.
const TEMPLATE_AFFILIATIONS = freeze({ 'GRP-60': 'uscm', 'GRP-53': 'uscm', 'GRP-47': 'uscm', 'GRP-46': 'weyland_yutani', 'GRP-50': 'seegson', 'GRP-52': 'tobler_colony' });
function applySourceSquadProfiles(group, entry, faction, profiles, { legacySourceLinks = false, squadIndex = 0 } = {}) {
  // Dark Descent squads alternate their fourth class (CTRL-084).
  const chosen = entry.groupId === 'GRP-53' ? (squadIndex % 2 ? 'recon' : 'default') : entry.profile;
  const slots = sourceSquadSlots(entry.groupId, chosen, group.units.length, { legacySourceLinks });
  if (!slots) return;
  const preset = (chosen ?? 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  slots.forEach((slot, index) => {
    const id = `source_${faction.id}_${entry.groupId}_${preset}_${index}`;
    if (!profiles.some(profile => profile.id === id)) profiles.push({
      ...genericProfile(slot.species), id, name: slot.sourceRole, species: slot.species,
      actorType: slot.actorType, role: 'soldier', sourceRole: slot.sourceRole,
      sourceTemplateId: entry.groupId, visualStatus: slot.visual,
      ...(slot.catalogueProfileId ? { catalogueProfileId: slot.catalogueProfileId } : {}),
      ...(!legacySourceLinks && TEMPLATE_AFFILIATIONS[entry.groupId] ? { affiliation: TEMPLATE_AFFILIATIONS[entry.groupId] } : {}),
      visualFidelity1to1Verified: false, fidelity: 'adaptation',
      allowedFactions: [faction.id],
      provenance: 'Audit composition mapped to existing identities; visual/actions are not certified as 1:1.'
    });
    group.units[index].profileId = id;
  });
}
function assignSourceCommander(group, boss, speciesId, profiles, slotIndex = 0) {
  const profile = commanderProfile(speciesId, boss);
  if (profiles.some(item => item.id === profile.id)) return false;
  profiles.push(profile);
  if (slotIndex !== 0) group.units[0].officer = false;
  group.units[slotIndex] = { ...group.units[slotIndex], profileId: profile.id, uniqueId: boss.id, officer: true };
  return true;
}

function capDetailedAgents(byFaction, groups, ceiling) {
  const desired = Object.values(byFaction).reduce((sum, allocation) => sum + allocation.active, 0);
  const active = Math.min(desired, ceiling), original = clone(byFaction);
  if (active === desired) return { active, desired, original };
  const rows = Object.entries(byFaction).map(([id, allocation]) => ({ id, allocation, desired: allocation.active,
    quantum: Math.min(allocation.active, Math.max(1, ...groups.filter(group => group.factionId === id).map(group => group.units.length))) }));
  const minimum = rows.reduce((sum, row) => sum + row.quantum, 0);
  if (active < minimum) fail(`detail ceiling ${ceiling} cannot fit one allocated group per faction (${minimum})`);
  for (const row of rows) row.allocation.active = row.quantum;
  let remaining = active - minimum;
  // Prefer complete squads; no individual is split, deleted or moved into a
  // new reserve. These are capacities, while every live ID stays simulated.
  while (remaining > 0) {
    const candidates = rows.filter(row => row.quantum <= remaining && row.allocation.active + row.quantum <= row.desired)
      .sort((a, b) => (b.desired / desired * active - b.allocation.active) - (a.desired / desired * active - a.allocation.active));
    if (!candidates.length) break;
    const row = candidates[0]; row.allocation.active += row.quantum; remaining -= row.quantum;
  }
  while (remaining > 0) {
    const row = rows.filter(row => row.allocation.active < row.desired)
      .sort((a, b) => (b.desired / desired * active - b.allocation.active) - (a.desired / desired * active - a.allocation.active))[0];
    row.allocation.active++; remaining--;
  }
  for (const row of rows) row.allocation.distant = row.allocation.total - row.allocation.reserve - row.allocation.active;
  return { active, desired, original };
}

/** Translate one proposed operation into the persistent simulation contract.
 * Positions are overridable by the actual scene layout; source dimensions are
 * not silently treated as a constructed or certified map. */
const TRUCE_FACTION = 'tobler_survivors';
function truceVariantConfig(adapted, options) {
  const base = getBattleOperationConfig(adapted.baseOperationId, options), budget = getBattleBudget(adapted.budgetId);
  const config = clone(base), rename = id => id.replace(`${adapted.baseOperationId}:`, `${adapted.id}:`);
  const clan = config.groups.filter(group => group.factionId === config.playerFaction);
  const pick = (state, count) => clan.filter(group => group.sourceState === state).slice(0, count);
  // 12 Yautja (4 near, 4 distant, 4 reserve) from the base allocation; the rest of the clan is not deployed here.
  const keptClan = [...pick('active', 2), ...[clan.find(group => group.sourceState === 'distant' && group.frontId === 'front_a'), clan.find(group => group.sourceState === 'distant' && group.frontId === 'front_b')].filter(Boolean), ...pick('reserve', 2)];
  const survivors = [], plan = [['active', 6], ['distant', 16], ['reserve', 5]];
  for (const [state, count] of plan) for (let index = 0; index < count; index++) {
    const id = `${adapted.id}:${TRUCE_FACTION}:${survivors.length}`;
    survivors.push({ id, label: 'Survivants de Tobler-9', factionId: TRUCE_FACTION, frontId: 'front_a', state: state === 'reserve' ? 'reserve' : 'distant', sourceState: state,
      sourceTemplateIds: ['GRP-52'], units: Array.from({ length: 4 }, (_, unit) => ({ id: `${id}:${unit}`, profileId: `original_human_${unit === 0 ? 'officer' : 'soldier'}`, officer: unit === 0 })) });
  }
  config.groups = [...config.groups.filter(group => group.factionId !== config.playerFaction), ...keptClan, ...survivors]
    .map(group => ({ ...group, id: rename(group.id), units: group.units.map(unit => ({ ...unit, id: rename(unit.id) })) }));
  if (!config.profiles.some(profile => profile.id === 'original_human_soldier')) config.profiles.push(genericProfile('human'), genericProfile('human', 'officer'));
  config.factions.push({ id: TRUCE_FACTION, species: 'human', allegiance: 'independent', moraleModel: 'human_morale', label: 'Survivants de Tobler-9' });
  // A scenario truce, not an alliance: neutral with the clan, hostile to the hive.
  config.relations.push({ a: config.playerFaction, b: TRUCE_FACTION, state: 'neutral' },
    ...config.factions.filter(faction => ![config.playerFaction, TRUCE_FACTION].includes(faction.id)).map(faction => ({ a: TRUCE_FACTION, b: faction.id, state: 'hostile' })));
  const raw = clone(base.sourceDetailedBudget.byFaction);
  raw[config.playerFaction] = { active: 4, distant: 4, reserve: 4, total: 12 };
  raw[TRUCE_FACTION] = { active: 24, distant: 64, reserve: 20, total: 108 };
  const allies = raw[config.playerFaction].total + raw[TRUCE_FACTION].total;
  if (allies !== budget.ally.total || raw[config.playerFaction].reserve + raw[TRUCE_FACTION].reserve !== budget.ally.reserve) fail(`${adapted.id}: allies must match ${budget.id}`);
  const enemyTotal = Object.entries(raw).filter(([id]) => ![config.playerFaction, TRUCE_FACTION].includes(id)).reduce((sum, [, row]) => sum + row.total, 0);
  if (enemyTotal !== budget.enemy.total) fail(`${adapted.id}: enemy force must match ${budget.id}`);
  const byFaction = clone(raw), detail = capDetailedAgents(byFaction, config.groups, base.detailBudgetPolicy.maxDetailedAgents);
  Object.assign(config, { id: adapted.id, name: adapted.title, budgetId: budget.id, desiredDetailedBudget: detail.desired,
    sourceDetailedBudget: { budgetId: budget.id, active: detail.desired, byFaction: detail.original },
    adaptedFrom: adapted.baseOperationId, adaptationDecision: adapted.adaptationDecision, adaptation: adapted.adaptation });
  config.budgets = { ...config.budgets, active: detail.active, desiredActive: detail.desired, byFaction };
  config.context = { ...config.context, designOrigin: 'post_audit_adaptation', adaptedFrom: adapted.baseOperationId };
  const spec = createOperationObjectiveSpec(getBattleOperation(adapted.baseOperationId), config);
  config.operationObjectives = { ...spec, id: `${adapted.id}:narrative-v1`, operationId: adapted.id, title: adapted.title };
  return config;
}

/** ADP-02: the exact AFF-27 forces, fronts and budgets under their own identity, with scripted acts. */
function scriptedBattleConfig(adapted, options) {
  const config = clone(getBattleOperationConfig(adapted.baseOperationId, options)), rename = id => id.replace(`${adapted.baseOperationId}:`, `${adapted.id}:`);
  for (const group of config.groups) { group.id = rename(group.id); for (const unit of group.units) unit.id = rename(unit.id); }
  Object.assign(config, { id: adapted.id, name: adapted.title, adaptedFrom: adapted.baseOperationId, adaptationDecision: adapted.adaptationDecision, adaptation: adapted.adaptation });
  config.context = { ...config.context, designOrigin: 'post_audit_adaptation', adaptedFrom: adapted.baseOperationId };
  config.operationObjectives = createOperationObjectiveSpec(getBattleOperation(adapted.id), config);
  return config;
}

export function getBattleOperationConfig(operationId, { playerCount = 1, budgetId, frontPositions, allowHumanController = false,
  maxDetailedAgents = 32, experimentalDetailBudget = false, rosterDetail = 'source',
  deploymentPlan = 'authored', legacySourceLinks = false, legacyBrood = false } = {}) {
  const adapted = ADAPTED_OPERATIONS.find(row => row.id === operationId);
  if (adapted?.id === 'ADP-02') return scriptedBattleConfig(adapted, { playerCount, budgetId, frontPositions, allowHumanController, maxDetailedAgents, experimentalDetailBudget, rosterDetail, deploymentPlan, legacySourceLinks, legacyBrood });
  if (adapted) return truceVariantConfig(adapted, { playerCount, budgetId: undefined, frontPositions, allowHumanController, maxDetailedAgents, experimentalDetailBudget, rosterDetail, deploymentPlan, legacySourceLinks, legacyBrood });
  if (!['source', 'legacy'].includes(rosterDetail)) fail('unknown roster detail policy');
  if (!['authored', 'historical-fallback'].includes(deploymentPlan)) fail('unknown front deployment plan');
  const operation = getBattleOperation(operationId), map = getBattleMap(operation.mapId), frontSpec = getBattleFront(operation.frontId), budget = getBattleBudget(budgetId ?? operation.budgetId);
  if (!Number.isInteger(playerCount) || playerCount < 1 || playerCount > 2) fail('one or two players are required');
  if (!Number.isInteger(maxDetailedAgents) || maxDetailedAgents < 1 || maxDetailedAgents > 512) fail('detail ceiling must be an integer from 1 to 512');
  if (maxDetailedAgents > 32 && experimentalDetailBudget !== true) fail('more than 32 detailed agents requires an explicit experimentalDetailBudget option; hardware performance is unverified');
  if (operation.requiresHumanController && !allowHumanController) fail(`${operation.id}: optional human controller is not implemented by this catalogue`);
  const count = Math.max(3, Math.min(5, budget.fronts)), positions = frontPositions ?? Array.from({ length: count }, (_, index) => [Math.cos(index / count * Math.PI * 2) * 120, Math.sin(index / count * Math.PI * 2) * 120]);
  if (!Array.isArray(positions) || positions.length !== count || positions.some(position => !Array.isArray(position) || position.length !== 2 || position.some(value => !Number.isFinite(value)))) fail(`exactly ${count} finite front positions are required`);
  const playerFaction = 'player_clan', camps = new Map(), forceAllocation = proposedAllocation(operation, deploymentPlan), playerFrontIndex = operationId === 'AFF-27' ? 3 : 0;
  for (const category of ['active', 'distant', 'reserve']) for (const placement of forceAllocation[category]) for (const side of ['enemy', 'ally']) for (const entry of placement[side]) {
    const camp = allocatedCamp(entry, side, operation.playerSpecies); camps.set(camp.id, camp);
  }
  const sides = [...camps.values()].filter(camp => camp.id !== playerFaction);
  const factions = [{ id: playerFaction, species: operation.playerSpecies, allegiance: 'player', moraleModel: operation.playerSpecies === 'human' ? 'human_morale' : 'clan_cohesion' },
    ...sides.map(side => ({ id: side.id, species: side.species, allegiance: 'independent', moraleModel: side.species === 'xeno' ? 'hive_coordination' : side.species === 'yautja' ? 'clan_cohesion' : 'human_morale' }))];
  const relations = factions.flatMap((faction, index) => factions.slice(index + 1).map(other => ({ a: faction.id, b: other.id, state: 'hostile' })));
  const fronts = Array.from({ length: count }, (_, index) => ({ id: `front_${String.fromCharCode(97 + index)}`, label: frontSpec[`front${String.fromCharCode(65 + index)}`] || `Front ${index + 1}`,
    position: [...positions[index]], radius: 15, owner: index === playerFrontIndex ? playerFaction : sides[index % sides.length].id,
    baseHP: 1000, captureThreshold: 100, reinforcementSource: true, criticalFor: index === playerFrontIndex ? [playerFaction] : [] }));
  const routes = [];
  for (let index = 0; index < count; index++) {
    const from = fronts[index], to = fronts[(index + 1) % count];
    routes.push({ id: `route_${index}`, from: from.id, to: to.id, travelSeconds: 20, open: true });
  }
  if (count > 3) routes.push({ id: 'route_cross', from: fronts[0].id, to: fronts[2].id, travelSeconds: 25, open: true });
  const byFaction = Object.fromEntries(factions.map(faction => [faction.id, { active: 0, distant: 0, reserve: 0, total: 0 }]));
  const profiles = [...new Set(factions.map(faction => faction.species))].flatMap(kind => [genericProfile(kind), genericProfile(kind, 'officer')]);
  const groups = [];
  const assignedBosses = new Set();
  for (const category of ['active', 'distant', 'reserve']) for (const placement of forceAllocation[category]) for (const side of ['enemy', 'ally']) for (const entry of placement[side]) {
    const faction = allocatedCamp(entry, side, operation.playerSpecies), allocation = byFaction[faction.id];
    allocation[category] += entry.npc; allocation.total += entry.npc;
    const sizes = Array.from({ length: entry.squads }, (_, index) => Math.floor(entry.npc / entry.squads) + (index < entry.npc % entry.squads ? 1 : 0));
    for (const quantity of sizes) {
      if (!quantity) continue;
      const id = `${operationId}:${faction.id}:${groups.length}`, frontIndex = /^[A-E]$/.test(placement.front) ? placement.front.charCodeAt(0) - 65 : fronts.findIndex(front => front.owner === faction.id);
      const group = { id, factionId: faction.id, frontId: fronts[Math.max(0, frontIndex)]?.id ?? fronts[0].id,
        state: category === 'reserve' ? 'reserve' : 'distant', sourceState: category, sourceTemplateIds: [entry.groupId],
        units: Array.from({ length: quantity }, (_, index) => ({ id: `${id}:${index}`, profileId: `original_${faction.species}_${index === 0 ? 'officer' : 'soldier'}`, officer: index === 0 })) };
      if (rosterDetail === 'source') applySourceSquadProfiles(group, entry, faction, profiles, { legacySourceLinks, squadIndex: groups.filter(item => item.sourceTemplateIds.includes(entry.groupId)).length });
      if (entry.bossId && !assignedBosses.has(entry.bossId)) {
        const boss = getBattleBoss(entry.bossId);
        const slot = rosterDetail === 'source' ? sourceCommanderSlot(entry.groupId, entry.profile, boss.id, quantity) : 0;
        if (assignSourceCommander(group, boss, faction.species, profiles, slot)) {
          // BOS-30 and BOS-31 are distinct original humans across missions.
          // Keep sourceBossId intact, scope the allocated individual's ID.
          if (deploymentPlan === 'authored' && getOriginalMusouFrontPlan(operationId) &&
              ['BOS-30','BOS-31'].includes(boss.id))
            group.units[slot].uniqueId = `${operationId}:${boss.id}`;
          assignedBosses.add(boss.id);
        }
      }
      if (entry.groupId === 'GRP-57') {
        const theta = getBattleProfile('HUM-032'), profile = { ...genericProfile('human', 'officer'), id: 'adapted_theta', name: theta.name, unique: true, fidelity: 'adaptation', sourceProfileId: theta.id };
        if (!profiles.some(item => item.id === profile.id)) profiles.push(profile);
        group.units[0] = { ...group.units[0], profileId: profile.id, uniqueId: 'HUM-032', officer: true };
      }
      groups.push(group);
    }
  }
  // LV-742 brood (HW-DEC-90/97, GRP-05): eight Facehuggers already allocated to the hive reserve
  // wait as eggs in the Queen's chamber. They are moved, not created: totals and reserves are unchanged.
  if (operationId === 'AFF-27' && rosterDetail === 'source' && !legacyBrood) {
    const queenGroup = groups.find(group => group.units.some(unit => unit.uniqueId === 'BOS-39'));
    const donors = groups.filter(group => group.state === 'reserve' && group.sourceTemplateIds.includes('GRP-58') && group.units.length === 8).slice(-8);
    if (queenGroup && donors.length === 8) {
      const eggs = donors.map(group => group.units.pop());
      groups.push({ id: `${operationId}:hive:brood`, label: 'Couvoir de la Reine', factionId: queenGroup.factionId, frontId: queenGroup.frontId,
        reserveOriginId: queenGroup.frontId, state: 'reserve', sourceState: 'reserve', sourceTemplateIds: ['GRP-05'], brood: true,
        allowHeavyFormation: true, units: eggs.map(unit => ({ ...unit, officer: false })) });
    }
  }
  if (rosterDetail === 'source') {
    // Preserve historical faction and budget IDs, but identify synthetic-only
    // camps by their actual species rather than renaming their robots Marines.
    for (const faction of factions.filter(item => item.id !== playerFaction)) {
      const allocated = groups.filter(group => group.factionId === faction.id).flatMap(group => group.units);
      if (allocated.length && allocated.every(unit => profiles.find(profile => profile.id === unit.profileId)?.species === 'synthetic')) {
        faction.species = 'synthetic';
        faction.label = operationId === 'AFF-13' ? 'Working Joes Seegson' : 'Synthétiques Weyland-Yutani';
        faction.simulationLimitation = 'Current tactical morale model is a proxy, not a synthetic protocol simulation.';
      }
    }
    // Working Joes at Sevastopol are not automatically a third anti-xeno army.
    if (operationId === 'AFF-13') {
      const relation = relations.find(item => [item.a, item.b].sort().join('|') === ['hive', 'human_force'].sort().join('|'));
      if (relation) relation.state = 'neutral';
    }
  }
  const enemyTotal = sides.reduce((sum, camp) => sum + byFaction[camp.id].total, 0);
  if (enemyTotal !== budget.enemy.total || byFaction[playerFaction].total !== budget.ally.total) fail('selected budget changes the proposed finite force; explicit reallocation is required');
  if (budget.id !== operation.budgetId) {
    // A lower detail preset keeps every allocated ID/reserve and moves only
    // simulation capacity. It never removes distant troops to improve FPS.
    const original = getBattleBudget(operation.budgetId);
    if (budget.enemy.reserve !== original.enemy.reserve || budget.ally.reserve !== original.ally.reserve) fail('preset would change finite reserves');
    let used = 0;
    sides.forEach((camp, index) => {
      const allocation = byFaction[camp.id], active = index === sides.length - 1 ? budget.enemy.active - used : Math.floor(budget.enemy.active * allocation.total / enemyTotal);
      used += active; allocation.active = active; allocation.distant = allocation.total - allocation.reserve - active;
    });
    byFaction[playerFaction].active = budget.ally.active; byFaction[playerFaction].distant = budget.ally.distant;
  }
  // A commander replaces an allocated opponent. No boss is added on top of the
  // finite force count, and repeated access to this factory does not spawn it.
  for (let index = 0; index < operation.bossIds.length; index++) {
    if (assignedBosses.has(operation.bossIds[index])) continue;
    const boss = getBattleBoss(operation.bossIds[index]);
    const expectedSpecies = rosterDetail === 'source' ? SOURCE_BOSS_SPECIES[boss.id] : null;
    const faction = expectedSpecies ? sides.find(side => side.species === expectedSpecies) ?? sides[index % sides.length] : sides[index % sides.length];
    const preferredTemplate = boss.id === 'BOS-32' ? 'GRP-45' : boss.id === 'BOS-33' ? 'GRP-44'
      : faction.species === 'human' ? 'GRP-42' : faction.species === 'yautja' ? 'GRP-36' : 'GRP-62';
    const group = groups.find(item => item.factionId === faction.id && item.state === 'distant' && item.sourceTemplateIds.includes(preferredTemplate))
      ?? groups.find(item => item.factionId === faction.id && item.state === 'distant');
    if (!group) continue;
    const slot = rosterDetail === 'source' ? sourceCommanderSlot(group.sourceTemplateIds[0], null, boss.id, group.units.length) : 0;
    assignSourceCommander(group, boss, faction.species, profiles, slot);
  }
  const detail = capDetailedAgents(byFaction, groups, maxDetailedAgents);
  const configuration = { id: operationId, name: operation.title, mode: 'original', playerFaction,
    mapId: map.id, levelId: getBattleOperationScene(operationId).levelId, sceneRecommendation: getBattleOperationScene(operationId), frontId: frontSpec.id, budgetId: budget.id,
    context: { era: 'operation_specific', works: [map.continuity], continuities: [operation.continuity], players: playerCount,
      designOrigin: 'audit_operation_proposal', allowAdaptations: true, requiresSceneBinding: true, visualFidelity1to1Verified: false,
       ...(deploymentPlan === 'authored' && getOriginalMusouFrontPlan(operationId)
         ? { frontAllocationProvenance: 'original-audit-front-v1; not canon' } : {}) },
    desiredDetailedBudget: detail.desired, sourceDetailedBudget: { budgetId: budget.id, active: detail.desired, byFaction: detail.original },
    detailBudgetPolicy: { maxDetailedAgents, capped: detail.active < detail.desired, experimental: maxDetailedAgents > 32, hardwareProfiled: false },
    detailedBudgetNotice: `Plafond provisoire : ${detail.active} combattants proches ; proposition source : ${detail.desired}. Les unités excédentaires restent simulées à distance. Performances sur matériel non mesurées.`,
    factions, relations, budgets: { active: detail.active, desiredActive: detail.desired, maxDetailedAgents, byFaction, spawnInterval: 8,
      // A finite eight-member group must fit one announced arrival. Otherwise
      // every such reserve is rejected before it can use its physical source.
      arrivalsPerTick: Math.max(4, ...groups.filter(group => group.state === 'reserve').map(group => group.units.length)) },
    fronts, routes, profiles, groups,
    objectives: { externalVictory: true, captureFronts: fronts.filter((front, index) => index !== playerFrontIndex).map(front => front.id), killCommanders: [], evacuateGroups: [], loseFronts: [fronts[playerFrontIndex].id], defeatGraceSeconds: 30 },
    sourceObjectives: { objectives: operation.objectives, victory: operation.victory, defeat: operation.defeat,
      reinforcementRules: operation.reinforcementRules, parallelConsequences: operation.parallelConsequences, acceptance: operation.acceptance },
    adaptation: 'Original operation adapted from the audit. Physical objectives and narrative strategies are executed by OperationObjectives; source prose and visual-fidelity limits remain separate.',
    provenance: clone(BATTLE_CATALOG_PROVENANCE) };
  configuration.operationObjectives = createOperationObjectiveSpec(operation, configuration);
  return configuration;
}

/** Structural coverage is distinct from executing every gameplay acceptance. */
export function validateBattleCatalog() {
  const errors = [];
  for (const [name, rows] of Object.entries({ profiles: BATTLE_PROFILES, maps: BATTLE_MAPS, operations: BATTLE_OPERATIONS, groups: BATTLE_GROUPS, budgets: BATTLE_BUDGETS, fronts: BATTLE_FRONTS, bosses: BATTLE_BOSSES })) {
    if (new Set(rows.map(row => row.id)).size !== rows.length) errors.push(`${name}: duplicate IDs`);
  }
  for (const profile of BATTLE_PROFILES) for (const id of profile.evidence.sourceIds) if (!sourceIndex.has(id)) errors.push(`${profile.id}: missing source ${id}`);
  for (const operation of BATTLE_OPERATIONS) {
    for (const [getter, id] of [[getBattleMap, operation.mapId], [getBattleFront, operation.frontId], [getBattleBudget, operation.budgetId], ...operation.alliedGroupIds.map(id => [getBattleGroup, id]), ...operation.enemyGroupIds.map(id => [getBattleGroup, id]), ...operation.bossIds.map(id => [getBattleBoss, id])]) {
      try { getter(id); } catch { errors.push(`${operation.id}: unresolved reference ${id}`); }
    }
  }
  for (const budget of BATTLE_BUDGETS) for (const side of ['enemy', 'ally']) if (Object.values(budget[side]).some(value => !Number.isInteger(value) || value < 0)) errors.push(`${budget.id}: invalid ${side} allocation`);
  return { valid: errors.length === 0, errors, counts: { profiles: BATTLE_PROFILES.length, maps: BATTLE_MAPS.length, operations: BATTLE_OPERATIONS.length, groups: BATTLE_GROUPS.length, budgets: BATTLE_BUDGETS.length, fronts: BATTLE_FRONTS.length, sources: BATTLE_SOURCES.length } };
}
