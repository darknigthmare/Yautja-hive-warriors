import { bakeCrowdModel, crowdGeometries } from '../js/graphics/CrowdSilhouettes.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { DISTANT_CROWD_APPEARANCES, distantCrowdAppearance }
  from '../js/graphics/DistantCrowdRoleAppearance.js';
import { BattleCrowdProjection, CROWD_VISUAL_POLICY }
  from '../js/graphics/BattleCrowdProjection.js';

const unit=(id,species,actorType,x=70,z=0,extra={})=>({
  id,species,actorType,position:[x,z],state:'distant',hp:100,maxHp:100,...extra
});

test('source castes retain distinct procedural appearance tokens, never canonical asset claims',()=>{
  const warrior=distantCrowdAppearance(unit('warrior','xenomorph','warrior'));
  const queen=distantCrowdAppearance(unit('queen','xenomorph','queen'));
  const praetorian=distantCrowdAppearance(unit('p','xenomorph','praetorian'));
  const facehugger=distantCrowdAppearance(unit('fh','xenomorph','facehugger'));
  const runner=distantCrowdAppearance(unit('r','xenomorph','runner'));
  const drone=distantCrowdAppearance(unit('d','xenomorph','warrior',70,0,{
    profileId:'source_dark_hive_GRP-58_default_6'
  }));
  assert.equal(drone.role,'drone');
  assert.ok(queen.height>praetorian.height&&praetorian.height>warrior.height);
  assert.ok(facehugger.height<runner.height&&runner.height<warrior.height);
  assert.notEqual(facehugger.color,warrior.color);
  assert.equal(Object.isFrozen(queen),true);
  assert.equal(distantCrowdAppearance(unit('invalid','unknown','unit')),null);
  assert.equal(distantCrowdAppearance(unit('warrior2','xenomorph','warrior')),warrior,
    'no per-unit allocation is needed for repeated source role visuals');
});

test('source Marine specialists and Seegson Working Joe do not all share the same distant silhouette',()=>{
  const base=unit('marine','human','marine');
  const medic=unit('medic','human','marine',70,0,{
    profileId:'source_human_force_GRP-60_H-LIGNE_5'
  });
  const commtech=unit('tech','human','marine',70,0,{
    profileId:'source_human_force_GRP-60_H-LIGNE_6'
  });
  const exosuit=unit('frame','human','marine',70,0,{
    profileId:'source_human_force_GRP-60_H-APPUI_4'
  });
  const joe=unit('joe','synthetic','working_joe');
  const wy=unit('wy','synthetic','weyland_combat');
  assert.equal(distantCrowdAppearance(medic).role,'medic');
  assert.equal(distantCrowdAppearance(commtech).role,'commtech');
  assert.equal(distantCrowdAppearance(exosuit).role,'exosuit');
  assert.ok(distantCrowdAppearance(exosuit).width>distantCrowdAppearance(base).width);
  assert.notEqual(distantCrowdAppearance(joe).color,distantCrowdAppearance(wy).color);
  assert.equal(distantCrowdAppearance(unit('boss','human','marine',70,0,{officer:true})).role,'officer');
  assert.equal(distantCrowdAppearance(unit('leader','yautja','clan_hunter',70,0,{officer:true})).role,'officer');
});

