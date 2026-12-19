import { performance } from 'node:perf_hooks';
import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { buildMegaHordeScenario } from '../js/data/MegaHordeScenario.js';
const sizes=process.argv.includes('--full')?[10,50,100,250,500,1000,3000]:[100];
for(const hunter of PLAYABLE_HUNTERS_DATA){
 for(const count of sizes){
 const config=buildMegaHordeScenario({id:'hero_balance_probe',forces:[{id:'hero',species:'yautja',count:1,hunterId:hunter.id},{id:'hive',species:'xenomorph',count}]},{groupSize:32});
 const start=performance.now(),sim=new BattleSimulation(config);
 try{
 let attacks=0;
 for(let i=0;i<120;i++){
 sim.update(.25,{players:[]});
 attacks+=sim.getTargetingCounters().attacksResolved;
 if(sim.result)break;
 }
 sim.assertConservation();
 const hero=sim.units.get('hero_u0');
 const deaths=[...sim.deaths.values()];
 console.log(JSON.stringify({hunterId:hunter.id,enemyCount:count,heroHp:hero.hp,heroDead:sim.deaths.has(hero.id),enemyDeaths:deaths.filter(d=>d.factionId==='hive').length,attacks,simulatedSeconds:sim.time,elapsedMs:performance.now()-start,scope:'headless melee baseline; no Musou or rendering validation'}));
 }finally{sim.dispose();}
 }
}
