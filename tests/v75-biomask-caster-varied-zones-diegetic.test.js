import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA, PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { createBattlefieldLayout, BATTLEFIELD_LAYOUT_PATTERNS } from '../js/data/BattlefieldLayouts.js';
import { EnvironmentManager } from '../js/entities/Environment.js';

const audioStub = new Proxy({}, { get: () => () => {} });
const levelById = id => LEVELS_DATA.find(level => level.id === id);

test('v75 Bio-Mask Tri-Laser: all 3 rays originate directly from the 3 red Bio-Mask temple diode anchors', () => {
  const scene = new THREE.Scene();
  const player = new Player(scene, CHARACTERS_DATA[0], audioStub);
  try {
    assert.equal(player.bioMaskLaserAnchors?.length, 3, 'Bio-Mask exposes 3 exact tri-laser diode anchors');
    assert.equal(player.laserGroup.children.length, 3, 'Tri-laser renders 3 rays');

    // Move & rotate hunter to non-origin pose and verify rays stay welded to the Bio-Mask temple
    player.position.set(12, 1.5, -8);
    player.rotationY = 0.85;
    player.mesh.position.copy(player.position);
    player.mesh.rotation.y = player.rotationY;
    player.mesh.updateMatrixWorld(true);

    const targetWorld = new THREE.Vector3(24, 2.0, 6);
    player.updateLaserLock(targetWorld);

    const anchorWorldPositions = player.getBioMaskLaserEmitterWorldPositions();
    assert.equal(anchorWorldPositions.length, 3);

    for (let i = 0; i < 3; i++) {
      const line = player.laserGroup.children[i];
      const posAttr = line.geometry.attributes.position;
      const rayStartWorld = player.laserGroup.localToWorld(
        new THREE.Vector3(posAttr.getX(0), posAttr.getY(0), posAttr.getZ(0))
      );
      const dist = rayStartWorld.distanceTo(anchorWorldPositions[i]);
      assert.ok(dist < 1e-4, `Tri-laser ray #${i} must originate at Bio-Mask temple diode (gap=${dist})`);
      // Must be near head height (~4.15 + player.position.y), NEVER down at shoulder/chest (3.4)
      assert.ok(rayStartWorld.y > player.position.y + 4.0, `Ray #${i} starts at head Bio-Mask height (${rayStartWorld.y.toFixed(3)})`);
    }

    // Ray triad spacing matches the Bio-Mask diode cluster (~0.023–0.05u), not the old 0.60m wide ring
    const spread02 = anchorWorldPositions[0].distanceTo(anchorWorldPositions[2]);
    assert.ok(spread02 > 0.02 && spread02 < 0.08, `Bio-Mask emitter triad spacing is compact (${spread02.toFixed(4)}u)`);
  } finally {
    player.dispose?.();
  }
});

test('v75 Articulated Shoulder Plasmacaster: tracks target yaw/pitch, recoils on fire, folds when stowed, and fires plasma from exact muzzle anchor', () => {
  const scene = new THREE.Scene();
  const wolfData = PLAYABLE_HUNTERS_DATA.find(c => c.id === 'wolf_predator') ?? CHARACTERS_DATA[0];
  const player = new Player(scene, wolfData, audioStub);
  try {
    // Wolf mounts dual articulated shoulder casters
    assert.equal(player.plasmaCasters?.length, 2, 'Wolf mounts 2 articulated shoulder plasma casters');
    const leftCaster = player.plasmaCasters[0];
    assert.ok(leftCaster.armGroup && leftCaster.yawPivot && leftCaster.pitchPivot && leftCaster.barrelGroup && leftCaster.muzzleAnchor);

    player.position.set(5, 0, -3);
    player.rotationY = 0;
    player.mesh.position.copy(player.position);
    player.mesh.rotation.y = 0;

    // Aim to the right & upward: caster yaw and pitch must articulate toward the target
    const offAxisTarget = new THREE.Vector3(18, 9, 14);
    player.updateLaserLock(offAxisTarget);
    for (let i = 0; i < 25; i++) player.update(0.04, null);
    assert.ok(leftCaster.yawPivot.rotation.y > 0.2, `Plasmacaster yaw tracks target right (${leftCaster.yawPivot.rotation.y.toFixed(3)})`);
    assert.ok(leftCaster.pitchPivot.rotation.x < -0.15, `Plasmacaster pitch tilts up toward target (${leftCaster.pitchPivot.rotation.x.toFixed(3)})`);

    // Charge plasma: charge orb becomes visible right on the barrel muzzle
    player.isChargingPlasma = true;
    player.plasmaChargeTime = 0.4;
    player.update(0.05, null);
    assert.equal(leftCaster.chargeOrbMesh.visible, true, 'muzzle charge orb glows during charge');

    // Fire plasma shot: projectile spawns AT the live muzzle anchor world position & triggers barrel recoil
    const muzzleBeforeFire = player.getPlasmaMuzzleWorldPosition(0);
    const shot = player.firePlasmaShot(false);
    assert.ok(shot, 'firePlasmaShot succeeds');
    assert.ok(shot.position.distanceTo(muzzleBeforeFire) < 1e-4, `Plasma bolt exits exact muzzle anchor (gap=${shot.position.distanceTo(muzzleBeforeFire)})`);
    assert.ok(shot.position.y > player.position.y + 3.0, `Plasma bolt originates at shoulder caster height (${shot.position.y.toFixed(2)}), not stomach y=2.5`);
    assert.ok(leftCaster.recoil > 0.1, 'Firing induces barrel recoil kickback');
    assert.ok(leftCaster.barrelGroup.position.z < -0.1, 'Barrel physically translates backward on recoil');

    // Stowing / folding retracts the shoulder servo arm smoothly onto the dorsal pack
    player.isChargingPlasma = false;
    player.updateLaserLock(null);
    player.setPlasmaCasterDeployed(false);
    for (let i = 0; i < 30; i++) player.update(0.05, null);
    assert.ok(leftCaster.armGroup.rotation.x < -0.9, `Stowing folds shoulder arm backward (${leftCaster.armGroup.rotation.x.toFixed(3)})`);
  } finally {
    player.dispose?.();
  }
});

