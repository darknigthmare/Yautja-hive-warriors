import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  PLAYABLE_HUNTERS_DATA,
  YAUTJA_BASE_AUTHORITY,
  YAUTJA_BASE_REGISTRY,
  resolveYautjaBaseBiomask,
  resolveYautjaBaseVehicle,
  resolveYautjaBaseLocation,
  resolveYautjaBaseBoss,
  getYautjaBaseSharedArsenalLinks,
  getYautjaBaseSharedArsenalCandidate
} from '../js/data/charactersData.js';
import { HUNTER_WEAPON_PROFILES, resolveHunterLoadout } from '../js/data/hunterArsenal.js';
import { hunterCombatStyle } from '../js/data/hunterCombatStyles.js';
import { hunterMusouProfile } from '../js/data/hunterMusouProfiles.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { BOSS_COMBAT_PATTERNS } from '../js/data/BossCombatPatterns.js';
import {
  CANONICAL_SHIP_IDS,
  CANONICAL_POD_IDS,
  resolveCanonicalInsertion,
  getCanonicalCraftSpec
} from '../js/data/CanonicalInsertions.js';
import { createInsertionCraftModel } from '../js/graphics/InsertionVariants.js';
import { createHunterWeaponGeometry } from '../js/graphics/HunterModel.js';
import { MAP_STAGE_NARRATIVES, resolveSectorNarrative } from '../js/data/BattlefieldStageNarratives.js';
import { eraSupportFor } from '../js/data/EraSupport.js';
import { sectorSupportPlan } from '../js/data/LevelEncounterPolicy.js';
import { REFERENCE_LEVEL_MECHANISMS } from '../js/data/ReferenceLevelMechanisms.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { BossManager, resolveBossSpawnAudioCue } from '../js/entities/Bosses.js';
import { Player } from '../js/entities/Player.js';
import { AudioEngine } from '../js/engine/AudioEngine.js';
import { disposeObject } from '../js/engine/SceneResources.js';
import { getHunterIllustration, getBiomeIllustration, getDedicatedTacticalIcon } from '../js/ui/ModernAaaVisualAssets.js';
import { bossHUDLabel } from '../js/ui/UIManager.js';

const silentAudio = new Proxy({}, { get: () => () => {} });

const V92_HUNTER_IDS = [
  'lost_tribe_guardian', 'lost_tribe_warrior', 'lost_tribe_boar', 'lost_tribe_shaman',
  'lost_tribe_snake', 'lost_tribe_stalker', 'lost_tribe_armored', 'lost_tribe_scout',
  'kalakta_elder_predator', 'yaquita_wounded_predator', 'ny_ytap_battlemaster_predator',
  'wakanda_prince_predator', 'njohrr_badlands_predator', 'claw_avp2010_predator',
  'overkill_predator', 'sister_midnight_predator'
];

const V92_MAP_IDS = [
  'lv1201_primal_ruins', 'new_way_south_point_docks', 'avp_snes_waterfall_hive',
  'evolution_berserker_arena', 'gunnison_hospital_cemetery', 'badlands_kalisk_gorge'
];

const V92_BOSS_IDS = [
  'grid_alpha_xenomorph', 'specimen_six_alpha', 'river_ghost_stalker', 'snes_crocodile_xenomorph'
];

const V92_SHIP_IDS = ['badlands_skiff', 'kok_aerial_craft', 'avp_clan_ship'];

function createMockAudioContext() {
  let nodes = 0;
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  return {
    currentTime: 1.0,
    sampleRate: 44100,
    state: 'running',
    get nodes() { return nodes; },
    createGain() { return { gain: param(), connect() {} }; },
    createBiquadFilter() { return { type: 'bandpass', frequency: param(), Q: param(), connect() {} }; },
    createOscillator() { nodes++; return { type: 'sine', frequency: param(), connect() {}, start() {}, stop() {} }; },
    createBuffer(_c, len) { return { getChannelData: () => new Float32Array(len) }; },
    createBufferSource() { nodes++; return { buffer: null, playbackRate: param(), connect() {}, start() {}, stop() {} }; }
  };
}

