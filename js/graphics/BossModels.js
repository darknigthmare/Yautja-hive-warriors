/* Bodies of the named bosses that used to be piles of spheres and cones. Hunters share the anatomy of the clan
 * guard and differ by build, hide, mask, armour, trophies and weapons; the Engineer, the Trilobite and the beasts
 * have their own sculpture. Every look is a game adaptation from descriptions: no scan, no claim of exactness.
 * A body has three levels of detail, one mesh per surface, and two stride poses where it has legs. */
import { createBattleBody } from './BattleBodies.js';
import { BOSS_BODIES } from '../data/battleBodies.js';
import * as THREE from 'three';
import { atFineness, finer, getFineness, loftGeometry, sweptLimb } from './SupportSculpt.js';
import { buildWithLevels } from './ModelDetail.js';
import { createSurfaceMaterial } from './SurfaceLibrary.js';
import { ClanAssembly, addLimbs, addNet, addShoulders, hunterTorsoGeometry, makeStrideTargets, markSkin } from './ClanHunterModel.js';
import { HUMAN_FACES, humanHeadGeometry } from './HumanHead.js';
import { createFaceMaterial } from './MarineAnatomy.js';

const BOTH = [-1, 1];
const surface = (type, color, roughness, metalness, more = {}) => createSurfaceMaterial(type, { body: true, color, roughness, metalness, ...more });
const light = (color, emissive, emissiveIntensity = 1.1) => Object.assign(new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity, roughness: .3, metalness: .1 }), { name: 'boss-light' });

