import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SkirmishCrowd } from '../js/battlefield/SkirmishCrowd.js';
import { createStrikeHorde, STRIKE_GORE_PER_SECOND } from '../js/battlefield/StrikeHorde.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { CombatDirector } from '../js/engine/CombatDirector.js';
import { CombatEvents } from '../js/engine/CombatEvents.js';
import { TemporaryCombatEffects } from '../js/engine/TemporaryCombatEffects.js';
import { GamepadGameBridge } from '../js/engine/GamepadGameBridge.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';

const DT = 1 / 30, field = { getElevationAt: () => 0, navigation: { canStand: () => true }, hasLineOfSight: () => true };
function battle(operationId = 'AFF-14') {
  const simulation = new BattleSimulation(createOperationScene({ operationId }).config), scene = new THREE.Scene();
  const director = new CombatDirector({ graceSeconds: 0 }), events = new CombatEvents({ runId: 'strike' });
  events.subscribe(event => simulation.recordDeath(event));
  const crowd = new SkirmishCrowd(scene, field, simulation, { combatDirector: director, combatEvents: events });
  const [x, z] = [...simulation.fronts.values()][0].position;
  const hunter = { hp: 1000, position: new THREE.Vector3(x, 0, z), takeDamage() {} };
  const horde = { aliens: [], battleSimulation: simulation, pools: 0, defeated: [], defeatAlien(actor) { this.defeated.push(actor); return { id: 'detailed' }; },
    applyDamage() { return 'detailed'; }, spawnAcidPool() { this.pools++; return true; }, whoAmI() { return this; } };
  const strike = createStrikeHorde(horde, crowd);
  const run = seconds => { for (let t = 0; t < seconds; t += DT) { director.update(DT, [hunter]);
    simulation.update(DT, { players: [{ id: 'player1', position: [hunter.position.x, hunter.position.z], hp: hunter.hp }] }); crowd.update(DT, [hunter]); } };
  run(3);
  return { simulation, crowd, events, hunter, horde, strike, run, dispose() { crowd.dispose(); simulation.dispose(); } };
}

test('the arsenal roster holds detailed hive actors and hostile light fighters, and stays the real horde otherwise', () => {
  const f = battle();
  try {
    const detailed = { hp: 5, mesh: new THREE.Object3D() }; f.horde.aliens.push(detailed);
    const roster = f.strike.aliens;
    assert.equal(roster[0], detailed); assert.ok(roster.length > 60);
    assert.ok(roster.slice(1).every(actor => f.simulation.areHostile(f.simulation.config.playerFaction, actor.factionId)), 'no ally is ever offered to a gadget');
    assert.equal(f.strike.aliens, roster, 'loops that re-read the roster get the same list');
    assert.equal(f.strike.whoAmI(), f.horde); f.strike.flag = 3; assert.equal(f.horde.flag, 3);
    f.strike.defeatAlien(detailed); assert.deepEqual(f.horde.defeated, [detailed]);
    for (let i = 0; i < 60; i++) f.strike.spawnAcidPool(); assert.equal(f.horde.pools, STRIKE_GORE_PER_SECOND);
  } finally { f.dispose(); }
  assert.equal(f.strike.aliens.length, 1, 'a finished battle leaves only the real horde');
});

test('gadgets that write HP directly cost one soldier, one ledger entry, and never leave a living unit at zero', () => {
  const f = battle();
  try {
    const [a, b, c] = f.strike.aliens, before = f.events.deaths.size, taken = c.unit.damageTaken;
    a.hp -= 99999;
    assert.equal(a.hp, 0); assert.ok(a.unit.hp > 0, 'the strategic unit stays valid until its death is written');
    assert.equal(f.simulation.assertConservation(), true);
    const event = f.strike.defeatAlien(a, { cause: 'legacy_weapon', killerFaction: f.simulation.config.playerFaction });
    assert.ok(event?.id); assert.equal(f.strike.defeatAlien(a, {}), null, 'the same death is not paid twice');
    b.hp -= 99999; f.run(DT);
    assert.equal(b.unit.state, 'dead', 'a gadget that reports nothing still settles at the next update');
    assert.ok(f.events.deaths.size >= before + 2);
    c.hp -= 20; assert.equal(c.unit.damageTaken, taken + 20);
    a.hp = 500; assert.equal(a.unit.hp, 0, 'nobody is healed back from the dead');
    assert.equal(f.simulation.assertConservation(), true);
  } finally { f.dispose(); }
});

