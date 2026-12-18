/* Canonical Yautja franchise arrival craft: 4 iconic ships + 2 additional drop pods
 * (alongside the measured AVP 2004 3-blade drop pod in InsertionPodModel.js) + legacy beam.
 *
 * Craft catalog (all procedural gameplay adaptations; fidelity1to1Verified remains false):
 * - scout              : Wolf's Scout Ship (AVP: Requiem, 2007) — teardrop hull, 4 petal prongs, single rear thruster
 * - prey_ship          : Feral Predator's Cloaked Scarab Ship (Prey, 2022) — flattened chitinous scarab carapace, rotatable flank thrusters, optical cloak
 * - lost_tribe_ship    : Lost Tribe Starship (Predator 2, 1990) — dark bronze-weathered hull, serrated dorsal spikes, exposed conduits, amber glyphs
 * - super_predator_ship: Super Predator Ship (Predators, 2010) — jagged armored beetle carapace, twin forward tusks, dual crimson-orange plasma engines
 * - jungle_pod         : Val Verde Drop Pod (Predator, 1987) — sleek bullet-ogive orbital pod, thermal ribs, rear pulse engine, hollow cabin
 * - fugitive_pod       : Ark Escape Pod (The Predator, 2018) — faceted hexagonal-conical titanium pod, 4 shock struts, amber glyph locks, hollow cabin
 * - beam               : Mothership blue beam (AVP, 2004) — preserved for compatibility
 *
 * Every craft shares the DropPodEntrance interface and disposes cleanly via disposeObject(). */
import * as THREE from 'three';
import { createSurfaceMaterial } from './SurfaceLibrary.js';
import { loftGeometry, sweptLimb } from './SupportSculpt.js';
import { Assembly } from './SupportAssembly.js';
import { createDropPodModel } from './SupportModels.js';

// High enough that a 4.3 m hunter hangs under the belly, then drops cleanly to the ground.
export const SCOUT_HOVER = 8.6;

function clamp01(value) {
  return THREE.MathUtils.clamp(Number.isFinite(value) ? value : 0, 0, 1);
}

/**
 * Shared helper for hollow open-front drop pods so every canonical pod has a real
 * interior cabin, flush ground threshold, occluding closed doors, and clear open exit.
 */
