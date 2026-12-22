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

test('Wave 9 hits the 60-hunter milestone with 6 new Yautja_Base hunters and clean 3D disposal', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.ok(EXTENDED_HUNTERS_DATA.length >= 53);
  assert.ok(PLAYABLE_HUNTERS_DATA.length >= 60);

  const ui = Object.create(UIManager.prototype);
  const expectations = [
    ['long_spear_predator', 'game'],
    ['swift_knife_predator', 'game'],
    ['gladiator_phg_predator', 'game'],
    ['capcom_hunter_predator', 'game'],
    ['nightstorm_predator', 'comic'],
    ['spear_master_extinction_predator', 'game']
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

test('Wave 9 adds Boss #36 Predator King (Marvel Invasion) with sovereign-plasma-cleave and valid footprint', () => {
  assert.ok(Object.keys(BOSS_REGISTRY).length >= 36);
  assert.equal(getBossCombatPattern('predator_king_boss').mechanic, 'sovereign-plasma-cleave');
  assert.equal(bossAllowedInLevel('predator_king_boss', 'marvel_invasion_citadel'), true);
  assert.equal(bossAllowedInLevel('predator_king_boss', 'wakanda_crossover_hunt'), true);
  assert.equal(bossHUDLabel({ type: 'predator_king_boss' }), 'PREDATOR KING — SOUVERAIN DE L’INVASION');

  const scene = new THREE.Scene();
  const manager = new BossManager(scene, silentAudio);
  const boss = manager.spawnBoss('predator_king_boss', new THREE.Vector3(0, 0, 0));
  assert.ok(boss.footprintRadius >= BOSS_FOOTPRINT_LIMITS.min && boss.footprintRadius <= BOSS_FOOTPRINT_LIMITS.max);
  manager.clear();
  assert.equal(scene.children.length, 0);
});

test('Wave 9 reaches 56 canonical 6-sector maps (Stealthy Stronghold + Invasion Citadel) with landmark colliders', () => {
  assert.ok(LEVELS_DATA.length >= 56);
  for (const id of ['stealthy_stronghold_island', 'marvel_invasion_citadel']) {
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

test('Wave 9 expands Relics (12), Challenges (26), Predator King SFX/VFX, and live Hunter/Map search filtering', () => {
  assert.ok(BOSS_TROPHY_RELICS.length >= 12);
  assert.ok(HUNT_CHALLENGES.length >= 26);

  assert.equal(isRelicUnlocked('stone_heart_reactor', 17), false);
  assert.equal(isRelicUnlocked('stone_heart_reactor', 18), true);
  assert.equal(isRelicUnlocked('predator_king_sigil', 27), false);
  assert.equal(isRelicUnlocked('predator_king_sigil', 28), true);

  for (const id of ['stealthy_stronghold_stalk', 'invasion_citadel_kingfall', 'capcom_hunter_derailed_blitz', 'nightstorm_ryushi_storm']) {
    assert.ok(getHuntChallenge(id), `Missing Wave 9 challenge ${id}`);
  }

  const scene = new THREE.Scene();
  const player = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const basePlasma = player.plasmaDamage;
  const applied = applyTrophyRelicToPlayer(player, 'stone_heart_reactor', { trophyCount: 20, isBattleSimulation: false });
  assert.equal(applied.id, 'stone_heart_reactor');
  assert.ok(player.plasmaDamage > basePlasma, 'Stone Heart reactor boosts hunt plasma damage');

  const simPlayer = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const simPlasma = simPlayer.plasmaDamage;
  assert.equal(applyTrophyRelicToPlayer(simPlayer, 'stone_heart_reactor', { trophyCount: 30, isBattleSimulation: true }).id, 'none');
  assert.equal(simPlayer.plasmaDamage, simPlasma, 'Contract #3 bypasses relics on BattleSimulation');
  player.dispose();
  simPlayer.dispose();

  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isMuted = false;

  const beforeRoar = ctx.stats.oscCount;
  audio.playPredatorKingRoar();
  assert.ok(ctx.stats.oscCount >= beforeRoar + 2);

  const ps = new ParticleSystem(scene);
  ps.emitSovereignPlasmaWave(new THREE.Vector3(0, 0, 0), 24);
  assert.equal(ps.particles.length, 24);
  assert.ok(ps.particles.every(p => p.noGravity === true));
  ps.clear();

  // Verify live Hunter & Map search filtering in UIManager
  const prevDoc = globalThis.document;
  try {
    const charList = { children: [], innerHTML: '', appendChild(el) { this.children.push(el); } };
    const levelGrid = { children: [], innerHTML: '', appendChild(el) { this.children.push(el); } };
    globalThis.document = {
      getElementById(id) {
        if (id === 'char-list-buttons') return charList;
        if (id === 'levels-grid-container') return levelGrid;
        return null;
      },
      createElement: () => ({
        children: [], appendChild(el) { this.children.push(el); },
        dataset: {},
        style: {},
        className: '',
        innerHTML: '',
        setAttribute() {},
        addEventListener() {}
      })
    };

    // Cards sit in collapsible media drawers.
    const cards = root => root.children.flatMap(el => el.className.includes('media-drawer') ? cards(el) : [el]).filter(el => !el.className.includes('summary'));
    const ui = Object.create(UIManager.prototype);
    ui.selectedChar = PLAYABLE_HUNTERS_DATA[0];
    ui.selectedLevel = LEVELS_DATA[0];

    ui.initCharacterSelect('all', 'Nightstorm');
    assert.equal(cards(charList).length, 1, 'Live hunter search narrows 60 hunters to Nightstorm');

    charList.children.length = 0;
    ui.initCharacterSelect('all', '');
    assert.equal(cards(charList).length, PLAYABLE_HUNTERS_DATA.length, 'Clearing hunter search restores all playable hunters');

    ui.initLevelSelect('all', 'Citadelle d’Invasion');
    assert.equal(cards(levelGrid).length, 1, 'Live level search narrows 56 maps to Invasion Citadel');

    levelGrid.children.length = 0;
    ui.initLevelSelect('all', '');
    assert.equal(cards(levelGrid).length, LEVELS_DATA.length, 'Clearing level search restores all canonical maps');
  } finally {
    globalThis.document = prevDoc;
  }
});
