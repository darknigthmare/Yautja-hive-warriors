import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';

import { CHARACTERS_DATA, EXTENDED_HUNTERS_DATA, PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { BOSS_COMBAT_PATTERNS } from '../js/data/BossCombatPatterns.js';
import { REFERENCE_LEVEL_MECHANISMS } from '../js/data/ReferenceLevelMechanisms.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { Player } from '../js/entities/Player.js';
import { BossManager } from '../js/entities/Bosses.js';
import { AudioEngine } from '../js/engine/AudioEngine.js';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';
import {
  BOSS_TROPHY_RELICS,
  HUNT_CHALLENGES,
  applyTrophyRelicToPlayer,
  getHuntChallenge,
  isRelicUnlocked
} from '../js/engine/HuntChallenges.js';
import { parseMenuImages } from '../js/graphics/MenuBackdrop.js';
import {
  AAA_RASTER_ASSETS,
  getBiomeIllustration,
  getHunterIllustration,
  renderAaaBiomeVisual
} from '../js/ui/ModernAaaVisualAssets.js';
import { UIManager, bossHUDLabel } from '../js/ui/UIManager.js';
import { LoreCodexManager } from '../js/ui/LoreCodex.js';

const silentAudio = new Proxy({}, { get: () => () => {} });

function assertValidImageFile(publicUrl) {
  const rel = publicUrl.replace(/^\/+/, '');
  const fullPath = resolve('public', rel);
  assert.equal(existsSync(fullPath), true, `Missing raster asset on disk: ${fullPath}`);
  const bytes = readFileSync(fullPath);
  assert.ok(bytes.length > 256, `Asset too small/empty: ${publicUrl}`);
  if (publicUrl.endsWith('.png')) {
    assert.deepEqual([...bytes.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47], `Invalid PNG header: ${publicUrl}`);
  } else if (publicUrl.endsWith('.jpg') || publicUrl.endsWith('.jpeg')) {
    assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff], `Invalid JPEG header: ${publicUrl}`);
  }
}

function createMockAudioContext() {
  let oscCount = 0;
  let bufferCount = 0;
  const param = () => ({
    value: 0,
    setValueAtTime() {},
    setTargetAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {}
  });
  return {
    currentTime: 1.0,
    sampleRate: 44100,
    state: 'running',
    get stats() { return { oscCount, bufferCount }; },
    resume() {},
    createGain() { return { gain: param(), connect() {} }; },
    createBiquadFilter() { return { type: 'lowpass', frequency: param(), Q: param(), connect() {} }; },
    createOscillator() {
      oscCount++;
      return { type: 'sine', frequency: param(), detune: param(), connect() {}, start() {}, stop() {} };
    },
    createBuffer(_channels, length) {
      return { getChannelData: () => new Float32Array(length) };
    },
    createBufferSource() {
      bufferCount++;
      return { buffer: null, loop: false, playbackRate: param(), connect() {}, start() {}, stop() {} };
    }
  };
}

test('v72.1 deploys 7 AAA menu key-arts, Forge/Arena/Hive studio backdrops, and 15 raster-layered biomes', () => {
  assert.equal(AAA_RASTER_ASSETS.fidelity1to1Verified, false);

  for (const group of ['keyArt', 'backdrops', 'textures', 'sprites', 'portraits', 'biomes']) {
    for (const url of Object.values(AAA_RASTER_ASSETS[group])) {
      assertValidImageFile(url);
    }
  }

  assert.ok(Object.keys(AAA_RASTER_ASSETS.keyArt).length >= 7);
  assert.ok(Object.keys(AAA_RASTER_ASSETS.biomes).length >= 15);

  const manifest = JSON.parse(readFileSync(resolve('public/menu/manifest.json'), 'utf8'));
  const parsed = parseMenuImages(manifest);
  assert.equal(parsed.length, 7, 'manifest.json must expose all 7 AAA widescreen key-art images');
  for (const entry of parsed) {
    assertValidImageFile(`/menu/${entry.file}`);
  }

  for (const [biomeId, expectedFragment] of [
    ['xenomorph_prime', '/assets/aaa/biomes/xenomorph_prime.jpg'],
    ['yautja_prime_arena', '/assets/aaa/biomes/yautja_prime_arena.jpg'],
    ['yautja_clan_ship', '/assets/aaa/backdrops/forge-citadel.jpg'],
    ['last_hunt_frozen_citadel', '/assets/aaa/biomes/antarctic_pyramid.jpg']
  ]) {
    const html = renderAaaBiomeVisual(biomeId);
    assert.ok(html.includes('<svg') && html.includes('class="aaa-raster-artwork"') && html.includes(expectedFragment), `Expected AAA raster layer for ${biomeId}`);
  }
});