function buildHollowPodShell(profile, { radial = 36, rows = 28, openingAngle = Math.PI * 0.285, thickness = 0.14 } = {}) {
  const path = new THREE.CatmullRomCurve3(profile.map(([y, x, z]) => new THREE.Vector3(x, y, z)), false, 'catmullrom', 0.22);
  const columns = radial + 1;
  const layerSize = (rows + 1) * columns;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let inner = 0; inner < 2; inner++) {
    for (let row = 0; row <= rows; row++) {
      const p = path.getPoint(row / rows);
      for (let column = 0; column <= radial; column++) {
        const angle = openingAngle + (column / radial) * (Math.PI * 2 - openingAngle * 2);
        const inset = inner ? thickness : 0;
        positions.push(Math.sin(angle) * Math.max(0.05, p.x - inset), p.y, Math.cos(angle) * Math.max(0.05, p.z - inset));
        uvs.push((column / radial) * 2, (row / rows) * 2);
        if (row < rows && column < radial) {
          const a = inner * layerSize + row * columns + column;
          const b = a + columns;
          if (inner) indices.push(a, b, a + 1, b, b + 1, a + 1);
          else indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }
  }
  for (const edge of [0, radial]) {
    for (let row = 0; row < rows; row++) {
      const a = row * columns + edge, b = a + columns, c = a + layerSize, d = b + layerSize;
      if (edge === 0) indices.push(a, b, c, b, d, c);
      else indices.push(a, c, b, b, c, d);
    }
  }
  for (const row of [0, rows]) {
    for (let column = 0; column < radial; column++) {
      const a = row * columns + column, b = a + 1, c = a + layerSize, d = b + layerSize;
      if (row === 0) indices.push(a, c, b, b, c, d);
      else indices.push(a, b, c, b, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function buildPodDoorShape(side, leafWidth = 1.53, height = 4.68) {
  const shape = new THREE.Shape();
  const sign = -side;
  shape.moveTo(0, 0);
  shape.lineTo(sign * leafWidth, 0);
  shape.lineTo(sign * leafWidth, height - 0.45);
  shape.bezierCurveTo(sign * (leafWidth * 0.94), height - 0.14, sign * (leafWidth * 0.7), height + 0.05, sign * (leafWidth * 0.45), height + 0.12);
  shape.lineTo(sign * 0.06, height - 0.04);
  shape.lineTo(0, 0);
  return shape;
}

function attachCloakShimmerController(visual, shimmerColor = 0x5ce1ff) {
  const hullMaterials = [];
  visual.traverse(node => {
    if (!node.isMesh) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      if (!mat || hullMaterials.some(entry => entry.mat === mat)) continue;
      if (/thrust|plume|beacon|bayglow|glow/i.test(mat.name)) continue;
      hullMaterials.push({
        mat,
        baseOpacity: mat.opacity ?? 1,
        baseTransparent: Boolean(mat.transparent),
        baseEmissive: mat.emissive ? mat.emissive.clone() : null,
        baseEmissiveIntensity: mat.emissiveIntensity ?? 0
      });
    }
  });
  const shimmerTint = new THREE.Color(shimmerColor);
  return (cloakAmount = 0) => {
    const c = clamp01(cloakAmount);
    for (const entry of hullMaterials) {
      const { mat, baseOpacity, baseTransparent, baseEmissive, baseEmissiveIntensity } = entry;
      if (c > 0.01) {
        mat.transparent = true;
        mat.opacity = THREE.MathUtils.lerp(baseOpacity, 0.18, c);
        if (mat.emissive && baseEmissive) {
          mat.emissive.copy(baseEmissive).lerp(shimmerTint, c * 0.65);
          mat.emissiveIntensity = Math.max(baseEmissiveIntensity, c * 0.55);
        }
      } else {
        mat.transparent = baseTransparent;
        mat.opacity = baseOpacity;
        if (mat.emissive && baseEmissive) {
          mat.emissive.copy(baseEmissive);
          mat.emissiveIntensity = baseEmissiveIntensity;
        }
      }
    }
  };
}

/**
 * 1. Wolf's Scout Ship — Aliens vs. Predator: Requiem (2007)
 * Sleek dark teardrop hull, 4 curved "flower-petal" front prongs with inner vanes,
 * swept dorsal fin + winglets, glowing crimson visor slit, deep single rear ion thruster
 * with plasma plume, and dual articulated ventral drop-bay doors.
 */
export function createScoutShipModel() {
  const armor = createSurfaceMaterial('armor', { color: 0x2c3338, finish: 'painted', repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x14171a, finish: 'matte', repeat: [2, 2] });
  const trim = createSurfaceMaterial('metal', { color: 0x869098, finish: 'bare', repeat: [2, 2] });
  const thrust = new THREE.MeshStandardMaterial({ color: 0xffe6b8, emissive: 0xffa640, emissiveIntensity: 2.6, roughness: 0.35 });
  const indicator = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xff3b22, emissiveIntensity: 1.15, roughness: 0.4 });
  for (const [name, material] of Object.entries({ armor, dark, trim, thrust, indicator })) material.name = `scout-${name}`;

  const parts = new Assembly('wolf-scout-ship');
  // Teardrop armored fuselage along Z (+Z = nose petal prongs, -Z = single rear ion thruster)
  parts.add(loftGeometry([
    [-4.55, 0.52, 0.48], [-3.65, 1.24, 1.0], [-1.75, 1.72, 1.26], [0.55, 1.66, 1.2],
    [2.45, 1.24, 0.92], [3.75, 0.64, 0.52], [4.3, 0.14, 0.12]
  ], { axis: 'z', radial: 40, rows: 36, superellipse: 2.45 }), armor);

  // Sculpted dorsal armored spine ridge + sensor cowl
  parts.add(sweptLimb([
    [0, 0.62, -4.1, 0.14, 0.22], [0, 1.22, -2.5, 0.24, 0.34], [0, 1.46, -0.3, 0.28, 0.32],
    [0, 1.32, 1.9, 0.2, 0.22], [0, 0.72, 3.6, 0.08, 0.1]
  ], 10, 22), dark);
  // Crimson Yautja cockpit slit visor near forward prow
  parts.box(indicator, [0, 0.86, 2.72], [0.92, 0.1, 0.48], false, [0.28, 0, 0]);
  parts.box(trim, [0, 0.93, 2.65], [1.04, 0.06, 0.56], false, [0.28, 0, 0]);

  // 6 longitudinal armored structural ribs
  for (let rib = 0; rib < 6; rib++) {
    const angle = (rib / 6) * Math.PI * 2;
    const x = Math.cos(angle), y = Math.sin(angle);
    parts.add(sweptLimb([
      [x * 0.54, y * 0.48, -4.45, 0.055], [x * 1.26, y * 1.02, -3.4, 0.075],
      [x * 1.75, y * 1.28, -1.5, 0.08], [x * 1.68, y * 1.22, 0.75, 0.068], [x * 1.25, y * 0.94, 2.5, 0.05]
    ], 8, 18), rib % 3 ? dark : trim);
  }

  // Swept lateral stabilizer winglets + tip navigation beacons
  for (const side of [-1, 1]) {
    parts.add(sweptLimb([
      [side * 1.42, 0.06, -1.9, 0.36, 0.12], [side * 2.55, -0.06, -2.85, 0.26, 0.08],
      [side * 3.45, -0.2, -3.75, 0.12, 0.045], [side * 3.85, -0.26, -4.25, 0.03, 0.02]
    ], 8, 14), armor);
    parts.box(trim, [side * 2.35, 0.04, -2.55], [1.35, 0.06, 0.24], false, [0, side * 0.58, -side * 0.1]);
    parts.box(indicator, [side * 3.42, -0.18, -3.72], [0.14, 0.07, 0.28]);
    // Ventral anti-grav stabilizer pads
    parts.cylinder(dark, [side * 1.15, -1.08, -0.4], [0.26, 0.34], 0.18, [0, 0, 0], 14);
    parts.cylinder(thrust, [side * 1.15, -1.16, -0.4], [0.16, 0.16], 0.04, [0, 0, 0], 12);
  }

  // Four iconic curved "flower-petal" forward prongs with inner metallic guide vanes
  for (let petal = 0; petal < 4; petal++) {
    const angle = Math.PI / 4 + petal * (Math.PI / 2);
    const x = Math.cos(angle), y = Math.sin(angle);
    parts.add(sweptLimb([
      [x * 0.72, y * 0.62, 3.3, 0.19, 0.08], [x * 1.38, y * 1.14, 4.45, 0.14, 0.06],
      [x * 1.62, y * 1.32, 5.55, 0.085, 0.038], [x * 1.32, y * 1.06, 6.35, 0.018, 0.014]
    ], 10, 18), dark);
    parts.add(sweptLimb([
      [x * 0.62, y * 0.52, 3.45, 0.05, 0.03], [x * 1.18, y * 0.98, 4.75, 0.042, 0.024],
      [x * 1.28, y * 1.04, 5.85, 0.018, 0.014]
    ], 6, 12), trim);
  }

  // Deep sculpted single rear ion thruster shroud + nested diffuser rings + glowing core
  parts.cylinder(dark, [0, 0, -4.75], [0.72, 0.56], 0.78, [Math.PI / 2, 0, 0], 28);
  parts.add(new THREE.TorusGeometry(0.68, 0.075, 8, 28), trim, [0, 0, -5.12]);
  parts.add(new THREE.TorusGeometry(0.52, 0.045, 8, 24), dark, [0, 0, -5.0]);
  parts.cylinder(thrust, [0, 0, -4.92], [0.48, 0.48], 0.06, [Math.PI / 2, 0, 0], 24);
  for (let vane = 0; vane < 6; vane++) {
    const a = (vane / 6) * Math.PI * 2;
    parts.box(trim, [Math.cos(a) * 0.64, Math.sin(a) * 0.64, -4.85], [0.16, 0.05, 0.52], false, [0, 0, a]);
  }

  // Recessed ventral drop-bay collar + warm interior drop light
  parts.box(trim, [0, -1.2, 0.1], [1.56, 0.08, 2.08], true);
  parts.box(indicator, [0, -1.16, 0.1], [1.18, 0.04, 1.66]);

  const group = new THREE.Group();
  group.name = 'wolf-scout-ship';
  const visual = parts.finish();
  visual.name = 'scout-visual';
  visual.position.y = SCOUT_HOVER;
  group.add(visual);

  // Translucent ion afterburner plume behind single rear thruster
  const plumeMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  plumeMat.name = 'scout-plume';
  const plumeGeo = new THREE.ConeGeometry(0.46, 3.6, 16, 1, true);
  plumeGeo.rotateX(-Math.PI / 2);
  plumeGeo.translate(0, 0, -1.8);
  const plume = new THREE.Mesh(plumeGeo, plumeMat);
  plume.name = 'scout-thruster-plume';
  plume.position.set(0, 0, -5.12);
  visual.add(plume);

  // Dual belly bay doors parented to visual so they climb away cleanly with the ship
  const doorMat = armor.clone();
  doorMat.name = 'scout-belly-door-armor';
  const plates = [-1, 1].map(side => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.07, 1.94), doorMat);
    plate.name = 'scout-belly-plate';
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.74, -1.24, 0.1);
    plate.position.x = -side * 0.37;
    pivot.add(plate);
    visual.add(pivot);
    return { pivot, side };
  });

  const updateOpening = value => {
    const opening = clamp01(value);
    for (const { pivot, side } of plates) pivot.rotation.z = side * opening * Math.PI * 0.58;
  };
  updateOpening(0);

  group.userData.insertionVariant = {
    entry: 'scout',
    category: 'ship',
    sourceWork: 'Aliens vs. Predator: Requiem (2007)',
    reference: 'Aliens vs. Predator: Requiem (2007), frames avpr-bluray-0235/0236, AvP Galaxy spacecraft page',
    fidelity1to1Verified: false
  };

  return {
    group, visual, thrust, plume, updateOpening, setOpening: updateOpening,
    entry: 'scout', category: 'ship', flightApproach: true, hoverHeight: SCOUT_HOVER, noCollision: true, cameraHeight: 6.2,
    thrusterLocalOffset: [0, SCOUT_HOVER, -5.15], bayLocalOffset: [0, 0, 0.1],
    seatPosition: new THREE.Vector3(0, SCOUT_HOVER - 1.3 - 4.4, 0.1),
    exitPosition: new THREE.Vector3(0, 0, 3.4),
    setHoverState(time, boost = 0) {
      const pulse = 1 + Math.sin(time * 16) * 0.12 + boost * 0.85;
      plume.scale.set(1 + boost * 0.25, 1 + boost * 0.25, pulse);
      plumeMat.opacity = clamp01(0.32 + boost * 0.5);
    },
    updateDeparture(seconds) {
      const t = Math.max(0, seconds);
      visual.position.set(0, SCOUT_HOVER + t * t * 2.35, t * t * 4.4);
      visual.rotation.x = -Math.min(0.48, t * 0.24);
      visual.rotation.z = Math.sin(Math.min(1, t * 0.6)) * 0.18;
      plume.scale.set(1.25, 1.25, 1.85 + Math.min(1.6, t * 0.6));
      plumeMat.opacity = Math.max(0, 0.72 - t * 0.08);
    }
  };
}

/**
 * 2. Feral Predator's Cloaked Scarab Ship — Prey (2022)
 * Primal insectoid flattened scarab carapace with layered bronze-iron chitin armor,
 * twin rotatable blue-cyan flank anti-grav thrusters, rear-ventral hatch, and active cloak shimmer.
 */
