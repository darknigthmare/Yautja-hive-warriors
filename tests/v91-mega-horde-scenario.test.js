import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMegaHordeScenario } from '../js/data/MegaHordeScenario.js';
import { MEGA_HORDE_PRESETS } from '../js/data/MegaHordePresets.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
test('2000 units allocated in real simulation with no player actors',()=>{
 const config=buildMegaHordeScenario(MEGA_HORDE_PRESETS.find(p=>p.id==='clan_vs_hive'));
 const sim=new BattleSimulation(config);
 assert.equal(sim.units.size,2000);
 for(let i=0;i<80;i++)sim.update(.25,{players:[]});
 assert.equal(sim.units.size,2000);
 assert.ok([...sim.units.values()].some(u=>u.hp<u.maxHp));
 sim.assertConservation();
 sim.dispose();
});
test('asymmetric allocation preserves exactly three defenders',()=>{
 const config=buildMegaHordeScenario(MEGA_HORDE_PRESETS.find(p=>p.id==='avp_ancient_pyramid_last_stand'));
 assert.equal(config.groups.filter(g=>g.factionId==='ancient_hunters').flatMap(g=>g.units).length,3);
 assert.equal(config.groups.flatMap(g=>g.units).length,1003);
});
test('oversized scenarios fail explicitly rather than truncating',()=>{
 assert.throws(()=>buildMegaHordeScenario(MEGA_HORDE_PRESETS.find(p=>p.id==='stress_20000')),RangeError);
});