test('stun, net, slow, bleed, lift and lure act on the crowd', () => {
  const f = battle();
  try {
    const picks = f.strike.aliens.filter(actor => actor.species === 'xenomorph'), [netted, bled, lured, slowed, thrown] = picks;
    assert.ok(thrown);
    const place = new Map(picks.map(actor => [actor, actor.mesh.position.clone()]));
    for (const actor of picks) actor.unit.nextAttack = Infinity;
    netted.isNetEntangled = true; netted.netTimer = 1; bled.bleedTimer = 4; bled.bleedDps = 10;
    lured.decoyTarget = lured.mesh.position.clone().add(new THREE.Vector3(12, 0, 0)); lured.decoyTimer = 5;
    thrown.isAirborne = true; thrown.airborneVelY = 9;
    const effects = new TemporaryCombatEffects(); assert.equal(effects.slow(slowed, 'emp', .3, 1), true);
    assert.ok(Math.abs(slowed.speed - slowed.traits.speed * .3) < 1e-6);
    const hp = bled.hp; f.run(.2);
    assert.ok(thrown.lift > 0 && thrown.isAirborne === false); f.run(.3);
    assert.ok(netted.mesh.position.distanceTo(place.get(netted)) < .05); assert.ok(bled.hp < hp);
    assert.ok(lured.mesh.position.x > place.get(lured).x + 1); assert.equal(lured.target, null);
    f.run(1); assert.equal(netted.isNetEntangled, false);
    effects.update(2); assert.equal(slowed.speed, slowed.traits.speed);
  } finally { f.dispose(); }
});

test('target lock reaches the crowd, prefers a detailed foe at a similar distance and follows a promoted soldier', () => {
  const f = battle();
  try {
    const nearest = [...f.crowd.hostiles()].map(actor => actor.mesh.position.distanceTo(f.hunter.position)).sort((a, b) => a - b)[0];
    const actor = { hp: 10, factionId: f.strike.aliens[0].factionId, mesh: new THREE.Object3D() };
    actor.mesh.position.copy(f.hunter.position).x += nearest * 1.3;
    const game = { env: field, battleSimulation: f.simulation, battleSkirmish: f.crowd, battleBridge: { actors: new Map([['d', { actor }]]) }, player: f.hunter };
    const bridge = Object.assign(Object.create(GamepadGameBridge.prototype), { game });
    const list = bridge.lockCandidates(f.hunter);
    assert.equal(list[0], actor); assert.ok(list.length > 10 && list.length <= 25);
    const soldier = f.hunter.targetLockEnemy = list[1], promoted = { hp: 9, factionId: soldier.factionId, mesh: new THREE.Object3D() };
    game.battleBridge.actors.set(soldier.battleUnitId, { actor: promoted }); f.crowd._drop(soldier);
    bridge.applyAim(0); assert.equal(f.hunter.targetLockEnemy, promoted);
  } finally { f.dispose(); }
});

test('detailed xenomorphs bleed and follow a lure too: both were announced but never applied', () => {
  const horde = Object.create(XenomorphHorde.prototype), actor = { hp: 100, speed: 6, bleedTimer: 1, bleedDps: 50, decoyTimer: 2, decoyTarget: new THREE.Vector3(10, 0, 0), mesh: new THREE.Object3D() };
  horde._clearAttackCue = () => {};
  for (let i = 0; i < 60; i++) { horde._advanceGadgetStatuses(actor, DT); horde._followLure(actor, DT); }
  assert.ok(Math.abs(actor.hp - 50) < 1e-6); assert.ok(actor.mesh.position.x > 8);
  for (let i = 0; i < 5; i++) horde._advanceGadgetStatuses(actor, DT);
  assert.equal(horde._followLure(actor, DT), false);
});