export function createPreyShipModel() {
  const hoverY = 9.2;
  const armor = createSurfaceMaterial('chitin', { color: 0x3b352c, roughness: 0.72, metalness: 0.34, repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x1b1a18, finish: 'matte', repeat: [2, 2] });
  const trim = createSurfaceMaterial('metal', { color: 0x7a6b52, finish: 'bare', repeat: [2, 2] });
  const thrust = new THREE.MeshStandardMaterial({ color: 0xbbf4ff, emissive: 0x2cc8ff, emissiveIntensity: 2.3, roughness: 0.3 });
  const indicator = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.1, roughness: 0.35 });
  for (const [name, material] of Object.entries({ armor, dark, trim, thrust, indicator })) material.name = `prey-ship-${name}`;

  const parts = new Assembly('prey-scarab-ship');
  // Broad flattened insectoid scarab carapace
  parts.add(loftGeometry([
    [-4.8, 0.9, 0.38], [-3.4, 2.35, 0.78], [-1.1, 3.1, 1.05], [1.4, 2.75, 0.96],
    [3.3, 1.75, 0.68], [4.6, 0.75, 0.36], [5.15, 0.18, 0.12]
  ], { axis: 'z', radial: 36, rows: 32, superellipse: 2.8 }), armor);

  // Five overlapping chitinous carapace armor plates across the back
  for (let seg = 0; seg < 5; seg++) {
    const z = -2.8 + seg * 1.38;
    const width = 4.6 - Math.abs(seg - 2) * 0.75;
    parts.box(seg % 2 === 0 ? dark : trim, [0, 1.02 - Math.abs(seg - 2) * 0.08, z], [width, 0.18, 0.82], true, [-0.12, 0, 0]);
  }
  // Curved insectoid forward pincer mandibles + ventral armor keel
  for (const side of [-1, 1]) {
    parts.add(sweptLimb([
      [side * 1.45, 0.12, 2.9, 0.24, 0.12], [side * 2.1, -0.04, 4.3, 0.17, 0.09],
      [side * 1.55, -0.14, 5.45, 0.09, 0.05], [side * 0.95, -0.18, 6.05, 0.025, 0.02]
    ], 8, 16), dark);
    // Flanking curved wing-elytra plates
    parts.add(sweptLimb([
      [side * 2.55, 0.18, 1.2, 0.42, 0.14], [side * 3.6, 0.02, -0.8, 0.38, 0.12],
      [side * 3.35, -0.08, -3.1, 0.26, 0.09], [side * 2.15, -0.16, -4.4, 0.1, 0.04]
    ], 8, 16), armor);
    // Rotatable flank anti-grav engine pods (distinctive Prey 2022 vertical hover thrusters)
    parts.cylinder(dark, [side * 3.18, -0.22, -0.65], [0.58, 0.66], 0.92, [0, 0, side * 0.12], 18);
    parts.add(new THREE.TorusGeometry(0.62, 0.08, 8, 20), trim, [side * 3.22, -0.66, -0.65], [1, 1, 1], [Math.PI / 2, 0, 0]);
    parts.cylinder(thrust, [side * 3.22, -0.7, -0.65], [0.46, 0.46], 0.08, [0, 0, 0], 18);
  }
  // Rear propulsion slit & ventral drop bay rim
  parts.box(thrust, [0, 0.06, -4.85], [1.65, 0.22, 0.16]);
  parts.box(trim, [0, -1.04, -0.25], [1.76, 0.08, 2.25], true);
  parts.box(indicator, [0, -0.99, -0.25], [1.34, 0.04, 1.8]);

  const group = new THREE.Group();
  group.name = 'prey-scarab-ship';
  const visual = parts.finish();
  visual.name = 'prey-ship-visual';
  visual.position.y = hoverY;
  group.add(visual);

  // Ventral twin thruster wash glow cones tucked cleanly at flank nozzles
  const washMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  washMat.name = 'prey-ship-plume';
  const washes = [-1, 1].map(side => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.88, 14, 1, true), washMat);
    cone.position.set(side * 3.22, -1.08, -0.65);
    cone.rotation.x = Math.PI;
    cone.name = `prey-thruster-wash-${side > 0 ? 'r' : 'l'}`;
    visual.add(cone);
    return cone;
  });

  const doorMat = dark.clone();
  doorMat.name = 'prey-ship-bay-door';
  const plates = [-1, 1].map(side => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 2.1), doorMat);
    plate.name = 'prey-belly-plate';
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.84, -1.08, -0.25);
    plate.position.x = -side * 0.42;
    pivot.add(plate);
    visual.add(pivot);
    return { pivot, side };
  });

  const updateOpening = value => {
    const opening = clamp01(value);
    for (const { pivot, side } of plates) pivot.rotation.z = side * opening * Math.PI * 0.6;
  };
  updateOpening(0);

  const setCloakShimmer = attachCloakShimmerController(visual, 0x38bdf8);

  group.userData.insertionVariant = {
    entry: 'prey_ship',
    category: 'ship',
    sourceWork: 'Prey (2022)',
    reference: 'Prey (2022) — flattened insectoid scarab carapace, layered chitin plating, rotatable flank thrusters, optical camouflage',
    fidelity1to1Verified: false
  };

  return {
    group, visual, thrust, updateOpening, setOpening: updateOpening, setCloakShimmer,
    entry: 'prey_ship', category: 'ship', flightApproach: true, cloaksOnTransit: true, hoverHeight: hoverY, noCollision: true, cameraHeight: 6.4,
    thrusterLocalOffset: [0, hoverY, -4.9], bayLocalOffset: [0, 0, -0.2],
    seatPosition: new THREE.Vector3(0, hoverY - 1.62 - 4.45, -0.2),
    exitPosition: new THREE.Vector3(0, 0, 3.6),
    setHoverState(time, boost = 0) {
      const pulse = 0.85 + Math.sin(time * 14) * 0.15 + boost * 0.5;
      for (const cone of washes) cone.scale.set(1, pulse, 1);
      washMat.opacity = clamp01(0.2 + boost * 0.35);
    },
    updateDeparture(seconds) {
      const t = Math.max(0, seconds);
      visual.position.set(0, hoverY + t * t * 2.0, t * t * 3.6);
      visual.rotation.x = -Math.min(0.4, t * 0.2);
      setCloakShimmer(Math.min(0.92, t * 0.48));
      washMat.opacity = Math.max(0, 0.35 - t * 0.14);
    }
  };
}

/**
 * 3. Lost Tribe Starship — Predator 2 (1990)
 * Dark weathered bronze-and-gunmetal biomechanical vessel with serrated dorsal spine spikes,
 * exposed flank conduits, warm amber-orange etched Yautja glyph panels & mist-lit boarding bay.
 */
