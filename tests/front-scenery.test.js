import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { getBattlefieldMapVariant } from '../js/data/BattlefieldMapVariants.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { PLAYABLE_OPERATIONS } from '../js/data/BattleCatalog.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { FRONT_SCENERY, watchFromHighGround } from '../js/entities/FrontScenery.js';
import { SET_PIECES, buildCover, buildSetPiece } from '../js/entities/FrontSetPieces.js';

function world(mapId, mapSeed = 0) {
  const env = new EnvironmentManager(new THREE.Scene()), level = LEVELS_DATA.find(row => row.id === getBattlefieldMapVariant(mapId).baseLevelId);
  env.buildLevelEnvironment({ ...level, mapId, battlefield: true, strategicMode: true, mapSeed }); return env;
}
// SCENERY_PART=1/3 runs a third of the maps, so that the slow part can be shared between processes.
const [part, parts] = (process.env.SCENERY_PART ?? '1/1').split('/').map(Number);
for (const [order, mapId] of Object.keys(FRONT_SCENERY.maps).entries()) if (order % parts === part - 1) test(`${mapId}: high ground is climbed on foot, low shelters stop a shot fired low and not one fired over them`, () => {
  const env = world(mapId), { fronts } = env.frontScenery;
  const summary = fronts.map(front => `${front.index}:${front.highGround?.ramps ?? 0}r/${front.covers.length}c`).join(' ');
  assert.ok(fronts.filter(front => front.highGround).length >= fronts.length - 1, summary); assert.ok(fronts.every(front => front.covers.length >= 4), summary);
  assert.ok(fronts.every(front => front.place), `${mapId}: every front has the place it is named after`);
  for (const { place, highGround } of fronts) {
    const own = env.colliders.filter(item => item.owner === `front-place-${fronts.find(front => front.place === place).sectorId}`), solid = own[0], point = new THREE.Vector3(solid.x, 0, solid.z);
    env.resolveMovement(point, .65); assert.ok(Math.hypot(point.x - solid.x, point.z - solid.z) > Math.min(solid.halfWidth, solid.halfDepth), `${place.kind} is solid`);
    const front = new THREE.Vector3(place.x + Math.sin(place.turn) * (SET_PIECES[place.kind].size[1] + 1.2), 0, place.z + Math.cos(place.turn) * (SET_PIECES[place.kind].size[1] + 1.2)); assert.equal(env.navigation.canStand(front, .65), true, `${place.kind} is reached on foot`);
    if (highGround) assert.ok(Math.hypot(place.x - highGround.position.x, place.z - highGround.position.z) > FRONT_SCENERY.deck / 2 + 2);
  }
  for (const { highGround, covers } of fronts) {
    if (highGround) for (const surface of env.referenceWalkSurfaces.filter(item => item.id.startsWith(`${highGround.id}-ramp`))) {
      const { bottom, top } = surface.accesses[0], outward = bottom.clone().sub(top).setY(0).normalize(), point = bottom.clone().addScaledVector(outward, 1.4), goal = highGround.position;
      for (let i = 0; i < 120 && point.distanceTo(goal) > .4; i++) {
        const step = goal.clone().sub(point).setY(0); point.addScaledVector(step.normalize(), .25); const y = point.y; point.y = env.getElevationAt(point.x, point.z, y);
        assert.ok(Math.abs(point.y - y) <= .3, `${surface.id} climbs without a jump`); env.resolveMovement(point, .65);
      }
      assert.ok(point.distanceTo(goal) < .6 && Math.abs(point.y - FRONT_SCENERY.height) < .01, `${surface.id} leads to the top, stopped at ${point.toArray().map(v => v.toFixed(1))}`);
      assert.equal(env.navigation.canStand(goal, .65), true);
    }
    if (highGround) { const wall = highGround.position.clone().setY(0); env.resolveMovement(wall, .65); assert.ok(Math.max(Math.abs(wall.x - highGround.position.x), Math.abs(wall.z - highGround.position.z)) >= FRONT_SCENERY.deck / 2, 'nobody walks inside the mound'); }
    const cover = covers[0], n = new THREE.Vector3(Math.sin(cover.angle), 0, Math.cos(cover.angle)), at = (side, y) => new THREE.Vector3(cover.x, y, cover.z).addScaledVector(n, side * 2);
    assert.equal(env.hasLineOfSight(at(-1, .8), at(1, .8)), false); assert.equal(env.hasLineOfSight(at(-1, 2.7), at(1, 1.6)), true);
  }
  assert.ok(fronts.filter(front => front.gates.length).length >= fronts.length - 1, `${mapId}: fronts are entered through gates`);
  for (const { gates: doors } of fronts) for (const { x, z, turn } of doors) {
    const c = Math.cos(turn), s = Math.sin(turn), at = (along, across) => new THREE.Vector3(x + along * c + across * s, 0, z - along * s + across * c);
    for (const along of [-3.5, 0, 3.5]) assert.equal(env.hasLineOfSight(at(along, -2.5).setY(1.5), at(along, 2.5).setY(1.5)), true, `${mapId}: the opening is open`);
    for (const side of [-1, 1]) { assert.equal(env.hasLineOfSight(at(side * 13.5, -2).setY(1.5), at(side * 13.5, 2).setY(1.5)), false, 'the wall stops a shot'); assert.equal(env.navigation.canStand(at(side * 13.5, 0), .65), false); }
  }
  const gates = env.battlefieldLayout.gates; gates.forEach(gate => env.openGate(gate.id));
  for (const route of env.battlefieldLayout.strategicRoutes) for (let i = 1; i < route.waypoints.length; i++) { const [a, b] = [route.waypoints[i - 1], route.waypoints[i]], n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]));
    for (let k = 0; k <= n; k++) for (const { covers, highGround } of fronts) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; assert.ok(covers.every(cover => Math.hypot(cover.x - x, cover.z - z) > 3.5)); if (highGround) assert.ok(Math.hypot(highGround.position.x - x, highGround.position.z - z) > 6); } }
  env.clearEnvironment(); assert.equal(env.scene.children.length, 0); assert.equal(env.frontScenery, null);
});