test('v72.1 expands roster to 68 playable hunters with Wave 11 game icons, SVGs, Yautja_Base bindings, and clean 3D disposal', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.ok(EXTENDED_HUNTERS_DATA.length >= 61);
  assert.ok(PLAYABLE_HUNTERS_DATA.length >= 68);

  const ui = Object.create(UIManager.prototype);
  for (const id of ['captured_phg_predator', 'father_phg_predator', 'last_clan_gb_predator', 'jaguar_warrior_predator']) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing Wave 11 hunter ${id}`);
    assert.equal(data.reference.fidelity1to1Verified, false);
    assert.ok(Array.isArray(data.yautjaBaseRefs) && data.yautjaBaseRefs.length >= 1, `${id} must bind to Yautja_Base`);
    assert.equal(ui._hunterFilterBucket(data), 'game', `${id} must bucket under JEUX`);
    assert.match(getHunterIllustration(id), /viewBox="0 0 240 240"/);

    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    let meshes = 0;
    const geos = new Set();
    const mats = new Set();
    player.mesh.traverse(obj => {
      if (!obj.isMesh) return;
      meshes++;
      if (obj.geometry) geos.add(obj.geometry);
      for (const material of [obj.material].flat()) if (material) mats.add(material);
    });
    assert.ok(meshes > 5 && meshes < 70, `${id} meshes=${meshes}`);
    let disposedGeos = 0;
    let disposedMats = 0;
    geos.forEach(g => g.addEventListener('dispose', () => disposedGeos++));
    mats.forEach(m => m.addEventListener('dispose', () => disposedMats++));
    player.dispose();
    assert.equal(disposedGeos, geos.size, `${id} leaked geometry`);
    assert.equal(disposedMats, mats.size, `${id} leaked material`);
    assert.equal(scene.children.length, 0);
  }
});

test('v72.1 integrates Boss #37 super_last_hunt_boss, 58 maps with custom props, SFX, VFX, and telemetry', () => {
  assert.ok(Object.keys(BOSS_REGISTRY).length >= 37);
  assert.ok(LEVELS_DATA.length >= 58);

  const bossMeta = BOSS_REGISTRY.super_last_hunt_boss;
  assert.ok(bossMeta, 'super_last_hunt_boss missing from BOSS_REGISTRY');
  assert.equal(bossMeta.hp, 9700);
  assert.ok(BOSS_COMBAT_PATTERNS.super_last_hunt_boss, 'super_last_hunt_boss missing from BOSS_COMBAT_PATTERNS');
  assert.equal(bossHUDLabel({ type: 'super_last_hunt_boss' }), 'SUPER PREDATOR — PRÉDATEUR ULTIME');

  const scene = new THREE.Scene();
  const bosses = new BossManager(scene, silentAudio);
  const spawned = bosses.spawnBoss('super_last_hunt_boss', new THREE.Vector3(0, 0, -25));
  assert.ok(spawned && spawned.mesh);
  assert.ok(spawned.footprintRadius >= 1.8 && spawned.footprintRadius <= 3.4, `footprintRadius=${spawned.footprintRadius}`);
  bosses.clear();
  assert.equal(scene.children.length, 0);

  for (const mapId of ['avp_jaguar_colony_decks', 'last_hunt_frozen_citadel']) {
    const lvl = LEVELS_DATA.find(l => l.id === mapId);
    assert.ok(lvl, `Missing Wave 11 map ${mapId}`);
    assert.match(getBiomeIllustration(mapId), /viewBox="0 0 320 180"/);
    assert.ok(REFERENCE_LEVEL_MECHANISMS[mapId], `Missing ReferenceLevelMechanisms for ${mapId}`);

    const propScene = new THREE.Scene();
    const env = new EnvironmentManager(propScene);
    env.buildLevelEnvironment({ ...lvl, battlefield: true });
    assert.ok(env.battlefieldLayout?.sectors?.length >= 4 && env.battlefieldLayout?.sectors?.length <= 9, `${mapId} must build 4..9 varied sectors`);
    assert.ok(env.colliders.length >= 2, `${mapId} must register landmark colliders`);
    env.clearEnvironment();
  }

  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isInitialized = true;
  audio.isMuted = false;
  const before = ctx.stats.oscCount + ctx.stats.bufferCount;
  audio.playSuperPredatorOverload();
  assert.ok(ctx.stats.oscCount + ctx.stats.bufferCount > before, 'playSuperPredatorOverload must schedule audio nodes');

  const psScene = new THREE.Scene();
  const ps = new ParticleSystem(psScene);
  ps.emitCrimsonPlasmaNova(new THREE.Vector3(0, 1.5, 0), 22);
  assert.ok(ps.particles.length >= 22 && ps.particles.length <= ps.maxParticles);
  ps.clear();
  assert.equal(ps.particles.length, 0);
});

test('v72.1 expands Relics to 14 (Contract #3 safe), Challenges to 34, Main Menu telemetry, and Codex Yautja_Base IDs', () => {
  assert.ok(BOSS_TROPHY_RELICS.length >= 14);
  assert.ok(HUNT_CHALLENGES.length >= 34);

  assert.equal(isRelicUnlocked('super_last_hunt_trophy', 25), false);
  assert.equal(isRelicUnlocked('super_last_hunt_trophy', 26), true);
  assert.equal(isRelicUnlocked('ancient_elder_crest', 31), false);
  assert.equal(isRelicUnlocked('ancient_elder_crest', 32), true);

  const scene = new THREE.Scene();
  const p = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const baseHp = p.maxHp;
  const relic = applyTrophyRelicToPlayer(p, 'ancient_elder_crest', { trophyCount: 35, isBattleSimulation: false });
  assert.equal(relic.id, 'ancient_elder_crest');
  assert.equal(p.maxHp, baseHp + 300);

  const pSim = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const simRelic = applyTrophyRelicToPlayer(pSim, 'ancient_elder_crest', { trophyCount: 35, isBattleSimulation: true });
  assert.equal(simRelic.id, 'none', 'Contract #3: relics must bypass BattleSimulation');
  assert.equal(pSim.maxHp, baseHp);
  p.dispose();
  pSim.dispose();

  for (const chId of ['jaguar_lower_decks_trial', 'last_hunt_apex_duel', 'captured_preserve_breakout', 'last_clan_1993_vengeance']) {
    assert.ok(getHuntChallenge(chId), `Missing Wave 11 challenge ${chId}`);
  }

  const prevDoc = globalThis.document;
  try {
    const telemetryBar = { textContent: '' };
    const codexCards = [];
    globalThis.document = {
      getElementById: id => (id === 'menu-aaa-telemetry-bar' ? telemetryBar : null),
      createElement: tag => ({
        tag,
        className: '',
        innerText: '',
        textContent: '',
        innerHTML: '',
        children: [],
        appendChild(c) { this.children.push(c); }
      }),
      createTextNode: text => ({ text })
    };

    const ui = Object.create(UIManager.prototype);
    ui.trophyStats = { totalKos: 420, skullsCollected: 12, highestCombo: 55 };
    ui.updateMainMenuTelemetry();
    assert.match(telemetryBar.textContent, new RegExp(`${PLAYABLE_HUNTERS_DATA.length} CHASSEURS`));
    assert.match(telemetryBar.textContent, new RegExp(`${LEVELS_DATA.length} TERRAINS`));
    assert.match(telemetryBar.textContent, new RegExp(`${Object.keys(BOSS_REGISTRY).length} BOSS`));
    assert.match(telemetryBar.textContent, new RegExp(`${HUNT_CHALLENGES.length} ÉPREUVES`));

    const codex = Object.create(LoreCodexManager.prototype);
    codex.searchQuery = '';
    codex.contentBox = {
      children: codexCards,
      set innerHTML(_v) { codexCards.length = 0; },
      appendChild(c) { codexCards.push(c); }
    };
    codex.renderYautjaBaseTab();
    const titles = codexCards.map(c => c.children.find(ch => ch.tag === 'h3')?.innerText ?? '');
    for (const ybId of [
      'yautja-game-phg-class-captured',
      'yautja-game-phg-class-father',
      'yautja-game-gb-last-predator',
      'yautja-game-jaguar-young-warrior',
      'yautja-print-super-last',
      'yautja-print-theta'
    ]) {
      assert.ok(titles.some(t => t.includes(ybId)), `Expected ${ybId} in Yautja_Base Codex tab`);
    }
  } finally {
    globalThis.document = prevDoc;
  }
});
