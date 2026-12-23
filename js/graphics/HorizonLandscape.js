/* Shapes and lit windows of what closes the view beyond the playable ground. Unit shapes (1×1×1, centred),
 * scaled per instance: three outlines per world, so that a skyline is not one block repeated. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const wave = (x, z, seed) => Math.sin(x * 5.1 + seed) * .5 + Math.sin(z * 7.3 - seed * 1.7) * .3 + Math.sin((x + z) * 12.7 + seed * 2.3) * .2;
const merged = parts => { const result = mergeGeometries(parts.map(part => part.index ? part.toNonIndexed() : part)); parts.forEach(part => part.dispose()); return result; };
const block = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y - .5 + h / 2, z);

function tower(variant) {
  if (variant === 0) return merged([block(1, .62, 1, 0, 0, 0), block(.78, .24, .78, 0, .62, 0), block(.5, .1, .52, .05, .86, 0), block(.03, .14, .03, .12, .92, .1), block(.16, .03, .3, -.2, .86, .1)]);
  if (variant === 1) return merged([block(.62, 1, .92, -.17, 0, 0), block(.34, .74, 1, .32, 0, 0), block(.2, .05, .4, -.2, 1, -.1), block(1.04, .06, 1.06, 0, .3, 0), block(.02, .2, .02, -.3, 1, .2)]);
  return merged([block(1, .3, 1, 0, 0, 0), block(.72, .58, .72, 0, .3, 0), ...[-1, 1].flatMap(a => [-1, 1].map(b => block(.12, .94, .12, a * .38, 0, b * .38))), block(.4, .1, .4, 0, .88, 0)]);
}
/** A mountain with ridges and gullies instead of a smooth cone. */
function ridge(variant, sharp) {
  const geometry = new THREE.PlaneGeometry(2, 2, 11, 11).rotateX(-Math.PI / 2), p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), angle = Math.atan2(z, x), crest = 1 - Math.abs(Math.sin(angle * (2 + variant % 2) + variant * 1.3 + r)) * .34 * Math.min(1, r * 2);
    p.setY(i, Math.max(-.02, Math.pow(Math.max(0, 1 - r / .98), sharp) * crest + wave(x, z, variant * 3 + 1) * .09 * Math.min(1, r * 3) * Math.max(0, 1 - r)) - .5);
  }
  geometry.computeVertexNormals();
  const index = geometry.index.array, kept = []; // The flat corners of the sheet lie under the ground.
  for (let i = 0; i < index.length; i += 3) if ([0, 1, 2].some(k => p.getY(index[i + k]) > -.5)) kept.push(index[i], index[i + 1], index[i + 2]);
  geometry.setIndex(kept); return geometry.toNonIndexed();
}
/** Wooded hill: twenty-one triangles, since forests are already at their geometry budget. */
function hill(variant) {
  const geometry = new THREE.ConeGeometry(.78, 1, 7, 2, true), p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); if (r < .01) { p.setX(i, .08 * (variant - 1)); continue; } const k = (y > -.4 ? 1.35 : 1) * (1 + Math.sin(a * 2 + variant * 2.1) * .16); p.setXYZ(i, x * k, y + (y > -.4 ? Math.sin(a * 3 + variant) * .1 : 0), z * k); }
  geometry.computeVertexNormals();
  const index = [...geometry.index.array], kept = []; // The tip repeats one point: its empty triangles are dropped.
  for (let i = 0; i < index.length; i += 3) if (new THREE.Triangle(...[0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, index[i + k]))).getArea() > 1e-4) kept.push(...index.slice(i, i + 3));
  geometry.setIndex(kept); return geometry.toNonIndexed();
}
function mesa(variant) {
  const geometry = new THREE.CylinderGeometry(.62, 1, 1, 26, 7), p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < .05) continue; const a = Math.atan2(z, x), k = 1 + wave(a, y * .4, variant * 4) * .13 + (Math.round((y + .5) * 7) % 2 ? .035 : 0); p.setXYZ(i, x * k, y, z * k * (variant === 1 ? .7 : 1)); }
  geometry.computeVertexNormals(); return geometry.toNonIndexed();
}
/** Broken rock standing at the edge of a front: few triangles, no two sides alike. */
function crag(variant) {
  const geometry = new THREE.CylinderGeometry(.12, .72, 1, 9, 5), p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < .01) continue; const a = Math.atan2(z, x), k = 1 + Math.sin(a * 3 + variant * 2 + y * 4) * .2 + Math.sin(a * 5 - y * 9 + variant) * .12, lean = (y + .5) * (.16 + variant * .06); p.setXYZ(i, x * k + lean, y + Math.sin(a * 2 + variant) * .05 * (y + .5), z * k - lean * .5); }
  const flat = geometry.toNonIndexed(); geometry.dispose(); flat.computeVertexNormals(); return flat;
}
const pilaster = variant => merged([block(1.5, .1, 1.5, 0, 0, 0), block(1.15, .72, 1.15, 0, .1, 0), block(1.35, .06, 1.35, 0, variant === 1 ? .4 : .62, 0), block(.9, .1, .9, 0, .82, 0), ...(variant === 2 ? [block(.5, .08, .5, .1, .92, 0)] : [new THREE.ConeGeometry(.62, .12, 4).rotateY(Math.PI / 4).translate(0, .48, 0)])]);
function spire(variant) { // Resin grown in twisted strands around a hollow core.
  const parts = []; const strands = 4 + variant;
  for (let s = 0; s < strands; s++) {
    const phase = s / strands * Math.PI * 2, tall = 1 - (s * 7 % 4) * .13, points = Array.from({ length: 7 }, (_, i) => { const t = i / 6, a = phase + t * (1.3 + variant * .5), r = .62 * (1 - t) ** 1.3 + .06; return new THREE.Vector3(Math.sin(a) * r, t * tall - .5, Math.cos(a) * r); });
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, .2, 6), p = tube.attributes.position;
    for (let i = 0; i < p.count; i++) { const at = Math.floor(i / 7) / 12, c = new THREE.CatmullRomCurve3(points).getPointAt(Math.min(1, at)), k = 1.15 - at * .95; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, p.getY(i), c.z + (p.getZ(i) - c.z) * k); }
    tube.computeVertexNormals(); parts.push(tube);
  }
  return merged(parts);
}
export const HORIZON_VARIANTS = 3;
export function horizonGeometry(kind, variant) { return kind === 'tower' ? tower(variant) : kind === 'mesa' ? mesa(variant) : kind === 'spire' ? spire(variant) : kind === 'crag' ? crag(variant) : kind === 'pilaster' ? pilaster(variant) : kind === 'hill' ? hill(variant) : ridge(variant, 1.25); }