/* ---------------------------------------------------------------- shared pieces */
const horn = (a, m, points, r) => a.add(sweptLimb(points.map((p, i) => { const t = i / (points.length - 1), w = r * (1 - t) ** .75; return [...p, Math.max(.003, w), Math.max(.003, w * .85)]; }), 9, 12), m);
/** Overlapping lames on the shoulder, with a rolled rim and optional spikes. */
function pauldron(a, plate, trim, side, { size = 1, spikes = 0, spike = null } = {}) {
  a.region = 0;
  for (let lame = 0; lame < 3; lame++) {
    const y = 2.80 - lame * .10, x = side * (.52 + lame * .055), w = (.255 - lame * .012) * size;
    a.add(loftGeometry([[-.235 * size, w * .5, .03, x, y - .05], [-.14 * size, w, .085 * size, x, y], [.13 * size, w, .09 * size, x, y], [.225 * size, w * .55, .035, x, y - .05]], { axis: 'z', radial: 18, rows: 10, superellipse: 2.6 }), plate);
    a.tube(trim, [[x - side * w * .95, y + .01, .15 * size], [x, y + .075 * size, .205 * size], [x + side * w * .96, y - .02, .15 * size]], .012, 10, 5);
  }
  for (let i = 0; i < spikes; i++) { const z = (i - (spikes - 1) / 2) * .15; horn(a, spike ?? trim, [[side * .58, 2.86, z], [side * .72, 3.02, z - .02], [side * .80, 3.20 + (i === 1 ? .06 : 0), z - .06]], .048 * size); }
}
function cuirass(a, plate, trim, { ribs = true } = {}) {
  const shell = loftGeometry([[1.98, .285, .205], [2.10, .335, .235], [2.28, .415, .265], [2.45, .480, .315], [2.60, .500, .295], [2.72, .435, .225], [2.83, .235, .175]], { radial: 36, rows: 24, superellipse: 2.35 }), p = shell.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i); if (z > .05) p.setZ(i, z + .035 * Math.exp(-(((x - .21) / .15) ** 2) - ((y - 2.50) / .15) ** 2) - .022 * Math.exp(-((x / .03) ** 2)) * (y > 2.1 ? 1 : 0)); }
  shell.computeVertexNormals(); a.add(shell, plate);
  a.tube(trim, [[-.40, 2.70, .20], [-.16, 2.74, .27], [0, 2.66, .31], [.16, 2.74, .27], [.40, 2.70, .20]], .016, 20, 6);
  if (ribs) for (let i = 0; i < 3; i++) a.tube(trim, [[-.25 - i * .025, 2.04 + i * .075, .17], [0, 2.015 + i * .075, .245 + i * .012], [.25 + i * .025, 2.04 + i * .075, .17]], .010, 12, 5);
}
function belt(a, m, flaps = true) {
  a.cylinder(m.leather, [0, 1.64, 0], [.32, .34], .16, [0, 0, 0], 32); a.box(m.armor, [0, 1.64, .22], [.19, .145, .07], true);
  if (!flaps) return;
  for (const side of BOTH) { a.add(loftGeometry([[1.05, .10, .022, side * .16, .20], [1.28, .13, .035, side * .18, .22], [1.54, .16, .04, side * .17, .24], [1.64, .13, .02, side * .16, .23]], { radial: 16, rows: 8, superellipse: 3 }), m.leather); a.box(m.armor, [side * .23, 1.52, .245], [.20, .22, .045], true, [0, 0, side * -.15]); }
  a.add(loftGeometry([[.98, .13, .02, 0, -.22], [1.3, .19, .03, 0, -.24], [1.62, .24, .03, 0, -.20]], { radial: 16, rows: 6, superellipse: 3 }), m.leather);
}
/** A heavy cloth from the shoulders to the calves, cut in folds. */
function cape(a, material, length = 1) {
  for (const face of BOTH) {
    const g = new THREE.PlaneGeometry(1, 1, finer(22, 8), finer(14, 5)), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = .5 - p.getY(i), fold = Math.sin(u * 13 + v * 2) * .035 * v + Math.sin(u * 29) * .010 * v; p.setXYZ(i, u * (.40 + v * .22), 2.78 - v * 2.05 * length + Math.abs(u) * .06 * (1 - v), -.27 - v * .34 + (1 - u * u) * -.07 + fold + face * .008); }
    if (face < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; } // One side looks to the back, the other to the legs.
    g.computeVertexNormals(); a.add(g, material);
  }
}
function cannon(a, m, { side = -1, barrels = 1 } = {}) {
  const x = side * .50; a.box(m.dark, [x, 2.93, -.10], [.17, .22, .22], true); a.bone(m.armor, [x, 3.05, -.28], [x, 3.05, .16], .10, .092, 20);
  if (barrels === 1) { a.bone(m.armor, [x, 3.05, .14], [x, 3.05, .40], .072, .058, 18); a.sphere(m.optic, [x, 3.05, .405], [.032, .032, .01]); }
  else { for (let i = 0; i < barrels; i++) { const t = i / barrels * Math.PI * 2, dx = Math.cos(t) * .052, dy = Math.sin(t) * .052; a.bone(m.steel, [x + dx, 3.05 + dy, .10], [x + dx, 3.05 + dy, .56], .026, .024, 9); a.sphere(m.optic, [x + dx, 3.05 + dy, .562], [.015, .015, .005]); } for (const z of [.24, .46]) a.cylinder(m.dark, [x, 3.05, z], [.088, .088], .035, [Math.PI / 2, 0, 0], 16); }
}
/** Locks as one still mass, each with its own fall and rings. */
function mane(a, m, { count = 18, length = 1, thick = .036, ring = m.bone } = {}) {
  const used = getFineness() < .3 ? Math.ceil(count / 2) : count, r = getFineness() < .3 ? thick * 1.7 : thick;
  for (let i = 0; i < used; i++) {
    const t = .10 + i / (used - 1) * (Math.PI - .20), c = Math.cos(t), s = Math.sin(t), fall = (.80 + (i % 4) * .08) * length, y = 3.30 - s * .05, out = 1 + (i % 3) * .05;
    a.add(sweptLimb([[c * .225, y + .03, -s * .20 - .03, r * .9], [c * .285 * out, y - .10, -s * .29 - .04, r * 1.1], [c * .33 * out, y - fall * .5, -s * .36 - .05, r], [c * .35 * out, y - fall * .85, -s * .35 - .03, r * .8], [c * .345, y - fall, -s * .32 - .01, r * .3]], 7, 11), m.leather);
    if (getFineness() > .3 || i === 0) for (const k of [.28, .62]) a.cylinder(ring, [c * (.30 + k * .05) * out, y - fall * k, -s * (.31 + k * .06) - .045], [r * 1.28, r * 1.28], .045, [s * -.12, 0, c * .1], 8);
  }
}
/** The face under the mask: heavy brow, small eyes, open mouth between four mandibles. */
function bareFace(a, m, { spread = 1, crest = 1 } = {}) {
  a.sphere(m.skin, [0, 2.91, -.015], [.175, .19, .16], 24); a.sphere(m.skin, [0, 3.15, -.02], [.25, .255, .24], 32);
  const dome = loftGeometry([[3.10, .185, .07, 0, .16], [3.20, .245, .115, 0, .145], [3.31, .272, .135, 0, .085], [3.31 + .11 * crest, .235, .13, 0, .01], [3.31 + .19 * crest, .12, .08, 0, -.05], [3.31 + .215 * crest, .02, .02, 0, -.07]], { radial: 30, rows: 18, superellipse: 2.2 }), p = dome.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); if (p.getZ(i) > .05) p.setZ(i, p.getZ(i) + Math.cos(x * 46) * .007 * Math.min(1, Math.max(0, (y - 3.18) * 8))); }
  dome.computeVertexNormals(); a.add(dome, m.skin);
  a.add(sweptLimb([[-.225, 3.175, .13, .03], [-.11, 3.185, .245, .04], [0, 3.155, .27, .035], [.11, 3.185, .245, .04], [.225, 3.175, .13, .03]], 9, 18), m.skin);
  a.add(loftGeometry([[2.985, .045, .03, 0, .235], [3.03, .085, .045, 0, .235], [3.10, .10, .055, 0, .225], [3.155, .05, .05, 0, .235]], { radial: 16, rows: 10 }), m.skin); // muzzle
  a.add(loftGeometry([[2.86, .055, .03, 0, .15], [2.92, .10, .055, 0, .19], [2.97, .085, .05, 0, .225], [3.00, .05, .03, 0, .245]], { radial: 18, rows: 8 }), m.flesh ?? m.dark);
  for (const side of BOTH) {
    a.sphere(m.dark, [side * .105, 3.135, .222], [.045, .026, .022]); a.sphere(m.optic, [side * .105, 3.135, .238], [.024, .017, .012]);
    a.add(sweptLimb([[side * .20, 3.10, .10, .05, .06], [side * .17, 3.02, .19, .05, .045], [side * .12, 2.96, .20, .03, .03]], 9, 8), m.skin);
    for (const [y0, y1, y2, w] of [[3.055, 3.045, 2.975, 1], [2.955, 2.885, 2.90, .92]]) { // upper and lower mandible
      const x = .215 * spread * w; a.add(sweptLimb([[side * .13, y0, .175, .036], [side * x, y1, .265, .034], [side * x * .86, y2, .345, .020]], 8, 9), m.skin);
      horn(a, m.bone, [[side * x * .88, y2 + .005, .335], [side * x * .62, y2 - .015, .395], [side * x * .36, y2 - .01, .40]], .019);
    }
    for (let i = 0; i < 2; i++) a.bone(m.bone, [side * (.022 + i * .034), 3.00, .262], [side * (.022 + i * .032), 2.955, .270], .010, .002, 5);
  }
}
/** A closed mask over the face; slit: width of a single glowing visor, or two narrow eyes. */
function mask(a, plate, m, { slit = 0, trim = m.steel, jaw = 1, cheeks = true } = {}) {
  a.sphere(m.skin, [0, 2.91, -.015], [.175, .19, .16], 24); a.sphere(m.skin, [0, 3.17, -.03], [.25, .265, .24], 32);
  const g = loftGeometry([[2.90, .055 * jaw, .035, 0, .205], [2.96, .135 * jaw, .06, 0, .245], [3.06, .215, .085, 0, .262], [3.17, .255, .11, 0, .225], [3.29, .268, .125, 0, .165], [3.40, .225, .11, 0, .08], [3.455, .05, .03, 0, .02]], { radial: 38, rows: 24, superellipse: 2.45 }), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z > .15) p.setZ(i, z + .020 * Math.exp(-((x / .035) ** 2)) - .030 * Math.exp(-(((Math.abs(x) - .11) / .06) ** 2) - ((y - 3.185) / .030) ** 2) + .012 * Math.exp(-(((y - 3.235) / .02) ** 2)) - .012 * Math.exp(-(((Math.abs(x) - .10) / .05) ** 2) - ((y - 3.03) / .05) ** 2)); }
  g.computeVertexNormals(); a.add(g, plate);
  if (slit) a.tube(m.optic, [[-slit, 3.185, .285], [-slit * .5, 3.19, .335], [0, 3.185, .352], [slit * .5, 3.19, .335], [slit, 3.185, .285]], .017, 14, 6);
  else for (const side of BOTH) { a.box(m.dark, [side * .115, 3.185, .305], [.135, .034, .03], true, [0, side * .32, side * .16]); a.box(m.optic, [side * .115, 3.185, .316], [.095, .015, .02], true, [0, side * .32, side * .16]); }
  a.tube(trim, [[0, 3.43, .15], [0, 3.32, .285], [0, 3.22, .345]], .013, 10, 5);
  if (cheeks) for (const side of BOTH) { a.tube(trim, [[side * .235, 3.12, .24], [side * .18, 3.03, .315], [side * .09, 2.945, .30]], .012, 10, 5); a.tube(m.dark, [[side * .215, 3.06, .24], [side * .235, 2.95, .14], [side * .165, 2.87, .05]], .024, 10, 6); }
  for (let v = -2; v <= 2; v++) a.box(m.dark, [v * .027, 3.01 + Math.abs(v) * .008, .336 - Math.abs(v) * .006], [.009, .055, .012]);
}
const core = (a, m, y = 2.42, r = .085) => { a.add(new THREE.TorusGeometry(r, .022, finer(7, 4), finer(22, 9)), m.steel, [0, y, .335]); a.sphere(m.optic, [0, y, .325], [r * .9, r * .9, .035]); for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; a.box(m.dark, [Math.cos(t) * r * 1.35, y + Math.sin(t) * r * 1.35, .325], [.03, .03, .03], true, [0, 0, t]); } };
const collar = (a, material) => { for (let i = 0; i < 9; i++) { const t = -1.25 + i / 8 * 2.5; horn(a, material, [[Math.sin(t) * .24, 2.82 - Math.cos(t) * .05, Math.cos(t) * .20], [Math.sin(t) * .27, 2.76 - Math.cos(t) * .07, Math.cos(t) * .27], [Math.sin(t) * .27, 2.69 - Math.cos(t) * .08, Math.cos(t) * .31]], .024); } };
const plasmaBlades = (a, material, reach = 1) => { for (const side of BOTH) { a.region = side < 0 ? 1 : 2; a.add(loftGeometry([[.24, .012, .05, side * .715, 2.02], [.24 + .35 * reach, .015, .075, side * .715, 2.02], [.24 + .75 * reach, .010, .04, side * .715, 2.03], [.24 + 1.0 * reach, .002, .003, side * .715, 2.05]], { axis: 'z', radial: 9, rows: 12, superellipse: 2.2 }), material); } a.region = 0; };