test('v92.0 Snapshot & Resolvers: 1,071 entities pinned to 32018b8 with biomask, vehicle, location, boss & shared-arsenal resolvers', () => {
  assert.equal(YAUTJA_BASE_AUTHORITY.commit, '32018b8d4240b2ec550cffc3c40d43a3d111c01f');
  assert.equal(YAUTJA_BASE_AUTHORITY.datasetSha256, '5b7f2d65cea9503b6704b4a1a970629bdf2114500ad09d6e7d8008b42a531123');
  assert.equal(YAUTJA_BASE_AUTHORITY.visualFidelityVerified, false);
  assert.equal(YAUTJA_BASE_REGISTRY.size, 1071);
  assert.equal(YAUTJA_BASE_REGISTRY.worksCount, 179);
  assert.equal(YAUTJA_BASE_REGISTRY.sourcesCount, 206);

  assert.ok(resolveYautjaBaseBiomask('jungle_hunter')?.id);
  assert.ok(resolveYautjaBaseBiomask('lost_tribe_guardian')?.id);
  assert.ok(resolveYautjaBaseVehicle('badlands_skiff')?.id);
  assert.ok(resolveYautjaBaseVehicle('kok_aerial_craft')?.id);
  assert.ok(resolveYautjaBaseVehicle('avp_clan_ship')?.id);
  for (const mapId of V92_MAP_IDS) {
    assert.ok(resolveYautjaBaseLocation(mapId)?.id, `Missing Yautja_Base location link for ${mapId}`);
  }
  for (const bossId of V92_BOSS_IDS) {
    assert.ok(resolveYautjaBaseBoss(bossId)?.id, `Missing Yautja_Base boss link for ${bossId}`);
  }
  assert.equal(getYautjaBaseSharedArsenalLinks().length, 8);
  assert.ok(getYautjaBaseSharedArsenalCandidate('single_scythe')?.entity?.id);
  assert.equal(resolveYautjaBaseBiomask('__proto__'), null);
  assert.equal(resolveYautjaBaseVehicle('constructor'), null);
});

test('v92.0 Playable Hunters (v92 additions verified inside complete 200-hunter roster): Lost Tribe + Rage/Rift/Badlands/AVP hunters have distinct kits, portraits, meshes & clean disposal', () => {
  assert.equal(PLAYABLE_HUNTERS_DATA.length, 200);
  for (const id of V92_HUNTER_IDS) {
    const hunter = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(hunter, `Missing v92 hunter ${id}`);
    assert.equal(hunter.reference.fidelity1to1Verified, false);
    assert.ok(hunter.yautjaBaseRefs.length >= 1, `${id} must bind to Yautja_Base`);
    assert.equal(resolveHunterLoadout(id, { fidelityMode: 'faithful' }).referenceKnown, true);
    assert.equal(hunterCombatStyle(id).fidelity1to1Verified, false);
    assert.equal(hunterMusouProfile(id).fidelity1to1Verified, false);
    assert.match(getHunterIllustration(id), /viewBox="0 0 240 240"/);

    const scene = new THREE.Scene();
    const player = new Player(scene, hunter, silentAudio);
    player.dispose();
    assert.equal(scene.children.length, 0, `${id} leaked scene nodes on dispose`);
  }
});

test('v92.0 Armory Weapons & SFX: broadsword & nanovibronic_disc build sculpted meshes, execute cleanly and synthesize Web Audio cues', () => {
  assert.ok(HUNTER_WEAPON_PROFILES.broadsword);
  assert.ok(HUNTER_WEAPON_PROFILES.nanovibronic_disc);
  assert.match(getDedicatedTacticalIcon('broadsword'), /viewBox="0 0 64 64"/);
  assert.match(getDedicatedTacticalIcon('nanovibronic_disc'), /viewBox="0 0 64 64"/);

  for (const wId of ['broadsword', 'nanovibronic_disc']) {
    const geo = createHunterWeaponGeometry(wId);
    assert.ok(geo.attributes.position.count > 24, `${wId} geometry must have vertices`);
    assert.ok(geo.attributes.position.array.every(Number.isFinite));
    geo.dispose();
  }

  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isInitialized = true;
  audio.isMuted = false;

  for (const fn of ['playBroadswordCleave', 'playNanovibronicDiscThrow', 'playTargetingLaserLock']) {
    const before = ctx.nodes;
    audio[fn]();
    assert.ok(ctx.nodes > before, `${fn} must schedule Web Audio nodes`);
  }

  const scene = new THREE.Scene();
  const kalakta = PLAYABLE_HUNTERS_DATA.find(h => h.id === 'kalakta_elder_predator');
  const player = new Player(scene, kalakta, audio);
  player.applyLoadout({ fidelityMode: 'adapted', primary: 'broadsword', secondary: 'nanovibronic_disc' });
  player.activeWeapon = 'nanovibronic_disc';
  assert.equal(player.getWeaponState().actionMethod, 'throwSmartDisc');
  const disc = player.throwSmartDisc(null);
  assert.ok(disc && disc.variant === 'nanovibronic' && disc.speed === 52);
  player.activeWeapon = 'broadsword';
  const hit = player.lightAttack();
  assert.ok(hit && hit.damage > 0);
  player.dispose();
});

