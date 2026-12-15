import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { CHARACTERS_DATA, EXTENDED_HUNTERS_DATA, PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { BOSS_REGISTRY, bossAllowedInLevel } from '../js/data/BossRegistry.js';
import { getBossCombatPattern } from '../js/data/BossCombatPatterns.js';
import { BossManager, BOSS_FOOTPRINT_LIMITS } from '../js/entities/Bosses.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { Player } from '../js/entities/Player.js';
import { AudioEngine } from '../js/engine/AudioEngine.js';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';
import {
  BOSS_TROPHY_RELICS,
  HUNT_CHALLENGES,
  applyTrophyRelicToPlayer,
  getHuntChallenge,
  isRelicUnlocked
} from '../js/engine/HuntChallenges.js';
import {
  WEAPON_ATTRIBUTE_RUNES,
  applyWeaponRuneHit,
  getWeaponRune
} from '../js/engine/WeaponAttributeRunes.js';
import { UIManager, bossHUDLabel } from '../js/ui/UIManager.js';

function createMockAudioContext() {
  let oscCount = 0;
  const param = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  return {
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    get stats() { return { oscCount }; },
    createGain: () => ({ gain: param(), connect() {} }),
    createOscillator: () => {
      oscCount++;
      return { type: 'sine', frequency: param(), connect() {}, start() {}, stop() {} };
    },
    createBiquadFilter: () => ({ type: 'bandpass', frequency: param(), Q: param(), connect() {} }),
    createBuffer: (_ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => ({ buffer: null, loop: false, connect() {}, start() {}, stop() {} })
  };
}

const silentAudio = new Proxy({}, { get: () => () => {} });

test('Wave 8 reaches 54 playable hunters with 6 new Yautja_Base legends and clean 3D disposal', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.ok(EXTENDED_HUNTERS_DATA.length >= 47);
  assert.ok(PLAYABLE_HUNTERS_DATA.length >= 54);

  const ui = Object.create(UIManager.prototype);
  const expectations = [
    ['spartan_predator', 'game'],
    ['smiley_predator', 'comic'],
    ['top_knot_predator', 'comic'],
    ['exiled_predator', 'game'],
    ['jotun_predator', 'game'],
    ['hive_wars_predator', 'comic']
  ];

  for (const [id, expectedBucket] of expectations) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing hunter ${id}`);
    assert.equal(data.reference.fidelity1to1Verified, false);
    assert.ok(Array.isArray(data.yautjaBaseRefs) && data.yautjaBaseRefs.length >= 1, `${id} must bind to Yautja_Base`);
    assert.equal(ui._hunterFilterBucket(data), expectedBucket, `${id} bucket mismatch`);

    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    let meshes = 0;
    player.mesh.traverse(obj => { if (obj.isMesh) meshes++; });
    assert.ok(meshes > 5 && meshes < 70, `${id} meshes=${meshes}`);
    player.dispose();
    assert.equal(scene.children.length, 0);
  }
});

test('Wave 8 adds Boss #35 Stone Heart (Concrete Jungle) with cyber-juggernaut-slam and bounded footprint', () => {
  assert.ok(Object.keys(BOSS_REGISTRY).length >= 35);
  assert.equal(getBossCombatPattern('stone_heart_boss').mechanic, 'cyber-juggernaut-slam');
  assert.equal(bossAllowedInLevel('stone_heart_boss', 'new_way_city_1930'), true);
  assert.equal(bossAllowedInLevel('stone_heart_boss', 'new_way_city_neonopolis'), true);
  assert.equal(bossHUDLabel({ type: 'stone_heart_boss' }), 'STONE HEART — COLOSSE CYBERNÉTIQUE');

  const scene = new THREE.Scene();
  const manager = new BossManager(scene, silentAudio);
  const boss = manager.spawnBoss('stone_heart_boss', new THREE.Vector3(0, 0, 0));
  assert.ok(boss.footprintRadius >= BOSS_FOOTPRINT_LIMITS.min && boss.footprintRadius <= BOSS_FOOTPRINT_LIMITS.max);
  manager.clear();
  assert.equal(scene.children.length, 0);
});

test('Wave 8 reaches 54 canonical 6-sector maps (New Way 1930, Mayan Ruins, Midnight, Felicity) with landmark colliders', () => {
  assert.ok(LEVELS_DATA.length >= 54);
  for (const id of ['new_way_city_1930', 'cod_ghosts_mayan_ruins', 'midnight_colony_world', 'felicity_mining_outpost']) {
    const level = LEVELS_DATA.find(l => l.id === id);
    assert.ok(level, `Missing map ${id}`);
    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    env.buildLevelEnvironment({ ...level, battlefield: true });
    assert.ok(env.battlefieldLayout?.sectors?.length >= 4 && env.battlefieldLayout?.sectors?.length <= 9, `${id} must build 4..9 varied sectors`);
    assert.ok(env.colliders.length >= 2, `${id} must register landmark colliders`);
    env.clearEnvironment();
  }
});

test('Wave 8 expands Relics (10), Forged Runes (9), Clan Challenges (22), and Stone Heart / Kinetic SFX & VFX', () => {
  assert.ok(BOSS_TROPHY_RELICS.length >= 10);
  assert.ok(WEAPON_ATTRIBUTE_RUNES.length >= 9);
  assert.ok(HUNT_CHALLENGES.length >= 22);

  assert.equal(isRelicUnlocked('mad_predator_mask', 13), false);
  assert.equal(isRelicUnlocked('mad_predator_mask', 14), true);
  assert.equal(isRelicUnlocked('hybrid_king_crown', 23), false);
  assert.equal(isRelicUnlocked('hybrid_king_crown', 24), true);

  for (const id of ['new_way_1930_stone_heart', 'mayan_ruins_spartan_trial', 'midnight_eclipse_jotun', 'felicity_hive_purge']) {
    assert.ok(getHuntChallenge(id), `Missing Wave 8 challenge ${id}`);
  }

  const scene = new THREE.Scene();
  const player = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const baseSpeed = player.moveSpeed;
  const appliedMask = applyTrophyRelicToPlayer(player, 'mad_predator_mask', { trophyCount: 16, isBattleSimulation: false });
  assert.equal(appliedMask.id, 'mad_predator_mask');
  assert.ok(player.moveSpeed > baseSpeed, 'Mad Predator mask increases hunt movement speed');

  const simPlayer = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const simSpeed = simPlayer.moveSpeed;
  assert.equal(applyTrophyRelicToPlayer(simPlayer, 'mad_predator_mask', { trophyCount: 30, isBattleSimulation: true }).id, 'none');
  assert.equal(simPlayer.moveSpeed, simSpeed, 'Contract #3 bypasses relics on BattleSimulation');
  player.dispose();
  simPlayer.dispose();

  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isMuted = false;

  const ps = new ParticleSystem(scene);

  const kineticTarget = { hp: 200, isStunned: false, stunTimer: 0, mesh: { position: new THREE.Vector3(2, 0, -2) } };
  const kineticHit = applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('kinetic_shock_edge') },
    target: kineticTarget,
    baseDamage: 150,
    targetKind: 'xenomorph',
    particles: ps,
    audio
  });
  assert.equal(kineticHit.statusApplied, 'kinetic');
  assert.equal(kineticHit.bonusDamage, 15);
  assert.equal(kineticTarget.isStunned, true);
  assert.equal(ps.particles.length, 14);

  const solarPlayer = {
    fidelityMode: 'adapted',
    musouEnergy: 20, maxMusouEnergy: 100,
    energy: 30, maxEnergy: 100,
    equippedWeaponRune: getWeaponRune('solar_overcharge_core')
  };
  const solarHit = applyWeaponRuneHit({
    player: solarPlayer,
    target: { hp: 200, mesh: { position: new THREE.Vector3(1, 0, 1) } },
    baseDamage: 140,
    targetKind: 'xenomorph',
    particles: ps,
    audio
  });
  assert.equal(solarHit.statusApplied, 'solar');
  assert.equal(solarPlayer.musouEnergy, 26);
  assert.equal(solarPlayer.energy, 35);

  // Contract #3 bypass
  assert.equal(applyWeaponRuneHit({
    player: solarPlayer,
    target: { hp: 200 },
    baseDamage: 140,
    isBattleSimulation: true
  }).runeId, 'none');

  const beforeSlam = ctx.stats.oscCount;
  audio.playCyberJuggernautSlam();
  assert.ok(ctx.stats.oscCount >= beforeSlam + 2);
  ps.clear();
  ps.emitCyberJuggernautBurst(new THREE.Vector3(0, 0, 0), 22);
  assert.equal(ps.particles.length, 22);
  ps.clear();
});