/* ---------------------------------------------------------------- hunters: hide, metals, light, build, dress */
const HUNTERS = {
  // Black gunmetal, a xenomorph jaw tied under the mask, three rotating barrels.
  berserker_super_predator: { hide: [0x5f6647, 0x262a1c, 0x454a30], armor: 0x2c302d, leather: 0x2a1413, light: [0xff2a3a, 0xef2233], limbs: { reach: 1.7 }, net: true, dress(a, m) {
    mask(a, m.armor, m, { slit: .15 }); belt(a, m); cuirass(a, m.armor, m.dark); for (const side of BOTH) pauldron(a, m.armor, m.steel, side, { spikes: 2, spike: m.bone }); cannon(a, m, { barrels: 3 });
    a.add(sweptLimb([[-.235, 3.06, .16, .022, .03], [-.20, 2.93, .30, .034, .04], [0, 2.86, .40, .038, .045], [.20, 2.93, .30, .034, .04], [.235, 3.06, .16, .022, .03]], 9, 22), m.bone);
    for (let i = 0; i < 9; i++) { const t = (i - 4) / 4; a.bone(m.bone, [t * .19, 2.90 + t * t * .05, .385 - t * t * .10], [t * .185, 2.965 + t * t * .05, .40 - t * t * .10], .013, .002, 5); }
    mane(a, m, { count: 20, length: 1.05 }); } },
  // Skin that has become armour; no mask, no cloth.
  ultimate_upgrade_predator: { hide: [0x55585a, 0x17191b, 0x33373a], armor: 0x26292d, leather: 0x141416, light: [0xffb020, 0xf59e0b], limbs: { twin: true, reach: 1.25 }, build: [1.12, 1, 1.1], dress(a, m) {
    bareFace(a, m, { spread: 1.35, crest: 1.15 }); belt(a, m, false);
    for (const side of BOTH) { pauldron(a, m.shell, m.shell, side, { size: 1.12 }); for (let i = 0; i < 4; i++) a.add(loftGeometry([[1.92 + i * .16, .05, .02, side * (.20 + i * .03), .20 + i * .018], [2.0 + i * .16, .115, .035, side * (.20 + i * .03), .215 + i * .018], [2.09 + i * .16, .06, .02, side * (.20 + i * .03), .21 + i * .018]], { radial: 12, rows: 6, superellipse: 2.8 }), m.shell); }
    for (let i = 0; i < 7; i++) horn(a, m.shell, [[0, 1.85 + i * .15, -.19 - (i > 2 ? .03 : 0)], [0, 1.93 + i * .15, -.32], [0, 2.03 + i * .15, -.41]], .045); cannon(a, m, { side: 1 }); mane(a, m, { count: 20, length: 1.1, thick: .042, ring: m.brass }); } },
  // Lean, almost bare, a carved river-bone mask and a folding shield.
  feral_predator_boss: { hide: [0x8d8467, 0x3a3524, 0x625940], armor: 0xc9bfa6, armorType: 'bone', leather: 0x32241a, light: [0xff3a30, 0xef4444], limbs: { bare: true }, build: [.94, 1, .95], dress(a, m) {
    bareFace(a, m, { spread: 1.25, crest: .8 });
    const g = loftGeometry([[3.07, .175, .04, 0, .255], [3.16, .235, .085, 0, .235], [3.28, .265, .115, 0, .165], [3.40, .225, .11, 0, .07], [3.455, .05, .03, 0, .01]], { radial: 32, rows: 16, superellipse: 2.3 }); a.add(g, m.armor);
    for (const side of BOTH) { a.sphere(m.dark, [side * .11, 3.175, .305], [.058, .038, .03]); a.sphere(m.optic, [side * .11, 3.175, .327], [.018, .014, .01]); horn(a, m.armor, [[side * .20, 3.12, .24], [side * .245, 3.02, .30], [side * .22, 2.93, .34]], .03); a.tube(m.dark, [[side * .05, 3.40, .15], [side * .07, 3.28, .285]], .007, 6, 4); }
    belt(a, m); a.tube(m.leather, [[-.42, 2.74, .16], [-.12, 2.42, .29], [.27, 1.95, .20]], .035, 14, 5); a.tube(m.leather, [[-.42, 2.74, -.14], [-.1, 2.4, -.25], [.27, 1.95, -.18]], .035, 14, 5); for (let i = 0; i < 6; i++) horn(a, m.bone, [[-.33 + i * .10, 2.62 - i * .11, .295], [-.32 + i * .10, 2.55 - i * .11, .325], [-.31 + i * .10, 2.48 - i * .11, .315]], .016);
    a.region = 1;
    for (let i = 0; i < 9; i++) { const t = -1.2 + i * .3; a.add(sweptLimb([[-.86, 1.95, .14, .02, .012], [-.90, 1.95 + Math.cos(t) * .30, .14 + Math.sin(t) * .30, .055, .012], [-.90, 1.95 + Math.cos(t) * .54, .14 + Math.sin(t) * .54, .012, .006]], 7, 7), m.armor); }
    a.region = 2; a.bone(m.dark, [.71, 1.60, -.72], [.71, 1.60, .98], .024, .024, 8); a.add(loftGeometry([[.95, .03, .03, .71, 1.60], [1.08, .015, .085, .71, 1.60], [1.38, .003, .004, .71, 1.60]], { axis: 'z', radial: 7, rows: 7, superellipse: 2 }), m.steel); a.region = 0;
    mane(a, m, { count: 16, length: .82, thick: .031 }); } },
  // Old gold over dark hide, swept horns, a purple cloak and two light glaives.
  apex_gladiator_predator: { hide: [0x6d6249, 0x2a261c, 0x4a4230], armor: 0xa87528, leather: 0x2c2018, light: [0x7fd6ff, 0x1ea7e8], cloth: 0x43206f, limbs: { bare: false }, dress(a, m) {
    mask(a, m.armor, m); cuirass(a, m.armor, m.dark); belt(a, m); for (const side of BOTH) { pauldron(a, m.armor, m.steel, side, { size: 1.08 }); horn(a, m.armor, [[side * .17, 3.38, .08], [side * .34, 3.55, .02], [side * .36, 3.78, .10], [side * .27, 3.95, .20]], .062); }
    cape(a, m.cloth); plasmaBlades(a, m.optic, .95); mane(a, m, { count: 18, ring: m.armor }); } },
  // Iron and bronze, a crown of tusks, a torn red war cloak.
  grendel_king_boss: { hide: [0x6e5640, 0x2b2017, 0x4b3a29], armor: 0x3a3c42, leather: 0x2b1f18, light: [0xffb629, 0xe0860c], cloth: 0x651b1b, limbs: { twin: true, reach: 1.15 }, build: [1.1, 1, 1.08], dress(a, m) {
    mask(a, m.armor, m, { trim: m.brass }); cuirass(a, m.brass, m.dark); belt(a, m); cape(a, m.cloth, .92);
    a.add(new THREE.TorusGeometry(.255, .035, finer(8, 4), finer(28, 10)), m.brass, [0, 3.36, .01], [1, 1, .95], [Math.PI / 2 - .18, 0, 0]);
    for (let i = 0; i < 7; i++) { const t = (i - 3) * .5, tall = .46 - Math.abs(i - 3) * .07; horn(a, m.bone, [[Math.sin(t) * .25, 3.38, Math.cos(t) * .23], [Math.sin(t) * .31, 3.38 + tall * .55, Math.cos(t) * .27], [Math.sin(t) * .27, 3.38 + tall, Math.cos(t) * .20]], .042); }
    for (const side of BOTH) pauldron(a, m.brass, m.steel, side, { size: 1.14, spikes: 3, spike: m.bone }); collar(a, m.bone); mane(a, m, { ring: m.brass }); } },
  // Broken mask: half a plate, half the face behind it.
  mad_predator_boss: { hide: [0x8a6552, 0x33201b, 0x624334], armor: 0x4b2a2c, leather: 0x1f1212, light: [0xff4444, 0xf01c1c], limbs: { twin: true, reach: 1.45 }, net: true, dress(a, m) {
    bareFace(a, m, { spread: 1.3 }); belt(a, m); const half = loftGeometry([[2.98, .05, .03, -.10, .285], [3.06, .095, .05, -.125, .275], [3.17, .125, .075, -.135, .24], [3.29, .135, .09, -.135, .165], [3.40, .10, .08, -.115, .07], [3.44, .02, .02, -.09, .03]], { radial: 22, rows: 14, superellipse: 2.4 }); a.add(half, m.armor);
    a.box(m.dark, [-.115, 3.18, .318], [.125, .034, .03], true, [0, -.3, -.14]); a.box(m.optic, [-.115, 3.18, .33], [.09, .014, .02], true, [0, -.3, -.14]); a.tube(m.dark, [[-.02, 3.40, .14], [-.055, 3.31, .245], [-.025, 3.22, .315], [-.06, 3.10, .33]], .007, 14, 4);
    for (const side of BOTH) { pauldron(a, m.bone, m.dark, side); } collar(a, m.bone); a.tube(m.leather, [[.42, 2.72, .18], [0, 2.40, .30], [-.30, 1.92, .20]], .05, 16, 6); a.tube(m.leather, [[.42, 2.72, -.14], [0, 2.40, -.25], [-.30, 1.92, -.18]], .05, 16, 6); mane(a, m, { count: 20, length: 1.15 }); } },
  // Blue steel bolted on, a reactor where the breastbone was.
  stone_heart_boss: { hide: [0x757e6e, 0x2d332c, 0x515a4d], armor: 0x3d4b5e, leather: 0x1b1f25, light: [0x7df0ff, 0x18c8e6], limbs: { twin: true, reach: 1.1 }, build: [1.16, 1, 1.12], dress(a, m) {
    mask(a, m.armor, m, { slit: .17, jaw: 1.3 }); cuirass(a, m.armor, m.steel); core(a, m, 2.42, .10); belt(a, m); for (const side of BOTH) { pauldron(a, m.armor, m.steel, side, { size: 1.18 }); a.tube(m.dark, [[side * .11, 2.40, .325], [side * .25, 2.22, .28], [side * .32, 2.05, .12], [side * .24, 2.1, -.2]], .028, 18, 7); a.tube(m.dark, [[side * .13, 3.0, -.20], [side * .30, 2.90, -.30], [side * .38, 2.55, -.30], [side * .22, 2.3, -.28]], .035, 18, 7); a.cylinder(m.steel, [side * .20, 2.62, -.31], [.075, .085], .34, [.12, 0, 0], 16); }
    plasmaBlades(a, m.heat, .8); cannon(a, m, {}); mane(a, m, { count: 14, length: .85, ring: m.steel }); } },
  // Violet black plate edged with gold, a radiating crown.
  predator_king_boss: { hide: [0x6a5a58, 0x241c22, 0x453840], armor: 0x35294a, leather: 0x1a1420, light: [0xd6a4ff, 0xa855f7], limbs: {}, build: [1.08, 1, 1.06], dress(a, m) {
    mask(a, m.armor, m, { trim: m.gold }); cuirass(a, m.armor, m.gold); core(a, m, 2.44, .07); belt(a, m); for (const side of BOTH) pauldron(a, m.gold, m.armor, side, { size: 1.16, spikes: 2, spike: m.gold });
    for (let i = 0; i < 5; i++) { const t = (i - 2) * .42, tall = .60 - Math.abs(i - 2) * .11; a.add(sweptLimb([[Math.sin(t) * .20, 3.33, .10 - Math.abs(t) * .06, .05, .018], [Math.sin(t) * .32, 3.33 + tall * .5, .03, .065, .015], [Math.sin(t) * .42, 3.33 + tall, -.06, .006, .004]], 9, 9), m.gold); }
    plasmaBlades(a, m.optic, .9); mane(a, m, { count: 20, ring: m.gold }); } },
  // Bone over obsidian: skulls of the hunt worn on the chest.
  super_last_hunt_boss: { hide: [0x59504f, 0x1e191b, 0x3a3234], armor: 0x2a2430, leather: 0x181214, light: [0xff5570, 0xe11d48], limbs: { twin: true, reach: 1.3 }, dress(a, m) {
    mask(a, m.armor, m, { slit: .14 }); cuirass(a, m.armor, m.bone); belt(a, m); for (const side of BOTH) { pauldron(a, m.bone, m.dark, side, { size: 1.08 }); horn(a, m.bone, [[side * .20, 3.36, .06], [side * .36, 3.46, .0], [side * .46, 3.66, .04], [side * .42, 3.88, .16]], .055); }
    for (let i = 0; i < 3; i++) { const x = (i - 1) * .17, y = 2.33 - (i === 1 ? .10 : 0); a.sphere(m.bone, [x, y, .315], [.066, .075, .05]); for (const side of BOTH) a.sphere(m.dark, [x + side * .024, y - .004, .358], [.017, .02, .012]); a.box(m.bone, [x, y - .07, .325], [.066, .035, .045], true); }
    a.tube(m.leather, [[-.38, 2.66, .22], [-.17, 2.42, .33], [0, 2.36, .345], [.17, 2.42, .33], [.38, 2.66, .22]], .018, 18, 5); cannon(a, m, {}); mane(a, m, { count: 18, length: 1.05 }); } },
  // A man rebuilt with hunter blood: human face, powered frame.
  hunter_borgia_boss: { hide: [0x8d8a86, 0x4c4a55, 0x6c6a70], armor: 0x2b3850, leather: 0x1a1f2a, light: [0x79d7ff, 0x0ea5e9], limbs: { twin: true, reach: 1.1, net: false }, build: [1.04, 1, 1.02], face: { ...HUMAN_FACES[2], tone: 0xa79a92, hair: 0x3a3634, eye: 0x4fc3ff, stubble: .4 }, dress(a, m) {
    a.add(loftGeometry([[2.82, .135, .12], [2.96, .125, .115], [3.12, .115, .115, 0, -.02]], { radial: 20, rows: 8 }), m.skin); a.add(humanHeadGeometry(this.face), m.face, [0, 3.24, .02], [1.12, 1.12, 1.12]);
    cuirass(a, m.armor, m.trim); core(a, m, 2.42, .085); belt(a, m); for (const side of BOTH) { pauldron(a, m.trim, m.steel, side, { size: 1.05 }); horn(a, m.steel, [[side * .165, 3.22, -.02], [side * .19, 3.33, .03], [side * .16, 3.42, .10]], .028); a.tube(m.dark, [[side * .15, 3.10, -.08], [side * .24, 2.95, -.16], [side * .30, 2.75, -.22]], .026, 12, 6); }
    a.add(loftGeometry([[2.76, .30, .20, 0, -.02], [2.92, .21, .165, 0, -.03], [2.98, .19, .15, 0, -.03]], { radial: 26, rows: 6 }), m.armor); plasmaBlades(a, m.optic, .85); } },
  // Gaunt and pale: a thing that hunts by the river without any tool.
  river_ghost_stalker: { hide: [0xb4b9ba, 0x59646b, 0x8b969b], armor: 0x8f9a9e, armorType: 'bone', leather: 0x4a5257, light: [0xe6f4ff, 0x7cc4ee], limbs: { bare: true }, build: [.80, 1.06, .80], dress(a, m) {
    bareFace(a, m, { spread: .8, crest: .6 });
    for (const side of BOTH) { horn(a, m.bone, [[side * .16, 3.38, .02], [side * .34, 3.56, -.10], [side * .40, 3.86, -.06], [side * .30, 4.10, .08]], .045); horn(a, m.bone, [[side * .37, 3.66, -.09], [side * .52, 3.80, -.02], [side * .56, 3.98, .06]], .026); horn(a, m.bone, [[side * .39, 3.88, -.05], [side * .50, 4.02, .04], [side * .49, 4.16, .10]], .02);
      a.region = side < 0 ? 1 : 2; for (let i = 0; i < 4; i++) horn(a, m.bone, [[side * (.66 + i * .043), 1.42, .28], [side * (.66 + i * .045), 1.25, .36], [side * (.65 + i * .044), 1.06, .38]], .019); horn(a, m.bone, [[side * .70, 2.12, -.08], [side * .74, 2.26, -.22], [side * .72, 2.46, -.30]], .035); a.region = 0;
      for (let i = 0; i < 6; i++) a.tube(m.skin, [[side * .02, 2.52 - i * .085, .235 - i * .008], [side * .20, 2.49 - i * .085, .225 - i * .012], [side * .33 - side * i * .012, 2.55 - i * .085, .05], [side * .20, 2.60 - i * .085, -.17]], .015, 14, 5); }
    for (let i = 0; i < 9; i++) horn(a, m.bone, [[0, 1.80 + i * .125, -.18 - Math.sin(i / 8 * Math.PI) * .05], [0, 1.86 + i * .125, -.30], [0, 1.95 + i * .125, -.36]], .026); } }
};

