/* Procedural fauna of the Ascension worlds (creations, not Bible V6 models): a quadruped
 * body scaled per species, with a bone crest for herd leaders and great prey.
 *
 * Model pass (22 Dec 2026): the box-and-stick body is replaced by a lofted quadruped
 * (barrel torso, shoulder and haunch masses, neck, snout and lower jaw, jointed legs with
 * hocks and hooves, tapering tail). Geometry is built once per variant (plain, crest,
 * prey) in unit space and shared by every actor (flagged `sharedTemplate`, so disposal
 * skips it); each actor owns its materials because colour, hit flashes, vision modes and
 * the faint variant are per actor. One draw per surface: 2 (herd) or 3 (crest/prey). */
import * as THREE from 'three';
import { battleBody, createBattleBody } from './BattleBodies.js';
import { Assembly } from './SupportAssembly.js';
import { loftGeometry, sweptLimb } from './SupportSculpt.js';
import { createSurfaceMaterial } from './SurfaceLibrary.js';

const ROLES = ['hide', 'dark', 'bone'];
const templates = new Map();

function buildTemplate(crest, prey) {
  const keys = Object.fromEntries(ROLES.map(role => [role, Object.assign(new THREE.MeshBasicMaterial(), { name: role })]));
  const { hide, dark, bone } = keys, parts = new Assembly('fauna');
  // Barrel torso along +Z: rump, haunch, sagging belly, deep chest, withers, neck root.
  parts.add(loftGeometry([[-1.02, 0.06, 0.06, 0, 0.99], [-0.88, 0.33, 0.35, 0, 1.0], [-0.55, 0.42, 0.38, 0, 0.95],
    [-0.08, 0.42, 0.39, 0, 0.88], [0.38, 0.44, 0.44, 0, 0.97], [0.74, 0.36, 0.42, 0, 1.07], [0.96, 0.2, 0.25, 0, 1.17]],
  { axis: 'z', radial: 30, rows: 28, superellipse: 2.15, muscle: 0.035 }), hide);
  // Neck, skull with brow and snout, separate lower jaw: reads as a head from any side.
  parts.add(sweptLimb([[0, 1.07, 0.78, 0.21, 0.24], [0, 1.18, 0.98, 0.17, 0.2], [0, 1.24, 1.13, 0.15, 0.17]], 20, 12), hide);
  parts.add(loftGeometry([[1.02, 0.12, 0.14, 0, 1.26], [1.13, 0.23, 0.22, 0, 1.28], [1.3, 0.22, 0.18, 0, 1.25],
    [1.48, 0.15, 0.13, 0, 1.17], [1.64, 0.115, 0.095, 0, 1.11], [1.72, 0.035, 0.035, 0, 1.1]], { axis: 'z', radial: 24, rows: 18, superellipse: 2.3 }), hide);
  parts.add(loftGeometry([[1.12, 0.16, 0.06, 0, 1.07], [1.42, 0.12, 0.045, 0, 1.03], [1.62, 0.075, 0.035, 0, 1.02], [1.68, 0.02, 0.02, 0, 1.02]], { axis: 'z', radial: 16, rows: 12 }), hide);
  for (const side of [-1, 1]) {
    parts.tube(dark, [[side * 0.15, 1.08, 1.2], [side * 0.12, 1.06, 1.45], [side * 0.07, 1.06, 1.65]], 0.012, 10, 5); // lip line
    parts.sphere(dark, [side * 0.165, 1.31, 1.29], [0.035, 0.03, 0.03], 12); // eye
    parts.add(sweptLimb([[side * 0.14, 1.36, 1.27, 0.06, 0.035], [side * 0.18, 1.4, 1.25, 0.05, 0.03], [side * 0.16, 1.34, 1.36, 0.008]], 10, 8), hide); // brow ridge
    parts.sphere(dark, [side * 0.045, 1.12, 1.71], [0.022, 0.016, 0.012], 8); // nostril
    parts.add(sweptLimb([[side * 0.13, 1.42, 1.08, 0.05, 0.025], [side * 0.22, 1.52, 1.0, 0.04, 0.018], [side * 0.27, 1.56, 0.93, 0.005]], 10, 8), hide); // ear
  }
  // Legs: fore legs straight under the withers, hind legs with a hock; hooves on the ground.
  for (const side of [-1, 1]) {
    const x = side * 0.3;
    parts.add(sweptLimb([[x, 1.12, 0.6, 0.17, 0.2], [side * 0.33, 0.78, 0.63, 0.12, 0.14], [side * 0.34, 0.5, 0.58, 0.07, 0.08],
      [side * 0.34, 0.22, 0.62, 0.055, 0.06], [side * 0.34, 0.07, 0.65, 0.065, 0.065]], 14, 18), hide);
    parts.add(sweptLimb([[x, 1.08, -0.6, 0.21, 0.24], [side * 0.33, 0.74, -0.5, 0.15, 0.17], [side * 0.34, 0.48, -0.72, 0.075, 0.08],
      [side * 0.34, 0.2, -0.66, 0.055, 0.06], [side * 0.34, 0.07, -0.62, 0.065, 0.065]], 14, 18), hide);
    for (const z of [0.66, -0.61]) parts.cylinder(dark, [side * 0.34, 0.045, z + 0.015], [0.062, 0.08], 0.09, [0, 0, 0], 16);
  }
  parts.add(sweptLimb([[0, 0.98, -0.96, 0.085], [0, 0.86, -1.2, 0.06], [0, 0.62, -1.38, 0.035], [0, 0.42, -1.46, 0.008]], 10, 14), hide);
  if (crest || prey) {
    // Dorsal bone plates from the withers to the haunch, tallest over the shoulders.
    for (let plate = 0; plate < 7; plate++) {
      const z = 0.78 - plate * 0.25, height = 0.48 - Math.abs(plate - 1.2) * 0.055, base = 1.36 - Math.abs(z - 0.25) * 0.12;
      parts.add(sweptLimb([[0, base - 0.08, z, 0.08, 0.03], [0, base + height * 0.55, z - 0.08, 0.055, 0.02], [0, base + height, z - 0.2, 0.004]], 8, 10), bone);
    }
  }
  if (prey) for (const side of [-1, 1]) {
    parts.add(sweptLimb([[side * 0.12, 1.36, 1.14, 0.065], [side * 0.3, 1.52, 1.18, 0.05], [side * 0.4, 1.68, 1.42, 0.03], [side * 0.36, 1.72, 1.66, 0.004]], 10, 20), bone);
  }
  const group = parts.finish(), geometries = {};
  for (const mesh of group.children) {
    mesh.geometry.userData.sharedTemplate = true;
    geometries[mesh.material.name] = mesh.geometry;
  }
  Object.values(keys).forEach(material => material.dispose());
  return geometries;
}

