/* Physical sky for planetary hunts (22 Dec 2026). Preetham daylight model from three r160 (Sky.SkyShader)
 * plus: a raymarched cloud deck (1.5-4 km) lit by the sun with Beer-Lambert extinction, a powder term and a
 * dual Henyey-Greenstein phase; moon and stars at night; a per-world tint for alien skies. CLOUD_STEPS = 0
 * keeps a cheap 2D cloud layer for lighter presets. Values are visual choices, not a measured atmosphere. */
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';

const CLOUD_CODE = /* glsl */`
uniform float cloudCover; uniform float cloudDensity; uniform vec2 windOffset; uniform float time;
uniform vec3 sunColor; uniform vec3 skyAmbient; uniform vec3 moonDirection; uniform float nightFactor;
uniform float starAmount; uniform vec3 tint; uniform float tintAmount; uniform float skyBrightness; uniform float lightning;
uniform vec3 groundColor; uniform vec3 hazeColor; uniform float hazeAmount;
float sHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float sNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sHash(i), sHash(i + vec3(1,0,0)), f.x), mix(sHash(i + vec3(0,1,0)), sHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(sHash(i + vec3(0,0,1)), sHash(i + vec3(1,0,1)), f.x), mix(sHash(i + vec3(0,1,1)), sHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float sFbm(vec3 p, int octaves) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { if (i >= octaves) break; s += a * sNoise(p); p *= 2.03; a *= 0.5; } return s; }
float hgPhase2(float c, float g) { float g2 = g * g; return (1.0 - g2) / (12.566 * pow(1.0 + g2 - 2.0 * g * c, 1.5)); }
// Cloud density at p (km above the camera's ground): rounded base, tapered top, coverage threshold, eroded edges.
float cloudAt(vec3 p, int octaves) {
  float h = (p.y - 1.5) / 2.5;
  if (h < 0.0 || h > 1.0) return 0.0;
  float shape = smoothstep(0.0, 0.18, h) * smoothstep(1.0, 0.5, h);
  vec3 q = vec3(p.x + windOffset.x * 0.001, p.y, p.z + windOffset.y * 0.001) * 0.32;
  float base = sFbm(q, octaves);
  float d = clamp((base - (1.0 - cloudCover) * 0.62 - 0.18) / 0.32, 0.0, 1.0) * shape;
  if (octaves > 2 && d > 0.0) d -= (1.0 - d) * sNoise(q * 4.7 + time * 0.01) * 0.3;
  return max(d, 0.0) * cloudDensity;
}
// Returns rgb in-scattered light and a transmittance in a.
vec4 cloudLayer(vec3 dir, vec3 sunDir) {
  if (dir.y < 0.015 || cloudCover < 0.02) return vec4(0.0, 0.0, 0.0, 1.0);
  float cosA = dot(dir, sunDir);
  float phase = mix(hgPhase2(cosA, 0.62), hgPhase2(cosA, -0.2), 0.35) * 9.0;
#if CLOUD_STEPS > 0
  float t0 = 1.5 / dir.y, t1 = min(4.0 / dir.y, t0 + 14.0), stepLen = (t1 - t0) / float(CLOUD_STEPS);
  float jitter = sHash(vec3(gl_FragCoord.xy, fract(time)));
  float T = 1.0; vec3 L = vec3(0.0);
  for (int i = 0; i < CLOUD_STEPS; i++) {
    vec3 p = dir * (t0 + (float(i) + jitter) * stepLen);
    float d = cloudAt(p, 3);
    if (d > 0.004) {
      float shadow = 0.0;
      for (int j = 1; j <= LIGHT_STEPS; j++) shadow += cloudAt(p + sunDir * (0.32 * float(j)), 2);
      float sunT = exp(-shadow * 1.9);
      float powder = 1.0 - exp(-d * 9.0);
      vec3 light = sunColor * sunT * phase * powder + skyAmbient * (0.55 + 0.45 * (p.y - 1.5) / 2.5) + lightning * vec3(0.75, 0.82, 1.0);
      float stepT = exp(-d * stepLen * 5.5);
      L += T * light * (1.0 - stepT); T *= stepT;
      if (T < 0.03) break;
    }
  }
  float fade = exp(-t0 * 0.045);
  return vec4(L * fade, mix(1.0, T, fade));
#else
  vec2 uv = dir.xz / max(0.08, dir.y) * 0.6 + windOffset * 0.0004;
  float n = sFbm(vec3(uv, time * 0.004), 3);
  float c = smoothstep(0.62 - cloudCover * 0.45, 0.88 - cloudCover * 0.3, n) * smoothstep(0.015, 0.2, dir.y) * min(1.0, cloudDensity * 1.4);
  vec3 light = sunColor * (0.35 + phase * 0.6) * (1.0 - 0.6 * cloudCover) + skyAmbient + lightning * vec3(0.75, 0.82, 1.0) * c;
  return vec4(light * c, 1.0 - c);
#endif
}
`;

