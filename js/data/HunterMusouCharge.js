export const HUNTER_MUSOU_MAX=100;
export function hunterMusouGain(killed,multiplier=1){
 return Math.round((killed?6:2)*multiplier);
}
export function addHunterMusouCharge(current,killed,multiplier=1,max=HUNTER_MUSOU_MAX){
 return Math.min(max,current+hunterMusouGain(killed,multiplier));
}
