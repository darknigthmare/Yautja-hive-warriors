import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { SkirmishCrowd } from '../js/battlefield/SkirmishCrowd.js';
import { BattlefieldRelief, RELIEF_MAPS } from '../js/entities/BattlefieldRelief.js';

const build = operationId => { const { level, layout } = createOperationScene({ operationId }), env = new EnvironmentManager(new THREE.Scene()); env.buildLevelEnvironment({ ...level, mapId: layout.mapId, battlefield: true, strategicMode: true, mapSeed: 0 }); return env; };
const maps = { 'LD-12': 'AFF-02', 'LD-15': 'AFF-03', 'LD-16': 'AFF-04', 'LD-17': 'AFF-05', 'LD-19': 'AFF-07', 'LD-23': 'AFF-14', 'LD-24': 'AFF-15', 'LD-25': 'AFF-16', 'LD-27': 'AFF-18', 'LD-30': 'AFF-21', 'LD-31': 'AFF-22', 'LD-32': 'AFF-23', 'LD-33': 'AFF-24', 'LD-34': 'AFF-27' }, built = new Map(); const world = id => { if (!built.has(id)) built.set(id, build(maps[id])); return built.get(id); };

test('each shape is level with the plain on its outline, gentle enough to climb and stops shots', () => {
  for (const kind of ['mound', 'crater', 'trench', 'drift', 'heap']) {
    const relief = new BattlefieldRelief(), piece = relief.add(kind, 5, -3, .7), { half, top } = piece.shape, at = (u, v) => relief.heightAt(5 + u * piece.c + v * piece.s, -3 - u * piece.s + v * piece.c); let low = 0, high = 0;
    for (let u = -half[0]; u <= half[0]; u += .25) for (let v = -half[1]; v <= half[1]; v += .25) { const h = at(u, v); low = Math.min(low, h); high = Math.max(high, h); assert.ok(Math.abs(at(u + .5, v) - h) < 1.1 && Math.abs(at(u, v + .5) - h) < 1.1, `${kind} has no cliff`); }
    for (const v of [-half[1] + .01, half[1] - .01]) for (let u = -half[0]; u < half[0]; u += .5) assert.ok(Math.abs(at(u, v)) < .05); assert.ok(high <= top + .001 && high > .5); assert.equal(low < -1, piece.shape.dug === true);
    const across = y => relief.trace(piece, new THREE.Vector3(5 - piece.s * 20, y, -3 - piece.c * 20), new THREE.Vector3(5 + piece.s * 20, y, -3 + piece.c * 20)); assert.ok(across(top * .5)); assert.equal(across(top + .2), null); assert.ok(across(top * .5).normal.y > 0);
  }
});

for (const id of Object.keys(RELIEF_MAPS)) test(`${id}: feet, corpses, sight and roads agree with the relief`, () => {
  const env = world(id), { relief } = env; assert.ok(relief.pieces.length >= (['LD-23', 'LD-30', 'LD-32'].includes(id) ? 5 : 3));
  for (const piece of relief.pieces) {
    const h = relief.heightAt(piece.x, piece.z), p = new THREE.Vector3(piece.x, h, piece.z); assert.ok(Math.abs(env.getElevationAt(piece.x, piece.z, h) - h) < 1e-6); assert.ok(Math.abs(env.getPlacementElevationAt(piece.x, piece.z) - h) < 1e-6); assert.ok(env.navigation.canStand(p, .5), piece.kind);
    const far = [piece.x - piece.s * 9, piece.z - piece.c * 9]; if (['mound', 'drift', 'heap'].includes(piece.kind)) assert.equal(env.hasLineOfSight(new THREE.Vector3(far[0], 1, far[1]), new THREE.Vector3(2 * piece.x - far[0], 1, 2 * piece.z - far[1])), false);
    const before = p.clone(); env.resolveMovement(p, .5); assert.ok(p.distanceTo(before) < .01, 'it pushes nobody');
  }
  for (const { waypoints } of env.battlefieldLayout.strategicRoutes) for (let i = 1; i < waypoints.length; i++) for (let t = 0; t <= 1; t += .01) assert.equal(relief.heightAt(waypoints[i - 1][0] + (waypoints[i][0] - waypoints[i - 1][0]) * t, waypoints[i - 1][1] + (waypoints[i][1] - waypoints[i - 1][1]) * t), 0, 'no road climbs');
});

