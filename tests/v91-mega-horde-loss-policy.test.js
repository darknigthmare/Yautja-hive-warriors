import test from 'node:test';
import assert from 'node:assert/strict';
import { remoteLossCeiling } from '../js/battlefield/MegaHordeLossPolicy.js';
test('loss pacing scales only when explicitly enabled',()=>{
 for(const [count,cap] of [[0,1],[100,1],[101,2],[500,2],[501,4],[1000,4],[1001,8],[2500,8],[2501,16],[5000,16],[5001,32],[10000,32]]){
 assert.equal(remoteLossCeiling(count,true),cap);
 assert.equal(remoteLossCeiling(count),1);
 }
 assert.equal(remoteLossCeiling(NaN,true),1);
});
