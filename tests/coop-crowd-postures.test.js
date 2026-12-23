import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SKIRMISH_POLICY, SkirmishCrowd } from '../js/battlefield/SkirmishCrowd.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleCrowdProjection } from '../js/graphics/BattleCrowdProjection.js';
import { crowdHunters } from '../js/graphics/CrowdSilhouettes.js';
import { updateSecondHunterPanel } from '../js/ui/SecondHunterPanel.js';

const DT = 1 / 30, field = { getElevationAt: () => 0, navigation: { canStand: () => true }, hasLineOfSight: () => true };
function war(operationId, frontIndexes, environment = field) {
  const config = createOperationScene({ operationId, players: frontIndexes.length }).config, simulation = new BattleSimulation(config), scene = new THREE.Scene();
  const fronts = [...simulation.fronts.values()], hunters = frontIndexes.map(i => ({ hp: 1e6, position: new THREE.Vector3(fronts[i].position[0], 0, fronts[i].position[1]), takeDamage() {} }));
  const crowd = new SkirmishCrowd(scene, environment, simulation);
  const run = seconds => { for (let t = 0; t < seconds; t += DT) { simulation.update(DT, { players: hunters.map((h, i) => ({ id: `player${i + 1}`, position: [h.position.x, h.position.z], hp: h.hp })) }); crowd.update(DT, hunters); } };
  const around = () => { const count = hunters.map(() => 0); for (const f of crowd.fighters.values()) count[crowd._ownerOf(f.mesh.position.x, f.mesh.position.z, hunters)]++; return count; };
  return { config, simulation, scene, crowd, hunters, fronts, run, around, dispose() { crowd.dispose(); simulation.dispose(); } };
}

test('a hunter who opens a second front gets a real battle, even when the first one had filled the crowd', () => {
  const f = war('AFF-14', [0, 0]);
  try {
    f.run(4); const total = f.simulation.units.size;
    assert.ok(f.crowd.fighters.size > SKIRMISH_POLICY.maxFightersApart / 2 && f.crowd.fighters.size <= SKIRMISH_POLICY.maxFighters, 'together they share one crowd');
    f.hunters[1].position.set(f.fronts[1].position[0], 0, f.fronts[1].position[1]);
    f.run(8);
    const [first, second] = f.around();
    assert.ok(second > 100 && first > 100 && Math.max(first, second) <= Math.min(first, second) * 1.5, `${first} / ${second}`);
    assert.ok(f.crowd.fighters.size <= SKIRMISH_POLICY.maxFightersApart);
    assert.equal(f.simulation.units.size, total); assert.equal(f.simulation.assertConservation(), true);
    // The survivor alone returns to the solo budget.
    f.hunters[1].hp = 0; f.run(3);
    assert.ok(f.crowd.fighters.size <= SKIRMISH_POLICY.maxFighters);
  } finally { f.dispose(); }
});

test('a small battle leaves its unused places to the other hunter, and one hunter keeps the solo limit', () => {
  const f = war('AFF-14', [0, 1]);
  try {
    assert.deepEqual(f.crowd._shares(f.hunters, [230, 20]), [240, 180]);
    assert.deepEqual(f.crowd._shares(f.hunters, [230, 230]), [180, 180]);
    assert.equal(f.crowd._shares([f.hunters[0]], [230]), null);
  } finally { f.dispose(); }
});

test('the horizon and the officer marks are shared between two hunters', () => {
  const f = war('AFF-14', [0, 1]), view = new BattleCrowdProjection(f.scene, field, f.simulation, { skirmish: f.crowd, quality: 'low' });
  try {
    const seats = view._shareSeats([...Array(400)].map((_, i) => ({ id: `u${i}`, distSq: i, owner: i < 380 ? 0 : 1, frontId: null })), 2).slice(0, 240);
    assert.equal(seats.filter(item => item.owner === 1).length, 20, 'the thin army is entirely kept');
    f.run(4); view.update(DT, f.hunters);
    assert.ok(view.getStats().officerMarks > 10 && view.getStats().officerMarks <= 20);
    assert.deepEqual(crowdHunters.value.map(slot => slot.w), [1, 1]);
    view.update(DT, [f.hunters[0]]); assert.equal(crowdHunters.value[1].w, 0);
  } finally { view.dispose(); f.dispose(); }
});

test('postures follow the real situation of each soldier', () => {
  const f = war('AFF-08', [0]);
  try {
    f.run(5);
    const crowd = f.crowd, soldier = [...crowd.hostiles()].find(item => item.traits.ranged);
    soldier.moving = 0; soldier.target = null; crowd._posture(soldier, null); assert.equal(soldier.wish[1], 0, 'rifle down without a target');
    soldier.target = f.hunters[0]; crowd._posture(soldier, null); assert.equal(soldier.wish[1], 1, 'rifle raised');
    soldier.cover = new THREE.Vector3(); soldier.action = 0; crowd._posture(soldier, null); assert.equal(soldier.wish[0], 1, 'low behind cover');
    soldier.action = 1; crowd._posture(soldier, null); assert.ok(soldier.wish[0] < .5, 'rises to fire');
    soldier.cover = null; soldier.unit.hp = soldier.maxHp * .2; crowd._posture(soldier, 'rout'); assert.equal(soldier.wish[3], 1, 'limps'); assert.ok(soldier.wish[2] > .5);
    const shapes = new Set([...crowd.fighters.values()].map(item => item.pose.map(value => value.toFixed(1)).join()));
    assert.ok(shapes.size > 3, 'the ranks are not copies');
  } finally { f.dispose(); }
});

