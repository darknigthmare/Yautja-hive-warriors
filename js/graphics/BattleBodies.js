/* Sculpted bodies of the armies: textured meshes prepared in Blender (scripts/blender/) in the standing pose that
 * js/graphics/Gait.js expects, so one shader walks the detailed actor and its crowd copy alike.
 *
 * They are loaded behind the loading screen. Until then, in Node, or when a file is missing, battleBody() answers null
 * and every builder falls back on the model written in code. A visual only: identity, collision and combat never read it. */
import { letLightIn, livingMatter } from './SubsurfaceLight.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { registerLevels } from './ModelDetail.js';
import { BATTLE_BODIES, BODY_ALIASES } from '../data/battleBodies.js';

const bodies = new Map();
const started = new Map(), files = new Map();

/** `kind~2` names the third outfit of a kind. */
export const plainKind = kind => String(kind).split('~')[0];
/** The outfit a soldier wears for life, near or far. */
export function bodyVariant(kind, id) {
  const count = BATTLE_BODIES[kind]?.length ?? 1; let seed = 0;
  for (const letter of String(id)) seed = (seed * 31 + letter.charCodeAt(0)) >>> 0;
  return count > 1 ? (seed >>> 3) % count : 0;
}
export const variantKind = (kind, id) => { const at = bodies.has(kind) ? bodyVariant(kind, id) : 0; return at ? `${kind}~${at}` : kind; };

const known = kind => BODY_ALIASES[kind] ?? kind;

function readBody(gltf, file) {
  const meshes = []; gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(node => { if (node.isMesh) meshes.push(node); });
  meshes.sort((a, b) => a.name.localeCompare(b.name));
  if (meshes.length !== 5) throw new Error(`${file}: five levels expected, ${meshes.length} found`);
  const geometries = meshes.map(mesh => { const geometry = mesh.geometry; geometry.applyMatrix4(mesh.matrixWorld); geometry.computeBoundingBox(); geometry.computeBoundingSphere(); geometry.userData.sharedTemplate = true; geometry.name = `${file}-${mesh.name}`; return geometry; });
  const [full, , near] = meshes.map(mesh => mesh.material);
  for (const material of [full, near]) for (const map of [material.map, material.normalMap, material.roughnessMap]) if (map) map.anisotropy = 4;
  return { geometries, full, near };
}

/** The sculpture brought to the size and coat of one kind. */
function dress(read, { height, tint = 0xffffff, gait = null, size = 1, scale = 1 }) {
  const raw = read.geometries[0].boundingBox.max.y, grown = height ? height / raw : 1;
  const geometries = grown === 1 ? read.geometries : read.geometries.map(geometry => { const copy = geometry.clone().scale(grown, grown, grown); copy.userData.sharedTemplate = true; return copy; });
  const near = tint === 0xffffff ? read.near : read.near.clone(); near.color.set(tint);
  return { geometries, full: read.full, near, tint, gait, size: size * grown, scale };
}

/** Opens the bodies of these kinds, each once; resolves when all are ready or have failed. A failure keeps the coded model of that kind. */
export function loadBattleBodies(kinds = Object.keys(BATTLE_BODIES), loader = new GLTFLoader(), base = import.meta.env?.BASE_URL ?? '/') {
  const open = file => { if (!files.has(file)) files.set(file, loader.loadAsync(`${base.replace(/\/$/, '')}/models/battle/${file}.glb`).then(gltf => readBody(gltf, file))); return files.get(file); };
  return Promise.all([...new Set([...kinds].map(kind => known(plainKind(kind))))].filter(kind => BATTLE_BODIES[kind]).map(kind => {
    if (!started.has(kind)) started.set(kind, Promise.all(BATTLE_BODIES[kind].map(async (entry, at) => {
      try { bodies.set(at ? `${kind}~${at}` : kind, dress(await open(entry.file), entry)); }
      catch (error) { console.warn(`Battle body ${entry.file} unavailable, coded model kept:`, error?.message ?? error); }
    })));
    return started.get(kind);
  }));
}
export const battleBody = kind => bodies.get(known(kind)) ?? bodies.get(known(plainKind(kind))) ?? null;
/** Name of the walk a sculpted kind uses, or null. */
export const battleBodyGait = kind => battleBody(kind)?.gait ?? null;

/** A detailed actor: its own material, so a flash or a cloak never touches its neighbour; shared geometry and maps.
 * scale: scale the caller gives to the group; the body keeps its real size. */
