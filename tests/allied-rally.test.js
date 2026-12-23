import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLIED_RALLY, BattleSimulation, FRONT_ASSAULT } from '../js/battlefield/BattleSimulation.js';

const profiles = [
  { id: 'clan', species: 'yautja', role: 'line', actorType: 'yautja', maxHp: 300, damage: 5, attackInterval: 5 },
  { id: 'hive', species: 'xenomorph', role: 'line', actorType: 'warrior', maxHp: 300, damage: 5, attackInterval: 5 }
];
const squad = (id, factionId, frontId, x, count, state = 'distant') => ({ id, factionId, frontId, position: [x, 0], state,
  units: Array.from({ length: count }, (_, i) => ({ id: `${id}:${i}`, profileId: factionId === 'hive' ? 'hive' : 'clan', officer: i === 0, position: [x + i, 0] })) });
const war = (groups, overrides = {}) => new BattleSimulation({
  id: 'rally', mode: 'original', playerFaction: 'player_clan', playerCount: 1,
  factions: [{ id: 'player_clan', species: 'yautja', allegiance: 'player' }, { id: 'hive', species: 'xenomorph', moraleModel: 'hive' }],
  profiles, relations: [{ a: 'player_clan', b: 'hive', state: 'hostile' }],
  fronts: [{ id: 'home', position: [0, 0], radius: 40, owner: 'player_clan', reinforcementSource: true, criticalFor: ['player_clan'] }, { id: 'far', position: [6000, 0], radius: 40, owner: 'hive', reinforcementSource: true }],
  routes: [{ id: 'road', from: 'home', to: 'far', waypoints: [[0, 0], [6000, 0]], travelSeconds: 1000 }],
  budgets: { active: 32, byFaction: { player_clan: { active: 16 }, hive: { active: 16 } } }, groups, ...overrides });
const run = (simulation, seconds, at = [0, 3000]) => { for (let t = 0; t < seconds * 4; t++) simulation.update(.25, { players: [{ id: 'p', position: at, hp: 100 }] }); };
const alive = (simulation, faction) => [...simulation.units.values()].filter(unit => unit.factionId === faction && unit.hp > 0).length;

test('survivors of a hopeless post fall back on their comrades and nobody is created', () => {
  const simulation = war([squad('a', 'player_clan', 'home', 0, 4), squad('b', 'player_clan', 'far', 6000, 4), squad('h', 'hive', 'far', 6010, 8), squad('i', 'hive', 'far', 6010, 8)], { ai: { minimumGarrisonGroups: 9 } });
  run(simulation, ALLIED_RALLY.seconds + 1);
  const group = simulation.groups.get('b');
  assert.equal(group.order.issuer, ALLIED_RALLY.issuer); assert.equal(group.order.frontId, 'home');
  const survivors = alive(simulation, 'player_clan');
  run(simulation, 215);
  assert.equal(group.frontId, 'home'); assert.equal(group.path.length, 0);
  assert.equal(alive(simulation, 'player_clan'), survivors, 'the march costs nobody and adds nobody');
  assert.equal(simulation.units.size, 24); assert.equal(simulation.assertConservation(), true);
});

test('gathered on quiet ground, the survivors strike back together and leave a garrison', () => {
  const simulation = war([squad('a', 'player_clan', 'home', 0, 4), squad('b', 'player_clan', 'home', 5, 4), squad('c', 'player_clan', 'home', 10, 4), squad('h', 'hive', 'far', 6010, 8)], { ai: { minimumGarrisonGroups: 9 } });
  run(simulation, ALLIED_RALLY.openingSeconds - 1); assert.equal(simulation.groups.get('b').order.type, 'defend');
  run(simulation, ALLIED_RALLY.counterattackSeconds);
  assert.deepEqual(['a', 'b', 'c'].map(id => simulation.groups.get(id).order.type), ['defend', 'attack', 'attack']);
  run(simulation, 210);
  assert.equal(simulation.groups.get('b').frontId, 'far');
  run(simulation, 60);
  assert.ok([...simulation.units.values()].some(unit => unit.factionId === 'hive' && unit.damageTaken > 0), 'the far front fights again');
});

test('an order given by the hunter, or a hunter fighting there, keeps the squad in place', () => {
  const groups = () => [squad('a', 'player_clan', 'home', 0, 4), squad('b', 'player_clan', 'far', 6000, 4), squad('h', 'hive', 'far', 6010, 16)];
  const ordered = war(groups(), { ai: { minimumGarrisonGroups: 9 } }); ordered.issueOrder('b', { type: 'defend', frontId: 'far', issuer: 'player1' });
  run(ordered, 61); assert.equal(ordered.groups.get('b').order.issuer, 'player1');
  const beside = war(groups(), { ai: { minimumGarrisonGroups: 9 }, budgets: { active: 8 } }); run(beside, 61, [6000, 30]);
  assert.equal(beside.groups.get('b').order.frontId, 'far');
});

test('a forced march is only for reserves and survivors, and starts out of the front', () => {
  const pace = issuer => { const simulation = war([squad('a', 'player_clan', 'home', 0, 4)], { ai: { enabled: false } }), group = simulation.groups.get('a');
    simulation.issueOrder('a', { type: 'attack', frontId: 'far', issuer }); run(simulation, 20); const near = group.position[0]; run(simulation, 60); return [near, group.position[0] - near]; };
  const [near, far] = pace('player1'); assert.ok(Math.abs(near - 120) < 3 && Math.abs(far - 360) < 3, 'six units a second');
  const [start, march] = pace(ALLIED_RALLY.issuer); assert.ok(Math.abs(start - 120) < 3); assert.ok(march > 1500);
});

test('away from hunters an unequal front fights by assaults and lulls for both camps, a balanced one goes on, and a save resumes the same war', () => {
  const make = (own = 3) => war([squad('a', 'player_clan', 'home', 0, own), ...[0, 1, 2, 3, 4].map(i => squad('h' + i, 'hive', 'home', 5 + i, 8))], { ai: { enabled: false } });
  const simulation = make(), loss = seconds => { const before = [...simulation.units.values()].reduce((sum, unit) => sum + unit.hp, 0); run(simulation, seconds, [0, 900]); return before - [...simulation.units.values()].reduce((sum, unit) => sum + unit.hp, 0); };
  assert.ok(loss(FRONT_ASSAULT.length) > 0);
  assert.equal(loss(FRONT_ASSAULT.cycle - FRONT_ASSAULT.length - 1), 0);
  const saved = JSON.parse(JSON.stringify(simulation.getState())), copy = BattleSimulation.fromState(simulation.config, saved);
  assert.ok(loss(20) > 0); run(copy, 20, [0, 900]);
  assert.deepEqual([...copy.units.values()].map(unit => unit.hp), [...simulation.units.values()].map(unit => unit.hp));
  const total = war => [...war.units.values()].reduce((sum, unit) => sum + unit.hp, 0);
  for (const [other, at] of [[make(16), [0, 900]], [make(), [0, 90]]]) { run(other, 30, at); const before = total(other); run(other, 20, at); assert.ok(total(other) < before); }
});
