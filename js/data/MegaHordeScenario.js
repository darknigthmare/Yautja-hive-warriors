import { megaHordeHunterReference } from './MegaHordeHunterReference.js';
import { epicBenchmarkProfile } from './MegaHordeEpicProfiles.js';
/* Headless synthetic benchmark only; not a playable or canonical map. */
export const MEGA_HORDE_CURRENT_LIMIT=4096;
const actorTypes={yautja:'clan_hunter',xenomorph:'warrior',human:'marine',synthetic:'synthetic'};
export function buildMegaHordeScenario(preset,{groupSize=8,experimentalLargeAllocation=false}={}){
 if(!preset||typeof preset.id!=='string'||!Array.isArray(preset.forces)||preset.forces.length<2||preset.forces.length>8)throw new TypeError('Invalid preset');
 if(!Number.isInteger(groupSize)||groupSize<1||groupSize>32)throw new RangeError('Invalid group size');
 const ids=new Set();
 let total=0;
 for(const f of preset.forces){
  if(typeof f.id!=='string'||!f.id||ids.has(f.id)||!Object.hasOwn(actorTypes,f.species)||!Number.isSafeInteger(f.count)||f.count<1)throw new TypeError('Invalid force');
  ids.add(f.id);total+=f.count;
 }
 if(total>(experimentalLargeAllocation===true?20000:MEGA_HORDE_CURRENT_LIMIT))throw new RangeError('Preset exceeds current simulation allocation limit');
 const trio=preset.id==='avp_2004_trio_benchmark';
 const heroIds={scar:'scar_predator',celtic:'celtic_predator',chopper:'chopper_predator'};
 const heroRef=f=>{ const id=trio&&Object.hasOwn(heroIds,f.id)?heroIds[f.id]:f.hunterId; if(id===undefined)return null; const ref=megaHordeHunterReference(id); if(!ref||f.species!=='yautja'||f.count!==1)throw new TypeError('Invalid unique hunter force'); return ref; };
 const namedHeroes=preset.forces.map(heroRef).filter(Boolean).map(h=>h.id);
 if(new Set(namedHeroes).size!==namedHeroes.length)throw new TypeError('Duplicate hunter identity');
 const factions=preset.forces.map(f=>({id:f.id,species:f.species}));
 const relations=[];
 for(let i=0;i<factions.length;i++)for(let j=i+1;j<factions.length;j++)relations.push({a:factions[i].id,b:factions[j].id,state:trio&&factions[i].species==='yautja'&&factions[j].species==='yautja'?'allied':'hostile'});
 const fronts=[{id:'arena',position:[0,0],owner:null,radius:100},{id:'rear',position:[180,0],owner:null,radius:50}];
 const routes=[{id:'arena_rear',from:'arena',to:'rear',travelSeconds:30}];
 const profiles=preset.forces.map(f=>({id:'bench_'+f.id,species:f.species,actorType:actorTypes[f.species],maxHp:180,damage:12,attackInterval:2,fidelity:'original',...epicBenchmarkProfile(preset.id,f),...(heroRef(f)?{maxHp:heroRef(f).stats.maxHp,damage:heroRef(f).stats.meleeDamage,unique:true,name:heroRef(f).id}: {})}));
 const groups=[];
 for(const f of preset.forces){
  for(let offset=0;offset<f.count;offset+=groupSize){
   const groupId=f.id+'_g'+offset;
   groups.push({id:groupId,factionId:f.id,frontId:'arena',state:'distant',units:Array.from({length:Math.min(groupSize,f.count-offset)},(_,i)=>({id:f.id+'_u'+(offset+i),profileId:'bench_'+f.id,...(heroRef(f)?{uniqueId:heroRef(f).id}:{})}))});
  }
 }
 return {id:'mega_bench_'+preset.id,mode:'original',playerFaction:factions[0].id,factions,relations,fronts,routes,profiles,groups,budgets:{active:32,byFaction:Object.fromEntries(preset.forces.map(f=>[f.id,{total:f.count,reserve:0,active:0}]))},objectives:{},context:{benchmark:true,distributedFactionTargeting:true,experimentalLargeAllocation:experimentalLargeAllocation===true,megaHordeLossPolicy:true,visualFidelity1to1Verified:false}};
}