test('v92.0 Canonical Insertion Ships (7 -> 10 crafts): Badlands Skiff, KoK Aerial Craft & AVP Clan Ship build with >=4.3m clearance & clean disposal', () => {
  assert.equal(CANONICAL_SHIP_IDS.length, 7);
  assert.equal(CANONICAL_POD_IDS.length, 3);
  assert.equal(resolveCanonicalInsertion({ level: { id: 'genna_badlands' } }), 'badlands_skiff');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'badlands_kalisk_gorge' } }), 'badlands_skiff');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'kok_pacific_airfield' } }), 'kok_aerial_craft');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'lv1201_primal_ruins' } }), 'avp_clan_ship');

  for (const id of V92_SHIP_IDS) {
    const spec = getCanonicalCraftSpec(id);
    assert.equal(spec.fidelity1to1Verified, false);
    const model = createInsertionCraftModel(id);
    model.group.updateMatrixWorld(true);
    const belly = new THREE.Box3().setFromObject(model.visual).min.y;
    assert.ok(belly - model.seatPosition.y >= 4.3, `${id} clearance ${(belly - model.seatPosition.y).toFixed(2)}m < 4.3m`);
    model.updateOpening(1);
    model.updateDeparture(3);
    model.group.updateMatrixWorld(true);
    assert.ok(new THREE.Box3().setFromObject(model.group).min.y > model.hoverHeight + 10);
    disposeObject(model.group);
  }
});

test('v92.0 New Maps (66 -> 72) & Sculpted Non-Boxy Bosses (42 -> 46): narratives, era support, biome SVGs, species roars & disposal', () => {
  assert.equal(LEVELS_DATA.length, 72);
  assert.equal(Object.keys(BOSS_REGISTRY).length, 46);

  assert.equal(eraSupportFor('gunnison_hospital_cemetery').air?.id, 'blackhawk');
  assert.equal(sectorSupportPlan('gunnison_hospital_cemetery', 1).nationalGuard, 4);
  assert.equal(sectorSupportPlan('new_way_south_point_docks', 1).syntheticProfile, 'weyland_combat');

  for (const mapId of V92_MAP_IDS) {
    const lvl = LEVELS_DATA.find(l => l.id === mapId);
    assert.ok(lvl, `Missing v92 map ${mapId}`);
    assert.match(getBiomeIllustration(mapId), /viewBox="0 0 320 180"/);
    assert.ok(REFERENCE_LEVEL_MECHANISMS[mapId]);
    const narrativeStages = MAP_STAGE_NARRATIVES[mapId];
    assert.ok(Array.isArray(narrativeStages) && narrativeStages.length >= 5, `${mapId} narrative stages missing`);
    assert.ok(resolveSectorNarrative(lvl, lvl.environmentType, 0, narrativeStages.length)?.name);

    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    env.buildLevelEnvironment({ ...lvl, battlefield: true });
    assert.ok(env.battlefieldLayout?.sectors?.length >= 5);
    env.clearEnvironment();
    assert.equal(scene.children.length, 0);
  }

  for (const bossId of V92_BOSS_IDS) {
    assert.ok(BOSS_REGISTRY[bossId]);
    assert.ok(BOSS_COMBAT_PATTERNS[bossId]);
    assert.ok(bossHUDLabel({ type: bossId }).length > 5);

    const cue = resolveBossSpawnAudioCue(bossId);
    assert.notEqual(cue, 'playYautjaRoar', `${bossId} non-Yautja boss must not use Yautja roar`);

    const scene = new THREE.Scene();
    const mgr = new BossManager(scene, silentAudio);
    const boss = mgr.spawnBoss(bossId, new THREE.Vector3(0, 0, -24));
    assert.ok(boss && boss.mesh);
    let boxCount = 0;
    let triangles = 0;
    boss.mesh.traverse(node => {
      if (!node.isMesh) return;
      triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3;
      if (node.geometry?.type === 'BoxGeometry') boxCount++;
    });
    // Parts are merged by material: detail is counted in triangles, draw calls stay few.
    assert.ok(triangles > 10000, `${bossId} sculpted triangles ${triangles}`);
    assert.equal(boxCount, 0, `${bossId} must use zero BoxGeometry primitives`);
    mgr.clear();
    assert.equal(scene.children.length, 0);
  }
});
