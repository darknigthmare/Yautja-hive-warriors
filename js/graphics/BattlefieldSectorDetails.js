/* Sector-sized narrative landmarks and biome-integrated trail/corridor dressing.
 * The combat floor remains Y0. Static details merge by material, belong to
 * EnvironmentManager and cull with their sector. These are local set designs,
 * not measured scans of film locations. */
import * as THREE from 'three';
import { galleryModules, galleryStyle } from '../entities/Galleries.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { beveledBlockGeometry } from './EnvironmentDetails.js';

const COLORS = {
  forest: [0x665d46, 0x56645b, 0xe3ba74], jungle: [0x716a50, 0x5e694d, 0xd8bc76],
  hive: [0x554852, 0x827481, 0xb5cba1], temple: [0x777c70, 0xa7a68b, 0xc9d1a7],
  rooftop: [0x626a69, 0x969e96, 0xf2bf78], city: [0x4c5663, 0x8896a4, 0xf5b856],
  desert: [0x9a754e, 0xc7a372, 0xf2b554], station: [0x646e6b, 0xa5aaa0, 0xf4c288]
};
const SPOTS = [[25, 25], [29, 25], [25, 29], [32, 32], [35, 26], [26, 35], [36, 32], [32, 36]];
const QUADRANTS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

function footprintDistance(x, z, collider) {
  const dx = x - collider.x, dz = z - collider.z;
  if (collider.halfWidth == null) return Math.hypot(dx, dz) - (collider.radius ?? 0);
  const c = Math.cos(collider.rotation ?? 0), s = Math.sin(collider.rotation ?? 0);
  const lx = dx * c - dz * s, lz = dx * s + dz * c;
  return Math.hypot(lx - THREE.MathUtils.clamp(lx, -collider.halfWidth, collider.halfWidth), lz - THREE.MathUtils.clamp(lz, -collider.halfDepth, collider.halfDepth));
}

function chooseSite(env, sector, radius, used, quadrant) {
  const [cx, cz] = sector.center;
  const [sx, sz] = QUADRANTS[quadrant];
  const b = sector.bounds;
  for (const [offsetX, offsetZ] of SPOTS) {
    const x = offsetX * sx, z = offsetZ * sz;
    if (Math.abs(x) - radius < 11 || Math.abs(z) - radius < 11) continue;
    if (cx + x - radius < b.minX + 4 || cx + x + radius > b.maxX - 4 || cz + z - radius < b.minZ + 4 || cz + z + radius > b.maxZ - 4) continue;
    if (Math.hypot(cx + x - sector.objective.position[0], cz + z - sector.objective.position[1]) < radius + 10) continue;
    if (used.some(site => Math.hypot(site.x - x, site.z - z) < site.radius + radius + 3)) continue;
    if (env.colliders.some(collider => footprintDistance(cx + x, cz + z, collider) < radius + 1)) continue;
    const result = { x, z, radius, scale: 1.2, quadrant }; used.push(result); return result;
  }
  return null;
}

