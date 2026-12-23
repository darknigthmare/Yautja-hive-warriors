/* Detailed support actors. Static pieces merge per surface; gameplay pivots stay separate. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Assembly } from './SupportAssembly.js';
import { buildClanHunterModel } from './ClanHunterModel.js';
import { addGrippingArms, addMarineAnatomy, addMarineKit } from './MarineAnatomy.js';
import { createSurfaceMaterial } from './SurfaceLibrary.js';
import { buildWithLevels } from './ModelDetail.js';
import { finer, loftGeometry, sweptLimb, sculptedFaceGeometry, tireGeometry } from './SupportSculpt.js';
import { buildInsertionPodModel } from './InsertionPodModel.js';
import { buildAPCModel } from './APCModel.js';
import { disposeObject } from '../engine/SceneResources.js';


function surfaces(color = 0x52604b, { armorFinish = null, clothRepeat = [1, 1], body = false } = {}) {
  const armor = createSurfaceMaterial('armor', { body, color, ...(armorFinish ? { finish: armorFinish } : { roughness: 0.49, metalness: 0.65 }) });
  const dark = createSurfaceMaterial('metal', { body, color: 0x293139, roughness: 0.48, metalness: 0.75 });
  const cloth = createSurfaceMaterial('fabric', { body, color: 0x353c37, roughness: 0.9, metalness: 0, repeat: clothRepeat });
  const skin = createSurfaceMaterial('humanSkin', { body, color: 0xc4a08a, roughness: 0.66, metalness: 0, normalScale: new THREE.Vector2(0.2, 0.2) });
  const rubber = createSurfaceMaterial('leather', { body, color: 0x181b1c, roughness: 0.82, metalness: 0.05 });
  const steel = createSurfaceMaterial('metal', { body, color: 0x929d9b, roughness: 0.29, metalness: 0.86 });
  for (const [name, material] of Object.entries({ armor, dark, cloth, skin, rubber, steel })) material.name = name;
  return { armor, dark, cloth, skin, rubber, steel };
}
function glow(color) { return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2, roughness: 0.25, metalness: 0.15 }); }
function windowMaterial() { return new THREE.MeshPhysicalMaterial({ color: 0x263b46, roughness: 0.22, metalness: 0.08, clearcoat: 0.45, clearcoatRoughness: 0.2, transparent: true, opacity: 0.85, depthWrite: false }); }

function addHumanTorso(parts, mats, exposed = false) {
  const geometry = loftGeometry([
    [1.35, 0.1, 0.13], [1.49, 0.32, 0.22], [1.67, 0.27, 0.19],
    [1.88, 0.265, 0.2], [2.12, 0.32, 0.235], [2.4, 0.39, 0.25],
    [2.62, 0.415, 0.235], [2.7, 0.35, 0.19], [2.8, 0.17, 0.12],
    [2.86, 0.105, 0.09], [2.89, 0.1, 0.085]
  ], { radial: exposed ? 48 : 32, rows: exposed ? 40 : 24, muscle: 0.025 });
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    if (z <= 0) continue;
    const pec = Math.exp(-(((Math.abs(x) - 0.19) / 0.16) ** 2) - ((y - 2.49) / 0.17) ** 2) * 0.025;
    const sternum = Math.exp(-((x / 0.045) ** 2) - ((y - 2.4) / 0.28) ** 2) * 0.02;
    position.setZ(i, z + pec - sternum);
  }
  geometry.computeVertexNormals();
  parts.add(geometry, mats.cloth);
  parts.add(loftGeometry([[2.84, 0.092, 0.082], [2.91, 0.091, 0.083], [3.01, 0.082, 0.075]], { radial: 24, rows: 14 }), mats.skin);
}
function addHumanLegs(parts, mats, armored = true) {
  for (const side of [-1, 1]) {
    const hip = side * 0.205, knee = side * 0.23, ankle = side * 0.25;
    parts.add(sweptLimb([
      [side * 0.16, 1.6, -0.01, 0.12, 0.15], [side * 0.19, 1.44, -0.01, 0.168, 0.185], [hip, 1.24, -0.01, 0.172, 0.176],
      [knee, 0.93, 0.07, 0.115, 0.125], [knee, 0.73, 0.02, 0.135, 0.15],
      [ankle, 0.44, -0.04, 0.105, 0.11], [ankle, 0.2, -0.04, 0.08, 0.09]
    ], 32, 32), mats.cloth);
    if (armored) parts.add(loftGeometry([[0.76, 0.07, 0.04], [0.83, 0.13, 0.065], [0.98, 0.14, 0.06], [1.08, 0.08, 0.035]], { radial: 24, rows: 14 }), mats.armor, [knee, 0, 0.155]);
    parts.add(loftGeometry([[-0.22, 0.075, 0.07, 0, 0.16], [-0.14, 0.13, 0.13, 0, 0.16], [0.05, 0.145, 0.14, 0, 0.15], [0.27, 0.145, 0.09, 0, 0.105], [0.38, 0.065, 0.055, 0, 0.09]], { axis: 'z', radial: 24, rows: 20, superellipse: 2.6 }), mats.rubber, [ankle, 0, 0]);
    parts.add(loftGeometry([[-0.24, 0.08, 0.025, 0, 0.04], [-0.14, 0.14, 0.03, 0, 0.04], [0.12, 0.16, 0.03, 0, 0.04], [0.32, 0.145, 0.028, 0, 0.04], [0.4, 0.07, 0.02, 0, 0.04]], { axis: 'z', radial: 20, rows: 16, superellipse: 3 }), mats.dark, [ankle, 0, 0]);
    for (let lace = 0; lace < 4; lace++) parts.tube(mats.dark, [[ankle - 0.09, 0.26 - lace * 0.015, -0.04 + lace * 0.055], [ankle, 0.28 - lace * 0.015, -0.04 + lace * 0.055], [ankle + 0.09, 0.26 - lace * 0.015, -0.04 + lace * 0.055]], 0.008, 6, 5);
  }
}
function addHand(parts, mats, x, y, z, side) {
  parts.add(loftGeometry([[-0.12, 0.045, 0.027], [-0.08, 0.065, 0.035], [0.02, 0.07, 0.035], [0.075, 0.058, 0.025]], { radial: 24, rows: 14, superellipse: 2.6 }), mats.skin, [x, y, z], [1, 1, 1], [Math.PI / 2, 0, side * 0.15]);
  for (let finger = 0; finger < 4; finger++) {
    const offset = (finger - 1.5) * 0.033, reach = 0.095 - Math.abs(finger - 1.4) * 0.012;
    parts.add(sweptLimb([[x + offset, y - 0.04, z + 0.08, 0.017], [x + offset, y - 0.065, z + 0.12 + reach * 0.5, 0.016], [x + offset, y - 0.12, z + 0.11 + reach, 0.012], [x + offset, y - 0.145, z + 0.1 + reach, 0.004]], 10, 10), mats.skin);
  }
  parts.add(sweptLimb([[x - side * 0.065, y - 0.02, z + 0.005, 0.025], [x - side * 0.095, y - 0.06, z + 0.06, 0.021], [x - side * 0.055, y - 0.11, z + 0.1, 0.009]], 12, 10), mats.skin);
}
function addArms(parts, mats, armored = true) {
  for (const side of [-1, 1]) {
    const sx = side * 0.455, ex = side * 0.57;
    const wrist = side > 0 ? [0.3, 2.09, 0.58] : [0.06, 2.07, 0.99];
    parts.add(sweptLimb([
      // Bury the sleeve opening inside the pauldron instead of exposing its rim.
      [sx, 2.64, 0.0, 0.085, 0.095], [side * 0.52, 2.53, 0.005, 0.155, 0.17],
      [ex, 2.24, side < 0 ? 0.33 : 0.14, 0.105, 0.11],
      [side < 0 ? -0.3 : 0.44, 2.15, side < 0 ? 0.66 : 0.34, 0.12, 0.11],
      [...wrist, 0.068, 0.075]
    ], 32, 30), mats.cloth);
    if (armored) parts.add(new THREE.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.59), mats.armor, [sx, 2.58, -0.015], [0.185, 0.16, 0.215]);
    addHand(parts, mats, ...wrist, side);
  }
}
function addFace(parts, mats, position = [0, 3.18, 0.01]) {
  const [x, y, z] = position;
  parts.add(sculptedFaceGeometry(), mats.skin, position);
  const crease = createSurfaceMaterial('humanSkin', { body: true, color: 0x947262, roughness: 0.85, normalScale: new THREE.Vector2(0.1, 0.1) });
  const lips = createSurfaceMaterial('humanSkin', { body: true, color: 0xb58d80, roughness: 0.7, normalScale: new THREE.Vector2(0.1, 0.1) });
  const eyes = new THREE.MeshStandardMaterial({ color: 0x373b31, roughness: 0.42, metalness: 0 });
  const sclera = new THREE.MeshStandardMaterial({ color: 0x9b968a, roughness: 0.55, metalness: 0 });
  for (const side of [-1, 1]) {
    // Ears have a lobe, pinna and folded helix rather than a separate spherical bead.
    parts.add(loftGeometry([[-0.054, 0.011, 0.009], [-0.038, 0.018, 0.012], [0, 0.023, 0.014], [0.042, 0.018, 0.01], [0.058, 0.008, 0.006]], { radial: 20, rows: 18 }), mats.skin, [x + side * 0.15, y - 0.015, z - 0.018]);
    parts.tube(mats.skin, [[x + side * 0.16, y - 0.055, z - 0.012], [x + side * 0.173, y - 0.02, z - 0.009], [x + side * 0.174, y + 0.033, z - 0.016], [x + side * 0.16, y + 0.042, z - 0.023]], 0.005, 16, 6);
    parts.tube(crease, [[x + side * 0.16, y - 0.035, z - 0.003], [x + side * 0.164, y - 0.005, z - 0.001], [x + side * 0.16, y + 0.017, z - 0.009]], 0.003, 12, 5);
    const ex = x + side * 0.069;
    parts.sphere(crease, [ex, y + 0.038, z + 0.108], [0.031, 0.012, 0.006], 16);
    parts.sphere(sclera, [ex, y + 0.038, z + 0.111], [0.025, 0.008, 0.004], 16);
    parts.sphere(eyes, [ex, y + 0.038, z + 0.115], [0.009, 0.007, 0.004], 16);
    parts.tube(mats.skin, [[ex - 0.028, y + 0.038, z + 0.107], [ex, y + 0.047, z + 0.116], [ex + 0.028, y + 0.038, z + 0.107]], 0.004, 12, 5);
    parts.tube(mats.skin, [[ex - 0.027, y + 0.037, z + 0.108], [ex, y + 0.031, z + 0.115], [ex + 0.027, y + 0.037, z + 0.108]], 0.003, 12, 5);
    parts.tube(crease, [[x + side * 0.035, y + 0.071, z + 0.139], [x + side * 0.07, y + 0.077, z + 0.136], [x + side * 0.104, y + 0.066, z + 0.125]], 0.004, 12, 5);
    parts.sphere(mats.skin, [x + side * 0.014, y - 0.035, z + 0.162], [0.012, 0.009, 0.01], 16);
    parts.sphere(crease, [x + side * 0.014, y - 0.041, z + 0.166], [0.004, 0.003, 0.002], 12);
  }
  // The mouth is a neutral volumetric lip pair with a recessed, short opening.
  parts.add(sweptLimb([[x - 0.036, y - 0.105, z + 0.14, 0.002], [x - 0.012, y - 0.101, z + 0.151, 0.005], [x, y - 0.104, z + 0.155, 0.003], [x + 0.012, y - 0.101, z + 0.151, 0.005], [x + 0.036, y - 0.105, z + 0.14, 0.002]], 8, 20), lips);
  parts.add(sweptLimb([[x - 0.035, y - 0.109, z + 0.141, 0.0015], [x, y - 0.115, z + 0.152, 0.005], [x + 0.035, y - 0.109, z + 0.141, 0.0015]], 8, 16), lips);
  parts.tube(crease, [[x - 0.03, y - 0.107, z + 0.145], [x, y - 0.108, z + 0.155], [x + 0.03, y - 0.107, z + 0.145]], 0.0015, 14, 5);
}
// Equipment boxes: two bevel rings are enough at the size of a hand.
function gearBox(parts, material, position, size, rounded = false, rotation = [0, 0, 0]) { return parts.add(rounded ? new RoundedBoxGeometry(1, 1, 1, finer(2, 1), .14) : new THREE.BoxGeometry(1, 1, 1), material, position, size, rotation); }
function addRifle(parts, mats, smartgun = false) {
  const x = 0.3, y = 2.1;
  parts.add(loftGeometry([[-0.12, 0.04, 0.04, 0, 0], [0.03, 0.075, 0.08, 0, 0], [0.52, 0.073, 0.082, 0, 0], [0.83, 0.045, 0.052, 0, 0]], { axis: 'z', radial: 24, rows: 24, superellipse: 4 }), mats.dark, [x, y, 0.47]);
  gearBox(parts, mats.armor, [x, y + 0.02, 0.84], [0.17, 0.13, 0.5], true);
  gearBox(parts, mats.rubber, [x, y - 0.08, 0.48], [0.1, 0.23, 0.17], true, [0.18, 0, 0]);
  gearBox(parts, mats.dark, [x, y - 0.05, 0.25], [0.13, 0.2, 0.25], true);
  parts.cylinder(mats.dark, [x, y, 1.49], [0.033, 0.04], 0.4, [Math.PI / 2, 0, 0], 32);
  parts.cylinder(mats.steel, [x, y, 1.7], [0.048, 0.048], 0.09, [Math.PI / 2, 0, 0], 32);
  gearBox(parts, mats.dark, [x, y + 0.12, 0.84], [0.085, 0.065, 0.36], true);
  for (let slot = 0; slot < 6; slot++) gearBox(parts, mats.steel, [x + 0.092, y + 0.02, 0.65 + slot * 0.08], [0.012, 0.035, 0.025]);
  if (smartgun) {
    parts.cylinder(mats.dark, [x, y - 0.16, 0.92], [0.15, 0.15], 0.19, [0, 0, Math.PI / 2], 32);
    parts.tube(mats.steel, [[0.02, 1.66, 0.01], [0.12, 1.76, 0.2], [x, 1.92, 0.8]], 0.027, 12, 8);
    // AUD-031: the heavy gunner reads without colour — back battery and harness, hip support
    // arm, bulky receiver and cooling shroud (game interpretation, not a measured prop).
    gearBox(parts, mats.armor, [0, 2.0, -0.5], [0.56, 0.72, 0.36], true);
    gearBox(parts, mats.dark, [0, 2.42, -0.42], [0.36, 0.14, 0.18], true);
    parts.tube(mats.steel, [[0.24, 1.32, 0.05], [0.5, 1.6, 0.22], [0.46, 1.86, 0.55], [x, y - 0.22, 0.78]], 0.05, 18, 10);
    gearBox(parts, mats.dark, [x, y + 0.05, 1.0], [0.3, 0.3, 0.8], true);
    parts.cylinder(mats.steel, [x, y + 0.04, 1.52], [0.1, 0.1], 0.46, [Math.PI / 2, 0, 0], 24);
  } else parts.cylinder(mats.armor, [x, y - 0.14, 1.03], [0.08, 0.08], 0.4, [Math.PI / 2, 0, 0], 32);
}

// Functional silhouettes for the three actual human weapon types. These are
// in-game interpretations, not scans or proportion-verified film props.
function addFlamethrower(parts, mats) {
  const x = 0.30, y = 2.10;
  gearBox(parts, mats.dark, [x, y, 0.70], [0.22, 0.21, 0.90], true);
  gearBox(parts, mats.armor, [x, y + 0.12, 0.88], [0.22, 0.09, 0.42], true);
  parts.cylinder(mats.dark, [x, y + 0.01, 1.30], [0.095, 0.105], 0.57, [Math.PI / 2, 0, 0], 24);
  parts.cylinder(mats.steel, [x, y + 0.01, 1.63], [0.12, 0.12], 0.17, [Math.PI / 2, 0, 0], 24);
  parts.cylinder(mats.dark, [x, y + 0.01, 1.74], [0.065, 0.065], 0.025, [Math.PI / 2, 0, 0], 24);
  gearBox(parts, mats.rubber, [x, y - 0.17, 0.48], [0.10, 0.35, 0.15], true);
  for (const side of [-1, 1]) {
    parts.cylinder(mats.armor, [side * 0.21, 2.13, -0.45], [0.13, 0.13], 0.76, [0, 0, 0], 20);
    parts.cylinder(mats.steel, [side * 0.21, 2.53, -0.45], [0.14, 0.14], 0.075, [0, 0, 0], 20);
  }
  parts.tube(mats.rubber, [[0.22, 1.85, -0.51], [0.58, 1.84, -0.22], [0.57, 1.96, 0.42], [x, 2.04, 0.85]], 0.036, 26, 10);
  gearBox(parts, mats.armor, [0, 2.16, -0.65], [0.58, 0.87, 0.24], true);
}

// Source-role silhouettes for AVP: Extinction squads. These are integrated
// meshes, not claims of exact licensed prop geometry or functional abilities.
// Canonical weapon families: the Extinction Medic uses a sidearm and the
// CommTech a compact close-assault MP9. These are original low-poly studies,
// not measured copies of the film/game meshes.
function addMedicSidearm(parts, mats) {
  const x = .35, y = 2.06, z = .7;
  gearBox(parts, mats.dark, [x, y, z], [.19, .20, .43], true);
  gearBox(parts, mats.steel, [x, y + .10, z + .055], [.18, .06, .41], true);
  gearBox(parts, mats.rubber, [x, y - .21, z - .11], [.12, .34, .14], true, [-.17, 0, 0]);
  parts.cylinder(mats.steel, [x, y + .01, z + .27], [.029, .029], .12, [Math.PI / 2, 0, 0], 16);
  gearBox(parts, mats.dark, [x, y + .14, z + .12], [.04, .06, .03], true);
}
function addCommtechMP9(parts, mats) {
  const x = .31, y = 2.07;
  gearBox(parts, mats.dark, [x, y, .72], [.20, .18, .55], true);
  gearBox(parts, mats.armor, [x, y + .10, .78], [.16, .07, .33], true);
  gearBox(parts, mats.rubber, [x, y - .21, .62], [.11, .31, .13], true, [.10, 0, 0]);
  gearBox(parts, mats.dark, [x, y - .15, .90], [.09, .29, .09], true, [-.12, 0, 0]);
  parts.cylinder(mats.steel, [x, y, 1.1], [.035, .038], .33, [Math.PI / 2, 0, 0], 18);
  gearBox(parts, mats.dark, [x, y + .19, .72], [.15, .13, .08], true);
  gearBox(parts, mats.rubber, [x, y + .02, .25], [.17, .13, .23], true);
}
function addMedicalPack(parts, mats) {
  gearBox(parts, mats.armor, [0, 2.25, -0.42], [0.64, 0.72, 0.31], true);
  // AUD-031: a rolled stretcher across the top of the pack reads without colour.
  parts.cylinder(mats.rubber, [0, 2.74, -0.44], [0.14, 0.14], 0.86, [0, 0, Math.PI / 2], 20);
  for (const x of [-0.20, 0.20]) {
    gearBox(parts, mats.rubber, [x, 2.31, -0.60], [0.12, 0.46, 0.06], true);
    parts.cylinder(mats.steel, [x, 2.02, -0.62], [0.055, 0.055], 0.14, [0, 0, 0], 12);
  }
  const cross = glow(0x9bd3ac); cross.emissiveIntensity = 0.6;
  gearBox(parts, cross, [0, 2.39, -0.589], [0.08, 0.32, 0.023]);
  gearBox(parts, cross, [0, 2.39, -0.602], [0.31, 0.08, 0.023]);
  for (const side of [-1, 1]) {
    gearBox(parts, mats.armor, [side * 0.40, 1.74, 0.12], [0.16, 0.33, 0.25], true);
    gearBox(parts, mats.steel, [side * 0.40, 1.9, 0.255], [0.14, 0.04, 0.05]);
  }
}
function addCommtechPack(parts, mats) {
  gearBox(parts, mats.dark, [0, 2.27, -0.43], [0.58, 0.75, 0.28], true);
  gearBox(parts, mats.armor, [0.28, 2.46, -0.56], [0.17, 0.24, 0.06], true);
  parts.bone(mats.steel, [0.32, 2.56, -0.45], [0.35, 3.65, -0.42], 0.018, 0.01, 10);
  // AUD-031: a mast thick enough to read at a distance, topped by a small relay dish.
  parts.cylinder(mats.dark, [-0.2, 2.95, -0.5], [0.045, 0.05], 0.9, [0, 0, 0], 12);
  parts.cylinder(mats.steel, [-0.2, 3.42, -0.5], [0.22, 0.05], 0.1, [0.5, 0, 0], 20);
  const signal = glow(0x76cbb5); signal.emissiveIntensity = 0.55;
  gearBox(parts, signal, [0, 2.31, -0.595], [0.34, 0.09, 0.02]);
  gearBox(parts, mats.dark, [-0.43, 1.99, 0.46], [0.34, 0.20, 0.08], true);
  gearBox(parts, signal, [-0.43, 2.0, 0.512], [0.25, 0.12, 0.016]);
}
function addSniperEquipment(parts, mats) {
  addRifle(parts, mats, false);
  parts.cylinder(mats.dark, [0.30, 2.10, 1.94], [0.025, 0.03], 0.66, [Math.PI / 2, 0, 0], 32);
  parts.cylinder(mats.steel, [0.30, 2.10, 2.29], [0.055, 0.055], 0.11, [Math.PI / 2, 0, 0], 24);
  parts.cylinder(mats.dark, [0.30, 2.29, 0.95], [0.068, 0.068], 0.53, [Math.PI / 2, 0, 0], 24);
  parts.cylinder(mats.steel, [0.30, 2.29, 1.225], [0.075, 0.075], 0.035, [Math.PI / 2, 0, 0], 24);
  for (const side of [-1, 1]) {
    parts.bone(mats.steel, [0.30, 2.05, 1.60], [0.30 + side * 0.22, 1.65, 1.62], 0.022, 0.014, 8);
  }
}
function addSadarLauncher(parts, mats) {
  // Shoulder-mounted launcher volume; firing model must be added separately.
  parts.cylinder(mats.armor, [-0.54, 2.56, 0.68], [0.18, 0.21], 1.88, [Math.PI / 2, 0, 0], 32);
  parts.cylinder(mats.dark, [-0.54, 2.56, 1.68], [0.14, 0.14], 0.11, [Math.PI / 2, 0, 0], 24);
  parts.cylinder(mats.steel, [-0.54, 2.56, -0.34], [0.23, 0.23], 0.12, [Math.PI / 2, 0, 0], 24);
  gearBox(parts, mats.rubber, [-0.53, 2.23, 0.65], [0.15, 0.45, 0.18], true);
  gearBox(parts, mats.dark, [-0.37, 2.84, 0.65], [0.23, 0.11, 0.45], true);
}
function addExosuitFrame(parts, mats) {
  // Mechanical braces retain the same pilot identity; no separate soldier is created.
  gearBox(parts, mats.armor, [0, 2.48, -0.46], [0.94, 1.15, 0.41], true);
  gearBox(parts, mats.dark, [0, 1.58, -0.35], [0.82, 0.29, 0.51], true);
  for (const side of [-1, 1]) {
    const x = side * 0.55;
    gearBox(parts, mats.steel, [x, 2.49, 0.02], [0.26, 0.63, 0.39], true);
    parts.bone(mats.dark, [x, 2.49, 0.05], [side * 0.77, 1.65, 0.18], 0.095, 0.073, 12);
    gearBox(parts, mats.armor, [side * 0.77, 1.56, 0.18], [0.33, 0.39, 0.34], true);
    parts.bone(mats.steel, [side * 0.43, 1.55, -0.25], [side * 0.47, 0.55, -0.13], 0.11, 0.085, 12);
    gearBox(parts, mats.armor, [side * 0.48, 0.65, -0.16], [0.30, 0.76, 0.28], true);
    gearBox(parts, mats.dark, [side * 0.48, 0.17, 0.11], [0.37, 0.26, 0.65], true);
  }
  gearBox(parts, mats.dark, [0.3, 2.14, 0.87], [0.25, 0.29, 0.84], true);
  parts.cylinder(mats.steel, [0.3, 2.14, 1.47], [0.10, 0.12], 0.75, [Math.PI / 2, 0, 0], 24);
}

export function createMarineModel(smartgunner = true) { return buildWithLevels(() => marineLevel(smartgunner)); }
function marineLevel(smartgunner) {
  const weaponKind = typeof smartgunner === 'string' ? smartgunner : smartgunner ? 'smartgunner' : 'flametrooper';
  if (!['marine', 'smartgunner', 'flametrooper', 'medic', 'commtech', 'sniper', 'sadar', 'exosuit'].includes(weaponKind)) throw new RangeError('Unknown Marine weapon silhouette');
  const mats = surfaces(weaponKind === 'smartgunner' ? 0x65715f : 0x766d54, { armorFinish: 'painted', clothRepeat: [3, 3], body: true }), parts = new Assembly('colonial-marine');
  // Painted ballistic plates and original role equipment share a fitted adult body.
  const marineAnatomy = addMarineAnatomy(parts, mats, weaponKind);
  addMarineKit(parts, mats);
  if (weaponKind === 'flametrooper') addFlamethrower(parts, mats);
  else if (weaponKind === 'medic') { addMedicSidearm(parts, mats); addMedicalPack(parts, mats); }
  else if (weaponKind === 'commtech') { addCommtechMP9(parts, mats); addCommtechPack(parts, mats); }
  else if (weaponKind === 'sniper') addSniperEquipment(parts, mats);
  else if (weaponKind === 'sadar') addSadarLauncher(parts, mats);
  else if (weaponKind === 'exosuit') addExosuitFrame(parts, mats);
  else addRifle(parts, mats, weaponKind === 'smartgunner');
  const group = parts.finish(); group.userData.anatomy = { headHeight: marineAnatomy.headHeight, standingHeight: marineAnatomy.standingHeight, headsTall: marineAnatomy.headsTall };
  group.userData.marineAnatomy = marineAnatomy;
  group.userData.weaponKind = weaponKind;
  group.userData.visualSource = 'procedural-role-study';
  group.userData.behaviorFidelity1to1Verified = false;
  group.userData.visualFidelity1to1Verified = false;
  return group;
}

/* Performance pass (23 Nov 2026): building a marine took about 70 ms, so a squad entering detail
 * froze the game for over a second. Each role is now built once; actors receive a clone that shares
 * the template's geometry (flagged so disposal skips it) and owns its materials, so a hit flash or
 * cloak on one marine never touches another. */
