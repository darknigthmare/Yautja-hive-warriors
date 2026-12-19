import { PLAYABLE_HUNTERS_DATA } from './charactersData.js';
import { HUNTER_MUSOU_PROFILES, EXTENDED_HUNTER_MUSOU_PROFILES } from './hunterMusouProfiles.js';
export function megaHordeHunterReference(id){
 const hunter=PLAYABLE_HUNTERS_DATA.find(record=>record.id===id);
 const musou=HUNTER_MUSOU_PROFILES[id]??EXTENDED_HUNTER_MUSOU_PROFILES[id];
 if(!hunter||!musou)return null;
 return {id:hunter.id,stats:{...hunter.stats},musou:{...musou}};
}