function builder(env, parent, name, center, yaw = 0) {
  const type = env.type ?? 'forest', organic = type === 'forest' || type === 'jungle';
  const palette = COLORS[type] ?? COLORS.forest;
  const group = new THREE.Group(); group.name = name; group.position.set(center[0], 0, center[1]); group.rotation.y = yaw;
  parent.add(group); group.userData.environmentDetail = true;
  const material = (key, options) => env.material(`sector-set-${type}-${key}`, options);
  const mats = {
    structure: material('structure', { color: palette[0], roughness: organic || type === 'temple' || type === 'desert' ? 0.92 : 0.76, metalness: organic || type === 'temple' || type === 'desert' ? 0.04 : 0.24, surface: organic ? 'bark' : type === 'temple' || type === 'desert' ? 'stone' : type === 'hive' ? 'chitin' : 'armor' }),
    edge: material('edge', { color: palette[1], roughness: type === 'desert' ? 0.88 : 0.67, metalness: type === 'temple' || type === 'desert' ? 0.08 : 0.56, surface: type === 'temple' || type === 'desert' ? 'stone' : 'metal' }),
    dark: material('recess', { color: type === 'hive' ? 0x25232b : 0x252c29, roughness: 0.84, metalness: 0.15, surface: type === 'hive' ? 'chitin' : 'metal' }),
    signal: material('signal', { color: palette[2], emissive: palette[2], emissiveIntensity: 0.45, roughness: 0.55, metalness: 0.15, surface: 'metal' }),
    canvas: material('canvas', { color: 0x4b594b, roughness: 0.96, metalness: 0.04, surface: 'fabric' }),
    resin: material('resin', { color: 0x3e3941, roughness: 0.47, metalness: 0.14, surface: 'chitin' })
  };
  const shapes = {
    block: env.geometry('sector-set-beveled-block', beveledBlockGeometry),
    flat: env.geometry('sector-set-flat-block', () => new THREE.BoxGeometry(1, 1, 1)),
    cylinder: env.geometry('sector-set-cylinder', () => new THREE.CylinderGeometry(1, 1, 1, 14)),
    sphere: env.geometry('sector-set-organic-node', () => new THREE.SphereGeometry(1, 14, 9))
  };
  const batches = new Map(), transform = new THREE.Matrix4(), local = new THREE.Matrix4(), feature = new THREE.Matrix4(), q = new THREE.Quaternion();
  let featureYaw = 0, featureScale = 1, pieceCount = 0, colliderCount = 0;
  const worldCenter = new THREE.Vector3(center[0], 0, center[1]), worldQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  const add = (shape, mat, position, scale = [1, 1, 1], rotation = [0, 0, 0]) => {
    q.setFromEuler(new THREE.Euler(...rotation));
    local.compose(new THREE.Vector3(...position), q, new THREE.Vector3(...scale)); transform.multiplyMatrices(feature, local);
    const prepared = shape.index ? shape.toNonIndexed() : shape.clone(); prepared.applyMatrix4(transform);
    // Texel density follows physical dimensions instead of one texture stretched
    // over the entire building. UV seams stay on individual modelled panels.
    const p = prepared.attributes.position, n = prepared.attributes.normal, uv = prepared.attributes.uv;
    for (let vertex = 0; vertex < p.count; vertex++) {
      if (Math.abs(n.getY(vertex)) > 0.65) uv.setXY(vertex, p.getX(vertex) / 3, p.getZ(vertex) / 3);
      else if (Math.abs(n.getX(vertex)) > 0.65) uv.setXY(vertex, p.getZ(vertex) / 3, p.getY(vertex) / 3);
      else uv.setXY(vertex, p.getX(vertex) / 3, p.getY(vertex) / 3);
    }
    const pieces = batches.get(mat) ?? []; pieces.push(prepared); batches.set(mat, pieces); pieceCount++;
  };
  const solid = (position, size, rotation = 0) => {
    const point = new THREE.Vector3(...position).applyMatrix4(feature).applyQuaternion(worldQ).add(worldCenter);
    env.addBoxCollider(point.x, point.z, size[0] * featureScale / 2, size[2] * featureScale / 2, (position[1] + size[1] / 2) * featureScale, yaw + featureYaw + rotation);
    env.colliders.at(-1).owner = name; colliderCount++;
  };
  const box = (mat, p, size, rotation = [0, 0, 0], flat = false) => add(flat ? shapes.flat : shapes.block, mat, p, size, rotation);
  const solidBox = (mat, p, size, rotation = 0) => { box(mat, p, size, [0, rotation, 0]); solid(p, size, rotation); };
  const cylinder = (mat, p, scale, rotation = [0, 0, 0]) => add(shapes.cylinder, mat, p, scale, rotation);
  const sphere = (mat, p, scale) => add(shapes.sphere, mat, p, scale);
  const solidSphere = (mat, p, scale) => {
    sphere(mat, p, scale);
    const center = new THREE.Vector3(...p).applyMatrix4(feature).applyQuaternion(worldQ).add(worldCenter);
    const angle = yaw + featureYaw, cosine = Math.cos(angle), sine = Math.sin(angle);
    const a = scale[0] * featureScale, zRadius = scale[2] * featureScale, a2 = a * a, z2 = zRadius * zRadius, height = (p[1] + scale[1]) * featureScale;
    const collider = { x: center.x, z: center.z, halfWidth: a, halfDepth: zRadius, height, rotation: angle, owner: name, shape: 'ellipse',
      resolveMovement(position, radius) {
        if (position.y > height + 0.2) return position;
        const dx = position.x - center.x, dz = position.z - center.z;
        const x = dx * cosine - dz * sine, z = dx * sine + dz * cosine;
        if (Math.abs(x) > a + radius || Math.abs(z) > zRadius + radius) return position;
        const norm = x * x / a2 + z * z / z2;
        let nearestX, nearestZ, nx, nz;
        if (norm < 1) {
          const inverse = norm > 1e-12 ? 1 / Math.sqrt(norm) : 0;
          nearestX = x * inverse; nearestZ = inverse ? z * inverse : zRadius;
          nx = nearestX / a2; nz = nearestZ / z2;
        } else {
          // Nearest point on a convex ellipse. Bisection is bounded and only
          // needed near the core; it avoids its rectangular navigation margin.
          let low = 0, high = Math.max(a, zRadius) * (Math.hypot(x, z) + Math.max(a, zRadius));
          for (let iteration = 0; iteration < 32; iteration++) {
            const t = (low + high) / 2;
            const value = a2 * x * x / (t + a2) ** 2 + z2 * z * z / (t + z2) ** 2;
            if (value > 1) low = t; else high = t;
          }
          const t = (low + high) / 2;
          nearestX = a2 * x / (t + a2); nearestZ = z2 * z / (t + z2);
          nx = x - nearestX; nz = z - nearestZ;
          const distance = Math.hypot(nx, nz);
          if (distance >= radius) return position;
          if (distance < 1e-10) { nx = nearestX / a2; nz = nearestZ / z2; }
        }
        const length = Math.hypot(nx, nz);
        const resolvedX = nearestX + nx / length * radius, resolvedZ = nearestZ + nz / length * radius;
        position.x = center.x + resolvedX * cosine + resolvedZ * sine;
        position.z = center.z - resolvedX * sine + resolvedZ * cosine;
        return position;
      }
    };
    env.colliders.push(collider); colliderCount++;
  };
  const pipe = (mat, points, radius = 0.14, segments = 14) => {
    const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point))), segments, radius, 6, false);
    add(geometry, mat, [0, 0, 0]); geometry.dispose();
  };
  const scope = (site, rotation, callback) => {
    featureYaw = rotation; featureScale = site.scale ?? 1;
    feature.compose(new THREE.Vector3(site.x, 0, site.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotation), new THREE.Vector3().setScalar(featureScale));
    callback(); feature.identity(); featureYaw = 0; featureScale = 1;
  };
  const finish = () => {
    let triangles = 0, drawMeshes = 0;
    for (const [mat, pieces] of batches) {
      const geometry = env.geometry(`${name}-batch-${drawMeshes}`, () => mergeGeometries(pieces, false)); pieces.forEach(piece => piece.dispose());
      const mesh = env.mesh(geometry, mat, [0, 0, 0], [1, 1, 1], group); mesh.name = `${name}-${drawMeshes++}`;
      triangles += (geometry.index?.count ?? geometry.attributes.position.count) / 3;
    }
    group.userData.diagnostics = { triangles, drawMeshes, modelledPieces: pieceCount, colliders: colliderCount, floorY: 0 };
    return group;
  };
  return { group, mats, box, solid, solidBox, cylinder, sphere, solidSphere, pipe, scope, finish };
}