const marineTemplates = new Map();
export function createSharedMarineModel(kind = 'marine') {
  const weaponKind = typeof kind === 'string' ? kind : kind ? 'smartgunner' : 'flametrooper';
  let template = marineTemplates.get(weaponKind);
  if (!template) {
    template = createMarineModel(weaponKind);
    template.traverse(node => { if (node.geometry) node.geometry.userData.sharedTemplate = true; });
    marineTemplates.set(weaponKind, template);
  }
  const copy = template.clone(true), materials = new Map();
  const own = material => { if (!materials.has(material)) materials.set(material, material.clone()); return materials.get(material); };
  copy.traverse(node => { if (node.isMesh && node.material) node.material = Array.isArray(node.material) ? node.material.map(own) : own(node.material); });
  return copy;
}

/** Builds the shared actor templates behind the loading screen, so the first squad entering
 * detail during play costs clones only. Idempotent: templates are kept for the session. */
export function prewarmActorTemplates() {
  for (const kind of ['smartgunner', 'flametrooper']) createSharedMarineModel(kind);
  disposeObject(buildClanHunterModel(0)); // keeps its CPU template; the actor copy is released
}

let syntheticTemplate = null;
/** Built once like the marines; the legs own separate copies of their materials, so a cut body shares nothing. */
export function createSyntheticModel() {
  if (!syntheticTemplate) { syntheticTemplate = buildWithLevels(syntheticLevel); syntheticTemplate.traverse(node => { if (node.geometry) node.geometry.userData.sharedTemplate = true; }); }
  const copy = syntheticTemplate.clone(true);
  copy.children.forEach(part => {
    const owned = new Map(); if (part.name !== 'legs' && copy._bodyMaterials) copy._bodyMaterials.forEach((value, key) => owned.set(key, value));
    part.traverse(node => { if (!node.isMesh) return; if (!owned.has(node.material)) owned.set(node.material, node.material.clone()); node.material = owned.get(node.material); });
    if (part.name !== 'legs') copy._bodyMaterials = owned;
  });
  delete copy._bodyMaterials; return copy;
}
function syntheticLevel() {
  const mats = surfaces(0xb9c4c0, { clothRepeat: [3, 3], body: true }), group = new THREE.Group(); group.name = 'combat-synthetic';
  mats.skin.color.set(0xc3b5a2); mats.cloth.color.set(0x2b3033);
  const trim = { ...mats, dark: mats.rubber, steel: mats.rubber }; // One dark trim over the body: a surface less is a draw less.
  const torso = new Assembly('torso');
  addHumanTorso(torso, trim); addGrippingArms(torso, trim, 'commtech', false);
  for (const side of [-1, 1]) {
    torso.add(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), trim.armor, [side * 0.475, 2.56, -0.015], [0.175, 0.17, 0.2], [0, 0, side * -0.32]);
  }
  // White service shell of the maker: collar ring, sternum spine, flank plates and a back power pack.
  torso.add(loftGeometry([[2.68, 0.3, 0.2], [2.78, 0.235, 0.165], [2.85, 0.17, 0.14], [2.87, 0.15, 0.125]], { radial: 28, rows: 8 }), trim.armor);
  for (const side of [-1, 1]) torso.add(loftGeometry([[1.84, 0.035, 0.1, side * 0.29, 0.03], [2.0, 0.045, 0.15, side * 0.325, 0.03], [2.3, 0.045, 0.14, side * 0.395, 0.02], [2.4, 0.03, 0.08, side * 0.42, 0.02]], { radial: 16, rows: 10, superellipse: 3 }), trim.dark);
  torso.add(loftGeometry([[1.95, 0.13, 0.05, 0, -0.27], [2.05, 0.19, 0.08, 0, -0.28], [2.45, 0.2, 0.08, 0, -0.28], [2.56, 0.12, 0.05, 0, -0.26]], { radial: 20, rows: 10, superellipse: 3.2 }), trim.dark);
  for (let fin = 0; fin < 4; fin++) torso.box(trim.steel, [0, 2.1 + fin * 0.1, -0.362], [0.24, 0.026, 0.02], true);
  torso.add(loftGeometry([[1.76, 0.31, 0.23], [2.05, 0.33, 0.27], [2.42, 0.43, 0.285], [2.62, 0.445, 0.26], [2.72, 0.39, 0.22]], { radial: 36, rows: 28, superellipse: 2.3 }), trim.armor);
  for (let rib = 0; rib < 5; rib++) torso.box(trim.dark, [0, 2.1 + rib * 0.075, 0.273], [0.34, 0.02, 0.012], true);
  const body = torso.finish();
  body.traverse(mesh => { if (mesh.isMesh) mesh.geometry.translate(0, -1.8, 0); });
  body.position.y = 1.8; group.add(body);
  const head = new Assembly('head'); addFace(head, mats, [0, 0, 0]);
  // A dark optic band wraps the brow from ear to ear, with one thin lit line in it.
  head.add(loftGeometry([[-0.026, 0.158, 0.158], [-0.014, 0.17, 0.175], [0.02, 0.17, 0.176], [0.034, 0.158, 0.16]], { radial: 32, rows: 6, superellipse: 2.3 }), mats.dark, [0, 0.043, 0.004]);
  const headGroup = head.finish(); headGroup.position.set(0, 3.18, 0.01); group.add(headGroup);
  const visor = new THREE.Mesh(new THREE.TorusGeometry(0.176, 0.006, 5, finer(28, 8), Math.PI * 0.62), glow(0x93bfc2)); visor.material.emissiveIntensity = 1.1;
  visor.name = 'visor'; visor.rotation.set(Math.PI / 2, 0, Math.PI * 0.19); visor.position.set(0, 3.226, 0.014); group.add(visor);
  const legs = new Assembly('legs'); addHumanLegs(legs, trim);
  const detachableLegs = legs.finish();
  detachableLegs.traverse(mesh => { if (mesh.isMesh) mesh.material = mesh.material.clone(); }); group.add(detachableLegs);
  const gunParts = new Assembly('gun'); // Same places as the two grips the hands close on.
  gunParts.add(loftGeometry([[-0.24, 0.05, 0.06], [-0.18, 0.062, 0.08], [0.24, 0.06, 0.078], [0.32, 0.036, 0.045]], { axis: 'z', radial: 16, rows: 10, superellipse: 4 }), mats.dark);
  gunParts.box(mats.dark, [0, 0.07, 0.02], [0.085, 0.05, 0.36], true);
  gunParts.box(mats.dark, [0.01, -0.19, -0.03], [0.09, 0.28, 0.12], true, [0.12, 0, 0]);
  gunParts.box(mats.dark, [0.01, -0.17, 0.25], [0.07, 0.27, 0.08], true, [-0.12, 0, 0]);
  gunParts.cylinder(mats.steel, [0, 0.012, 0.42], [0.026, 0.03], 0.24, [Math.PI / 2, 0, 0], 18);
  gunParts.cylinder(mats.dark, [0, 0.012, 0.56], [0.036, 0.036], 0.07, [Math.PI / 2, 0, 0], 18);
  gunParts.box(mats.dark, [0, 0.125, 0.03], [0.05, 0.06, 0.13], true);
  const gun = gunParts.finish(); gun.position.set(0.3, 2.1, 0.65); group.add(gun);
  group.userData.anatomy = { headHeight: 0.46, standingHeight: 3.41, headsTall: 7.41 };
  return group;
}

