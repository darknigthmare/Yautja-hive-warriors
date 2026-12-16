import test from 'node:test';
import assert from 'node:assert/strict';
import { hunterMusouGain, addHunterMusouCharge } from '../js/data/HunterMusouCharge.js';
test('existing Yautja charge values and relic rounding remain unchanged',()=>{
 assert.equal(hunterMusouGain(false),2);
 assert.equal(hunterMusouGain(true),6);
 assert.equal(hunterMusouGain(true,1.25),8);
 assert.equal(addHunterMusouCharge(98,true),100);
 assert.equal(addHunterMusouCharge(0,false),2);
});