function hardware(b, x, z, width = 5, height = 3) {
  const m = b.mats;
  b.solidBox(m.structure, [x, height / 2, z], [width, height, 3]);
  b.box(m.dark, [x, height * 0.55, z + 1.52], [width * 0.78, height * 0.6, 0.1]);
  for (const side of [-1, 1]) b.box(m.edge, [x + side * (width / 2 - 0.24), height / 2, z + 1.59], [0.16, height * 0.84, 0.12]);
  for (let vent = 0; vent < 5; vent++) b.box(m.edge, [x - width * 0.29 + vent * width * 0.145, height * 0.6, z + 1.61], [0.14, height * 0.35, 0.12], [0, 0, 0], true);
  for (const side of [-1, 1]) for (const row of [0.2, 0.82]) b.cylinder(m.dark, [x + side * (width / 2 - 0.24), height * row, z + 1.68], [0.065, 0.035, 0.065], [Math.PI / 2, 0, 0]);
  b.box(m.signal, [x + width * 0.24, height * 0.25, z + 1.61], [0.35, 0.17, 0.12]);
  b.box(m.edge, [x, height + 0.05, z], [width + 0.25, 0.14, 3.2]);
}

function fieldShelter(b, command) {
  const m = b.mats;
  for (const side of [-1, 1]) for (const end of [-1, 1]) b.solidBox(m.structure, [side * 4.7, 3.5, end * 3.5], [0.35, 7, 0.35]);
  // The roof is an overhead visual, never a full-height collision blocking the
  // walkable space below it. Only the actual grounded posts are solid.
  for (const side of [-1, 1]) b.box(m.canvas, [side * 2.5, 7.2, 0], [5.25, 0.17, 8], [0, 0, side * 0.14]);
  b.box(m.edge, [0, 7.55, 0], [0.18, 0.18, 8.4]);
  hardware(b, command ? -1.7 : 0, -1, command ? 5.4 : 4.4, 2.5);
  for (let crate = 0; crate < 3; crate++) {
    const x = 3.2, z = -2.4 + crate * 2;
    b.solidBox(m.edge, [x, 0.8, z], [1.45, 1.6, 1.45]);
    b.box(m.dark, [x, 1.65, z], [1.54, 0.1, 1.54]);
    for (const side of [-1, 1]) b.box(m.dark, [x + side * 0.42, 0.8, z + 0.74], [0.09, 1.4, 0.06], [0, 0, 0], true);
  }
  if (command) {
    b.solidBox(m.edge, [-4, 5, -3], [0.22, 10, 0.22]);
    b.cylinder(m.dark, [-4, 9.6, -3], [1.2, 0.16, 1.2], [0.42, 0, 0]);
    b.box(m.signal, [-4, 10.2, -3], [0.28, 0.28, 0.28]);
  }
}

/* Val Verde hero set-piece: Hopper's crashed UH-1 Huey tangled high inside
 * giant gnarled jungle banyan branches, with grounded trunk colliders leaving
 * natural clearing movement underneath and around the wreckage. */
function hopperHueyCanopy(b) {
  const m = b.mats;
  // Twin ancient banyan support trunks + cradling upper canopy boughs
  for (const side of [-1, 1]) {
    b.solidBox(m.structure, [side * 4.3, 4.1, -1.2], [1.45, 8.2, 1.45]);
    b.pipe(m.structure, [
      [side * 4.2, 0.2, -1.2],
      [side * 4.6, 4.2, -1.0],
      [side * 2.5, 6.8, -0.4],
      [side * 0.4, 7.6, 0.2]
    ], 0.36, 12);
    b.pipe(m.structure, [
      [side * 4.3, 1.0, -1.1],
      [side * 5.2, 0.35, 0.6],
      [side * 5.8, 0.1, 2.0]
    ], 0.26, 8);
  }
  // Crashed UH-1 Huey fuselage tilted nose-down & rolled in the canopy forks
  b.box(m.canvas, [-0.2, 6.4, 0.1], [2.4, 1.85, 5.2], [0.26, 0.18, 0.32]);
  // Dark shattered cockpit windscreen & open troop door bay
  b.box(m.dark, [0.15, 5.9, 2.55], [2.05, 1.15, 0.9], [0.42, 0.18, 0.32]);
  b.box(m.dark, [-0.2, 6.3, 0.1], [2.52, 1.12, 2.2], [0.26, 0.18, 0.32], true);
  // Top turbine cowling & exhaust nozzle
  b.box(m.edge, [-0.55, 7.6, -0.4], [1.2, 0.68, 2.6], [0.26, 0.18, 0.32]);
  b.cylinder(m.dark, [-0.65, 7.75, -1.8], [0.28, 0.85, 0.28], [Math.PI / 2 + 0.25, 0, 0.2]);
  // Snapped angled tail boom + vertical stabilizer fin
  b.box(m.canvas, [-1.05, 7.45, -4.1], [0.72, 0.65, 4.4], [0.24, 0.32, 0.28]);
  b.box(m.edge, [-1.45, 8.6, -6.0], [0.18, 1.85, 1.05], [0.12, 0.32, 0.36]);
  // Bent main rotor mast & two long splayed Huey rotor blades catching the branches
  b.cylinder(m.edge, [-0.55, 8.5, 0.1], [0.22, 1.4, 0.22], [0.24, 0, 0.32]);
  b.box(m.dark, [-0.55, 9.1, 0.1], [9.8, 0.08, 0.36], [0.16, 0.45, 0.36], true);
  b.box(m.dark, [-0.55, 9.05, 0.1], [0.36, 0.08, 9.2], [0.28, -0.35, 0.18], true);
  // Bent landing skids & dangling hoist cables / jungle lianas
  for (const side of [-1, 1]) {
    b.box(m.edge, [side * 1.15 + 0.3, 5.05, 0.3], [0.14, 0.14, 4.2], [0.26, 0.18, 0.32], true);
    b.pipe(m.dark, [[side * 1.1, 5.2, 1.2], [side * 1.25, 2.8, 1.5], [side * 0.95, 0.2, 1.9]], 0.06, 10);
  }
  // Grounded fallen munitions crate + blinking amber distress transponder below
  b.solidBox(m.edge, [0.4, 0.75, 2.5], [1.9, 1.5, 1.5], 0.28);
  b.box(m.signal, [0.4, 1.58, 2.5], [0.36, 0.16, 0.36], [0, 0.28, 0], true);
}

