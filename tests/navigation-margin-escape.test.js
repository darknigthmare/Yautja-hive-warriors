import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';

/* Walkers that rested in the margin of a ramp or acid trench received their own position as
 * waypoint, forever. Walking is what exposes it: the waypoint of a fresh start point is fine. */
for (const [id, goal, xs, zs] of [
  ['xenomorph_prime', [0, -202], [-14, -10, -6, -2, 2, 6, 10, 14], [-10, -4, 2, 8, 14, 20, 26]],
  ['la_rooftops', [172, 0], [-14, -10, -6, -2, 2, 6, 10, 14], [-14, -5, 4, 13, 22]]
]) test(`${id}: every start point around the insertion area reaches the next territory`, () => {
  const env = new EnvironmentManager(new THREE.Scene());
  env.buildLevelEnvironment(LEVELS_DATA.find(level => level.id === id));
  env.battlefieldLayout.gates.forEach(gate => env.openGate(gate.id));
  const target = new THREE.Vector3(goal[0], 0, goal[1]), stuck = [];
  for (const x of xs) for (const z of zs) {
    const at = new THREE.Vector3(x, 0, z);
    env.resolveMovement(at, .75);
    let steps = 0;
    while (steps++ < 700 && Math.hypot(at.x - goal[0], at.z - goal[1]) > 70) {
      at.y = env.getElevationAt(at.x, at.z, at.y);
      const step = env.getNavigationWaypoint(at, target, .65).sub(at).setY(0);
      at.addScaledVector(step.clone().normalize(), Math.min(.7, step.length()));
      at.y = env.getElevationAt(at.x, at.z, at.y);
      env.resolveMovement(at, .75, 2.4);
    }
    if (steps >= 700) stuck.push([x, z]);
  }
  assert.deepEqual(stuck, []);
});
