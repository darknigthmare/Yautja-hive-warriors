import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { buildMegaHordeScenario } from '../js/data/MegaHordeScenario.js';
import { MEGA_HORDE_PRESETS } from '../js/data/MegaHordePresets.js';
for(const id of ['clan_vs_hive','prime_spectator_5800','clan_hive_stress_10000','stress_20000']){
 const config=buildMegaHordeScenario(MEGA_HORDE_PRESETS.find(p=>p.id===id),{experimentalLargeAllocation:true,groupSize:32});
 const sim=new BattleSimulation(config);let restored;
 try{
 for(let i=0;i<40;i++)sim.update(.25,{players:[]});
 const t=performance.now(),saved=JSON.stringify(sim.saveState()),saveMs=performance.now()-t;
 const report={id,units:sim.units.size,bytes:Buffer.byteLength(saved),characters:saved.length,saveMs,deaths:sim.deaths.size};
 try{
 const start=performance.now();restored=BattleSimulation.fromState(config,JSON.parse(saved));report.restoreMs=performance.now()-start;
 restored.assertConservation();
 assert.equal(restored.units.size,sim.units.size);
 assert.deepEqual([...restored.deaths],[...sim.deaths]);
 for(let i=0;i<20;i++){sim.update(.25,{players:[]});restored.update(.25,{players:[]});}
 assert.deepEqual([...restored.units],[...sim.units]);
 assert.deepEqual([...restored.deaths],[...sim.deaths]);
 report.resumeVerified=true;
 }catch(error){report.resumeVerified=false;report.error=String(error.message);process.exitCode=1;}
 console.log(JSON.stringify(report));
 }finally{restored?.dispose();sim.dispose();}
}
