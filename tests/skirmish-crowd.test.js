import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SkirmishCrowd, SKIRMISH_POLICY, canSkirmish } from '../js/battlefield/SkirmishCrowd.js';
import { BattleCrowdProjection } from '../js/graphics/BattleCrowdProjection.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { CombatDirector } from '../js/engine/CombatDirector.js';
import { CombatEvents } from '../js/engine/CombatEvents.js';

const DT = 1 / 30;
const openField = { getElevationAt: () => 0, navigation: { canStand: () => true }, hasLineOfSight: () => true };
function battle(operationId = 'AFF-14', environment = openField) {
  const config = createOperationScene({ operationId }).config, simulation = new BattleSimulation(config), scene = new THREE.Scene();
  const director = new CombatDirector({ graceSeconds: 0 }), events = new CombatEvents({ runId: 'skirmish' });
  events.subscribe(event => simulation.recordDeath(event));
  const crowd = new SkirmishCrowd(scene, environment, simulation, { combatDirector: director, combatEvents: events });
  const [x, z] = [...simulation.fronts.values()][0].position, wounds = [];
  const hunter = { hp: 1000, position: new THREE.Vector3(x, 0, z), takeDamage(amount, acid, attacker, context) { wounds.push({ amount, attacker, context, at: crowd.time }); } };
  const run = (seconds, players = [hunter]) => { for (let t = 0; t < seconds; t += DT) { director.update(DT, players);
    simulation.update(DT, { players: players.map((p, i) => ({ id: `player${i + 1}`, position: [p.position.x, p.position.z], hp: p.hp })) }); crowd.update(DT, players); } };
  return { simulation, scene, director, events, crowd, hunter, wounds, run, dispose() { crowd.dispose(); simulation.dispose(); } };
}

test('allocated distant units around a hunter become bodies without touching the detailed budget or any headcount', () => {
  const f = battle();
  try {
    const allocated = f.simulation.units.size, digest = f.simulation.digest;
    f.run(2);
    const fighters = [...f.crowd.targets()];
    assert.ok(fighters.length > 100, `a giant front must surround the hunter, got ${fighters.length}`);
    assert.ok(fighters.length <= SKIRMISH_POLICY.maxFighters);
    assert.equal(new Set(fighters.map(item => item.battleUnitId)).size, fighters.length);
    assert.ok(fighters.every(item => f.simulation.units.get(item.battleUnitId) === item.unit && item.unit.state === 'distant'));
    assert.equal(f.simulation.units.size, allocated); assert.equal(f.simulation.digest, digest);
    assert.equal(f.simulation.assertConservation(), true);
    assert.ok(Object.values(f.simulation.getCounts()).reduce((sum, row) => sum + row.active, 0) <= 32);
  } finally { f.dispose(); }
});

test('one sweep strikes the whole circle, and each death is one ledger entry of an existing soldier', () => {
  const f = battle();
  try {
    f.run(9);
    const living = () => [...f.simulation.units.values()].filter(unit => unit.state !== 'dead').length, before = living(), events = f.events.deaths.size;
    const hits = f.crowd.hit({ origin: f.hunter.position, radius: 6, damage: 5000, type: 'sweep' });
    assert.ok(hits.length >= 12, `a crowd is struck together, got ${hits.length}`);
    assert.ok(hits.every(hit => hit.killed && hit.event?.id && hit.faction === 'xenomorph'));
    assert.equal(living(), before - hits.length);
    assert.equal(f.events.deaths.size, events + hits.length);
    assert.equal(f.crowd.hit({ origin: f.hunter.position, radius: 6, damage: 5000, type: 'sweep' }).length, 0, 'the dead are not struck twice');
    assert.ok(f.crowd.fallen.length >= hits.length && f.crowd.fallen.length <= SKIRMISH_POLICY.maxFallen);
    f.run(1); assert.equal(f.simulation.assertConservation(), true);
    for (const hit of hits) assert.equal(f.crowd.fighters.has(hit.alien.battleUnitId), false);
  } finally { f.dispose(); }
});

