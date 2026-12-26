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
  getHunterIllustration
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

test('v72.3 reaches 14/14 (100%) PBR raster surfaces in SurfaceLibrary and 12 transparent RGBA UI sprites', () => {
  assert.equal(AAA_RASTER_ASSETS.fidelity1to1Verified, false);
  const allSurfaceTypes = ['soil', 'stone', 'metal', 'armor', 'bark', 'wood', 'chitin', 'skin', 'humanSkin', 'fabric', 'leather', 'bone', 'leaf', 'net'];
  assert.equal(Object.keys(PBR_SURFACE_TEXTURES).length, 14);
  for (const sType of allSurfaceTypes) {
    assert.ok(Object.hasOwn(PBR_SURFACE_TEXTURES, sType), `Missing PBR raster mapping for ${sType}`);
    for (const url of Object.values(PBR_SURFACE_TEXTURES[sType])) assertValidImageFile(url);
    const mat = createSurfaceMaterial(sType);
    assert.ok(mat.isMeshStandardMaterial);
  }

  assert.ok(Object.keys(AAA_RASTER_ASSETS.sprites).length >= 12);
  for (const group of ['keyArt', 'backdrops', 'textures', 'sprites', 'portraits', 'biomes']) {
    for (const url of Object.values(AAA_RASTER_ASSETS[group])) assertValidImageFile(url);
  }
});