export function createLostTribeShipModel() {
  const hoverY = 9.1;
  const armor = createSurfaceMaterial('armor', { color: 0x3f3428, finish: 'painted', repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x1a1715, finish: 'matte', repeat: [2, 2] });
  const trim = createSurfaceMaterial('metal', { color: 0x9b7c4f, finish: 'bare', repeat: [2, 2] });
  const thrust = new THREE.MeshStandardMaterial({ color: 0xffd599, emissive: 0xff7b1c, emissiveIntensity: 2.3, roughness: 0.38 });
  const indicator = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xff8c1a, emissiveIntensity: 1.35, roughness: 0.4 });
  for (const [name, material] of Object.entries({ armor, dark, trim, thrust, indicator })) material.name = `lost-tribe-${name}`;

  const parts = new Assembly('lost-tribe-ship');
  // Broad heavy bronze-armored hull with domed upper command deck
  parts.add(loftGeometry([
    [-5.3, 1.15, 0.55], [-3.8, 2.45, 1.1], [-1.2, 3.0, 1.35], [1.6, 2.65, 1.2],
    [3.8, 1.65, 0.85], [5.1, 0.65, 0.42], [5.6, 0.14, 0.14]
  ], { axis: 'z', radial: 36, rows: 32, superellipse: 2.3 }), armor);

  // Iconic serrated dorsal spine ridge spikes (Predator 2 production silhouette)
  for (let spike = 0; spike < 7; spike++) {
    const z = -3.4 + spike * 1.12;
    const h = 0.68 + Math.sin((spike / 6) * Math.PI) * 0.58;
    parts.box(dark, [0, 1.38 + h * 0.35, z], [0.22, h, 0.56], false, [-0.42, 0, 0]);
    parts.box(trim, [0, 1.35 + h * 0.55, z + 0.12], [0.1, h * 0.55, 0.18], false, [-0.42, 0, 0]);
  }

  // Exposed mechanical pressure conduits + glowing warm amber Yautja glyph bands on both flanks
  for (const side of [-1, 1]) {
    parts.tube(trim, [
      [side * 1.55, 0.42, -4.4], [side * 2.75, 0.52, -1.6], [side * 2.58, 0.36, 1.4], [side * 1.35, 0.18, 4.1]
    ], 0.11, 20, 8);
    parts.tube(dark, [
      [side * 1.8, -0.18, -4.1], [side * 3.05, -0.12, -1.1], [side * 2.7, -0.18, 1.8], [side * 1.5, -0.15, 4.0]
    ], 0.14, 18, 8);
    // Etched glowing amber glyph strips along hull recesses
    for (let g = 0; g < 4; g++) {
      parts.box(indicator, [side * (2.68 - Math.abs(g - 1.5) * 0.25), 0.18, -2.1 + g * 1.45], [0.08, 0.22, 0.72]);
    }
    // Dual recessed aft propulsion nacelles
    parts.cylinder(dark, [side * 1.55, -0.15, -5.15], [0.58, 0.48], 1.15, [Math.PI / 2, 0, 0], 20);
    parts.add(new THREE.TorusGeometry(0.54, 0.065, 8, 20), trim, [side * 1.55, -0.15, -5.72]);
    parts.cylinder(thrust, [side * 1.55, -0.15, -5.58], [0.38, 0.38], 0.06, [Math.PI / 2, 0, 0], 18);
  }

  // Warm amber-illuminated ventral boarding bay frame
  parts.box(trim, [0, -1.26, 0.15], [1.92, 0.1, 2.5], true);
  parts.box(indicator, [0, -1.2, 0.15], [1.5, 0.05, 2.04]);

  const group = new THREE.Group();
  group.name = 'lost-tribe-ship';
  const visual = parts.finish();
  visual.name = 'lost-tribe-visual';
  visual.position.y = hoverY;
  group.add(visual);

  // Twin warm amber exhaust plumes
  const plumeMat = new THREE.MeshBasicMaterial({ color: 0xff9436, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  plumeMat.name = 'lost-tribe-plume';
  const plumes = [-1, 1].map(side => {
    const geo = new THREE.ConeGeometry(0.4, 3.2, 14, 1, true);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -1.6);
    const mesh = new THREE.Mesh(geo, plumeMat);
    mesh.position.set(side * 1.55, -0.15, -5.72);
    mesh.name = `lost-tribe-plume-${side > 0 ? 'r' : 'l'}`;
    visual.add(mesh);
    return mesh;
  });

  const doorMat = armor.clone();
  doorMat.name = 'lost-tribe-ramp-door';
  const plates = [-1, 1].map(side => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 2.34), doorMat);
    plate.name = 'lost-tribe-belly-plate';
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.92, -1.32, 0.15);
    plate.position.x = -side * 0.46;
    pivot.add(plate);
    visual.add(pivot);
    return { pivot, side };
  });

  const updateOpening = value => {
    const opening = clamp01(value);
    for (const { pivot, side } of plates) pivot.rotation.z = side * opening * Math.PI * 0.56;
  };
  updateOpening(0);

  const setCloakShimmer = attachCloakShimmerController(visual, 0xffa040);

  group.userData.insertionVariant = {
    entry: 'lost_tribe_ship',
    category: 'ship',
    sourceWork: 'Predator 2 (1990)',
    reference: 'Predator 2 (1990) — dark weathered bronze/gunmetal hull, serrated dorsal spine spikes, exposed conduits, glowing amber glyphs',
    fidelity1to1Verified: false
  };

  return {
    group, visual, thrust, updateOpening, setOpening: updateOpening, setCloakShimmer,
    entry: 'lost_tribe_ship', category: 'ship', flightApproach: true, cloaksOnTransit: true, hoverHeight: hoverY, noCollision: true, cameraHeight: 6.5,
    thrusterLocalOffset: [0, hoverY - 0.15, -5.75], bayLocalOffset: [0, 0, 0.15],
    seatPosition: new THREE.Vector3(0, hoverY - 1.4 - 4.45, 0.15),
    exitPosition: new THREE.Vector3(0, 0, 3.6),
    setHoverState(time, boost = 0) {
      const pulse = 0.9 + Math.sin(time * 13) * 0.14 + boost * 0.8;
      for (const p of plumes) p.scale.set(1, 1, pulse);
      plumeMat.opacity = clamp01(0.28 + boost * 0.45);
    },
    updateDeparture(seconds) {
      const t = Math.max(0, seconds);
      visual.position.set(0, hoverY + t * t * 2.1, t * t * 3.9);
      visual.rotation.x = -Math.min(0.42, t * 0.21);
      setCloakShimmer(Math.min(0.85, t * 0.35));
      plumeMat.opacity = Math.max(0, 0.65 - t * 0.1);
    }
  };
}

/**
 * 4. Super Predator Game Preserve Ship — Predators (2010)
 * Heavy jagged obsidian-and-bone beetle carapace warship with twin forward mandible tusk-pylons,
 * swept jagged wing blades, and dual crimson-orange plasma rear thrusters.
 */
export function createSuperPredatorShipModel() {
  const hoverY = 9.3;
  const armor = createSurfaceMaterial('armor', { color: 0x241d1c, finish: 'matte', repeat: [2, 2] });
  const bone = createSurfaceMaterial('bone', { color: 0x6f6254, repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x111012, finish: 'matte', repeat: [2, 2] });
  const thrust = new THREE.MeshStandardMaterial({ color: 0xffc8a0, emissive: 0xff4014, emissiveIntensity: 2.6, roughness: 0.35 });
  const indicator = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0xef4444, emissiveIntensity: 1.4, roughness: 0.4 });
  for (const [name, material] of Object.entries({ armor, bone, dark, thrust, indicator })) material.name = `super-ship-${name}`;

  const parts = new Assembly('super-predator-ship');
  // Massive brutalist armored beetle hull
  parts.add(loftGeometry([
    [-5.5, 1.35, 0.62], [-3.8, 2.65, 1.25], [-1.0, 3.2, 1.42], [1.8, 2.7, 1.28],
    [3.8, 1.8, 0.92], [5.1, 0.9, 0.52], [5.6, 0.28, 0.2]
  ], { axis: 'z', radial: 32, rows: 30, superellipse: 3.1 }), armor);

  // Brutalist bone-toned dorsal carapace ribs
  for (let rib = 0; rib < 5; rib++) {
    const z = -3.0 + rib * 1.42;
    const span = 4.9 - Math.abs(rib - 2) * 0.85;
    parts.box(bone, [0, 1.32, z], [span, 0.24, 0.46], true, [0.14, 0, 0]);
    parts.box(dark, [0, 1.54, z - 0.14], [0.42, 0.42, 0.72], false, [-0.35, 0, 0]);
  }

  for (const side of [-1, 1]) {
    // Twin jagged forward mandible tusk-pylons (aggressive Super Predator prow)
    parts.add(sweptLimb([
      [side * 1.35, 0.15, 3.2, 0.38, 0.22], [side * 2.05, -0.05, 4.9, 0.26, 0.15],
      [side * 1.75, -0.2, 6.45, 0.14, 0.08], [side * 1.2, -0.25, 7.2, 0.03, 0.025]
    ], 8, 16), bone);
    // Lateral swept armored hunter-wings with jagged trailing blades
    parts.add(sweptLimb([
      [side * 2.4, 0.2, 0.6, 0.54, 0.18], [side * 3.85, -0.02, -1.35, 0.44, 0.14],
      [side * 4.55, -0.22, -3.55, 0.24, 0.08], [side * 4.1, -0.3, -4.95, 0.05, 0.03]
    ], 8, 14), dark);
    parts.box(indicator, [side * 3.1, 0.12, -0.45], [1.45, 0.09, 0.26], false, [0, side * 0.42, 0]);
    // Dual massive crimson-orange rear plasma thrusters
    parts.cylinder(dark, [side * 1.85, -0.08, -5.3], [0.76, 0.62], 1.35, [Math.PI / 2, 0, 0], 20);
    parts.add(new THREE.TorusGeometry(0.7, 0.085, 8, 22), bone, [side * 1.85, -0.08, -5.98]);
    parts.cylinder(thrust, [side * 1.85, -0.08, -5.82], [0.52, 0.52], 0.08, [Math.PI / 2, 0, 0], 18);
  }

  // Heavy ventral drop-bay collar + crimson interior alert light
  parts.box(bone, [0, -1.34, 0.1], [2.05, 0.12, 2.55], true);
  parts.box(indicator, [0, -1.27, 0.1], [1.56, 0.05, 2.08]);

  const group = new THREE.Group();
  group.name = 'super-predator-ship';
  const visual = parts.finish();
  visual.name = 'super-predator-visual';
  visual.position.y = hoverY;
  group.add(visual);

  const plumeMat = new THREE.MeshBasicMaterial({ color: 0xff4d1a, transparent: true, opacity: 0.48, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  plumeMat.name = 'super-ship-plume';
  const plumes = [-1, 1].map(side => {
    const geo = new THREE.ConeGeometry(0.54, 4.1, 14, 1, true);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -2.05);
    const mesh = new THREE.Mesh(geo, plumeMat);
    mesh.position.set(side * 1.85, -0.08, -5.98);
    mesh.name = `super-ship-plume-${side > 0 ? 'r' : 'l'}`;
    visual.add(mesh);
    return mesh;
  });

  const doorMat = dark.clone();
  doorMat.name = 'super-ship-bay-door';
  const plates = [-1, 1].map(side => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.1, 2.38), doorMat);
    plate.name = 'super-ship-belly-plate';
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.98, -1.4, 0.1);
    plate.position.x = -side * 0.49;
    pivot.add(plate);
    visual.add(pivot);
    return { pivot, side };
  });

  const updateOpening = value => {
    const opening = clamp01(value);
    for (const { pivot, side } of plates) pivot.rotation.z = side * opening * Math.PI * 0.58;
  };
  updateOpening(0);

  group.userData.insertionVariant = {
    entry: 'super_predator_ship',
    category: 'ship',
    sourceWork: 'Predators (2010)',
    reference: 'Predators (2010) — rugged armored beetle carapace, twin forward mandible pylons, bone-metallic framing and dual plasma thrusters',
    fidelity1to1Verified: false
  };

  return {
    group, visual, thrust, updateOpening, setOpening: updateOpening,
    entry: 'super_predator_ship', category: 'ship', flightApproach: true, hoverHeight: hoverY, noCollision: true, cameraHeight: 6.6,
    thrusterLocalOffset: [0, hoverY - 0.08, -6.0], bayLocalOffset: [0, 0, 0.1],
    seatPosition: new THREE.Vector3(0, hoverY - 1.48 - 4.45, 0.1),
    exitPosition: new THREE.Vector3(0, 0, 3.8),
    setHoverState(time, boost = 0) {
      const pulse = 0.95 + Math.sin(time * 18) * 0.14 + boost * 0.9;
      for (const p of plumes) p.scale.set(1 + boost * 0.2, 1 + boost * 0.2, pulse);
      plumeMat.opacity = clamp01(0.36 + boost * 0.48);
    },
    updateDeparture(seconds) {
      const t = Math.max(0, seconds);
      visual.position.set(0, hoverY + t * t * 2.5, t * t * 4.6);
      visual.rotation.x = -Math.min(0.5, t * 0.25);
      plumeMat.opacity = Math.max(0, 0.78 - t * 0.09);
    }
  };
}