test('wounds belong to the unit: they survive leaving the front and a checkpoint', () => {
  const f = battle();
  try {
    f.run(9);
    const [hit] = f.crowd.hit({ origin: f.hunter.position, radius: 5, damage: 30, type: 'wristblades' });
    assert.equal(hit.killed, false);
    const id = hit.alien.battleUnitId, hp = f.simulation.units.get(id).hp;
    assert.ok(hp < f.simulation.units.get(id).maxHp);
    const restored = BattleSimulation.fromState(f.simulation.config, JSON.parse(JSON.stringify(f.simulation.saveState())));
    assert.equal(restored.units.get(id).hp, hp); restored.dispose();
    f.crowd.update(1, [{ ...f.hunter, position: new THREE.Vector3(9000, 0, 9000) }]);
    assert.equal(f.crowd.fighters.size, 0);
    assert.equal(f.simulation.units.get(id).hp, hp);
  } finally { f.dispose(); }
});

test('dozens surround the hunter, but the combat director still serialises their blows', () => {
  const f = battle();
  try {
    f.run(16);
    const close = [...f.crowd.targets()].filter(item => item.mesh.position.distanceTo(f.hunter.position) < 9);
    assert.ok(close.length >= 15, `expected a ring around the hunter, got ${close.length}`);
    assert.ok(f.wounds.length >= 3, 'an idle hunter gets hurt');
    for (let i = 1; i < f.wounds.length; i++) assert.ok(f.wounds[i].at - f.wounds[i - 1].at >= f.director.impactGap - DT, 'two blows never land together');
    assert.ok(f.wounds.every(wound => wound.context.blockable && wound.attacker.battleUnitId));
    // Bodies keep their distance from each other: no stack of soldiers on one point.
    const crowded = close.filter(a => close.filter(b => a !== b && a.mesh.position.distanceTo(b.mesh.position) < .6).length > 1);
    assert.ok(close.filter(item => item.mesh.position.distanceTo(f.hunter.position) < .7).length <= 1, 'nobody stands inside the hunter');
    assert.ok(crowded.length <= close.length * .15, `${crowded.length}/${close.length} stacked bodies`);
  } finally { f.dispose(); }
});

test('a hidden hunter is not hunted, allies are not struck, and special individuals keep their own systems', () => {
  const f = battle('AFF-14');
  try {
    f.hunter.isCloaked = true; f.hunter.position.x += 9000; f.run(.5); f.hunter.position.x -= 9000; f.run(3);
    const chasing = [...f.crowd.targets()].filter(item => item.target === f.hunter && item.mesh.position.distanceTo(f.hunter.position) > 8);
    assert.equal(chasing.length, 0);
    const own = f.simulation.config.playerFaction;
    assert.ok(f.crowd.hit({ origin: f.hunter.position, radius: 60, damage: 1, type: 'plasma' }).every(hit => hit.alien.factionId !== own));
    const base = { state: 'distant', hp: 10 };
    assert.equal(canSkirmish(base), true);
    for (const special of [{ state: 'reserve' }, { state: 'active' }, { hp: 0 }, { uniqueId: 'x' }, { sourceBossType: 'x' }, { actorType: 'queen' }, { carrierCargoIds: ['a'] },
      { carriedByCarrierId: 'c' }, { apcSeat: 0 }, { infection: {} }, { incapacitated: true }]) assert.equal(canSkirmish({ ...base, ...special }), false, JSON.stringify(special));
  } finally { f.dispose(); }
});

test('a hunter who cloaks in the middle of an attack is let go, and the battle goes on', () => {
  const f = battle('AFF-10');
  try {
    f.run(9); const chasing = () => [...f.crowd.targets()].filter(item => item._npcTarget === f.hunter); assert.ok(chasing().length > 0);
    // At arm's length a body still senses the hunter; one step out, it asks for its blow at someone it no longer sees.
    f.hunter.isCloaked = true; for (const item of chasing()) item.mesh.position.x += 4;
    f.run(2); assert.equal(chasing().filter(item => item.mesh.position.distanceTo(f.hunter.position) > 8).length, 0);
  } finally { f.dispose(); }
});

