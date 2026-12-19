import test from 'node:test';
import assert from 'node:assert/strict';
import { epicBenchmarkProfile } from '../js/data/MegaHordeEpicProfiles.js';
test('heroic probe never alters ordinary forces',()=>{
 const force={id:'ancient_hunters',species:'yautja',count:3};
 assert.equal(epicBenchmarkProfile('avp_ancient_pyramid_siege',force).maxHp,2400);
 assert.deepEqual(epicBenchmarkProfile('clan_vs_hive',force),{});
 assert.deepEqual(epicBenchmarkProfile('avp_ancient_pyramid_siege',{...force,count:4}),{});
 assert.deepEqual(epicBenchmarkProfile('avp_ancient_pyramid_siege',{id:'hive',species:'xenomorph',count:3000}),{});
});
