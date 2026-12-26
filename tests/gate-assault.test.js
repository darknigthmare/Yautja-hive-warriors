import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { Strongholds, STRONGHOLD } from '../js/battlefield/Strongholds.js';
import { GATE_ASSAULT } from '../js/battlefield/GateAssault.js';

const setup = () => {
  const { config } = createOperationScene({ operationId: 'AFF-10' }), simulation = new BattleSimulation(config), probe = new Strongholds({ simulation, environment: { colliders: [], frontScenery: null } });
  const index = config.fronts.findIndex(front => probe.captainOf(front.id)), [x, z] = config.fronts[index].position, gate = { x, z: z + 40, turn: .4, out: .4 }, root = new THREE.Group();
  const environment = { root, colliders: [], frontScenery: { fronts: [{ index, sectorId: 's', gates: [gate], doors: [new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 2)] }] } }, crowd = [];
  const holds = new Strongholds({ simulation, environment, bodies: () => crowd }), units = [...simulation.units.values()], allies = units.filter(unit => unit.factionId === config.playerFaction && unit.hp > 0), hostile = units.find(unit => simulation.areHostile(config.playerFaction, unit.factionId));
  const place = (unit, along, across) => { const body = { battleUnitId: unit.id, battleGroupId: unit.groupId, factionId: unit.factionId, hp: 50, isLightFighter: true, hand: 1, action: 0, mesh: { position: new THREE.Vector3(gate.x + across * Math.cos(gate.turn) + along * Math.sin(gate.turn), 0, gate.z - across * Math.sin(gate.turn) + along * Math.cos(gate.turn)) } }; crowd.push(body); return body; };
  const player = { hp: 100, maxHp: 100, position: new THREE.Vector3(gate.x + 6, 0, gate.z + 12) }, step = (seconds, walk = true) => { const said = []; for (let t = 0; t < seconds; t += .05) { said.push(...holds.update(.05, [player])); if (walk) for (const body of crowd) if (body.siege) { body.mesh.position.x = body.siege.x; body.mesh.position.z = body.siege.z; } } return said.join('|'); };
  return { player, simulation, holds, item: holds.gates[0], allies, hostile, place, crowd, root, step, environment, config };
};

test('allies break the gate without the hunter: ram, charges, no soldier made or lost', () => {
  const { simulation, holds, item, allies, place, root, step } = setup(), before = [...simulation.units.values()].map(unit => [unit.id, unit.hp]);
  for (let i = 0; i < 7; i++) place(allies[i], 9 + i, i - 3);
  const said = step(6); assert.match(said, /Vos alliés attaquent la porte/); assert.ok(root.getObjectByName('gate-ram')); assert.ok(item.hp < STRONGHOLD.hp); assert.ok(holds.assault.crewAt(item) >= GATE_ASSAULT.bearers);
  assert.match(holds.prompt({ hp: 1, position: new THREE.Vector3(item.gate.x, 0, item.gate.z + 3) }), /à l’assaut/);
  const rest = step(50); assert.match(rest, /enfoncée par vos alliés/); assert.equal(item.hp, 0); assert.equal(root.getObjectByName('gate-ram'), undefined, 'the ram goes with the assault'); assert.ok(allies.every(unit => unit)); assert.deepEqual([...simulation.units.values()].map(unit => [unit.id, unit.hp]), before);
  assert.ok(holds.assault.takeEffects().some(effect => effect.kind === 'ram'));
});

test('an enemy at hand, too few hands or a distant squad change who strikes', () => {
  const { item, allies, hostile, place, crowd, root, step, holds } = setup();
  place(allies[0], 60, 0); step(3); assert.equal(item.hp, STRONGHOLD.hp, 'too far to take part'); crowd.length = 0;
  const lone = place(allies[1], 8, 0); step(1); assert.ok(lone.siege); place(hostile, lone.mesh.position.x === 0 ? 8 : 2.5, 0); step(1, false); assert.equal(lone.siege, null, 'it fights first'); crowd.splice(1); step(6); assert.equal(root.getObjectByName('gate-ram'), undefined, 'a ram needs four'); assert.ok(item.hp < STRONGHOLD.hp);
  lone.hp = 0; const left = item.hp; step(GATE_ASSAULT.fuseSeconds + .2); const settled = item.hp; assert.ok(settled <= left); step(4); assert.equal(item.hp, settled, 'the dead strike no more'); holds.dispose();
});

test('each sapper has one charge, kept by a save', () => {
  const { simulation, holds, item, allies, place, step, environment } = setup(); for (let i = 0; i < 3; i++) place(allies[i], 6 + i, i * 2); step(8); const used = [...holds.assault.sapped], saved = JSON.parse(JSON.stringify(holds.serialize()));
  assert.equal(new Set(used).size, used.length); const again = new Strongholds({ simulation, environment }); assert.ok(again.restore(saved)); assert.deepEqual([...again.assault.sapped], used); assert.equal(again.gates[0].hp, item.hp);
  delete saved.sapped; assert.ok(again.restore(saved), 'an older save still loads');
});