/* Seegson Working Joe (Alien: Isolation, 2137): a game interpretation, not a scan. A rubbery
 * grey service android in a moulded coverall, with a bald, simplified mask face, recessed glowing
 * orange eyes, a ringed neck and mitten-like hands. No rifle and no visor: it is not a
 * Weyland-Yutani combat synthetic. Pivots match createSyntheticModel ('torso', 'head', 'legs') so
 * bisection and crawling behave the same; the template is built once and cloned per actor. */
export function createWorkingJoeModel() { return buildWithLevels(workingJoeLevel); }
function workingJoeLevel() {
  const mats = surfaces(0x6c7275, { clothRepeat: [3, 3], body: true }), group = new THREE.Group(); group.name = 'working-joe';
  const rubberSkin = createSurfaceMaterial('humanSkin', { body: true, color: 0x8e918c, roughness: 0.5, metalness: 0, normalScale: new THREE.Vector2(0.08, 0.08) });
  rubberSkin.name = 'skin'; mats.skin = rubberSkin;
  mats.cloth.color.set(0x4a5256); mats.armor.color.set(0x6c7275); mats.armor.roughness = 0.62; mats.armor.metalness = 0.1;
  const seam = createSurfaceMaterial('leather', { body: true, color: 0x2a2d2e, roughness: 0.75 }); seam.name = 'dark';
  const eyes = glow(0xff8a2a); eyes.name = 'working-joe-eye'; eyes.emissiveIntensity = 2.4;
  const torso = new Assembly('torso');
  addHumanTorso(torso, mats); addArms(torso, { ...mats, armor: mats.cloth }, false);
  // Moulded coverall shell with a high collar, a front seam, a waist band and shoulder seams.
  torso.add(loftGeometry([[1.62, 0.3, 0.22], [1.76, 0.315, 0.235], [2.05, 0.335, 0.27], [2.42, 0.425, 0.28], [2.62, 0.44, 0.255], [2.74, 0.34, 0.2], [2.84, 0.16, 0.13]], { radial: 36, rows: 28, superellipse: 2.2 }), mats.cloth);
  torso.tube(seam, [[0, 2.8, 0.14], [0, 2.62, 0.26], [0, 2.3, 0.285], [0, 1.95, 0.27], [0, 1.72, 0.245]], 0.012, 24, 6);
  torso.add(loftGeometry([[1.7, 0.322, 0.245], [1.74, 0.326, 0.25], [1.78, 0.322, 0.245]], { radial: 32, rows: 4 }), seam);
  for (const side of [-1, 1]) {
    torso.tube(seam, [[side * 0.12, 2.83, 0.0], [side * 0.3, 2.74, 0.0], [side * 0.44, 2.6, 0.0]], 0.011, 12, 6);
    torso.box(seam, [side * 0.2, 2.18, 0.28], [0.16, 0.02, 0.012], true); // chest pocket flap
  }
  torso.box(mats.dark, [-0.21, 2.42, 0.285], [0.1, 0.05, 0.012], true); // service ID plate
  // Segmented neck rings between collar and mask.
  for (let ring = 0; ring < 3; ring++) torso.add(new THREE.TorusGeometry(0.09 - ring * 0.004, 0.012, 8, 24), seam, [0, 2.9 + ring * 0.045, 0.0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  const body = torso.finish();
  body.traverse(mesh => { if (mesh.isMesh) mesh.geometry.translate(0, -1.8, 0); });
  body.position.y = 1.8; group.add(body);
  // Mask head: a smooth face with soft features, a seam outlining the mask, recessed eyes.
  const head = new Assembly('head');
  head.add(sculptedFaceGeometry({ width: 0.15, height: 0.23, depth: 0.155, radial: 48, rows: 36 }), rubberSkin);
  head.tube(seam, Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 1.6 - Math.PI * 0.8; return [Math.sin(a) * 0.142, Math.cos(a) * 0.205 - 0.02, 0.035 + Math.cos(a) * 0.02]; }), 0.006, 32, 5);
  for (const side of [-1, 1]) {
    head.sphere(seam, [side * 0.069, 0.04, 0.112], [0.034, 0.022, 0.012], 16);
    head.sphere(eyes, [side * 0.069, 0.04, 0.118], [0.026, 0.017, 0.008], 16);
    head.sphere(rubberSkin, [side * 0.148, -0.01, -0.01], [0.018, 0.04, 0.03], 12); // ear stub
  }
  head.tube(seam, [[-0.032, -0.105, 0.14], [0, -0.108, 0.151], [0.032, -0.105, 0.14]], 0.003, 10, 5); // mouth slit
  const headGroup = head.finish(); headGroup.position.set(0, 3.18, 0.01); group.add(headGroup);
  const legs = new Assembly('legs'); addHumanLegs(legs, mats, false);
  group.add(legs.finish());
  group.userData.anatomy = { headHeight: 0.46, standingHeight: 3.41, headsTall: 7.41 };
  group.userData.visualSource = 'procedural-role-study'; group.userData.visualFidelity1to1Verified = false;
  return group;
}

