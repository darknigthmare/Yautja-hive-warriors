/* The sculpted parts of the places (scripts/blender/decor.py): one file for all of them, read once behind the loading screen.
 * Until it is there, and in Node, every caller keeps the shape it builds in code: same place, same collision volume. */
import * as THREE from 'three';
import { CAPS } from './SceneryCaps.js';
import { buildWith } from './ConstructionSurface.js';
import { receiveBakedLight } from './HorizonLandscape.js';

const HOME = '/assets/decor/', STRIDE = 20;
const FINISH = { hull: { surface: 'metal', roughness: .62, metalness: .3 }, concrete: { surface: 'stone', roughness: .9, metalness: 0 }, masonry: { surface: 'stone', roughness: .92, metalness: 0 }, rock: { surface: 'stone', roughness: .95, metalness: 0 }, resin: { surface: 'chitin', roughness: .5, metalness: .05 }, timber: { surface: 'wood', roughness: .92, metalness: 0 } };
let kit = null, waiting = null;

/** @returns {{surface, geometry(cap), lamps}} table read from the two files. */
export function readDecorKit(table, buffer) {
  const pieces = new Map();
  for (const [name, info] of Object.entries(table)) {
    if (info.offset + info.vertices * STRIDE + info.indices * 2 > buffer.byteLength) throw new Error(`Decor kit is cut short at ${name}`);
    pieces.set(name, { ...info, name, buffer });
  }
  return pieces;
}
export function loadDecorKit(read = (url, kind) => fetch(url).then(answer => { if (!answer.ok) throw new Error(`${url}: ${answer.status}`); return answer[kind](); })) {
  return waiting ??= Promise.all([read(`${HOME}kit.json`, 'json'), read(`${HOME}kit.bin`, 'arrayBuffer')]).then(([table, buffer]) => { kit = readDecorKit(table, buffer); return true; }, () => { waiting = null; return false; });
}
export const decorReady = () => kit !== null;
export const hasDecor = name => kit?.has(name) ?? false;
export const decorInfo = name => kit?.get(name) ?? null;

/** Fresh geometries of one piece: { body, lamps }. Snow, moss or dust settles on what faces the sky. */
export function decorGeometry(name, cap = null, { far = false } = {}) {
  const piece = kit?.get(name); if (!piece) return null;
  const { buffer, offset, vertices, indices, solid, reach } = piece, view = new DataView(buffer, offset), position = new Float32Array(vertices * 3), normal = new Int8Array(vertices * 4), color = new Float32Array(vertices * 3), light = new Float32Array(vertices * 3);
  const [hue, strength] = CAPS[cap] ?? [0, 0], top = new THREE.Color(hue);
  for (let i = 0, at = 0; i < vertices; i++, at += STRIDE) {
    for (let k = 0; k < 3; k++) { position[i * 3 + k] = view.getInt16(at + k * 2, true) / 32767 * reach; normal[i * 4 + k] = view.getInt8(at + 8 + k); color[i * 3 + k] = view.getUint8(at + 12 + k) / 255; light[i * 3 + k] = view.getUint8(at + 16 + k) / 255 * 2; }
    const up = normal[i * 4 + 1] / 127;
    if (strength && up > .55 && position[i * 3 + 1] > .15) { const mix = strength * Math.min(1, (up - .55) * 4), force = cap === 'snow' ? 1.25 : 1; ['r', 'g', 'b'].forEach((c, k) => { color[i * 3 + k] += (top[c] * force - color[i * 3 + k]) * mix; }); }
  }
  const drawn = far ? piece.far : solid, index = new Uint16Array(buffer.slice(offset + vertices * STRIDE, offset + vertices * STRIDE + indices * 2));
  const make = part => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(color, 3)); g.setAttribute('bakedLight', new THREE.BufferAttribute(light, 3)); g.setIndex(new THREE.BufferAttribute(part, 1)); g.name = `decor-${name}`; g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
  return { body: make(index.slice(0, drawn)), lamps: !far && solid < indices ? make(index.slice(solid)) : null };
}

