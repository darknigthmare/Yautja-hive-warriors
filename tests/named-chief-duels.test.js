import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { Strongholds } from '../js/battlefield/Strongholds.js';
import { CombatDirector } from '../js/engine/CombatDirector.js';
import { CaptainDuels, CAPTAIN_DUEL, CHIEF_SIGNATURES, SIGNATURES, signatureOf } from '../js/battlefield/CaptainDuels.js';

const CHIEFS = { 'BOS-26': 'AFF-01', 'BOS-27': 'AFF-02', 'BOS-37': 'AFF-21', 'BOS-38': 'AFF-22' };
const setup = (id, operationId = CHIEFS[id]) => {
  const { config } = createOperationScene({ operationId }), simulation = new BattleSimulation(config), environment = { hasLineOfSight: () => true, getElevationAt: () => 0, resolveMovement() {} };
  const strongholds = new Strongholds({ simulation, environment: { colliders: [], frontScenery: null } }), director = new CombatDirector({ graceSeconds: 0 }), unit = [...simulation.units.values()].find(item => item.uniqueId === id);
  const body = { battleUnitId: unit.id, battleGroupId: unit.groupId, factionId: unit.factionId, maxHp: unit.maxHp, get hp() { return unit.hp; }, radius: .9, mesh: { position: new THREE.Vector3(unit.position[0], 0, unit.position[1]), rotation: { y: 0 }, userData: {} }, combatManager: { combatDirector: director } };
  const hunter = z => ({ hp: 100, maxHp: 100, blows: [], position: body.mesh.position.clone().add(new THREE.Vector3(0, 0, z)), takeDamage(amount) { this.blows.push(amount); this.hp -= 5; } }), player = hunter(8);
  const duels = new CaptainDuels({ simulation, environment, strongholds, director, bodyOf: key => key === unit.id ? body : null, root: new THREE.Group() });
  const step = (seconds, players = [player], each = () => {}) => { const said = []; for (let t = 0; t < seconds; t += .05) { director.update(.05, players); said.push(...duels.update(.05, players)); each(); } return said; };
  return { config, simulation, director, duels, unit, body, player, hunter, step };
};
const kinds = said => said.map(event => event.kind);
const zonesOf = war => war.duels.duels.get(war.unit.id)?.attack?.zones;

test('each of the four chiefs has an entrance, a gauge and an attack of his own, on the life he already had', () => {
  const shapes = new Set();
  for (const id of Object.keys(CHIEFS)) {
    const war = setup(id), life = war.unit.maxHp, count = war.simulation.units.size, said = war.step(8, [war.player], () => { const zones = zonesOf(war); if (zones) shapes.add(`${signatureOf(war.unit).shape}:${zones.length}:${Boolean(signatureOf(war.unit).drag)}`); });
    assert.equal(kinds(said).filter(kind => kind === 'entrance').length, 1, id); assert.match(said[0].text, /vous défie/); assert.ok(kinds(said).includes('signature'), id); assert.equal(war.player.blows.length, 1, `${id} strikes a hunter once, however many places it covers`);
    assert.equal(war.duels.getHUDState().name, war.unit.profileName); assert.equal(war.unit.maxHp, life); assert.equal(life, 480); assert.equal(war.unit.hp, life); assert.equal(war.simulation.units.size, count);
  }
  assert.equal(shapes.size, 4); assert.equal(new Set([...Object.values(CHIEF_SIGNATURES), ...Object.values(SIGNATURES)].map(sign => sign.name)).size, 9);
});

