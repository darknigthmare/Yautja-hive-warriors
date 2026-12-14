import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';

import { CHARACTERS_DATA, EXTENDED_HUNTERS_DATA, PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { Player } from '../js/entities/Player.js';
import { parseMenuImages } from '../js/graphics/MenuBackdrop.js';
import { PBR_SURFACE_TEXTURES, createSurfaceMaterial } from '../js/graphics/SurfaceLibrary.js';
import {
  AAA_RASTER_ASSETS,
  renderAaaBiomeVisual,
  renderAaaHunterVisual
} from '../js/ui/ModernAaaVisualAssets.js';
import {
  WEAPON_ATTRIBUTE_RUNES,
  applyWeaponRuneHit,
  getWeaponRune
} from '../js/engine/WeaponAttributeRunes.js';
import { HUNT_CHALLENGES, getHuntChallenge } from '../js/engine/HuntChallenges.js';
import { UIManager } from '../js/ui/UIManager.js';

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

test('v72.0 AAA raster key-art, PBR textures, transparent RGBA sprites, and menu manifest exist with valid binary headers', () => {
  assert.equal(AAA_RASTER_ASSETS.fidelity1to1Verified, false, 'Contract #8: generated raster art never claims certified 1:1 fidelity');

  for (const group of ['keyArt', 'textures', 'sprites', 'portraits', 'biomes']) {
    for (const url of Object.values(AAA_RASTER_ASSETS[group])) {
      assertValidImageFile(url);
    }
  }

  for (const [surfaceType, spec] of Object.entries(PBR_SURFACE_TEXTURES)) {
    for (const url of Object.values(spec)) {
      assertValidImageFile(url);
    }
    const mat = createSurfaceMaterial(surfaceType);
    assert.ok(mat.isMeshStandardMaterial, `Surface ${surfaceType} creates deterministic PBR material in Node`);
  }

  const manifest = JSON.parse(readFileSync(resolve('public/menu/manifest.json'), 'utf8'));
  const parsed = parseMenuImages(manifest);
  assert.equal(parsed.length, 4, 'Menu manifest exposes all 4 AAA widescreen key-art images');
  for (const entry of parsed) {
    assertValidImageFile(`/menu/${entry.file}`);
  }

  const jhVisual = renderAaaHunterVisual('jungle_hunter');
  assert.ok(jhVisual.includes('<svg') && jhVisual.includes('class="aaa-raster-artwork"') && jhVisual.includes('/assets/aaa/portraits/jungle_hunter.png'));

  const pyrVisual = renderAaaBiomeVisual('antarctic_pyramid');
  assert.ok(pyrVisual.includes('<svg') && pyrVisual.includes('class="aaa-raster-artwork"') && pyrVisual.includes('/assets/aaa/biomes/antarctic_pyramid.jpg'));
});

test('v72.0 reaches 64 playable hunters (4 new Extinction/PHG legends) with bounded 3D builds and clean disposal', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.equal(EXTENDED_HUNTERS_DATA.length, 57);
  assert.equal(PLAYABLE_HUNTERS_DATA.length, 64);

  const ui = Object.create(UIManager.prototype);
  for (const id of ['brawler_extinction_predator', 'disc_master_extinction_predator', 'stalker_extinction_predator', 'exalted_phg_predator']) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing hunter ${id}`);
    assert.equal(data.reference.fidelity1to1Verified, false);
    assert.ok(Array.isArray(data.yautjaBaseRefs) && data.yautjaBaseRefs.length >= 1, `${id} must bind to Yautja_Base`);
    assert.equal(ui._hunterFilterBucket(data), 'game');

    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    let meshes = 0;
    player.mesh.traverse(obj => { if (obj.isMesh) meshes++; });
    assert.ok(meshes > 5 && meshes < 70, `${id} meshes=${meshes}`);
    player.dispose();
    assert.equal(scene.children.length, 0);
  }
});

test('v72.0 expands Forged Weapon Runes to 11 (Vibranium Breaker + Cloak Ambush) and Clan Challenges to 30', () => {
  assert.equal(WEAPON_ATTRIBUTE_RUNES.length, 11);
  assert.equal(HUNT_CHALLENGES.length, 30);

  for (const id of ['lv742_brawler_gauntlet', 'disc_master_citadel_spin', 'stalker_backwater_optics', 'exalted_wakanda_blades']) {
    assert.ok(getHuntChallenge(id), `Missing Wave 10 challenge ${id}`);
  }

  const vibHit = applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('vibranium_breaker_edge') },
    target: { hp: 5000 },
    baseDamage: 200,
    targetKind: 'boss',
    audio: silentAudio
  });
  assert.equal(vibHit.statusApplied, 'vibranium');
  assert.equal(vibHit.bonusDamage, 36);

  const ambushHit = applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', isCloaked: true, equippedWeaponRune: getWeaponRune('cloak_ambush_rune') },
    target: { hp: 300 },
    baseDamage: 200,
    targetKind: 'xenomorph',
    audio: silentAudio
  });
  assert.equal(ambushHit.statusApplied, 'ambush');
  assert.equal(ambushHit.bonusDamage, 50);

  const uncloakedHit = applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', isCloaked: false, equippedWeaponRune: getWeaponRune('cloak_ambush_rune') },
    target: { hp: 300 },
    baseDamage: 200,
    targetKind: 'xenomorph',
    audio: silentAudio
  });
  assert.equal(uncloakedHit.bonusDamage, 0);

  // Contract #3 bypass on BattleSimulation
  assert.equal(applyWeaponRuneHit({
    player: { fidelityMode: 'adapted', isCloaked: true, equippedWeaponRune: getWeaponRune('cloak_ambush_rune') },
    target: { hp: 300 },
    baseDamage: 200,
    isBattleSimulation: true
  }).runeId, 'none');
});