function hunterMaterials(look) {
  const [color, emissive] = look.light, m = {
    skin: surface('skin', 0xffffff, .62, 0, { vertexColors: true }), armor: look.armorType === 'bone' ? surface('bone', look.armor, .6, .02) : surface('armor', look.armor, .42, .72),
    dark: surface('metal', 0x1c2124, .52, .6), leather: surface('leather', look.leather, .85, .02), steel: surface('metal', 0xa7afae, .32, .8), bone: surface('bone', 0xbcae8c, .55, .04), optic: light(color, emissive) };
  const more = { shell: () => surface('chitin', look.armor, .42, .05), brass: () => surface('armor', 0x9a6428, .42, .75), gold: () => surface('armor', 0xb98a2c, .36, .8), trim: () => surface('armor', 0x51407f, .42, .6), cloth: () => surface('fabric', look.cloth, .9, 0), heat: () => light(0xff7a6a, 0xef3a2a), face: () => createFaceMaterial(), flesh: () => surface('skin', 0x8b3f3a, .4, 0) };
  // A surface only exists once a piece asks for it: no empty draw.
  return new Proxy(m, { get(target, key) { if (!(key in target) && Object.hasOwn(more, key)) target[key] = more[key](); return target[key]; } });
}
function hunterBody(look) {
  const m = hunterMaterials(look), [wide = 1, tall = 1, deep = 1] = look.build ?? [];
  return buildWithLevels(() => {
    const a = new ClanAssembly('boss-hunter'); a.add(hunterTorsoGeometry(), m.skin); addShoulders(a, m); addLimbs(a, m, look.limbs);
    if (look.net && getFineness() > .3) { const reference = atFineness(1, hunterTorsoGeometry); addNet(a, m.leather, reference); reference.dispose(); }
    look.dress(a, m); const root = a.finish(), [pale, dark, ochre] = look.hide;
    root.children.forEach(mesh => { markSkin(mesh, { pale, dark, ochre }); if (wide !== 1 || tall !== 1) stretch(mesh.geometry, wide, tall, deep); makeStrideTargets(mesh); });
    return root;
  });
}
/** A broader or leaner build. The head keeps its proportions, so a heavy body reads as heavy. */
function stretch(geometry, wide, tall, deep) {
  const p = geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), head = THREE.MathUtils.smoothstep(y, 2.72, 2.95); p.setXYZ(i, p.getX(i) * THREE.MathUtils.lerp(wide, 1, head), y * tall, p.getZ(i) * THREE.MathUtils.lerp(deep, 1, head)); }
  geometry.computeVertexNormals();
}