/* Crashed Yautja Scout Ship hull wedge (Gunnison Forest / Game Preserve / Ryushi). */
function crashedScoutShip(b) {
  const m = b.mats;
  b.solidBox(m.edge, [0, 1.9, -0.4], [5.8, 3.6, 7.2], 0.22);
  b.box(m.structure, [0.3, 3.8, -0.8], [4.6, 1.7, 6.2], [0.24, 0.22, -0.18]);
  // Swept angular Yautja wing fins & dorsal ridge
  for (const side of [-1, 1]) {
    b.box(m.edge, [side * 3.8, 2.4, -1.2], [3.2, 0.45, 4.6], [0.18, 0.22, side * -0.42]);
    b.box(m.signal, [side * 2.1, 3.5, 1.9], [0.22, 0.22, 2.8], [0.22, 0.22, -0.16], true);
  }
  b.box(m.dark, [0, 2.6, 3.3], [2.4, 1.3, 0.55], [0.22, 0.22, 0]);
  // Impact trench boulders framing the embedded prow
  b.solidSphere(m.structure, [-3.9, 0.9, 2.4], [1.6, 1.15, 1.5]);
  b.solidSphere(m.structure, [4.1, 0.85, 2.2], [1.45, 1.05, 1.6]);
}

/* Guerrilla jungle camp outpost: sandbag parapet, timber hut & radio mast. */
function guerrillaCampOutpost(b, command) {
  const m = b.mats;
  for (const side of [-1, 1]) for (const end of [-1, 1]) b.solidBox(m.structure, [side * 4.2, 2.9, end * 3.1], [0.38, 5.8, 0.38]);
  for (const side of [-1, 1]) b.box(m.canvas, [side * 2.2, 6.1, 0], [4.8, 0.18, 7.4], [0, 0, side * 0.22]);
  b.box(m.structure, [0, 6.5, 0], [0.22, 0.22, 7.8]);
  // Sandbag & timber chest-high firing parapet
  b.solidBox(m.canvas, [-0.8, 0.72, 2.5], [6.2, 1.44, 1.35]);
  b.solidBox(m.edge, [2.6, 0.85, -1.2], [2.2, 1.7, 2.2], 0.18);
  b.box(m.dark, [-1.4, 1.4, -1.3], [3.6, 1.5, 1.8]);
  b.box(m.signal, [-1.4, 2.25, -0.35], [0.42, 0.22, 0.12], [0, 0, 0], true);
  if (command) {
    b.solidBox(m.edge, [-4.3, 5.2, -2.8], [0.26, 10.4, 0.26]);
    b.box(m.edge, [-4.3, 8.9, -2.8], [3.2, 0.14, 0.16]);
    b.box(m.signal, [-4.3, 10.5, -2.8], [0.28, 0.28, 0.28]);
  }
}

/* Riverbank rocky cascade outcrop & mossy driftwood crossing cover. */
function riverCascadeOutcrop(b) {
  const m = b.mats;
  b.solidSphere(m.structure, [-2.4, 1.7, -1.4], [2.8, 2.2, 2.4]);
  b.solidSphere(m.structure, [2.3, 2.4, -1.8], [2.9, 3.1, 2.5]);
  b.box(m.edge, [0.1, 4.3, -2.0], [5.4, 0.75, 2.6], [0.06, 0.12, -0.05]);
  // Foaming cascade ribs pouring down the wet cliff face
  for (let i = -1; i <= 1; i++) {
    b.pipe(m.signal, [[i * 1.15, 4.3, -0.9], [i * 1.25, 2.2, -0.2], [i * 1.1, 0.15, 0.6]], 0.18, 10);
  }
  // Bleached fallen riverside driftwood log
  b.cylinder(m.structure, [0.4, 0.75, 2.7], [0.75, 6.8, 0.75], [Math.PI / 2, 0, 0.24]);
  b.solid([0.4, 0.75, 2.7], [6.4, 1.5, 1.5], 0.24);
}

/* Dutch's deep-jungle counterweight log-drop trap rig & stake barricade. */
function dutchTrapClearing(b) {
  const m = b.mats;
  for (const side of [-1, 1]) {
    b.solidBox(m.structure, [side * 4.0, 3.9, -1.0], [1.1, 7.8, 1.1]);
    b.pipe(m.dark, [[side * 3.8, 7.4, -1.0], [side * 2.1, 5.6, -0.4], [side * 0.4, 4.8, 0.1]], 0.09, 10);
  }
  // Suspended massive spiked counterweight log high between the jungle trunks
  b.cylinder(m.structure, [0, 5.1, -0.5], [0.78, 7.4, 0.78], [0, 0, Math.PI / 2 + 0.06]);
  for (let s = -3; s <= 3; s++) {
    b.box(m.edge, [s * 0.95, 4.4, -0.5], [0.14, 1.35, 0.14], [0.22, 0, s * 0.06], true);
  }
  // Grounded sharpened wooden cheval-de-frise cover + moss stone
  b.solidBox(m.structure, [-1.2, 0.9, 2.5], [4.6, 1.8, 1.6], 0.14);
  for (let k = -2; k <= 2; k++) {
    b.cylinder(m.edge, [-1.2 + k * 0.95, 1.25, 2.5], [0.12, 2.8, 0.12], [0.48, 0, k * 0.1]);
  }
  b.solidSphere(m.dark, [3.2, 1.0, 2.1], [1.6, 1.2, 1.5]);
}

/* Plains Comanche timber & hide lodge (Prey 1719). */
function comancheLodge(b) {
  const m = b.mats;
  b.solidSphere(m.canvas, [0, 2.2, -1.2], [3.3, 3.6, 3.3]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.pipe(m.structure, [
      [Math.cos(a) * 3.8, 0.1, -1.2 + Math.sin(a) * 3.8],
      [Math.cos(a) * 1.4, 4.4, -1.2 + Math.sin(a) * 1.4],
      [-Math.cos(a) * 0.5, 7.2, -1.2 - Math.sin(a) * 0.5]
    ], 0.13, 8);
  }
  // Stone camp hearth & wooden drying rack
  b.solidBox(m.structure, [3.6, 1.4, 2.1], [2.2, 2.8, 0.9], -0.32);
  b.box(m.canvas, [3.6, 1.75, 2.1], [1.8, 1.6, 0.12], [0, -0.32, 0], true);
  b.solidSphere(m.dark, [-2.4, 0.55, 2.6], [1.4, 0.65, 1.4]);
  b.box(m.signal, [-2.4, 0.95, 2.6], [0.45, 0.25, 0.45], [0, 0.5, 0], true);
}

