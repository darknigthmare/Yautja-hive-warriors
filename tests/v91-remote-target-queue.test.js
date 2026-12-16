import test from 'node:test';
import assert from 'node:assert/strict';
import { RemoteTargetQueue } from '../js/battlefield/RemoteTargetQueue.js';
test('queue matches scan after shared damage and deterministic ties',()=>{
 const targets=Array.from({length:2000},(_,i)=>({id:'u'+i,hp:100+i%7}));
 const pending=new Map(),q=new RemoteTargetQueue(targets,pending);
 for(let i=0;i<5000;i++){
 const expected=targets.filter(t=>t.hp-(pending.get(t.id)?.damage??0)>0).sort((a,b)=>(a.hp-(pending.get(a.id)?.damage??0))-(b.hp-(pending.get(b.id)?.damage??0))||(a.id<b.id?-1:a.id>b.id?1:0))[0]??null;
 const actual=q.peek();assert.equal(actual?.id,expected?.id);
 if(!actual)break;
 const target=i%3===0?targets[(i*71)%targets.length]:actual;
 pending.set(target.id,{damage:(pending.get(target.id)?.damage??0)+17});
 q.notify(target.id);
 }
});