/* ---------------------------------------------------------------- the Engineer */
function ribbed(geometry, depth, pitch) { const p = geometry.attributes.position, n = geometry.attributes.normal; for (let i = 0; i < p.count; i++) { const f = depth * (.5 + .5 * Math.sin(p.getY(i) * pitch)) ** 3; p.setXYZ(i, p.getX(i) + n.getX(i) * f, p.getY(i) + n.getY(i) * f, p.getZ(i) + n.getZ(i) * f); } geometry.computeVertexNormals(); return geometry; }
function engineerBody() {
  const face = { ...HUMAN_FACES[0], tone: 0xc9cdcd, lip: 0xb4b2b0, hair: 0xc9cdcd, eye: 0x111417, jaw: 1.12, cheek: 1.2, nose: 1.05, brow: 1.45, lips: .9, wide: 1.02, stubble: 0, age: .3 };
  const suit = surface('chitin', 0x4b545b, .5, .12), rib = surface('chitin', 0x2b3136, .42, .15), hose = surface('leather', 0x23282c, .6, .1), skin = surface('humanSkin', face.tone, .5, 0), head = createFaceMaterial();
  return buildWithLevels(() => {
    const a = new ClanAssembly('engineer');
    a.add(ribbed(hunterTorsoGeometry(), .010, 62), suit);
    a.add(loftGeometry([[2.70, .175, .15], [2.90, .145, .135], [3.12, .125, .125, 0, -.02]], { radial: 24, rows: 10 }), skin);
    a.add(humanHeadGeometry(face, { hair: 'none', brows: false }), head, [0, 3.27, .02], [1.18, 1.18, 1.18]);
    a.add(loftGeometry([[2.70, .33, .215, 0, -.02], [2.80, .25, .19, 0, -.02], [2.90, .205, .175, 0, -.02], [2.93, .19, .165, 0, -.02]], { radial: 30, rows: 8 }), rib);
    for (const side of BOTH) {
      a.region = 0; // Ribs of the suit run from the spine to the breastbone, pipes from the collar to the flank.
      for (let i = 0; i < 7; i++) { const y = 2.62 - i * .105, w = .47 - Math.abs(i - 1.5) * .032, d = .285 - Math.max(0, i - 1) * .018; a.tube(rib, [[side * .035, y - .03, d + .015], [side * w * .62, y, d * .86], [side * w, y + .05, .02], [side * w * .7, y + .08, -d * .72], [side * .06, y + .06, -d * .86]], .021 - i * .001, 18, 6); }
      a.tube(hose, [[side * .10, 2.86, .19], [side * .17, 2.68, .315], [side * .13, 2.36, .30], [side * .24, 2.02, .22], [side * .27, 1.78, .05]], .032, 24, 8);
      for (let lame = 0; lame < 4; lame++) a.add(loftGeometry([[-.20, .10, .03, side * (.50 + lame * .045), 2.78 - lame * .085], [-.11, .20 - lame * .012, .07, side * (.50 + lame * .045), 2.81 - lame * .085], [.11, .20 - lame * .012, .07, side * (.50 + lame * .045), 2.81 - lame * .085], [.20, .10, .03, side * (.50 + lame * .045), 2.78 - lame * .085]], { axis: 'z', radial: 16, rows: 8 }), lame % 2 ? rib : suit);
      a.region = side < 0 ? 1 : 2;
      const hold = side > 0, wrist = hold ? [.70, 1.98, .52] : [-.70, 1.72, .16], elbow = hold ? [.70, 2.12, .06] : [-.68, 2.14, .03];
      a.add(ribbed(sweptLimb([[side * .27, 2.70, -.015, .09, .11], [side * .42, 2.70, -.012, .16, .16], [side * .55, 2.61, 0, .175, .17], [side * .635, 2.42, .01, .15, .145], [...elbow, .115, .115], [elbow[0], (elbow[1] + wrist[1]) / 2 + .02, (elbow[2] + wrist[2]) / 2, .13, .12], [...wrist, .085, .08]], 24, 34), .010, 70), suit);
      const fist = hold ? [.72, 1.96, .66] : [-.71, 1.60, .19]; a.add(loftGeometry([[-.10, .05, .04], [-.04, .085, .06], [.05, .085, .06], [.10, .05, .04]], { radial: 14, rows: 7, superellipse: 2.5 }), hose, fist);
      for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .045; a.add(hold ? sweptLimb([[fist[0] + .06, fist[1] + o, fist[2], .024], [fist[0] + .03, fist[1] + o, fist[2] + .10, .023], [fist[0] - .06, fist[1] + o, fist[2] + .08, .018]], 7, 7) : sweptLimb([[fist[0] + .02, fist[1] - .06, fist[2] + o, .025], [fist[0] + .03, fist[1] - .17, fist[2] + o + .02, .021], [fist[0] + .08, fist[1] - .24, fist[2] + o + .03, .014]], 7, 7), hose); }
      a.region = side < 0 ? 3 : 4;
      a.add(ribbed(sweptLimb([[side * .18, 1.60, 0, .15, .15], [side * .25, 1.40, .015, .215, .215], [side * .265, 1.10, .035, .165, .165], [side * .265, .95, .05, .13, .135], [side * .265, .70, -.01, .155, .14], [side * .26, .32, -.02, .10, .10], [side * .26, .16, 0, .095, .10]], 26, 38), .009, 58), suit);
      a.add(loftGeometry([[.80, .07, .02, side * .265, .165], [.93, .13, .045, side * .265, .175], [1.06, .11, .035, side * .265, .185], [1.14, .05, .015, side * .265, .185]], { radial: 16, rows: 9, superellipse: 2.6 }), rib);
      for (let i = 0; i < 4; i++) a.tube(rib, [[side * .265 - .10, .74 - i * .13, .10], [side * .265, .71 - i * .13, .155 - i * .012], [side * .265 + .10, .74 - i * .13, .10]], .018, 9, 5);
      a.add(loftGeometry([[-.19, .07, .06, 0, .07], [-.08, .115, .10, 0, .09], [.16, .125, .075, 0, .075], [.32, .07, .04, 0, .045]], { axis: 'z', radial: 18, rows: 10, superellipse: 2.4 }), rib, [side * .26, 0, 0]);
    }
    a.region = 0; for (let i = 0; i < 10; i++) a.add(new THREE.TorusGeometry(.055, .028, finer(7, 4), finer(12, 6)), rib, [0, 1.75 + i * .115, -.215 - Math.sin(i / 9 * Math.PI) * .045], [1.2, .8, 1], [.25, 0, 0]);
    a.cylinder(rib, [0, 1.62, 0], [.325, .335], .13, [0, 0, 0], 28); a.box(suit, [0, 1.62, .225], [.17, .13, .06], true);
    const root = a.finish(); root.children.forEach(mesh => makeStrideTargets(mesh)); return root;
  });
}
function dressEngineer(root, hand = [.72, 1.98, .70]) {
  const metal = surface('metal', 0x59656f, .34, .85), staff = new THREE.Group(), parts = new ClanAssembly('engineer-staff');
  parts.cylinder(metal, [0, 0, 0], [.030, .026], 2.75, [0, 0, 0], 14); for (const y of [-1.1, -.35, .12, .8]) parts.cylinder(metal, [0, y, 0], [.042, .042], .07, [0, 0, 0], 14);
  parts.add(new THREE.TorusGeometry(.19, .02, 8, 32), metal, [0, 1.42, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); parts.add(new THREE.TorusGeometry(.14, .017, 8, 28), metal, [0, 1.42, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
  for (let i = 0; i < 3; i++) { const t = i / 3 * Math.PI * 2; parts.tube(metal, [[0, 1.10, 0], [Math.cos(t) * .10, 1.24, Math.sin(t) * .10], [Math.cos(t) * .19, 1.42, Math.sin(t) * .19]], .014, 10, 6); }
  const shaft = parts.finish().children[0]; shaft.name = 'engineer-staff'; shaft.geometry.deleteAttribute('color'); shaft.geometry.deleteAttribute('clanRegion'); shaft.material = new THREE.MeshStandardMaterial({ color: 0x59656f, roughness: .34, metalness: .85 }); metal.dispose();
  const orb = new THREE.Mesh(new THREE.SphereGeometry(.095, 20, 14), light(0x5cc8ff, 0x0f8fd8, 1.4)); orb.position.y = 1.42; orb.name = 'engineer-staff-orb';
  staff.add(shaft, orb); staff.position.set(...hand); root.add(staff);
  const shield = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: .4 })); shield.position.y = 1.8; shield.visible = false; shield.name = 'engineer-phase-shield'; root.add(shield);
  Object.assign(root.userData, { staffGroup: staff, staffOrb: orb, phaseShield: shield });
}

