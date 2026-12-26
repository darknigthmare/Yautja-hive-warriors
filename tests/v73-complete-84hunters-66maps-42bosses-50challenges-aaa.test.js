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
import { PBR_SURFACE_TEXTURES } from '../js/graphics/SurfaceLibrary.js';
import {
  AAA_RASTER_ASSETS,
  getBiomeIllustration,
  getHunterIllustration,
  getYautjaRankBadgeUrl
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

test('v73.0 completes 14/14 PBR surfaces, 19 RGBA sprites (7 rank medallions), 18 raster biomes, and emoji-free Forge/Wheel/Bridge HTML', () => {
  assert.equal(AAA_RASTER_ASSETS.fidelity1to1Verified, false);
  assert.equal(Object.keys(PBR_SURFACE_TEXTURES).length, 14);
  assert.equal(Object.keys(AAA_RASTER_ASSETS.sprites).length, 19);
  assert.equal(Object.keys(AAA_RASTER_ASSETS.ranks).length, 7);
  assert.equal(Object.keys(AAA_RASTER_ASSETS.biomes).length, 18);

  for (const group of ['keyArt', 'backdrops', 'textures', 'sprites', 'ranks', 'portraits', 'biomes']) {
    for (const url of Object.values(AAA_RASTER_ASSETS[group])) assertValidImageFile(url);
  }
  assert.equal(getYautjaRankBadgeUrl('ancient'), '/assets/aaa/sprites/rank-ancient.png');
  assert.equal(getYautjaRankBadgeUrl('__proto__'), '/assets/aaa/sprites/rank-youngling.png');

  const html = readFileSync(resolve('index.html'), 'utf8');
  assert.equal(/class="(forge-icon|wheel-slice-icon|bridge-icon)">[^<]+</.test(html), false, 'Forge/Wheel/Bridge icon containers must use data-tactical-icon instead of raw emojis');
  assert.ok(html.includes('id="menu-rank-medallion"'));
});

test('v73.0 completes 100% of distinct Yautja_Base hunters (200 playable) with accurate filter buckets and zero mesh leaks', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.equal(EXTENDED_HUNTERS_DATA.length, 193);
  assert.equal(PLAYABLE_HUNTERS_DATA.length, 200);

  const ui = Object.create(UIManager.prototype);
  const newHunters = [
    ['extinction_hunter_predator', 'game'],
    ['hashori_predator', 'comic'],
    ['renegade_predator', 'comic'],
    ['shesh_kuk_predator', 'comic'],
    ['shorty_predator', 'comic'],
    ['skinner_predator', 'comic'],
    ['tichinde_predator', 'comic'],
    ['predator_archie_crossover', 'comic']
  ];

  for (const [id, bucket] of newHunters) {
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

test('v73.0 integrates Bosses #40-42 (Hunter Borgia, Arachnoid, Vy’drach), 72 maps, SFX, and VFX', () => {
  assert.equal(Object.keys(BOSS_REGISTRY).length, 46);
  assert.equal(LEVELS_DATA.length, 72);

  const expectedBosses = [
    ['hunter_borgia_boss', 'borgia-hybrid-overload', 'HUNTER BORGIA — HYBRIDE CYBERNÉTIQUE'],
    ['arachnoid_boss', 'arachnoid-web-pounce', 'ARACHNOID — CHASSEUR ACIDE'],
    ['vydrach_boss', 'vydrach-rift-charge', 'VY’DRACH ALPHA — PRÉDATEUR DE LV-742']
  ];
  for (const [id, mech, label] of expectedBosses) {
    assert.ok(BOSS_REGISTRY[id], `Missing boss ${id}`);
    assert.equal(BOSS_COMBAT_PATTERNS[id].mechanic, mech);
    assert.equal(bossHUDLabel({ type: id }), label);

    const scene = new THREE.Scene();
    const bosses = new BossManager(scene, silentAudio);
    const spawned = bosses.spawnBoss(id, new THREE.Vector3(0, 0, -25));
    assert.ok(spawned && spawned.mesh);
    assert.ok(spawned.footprintRadius >= 1.8 && spawned.footprintRadius <= 3.4, `${id} footprintRadius=${spawned.footprintRadius}`);
    bosses.clear();
    assert.equal(scene.children.length, 0);
  }

  for (const mapId of ['borgia_tower_penthouse', 'capcom_power_plant', 'lv742_vydrach_wastes', 'widow_clan_dreadnought']) {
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
  for (const fn of ['playBorgiaHybridOverload', 'playArachnoidScreech', 'playVydrachRoar']) {
    const before = ctx.stats.oscCount;
    audio[fn]();
    assert.ok(ctx.stats.oscCount > before, `${fn} must schedule audio nodes`);
  }

  const psScene = new THREE.Scene();
  const ps = new ParticleSystem(psScene);
  ps.emitBorgiaCyberBurst(new THREE.Vector3(0, 1.5, 0), 22);
  ps.emitArachnoidAcidWeb(new THREE.Vector3(1, 1.5, 0), 20);
  ps.emitVydrachRiftDust(new THREE.Vector3(-1, 1.5, 0), 20);
  assert.ok(ps.particles.length >= 62 && ps.particles.length <= ps.maxParticles);
  ps.clear();
  assert.equal(ps.particles.length, 0);
});

test('v73.0 completes 18 Runes, 21 Relics (Contract #3 safe), 50 Challenges, live Rank Medallion Telemetry, and full Codex', () => {
  assert.equal(WEAPON_ATTRIBUTE_RUNES.length, 18);
  assert.equal(BOSS_TROPHY_RELICS.length, 21);
  assert.equal(HUNT_CHALLENGES.length, 50);

  const pBorgia = { fidelityMode: 'adapted', hp: 500, maxHp: 1000, equippedWeaponRune: getWeaponRune('borgia_blood_catalyst') };
  const bHit = applyWeaponRuneHit({ player: pBorgia, target: { hp: 5000 }, baseDamage: 200, targetKind: 'boss', audio: silentAudio });
  assert.equal(bHit.statusApplied, 'borgia_catalyst');
  assert.equal(bHit.bonusDamage, 36);
  assert.equal(pBorgia.hp, 515);

  const pWidow = { fidelityMode: 'adapted', energy: 40, maxEnergy: 100, equippedWeaponRune: getWeaponRune('widow_clan_plasma_edge') };
  const wHit = applyWeaponRuneHit({ player: pWidow, target: { hp: 300 }, baseDamage: 200, targetKind: 'xenomorph', audio: silentAudio });
  assert.equal(wHit.statusApplied, 'widow_plasma');
  assert.equal(wHit.bonusDamage, 28);
  assert.equal(pWidow.energy, 48);

  const aTarget = { hp: 300 };
  const aHit = applyWeaponRuneHit({ player: { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('arachnoid_acid_barbs') }, target: aTarget, baseDamage: 200, targetKind: 'xenomorph', audio: silentAudio });
  assert.equal(aHit.statusApplied, 'acid_barbs');
  assert.equal(aHit.bonusDamage, 32);
  assert.equal(aTarget._runeBleedDps, 38);

  assert.equal(applyWeaponRuneHit({ player: pBorgia, target: { hp: 5000 }, baseDamage: 200, targetKind: 'boss', isBattleSimulation: true }).runeId, 'none');

  assert.equal(isRelicUnlocked('hunter_borgia_mask', 37), false);
  assert.equal(isRelicUnlocked('hunter_borgia_mask', 38), true);
  assert.equal(isRelicUnlocked('arachnoid_fang_crest', 22), true);
  assert.equal(isRelicUnlocked('vydrach_alpha_horn', 24), true);

  const scene = new THREE.Scene();
  const p = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const baseHp = p.maxHp;
  assert.equal(applyTrophyRelicToPlayer(p, 'hunter_borgia_mask', { trophyCount: 40, isBattleSimulation: false }).id, 'hunter_borgia_mask');
  assert.equal(p.maxHp, baseHp + 280);
  const pSim = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  assert.equal(applyTrophyRelicToPlayer(pSim, 'hunter_borgia_mask', { trophyCount: 40, isBattleSimulation: true }).id, 'none');
  assert.equal(pSim.maxHp, baseHp);
  p.dispose();
  pSim.dispose();

  for (const chId of [
    'borgia_penthouse_renegade_duel',
    'capcom_power_plant_arachnoid',
    'lv742_vydrach_alpha_hunt',
    'widow_clan_flagship_defense',
    'forever_midnight_shesh_kuk',
    'skinner_bad_blood_rampage',
    'tichinde_ryushi_redemption',
    'riverdale_crossover_brawl'
  ]) {
    assert.ok(getHuntChallenge(chId), `Missing challenge ${chId}`);
  }

  const prevDoc = globalThis.document;
  try {
    const telemetryBar = { textContent: '' };
    const telemetryText = { textContent: '' };
    const rankMedal = { src: '' };
    const codexCards = [];
    globalThis.document = {
      getElementById(id) {
        if (id === 'menu-aaa-telemetry-bar') return telemetryBar;
        if (id === 'menu-aaa-telemetry-text') return telemetryText;
        if (id === 'menu-rank-medallion') return rankMedal;
        return null;
      },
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
    ui.trophyStats = { totalKos: 2600, skullsCollected: 42, highestCombo: 120 };
    ui.updateMainMenuTelemetry();
    assert.equal(rankMedal.src, '/assets/aaa/sprites/rank-ancient.png');
    assert.match(telemetryText.textContent, /200 CHASSEURS/);
    assert.match(telemetryText.textContent, /72 TERRAINS/);
    assert.match(telemetryText.textContent, /46 BOSS/);
    assert.match(telemetryText.textContent, /50 ÉPREUVES/);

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
      'yautja-game-extinction-hunter',
      'yautja-print-hashori',
      'yautja-print-renegade',
      'yautja-print-shesh-kuk',
      'yautja-print-shorty-war',
      'yautja-print-skinner',
      'yautja-print-tichinde',
      'yautja-print-predator-archie',
      'yautja-game-concrete-hunter-borgia',
      'yautja-game-capcom-arachnoid',
      'yautja-game-extinction-vydrach',
      'yautja-print-machiko'
    ]) {
      assert.ok(titles.some(t => t.includes(ybId)), `Expected ${ybId} in Yautja_Base Codex tab`);
    }
  } finally {
    globalThis.document = prevDoc;
  }
});
