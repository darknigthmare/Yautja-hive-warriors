import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { getBattlefieldMapVariant } from '../js/data/BattlefieldMapVariants.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { GALLERY, galleryStyle, planGalleries, updateGalleries, wallSpans } from '../js/entities/Galleries.js';
import { resolveThirdPersonCamera } from '../js/engine/CameraCollision.js';
import { readDecorKit } from '../js/graphics/DecorKit.js';
import { readFileSync } from 'node:fs';

const world = (id, mapId) => { const env = new EnvironmentManager(new THREE.Scene()), base = mapId ? getBattlefieldMapVariant(mapId).baseLevelId : id; env.buildLevelEnvironment({ ...LEVELS_DATA.find(row => row.id === base), ...(mapId ? { mapId, battlefield: true, strategicMode: true, mapSeed: 0 } : {}) }); return env; };

for (const [id, mapId, style] of [['xenomorph_prime', null, 'hive'], ['romulus_station', null, 'station'], ['yautja_clan_ship', null, 'ship'], [null, 'LD-23', 'hive'], [null, 'LD-20', 'station']]) test(`${mapId ?? id}: passages are walked under a solid vault, at their whole width`, () => {
  const env = world(id, mapId), half = env.battlefieldLayout.corridorWidth / 2;
  assert.ok(env.galleries.length >= env.battlefieldLayout.gates.length * .7, `${env.galleries.length} of ${env.battlefieldLayout.gates.length}`);
  assert.ok(env.galleries.every(gallery => gallery.style === style));
  for (const gate of env.battlefieldLayout.gates) env.openGate(gate.id); // A shut one further back holds everyone behind it.
  for (const { gate, group, length } of env.galleries) {
    const at = (x, y, z) => group.localToWorld(new THREE.Vector3(x, y, z));
    for (let z = -length / 2 - 6; z <= length / 2 + 6; z += 4) for (const x of [-half + 1.8, 0, half - 1.8]) {
      const point = at(x, 0, z), before = point.clone(); if (Math.abs(x) > 1 && Math.abs(Math.abs(z) - 13) < 2.4) continue; // The posts of the walls.
      env.resolveMovement(point, .75, 4.3); assert.ok(point.distanceTo(before) < 1e-6, `${gate.id}: nothing hidden in the way at ${x}, ${z}`);
      assert.equal(env.getElevationAt(point.x, point.z, 0), 0, 'the ground stays the ground'); assert.equal(env.getPlacementElevationAt(point.x, point.z), env.getPlacementElevationAt(before.x, before.z));
    }
    assert.equal(env.hasLineOfSight(at(0, 2, 0), at(0, 40, 0)), false, 'the vault stops what is fired up or down'); assert.equal(env.hasLineOfSight(at(-half + 2, 3, 6), at(half - 2, 3, -6)), true);
    assert.equal(env.hasLineOfSight(at(0, 3, -length / 2 - 4), at(0, 3, length / 2 + 4)), true, 'one sees and shoots from one room to the next');
    const leap = at(0, 12, 0); assert.equal(env.resolveVerticalMovement(leap, 2, 4.3).blocked, true); assert.ok(leap.y + 4.3 <= GALLERY.height, 'a leap ends under the vault');
    assert.ok(Math.abs(env.getElevationAt(at(0, 0, 0).x, at(0, 0, 0).z, 14) - GALLERY.top) < 1e-6, 'whoever falls on the roof stands on it');
    const camera = resolveThirdPersonCamera(at(0, 2, 0), at(0, 22, 16), env, { radius: .4 }).position; assert.ok(camera.y < GALLERY.height, 'the camera stays inside');
  }
  env.clearEnvironment(); assert.equal(env.galleries.length, 0); assert.equal(env.scene.children.length, 0);
});

test('a door follows the state of its gate, and only opens or closes in its own time', () => {
  const env = world('romulus_station'), gallery = env.galleries[0]; gallery.leaves = [new THREE.Group(), new THREE.Group()];
  updateGalleries(env, .1); assert.equal(gallery.open, 0); env.openGate(gallery.gate.id); updateGalleries(env, GALLERY.slide / 2); assert.ok(gallery.open > .4 && gallery.open < .6 && gallery.leaves[0].visible);
  assert.equal(gallery.leaves[0].position.x, -gallery.leaves[1].position.x); updateGalleries(env, 1); assert.equal(gallery.open, 1); assert.equal(gallery.leaves[0].visible, false); env.closeGate(gallery.gate.id); updateGalleries(env, 5); assert.equal(gallery.open, 0);
  assert.equal(gallery.leaves[0].position.x + 0, 0); env.clearEnvironment();
});

test('open country has no gallery, and the outer wall is cut where a gallery brings its own', () => {
  for (const type of ['jungle', 'forest', 'city', 'desert', 'temple', 'rooftop']) assert.equal(galleryStyle(type), null);
  const corridor = { id: 'c', axis: 'z', bounds: { minX: -10, maxX: 10, minZ: -50, maxZ: 50 } }, plan = planGalleries({ gates: [{ id: 'g', corridorId: 'c', axis: 'z', center: [0, 0] }], corridors: [corridor] }, 'station');
  assert.equal(plan[0].length, 56); assert.deepEqual(wallSpans(plan, 'z', 10, -50, 50), [[-50, -28], [28, 50]]); assert.deepEqual(wallSpans(plan, 'z', 90, -50, 50), [[-50, 50]]); assert.deepEqual(wallSpans(plan, 'x', 10, -50, 50), [[-50, 50]]);
  assert.equal(planGalleries({ gates: [{ id: 'g', corridorId: 'c', axis: 'z', center: [0, 0] }], corridors: [{ ...corridor, bounds: { minX: -10, maxX: 10, minZ: -20, maxZ: 20 } }] }, 'station').length, 0, 'too short for a roof and two open ends');
});

test('sculpted galleries never hang below the vault one walks and shoots under', () => {
  const kit = readDecorKit(JSON.parse(readFileSync('public/assets/decor/kit.json')), readFileSync('public/assets/decor/kit.bin').buffer);
  for (const style of ['hive', 'station', 'ship']) for (const part of ['gallery', 'mouth', 'leaf']) assert.ok(kit.has(`${part}_${style}`), `${part}_${style}`);
  for (const style of ['hive', 'station', 'ship']) {
    const { buffer, offset, vertices, reach } = kit.get(`gallery_${style}`), view = new DataView(buffer, offset); let low = Infinity;
    for (let i = 0; i < vertices; i++) { const [x, y] = [0, 2].map(k => view.getInt16(i * 20 + k, true) / 32767 * reach); if (Math.abs(x) < 5 && y > 1) low = Math.min(low, y); }
    assert.ok(low > 8.6, `${style}: ${low.toFixed(2)}`);
  }
});
