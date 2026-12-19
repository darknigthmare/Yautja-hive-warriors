import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_PLAYABLE_FACTION, FACTION_EXPANSIONS } from '../js/data/FactionExpansionCatalog.js';
test('four expansion manifests preserve base faction and do not claim playable status',()=>{
 assert.equal(BASE_PLAYABLE_FACTION,'yautja');
 assert.equal(FACTION_EXPANSIONS.length,4);
 assert.equal(new Set(FACTION_EXPANSIONS.map(d=>d.id)).size,4);
 assert.deepEqual(FACTION_EXPANSIONS[3].factions,['yautja','uscm','xenomorph','engineer']);
 assert.ok(FACTION_EXPANSIONS.every(d=>d.status==='planned'&&!d.playableVerified));
});
