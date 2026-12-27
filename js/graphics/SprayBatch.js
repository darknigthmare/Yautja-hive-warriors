/* Every flying particle in one draw call: each instance is four soft quads turned to the camera (the drop and three
 * smaller ones that leave it), stretched along its flight. Drops are lit and shiny, sparks are streaks that only add
 * light, vapours are lit puffs that swell and tear. Positions stay on the CPU, where the rules of the game move them. */
import * as THREE from 'three';

export const SPRAY = Object.freeze({ drop: 0, spark: 1, puff: 2 });
const VERTEX = /* glsl */`
attribute vec3 iAt; attribute vec3 iSpeed; attribute vec3 iColor; attribute vec4 iLook; // kind, size, age 0..1, seed
attribute float part;
varying vec2 vUv2; varying vec3 vPaint; varying vec4 vLook; varying vec3 vSun; varying vec3 vAmbient; varying float vPart; varying float vSeed;
#include <common>
#include <fog_pars_vertex>
#include <lights_pars_begin>
vec3 hash3(float n) { return fract(sin(vec3(n, n + 1.7, n + 3.1)) * vec3(43758.5453, 22578.1459, 19642.3490)); }
void main() {
  float kind = iLook.x, size = iLook.y, age = iLook.z, seed = iLook.w; vec3 stray = hash3(seed * 91.7 + part * 7.3) * 2. - 1.;
  vec3 at = iAt; float s = size;
  if (part > 0.) { s *= kind > 1.5 ? .62 + .3 * stray.x : .28 + .22 * abs(stray.x); at += stray * (kind > 1.5 ? size * .75 : .12 + age * (kind > .5 ? 1.1 : .85)); if (kind < .5) at.y -= age * .25; }
  s *= kind > 1.5 ? .9 + age * 2.6 : kind > .5 ? 1. - age * .7 : 1.05 - age * .45;
  vec4 eye = viewMatrix * vec4(at, 1.); vec3 flight = mat3(viewMatrix) * iSpeed;
  float quick = length(flight.xy); vec2 along = quick > .4 ? flight.xy / quick : vec2(0., 1.); float reach = kind > 1.5 ? 1. : kind > .5 ? 1. + min(quick * .32, 7.) : 1. + min(quick * .13, 2.2);
  if (kind > 1.5) { float turn = seed * 40. + part * 2. + age * (stray.z * 1.4); along = vec2(cos(turn), sin(turn)); }
  float thin = kind > .5 && kind < 1.5 ? .32 : 1.; vec2 corner = position.xy;
  eye.xy += (along * corner.y * reach + vec2(along.y, -along.x) * corner.x * thin) * s;
  vUv2 = corner; vPaint = iColor; vLook = vec4(kind, reach, age, s); vPart = part; vSeed = seed;
  vAmbient = ambientLightColor; vSun = vec3(0.);
  #if NUM_HEMI_LIGHTS > 0
  vAmbient += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, .65);
  #endif
  #if NUM_DIR_LIGHTS > 0
  vSun = directionalLights[0].color * (.35 + .65 * pow(saturate(dot(normalize(eye.xyz), directionalLights[0].direction)), 2.) * step(1.5, kind) + .3 * step(kind, .5));
  #endif
  vec4 mvPosition = eye; gl_Position = projectionMatrix * eye;
  #include <fog_vertex>
}`, FRAGMENT = /* glsl */`
varying vec2 vUv2; varying vec3 vPaint; varying vec4 vLook; varying vec3 vSun; varying vec3 vAmbient; varying float vPart; varying float vSeed;
#include <common>
#include <fog_pars_fragment>
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
void main() {
  float r = length(vUv2), kind = vLook.x, age = vLook.z, a; if (r >= 1.) discard; vec3 light = (vAmbient + vSun) * RECIPROCAL_PI, c;
  if (kind < .5) { // A drop: tapered behind, round in front, wet.
    float taper = mix(1., .45 + .55 * saturate(vUv2.y * .5 + .5), saturate(vLook.y - 1.)), edge = length(vec2(vUv2.x / taper, vUv2.y)); if (edge >= 1.) discard;
    vec3 n = vec3(vUv2.x / taper, vUv2.y, sqrt(max(0., 1. - edge * edge))); float glow = max(0., max(vPaint.g - max(vPaint.r, vPaint.b), 0.)); // Only the green bloods shine by themselves.
    c = vPaint * (light * (.55 + .65 * saturate(n.y * .6 + n.z * .5)) + glow * (.32 + .4 * n.z)) + vSun * RECIPROCAL_PI * pow(saturate(dot(n, normalize(vec3(-.35, .6, .72)))), 40.) * 1.6; a = smoothstep(1., .72, edge) * smoothstep(1., .8, age);
  } else if (kind < 1.5) { // A spark: white heart, coloured tail, light only.
    float body = pow(1. - r, 1.8); c = (vPaint * 2.6 * body + vec3(2.4) * pow(body, 4.)) * (1. - age * age); a = 0.;
  } else { // A puff, torn by two octaves of noise.
    float torn = noise(vUv2 * 1.9 + vSeed * 57. + vPart * 9.) * .65 + noise(vUv2 * 4.7 - vSeed * 31. + age) * .35; a = smoothstep(1., .1, r) * smoothstep(.18 + age * .45, .8, torn + (1. - r) * .4) * .5 * (1. - age) * smoothstep(0., .08, age);
    c = vPaint * light * 1.5 * (.75 + .35 * vUv2.y);
  }
  vec4 out4 = vec4(c * mix(a, 1., step(.5, kind) * step(kind, 1.5)), a);
  #ifdef USE_FOG
  #ifdef FOG_EXP2
  float veil = 1. - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
  #else
  float veil = smoothstep(fogNear, fogFar, vFogDepth);
  #endif
  out4.rgb = mix(out4.rgb, fogColor * out4.a, veil);
  #endif
  gl_FragColor = out4;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class SprayBatch {
  constructor(capacity) {
    const g = new THREE.InstancedBufferGeometry(), corners = [], parts = [], index = [];
    for (let part = 0; part < 4; part++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { corners.push(x, y, 0); parts.push(part); } index.push(...[0, 1, 2, 0, 2, 3].map(i => i + part * 4)); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(parts, 1)); g.setIndex(index); g.instanceCount = 0;
    this.slots = Object.fromEntries([['iAt', 3], ['iSpeed', 3], ['iColor', 3], ['iLook', 4]].map(([name, size]) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(capacity * size), size).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return [name, a]; }));
    const material = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, lights: true, fog: true, transparent: true, depthWrite: false, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]),
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation }); // Written premultiplied: alpha 0 adds light, alpha 1 covers.
    this.capacity = capacity; this.mesh = new THREE.Mesh(g, material); this.mesh.name = 'particle-spray'; this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; this.mesh.raycast = () => {};
  }
  write(particles) {
    const { iAt, iSpeed, iColor, iLook } = this.slots, count = Math.min(this.capacity, particles.length);
    for (let i = 0; i < count; i++) {
      const { mesh: grain, velocity, life, maxLife } = particles[i], c = grain.material.color;
      iAt.setXYZ(i, grain.position.x, grain.position.y, grain.position.z); iSpeed.setXYZ(i, velocity.x, velocity.y, velocity.z); iColor.setXYZ(i, c.r, c.g, c.b); iLook.setXYZW(i, grain.kind, grain.size, 1 - life / maxLife, grain.seed);
    }
    for (const slot of [iAt, iSpeed, iColor, iLook]) { slot.clearUpdateRanges(); slot.addUpdateRange(0, count * slot.itemSize); slot.needsUpdate = count > 0; }
    this.mesh.geometry.instanceCount = count; this.mesh.visible = count > 0;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

let splats = null, burn = null;
/** A burn: no outline, a ragged heart that fades out. */
export function burnMask() {
  if (burn) return burn; const N = 64, data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / (N - 1) * 2 - 1, v = y / (N - 1) * 2 - 1, a = Math.atan2(v, u), r = Math.hypot(u, v) * (1 + .12 * Math.sin(a * 7 + 1) + .08 * Math.sin(a * 13)); data.fill(Math.round(255 * Math.max(0, Math.min(1, 1.15 - r * 1.3)) ** 1.5), (y * N + x) * 4, (y * N + x) * 4 + 4); }
  burn = new THREE.DataTexture(data, N, N); burn.magFilter = burn.minFilter = THREE.LinearFilter; burn.needsUpdate = true; return burn;
}
/** The outline of spilt liquid: a pool with fingers and drops thrown around it, for the alpha of a flat disc. */
export function splatMask() {
  if (splats) return splats; const N = 128, data = new Uint8Array(N * N * 4), random = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const drops = Array.from({ length: 16 }, (_, i) => { const a = random(i) * Math.PI * 2, r = .58 + random(i + 40) * .32; return [Math.cos(a) * r, Math.sin(a) * r, .03 + random(i + 80) * .07]; });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / (N - 1) * 2 - 1, v = y / (N - 1) * 2 - 1, r = Math.hypot(u, v), a = Math.atan2(v, u);
    const reach = .5 + .1 * Math.sin(a * 3 + 1) + .08 * Math.sin(a * 5 + 2.4) + .13 * Math.max(0, Math.sin(a * 9 + 1.3 * Math.sin(a * 2))) ** 3;
    let fill = (reach - r) / .06; for (const [cx, cy, s] of drops) fill = Math.max(fill, (s - Math.hypot(u - cx, v - cy)) / .03);
    data.fill(Math.round(255 * Math.min(1, Math.max(0, fill))), (y * N + x) * 4, (y * N + x) * 4 + 4);
  }
  splats = new THREE.DataTexture(data, N, N); splats.magFilter = THREE.LinearFilter; splats.minFilter = THREE.LinearMipmapLinearFilter; splats.generateMipmaps = true; splats.needsUpdate = true; return splats;
}
