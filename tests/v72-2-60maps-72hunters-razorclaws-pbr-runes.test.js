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
  WEAPON_ATTRIBUTE_RUNES,
  applyWeaponRuneHit,
  getWeaponRune
} from '../js/engine/WeaponAttributeRunes.js';
import {
  BOSS_TROPHY_RELICS,
  HUNT_CHALLENGES,
  applyTrophyRelicToPlayer,
  getHuntChallenge,
  isRelicUnlocked
} from '../js/engine/HuntChallenges.js';
import { PBR_SURFACE_TEXTURES, createSurfaceMaterial } from '../js/graphics/SurfaceLibrary.js';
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

test('v72.2 doubles PBR raster surfaces to 8, expands RGBA sprites to 9, and maps 16 raster biomes', () => {
  assert.equal(AAA_RASTER_ASSETS.fidelity1to1Verified, false);
  assert.ok(Object.keys(PBR_SURFACE_TEXTURES).length >= 8);
  assert.ok(Object.keys(AAA_RASTER_ASSETS.sprites).length >= 9);
  assert.ok(Object.keys(AAA_RASTER_ASSETS.biomes).length >= 16);

  for (const [surfaceType, spec] of Object.entries(PBR_SURFACE_TEXTURES)) {
    for (const url of Object.values(spec)) assertValidImageFile(url);
    const mat = createSurfaceMaterial(surfaceType);
    assert.ok(mat.isMeshStandardMaterial, `Surface ${surfaceType} builds deterministic material`);
  }

  for (const group of ['keyArt', 'backdrops', 'textures', 'sprites', 'portraits', 'biomes']) {
    for (const url of Object.values(AAA_RASTER_ASSETS[group])) assertValidImageFile(url);
  }

  const lavaHtml = renderAaaBiomeVisual('lava_planet_caldera');
  assert.ok(lavaHtml.includes('<svg') && lavaHtml.includes('class="aaa-raster-artwork"'));
});