/* ---------------------------------------------------------------- the Trilobite */
function trilobiteBody() {
  const flesh = surface('skin', 0xc9bfae, .42, 0), sucker = surface('skin', 0xa9605a, .4, 0), beak = surface('chitin', 0x1d1a19, .35, .1), arms = 7;
  // Four gaits shared by seven arms, so that neighbours never move together.
  const joints = [[0, 0, 0], [0, 2.1, 0], [0, 2.1, 0], [0, 2.1, 0], [0, 2.1, 0]], swing = [0, .07, -.07, .05, -.05];
  return buildWithLevels(() => {
    const a = new ClanAssembly('trilobite');
    const mantle = loftGeometry([[-1.75, .05, .04, 0, 2.42], [-1.45, .62, .34, 0, 2.52], [-.75, 1.18, .62, 0, 2.60], [.05, 1.32, .70, 0, 2.52], [.75, 1.08, .58, 0, 2.38], [1.25, .62, .38, 0, 2.22], [1.50, .10, .08, 0, 2.12]], { axis: 'z', radial: 54, rows: 48 }), p = mantle.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = Math.max(0, y - 2.45), fold = (.5 + .5 * Math.sin(z * 9 + Math.abs(x) * 2.6)) ** 4; p.setY(i, y - fold * .075 * Math.min(1, up * 3) + .05 * Math.exp(-((x / .16) ** 2)) * Math.min(1, up * 4)); p.setX(i, x * (1 + .025 * Math.sin(z * 9 + 1))); }
    mantle.computeVertexNormals(); a.add(mantle, flesh);
    for (const side of BOTH) for (let i = 0; i < 4; i++) a.tube(flesh, [[side * .14, 3.235 - Math.abs(i - 1) * .035, .35 - i * .42], [side * (.70 - i * .03), 3.10 - Math.abs(i - 1) * .04, .20 - i * .42], [side * (1.20 - i * .06), 2.74, .02 - i * .38]], .04, 16, 6);
    // The mouth hangs under the front: a ring of muscle around four hooks.
    a.add(new THREE.TorusGeometry(.36, .13, finer(12, 5), finer(30, 10)), sucker, [0, 1.86, .30], [1, 1, .75], [Math.PI / 2, 0, 0]); a.add(new THREE.TorusGeometry(.23, .08, finer(9, 4), finer(24, 9)), sucker, [0, 1.76, .30], [1, 1, .8], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) { const t = i / 4 * Math.PI * 2 + .4; a.add(sweptLimb([[Math.cos(t) * .25, 1.86, .30 + Math.sin(t) * .25, .055], [Math.cos(t) * .22, 1.66, .30 + Math.sin(t) * .22, .045], [Math.cos(t) * .06, 1.52, .30 + Math.sin(t) * .06, .004]], 9, 9), beak); }
    for (let arm = 0; arm < arms; arm++) {
      a.region = 1 + arm % 4; const t = arm / arms * Math.PI * 2 + .22, c = Math.cos(t), s = Math.sin(t), lean = .22 * Math.sin(arm * 2.4), at = (r, y, turn = 0) => { const k = t + turn; return [Math.cos(k) * r, y, Math.sin(k) * r * 1.08]; }, stations = [[.70, 2.36, 0, .33], [1.28, 2.42, .02, .29], [1.80, 1.98, lean * .4, .235], [2.02, 1.18, lean * .8, .185], [2.12, .42, lean, .135], [2.42, .12, lean * 1.25, .085], [2.86, .16, lean * 1.6, .045], [3.08, .34, lean * 2.0, .008]];
      const limb = sweptLimb(stations.map(([r, y, turn, w]) => [...at(r, y, turn), w, w * .9]), 16, 44), q = limb.attributes.position, n = limb.attributes.normal;
      for (let i = 0; i < q.count; i++) { const f = .012 * Math.sin(i / 17 * 3.1); q.setXYZ(i, q.getX(i) + n.getX(i) * f, q.getY(i) + n.getY(i) * f, q.getZ(i) + n.getZ(i) * f); } limb.computeVertexNormals(); a.add(limb, flesh);
      const path = new THREE.CatmullRomCurve3(stations.map(([r, y, turn]) => new THREE.Vector3(...at(r, y, turn))), false, 'catmullrom', .25), inward = new THREE.Vector3(-c, -.25, -s).normalize();
      for (let i = 0; i < 13; i++) for (const side of BOTH) { const k = .12 + i * .062, w = THREE.MathUtils.lerp(.27, .05, k), o = path.getPoint(k), tangent = path.getTangent(k), under = inward.clone().addScaledVector(tangent, -inward.dot(tangent)).normalize(), wide = new THREE.Vector3().crossVectors(tangent, under), spot = o.addScaledVector(under, w * .82).addScaledVector(wide, side * w * .40), look = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), under); a.add(new THREE.TorusGeometry(w * .27, w * .11, finer(5, 3), finer(10, 5)), sucker, spot.toArray(), [1, 1, 1], new THREE.Euler().setFromQuaternion(look).toArray().slice(0, 3)); }
    }
    const root = a.finish(); root.children.forEach(mesh => makeStrideTargets(mesh, joints, swing)); return root;
  });
}

