/* Distant Musou battle visual LOD.
 * At most FOUR InstancedMesh draw calls for already allocated distant units.
 * Not combat NPCs, not an RTS selection layer, not canonical Predator/Alien
 * models. A proxy disappears as soon as its source unit is materialized.
 */
import * as THREE from 'three';
import { distantCrowdAppearance } from './DistantCrowdRoleAppearance.js';
import { MUSOU_CROWD_FRONT_POLICY, selectMusouFrontCandidates } from './MusouFrontVisibility.js';

export const CROWD_VISUAL_POLICY = Object.freeze({
  version: 'musou-distant-instancing-v1',
  minDistance: 34, maxDistance: 205,
  proximityRetentionDistance: 48,
  maxPerSpecies: 80, speciesCount: 4,
  refreshSeconds: .4, cameraRefreshSeconds: .1, cameraTurnDegrees: 15, visualFidelity1to1Verified: false
});

const TYPES = Object.freeze({
  yautja: Object.freeze({ color: 0x627d74, width: 1.16, height: 1.42 }),
  xenomorph: Object.freeze({ color: 0x323c38, width: .88, height: 1.25 }),
  human: Object.freeze({ color: 0x727f80, width: .95, height: .95 }),
  synthetic: Object.freeze({ color: 0x7e9b98, width: .96, height: 1 })
});
const validPoint = value => Array.isArray(value) && value.length === 2 &&
  value.every(Number.isFinite);
const point = player => {
  const p=player?.position??player;
  if(validPoint(p)) return [p[0],p[1]];
  if(p?.isVector3 && Number.isFinite(p.x) && Number.isFinite(p.z)) return [p.x,p.z];
  return null;
};
const distanceSquared=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
const speciesOf = unit => unit.species === 'xeno' ? 'xenomorph' : unit.species;

