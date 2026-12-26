/* Continuous lofted anatomy. The radial profiles define muscle, bone and shell
   instead of piling spheres and cylinders into a toy-like silhouette. */
import * as THREE from 'three';
import { atFineness, roundEnds } from './SupportSculpt.js';
import { EYE, HUMAN_FACES, faceDepth, humanHeadGeometry } from './HumanHead.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = point => new THREE.Vector3(...point);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let tessellation = 1;
const segments = (count, minimum = 4) => tessellation === 1 ? count : Math.max(minimum, Math.round(count * tessellation));

function sweep(sections, rows = 56, radial = 24, sculpt = null) {
  rows = segments(rows, 3);
  radial = segments(radial, 4);
  const path = new THREE.CatmullRomCurve3(sections.map(section => V(section.slice(0, 3))), false, 'catmullrom', 0.25);
  const widths = new THREE.CatmullRomCurve3(sections.map(section => new THREE.Vector3(section[3], section[4], 0)), false, 'catmullrom', 0.25);
  const positions = [], uvs = [], indices = [];
  const axis = new THREE.Vector3(), tangent = new THREE.Vector3(), cross = new THREE.Vector3(), p = new THREE.Vector3();
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const center = path.getPoint(t), size = widths.getPoint(t);
    tangent.copy(path.getTangent(t)).normalize();
    axis.set(1, 0, 0).addScaledVector(tangent, -tangent.x);
    if (axis.lengthSq() < 0.001) axis.set(0, 0, 1).addScaledVector(tangent, -tangent.z);
    axis.normalize(); cross.crossVectors(axis, tangent).normalize();
    for (let column = 0; column <= radial; column++) {
      const angle = column / radial * Math.PI * 2;
      p.copy(center).addScaledVector(axis, Math.sin(angle) * Math.max(0.001, size.x))
        .addScaledVector(cross, Math.cos(angle) * Math.max(0.001, size.y));
      if (sculpt) sculpt(p, center, t, angle);
      positions.push(p.x, p.y, p.z); uvs.push(column / radial, t);
      if (row < rows && column < radial) {
        const a = row * (radial + 1) + column, b = a + radial + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  roundEnds(positions, uvs, indices, radial, rows, tessellation > .4);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}

/** Bundled fibres under the shell: a limb is never a plain tube. `joints` are the places, along it, of its knuckles. */
const fibres = (count, depth, joints = []) => (p, c, t, a) => {
  let f = 1 + Math.sin(a * count + t * 4) * depth * Math.sin(t * Math.PI);
  for (const joint of joints) f += .16 * Math.exp(-(((t - joint) / .035) ** 2)) - .10 * Math.exp(-(((t - joint - .07) / .03) ** 2));
  p.sub(c).multiplyScalar(f).add(c);
};

function tendon(points, radius = 0.025, rows = 20, radial = 8, groove = 0) {
  return sweep(points.map((p, i) => [...p, radius * (i === 0 || i === points.length - 1 ? 0.42 : 1), radius * (i === 0 || i === points.length - 1 ? 0.42 : 1)]), rows, radial,
    groove ? (p, c, t) => { const f = 1 + Math.sin(t * Math.PI * 38) * groove; p.sub(c).multiplyScalar(f).add(c); } : null);
}

function merged(inputs) {
  const indexed = inputs.every(geometry => Boolean(geometry.index));
  const flattened = indexed ? inputs : inputs.map(geometry => geometry.index ? geometry.toNonIndexed() : geometry);
  const geometry = mergeGeometries(flattened);
  inputs.forEach(g => g.dispose());
  flattened.forEach((g, i) => { if (g !== inputs[i]) g.dispose(); });
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  return geometry;
}

function fanCrown(y, width, length, queen) {
  const cols = segments(queen ? 68 : 44, 8), rows = segments(queen ? 58 : 40, 8);
  const positions = [], uvs = [], indices = [];
  for (let surface = 0; surface < 2; surface++) {
    for (let row = 0; row <= rows; row++) {
      const v = row / rows;
      for (let col = 0; col <= cols; col++) {
        const u = col / cols * 2 - 1;
        // A guard's crest is a shield that grows out of the skull; only the queen's fan closes behind.
        const spread = THREE.MathUtils.smoothstep(v, 0, .55), lateral = queen ? (.27 + spread * (width - .27)) * (1 - .34 * THREE.MathUtils.smoothstep(v, .72, 1)) : 0.2 + Math.pow(Math.sin(v * Math.PI * 0.62), 0.85) * (width - 0.12);
        const x = u * lateral;
        const outline = Math.pow(Math.abs(u), 8) * Math.sin(v * Math.PI * 12) * 0.015;
        const ridges = Math.pow(Math.max(0, Math.cos(u * Math.PI * 9)), 6) * Math.sin(v * Math.PI) * (queen ? .055 : 0.07);
        // The queen's crest leaves the brow, sweeps back and ends in lobes, its sides falling like a hood.
        const z = queen ? .30 - v * length * (1 + .10 * Math.cos(u * Math.PI * 5) * v ** 3) + u * u * v * .42 : 0.12 - v * length * 1.08 - Math.cos(u * Math.PI * 9) * 0.045 * v * v + u * u * v * 0.24;
        const arch = queen ? .05 + Math.sin(v * Math.PI * .55) * .62 - u * u * (.10 + v * .52) + outline : v * v * 0.42 + Math.sin(v * Math.PI) * 0.1 - u * u * (0.14 + v * 0.16) + outline;
        const thickness = queen ? 0.05 + (1 - v) * .06 + Math.sin(v * Math.PI) * (1 - u * u) * 0.07 : 0.022 + (1 - v) * 0.07 + Math.sin(v * Math.PI) * (1 - u * u) * 0.05;
        positions.push(x, y + arch + (surface ? -thickness : thickness + ridges), z);
        uvs.push(col / cols, v);
        if (row < rows && col < cols) {
          const a = surface * (rows + 1) * (cols + 1) + row * (cols + 1) + col, b = a + cols + 1;
          if (surface) indices.push(a, b, a + 1, b, b + 1, a + 1);
          else indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }
  }
  // Join the thin outer rim so the crown has volume from below and behind.
  const offset = (rows + 1) * (cols + 1);
  for (let col = 0; col < cols; col++) for (const row of [0, rows]) {
    const a = row * (cols + 1) + col; indices.push(a, a + offset, a + 1, a + offset, a + offset + 1, a + 1);
  }
  for (let row = 0; row < rows; row++) for (const col of [0, cols]) {
    const a = row * (cols + 1) + col, b = a + cols + 1; indices.push(a, b, a + offset, b, b + offset, a + offset);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}

function tooth(a, b, width = 0.02, detail = 1) {
  const mid = V(a).lerp(V(b), 0.5).toArray();
  return sweep([[...a, width, width * 0.8], [...mid, width * 0.68, width * 0.55], [...b, 0.001, 0.001]], detail > 1 ? 12 : 8, detail > 1 ? 10 : 7);
}

// Generation is synchronous. Restore the previous density even when a malformed
// profile fails, so a later high-detail model always keeps its exact tessellation.
export function sculptCreature(kind, detail = 1) {
  const previous = tessellation;
  tessellation = Number.isFinite(detail) ? clamp(detail, 0.15, 1) : 1;
  try { return buildCreatureSculpt(kind); }
  finally { tessellation = previous; }
}

/** What is added to the caste. The skeleton, the gait and the bones stay those of the base body. */
function individualise(own, { core, ridges, jaw, head, dark, add, headY, chestY, hipY }) {
  const mandibles = () => { for (const side of [-1, 1]) for (const row of [-1, 1]) jaw.push(sweep([[side * .16, headY - .18, .60, .045, .045], [side * .33, headY - .2 + row * .11, .78, .05, .042], [side * .27, headY - .2 + row * .2, .96, .028, .024], [side * .16, headY - .17 + row * .13, 1.02, .001, .001]], 20, 9)); };
  const spikes = (list, target = ridges) => { for (const [from, to, r] of list) { const mid = from.map((v, i) => v * .45 + to[i] * .55 + (i === 1 ? r * .9 : 0)); target.push(sweep([[...from, r, r * .8], [...mid, r * .62, r * .5], [...to, .001, .001]], 12, 9)); } };
  if (own === 'rogue_king') {
    // A king carries spears on the rim of his shield and on his shoulders.
    spikes([-2, -1, 0, 1, 2].map(i => [[i * .28, headY + .30 - Math.abs(i) * .05, -.62], [i * .46, headY + 1.12 - Math.abs(i) * .13, -1.55 + Math.abs(i) * .16], .085]));
    for (const side of [-1, 1]) spikes([[[side * .42, chestY + .20, -.03], [side * .98, chestY + .72, -.28], .10], [[side * .50, chestY + .06, .04], [side * 1.02, chestY + .28, .02], .075], [[side * .33, chestY + .1, -.24], [side * .58, chestY + .78, -.82], .08]]);
    spikes([[[-.17, headY - .2, .72], [-.33, headY - .46, 1.05], .045], [[.17, headY - .2, .72], [.33, headY - .46, 1.05], .045]], jaw);
  } else if (own === 'hybrid_king') {
    mandibles();
    spikes([-1, 0, 1].map(i => [[i * .15, headY + .2, -.05 - Math.abs(i) * .1], [i * .36, headY + .92 - Math.abs(i) * .14, -.42], .062]), jaw);
    for (const side of [-1, 1]) { spikes([[[side * .40, chestY + .20, -.03], [side * .80, chestY + .56, -.14], .085]], jaw);
      for (let lock = 0; lock < 4; lock++) ridges.push(tendon([[side * (.17 + lock * .03), headY - .02, -.24 - lock * .16], [side * (.32 + lock * .02), headY - .34, -.42 - lock * .15], [side * (.35 + lock * .02), headY - .86, -.46 - lock * .12]], .036, 18, 7, .08)); }
  } else if (own === 'predalien_titan' || own === 'predalien_abomination') {
    // The brood is carried in front: one broad belly, ringed by bands of shell, where shapes press from inside.
    const wide = own === 'predalien_titan' ? .46 : .36, y = hipY + .34;
    const sacs = [sweep([[0, y + .60, .02, .08, .05], [0, y + .42, .07, wide * .72, .20], [0, y + .12, .12, wide, .34], [0, y - .16, .10, wide * .86, .29], [0, y - .38, .02, .08, .05]], 44, 34, (p, c, t, a) => { const f = 1 + Math.sin(a * 3 + t * 9) * .035 + Math.sin(a * 5 - t * 13) * .025; p.sub(c).multiplyScalar(f).add(c); })];
    for (let band = 0; band < 5; band++) { const h = y + .40 - band * .17, r = Math.sin(Math.PI * (.24 + band * .135)); ridges.push(tendon([[-wide * r * 1.02, h + .06, .04], [-wide * r * .62, h, .10 + .27 * r], [0, h - .035, .12 + .36 * r], [wide * r * .62, h, .10 + .27 * r], [wide * r * 1.02, h + .06, .04]], .026, 24, 6)); }
    add('brood-sacs', sacs, 'gland');
    for (const side of [-1, 1]) spikes([[[side * .55, chestY + .2, -.05], [side * 1.15, chestY + .62, -.3], .11], [[side * .32, chestY + .22, -.3], [side * .5, chestY + .9, -.95], .09]]);
  } else if (own === 'razor_claws') {
    // A second pair of scythes unfolds from the back.
    for (const side of [-1, 1]) {
      ridges.push(sweep([[side * .30, chestY + .10, -.22, .10, .10], [side * .86, chestY + .62, -.42, .085, .09], [side * 1.10, chestY + .92, -.20, .075, .10]], 18, 11, fibres(5, .05)));
      jaw.push(sweep([[side * 1.08, chestY + .96, -.24, .05, .07], [side * 1.16, chestY + .86, .22, .045, .15], [side * 1.10, chestY + .50, .72, .03, .11], [side * .96, chestY + .02, 1.02, .001, .001]], 26, 10));
    }
    spikes([[[0, headY + .18, -.3], [0, headY + .55, -1.35], .10]]);
  } else if (own === 'chrysalis') {
    // Overlapping bands of shell over the whole back: the armour it rolls up in.
    for (let band = 0; band < 6; band++) {
      const z = .62 - band * .27, w = .92 - Math.abs(band - 2) * .07, top = 2.34 - Math.max(0, band - 1) * .13, points = [];
      for (let i = 0; i <= 8; i++) { const a = -1.32 + i / 8 * 2.64, edge = Math.cos(a * 1.05); points.push([Math.sin(a) * w, top - (1 - Math.cos(a)) * .92, z - .06 * edge, .055 + .02 * edge, .19]); }
      core.push(sweep(points, 26, 10));
      spikes([[[0, top + .02, z - .08], [0, top + .22, z - .34], .06], [[-w * .72, top - .34, z - .06], [-w * .98, top - .24, z - .28], .05], [[w * .72, top - .34, z - .06], [w * .98, top - .24, z - .28], .05]], ridges);
    }
  } else if (own === 'arachnoid') {
    for (const side of [-1, 1]) for (let leg = 0; leg < 3; leg++) {
      const z = .34 - leg * .42, reach = 1.30 + (leg === 1 ? .22 : 0), forward = (1 - leg) * .62;
      core.push(sweep([[side * .24, 1.52, z, .10, .10], [side * .62, 2.12, z + forward * .3, .075, .085], [side * .92, 2.24, z + forward * .5, .085, .09], [side * reach, 1.20, z + forward * .85, .05, .06], [side * (reach + .22), .02, z + forward, .004, .004]], 34, 11, fibres(5, .05, [.45])));
      spikes([[[side * .92, 2.26, z + forward * .5], [side * 1.02, 2.62, z + forward * .42], .045]]);
    }
    const abdomen = sweep([[0, 1.30, -.70, .16, .16], [0, 1.52, -1.10, .42, .36], [0, 1.62, -1.60, .50, .44], [0, 1.46, -2.02, .28, .26], [0, 1.30, -2.20, .02, .02]], 34, 26, (p, c, t, a) => { const f = 1 + Math.sin(t * Math.PI * 16) * .025 + Math.max(0, Math.cos(a)) * .04 * Math.sin(t * 19); p.sub(c).multiplyScalar(f).add(c); });
    core.push(abdomen);
    for (let eye = 0; eye < 6; eye++) dark.push(sweep([[(eye - 2.5) * .075, headY + .03 - Math.abs(eye - 2.5) * .02, 1.28, .001, .001], [(eye - 2.5) * .075, headY + .045 - Math.abs(eye - 2.5) * .02, 1.32, .026, .026], [(eye - 2.5) * .075, headY + .05 - Math.abs(eye - 2.5) * .02, 1.36, .001, .001]], 6, 8));
  } else if (own === 'specimen_six') {
    // Taller crest ridges and long dorsal vanes behind the skull.
    for (const side of [-1, 1]) for (let vane = 0; vane < 3; vane++) spikes([[[side * (.10 + vane * .09), headY + .14, -.20 - vane * .16], [side * (.22 + vane * .20), headY + .56 - vane * .12, -1.18 - vane * .05], .05]]);
    mandibles();
  } else if (own === 'crocodile') {
    // Two long jaws, held ajar, and rows of scutes down to the tail.
    const y = headY - .16;
    head.push(sweep([[0, y + .08, 1.10, .27, .17], [0, y + .06, 1.45, .23, .13], [0, y + .015, 1.85, .155, .085], [0, y + .02, 2.22, .15, .085], [0, y - .01, 2.36, .02, .02]], 40, 20, (p, c, t, a) => { p.y += Math.max(0, Math.cos(a)) * .018 * Math.sin(t * 40) ** 2; }));
    head.push(sweep([[0, y - .10, .98, .24, .08], [0, y - .22, 1.42, .20, .065], [0, y - .34, 1.84, .13, .05], [0, y - .41, 2.14, .11, .045], [0, y - .43, 2.24, .01, .01]], 32, 14));
    dark.push(sweep([[0, y - .05, 1.10, .16, .05], [0, y - .13, 1.45, .13, .03], [0, y - .20, 1.80, .08, .02]], 12, 10));
    for (const side of [-1, 1]) for (let t = 0; t < 9; t++) { const z = 1.36 + t * .105, w = .20 - t * .010; jaw.push(tooth([side * w, y - .02, z], [side * (w - .01), y - .13, z + .02], .020)); jaw.push(tooth([side * (w - .03), y - .19 - t * .026, z - .02], [side * (w - .025), y - .09 - t * .026, z], .017)); }
    for (const side of [-1, 1]) for (let row = 0; row < 8; row++) spikes([[[side * .13, 1.86 - Math.max(0, row - 4) * .10, .45 - row * .20], [side * .20, 2.08 - Math.max(0, row - 4) * .12, .30 - row * .20], .055]]);
  }
}

/* Named encounters: the body of a caste, its own colour and what makes it that individual.
 * These are adaptations for the game, drawn from descriptions; none is a scan of a film or game model. */
export const CREATURE_VARIANTS = Object.freeze({
  rogue_king: { base: 'praetorian', color: 0x252b36, scale: 1.4, girth: 1.3 },
  hybrid_king: { base: 'warrior', color: 0x332a3a, scale: 1.3 },
  predalien_titan: { base: 'predalien', color: 0x4d4030, detail: .74, girth: 1.25 },
  predalien_abomination: { base: 'predalien', color: 0x453b2c, detail: .74 },
  razor_claws: { base: 'ravager', color: 0x332a48, detail: .9 },
  chrysalis: { base: 'crusher', color: 0x59402a, detail: .9 },
  arachnoid: { base: 'runner', color: 0x2b4232 },
  grid: { base: 'warrior', color: 0x272d31 },
  specimen_six: { base: 'officer', color: 0x342d3c },
  crocodile: { base: 'runner', color: 0x3a4a31 }
});

function buildCreatureSculpt(own) {
  const kind = CREATURE_VARIANTS[own]?.base ?? own;
  const queen = ['queen', 'empress', 'imperial', 'predalien'].includes(kind);
  const offspring = kind === 'offspring';
  const drone = kind === 'drone'; // Extinction role, not a generic Warrior mesh.
  // Exclusively Extinction-sourced silhouettes. The sizes and shape are
  // procedural Musou interpretations, NOT scanned 2003 game meshes.
  const carrier = kind === 'carrier', ravager = kind === 'ravager';
  const boss = queen || offspring;
  const pale = ['offspring', 'neomorph', 'facehugger', 'chestburster'].includes(kind);
  const quadruped = ['runner', 'crusher', 'carrier'].includes(kind);
  const crusher = kind === 'crusher';
  const parts = [], core = [], ridges = [], jaw = [], head = [], tail = [], dark = [];
  const rows = offspring ? 104 : queen ? 88 : 58, radial = boss ? 42 : 32;
  const add = (name, inputs, material, pivot = [0, 0, 0]) => {
    if (!inputs.length) return;
    const geometry = merged(inputs);
    geometry.translate(-pivot[0], -pivot[1], -pivot[2]);
    parts.push({ name, geometry, material, pivot });
  };
  const features = { continuousCore: true, sweptSkull: true, digitigrade: !offspring && !quadruped,
    crown: queen || ['praetorian', 'officer', 'crusher', 'ravager'].includes(kind),
    crownTopology: 'single-fan', adultProportions: true,
    caste: drone ? 'drone' : kind,
    cranialProfile: drone ? 'smooth-elongated-dome' : 'standard',
    extinctionTransportSockets: carrier ? 6 : 0,
    extinctionBladedForelimbs: ravager,
    visualFidelity1to1Verified: false };

  if (kind === 'egg') {
    // One smooth curve from the roots to the lips; the shell sags in slow folds and swells where the lips part.
    const outline = Array.from({ length: 13 }, (_, i) => { const t = i / 12, r = .75 * Math.sin(Math.PI * (.12 + t * .80)) ** .62 * (1 - .30 * t) + .16 * (1 - t) ** 6; return [0, t * 1.84, 0, i === 12 ? .13 : r, i === 12 ? .13 : r]; });
    core.push(sweep(outline, 76, 48, (p, c, t, a) => {
      const f = 1 + Math.sin(a * 4 + Math.sin(t * 5) * .5) * .030 * t + Math.sin(a * 11 + t * 7) * .010 + Math.sin(t * 23 + Math.sin(a * 3) * 2) * .008; p.x *= f; p.z *= f; }));
    for (let root = 0; root < 9; root++) { // It is glued to the ground by its own roots.
      const a = root / 9 * Math.PI * 2 + Math.sin(root * 5) * .2, long = .78 + (root % 3) * .13, turn = a + .25;
      core.push(sweep([[Math.cos(a) * .42, .46, Math.sin(a) * .42, .05, .05], [Math.cos(a) * .66, .16, Math.sin(a) * .66, .075, .07], [Math.cos(turn) * long, .03, Math.sin(turn) * long, .035, .025], [Math.cos(turn) * (long + .18), .01, Math.sin(turn) * (long + .18), .001, .001]], 14, 8));
    }
    for (let fold = 0; fold < 10; fold++) { // Veins that fork on their way up.
      const a = fold / 10 * Math.PI * 2 + Math.sin(fold * 3) * .15, on = (y, turn) => { const t = y / 1.84, r = .75 * Math.sin(Math.PI * (.12 + t * .80)) ** .62 * (1 - .30 * t) + .006; return [Math.cos(a + turn) * r, y, Math.sin(a + turn) * r]; };
      ridges.push(tendon([on(.16, 0), on(.55, .10), on(.95, -.05), on(1.35, .06), on(1.62, .02)], .022, 20, 6)); ridges.push(tendon([on(.85, 0), on(1.15, .22), on(1.45, .26)], .014, 12, 5));
    }
    for (let petal = 0; petal < 4; petal++) {
      const a = petal / 4 * Math.PI * 2;
      const samples = [[0.40, 1.50, 0.10], [0.40, 1.68, 0.21], [0.27, 1.88, 0.20], [0.10, 1.99, 0.09], [0.05, 1.95, 0.03]].map(([r, y, w]) => [Math.cos(a) * r, y, Math.sin(a) * r, w, w * 0.42]);
      add(`petal-${petal}`, [sweep(samples, 28, 16)], 'flesh', [Math.cos(a) * 0.4, 1.53, Math.sin(a) * 0.4]);
    }
  } else if (kind === 'facehugger' || kind === 'chestburster') {
    const face = kind === 'facehugger';
    core.push(sweep(face ? [[0, .21, -.56, .05, .045], [0, .25, -.40, .15, .085], [0, .27, -.16, .235, .115], [0, .26, .12, .25, .115], [0, .22, .36, .17, .085], [0, .19, .50, .05, .04]]
      : [[0.3, 0.09, -0.9, 0.005, 0.005], [0.12, 0.13, -0.6, 0.09, 0.1], [0, 0.25, -0.1, 0.14, 0.14], [0, 0.34, 0.3, 0.18, 0.19], [0, 0.33, 0.65, 0.1, 0.1], [0, 0.32, 0.7, 0.01, 0.01]], 58, 26,
      face ? (p, c, t, a) => { const back = Math.max(0, p.y - c.y); p.y += .10 * back * Math.sin(t * 34) + .035 * Math.exp(-((p.x / .035) ** 2)) * (back > 0 ? 1 : 0) - .022 * Math.exp(-(((Math.abs(p.x) - .085) / .03) ** 2)) * (back > 0 ? 1 : 0); p.x *= 1 + .05 * Math.cos(t * Math.PI * 14 + 2); }
        : (p, c, t) => { const f = 1 + Math.sin(t * Math.PI * 42) * 0.015; p.sub(c).multiplyScalar(f).add(c); }));
    if (face) {
      // Eight fingers of bone: root, two raised knuckles, a hooked nail. No two pairs bend alike.
      for (const side of [-1, 1]) for (let finger = 0; finger < 4; finger++) {
        const z = -.30 + finger * .20, open = (finger - 1.4) * .13, long = .76 + Math.sin((finger + .6) * .9) * .10, high = .42 + (finger % 2) * .04;
        core.push(sweep([[side * .13, .25, z, .055, .05], [side * .30, .34, z + open * .35, .046, .042], [side * .50, high, z + open * .8, .036, .034], [side * (long - .02), .30, z + open * 1.5 + .05, .030, .028], [side * (long + .02), .10, z + open * 1.8 + .12, .019, .018], [side * (long - .06), .012, z + open * 1.9 + .20, .004, .004]], 25, 8, fibres(3, .05, [.40, .62, .82])));
      }
      // The two sacs it breathes with, behind the palm.
      for (const side of [-1, 1]) core.push(sweep([[side * .13, .23, -.22, .04, .035], [side * .20, .22, -.40, .085, .07], [side * .19, .22, -.58, .075, .065], [side * .13, .21, -.70, .012, .012]], 12, 10, (p, c, t) => { const f = 1 + Math.sin(t * 40) * .04; p.sub(c).multiplyScalar(f).add(c); }));
      tail.push(sweep([[0, .23, -.48, .075, .065], [.05, .25, -.86, .062, .055], [.24, .17, -1.24, .050, .045], [.56, .10, -1.42, .038, .034], [.84, .10, -1.22, .026, .024], [.82, .13, -.98, .012, .011], [.72, .15, -.94, .001, .001]], 58, 10,
        (p, c, t) => { const f = 1 + .16 * Math.sin(t * Math.PI * 34); p.sub(c).multiplyScalar(f).add(c); }));
    } else {
      for (const side of [-1, 1]) core.push(tendon([[side * 0.07, 0.3, 0.11], [side * 0.25, 0.18, 0.22], [side * 0.28, 0.05, 0.41]], 0.023, 16, 8));
      for (let n = 0; n < 8; n++) jaw.push(tooth([(n - 3.5) * 0.022, 0.32, 0.66], [(n - 3.5) * 0.019, 0.27, 0.72], 0.013));
    }
  } else {
    const crown = features.crown;
    const hipY = quadruped ? (crusher ? 1.32 : 1.06) : offspring ? 2.03 : queen ? 1.93 : 1.84;
    const chestY = quadruped ? (crusher ? 1.88 : 1.48) : offspring ? 3.0 : queen ? 3.25 : 2.86;
    const headY = quadruped ? (crusher ? 2.15 : 1.88) : offspring ? 4.15 : queen ? 4.01 : 3.66;
    const chestW = crusher ? 0.86 : carrier ? 0.68 : ravager ? 0.6 :
      queen ? 0.59 : offspring ? 0.4 : drone ? 0.33 : 0.38;
    const chestD = crusher ? 0.55 : carrier ? 0.52 : queen ? 0.43 : 0.31;
    const sections = quadruped ? [[0, hipY - 0.16, -0.95, 0.12, 0.12], [0, hipY, -0.72, crusher ? 0.6 : 0.36, crusher ? 0.42 : 0.34], [0, chestY - 0.12, -0.2, chestW, chestD], [0, chestY, 0.38, chestW * 0.95, chestD], [0, headY - 0.1, 0.74, crusher ? 0.36 : 0.2, crusher ? 0.27 : 0.2]]
      : [[0, hipY - 0.27, -0.1, 0.05, 0.07], [0, hipY, -0.06, offspring ? 0.27 : 0.31, 0.24], [0, hipY + 0.22, -0.06, 0.24, 0.2], [0, hipY + 0.48, -0.11, offspring ? 0.19 : 0.21, 0.18],
        [0, chestY - 0.3, -0.04, chestW * 0.83, chestD * 0.88], [0, chestY, -0.01, chestW, chestD], [0, chestY + 0.19, -0.035, chestW * 1.01, chestD * 0.91],
        [0, chestY + 0.3, -0.045, chestW * (offspring ? .50 : 0.72), offspring ? .19 : 0.225], [0, headY - 0.27, 0.045, offspring ? 0.10 : 0.135, offspring ? .115 : 0.145], [0, headY - 0.07, 0.11, offspring ? .11 : 0.14, offspring ? .12 : 0.145]];
    core.push(sweep(sections, rows, radial, (p, c, t, a) => {
      const chestMask = Math.max(0, 1 - Math.abs(p.y - chestY) / 0.55);
      const front = Math.max(0, Math.cos(a));
      const grooves = Math.pow(Math.max(0, Math.cos((p.y - chestY) * 58 + Math.sin(a) * 1.4)), 6) * 0.014 * chestMask;
      p.z += (grooves - Math.exp(-p.x * p.x * 400) * 0.015 * chestMask) * front;
      p.x *= 1 + Math.sin(a * 6 + p.y * 5) * 0.009;
    }));
    if (offspring) {
      // Too human: the head of a man, stretched, with nothing behind the eyes.
      const face = { ...HUMAN_FACES[0], jaw: .88, cheek: 1.5, nose: .55, brow: 1.3, lips: .7, wide: .94, age: .9, stubble: 0 }, grow = [1.18, 1.50, 1.22], at = [0, 4.11, .14];
      const skull = atFineness(tessellation, () => humanHeadGeometry(face, { hair: 'none', ears: false, brows: false, paint: false })); skull.deleteAttribute('color');
      head.push(skull.applyMatrix4(new THREE.Matrix4().compose(V(at), new THREE.Quaternion(), V(grow))));
      for (const side of [-1, 1]) { // A throat of cords: from behind the jaw to the breastbone, and down to the shoulders.
        core.push(tendon([[side * .105, 3.98, .05], [side * .115, 3.74, .085], [side * .075, chestY + .42, .15], [side * .025, chestY + .27, .19]], .026, 46, 12), tendon([[side * .085, 3.96, -.02], [side * .13, chestY + .55, -.03], [side * .23, chestY + .33, -.04], [side * .36, chestY + .25, -.03]], .034, 46, 12), tendon([[side * .03, 3.84, .13], [side * .028, 3.66, .15], [side * .03, chestY + .36, .18]], .013, 34, 8));
      }
      const sight = faceDepth(EYE.x, EYE.y, face, false) + .019;
      for (const side of [-1, 1]) dark.push(sweep([[side * EYE.x * grow[0], at[1] + EYE.y * grow[1] - .021, at[2] + sight * grow[2] - .006, .002, .002], [side * EYE.x * grow[0], at[1] + EYE.y * grow[1], at[2] + sight * grow[2] - .004, .022, .009], [side * EYE.x * grow[0], at[1] + EYE.y * grow[1] + .018, at[2] + sight * grow[2] - .006, .002, .002]], 8, 12));
      dark.push(tendon([[-.036, at[1] - .158, at[2] + .205], [0, at[1] - .160, at[2] + .216], [.036, at[1] - .158, at[2] + .205]], .006, 12, 6));
    } else {
      // Narrow, low cranial roof, longer in profile than in section. The front
      // slopes down to the face rather than becoming a sphere perched on a neck.
      const frontZ = quadruped ? 1.46 : drone ? 0.92 : 0.75;
      const rearZ = quadruped ? -0.5 : drone ? -1.14 : -0.85;
      head.push(sweep([[0, headY - 0.04, rearZ - 0.18, 0.002, 0.002], [0, headY + 0.02, rearZ, 0.17, 0.12], [0, headY + 0.09, rearZ + 0.35, drone ? 0.245 : 0.27, drone ? 0.17 : 0.19],
        [0, headY + 0.08, frontZ - 0.65, crusher ? 0.48 : queen ? 0.33 : drone ? 0.285 : 0.295, crusher ? 0.27 : drone ? 0.19 : 0.21], [0, headY, frontZ - 0.25, queen ? 0.32 : 0.265, 0.17],
        [0, headY - 0.12, frontZ, 0.16, 0.1], [0, headY - 0.18, frontZ + 0.05, 0.005, 0.005]], boss ? 98 : 66, boss ? 46 : 34,
        (p, c, t, a) => { // Smooth dome above, ribbed vault below, a shallow furrow along each temple.
          const under = clamp((c.y - p.y) / 0.1, 0, 1), inside = Math.sin(t * Math.PI), temple = Math.exp(-(((p.y - c.y) / 0.045) ** 2));
          const f = 1 + Math.sin(t * Math.PI * 12 + a * 6) * (drone ? 0.0005 : 0.003) + Math.cos(t * Math.PI * 30) * 0.045 * under * inside - temple * (drone ? 0.02 : 0.05) * inside;
          p.sub(c).multiplyScalar(f).add(c);
        }));
      const mouthZ = frontZ - 0.01, mouthY = headY - 0.18;
      head.push(sweep([[-0.2, mouthY, mouthZ - 0.12, 0.012, 0.012], [-0.15, mouthY - 0.06, mouthZ + 0.08, 0.032, 0.032], [0, mouthY - 0.075, mouthZ + 0.14, 0.035, 0.032], [0.15, mouthY - 0.06, mouthZ + 0.08, 0.032, 0.032], [0.2, mouthY, mouthZ - 0.12, 0.012, 0.012]], 40, 12));
      dark.push(sweep([[-0.19, mouthY + 0.03, mouthZ, 0.006, 0.006], [-0.12, mouthY, mouthZ + 0.12, 0.035, 0.035], [0, mouthY + 0.005, mouthZ + 0.17, 0.04, 0.04], [0.12, mouthY, mouthZ + 0.12, 0.035, 0.035], [0.19, mouthY + 0.03, mouthZ, 0.006, 0.006]], 36, 10));
      for (let t = 0; t < 8; t++) {
        const x = (t - 3.5) * 0.037, recess = Math.abs(x) * 0.22;
        jaw.push(tooth([x, mouthY + 0.015 + recess, mouthZ + 0.16], [x * 0.97, mouthY - 0.027, mouthZ + 0.18], 0.01, boss ? 2 : 1));
        jaw.push(tooth([x, mouthY - 0.06 + recess, mouthZ + 0.14], [x, mouthY - 0.03, mouthZ + 0.17], 0.009, boss ? 2 : 1));
      }
      // Lower jaw, tongue root and the strands that open them; the lip line stays free.
      head.push(sweep([[0, mouthY + 0.02, mouthZ - 0.42, 0.13, 0.05], [0, mouthY - 0.045, mouthZ - 0.16, 0.135, 0.042], [0, mouthY - 0.075, mouthZ + 0.06, 0.1, 0.034], [0, mouthY - 0.07, mouthZ + 0.13, 0.03, 0.02]], 16, 14));
      for (const side of [-1, 1]) for (let strand = 0; strand < 3; strand++) ridges.push(tendon([[side * 0.17, headY - 0.07 + strand * 0.01, mouthZ - 0.2 - strand * 0.09], [side * 0.185, mouthY + 0.01, mouthZ - 0.13 - strand * 0.085], [side * 0.14, mouthY - 0.045, mouthZ - 0.06 - strand * 0.09]], 0.017, 10, 6));
      // Neck tendons meet the skull tangentially and pull back into the shoulders.
      for (const side of [-1, 1]) ridges.push(tendon([[side * 0.31, chestY + 0.08, -0.19], [side * 0.18, headY - 0.36, -0.16], [side * 0.12, headY - 0.08, -0.08]], 0.034, boss ? 36 : 24, 8));
    }
    // Thin structural ribs follow the thoracic section and are partially embedded
    // in its surface, avoiding the oversized horizontal pipe/hoop appearance.
    const sectionAt = y => {
      let lower = sections[0], upper = sections.at(-1);
      for (let i = 1; i < sections.length; i++) if (sections[i][1] >= y) { lower = sections[i - 1]; upper = sections[i]; break; }
      const t = clamp((y - lower[1]) / Math.max(0.001, upper[1] - lower[1]), 0, 1);
      return { z: THREE.MathUtils.lerp(lower[2], upper[2], t), w: THREE.MathUtils.lerp(lower[3], upper[3], t), d: THREE.MathUtils.lerp(lower[4], upper[4], t) };
    };
    const ribs = queen ? 9 : offspring ? 8 : 7;
    if (quadruped) {
      // A body carried level: the cage runs along it, each rib falls from the spine to the belly.
      const along = z => {
        let i = 1; while (i < sections.length - 1 && sections[i][2] < z) i++;
        const [low, high] = [sections[i - 1], sections[i]], t = clamp((z - low[2]) / (high[2] - low[2]), 0, 1), mix = k => THREE.MathUtils.lerp(low[k], high[k], t);
        return { y: mix(1), w: mix(3), d: mix(4) };
      };
      for (let rib = 0; rib < ribs; rib++) for (const side of [-1, 1]) {
        const z = 0.34 - rib * 0.13, at = along(z), points = [];
        for (let n = 0; n <= 6; n++) { const a = 0.12 + n / 6 * 2.5; points.push([side * Math.sin(a) * (at.w + 0.012), at.y + Math.cos(a) * (at.d + 0.012), z - Math.sin(a) * 0.08]); }
        ridges.push(tendon(points, 0.03, 18, 7));
      }
      const back = [-0.86, -0.6, -0.2, 0.2, 0.5].map(z => { const at = along(z); return [0, at.y + at.d + 0.01, z]; });
      ridges.push(tendon(back, 0.045, 44, 9, 0.2));
      for (let spine = 0; spine < 7; spine++) { const z = 0.36 - spine * 0.18, at = along(z), top = at.y + at.d; ridges.push(sweep([[0, top - 0.02, z + 0.05, 0.03, 0.07], [0, top + 0.09, z - 0.04, 0.018, 0.045], [0, top + 0.2 - Math.abs(spine - 3) * 0.02, z - 0.17, 0.001, 0.001]], 7, 7)); }
    } else {
      for (let rib = 0; rib < ribs; rib++) for (const side of [-1, 1]) {
        const y = chestY + 0.17 - rib * (queen ? 0.105 : 0.095), surface = sectionAt(y), points = [];
        // Ribs fall toward the front and thin out as they reach the breastbone.
        for (let n = 0; n <= 7; n++) { const a = n / 7 * Math.PI; points.push([side * Math.sin(a) * (surface.w + 0.014), y + Math.sin(a) * 0.03 - Math.cos(a) * 0.035, Math.cos(a) * (surface.d + 0.024) + surface.z]); }
        ridges.push(tendon(points, offspring ? 0.018 : 0.026 - rib * 0.001, offspring ? 30 : queen ? 26 : 20, offspring ? 10 : queen ? 9 : 7));
      }
      const sternum = [chestY - 0.52, chestY - 0.27, chestY + 0.05, chestY + 0.22].map((y, i) => {
        const surface = sectionAt(y);
        return [0, y, surface.z + surface.d + 0.03, [0.01, 0.034, 0.042, 0.02][i], 0.02];
      });
      ridges.push(sweep(sternum, boss ? 48 : 30, boss ? 10 : 8, (p, c, t) => { const f = 1 + Math.cos(t * Math.PI * 14) * 0.16; p.sub(c).multiplyScalar(f).add(c); }));
      ridges.push(tendon([[0, hipY, -0.28], [0, hipY + 0.55, -0.25], [0, chestY, -chestD], [0, chestY + 0.35, -0.19]], 0.045, boss ? 56 : 44, 9, 0.2));
      if (!offspring) for (let spine = 0; spine < 7; spine++) {
        const y = hipY + 0.16 + spine * (chestY + 0.16 - hipY) / 7, at = sectionAt(y), z = at.z - at.d;
        ridges.push(sweep([[0, y, z + 0.02, 0.028, 0.06], [0, y + 0.035, z - 0.1, 0.018, 0.04], [0, y + 0.13, z - 0.19, 0.001, 0.001]], 6, 7));
      }
      // Hip bones carry the thighs, the belly hangs between them.
      for (const side of [-1, 1]) core.push(sweep([[side * 0.05, hipY + 0.24, -0.2, 0.05, 0.05], [side * 0.22, hipY + 0.17, -0.1, 0.075, 0.07], [side * 0.27, hipY - 0.02, 0.04, 0.055, 0.06], [side * 0.1, hipY - 0.2, 0.05, 0.03, 0.03]], 16, 10));
      for (const side of [-1, 1]) ridges.push(tendon([[side * 0.09, chestY - 0.42, 0.14], [side * 0.12, hipY + 0.42, 0.1], [side * 0.08, hipY + 0.08, 0.17]], 0.024, 12, 6, 0.1));
    }
    if (!pale) for (const side of [-1, 1]) for (let pipe = 0; pipe < (queen ? 3 : 2); pipe++) {
      const y = chestY - 0.12 + pipe * 0.22, x = side * (0.23 + pipe * 0.055);
      ridges.push(sweep([[x, y, -chestD * 0.8, 0.04, 0.04], [x * 1.6, y + 0.21, -0.52, 0.065, 0.06], [x * 1.7, y + 0.56, -0.79, 0.08, 0.07], [x * 1.3, y + 0.74, -0.83, 0.07, 0.06]], boss ? 36 : 28, 10,
        (p, c, t) => { const f = 1 + Math.sin(t * Math.PI * 27) * 0.06; p.sub(c).multiplyScalar(f).add(c); }));
    }

    for (const side of [-1, 1]) {
      const leg = [], arm = [], bulk = crusher ? 1.35 : queen ? 1.22 : 1;
      const hip = [side * (crusher ? 0.64 : 0.24), hipY, quadruped ? -0.65 : -0.08];
      const knee = [side * (crusher ? 0.93 : 0.37), quadruped ? hipY * 0.55 : hipY * 0.61, quadruped ? -0.38 : 0.17];
      const hock = [side * (crusher ? 0.9 : 0.36), 0.46, quadruped ? -0.86 : offspring ? 0.02 : -0.29];
      const ankle = [side * (crusher ? 0.98 : 0.36), 0.15, quadruped ? -0.75 : -0.1];
      leg.push(sweep([[...hip, 0.15 * bulk, 0.19 * bulk], [side * (crusher ? 0.79 : 0.31), hipY - 0.27, quadruped ? -0.62 : -0.06, (offspring ? 0.14 : 0.18) * bulk, 0.2 * bulk], [...knee, 0.092 * bulk, 0.108 * bulk],
        [knee[0], knee[1] - 0.2, knee[2] - 0.1, 0.122 * bulk, 0.128 * bulk], [...hock, 0.06 * bulk, 0.08 * bulk], [...ankle, 0.055 * bulk, 0.074 * bulk]], boss ? 70 : 46, boss ? 26 : 22, fibres(5, offspring ? 0.02 : 0.05)));
      if (!offspring) {
        // Shell over the joints: outer thigh, kneecap, shin and the spur of the raised heel.
        leg.push(sweep([[hip[0] + side * 0.09 * bulk, hipY + 0.03, hip[2], 0.03, 0.06], [hip[0] + side * 0.2 * bulk, hipY - 0.26, hip[2] + 0.02, 0.045, 0.12], [knee[0] + side * 0.085 * bulk, knee[1] + 0.1, knee[2] - 0.02, 0.018, 0.04]], 12, 10));
        leg.push(sweep([[knee[0], knee[1] + 0.18, knee[2] + 0.05 * bulk, 0.03, 0.02], [knee[0], knee[1] + 0.02, knee[2] + 0.115 * bulk, 0.078 * bulk, 0.042], [knee[0], knee[1] - 0.17, knee[2] + 0.03 * bulk, 0.04, 0.03], [hock[0], hock[1] + 0.12, hock[2] + 0.09 * bulk, 0.014, 0.014]], 14, 10));
        leg.push(sweep([[hock[0], hock[1] - 0.05, hock[2], 0.045 * bulk, 0.05 * bulk], [hock[0], hock[1] + 0.09, hock[2] - 0.12 * bulk, 0.028, 0.032], [hock[0], hock[1] + 0.27, hock[2] - 0.17 * bulk, 0.001, 0.001]], 9, 8));
      }
      leg.push(sweep([[ankle[0], 0.16, ankle[2] - 0.07, 0.055 * bulk, 0.055], [ankle[0], 0.1, ankle[2] + 0.04, 0.105 * bulk, 0.062], [ankle[0], 0.075, ankle[2] + 0.17, 0.115 * bulk, 0.04]], 8, 12));
      for (let toe = 0; toe < 3; toe++) {
        const x = ankle[0] + (toe - 1) * 0.085;
        const spread = (toe - 1) * 0.05;
        leg.push(sweep([[x, 0.1, ankle[2] + 0.06, 0.042, 0.045], [x + spread * 0.5, 0.085, ankle[2] + 0.2, 0.043, 0.042], [x + spread, 0.05, ankle[2] + 0.3, 0.026, 0.026], [x + spread, 0.055, ankle[2] + 0.36, 0.024, 0.026], [x + spread * 1.1, 0.012, ankle[2] + 0.46, 0.001, 0.001]], boss ? 24 : 12, 8));
      }
      add(side < 0 ? 'leg-left' : 'leg-right', leg, 'body', hip);
      const shoulder = [side * (crusher ? 0.76 : chestW * 1.05), chestY + 0.12, quadruped ? 0.38 : 0];
      const elbow = [side * (crusher ? 1.01 : offspring ? 0.62 : 0.68), quadruped ? 0.92 : chestY - (queen ? 0.67 : 0.52), quadruped ? 0.54 : 0.07];
      const wrist = [side * (crusher ? 1.02 : offspring ? 0.7 : 0.72), quadruped ? 0.18 : hipY - 0.05, quadruped ? 0.92 : 0.22];
      arm.push(sweep([[...shoulder, 0.12 * bulk, 0.13 * bulk], [side * (crusher ? 0.92 : chestW * 1.42), shoulder[1] - 0.22, shoulder[2] + 0.025, (offspring ? 0.1 : 0.125) * bulk, 0.128 * bulk],
        [...elbow, 0.062 * bulk, 0.072 * bulk], [elbow[0] * 1.03, elbow[1] - 0.17, elbow[2] + 0.04, 0.098 * bulk, 0.092 * bulk], [...wrist, 0.046 * bulk, 0.058 * bulk]], boss ? 66 : 40, boss ? 24 : 20, fibres(5, offspring ? 0.02 : 0.05)));
      if (!offspring) {
        // Shoulder shell, elbow spur and the blade of the forearm.
        const lean = shoulder[0] + side * 0.02;
        arm.push(sweep([[lean - side * 0.12, shoulder[1] + 0.1, shoulder[2] - 0.02, 0.05, 0.07], [lean + side * 0.05, shoulder[1] + 0.085, shoulder[2], 0.075 * bulk, 0.135 * bulk], [lean + side * 0.15 * bulk, shoulder[1] - 0.09, shoulder[2] + 0.01, 0.045, 0.11 * bulk], [lean + side * 0.17 * bulk, shoulder[1] - 0.25, shoulder[2] + 0.02, 0.012, 0.03]], 13, 12));
        arm.push(sweep([[elbow[0], elbow[1] - 0.06, elbow[2] - 0.02, 0.045, 0.045], [elbow[0] + side * 0.02, elbow[1] + 0.05, elbow[2] - 0.12, 0.028, 0.03], [elbow[0] + side * 0.03, elbow[1] + 0.22, elbow[2] - 0.2, 0.001, 0.001]], 8, 8));
        arm.push(sweep([[elbow[0] + side * 0.07, elbow[1] - 0.1, elbow[2], 0.02, 0.03], [elbow[0] * 1.03 + side * 0.09 * bulk, elbow[1] - 0.24, elbow[2] + 0.02, 0.028, 0.055], [wrist[0] + side * 0.045, wrist[1] + 0.09, wrist[2] - 0.02, 0.01, 0.02]], 9, 8));
      }
      const hand = [wrist[0], wrist[1] - (quadruped ? 0.04 : 0.12), wrist[2] + 0.07];
      arm.push(sweep([[...wrist, 0.05, 0.045], [...hand, 0.1, 0.05], [hand[0], hand[1] - 0.07, hand[2] + 0.045, 0.06, 0.03]], 24, 14));
      for (let finger = 0; finger < 4; finger++) {
        const x = hand[0] + (finger - 1.5) * 0.052;
        const length = 0.22 + Math.sin(finger / 3 * Math.PI) * 0.065;
        arm.push(sweep([[x, hand[1] - 0.035, hand[2], 0.022, 0.019], [x + side * 0.016, quadruped ? 0.08 : hand[1] - length * 0.6, hand[2] + 0.12, 0.02, 0.016],
          [x + side * 0.012, quadruped ? 0.045 : hand[1] - length, hand[2] + 0.17, 0.013, 0.012], [x, quadruped ? 0.035 : hand[1] - length - 0.045, hand[2] + 0.24, 0.001, 0.001]], boss ? 26 : 14, 8,
          (p, c, t) => { const f = 1 + Math.cos(t * Math.PI * 6) * 0.17; p.sub(c).multiplyScalar(f).add(c); }));
      }
      if(ravager){
        // Extended armored scythe forearms: actual separate swept volumes,
        // never a Warrior recolor. Proportions remain interpretive.
        arm.push(sweep([[wrist[0],wrist[1],wrist[2],0.08,0.07],
          [wrist[0]+side*0.11,wrist[1]-0.13,wrist[2]+0.36,0.16,0.09],
          [wrist[0]+side*0.18,wrist[1]-0.23,wrist[2]+0.91,0.11,0.05],
          [wrist[0]+side*0.06,wrist[1]-0.1,wrist[2]+1.48,0.001,0.001]],
          52,18));
      }
      add(side < 0 ? 'arm-left' : 'arm-right', arm, 'body', shoulder);
    }
    tail.push(sweep([[0, hipY - 0.08, -0.23, 0.105, 0.12], [0.08, hipY - 0.3, -0.76, 0.1, 0.105], [0.24, hipY - 0.65, -1.4, 0.075, 0.075], [0.7, 0.75, -2.1, 0.06, 0.06], [1.2, 1.06, -2.75, 0.04, 0.04], [1.1, 1.6, -3.15, 0.018, 0.018]], boss ? 132 : 104, boss ? 17 : 14,
      (p, c, t) => { // Vertebrae, each with a short process on its back.
        const link = 0.5 + 0.5 * Math.cos(t * Math.PI * (boss ? 72 : 52)), over = p.y > c.y ? (p.y - c.y) ** 2 * 26 : 0; p.sub(c).multiplyScalar(0.86 + link * (0.26 + over)).add(c); }));
    tail.push(sweep([[1.115, 1.54, -3.09, 0.016, 0.018], [1.1, 1.61, -3.16, 0.06, 0.03], [1.04, 1.77, -3.34, 0.075, 0.018], [0.92, 1.94, -3.57, 0.001, 0.001]], 24, 12));
    if (crown) {
      const width = queen ? 1.97 : crusher ? 0.85 : 0.74;
      ridges.push(fanCrown(headY + (queen ? 0.12 : crusher ? 0.17 : 0.13), width, queen ? 2.35 : 1.05, queen));
      if (queen) core.push(sweep([[0, headY - 0.17, -0.26, 0.14, 0.14], [0, headY + 0.01, -0.4, 0.24, 0.19], [0, headY + 0.12, -0.53, 0.17, 0.14]], 24, 12));
    }
    if (queen) for (const side of [-1, 1]) {
      const smallArms = [];
      smallArms.push(sweep([[side * 0.2, chestY - 0.15, 0.34, 0.055, 0.055], [side * 0.38, chestY - 0.47, 0.52, 0.04, 0.04], [side * 0.31, chestY - 0.66, 0.75, 0.025, 0.025]], 32, 12));
      for (let finger = 0; finger < 3; finger++) smallArms.push(tendon([[side * 0.31 + (finger - 1) * 0.04, chestY - 0.66, 0.75], [side * 0.35 + (finger - 1) * 0.04, chestY - 0.81, 0.82]], 0.014, 12, 6));
      ridges.push(merged(smallArms));
    }
    if(carrier){
      // Six *empty* dorsal transport grooves. These are actual sculpted
      // surfaces, not six generated facehugger entities. Finite cargo must
      // come from already allocated battle IDs in a separate mechanic.
      const rack=[];
      for(const side of [-1,1])for(let slot=0;slot<3;slot++){
        const z=.02-slot*.34, y=[1.86,1.78,1.52][slot];
        rack.push(sweep([[side*0.20,y-0.16,z+0.12,.06,.05],
          [side*0.40,y+0.12,z,.08,.055],
          [side*0.40,y+0.40,z-0.16,.064,.036],
          [side*0.28,y+0.60,z-0.31,.002,.002]],34,14));
      }
      add('carrier-dorsal-transport',rack,'ridges');
    }
    if (kind === 'predalien') {
      for (const side of [-1, 1]) for (const row of [-1, 1]) jaw.push(sweep([[side * 0.17, headY - 0.18, 0.67, 0.045, 0.045], [side * 0.35, headY - 0.2 + row * 0.12, 0.85, 0.055, 0.045], [side * 0.3, headY - 0.2 + row * 0.22, 1.04, 0.03, 0.025], [side * 0.18, headY - 0.17 + row * 0.15, 1.1, 0.001, 0.001]], 24, 10));
      for (let dread = 0; dread < 11; dread++) {
        const a = dread / 10 * Math.PI;
        ridges.push(tendon([[Math.cos(a) * 0.3, headY - 0.1, -0.5], [Math.cos(a) * 0.5, headY - 0.4, -0.88], [Math.cos(a) * 0.55, headY - 0.85, -1.04], [Math.cos(a) * 0.62, headY - 1.2, -0.93]], 0.043, 24, 8, 0.08));
      }
    }
    if (own === 'grid') for (let scar = 0; scar < 8; scar++) jaw.push(tendon([[-0.285, headY + 0.07, -0.62 + scar * 0.105], [0, headY + 0.312 - Math.abs(scar - 3.5) * 0.004, -0.60 + scar * 0.105], [0.285, headY + 0.07, -0.62 + scar * 0.105]], 0.022, 14, 5));
    if (own !== kind) individualise(own, { core, ridges, jaw, head, dark, add, headY, chestY, hipY });
    if (kind === 'empress') for (const side of [-1, 1]) {
      const wing = [];
      const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.bezierCurveTo(side * 0.7, 1.1, side * 2.5, 1.8, side * 3.2, 1.2);
      shape.bezierCurveTo(side * 2.4, 0.9, side * 2.3, 0.3, side * 2.4, -0.25);
      shape.bezierCurveTo(side * 1.7, 0.2, side * 1.5, 0.1, side * 1.3, -0.55);
      shape.bezierCurveTo(side * 0.8, -0.1, side * 0.4, -0.15, 0, -0.65); shape.lineTo(0, 0);
      const membrane = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false, curveSegments: segments(32, 8) }); membrane.translate(side * 0.42, chestY + 0.2, -0.4); wing.push(membrane);
      for (let vein = 0; vein < 5; vein++) wing.push(tendon([[side * 0.42, chestY + 0.2, -0.4], [side * (1 + vein * 0.3), chestY + 0.7 + vein * 0.1, -0.37], [side * (1.5 + vein * 0.4), chestY + 0.1 + vein * 0.15, -0.4]], 0.025, 32, 8));
      add(side < 0 ? 'wing-left' : 'wing-right', wing, 'ridges', [side * 0.42, chestY + 0.2, -0.4]);
    }
    if (kind === 'spitter' || kind === 'boiler') {
      // Swollen sacs that show: at the throat and on the flanks for the one that spits, everywhere for the one that bursts.
      const glands = [], spots = kind === 'spitter' ? [[.17, .36, .10, .115], [.30, .20, .19, .095], [.20, .33, -.20, .12]] : [[.17, .34, .10, .10], [.27, .12, .24, .12], [.17, -.22, .24, .10], [.34, -.06, -.12, .13], [.20, .30, -.22, .12], [.14, -.62, .14, .11]];
      for (const side of [-1, 1]) for (const [x, y, z, r] of spots) glands.push(sweep(Array.from({ length: 7 }, (_, i) => { const t = i / 6 * Math.PI, w = Math.max(.004, Math.sin(t) * r); return [side * x, chestY + y - Math.cos(t) * r * 1.12, z, w, w]; }), 18, 12, (p, c, t, a) => { const f = 1 + .05 * Math.sin(a * 5 + t * 5); p.sub(c).multiplyScalar(f).add(c); }));
      add(kind === 'boiler' ? 'boil' : 'acid-glands', glands, 'gland');
    }
  }
  add('carapace', core, 'body'); add('cranium', head, 'skull'); add('ribs-and-tubes', ridges, 'ridges');
  add('teeth-and-claws', jaw, 'tooth'); add('mouth-cavities', dark, 'dark'); add('tail', tail, 'body', [0, 1.5, -0.3]);
  const scale = ({ queen: 1.85, imperial: 2.15, empress: 1.95, predalien: 1.85, offspring: 2.05,
    praetorian: 1.17, officer: 1.08, crusher: 1.38, runner: 1.2,
    carrier: 1.38, ravager: 1.52 })[kind] || 1; // A named boss is then brought to its own height by BossManager.
  return { parts, scale, features };
}
