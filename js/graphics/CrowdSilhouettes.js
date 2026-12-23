/* Crowd bodies baked from the game's own sculpted models.
 * One merged, vertex-coloured geometry per silhouette and level of detail; walking,
 * attacking and tail motion run in the vertex shader, so a thousand soldiers need no
 * skeleton. These are economical LODs of adapted models, not certified 1:1 assets.
 */
import * as THREE from 'three';
import { GAIT_PROFILES, gaitChunk } from './Gait.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createCreatureModel } from './CreatureModels.js';
import { createFieldGear, isPresentDayOperation } from './OriginalMusouFieldGear.js';
import { decorateClanOfficer, decorateHumanOfficer } from './PackMarks.js';
import { originalMusouSquadRole } from '../data/OriginalMusouSquadRoles.js';
import { sourceUnitVisualKind } from '../data/SourceActorPresentation.js';
import { createHonorGuardModel, createSharedMarineModel, createSyntheticModel, createWorkingJoeModel } from './SupportModels.js';

const HUMAN = { species: 'human', hip: 1.7, swing: 0, lunge: .12, lean: .25 };
const marine = kind => ({ ...HUMAN, cue: kind, build: () => createSharedMarineModel(kind) });
const solid = (geometry, x, y, z, rx = 0, rz = 0) => { geometry.rotateX(rx); geometry.rotateZ(rz); return geometry.translate(x, y, z); };
const bar = (w, h, d, ...at) => solid(new THREE.BoxGeometry(w, h, d), ...at), tube = (radius, length, ...at) => solid(new THREE.CylinderGeometry(radius, radius, length, 8), ...at);
/* Past the middle distance a body is some thirty pixels tall and its equipment vanishes. The one object that
 * tells its trade is then drawn a little larger than life, at the place where the detailed model carries it. */
const ROLE_CUES = {
  smartgunner: { color: 0x3c4246, parts: () => [bar(.34, .4, 3, .55, 1.95, 1.15), bar(.95, .3, .3, .2, 2.15, .3), bar(.5, .95, .5, 0, 2.5, -.55)] },
  machinegunner: { color: 0x3c4246, parts: () => [bar(.3, .34, 2.9, .5, 2, 1.1), bar(1.1, .75, .5, 0, 2.2, -.6)] },
  flametrooper: { color: 0x8d4a26, parts: () => [tube(.3, 1.9, -.36, 2.75, -.62), tube(.3, 1.9, .36, 2.75, -.62), tube(.12, 2.1, .5, 1.95, 1.2, Math.PI / 2)] },
  medic: { color: 0xe6e4dc, parts: () => [tube(.3, 2.5, 0, 3.05, -.6, 0, Math.PI / 2), bar(1.05, 1.15, .6, 0, 2.2, -.6)] },
  commtech: { color: 0x6f8f86, parts: () => [bar(.9, 1.2, .6, 0, 2.3, -.6), tube(.07, 2.6, .35, 4.1, -.7), tube(.55, .12, .35, 4.6, -.6, Math.PI / 2)] },
  sniper: { color: 0x33383a, parts: () => [tube(.1, 3.9, -.25, 3.05, -.45, 0, .5), bar(.3, .3, .8, .75, 3.95, -.45)] },
  sadar: { color: 0x59633f, parts: () => [tube(.26, 3.3, .62, 3.1, .1, Math.PI / 2), bar(.75, .8, .5, 0, 2.2, -.6)] },
  shield_guard: { color: 0x4b5559, parts: () => [bar(1.7, 2.7, .14, 0, 1.75, 1.1), bar(1.2, .3, .1, 0, 2.55, 1.2)] },
  sapper: { color: 0x9a7b3a, parts: () => [bar(1.25, 1.5, .8, 0, 2.3, -.75), tube(.11, 2.6, -.62, 2.9, -.5)] },
  spitter: { color: 0x7fae35, parts: () => [solid(new THREE.SphereGeometry(.62, 10, 8).scale(1, 1.15, 1), 0, 2.75, .75), solid(new THREE.ConeGeometry(.3, 1.6, 6), -.5, 4, -.5, -.5, .45), solid(new THREE.ConeGeometry(.3, 1.6, 6), .5, 4, -.5, -.5, -.45)] }
};
const GEAR_CUES = { smartgunner: 'smartgunner', support: 'machinegunner', machinegunner: 'machinegunner', medic: 'medic', radio: 'commtech', liaison: 'commtech', counter_surveillance: 'commtech',
  observer: 'sniper', shield_guard: 'shield_guard', sapper: 'sapper', breacher: 'sapper', technician: 'sapper' };
