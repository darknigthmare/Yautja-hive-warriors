/* Three real levels of detail for bodies built in code, and what their surface shader needs to know.
 *
 * A builder runs three times at a decreasing fineness: the outline comes from the same curves, so the swap is not
 * seen. All levels read one occupancy grid, so creases keep the same shade whatever the level.
 * Levels are found through the geometry itself: a cloned actor needs no extra bookkeeping. */
import * as THREE from 'three';
import { atFineness } from './SupportSculpt.js';

/** Metres. Past the first one the middle level is drawn, past the second the light one. */
export const DETAIL_DISTANCES = Object.freeze([18, 38]);
export const DETAIL_FINENESS = Object.freeze([1, .5, .2]);
const DEAD_BAND = .06;
const levels = new WeakMap();

/** An actor standing on a boundary keeps its level: it must move 6 % past it to change. */
export function detailLevelAt(distance, current = 0) {
  let level = current;
  while (level < 2 && distance > DETAIL_DISTANCES[level] * (1 + DEAD_BAND)) level++;
  while (level > 0 && distance < DETAIL_DISTANCES[level - 1] * (1 - DEAD_BAND)) level--;
  return level;
}

export const levelsOf = geometry => levels.get(geometry) ?? null;
export function registerLevels(geometries) { geometries.forEach(geometry => levels.set(geometry, geometries)); return geometries; }

/** Meshes of a finished model that own several levels. Looked up once, on the first view of the actor. */
export function setModelLevel(root, level) {
  const meshes = root._detailMeshes ??= (() => { const found = []; root.traverse(node => { if (node.isMesh && levels.has(node.geometry)) found.push(node); }); return found; })();
  for (const mesh of meshes) { const set = levels.get(mesh.geometry); if (set) mesh.geometry = set[level]; }
  root.userData.detailLevel = level;
}

const meshesOf = root => { const list = []; root.updateMatrixWorld(true); root.traverse(node => { if (node.isMesh) list.push(node); }); return list; };

/** Builds the model at its three levels and returns the finest one, ready to be cloned. */
export function buildWithLevels(build) {
  const [root, ...lighter] = DETAIL_FINENESS.map(fineness => atFineness(fineness, build)), [full, mid, far] = [root, ...lighter].map(meshesOf);
  const place = mesh => ({ geometry: mesh.geometry, matrix: mesh.matrixWorld }), grid = occupancy(mid.map(place));
  for (const list of [full, mid, far]) bakeSurfaceCues(list.map(place), grid);
  full.forEach((mesh, index) => {
    const pair = [mid[index], far[index]];
    if (pair.some(other => other?.name !== mesh.name)) throw new Error(`Detail levels differ: ${root.name}/${mesh.name}`);
    for (const other of pair) other.geometry.userData.sharedTemplate = true;
    registerLevels([mesh.geometry, ...pair.map(other => other.geometry)]);
  });
  root.userData.modelDetail = true; root.userData.detailLevel = 0;
  return root;
}

const CELL = .055, REACH = 6;
const RAYS = Array.from({ length: 18 }, (_, i) => { const y = 1 - (i + .5) / 9, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });

/** Which small cells of space a body fills. */
export function occupancy(items) {
  const box = new THREE.Box3(), point = new THREE.Vector3();
  const placed = items.map(({ geometry, matrix }) => { const p = geometry.attributes.position, out = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { point.fromBufferAttribute(p, i); if (matrix) point.applyMatrix4(matrix); box.expandByPoint(point); point.toArray(out, i * 3); } return out; });
  box.expandByScalar(CELL * 2); const size = box.getSize(point).toArray().map(v => Math.ceil(v / CELL) + 1), [w, h, d] = size, filled = new Uint8Array(w * h * d), { x: ox, y: oy, z: oz } = box.min;
  const mark = (x, y, z) => { filled[Math.floor((x - ox) / CELL) + w * (Math.floor((y - oy) / CELL) + h * Math.floor((z - oz) / CELL))] = 1; };
  items.forEach(({ geometry }, item) => {
    const p = placed[item], index = geometry.index?.array, count = index?.length ?? p.length / 3;
    for (let t = 0; t + 2 < count; t += 3) {
      const [a, b, c] = [0, 1, 2].map(k => (index ? index[t + k] : t + k) * 3), ab = Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]), ac = Math.hypot(p[a] - p[c], p[a + 1] - p[c + 1], p[a + 2] - p[c + 2]);
      const steps = Math.min(40, Math.max(1, Math.ceil(Math.max(ab, ac) / CELL)));
      for (let i = 0; i <= steps; i++) for (let j = 0; i + j <= steps; j++) { const u = i / steps, v = j / steps, s = 1 - u - v; mark(p[a] * s + p[b] * u + p[c] * v, p[a + 1] * s + p[b + 1] * u + p[c + 1] * v, p[a + 2] * s + p[b + 2] * u + p[c + 2] * v); }
    }
  });
  return { filled, w, h, d, ox, oy, oz };
}

