import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { DETAIL_DISTANCES, detailLevelAt, levelsOf } from '../js/graphics/ModelDetail.js';
import { updateCreatureDetail } from '../js/graphics/CreatureModels.js';
import { createHonorGuardModel, createHoundModel, createSharedMarineModel, createSyntheticModel, createWorkingJoeModel } from '../js/graphics/SupportModels.js';
import { decimate } from '../js/graphics/MeshDecimate.js';

const triangles = root => { let sum = 0; root.traverse(mesh => { if (mesh.isMesh) sum += (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3 * (mesh.count ?? 1); }); return sum; };

test('an actor standing on a boundary does not flicker between two levels', () => {
  const [near] = DETAIL_DISTANCES;
  assert.equal(detailLevelAt(near * 1.03, 0), 0); assert.equal(detailLevelAt(near * 1.03, 1), 1);
  assert.equal(detailLevelAt(near * .97, 1), 1); assert.equal(detailLevelAt(near * .9, 1), 0);
  assert.equal(detailLevelAt(500, 0), 2); assert.equal(detailLevelAt(0, 2), 0);
});

test('every support body lightens with distance, keeps its outline and comes back whole', () => {
  for (const build of [() => createSharedMarineModel('smartgunner'), createSyntheticModel, createWorkingJoeModel, () => createHonorGuardModel(0), () => createHoundModel()]) {
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(), actor = build(), twin = build(); scene.add(actor);
    const full = triangles(actor), box = new THREE.Box3().setFromObject(actor), counts = [];
    for (const z of [22, 60, 2]) { actor.position.z = z; updateCreatureDetail(scene, [camera]); counts.push(triangles(actor));
      actor.position.z = 0; const now = new THREE.Box3().setFromObject(actor);
      for (const edge of ['min', 'max']) assert.ok(now[edge].distanceTo(box[edge]) < .2, `${actor.name} at ${z} m keeps its size`); }
    assert.ok(counts[0] < full * .4, `${actor.name} middle level ${counts[0]}/${full}`); assert.ok(counts[1] < full * .2, `${actor.name} light level ${counts[1]}/${full}`);
    assert.equal(counts[2], full); assert.equal(triangles(twin), full, 'another actor keeps its own level');
    actor.traverse(mesh => { if (mesh.morphTargetInfluences) assert.ok(levelsOf(mesh.geometry).every(level => level.morphAttributes.position.length === 2)); });
  }
});

test('edge collapse keeps a closed body closed', () => {
  const mesh = { positions: [], colors: [], parts: [], triangles: [] }, ids = new Map();
  const fine = new THREE.SphereGeometry(1, 24, 16), p = fine.attributes.position;
  const id = i => { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); if (!ids.has(key)) { ids.set(key, mesh.parts.length); mesh.positions.push(p.getX(i), p.getY(i), p.getZ(i)); mesh.colors.push(1, 1, 1); mesh.parts.push(0); } return ids.get(key); };
  for (let i = 0; i < fine.index.count; i += 3) { const t = [0, 1, 2].map(k => id(fine.index.getX(i + k))); if (new Set(t).size === 3) mesh.triangles.push(...t); }
  const [light] = decimate(mesh, [{ triangles: 120, piece: 0 }]), edges = new Map();
  assert.ok(light.triangles.length / 3 <= 120 && light.triangles.length / 3 > 100);
  for (let t = 0; t < light.triangles.length; t += 3) for (let k = 0; k < 3; k++) { const key = [light.triangles[t + k], light.triangles[t + (k + 1) % 3]].sort((a, b) => a - b).join(); edges.set(key, (edges.get(key) ?? 0) + 1); }
  assert.ok([...edges.values()].every(count => count === 2));
});
