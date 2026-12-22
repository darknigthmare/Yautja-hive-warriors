import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SkirmishCrowd } from '../js/battlefield/SkirmishCrowd.js';
import { SQUAD_BREAK_POLICY, actorBreak, squadBreak } from '../js/battlefield/SquadBreak.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleCrowdProjection } from '../js/graphics/BattleCrowdProjection.js';
import { REINFORCEMENT_ENTRY_POLICY, ReinforcementEntries, hasColonialMarines } from '../js/graphics/ReinforcementEntries.js';
import { crowdSilhouetteOf } from '../js/graphics/CrowdSilhouettes.js';
import { selectBattleTarget } from '../js/engine/BattleActorSupport.js';

const DT = 1 / 30, field = { getElevationAt: () => 0, navigation: { canStand: () => true }, hasLineOfSight: () => true };
function battle(operationId, sky = {}) {
  const environment = { ...field, ...sky };
  const config = createOperationScene({ operationId }).config, scene = new THREE.Scene(); let entries = null;
  const simulation = new BattleSimulation(config, { announce: event => entries?.onEvent(event) });
  const [x, z] = [...simulation.fronts.values()][0].position;
  const hunter = { hp: 1000, position: new THREE.Vector3(x, 0, z), hits: 0, takeDamage() { this.hits++; } };
  entries = new ReinforcementEntries(scene, environment, simulation, { players: () => [hunter] });
  const crowd = new SkirmishCrowd(scene, field, simulation, { arrivals: entries });
  const run = seconds => { for (let t = 0; t < seconds; t += DT) { simulation.update(DT, { players: [{ id: 'player1', position: [hunter.position.x, hunter.position.z], hp: 1000 }] }); entries.update(DT); crowd.update(DT, [hunter]); } };
  return { config, simulation, scene, entries, crowd, hunter, run, dispose() { crowd.dispose(); entries.dispose(); simulation.dispose(); } };
}
/** A hostile squad with its officer and several soldiers in the light tier. */
function ledSquad(f) {
  const squads = new Map();
  for (const fighter of f.crowd.hostiles()) squads.set(fighter.battleGroupId, [...squads.get(fighter.battleGroupId) ?? [], fighter]);
  const members = [...squads.values()].filter(list => list.length > 3 && list.some(item => item.isOfficer)).sort((a, b) => a[0].mesh.position.distanceTo(f.hunter.position) - b[0].mesh.position.distanceTo(f.hunter.position))[0];
  assert.ok(members, 'a led squad stands near the hunter');
  return { officer: members.find(item => item.isOfficer), soldiers: members.filter(item => !item.isOfficer), group: f.simulation.groups.get(members[0].battleGroupId) };
}

test('a human squad runs from the hunter when its officer falls, then comes back with the same soldiers', () => {
  const f = battle('AFF-08');
  try {
    f.run(4);
    const { officer, soldiers, group } = ledSquad(f), total = f.simulation.units.size, morale = group.morale;
    f.hunter.position.copy(officer.mesh.position).x += 3;
    const gap = () => soldiers.reduce((sum, item) => sum + item.mesh.position.distanceTo(f.hunter.position), 0) / soldiers.length, before = gap();
    f.crowd.applyDamage(officer, 1e5, { killerFaction: f.config.playerFaction });
    assert.equal(squadBreak(f.simulation, group), 'rout'); assert.equal(group.morale, morale - 25);
    f.run(3);
    assert.ok(gap() > before + 6, `the squad flees: ${before.toFixed(1)} m then ${gap().toFixed(1)} m`);
    assert.ok(soldiers.every(item => item.target === null), 'nobody strikes while running');
    f.run(SQUAD_BREAK_POLICY.human + SQUAD_BREAK_POLICY.humanLowMorale);
    assert.equal(squadBreak(f.simulation, group), null, 'the rout ends');
    assert.equal(f.simulation.units.size, total); assert.equal(f.simulation.assertConservation(), true);
  } finally { f.dispose(); }
});

test('a hive never flees, a machine never reacts, a clan re-forms, and a resumed battle keeps the reaction', () => {
  for (const [operation, faction, expected] of [['AFF-14', 'hive', 'confusion'], ['AFF-05', 'rival_clan', 'fallback'], ['AFF-16', 'human_force', null], ['AFF-06', 'human_force', 'rout']]) {
    const config = createOperationScene({ operationId: operation }).config, simulation = new BattleSimulation(config);
    const group = [...simulation.groups.values()].find(item => item.factionId === faction && item.officerId && !simulation.units.get(item.officerId).uniqueId);
    assert.equal(squadBreak(simulation, group), null);
    simulation.recordDeath({ entityId: group.officerId, killerFaction: config.playerFaction, cause: 'melee' });
    assert.equal(squadBreak(simulation, group), expected, operation);
    const resumed = BattleSimulation.fromState(config, JSON.parse(JSON.stringify(simulation.saveState())));
    assert.equal(squadBreak(resumed, resumed.groups.get(group.id)), expected, 'read from the saved ledger');
    simulation.dispose(); resumed.dispose();
  }
});

