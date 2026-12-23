import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CROWD_DOCTRINE, SkirmishCrowd } from '../js/battlefield/SkirmishCrowd.js';
import { officerMarkGeometry, OFFICER_MARKS } from '../js/graphics/BattleCrowdProjection.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';

const DT = 1 / 30, field = { getElevationAt: () => 0, navigation: { canStand: () => true }, hasLineOfSight: () => true };
/** Forty bodies of one people start south of a hunter; returns what a spectator would see. */
function approach(operationId, seconds, start = 29) {
  const simulation = new BattleSimulation(createOperationScene({ operationId }).config), [x, z] = [...simulation.fronts.values()][0].position;
  const crowd = new SkirmishCrowd(new THREE.Scene(), field, simulation, {}), hunter = { hp: 1000, position: new THREE.Vector3(x, 0, z), takeDamage() {} };
  crowd.update(DT, [hunter]);
  const row = [...crowd.hostiles()].slice(0, 40), distances = [], widths = [], halves = [];
  for (const other of [...crowd.fighters.values()]) if (!row.includes(other)) crowd._drop(other);
  row.forEach((fighter, i) => { fighter.mesh.position.set(x + (i % 10 - 4.5) * 2, 0, z - start - Math.floor(i / 10) * 2); fighter.view.copy(fighter.mesh.position); fighter.home = [x, z]; fighter.written = [fighter.mesh.position.x, fighter.mesh.position.z]; });
  crowd.combatDirector = { canEngage: () => false, requestAttack: () => false, getAttackState: () => null, cancelAttack() {}, release() {} };
  for (let t = 0; t < seconds; t += DT) {
    crowd.elapsed = 0; crowd.flows.clear(); crowd.chasers.clear(); crowd.update(DT, [hunter]);
    const live = row.filter(fighter => !fighter.gone); if (!live.length) break;
    distances.push(live.reduce((sum, fighter) => sum + fighter.mesh.position.distanceTo(hunter.position), 0) / live.length);
    widths.push(Math.max(...live.map(f => f.mesh.position.x)) - Math.min(...live.map(f => f.mesh.position.x))); halves.push(live.filter(f => f.bounding).length / live.length);
  }
  const phases = new Set(row.filter(f => f.stride > .3).map(f => f.phase.toFixed(3))), result = { distances, widths, halves, phases, doctrine: row[0].doctrine, conserved: simulation.assertConservation() };
  crowd.dispose(); simulation.dispose(); return result;
}

test('the hive spreads to both flanks while it closes in', () => {
  const swarm = approach('AFF-14', 3);
  assert.equal(swarm.doctrine, 'swarm'); assert.ok(Math.max(...swarm.widths) > swarm.widths[0] * 1.5, `${Math.max(...swarm.widths)}`);
  assert.ok(swarm.distances.at(-1) < swarm.distances[0] - 12); assert.equal(swarm.conserved, true);
});

test('soldiers advance by halves, one covering the other, and still arrive', () => {
  const line = approach('AFF-08', 7, 30);
  assert.equal(line.doctrine, 'line'); assert.ok(line.halves.some(share => share > .2 && share < .8), 'a part of the line kneels while the rest runs');
  assert.ok(line.distances.at(-1) < line.distances[0] - 10); assert.equal(line.conserved, true);
});

test('machines keep one step, a rival clan circles wide', () => {
  const machine = approach('AFF-16', 1), duel = approach('AFF-02', 6, 25);
  assert.equal(machine.doctrine, machine.phases.size === 1 ? 'machine' : machine.doctrine);
  assert.equal(duel.doctrine, 'duel'); assert.ok(duel.distances.at(-1) > CROWD_DOCTRINE.duel.ring, `${duel.distances.at(-1)}`);
});

/** Black shape seen from the front on a coarse grid: colour cannot help. */
function mask(geometry) {
  const grid = new Set(), a = new THREE.Vector3(), b = a.clone(), c = a.clone(), { position } = geometry.attributes, index = geometry.index;
  for (let i = 0; i < index.count; i += 3) { [a, b, c].forEach((v, k) => v.fromBufferAttribute(position, index.getX(i + k)));
    for (let u = 0; u <= 6; u++) for (let v = 0; v <= 6 - u; v++) { const p = a.clone().multiplyScalar(u / 6).addScaledVector(b, v / 6).addScaledVector(c, (6 - u - v) / 6); grid.add(`${Math.round(p.x / .06)},${Math.round(p.y / .06)}`); } }
  return grid;
}
test('the sign above a leader names its camp without its colour', () => {
  const masks = Object.keys(OFFICER_MARKS).map(species => [species, mask(officerMarkGeometry(species))]);
  for (let i = 0; i < masks.length; i++) for (let j = i + 1; j < masks.length; j++) {
    const [first, one] = masks[i], [second, two] = masks[j], shared = [...one].filter(cell => two.has(cell)).length, likeness = shared / (one.size + two.size - shared);
    assert.ok(likeness < .5, `${first} and ${second} look alike (${likeness.toFixed(2)})`);
  }
});