/** Attribute aCue: how enclosed the point is, how sharp the edge it sits on, how close to the dust of the ground (0-1 each).
 * All zero where nothing was baked, which is also what a missing attribute reads. */
export function bakeSurfaceCues(items, grid = occupancy(items)) {
  const { filled, w, h, d, ox, oy, oz } = grid, at = new THREE.Vector3(), normal = new THREE.Vector3(), turn = new THREE.Matrix3();
  for (const { geometry, matrix } of items) {
    const { position: p, normal: n } = geometry.attributes, count = p.count, cue = new Uint8Array(count * 4);
    if (matrix) turn.getNormalMatrix(matrix); else turn.identity();
    // Points shared by several faces are one point here: a hard edge is exactly where their normals differ.
    const keys = new Map(), own = new Int32Array(count), P = p.array, N = n.array; let size = 0;
    for (let i = 0; i < count; i++) {
      const key = (Math.round(P[i * 3] * 4e3) + 65536) * 17179869184 + (Math.round(P[i * 3 + 1] * 4e3) + 65536) * 131072 + Math.round(P[i * 3 + 2] * 4e3) + 65536;
      let id = keys.get(key); if (id === undefined) keys.set(key, id = size++); own[i] = id;
    }
    const spot = new Float32Array(size * 3), face = new Float32Array(size * 3), shade = new Float32Array(size), seen = new Uint16Array(size), around = new Float32Array(size), bend = new Float32Array(size), links = new Uint16Array(size);
    for (let i = 0; i < count; i++) for (let c = 0, s = own[i] * 3; c < 3; c++) { spot[s + c] = P[i * 3 + c]; face[s + c] += N[i * 3 + c]; }
    for (let s = 0; s < size * 3; s += 3) { const length = Math.hypot(face[s], face[s + 1], face[s + 2]) || 1; face[s] /= length; face[s + 1] /= length; face[s + 2] /= length; }
    for (let i = 0; i < count; i++) {
      at.fromBufferAttribute(p, i); normal.fromBufferAttribute(n, i); if (matrix) at.applyMatrix4(matrix); normal.applyMatrix3(turn).normalize();
      cue[i * 4 + 2] = Math.round(255 * Math.max(0, Math.min(1, 1 - at.y / .95)));
      const s = own[i]; if (seen[s] > 1) continue; // Two samples of a shared corner say enough.
      const nx = normal.x, ny = normal.y, nz = normal.z, bx = (at.x - ox) / CELL + nx * .9, by = (at.y - oy) / CELL + ny * .9, bz = (at.z - oz) / CELL + nz * .9; let hit = 0, total = 0;
      for (let ray = 0; ray < RAYS.length; ray++) {
        const r = RAYS[ray], facing = r[0] * nx + r[1] * ny + r[2] * nz; if (facing < .12) continue; total += facing;
        for (let step = 1; step <= REACH; step++) {
          const far = step * 1.15 + .55, x = Math.floor(bx + r[0] * far), y = Math.floor(by + r[1] * far), z = Math.floor(bz + r[2] * far);
          if (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d) break;
          if (filled[x + w * (y + h * z)]) { hit += facing * (1 - (step - 1) / REACH * .8); break; }
        }
      }
      shade[s] += total ? hit / total : 0; seen[s]++;
    }
    for (let s = 0; s < size; s++) shade[s] /= seen[s] || 1;
    const index = geometry.index?.array, corners = index?.length ?? count;
    for (let t = 0; t + 2 < corners; t += 3) for (let k = 0; k < 3; k++) {
      const i = t + k, j = t + (k + 1) % 3, a = own[index ? index[i] : i], b = own[index ? index[j] : j], A = a * 3, B = b * 3;
      const dx = spot[B] - spot[A], dy = spot[B + 1] - spot[A + 1], dz = spot[B + 2] - spot[A + 2], square = dx * dx + dy * dy + dz * dz; if (square < 1e-9) continue;
      const scale = 2 / Math.max(square, .0004);
      bend[a] -= (face[A] * dx + face[A + 1] * dy + face[A + 2] * dz) * scale; bend[b] += (face[B] * dx + face[B + 1] * dy + face[B + 2] * dz) * scale;
      links[a]++; links[b]++; around[a] += shade[b]; around[b] += shade[a];
    }
    for (let i = 0; i < count; i++) {
      const s = own[i], edge = links[s] ? bend[s] / links[s] : 0, dark = links[s] ? (shade[s] + around[s] / links[s]) / 2 : shade[s];
      cue[i * 4] = Math.round(255 * Math.min(1, dark + Math.max(0, -edge) * .012)); cue[i * 4 + 1] = Math.round(255 * Math.max(0, Math.min(1, (edge - 9) / 34)));
    }
    geometry.setAttribute('aCue', new THREE.Uint8BufferAttribute(cue, 4, true));
  }
}