/**
 * 5. Val Verde Orbital Drop Pod — Predator (1987)
 * Bullet/ogive aerodynamic capsule ejected from the 1987 Mothership into Central America:
 * ribbed dark bronze-iron heatshield fuselage, rear pulse engine bell, compact skid pads,
 * real hollow cabin, and hinged split clamshell doors.
 */
export function createJungleDropPodModel() {
  const armor = createSurfaceMaterial('armor', { color: 0x343835, finish: 'painted', repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x181c1a, finish: 'matte', repeat: [2, 2] });
  const trim = createSurfaceMaterial('metal', { color: 0x7e877e, finish: 'bare', repeat: [2, 2] });
  const indicator = new THREE.MeshStandardMaterial({ color: 0x993318, emissive: 0xff5a22, emissiveIntensity: 0.95, roughness: 0.45 });
  for (const [name, material] of Object.entries({ armor, dark, trim, indicator })) material.name = `jungle-pod-${name}`;

  const profile = [
    [0.08, 1.62, 1.48], [0.55, 1.9, 1.72], [1.9, 1.98, 1.78],
    [3.55, 1.88, 1.68], [4.65, 1.56, 1.42], [5.15, 1.32, 1.2]
  ];
  const crown = [[5.1, 1.34, 1.22], [5.55, 1.04, 0.95], [6.05, 0.56, 0.52], [6.45, 0.08, 0.08]];
  const collisionProfile = { shellRadiusX: 2.02, shellRadiusZ: 1.8, shellOpeningAngle: Math.PI * 0.285, hingeX: 1.54, hingeZ: 1.46, doorLength: 1.53, maxOpeningAngle: Math.PI * 0.625 };

  const shell = new Assembly('jungle-drop-pod-hull');
  shell.add(buildHollowPodShell(profile, { radial: 36, rows: 24, openingAngle: collisionProfile.shellOpeningAngle }), armor);
  shell.add(loftGeometry(crown, { radial: 32, rows: 18 }), armor);
  // Flush ground baseplate & threshold (top <= 0.0 so feet never clip)
  shell.box(dark, [0, -0.036, 0.65], [2.9, 0.07, 1.6], true);
  // Open-front flared ablative thermal skirt (keeps front doorway flush with Y=0) + 3 skid pads
  const skirt = new THREE.TorusGeometry(1.86, 0.12, 8, 28, Math.PI * 1.44);
  skirt.rotateZ(Math.PI * 0.78);
  skirt.rotateX(Math.PI / 2);
  skirt.scale(1, 1, 0.9);
  shell.add(skirt, dark, [0, 0.18, 0]);
  for (const angle of [Math.PI, Math.PI * 0.55, -Math.PI * 0.55]) {
    const sx = Math.sin(angle) * 1.96, sz = Math.cos(angle) * 1.76;
    shell.box(dark, [sx, 0.34, sz], [0.34, 0.68, 0.62], true, [0, angle, 0]);
    shell.box(trim, [sx * 1.04, 0.08, sz * 1.04], [0.42, 0.14, 0.72], false, [0, angle, 0]);
  }
  // 8 streamlined aerodynamic longitudinal heat-ribs
  for (let rib = 0; rib < 8; rib++) {
    const angle = 1.05 + (rib / 7) * (Math.PI * 2 - 2.1);
    const x = Math.sin(angle), z = Math.cos(angle);
    shell.add(sweptLimb([
      [x * 1.74, 0.28, z * 1.56, 0.07], [x * 2.02, 2.1, z * 1.82, 0.085],
      [x * 1.76, 4.4, z * 1.58, 0.07], [x * 0.65, 5.95, z * 0.58, 0.03]
    ], 8, 16), rib % 2 === 0 ? dark : trim);
  }
  // Iconic rear pulse engine thruster bell (Predator 1987 drop-pod rear nozzle)
  shell.cylinder(dark, [0, 1.35, -1.86], [0.44, 0.58], 0.72, [Math.PI * 0.42, 0, 0], 20);
  shell.add(new THREE.TorusGeometry(0.54, 0.06, 8, 20), trim, [0, 1.24, -2.18], [1, 1, 1], [0.15, 0, 0]);
  shell.cylinder(indicator, [0, 1.27, -2.06], [0.36, 0.36], 0.06, [Math.PI * 0.42, 0, 0], 18);
  // Hinge barrels & amber cabin status strips
  for (const side of [-1, 1]) {
    shell.bone(dark, [side * 1.54, 0.18, 1.46], [side * 1.54, 4.58, 1.46], 0.075, 0.075, 12);
    shell.box(indicator, [side * 1.34, 2.6, 1.2], [0.06, 1.6, 0.06]);
  }

  const group = new THREE.Group();
  group.name = 'jungle-drop-pod';
  group.add(shell.finish());

  const doorRoot = new THREE.Group();
  doorRoot.name = 'jungle-pod-doors';
  group.add(doorRoot);

  const hinges = [-1, 1].map(side => {
    const hinge = new THREE.Group();
    hinge.position.set(side * collisionProfile.hingeX, 0.02, collisionProfile.hingeZ);
    const doorAssembly = new Assembly(`jungle-pod-door-${side < 0 ? 'left' : 'right'}`);
    const slab = new THREE.ExtrudeGeometry(buildPodDoorShape(side, collisionProfile.doorLength, 4.65), {
      depth: 0.13, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 10
    });
    slab.translate(0, 0, -0.065);
    doorAssembly.add(slab, armor);
    doorAssembly.box(trim, [-side * 0.72, 2.35, 0.08], [0.16, 3.8, 0.05]);
    doorAssembly.box(indicator, [-side * 1.28, 2.45, 0.085], [0.12, 0.55, 0.04]);
    hinge.add(doorAssembly.finish());
    doorRoot.add(hinge);
    return hinge;
  });

  const updateOpening = value => {
    const opening = clamp01(value);
    doorRoot.userData.opening = opening;
    hinges[0].rotation.y = -opening * collisionProfile.maxOpeningAngle;
    hinges[1].rotation.y = opening * collisionProfile.maxOpeningAngle;
  };
  updateOpening(0);

  group.userData.insertionVariant = {
    entry: 'jungle_pod',
    category: 'pod',
    sourceWork: 'Predator (1987)',
    reference: 'Predator (1987) opening — bullet-shaped dark orbital re-entry pod with rear pulse engine',
    fidelity1to1Verified: false
  };

  return {
    group, door: doorRoot, hinges, collisionProfile, updateOpening, setOpening: updateOpening,
    entry: 'jungle_pod', category: 'pod', cameraHeight: 2.6,
    crownLocalOffset: [0, 6.45, 0], doorSeamLocalOffset: [0, 0, 1.52],
    seatPosition: new THREE.Vector3(0, 0, 0),
    exitPosition: new THREE.Vector3(0, 0, 4.2)
  };
}

