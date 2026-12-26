/* Shared next-gen water (22 Dec 2026). A dielectric surface (metalness 0, low roughness) so the physical
 * BRDF gives real Fresnel reflections of the live sky probe; procedural wave normals scrolled by the wind,
 * rain-drop rings while it rains, view-dependent absorption colour and opacity, swell displacement on large
 * water, and a downward flow on waterfalls. One set of uniforms drives every water material. Visual choices,
 * not a fluid simulation. */
import * as THREE from 'three';
import { MIRROR, MIRROR_CODE } from './PlanarMirror.js';

export const WATER_UNIFORMS = Object.freeze({
  uWaterTime: { value: 0 }, uWaterWind: { value: new THREE.Vector2(3, 1.2) }, uWaterRain: { value: 0 }, uWaterDetail: { value: 1 }
});

const KINDS = Object.freeze({
  // deep/shallow: absorption colours seen straight down / at grazing angles. scale: wave length in world units.
  ocean: { deep: 0x0b3644, shallow: 0x2b7a83, roughness: .06, scale: .09, strength: .55, swell: .32, opacity: [.82, .98] },
  pool: { deep: 0x0d3a4a, shallow: 0x3c8f96, roughness: .05, scale: .35, strength: .35, swell: 0, opacity: [.62, .95], caustic: .55 },
  puddle: { deep: 0x1d2a2e, shallow: 0x51666b, roughness: .04, scale: .6, strength: .18, swell: 0, opacity: [.45, .92], caustic: .3 },
  river: { deep: 0x123c3a, shallow: 0x2c5f55, roughness: .07, scale: .4, strength: .34, swell: 0, opacity: [.7, .96], flow: [1, 0], caustic: .25 },
  fall: { deep: 0x9fd2dc, shallow: 0xe6f6f8, roughness: .12, scale: 1.4, strength: .7, swell: 0, opacity: [.55, .8], fall: true }
});

const COMMON = /* glsl */`
uniform float uWaterTime; uniform vec2 uWaterWind; uniform float uWaterRain; uniform float uWaterDetail;
uniform float uWaveScale; uniform float uWaveStrength; uniform vec3 uDeepColor; uniform vec3 uShallowColor;
uniform vec2 uFlow; uniform float uFall; uniform vec2 uOpacity;
varying vec3 vWaterWorld; varying vec2 vWaterUv;
float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(wHash(i), wHash(i + vec2(1, 0)), f.x), mix(wHash(i + vec2(0, 1)), wHash(i + vec2(1, 1)), f.x), f.y); }
// Height field: two wind-scrolled layers crossing at an angle plus a fine chop.
float wHeight(vec2 p) {
  vec2 wind = uWaterWind * 0.06 + uFlow;
  float h = wNoise(p + wind * uWaterTime) * 0.55 + wNoise(p * 1.9 - wind.yx * uWaterTime * 1.3 + 7.3) * 0.3;
  if (uWaterDetail > 0.5) h += wNoise(p * 4.3 + wind * uWaterTime * 2.1 + 3.1) * 0.15;
  return h;
}
`;

function rippleCode() {
  return /* glsl */`
  // Rain rings: one expanding ring per cell, phase-shifted per cell, only while it rains.
  vec2 rainNormal = vec2(0.0);
  if (uWaterRain > 0.02) {
    vec2 rp = vWaterWorld.xz * 1.6; vec2 cell = floor(rp), local = fract(rp) - 0.5;
    float seed = wHash(cell); float phase = fract(uWaterTime * (0.9 + seed) + seed * 7.0);
    float radius = phase * 0.55, d = length(local - (vec2(wHash(cell + 3.1), wHash(cell + 5.7)) - 0.5) * 0.5);
    float ring = smoothstep(0.06, 0.0, abs(d - radius)) * (1.0 - phase) * step(seed, uWaterRain);
    rainNormal = normalize(local + 1e-4) * ring * 0.9;
  }`;
}