export function createHonorGuardModel(index = 0) {
  return buildClanHunterModel(index);
}

let houndTemplate = null;
/** Hide and quills keep the colours of the caller, drawn as living coverings. */
export function createHoundModel(skin, spike) {
  if (!houndTemplate) { houndTemplate = buildWithLevels(houndLevel); houndTemplate.traverse(node => { if (node.geometry) node.geometry.userData.sharedTemplate = true; }); }
  const copy = houndTemplate.clone(true);
  copy.traverse(node => { if (!node.isMesh) return; const { name } = node.material; node.material = node.material.clone();
    if (name === 'hide' && skin?.color) node.material.color.copy(skin.color); if (name === 'quill' && spike?.color) node.material.color.copy(spike.color); });
  return copy;
}
function houndLevel() {
  const parts = new Assembly('hunting-hound'), jaw = createSurfaceMaterial('bone', { body: true, color: 0xc4b28c, roughness: 0.5 });
  const skin = createSurfaceMaterial('skin', { body: true, color: 0x4a3a2a, roughness: 0.62, metalness: 0, repeat: [2, 2] }), spike = createSurfaceMaterial('bone', { body: true, color: 0x221810, roughness: 0.42, metalness: 0.05 });
  skin.name = 'hide'; spike.name = 'quill';
  parts.add(loftGeometry([[-1.22, 0.12, 0.16, 0, 1.1], [-0.91, 0.43, 0.49, 0, 1.08], [-0.45, 0.44, 0.45, 0, 1.12], [0, 0.39, 0.39, 0, 1.13], [0.56, 0.58, 0.62, 0, 1.25], [0.92, 0.46, 0.54, 0, 1.32], [1.12, 0.24, 0.3, 0, 1.4]], { axis: 'z', radial: 48, rows: 44, muscle: 0.03 }), skin);
  parts.add(loftGeometry([[0.86, 0.25, 0.27, 0, 1.45], [1.16, 0.38, 0.32, 0, 1.58], [1.48, 0.35, 0.24, 0, 1.52], [1.86, 0.215, 0.14, 0, 1.42], [2.06, 0.165, 0.12, 0, 1.385], [2.16, 0.11, 0.085, 0, 1.375], [2.19, 0.03, 0.03, 0, 1.37]], { axis: 'z', radial: 40, rows: 32 }), skin);
  parts.add(loftGeometry([[1.0, 0.17, 0.09, 0, 1.2], [1.38, 0.26, 0.08, 0, 1.14], [1.81, 0.21, 0.065, 0, 1.19], [2.04, 0.13, 0.055, 0, 1.23], [2.12, 0.04, 0.02, 0, 1.24]], { axis: 'z', radial: 28, rows: 24 }), skin);
  const mouth = createSurfaceMaterial('leather', { body: true, color: 0x221b19, roughness: 0.9 });
  parts.add(loftGeometry([[1.22, 0.19, 0.025, 0, 1.29], [1.7, 0.24, 0.035, 0, 1.3], [2.1, 0.14, 0.025, 0, 1.3]], { axis: 'z', radial: 20, rows: 16 }), mouth);
  for (const side of [-1, 1]) {
    parts.sphere(spike, [side * 0.29, 1.66, 1.44], [0.035, 0.025, 0.05]);
    for (let tooth = 0; tooth < 7; tooth++) {
      const z = 1.33 + tooth * 0.1;
      parts.add(sweptLimb([[side * (0.23 - tooth * 0.008), 1.36, z, 0.035], [side * (0.2 - tooth * 0.007), 1.21, z + 0.03, 0.003]], 8, 6), jaw);
    }
    for (const front of [-1, 1]) {
      const z = front * 0.73, hipY = front > 0 ? 1.3 : 1.15;
      parts.add(sweptLimb([[side * 0.36, hipY + 0.06, z, 0.2, 0.2], [side * 0.46, hipY - 0.12, z - front * 0.03, 0.25, 0.27], [side * 0.55, 0.82, z - front * 0.17, 0.165, 0.19], [side * 0.61, 0.56, z + front * 0.06, 0.098, 0.12], [side * 0.61, 0.34, z + 0.07, 0.078, 0.09], [side * 0.6, 0.14, z + 0.16, 0.1, 0.1]], 28, 28), skin);
      parts.add(loftGeometry([[z - 0.02, 0.08, 0.08, 0, 0.11], [z + 0.16, 0.18, 0.12, 0, 0.12], [z + 0.44, 0.16, 0.08, 0, 0.08], [z + 0.54, 0.05, 0.04, 0, 0.06]], { axis: 'z', radial: 24, rows: 16 }), skin, [side * 0.6, 0, 0]);
      for (let claw = 0; claw < 3; claw++) parts.add(sweptLimb([[side * 0.6 + (claw - 1) * 0.1, 0.11, z + 0.4, 0.033], [side * 0.6 + (claw - 1) * 0.1, 0.075, z + 0.58, 0.018], [side * 0.6 + (claw - 1) * 0.1, 0.025, z + 0.66, 0.002]], 8, 8), jaw);
    }
  }
  for (const side of [-1, 1]) {
    // Jaw muscles, brow ridge, nostrils; shoulder and rib relief under the hide.
    parts.add(sweptLimb([[side * 0.27, 1.5, 1.12, 0.12, 0.15], [side * 0.3, 1.36, 1.34, 0.1, 0.13], [side * 0.23, 1.24, 1.56, 0.05, 0.06]], 14, 12), skin);
    parts.add(sweptLimb([[side * 0.14, 1.7, 1.12, 0.05, 0.06], [side * 0.22, 1.71, 1.42, 0.055, 0.05], [side * 0.12, 1.53, 1.82, 0.03, 0.03]], 12, 14), skin);
    parts.sphere(mouth, [side * 0.075, 1.415, 2.135], [0.03, 0.022, 0.03]);
    for (let rib = 0; rib < 5; rib++) parts.add(sweptLimb([[side * 0.2, 1.46, 0.3 - rib * 0.2, 0.035], [side * (0.42 - rib * 0.008), 1.25, 0.26 - rib * 0.2, 0.045], [side * (0.4 - rib * 0.006), 0.98, 0.2 - rib * 0.2, 0.03]], 8, 10), skin);
  }
  for (let row = -3; row <= 3; row++) {
    const z = row * 0.29;
    parts.add(sweptLimb([[0, 1.57, z, 0.1], [0, 1.91, z - 0.12, 0.064], [0, 2.25 - Math.abs(row) * 0.1, z - 0.37, 0.002]], 10, 12), spike);
    for (const side of [-1, 1]) parts.add(sweptLimb([[side * 0.43, 1.45, z, 0.065], [side * 0.72, 1.67, z - 0.07, 0.04], [side * 0.98, 1.82, z - 0.21, 0.002]], 8, 10), spike);
  }
  parts.add(sweptLimb([[0, 1.15, -1.1, 0.12], [0.12, 0.96, -1.6, 0.09], [0.3, 0.7, -2.05, 0.055], [0.35, 0.6, -2.4, 0.003]], 18, 30), skin);
  return parts.finish();
}

