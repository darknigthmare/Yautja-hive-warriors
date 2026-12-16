import test from 'node:test';
import assert from 'node:assert/strict';
import { BattleActorBridge } from '../js/battlefield/BattleActorBridge.js';

test('presentation failure rolls back an allocated actor', () => {
  const removed = [];
  const actor = { battleUnitId: 'u1', mesh: {} };
  Object.defineProperty(actor, 'profileName', { set() { throw new Error('injected presentation failure'); } });
  const manager = { spawnBattleUnit: () => actor, despawnBattleUnit: id => removed.push(id) };
  const game = { allies: manager };
  const bridge = new BattleActorBridge(game);
  bridge.simulation = { config: { id: 'test', playerFaction: 'player' }, relationship: () => 'hostile' };
  const group = { id: 'g1', factionId: 'enemy', species: 'yautja', units: ['u1'] };
  assert.equal(bridge.spawnGroup(group, [{ id: 'u1', species: 'yautja', actorType: 'clan_hunter' }]), false);
  assert.deepEqual(removed, ['u1']);
  assert.equal(bridge.actors.size, 0);
  assert.equal(bridge.lastError, 'injected presentation failure');
});
