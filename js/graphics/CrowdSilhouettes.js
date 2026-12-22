/* Crowd bodies baked from the game's own sculpted models.
 * One merged, vertex-coloured geometry per silhouette and level of detail; walking,
 * attacking and tail motion run in the vertex shader, so a thousand soldiers need no
 * skeleton. These are economical LODs of adapted models, not certified 1:1 assets.
 */
import * as THREE from 'three';
import { createCreatureModel } from './CreatureModels.js';
import { createHonorGuardModel, createSharedMarineModel, createSyntheticModel, createWorkingJoeModel } from './SupportModels.js';

/** build: source model; swing: arm amplitude; hip: leg pivot height; lunge: reach of the attack pose. */
export const CROWD_SILHOUETTES = Object.freeze({
  warrior: { species: 'xenomorph', build: () => createCreatureModel('warrior'), hip: 1.7, swing: .5, lunge: 1, lean: .5 },
  runner: { species: 'xenomorph', build: () => createCreatureModel('runner'), hip: 1.2, swing: .7, lunge: 1, lean: .3 },
  praetorian: { species: 'xenomorph', build: () => createCreatureModel('praetorian'), hip: 2, swing: .5, lunge: 1.2, lean: .5 },
  facehugger: { species: 'xenomorph', build: () => createCreatureModel('facehugger'), hip: .3, swing: .1, lunge: .4, lean: 0 },
  marine: { species: 'human', build: () => createSharedMarineModel('marine'), hip: 1.7, swing: 0, lunge: .12, lean: .25 },
  smartgunner: { species: 'human', build: () => createSharedMarineModel('smartgunner'), hip: 1.7, swing: 0, lunge: .12, lean: .25 },
  synthetic: { species: 'synthetic', build: createSyntheticModel, hip: 1.7, swing: 0, lunge: .12, lean: .2 },
  working_joe: { species: 'synthetic', build: createWorkingJoeModel, hip: 1.7, swing: .35, lunge: .8, lean: .1 },
  yautja: { species: 'yautja', build: () => createHonorGuardModel(0), hip: 2, swing: .45, lunge: 1, lean: .4 }
});
// Cluster size in metres: near bodies keep limbs, gear and head shape, far ones the outline.
export const CROWD_DETAIL_CELLS = Object.freeze({ near: .1, mid: .165, far: .28 });

const BY_TYPE = { runner: 'runner', facehugger: 'facehugger', praetorian: 'praetorian', queen: 'praetorian', crusher: 'praetorian', smartgunner: 'smartgunner', working_joe: 'working_joe' };
const BY_SPECIES = { xenomorph: 'warrior', xeno: 'warrior', human: 'marine', synthetic: 'synthetic', yautja: 'yautja' };
export const crowdSilhouetteOf = unit => BY_TYPE[unit?.actorType] ?? BY_SPECIES[unit?.species] ?? null;

function averageMapColor(map) {
  let data = map?.image?.data; const average = new THREE.Color(1, 1, 1);
  if (!data?.length && map?.image && globalThis.document) try {
    // Canvas and bitmap textures: the browser itself averages them down to a few pixels.
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(map.image, 0, 0, 16, 16); data = context.getImageData(0, 0, 16, 16).data;
  } catch { return average; }
  if (!data?.length) return average;
  const total = [0, 0, 0], step = Math.max(4, Math.floor(data.length / 4 / 512) * 4); let count = 0;
  for (let i = 0; i + 2 < data.length; i += step, count++) for (let c = 0; c < 3; c++) total[c] += data[i + c] / 255;
  average.setRGB(total[0] / count, total[1] / count, total[2] / count);
  return map.colorSpace === THREE.SRGBColorSpace ? average.convertSRGBToLinear() : average;
}

