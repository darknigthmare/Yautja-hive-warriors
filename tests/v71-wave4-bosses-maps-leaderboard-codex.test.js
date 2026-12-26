import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { BOSS_REGISTRY, bossAllowedInLevel } from '../js/data/BossRegistry.js';
import { getBossCombatPattern } from '../js/data/BossCombatPatterns.js';
import { BossManager, BOSS_FOOTPRINT_LIMITS } from '../js/entities/Bosses.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { Player } from '../js/entities/Player.js';
import { AudioEngine } from '../js/engine/AudioEngine.js';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';
import {
  clearHuntRecords,
  computeHuntGrade,
  formatHuntDuration,
  readHuntRecords,
  recordHuntResult
} from '../js/engine/HuntLeaderboard.js';
import { LoreCodexManager } from '../js/ui/LoreCodex.js';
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
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => ({ buffer: null, loop: false, connect() {}, start() {}, stop() {} })
  };
}

const silentAudio = new Proxy({}, { get: () => () => {} });

test('Wave 4 adds 2 canonical bosses (32 total) with finite 3D meshes, bounded footprints, combat patterns & HUD labels', () => {
  assert.ok(Object.keys(BOSS_REGISTRY).length >= 32);
  for (const id of ['grendel_king_boss', 'kalisk_apex_boss']) {
    const def = BOSS_REGISTRY[id];
    assert.ok(def, `Missing boss ${id}`);
    assert.equal(def.assetFidelity, 'interpreted-game-model');
    const pattern = getBossCombatPattern(id);
    assert.ok(pattern.mechanic && pattern.read && pattern.response);
    assert.notEqual(bossHUDLabel({ type: id }), 'ADVERSAIRE');

    const scene = new THREE.Scene();
    const manager = new BossManager(scene, silentAudio);
    const boss = manager.spawnBoss(id, new THREE.Vector3(0, 0, 0));
    assert.ok(boss.footprintRadius >= BOSS_FOOTPRINT_LIMITS.min && boss.footprintRadius <= BOSS_FOOTPRINT_LIMITS.max,
      `${id} footprintRadius=${boss.footprintRadius}`);
    // Parts are merged by material: detail is counted in triangles, draw calls stay few.
    let triangles = 0;
    boss.mesh.traverse(obj => { if (obj.isMesh) triangles += (obj.geometry.index?.count ?? obj.geometry.attributes.position.count) / 3; });
    assert.ok(triangles > 10000, `${id} should build detailed procedural geometry (triangles=${triangles})`);
    manager.clear();
    assert.equal(scene.children.length, 0);
  }
  assert.equal(bossAllowedInLevel('grendel_king_boss', 'kok_viking_fjord'), true);
  assert.equal(bossAllowedInLevel('kalisk_apex_boss', 'genna_badlands'), true);
});

