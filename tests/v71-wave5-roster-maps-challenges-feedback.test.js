import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { Player } from '../js/entities/Player.js';
import { BossManager } from '../js/entities/Bosses.js';
import { AudioEngine } from '../js/engine/AudioEngine.js';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';
import {
  BOSS_TROPHY_RELICS,
  HUNT_CHALLENGES,
  applyTrophyRelicToPlayer,
  isRelicUnlocked
} from '../js/engine/HuntChallenges.js';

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
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => ({ buffer: null, loop: false, connect() {}, start() {}, stop() {} })
  };
}

const silentAudio = new Proxy({}, { get: () => () => {} });

test('Wave 5 adds 6 Yautja_Base hunters (36 total) with bounded 3D meshes and clean disposal', () => {
  assert.ok(PLAYABLE_HUNTERS_DATA.length >= 36);
  const newIds = ['cleopatra_predator', 'anubis_predator', 'valkyrie_predator', 'pirate_predator', 'lord_predator', 'big_mama_predator'];
  for (const id of newIds) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing hunter ${id}`);
    assert.ok(Array.isArray(data.yautjaBaseRefs) && data.yautjaBaseRefs.length >= 1, `${id} must resolve in Yautja_Base`);
    assert.equal(data.reference.fidelity1to1Verified, false);

    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    let meshes = 0;
    player.mesh.traverse(obj => { if (obj.isMesh) meshes++; });
    assert.ok(meshes > 5 && meshes < 70, `${id} meshes=${meshes}`);
    player.dispose();
    assert.equal(scene.children.length, 0);
  }
});

test('Wave 5 adds 4 canonical 6-sector maps (44 total) with solid landmark colliders', () => {
  assert.ok(LEVELS_DATA.length >= 44);
  const newMapIds = ['phg_overgrowth_jungle', 'phg_backwater_swamp', 'phg_excavation_mines', 'bloodshed_arena_underground'];
  for (const id of newMapIds) {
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

test('Wave 5 expands Boss Trophy Relics to 8 (Grendel & Kalisk) and Clan Hunt Challenges to 14+', () => {
  assert.ok(BOSS_TROPHY_RELICS.length >= 8);
  assert.ok(HUNT_CHALLENGES.length >= 14);
  assert.equal(isRelicUnlocked('grendel_warlord_helm', 11), false);
  assert.equal(isRelicUnlocked('grendel_warlord_helm', 12), true);
  assert.equal(isRelicUnlocked('kalisk_apex_heart', 19), false);
  assert.equal(isRelicUnlocked('kalisk_apex_heart', 20), true);

  const scene = new THREE.Scene();
  const player = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const baseHp = player.maxHp;
  const applied = applyTrophyRelicToPlayer(player, 'kalisk_apex_heart', { trophyCount: 25, isBattleSimulation: false });
  assert.equal(applied.id, 'kalisk_apex_heart');
  assert.equal(player.maxHp, baseHp + 200);
  assert.equal(player.relicStaminaRegenMult, 1.20);
  player.dispose();

  const simPlayer = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const bypass = applyTrophyRelicToPlayer(simPlayer, 'grendel_warlord_helm', { trophyCount: 25, isBattleSimulation: true });
  assert.equal(bypass.id, 'none', 'Contract #3 bypasses trophy relics on BattleSimulation');
  simPlayer.dispose();
});

test('Boss Phase Surge & Combo Tier Milestone SFX/VFX trigger cleanly on phase transition', () => {
  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isMuted = false;

  const scene = new THREE.Scene();
  const ps = new ParticleSystem(scene);
  const bosses = new BossManager(scene, audio);
  const phases = [];
  bosses.onPhaseChanged = info => {
    phases.push(info.phase);
    audio.playBossPhaseSurge(info.phase);
    ps.emitBossPhaseShockwave(bosses.activeBoss.mesh.position, info.phase, 20);
  };

  const boss = bosses.spawnBoss('grendel_king_boss', new THREE.Vector3(0, 0, 0));
  const beforeOsc = ctx.stats.oscCount;
  bosses.takeDamage(boss.maxHp * 0.4, null, { cause: 'heavy' }); // enters phase 2
  assert.deepEqual(phases, [2]);
  assert.ok(ctx.stats.oscCount >= beforeOsc + 2, 'Phase 2 triggers procedural surge SFX');
  assert.equal(ps.particles.length, 20, 'Phase 2 emits radial shockwave particles');

  audio.playComboTierMilestone(50);
  ps.emitComboMilestoneBurst(new THREE.Vector3(2, 0, 2), 14);
  assert.equal(ps.particles.length, 34);

  bosses.clear();
  ps.clear();
});
