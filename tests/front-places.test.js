import test from 'node:test';
import assert from 'node:assert/strict';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { FRONT_PLACES, FrontPlaces } from '../js/battlefield/FrontPlaces.js';

const setup = (operationId, kinds) => {
  const { config } = createOperationScene({ operationId }), simulation = new BattleSimulation(config);
  const scenery = { fronts: kinds.map((kind, index) => ({ index, place: { kind, label: kind, x: config.fronts[index].position[0], z: config.fronts[index].position[1], reach: 10 } })) };
  return { config, simulation, scenery, places: new FrontPlaces({ simulation, scenery }) };
};
const hunter = (place, hp = 40) => ({ hp, maxHp: 100, position: { x: place.x, y: 0, z: place.z } });
const hold = (places, players, seconds) => { const out = []; for (let i = 0; i < seconds * 10 + 1; i++) out.push(...places.update(.1, players)); return out; };

test('care closes wounds a finite number of times, only on a held front and only undisturbed', () => {
  const { simulation, config, places } = setup('AFF-10', ['clinic', 'antenna', 'convoy', 'tents']), [clinic] = places.places, tents = places.places.find(place => place.kind === 'tents');
  const player = hunter(clinic); assert.equal(simulation.fronts.get(clinic.frontId).owner, config.playerFaction);
  hold(places, [player], 2); player.hp -= 5; hold(places, [player], 2); assert.equal(player.hp, 35, 'a blow starts the wait again');
  assert.equal(hold(places, [player], 3).length, 1); assert.equal(player.hp, 75); assert.equal(clinic.uses, FRONT_PLACES.care.uses - 1);
  assert.equal(hold(places, [player], 10).length, 0, 'it rests between two uses'); simulation.time = clinic.readyAt; assert.equal(hold(places, [player], 4).length, 1); assert.equal(player.hp, 100);
  const lost = hunter(tents); assert.equal(hold(places, [lost], 5).length, 0); assert.equal(lost.hp, 40); assert.match(places.prompt(lost), /tenir d’abord/);
});

test('both hunters are served together, and one does not finish the wait of the other', () => {
  const { places } = setup('AFF-10', ['clinic']), [clinic] = places.places, one = hunter(clinic), two = hunter(clinic);
  assert.equal(hold(places, [one, two], 3).length, 1); assert.deepEqual([one.hp, two.hp], [80, 80]); assert.equal(clinic.uses, 2);
});

test('the relay reveals existing groups of one front and never says how many', () => {
  const { simulation, places } = setup('AFF-10', ['antenna']), [relay] = places.places, before = [simulation.units.size, simulation.groups.size];
  const [{ text }] = hold(places, [hunter(relay)], 4); assert.match(text, /front \d révélé/); assert.doesNotMatch(text, /ennemi|unité|groupe/);
  const shown = [...simulation.groups.values()].filter(group => group.revealedUntil > simulation.time); assert.ok(shown.length); assert.equal(new Set(shown.map(group => group.frontId)).size, 1);
  assert.deepEqual([simulation.units.size, simulation.groups.size], before);
});

test('a sealed hive mouth stops the reserves it fed, kills nobody, and stays sealed after a save', () => {
  const { config, simulation, scenery, places } = setup('AFF-14', ['gate', 'antenna', 'hiveMouth']), mouth = places.places.find(place => place.effect === 'seal'), front = simulation.fronts.get(mouth.frontId);
  const alive = () => [...simulation.units.values()].filter(unit => unit.hp > 0).length, count = alive(); assert.ok(front.sourceHP > 0 && front.owner === 'hive' || front.owner);
  assert.ok(places.markers().some(marker => marker.glyph === '!')); assert.equal(hold(places, [hunter(mouth, 100)], 6).length, 1); assert.equal(front.sourceHP, 0); assert.equal(alive(), count);
  assert.ok(!simulation._sourcesFor(front.owner).some(source => source.id === front.id)); assert.ok(!places.markers().some(marker => marker.glyph === '!')); assert.equal(places.prompt(hunter(mouth)), null);
  const again = BattleSimulation.fromState(config, structuredClone(simulation.saveState())), restored = new FrontPlaces({ simulation: again, scenery }); places.places[0].uses = 1;
  assert.equal(restored.restore(structuredClone(places.serialize())), true); assert.equal(restored.places[0].uses, 1); assert.equal(again.fronts.get(front.id).sourceHP, 0); assert.equal(restored.markers().some(marker => marker.glyph === '!'), false);
  assert.equal(restored.restore({ version: 9 }), false); restored.restore({ version: 1, places: [{ id: restored.places[0].id, uses: 99, readyAt: 0 }] }); assert.equal(restored.places[0].uses, 1, 'an invented stock is refused');
});

test('a depot tops up energy and finite equipment, never above what the hunter landed with', () => {
  const { places } = setup('AFF-10', ['containers']), [depot] = places.places, player = { ...hunter(depot), medicompCharges: 3, feralBoltAmmo: 12, bearTrapCharges: 0, plasmaEnergy: 10, maxPlasmaEnergy: 100 };
  places.update(.1, [player]); Object.assign(player, { medicompCharges: 0, feralBoltAmmo: 10 });
  assert.equal(hold(places, [player], 3).length, 1); assert.deepEqual([player.medicompCharges, player.feralBoltAmmo, player.bearTrapCharges, player.plasmaEnergy], [1, 12, 0, 100]); assert.equal(depot.uses, FRONT_PLACES.supply.uses - 1);
  const saved = JSON.parse(JSON.stringify(places.serialize())); assert.equal(saved.stocks[0].medicompCharges, 3);
});

test('a train brings an allied group that already exists, by the road and not by magic', () => {
  let checked = 0;
  for (const operationId of ['AFF-10', 'AFF-14', 'AFF-03', 'AFF-19']) {
    const { simulation, config } = setup(operationId, []), index = config.fronts.findIndex(front => simulation.fronts.get(front.id).owner && simulation.relationship(simulation.fronts.get(front.id).owner, config.playerFaction) === 'allied' && simulation.transitCandidate(front.id)); if (index < 0) continue;
    checked++; const places = new FrontPlaces({ simulation, scenery: { fronts: [{ index, place: { kind: 'train', label: 'train', x: config.fronts[index].position[0], z: config.fronts[index].position[1], reach: 10 } }] } }), [train] = places.places;
    const group = simulation.transitCandidate(train.frontId), units = simulation.units.size, from = [...group.position]; simulation.fronts.get(train.frontId).contested = false;
    assert.match(hold(places, [hunter(train)], 4)[0].text, /embarque/); assert.equal(group.order.frontId, train.frontId); assert.deepEqual(group.position, from, 'it leaves from where it stood'); assert.equal(simulation.units.size, units);
    const last = [...group.position]; let step = 0; for (let i = 0; i < 40; i++) { simulation._moveGroups(1); step = Math.max(step, Math.hypot(group.position[0] - last[0], group.position[1] - last[1])); last[0] = group.position[0]; last[1] = group.position[1]; } assert.ok(step > 0 && step < 130, `moved ${step} in a second`);
  }
  assert.ok(checked > 0);
});
