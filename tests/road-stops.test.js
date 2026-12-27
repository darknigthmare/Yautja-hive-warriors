import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { getBattlefieldMapVariant } from '../js/data/BattlefieldMapVariants.js';
import { FRONT_SCENERY } from '../js/entities/FrontScenery.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { ROAD_STOPS, planRoadStops, updateRoadStops } from '../js/entities/RoadStops.js';
import { m577HullIntersectsCollider } from '../js/battlefield/APCHullFootprint.js';

const world = mapId => { const env = new EnvironmentManager(new THREE.Scene()); env.buildLevelEnvironment({ ...LEVELS_DATA.find(row => row.id === getBattlefieldMapVariant(mapId).baseLevelId), mapId, battlefield: true, strategicMode: true, mapSeed: 0 }); return env; };
// STOPS_PART=1/3 runs a third of the maps.
const [part, parts] = (process.env.STOPS_PART ?? '1/1').split('/').map(Number);
for (const [order, mapId] of Object.keys(FRONT_SCENERY.maps).entries()) if (order % parts === part - 1) test(`${mapId}: no long road is left empty, and its middle stays free for a column, an APC and its evacuation`, () => {
  const env = world(mapId), { corridors, sectors, gates } = env.battlefieldLayout, inside = (b, x, z, m = 0) => x > b.minX - m && x < b.maxX + m && z > b.minZ - m && z < b.maxZ + m;
  for (const corridor of corridors) {
    const { axis, bounds } = corridor, [low, high] = axis === 'x' ? [bounds.minX, bounds.maxX] : [bounds.minZ, bounds.maxZ]; let bare = 0;
    for (let along = low; along <= high; along += 4) {
      const [x, z] = axis === 'x' ? [along, corridor.center[1]] : [corridor.center[0], along];
      const near = sectors.some(item => inside(item.bounds, x, z)) || gates.some(gate => Math.hypot(gate.center[0] - x, gate.center[1] - z) < 20) || env.roadStops.some(stop => Math.hypot(stop.x - x, stop.z - z) < 12) || corridors.some(other => other.axis !== axis && inside(other.bounds, x, z));
      bare = near ? 0 : bare + 4; assert.ok(bare <= 130, `${corridor.id}: ${bare} units with nothing at ${x}, ${z}`);
    }
  }
  for (const { x, z, axis, group } of env.roadStops) {
    const own = env.colliders.filter(item => item.owner === group.name); assert.equal(own.length, 2);
    for (let along = -14; along <= 14; along += 2) {
      const point = axis === 'x' ? new THREE.Vector3(x + along, 0, z) : new THREE.Vector3(x, 0, z + along), before = point.clone();
      env.resolveMovement(point, 2.6, 4.3); assert.ok(point.distanceTo(before) < 1e-6, `${group.name}: the middle is free`);
      assert.ok(own.every(item => m577HullIntersectsCollider(point, axis === 'x' ? Math.PI / 2 : 0, item) === false), 'an APC goes through without touching');
    }
    for (const item of own) {
      const way = new THREE.Vector3(Math.sin(item.rotation), 0, Math.cos(item.rotation)).multiplyScalar(2), at = new THREE.Vector3(item.x, 0, item.z), shot = y => env.hasLineOfSight(at.clone().add(way).setY(y), at.clone().sub(way).setY(y));
      assert.equal(shot(.8), false, 'a low shot stops in the shelter'); assert.equal(shot(3), true, 'one aims over it standing');
    }
  }
  const [stop] = env.roadStops; if (stop) { updateRoadStops(env, [{ x: stop.x, z: stop.z }]); assert.ok(stop.group.visible); updateRoadStops(env, [{ x: stop.x + 9999, z: stop.z }]); assert.equal(stop.group.visible, false); }
  env.clearEnvironment(); assert.equal(env.roadStops.length, 0); assert.equal(env.scene.children.length, 0);
});

test('halts are the same at each visit, and off the battle maps there is none', () => {
  const env = world('LD-23'), plan = planRoadStops(env.battlefieldLayout, env.type), again = planRoadStops(env.battlefieldLayout, env.type); assert.deepEqual(plan, again); assert.equal(plan.length, env.roadStops.length); assert.ok(plan.length > 40);
  assert.ok(plan.every((a, i) => plan.every((b, j) => i === j || Math.hypot(a.x - b.x, a.z - b.z) >= ROAD_STOPS.apart))); env.clearEnvironment();
  const campaign = new EnvironmentManager(new THREE.Scene()); campaign.buildLevelEnvironment(LEVELS_DATA[0]); assert.equal(campaign.roadStops.length, 0); campaign.clearEnvironment();
});
