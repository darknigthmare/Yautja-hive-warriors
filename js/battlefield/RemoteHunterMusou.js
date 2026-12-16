import { musouCovers } from '../data/hunterMusouProfiles.js';
import { megaHordeHunterReference } from '../data/MegaHordeHunterReference.js';
const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const point=p=>({x:p[0],z:p[1]});
/* Pure planning only. Caller owns charge, cooldown, hostility and damage resolution. */
export function planRemoteHunterMusou({hunter,targets,facing,areHostile}){
 const ref=megaHordeHunterReference(hunter?.uniqueId);
 if(!ref||hunter.state!=='distant'||!(hunter.hp>0)||hunter.incapacitated||!valid(hunter.position)||!valid(facing)||Math.hypot(...facing)===0||typeof areHostile!=='function')return [];
 const hits=new Map();
 for(const target of targets??[]){
 if(!target||target.id===hunter.id||target.state!=='distant'||!(target.hp>0)||!valid(target.position)||!areHostile(hunter.factionId,target.factionId)||target.apcSeat!==undefined||target.apcCrewRole!==undefined||target.carriedByCarrierId!==undefined)continue;
 if(musouCovers(ref.musou,point(hunter.position),point(facing),point(target.position)))
 hits.set(target.id,{id:target.id,damage:target.sourceBossId?ref.musou.bossDamage:ref.musou.damage});
 }
 return [...hits.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
}
