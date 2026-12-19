import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BattleCrowdProjection } from '../js/graphics/BattleCrowdProjection.js';
test('distant proxy interpolates and disappears on death without a refresh',()=>{
 const unit={id:'u1',species:'yautja',state:'distant',hp:100,position:[40,0]};
 const sim={units:new Map([[unit.id,unit]]),groups:new Map()};
 const projection=new BattleCrowdProjection(new THREE.Scene(),{},sim);
 try{
 projection.update(0,[[0,0]],{force:true});
 assert.equal(projection.motion.size,1);
 unit.position=[45,0];
 projection.update(0,[[0,0]],{force:true});
 assert.equal(projection.motion.get('u1').position.x,40);
 projection.update(.05,[[0,0]]);
 assert.ok(projection.motion.get('u1').position.x>40);
 assert.ok(projection.motion.get('u1').position.x<45);
 unit.hp=0;unit.state='dead';
 projection.update(.01,[[0,0]]);
 assert.equal(projection.motion.size,0);
 }finally{projection.dispose();}
});
