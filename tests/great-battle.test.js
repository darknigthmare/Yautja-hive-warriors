import test from 'node:test';
import assert from 'node:assert/strict';
import { getBattleOperationConfig } from '../js/data/BattleCatalog.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { OperationObjectives } from '../js/battlefield/OperationObjectives.js';
import { operationAlertState } from '../js/ui/OperationPanel.js';

const ID = 'ADP-02', { config } = createOperationScene({ operationId: ID });
const make = (saved = null) => {
  const events = [], sim = saved ? BattleSimulation.fromState(config, saved.sim) : new BattleSimulation(config);
  const objectives = new OperationObjectives(config, sim, { onEvent: event => events.push(event) }); if (saved) objectives.restore(saved.objectives);
  return { sim, objectives, events, acts: () => events.filter(event => event.type === 'act_started').map(event => event.act), task: id => objectives.getHUDState().tasks.find(task => task.id === id) };
};
const run = (battle, seconds, players = [], until = () => false) => { for (let t = 0; t < seconds && !battle.sim.result && !until(); t += .25) { battle.sim.update(.25, { players }); battle.objectives.update(.25, players); } };
/** Clears every hostile body standing on or marching to a front: the player's work, without the player. */
const clear = (battle, frontId) => { for (const group of battle.sim.groups.values()) if (group.factionId !== config.playerFaction && (group.frontId === frontId || group.order?.frontId === frontId) && group.state !== 'reserve')
  for (const id of group.units) if (battle.sim.units.get(id).hp > 0 && battle.sim.units.get(id).state !== 'reserve') battle.sim.recordDeath({ entityId: id, killerFaction: config.playerFaction, cause: 'test' }); };
const doTask = (battle, id) => { const task = battle.task(id), hero = { id: 'p1', hp: 1000, position: task.position }; assert.equal(battle.objectives.interact(hero).accepted, true, id); run(battle, 6, [hero], () => battle.task(id).status === 'done'); assert.equal(battle.task(id).status, 'done', id); };
const toTurningPoint = battle => { clear(battle, 'front_d'); run(battle, 60, [], () => battle.task('sanctuary').status === 'done'); doTask(battle, 'marine_route'); doTask(battle, 'hive_route'); };

test('the great battle uses the exact AFF-27 forces and budgets, under its own identities', () => {
  const own = getBattleOperationConfig(ID), base = getBattleOperationConfig('AFF-27'), shape = value => value.groups.map(group => [group.factionId, group.frontId, group.state, group.units.map(unit => unit.profileId)]);
  assert.deepEqual(shape(own), shape(base)); assert.deepEqual(own.budgets, base.budgets); assert.ok(own.groups.every(group => group.id.startsWith('ADP-02:')));
  assert.equal(base.operationObjectives.acts, undefined, 'older saves of AFF-27 keep their objective digest');
});

test('acts follow each other: siege, both armies cut, turning point, then the Queen', () => {
  const battle = make(), before = battle.sim.units.size; run(battle, 1); assert.deepEqual(battle.acts(), [1]);
  assert.equal(battle.task('marine_route').available, false); toTurningPoint(battle); run(battle, .5); assert.deepEqual(battle.acts(), [1, 2, 3]);
  const hud = battle.objectives.getHUDState(); assert.equal(hud.act.title, 'Le retournement'); assert.equal(hud.reactions.length, 6); assert.ok(hud.reactions.every(reaction => reaction.status === 'announced' && reaction.remaining > 15));
  assert.match(battle.task('turning_point').prompt, /6 colonne/); assert.match(operationAlertState(battle.sim.getHUDState(), hud).text, /marche sur le sanctuaire/);
  run(battle, 80); const sent = battle.objectives.serialize().reactions.filter(reaction => reaction.status === 'deployed').map(reaction => reaction.groupId);
  assert.ok(sent.length >= 4, `only ${sent.length} columns left`); assert.equal(new Set(sent).size, sent.length, 'each column is a different group');
  assert.ok(sent.every(id => !config.groups.find(group => group.id === id).units.some(unit => unit.uniqueId)), 'the Queen stays in her rifts');
  assert.equal(battle.task('turning_point').status, 'pending', 'an empty sanctuary does not end the turning point before the columns do');
  for (let i = 0; i < 40 && battle.task('turning_point').status !== 'done'; i++) { clear(battle, 'front_d'); run(battle, 10); }
  assert.equal(battle.task('turning_point').status, 'done'); assert.deepEqual(battle.acts(), [1, 2, 3, 4]); assert.equal(battle.objectives.getResult(), null);
  const queen = [...battle.sim.units.values()].find(unit => unit.uniqueId === 'BOS-39'); battle.sim.recordDeath({ entityId: queen.id, killerFaction: config.playerFaction, cause: 'test' }); run(battle, 1);
  assert.equal(battle.objectives.getResult().outcome, 'victory'); assert.equal(battle.sim.units.size, before); assert.equal(battle.sim.assertConservation(), true);
  battle.objectives.dispose(); battle.sim.dispose();
});

test('a save made during the turning point resumes the same act and the same columns, without announcing it again', () => {
  const battle = make(); toTurningPoint(battle); run(battle, 35);
  const saved = JSON.parse(JSON.stringify({ sim: battle.sim.saveState(), objectives: battle.objectives.serialize() })), resumed = make(saved);
  assert.deepEqual(resumed.objectives.serialize().reactions, battle.objectives.serialize().reactions); run(resumed, 5); assert.deepEqual(resumed.acts(), []); assert.equal(resumed.objectives.getHUDState().act.index, 3);
  for (const item of [battle, resumed]) { item.objectives.dispose(); item.sim.dispose(); }
});