/** The sculpted animal of a species in its colour, once its file is open; the pale hide of the herds takes the tint whole. */
function sculptedFauna({ body, color, size = 1, faint }, crest) {
  const kind = [crest && `${body}-leader`, body].find(name => name && battleBody(name)); if (!kind) return null;
  const group = createBattleBody(kind, { name: 'fauna', scale: 1, color: body.startsWith('fauna-') && !OWN_COAT.has(body) ? new THREE.Color(color).multiplyScalar(2.1).getHex() : null });
  group.scale.setScalar(size); group.userData.fauna = true;
  if (faint) group.traverse(node => { if (node.isMesh) { node.material.transparent = true; node.material.opacity = .18; } });
  return group;
}
const OWN_COAT = new Set(['fauna-wolf', 'fauna-bear']);

export function createFaunaModel({ color = 0x5b6b2f, size = 1, faint = false, body: kind = null } = {}, { crest = false, prey = false } = {}) {
  const sculpted = kind && sculptedFauna({ body: kind, color, size, faint }, crest); if (sculpted) return sculpted;
  const key = `${Boolean(crest)}:${Boolean(prey)}`;
  if (!templates.has(key)) templates.set(key, buildTemplate(Boolean(crest), Boolean(prey)));
  const geometries = templates.get(key);
  const surfaces = {
    hide: () => createSurfaceMaterial('skin', { color, roughness: 0.82, metalness: 0, repeat: [3, 3] }),
    dark: () => createSurfaceMaterial('leather', { color: 0x1b1f10, roughness: 0.7, metalness: 0 }),
    bone: () => createSurfaceMaterial('bone', { color: 0xd9d0b4, roughness: 0.6 })
  };
  const group = new THREE.Group(), body = new THREE.Group();
  group.name = 'fauna'; body.name = 'fauna-body'; body.scale.setScalar(size); group.add(body);
  for (const role of ROLES) {
    if (!geometries[role]) continue;
    const material = surfaces[role]();
    if (faint) { material.transparent = true; material.opacity = 0.18; }
    const mesh = new THREE.Mesh(geometries[role], material);
    mesh.name = `fauna-${role}`; mesh.castShadow = true; mesh.receiveShadow = true; body.add(mesh);
  }
  group.userData.fauna = true; group.userData.visualFidelity1to1Verified = false;
  return group;
}