export function createBattleBody(kind, { name = kind, scale = battleBody(kind)?.scale ?? 1, color = battleBody(kind)?.tint ?? null } = {}) {
  const body = battleBody(kind); if (!body) return null;
  body.scaled ??= new Map();
  if (!body.scaled.has(scale)) {
    const [full, mid] = body.geometries.map(geometry => { if (scale === 1) return geometry; const copy = geometry.clone().scale(1 / scale, 1 / scale, 1 / scale); copy.userData.sharedTemplate = true; return copy; });
    body.scaled.set(scale, registerLevels([full, mid, mid]));
  }
  const group = new THREE.Group(); group.name = name; group.scale.setScalar(scale);
  const mesh = new THREE.Mesh(body.scaled.get(scale)[0], letLightIn(body.full.clone(), livingMatter(kind))); mesh.name = `${name}-body`; mesh.castShadow = mesh.receiveShadow = true;
  if (color !== null) mesh.material.color.set(color);
  group.add(mesh); group.userData.modelDetail = true; group.userData.detailLevel = 0; group.userData.battleBody = kind; group.userData.battleGait = { kind: body.gait, size: body.size / scale };
  group.userData.visualSource = 'sculpted-battle-body'; group.userData.visualFidelity1to1Verified = false;
  return group;
}

/** Another outfit on a body already in the field: identity, place and owner stay. False when that outfit is not loaded. */
export function wearBattleBody(group, kind) {
  if (!group?.userData?.battleBody) return false;
  if (group.userData.battleBody === kind) return true;
  const dressed = createBattleBody(kind, { name: group.name, scale: group.scale.x }); if (!dressed) return false;
  const mesh = dressed.children[0], old = group.children.find(child => child.name === mesh.name);
  if (old) { group.remove(old); old.material.dispose(); }
  group.add(mesh); delete group._detailMeshes; Object.assign(group.userData, dressed.userData); return true;
}

const halves = new Map();
/** A body that can be cut at the waist: 'torso' and 'legs' share the points and own their materials. */
export function createSeverableBody(kind, name, waist, pivot) {
  const body = battleBody(kind); if (!body) return null;
  if (!halves.has(kind)) {
    const cut = body.geometries.slice(0, 2).map(geometry => {
      const { position } = geometry.attributes, index = geometry.index.array, sides = { torso: [], legs: [] };
      for (let i = 0; i < index.length; i += 3) { const y = (position.getY(index[i]) + position.getY(index[i + 1]) + position.getY(index[i + 2])) / 3; sides[y < waist && Math.abs(position.getX(index[i])) < .43 ? 'legs' : 'torso'].push(index[i], index[i + 1], index[i + 2]); }
      return Object.fromEntries(Object.entries(sides).map(([side, list]) => { const part = new THREE.BufferGeometry(); for (const [key, value] of Object.entries(geometry.attributes)) part.setAttribute(key, value); part.setIndex(list); part.computeBoundingBox(); part.computeBoundingSphere(); part.userData.sharedTemplate = true; return [side, part]; }));
    });
    halves.set(kind, Object.fromEntries(['torso', 'legs'].map(side => [side, registerLevels([cut[0][side], cut[1][side], cut[1][side]])])));
  }
  const group = new THREE.Group(); group.name = name;
  for (const side of ['torso', 'legs']) {
    const part = new THREE.Group(), mesh = new THREE.Mesh(halves.get(kind)[side][0], letLightIn(body.full.clone(), livingMatter(kind))); part.name = side; mesh.name = `${name}-${side}`; mesh.castShadow = mesh.receiveShadow = true;
    if (side === 'torso') { part.position.y = pivot; mesh.position.y = -pivot; } // It falls and crawls around the waist.
    part.add(mesh); group.add(part);
  }
  Object.assign(group.userData, { modelDetail: true, detailLevel: 0, battleBody: kind, visualSource: 'sculpted-battle-body', visualFidelity1to1Verified: false });
  return group;
}

/** The same body for the crowd: one textured level close by, two painted ones far away. */
export function battleBodyCrowd(kind) {
  const body = battleBody(kind); if (!body) return null;
  return body.crowd ??= { near: body.geometries[2], mid: body.geometries[3], far: body.geometries[4], nearMaterial: body.near, surface: { roughness: .5, metalness: .12, tint: body.tint }, settle: () => false };
}