function addPanelBolts(parts, material, x, y, z, width, height) {
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) parts.cylinder(material, [x + dx * width * 0.4, y + dy * height * 0.4, z], [0.035, 0.035], 0.03, [Math.PI / 2, 0, 0], 6);
}
function addThruster(parts, mats, x, y, z, radius = 0.7, direction = -1) {
  const glowMat = glow(0xf3883d);
  parts.cylinder(mats.dark, [x, y, z], [radius, radius * 0.92], radius * 1.5, [Math.PI / 2, 0, 0], 20);
  parts.cylinder(mats.steel, [x, y, z + direction * radius * 0.72], [radius * 0.94, radius * 0.94], radius * 0.1, [Math.PI / 2, 0, 0], 20);
  parts.cylinder(glowMat, [x, y, z + direction * radius * 0.78], [radius * 0.67, radius * 0.67], 0.03, [Math.PI / 2, 0, 0], 20);
  for (let fin = 0; fin < 8; fin++) {
    const angle = fin * Math.PI / 4;
    parts.box(mats.dark, [x + Math.cos(angle) * radius * 0.38, y + Math.sin(angle) * radius * 0.38, z + direction * radius * 0.8], [radius * 0.58, 0.04, 0.04], false, [0, 0, angle]);
  }
}

export function createAPCModel() {
  return buildAPCModel(Assembly);
}

export function createDropPodModel() {
  return buildInsertionPodModel(Assembly);
}

/* Era air support (EraSupport): a generic utility helicopter, not a measured replica.
 * 'huey' = UH-1 shape (skids, single cabin, two-blade rotor); 'blackhawk' = UH-60 shape (wheels,
 * longer cabin, four-blade rotor). Facing +Z like the dropship. userData exposes both rotors.
 *
 * Model pass (22 Dec 2026): one continuous lofted hull from nose to tail boom replaces the box,
 * sphere and cylinder; glazing is a slightly offset patch of that same hull, so windows follow
 * its curvature. Huey: slim boom, skids with cross tubes, roof engine cowl, stabilizer bar and
 * left-hand tail rotor. Black Hawk: longer low cabin, twin engine nacelles, wheels, swept fin and
 * a canted right-hand tail rotor. Static parts merge per surface; each rotor is one draw. */
