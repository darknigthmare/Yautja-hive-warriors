import { performance } from 'node:perf_hooks';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { buildMegaHordeScenario } from '../js/data/MegaHordeScenario.js';
import { MEGA_HORDE_PRESETS } from '../js/data/MegaHordePresets.js';
const experimental=process.argv.includes('--experimental-large');
const ids=process.argv.slice(2).filter(id=>id!=='--experimental-large');
const selected=ids.length?ids:['clan_vs_hive','uscm_vs_hive','clan_war','avp_ancient_pyramid_siege'];
const percentile=(sorted,p)=>sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*p)-1)];
for(const id of selected){
 const preset=MEGA_HORDE_PRESETS.find(p=>p.id===id);
 if(!preset)throw new Error('Unknown preset: '+id);
 const config=buildMegaHordeScenario(preset,{experimentalLargeAllocation:experimental,groupSize:experimental?32:8});
 const start=performance.now(),sim=new BattleSimulation(config);
 const initMs=performance.now()-start,samples=[];
 let attacks=0;
 try{
 for(let i=0;i<120;i++){
  const t=performance.now();sim.update(.25,{players:[]});samples.push(performance.now()-t);
  attacks+=sim.getTargetingCounters().attacksResolved;
  if(sim.result)break;
 }
 sim.assertConservation();
 const sorted=[...samples].sort((a,b)=>a-b);
 console.log(JSON.stringify({id,allocated:sim.units.size,groups:sim.groups.size,initMs,ticks:samples.length,simulatedSeconds:sim.time,p50Ms:percentile(sorted,.5),p95Ms:percentile(sorted,.95),p99Ms:percentile(sorted,.99),maxMs:sorted.at(-1),attacks,deaths:sim.deaths.size,deathsByFaction:Object.fromEntries([...sim.factions.keys()].map(id=>[id,[...sim.deaths.values()].filter(d=>d.factionId===id).length])),heapUsedBytes:process.memoryUsage().heapUsed,node:process.version,result:sim.result,scope:'headless CPU; no rendering or GPU measurement'}));
 }finally{sim.dispose();}
}
