import test from 'node:test';
import assert from 'node:assert/strict';
import { extinctionYautjaRole } from '../js/data/ExtinctionYautjaRoles.js';
test('eight source slots preserve distinct catalogue identities',()=>{
 const expected=['YAU-030','YAU-029','YAU-031','YAU-032','YAU-033','YAU-034','YAU-035','YAU-036'];
 const actual=['Y-CHASSE','Y-APPUI'].flatMap(preset=>Array.from({length:4},(_,i)=>{
 const unit={species:'yautja',actorType:'clan_hunter',profileId:'source_clan_GRP-61_'+preset+'_'+i};
 const before=JSON.stringify(unit), role=extinctionYautjaRole(unit);
 assert.equal(JSON.stringify(unit),before);
 assert.equal(role.abilitiesImplemented,false);
 assert.equal(role.visualFidelity1to1Verified,false);
 return role.catalogueId;
 }));
 assert.deepEqual(actual,expected);
});
test('reject unrelated profiles and unique commanders',()=>{
 const unit={species:'yautja',actorType:'clan_hunter',profileId:'source_clan_GRP-61_Y-CHASSE_0'};
 for(const patch of [{uniqueId:'boss'},{species:'human'},{actorType:'bad_blood'},{profileId:'original_yautja_soldier'},{profileId:'source_clan_GRP-61_Y-CHASSE_4'}]) assert.equal(extinctionYautjaRole({...unit,...patch}),null);
});
