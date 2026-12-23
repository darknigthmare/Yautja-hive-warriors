import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { Strongholds, STRONGHOLD } from '../js/battlefield/Strongholds.js';
import { GATE } from '../js/entities/FrontSetPieces.js';

/** One front of a real operation with one gate on it, and a bare environment. */
const setup = (operationId = 'AFF-10') => {
  const { config } = createOperationScene({ operationId }), simulation = new BattleSimulation(config);
  const probe = new Strongholds({ simulation, environment: { colliders: [], frontScenery: null } }), index = config.fronts.findIndex(front => probe.captainOf(front.id)); assert.ok(index >= 0, 'a captain holds a hostile front');
  const [x, z] = config.fronts[index].position, door = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 2), gate = { x, z: z + 40, turn: 0, out: 0 };
  const environment = { colliders: [], navigation: { gridCache: new Map([['old', 1]]) }, frontScenery: { fronts: [{ index, sectorId: 's', gates: [gate], doors: [door] }] } };
  const crowd = [], holds = new Strongholds({ simulation, environment, bodies: () => crowd }); return { config, simulation, environment, holds, gate, crowd, frontId: config.fronts[index].id };
};
const hunter = (gate, away) => ({ hp: 100, maxHp: 100, position: new THREE.Vector3(gate.x, 0, gate.z + away) });
const blow = (player, damage = 400) => ({ origin: player.position.clone(), radius: 4, damage });

test('a gate shuts before a hunter while the captain lives, and never on somebody', () => {
  const { holds, environment, gate, crowd } = setup(), [item] = holds.gates, player = hunter(gate, 60);
  holds.update(.1, [player]); assert.equal(item.shut, false, 'far away nothing moves'); assert.equal(environment.colliders.length, 0);
  player.position.z = gate.z + 30; crowd.push({ position: new THREE.Vector3(gate.x + 2, 0, gate.z) }); holds.update(.1, [player]); assert.equal(item.shut, false, 'somebody stands in the way');
  crowd.length = 0; holds.update(.1, [player]); assert.equal(item.shut, true); assert.equal(environment.colliders.length, 1); assert.equal(environment.colliders[0].halfWidth, GATE.opening); assert.equal(environment.navigation.gridCache.size, 0, 'paths are looked for again');
  player.position.z = gate.z + 90; holds.update(.1, [player]); assert.equal(item.shut, false); assert.equal(environment.colliders.length, 0);
});

test('blows break a shut gate once and for all, without making or killing anybody', () => {
  const { holds, simulation, gate, frontId } = setup(), [item] = holds.gates, player = hunter(gate, 3), before = JSON.stringify([...simulation.units.values()].map(unit => [unit.id, unit.hp, unit.state]));
  assert.equal(holds.hitWithAttack(blow(player)).length, 0, 'an open gate is not a target'); holds.update(.1, [player]); assert.match(holds.prompt(player), /capitaine/); assert.equal(holds.markers().length, 1);
  const first = blow(player), morale = [...simulation.groups.values()].filter(group => group.frontId === frontId).map(group => group.morale);
  assert.equal(holds.hitWithAttack(first).length, 1); assert.equal(holds.hitWithAttack(first).length, 0, 'one blow counts once');
  while (item.hp > 0) holds.hitWithAttack(blow(player));
  assert.match(holds.update(.1, [player]).join(), /enfoncée/); assert.equal(item.shut, false); for (let i = 0; i < 40; i++) holds.update(.1, [player]); assert.equal(item.shut, false, 'it stays down'); assert.equal(item.fallen, 1);
  assert.equal(JSON.stringify([...simulation.units.values()].map(unit => [unit.id, unit.hp, unit.state])), before);
  const after = [...simulation.groups.values()].filter(group => group.frontId === frontId).map(group => group.morale); assert.ok(after.every((value, i) => value <= morale[i] && value >= morale[i] - STRONGHOLD.morale));
});

test('the death of the captain opens the gates, and damage survives a save', () => {
  const { holds, simulation, environment, gate, frontId } = setup(), player = hunter(gate, 4);
  holds.update(.1, [player]); holds.hitWithAttack(blow(player)); const saved = JSON.parse(JSON.stringify(holds.serialize())), again = new Strongholds({ simulation, environment }); assert.ok(again.restore(saved)); assert.equal(again.gates[0].hp, STRONGHOLD.hp - 400);
  const captain = holds.captainOf(frontId); assert.ok([...simulation.groups.values()].filter(group => group.frontId === frontId && simulation.areHostile(simulation.config.playerFaction, group.factionId)).length > 1, 'other officers are there');
  simulation.recordDeath({ entityId: captain.id, cause: 'combat', killerFaction: simulation.config.playerFaction }); assert.equal(holds.captainOf(frontId), null, 'nobody steps into his place');
  const later = new Strongholds({ simulation, environment }); later.restore(JSON.parse(JSON.stringify(holds.serialize()))); assert.equal(later.captainOf(frontId), null, 'even after a save');
  assert.match(holds.update(.1, [player]).join(), /Capitaine abattu/); assert.equal(holds.gates[0].shut, false); assert.equal(environment.colliders.length, 0);
});

test('what the hunter does at a gate never changes the roads of the war', () => {
  const { holds, simulation, gate } = setup(), free = () => [...simulation.routes.values()].map(route => simulation._routeTraversable(route)), before = free();
  holds.update(.1, [hunter(gate, 5)]); assert.deepEqual(free(), before);
});