export class BattleCrowdProjection {
  constructor(scene, environment, simulation) {
    if (!scene?.add || !simulation?.units?.values) throw new TypeError('Crowd projection requires live scene and battle');
    this.scene=scene;this.environment=environment;this.simulation=simulation;
    this.elapsed=0;this.disposed=false;this.refreshes=0;
    this.geometry=new THREE.CapsuleGeometry(.25,.82,2,5);
    this.meshes=new Map();this.materials=new Map();this.dummy=new THREE.Object3D();
    this.cameraSnapshots=[];this.culledByCamera=0;this.cameraDirection=new THREE.Vector3();
    this.frusta=[];this.frustumMatrix=new THREE.Matrix4();this.visibilitySphere=new THREE.Sphere(new THREE.Vector3(),3);
    this.motion=new Map();this.colors=new Map();this.byRole={};this.byFront={};this.floorProbes=0;
    this.visibleCounts=Object.fromEntries(Object.keys(TYPES).map(id=>[id,0]));
    this.sourceCount=0;
    for(const [type,look] of Object.entries(TYPES)) {
      const material=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,
        opacity:.65,depthWrite:false,side:THREE.FrontSide});
      const mesh=new THREE.InstancedMesh(this.geometry,material,CROWD_VISUAL_POLICY.maxPerSpecies);
      mesh.name=`musou-distant-${type}`;mesh.count=0;mesh.frustumCulled=false;
      mesh.castShadow=false;mesh.receiveShadow=false;
      mesh.userData={purelyVisual:true,notACombatant:true,
        visualFidelity1to1Verified:false,source:'already-allocated-distant-units'};
      mesh.raycast=()=>{}; // Never hit/select an impostor as a real NPC.
      this.meshes.set(type,mesh);this.materials.set(type,material);scene.add(mesh);
    }
  }

  update(delta, players, {force=false,cameras=[]}={}) {
    if (this.disposed || !Number.isFinite(delta) || delta<0) return false;
    this.elapsed+=delta;
    this.advanceMotion(delta);
    const activeCameras=(cameras??[]).filter(camera=>camera?.isCamera);
    const cameraChanged=activeCameras.length!==this.cameraSnapshots.length || activeCameras.some((camera,i)=>{
      const previous=this.cameraSnapshots[i];
      camera.getWorldDirection(this.cameraDirection);
      return !previous || previous.camera!==camera || previous.direction.dot(this.cameraDirection)<Math.cos(CROWD_VISUAL_POLICY.cameraTurnDegrees*Math.PI/180);
    });
    if(!force && this.elapsed<CROWD_VISUAL_POLICY.refreshSeconds && !(cameraChanged&&this.elapsed>=CROWD_VISUAL_POLICY.cameraRefreshSeconds)) return false;
    this.cameraSnapshots=activeCameras.map(camera=>({camera,direction:camera.getWorldDirection(new THREE.Vector3())}));
    this.elapsed=0;this.refreshes++;
    this.frusta=[];
    for(const camera of activeCameras){
      if(!camera?.isCamera)continue;
      camera.updateMatrixWorld();
      this.frustumMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      this.frusta.push(new THREE.Frustum().setFromProjectionMatrix(this.frustumMatrix));
    }
    const observers=(players??[]).map(point).filter(Boolean), near2=CROWD_VISUAL_POLICY.minDistance**2,
      far2=CROWD_VISUAL_POLICY.maxDistance**2;
    const buckets=new Map(Object.keys(TYPES).map(type=>[type,[]]));
    this.sourceCount=0;this.culledByCamera=0;
    for(const unit of this.simulation.units.values()) {
      if(unit.state!=='distant'||!(unit.hp>0)||!validPoint(unit.position))continue;
      const type=speciesOf(unit),list=buckets.get(type);if(!list)continue;
      this.sourceCount++;
      if(!observers.length)continue;
      let nearest=Infinity;
      for(const observer of observers)nearest=Math.min(nearest,distanceSquared(observer,unit.position));
      if(nearest<near2||nearest>far2)continue;
      // The front belongs to the already allocated strategic group. Visual
      // observation never reveals a hidden faction or creates tactical intel.
      const frontId=this.simulation.groups?.get(unit.groupId)?.frontId??null;
      list.push({id:unit.id,position:unit.position,distSq:nearest,frontId,
        appearance:distantCrowdAppearance(unit)});
    }
    this.byRole={};this.byFront={};this.floorProbes=0;
    const nextMotion=new Map();
    for(const [type,look] of Object.entries(TYPES)){
      const list=selectMusouFrontCandidates(buckets.get(type),
        CROWD_VISUAL_POLICY.maxPerSpecies);
      const mesh=this.meshes.get(type),current=[];
      let probes=0;
      for(const entry of list){
        if(current.length>=CROWD_VISUAL_POLICY.maxPerSpecies ||
          probes>=CROWD_VISUAL_POLICY.maxPerSpecies*MUSOU_CROWD_FRONT_POLICY.maxFloorProbesMultiplier)break;
        probes++;this.floorProbes++;
        const [x,z]=entry.position;
        const y=this.environment?.getPlacementElevationAt?.(x,z) ??
          this.environment?.getElevationAt?.(x,z) ?? 0;
        if(!Number.isFinite(y))continue;
        this.visibilitySphere.center.set(x,y+1,z);
        // Keep a conservative near ring independent of camera direction.
        // These are visual proxies only; detailed simulation is owned elsewhere.
        if(entry.distSq>CROWD_VISUAL_POLICY.proximityRetentionDistance**2 && this.frusta.length&&!this.frusta.some(frustum=>frustum.intersectsSphere(this.visibilitySphere))){this.culledByCamera++;continue;}
        const ground=new THREE.Vector3(x,y,z);
        if(this.environment?.navigation?.canStand &&
          !this.environment.navigation.canStand(ground,.35))continue;
        const index=current.length,visual=entry.appearance;
        const width=look.width*(visual?.width??1),height=look.height*(visual?.height??1);
        const target=new THREE.Vector3(x,y+.73*height,z);
        const previous=this.motion.get(entry.id);
        const position=previous&&previous.position.distanceTo(target)<=12?previous.position.clone():target.clone();
        nextMotion.set(entry.id,{mesh,index,position,target,width,height});
        this.dummy.position.copy(position);
        this.dummy.rotation.set(0,0,0);
        this.dummy.scale.set(width,height,width);
        this.dummy.updateMatrix();mesh.setMatrixAt(index,this.dummy.matrix);
        const color=visual?.color??look.color;
        if(!this.colors.has(color))this.colors.set(color,new THREE.Color(color));
        mesh.setColorAt(index,this.colors.get(color));
        this.byRole[`${type}:${visual?.role??'default'}`]=
          (this.byRole[`${type}:${visual?.role??'default'}`]??0)+1;
        if(entry.frontId){
          const label=`${type}:${entry.frontId}`;
          this.byFront[label]=(this.byFront[label]??0)+1;
        }
        current.push(entry.id);
      }
      mesh.count=current.length;
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      this.visibleCounts[type]=current.length;
    }
    this.motion=nextMotion;
    return true;
  }

  advanceMotion(delta){
    const alpha=1-Math.exp(-delta*12);
    for(const [id,item] of this.motion){
      const unit=this.simulation.units.get(id);
      if(!unit||unit.state!=='distant'||unit.hp<=0){
        this.dummy.position.copy(item.position);this.dummy.rotation.set(0,0,0);this.dummy.scale.set(0,0,0);
        this.dummy.updateMatrix();item.mesh.setMatrixAt(item.index,this.dummy.matrix);item.mesh.instanceMatrix.needsUpdate=true;
        this.motion.delete(id);continue;
      }
      if(item.position.distanceToSquared(item.target)<.0001)continue;
      item.position.lerp(item.target,alpha);
      this.dummy.position.copy(item.position);this.dummy.rotation.set(0,0,0);this.dummy.scale.set(item.width,item.height,item.width);
      this.dummy.updateMatrix();item.mesh.setMatrixAt(item.index,this.dummy.matrix);item.mesh.instanceMatrix.needsUpdate=true;
    }
  }

  getStats(){
    return {policy:CROWD_VISUAL_POLICY.version,drawCallsAtMost:this.meshes.size,
      instanceCapacity:this.meshes.size*CROWD_VISUAL_POLICY.maxPerSpecies,
      visible:Object.values(this.visibleCounts).reduce((a,b)=>a+b,0),
      bySpecies:{...this.visibleCounts},byRole:{...this.byRole},
      byFront:{...this.byFront},floorProbes:this.floorProbes,
      sourceDistantUnits:this.sourceCount,cameraRejectedCandidates:this.culledByCamera,
      trackedMotionInstances:this.motion.size,
      refreshes:this.refreshes,visualFidelity1to1Verified:false};
  }

  dispose(){
    if(this.disposed)return;
    this.disposed=true;
    for(const mesh of this.meshes.values())this.scene.remove(mesh);
    for(const material of this.materials.values())material.dispose();
    this.geometry.dispose();this.motion.clear();this.meshes.clear();this.materials.clear();this.colors.clear();
    this.simulation=null;this.environment=null;this.scene=null;
  }
}