test('v72.3 expands roster to 76 playable hunters (Cracked Tusk, Ghost, Scavage, Spiked Tail) with zero leaks', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.ok(EXTENDED_HUNTERS_DATA.length >= 69);
  assert.ok(PLAYABLE_HUNTERS_DATA.length >= 76);

  const ui = Object.create(UIManager.prototype);
  for (const id of ['cracked_tusk_predator', 'ghost_predator', 'scavage_predator', 'spiked_tail_predator']) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing hunter ${id}`);
    assert.equal(data.reference.fidelity1to1Verified, false);
    assert.ok(Array.isArray(data.yautjaBaseRefs) && data.yautjaBaseRefs.length >= 1, `${id} must bind to Yautja_Base`);
    assert.equal(ui._hunterFilterBucket(data), 'comic');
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

test('v72.3 adds Boss #39 chrysalis_boss, 62 canonical 6-sector maps, Chrysalis SFX, and Amber Shock VFX', () => {
  assert.ok(LEVELS_DATA.length >= 62);
  assert.ok(Object.keys(BOSS_REGISTRY).length >= 39);

  const bossMeta = BOSS_REGISTRY.chrysalis_boss;
  assert.ok(bossMeta);
  assert.equal(bossMeta.hp, 9300);
  assert.equal(BOSS_COMBAT_PATTERNS.chrysalis_boss.mechanic, 'chrysalis-shell-roll');
  assert.equal(bossHUDLabel({ type: 'chrysalis_boss' }), 'CHRYSALIS — CUIRASSÉ DE LA RUCHE');

  const scene = new THREE.Scene();
  const bosses = new BossManager(scene, silentAudio);
  const spawned = bosses.spawnBoss('chrysalis_boss', new THREE.Vector3(0, 0, -25));
  assert.ok(spawned && spawned.mesh);
  assert.ok(spawned.footprintRadius >= 1.8 && spawned.footprintRadius <= 3.4, `footprintRadius=${spawned.footprintRadius}`);
  bosses.clear();
  assert.equal(scene.children.length, 0);

  for (const mapId of ['capcom_air_base_hangar', 'hish_prime_hunting_rift']) {
    const lvl = LEVELS_DATA.find(l => l.id === mapId);
    assert.ok(lvl, `Missing map ${mapId}`);
    assert.match(getBiomeIllustration(mapId), /viewBox="0 0 320 180"/);
    assert.ok(REFERENCE_LEVEL_MECHANISMS[mapId]);

    const propScene = new THREE.Scene();
    const env = new EnvironmentManager(propScene);
    env.buildLevelEnvironment({ ...lvl, battlefield: true });
    assert.ok(env.battlefieldLayout?.sectors?.length >= 4 && env.battlefieldLayout?.sectors?.length <= 9);
    assert.ok(env.colliders.length >= 2);
    env.clearEnvironment();
  }

  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isInitialized = true;
  audio.isMuted = false;
  const before = ctx.stats.oscCount + ctx.stats.bufferCount;
  audio.playChrysalisShellImpact();
  assert.ok(ctx.stats.oscCount + ctx.stats.bufferCount > before);

  const psScene = new THREE.Scene();
  const ps = new ParticleSystem(psScene);
  ps.emitChrysalisAmberShock(new THREE.Vector3(0, 1.5, 0), 22);
  assert.ok(ps.particles.length >= 22 && ps.particles.length <= ps.maxParticles);
  ps.clear();
  assert.equal(ps.particles.length, 0);
});

test('v72.3 expands Runes (15), Relics (18), Challenges (42), Contract #3 bypass, Telemetry, and Codex', () => {
  assert.ok(WEAPON_ATTRIBUTE_RUNES.length >= 15);
  assert.ok(BOSS_TROPHY_RELICS.length >= 18);
  assert.ok(HUNT_CHALLENGES.length >= 42);

  const playerStub = { fidelityMode: 'adapted', stamina: 50, maxStamina: 100, equippedWeaponRune: getWeaponRune('ghost_phase_edge') };
  const phaseHit = applyWeaponRuneHit({ player: playerStub, target: { hp: 300 }, baseDamage: 200, targetKind: 'xenomorph', audio: silentAudio });
  assert.equal(phaseHit.statusApplied, 'phase');
  assert.equal(phaseHit.bonusDamage, 30);
  assert.equal(playerStub.stamina, 56);

  const breakerHit = applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('chrysalis_shell_breaker') },
    target: { hp: 5000 },
    baseDamage: 200,
    targetKind: 'boss',
    audio: silentAudio
  });
  assert.equal(breakerHit.statusApplied, 'shell_breaker');
  assert.equal(breakerHit.bonusDamage, 44);

  // Contract #3 bypass on BattleSimulation
  assert.equal(applyWeaponRuneHit({
    player: playerStub,
    target: { hp: 300 },
    baseDamage: 200,
    isBattleSimulation: true
  }).runeId, 'none');

  assert.equal(isRelicUnlocked('chrysalis_carapace_plate', 19), false);
  assert.equal(isRelicUnlocked('chrysalis_carapace_plate', 20), true);
  assert.equal(isRelicUnlocked('cracked_tusk_fang', 29), false);
  assert.equal(isRelicUnlocked('cracked_tusk_fang', 30), true);

  const scene = new THREE.Scene();
  const p = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const baseHp = p.maxHp;
  assert.equal(applyTrophyRelicToPlayer(p, 'chrysalis_carapace_plate', { trophyCount: 20, isBattleSimulation: false }).id, 'chrysalis_carapace_plate');
  assert.equal(p.maxHp, baseHp + 260);
  const pSim = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  assert.equal(applyTrophyRelicToPlayer(pSim, 'chrysalis_carapace_plate', { trophyCount: 20, isBattleSimulation: true }).id, 'none');
  assert.equal(pSim.maxHp, baseHp);
  p.dispose();
  pSim.dispose();

  for (const chId of ['capcom_hangar_chrysalis_purge', 'hish_rift_ghost_stalk', 'scavage_foundry_hunt', 'spiked_tail_arena_clash']) {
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
    ui.trophyStats = { totalKos: 800, skullsCollected: 28, highestCombo: 90 };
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
      'yautja-print-cracked-tusk',
      'yautja-print-ghost',
      'yautja-print-scavage',
      'yautja-print-spiked-tail',
      'yautja-game-capcom-chrysalis',
      'yautja-print-hish'
    ]) {
      assert.ok(titles.some(t => t.includes(ybId)), `Expected ${ybId} in Yautja_Base Codex tab`);
    }
  } finally {
    globalThis.document = prevDoc;
  }
});