test('each role keeps its own silhouette, size and tint inside a bounded set of draws',()=>{
  const all=[
    unit('warrior','xenomorph','warrior',68,0),
    unit('queen','xenomorph','queen',69,1),
    unit('facehugger','xenomorph','facehugger',70,2),
    unit('joe','synthetic','working_joe',73,0),
    unit('wy','synthetic','weyland_combat',74,1),
    unit('medic','human','marine',77,0,{profileId:'source_human_force_GRP-60_H-LIGNE_5'}),
    unit('exosuit','human','marine',78,0,{profileId:'source_human_force_GRP-60_H-APPUI_4'}),
    unit('hunter','yautja','clan_hunter',81,1)
  ];
  const scene=new THREE.Scene(),simulation={units:new Map(all.map(u=>[u.id,u]))};
  const view=new BattleCrowdProjection(scene,{getPlacementElevationAt:()=>0,navigation:{canStand:()=>true}},simulation);
  const color=(kind,index)=>[...view.pools.get(kind).meshes.far.instanceColor.array.slice(index*3,index*3+3)].join();
  try{
    assert.equal(view.update(.4,[{position:new THREE.Vector3()}]),true);
    assert.deepEqual([...view.pools.keys()].sort(),['exosuit','facehugger','medic','praetorian','synthetic','warrior','working_joe','yautja']);
    assert.deepEqual(Object.keys(view.pools.get('medic').meshes),['near','mid','far'],'far away a medic keeps their own outline');
    assert.equal(view.pools.get('medic').meshes.far.count,1);assert.equal(view.pools.get('exosuit').meshes.far.count,1);
    assert.equal(view.getStats().visible,all.length);
    assert.equal(view.getStats().drawCalls,8,'one draw per silhouette, medic included');
    assert.equal(view.getStats().byRole['xenomorph:queen'],1);
    assert.equal(view.getStats().byRole['human:exosuit'],1);
    const height=kind=>{const box=view.pools.get(kind).meshes.far.geometry.boundingBox;return box.max.y-box.min.y;};
    assert.ok(height('praetorian')>height('warrior')&&height('facehugger')<height('warrior')*.3);
    assert.notEqual(color('medic',0),color('exosuit',0),'medic and exosuit stay distinguishable');
    assert.deepEqual([...simulation.units.keys()],all.map(u=>u.id));
    all[1].state='active';all[2].hp=0;all[2].state='dead';
    view.update(1/60,[{position:new THREE.Vector3()}]);
    assert.equal(view.getStats().bySpecies.xenomorph,1,'a promoted or dead unit leaves the crowd at once, not at the next refresh');
    assert.equal(view.getStats().byRole['xenomorph:queen'],undefined);
    assert.equal(view.getStats().byRole['xenomorph:facehugger'],undefined);
    assert.equal(simulation.units.size,all.length,'LOD never adds or retires strategic identities');
  }finally{view.dispose();}
  assert.equal(scene.children.length,0);
});

test('eight hundred soldiers of four castes cost one draw per silhouette',()=>{
  const soldiers=Array.from({length:800},(_,i)=>unit('soldier-'+i,'xenomorph',
    i%6===0?'runner':i%6===1?'praetorian':i%6===2?'facehugger':'warrior',60+(i%18),i%19));
  const scene=new THREE.Scene(),sim={units:new Map(soldiers.map(u=>[u.id,u]))};
  const view=new BattleCrowdProjection(scene,{getElevationAt:()=>0},sim,{quality:'ultra'});
  try{
    view.update(.4,[{position:new THREE.Vector3()}]);
    assert.equal(view.getStats().visible,800);
    assert.equal(view.getStats().drawCalls,4);
    assert.equal(view.getStats().sourceDistantUnits,800);
  }finally{view.dispose();}
  assert.equal(sim.units.size,800);
});

test('a texture that lands after the crowd was built tints it once, without rebuilding it',()=>{
  const texture=value=>new THREE.DataTexture(new Uint8Array(64).fill(value),4,4),material=new THREE.MeshStandardMaterial({color:0xffffff,map:texture(204)});
  const model=new THREE.Group();model.add(new THREE.Mesh(new THREE.BoxGeometry(1,2,1),material));
  const levels=bakeCrowdModel(model,{near:.1}),red=()=>levels.near.attributes.color.getX(0);
  assert.equal(levels.settle(),false);assert.ok(Math.abs(red()-.8)<.01);
  material.map=new THREE.Texture();assert.equal(levels.settle(),false,'still downloading');
  material.map=texture(51);
  assert.equal(levels.settle(),true);assert.ok(Math.abs(red()-.2)<.01);
  assert.equal(levels.settle(),false);assert.ok(Math.abs(red()-.2)<.01,'applied once');
  assert.equal(typeof crowdGeometries('marine').settle,'function');
});