test('every signature has a safe place, drawn before the blow', () => {
  const safe = { 'BOS-26': [2, 0], 'BOS-27': [0, 5], 'BOS-37': [3, 0], 'BOS-38': [0, -5.5] }; // Between two strips; behind the shells; aside of the chain; against the guardian.
  for (const [id, [x, z]] of Object.entries(safe)) {
    const war = setup(id); let moved = false, marks = 0; war.step(8, [war.player], () => { const attack = war.duels.duels.get(war.unit.id)?.attack; if (!attack || moved || !(war.director.getAttackState(war.body)?.progress > .55)) return; moved = true; marks = war.duels.root.getObjectByName('captain-signature-mark').children.length; war.player.position.x += x; war.player.position.z += z; });
    assert.ok(moved, id); assert.equal(marks, 2 * (signatureOf(war.unit).turns?.length ?? signatureOf(war.unit).volley ?? 1)); assert.equal(war.player.blows.length, 0, `${id} can be avoided`);
  }
});

test('the chain pulls without crossing the chief, a blocked one does not, the tracker changes place', () => {
  const caught = setup('BOS-37'); caught.step(8); assert.ok(caught.player.position.distanceTo(caught.body.mesh.position) < 3.2); assert.ok(caught.player.position.distanceTo(caught.body.mesh.position) > 2);
  const blocked = setup('BOS-37'); blocked.player.takeDamage = amount => blocked.player.blows.push(amount); blocked.step(8); assert.equal(blocked.player.blows.length, 1); assert.ok(Math.abs(blocked.player.position.distanceTo(blocked.body.mesh.position) - 8) < .01);
  const tracker = setup('BOS-26'), from = tracker.body.mesh.position.clone(); tracker.step(8); assert.ok(tracker.body.mesh.position.distanceTo(from) > 4);
});

test('two turning points quicken him, read from his wounds and never healed', () => {
  const war = setup('BOS-38'); war.step(3); war.unit.hp = war.unit.maxHp * .6; assert.equal(kinds(war.step(.2)).filter(kind => kind === 'turn').length, 1); war.unit.hp = war.unit.maxHp * .2; assert.ok(kinds(war.step(.2)).includes('turn'));
  assert.equal(war.unit.hp, war.unit.maxHp * .2); const starts = []; let time = 0; war.step(18, [war.player], () => { time += .05; war.player.hp = 100; const attack = war.duels.duels.get(war.unit.id)?.attack; if (attack && attack !== starts.at(-1)?.attack) starts.push({ attack, time }); });
  assert.ok(starts.length >= 2 && starts[1].time - starts[0].time < CAPTAIN_DUEL.every + .5); const resumed = setup('BOS-38'); resumed.unit.hp = 100; assert.ok(!kinds(resumed.step(1)).includes('turn'), 'a restored fight does not announce it again');
});

test('in co-op one hunter is aimed at, the other is only struck outside his own fight, and the budget holds', () => {
  const war = setup('BOS-27'), other = war.hunter(9); other.position.x += 1; let most = 0;
  war.step(9, [war.player, other], () => { if (war.director.slots.size === 0 && war.duels.duels.get(war.unit.id)?.attack?.phase === 'windup') assert.fail('an attack without its turn'); most = Math.max(most, war.director.slots.size); });
  assert.ok(most >= 1); assert.equal(war.player.blows.length, 1); assert.ok(other.blows.length <= 1);
});

test('a truce ends the challenge', () => {
  const war = setup('BOS-26'); war.step(1); assert.equal(war.duels.duels.size, 1); war.simulation.areHostile = () => false; war.step(.1); assert.equal(war.duels.duels.size, 0); assert.equal(war.body.duel, null);
});

test('the target tag never shows an internal id', async () => {
  const { targetTitle } = await import('../js/battlefield/CaptainDuels.js');
  assert.equal(targetTitle({ profileName: 'original_yautja_soldier' }), 'Guerrier de clan'); assert.equal(targetTitle({ profileName: 'original_xeno_officer' }), 'Meneur de la ruche');
  assert.equal(targetTitle({ profileName: 'Sniper (rifle proxy)' }), 'Sniper'); assert.equal(targetTitle({ profileName: 'Raan, commandante du siège' }), 'Raan, commandante du siège'); assert.equal(targetTitle({ type: 'warrior' }), 'warrior');
});
