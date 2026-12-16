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
