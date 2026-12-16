import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { LEVELS_DATA } from '../js/data/levelsData.js';
import { createBattlefieldLayout } from '../js/data/BattlefieldLayouts.js';
import { EnvironmentManager } from '../js/entities/Environment.js';

const levelById = id => LEVELS_DATA.find(l => l.id === id);

test('v91 Val Verde Musou narrative progression: coastal beach insertion -> forest trail -> Hopper Huey canopy wreck -> guerrilla camp -> river ford -> Dutch traps -> final crater', () => {
  const level = levelById('val_verde_jungle');
  const scene = new THREE.Scene();
  const env = new EnvironmentManager(scene);
  try {
    env.buildLevelEnvironment(level);
    const layout = env.battlefieldLayout;

    assert.equal(layout.coastalInsertion, true, 'Val Verde opens on a coastal beach');
    assert.equal(layout.sectors[0].narrative.terrainKind, 'coastal_beach');
    assert.match(layout.sectors[0].name, /Plage/i);
    assert.equal(layout.sectors[1].narrative.landmarkTheme, 'hopper_huey_canopy');
    assert.match(layout.sectors[1].name, /Hopper/i);
    assert.equal(layout.sectors[2].narrative.landmarkTheme, 'guerrilla_outpost');
    assert.equal(layout.sectors[4].narrative.waterBed, true);
    assert.equal(layout.sectors[5].narrative.landmarkTheme, 'dutch_traps');
    assert.equal(layout.sectors.at(-1).narrative.terrainKind, 'duel_crater');

    // Coastal ocean & surf shoreline strictly outside playable rear edge
    const ocean = env.root.getObjectByName('detail-coastal-ocean-shoreline');
    const surf = env.root.getObjectByName('detail-coastal-surf-foam');
    assert.ok(ocean?.isMesh && surf?.isMesh, 'Val Verde builds coastal ocean and surf foam');
    const s0 = layout.sectors[0].center, s1 = layout.sectors[1].center;
    const coastX = Math.abs(s1[0] - s0[0]) >= Math.abs(s1[1] - s0[1]) ? -Math.sign(s1[0] - s0[0]) : 0;
    const coastZ = Math.abs(s1[0] - s0[0]) >= Math.abs(s1[1] - s0[1]) ? 0 : -Math.sign(s1[1] - s0[1]);
    assert.ok(ocean.position.x * coastX + ocean.position.z * coastZ > 70, 'ocean extends strictly behind rear coastal beach edge');

    // Insertion ground retains Y=0 while blending warm coastal sand into inland jungle loam
    const ground = env.root.getObjectByName('detail-tessellated-ground');
    const pos = ground.geometry.attributes.position, col = ground.geometry.attributes.color;
    let shoreRedSum = 0, shoreCount = 0, inlandRedSum = 0, inlandCount = 0;
    for (let i = 0; i < pos.count; i++) {
      assert.equal(pos.getY(i), 0);
      const proj = pos.getX(i) * coastX + pos.getZ(i) * coastZ;
      if (proj > 40) { shoreRedSum += col.getX(i); shoreCount++; }
      else if (proj < -40) { inlandRedSum += col.getX(i); inlandCount++; }
    }
    assert.ok(shoreRedSum / shoreCount > inlandRedSum / inlandCount + 0.12, 'coastal beach sand transitions smoothly into inland jungle earth');

    // Sector 1 builds Hopper's crashed Huey suspended in the banyan canopy
    const s1Group = env.sectorVisuals.get(layout.sectors[1].id).getObjectByName(`battlefield-sector-architecture-${layout.sectors[1].id}`);
    assert.equal(s1Group.userData.landmarkTheme, 'hopper_huey_canopy');
    const sigs = new Set(s1Group.userData.landmarks.map(l => l.signature));
    assert.ok(sigs.has('hopper-huey-canopy-wreck'), 'Sector 1 renders Hopper Huey canopy wreck');
    assert.ok(sigs.has('natural-clearing-cairn'), 'Sector 1 pairs wreck with wild natural clearing cover');
    const hueyBox = new THREE.Box3().setFromObject(s1Group);
    assert.ok(hueyBox.max.y > 9.5, `Hopper Huey sits high in canopy boughs (maxY=${hueyBox.max.y.toFixed(2)})`);

    // River crossing sector includes shallow shimmering river ford strip
    const riverSector = layout.sectors[4];
    const ford = env.sectorVisuals.get(riverSector.id).getObjectByName(`battlefield-${riverSector.id}-river-ford`);
    assert.ok(ford?.isMesh, 'Val Verde river sector includes river ford water strip');
  } finally {
    env.clearEnvironment();
  }
  assert.equal(scene.children.length, 0);
});