/* ---------------------------------------------------------------- beasts: heavy walkers on their knuckles */
const BEASTS = {
  // Invented anatomy around the few known traits: long arms, tusks, plated mane, small lights for eyes.
  kalisk_apex_boss: { hide: 0x5d3444, plate: 0x33202b, bone: 0xc9b9a6, light: [0xff6a80, 0xe11d48], girth: 1, eyes: 2, frill: 9, horns: false, spines: 8, tusk: 1.25 },
  vydrach_boss: { hide: 0x6b452c, plate: 0x3a281c, bone: 0xb9a583, light: [0xffa040, 0xea580c], girth: 1.18, eyes: 1, frill: 0, horns: true, spines: 5, tusk: .8 }
};
function beastBody(look) {
  const hide = surface('skin', look.hide, .62, 0), plate = surface('chitin', look.plate, .5, .04), bone = surface('bone', look.bone, .5, .02), dark = surface('leather', 0x1d1215, .6, 0), glow = light(...look.light), g = look.girth;
  const joints = [[0, 0, 0], [-.62, 2.2, .35], [.62, 2.2, .35], [-.40, 1.45, -.72], [.40, 1.45, -.72]], swing = [0, .15, -.15, -.2, .2];
  return buildWithLevels(() => {
    const a = new ClanAssembly('boss-beast'), bulk = loftGeometry([[-1.18, .05, .05, 0, 1.42], [-1.00, .30 * g, .30 * g, 0, 1.44], [-.62, .45 * g, .45 * g, 0, 1.56], [-.12, .60 * g, .56 * g, 0, 1.84], [.34, .68 * g, .58 * g, 0, 2.08], [.70, .46 * g, .42 * g, 0, 2.24], [.94, .24, .24, 0, 2.30]], { axis: 'z', radial: 44, rows: 40 }), p = bulk.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), flank = Math.min(1, Math.abs(x) * 2.2); p.setX(i, x * (1 + .035 * flank * Math.sin(z * 17 + y * 3) * (z < .3 ? 1 : .3))); p.setY(i, y + .03 * Math.exp(-((x / .1) ** 2)) * Math.sin(z * 15)); }
    bulk.computeVertexNormals(); a.add(bulk, hide);
    // Head: a wedge of bone and muscle with an open jaw.
    a.add(loftGeometry([[.70, .22, .20, 0, 2.34], [.95, .35, .28, 0, 2.40], [1.22, .33, .235, 0, 2.38], [1.52, .235, .155, 0, 2.30], [1.76, .17, .11, 0, 2.25], [1.86, .03, .03, 0, 2.24]], { axis: 'z', radial: 32, rows: 26 }), hide);
    a.add(loftGeometry([[.82, .20, .10, 0, 2.14], [1.12, .25, .085, 0, 2.05], [1.45, .185, .065, 0, 1.97], [1.70, .11, .05, 0, 1.95], [1.77, .02, .02, 0, 1.96]], { axis: 'z', radial: 24, rows: 16 }), hide); a.add(loftGeometry([[.90, .17, .07, 0, 2.17], [1.30, .17, .07, 0, 2.12], [1.62, .10, .04, 0, 2.08]], { axis: 'z', radial: 14, rows: 8 }), dark);
    a.add(loftGeometry([[1.02, .10, .03, 0, 2.60], [1.15, .22, .05, 0, 2.575], [1.42, .17, .045, 0, 2.47], [1.72, .09, .03, 0, 2.355]], { axis: 'z', radial: 18, rows: 10, superellipse: 2.6 }), plate);
    for (const side of BOTH) {
      a.region = 0; for (let i = 0; i < look.eyes; i++) { const x = side * (.235 - i * .075), z = 1.30 + i * .17, y = 2.44 - i * .045; a.sphere(dark, [x, y, z], [.05, .04, .055]); a.sphere(glow, [x + side * .012, y + .006, z + .022], [.026, .022, .03]); }
      for (let i = 0; i < 7; i++) { const z = 1.12 + i * .095, w = .27 - i * .022; a.bone(bone, [side * w, 2.21 - i * .008, z], [side * (w - .01), 2.11 - i * .008, z + .02], .021, .002, 6); a.bone(bone, [side * (w - .035), 2.02 - i * .008, z - .02], [side * (w - .035), 2.12 - i * .006, z], .018, .002, 6); }
      horn(a, bone, [[side * .20, 2.02, 1.42], [side * .40, 1.96, 1.62 * look.tusk ** .3], [side * .42, 2.12, 1.62 + .30 * look.tusk], [side * .30, 2.30, 1.66 + .42 * look.tusk]], .062 * look.tusk ** .5);
      if (look.horns) { horn(a, bone, [[side * .24, 2.58, 1.02], [side * .56, 2.82, .90], [side * .74, 3.06, 1.16], [side * .62, 3.12, 1.56], [side * .50, 3.02, 1.76]], .115); horn(a, bone, [[side * .30, 2.46, .98], [side * .52, 2.50, .92], [side * .64, 2.44, 1.10]], .05); }
      a.region = side < 0 ? 1 : 2; const w = g ** .5;
      a.add(sweptLimb([[side * .36, 2.24, .28, .22, .24], [side * .66 * w, 2.18, .34, .30 * w, .30 * w], [side * .90 * w, 1.80, .30, .25 * w, .24 * w], [side * 1.00 * w, 1.36, .22, .165, .16], [side * 1.02 * w, 1.06, .32, .20, .185], [side * .97 * w, .56, .55, .13, .13], [side * .95 * w, .26, .64, .125, .13]], 24, 36), hide);
      a.add(loftGeometry([[-.02, .14, .09, 0, .12], [.10, .19, .12, 0, .13], [.28, .17, .085, 0, .10], [.36, .10, .05, 0, .08]], { axis: 'z', radial: 16, rows: 8, superellipse: 2.4 }), hide, [side * .95 * w, 0, .56]);
      for (let i = 0; i < 4; i++) { const x = side * .95 * w + (i - 1.5) * .088; a.add(sweptLimb([[x, .12, .82, .046], [x, .10, .98, .040], [x, .055, 1.06, .030]], 7, 6), hide); horn(a, bone, [[x, .075, 1.04], [x, .06, 1.16], [x, .012, 1.27]], .029); }
      for (let i = 0; i < 3; i++) a.add(loftGeometry([[-.17, .06, .03, 0, 0], [-.04, .17, .05, 0, .01], [.13, .14, .045, 0, 0], [.21, .04, .02, 0, -.01]], { axis: 'z', radial: 14, rows: 7, superellipse: 2.4 }), plate, [side * (.70 + i * .165) * w, 2.50 - i * .175, .32], [1.1, 1, 1.45], [0, 0, side * (-.45 - i * .32)]);
      a.region = side < 0 ? 3 : 4;
      a.add(sweptLimb([[side * .24, 1.56, -.70, .20, .24], [side * .46 * w, 1.40, -.62, .27, .30], [side * .60 * w, .98, -.36, .17, .185], [side * .58 * w, .72, -.52, .14, .15], [side * .55 * w, .36, -.84, .09, .10], [side * .56 * w, .16, -.74, .10, .09]], 22, 30), hide);
      a.add(loftGeometry([[-.10, .09, .07, 0, .09], [.06, .15, .08, 0, .085], [.22, .14, .055, 0, .06], [.28, .08, .03, 0, .045]], { axis: 'z', radial: 14, rows: 7, superellipse: 2.3 }), hide, [side * .56 * w, 0, -.74]); for (let i = 0; i < 3; i++) horn(a, bone, [[side * .56 * w + (i - 1) * .095, .07, -.50], [side * .56 * w + (i - 1) * .105, .06, -.38], [side * .56 * w + (i - 1) * .11, .012, -.29]], .032);
    }
    a.region = 0; for (let i = 0; i < look.frill; i++) { const t = (i - (look.frill - 1) / 2) / look.frill * 3.5, c = Math.cos(t), s = Math.sin(t), long = .72 + c * .22; a.add(sweptLimb([[s * .27, 2.40 + c * .20, .84, .10, .035], [s * .56, 2.44 + c * .52 * long, .60, .135, .028], [s * .74, 2.46 + c * .92 * long, .34, .012, .008]], 9, 10), plate); }
    for (let i = 0; i < look.spines; i++) { const z = .46 - i * 1.3 / look.spines, top = 2.66 - Math.max(0, .46 - z) * .62; horn(a, plate, [[0, top - .06, z], [0, top + .20, z - .14], [0, top + .36 - Math.abs(i - 2) * .02, z - .34]], .085 * g); }
    a.add(sweptLimb([[0, 1.52, -.95, .22, .22], [.06, 1.30, -1.42, .15, .15], [.16, .95, -1.95, .10, .10], [.32, .72, -2.42, .055, .055], [.44, .74, -2.76, .008, .008]], 14, 28), hide); for (let i = 0; i < 5; i++) { const t = i / 5; horn(a, plate, [[.02 + t * .2, 1.62 - t * .74, -1.10 - t * 1.05], [.03 + t * .2, 1.76 - t * .76, -1.22 - t * 1.05], [.04 + t * .2, 1.84 - t * .78, -1.36 - t * 1.05]], .045 - t * .02); }
    const root = a.finish(); root.children.forEach(mesh => { if (mesh.material === hide) mesh.geometry.deleteAttribute('color'); makeStrideTargets(mesh, joints, swing); }); return root;
  });
}

