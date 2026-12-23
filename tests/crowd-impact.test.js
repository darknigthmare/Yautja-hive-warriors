import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CROWD_IMPACT, SkirmishCrowd } from '../js/battlefield/SkirmishCrowd.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { CombatDirector } from '../js/engine/CombatDirector.js';
import { CombatEvents } from '../js/engine/CombatEvents.js';

const DT = 1 / 30, field = { getElevationAt: () => 0, navigation: { canStand: () => true }, hasLineOfSight: () => true };
function battle() {
  const simulation = new BattleSimulation(createOperationScene({ operationId: 'AFF-14' }).config), director = new CombatDirector({ graceSeconds: 0 }), events = new CombatEvents({ runId: 'impact' });
  events.subscribe(event => simulation.recordDeath(event));
  const crowd = new SkirmishCrowd(new THREE.Scene(), field, simulation, { combatDirector: director, combatEvents: events }), [x, z] = [...simulation.fronts.values()][0].position;
  const hunter = { hp: 1000, position: new THREE.Vector3(x, 0, z), takeDamage() {} };
  const run = (seconds, players = [hunter]) => { for (let t = 0; t < seconds; t += DT) { director.update(DT, players); simulation.update(DT, { players: [{ id: 'player1', position: [hunter.position.x, hunter.position.z], hp: 1000 }] }); crowd.update(DT, players); } };
  run(1); hunter.position.x += 3000; // The battle stays quiet around the bodies placed by each test.
  const row = [...crowd.hostiles()].slice(0, 8);
  for (const other of [...crowd.fighters.values()]) if (!row.includes(other)) crowd._drop(other);
  const step = seconds => { for (let t = 0; t < seconds; t += DT) { crowd.elapsed = 0; for (const fighter of row) fighter.wait = 0; crowd.update(DT, []); } };
  return { simulation, events, crowd, hunter, row, step, place: (i, dx, dz = 0) => { row[i].mesh.position.set(x + dx, 0, z + dz); row[i].view.copy(row[i].mesh.position); }, origin: new THREE.Vector3(x, 0, z), dispose() { crowd.dispose(); simulation.dispose(); } };
}

test('a strong blow knocks its victim into the ranks behind, body after body, and stops there', () => {
  const f = battle();
  try {
    let chain = 0; f.crowd.onChain = count => { chain = count; };
    f.row.forEach((_, i) => f.place(i, 1.5 + Math.floor(i / 2) * 2, i % 2 * .8)); f.place(7, -3);
    const hp = f.row.map(fighter => fighter.hp);
    assert.equal(f.crowd.hit({ origin: f.origin, radius: 1.2, damage: 40, type: 'melee', knockback: 9 }).length, 2);
    assert.equal(f.row[2].hp, hp[2], 'the second rank is reached a moment later');
    f.step(.6);
    assert.ok(f.row[2].hp < hp[2] && f.row[2].hp >= hp[2] - CROWD_IMPACT.maxDamage && f.row[4].hp < hp[4] && f.row[4].stagger > 0);
    assert.equal(f.row[7].hp, hp[7], 'nobody behind the hunter'); assert.equal(chain, 5);
    const settled = f.row.map(fighter => fighter.hp); f.step(1); assert.deepEqual(f.row.map(fighter => fighter.hp), settled, 'the chain ends');
    assert.equal(f.simulation.assertConservation(), true);
  } finally { f.dispose(); }
});

test('a light blow starts nothing, a launched body shakes the ground where it lands', () => {
  const f = battle();
  try {
    f.row.forEach((_, i) => f.place(i, 200 + i * 20)); f.place(0, 1.5); f.place(1, 3.2);
    const hp = f.row[1].hp; f.crowd.hit({ origin: f.origin, radius: 1, damage: 40, type: 'melee', knockback: 2.5 }); f.step(.5); assert.equal(f.row[1].hp, hp);
    f.crowd.hit({ origin: f.origin, radius: 1, damage: 40, type: 'melee', isLauncher: true, knockback: 0 });
    f.step(.3); assert.ok(f.row[0].lift > 1); assert.equal(f.row[1].hp, hp); f.step(1); assert.equal(f.row[0].lift, 0); assert.ok(f.row[1].hp < hp);
  } finally { f.dispose(); }
});

test('group execution needs several weakened enemies at hand, kills only them, and must recover', () => {
  const f = battle();
  try {
    const hunter = { hp: 100, position: f.origin.clone() }; f.row.forEach((fighter, i) => { f.place(i, 2 + i * .3, i * .3); fighter.unit.hp = fighter.unit.maxHp * (i < 5 ? .3 : 1); });
    f.row[4].mesh.position.x += 40; f.row[0].unit.hp = 1;
    assert.equal(f.crowd.executable(hunter).length, 4);
    const deaths = f.events.deaths.size, hits = f.crowd.executeGroup(hunter);
    assert.equal(hits.filter(hit => hit.killed && hit.event?.id).length, 4); assert.equal(f.events.deaths.size, deaths + 4);
    assert.ok(f.row[5].hp > 0 && f.row[5].stagger > 0); assert.ok(f.crowd.fallen.some(body => body.fling));
    f.row[5].unit.hp = f.row[6].unit.hp = f.row[7].unit.hp = 5; assert.equal(f.crowd.executable(hunter).length, 0, 'recovering');
    f.step(.6); const high = f.crowd.fallen.at(-1); assert.ok(high.position.distanceTo(f.origin) > 3 && Number.isFinite(high.lift));
    assert.equal(f.simulation.assertConservation(), true);
  } finally { f.dispose(); }
});