test('v91 Seamless continuous terrain, organic treelines and worn canopy trails eliminate boxed-room feel in natural biomes', () => {
  for (const id of ['val_verde_jungle', 'gunnison_forest', 'prey_comanche_territory', 'game_preserve_planet']) {
    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    try {
      env.buildLevelEnvironment(levelById(id));
      const layout = env.battlefieldLayout;

      // Continuous outer terrain sits level with combat floor (no -8.2m chasm void around non-bridge rooms)
      const skirt = env.root.getObjectByName('detail-battlefield-outer-skirt');
      assert.equal(skirt.userData.seamlessContinuousTerrain, true);
      if (!layout.tacticalBridges.length) {
        const yMin = new THREE.Box3().setFromObject(skirt).min.y;
        assert.ok(yMin >= -0.1, `${id}: continuous terrain has no deep void gap (minY=${yMin})`);
      }

      // Organic perimeter uses low mossy embankment (< 2.2m) screened by lush living treeline, never 5.2m dungeon walls
      const walls = env.root.getObjectByName('battlefield-walls');
      assert.equal(walls.userData.seamlessOrganicPerimeter, true);
      const wallBox = new THREE.Box3().setFromObject(walls);
      assert.ok(wallBox.max.y < 2.2, `${id}: organic embankment stays low and natural (maxY=${wallBox.max.y.toFixed(2)})`);

      const trees = env.root.getObjectByName('detail-perimeter-trees');
      const canopies = env.root.getObjectByName('detail-perimeter-canopies');
      assert.ok(trees?.isInstancedMesh && trees.count >= 80, `${id}: dense living treeline perimeter (count=${trees?.count})`);
      assert.ok(canopies?.geometry?.attributes?.color, `${id}: perimeter canopy has leafy vertex colors`);

      // Non-insertion sector floor is radially subdivided with feathered edge blending
      const s1 = layout.sectors[1];
      const floor = env.root.getObjectByName(`battlefield-floor-${s1.id}`);
      assert.ok(floor.geometry.attributes.position.count >= 17, `${id}: radially subdivided blended sector floor`);
      assert.ok(floor.geometry.attributes.color, `${id}: sector floor uses sub-biome vertex colors`);

      // Organic corridors use worn natural trails and canopy trail arches (not rectangular hallway planks)
      const c0 = layout.corridors[0];
      const trailMesh = env.root.getObjectByName(c0.id);
      assert.ok(trailMesh.geometry.attributes.position.count > 100, `${id}: corridor uses worn irregular trail geometry`);
      const corrArch = env.corridorVisuals.get(c0.id);
      assert.equal(corrArch.userData.corridorStyle, 'organic-canopy-trail');

      // Contract #5: physical boundary containment still stops out-of-bounds movement
      const gate = layout.gates[0];
      const lat = gate.axis === 'x' ? new THREE.Vector3(0, 0, 15) : new THREE.Vector3(15, 0, 0);
      const probe = new THREE.Vector3(gate.center[0], 0, gate.center[1]).add(lat);
      env.resolveMovement(probe);
      assert.ok(Math.abs(gate.axis === 'x' ? probe.z - gate.center[1] : probe.x - gate.center[0]) <= layout.corridorWidth / 2 - 0.74);
    } finally {
      env.clearEnvironment();
    }
    assert.equal(scene.children.length, 0);
  }
});