test('riflemen take cover behind a low obstacle only when it hides the legs and not the rifle', () => {
  const crate = height => ({ x: 12, z: 0, halfWidth: 1.6, halfDepth: 1, height, rotation: 0 });
  const seen = height => (from, to) => { const t = (12 - from.x) / (to.x - from.x); return !(t > 0 && t < 1 && Math.abs(from.z + (to.z - from.z) * t) < 3 && from.y + (to.y - from.y) * t < height); };
  const make = height => { const f = war('AFF-08', [0], { ...field, colliders: [crate(height)], hasLineOfSight: seen(height) }); f.crowd.probes = 5;
    const place = f.crowd._findCover({ seed: .5, mesh: { position: new THREE.Vector3(15, 0, 2) } }, { position: new THREE.Vector3(0, 0, 0) }); f.dispose(); return place; };
  const place = make(2.2); assert.ok(place && place.x > 13, 'behind it, seen from the hunter');
  assert.equal(make(5), null, 'a wall is not a firing position');
});

test('in a rout a healthy soldier carries a wounded comrade, and both stay one identity each', () => {
  const f = war('AFF-08', [0]);
  try {
    f.run(5);
    const squads = new Map(); for (const item of f.crowd.hostiles()) squads.set(item.battleGroupId, [...squads.get(item.battleGroupId) ?? [], item]);
    const members = [...squads.values()].find(list => list.length > 4 && list.some(item => item.isOfficer)), officer = members.find(item => item.isOfficer), [hurt, near] = members.filter(item => item !== officer);
    hurt.unit.hp = hurt.maxHp * .2; hurt.mesh.position.copy(near.mesh.position).x += 1.5;
    const total = f.simulation.units.size;
    f.crowd.applyDamage(officer, 1e5, { killerFaction: f.config.playerFaction }); f.run(1);
    const bearer = hurt.carriedBy; assert.ok(bearer, 'picked up'); assert.equal(bearer.carrying, hurt);
    assert.equal(hurt.target, null); assert.ok(hurt.mesh.position.distanceTo(bearer.mesh.position) < 1);
    f.crowd.applyDamage(bearer, 1e5, { killerFaction: f.config.playerFaction }); f.run(.3);
    assert.notEqual(hurt.carriedBy, bearer, 'a dead bearer drops them'); assert.ok(hurt.hp > 0);
    f.run(SKIRMISH_POLICY.woundedRatio + 12); assert.equal(hurt.carriedBy, null, 'set down once the squad holds again');
    assert.equal(f.simulation.units.size, total); assert.equal(f.simulation.assertConservation(), true);
  } finally { f.dispose(); }
});

test('the second hunter reads their own state on their half of the screen', () => {
  const nodes = new Map(), doc = { getElementById(id) { if (!nodes.has(id)) { const hidden = new Set(['hidden']); nodes.set(id, { textContent: '', style: {}, classes: hidden, classList: { toggle: (name, on) => on ? hidden.add(name) : hidden.delete(name) } }); } return nodes.get(id); } };
  updateSecondHunterPanel({ hp: 460, maxHp: 1150, plasmaEnergy: 30, maxPlasmaEnergy: 120, data: { name: 'WOLF' } }, { front: 'FRONT 2 · Pont', doc });
  assert.equal(nodes.get('hud-second-hunter').classes.has('hidden'), false); assert.match(nodes.get('hud-p2-name').textContent, /J2 · WOLF/);
  assert.equal(nodes.get('hud-p2-health').style.width, '40%'); assert.equal(nodes.get('hud-p2-energy').style.width, '25%'); assert.equal(nodes.get('hud-p2-front').textContent, 'FRONT 2 · Pont');
  updateSecondHunterPanel(null, { doc }); assert.equal(nodes.get('hud-second-hunter').classes.has('hidden'), true);
});

test('a distant front stays a battle: outnumbered hunters hold for minutes and both camps lose soldiers', () => {
  const config = createOperationScene({ operationId: 'AFF-14' }).config, sim = new BattleSimulation(config), total = sim.units.size;
  const ally = unit => sim.relationship(unit.factionId, config.playerFaction) === 'allied', count = test => [...sim.units.values()].filter(test).length;
  try {
    const start = count(unit => ally(unit) && unit.state !== 'reserve');
    for (let t = 0; t < 30; t += .25) sim.update(.25, { players: [] });
    assert.ok(count(unit => ally(unit) && unit.hp > 0) > start / 2, 'two hundred attackers do not all reach the same hunters at once');
    for (let t = 0; t < 120; t += .25) sim.update(.25, { players: [] });
    assert.ok(count(unit => ally(unit) && unit.hp <= 0) > 5, 'the hive still wins ground'); assert.ok(count(unit => !ally(unit) && unit.hp <= 0) > 5, 'and pays for it');
    // The rhythm depends on the saved clock only: a restored battle continues exactly like the original.
    const copy = BattleSimulation.fromState(config, sim.saveState());
    for (let t = 0; t < 20; t += .25) { sim.update(.25, { players: [] }); copy.update(.25, { players: [] }); }
    assert.deepEqual([...copy.units.values()].map(unit => unit.hp), [...sim.units.values()].map(unit => unit.hp)); copy.dispose();
    assert.equal(sim.units.size, total); assert.equal(sim.assertConservation(), true);
  } finally { sim.dispose(); }
});