/**
 * 6. Fugitive's Ark Escape Pod — The Predator (2018)
 * Sharply faceted hexagonal-conical charcoal-titanium escape pod with 4 shock-absorbing
 * landing struts, crown retro-thruster ring, glowing amber-red Yautja glyph locks, and hollow cabin.
 */
export function createFugitiveDropPodModel() {
  const armor = createSurfaceMaterial('armor', { color: 0x262b32, finish: 'painted', repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x121519, finish: 'matte', repeat: [2, 2] });
  const trim = createSurfaceMaterial('metal', { color: 0x8e99a6, finish: 'bare', repeat: [2, 2] });
  const indicator = new THREE.MeshStandardMaterial({ color: 0xd9480f, emissive: 0xff4518, emissiveIntensity: 1.25, roughness: 0.4 });
  for (const [name, material] of Object.entries({ armor, dark, trim, indicator })) material.name = `fugitive-pod-${name}`;

  const profile = [
    [0.14, 1.88, 1.72], [0.75, 2.02, 1.82], [2.4, 1.94, 1.76],
    [4.2, 1.66, 1.52], [5.15, 1.32, 1.22]
  ];
  const crown = [[5.1, 1.34, 1.24], [5.75, 0.92, 0.86], [6.35, 0.42, 0.4], [6.62, 0.08, 0.08]];
  const collisionProfile = { shellRadiusX: 2.04, shellRadiusZ: 1.82, shellOpeningAngle: Math.PI * 0.285, hingeX: 1.54, hingeZ: 1.46, doorLength: 1.53, maxOpeningAngle: Math.PI * 0.625 };

  const shell = new Assembly('fugitive-drop-pod-hull');
  // Radial = 6 creates crisp angular hexagonal facets matching The Predator (2018) pod aesthetic
  shell.add(buildHollowPodShell(profile, { radial: 8, rows: 14, openingAngle: collisionProfile.shellOpeningAngle }), armor);
  shell.add(loftGeometry(crown, { radial: 6, rows: 10 }), armor);
  shell.box(dark, [0, -0.036, 0.65], [2.92, 0.07, 1.6], true);

  // Crown hexagonal retro-thruster braking ring with 6 glowing vents
  const ring = new THREE.TorusGeometry(1.36, 0.09, 6, 6);
  ring.rotateX(Math.PI / 2);
  shell.add(ring, trim, [0, 5.14, 0]);
  for (let v = 0; v < 6; v++) {
    const a = (v / 6) * Math.PI * 2;
    shell.cylinder(dark, [Math.sin(a) * 1.36, 5.18, Math.cos(a) * 1.36], [0.14, 0.18], 0.34, [0, 0, 0], 10);
    shell.cylinder(indicator, [Math.sin(a) * 1.36, 5.32, Math.cos(a) * 1.36], [0.09, 0.09], 0.05, [0, 0, 0], 10);
  }

  // Four angular shock-absorbing landing struts (strictly inside |x| < 2.38 for 6m co-op clearance)
  for (const angle of [Math.PI * 0.44, -Math.PI * 0.44, Math.PI * 0.78, -Math.PI * 0.78]) {
    const ux = Math.sin(angle), uz = Math.cos(angle);
    shell.bone(dark, [ux * 1.82, 2.35, uz * 1.66], [ux * 2.26, 0.08, uz * 2.06], 0.13, 0.09, 8);
    shell.bone(trim, [ux * 1.72, 1.05, uz * 1.56], [ux * 2.15, 0.35, uz * 1.96], 0.07, 0.06, 8);
    shell.box(dark, [ux * 2.24, 0.06, uz * 2.04], [0.36, 0.12, 0.44], false, [0, angle, 0]);
  }

  // Hinge barrels & bio-digital amber-red glyph frame strips
  for (const side of [-1, 1]) {
    shell.bone(trim, [side * 1.54, 0.18, 1.46], [side * 1.54, 4.62, 1.46], 0.08, 0.08, 10);
    for (let row = 0; row < 4; row++) {
      shell.box(indicator, [side * 1.62, 1.2 + row * 0.85, 1.32], [0.09, 0.38, 0.08]);
    }
  }

  const group = new THREE.Group();
  group.name = 'fugitive-drop-pod';
  group.add(shell.finish());

  const doorRoot = new THREE.Group();
  doorRoot.name = 'fugitive-pod-doors';
  group.add(doorRoot);

  const hinges = [-1, 1].map(side => {
    const hinge = new THREE.Group();
    hinge.position.set(side * collisionProfile.hingeX, 0.02, collisionProfile.hingeZ);
    const doorAssembly = new Assembly(`fugitive-pod-door-${side < 0 ? 'left' : 'right'}`);
    const slab = new THREE.ExtrudeGeometry(buildPodDoorShape(side, collisionProfile.doorLength, 4.68), {
      depth: 0.14, bevelEnabled: true, bevelSegments: 1, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 6
    });
    slab.translate(0, 0, -0.07);
    doorAssembly.add(slab, armor);
    // Angular chevron armor plates + glowing Yautja lock glyphs on blast doors
    doorAssembly.box(dark, [-side * 0.78, 2.3, 0.09], [0.95, 3.6, 0.05]);
    doorAssembly.box(trim, [-side * 0.78, 3.3, 0.12], [0.82, 0.14, 0.04], false, [0, 0, side * 0.25]);
    doorAssembly.box(trim, [-side * 0.78, 1.4, 0.12], [0.82, 0.14, 0.04], false, [0, 0, -side * 0.25]);
    doorAssembly.box(indicator, [-side * 1.32, 2.35, 0.11], [0.1, 1.35, 0.04]);
    hinge.add(doorAssembly.finish());
    doorRoot.add(hinge);
    return hinge;
  });

  const updateOpening = value => {
    const opening = clamp01(value);
    doorRoot.userData.opening = opening;
    hinges[0].rotation.y = -opening * collisionProfile.maxOpeningAngle;
    hinges[1].rotation.y = opening * collisionProfile.maxOpeningAngle;
  };
  updateOpening(0);

  group.userData.insertionVariant = {
    entry: 'fugitive_pod',
    category: 'pod',
    sourceWork: 'The Predator (2018)',
    reference: 'The Predator (2018) — angular conical titanium escape pod with glyph locks and landing struts',
    fidelity1to1Verified: false
  };

  return {
    group, door: doorRoot, hinges, collisionProfile, updateOpening, setOpening: updateOpening,
    entry: 'fugitive_pod', category: 'pod', cameraHeight: 2.7,
    crownLocalOffset: [0, 6.62, 0], doorSeamLocalOffset: [0, 0, 1.52],
    seatPosition: new THREE.Vector3(0, 0, 0),
    exitPosition: new THREE.Vector3(0, 0, 4.2)
  };
}

/**
 * Legacy Mothership Blue Beam — preserved for existing insertion-entries.test.js compatibility.
 */
export function createBeamModel() {
  const column = new THREE.MeshBasicMaterial({ color: 0x1f78ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const core = column.clone(); core.color.set(0x7cc8ff);
  const ring = column.clone(); ring.color.set(0x7fd8ff);
  for (const [name, material] of Object.entries({ column, core, ring })) material.name = `beam-${name}`;
  const group = new THREE.Group(); group.name = 'mothership-beam';
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.7, 160, 32, 1, true), column); outer.position.y = 80; outer.name = 'beam-column';
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.35, 160, 16, 1, true), core); inner.position.y = 80; inner.name = 'beam-core';
  const ground = new THREE.Mesh(new THREE.RingGeometry(1.2, 3.6, 48), ring); ground.rotation.x = -Math.PI / 2; ground.position.y = 0.04; ground.name = 'beam-ground-ring';
  group.add(outer, inner, ground);
  const setPower = power => { const p = clamp01(power); column.opacity = 0.2 * p; core.opacity = 0.5 * p; ring.opacity = 0.5 * p; ground.scale.setScalar(0.6 + p * 0.4); };
  setPower(0);
  group.userData.insertionVariant = { entry: 'beam', category: 'beam', reference: 'Alien vs. Predator (2004): the mothership’s blue beam bores the ice; carrying a hunter is an adaptation', fidelity1to1Verified: false };
  return {
    group, setPower, updateOpening() {}, entry: 'beam', category: 'beam', noCollision: true, anchored: true,
    seatPosition: new THREE.Vector3(0, 7, 0), exitPosition: new THREE.Vector3(0, 0, 1.8)
  };
}