const held = () => {
  const war = setup(), { simulation, config, item, allies, crowd } = war, own = config.playerFaction, front = simulation.fronts.get(item.frontId), foes = [...simulation.units.values()].filter(unit => simulation.areHostile(own, unit.factionId) && unit.hp > 0);
  front.owner = own; war.player.position.set(item.gate.x, 0, item.gate.z - 14); const guard = simulation.groups.get(allies[0].groupId); guard.frontId = front.id; guard.path = []; for (const id of guard.units) simulation.units.get(id).state = 'distant';
  const { gate, inner } = item, outside = (unit, along, across) => { const body = war.place(unit, -inner * along, across); return body; };
  return { ...war, front, foes, outside, inner, guard };
};

test('a base we hold shuts its gate against an enemy outside; the enemy breaks it with a ram, and the garrison is shaken', () => {
  const { item, foes, outside, step, holds, root, crowd, simulation, guard, front } = held(); step(1); assert.equal(item.shut, false, 'no enemy, open gate');
  const before = simulation.units.size, morale = guard.morale; for (let i = 0; i < 7; i++) outside(foes[i], 9 + i, i - 3);
  const said = step(6); assert.equal(item.shut, true); assert.match(said, /L’ennemi attaque la porte/); assert.ok(crowd.every(body => body.siege)); assert.match(holds.prompt({ hp: 1, position: new THREE.Vector3(item.gate.x, 0, item.gate.z + 3) }), /tenue par vos alliés.*assaillants/);
  assert.equal(holds.hitWithAttack({ origin: new THREE.Vector3(item.gate.x, 1, item.gate.z), radius: 3, damage: 90 }).length, 0, 'a hunter does not break his own gate');
  const group = simulation.groups.get(foes[0].groupId), p = crowd[0].mesh.position; group.position = [p.x, p.z]; assert.equal(simulation.gateHold(group, front.id), true); assert.equal(simulation.gateHold(guard, front.id), false);
  assert.match(step(60), /enfoncée par l’ennemi/); assert.equal(item.hp, 0); assert.equal(simulation.gateHold(group, front.id), false, 'the way is free'); assert.equal(simulation.units.size, before);
  if (simulation.factions.get(guard.factionId).moraleModel !== 'hive') assert.ok(guard.morale < morale); assert.equal(root.getObjectByName('gate-ram'), undefined);
});

test('a hive uses bodies, claws and acid, never a ram or a charge', () => {
  const { item, foes, outside, step, holds, root, simulation } = held(); simulation.factions.get(foes[0].factionId).moraleModel = 'hive'; for (let i = 0; i < 9; i++) outside(foes.filter(unit => unit.factionId === foes[0].factionId)[i], 9 + i, i - 4);
  const seen = new Set(); for (let i = 0; i < 20 && item.hp > 0; i++) { step(3); for (const { kind } of holds.assault.takeEffects()) seen.add(kind); assert.equal(root.getObjectByName('gate-ram'), undefined); assert.equal(root.getObjectByName('gate-charge'), undefined); }
  assert.equal(item.hp, 0); assert.ok(seen.has('heave') && seen.has('claw')); for (const kind of ['ram', 'blade', 'charge']) assert.equal(seen.has(kind), false);
});

test('the gate opens for a hunter with nobody at his heels, and a broken one is raised only by new masters', () => {
  const { item, foes, outside, holds, simulation, front, environment, config } = held(); outside(foes[0], 30, 0); const out = { hp: 100, maxHp: 100, position: new THREE.Vector3(item.gate.x + 20, 0, item.gate.z + 20) };
  holds.update(.1, [out]); assert.equal(item.shut, true); out.position.set(item.gate.x, 0, item.gate.z); holds.update(.1, [out]); assert.equal(item.shut, false);
  out.position.x += 20; holds.update(.1, [out]); assert.equal(item.shut, true); holds._damage(item, STRONGHOLD.hp); assert.equal(item.hp, 0);
  for (let i = 0; i < STRONGHOLD.repairSeconds + 5; i++) holds.update(1, [out]); assert.equal(item.hp, 0, 'the same masters leave it down');
  front.owner = foes[0].factionId; for (let i = 0; i < 40; i++) holds.update(1, [out]); const saved = JSON.parse(JSON.stringify(holds.serialize())), again = new Strongholds({ simulation, environment }); assert.ok(again.restore(saved)); assert.ok(again.gates[0].repair >= 39);
  let said = ''; for (let i = 0; i < 55; i++) said += again.update(1, [out]).join(); assert.match(said, /relevée/); assert.equal(again.gates[0].hp, STRONGHOLD.hp);
});
