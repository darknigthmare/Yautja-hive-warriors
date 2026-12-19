import test from 'node:test';
import assert from 'node:assert/strict';
import { extinctionFormationOffset } from '../js/data/ExtinctionFormationLayout.js';
test('each formation has four distinct advisory positions',()=>{
 for(const preset of ['Y-CHASSE','Y-APPUI']){
 const positions=Array.from({length:4},(_,slot)=>extinctionFormationOffset({preset,slot}));
 assert.equal(new Set(positions.map(p=>JSON.stringify(p))).size,4);
 for(const p of positions) assert.equal(Math.hypot(p.x,p.z),3);
 }
});
test('formation rotates with heading and rejects invalid input',()=>{
 const p=extinctionFormationOffset({preset:'Y-CHASSE',slot:1},Math.PI/2);
 assert.ok(Math.abs(p.x-3)<1e-9);
 assert.ok(Math.abs(p.z)<1e-9);
 assert.equal(extinctionFormationOffset({preset:'Y-CHASSE',slot:4}),null);
 assert.equal(extinctionFormationOffset({preset:'other',slot:0}),null);
 assert.equal(extinctionFormationOffset({preset:'Y-APPUI',slot:0},NaN),null);
});