/* Super Predator Game Preserve bone-and-iron totem camp. */
function predatorTotemCamp(b) {
  const m = b.mats;
  // Towering lashed Yautja hunting totem pole
  b.solidBox(m.structure, [0, 4.8, -1.4], [1.2, 9.6, 1.2], 0.25);
  for (const [y, w, yaw] of [[3.2, 3.8, 0.2], [5.8, 4.8, -0.25], [8.1, 3.2, 0.35]]) {
    b.box(m.edge, [0, y, -1.4], [w, 0.28, 0.32], [0, yaw, 0]);
    for (const s of [-1, 1]) b.sphere(m.signal, [s * (w * 0.42), y - 0.35, -1.4], [0.34, 0.42, 0.34]);
  }
  // Flanking jagged basalt ambush stones & iron cage frame
  for (const side of [-1, 1]) {
    b.solidBox(m.dark, [side * 3.9, 1.6, 1.8], [2.1, 3.2, 2.2], side * 0.3);
    b.box(m.edge, [side * 3.9, 3.5, 1.8], [0.18, 2.4, 0.18]);
  }
}

/* Wild natural clearing cover: moss-draped boulder outcrop + fallen trunk. */
function naturalClearingCairn(b) {
  const m = b.mats;
  b.solidSphere(m.structure, [-1.9, 1.6, -1.2], [2.9, 2.3, 2.5]);
  b.solidSphere(m.dark, [2.4, 1.2, -0.4], [2.2, 1.6, 2.1]);
  b.cylinder(m.structure, [0.4, 0.85, 2.4], [0.82, 7.2, 0.82], [Math.PI / 2, 0, -0.22]);
  b.solid([0.4, 0.85, 2.4], [6.8, 1.7, 1.6], -0.22);
  b.pipe(m.structure, [[-3.8, 0.2, 0.4], [-2.5, 2.6, -0.6], [-0.4, 3.7, -1.3], [2.1, 2.9, -1.1]], 0.24, 12);
}

function stoneMonument(b, shrine) {
  const m = b.mats;
  for (const side of [-1, 1]) {
    const height = shrine ? 9 : 7;
    b.solidBox(m.structure, [side * 4.2, height / 2, -1.6], [2.5, height, 3]);
    b.box(m.edge, [side * 4.2, height + 0.17, -1.6], [3.1, 0.34, 3.6]);
    for (let row = 0; row < 5; row++) {
      b.box(m.dark, [side * 4.2, 1 + row * 1.25, -0.07], [1.8, 0.07, 0.07], [0, 0, 0], true);
      b.box(m.edge, [side * 4.2 - 0.25, 1.36 + row * 1.25, -0.02], [0.12, 0.45, 0.05], [0, 0, 0.32], true);
      b.box(m.edge, [side * 4.2 + 0.25, 1.3 + row * 1.25, -0.02], [0.36, 0.1, 0.06], [0, 0, -0.2], true);
    }
  }
  // Broken lintels preserve an opening and a readable ruin silhouette.
  for (const side of [-1, 1]) b.box(m.structure, [side * 2.9, shrine ? 9.2 : 7.2, -1.6], [4.8, 1, 3.3], [0, side * 0.05, side * -0.055]);
  b.solidBox(m.structure, [0, 0.75, 2.2], [4.4, 1.5, 2.7]);
  b.box(m.dark, [0, 1.56, 2.2], [3.9, 0.12, 2.3]);
  for (let mark = 0; mark < 6; mark++) b.box(m.signal, [-1.5 + mark * 0.6, 1.64, 2.2], [0.14, 0.035, 0.8], [0, mark % 2 ? 0.25 : -0.25, 0], true);
  for (const side of [-1, 1]) b.solidBox(m.structure, [side * 5.8, 0.7, 3.6], [1.6, 1.4, 2.2], side * 0.24);
}

function resinGrowth(b, royal) {
  const m = b.mats;
  b.solidBox(m.resin, [0, 1.1, -1.4], [5.8, 2.2, 4.8]);
  b.solidSphere(m.resin, [0, 2.8, -1.6], [3.6, 2.6, 2.6]);
  for (const side of [-1, 1]) {
    b.solidBox(m.resin, [side * 4.6, 2.4, -1.8], [1.5, 4.8, 2]);
    for (let rib = 0; rib < 4; rib++) {
      const z = -4 + rib * 1.6;
      b.pipe(m.edge, [[side * 5.2, 0.15, z], [side * 4.6, 3, z], [side * 2.9, royal ? 8.1 : 6, z - 0.3], [side * 0.9, royal ? 9 : 6.8, z - 0.8]], 0.18 + rib * 0.018, 12);
    }
  }
  for (let vent = 0; vent < 4; vent++) {
    const x = (vent - 1.5) * 1.1;
    b.cylinder(m.dark, [x, 4.9, -1.4], [0.34, 1.1, 0.34], [0.25, 0, -x * 0.08]);
    b.cylinder(m.signal, [x, 5.48, -1.26], [0.19, 0.06, 0.19], [0.25, 0, -x * 0.08]);
  }
  b.pipe(m.resin, [[-5, 0.18, 3.5], [-2.8, 0.4, 2.6], [0, 0.2, 3.4], [4.7, 0.15, 3]], 0.25, 14);
}