test('a pursuer walks back past its leash instead of freezing, and walls stop bodies', () => {
  const wall = { ...openField, navigation: { canStand: position => position.x < 6 } }, f = battle('AFF-14', wall);
  try {
    f.run(6);
    assert.ok([...f.crowd.targets()].every(item => item.mesh.position.x < 6));
    const before = new Map([...f.crowd.targets()].map(item => [item.battleUnitId, item.mesh.position.clone()]));
    f.hunter.position.x -= 14; f.run(2);
    const moved = [...f.crowd.targets()].filter(item => item.target === f.hunter && before.has(item.battleUnitId) && item.mesh.position.distanceTo(before.get(item.battleUnitId)) > 1);
    assert.ok(moved.length > 5, `the ring follows its prey, ${moved.length} moved`);
  } finally { f.dispose(); }
});

test('a unit has exactly one picture: light body or far silhouette, never both', () => {
  const f = battle(), view = new BattleCrowdProjection(f.scene, openField, f.simulation, { skirmish: f.crowd, quality: 'ultra' });
  try {
    for (let i = 0; i < 60; i++) { f.run(DT); view.update(DT, [f.hunter]); for (const id of view.far.keys()) assert.equal(f.crowd.fighters.has(id), false); }
    const stats = view.getStats();
    assert.equal(stats.visible, stats.lightFighters + view.far.size);
    assert.ok(stats.visible > 100);
    const [target] = f.crowd.hit({ origin: f.hunter.position, radius: 40, damage: 5000, type: 'sweep' });
    assert.ok(target.killed); view.update(DT, [f.hunter]);
    assert.ok(view.getStats().fallen > 0);
  } finally { view.dispose(); f.dispose(); }
  assert.equal(f.scene.children.length, 0);
});

test('pursuers walk around a long wall instead of pressing against it', () => {
  // A 36 m wall north of the hunter, open only beyond its ends.
  let cx = 0, cz = 0;
  const walled = { ...openField, navigation: { canStand: p => !(Math.abs(p.z - cz - 6) < 1 && Math.abs(p.x - cx) < 18) } }, f = battle('AFF-14', walled);
  try {
    cx = f.hunter.position.x; cz = f.hunter.position.z;
    f.run(1);
    const north = [...f.crowd.targets()].filter(item => item.mesh.position.z > cz + 8 && Math.abs(item.mesh.position.x - cx) < 12 && item.species === 'xenomorph');
    assert.ok(north.length > 3, `${north.length} soldiers start behind the wall`);
    let around = 0;
    for (let i = 0; i < 14; i++) { f.run(1); around = Math.max(around, north.filter(item => item.hp > 0 && item.mesh.position.z < cz + 4).length); }
    assert.ok(around >= 3, `${around}/${north.length} found the way round`);
    const map = f.crowd.flows.get(f.hunter).map;
    assert.ok(map.cells.size > 1000);
    assert.equal(f.simulation.assertConservation(), true);
  } finally { f.dispose(); }
});

test('a soldier enters on the floor under a decorative roof, never on top of it', () => {
  const roofed = { ...openField, getElevationAt: (x, z, y) => y === undefined || y > 4 ? 6 : 0, getPlacementElevationAt: () => 0 }, f = battle('AFF-14', roofed);
  try { f.run(1); assert.ok(f.crowd.fighters.size > 50); assert.ok([...f.crowd.targets()].every(item => item.mesh.position.y === 0)); } finally { f.dispose(); }
});

test('under a walkable gallery the crowd fights on the hunter\'s storey', () => {
  const gallery = { ...openField, getElevationAt: (x, z, y) => y === undefined || y > 4 ? 5.4 : 0, getPlacementElevationAt: () => 5.4 };
  for (const storey of [0, 5.4]) {
    const f = battle('AFF-14', gallery);
    try { f.hunter.position.y = storey; f.run(.4); assert.ok(f.crowd.fighters.size > 50); assert.ok([...f.crowd.targets()].every(item => item.mesh.position.y === storey)); } finally { f.dispose(); }
  }
});
