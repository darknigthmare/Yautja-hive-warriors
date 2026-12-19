/* Synthetic balance probes only; not canonical stats or production profiles. */
export function epicBenchmarkProfile(presetId,force){
 if(!['avp_ancient_pyramid_last_stand','avp_ancient_pyramid_siege'].includes(presetId))return {};
 if(force.id==='ancient_hunters'&&force.species==='yautja'&&force.count===3)
  return {maxHp:2400,damage:180,attackInterval:1.5};
 return {};
}
