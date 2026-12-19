import test from 'node:test';
import assert from 'node:assert/strict';
import { planRemoteHunterMusou } from '../js/battlefield/RemoteHunterMusou.js';
const hunter={id:'hero',uniqueId:'chopper_predator',factionId:'clan',state:'distant',hp:100,position:[0,0]};
const unit=(id,position,extra={})=>({id,position,factionId:'hive',state:'distant',hp:100,...extra});
test('existing cone geometry excludes rear, far, allied and active targets',()=>{
 const targets=[unit('front',[10,0]),unit('rear',[-10,0]),unit('far',[50,0]),unit('ally',[5,0],{factionId:'clan'}),unit('active',[5,0],{state:'active'}),unit('dead',[5,0],{hp:0}),unit('front',[10,0])];
 assert.deepEqual(planRemoteHunterMusou({hunter,targets,facing:[1,0],areHostile:(a,b)=>a!==b}),[{id:'front',damage:1520}]);
});
