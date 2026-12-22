import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createWaterMaterial, waterPlaneGeometry, updateWaterSurfaces, WATER_UNIFORMS } from '../js/graphics/WaterSurface.js';
import { AtmosphereState, atmosphereProfileFor } from '../js/engine/Atmosphere.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';

// Next-gen water (22 Dec 2026): physically plausible dielectric, shared animation, rain from the atmosphere.
test('water is a smooth dielectric with view-dependent opacity, one program per kind', () => {
  for (const kind of ['ocean', 'pool', 'puddle', 'river', 'fall']) {
    const material = createWaterMaterial(kind);
    assert.equal(material.metalness, 0, `${kind}: water is not a metal`);
    assert.ok(material.roughness <= .12 && material.transparent);
    assert.equal(material.customProgramCacheKey(), `water-${kind}`);
    const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    material.onBeforeCompile(shader);
    assert.ok(shader.fragmentShader.includes('wHeight(') && shader.fragmentShader.includes('uWaterRain'), `${kind}: waves and rain are compiled in`);
    assert.equal(shader.uniforms.uWaterTime, WATER_UNIFORMS.uWaterTime, 'all water shares one clock');
  }
  assert.equal(createWaterMaterial('fall').depthWrite, false, 'falls stay see-through'); assert.equal(createWaterMaterial('pool').depthWrite, true);
  assert.ok(waterPlaneGeometry(150, 170, 'ocean').attributes.position.count > 1000, 'the ocean has vertices for its swell');
  assert.equal(waterPlaneGeometry(10, 10, 'pool').attributes.position.count, 4);
});

test('rain rings and wind follow the live atmosphere', () => {
  const sky = new AtmosphereState(atmosphereProfileFor({ weatherType: 'rain', seed: 2 }, { stars: 0, clouds: .7 }));
  sky.setWeather('storm', { instant: true }); updateWaterSurfaces(4, sky, 'ultra');
  assert.ok(WATER_UNIFORMS.uWaterRain.value > .9); assert.equal(WATER_UNIFORMS.uWaterWind.value.x, sky.weather.wind);
  sky.setWeather('clear', { instant: true }); updateWaterSurfaces(5, sky, 'low');
  assert.equal(WATER_UNIFORMS.uWaterRain.value, 0); assert.equal(WATER_UNIFORMS.uWaterDetail.value, 0);
  updateWaterSurfaces(6, null); assert.equal(WATER_UNIFORMS.uWaterRain.value, 0, 'stations and the menu never rain on water');
});

test('the Val Verde coast and river use the shared water', () => {
  const scene = new THREE.Scene(), environment = new EnvironmentManager(scene);
  environment.buildLevelEnvironment(LEVELS_DATA.find(level => level.id === 'val_verde_jungle'));
  const kinds = new Set(); scene.traverse(node => { if (/^water-/.test(node.material?.name ?? '')) kinds.add(node.material.name); });
  assert.ok(kinds.has('water-river') && kinds.has('water-fall'), [...kinds].join(','));
  environment.clearEnvironment();
});
