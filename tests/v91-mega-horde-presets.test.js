import test from 'node:test';
import assert from 'node:assert/strict';
import { MEGA_HORDE_PRESETS } from '../js/data/MegaHordePresets.js';
test('mega horde presets have finite counts and distinct factions',()=>{
 assert.equal(new Set(MEGA_HORDE_PRESETS.map(p=>p.id)).size,MEGA_HORDE_PRESETS.length);
 for(const p of MEGA_HORDE_PRESETS){
 assert.equal(p.total,p.forces.reduce((n,f)=>n+f.count,0));
 assert.equal(new Set(p.forces.map(f=>f.id)).size,p.forces.length);
 assert.ok(p.forces.every(f=>Number.isSafeInteger(f.count)&&f.count>0));
 }
 assert.equal(MEGA_HORDE_PRESETS.find(p=>p.id==='prime_spectator_5800').total,5800);
 assert.equal(MEGA_HORDE_PRESETS.find(p=>p.id==='stress_20000').total,20000);
});