test('detailed soldiers follow the same rule, named individuals never do', () => {
  const config = createOperationScene({ operationId: 'AFF-06' }).config, simulation = new BattleSimulation(config);
  try {
    const group = [...simulation.groups.values()].find(item => item.factionId === 'human_force' && item.units.length > 2), id = group.units.find(item => item !== group.officerId);
    const actor = { battleUnitId: id, battleGroupId: group.id, factionId: group.factionId, species: 'human', hp: 100, mesh: new THREE.Object3D() }, manager = { battleSimulation: simulation };
    simulation.recordDeath({ entityId: group.officerId, killerFaction: config.playerFaction });
    assert.equal(actorBreak(manager, actor), 'rout'); assert.equal(selectBattleTarget(manager, actor, [{ hp: 10, position: new THREE.Vector3(2, 0, 0) }]), null);
    assert.equal(actorBreak(manager, { ...actor, uniqueId: 'someone' }), null);
  } finally { simulation.dispose(); }
});

test('a wave comes out of its entry one soldier after the other, on the same clock and with the same identities', () => {
  for (const [operation, faction, sky, style] of [['AFF-14', 'hive', undefined, 'burrow'], ['AFF-08', 'human_force', undefined, 'hatch'],
    ['AFF-08', 'human_force', { traceSegment: () => null }, 'aircraft'], ['AFF-08', 'human_force', { traceSegment: () => ({ distance: 9 }) }, 'hatch']]) {
    const f = battle(operation, sky);
    try {
      f.run(.2);
      const group = [...f.simulation.groups.values()].find(item => item.factionId === faction && item.state === 'reserve'), total = f.simulation.units.size;
      f.hunter.position.set(group.position[0] + 14, 0, group.position[1]);
      const answer = f.simulation.requestReinforcements(faction, group.reserveOriginId, group.id); assert.equal(answer.accepted, true);
      assert.ok(f.entries.getStats().entries.includes(style), `${operation}: ${f.entries.getStats().entries}`);
      f.run(3.1);
      const poses = group.units.map(id => f.entries.pose(id));
      assert.ok(poses.some(pose => pose?.hidden) && poses.some(pose => pose && !pose.hidden), 'staggered');
      f.run(.4);
      const inside = f.crowd.fighters.get(group.units.at(-1));
      assert.ok(inside, 'its body exists but waits'); assert.equal(inside.target, null);
      f.run(3);
      assert.ok(group.units.every(id => f.entries.pose(id) === null), 'everyone is out');
      assert.equal(f.simulation.units.size, total); assert.equal(f.simulation.assertConservation(), true);
    } finally { f.dispose(); assert.equal(f.scene.children.length, 0); }
  }
  assert.ok(REINFORCEMENT_ENTRY_POLICY.maxEntries <= 8);
  // The Cheyenne belongs to the Colonial Marines; present-day, private and corporate troops use the lifts.
  for (const [operationId, expected] of [['AFF-08', true], ['AFF-27', true], ['AFF-06', false], ['AFF-07', false], ['AFF-10', false], ['AFF-16', false]])
    assert.equal(hasColonialMarines(createOperationScene({ operationId }).config), expected, operationId);
});

test('the crowd wears the equipment of its role and only near enemy officers are marked', () => {
  const f = battle('AFF-08'), view = new BattleCrowdProjection(f.scene, field, f.simulation, { skirmish: f.crowd, arrivals: f.entries });
  try {
    const kinds = new Set(view.kinds.values());
    for (const kind of ['gear:commander:colonial', 'gear:breacher:colonial', 'gear:radio:colonial', 'smartgunner', 'yautja_officer', 'marine']) assert.ok(kinds.has(kind), kind);
    assert.equal(crowdSilhouetteOf({ species: 'xenomorph', actorType: 'warrior', officer: true, profileId: 'x' }), 'xeno_officer');
    f.run(4); view.update(DT, [f.hunter]);
    const near = [...f.crowd.hostiles()].filter(item => item.isOfficer && item.view.distanceTo(f.hunter.position) < 30);
    assert.ok(near.length > 0); assert.equal(view.getStats().officerMarks, Math.min(10, near.length));
    assert.ok(view.getStats().drawCallsAtMost < 48);
  } finally { view.dispose(); f.dispose(); }
});