function machineBank(b, command) {
  const m = b.mats;
  hardware(b, -3.1, -0.9, 4.8, command ? 4.7 : 4);
  hardware(b, 3.1, -0.9, 4.8, command ? 3.6 : 5);
  for (const side of [-1, 1]) {
    b.pipe(m.edge, [[side * 5.8, 0.3, -2], [side * 6.6, 1, -2.4], [side * 6.6, 5.4, -2.4], [side * 4.2, 5.9, -2.2]], 0.22, 12);
    b.box(m.dark, [side * 4.9, 0.15, 3.5], [2.7, 0.3, 1.5]);
    for (let rung = 0; rung < 5; rung++) b.box(m.edge, [side * 4.9, 0.34, 2.95 + rung * 0.27], [2.3, 0.08, 0.09], [0, 0, 0], true);
  }
  if (command) {
    for (let panel = 0; panel < 3; panel++) {
      b.box(m.dark, [-2 + panel * 2, 3.2, 1.9], [1.6, 1.05, 0.24], [-0.18, 0, 0]);
      b.box(m.signal, [-2 + panel * 2, 3.22, 2.04], [1.3, 0.66, 0.04], [-0.18, 0, 0], true);
    }
    b.solidBox(m.structure, [0, 1.2, 2], [7, 2.4, 1.8]);
  }
}

function timberWorks(b) {
  const m = b.mats;
  for (let row = 0; row < 2; row++) for (let column = 0; column < 4 - row; column++) {
    const x = -3.6 + column * 2.1 + row * 0.9, y = 0.85 + row * 1.5;
    b.cylinder(m.structure, [x, y, -1], [0.85, 7.2, 0.85], [Math.PI / 2, 0, 0]);
    b.cylinder(m.structure, [x, y, 2.65], [0.68, 0.07, 0.68], [Math.PI / 2, 0, 0]);
  }
  b.solid([-0.45, 1.55, -1], [8.4, 3.1, 7.2]);
  for (const z of [-3.5, 1.5]) b.box(m.edge, [-0.4, 1.7, z], [8.9, 0.2, 0.22]);
  b.solidBox(m.edge, [5.6, 1.1, -1.4], [1.9, 2.2, 3.6]);
}

function relaySpire(b) {
  const m = b.mats;
  hardware(b, 0, 0, 6, 3.2);
  b.solidBox(m.edge, [-3.8, 5.4, -2.4], [0.42, 10.8, 0.42]);
  for (let tier = 0; tier < 3; tier++) {
    const y = 7.3 + tier * 1.2;
    b.box(m.edge, [-3.8, y, -2.4], [3.8 - tier * 0.8, 0.14, 0.18]);
    for (const side of [-1, 1]) b.box(m.signal, [-3.8 + side * (1.7 - tier * 0.4), y, -2.4], [0.12, 0.55, 0.2]);
  }
  b.pipe(m.dark, [[-3.8, 10.3, -2.4], [-3.5, 5.4, -2.1], [-2.4, 3.3, -0.5], [0.2, 2.8, -0.5]], 0.08, 14);
}

function specimenRack(b) {
  const m = b.mats;
  for (let pod = -1; pod <= 1; pod++) {
    const x = pod * 3.5;
    b.solidBox(m.edge, [x, 0.25, -1], [2.5, 0.5, 2.5]);
    b.cylinder(m.edge, [x, 5.4, -1], [1.28, 0.2, 1.28]);
    b.cylinder(m.edge, [x, 0.65, -1], [1.28, 0.2, 1.28]);
    // Opaque containment vessels, not fake interactive eggs or extra enemies.
    b.solidSphere(m.resin, [x, 2.8, -1], [1.1, 2.5, 1.1]);
    b.box(m.signal, [x, 2.8, 0.13], [0.12, 3.2, 0.045], [0, 0, 0], true);
    for (const side of [-1, 1]) b.box(m.edge, [x + side * 1.03, 2.8, 0.06], [0.12, 4.8, 0.18]);
  }
  b.pipe(m.edge, [[-5, 0.25, -3], [-5, 5.8, -3], [0, 6.2, -3], [5, 5.8, -3], [5, 0.25, -3]], 0.2, 16);
}

function stoneWorkshop(b) {
  const m = b.mats;
  for (const side of [-1, 1]) {
    b.solidBox(m.structure, [side * 3.2, 0.9, -0.8], [3, 1.8, 7.2], side * 0.06);
    b.box(m.edge, [side * 3.2, 1.9, -0.8], [3.4, 0.25, 7.5], [0, side * 0.06, 0]);
    for (let piece = 0; piece < 4; piece++) b.box(m.dark, [side * 3.2, 2.13, -3.1 + piece * 1.5], [2.7, 0.18, 0.8], [0, side * 0.15, 0]);
    b.solidBox(m.structure, [side * 5.9, 2, -3.5], [1.8, 4, 2.2]);
    b.box(m.edge, [side * 5.9, 4.1, -3.5], [2.2, 0.2, 2.5]);
  }
  for (let mark = 0; mark < 5; mark++) b.box(m.signal, [-1.5 + mark * 0.75, 0.026, 4.4], [0.18, 0.035, 1.2], [0, (mark % 2 ? 1 : -1) * 0.22, 0], true);
}

function resinButtress(b, royal) {
  const m = b.mats;
  // A split, tall rib silhouette contrasts with the low solid brood mound.
  // The central opening is real: only the grounded side roots collide.
  for (const side of [-1, 1]) {
    b.solidSphere(m.resin, [side * 4.3, 1.5, 0], [1.4, 1.5, 3.6]);
    for (let rib = 0; rib < 3; rib++) {
      const z = -2.5 + rib * 2.4;
      b.pipe(m.resin, [[side * 4.7, .2, z], [side * 4.9, 4.2, z], [side * 3.5, royal ? 9 : 8, z - .3], [side * 1.3, royal ? 11.4 : 10.2, z - .8]], .34, 14);
      b.pipe(m.edge, [[side * 4.6, .3, z + .3], [side * 4.5, 3.6, z + .2], [side * 3, 7.5, z - .2]], .12, 10);
    }
  }
}