/** Vertex clustering per material: bounded, deterministic, keeps separate colours apart. */
function clusterModel(root, cells) {
  root.updateMatrixWorld(true);
  let surface = { roughness: .7, metalness: .05, triangles: 0 };
  const builders = Object.values(cells).map(cell => ({ cell, ids: new Map(), sums: [], triangles: [], seen: new Set() }));
  const point = new THREE.Vector3(), tint = new THREE.Color(); let part = 0;
  root.traverse(mesh => {
    if (!mesh.isMesh || !mesh.visible || mesh.isInstancedMesh) return;
    const original = mesh.geometry, lighter = mesh.userData.detailGeometries?.[1];
    if (lighter) mesh.geometry = lighter;
    const geometry = mesh.geometry, { position, color } = geometry.attributes, index = geometry.index;
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const base = (material.color?.clone() ?? new THREE.Color(1, 1, 1)).multiply(averageMapColor(material.map));
    if (material.emissive && material.emissiveIntensity > 0) base.add(material.emissive.clone().multiplyScalar(Math.min(1, material.emissiveIntensity)));
    part++;
    const size = (index?.count ?? position.count) / 3;
    if (size > surface.triangles) surface = { roughness: material.roughness ?? .7, metalness: material.metalness ?? .05, triangles: size };
    const mapped = builders.map(() => new Int32Array(position.count));
    for (let i = 0; i < position.count; i++) {
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
      tint.copy(base); if (material.vertexColors && color) { tint.r *= color.getX(i); tint.g *= color.getY(i); tint.b *= color.getZ(i); }
      builders.forEach((builder, level) => {
        const id = `${part}:${Math.round(point.x / builder.cell)}:${Math.round(point.y / builder.cell)}:${Math.round(point.z / builder.cell)}`;
        let at = builder.ids.get(id);
        if (at === undefined) { at = builder.sums.length; builder.ids.set(id, at); builder.sums.push([0, 0, 0, 0, 0, 0, 0]); }
        const sum = builder.sums[at];
        sum[0] += point.x; sum[1] += point.y; sum[2] += point.z; sum[3] += tint.r; sum[4] += tint.g; sum[5] += tint.b; sum[6]++;
        mapped[level][i] = at;
      });
    }
    const count = index?.count ?? position.count;
    for (let i = 0; i + 2 < count; i += 3) builders.forEach((builder, level) => {
      const [a, b, c] = [0, 1, 2].map(k => mapped[level][index ? index.getX(i + k) : i + k]);
      if (a === b || b === c || a === c) return;
      const id = [a, b, c].sort((m, n) => m - n).join();
      if (builder.seen.has(id)) return;
      builder.seen.add(id); builder.triangles.push(a, b, c);
    });
    mesh.geometry = original;
  });
  const levels = Object.fromEntries(Object.keys(cells).map((level, at) => {
    const { sums, triangles } = builders[at], geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(sums.flatMap(s => [s[0] / s[6], s[1] / s[6], s[2] / s[6]]), 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(sums.flatMap(s => [s[3] / s[6], s[4] / s[6], s[5] / s[6]]), 3));
    geometry.setIndex(triangles); geometry.computeVertexNormals(); geometry.computeBoundingBox();
    geometry.name = `crowd-${level}`;
    return [level, geometry];
  }));
  return { ...levels, surface };
}

const baked = new Map();
/** Baked once per page and shared by every battle: callers never dispose these geometries. */
export function crowdGeometries(kind) {
  if (!baked.has(kind)) baked.set(kind, clusterModel(CROWD_SILHOUETTES[kind].build(), CROWD_DETAIL_CELLS));
  return baked.get(kind);
}

/** Instanced attribute aCrowd = (walk phase, stride 0-1, attack 0-1, hit flash 0-1). */
export function createCrowdMaterial(kind) {
  const profile = CROWD_SILHOUETTES[kind], { roughness, metalness } = crowdGeometries(kind).surface;
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness, side: THREE.DoubleSide });
  material.name = `crowd-${kind}`;
  const uniforms = { uHip: { value: profile.hip }, uPose: { value: new THREE.Vector3(profile.swing, profile.lunge, profile.lean) } };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aCrowd;\nuniform float uHip;\nuniform vec3 uPose;')
      .replace('#include <color_vertex>', '#include <color_vertex>\n  vColor.rgb = mix(vColor.rgb, vec3(1.0, .55, .32), aCrowd.w * .65);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float side = clamp(position.x / .2, -1., 1.), wave = sin(aCrowd.x), lift = cos(aCrowd.x);
        float leg = clamp(1. - position.y / uHip, 0., 1.), upper = clamp(position.y / uHip - 1., 0., 1.);
        float arm = smoothstep(.34, .62, abs(position.x)) * smoothstep(uHip * .55, uHip * .9, position.y);
        float tail = max(0., -position.z - .7);
        transformed.z += side * wave * leg * aCrowd.y * uHip * .52;
        transformed.y += max(0., side * lift) * leg * aCrowd.y * uHip * .2;
        transformed.z -= side * wave * arm * uPose.x * (.12 + aCrowd.y);
        transformed.z += arm * aCrowd.z * uPose.y + upper * aCrowd.z * uPose.y * .45 + upper * aCrowd.y * uPose.z;
        transformed.y += arm * aCrowd.z * uPose.y * .35 + abs(wave) * aCrowd.y * .07 * step(.05, position.y);
        transformed.x += sin(aCrowd.x * .5 + position.z) * tail * .16;
        transformed.y += upper * sin(aCrowd.x * .5) * .02;`);
  };
  material.customProgramCacheKey = () => 'musou-crowd-v1';
  return material;
}