/** The model plus the cue of its trade, drawn at the far level only: closer, the real equipment is enough. */
function withCue(model, role) {
  const cue = ROLE_CUES[role]; if (!cue) return model;
  const parts = cue.parts(), mesh = new THREE.Mesh(mergeGeometries(parts.map(part => part.toNonIndexed())), new THREE.MeshStandardMaterial({ color: cue.color, roughness: .8 }));
  parts.forEach(part => part.dispose()); mesh.userData.crowdKeep = true; mesh.userData.crowdLevels = ['far']; mesh.name = `role-cue-${role}`;
  model.add(mesh); return model;
}
const clanOfficer = () => { const model = createHonorGuardModel(0); decorateClanOfficer(model); return model; };
/** Same body and same equipment as the detailed actor of that role. Gear is already low-poly: it is baked whole. */
function gearedMarine(role, presentDay) {
  const model = createSharedMarineModel('marine'), gear = createFieldGear(role, presentDay);
  if (role === 'commander') decorateHumanOfficer(gear); // The shoulder boards alone are not seen at thirty metres.
  gear.traverse(part => { part.userData.crowdKeep = true; });
  model.add(gear); return model;
}

/** base: silhouette drawn beyond the middle distance, for roles that differ only by small details.
 * cue: equipment enlarged beyond the middle distance, so that the trade is still read far away.
 * build: source model; swing: arm amplitude; hip: leg pivot height; lunge: reach of the attack pose. */
export const CROWD_SILHOUETTES = Object.freeze({
  warrior: { species: 'xenomorph', build: () => createCreatureModel('warrior'), hip: 1.7, swing: .5, lunge: 1, lean: .5 },
  xeno_officer: { species: 'xenomorph', build: () => createCreatureModel('officer'), hip: 1.7, swing: .5, lunge: 1, lean: .5 },
  drone: { species: 'xenomorph', base: 'warrior', build: () => createCreatureModel('drone'), hip: 1.7, swing: .5, lunge: 1, lean: .4 },
  spitter: { species: 'xenomorph', cue: 'spitter', build: () => createCreatureModel('spitter'), hip: 1.7, swing: .5, lunge: 1, lean: .5 },
  runner: { species: 'xenomorph', build: () => createCreatureModel('runner'), hip: 1.2, swing: .7, lunge: 1, lean: .3 },
  praetorian: { species: 'xenomorph', build: () => createCreatureModel('praetorian'), hip: 2, swing: .5, lunge: 1.2, lean: .5 },
  facehugger: { species: 'xenomorph', build: () => createCreatureModel('facehugger'), hip: .3, swing: .1, lunge: .4, lean: 0 },
  marine: { species: 'human', build: () => createSharedMarineModel('marine'), hip: 1.7, swing: 0, lunge: .12, lean: .25 },
  smartgunner: marine('smartgunner'),
  flametrooper: marine('flametrooper'), medic: marine('medic'), commtech: marine('commtech'),
  sniper: marine('sniper'), sadar: marine('sadar'), exosuit: marine('exosuit'),
  synthetic: { species: 'synthetic', build: createSyntheticModel, hip: 1.7, swing: 0, lunge: .12, lean: .2 },
  working_joe: { species: 'synthetic', build: createWorkingJoeModel, hip: 1.7, swing: .35, lunge: .8, lean: .1 },
  yautja: { species: 'yautja', build: () => createHonorGuardModel(0), hip: 2, swing: .45, lunge: 1, lean: .4 },
  yautja_officer: { species: 'yautja', build: clanOfficer, hip: 2, swing: .45, lunge: 1, lean: .4 }
});
// Cluster size in metres: near bodies keep limbs, gear and head shape, far ones the outline.
export const CROWD_DETAIL_CELLS = Object.freeze({ near: .1, mid: .165, far: .28 });

const BY_TYPE = { runner: 'runner', facehugger: 'facehugger', praetorian: 'praetorian', queen: 'praetorian', crusher: 'praetorian', smartgunner: 'smartgunner', flametrooper: 'flametrooper', spitter: 'spitter', drone: 'drone', working_joe: 'working_joe' };
const BY_SPECIES = { xenomorph: 'warrior', xeno: 'warrior', human: 'marine', synthetic: 'synthetic', yautja: 'yautja' };
/** `gear:<role>:<era>` kinds come from the original squads of AFF-06 to AFF-10, and from every human officer. */
export function crowdProfile(kind) {
  if (CROWD_SILHOUETTES[kind]) return CROWD_SILHOUETTES[kind];
  const [family, role, era] = kind.split(':');
  return family === 'gear' ? { ...HUMAN, ...(GEAR_CUES[role] ? { cue: GEAR_CUES[role] } : role === 'commander' ? {} : { base: 'marine' }), build: () => gearedMarine(role, era === 'present') } : null;
}
export function crowdSilhouetteOf(unit, config = null, group = null) {
  if (!unit) return null;
  const own = sourceUnitVisualKind(unit), present = isPresentDayOperation(config?.id), type = BY_TYPE[unit.actorType] ?? null;
  if (own) return own;
  if (unit.officer === true) {
    if (unit.species === 'human') return `gear:commander:${present ? 'present' : 'colonial'}`;
    if (unit.species === 'yautja') return 'yautja_officer';
    if (BY_SPECIES[unit.species] === 'warrior' && !type) return 'xeno_officer';
  }
  if (unit.species === 'human' && unit.actorType === 'marine') {
    const role = originalMusouSquadRole(config, group, unit)?.role;
    if (role && (present || role !== 'rifleman')) return `gear:${role}:${present ? 'present' : 'colonial'}`;
  }
  return type ?? BY_SPECIES[unit.species] ?? null;
}

