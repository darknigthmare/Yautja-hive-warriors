import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LIVING, letLightIn } from '../js/graphics/SubsurfaceLight.js';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';

const compiled = material => { const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader }; material.onBeforeCompile(shader); return shader; };

test('light enters living matter without breaking what already patched the material', () => {
  let earlier = 0; const material = new THREE.MeshStandardMaterial(); material.onBeforeCompile = () => { earlier++; };
  const before = material.customProgramCacheKey(), [kind] = Object.keys(LIVING);
  letLightIn(material, kind); const shader = compiled(material);
  assert.equal(earlier, 1); assert.notEqual(shader.fragmentShader, THREE.ShaderLib.standard.fragmentShader); assert.notEqual(material.customProgramCacheKey(), before);
});

test('particles are drawn in batches: many drops, few meshes', () => {
  const scene = new THREE.Scene(), particles = new ParticleSystem(scene), start = scene.children.length;
  for (let i = 0; i < 20; i++) particles.emitBlood(new THREE.Vector3(i, 1, 0), 10);
  particles.update(1 / 60);
  assert.ok(particles.particles.length >= 60, `${particles.particles.length}`); assert.ok(scene.children.length - start <= 8, `${scene.children.length - start} objects`);
});