test('all twenty-three battle maps are dressed, and none shows the same set of places as another', () => {
  const maps = new Set(PLAYABLE_OPERATIONS.map(operation => operation.mapId)); assert.deepEqual([...maps].filter(id => !FRONT_SCENERY.maps[id]), []);
  const sets = Object.values(FRONT_SCENERY.maps).map(([style, cap, places]) => `${style}|${cap}|${places}`); assert.equal(new Set(sets).size, sets.length);
});

test('places and shelters stay inside their footprint, finite, light, and lit by their own lamps', () => {
  for (const [kind, { size: [along, across], label }] of Object.entries(SET_PIECES)) {
    const { body, lamps, blocks } = buildSetPiece(kind, 'snow'), box = new THREE.Box3().setFromBufferAttribute(body.attributes.position), baked = body.attributes.bakedLight.array; assert.ok(label && blocks.length, kind);
    assert.ok(box.min.x >= -along && box.max.x <= along && box.min.z >= -across && box.max.z <= across, `${kind} leaves its footprint`);
    assert.ok(blocks.every(b => Math.abs(b.x) + b.halfWidth <= along && Math.abs(b.z) + b.halfDepth <= across && b.height <= box.max.y + .6), `${kind} stops nothing beyond what is seen`);
    assert.ok(body.attributes.position.count / 3 < 12000, kind); assert.ok(Object.values(body.attributes).every(item => item.array.every(Number.isFinite)), kind); if (lamps) assert.ok(Math.max(...baked.slice(0, 60000)) > .3, `${kind} is lit by its lamps`);
    body.dispose(); lamps?.dispose();
  }
  for (const [style, cap] of Object.values(FRONT_SCENERY.maps)) for (const variant of [0, 1]) { const { body } = buildCover(style, variant, cap), box = new THREE.Box3().setFromBufferAttribute(body.attributes.position); assert.ok(box.max.y >= 1.2 && box.max.y < 2, `${style}/${variant} hides a crouched body`); assert.ok(box.max.x <= 2.7 && box.min.x >= -2.7); }
});

test('every battle fought on these maps has its high ground on its own fronts', () => {
  for (const [mapId, [, , { length: count }]] of Object.entries(FRONT_SCENERY.maps)) {
    const battles = PLAYABLE_OPERATIONS.filter(operation => operation.mapId === mapId && !operation.requiresHumanController); assert.ok(battles.length, mapId);
    const env = world(mapId); for (const { id } of battles) { const { config } = createOperationScene({ operationId: id }); assert.equal(config.fronts.length, count, id);
      config.fronts.forEach((front, i) => { const { highGround } = env.frontScenery.fronts[i]; if (highGround) assert.ok(Math.hypot(front.position[0] - highGround.position.x, front.position[1] - highGround.position.z) < 80, `${id} ${front.id}`); }); }
    env.clearEnvironment();
  }
});

test('the lookout reports hostile groups in sight only from the top, and names no headcount', () => {
  const env = world('LD-23'), post = env.frontScenery.fronts.find(front => front.highGround), top = post.highGround.position, revealed = [];
  const unit = { hp: 10 }, group = (id, dx, factionId, state = 'distant') => ({ id, factionId, state, units: ['u'], position: [top.x + dx, top.z] });
  const simulation = { time: 0, config: { playerFaction: 'clan' }, units: new Map([['u', unit]]), areHostile: (a, b) => a !== b, revealGroup: id => revealed.push(id),
    groups: new Map([group('near', 60, 'hive'), group('far', 900, 'hive'), group('ally', 20, 'clan'), group('waiting', 30, 'hive', 'reserve')].map(row => [row.id, row])) };
  const player = { hp: 100, position: top.clone().setY(0) }; assert.equal(watchFromHighGround(env.frontScenery, player, simulation), null);
  player.position.y = top.y; assert.deepEqual(watchFromHighGround(env.frontScenery, player, simulation), { frontIndex: post.index, groups: 1 }); assert.deepEqual(revealed, ['near']);
  assert.equal(watchFromHighGround(env.frontScenery, player, simulation), null, 'one report every few seconds'); env.clearEnvironment();
});

test('a variation of the map lengthens the roads but keeps every named place at the same spot of its front', () => {
  for (const mapId of ['LD-18', 'LD-32', 'LD-34']) {
    const spots = [0, 7].map(seed => { const env = world(mapId, seed), list = env.frontScenery.fronts.map(({ sectorId, place, highGround }) => [sectorId, place.kind, highGround?.ramps]), at = env.frontScenery.fronts.map(({ place, sectorId }) => { const [cx, cz] = env.battlefieldLayout.sectors.find(sector => sector.id === sectorId).center; return [place.x - cx, place.z - cz]; }); env.clearEnvironment(); return { list, at }; });
    assert.deepEqual(spots[0].list, spots[1].list); spots[0].at.forEach(([x, z], i) => assert.ok(Math.hypot(x - spots[1].at[i][0], z - spots[1].at[i][1]) < .5, `${mapId} front ${i}`));
  }
});
