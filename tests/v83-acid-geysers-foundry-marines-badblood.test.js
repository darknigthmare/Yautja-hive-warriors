import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { EnvironmentManager } from '../js/entities/Environment.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { ColonialMarinesManager } from '../js/entities/ColonialMarines.js';
import { BadBloodManager } from '../js/entities/BadBloodEncounter.js';

function makeAudioStub() {
  return new Proxy({}, { get: () => () => {} });
}

test('v83: Pressurized acid geysers never harm Xenomorphs/Xeno bosses and still burn cloaked hunters (only dash i-frames evade)', () => {
  const scene = new THREE.Scene();
  const env = new EnvironmentManager(scene);
  const horde = new XenomorphHorde(scene, makeAudioStub());

  const geyserPos = new THREE.Vector3(0, 0, 0);
  const poolMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 8), new THREE.MeshBasicMaterial());
  scene.add(poolMesh);
  env.pressurizedAcidGeysers = [{ pos: geyserPos, pool: poolMesh, isErupting: true, eruptTimer: 5, cooldown: 0 }];

  const xenoMesh = new THREE.Group();
  xenoMesh.position.set(1, 0, 0);
  scene.add(xenoMesh);
  const xeno = { mesh: xenoMesh, type: 'warrior', hp: 200, maxHp: 200 };

  const faunaMesh = new THREE.Group();
  faunaMesh.position.set(1, 0, 0);
  scene.add(faunaMesh);
  const fauna = { mesh: faunaMesh, type: 'wolf', isFauna: true, hp: 200, maxHp: 200 };
  horde.aliens.push(xeno, fauna);

  let xenoBossDmg = 0;
  let yautjaBossDmg = 0;
  const xenoBoss = {
    activeBoss: { mesh: { position: new THREE.Vector3(1, 0, 0) }, definition: { species: 'xenomorph' } },
    takeDamage(d) { xenoBossDmg += d; }
  };
  const yautjaBoss = {
    activeBoss: { mesh: { position: new THREE.Vector3(1, 0, 0) }, definition: { species: 'yautja' } },
    takeDamage(d) { yautjaBossDmg += d; }
  };

  let playerHits = [];
  const cloakedPlayer = {
    position: new THREE.Vector3(1, 0, 0),
    isCloaked: true,
    isShadowDashing: false,
    takeDamage(amt, isAcid) { playerHits.push({ amt, isAcid }); }
  };

  env.updatePressurizedAcidGeysers(0.5, cloakedPlayer, horde, xenoBoss, makeAudioStub(), null);
  assert.equal(xeno.hp, 200, 'Xenomorph must be 100% immune to pressurized molecular acid geyser');
  assert.ok(fauna.hp < 200, 'Non-Xenomorph fauna must take acid burn from erupting acid geyser');
  assert.equal(xenoBossDmg, 0, 'Xenomorph boss must be immune to pressurized molecular acid geyser');
  assert.equal(playerHits.length, 1, 'Optical cloak must not make hunter immune to physical boiling acid geyser');
  assert.equal(playerHits[0].isAcid, true);

  // Yautja boss DOES burn; shadow-dashing player evades via i-frames
  playerHits = [];
  cloakedPlayer.isShadowDashing = true;
  env.updatePressurizedAcidGeysers(0.5, cloakedPlayer, horde, yautjaBoss, makeAudioStub(), null);
  assert.ok(yautjaBossDmg > 0, 'Non-Xenomorph boss must burn in erupting acid geyser');
  assert.equal(playerHits.length, 0, 'Shadow dash i-frames evade acid geyser tick');

  env.clearEnvironment();
  horde.clearWave();
});

test('v83: Alien 3 Molten Lead Foundry cauterizes Xenomorph regen/shields and _emitReferenceXenoKill guards fauna kills', () => {
  const scene = new THREE.Scene();
  const env = new EnvironmentManager(scene);
  const goreHits = [];
  const horde = new XenomorphHorde(scene, makeAudioStub(), { spawnDismemberment: p => goreHits.push(p) });

  const xenoMesh = new THREE.Group();
  xenoMesh.position.set(0, 0, 0);
  scene.add(xenoMesh);
  const elite = { mesh: xenoMesh, type: 'crusher', hp: 1000, maxHp: 1000, regenActive: true, isFrontalShielded: true };
  horde.aliens.push(elite);

  env.moltenFoundry = {
    isPouring: true,
    pourTimer: 3.0,
    cooldown: 0,
    wheelMesh: new THREE.Group(),
    pourMesh: new THREE.Group(),
    channelCenter: new THREE.Vector3(0, 0, 0)
  };
  env.updateMoltenLeadFoundry(0.25, null, horde, null, null);
  assert.ok(elite.hp < 1000);
  assert.equal(elite.regenActive, false, '330°C molten lead must cauterize Xenomorph regeneration');
  assert.equal(elite.isFrontalShielded, false, '330°C molten lead must soften frontal chitin shield');

  // _emitReferenceXenoKill blocks black chitin gore & acid pools on non-Xenomorph actors
  const pos = new THREE.Vector3(2, 0, 2);
  env._emitReferenceXenoKill(horde, { isFauna: true, mesh: { position: pos } }, 'heavy', true);
  env._emitReferenceXenoKill(horde, { species: 'human', mesh: { position: pos } }, 'heavy', true);
  assert.equal(goreHits.length, 0);
  assert.equal(horde.acidPools.length, 0);

  env._emitReferenceXenoKill(horde, { type: 'warrior', mesh: { position: pos } }, 'heavy', true);
  assert.equal(goreHits.length, 1);
  assert.equal(horde.acidPools.length, 1);

  env.clearEnvironment();
  horde.clearWave();
});