/**
 * 5. Badlands Hunter Skiff — Predator: Badlands (2025)
 * Sleek desert-patina outrigger skiff with twin lateral repulsor nacelles,
 * forward prow scythe blades, and low aerodynamic deck profile.
 */
export function createBadlandsSkiffModel() {
  const hoverY = 9.0;
  const armor = createSurfaceMaterial('armor', { color: 0x4b3b2c, finish: 'matte', repeat: [2, 2] });
  const alloy = createSurfaceMaterial('metal', { color: 0x8c7050, finish: 'bare', repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x191614, finish: 'matte', repeat: [2, 2] });
  const thrust = new THREE.MeshStandardMaterial({ color: 0xffd79e, emissive: 0xf97316, emissiveIntensity: 2.4, roughness: 0.35 });
  const indicator = new THREE.MeshStandardMaterial({ color: 0xea580c, emissive: 0xfb923c, emissiveIntensity: 1.4, roughness: 0.38 });
  for (const [name, material] of Object.entries({ armor, alloy, dark, thrust, indicator })) material.name = `badlands-skiff-${name}`;

  const parts = new Assembly('badlands-skiff');
  parts.add(loftGeometry([
    [-4.8, 1.05, 0.42], [-2.8, 2.05, 0.85], [0.2, 2.25, 0.96], [2.9, 1.55, 0.68], [5.4, 0.55, 0.28], [6.2, 0.14, 0.1]
  ], { axis: 'z', radial: 28, rows: 24, superellipse: 2.6 }), armor);

  // Dorsal spine & open-frame forward outrigger blades
  parts.box(alloy, [0, 0.92, -0.4], [1.25, 0.28, 6.4], true);
  parts.box(indicator, [0, 1.08, 1.8], [0.46, 0.08, 2.2]);
  for (const side of [-1, 1]) {
    parts.add(sweptLimb([
      [side * 1.9, 0.05, 1.4, 0.32, 0.14], [side * 3.3, -0.1, 0.4, 0.38, 0.22],
      [side * 3.5, -0.15, -2.8, 0.44, 0.26], [side * 2.9, -0.1, -4.6, 0.28, 0.2]
    ], 8, 14), alloy);
    parts.add(sweptLimb([
      [side * 0.85, 0.02, 4.1, 0.24, 0.1], [side * 1.45, -0.08, 6.0, 0.14, 0.06], [side * 0.95, -0.12, 7.1, 0.03, 0.02]
    ], 6, 12), dark);
    parts.cylinder(dark, [side * 3.15, -0.12, -4.4], [0.58, 0.48], 1.25, [Math.PI / 2, 0, 0], 16);
    parts.cylinder(thrust, [side * 3.15, -0.12, -4.96], [0.42, 0.42], 0.07, [Math.PI / 2, 0, 0], 14);
  }
  parts.box(alloy, [0, -0.96, 0.1], [1.95, 0.12, 2.4], true);
  parts.box(indicator, [0, -0.9, 0.1], [1.5, 0.05, 1.9]);

  const group = new THREE.Group();
  group.name = 'badlands-skiff';
  const visual = parts.finish();
  visual.name = 'badlands-skiff-visual';
  visual.position.y = hoverY;
  group.add(visual);

  const plumeMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  plumeMat.name = 'badlands-skiff-plume';
  const plumes = [-1, 1].map(side => {
    const geo = new THREE.ConeGeometry(0.42, 3.6, 12, 1, true);
    geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -1.8);
    const mesh = new THREE.Mesh(geo, plumeMat);
    mesh.position.set(side * 3.15, -0.12, -5.05);
    visual.add(mesh);
    return mesh;
  });

  const doorMat = dark.clone(); doorMat.name = 'badlands-skiff-bay-door';
  const plates = [-1, 1].map(side => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 2.25), doorMat);
    const pivot = new THREE.Group(); pivot.position.set(side * 0.92, -1.04, 0.1);
    plate.position.x = -side * 0.46; pivot.add(plate); visual.add(pivot);
    return { pivot, side };
  });
  const updateOpening = value => { const o = clamp01(value); for (const { pivot, side } of plates) pivot.rotation.z = side * o * Math.PI * 0.56; };
  updateOpening(0);

  group.userData.insertionVariant = {
    entry: 'badlands_skiff', category: 'ship', sourceWork: 'Predator: Badlands (2025)',
    reference: 'Yautja_Base yautja-film-badlands25-skiff — desert-patina outrigger skiff with twin repulsor nacelles',
    fidelity1to1Verified: false
  };
  return {
    group, visual, thrust, updateOpening, setOpening: updateOpening,
    entry: 'badlands_skiff', category: 'ship', flightApproach: true, hoverHeight: hoverY, noCollision: true, cameraHeight: 6.4,
    thrusterLocalOffset: [0, hoverY - 0.12, -5.05], bayLocalOffset: [0, 0, 0.1],
    seatPosition: new THREE.Vector3(0, hoverY - 1.12 - 4.45, 0.1), exitPosition: new THREE.Vector3(0, 0, 3.6),
    setHoverState(time, boost = 0) { const p = 0.9 + Math.sin(time * 15) * 0.15 + boost * 0.75; for (const pl of plumes) pl.scale.set(1, 1, p); plumeMat.opacity = clamp01(0.32 + boost * 0.45); },
    updateDeparture(seconds) { const t = Math.max(0, seconds); visual.position.set(0, hoverY + t * t * 2.4, t * t * 4.4); visual.rotation.x = -Math.min(0.42, t * 0.24); plumeMat.opacity = Math.max(0, 0.62 - t * 0.1); }
  };
}

/**
 * 6. Aerial Hunter Spacecraft — Predator: Killer of Killers (2025)
 * Razor-swept delta-wing atmospheric interceptor with tall dorsal fin & cyan-violet burners.
 */
export function createKokAerialCraftModel() {
  const hoverY = 9.2;
  const armor = createSurfaceMaterial('armor', { color: 0x262c38, finish: 'matte', repeat: [2, 2] });
  const trim = createSurfaceMaterial('metal', { color: 0x64748b, finish: 'bare', repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x0f131b, finish: 'matte', repeat: [2, 2] });
  const thrust = new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x06b6d4, emissiveIntensity: 2.6, roughness: 0.3 });
  const indicator = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.5, roughness: 0.35 });
  for (const [name, material] of Object.entries({ armor, trim, dark, thrust, indicator })) material.name = `kok-craft-${name}`;

  const parts = new Assembly('kok-aerial-craft');
  parts.add(loftGeometry([
    [-5.8, 1.15, 0.45], [-3.2, 1.9, 0.92], [0.4, 1.65, 0.85], [3.6, 0.98, 0.52], [6.4, 0.22, 0.14]
  ], { axis: 'z', radial: 26, rows: 26, superellipse: 2.2 }), armor);

  // Tall razor dorsal fin & twin swept delta interceptor wings
  parts.box(trim, [0, 1.45, -2.4], [0.24, 1.85, 4.4], true, [-0.28, 0, 0]);
  parts.box(indicator, [0, 0.96, 1.9], [0.42, 0.12, 2.4]);
  for (const side of [-1, 1]) {
    parts.add(sweptLimb([
      [side * 1.4, 0.15, 1.8, 0.42, 0.12], [side * 3.6, 0.0, -1.2, 0.55, 0.11],
      [side * 5.6, -0.18, -4.1, 0.32, 0.08], [side * 5.2, -0.22, -5.6, 0.08, 0.04]
    ], 8, 16), armor);
    parts.box(indicator, [side * 3.4, 0.05, -1.4], [2.4, 0.06, 0.18], false, [0, side * 0.58, 0]);
    parts.cylinder(dark, [side * 1.35, 0.02, -5.5], [0.64, 0.52], 1.4, [Math.PI / 2, 0, 0], 18);
    parts.cylinder(thrust, [side * 1.35, 0.02, -6.12], [0.45, 0.45], 0.07, [Math.PI / 2, 0, 0], 14);
  }
  parts.box(trim, [0, -0.94, 0.1], [1.9, 0.12, 2.4], true);
  parts.box(indicator, [0, -0.88, 0.1], [1.44, 0.05, 1.9]);

  const group = new THREE.Group();
  group.name = 'kok-aerial-craft';
  const visual = parts.finish();
  visual.name = 'kok-aerial-craft-visual';
  visual.position.y = hoverY;
  group.add(visual);

  const plumeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  plumeMat.name = 'kok-craft-plume';
  const plumes = [-1, 1].map(side => {
    const geo = new THREE.ConeGeometry(0.46, 4.4, 14, 1, true);
    geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -2.2);
    const mesh = new THREE.Mesh(geo, plumeMat);
    mesh.position.set(side * 1.35, 0.02, -6.2);
    visual.add(mesh);
    return mesh;
  });

  const doorMat = dark.clone(); doorMat.name = 'kok-craft-bay-door';
  const plates = [-1, 1].map(side => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 2.28), doorMat);
    const pivot = new THREE.Group(); pivot.position.set(side * 0.92, -1.02, 0.1);
    plate.position.x = -side * 0.46; pivot.add(plate); visual.add(pivot);
    return { pivot, side };
  });
  const updateOpening = value => { const o = clamp01(value); for (const { pivot, side } of plates) pivot.rotation.z = side * o * Math.PI * 0.58; };
  updateOpening(0);

  group.userData.insertionVariant = {
    entry: 'kok_aerial_craft', category: 'ship', sourceWork: 'Predator: Killer of Killers (2025)',
    reference: 'Yautja_Base yautja-film-kok25-aerial-hunter-spacecraft — delta-wing atmospheric interceptor',
    fidelity1to1Verified: false
  };
  return {
    group, visual, thrust, updateOpening, setOpening: updateOpening,
    entry: 'kok_aerial_craft', category: 'ship', flightApproach: true, hoverHeight: hoverY, noCollision: true, cameraHeight: 6.5,
    thrusterLocalOffset: [0, hoverY + 0.02, -6.2], bayLocalOffset: [0, 0, 0.1],
    seatPosition: new THREE.Vector3(0, hoverY - 1.12 - 4.45, 0.1), exitPosition: new THREE.Vector3(0, 0, 3.6),
    setHoverState(time, boost = 0) { const p = 0.92 + Math.sin(time * 18) * 0.14 + boost * 0.85; for (const pl of plumes) pl.scale.set(1, 1, p); plumeMat.opacity = clamp01(0.35 + boost * 0.48); },
    updateDeparture(seconds) { const t = Math.max(0, seconds); visual.position.set(0, hoverY + t * t * 2.8, t * t * 5.1); visual.rotation.x = -Math.min(0.46, t * 0.26); plumeMat.opacity = Math.max(0, 0.7 - t * 0.12); }
  };
}