/** The painted material of a piece, one per set and per level, leaning towards the hue of the place. */
export function decorMaterial(env, set, tint = null) {
  const key = `decor-${set}`; if (env.materials.has(key)) return env.materials.get(key);
  const color = new THREE.Color(0xffffff); if (tint) { const lean = tint.clone(), peak = Math.max(lean.r, lean.g, lean.b, .01); color.lerp(lean.multiplyScalar(1 / peak), .4); }
  return buildWith(receiveBakedLight(env.material(key, { ...FINISH[set], color: color.getHex(), vertexColors: true })), set);
}
export const decorLamps = env => { if (!env.materials.has('decor-lamps')) env.materials.set('decor-lamps', new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false })); return env.materials.get('decor-lamps'); };

/** Places a piece once per entry ({ position, yaw, scale }), in two draws at most. @returns {THREE.InstancedMesh[]|null} null when the kit is absent. */
export function placeDecor(env, name, entries, parent, { cap = null, label = `decor-${name}`, castShadow = true, lampColor = null, far = false } = {}) {
  if (!hasDecor(name) || !entries.length) return null;
  const at = part => env.geometry(`decor-${name}-${cap}-${part}${far ? '-far' : ''}`, () => decorGeometry(name, cap, { far })[part]), { surface, solid, indices } = decorInfo(name), pose = new THREE.Object3D(), out = [];
  for (const [part, material] of [['body', decorMaterial(env, surface, env.wallMat?.color)], ...(!far && solid < indices ? [['lamps', decorLamps(env)]] : [])]) {
    const mesh = new THREE.InstancedMesh(at(part), material, entries.length); mesh.name = part === 'body' ? label : `${label}-lamps`;
    entries.forEach(({ position: [x, y, z], yaw = 0, scale = [1, 1, 1] }, i) => { pose.position.set(x, y, z); pose.rotation.y = yaw; pose.scale.set(...scale); pose.updateMatrix(); mesh.setMatrixAt(i, pose.matrix); if (part === 'lamps' && lampColor) mesh.setColorAt(i, lampColor); });
    mesh.castShadow = castShadow && part === 'body'; mesh.receiveShadow = part === 'body'; mesh.computeBoundingSphere(); mesh.userData.sculptedDecor = name; parent.add(mesh); out.push(mesh);
  }
  return out;
}

/* From afar a wall keeps its mass and its texture; the plates, pipes and frames come back before they can be told apart. */
export const PERIMETER_NEAR = 135;
/** The modules that close the battlefield, grouped by nearest sector: out of sight they cost nothing, far away little. */
export function placePerimeter(env, modules, cap = null) {
  const centers = env.battlefieldLayout.sectors.map(sector => sector.center), groups = new Map();
  for (const module of modules) {
    const [x, , z] = module.position, near = centers.reduce((best, c, i) => { const d = (c[0] - x) ** 2 + (c[1] - z) ** 2; return d < best[1] ? [i, d] : best; }, [0, Infinity])[0], key = `${near}/${module.piece}`;
    if (!groups.has(key)) groups.set(key, { piece: module.piece, center: centers[near], entries: [] }); groups.get(key).entries.push(module);
  }
  env.perimeterModules = [...groups.values()].map(({ piece, center, entries }, i) => {
    const near = placeDecor(env, piece, entries, env.root, { cap, label: `battlefield-perimeter-${piece}-${i}` }), far = placeDecor(env, piece, entries, env.root, { cap, far: true, label: `battlefield-perimeter-${piece}-${i}-far` });
    return { center, near, far };
  });
}
export function updatePerimeter(env, positions) {
  for (const { center, near, far } of env.perimeterModules ?? []) { const close = positions.some(p => Math.hypot(p.x - center[0], p.z - center[1]) < PERIMETER_NEAR); for (const mesh of near) mesh.visible = close; for (const mesh of far) mesh.visible = !close; }
}