test('v91 Biome-diegetic tactical blockade gates replace generic sci-fi barriers across all 6 biome archetypes', () => {
  const cases = [
    ['val_verde_jungle', 'felled-timber-barricade'],
    ['gunnison_forest', 'felled-timber-barricade'],
    ['ryushi_desert_outpost', 'canyon-rockslide-barricade'],
    ['xenomorph_prime', 'chitin-resin-membrane'],
    ['antarctic_pyramid', 'obsidian-glyph-monolith'],
    ['capcom_san_drad_city', 'tactical-roadblock-barricade'],
    ['la_rooftops', 'tactical-roadblock-barricade'],
    ['romulus_station', 'pressurized-airlock-bulkhead']
  ];
  for (const [id, expectedStyle] of cases) {
    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    try {
      env.buildLevelEnvironment(levelById(id));
      const gate = env.battlefieldLayout.gates[0];
      const visual = env.gateVisuals.get(gate.id);
      assert.equal(visual.frame.userData.gateStyle, expectedStyle, `${id} gate uses ${expectedStyle}`);
      assert.equal(visual.panel.visible, true);
      assert.equal(env.openGate(gate.id), true);
      assert.equal(visual.panel.visible, false);
      assert.equal(env.closeGate(gate.id), true);
      assert.equal(visual.panel.visible, true);

      const resources = [...new Set([...env.geometries.values(), ...env.materials.values()])];
      const counts = new Map();
      resources.forEach(r => r.addEventListener('dispose', () => counts.set(r, (counts.get(r) ?? 0) + 1)));
      env.clearEnvironment();
      assert.equal(scene.children.length, 0);
      for (const r of resources) assert.equal(counts.get(r), 1, `${id}: every gate/env resource disposed once`);
    } finally {
      env.clearEnvironment();
    }
  }
});

test('v91 Flagship franchise maps build bespoke narrative landmarks and all 66 maps resolve valid narrative stages', () => {
  for (const level of LEVELS_DATA) {
    const layout = createBattlefieldLayout(level);
    for (const sector of layout.sectors) {
      assert.ok(sector.name && sector.name.length > 2, `${level.id}/${sector.id} has narrative name`);
      assert.ok(sector.narrative?.terrainKind && sector.narrative?.landmarkTheme, `${level.id}/${sector.id} has narrative metadata`);
      assert.equal(sector.narrative.groundTint.length, 3);
      assert.ok(sector.narrative.groundTint.every(Number.isFinite));
    }
  }

  const flagshipSignatures = [
    ['gunnison_forest', 1, 'crashed-scout-ship-hull'],
    ['prey_comanche_territory', 2, 'comanche-plains-lodge'],
    ['prey_comanche_territory', 7, 'predator-totem-camp'],
    ['game_preserve_planet', 1, 'predator-totem-camp'],
    ['game_preserve_planet', 5, 'crashed-scout-ship-hull']
  ];
  for (const [id, sectorIdx, expectedSig] of flagshipSignatures) {
    const env = new EnvironmentManager(new THREE.Scene());
    try {
      env.buildLevelEnvironment(levelById(id));
      const sector = env.battlefieldLayout.sectors[sectorIdx];
      const arch = env.sectorVisuals.get(sector.id).getObjectByName(`battlefield-sector-architecture-${sector.id}`);
      const sigs = new Set(arch.userData.landmarks.map(l => l.signature));
      assert.ok(sigs.has(expectedSig), `${id} sector[${sectorIdx}] builds ${expectedSig} (got ${[...sigs].join(', ')})`);
    } finally {
      env.clearEnvironment();
    }
  }
});