test('riflemen take the firing step of a trench: hidden behind the parapet, rifle above it', () => {
  const env = world('LD-32'), crowd = new SkirmishCrowd(new THREE.Scene(), env, new BattleSimulation(createOperationScene({ operationId: 'AFF-23' }).config)), trench = env.relief.pieces.find(piece => piece.kind === 'trench' && piece.sectorId === 'relay'); let found = 0;
  for (const side of [-1, 1]) {
    const at = d => new THREE.Vector3(trench.x + side * d * trench.s, 0, trench.z + side * d * trench.c), fighter = { mesh: { position: at(-6) }, seed: .2, radius: .8 }, target = { position: at(14) }; crowd.probes = 12;
    const cover = crowd._findCover(fighter, target); if (!cover || !env.relief.posts.some(post => Math.hypot(post.x - cover.x, post.z - cover.z) < .01)) continue; found++; assert.ok(cover.y < -.6);
    const aim = target.position.clone().setY(1.6); assert.equal(env.hasLineOfSight(cover.clone().setY(cover.y + .8), aim), false); assert.equal(env.hasLineOfSight(cover.clone().setY(cover.y + 2.7), aim), true);
  }
  assert.ok(found > 0);
});

test('other maps stay flat', () => { assert.equal(world('LD-30').relief !== null, true); const env = build('AFF-10'); assert.equal(env.relief, null); });

test('on paving or plate the relief is laid on the floor or shows bare earth, never bent slabs; stations and paved towns stay flat', () => {
  for (const id of Object.keys(RELIEF_MAPS)) { const env = world(id), paved = /^(stone|metal)/.test(env.floorMat.name); for (const { shape, kind, mesh, bared } of env.relief.pieces) { assert.equal(Boolean(shape.cover || bared), paved, `${id} ${kind}`); if (shape.cover) { assert.ok(!shape.dug); assert.notEqual(mesh.material, env.floorMat); assert.equal(mesh.geometry.attributes.color.itemSize, 4); } } }
  for (const id of ['AFF-01', 'AFF-06', 'AFF-10', 'AFF-17', 'AFF-20']) assert.equal(build(id).relief, null, id);
});

test('riflemen also lie behind the crest of a heap or a drift, and never through one', () => {
  for (const [id, operationId] of [['LD-19', 'AFF-07'], ['LD-24', 'AFF-15'], ['LD-30', 'AFF-21']]) {
    const env = world(id), crowd = new SkirmishCrowd(new THREE.Scene(), env, new BattleSimulation(createOperationScene({ operationId }).config)); let found = 0;
    for (const piece of env.relief.pieces.filter(({ shape }) => !shape.dug)) for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2, at = d => new THREE.Vector3(piece.x + Math.sin(a) * d, 0, piece.z + Math.cos(a) * d), fighter = { mesh: { position: at(-13) }, seed: .2, radius: .8 }, target = { position: at(22) }; crowd.probes = 12;
      assert.equal(crowd._findCover({ ...fighter, traits: { range: 8 } }, target), null); crowd.probes = 12; const cover = crowd._findCover(fighter, target); if (!cover || !env.relief.posts.some(post => Math.hypot(post.x - cover.x, post.z - cover.z) < .01)) continue; found++;
      const aim = target.position.clone().setY(1.6); assert.ok(cover.y > .5); assert.equal(env.hasLineOfSight(cover.clone().setY(cover.y + .8), aim), false); assert.equal(env.hasLineOfSight(cover.clone().setY(cover.y + 2.7), aim), true);
    }
    assert.ok(found > 0, id);
  }
});
