import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BODY_SEPARATION, relaxBodies, separateBodies } from '../js/engine/BodySeparation.js';

const actor = (x, z, extra = {}) => ({ hp: 10, type: 'warrior', species: 'xenomorph', mesh: { position: new THREE.Vector3(x, 0, z) }, ...extra });
const gap = (a, b) => Math.hypot(a.mesh.position.x - b.mesh.position.x, a.mesh.position.z - b.mesh.position.z);

test('actors stacked on one point stand apart within a second, at a walking speed, without moving the hunter', () => {
  const actors = Array.from({ length: 32 }, (_, i) => actor(i % 3 * .1, 0)), player = { hp: 10, position: new THREE.Vector3() }, delta = 1 / 60;
  for (let i = 0; i < 90; i++) {
    const before = actors.map(item => item.mesh.position.clone()); separateBodies(delta, { actors, players: [player] });
    actors.forEach((item, k) => assert.ok(item.mesh.position.distanceTo(before[k]) <= BODY_SEPARATION.maxSpeed * delta + 1e-9));
  }
  for (let i = 0; i < 32; i++) for (let j = 0; j < i; j++) assert.ok(gap(actors[i], actors[j]) > 1.45, `${i}/${j}: ${gap(actors[i], actors[j])}`);
  assert.deepEqual(player.position.toArray(), [0, 0, 0]); assert.ok(actors.every(item => item.mesh.position.length() > 1.3));
});

test('a boss barely yields, and leaping, latched, climbing, dead or upstairs bodies are left to their own motion', () => {
  const boss = actor(0, 0, { isBoss: true, radius: 2.4 }), soldier = actor(1, 0);
  for (let i = 0; i < 60; i++) separateBodies(1 / 60, { actors: [boss, soldier] });
  assert.ok(boss.mesh.position.length() < .25); assert.ok(gap(boss, soldier) > 3);
  for (const state of [{ isLeaping: true }, { isLatched: true }, { isAirborne: true }, { wallClimbPhase: 'climbing' }, { hp: 0 }]) {
    const special = actor(0, 0, state), other = actor(.2, 0); separateBodies(1 / 60, { actors: [special, other] }); assert.deepEqual(special.mesh.position.toArray(), [0, 0, 0]); assert.equal(other.mesh.position.x, .2);
  }
  const upstairs = actor(0, 0); upstairs.mesh.position.y = 4.4; const below = actor(.2, 0); separateBodies(1 / 60, { actors: [upstairs, below] }); assert.equal(below.mesh.position.x, .2);
});

test('a light fighter is never pushed where nobody can stand', () => {
  const fighter = { hp: 5, type: 'marine', species: 'human', lift: 0, mesh: { position: new THREE.Vector3(.3, 0, 0) } }, wall = (x, z, y) => x > .35 ? null : { x, y, z };
  for (let i = 0; i < 30; i++) separateBodies(1 / 60, { actors: [actor(0, 0)], fighters: [fighter], stand: wall }); assert.ok(fighter.mesh.position.x <= .35);
});

test('a thousand packed bodies are solved without a long frame, and the result is repeatable', () => {
  const make = () => Array.from({ length: 1000 }, (_, i) => ({ x: i % 40 * 1.2, z: Math.floor(i / 40) * 1.2, y: 0, room: .9, give: 1 })), a = make(), b = make();
  const start = performance.now(); relaxBodies(a); assert.ok(performance.now() - start < 120); relaxBodies(b); assert.deepEqual(a, b);
});