/* ---------------------------------------------------------------- templates */
const BUILDERS = { ...Object.fromEntries(Object.entries(HUNTERS).map(([type, look]) => [type, () => hunterBody(look)])), ...Object.fromEntries(Object.entries(BEASTS).map(([type, look]) => [type, () => beastBody(look)])), awakened_engineer: engineerBody, trilobite_prime: trilobiteBody };
export const SCULPTED_BOSSES = Object.freeze(Object.keys(BUILDERS));
const templates = new Map();
/** Built on first use and kept: a rematch costs a clone. The actor owns its materials, never the shared geometry. */
export function createBossBody(type) {
  const sculpted = BOSS_BODIES[type] && createBattleBody(BOSS_BODIES[type], { name: `boss-body-${type}`, scale: 1 });
  if (sculpted) { if (type === 'awakened_engineer') dressEngineer(sculpted, [.63, 1.98, .66]); return sculpted; }
  if (!Object.hasOwn(BUILDERS, type)) return null;
  if (!templates.has(type)) { const built = BUILDERS[type](); built.traverse(mesh => { if (mesh.geometry) mesh.geometry.userData.sharedTemplate = true; }); templates.set(type, built); }
  const root = templates.get(type).clone(true); root.name = `boss-body-${type}`; root.traverse(mesh => { if (mesh.isMesh) mesh.material = mesh.material.clone(); });
  root.userData.visualSource = 'procedural-boss-study'; root.userData.visualFidelity1to1Verified = false; root._strideMeshes = root.children.filter(mesh => mesh.morphTargetInfluences?.length === 2);
  if (type === 'awakened_engineer') dressEngineer(root);
  return root;
}
