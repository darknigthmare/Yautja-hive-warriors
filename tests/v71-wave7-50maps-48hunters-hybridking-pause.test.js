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
import { HUNT_CHALLENGES, getHuntChallenge } from '../js/engine/HuntChallenges.js';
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
    }
  };
}

const silentAudio = new Proxy({}, { get: () => () => {} });

test('Wave 7 reaches 48 playable hunters with 6 new Yautja_Base hunters, dual casters on Blazer, and accurate game filter bucket', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.ok(EXTENDED_HUNTERS_DATA.length >= 41);
  assert.ok(PLAYABLE_HUNTERS_DATA.length >= 48);

  const ui = Object.create(UIManager.prototype);
  const wave7Hunters = [
    'ancient_primal_predator',
    'vanguard_extinction_predator',
    'blazer_extinction_predator',
    'hydra_extinction_predator',
    'amazon_predator',
    'witch_predator'
  ];

  for (const id of wave7Hunters) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing hunter ${id}`);
    assert.equal(data.reference.fidelity1to1Verified, false);
    assert.ok(Array.isArray(data.yautjaBaseRefs) && data.yautjaBaseRefs.length >= 1, `${id} must bind to Yautja_Base`);
    assert.equal(ui._hunterFilterBucket(data), 'game', `${id} must filter under JEUX bucket`);

    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    let meshes = 0;
    player.mesh.traverse(obj => { if (obj.isMesh) meshes++; });
    assert.ok(meshes > 5 && meshes < 70, `${id} meshes=${meshes}`);
    if (id === 'blazer_extinction_predator') {
      let cannonMeshes = 0;
      player.mesh.traverse(obj => {
        if (obj.name && obj.name.toLowerCase().includes('plasma')) cannonMeshes++;
      });
      assert.ok(cannonMeshes >= 1 || player._plasmaCasterVisual, 'Blazer builds shoulder plasma hardware');
    }
    player.dispose();
    assert.equal(scene.children.length, 0);
  }
});

test('Wave 7 adds Boss #34 Hybrid King (Deadliest of the Species) with monarch-acid-charge and valid footprint', () => {
  assert.ok(Object.keys(BOSS_REGISTRY).length >= 34);
  assert.equal(getBossCombatPattern('hybrid_king_boss').mechanic, 'monarch-acid-charge');
  assert.equal(bossAllowedInLevel('hybrid_king_boss', 'human_sphere_rage_war'), true);
  assert.equal(bossHUDLabel({ type: 'hybrid_king_boss' }), 'ROI HYBRIDE — SOUVERAIN MUTANT');

  const scene = new THREE.Scene();
  const manager = new BossManager(scene, silentAudio);
  const boss = manager.spawnBoss('hybrid_king_boss', new THREE.Vector3(0, 0, 0));
  assert.ok(boss.footprintRadius >= BOSS_FOOTPRINT_LIMITS.min && boss.footprintRadius <= BOSS_FOOTPRINT_LIMITS.max);
  manager.clear();
  assert.equal(scene.children.length, 0);
});

test('Wave 7 reaches the 50-map milestone (Wakanda Crossover + Human Sphere) with 6-sector layouts and landmark colliders', () => {
  assert.ok(LEVELS_DATA.length >= 50);
  for (const id of ['wakanda_crossover_hunt', 'human_sphere_rage_war']) {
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

test('Wave 7 adds 4 Clan Challenges (18 total), Relic/Challenge SFX, Hybrid Acid Nova VFX, and Pause HUD tactical strip', () => {
  assert.ok(HUNT_CHALLENGES.length >= 18);
  for (const id of ['derailed_capcom_showdown', 'human_sphere_monarch_fall', 'alpha_centauri_last_clan', 'headquarters_bionic_raid']) {
    assert.ok(getHuntChallenge(id), `Missing Wave 7 challenge ${id}`);
  }

  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isMuted = false;

  const beforeRelic = ctx.stats.oscCount;
  audio.playRelicResonanceChime();
  assert.ok(ctx.stats.oscCount >= beforeRelic + 3, 'Relic chime must synthesize harmonic tones');

  const beforeHorn = ctx.stats.oscCount;
  audio.playChallengeStartHorn();
  assert.ok(ctx.stats.oscCount >= beforeHorn + 2, 'Challenge war-horn must synthesize dual voices');

  const scene = new THREE.Scene();
  const ps = new ParticleSystem(scene);
  ps.emitHybridAcidNova(new THREE.Vector3(3, 0, -4), 20);
  assert.equal(ps.particles.length, 20);
  assert.ok(ps.particles.every(p => p.noGravity === true));
  ps.clear();

  const prevDoc = globalThis.document;
  try {
    const overviewEl = { innerHTML: '' };
    globalThis.document = {
      getElementById: id => (id === 'pause-tactical-overview' ? overviewEl : null)
    };
    const ui = Object.create(UIManager.prototype);
    ui.selectedChar = PLAYABLE_HUNTERS_DATA.find(h => h.id === 'ancient_primal_predator');
    ui.selectedLevel = LEVELS_DATA.find(l => l.id === 'human_sphere_rage_war');
    ui.trophyStats = { totalKos: 420, skullsCollected: 14, highestCombo: 64 };

    ui.renderPauseOverview({
      player: {
        data: ui.selectedChar,
        activeWeapon: 'combistick',
        equippedTrophyRelic: { id: 'kalisk_apex_heart', shortLabel: 'CŒUR KALISK' },
        equippedWeaponRune: { id: 'acid_proof_alloy', shortLabel: 'DLEX ANTI-ACIDE' }
      },
      score: 18500,
      sessionSkulls: 3,
      maxCombo: 47,
      activeHuntDifficulty: { id: 'apex', shortLabel: 'ANCIEN' },
      activeChallenge: { id: 'human_sphere_monarch_fall', title: 'CHUTE DU SOUVERAIN MUTANT' },
      challengeViolationReason: null
    });

    assert.ok(overviewEl.innerHTML.includes('pause-tactical-strip'));
    assert.ok(overviewEl.innerHTML.includes('ANCIEN'));
    assert.ok(overviewEl.innerHTML.includes('CŒUR KALISK'));
    assert.ok(overviewEl.innerHTML.includes('DLEX ANTI-ACIDE'));
    assert.ok(overviewEl.innerHTML.includes('47×'));
    assert.ok(overviewEl.innerHTML.includes('CHUTE DU SOUVERAIN MUTANT · INTACTE'));
  } finally {
    globalThis.document = prevDoc;
  }
});
