/* Experimental targeting primitive. One queue per hostile target set.
 * Pending damage is shared across queues; refresh the root lazily because
 * remaining HP only decreases. For multiple queues, callers must notify
 * each queue containing a damaged target before the next selection. */
export class RemoteTargetQueue {
 constructor(targets,pending){
  this.pending=pending;this.heap=[];this.indices=new Map();
  for(const target of targets){if(this.indices.has(target.id))throw new Error('Duplicate target');this.indices.set(target.id,this.heap.length);this.heap.push(target);}
  for(let i=(this.heap.length>>1)-1;i>=0;i--)this.down(i);
 }
 remaining(t){return t.hp-(this.pending.get(t.id)?.damage??0);}
 less(a,b){const x=this.remaining(a),y=this.remaining(b);return x<y||(x===y&&a.id<b.id);}
 swap(a,b){const h=this.heap;[h[a],h[b]]=[h[b],h[a]];this.indices.set(h[a].id,a);this.indices.set(h[b].id,b);}
 down(i){for(;;){let j=i,l=i*2+1,r=l+1;if(l<this.heap.length&&this.less(this.heap[l],this.heap[j]))j=l;if(r<this.heap.length&&this.less(this.heap[r],this.heap[j]))j=r;if(j===i)return;this.swap(i,j);i=j;}}
 up(i){while(i>0){const p=(i-1)>>1;if(!this.less(this.heap[i],this.heap[p]))return;this.swap(i,p);i=p;}}
 notify(id){const i=this.indices.get(id);if(i!==undefined){this.up(i);this.down(this.indices.get(id));}}
 pop(){const h=this.heap,t=h[0],last=h.pop();this.indices.delete(t.id);if(h.length){h[0]=last;this.indices.set(last.id,0);this.down(0);}}
 peek(){while(this.heap.length&&this.remaining(this.heap[0])<=0)this.pop();return this.heap[0]??null;}
}