/** Image textures arrive after the model: until then their colour is unknown, not white. */
const mapReady = map => !map || Boolean(map.image && (map.image.data?.length || map.image.complete !== false && (map.image.width ?? 0) > 0));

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
export function bakeCrowdModel(root, cells) {
  root.updateMatrixWorld(true);
  const painted = new Map(); // part number -> material and the average colour baked for its texture
  let surface = { roughness: .7, metalness: .05, triangles: 0 };
  const builders = Object.entries(cells).map(([level, cell]) => ({ level, cell, ids: new Map(), sums: [], parts: [], triangles: [], seen: new Set() }));
  const point = new THREE.Vector3(), tint = new THREE.Color(); let part = 0;
  root.traverse(mesh => {
    if (!mesh.isMesh || !mesh.visible || mesh.isInstancedMesh) return;
    const original = mesh.geometry, lighter = mesh.userData.detailGeometries?.[1];
    if (lighter) mesh.geometry = lighter;
    const geometry = mesh.geometry, { position, color } = geometry.attributes, index = geometry.index;
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const base = (material.color?.clone() ?? new THREE.Color(1, 1, 1)).multiply(averageMapColor(material.map)), glowing = material.emissive && material.emissiveIntensity > 0 && material.emissive.getHex() !== 0;
    if (material.emissive && material.emissiveIntensity > 0) base.add(material.emissive.clone().multiplyScalar(Math.min(1, material.emissiveIntensity)));
    const levels = builders.map(builder => !mesh.userData.crowdLevels || mesh.userData.crowdLevels.includes(builder.level));
    part++; if (material.map && !glowing) painted.set(part, { material, map: mapReady(material.map) ? material.map : null, average: averageMapColor(material.map) });
    const size = (index?.count ?? position.count) / 3;
    if (size > surface.triangles) surface = { roughness: material.roughness ?? .7, metalness: material.metalness ?? .05, triangles: size };
    const mapped = builders.map(() => new Int32Array(position.count));
    for (let i = 0; i < position.count; i++) {
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
      tint.copy(base); if (material.vertexColors && color) { tint.r *= color.getX(i); tint.g *= color.getY(i); tint.b *= color.getZ(i); }
      builders.forEach((builder, level) => {
        if (!levels[level]) return;
        const id = mesh.userData.crowdKeep ? `${part}:${i}` : `${part}:${Math.round(point.x / builder.cell)}:${Math.round(point.y / builder.cell)}:${Math.round(point.z / builder.cell)}`;
        let at = builder.ids.get(id);
        if (at === undefined) { at = builder.sums.length; builder.ids.set(id, at); builder.sums.push([0, 0, 0, 0, 0, 0, 0]); builder.parts.push(part); }
        const sum = builder.sums[at];
        sum[0] += point.x; sum[1] += point.y; sum[2] += point.z; sum[3] += tint.r; sum[4] += tint.g; sum[5] += tint.b; sum[6]++;
        mapped[level][i] = at;
      });
    }
    const count = index?.count ?? position.count;
    for (let i = 0; i + 2 < count; i += 3) builders.forEach((builder, level) => {
      if (!levels[level]) return;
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
  const parts = Object.fromEntries(Object.keys(cells).map((level, at) => [level, builders[at].parts]));
  /**
   * Materials start on a small procedural texture and swap it for the real image once downloaded:
   * the bodies follow. Returns true when a colour changed.
   */
  const settle = () => {
    let changed = false;
    for (const [number, paint] of painted) {
      const map = paint.material.map;
      if (!map || map === paint.map || !mapReady(map)) continue;
      const average = averageMapColor(map), [r, g, b] = ['r', 'g', 'b'].map(c => average[c] / Math.max(.001, paint.average[c]));
      paint.map = map; paint.average = average; changed = true;
      for (const level of Object.keys(levels)) {
        const color = levels[level].attributes.color;
        parts[level].forEach((owner, i) => { if (owner === number) color.setXYZ(i, color.getX(i) * r, color.getY(i) * g, color.getZ(i) * b); });
        color.needsUpdate = true;
      }
    }
    return changed;
  };
  return { ...levels, surface, settle };
}

const baked = new Map();
/** Baked once per page and shared by every battle: callers never dispose these geometries. */
export function crowdGeometries(kind) {
  if (!baked.has(kind)) {
    const profile = crowdProfile(kind), { far, ...close } = CROWD_DETAIL_CELLS;
    baked.set(kind, bakeCrowdModel(withCue(profile.build(), profile.cue), profile.base ? close : CROWD_DETAIL_CELLS));
  }
  return baked.get(kind);
}

/** The hunters, shared by every crowd material: a body standing between the camera and one of them is drawn as a screen. */
/** Breathing and tails go on when nobody walks. */
export const crowdTime = { value: 0 };
const CROWD_GAITS = { runner: 'runner', praetorian: 'praetorian', facehugger: 'facehugger', working_joe: 'working_joe' };
export const crowdGait = kind => GAIT_PROFILES[CROWD_GAITS[kind] ?? crowdProfile(kind).species] ?? GAIT_PROFILES.human;
export const crowdHunters = { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] };

/** Instanced attributes: aCrowd = (walk phase, stride 0-1, blow -1 drawn back to 1 landed, hit flash 0-1),
 * aPose = (crouch 0-1, rifle raised 0-1, bend -1 back to 1 forward, limp 0-1). */
export function createCrowdMaterial(kind) {
  const profile = crowdProfile(kind), { roughness, metalness } = crowdGeometries(kind).surface;
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness, side: THREE.DoubleSide });
  material.name = `crowd-${kind}`;
  const gait = crowdGait(kind), rifle = profile.species === 'human' || kind === 'synthetic' ? 1 : 0;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { uHunters: crowdHunters, uCrowdTime: crowdTime });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aCrowd;\nattribute vec4 aPose;\nattribute vec4 aLegs;\nattribute vec4 aFeet;\nattribute vec2 aDrop;\nuniform vec4 uHunters[2];\nuniform float uCrowdTime;\nvarying float vScreen;\n' + gaitChunk(gait))
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vec3 gaitAt = position;
        gaitPose(gaitAt, objectNormal, vec4(aCrowd.xyz, uCrowdTime + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z), aPose, aLegs, aFeet, aDrop.x, ${rifle}., aDrop.y);`)
      .replace('#include <color_vertex>', '#include <color_vertex>\n  vColor.rgb = mix(vColor.rgb, vec3(1.0, .55, .32), aCrowd.w * .65);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed = gaitAt;
        vScreen = 0.;
        vec3 chest = (modelMatrix * instanceMatrix * vec4(0., ${(gait.hip[0] * 1.2).toFixed(2)}, 0., 1.)).xyz;
        for (int i = 0; i < 2; i++) if (uHunters[i].w > .5) {
          vec3 sight = uHunters[i].xyz - cameraPosition; float reach = length(sight), along = dot(chest - cameraPosition, sight) / max(.01, reach * reach);
          if (reach < 32. && along > 0. && along < .97) vScreen = max(vScreen, 1. - smoothstep(1.3, 2.3, distance(chest, cameraPosition + sight * along)));
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vScreen;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (vScreen > .02) { vec2 cell = mod(floor(gl_FragCoord.xy), 4.); float grain = mod(cell.x * 5. + cell.y * 7. + cell.x * cell.y * 2., 16.) / 16.; if (grain < vScreen * .8) discard; }`);
  };
  // The shadow walks, strikes and falls with its body.
  const depth = material.userData.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = shader => {
    shader.uniforms.uCrowdTime = crowdTime;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCrowd;\nattribute vec4 aPose;\nattribute vec4 aLegs;\nattribute vec4 aFeet;\nattribute vec2 aDrop;\nuniform float uCrowdTime;\n' + gaitChunk(gait))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 gaitN = vec3(0., 1., 0.); gaitPose(transformed, gaitN, vec4(aCrowd.xyz, uCrowdTime + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z), aPose, aLegs, aFeet, aDrop.x, ${rifle}., aDrop.y);`);
  };
  depth.customProgramCacheKey = () => `${material.customProgramCacheKey()}-depth`;
  material.addEventListener('dispose', () => depth.dispose());
  material.customProgramCacheKey = () => `musou-crowd-v5-${Object.keys(GAIT_PROFILES).find(name => GAIT_PROFILES[name] === gait)}-${rifle}`;
  return material;
}
