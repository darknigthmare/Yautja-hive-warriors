/* The mechanisms of the places are drawn as bare boxes. Here each big enough box becomes a built volume of the very same
 * size: chamfered edges, posts, sill and coping flush with the old faces, panels sunk a few centimetres between them.
 * Nothing sticks out of the box, so contacts, cover and routes are those of before. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { constructionSet } from './ConstructionSurface.js';

/** A box with cut edges, 44 triangles, whose cut keeps its size in metres. */
function cutBox(w, h, d, cut, x = 0, y = 0, z = 0) {
  const c = Math.min(cut, w * .3, h * .3, d * .3), X = w / 2, Y = h / 2, Z = d / 2, positions = [], normals = [], normal = new THREE.Vector3();
  const face = (...points) => { const [a, b, e] = points.map(p => new THREE.Vector3(...p)); normal.subVectors(b, a).cross(e.clone().sub(a)); const flip = normal.dot(a) < 0; if (flip) { points.reverse(); normal.negate(); } normal.normalize(); for (let i = 1; i < points.length - 1; i++) for (const p of [points[0], points[i], points[i + 1]]) { positions.push(p[0] + x, p[1] + y, p[2] + z); normals.push(normal.x, normal.y, normal.z); } };
  for (const s of [-1, 1]) {
    face([s * X, -Y + c, -Z + c], [s * X, Y - c, -Z + c], [s * X, Y - c, Z - c], [s * X, -Y + c, Z - c]);
    face([-X + c, s * Y, -Z + c], [X - c, s * Y, -Z + c], [X - c, s * Y, Z - c], [-X + c, s * Y, Z - c]);
    face([-X + c, -Y + c, s * Z], [X - c, -Y + c, s * Z], [X - c, Y - c, s * Z], [-X + c, Y - c, s * Z]);
    for (const t of [-1, 1]) {
      face([s * X, t * (Y - c), -Z + c], [s * X, t * (Y - c), Z - c], [s * (X - c), t * Y, Z - c], [s * (X - c), t * Y, -Z + c]);
      face([s * X, -Y + c, t * (Z - c)], [s * X, Y - c, t * (Z - c)], [s * (X - c), Y - c, t * Z], [s * (X - c), -Y + c, t * Z]);
      face([-X + c, s * Y, t * (Z - c)], [X - c, s * Y, t * (Z - c)], [X - c, s * (Y - c), t * Z], [-X + c, s * (Y - c), t * Z]);
      for (const u of [-1, 1]) face([s * X, t * (Y - c), u * (Z - c)], [s * (X - c), t * Y, u * (Z - c)], [s * (X - c), t * (Y - c), u * Z]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(positions.length / 3 * 2), 2)); return g;
}

/** @returns {THREE.BufferGeometry} same bounds as BoxGeometry(w, h, d). `grown` keeps soft masses without carpentry. */
export function framedBlock(w, h, d, grown = false) {
  const size = [w, h, d], thin = Math.min(w, h, d); if (grown) return cutBox(w, h, d, .3);
  const long = size.indexOf(Math.max(...size)), others = [0, 1, 2].filter(i => i !== long);
  const upright = h >= .9 && Math.max(w, d) >= 1.3; // A wall, a cabinet, a cover: posts along each side, sill and coping.
  if (!upright && size[long] < 3.2 || thin < .18) return cutBox(w, h, d, Math.min(.05, thin * .2));
  const parts = [], depth = Math.min(.2, thin * .13);
  if (!upright) { // A beam, a slab: collars along its length.
    const core = [...size]; for (const i of others) core[i] -= depth * 2; core[long] -= .02; parts.push(cutBox(...core, .03));
    const count = Math.max(2, Math.round(size[long] / 2.6) + 1), wide = Math.min(.34, size[long] * .08);
    for (let i = 0; i < count; i++) { const part = [...size], at = [0, 0, 0]; part[long] = wide; at[long] = (i / (count - 1) - .5) * (size[long] - wide); parts.push(cutBox(...part, .035, ...at)); }
    return merge(parts);
  }
  const band = Math.min(.34, h * .13), post = Math.min(.36, Math.max(w, d) * .11);
  parts.push(cutBox(w - depth * 2, h - .04, d - depth * 2, .03), cutBox(w, band * 1.25, d, .05, 0, -h / 2 + band * .625, 0), cutBox(w, band, d, .06, 0, h / 2 - band / 2, 0));
  if (h > 4.4) parts.push(cutBox(w - depth * .5, band * .7, d - depth * .5, .04, 0, h * .12, 0));
  const alongX = w >= d, run = Math.max(w, d), count = Math.max(2, Math.round(run / 2.7) + 1);
  for (let i = 0; i < count; i++) { const at = (i / (count - 1) - .5) * (run - post); parts.push(alongX ? cutBox(post, h - band * .5, d - .012, .045, at, 0, 0) : cutBox(w - .012, h - band * .5, post, .045, 0, 0, at)); }
  if (Math.min(w, d) > 3.4) for (const s of [-1, 1]) parts.push(alongX ? cutBox(w - .012, h - band * .5, post, .045, 0, 0, s * (d * .2)) : cutBox(post, h - band * .5, d - .012, .045, s * (w * .2), 0, 0));
  return merge(parts);
}
function merge(parts) { const g = mergeGeometries(parts); parts.forEach(part => part.dispose()); return g; }

/** Gives every bare opaque box under `root` its built shape. @returns {number} boxes changed. */
export function frameBlocks(environment, root) {
  let changed = 0; const grown = environment.type === 'hive';
  root.traverse(mesh => {
    if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh || mesh.geometry.type !== 'BoxGeometry' || Array.isArray(mesh.material) || !constructionSet(mesh.material, environment.type)) return;
    const { width, height, depth, widthSegments, heightSegments, depthSegments } = mesh.geometry.parameters; mesh.geometry.boundingBox ?? mesh.geometry.computeBoundingBox();
    const { min, max } = mesh.geometry.boundingBox; // Moved, bent or cut boxes are shapes of their own.
    if (widthSegments * heightSegments * depthSegments > 1 || Math.abs(max.x - width / 2) + Math.abs(min.y + height / 2) + Math.abs(max.y - height / 2) + Math.abs(max.z - depth / 2) > 1e-3) return;
    if (Math.max(width, height, depth) < 1 || Math.min(width, height, depth) < .12) return;
    mesh.geometry = environment.geometry(`framed-${width.toFixed(2)}-${height.toFixed(2)}-${depth.toFixed(2)}`, () => framedBlock(width, height, depth, grown)); changed++;
  });
  return changed;
}