test('v83: USCM Flametrooper deals thermal fire (isAcid=false), cauterizes Xenomorphs, and Crusher frontal armor deflects rifle fire', () => {
  const scene = new THREE.Scene();
  const marines = new ColonialMarinesManager(scene, makeAudioStub());
  const horde = new XenomorphHorde(scene, makeAudioStub());

  // 1) Flametrooper hitting player passes isAcid=false (fire, not Xenomorph acid)
  marines.hostileToPlayers = true;
  const ftMesh = new THREE.Group();
  ftMesh.position.set(0, 0, 0);
  scene.add(ftMesh);
  marines.marines.push({ mesh: ftMesh, type: 'flametrooper', hp: 200, maxHp: 200, damage: 35, speed: 8, shootCooldown: 0 });
  const hitsOnPlayer = [];
  const player = {
    hp: 1000,
    position: new THREE.Vector3(0, 0, 3),
    takeDamage(amount, isAcid, attacker, meta) { hitsOnPlayer.push({ amount, isAcid, attackKind: meta?.attackKind }); }
  };
  for (let i = 0; i < 12 && hitsOnPlayer.length === 0; i++) marines.update(0.1, player, { aliens: [] });
  assert.equal(hitsOnPlayer.length, 1);
  assert.equal(hitsOnPlayer[0].isAcid, false, 'USCM M240 Flamethrower must pass isAcid=false (thermal fire, not acid)');
  assert.equal(hitsOnPlayer[0].attackKind, 'fire');

  // 2) Flametrooper hitting regenerating, frontal-shielded Xenomorph cauterizes regen & breaks shield
  marines.marines[0].shootCooldown = 0;
  const xenoMesh = new THREE.Group();
  xenoMesh.position.set(0, 0, 3);
  scene.add(xenoMesh);
  const crusher = { mesh: xenoMesh, type: 'crusher', hp: 1000, maxHp: 1000, regenActive: true, isFrontalShielded: true };
  horde.aliens.push(crusher);
  marines.update(0.1, { hp: 0, position: new THREE.Vector3(99, 0, 99) }, horde);
  assert.equal(crusher.regenActive, false, 'USCM Flametrooper napalm must cauterize Xenomorph regeneration');
  assert.equal(crusher.isFrontalShielded, false, 'USCM Flametrooper napalm must melt frontal shield');

  // 3) Rifle marine shooting front of a frontal-shielded Crusher suffers 75% deflection (20 -> 5 dmg)
  marines.marines.length = 0;
  const rifleMesh = new THREE.Group();
  rifleMesh.position.set(0, 0, 10);
  scene.add(rifleMesh);
  marines.marines.push({ mesh: rifleMesh, type: 'marine', hp: 200, maxHp: 200, damage: 20, speed: 8, shootCooldown: 0 });
  crusher.hp = 1000;
  crusher.isFrontalShielded = true;
  crusher.mesh.position.set(0, 0, 0);
  crusher.mesh.quaternion.identity(); // Facing +Z toward marine at z=10
  marines.update(0.1, { hp: 0, position: new THREE.Vector3(99, 0, 99) }, horde);
  assert.equal(crusher.hp, 995, 'Frontal-shielded Crusher must deflect 75% of frontal 10mm rifle rounds (20 -> 5 dmg)');

  marines.clearSquad();
  horde.clearWave();
});

test('v83: Bad Blood Renegade has sculpted armor, zero BoxGeometry cubes, and actual legs planted at ground level y=0', () => {
  const scene = new THREE.Scene();
  const bbMgr = new BadBloodManager(scene, makeAudioStub());
  const mesh = bbMgr.createBadBloodMesh();
  mesh.updateMatrixWorld(true);

  let boxCount = 0;
  let triangles = 0;
  mesh.traverse(node => {
    if (!node.isMesh) return;
    if (node.geometry?.type === 'BoxGeometry') boxCount++;
    triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3;
  });

  const bounds = new THREE.Box3().setFromObject(mesh, true);
  assert.equal(boxCount, 0, 'Bad Blood Renegade must have zero BoxGeometry cubes');
  assert.ok(triangles > 350, `Expected > 350 triangles, got ${triangles}`);
  assert.ok(bounds.min.y <= 0.05 && bounds.min.y >= -0.05, `Bad Blood legs must reach ground y=0, got min.y=${bounds.min.y}`);
});