/** A water material of `kind` (ocean, pool, puddle, river, fall). Extra options override the kind. */
export function createWaterMaterial(kind = 'pool', options = {}) {
  const spec = { ...(KINDS[kind] ?? KINDS.pool), ...options };
  const material = new THREE.MeshStandardMaterial({
    // Flat water writes depth so transparent decals below the surface stay underwater; falls stay see-through.
    name: `water-${kind}`, color: spec.deep, roughness: spec.roughness, metalness: 0, transparent: true, depthWrite: !spec.fall,
    side: spec.fall ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: 1.25
  });
  material.userData.water = { kind, swell: spec.swell };
  const local = {
    uWaveScale: { value: spec.scale }, uWaveStrength: { value: spec.strength },
    uDeepColor: { value: new THREE.Color(spec.deep) }, uShallowColor: { value: new THREE.Color(spec.shallow) },
    uFlow: { value: new THREE.Vector2(...(spec.flow ?? [0, 0])) }, uFall: { value: spec.fall ? 1 : 0 },
    uOpacity: { value: new THREE.Vector2(...spec.opacity) }, uSwell: { value: spec.swell }
  };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, WATER_UNIFORMS, MIRROR, local);
    shader.uniforms.uCaustic = { value: spec.caustic ?? 0 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${COMMON}\nuniform float uSwell;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 waterWorld = modelMatrix * vec4(transformed, 1.0);
        // Gentle swell on large water: two long crossing waves (vertical only, collision floor stays flat).
        if (uSwell > 0.0) { transformed.y += uSwell * (sin(waterWorld.x * 0.11 + uWaterTime * 0.9) * 0.6 + sin(waterWorld.z * 0.07 - uWaterTime * 0.7 + 1.3) * 0.4); }`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vWaterWorld = (modelMatrix * vec4(transformed, 1.0)).xyz; vWaterUv = uv;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${COMMON}\n${MIRROR_CODE}\nuniform float uCaustic; vec2 waterSlope = vec2(0.0);
// Light gathered by the waves on a shallow bed: bright thin lines that slide and break (after a formula by Dave Hoskins).
float caustics(vec2 p) {
  p = mod(p * 6.2831853, 6.2831853) - 250.0; vec2 i = p; float c = 1.0, t = uWaterTime * 0.55;
  for (int n = 0; n < 4; n++) { float a = t * (1.0 - 3.5 / float(n + 1)); i = p + vec2(cos(a - i.x) + sin(a + i.y), sin(a - i.y) + cos(a + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + a) / 0.005), p.y / (cos(i.y + a) / 0.005))); }
  return pow(abs(1.17 - pow(c / 4.0, 1.4)), 8.0);
}`)
      .replace('#include <opaque_fragment>', `{
          vec4 mirrored = mirrorAt(vWaterWorld, waterSlope * 0.35 * (1.0 - uFall)); float glance = 1.0 - clamp(abs(normalize(cameraPosition - vWaterWorld).y), 0.0, 1.0);
          float fresnel = (0.03 + 0.97 * pow(glance, 5.0)) * mirrored.a; outgoingLight = mix(outgoingLight - reflectedLight.indirectSpecular * mirrored.a, mirrored.rgb, fresnel); // Instead of the sky probe, not on top of it. diffuseColor.a = max(diffuseColor.a, fresnel);
        }
        #include <opaque_fragment>`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          // Falls scroll down their own surface; flat water samples the world plane.
          vec2 p = uFall > 0.5 ? vec2(vWaterUv.x * 6.0, vWaterUv.y * 10.0 + uWaterTime * 3.5) : vWaterWorld.xz * uWaveScale;
          float e = 0.08, h = wHeight(p);
          vec2 slope = vec2(wHeight(p + vec2(e, 0.0)) - h, wHeight(p + vec2(0.0, e)) - h) / e * uWaveStrength * 0.18;
          ${rippleCode()}
          slope += rainNormal * (1.0 - uFall); waterSlope = slope;
          // Perturb in view space: the surface's tangent plane is world xz for flat water.
          vec3 worldNormal = normalize(vec3(-slope.x, 1.0, -slope.y));
          vec3 perturbed = normalize((viewMatrix * vec4(worldNormal, 0.0)).xyz);
          normal = uFall > 0.5 ? normalize(normal + perturbed * 0.35) : perturbed;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          // Absorption: deep colour looking down, lighter scattering colour at grazing angles.
          vec3 viewDir = normalize(cameraPosition - vWaterWorld);
          float facing = clamp(abs(viewDir.y), 0.0, 1.0);
          diffuseColor.rgb = mix(uShallowColor, uDeepColor, pow(facing, 0.6));
          diffuseColor.a = mix(uOpacity.y, uOpacity.x, facing);
          // The bed is only seen looking down, and never far away, where the lines would only shimmer.
          if (uCaustic > 0.0) diffuseColor.rgb += (0.12 + uShallowColor) * min(caustics(vWaterWorld.xz * 0.16), 1.0) * uCaustic * pow(facing, 1.5) * exp(-length(cameraPosition - vWaterWorld) * 0.05);
        }`);
    material.userData.shader = shader;
  };
  material.customProgramCacheKey = () => `water-${kind}`;
  return material;
}

/** Large water needs vertices for the swell; small water keeps cheap geometry. */
export function waterPlaneGeometry(width, depth, kind = 'pool') {
  const segments = kind === 'ocean' ? [Math.min(96, Math.ceil(width / 3)), Math.min(96, Math.ceil(depth / 3))] : [1, 1];
  const geometry = new THREE.PlaneGeometry(width, depth, segments[0], segments[1]); geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Per frame: time, wind and rain from the live atmosphere (if any); detail follows the quality preset. */
export function updateWaterSurfaces(time, atmosphere = null, quality = 'balanced') {
  WATER_UNIFORMS.uWaterTime.value = time;
  const weather = atmosphere?.weather;
  if (weather) WATER_UNIFORMS.uWaterWind.value.set(weather.wind, weather.wind * .4);
  WATER_UNIFORMS.uWaterRain.value = weather ? Math.min(1, weather.precipitation * 1.2) : 0;
  WATER_UNIFORMS.uWaterDetail.value = quality === 'low' ? 0 : 1;
}