const COMPOSITE = /* glsl */`
      vec3 sky = retColor * skyBrightness;
      sky = mix(sky, sky * tint * 1.7, tintAmount);
      // Below the horizon: ground bounce instead of the clamped horizon colour.
      sky = mix(sky, groundColor * (0.25 + 0.75 * skyBrightness), smoothstep(0.0, -0.08, direction.y));
      // Night: moon disc and stars fade in as the sun sets and fade behind clouds.
      float moonDisc = smoothstep(0.99955, 0.99975, dot(direction, normalize(moonDirection))) * step(0.0, moonDirection.y);
      vec2 starUV = vec2(atan(direction.x, direction.z), asin(clamp(direction.y, -1.0, 1.0))) * vec2(220.0, 150.0);
      vec2 cell = floor(starUV); vec2 point = fract(starUV) - 0.5;
      float sparkle = step(0.991, sHash(vec3(cell, 3.0))) * (1.0 - smoothstep(0.02, 0.1, length(point)));
      vec3 nightSky = vec3(0.006, 0.010, 0.022) + vec3(0.7, 0.8, 1.0) * sparkle * starAmount * smoothstep(0.05, 0.5, direction.y) + vec3(0.85, 0.88, 0.95) * moonDisc;
      sky += nightSky * nightFactor;
      vec4 clouds = cloudLayer(direction, normalize(vSunDirection));
      sky = sky * clouds.a + clouds.rgb;
      // The far ground fades into this haze: the sky meets it in the same colour.
      sky = mix(sky, hazeColor, hazeAmount * smoothstep(0.24, 0.0, direction.y));
      gl_FragColor = vec4(sky, 1.0);`;

/** A physical sky material. `cloudSteps` 0 = 2D clouds; `lightSteps` samples toward the sun per cloud step. */
export function createPhysicalSkyMaterial({ cloudSteps = 0, lightSteps = 3 } = {}) {
  const shader = Sky.SkyShader;
  const fragmentShader = shader.fragmentShader
    .replace('void main() {', `${CLOUD_CODE}\nvoid main() {`)
    .replace('gl_FragColor = vec4( retColor, 1.0 );', COMPOSITE);
  if (fragmentShader === shader.fragmentShader || !fragmentShader.includes('cloudLayer(direction')) throw new Error('Sky shader layout changed');
  const material = new THREE.ShaderMaterial({
    name: 'PhysicalSky', side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false,
    defines: { CLOUD_STEPS: Math.max(0, Math.floor(cloudSteps)), LIGHT_STEPS: Math.max(1, Math.floor(lightSteps)) },
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsUtils.clone(shader.uniforms), {
      cloudCover: { value: .4 }, cloudDensity: { value: .7 }, windOffset: { value: new THREE.Vector2() }, time: { value: 0 },
      sunColor: { value: new THREE.Color(1, .96, .9) }, skyAmbient: { value: new THREE.Color(.25, .3, .38) },
      moonDirection: { value: new THREE.Vector3(0, -1, 0) }, nightFactor: { value: 0 }, starAmount: { value: 1 },
      tint: { value: new THREE.Color(1, 1, 1) }, tintAmount: { value: 0 }, skyBrightness: { value: 1 }, lightning: { value: 0 },
      groundColor: { value: new THREE.Color(.12, .12, .1) }, hazeColor: { value: new THREE.Color(.5, .55, .6) }, hazeAmount: { value: 0 }
    }]),
    vertexShader: shader.vertexShader, fragmentShader
  });
  material.uniforms.mieDirectionalG.value = .8;
  return material;
}
