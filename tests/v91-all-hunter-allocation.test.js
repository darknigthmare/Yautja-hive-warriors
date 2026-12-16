import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { buildMegaHordeScenario } from '../js/data/MegaHordeScenario.js';
const force=id=>({id:'hero',species:'yautja',count:1,hunterId:id});
const hive={id:'hive',species:'xenomorph',count:100};
const scenario=forces=>buildMegaHordeScenario({id:'hero_allocation_probe',forces});
test('all playable hunters allocate with their existing stats and exact identity',()=>{
 for(const h of PLAYABLE_HUNTERS_DATA){
 const c=scenario([force(h.id),hive]);
 const p=c.profiles.find(p=>p.id==='bench_hero');
 assert.equal(p.maxHp,h.stats.maxHp,h.id);
 assert.equal(p.damage,h.stats.meleeDamage,h.id);
 assert.equal(c.groups[0].units[0].uniqueId,h.id);
 assert.equal(c.budgets.byFaction.hero.total,1);
 }
});
test('reject unknown or duplicate named heroes and cloned hero forces',()=>{
 const id=PLAYABLE_HUNTERS_DATA[0].id;
 assert.throws(()=>scenario([force('unknown'),hive]));
 assert.throws(()=>scenario([force(id),{...force(id),id:'other'},hive]));
 assert.throws(()=>scenario([{...force(id),count:2},hive]));
});