test('v75 Non-Uniform Varied Zones across all 66 maps: diverse sector counts (4-9), 8 topologies, non-square aspect ratios, and polygonal footprints', () => {
  const counts = new Set();
  const patterns = new Set();
  const layouts = new Set();
  let nonSquareZones = 0;
  let totalNonInsertionZones = 0;

  for (const level of LEVELS_DATA) {
    const layout = createBattlefieldLayout(level);
    counts.add(layout.sectors.length);
    patterns.add(layout.layoutPattern);
    layouts.add(JSON.stringify(layout.sectors.map(s => [Math.round(s.center[0]), Math.round(s.center[1])])));

    assert.ok(layout.sectors.length >= 4 && layout.sectors.length <= 9, `${level.id} count=${layout.sectors.length}`);
    assert.equal(layout.corridors.length, layout.sectors.length - 1);
    assert.equal(layout.gates.length, layout.sectors.length - 1);

    // Zero sector AABB overlap
    for (let i = 0; i < layout.sectors.length; i++) {
      const a = layout.sectors[i].bounds;
      assert.ok(Array.isArray(layout.sectors[i].footprint) && layout.sectors[i].footprint.length === 8, `${level.id}/${layout.sectors[i].id} has non-square 8-vertex footprint`);
      if (i > 0) {
        totalNonInsertionZones++;
        const w = a.maxX - a.minX, d = a.maxZ - a.minZ;
        if (Math.abs(w - d) >= 8) nonSquareZones++;
      }
      for (let j = i + 1; j < layout.sectors.length; j++) {
        const b = layout.sectors[j].bounds;
        const overlaps = a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
        assert.equal(overlaps, false, `${level.id} sectors ${i} and ${j} overlap`);
      }
    }
  }

  assert.ok(counts.has(4) && counts.has(5) && counts.has(6) && counts.has(7) && counts.has(8) && counts.has(9), `Full 4..9 sector variety present: ${[...counts].sort()}`);
  assert.equal(patterns.size, Object.keys(BATTLEFIELD_LAYOUT_PATTERNS).length, 'All 8 layout dispositions are used across the 66 maps');
  assert.ok(layouts.size >= 35, `At least 35 distinct spatial layouts across 66 maps (got ${layouts.size})`);
  assert.equal(nonSquareZones, totalNonInsertionZones, 'Every non-insertion zone has a non-square aspect ratio');
});

test('v75 Diegetic Biome Perimeters & Polygonal 3D Floors: zero prototype box walls across all biomes and clean resource disposal', () => {
  const cases = [
    { id: 'gunnison_forest', expectedStyle: 'natural-embankment-treeline', propMesh: 'detail-perimeter-trees' },
    { id: 'ryushi_desert_outpost', expectedStyle: 'stratified-canyon-cliffs', propMesh: 'detail-perimeter-canyon-spires' },
    { id: 'xenomorph_prime', expectedStyle: 'biomechanical-resin-cavern', propMesh: 'detail-perimeter-hive-ribs' },
    { id: 'antarctic_pyramid', expectedStyle: 'glacial-crag-masonry', propMesh: 'detail-perimeter-monoliths' },
    { id: 'lava_planet_caldera', expectedStyle: 'obsidian-caldera-cliff', propMesh: 'detail-perimeter-monoliths' },
    { id: 'capcom_san_drad_city', expectedStyle: 'urban-barricade-facades', propMesh: 'detail-perimeter-urban-facades' },
    { id: 'romulus_station', expectedStyle: 'armored-hull-bulkheads', propMesh: 'detail-perimeter-hull-ribs' }
  ];

  for (const { id, expectedStyle, propMesh } of cases) {
    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    env.buildLevelEnvironment(levelById(id));

    const walls = env.root.getObjectByName('battlefield-walls');
    assert.ok(walls, `${id} builds perimeter wall mesh`);
    assert.equal(walls.userData.diegeticStyle, expectedStyle, `${id} uses diegetic style ${expectedStyle}`);
    const dressing = env.root.getObjectByName(propMesh);
    assert.ok(dressing?.isInstancedMesh && dressing.count > 10, `${id} renders instanced diegetic perimeter dressing (${propMesh})`);

    // Non-insertion sector floor uses sculpted polygonal shape (>4 boundary vertices, not a raw 4-corner quad)
    const secondSector = env.battlefieldLayout.sectors[1];
    const floor = env.root.getObjectByName(`battlefield-floor-${secondSector.id}`);
    assert.ok(floor?.geometry?.attributes?.position?.count >= 8, `${id} sector ${secondSector.id} floor is polygonal`);

    // Single clean disposal verification
    const geometries = new Set(env.geometries.values()), materials = new Set(env.materials.values());
    const disposed = new Map();
    for (const res of [...geometries, ...materials]) {
      res.addEventListener('dispose', () => disposed.set(res, (disposed.get(res) ?? 0) + 1));
    }
    env.clearEnvironment();
    assert.equal(scene.children.length, 0, `${id} clears scene completely`);
    for (const res of [...geometries, ...materials]) {
      assert.equal(disposed.get(res), 1, `${id} disposes every geometry/material exactly once`);
    }
  }
});