test('v72.2 reaches 72 playable hunters (MKX, Kwei, Lava Planet, Viper) with accurate filter buckets and zero mesh leaks', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.ok(EXTENDED_HUNTERS_DATA.length >= 65);
  assert.ok(PLAYABLE_HUNTERS_DATA.length >= 72);

  const ui = Object.create(UIManager.prototype);
  const expectedBuckets = [
    ['mkx_predator', 'game'],
    ['kwei_predator', 'film'],
    ['lava_planet_predator', 'comic'],
    ['viper_predator', 'comic']
  ];

  for (const [id, bucket] of expectedBuckets) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing hunter ${id}`);
    assert.equal(data.reference.fidelity1to1Verified, false);
    assert.ok(Array.isArray(data.yautjaBaseRefs) && data.yautjaBaseRefs.length >= 1, `${id} must bind to Yautja_Base`);
    assert.equal(ui._hunterFilterBucket(data), bucket, `${id} filter bucket`);
    assert.match(getHunterIllustration(id), /viewBox="0 0 240 240"/);

    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    const geos = new Set();
    const mats = new Set();
    let meshes = 0;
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

test('v72.2 hits 60 maps, Boss #38 razor_claws_boss (AvP Capcom 1994), SFX, and VFX', () => {
  assert.ok(LEVELS_DATA.length >= 60);
  assert.ok(Object.keys(BOSS_REGISTRY).length >= 38);

  const bossMeta = BOSS_REGISTRY.razor_claws_boss;
  assert.ok(bossMeta, 'razor_claws_boss missing from BOSS_REGISTRY');
  assert.equal(bossMeta.hp, 8900);
  assert.equal(BOSS_COMBAT_PATTERNS.razor_claws_boss.mechanic, 'razor-rend-surge');
  assert.equal(bossHUDLabel({ type: 'razor_claws_boss' }), 'RAZOR CLAWS — FAUCHEUR BIOMÉCANIQUE');

  const scene = new THREE.Scene();
  const bosses = new BossManager(scene, silentAudio);
  const spawned = bosses.spawnBoss('razor_claws_boss', new THREE.Vector3(0, 0, -25));
  assert.ok(spawned && spawned.mesh);
  assert.ok(spawned.footprintRadius >= 1.8 && spawned.footprintRadius <= 3.4, `footprintRadius=${spawned.footprintRadius}`);
  bosses.clear();
  assert.equal(scene.children.length, 0);

  for (const mapId of ['capcom_san_drad_city', 'lava_planet_caldera']) {
    const lvl = LEVELS_DATA.find(l => l.id === mapId);
    assert.ok(lvl, `Missing map ${mapId}`);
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
  audio.playRazorClawsSlash();
  assert.ok(ctx.stats.oscCount + ctx.stats.bufferCount > before);

  const psScene = new THREE.Scene();
  const ps = new ParticleSystem(psScene);
  ps.emitRazorVioletSlash(new THREE.Vector3(0, 1.5, 0), 20);
  assert.ok(ps.particles.length >= 20 && ps.particles.length <= ps.maxParticles);
  ps.clear();
  assert.equal(ps.particles.length, 0);
});

test('v72.2 expands Runes (13), Relics (16), Challenges (38), Contract #3 bypass, Telemetry, and Codex', () => {
  assert.ok(WEAPON_ATTRIBUTE_RUNES.length >= 13);
  assert.ok(BOSS_TROPHY_RELICS.length >= 16);
  assert.ok(HUNT_CHALLENGES.length >= 38);

  const magmaTarget = { hp: 500 };
  const magmaHit = applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('magma_obsidian_edge') },
    target: magmaTarget,
    baseDamage: 200,
    targetKind: 'boss',
    audio: silentAudio
  });
  assert.equal(magmaHit.statusApplied, 'magma');
  assert.equal(magmaHit.bonusDamage, 32);
  assert.equal(magmaTarget._runeBleedDps, 40);

  const venomTarget = { hp: 300, speed: 10 };
  const venomHit = applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('viper_neuro_venom') },
    target: venomTarget,
    baseDamage: 200,
    targetKind: 'xenomorph',
    audio: silentAudio
  });
  assert.equal(venomHit.statusApplied, 'venom');
  assert.equal(venomHit.bonusDamage, 28);
  assert.ok(venomTarget.speed < 10);

  // Contract #3 bypass on BattleSimulation
  assert.equal(applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('magma_obsidian_edge') },
    target: { hp: 500 },
    baseDamage: 200,
    isBattleSimulation: true
  }).runeId, 'none');

  assert.equal(isRelicUnlocked('razor_claws_talon', 15), false);
  assert.equal(isRelicUnlocked('razor_claws_talon', 16), true);
  assert.equal(isRelicUnlocked('mkx_kombat_trophy', 35), false);
  assert.equal(isRelicUnlocked('mkx_kombat_trophy', 36), true);

  const scene = new THREE.Scene();
  const p = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const baseHp = p.maxHp;
  assert.equal(applyTrophyRelicToPlayer(p, 'mkx_kombat_trophy', { trophyCount: 36, isBattleSimulation: false }).id, 'mkx_kombat_trophy');
  assert.equal(p.maxHp, baseHp + 220);

  const pSim = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  assert.equal(applyTrophyRelicToPlayer(pSim, 'mkx_kombat_trophy', { trophyCount: 36, isBattleSimulation: true }).id, 'none');
  assert.equal(pSim.maxHp, baseHp);
  p.dispose();
  pSim.dispose();

  for (const chId of ['san_drad_1994_arcade_purge', 'lava_planet_caldera_trial', 'badlands_kwei_oath', 'viper_jungle_ambush']) {
    assert.ok(getHuntChallenge(chId), `Missing challenge ${chId}`);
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
    ui.trophyStats = { totalKos: 600, skullsCollected: 20, highestCombo: 72 };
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
      'yautja-game-mkx-guest',
      'yautja-film-kwei',
      'yautja-print-lava-planet',
      'yautja-print-viper',
      'yautja-game-capcom-razor-claws'
    ]) {
      assert.ok(titles.some(t => t.includes(ybId)), `Expected ${ybId} in Yautja_Base Codex tab`);
    }
  } finally {
    globalThis.document = prevDoc;
  }
});