function hullPatch(source, keep, offset = 0.02) {
  const geometry = source.clone(), position = geometry.attributes.position, normal = geometry.attributes.normal;
  for (let i = 0; i < position.count; i++) position.setXYZ(i, position.getX(i) + normal.getX(i) * offset, position.getY(i) + normal.getY(i) * offset, position.getZ(i) + normal.getZ(i) * offset);
  const index = geometry.index.array, kept = [];
  for (let t = 0; t < index.length; t += 3) {
    const ids = [index[t], index[t + 1], index[t + 2]];
    const c = [0, 1, 2].map(axis => ids.reduce((sum, id) => sum + position.array[id * 3 + axis], 0) / 3);
    if (keep(...c)) kept.push(...ids);
  }
  geometry.setIndex(kept); return geometry;
}
// Loft winding is outward only for ascending stations; the hulls are authored nose-first.
const hullLoft = (stations, options) => loftGeometry([...stations].sort((a, b) => a[0] - b[0]), options);
function finExtrusion(points, thickness) {
  const shape = new THREE.Shape(); shape.moveTo(...points[0]); for (const point of points.slice(1)) shape.lineTo(...point); shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, steps: 1 });
  geometry.rotateY(-Math.PI / 2); geometry.translate(thickness / 2, 0, 0); // shape x -> world z
  return geometry;
}
function rotorBlade(parts, material, radius, chord, angle, root = 0.35) {
  // Flattened aerofoil along +Z with a slight collective pitch, then yawed to its station.
  const tip = radius - root;
  parts.add(loftGeometry([[0, chord * 0.32, 0.05], [0.25, chord * 0.5, 0.045], [tip * 0.5, chord * 0.5, 0.035], [tip - 0.15, chord * 0.48, 0.03], [tip, chord * 0.2, 0.02]], { axis: 'z', radial: 12, rows: 16, superellipse: 2 }), material, [Math.sin(angle) * root, 0, Math.cos(angle) * root], [1, 1, 1], [0, angle, 0.06]);
}
export function createHelicopterModel(kind = 'huey') {
  const blackhawk = kind === 'blackhawk', group = new THREE.Group(); group.name = `support-helicopter-${kind}`;
  const paint = createSurfaceMaterial('armor', { color: blackhawk ? 0x6a7268 : 0x8a9566, finish: 'painted', repeat: [2, 2] }); paint.name = 'paint';
  const dark = createSurfaceMaterial('metal', { color: 0x1d2021, roughness: 0.55, metalness: 0.6 }); dark.name = 'dark';
  const steel = createSurfaceMaterial('metal', { color: 0x80898a, roughness: 0.35, metalness: 0.85 }); steel.name = 'steel';
  const rubber = createSurfaceMaterial('leather', { color: 0x151718, roughness: 0.85, metalness: 0.02 }); rubber.name = 'rubber';
  const glass = windowMaterial(); glass.name = 'glass';
  const body = new Assembly(`helicopter-${kind}-body`);
  // Stations: [z, half width, half height, 0, centre height]. Nose +Z, boom -Z.
  const stations = blackhawk
    ? [[4.45, 0.05, 0.05, 0, 1.3], [4.2, 0.55, 0.5, 0, 1.38], [3.5, 0.98, 0.8, 0, 1.5], [2.5, 1.14, 0.9, 0, 1.55], [-1.3, 1.16, 0.9, 0, 1.55],
      [-2.3, 1.0, 0.82, 0, 1.65], [-3.3, 0.55, 0.55, 0, 1.95], [-4.3, 0.36, 0.4, 0, 2.06], [-9.4, 0.24, 0.3, 0, 2.2], [-10.3, 0.12, 0.2, 0, 2.35]]
    : [[3.25, 0.05, 0.05, 0, 1.35], [3.0, 0.55, 0.6, 0, 1.42], [2.5, 0.9, 0.86, 0, 1.52], [1.7, 1.0, 0.94, 0, 1.56], [-0.9, 1.0, 0.94, 0, 1.56],
      [-1.8, 0.92, 0.86, 0, 1.62], [-2.6, 0.55, 0.52, 0, 1.88], [-3.3, 0.32, 0.33, 0, 2.02], [-8.4, 0.19, 0.21, 0, 2.15], [-9.1, 0.1, 0.13, 0, 2.2]];
  const hull = hullLoft(stations, { axis: 'z', radial: 40, rows: 96, superellipse: blackhawk ? 3.4 : 3 });
  const noseZ = stations[0][0], doorX = blackhawk ? 0.85 : 0.75;
  // The UH-60 keeps a painted nose cone ahead of its windscreen; the UH-1 nose is glazed.
  const windscreen = (x, y, z) => z > noseZ - (blackhawk ? 1.75 : 1.45) && (!blackhawk || (z < noseZ - 0.6 && y > 1.62)) && y > 1.5 + (noseZ - z) * 0.08 && y < 2.45;
  const chin = (x, y, z) => !blackhawk && z > noseZ - 0.85 && y < 1.25 && y > 0.82 && Math.abs(x) < 0.6;
  const cockpitDoor = (x, y, z) => Math.abs(x) > doorX && y > 1.62 && y < 2.2 && z > noseZ - (blackhawk ? 2.6 : 2.25) && z < noseZ - (blackhawk ? 1.8 : 1.5);
  const cargoWindows = (x, y, z) => Math.abs(x) > doorX && y > 1.7 && y < 2.15 && (blackhawk ? (z > -0.9 && z < -0.2) || (z > 0.3 && z < 1.0) : (z > -0.75 && z < -0.2) || (z > 0.0 && z < 0.55));
  body.add(hullPatch(hull, (x, y, z) => windscreen(x, y, z) || chin(x, y, z) || cockpitDoor(x, y, z) || cargoWindows(x, y, z)), glass);
  body.add(hull, paint);
  for (const side of [-1, 1]) {
    const sx = side * (blackhawk ? 1.17 : 1.01);
    // Door outlines and the sliding cargo door rail.
    const door = blackhawk ? [-1.1, 1.25] : [-0.95, 0.75];
    for (const z of door) body.box(dark, [sx, 1.55, z], [0.04, 1.35, 0.05]);
    body.box(dark, [sx, 2.24, (door[0] + door[1]) / 2], [0.04, 0.05, door[1] - door[0]]);
    body.box(steel, [sx * 1.02, 2.33, (door[0] + door[1]) / 2 - 0.4], [0.05, 0.05, door[1] - door[0] + 0.9]);
    body.box(dark, [sx, 1.92, noseZ - (blackhawk ? 2.2 : 1.88)], [0.04, 0.6, 0.04]);
    // Rocket pods on side pylons (gameplay rockets; Black Hawk on ESSS-like stub wings).
    const pod = blackhawk ? [side * 2.05, 1.55, 0.2] : [side * 1.45, 1.0, 0.1];
    if (blackhawk) body.box(paint, [side * 1.6, 1.85, 0.2], [1.0, 0.08, 0.7], true, [0, 0, -side * 0.12]);
    else body.box(dark, [side * 1.2, 1.1, 0.1], [0.4, 0.08, 0.3], true);
    body.cylinder(paint, pod, [0.24, 0.24], 1.6, [Math.PI / 2, 0, 0], 20);
    body.add(new THREE.SphereGeometry(0.24, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint, [pod[0], pod[1], pod[2] - 0.8], [1, 1, 1], [-Math.PI / 2, 0, 0]);
    body.cylinder(dark, [pod[0], pod[1], pod[2] + 0.81], [0.23, 0.23], 0.02, [Math.PI / 2, 0, 0], 20);
    for (let tube = 0; tube < 7; tube++) {
      const a = tube / 6 * Math.PI * 2, r = tube === 6 ? 0 : 0.13;
      body.cylinder(steel, [pod[0] + Math.cos(a) * r, pod[1] + Math.sin(a) * r, pod[2] + 0.81], [0.045, 0.045], 0.04, [Math.PI / 2, 0, 0], 16);
    }
  }
  // Rotor mast, transmission fairing and engines on the roof.
  const roofY = stations[4][4] + stations[4][2];
  body.cylinder(dark, [0, roofY + 0.45, 0.2], [0.14, 0.2], 0.95, [0, 0, 0], 20);
  body.add(hullLoft([[1.4, 0.1, 0.06, 0, roofY], [0.9, 0.55, 0.3, 0, roofY + 0.08], [-0.2, 0.6, 0.38, 0, roofY + 0.12], [-0.8, 0.45, 0.3, 0, roofY + 0.08], [-1.2, 0.08, 0.06, 0, roofY]], { axis: 'z', radial: 24, rows: 16, superellipse: 2.6 }), paint);
  if (blackhawk) {
    for (const side of [-1, 1]) {
      body.add(hullLoft([[1.3, 0.16, 0.16], [1.1, 0.33, 0.31], [-1.0, 0.33, 0.31], [-1.6, 0.22, 0.22], [-1.8, 0.16, 0.16]], { axis: 'z', radial: 24, rows: 16, superellipse: 2.4 }), paint, [side * 0.72, roofY + 0.3, 0]);
      body.cylinder(dark, [side * 0.72, roofY + 0.3, 1.31], [0.15, 0.15], 0.04, [Math.PI / 2, 0, 0], 20);
      body.cylinder(dark, [side * 0.95, roofY + 0.32, -1.95], [0.16, 0.2], 0.5, [Math.PI / 2, side * 0.5, 0], 16);
    }
  } else {
    body.add(hullLoft([[-0.6, 0.3, 0.16], [-0.9, 0.48, 0.34], [-2.3, 0.46, 0.34], [-2.85, 0.3, 0.24]], { axis: 'z', radial: 24, rows: 16, superellipse: 3 }), paint, [0, roofY + 0.18, 0]);
    for (const side of [-1, 1]) for (let louvre = 0; louvre < 5; louvre++) body.box(dark, [side * 0.47, roofY + 0.24, -1.1 - louvre * 0.22], [0.03, 0.2, 0.08]);
    body.cylinder(dark, [0, roofY + 0.42, -3.05], [0.22, 0.26], 0.55, [Math.PI / 2 + 0.35, 0, 0], 16);
  }
  // Tail: vertical fin, horizontal stabilizer, tail rotor gearbox.
  const tailZ = stations[stations.length - 1][0];
  if (blackhawk) {
    body.add(finExtrusion([[tailZ + 0.9, 2.05], [tailZ - 0.2, 2.2], [tailZ - 1.0, 4.2], [tailZ - 0.4, 4.3], [tailZ + 1.4, 2.6]], 0.3), paint);
    body.box(paint, [0, 2.3, tailZ + 0.2], [4.2, 0.08, 0.85], true);
  } else {
    body.add(finExtrusion([[tailZ + 0.7, 2.1], [tailZ - 0.1, 2.2], [tailZ - 0.55, 3.55], [tailZ - 0.1, 3.65], [tailZ + 0.9, 2.45]], 0.16), paint);
    body.box(paint, [0, 2.05, -5.6], [2.9, 0.07, 0.55], true);
    body.tube(dark, [[0, 1.95, tailZ + 0.8], [0, 1.55, tailZ + 0.3], [0, 1.6, tailZ - 0.15]], 0.04, 10, 6); // tail skid
  }
  const tailSide = blackhawk ? 1 : -1, tailRotorAt = blackhawk ? [0.3, 3.55, tailZ - 0.55] : [-0.2, 3.1, tailZ - 0.35];
  body.sphere(dark, [tailSide * 0.12, tailRotorAt[1], tailRotorAt[2]], [0.16, 0.16, 0.2], 12);
  // Landing gear.
  if (blackhawk) {
    for (const side of [-1, 1]) {
      body.add(tireGeometry(0.42, 0.3), rubber, [side * 1.35, 0.42, 2.2]);
      body.cylinder(steel, [side * 1.35, 0.42, 2.2], [0.17, 0.17], 0.34, [0, 0, Math.PI / 2], 16);
      body.bone(dark, [side * 1.2, 0.5, 2.2], [side * 0.9, 1.05, 2.5], 0.07, 0.06, 10);
      body.bone(dark, [side * 1.25, 0.55, 2.15], [side * 0.95, 1.0, 1.6], 0.05, 0.05, 10);
    }
    body.add(tireGeometry(0.26, 0.18), rubber, [0, 0.27, -7.6]);
    body.bone(dark, [0, 0.35, -7.6], [0, 1.95, -7.3], 0.06, 0.05, 10);
  } else {
    for (const side of [-1, 1]) {
      body.tube(dark, [[side * 1.25, 0.12, -2.1], [side * 1.25, 0.1, 1.6], [side * 1.25, 0.2, 2.35], [side * 1.25, 0.45, 2.65]], 0.07, 32, 10);
      for (const z of [1.1, -1.1]) body.tube(dark, [[side * 1.25, 0.12, z], [side * 1.12, 0.55, z], [side * 0.7, 0.68, z]], 0.06, 12, 8);
    }
  }
  // Nose fittings: pitot and antenna.
  body.bone(dark, [0.25, 2.25, noseZ - 1.2], [0.25, 2.6, noseZ - 0.6], 0.02, 0.012, 6);
  body.bone(dark, [0, 0.82, -1.5], [0, 0.5, -2.3], 0.015, 0.01, 6);
  group.add(body.finish());
  const mainRotor = new THREE.Group(); mainRotor.name = 'main-rotor'; mainRotor.position.set(0, roofY + 1.0, 0.2); group.add(mainRotor);
  const rotorParts = new Assembly(`helicopter-${kind}-main-rotor`);
  const blades = blackhawk ? 4 : 2, radius = blackhawk ? 8.2 : 7.3;
  rotorParts.cylinder(dark, [0, 0, 0], [0.32, 0.28], 0.24, [0, 0, 0], 20);
  rotorParts.cylinder(dark, [0, 0.25, 0], [0.12, 0.16], 0.3, [0, 0, 0], 16);
  for (let blade = 0; blade < blades; blade++) {
    const angle = blade * Math.PI * 2 / blades;
    rotorBlade(rotorParts, dark, radius, blackhawk ? 0.53 : 0.53, angle);
    rotorParts.bone(dark, [Math.sin(angle) * 0.15, 0.02, Math.cos(angle) * 0.15], [Math.sin(angle) * 0.5, 0, Math.cos(angle) * 0.5], 0.09, 0.07, 10);
  }
  if (!blackhawk) {
    // UH-1 stabilizer bar with end weights, perpendicular to the blades.
    rotorParts.bone(dark, [-1.25, 0.3, 0], [1.25, 0.3, 0], 0.035, 0.035, 8);
    for (const side of [-1, 1]) rotorParts.add(hullLoft([[-0.3, 0.06, 0.025], [0, 0.08, 0.03], [0.3, 0.04, 0.02]], { axis: 'z', radial: 10, rows: 6 }), dark, [side * 1.35, 0.3, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
  }
  mainRotor.add(rotorParts.finish());
  const tailRotor = new THREE.Group(); tailRotor.name = 'tail-rotor'; tailRotor.position.set(...tailRotorAt);
  if (blackhawk) tailRotor.rotation.z = 0.35; // canted ~20 degrees
  group.add(tailRotor);
  const tailParts = new Assembly(`helicopter-${kind}-tail-rotor`), tailRadius = blackhawk ? 1.65 : 1.3, tailBlades = blackhawk ? 4 : 2;
  tailParts.cylinder(dark, [tailSide * 0.06, 0, 0], [0.1, 0.1], 0.12, [0, 0, Math.PI / 2], 16);
  for (let blade = 0; blade < tailBlades; blade++) {
    tailParts.add(hullLoft([[0.05, 0.025, 0.08], [0.3, 0.022, 0.12], [tailRadius - 0.1, 0.018, 0.11], [tailRadius, 0.012, 0.06]], { axis: 'y', radial: 10, rows: 10 }), dark, [tailSide * 0.1, 0, 0], [1, 1, 1], [blade * Math.PI * 2 / tailBlades, 0, 0]);
  }
  tailRotor.add(tailParts.finish());
  // Same game-unit scale as the actors (about 1.7 x real metres for a 4.3-unit hunter).
  group.scale.setScalar(1.7);
  group.userData.mainRotor = mainRotor; group.userData.tailRotor = tailRotor; group.userData.supportAircraft = kind;
  group.userData.visualSource = 'procedural-era-aircraft'; group.userData.visualFidelity1to1Verified = false;
  return group;
}

export function createDropshipModel() {
  const mats = surfaces(0x4f5c50), parts = new Assembly('cheyenne-dropship'), glass = windowMaterial();
  parts.add(loftGeometry([[-6.2, 1.2, 0.7, 0, 1.2], [-5.7, 1.8, 1.05, 0, 1.2], [-2.8, 1.96, 1.2, 0, 1.2], [0.6, 1.95, 1.2, 0, 1.2], [3.2, 1.72, 1.1, 0, 1.2], [5.0, 1.48, 0.93, 0, 1.1], [6.8, 0.83, 0.56, 0, 0.96], [7.6, 0.14, 0.24, 0, 0.84]], { axis: 'z', radial: 64, rows: 76, superellipse: 2.8 }), mats.armor);
  parts.add(loftGeometry([[3.4, 0.9, 0.1, 0, 2.11], [4.1, 1.18, 0.44, 0, 2.08], [5.3, 1.12, 0.48, 0, 1.97], [6.4, 0.6, 0.19, 0, 1.65], [6.9, 0.1, 0.06, 0, 1.45]], { axis: 'z', radial: 40, rows: 32, superellipse: 2.2 }), glass);
  parts.tube(mats.dark, [[0, 2.52, 4.15], [0, 2.49, 5.2], [0, 1.88, 6.4]], 0.04, 24, 8);
  parts.box(mats.dark, [0, 1.65, 6.46], [0.075, 0.46, 0.075], true, [-0.24, 0, 0]);
  // Shoulder intakes and cockpit framing follow the visible UD-4L silhouette
  // cues in NECA's official miniature photographs; this remains a local model.
  for (const side of [-1, 1]) {
    parts.add(loftGeometry([[-0.8, 0.2, 0.14], [-0.3, 0.47, 0.34], [1.8, 0.52, 0.37], [2.9, 0.44, 0.31], [3.22, 0.37, 0.26]], { axis: 'z', radial: 24, rows: 24, superellipse: 3.6 }), mats.armor, [side * 1.48, 2.22, 0]);
    parts.box(mats.dark, [side * 1.48, 2.25, 3.24], [0.65, 0.43, 0.035]);
    for (let vane = 0; vane < 5; vane++) parts.box(mats.steel, [side * 1.48, 2.08 + vane * 0.08, 3.27], [0.58, 0.025, 0.09], false, [-0.24, 0, 0]);
    parts.tube(mats.dark, [[side * 0.73, 2.33, 4.2], [side * 0.74, 2.3, 5.0], [side * 0.43, 1.96, 6.1], [side * 0.14, 1.57, 6.65]], 0.045, 20, 6);
    parts.tube(mats.dark, [[side * 0.06, 2.49, 4.75], [side * 0.76, 2.28, 4.75]], 0.035, 8, 6);
    parts.box(mats.dark, [side * 1.97, 1.33, -0.55], [0.045, 1.2, 2.25]);
    parts.box(mats.armor, [side * 2.01, 1.33, -0.55], [0.06, 1.06, 2.08]);
    parts.box(mats.steel, [side * 2.06, 1.46, 0.15], [0.045, 0.06, 0.32]);
    for (let fastener = 0; fastener < 4; fastener++) parts.cylinder(mats.steel, [side * 2.055, 0.92 + (fastener % 2) * 0.81, -1.35 + Math.floor(fastener / 2) * 1.59], [0.035, 0.035], 0.04, [0, 0, Math.PI / 2], 6);
  }
  for (const side of [-1, 1]) {
    parts.add(loftGeometry([[-1.4, 0.1, 0.03], [-1.2, 1.35, 0.11], [0.2, 1.6, 0.17], [1.2, 1.3, 0.1], [1.4, 0.07, 0.02]], { axis: 'z', radial: 32, rows: 32, superellipse: 2.4 }), mats.armor, [side * 3.1, 1.1, -0.3], [1, 1, 1], [0, side * 0.25, side * 0.025]);
    parts.box(mats.armor, [side * 4.5, 0.8, 0.6], [1.5, 1.3, 3.8], true);
    for (let rocket = 0; rocket < 6; rocket++) {
      parts.cylinder(mats.dark, [side * (4.2 + rocket % 2 * 0.6), 0.38 + Math.floor(rocket / 2) * 0.4, 2.52], [0.16, 0.16], 0.1, [Math.PI / 2, 0, 0]);
      parts.cylinder(mats.steel, [side * (4.2 + rocket % 2 * 0.6), 0.38 + Math.floor(rocket / 2) * 0.4, 2.48], [0.19, 0.19], 0.13, [Math.PI / 2, 0, 0]);
    }
    addThruster(parts, mats, side * 1.65, 1.5, -6.05, 0.82);
    // A swept bifid tail replaces the tall rectangular boards on the old hull.
    const stabilizer = new THREE.Shape();
    stabilizer.moveTo(0, 0.8); stabilizer.lineTo(side * 0.7, 0.5);
    stabilizer.lineTo(side * 3.1, -0.8); stabilizer.lineTo(side * 3.35, -1.35);
    stabilizer.lineTo(side * 0.35, -0.8); stabilizer.closePath();
    const stabilizerGeometry = new THREE.ExtrudeGeometry(stabilizer, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, steps: 1 });
    stabilizerGeometry.rotateX(Math.PI / 2);
    parts.add(stabilizerGeometry, mats.armor, [0, 1.7, -8.0]);
    const fin = new THREE.Shape();
    fin.moveTo(-1.1, 0); fin.lineTo(-0.65, 0.1); fin.lineTo(0.65, 1.25);
    fin.lineTo(1.15, 1.35); fin.lineTo(0.65, 0.05); fin.closePath();
    const finGeometry = new THREE.ExtrudeGeometry(fin, { depth: 0.09, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1, steps: 1 });
    finGeometry.rotateY(Math.PI / 2);
    parts.add(finGeometry, mats.armor, [side * 1.6, 1.72, -8.1]);
    for (let panel = 0; panel < 4; panel++) parts.box(mats.dark, [side * 2.015, 1.22, -4.1 + panel * 1.6], [0.035, 1.45, 0.055]);
    parts.box(mats.dark, [side * 1.1, -0.18, -1.8], [0.55, 0.26, 5.8], true);
  }
  parts.add(loftGeometry([[-9.65, 0.05, 0.04, 0, 1.6], [-8.5, 0.32, 0.21, 0, 1.6], [-7.3, 0.48, 0.35, 0, 1.5], [-5.9, 1.02, 0.58, 0, 1.36]], { axis: 'z', radial: 24, rows: 24, superellipse: 3.4 }), mats.armor);
  for (let vent = 0; vent < 7; vent++) parts.box(mats.dark, [(vent - 3) * 0.28, 2.53, -2.8], [0.12, 0.045, 1.3]);
  parts.box(mats.dark, [0, 0.6, 7.01], [0.7, 0.4, 0.55], true);
  for (const side of [-1, 1]) parts.box(glow(0xb1d7c0), [side * 1.4, 1.0, 6.52], [0.3, 0.16, 0.05]);
  return parts.finish();
}

export function createSkimmerModel() {
  const mats = surfaces(0x67717a), parts = new Assembly('yautja-skimmer');
  const cannonMaterial = glow(0x76b8c2); cannonMaterial.name = 'skimmer-cannon-charge'; cannonMaterial.emissiveIntensity = 0.2;
  parts.add(loftGeometry([[-2.8, 0.07, 0.06, 0, 0.56], [-2.4, 0.38, 0.13, 0, 0.56], [-1.6, 0.78, 0.2, 0, 0.55], [-0.35, 0.87, 0.24, 0, 0.52], [0.7, 0.78, 0.29, 0, 0.53], [1.7, 0.65, 0.31, 0, 0.55], [2.3, 0.45, 0.2, 0, 0.55]], { axis: 'z', radial: 64, rows: 72, superellipse: 2.6 }), mats.armor);
  parts.add(loftGeometry([[-1.2, 0.12, 0.06, 0, 0.81], [-0.8, 0.39, 0.17, 0, 0.86], [-0.15, 0.37, 0.18, 0, 0.88], [0.65, 0.24, 0.08, 0, 0.88]], { axis: 'z', radial: 32, rows: 32 }), windowMaterial());
  parts.add(loftGeometry([[0.02, 0.26, 0.06, 0, 0.82], [0.4, 0.31, 0.08, 0, 0.86], [0.85, 0.28, 0.22, 0, 0.94], [1.0, 0.12, 0.27, 0, 0.98]], { axis: 'z', radial: 32, rows: 24, superellipse: 3 }), mats.rubber);
  for (const side of [-1, 1]) {
    parts.add(loftGeometry([[-2.05, 0.08, 0.07, 0, 0.58], [-1.75, 0.18, 0.16, 0, 0.56], [0.15, 0.22, 0.16, 0, 0.53], [1.45, 0.15, 0.2, 0, 0.55], [1.85, 0.05, 0.1, 0, 0.55]], { axis: 'z', radial: 32, rows: 36 }), mats.armor, [side * 0.91, 0, 0], [1, 1, 1], [0, side * 0.06, 0]);
    parts.cylinder(mats.dark, [side * 0.72, 0.57, -2.14], [0.095, 0.14], 1.3, [Math.PI / 2, 0, 0], 40);
    parts.cylinder(cannonMaterial, [side * 0.72, 0.57, -2.81], [0.065, 0.065], 0.025, [Math.PI / 2, 0, 0], 32);
    for (let slat = 0; slat < 7; slat++) parts.box(mats.dark, [side * 0.78, 0.82, 0.05 + slat * 0.19], [0.18, 0.025, 0.06], true, [0, side * 0.12, 0]);
    parts.tube(mats.dark, [[side * 0.42, 0.8, -1.5], [side * 0.54, 0.83, -0.6], [side * 0.47, 0.87, 0.34], [side * 0.38, 0.89, 1.12]], 0.012, 32, 6);
    // Layered skid plates and separate pressure lines break up the former smooth
    // hull without adding a draw call for every fastener and panel.
    parts.add(loftGeometry([[-1.8, 0.04, 0.025], [-1.4, 0.12, 0.04], [0.6, 0.13, 0.04], [1.4, 0.035, 0.025]], { axis: 'z', radial: 16, rows: 16, superellipse: 3 }), mats.dark, [side * 1.08, 0.44, 0]);
    for (let panel = 0; panel < 4; panel++) {
      const z = -1.35 + panel * 0.65;
      parts.box(mats.steel, [side * 0.98, 0.7, z], [0.09, 0.055, 0.4], false, [0, 0, side * 0.2]);
      parts.cylinder(mats.dark, [side * 0.98, 0.74, z - 0.13], [0.025, 0.025], 0.016, [0, 0, 0], 6);
      parts.cylinder(mats.dark, [side * 0.98, 0.74, z + 0.13], [0.025, 0.025], 0.016, [0, 0, 0], 6);
    }
    parts.tube(mats.steel, [[side * 0.48, 0.38, -1.1], [side * 0.69, 0.31, -0.8], [side * 0.73, 0.31, 0.95], [side * 0.44, 0.43, 1.65]], 0.023, 24, 6);
    for (const z of [-1.8, 1.3]) {
      parts.cylinder(mats.dark, [side * 0.72, 0.3, z], [0.2, 0.23], 0.13, [0, 0, 0], 24);
      parts.cylinder(mats.steel, [side * 0.72, 0.225, z], [0.145, 0.145], 0.025, [0, 0, 0], 24);
      for (let vane = 0; vane < 6; vane++) parts.box(mats.dark, [side * 0.72, 0.205, z], [0.25, 0.025, 0.025], false, [0, vane * Math.PI / 6, 0]);
    }
    // Shrouds, receiver rings and recessed bores read as mechanisms rather than
    // glowing cylinders when the craft is viewed from its forward quarter.
    for (const z of [-1.75, -2.1, -2.45]) parts.cylinder(mats.steel, [side * 0.72, 0.57, z], [0.15, 0.15], 0.045, [Math.PI / 2, 0, 0], 24);
    parts.add(new THREE.TorusGeometry(0.095, 0.028, 8, 24), mats.dark, [side * 0.72, 0.57, -2.84]);
  }
  const exhaustMaterial = glow(0x6aafb8); exhaustMaterial.name = 'skimmer-exhaust'; exhaustMaterial.emissiveIntensity = 0.65;
  parts.cylinder(mats.dark, [0, 0.6, 2.15], [0.43, 0.38], 0.68, [Math.PI / 2, 0, 0], 32);
  parts.add(new THREE.TorusGeometry(0.35, 0.06, 8, 32), mats.steel, [0, 0.6, 2.51]);
  parts.cylinder(exhaustMaterial, [0, 0.6, 2.49], [0.27, 0.27], 0.025, [Math.PI / 2, 0, 0], 32);
  for (let fin = 0; fin < 12; fin++) {
    const angle = fin * Math.PI / 6;
    parts.box(mats.dark, [Math.cos(angle) * 0.35, 0.6 + Math.sin(angle) * 0.35, 2.31], [0.14, 0.035, 0.4], false, [0, 0, angle]);
  }
  // The sculpt was authored nose-first along -Z. Keep a distinct visual pivot so
  // the gameplay root's +Z remains the same for movement, aiming and collisions.
  const group = new THREE.Group(); group.name = 'yautja-skimmer';
  const visual = parts.finish(); visual.name = 'skimmer-visual'; visual.rotation.y = Math.PI;
  group.add(visual);
  group.userData.forwardAxis = '+Z';
  group.userData.cannonMuzzles = [[-0.72, 0.57, 2.86], [0.72, 0.57, 2.86]];
  group.userData.exhaustPosition = [0, 0.6, -2.51];
  return group;
}

export function addSentryMechanicalDetails(swivel) {
  const mats = surfaces(0x758077), parts = new Assembly('sentry-mechanical-details');
  const receiver = swivel.children.find(child => child.geometry?.type === 'BoxGeometry' && child.geometry.parameters.width === 0.4 && child.geometry.parameters.depth === 0.7);
  if (receiver) { swivel.remove(receiver); receiver.geometry.dispose(); receiver.material.dispose(); }
  parts.add(loftGeometry([[-0.43, 0.13, 0.1], [-0.33, 0.24, 0.18], [0.1, 0.23, 0.18], [0.39, 0.16, 0.12]], { axis: 'z', radial: 40, rows: 28, superellipse: 3 }), mats.armor, [0, 0.02, 0]);
  for (const side of [-1, 1]) {
    parts.box(mats.dark, [side * 0.25, -0.03, -0.03], [0.06, 0.22, 0.48], true);
    for (let vent = 0; vent < 7; vent++) parts.box(mats.steel, [side * 0.285, 0.03, -0.24 + vent * 0.075], [0.015, 0.12, 0.025], true);
    parts.cylinder(mats.steel, [side * 0.1, 0, 0.75], [0.045, 0.055], 0.5, [Math.PI / 2, 0, 0], 32);
    parts.cylinder(mats.dark, [side * 0.1, 0, 1.01], [0.039, 0.039], 0.05, [Math.PI / 2, 0, 0], 32);
    for (let fin = 0; fin < 4; fin++) parts.cylinder(mats.steel, [side * 0.1, 0, 0.51 + fin * 0.1], [0.063, 0.063], 0.025, [Math.PI / 2, 0, 0], 32);
  }
  parts.tube(mats.rubber, [[-0.25, -0.1, -0.25], [-0.37, -0.32, -0.2], [-0.32, -0.4, 0.14]], 0.025, 18, 10);
  swivel.add(parts.finish());
}

export function addDroneMechanicalDetails(group, leftWing, rightWing) {
  // Replace the previous box wings/conical body while keeping the animated wing pivots.
  const geometries = new Set(), materials = new Set();
  group.traverse(mesh => { if (mesh.isMesh) { geometries.add(mesh.geometry); materials.add(mesh.material); } });
  group.clear(); leftWing.clear(); rightWing.clear();
  geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose());
  group.add(leftWing, rightWing);
  const mats = surfaces(0x6d7a7f), parts = new Assembly('falcon-detail');
  parts.add(loftGeometry([[-0.95, 0.1, 0.075], [-0.65, 0.23, 0.14], [-0.15, 0.28, 0.17], [0.4, 0.24, 0.15], [0.9, 0.13, 0.095], [1.35, 0.012, 0.03, 0, -0.08]], { axis: 'z', radial: 40, rows: 40 }), mats.armor);
  parts.add(loftGeometry([[0.56, 0.06, 0.025, 0, 0.13], [0.78, 0.11, 0.035, 0, 0.13], [1.02, 0.05, 0.015, 0, 0.1]], { axis: 'z', radial: 24, rows: 20 }), windowMaterial());
  for (const side of [-1, 1]) {
    parts.cylinder(mats.dark, [side * 0.23, -0.13, 0.34], [0.042, 0.06], 0.63, [Math.PI / 2, 0, 0], 32);
    parts.cylinder(mats.steel, [side * 0.23, -0.13, 0.67], [0.05, 0.05], 0.07, [Math.PI / 2, 0, 0], 32);
    parts.add(sweptLimb([[side * 0.19, -0.12, 0.11, 0.025], [side * 0.28, -0.28, -0.08, 0.03], [side * 0.23, -0.39, 0.19, 0.008]], 12, 16), mats.dark);
    parts.box(glow(0x8d493a), [side * 0.11, 0.04, 0.9], [0.02, 0.015, 0.035], true);
  }
  addThruster(parts, mats, 0, 0, -0.82, 0.13);
  group.add(parts.finish());
  for (const [side, wing] of [[-1, leftWing], [1, rightWing]]) {
    const feathers = new Assembly('articulated-wing-panels');
    feathers.add(loftGeometry([[0, 0.22, 0.055], [0.35, 0.35, 0.055], [0.85, 0.29, 0.04, -0.08], [1.43, 0.12, 0.025, -0.21], [1.72, 0.006, 0.004, -0.28]], { axis: 'z', radial: 32, rows: 40 }), mats.armor, [0, 0, -0.1], [1, 1, 1], [0, side * Math.PI / 2, 0]);
    for (let panel = 0; panel < 5; panel++) {
      const span = 0.3 + panel * 0.25;
      feathers.add(loftGeometry([[-0.3, 0.07, 0.022], [0.02, 0.11, 0.03], [0.22, 0.07, 0.02], [0.33, 0.005, 0.005]], { axis: 'z', radial: 20, rows: 16 }), mats.dark, [side * span, -0.01, -0.27 - panel * 0.055], [1, 1, 1], [0, side * 0.13, 0]);
    }
    wing.add(feathers.finish());
  }
}

export function createSkullTrophy(kind, boneMaterial) {
  const parts = new Assembly(`${kind}-trophy`), cavity = createSurfaceMaterial('bone', { color: 0x25231f, roughness: 0.95 });
  if (kind === 'queen') {
    parts.add(loftGeometry([[-2.0, 0.04, 0.04, 0, 0.22], [-1.6, 1.25, 0.19, 0, 0.3], [-1.0, 1.3, 0.26, 0, 0.28], [-0.3, 0.8, 0.32, 0, 0.12], [0.5, 0.49, 0.35, 0, 0], [1.2, 0.3, 0.22, 0, -0.04], [1.5, 0.05, 0.05, 0, -0.08]], { axis: 'z', radial: 56, rows: 56 }), boneMaterial);
    for (let rib = -4; rib <= 4; rib++) {
      const x = rib * 0.25;
      parts.add(sweptLimb([[x * 0.2, 0.26, 0.35, 0.06], [x * 0.65, 0.47, -0.45, 0.075], [x, 0.51, -1.12, 0.055], [x * 1.1, 0.38, -1.7 + Math.abs(rib) * 0.09, 0.005]], 12, 24), boneMaterial);
    }
    parts.tube(cavity, [[-0.25, -0.15, 1.1], [0, -0.24, 1.45], [0.25, -0.15, 1.1]], 0.08, 28, 12);
    for (let tooth = 0; tooth < 12; tooth++) parts.add(sweptLimb([[(tooth - 5.5) * 0.045, -0.15, 1.3, 0.025], [(tooth - 5.5) * 0.041, -0.34, 1.38, 0.002]], 10, 8), boneMaterial);
  } else if (kind === 'trex') {
    parts.add(loftGeometry([[-0.7, 0.09, 0.11, 0, 0.26], [-0.45, 0.56, 0.58, 0, 0.25], [0.14, 0.62, 0.57, 0, 0.27], [0.7, 0.49, 0.41, 0, 0.18], [1.3, 0.43, 0.3, 0, 0.18], [2.0, 0.36, 0.25, 0, 0.12], [2.3, 0.21, 0.16, 0, 0.07]], { axis: 'z', radial: 56, rows: 56, superellipse: 2.5 }), boneMaterial);
    parts.add(loftGeometry([[0.1, 0.15, 0.1, 0, -0.45], [0.6, 0.3, 0.13, 0, -0.43], [1.5, 0.32, 0.1, 0, -0.35], [2.2, 0.15, 0.055, 0, -0.26]], { axis: 'z', radial: 32, rows: 36, superellipse: 2.5 }), boneMaterial);
    for (const side of [-1, 1]) {
      parts.sphere(cavity, [side * 0.57, 0.35, 0.29], [0.075, 0.24, 0.29], 32);
      parts.tube(boneMaterial, [[side * 0.55, 0.52, -0.06], [side * 0.64, 0.65, 0.26], [side * 0.5, 0.52, 0.71]], 0.075, 24, 12);
      parts.sphere(cavity, [side * 0.36, 0.2, 1.83], [0.035, 0.085, 0.13], 24);
      for (let tooth = 0; tooth < 12; tooth++) {
        const z = 0.38 + tooth * 0.15, width = 0.39 - tooth * 0.007;
        parts.add(sweptLimb([[side * width, -0.04, z, 0.045], [side * (width - 0.025), -0.25, z + 0.02, 0.028], [side * (width - 0.07), -0.36, z + 0.06, 0.002]], 10, 12), boneMaterial);
        parts.add(sweptLimb([[side * (width - 0.05), -0.33, z + 0.04, 0.033], [side * (width - 0.06), -0.17, z + 0.06, 0.002]], 10, 8), boneMaterial);
      }
    }
  } else {
    const elongation = kind === 'engineer' ? 1.18 : 1;
    const cranium = sculptedFaceGeometry({ width: 0.48, height: 0.59 * elongation, depth: 0.44, radial: 72, rows: 54 });
    const position = cranium.attributes.position, sourceIndices = cranium.index.array, kept = [];
    for (let triangle = 0; triangle < sourceIndices.length; triangle += 3) {
      const ids = [sourceIndices[triangle], sourceIndices[triangle + 1], sourceIndices[triangle + 2]];
      const x = ids.reduce((sum, id) => sum + position.getX(id), 0) / 3;
      const y = ids.reduce((sum, id) => sum + position.getY(id), 0) / 3;
      const z = ids.reduce((sum, id) => sum + position.getZ(id), 0) / 3;
      const orbit = ((Math.abs(x) - 0.195) / 0.145) ** 2 + ((y - 0.065) / 0.145) ** 2 < 1;
      const nasal = (x / 0.077) ** 2 + ((y + 0.12) / 0.13) ** 2 < 1;
      if (z > 0.2 && (orbit || nasal || y < -0.26)) continue;
      kept.push(...ids);
    }
    cranium.setIndex(kept); cranium.computeVertexNormals();
    parts.add(cranium, boneMaterial);
    for (const side of [-1, 1]) {
      parts.sphere(cavity, [side * 0.195, 0.065, 0.26], [0.145, 0.15, 0.08], 32);
      parts.tube(boneMaterial, [[side * 0.045, 0.21, 0.42], [side * 0.17, 0.26, 0.4], [side * 0.34, 0.18, 0.31]], 0.045, 24, 10);
      parts.tube(boneMaterial, [[side * 0.33, -0.04, 0.3], [side * 0.36, -0.18, 0.28], [side * 0.25, -0.25, 0.39]], 0.042, 24, 10);
    }
    parts.sphere(cavity, [0, -0.12, 0.3], [0.065, 0.12, 0.045], 24);
    parts.tube(boneMaterial, [[-0.37, -0.16, -0.04], [-0.37, -0.39, 0.15], [-0.25, -0.49, 0.36], [0, -0.5, 0.43], [0.25, -0.49, 0.36], [0.37, -0.39, 0.15], [0.37, -0.16, -0.04]], 0.065, 56, 14);
    for (let tooth = 0; tooth < 12; tooth++) {
      const angle = (tooth / 11 - 0.5) * Math.PI * 0.8, x = Math.sin(angle) * 0.29, z = Math.cos(angle) * 0.42;
      const height = tooth === 2 || tooth === 9 ? 0.12 : 0.085;
      parts.box(boneMaterial, [x, -0.28, z], [0.052, height, 0.065], true, [0.08, angle, 0]);
      parts.box(boneMaterial, [x * 0.93, -0.4, z * 0.96], [0.048, 0.072, 0.06], true, [-0.04, angle, 0]);
    }
  }
  return parts.finish();
}
