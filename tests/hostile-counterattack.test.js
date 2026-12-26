import test from 'node:test';
import assert from 'node:assert/strict';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { COUNTERATTACK } from '../js/battlefield/HostileCounterattack.js';

const profiles = ['yautja', 'human'].map(species => ({ id: species, species, role: 'line', actorType: species === 'human' ? 'marine' : 'yautja', maxHp: 300, damage: 5, attackInterval: 5 }));
const squad = (id, factionId, frontId, x, count, state = 'distant') => ({ id, factionId, frontId, position: [x, 0], state,
  units: Array.from({ length: count }, (_, i) => ({ id: `${id}:${i}`, profileId: factionId === 'army' ? 'human' : 'yautja', officer: i === 0, position: [x + i, 0] })) });
/** The hunters' side holds `home`; `base` was the army's and is taken at once; the army stands at `camp`. */
const war = (groups, { ai = {}, ...overrides } = {}) => new BattleSimulation({
  id: 'counter', mode: 'original', playerFaction: 'player_clan', playerCount: 1,
  factions: [{ id: 'player_clan', species: 'yautja', allegiance: 'player' }, { id: 'army', species: 'human' }],
  profiles, relations: [{ a: 'player_clan', b: 'army', state: 'hostile' }],
  fronts: [{ id: 'home', position: [0, 0], radius: 40, owner: 'player_clan', criticalFor: ['player_clan'] }, { id: 'base', position: [600, 0], radius: 40, owner: 'army' }, { id: 'camp', position: [1800, 0], radius: 40, owner: 'army', reinforcementSource: true }],
  routes: [{ id: 'a', from: 'home', to: 'base', waypoints: [[0, 0], [600, 0]], travelSeconds: 100 }, { id: 'b', from: 'base', to: 'camp', waypoints: [[600, 0], [1800, 0]], travelSeconds: 200 }],
  budgets: { active: 32, byFaction: { player_clan: { active: 16 }, army: { active: 16 } } }, ai: { interval: 20, minimumGarrisonGroups: 1, assaultMinRatio: 1, ...ai }, groups, ...overrides });
const run = (simulation, seconds, at = [0, 5000]) => { for (let t = 0; t < seconds * 4; t++) simulation.update(.25, { players: [{ id: 'p', position: at, hp: 100 }] }); };
const events = (simulation, type) => simulation.events.filter(event => event.type === type);
// Officers never move by themselves here: only the announced assault does.
const quiet = simulation => { simulation._strategicOrders = () => {}; simulation._alliedRally = () => {}; return simulation; };
const three = () => [squad('x', 'army', 'camp', 1800, 6), squad('y', 'army', 'camp', 1805, 6), squad('z', 'army', 'camp', 1810, 6)];
const taken = (groups, options) => { const simulation = quiet(war(groups, options)); simulation.captureBase('base', 'player_clan'); return simulation; };

test('a base that was taken is attacked after a delay, announced ahead, by squads that already exist, and is really lost', () => {
  const simulation = taken([squad('a', 'player_clan', 'home', 0, 4), ...three()]);
  run(simulation, COUNTERATTACK.hold * 20 - 5); assert.equal(events(simulation, 'counterattack_announced').length, 0);
  run(simulation, 10); const [said] = events(simulation, 'counterattack_announced'); assert.equal(said.frontId, 'base'); assert.equal(said.priority, 3);
  assert.equal('count' in said, false, 'numbers are never given away'); assert.ok(simulation.getHUDState().alerts.some(alert => alert.type === 'counterattack_announced'));
  assert.equal([...simulation.groups.values()].filter(group => group.order.issuer === COUNTERATTACK.issuer).length, 2); assert.equal(simulation.fronts.get('camp').owner, 'army');
  assert.equal([...simulation.groups.values()].filter(group => group.factionId === 'army' && !group.path.length).length, 1, 'a garrison stays');
  assert.equal(events(simulation, 'counterattack_near').length, 0);
  let lead = 0; while (!events(simulation, 'counterattack_near').length && lead < 400) { run(simulation, 1); lead++; } assert.ok(lead > 30, `warned ${lead} s before they are in sight`);
  run(simulation, 120); assert.equal(simulation.fronts.get('base').owner, 'army'); assert.equal(events(simulation, 'counterattack_lost').length, 1);
  assert.equal(simulation.counterattack.active, null); assert.equal(simulation.units.size, 22); assert.equal(simulation.assertConservation(), true);
});