/**
 * 7. Antarctic Rite Clan Ship — Alien vs. Predator (2004)
 * Ceremonial obsidian tri-fin clan transport with etched golden Yautja glyphs.
 */
export function createAvpClanShipModel() {
  const hoverY = 9.1;
  const armor = createSurfaceMaterial('armor', { color: 0x1c2026, finish: 'matte', repeat: [2, 2] });
  const gold = createSurfaceMaterial('metal', { color: 0x9c7b42, finish: 'bare', repeat: [2, 2] });
  const dark = createSurfaceMaterial('metal', { color: 0x0e1116, finish: 'matte', repeat: [2, 2] });
  const thrust = new THREE.MeshStandardMaterial({ color: 0xffe4b5, emissive: 0xd97706, emissiveIntensity: 2.3, roughness: 0.32 });
  const indicator = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.35, roughness: 0.36 });
  for (const [name, material] of Object.entries({ armor, gold, dark, thrust, indicator })) material.name = `avp-clan-ship-${name}`;

  const parts = new Assembly('avp-clan-ship');
  parts.add(loftGeometry([
    [-5.2, 1.45, 0.75], [-2.5, 2.75, 1.25], [0.6, 2.55, 1.18], [3.2, 1.68, 0.85], [5.4, 0.45, 0.28]
  ], { axis: 'z', radial: 30, rows: 26, superellipse: 2.8 }), armor);

  // Ceremonial tri-fin clan crest (dorsal + twin angled ventral-lateral fins)
  parts.add(sweptLimb([[0, 1.1, 1.6, 0.25, 0.55], [0, 2.15, -1.5, 0.22, 0.72], [0, 1.75, -5.0, 0.1, 0.35]], 6, 14), gold);
  for (const side of [-1, 1]) {
    parts.add(sweptLimb([
      [side * 2.2, 0.1, 0.8, 0.46, 0.18], [side * 4.1, 0.45, -1.8, 0.38, 0.14], [side * 4.6, 0.75, -4.6, 0.14, 0.06]
    ], 8, 14), armor);
    parts.box(indicator, [side * 2.1, 0.85, 0.5], [0.16, 0.16, 3.2]);
  }
  const halo = new THREE.TorusGeometry(1.55, 0.09, 8, 24);
  halo.rotateX(Math.PI / 2);
  parts.add(halo, gold, [0, -1.26, 0.1]);
  parts.cylinder(dark, [0, 0.05, -5.35], [0.95, 0.78], 1.2, [Math.PI / 2, 0, 0], 20);
  parts.cylinder(thrust, [0, 0.05, -5.88], [0.68, 0.68], 0.08, [Math.PI / 2, 0, 0], 18);
  parts.box(indicator, [0, -1.18, 0.1], [1.45, 0.05, 1.95]);

  const group = new THREE.Group();
  group.name = 'avp-clan-ship';
  const visual = parts.finish();
  visual.name = 'avp-clan-ship-visual';
  visual.position.y = hoverY;
  group.add(visual);

  const plumeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.46, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  plumeMat.name = 'avp-clan-ship-plume';
  const plumeGeo = new THREE.ConeGeometry(0.68, 4.2, 16, 1, true);
  plumeGeo.rotateX(-Math.PI / 2); plumeGeo.translate(0, 0, -2.1);
  const plume = new THREE.Mesh(plumeGeo, plumeMat);
  plume.position.set(0, 0.05, -5.95);
  visual.add(plume);

  const doorMat = dark.clone(); doorMat.name = 'avp-clan-ship-bay-door';
  const plates = [-1, 1].map(side => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 2.34), doorMat);
    const pivot = new THREE.Group(); pivot.position.set(side * 0.95, -1.32, 0.1);
    plate.position.x = -side * 0.475; pivot.add(plate); visual.add(pivot);
    return { pivot, side };
  });
  const updateOpening = value => { const o = clamp01(value); for (const { pivot, side } of plates) pivot.rotation.z = side * o * Math.PI * 0.56; };
  updateOpening(0);

  group.userData.insertionVariant = {
    entry: 'avp_clan_ship', category: 'ship', sourceWork: 'Alien vs. Predator (2004)',
    reference: 'Yautja_Base yautja-film-reference-vehicle-avp-clan-ship — ceremonial obsidian tri-fin clan transport',
    fidelity1to1Verified: false
  };
  return {
    group, visual, thrust, updateOpening, setOpening: updateOpening,
    entry: 'avp_clan_ship', category: 'ship', flightApproach: true, hoverHeight: hoverY, noCollision: true, cameraHeight: 6.5,
    thrusterLocalOffset: [0, hoverY + 0.05, -5.95], bayLocalOffset: [0, 0, 0.1],
    seatPosition: new THREE.Vector3(0, hoverY - 1.42 - 4.45, 0.1), exitPosition: new THREE.Vector3(0, 0, 3.6),
    setHoverState(time, boost = 0) { const p = 0.9 + Math.sin(time * 12) * 0.12 + boost * 0.78; plume.scale.set(1, 1, p); plumeMat.opacity = clamp01(0.3 + boost * 0.46); },
    updateDeparture(seconds) { const t = Math.max(0, seconds); visual.position.set(0, hoverY + t * t * 2.2, t * t * 4.0); visual.rotation.x = -Math.min(0.4, t * 0.22); plumeMat.opacity = Math.max(0, 0.65 - t * 0.1); }
  };
}

/**
 * Unified craft factory dispatching all canonical Yautja drop pods & franchise ships.
 */
export function createInsertionCraftModel(entry, defaultPodFactory = createDropPodModel) {
  switch (entry) {
    case 'scout': return createScoutShipModel();
    case 'prey_ship': return createPreyShipModel();
    case 'lost_tribe_ship': return createLostTribeShipModel();
    case 'super_predator_ship': return createSuperPredatorShipModel();
    case 'badlands_skiff': return createBadlandsSkiffModel();
    case 'kok_aerial_craft': return createKokAerialCraftModel();
    case 'avp_clan_ship': return createAvpClanShipModel();
    case 'jungle_pod': return createJungleDropPodModel();
    case 'fugitive_pod': return createFugitiveDropPodModel();
    case 'beam': return createBeamModel();
    case 'pod':
    default:
      return defaultPodFactory();
  }
}
