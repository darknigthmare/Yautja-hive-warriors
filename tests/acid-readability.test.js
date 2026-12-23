import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { ACID_POOL, acidPoolRadius } from '../js/graphics/AcidPoolVisual.js';
import { combatReadabilityState } from '../js/ui/TacticalPresentation.js';

const audio = new Proxy({}, { get: () => () => {} });
const setup = (height = 0) => {
  const horde = new XenomorphHorde(new THREE.Scene(), audio); horde.environment = { getElevationAt: () => height };
  const player = { hp: 100, maxHp: 100, position: new THREE.Vector3(0, height, 0), takeDamage(amount) { this.hp -= amount; } };
  return { horde, player, step: seconds => { for (let t = 0; t < Math.round(seconds * 30); t++) horde.update(1 / 30, player); } };
};

test('acid lies on the real ground, warns before burning and never stacks under one foot', () => {
  const { horde, player, step } = setup(6);
  for (let i = 0; i < 8; i++) horde.spawnAcidPool(new THREE.Vector3(i * .1, 6, 0));
  assert.equal(horde.acidPools.length, 1); assert.ok(Math.abs(horde.acidPools[0].mesh.position.y - 6.03) < 1e-6);
  step(ACID_POOL.armSeconds - .1); assert.equal(player.hp, 100); assert.equal(player.isInAcid, false);
  step(1.1); assert.equal(player.isInAcid, true); assert.ok(player.hp < 100 && player.hp > 100 - 15 * 1.2);
});

test('the drawn rim is the burning limit, and the pool dries up inwards', () => {
  const { horde, player, step } = setup(); horde.spawnAcidPool(new THREE.Vector3()); step(1);
  const pool = horde.acidPools[0]; assert.ok(Math.abs(pool.mesh.scale.x - acidPoolRadius(pool)) < 1e-6);
  player.position.x = acidPoolRadius(pool) + .05; const hp = player.hp; step(.5); assert.equal(player.hp, hp); assert.equal(player.isInAcid, false);
  player.position.x = 1.2; player.hp = 1000; step(7.4); assert.ok(acidPoolRadius(pool) < 1.2); const late = player.hp; step(.3); assert.equal(player.hp, late, 'the dried edge no longer burns');
  step(2); assert.equal(horde.acidPools.length, 0);
});

test('the HUD names the danger and the way out', () => {
  const state = combatReadabilityState({ lightCost: 3, nextHeavyCost: 16, impairments: [{ kind: 'acid', exit: 'sortez du cercle vert' }] });
  assert.equal(state.inAcid, true); assert.match(state.status, /ACIDE · sortez du cercle vert/);
});