test('Wave 4 adds 4 iconic 6-sector maps (40 total) and faithful crossbow enforcement on KoK Viking & Samurai hunters', () => {
  assert.ok(LEVELS_DATA.length >= 40);
  const newMapIds = ['camp_golgotha_jaguar', 'new_shanghai_snes', 'prosperity_wells_ryushi', 'lv363_rift_jungle'];
  for (const id of newMapIds) {
    const level = LEVELS_DATA.find(l => l.id === id);
    assert.ok(level, `Missing level ${id}`);
    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    env.buildLevelEnvironment({ ...level, battlefield: true });
    assert.ok(env.battlefieldLayout?.sectors?.length >= 4 && env.battlefieldLayout?.sectors?.length <= 9, `${id} must build 4..9 varied sectors`);
    assert.ok(env.colliders.length >= 2, `${id} must register solid landmark colliders`);
    env.clearEnvironment();
  }

  for (const id of ['kok_viking_hunter', 'kok_samurai_hunter']) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing hunter ${id}`);
    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    player.applyLoadout({ fidelityMode: 'faithful' });
    assert.equal(player._plasmaCasterVisual?.visible, false, `${id} hides shoulder plasma caster in faithful mode`);
    const shot = player.fireRangedShot(false);
    assert.ok(shot, `${id} fires bolt in faithful mode`);
    player.dispose();
  }
});

test('HuntLeaderboard grades S–C accurately, clamps implausible values, sorts top 15, and persists cleanly', () => {
  const s = computeHuntGrade({ isVictory: true, kos: 180, skulls: 12, maxCombo: 60, durationSec: 120, difficultyId: 'apex' });
  assert.equal(s.grade, 'S');
  assert.ok(s.score >= 9000);

  const defeatCap = computeHuntGrade({ isVictory: false, kos: 900, skulls: 50, maxCombo: 200, durationSec: 90, difficultyId: 'apex' });
  assert.equal(defeatCap.grade, 'B', 'Defeat must cap displayed rank at B');

  const c = computeHuntGrade({ isVictory: false, kos: 2, skulls: 0, maxCombo: 1, durationSec: 600, difficultyId: 'initiate' });
  assert.equal(c.grade, 'C');
  assert.equal(formatHuntDuration(125), '02:05');

  const mem = new Map();
  const storage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  clearHuntRecords(storage);
  assert.deepEqual(readHuntRecords(storage), []);

  for (let i = 0; i < 18; i++) {
    recordHuntResult({
      hunterId: 'broken_tusk_predator',
      hunterName: 'Broken Tusk',
      levelId: 'prosperity_wells_ryushi',
      levelName: 'Prosperity Wells',
      difficultyId: 'blooded',
      isVictory: true,
      kos: 20 + i * 10,
      skulls: i,
      maxCombo: 10 + i,
      durationSec: 180 - i * 3
    }, storage);
  }
  const records = readHuntRecords(storage);
  assert.equal(records.length, 15, 'Hall of Records keeps top 15 entries');
  assert.ok(records[0].score >= records[1].score && records[1].score >= records[14].score);

  const clamped = recordHuntResult({ kos: -50, skulls: NaN, maxCombo: Infinity, durationSec: -10, difficultyId: '__proto__' }, storage);
  assert.equal(clamped.kos, 0);
  assert.equal(clamped.skulls, 0);
  assert.equal(clamped.difficultyId, 'standard');
});

test('Weapon-Swap Finisher VFX/SFX, HUD chip, and 9-tab searchable LoreCodex operate cleanly', () => {
  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isMuted = false;

  const beforeOsc = ctx.stats.oscCount;
  audio.playWeaponSwapFinisherChime();
  audio.playLeaderboardGradeFanfare('S');
  assert.ok(ctx.stats.oscCount >= beforeOsc + 7, 'Weapon-swap chime and grade fanfare schedule oscillator voices');

  const scene = new THREE.Scene();
  const ps = new ParticleSystem(scene);
  ps.emitSwapFinisherShockwave(new THREE.Vector3(1, 0, 1), 16);
  assert.equal(ps.particles.length, 16);
  assert.ok(ps.particles.every(p => p.noGravity === true));
  ps.clear();

  const prevDoc = globalThis.document;
  try {
    const bar = { innerHTML: '', hidden: true, classList: { toggle(c, f) { if (c === 'hidden') bar.hidden = Boolean(f); } } };
    globalThis.document = {
      getElementById: id => (id === 'hud-active-states-bar' ? bar : null),
      createElement: tag => ({ tag, className: '', innerText: '', textContent: '', innerHTML: '', children: [], appendChild(c) { this.children.push(c); } }),
      createTextNode: text => ({ text })
    };

    const ui = Object.create(UIManager.prototype);
    const chips = ui.updateActiveStatesBar({ weaponSwapFinisherReady: true, weaponSwapFinisherTimer: 2.1 });
    assert.ok(chips.some(c => c.id === 'swap_finisher' && c.label.includes('FINITION COMBO')));

    const codex = Object.create(LoreCodexManager.prototype);
    codex.contentBox = {
      children: [],
      set innerHTML(v) { this._html = v; this.children = []; },
      get innerHTML() { return this._html ?? ''; },
      appendChild(c) { this.children.push(c); }
    };
    codex.searchQuery = '';
    codex.activeTab = 'hunters';
    codex.renderTabContent();
    assert.equal(codex.contentBox.children.length, PLAYABLE_HUNTERS_DATA.length, 'Hunters tab renders all playable hunters');

    codex.searchQuery = 'Broken Tusk';
    codex.renderTabContent();
    assert.ok(codex.contentBox.children.length >= 1 && codex.contentBox.children.length < PLAYABLE_HUNTERS_DATA.length, 'Search query filters hunters tab live');

    codex.activeTab = 'bosses';
    codex.searchQuery = 'Grendel';
    codex.renderTabContent();
    assert.equal(codex.contentBox.children.length, 1, 'Search query finds Grendel King boss');

    codex.activeTab = 'atlas';
    codex.searchQuery = 'Golgotha';
    codex.renderTabContent();
    assert.ok(codex.contentBox.children.length >= 1 && codex.contentBox.children.length < LEVELS_DATA.length, 'Search query finds Camp Golgotha map(s)');
  } finally {
    globalThis.document = prevDoc;
  }
});
