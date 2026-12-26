import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { AIR, installAtmosphericShading, sunShadowRadius, updateAir } from '../js/graphics/AtmosphericShading.js';
import { PlanarMirror, MIRROR, noMirror } from '../js/graphics/PlanarMirror.js';
import { RENDER_QUALITY_PRESETS } from '../js/graphics/renderQuality.js';
import { PBR_SURFACE_TEXTURES } from '../js/graphics/SurfaceLibrary.js';
import { existsSync } from 'node:fs';

test('every lit material shares one set of air uniforms, even through the copies three makes', () => {
  installAtmosphericShading(); const once = THREE.ShaderChunk.shadowmap_pars_fragment; installAtmosphericShading();
  assert.equal(THREE.ShaderChunk.shadowmap_pars_fragment, once, 'a second call must not patch the chunks twice');
  for (const name of ['standard', 'physical', 'basic', 'lambert', 'phong', 'points', 'sprite']) {
    const copy = THREE.UniformsUtils.clone(THREE.ShaderLib[name].uniforms);
    updateAir({ sun: { x: 0, y: 1, z: 0 }, light: { r: 1, g: .5, b: .25 }, mist: .02 });
    assert.equal(copy.uAirLight.value, AIR.uAirLight.value, name); assert.equal(copy.uAirLight.value.w, .02);
  }
});

test('soft shadows stay on High and Ultra, and their marker value never falls to the plain filter', () => {
  assert.ok(sunShadowRadius({ left: -36, right: 36, near: 1, far: 160 }) > 2);
  assert.deepEqual(Object.entries(RENDER_QUALITY_PRESETS).filter(([, p]) => p.softShadows).map(([name]) => name), ['high', 'ultra']);
  assert.deepEqual(Object.entries(RENDER_QUALITY_PRESETS).filter(([, p]) => p.mirror).map(([name]) => name), ['ultra']);
});

test('the mirror reflects the nearest visible water below the eye and leaves the scene as it was', () => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 2, .1, 200), mirror = new PlanarMirror();
  const pool = (y, z, kind = 'pool') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial()); m.material.userData.water = { kind }; m.position.set(0, y, z); scene.add(m); return m; };
  const near = pool(.2, -10), far = pool(.5, -40); pool(1, -4, 'fall'); scene.updateMatrixWorld(true);
  camera.position.set(0, 3, 0); camera.lookAt(0, 0, -20);
  assert.equal(mirror.choose(scene, camera, false, 1), .2); near.visible = false; assert.equal(mirror.choose(scene, camera, false, .1), .5); near.visible = true;
  let seen = null; const renderer = { shadowMap: { autoUpdate: true }, getRenderTarget: () => null, setRenderTarget() {}, clear() {}, render: (_, eye) => { seen = { eye, water: near.visible || far.visible, strength: MIRROR.uMirrorAt.value.x }; } };
  mirror.render(renderer, scene, camera, .2, 200, 100);
  assert.ok(Math.abs(seen.eye.position.y + 2.6) < 1e-9); assert.deepEqual([seen.water, seen.strength], [false, 0], 'the water must not reflect itself');
  assert.ok(near.visible && far.visible && renderer.shadowMap.autoUpdate); assert.deepEqual(MIRROR.uMirrorAt.value.toArray(), [1, .2, 0]);
  // A light above the water is found in the reflection exactly where the ray from the eye bounces off the surface.
  const project = v => { const p = new THREE.Vector4(v.x, v.y, v.z, 1).applyMatrix4(MIRROR.uMirrorMatrix.value); return [p.x / p.w, p.y / p.w]; };
  const eye = camera.position, lamp = new THREE.Vector3(3, 4.2, -30), t = (eye.y - .2) / (eye.y - .2 + lamp.y - .2), bounce = new THREE.Vector3(eye.x + (lamp.x - eye.x) * t, .2, eye.z + (lamp.z - eye.z) * t);
  project(lamp).forEach((v, i) => assert.ok(Math.abs(v - project(bounce)[i]) < 1e-6)); assert.ok(project(bounce).every(v => v > 0 && v < 1));
  noMirror(); assert.equal(MIRROR.uMirrorAt.value.x, 0); mirror.dispose();
});

test('the occlusion maps named by the world surfaces are shipped', () => {
  const maps = Object.values(PBR_SURFACE_TEXTURES).map(set => set.aoMap).filter(Boolean); assert.ok(maps.length >= 6);
  for (const path of maps) assert.ok(existsSync(`public${path}`), path);
});