test('beaten off, it is reported once and the enemy needs time before the next one', () => {
  const simulation = taken([squad('a', 'player_clan', 'base', 600, 4), ...three()]);
  run(simulation, 125); const { groupIds } = simulation.counterattack.active; run(simulation, 60);
  for (const id of groupIds) for (const unitId of simulation.groups.get(id).units) simulation.recordDeath({ entityId: unitId, killerFaction: 'player_clan' });
  run(simulation, 1); assert.equal(events(simulation, 'counterattack_repelled').length, 1); assert.equal(simulation.fronts.get('base').owner, 'player_clan');
  run(simulation, COUNTERATTACK.rest * 20 - 25); assert.equal(events(simulation, 'counterattack_repelled').length, 1); assert.equal(events(simulation, 'counterattack_announced').length, 1);
  assert.equal(simulation.units.size, 22); assert.equal(simulation.assertConservation(), true);
});

test('with nobody to spare the finite reserve comes through its source, never a new soldier; without it nobody comes', () => {
  const simulation = taken([squad('a', 'player_clan', 'home', 0, 4), squad('x', 'army', 'camp', 1800, 6), squad('r', 'army', 'camp', 1800, 4, 'reserve')]);
  simulation.nextReinforcement.set('army', 1e6); run(simulation, 125); assert.deepEqual(simulation.counterattack.active.groupIds, ['r']); run(simulation, 260);
  assert.equal(simulation.fronts.get('base').owner, 'army'); assert.equal(simulation.units.size, 14); assert.equal(simulation.assertConservation(), true);
  const spent = taken([squad('a', 'player_clan', 'home', 0, 4), squad('x', 'army', 'camp', 1800, 6)]); run(spent, 400);
  assert.equal(events(spent, 'counterattack_announced').length, 0); assert.equal(spent.fronts.get('base').owner, 'player_clan');
});

test('difficulty changes the delay, the garrison and the odds accepted, nothing about the soldiers', () => {
  const first = ai => { const simulation = taken([squad('a', 'player_clan', 'base', 600, 8), ...three()], { ai }); let t = 0; while (!simulation.counterattack.active && t < 500) { run(simulation, 5); t += 5; } return [t, simulation.counterattack.active?.groupIds.length ?? 0, [...simulation.units.values()].map(unit => unit.maxHp).join()]; };
  const careful = first({ interval: 30, minimumGarrisonGroups: 2, assaultMinRatio: 1.4 }), standard = first({}), bold = first({ interval: 10, assaultMinRatio: .6 });
  assert.equal(careful[1], 0, 'six against eight is refused'); assert.ok(bold[0] < standard[0]); assert.equal(standard[1], 2); assert.equal(bold[2], careful[2]);
  assert.equal(first({ enabled: false })[1], 0);
});

test('a save resumes the same assault, an older save loads, a forged one is refused', () => {
  const simulation = taken([squad('a', 'player_clan', 'home', 0, 4), ...three()]); run(simulation, 140);
  const saved = JSON.parse(JSON.stringify(simulation.saveState())), copy = quiet(BattleSimulation.fromState(simulation.config, saved)); assert.deepEqual(copy.counterattack, simulation.counterattack);
  run(simulation, 250); run(copy, 250); assert.equal(copy.fronts.get('base').owner, 'army');
  assert.deepEqual([...copy.units.values()].map(({ hp, position }) => [hp, position]), [...simulation.units.values()].map(({ hp, position }) => [hp, position]));
  const old = structuredClone(saved); delete old.counterattack; for (const front of old.fronts) delete front.takenAt; assert.equal(BattleSimulation.fromState(simulation.config, old).counterattack.active, null);
  const forged = structuredClone(saved); forged.counterattack.active.groupIds = ['a']; assert.throws(() => BattleSimulation.fromState(simulation.config, forged), /counter-attack/);
});

test('far from every hunter the assault is the same wherever they stand (REC-001)', () => {
  const at = place => { const simulation = taken([squad('a', 'player_clan', 'base', 600, 4), ...three()]); run(simulation, 420, place); return JSON.stringify([[...simulation.units.values()].map(({ id, hp }) => [id, hp]), simulation.counterattack, simulation.fronts.get('base').owner]); };
  assert.equal(at([0, 5000]), at([-9000, -9000]));
});