export function buildBattlefieldSectorDetails(env, sector, parent) {
  if (!sector || !parent?.isObject3D) throw new Error('Sector details require an actual sector parent');
  if (sector.index === 0) return null; // Preserve the already detailed insertion zone.
  const name = `battlefield-sector-architecture-${sector.id}`;
  const existing = parent.getObjectByName(name); if (existing) return existing;
  const b = builder(env, parent, name, sector.center), sites = [];
  for (let quadrant = 0; quadrant < 4; quadrant++) chooseSite(env, sector, 11, sites, quadrant);
  const type = env.type, role = sector.id;
  const theme = sector.narrative?.landmarkTheme ?? null;
  const isWildBiome = type === 'jungle' || type === 'forest' || type === 'desert' || type === 'hive';

  for (const site of sites) b.scope(site, Math.atan2(-site.x, -site.z), () => {
    const primary = site.quadrant % 2 === 0;
    // Built architectural biomes sit on low foundation pads; wild biomes sit
    // directly on natural soil/sand/resin so clearings never look like concrete boxes.
    if (!isWildBiome) {
      b.box(env.pathMat ?? b.mats.dark, [0, 0.0015, 0], [17, 0.003, 14], [0, 0, 0], true);
      for (const side of [-1, 1]) b.box(b.mats.edge, [side * 8.35, 0.003, 0], [0.07, 0.001, 13.5], [0, 0, 0], true);
    }
    const mark = (signature, build) => { site.signature = signature; build(); };

    // Canonical narrative landmark routing (Dynasty Warriors environmental storytelling)
    if (theme === 'hopper_huey_canopy') {
      if (primary) mark('hopper-huey-canopy-wreck', () => hopperHueyCanopy(b));
      else mark('natural-clearing-cairn', () => naturalClearingCairn(b));
    } else if (theme === 'guerrilla_outpost') {
      if (primary) mark('guerrilla-camp-outpost', () => guerrillaCampOutpost(b, role === 'relay' || role === 'command'));
      else mark('dutch-canopy-trap-rig', () => dutchTrapClearing(b));
    } else if (theme === 'river_cascade') {
      if (primary) mark('river-cascade-outcrop', () => riverCascadeOutcrop(b));
      else mark('natural-clearing-cairn', () => naturalClearingCairn(b));
    } else if (theme === 'dutch_traps') {
      if (primary) mark('dutch-canopy-trap-rig', () => dutchTrapClearing(b));
      else mark('natural-clearing-cairn', () => naturalClearingCairn(b));
    } else if (theme === 'crashed_scout_ship') {
      if (primary) mark('crashed-scout-ship-hull', () => crashedScoutShip(b));
      else mark('natural-clearing-cairn', () => naturalClearingCairn(b));
    } else if (theme === 'comanche_camp') {
      if (primary) mark('comanche-plains-lodge', () => comancheLodge(b));
      else mark('natural-clearing-cairn', () => naturalClearingCairn(b));
    } else if (theme === 'predator_totems') {
      if (primary) mark('predator-totem-camp', () => predatorTotemCamp(b));
      else mark('natural-clearing-cairn', () => naturalClearingCairn(b));
    } else if (theme === 'hive_breach' || type === 'hive' || (role === 'nest' && (type === 'forest' || type === 'jungle'))) {
      if (primary) mark('low-resin-brood-mound', () => resinGrowth(b, role === 'nest' || role === 'command'));
      else mark('split-resin-rib-buttress', () => resinButtress(b, role === 'nest' || role === 'command'));
    } else if (theme === 'predator_sanctum' && (type === 'jungle' || type === 'forest' || type === 'desert')) {
      if (primary) mark('split-stone-lintel', () => stoneMonument(b, true));
      else mark('predator-totem-camp', () => predatorTotemCamp(b));
    } else if (theme === 'jungle_ruins' || type === 'temple' || type === 'jungle') {
      if (primary) mark('split-stone-lintel', () => stoneMonument(b, role === 'command' || role === 'nest'));
      else mark(type === 'jungle' ? 'natural-clearing-cairn' : 'low-stone-workshop', () => type === 'jungle' ? naturalClearingCairn(b) : stoneWorkshop(b));
    } else if (type === 'desert') {
      if (primary) mark('canyon-sandstone-arch', () => stoneMonument(b, role === 'command' || role === 'nest'));
      else if (role === 'relay' || role === 'command') mark('frontier-field-shelter', () => fieldShelter(b, role === 'command'));
      else mark('natural-clearing-cairn', () => naturalClearingCairn(b));
    } else if (type === 'city') {
      if (role === 'nest' && primary) mark('urban-containment-block', () => specimenRack(b));
      else if (role === 'relay' ? primary : !primary) mark('urban-comm-spire', () => relaySpire(b));
      else if (role === 'foundry' && primary) mark('urban-field-checkpoint', () => fieldShelter(b, false));
      else mark(role === 'command' ? 'urban-command-block' : 'urban-street-block', () => machineBank(b, role === 'command'));
    } else if (type === 'forest') {
      if (role === 'foundry' && primary || site.quadrant === 3 && role !== 'command') mark('stacked-timber-works', () => timberWorks(b));
      else if (role === 'relay' && primary || role === 'command' && site.quadrant === 3) mark('tiered-relay-mast', () => relaySpire(b));
      else mark(primary && role === 'command' ? 'command-bivouac' : 'canvas-field-shelter', () => fieldShelter(b, primary && role === 'command'));
    } else if (role === 'nest' && primary) mark('containment-vessel-rack', () => specimenRack(b));
    else if (role === 'relay' ? primary : !primary) mark('tiered-relay-mast', () => relaySpire(b));
    else mark(role === 'command' ? 'command-console-bank' : 'paired-industrial-machines', () => machineBank(b, role === 'command'));
  });
  b.group.userData.landmarks = sites;
  b.group.userData.role = `${type}-${role}`;
  b.group.userData.landmarkTheme = theme;
  b.group.userData.sectorPlanning = sector.planning;
  return b.finish();
}