/** Rows of windows by storey, some lit, some dark, some blue with screens; read from the position, no texture. */
export function lightWindows(material, color, { storey = 3.6, bay = 2.5, lit = .3, strength = .85 } = {}) {
  const before = material.onBeforeCompile?.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before?.(shader, renderer);
    shader.uniforms.windowColor = { value: new THREE.Color(color) };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFacade; varying vec3 vFacadeNormal;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 facadeMatrix = modelMatrix;
      #ifdef USE_INSTANCING
        facadeMatrix = modelMatrix * instanceMatrix;
      #endif
      vFacade = (facadeMatrix * vec4(transformed, 1.0)).xyz; vFacadeNormal = normalize(mat3(facadeMatrix) * (normal / max(vec3(dot(facadeMatrix[0].xyz, facadeMatrix[0].xyz), dot(facadeMatrix[1].xyz, facadeMatrix[1].xyz), dot(facadeMatrix[2].xyz, facadeMatrix[2].xyz)), vec3(1e-6))));`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFacade; varying vec3 vFacadeNormal; uniform vec3 windowColor;\nfloat facadeHash(vec2 p){ return fract(sin(dot(p, vec2(41.31, 289.17))) * 43758.5453); }')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (abs(vFacadeNormal.y) < 0.4 && vFacade.y > 2.0) {
        vec2 grid = vec2((abs(vFacadeNormal.x) > abs(vFacadeNormal.z) ? vFacade.z : vFacade.x) / ${bay.toFixed(2)}, vFacade.y / ${storey.toFixed(2)});
        vec2 room = floor(grid), pane = fract(grid), soft = fwidth(grid) * 0.75 + 0.02;
        float shape = smoothstep(0.16 - soft.x, 0.16 + soft.x, pane.x) * (1.0 - smoothstep(0.84 - soft.x, 0.84 + soft.x, pane.x)) * smoothstep(0.3 - soft.y, 0.3 + soft.y, pane.y) * (1.0 - smoothstep(0.78 - soft.y, 0.78 + soft.y, pane.y));
        float pick = facadeHash(room + floor(vFacade.xz * 0.02)), on = step(1.0 - ${lit.toFixed(2)}, pick), blur = clamp(max(fwidth(grid.x), fwidth(grid.y)) * 1.4 - 0.4, 0.0, 1.0);
        vec3 tint = mix(windowColor, vec3(0.62, 0.8, 1.0), step(0.93, facadeHash(room.yx + 7.0)));
        totalEmissiveRadiance += tint * mix(shape * on * (0.45 + 0.55 * facadeHash(room + 3.0)), ${(lit * .28).toFixed(3)}, blur) * ${strength.toFixed(2)};
        diffuseColor.rgb *= mix(1.0 - shape * 0.55, 0.75, blur);
      }`);
  };
  const key = material.customProgramCacheKey?.bind(material); material.customProgramCacheKey = () => `${key?.() ?? ''}|windows-${storey}-${bay}-${lit}-${strength}`;
  return material;
}

/** Light received from the lamps of the place itself, stored per vertex: no real-time light is added. */
export function receiveBakedLight(material) {
  const before = material.onBeforeCompile?.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before?.(shader, renderer);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bakedLight; varying vec3 vBakedLight;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBakedLight = bakedLight;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBakedLight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vBakedLight;');
  };
  const key = material.customProgramCacheKey?.bind(material); material.customProgramCacheKey = () => `${key?.() ?? ''}|baked-light`;
  return material;
}
