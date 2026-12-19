import test from 'node:test';
import assert from 'node:assert/strict';
import { megaHordeHunterReference } from '../js/data/MegaHordeHunterReference.js';
test('AVP heroes reuse existing stats and Musou profiles',()=>{
 for(const [id,hp,damage] of [['scar_predator',1080,1380],['celtic_predator',1280,1580],['chopper_predator',1060,1520]]){
 const ref=megaHordeHunterReference(id);
 assert.equal(ref.stats.maxHp,hp);
 assert.equal(ref.musou.damage,damage);
 }
 assert.equal(megaHordeHunterReference('unknown_hunter'),null);
});

import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { HUNTER_MUSOU_PROFILES, EXTENDED_HUNTER_MUSOU_PROFILES } from '../js/data/hunterMusouProfiles.js';
test('every existing playable hunter has an exact valid combat reference',()=>{
 const ids=PLAYABLE_HUNTERS_DATA.map(h=>h.id);
 assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual([...ids].sort(),Object.keys({...HUNTER_MUSOU_PROFILES,...EXTENDED_HUNTER_MUSOU_PROFILES}).sort());
 for(const id of ids){
 const ref=megaHordeHunterReference(id);
 assert.equal(ref.id,id);
 for(const key of ['maxHp','moveSpeed','meleeDamage','plasmaDamage','plasmaEnergyCost'])assert.ok(Number.isFinite(ref.stats[key])&&ref.stats[key]>0,id+': '+key);
 for(const key of ['range','damage','bossDamage'])assert.ok(Number.isFinite(ref.musou[key])&&ref.musou[key]>0,id+': '+key);
 assert.ok(['nova','cone','line'].includes(ref.musou.shape),id);
 }
});
