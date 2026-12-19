import test from 'node:test';
import assert from 'node:assert/strict';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { buildMegaHordeScenario } from '../js/data/MegaHordeScenario.js';
import { MEGA_HORDE_PRESETS } from '../js/data/MegaHordePresets.js';
test('AVP trio retains unique identities, real health and allied relations',()=>{
 const config=buildMegaHordeScenario(MEGA_HORDE_PRESETS.find(p=>p.id==='avp_2004_trio_benchmark'));
 const sim=new BattleSimulation(config);
 try{
 assert.equal(sim.units.size,1003);
 for(const [id,hp] of [['scar',1080],['celtic',1280],['chopper',1060]]){
 const u=sim.units.get(id+'_u0');
 assert.equal(u.maxHp,hp);
 assert.equal(u.uniqueId,id+'_predator');
 assert.equal(sim.areHostile(id,'hive'),true);
 }
 assert.equal(sim.areHostile('scar','celtic'),false);
 assert.equal(sim.areHostile('scar','chopper'),false);
 assert.equal(sim.areHostile('celtic','chopper'),false);
 for(let i=0;i<40;i++)sim.update(.25,{players:[]});
 sim.assertConservation();
 }finally{sim.dispose();}
});