export function buildBattlefieldCorridorDetails(env, corridor, parent) {
  if (!corridor || !parent?.isObject3D) throw new Error('Corridor details require an actual corridor parent');
  const name = `battlefield-corridor-architecture-${corridor.id}`;
  const existing = parent.getObjectByName(name); if (existing) return existing;
  const b = builder(env, parent, name, corridor.center, corridor.axis === 'x' ? Math.PI / 2 : 0), m = b.mats;
  const reservedPost = (x, z) => {
    const worldX = corridor.center[0] + (corridor.axis === 'x' ? z : x);
    const worldZ = corridor.center[1] + (corridor.axis === 'x' ? -x : z);
    for (const route of env.battlefieldLayout?.strategicRoutes ?? []) for (let i = 1; i < route.waypoints.length; i++) {
      const a = route.waypoints[i - 1], c = route.waypoints[i], dx = c[0] - a[0], dz = c[1] - a[1];
      const t = THREE.MathUtils.clamp(((worldX - a[0]) * dx + (worldZ - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
      if (Math.hypot(worldX - a[0] - dx * t, worldZ - a[1] - dz * t) < 2) return true;
    }
    return false;
  };
  // Station corridors reuse their painted structural surface for small recess pieces.
  if (env.type === 'station') m.dark = m.structure;
  const isOrganicTrail = env.type === 'jungle' || env.type === 'forest';
  const isDesertPass = env.type === 'desert';
  // Under a gallery the posts stand in its walls, whatever the width of the passage.
  const post = galleryStyle(env.type) && galleryModules(corridor) ? (env.battlefieldLayout?.corridorWidth ?? 20) / 2 - .65 : env.type === 'hive' ? 9.25 : 9.35;

  // The barrier occupies local Z0. Details frame the two approaches and leave
  // both the barrier's motion and the central sixteen-unit aisle untouched.
  for (const z of [-13, 13]) {
    if (env.type === 'hive') {
      for (const side of [-1, 1]) {
        if (reservedPost(side * post, z)) continue;
        b.solidBox(m.resin, [side * post, 3, z], [0.65, 6, 1.1]);
        b.pipe(m.resin, [[side * 9.1, 0.1, z], [side * 8.8, 4.8, z], [side * 6.1, 8.9, z], [side * 1.7, 10.2, z]], 0.28, 14);
      }
    } else if (isOrganicTrail) {
      // Organic tree-lined forest trail: leaning ancient trunks, mossy root boulders,
      // and sweeping overhead canopy boughs/lianas — ZERO hallway beams or metal drains!
      for (const side of [-1, 1]) {
        if (reservedPost(side * 9.35, z)) continue;
        b.solidBox(m.structure, [side * 9.35, 3.8, z], [0.75, 7.6, 1.1]);
        b.cylinder(m.structure, [side * 9.35, 4.4, z], [0.68, 8.8, 0.72], [0, 0, side * 0.07]);
        b.sphere(m.dark, [side * 9.0, 0.55, z + (z > 0 ? -0.9 : 0.9)], [0.85, 0.62, 0.95]);
        b.pipe(m.structure, [
          [side * 9.1, 5.4, z],
          [side * 7.2, 8.1, z + side * 0.3],
          [side * 3.8, 9.6, z - side * 0.25],
          [side * 0.6, 9.9, z]
        ], 0.28, 12);
        b.pipe(m.canvas, [
          [side * 5.6, 8.8, z],
          [side * 5.2, 7.1, z + 0.35],
          [side * 5.5, 5.8, z - 0.15]
        ], 0.08, 8);
      }
    } else if (isDesertPass) {
      // Eroded sandstone canyon defile buttresses
      for (const side of [-1, 1]) {
        if (reservedPost(side * 9.35, z)) continue;
        b.solidBox(m.structure, [side * 9.35, 3.6, z], [0.85, 7.2, 1.4]);
        b.sphere(m.edge, [side * 9.1, 1.1, z + (z > 0 ? -1.1 : 1.1)], [0.95, 0.85, 1.1]);
        b.pipe(m.structure, [[side * 9.2, 0.2, z], [side * 8.9, 4.4, z], [side * 7.8, 7.6, z]], 0.42, 10);
      }
    } else {
      for (const side of [-1, 1]) {
        if (reservedPost(side * post, z)) continue;
        const height = env.type === 'temple' ? 8.6 : 7.1;
        b.solidBox(m.structure, [side * post, height / 2, z], [0.65, height, 1]);
        b.box(m.edge, [side * post, height, z], [1.4, 0.3, 1.4]);
        for (let panel = 0; panel < 3; panel++) b.box(m.dark, [side * (post - .36), 1.2 + panel * 1.65, z], [0.1, 0.55, 0.65], [0, 0, 0], true);
        b.box(m.signal, [side * (post - .37), 4.1, z], [0.12, 0.24, 0.68], [0, 0, 0], true);
      }
      if (env.type !== 'rooftop' && env.type !== 'city') b.box(m.structure, [0, 8.8, z], [18.8, 0.5, 1], [0, 0, 0], true);
    }
  }

  if (isOrganicTrail || isDesertPass) {
    // Natural trail-edge stones & exposed roots replace artificial metallic floor drains.
    for (const side of [-1, 1]) for (let step = -3; step <= 3; step++) {
      const zPos = step * 4.5 + side * 0.4;
      b.sphere(isOrganicTrail ? m.dark : m.edge, [side * 8.35, 0.14, zPos], [0.58, 0.2, 0.72]);
      if (isOrganicTrail && step % 2 === 0) {
        b.box(m.structure, [side * 8.15, 0.03, zPos + 1.3], [0.9, 0.05, 0.22], [0, side * 0.42, 0], true);
      }
    }
  } else {
    // Recessed drains and floor seams clarify direction without creating steps.
    for (const side of [-1, 1]) for (let seam = -3; seam <= 3; seam++) {
      b.box(m.dark, [side * 7.9, 0.022, seam * 4.6], [0.38, 0.025, 2.8], [0, 0, 0], true);
      b.box(m.edge, [side * 7.9, 0.038, seam * 4.6], [0.05, 0.012, 2.4], [0, 0, 0], true);
    }
  }
  b.group.userData.corridorAxis = corridor.axis;
  b.group.userData.corridorStyle = isOrganicTrail ? 'organic-canopy-trail' : isDesertPass ? 'canyon-defile-pass' : env.type;
  return b.finish();
}
