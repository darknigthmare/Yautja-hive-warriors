import { readFileSync } from 'node:fs';
import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
const sizes=[10,50,100,250,500,1000,3000];
const rows=readFileSync(process.argv[2]??'mega-horde-heroes.jsonl','utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const expected=new Set(PLAYABLE_HUNTERS_DATA.flatMap(h=>sizes.map(n=>h.id+':'+n)));
const seen=new Set();
for(const r of rows){
 const key=r.hunterId+':'+r.enemyCount;
 if(!expected.has(key)||seen.has(key))throw new Error('Unexpected or duplicate result: '+key);
 if(!Number.isFinite(r.heroHp)||!Number.isInteger(r.enemyDeaths)||r.enemyDeaths<0||r.enemyDeaths>r.enemyCount||typeof r.heroDead!=='boolean')throw new Error('Invalid outcome: '+key);
 seen.add(key);
}
const heroes=PLAYABLE_HUNTERS_DATA.map(h=>{
 const results=rows.filter(r=>r.hunterId===h.id).sort((a,b)=>a.enemyCount-b.enemyCount);
 return {id:h.id,completed:results.length,largestSurvived:Math.max(0,...results.filter(r=>!r.heroDead).map(r=>r.enemyCount)),largestCleared:Math.max(0,...results.filter(r=>!r.heroDead&&r.enemyDeaths===r.enemyCount).map(r=>r.enemyCount)),zeroKillScenarios:results.filter(r=>r.enemyDeaths===0).length,results};
});
console.log(JSON.stringify({scope:'melee-only synthetic baseline; not a hero tier list or balance recommendation',expected:expected.size,completed:seen.size,missing:[...expected].filter(k=>!seen.has(k)),heroes},null,2));
if(seen.size!==expected.size)process.exitCode=1;
