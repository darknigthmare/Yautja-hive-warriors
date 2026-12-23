import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { Strongholds } from '../js/battlefield/Strongholds.js';
import { CombatDirector } from '../js/engine/CombatDirector.js';
import { CaptainDuels, CAPTAIN_DUEL, captainTitle, signatureOf } from '../js/battlefield/CaptainDuels.js';

const setup = (operationId = 'AFF-10', environment = { hasLineOfSight: () => true, getElevationAt: () => 0, resolveMovement() {} }) => {
  const { config } = createOperationScene({ operationId }), simulation = new BattleSimulation(config), strongholds = new Strongholds({ simulation, environment: { colliders: [], frontScenery: null } }), director = new CombatDirector({ graceSeconds: 0 });
  const frontId = config.fronts.map(front => front.id).find(id => { const unit = strongholds.captainOf(id); return unit && !unit.uniqueId; }), unit = strongholds.captainOf(frontId), front = simulation.fronts.get(frontId);
  const body = { battleUnitId: unit.id, battleGroupId: unit.groupId, factionId: unit.factionId, maxHp: unit.maxHp, get hp() { return unit.hp; }, radius: .9, mesh: { position: new THREE.Vector3(...[unit.position[0], 0, unit.position[1]]), rotation: { y: 0 }, userData: {} }, combatManager: { combatDirector: director } };
  const player = { hp: 100, maxHp: 100, stamina: 10, maxStamina: 100, blows: [], position: body.mesh.position.clone().add(new THREE.Vector3(0, 0, 8)), takeDamage(amount) { this.blows.push(amount); } };
  const duels = new CaptainDuels({ simulation, environment, strongholds, director, bodyOf: id => id === unit.id ? body : null, root: new THREE.Group() });
  const step = (seconds, players = [player], each = () => {}) => { const said = []; for (let t = 0; t < seconds; t += .05) { director.update(.05, players); said.push(...duels.update(.05, players)); each(); } return said; };
  return { config, simulation, director, duels, unit, body, player, step, front, frontId, strongholds };
};
const kinds = said => said.map(event => event.kind);

test('the entrance happens once, without stopping anybody, and shows a readable name', () => {
  const { duels, step, player, unit, body } = setup(), said = step(1); assert.deepEqual(kinds(said), ['entrance']); assert.doesNotMatch(said[0].text, /original_/); assert.equal(captainTitle(unit), 'Officier'); assert.equal(body.duelBusy, true); assert.ok(duels.getHUDState().guard === 1);
  step(1); assert.equal(body.duelBusy, false); player.position.z += 60; step(.2); assert.equal(duels.getHUDState(), null); player.position.z -= 60; assert.ok(!kinds(step(1)).includes('entrance'));
});

test('every people has its own announced attack; leaving the marked place saves the hunter', () => {
  const names = new Set();
  for (const operation of ['AFF-10', 'AFF-04', 'AFF-14', 'AFF-13', 'AFF-16']) {
    const still = setup(operation), sign = signatureOf(still.unit); names.add(sign.name); still.player.position.copy(still.body.mesh.position).add(new THREE.Vector3(0, 0, sign.around ? 3 : 8)); const said = still.step(9); assert.ok(kinds(said).includes('signature'), operation); assert.equal(still.player.blows.length, 1, `${operation} strikes once`);
    const quick = setup(operation); quick.player.position.copy(quick.body.mesh.position).add(new THREE.Vector3(0, 0, sign.around ? 3 : 8)); let warned = false; quick.step(9, [quick.player], () => { const attack = quick.duels.duels.get(quick.frontId)?.attack; if (attack && quick.director.getAttackState(quick.body)?.progress > .55 && !warned) { warned = true; quick.player.position.x += 9; } }); assert.ok(warned); assert.equal(quick.player.blows.length, 0, `${operation} can be dodged`);
  }
  assert.equal(names.size, 5);
});

test('the guard spreads the same life; broken, the captain is open for a while', () => {
  const { duels, body, step, unit } = setup(); step(2.5); const life = unit.maxHp; assert.equal(duels.guard(body, 100), 100 * CAPTAIN_DUEL.guardShare); let blows = 1; while (!(body.duel.open > 0)) { duels.guard(body, 100); blows++; assert.ok(blows < 20); } assert.ok(blows > 1); assert.equal(duels.guard(body, 100), 100); assert.equal(duels.getHUDState().open, true); assert.equal(unit.maxHp, life);
  assert.ok(kinds(step(.1)).includes('open')); step(CAPTAIN_DUEL.openSeconds); assert.ok(duels.getHUDState().guard > .5); assert.equal(duels.guard({ maxHp: 1 }, 40), 40, 'other soldiers have no guard');
});

test('one reward, once the front is taken after the duel, kept by a save', () => {
  const { duels, simulation, strongholds, step, unit, player, front, frontId, config } = setup(); step(1); const count = simulation.units.size; assert.ok(!kinds(step(.2)).includes('reward'));
  while (strongholds.captainOf(frontId)) simulation.recordDeath({ entityId: strongholds.captainOf(frontId).id, cause: 'combat', killerFaction: config.playerFaction }); assert.ok(!kinds(step(.2)).includes('reward'), 'the front is still theirs'); assert.equal(simulation.deaths.has(unit.id), true);
  player.position.set(front.position[0], 0, front.position[1]); player.hp = 40; simulation.captureBase(frontId, config.playerFaction); assert.equal(kinds(step(.2)).filter(kind => kind === 'reward').length, 1); assert.equal(player.hp, 75); assert.equal(player.stamina, 100); assert.equal(simulation.units.size, count); assert.ok(!kinds(step(1)).includes('reward'));
  const saved = JSON.parse(JSON.stringify(duels.serialize())); duels.rewarded.clear(); assert.ok(duels.restore(saved)); assert.ok(duels.rewarded.has(frontId));
});

test('in co-op an attack never adds itself to the one the other hunter already faces', () => {
  const { step, player, body, director } = setup('AFF-13'), other = { ...player, blows: [], position: player.position.clone(), takeDamage(amount) { this.blows.push(amount); } }, minion = { mesh: { userData: {} } }; player.position.copy(body.mesh.position).add(new THREE.Vector3(0, 0, 3)); other.position.copy(player.position);
  step(9, [player, other], () => { if (!director.slots.has(other)) director.requestAttack(minion, other, { windup: 60 }); }); assert.ok(player.blows.length + other.blows.length <= 2); assert.equal(other.blows.length, 0);
});
