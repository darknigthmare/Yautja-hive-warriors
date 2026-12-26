import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BossManager } from '../js/entities/Bosses.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { animateCreatureModel } from '../js/graphics/CreatureModels.js';
import { SCULPTED_BOSSES, createBossBody } from '../js/graphics/BossModels.js';
import { setModelLevel } from '../js/graphics/ModelDetail.js';

const triangles = root => { let n = 0; root.traverse(o => { if (o.isMesh && o.visible) n += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; }); return n; };
const factory = { sharedResources: null, createRecentBossMesh: BossManager.prototype.createRecentBossMesh };

test('every named boss has its own body: none falls back to the plain queen', () => {
  const queens = Object.keys(BOSS_REGISTRY).filter(type => !BOSS_REGISTRY[type].hunterProfile && BOSS_REGISTRY[type].species !== 'fauna')
    .filter(type => /queen/.test(BossManager.prototype.createBossMesh.call(factory, type).name)).filter(type => !/queen|empress/.test(type));
  assert.deepEqual(queens, []);
});

test('sculpted bosses keep three levels, bounded draws, a stride and shared geometry', () => {
  for (const type of SCULPTED_BOSSES) {
    assert.ok(BOSS_REGISTRY[type], `${type} is a registered boss`);
    const body = createBossBody(type), other = createBossBody(type), mesh = body.children.find(o => o.isMesh);
    assert.equal(mesh.geometry, other.children.find(o => o.name === mesh.name).geometry, `${type}: a rematch costs no new geometry`);
    assert.notEqual(mesh.material, other.children.find(o => o.name === mesh.name).material, `${type}: disposing one boss leaves the next intact`);
    const counts = [0, 1, 2].map(level => { setModelLevel(body, level); return triangles(body); });
    assert.ok(counts[0] < 60000 && counts[1] < counts[0] * .5 && counts[2] < 9000, `${type}: ${counts}`);
    let draws = 0; body.traverse(o => { if (o.isMesh && o.visible) draws++; }); assert.ok(draws <= 10, `${type}: ${draws} draws`);
    animateCreatureModel(body, Math.PI / 2, true); assert.ok(body._strideMeshes.length > 0 && body._strideMeshes[0].morphTargetInfluences[0] > .9, `${type} walks`);
    animateCreatureModel(body, 0, false); assert.equal(body._strideMeshes[0].morphTargetInfluences[0], 0);
    const size = new THREE.Box3().setFromObject(body); assert.ok(Math.abs(size.min.y) < .25, `${type} stands on the ground (${size.min.y})`);
  }
  assert.ok(createBossBody('awakened_engineer').userData.phaseShield);
});
