/* Held hunter weapons, one builder per silhouette. Original shapes: no film prop was measured.
 *
 * Each weapon is one mesh whose groups name an owner material: 0 alloy, 1 leather, 2 plasma, 3 bone, 4 dark metal.
 * Blades are drawn along +Y with the cutting edge on +X, then laid forward with that edge down.
 * Guns and discs are drawn as held: +Z forward, +Y up. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { taperedSweep } from './HunterSculpt.js';

export const WEAPON_SLOTS = Object.freeze(['honed-alloy', 'leather', 'plasma', 'bone', 'gaskets']);
const ALLOY = 0, LEATHER = 1, GLOW = 2, BONE = 3, DARK = 4, TAU = Math.PI * 2;
// Length +Y goes forward, edge +X goes down and a little inward: the outer flat then catches the sky.
const FORWARD = new THREE.Matrix4().makeRotationZ(.4).multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0)));
const pointed = (t, share = .2) => Math.min(1, (1 - t) / share);
const lerp = THREE.MathUtils.lerp;

class Kit {
  parts = [[], [], [], [], []];
  put(slot, geometry, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry; if (flat !== geometry) geometry.dispose();
    flat.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...position), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(...scale)));
    this.parts[slot].push(flat); return this;
  }
  finish(matrix) {
    const slots = this.parts.map((list, slot) => ({ slot, list })).filter(({ list }) => list.length);
    const merged = slots.map(({ list }) => mergeGeometries(list, false)), geometry = mergeGeometries(merged, true);
    geometry.groups.forEach((group, index) => { group.materialIndex = slots[index].slot; });
    for (const part of [...this.parts.flat(), ...merged]) part.dispose();
    if (matrix) geometry.applyMatrix4(matrix);
    geometry.computeBoundingSphere(); return geometry;
  }
}
const rod = (top, bottom, length, sides = 14) => new THREE.CylinderGeometry(top, bottom, length, sides);
const rodZ = (front, back, length, sides = 14) => rod(front, back, length, sides).rotateX(Math.PI / 2);
const ring = (radius, tube, sides = 18) => new THREE.TorusGeometry(radius, tube, 6, sides).rotateX(Math.PI / 2);
const ringZ = (radius, tube, sides = 18) => new THREE.TorusGeometry(radius, tube, 6, sides);
const box = (x, y, z, radius = .02) => new RoundedBoxGeometry(x, y, z, 1, Math.min(radius, x / 3, y / 3, z / 3));
const ball = (x, y = x, z = x) => new THREE.SphereGeometry(1, 14, 10).scale(x, y, z);
const lathe = (points, sides = 32) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), sides);
const sweep = (points, radii, longitudinal = 20, radial = 8) => taperedSweep(points, radii, { longitudinal, radial });

// Cross sections: [across, thickness], counter-clockwise from the edge. A ground bevel and a groove catch light.
const DOUBLE = [[1, 0], [.5, .85], [.16, 1], [0, .45], [-.16, 1], [-.5, .85], [-1, 0], [-.5, -.85], [-.16, -1], [0, -.45], [.16, -1], [.5, -.85]];
const SINGLE = [[1, 0], [.3, .8], [.22, .95], [-.45, 1], [-.6, .7], [-.85, .7], [-1, .45], [-1, -.45], [-.85, -.7], [-.6, -.7], [-.45, -1], [.22, -.95], [.3, -.8]];

/** Thin blades have nearly parallel faces that mirror one dull patch of the world. Leaning their normals outward
 * separates the bevels, the flat and the edge, as real grinding marks do. */
function grind(geometry) {
  geometry.computeVertexNormals(); const normal = geometry.attributes.normal, n = new THREE.Vector3();
  for (let i = 0; i < normal.count; i++) { n.fromBufferAttribute(normal, i); n.z *= .3; n.normalize(); normal.setXYZ(i, n.x, n.y, n.z); }
  return geometry;
}

/** Ground blade. Stations: [y, centre x, half width, half thickness]. Facets stay flat, as ground metal does. */
function blade(stations, section = DOUBLE, teeth = 0) {
  const positions = [], uvs = [], count = section.length;
  const at = (s, c) => {
    const [y, x, width, thick] = stations[s], [across, up] = section[c % count];
    const bite = teeth && c % count === 0 && s && s < stations.length - 1 && s % 2 ? teeth : 0;
    return [x + across * width + bite, y, up * thick];
  };
  const face = (...points) => { for (const p of points) { positions.push(...p); uvs.push(p[0], p[1]); } };
  for (let s = 0; s < stations.length - 1; s++) for (let c = 0; c < count; c++) {
    const a = at(s, c), b = at(s, c + 1), d = at(s + 1, c), e = at(s + 1, c + 1); face(a, d, b, b, d, e);
  }
  for (const [s, flip] of [[0, false], [stations.length - 1, true]]) for (let c = 1; c < count - 1; c++) {
    const a = at(s, 0), b = at(s, c), d = at(s, c + 1); if (flip) face(a, d, b); else face(a, b, d);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return grind(geometry);
}
/** Samples a blade outline: width(t), bend(t) and thickness fall smoothly to the point. */
const shaped = (from, to, steps, width, bend = () => 0, thick = .028) => Array.from({ length: steps + 1 }, (_, i) => {
  const t = i / steps; return [lerp(from, to, t), bend(t), Math.max(.002, width(t)), Math.max(.002, thick * (1 - t * .55) * Math.min(1, (1 - t) * 9 + .06))];
});

/** Axe head growing out of the shaft toward +X, thick at the eye and sharp on a curved edge. */
function axeHead(length, up, down, { thick = .075, bow = .16, beard = 0 } = {}) {
  const U = 8, V = 14, positions = [], uvs = [], index = [];
  for (const side of [1, -1]) for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) {
    const u = i / U, v = j / V * 2 - 1, flare = lerp(.34, 1, u ** 1.7);
    const x = u * length * (1 - bow * v * v), y = v * (v > 0 ? up : down) * flare - beard * u ** 2 * Math.max(0, -v);
    const rim = Math.min(1, (1 - Math.abs(v)) * 5 + .25), edge = u > .78 ? (1 - u) / .22 * .5 : .5 + (1 - u) * .5;
    positions.push(x, y, side * thick * edge * rim); uvs.push(x, y);
    if (i < U && j < V) {
      const a = (side > 0 ? 0 : (U + 1) * (V + 1)) + i * (V + 1) + j, b = a + V + 1;
      if (side > 0) index.push(a, b, a + 1, a + 1, b, b + 1); else index.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const half = (U + 1) * (V + 1), rimPair = (a, b) => index.push(a, b, a + half, b, b + half, a + half);
  for (let i = 0; i < U; i++) { rimPair(i * (V + 1), (i + 1) * (V + 1)); rimPair((i + 1) * (V + 1) + V, i * (V + 1) + V); }
  const geometry = new THREE.BufferGeometry(); geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  const flat = geometry.toNonIndexed(); geometry.dispose(); return grind(flat);
}

function wrap(kit, from, to, radius, turns = 7) {
  kit.put(LEATHER, rod(radius, radius, to - from), [0, (from + to) / 2, 0]);
  for (let i = 0; i < turns; i++) kit.put(LEATHER, ring(radius + .002, .011, 14), [0, lerp(from, to, (i + .5) / turns), 0], [.22, 0, 0]);
  for (const y of [from, to]) kit.put(ALLOY, ring(radius + .006, .014, 14), [0, y, 0]);
}
function shaft(kit, from, to, radius, collars = []) {
  kit.put(DARK, rod(radius, radius, to - from), [0, (from + to) / 2, 0]);
  for (const y of collars) kit.put(ALLOY, lathe([[radius, -.06], [radius + .028, -.035], [radius + .028, .035], [radius, .06]], 14), [0, y, 0]);
}

const disc = (kit, inner, outer, thick) => kit.put(ALLOY, lathe([[inner, -thick * .5], [inner + .05, -thick], [outer * .72, -thick * .7], [outer, 0], [outer * .72, thick * .7], [inner + .05, thick], [inner, thick * .5], [inner, -thick * .5]], 48));
/** Flat curved blades around a disc, pointing with the spin. */
function petals(kit, count, slot, stations, radius, section = SINGLE, tilt = 0) {
  for (let i = 0; i < count; i++) kit.put(slot, blade(stations, section).rotateX(Math.PI / 2).translate(0, 0, radius).rotateY(tilt), [0, 0, 0], [0, i / count * TAU, 0]);
}

/** Receiver shared by the hand guns: a sculpted shell, a raked grip and a power cell that glows. */
function receiver(kit, length, radius, cell = true) {
  kit.put(ALLOY, lathe([[0, -.5], [.62, -.46], [.95, -.3], [1, 0], [.82, .28], [.7, .5], [0, .5]], 10).rotateX(Math.PI / 2), [0, .02, 0], [0, 0, 0], [radius * .82, radius * 1.12, length]);
  kit.put(DARK, box(radius * 1.2, .05, length * .72), [0, radius * 1.05, .02]);
  kit.put(LEATHER, box(.095, .34, .13, .03), [0, -.2, -length * .16], [-.3, 0, 0]);
  if (cell) for (const side of [-1, 1]) kit.put(GLOW, box(.018, .035, length * .4, .006), [side * radius * .8, .03, .02]);
}

const BUILD = {
  combistick(kit) {
    shaft(kit, -1.72, 1.72, .042, [-1.62, 1.62]);
    for (const sign of [-1, 1]) {
      kit.put(ALLOY, rod(.058, .058, .62), [0, sign * .92, 0]); for (const y of [.62, 1.22]) kit.put(ALLOY, ring(.062, .016), [0, sign * y, 0]);
      kit.put(GLOW, ring(.056, .009), [0, sign * .55, 0]);
      kit.put(ALLOY, blade(shaped(0, .78, 8, t => t < .3 ? lerp(.04, .1, t / .3) : .1 * (1 - (t - .3) / .7) ** .8), DOUBLE), [0, sign * 1.66, 0], [sign < 0 ? Math.PI : 0, 0, 0]);
    }
    wrap(kit, -.42, .42, .05, 9); return FORWARD;
  },
  combistick_crescent(kit) {
    shaft(kit, -1.5, 1.5, .044, [-1.36, -.62, .62, 1.36]); wrap(kit, -.42, .42, .052, 9);
    for (const sign of [-1, 1]) {
      const turn = [sign < 0 ? Math.PI : 0, 0, 0];
      for (const side of [0, Math.PI]) kit.put(ALLOY, blade(shaped(0, .82, 10, t => .105 * (1 - t) ** .7 + .004, t => -.02 + Math.sin(t * Math.PI * .62) * .34), SINGLE), [0, sign * 1.36, 0], [turn[0], side, 0]);
      kit.put(BONE, ball(.075, .1, .075), [0, sign * 1.4, 0]);
    }
    return FORWARD;
  },
  katana(kit) {
    kit.put(ALLOY, blade(shaped(.1, 2.28, 16, t => t < .93 ? .068 - t * .014 : .054 * (1 - t) / .07, t => -.17 * t * t, .024), SINGLE));
    kit.put(DARK, lathe([[0, -.02], [.15, -.02], [.165, 0], [.15, .02], [0, .02]], 8), [0, .08, 0]);
    wrap(kit, -.52, .05, .042, 11); kit.put(ALLOY, ball(.05, .045, .05), [0, -.54, 0]); return FORWARD;
  },
  broadsword(kit) {
    kit.put(ALLOY, blade(shaped(.05, 2.4, 14, t => t < .72 ? .16 - Math.sin(t / .72 * Math.PI) * .025 : .16 * (1 - (t - .72) / .28), undefined, .04)));
    for (const side of [-1, 1]) kit.put(ALLOY, sweep([[0, 0, 0], [side * .2, .02, 0], [side * .34, .16, 0]], [.062, .05, .008], 12));
    kit.put(BONE, box(.17, .13, .13, .04), [0, 0, 0]); wrap(kit, -.62, -.06, .048, 9);
    kit.put(BONE, ball(.075, .085, .075), [0, -.68, 0]); return FORWARD;
  },
  elder_sword(kit) {
    kit.put(ALLOY, blade(shaped(.06, 2.2, 14, t => (.085 + Math.sin(t * Math.PI * .92) * .05 - t * .06) * pointed(t), t => Math.sin(t * Math.PI) * -.06, .034)));
    for (let i = 0; i < 5; i++) kit.put(GLOW, box(.02, .07, .062, .006), [-.045 * Math.sin((i + 1) / 7 * Math.PI) - .01, .3 + i * .2, 0], [0, 0, i % 2 ? .5 : -.5]);
    for (const side of [-1, 1]) kit.put(BONE, sweep([[0, .02, 0], [side * .16, -.02, 0], [side * .23, .14, 0]], [.045, .036, .004], 12));
    wrap(kit, -.5, -.02, .044, 8); kit.put(BONE, ball(.07, .08, .06), [0, -.56, 0]);
    for (const side of [-1, 1]) kit.put(DARK, ball(.018), [.03, -.56, side * .05]); return FORWARD;
  },
  dual_swords(kit) {
    for (const side of [-1, 1]) {
      const lean = [side * .055, 0, 0], z = side * .1;
      kit.put(ALLOY, blade(shaped(.06, 1.78, 12, t => t < .7 ? .055 + t * .05 : .09 * (1 - (t - .7) / .3), t => .1 * t * t, .024), SINGLE), [0, 0, z], lean);
      kit.put(DARK, box(.2, .045, .07), [0, .04, z], lean); kit.put(LEATHER, rod(.036, .034, .36), [0, -.15, z], lean); kit.put(ALLOY, ball(.045), [0, -.35, z * .8]);
    }
    return FORWARD;
  },
  yautja_sword(kit) {
    kit.put(ALLOY, blade(shaped(.06, 2.2, 14, t => t < .8 ? .075 + t * .055 : .119 * (1 - (t - .8) / .2), t => -.03 + t * .05, .032), SINGLE));
    kit.put(ALLOY, blade(shaped(0, .34, 6, t => .05 * (1 - t) + .003, t => -.24 * t * t, .022), SINGLE), [-.05, 1.42, 0]);
    kit.put(DARK, box(.3, .06, .1), [0, .04, 0]); kit.put(ALLOY, sweep([[.13, .03, 0], [.17, -.16, 0], [.1, -.4, 0]], [.022, .02, .012], 12));
    wrap(kit, -.44, .01, .042, 8); kit.put(ALLOY, lathe([[0, -.07], [.055, -.04], [.055, .03], [0, .05]], 8), [0, -.47, 0]); return FORWARD;
  },
  yautja_sword_serrated(kit) {
    kit.put(ALLOY, blade(shaped(.08, 2.5, 26, t => t < .82 ? .13 + t * .05 : .171 * (1 - (t - .82) / .18), t => -.1 * t * t, .042), SINGLE, .075));
    for (let i = 0; i < 4; i++) kit.put(BONE, new THREE.ConeGeometry(.03, .2, 6), [-.2 - i * .02, .5 + i * .34, 0], [0, 0, .9]);
    kit.put(BONE, box(.38, .1, .13, .035), [0, .03, 0]); wrap(kit, -.66, -.02, .05, 11); kit.put(BONE, ball(.065, .09, .06), [0, -.72, 0]); return FORWARD;
  },
  single_scythe(kit) {
    shaft(kit, -.95, 1.28, .044, [-.9, 1.1]); wrap(kit, -.35, .3, .052, 8);
    kit.put(ALLOY, blade(shaped(-.12, 1.32, 14, t => .12 * (1 - t) ** .6 + .003, t => -.42 * t * t, .03), SINGLE), [0, 1.2, 0], [0, 0, -1.72]);
    kit.put(BONE, ball(.085, .13, .085), [0, 1.24, 0]); kit.put(ALLOY, new THREE.ConeGeometry(.04, .3, 6), [0, 1.42, 0]); return FORWARD;
  },
  alpha_sickle(kit) {
    kit.put(DARK, rod(.046, .05, .96), [0, .02, 0]); wrap(kit, -.44, .12, .054, 8); kit.put(BONE, ball(.07, .09, .07), [0, .5, 0]);
    const arc = Array.from({ length: 17 }, (_, i) => { const t = i / 16, a = -1.25 + t * 3.1; return [.5 + .62 * (1 + Math.sin(a) * .98) , .62 - Math.cos(a) * .58, t]; });
    // The blade itself follows the arc: a swept strip keeps the inner edge sharp.
    kit.put(ALLOY, hook(arc.map(([y, x, t]) => [x - .4, y - .02, .115 * (1 - t) ** .55 + .004]), .034)); return FORWARD;
  },
  maul(kit) {
    wrap(kit, -.3, .3, .052, 7);
    for (const sign of [-1, 1]) {
      const turn = [sign < 0 ? Math.PI : 0, 0, 0];
      kit.put(ALLOY, blade(shaped(0, 1.42, 12, t => t < .6 ? .1 + t * .17 : .202 * (1 - (t - .6) / .4) ** .8, undefined, .044)), [0, sign * .36, 0], turn);
      kit.put(DARK, box(.26, .1, .13, .03), [0, sign * .36, 0]);
    }
    return FORWARD;
  },
  glaive(kit) {
    shaft(kit, -1.7, 1.55, .044, [-1.6, -.5, .5, 1.42]); wrap(kit, -.4, .4, .052, 9);
    kit.put(ALLOY, blade(shaped(0, 1.3, 14, t => (.07 + Math.sin(Math.min(1, t * 1.15) * Math.PI * .8) * .13 - t * .09) * pointed(t, .35), t => .05 - .34 * t * t, .034), SINGLE), [0, 1.46, 0]);
    kit.put(ALLOY, blade(shaped(0, .32, 5, t => .05 * (1 - t) + .003, t => -.2 * t, .024), SINGLE), [-.05, 1.62, 0]);
    kit.put(BONE, ball(.07, .11, .07), [0, 1.46, 0]); kit.put(ALLOY, blade(shaped(0, .42, 5, t => .06 * (1 - t) + .003)), [0, -1.64, 0], [Math.PI, 0, 0]); return FORWARD;
  },
  trident(kit) {
    shaft(kit, -1.6, 1.48, .044, [-1.5, -.5, .5, 1.36]); wrap(kit, -.4, .4, .052, 9); kit.put(ALLOY, ball(.085, .12, .085), [0, 1.48, 0]);
    kit.put(ALLOY, blade(shaped(0, 1.02, 10, t => t < .7 ? .035 : t < .74 ? .085 : .085 * (1 - (t - .74) / .26))), [0, 1.5, 0]);
    for (const side of [-1, 1]) {
      kit.put(ALLOY, sweep([[0, 1.48, 0], [side * .24, 1.5, 0], [side * .32, 1.72, 0], [side * .29, 2.02, 0]], [.045, .042, .036, .03], 18));
      kit.put(ALLOY, blade(shaped(0, .36, 6, t => t < .15 ? .03 + t * .3 : .075 * (1 - (t - .15) / .85))), [side * .29, 1.98, 0], [0, 0, side * .05]);
    }
    kit.put(ALLOY, new THREE.ConeGeometry(.05, .26, 8), [0, -1.72, 0], [Math.PI, 0, 0]); return FORWARD;
  },
  norse_hammer(kit) {
    shaft(kit, -1.05, 1.02, .05, [-.98]); wrap(kit, -.5, .35, .058, 10);
    kit.put(DARK, box(.62, .42, .4, .05), [0, 1.18, 0]);
    for (const side of [-1, 1]) { kit.put(ALLOY, box(.17, .54, .5, .06), [side * .38, 1.18, 0]); kit.put(ALLOY, new THREE.CylinderGeometry(.14, .27, .1, 4), [side * .5, 1.18, 0], [0, Math.PI / 4, side * -Math.PI / 2], [1, 1, 1]); }
    for (const side of [-1, 1]) { kit.put(GLOW, box(.03, .22, .012, .004), [-.06, 1.18, side * .204], [0, 0, .5]); kit.put(GLOW, box(.03, .22, .012, .004), [.06, 1.18, side * .204], [0, 0, -.5]); kit.put(ALLOY, box(.06, .5, .02, .008), [0, .84, side * .058]); }
    kit.put(ALLOY, new THREE.ConeGeometry(.06, .16, 6), [0, 1.46, 0]); return FORWARD;
  },
  war_club(kit) {
    kit.put(DARK, lathe([[0, -.86], [.07, -.82], [.052, -.7], [.052, .3], [.09, .55], [.17, .8], [.21, 1.08], [.16, 1.32], [0, 1.4]], 14)); wrap(kit, -.6, .1, .058, 9);
    for (let row = 0; row < 4; row++) { kit.put(ALLOY, ring([.13, .175, .2, .19][row] + .012, .014, 20), [0, .7 + row * .19, 0]);
      for (let i = 0; i < 6; i++) { const a = (i + row * .5) / 6 * TAU, r = [.13, .175, .2, .17][row]; kit.put(BONE, new THREE.ConeGeometry(.035, .2, 6).rotateZ(-Math.PI / 2).translate(.08, 0, 0), [Math.cos(a) * r, .76 + row * .18, Math.sin(a) * r], [0, -a, .25]); } }
    return FORWARD;
  },
  war_club_skull(kit) {
    kit.put(BONE, lathe([[0, -.72], [.085, -.68], [.06, -.55], [.05, .1], [.06, .5], [.1, .66]], 12)); wrap(kit, -.42, .12, .058, 7);
    kit.put(BONE, ball(.27, .31, .23), [0, 1.0, 0]); kit.put(BONE, box(.25, .3, .28, .07), [.17, .82, 0]);
    for (const side of [-1, 1]) { kit.put(DARK, ball(.07, .062, .05), [.19, 1.02, side * .13]); kit.put(ALLOY, sweep([[-.08, 1.12, side * .16], [-.12, 1.3, side * .34], [.06, 1.5, side * .4]], [.06, .045, .004], 14)); }
    for (let i = 0; i < 5; i++) kit.put(ALLOY, new THREE.ConeGeometry(.024, .15, 6), [.33, .74, (i - 2) * .05], [0, 0, -1.9]);
    kit.put(ALLOY, ring(.115, .026), [0, .64, 0]); return FORWARD.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI));
  },
  shock_gauntlet(kit) {
    kit.put(DARK, lathe([[.13, -.55], [.17, -.5], [.18, .1], [.16, .3]], 16)); kit.put(LEATHER, ring(.172, .03), [0, -.36, 0]);
    for (const y of [-.2, -.02, .16]) { kit.put(GLOW, ring(.186, .014, 24), [0, y, 0]); kit.put(ALLOY, ring(.192, .022, 24), [0, y + .07, 0]); }
    kit.put(ALLOY, box(.4, .2, .3, .07), [0, .38, 0]);
    for (let i = 0; i < 4; i++) kit.put(ALLOY, new THREE.ConeGeometry(.045, .16, 6), [-.135 + i * .09, .54, 0]);
    for (const side of [-1, 1]) { kit.put(ALLOY, sweep([[side * .2, .1, 0], [side * .26, .42, 0], [side * .12, .82, 0]], [.036, .034, .01], 16)); kit.put(GLOW, ball(.034), [side * .12, .82, 0]); }
    return FORWARD;
  },
  viking_axe(kit) {
    shaft(kit, -.85, 1.42, .05, [-.8]); wrap(kit, -.45, .3, .058, 9);
    for (const side of [0, Math.PI]) kit.put(ALLOY, axeHead(.62, .46, .46), [0, 1.12, 0], [0, side, 0]);
    kit.put(DARK, box(.17, .44, .17, .04), [0, 1.12, 0]); for (const side of [-1, 1]) kit.put(GLOW, box(.02, .26, .01, .003), [0, 1.12, side * .088]);
    kit.put(ALLOY, blade(shaped(0, .36, 5, t => .06 * (1 - t) + .003)), [0, 1.36, 0]); return FORWARD;
  },
  viking_axe_bearded(kit) {
    kit.put(BONE, sweep([[-.06, -.62, 0], [.02, -.3, 0], [0, .3, 0], [-.02, .92, 0]], [.06, .048, .044, .05], 24, 10)); wrap(kit, -.4, .1, .056, 7);
    kit.put(ALLOY, axeHead(.6, .2, .3, { beard: .34, bow: .08, thick: .07 }), [0, .84, 0]); kit.put(DARK, box(.18, .3, .16, .04), [0, .82, 0]);
    kit.put(ALLOY, new THREE.ConeGeometry(.055, .34, 6), [-.22, .84, 0], [0, 0, Math.PI / 2]); return FORWARD;
  },
  plasma_whip(kit) {
    const at = t => { const a = -.6 + t * TAU * 1.6, r = .36 - t * .1; return [.02 + Math.sin(a) * r - .02, .34 - Math.cos(a) * r, .06 - t * .13]; };
    kit.put(LEATHER, rod(.05, .042, .46), [0, -.12, 0]); for (const y of [-.36, .12]) kit.put(ALLOY, lathe([[.03, -.05], [.07, -.02], [.07, .02], [.04, .05]], 12), [0, y, 0]);
    kit.put(DARK, sweep(Array.from({ length: 26 }, (_, i) => at(i / 25)), [.04, .036, .032, .026, .018], 90));
    for (let i = 0; i < 26; i++) { const t = (i + .5) / 26, a = at(t), b = at(t + .01), g = new THREE.ConeGeometry(.05 - t * .024, .085, 6);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize())); kit.put(i > 18 ? GLOW : ALLOY, g, a); }
    return new THREE.Matrix4();
  },
  compound_bow(kit) { bow(kit, .98, ALLOY, true); },
  compound_bow_recurve(kit) { bow(kit, .7, BONE, false); },
  crossbow(kit) {
    // Handheld bolt gun; the muzzle stays at z 1.13, where the bolt is born.
    kit.put(DARK, box(.17, .075, 1.42), [0, -.03, .38]); for (const x of [-.07, .07]) kit.put(ALLOY, box(.03, .045, 1.4, .01), [x, .03, .42]);
    for (let i = 0; i < 7; i++) kit.put(ALLOY, box(.19, .03, .035, .01), [0, -.055, -.12 + i * .17]);
    kit.put(ALLOY, rodZ(.012, .012, 1.3, 8), [0, .045, .45]); kit.put(ALLOY, new THREE.ConeGeometry(.03, .14, 6).rotateX(Math.PI / 2), [0, .045, 1.1]);
    for (const side of [-1, 1]) kit.put(BONE, sweep([[side * .06, 0, .78], [side * .3, .02, .74], [side * .46, .04, .52]], [.042, .034, .012], 16));
    for (const side of [-1, 1]) kit.put(LEATHER, sweep([[side * .45, .04, .53], [side * .2, .045, .24], [0, .045, -.02]], [.007, .007, .007], 8, 5));
    kit.put(LEATHER, box(.09, .32, .12, .03), [0, -.2, -.08], [-.28, 0, 0]); kit.put(BONE, box(.15, .12, .26, .04), [0, -.01, -.34]);
  },
  speargun(kit) {
    receiver(kit, .62, .13, false); kit.put(DARK, rodZ(.05, .06, .9), [0, .05, .62]); kit.put(ALLOY, rodZ(.016, .016, 1.3, 8), [0, .05, .82]);
    for (const x of [0, 1, 2]) kit.put(ALLOY, blade(shaped(0, .3, 5, t => .055 * (1 - t) + .002)).rotateX(Math.PI / 2), [0, .05, 1.42], [0, 0, x * TAU / 3]);
    for (const z of [.36, .64, .92]) kit.put(ALLOY, ringZ(.064, .014), [0, .05, z]);
    for (const side of [-1, 1]) kit.put(ALLOY, rodZ(.028, .028, .5), [side * .1, -.02, .36]); kit.put(GLOW, box(.05, .02, .16, .006), [0, .185, .02]);
  },
  plasma_pistol(kit) { receiver(kit, .52, .13); muzzle(kit, .26, .5, .085); },
  plasma_pistol_heavy(kit) {
    receiver(kit, .7, .19); muzzle(kit, .34, .66, .15); for (const side of [-1, 1]) { kit.put(ALLOY, blade(shaped(0, .62, 6, t => .07 * (1 - t) + .01, t => .08 * t, .02), SINGLE).rotateX(Math.PI / 2), [side * .17, .12, .16], [0, 0, side * .5]); kit.put(DARK, rodZ(.05, .05, .42), [side * .16, -.1, .32]); }
    kit.put(GLOW, rodZ(.06, .06, .12, 12), [0, .02, -.36]);
  },
  netgun(kit) {
    receiver(kit, .46, .14, false); kit.put(ALLOY, lathe([[.1, 0], [.12, .2], [.2, .42], [.235, .5], [.215, .5], [.17, .4], [0, .3]], 16).rotateX(Math.PI / 2), [0, .02, .18]);
    for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * TAU; kit.put(ALLOY, ball(.05), [Math.cos(a) * .13, .02 + Math.sin(a) * .13, .63]); }
    for (let i = -2; i <= 2; i++) { const l = Math.sqrt(.04 - (i * .07) ** 2) * 2; kit.put(LEATHER, rod(.007, .007, l, 5), [i * .07, .02, .6]); kit.put(LEATHER, rod(.007, .007, l, 5).rotateZ(Math.PI / 2), [0, .02 + i * .07, .6]); }
    kit.put(DARK, rodZ(.09, .09, .16), [0, -.12, .12]);
  },
  energy_flechette(kit) {
    receiver(kit, .7, .12); for (const [x, y] of [[0, .09], [-.06, 0], [.06, 0]]) { kit.put(DARK, rodZ(.026, .034, .95, 10), [x, y + .01, .74]); kit.put(GLOW, rodZ(.017, .017, .03, 8), [x, y + .01, 1.215]); }
    for (const z of [.44, .74, 1.04]) kit.put(ALLOY, lathe([[.09, -.02], [.12, -.02], [.12, .02], [.09, .02]], 3).rotateX(Math.PI / 2), [0, .035, z], [0, 0, 0]);
    kit.put(ALLOY, blade(shaped(0, .5, 6, t => .05 * (1 - t) + .008), SINGLE).rotateX(Math.PI / 2), [0, .2, -.2]);
  },
  eye_of_ra(kit) {
    kit.put(LEATHER, rodZ(.045, .045, .5), [0, 0, -.05]); kit.put(ALLOY, ringZ(.24, .04, 28), [0, .02, .52]); kit.put(ALLOY, ringZ(.15, .018, 24), [0, .02, .56]);
    kit.put(GLOW, ball(.1, .1, .07), [0, .02, .54]); kit.put(ALLOY, rodZ(.07, .05, .16), [0, .02, .26]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; kit.put(ALLOY, blade(shaped(0, i % 2 ? .16 : .28, 4, t => .035 * (1 - t) + .002, undefined, .014)), [Math.cos(a) * .26, .02 + Math.sin(a) * .26, .52], [0, 0, a - Math.PI / 2]); }
    for (const side of [-1, 1]) kit.put(ALLOY, sweep([[side * .05, .02, .26], [side * .17, .02, .34], [side * .23, .02, .5]], [.024, .022, .018], 12)); kit.put(ALLOY, ball(.06), [0, 0, -.32]);
  },
  engineer_gun(kit) {
    // Smooth, bone-like housing with a single long aperture.
    kit.put(BONE, sweep([[0, .02, -.46], [0, .06, -.1], [0, .05, .4], [0, .03, 1.0], [0, .02, 1.5]], [.08, .17, .15, .095, .07], 36, 14)); kit.put(DARK, sweep([[0, .19, -.2], [0, .23, .2], [0, .17, .8], [0, .11, 1.4]], [.02, .035, .03, .015], 26));
    for (let i = 0; i < 7; i++) kit.put(DARK, ringZ(.16 - i * .013, .013, 20), [0, .05 - i * .003, .28 + i * .13]);
    kit.put(GLOW, rodZ(.045, .045, .03, 14), [0, .02, 1.5]); kit.put(DARK, ringZ(.06, .016), [0, .02, 1.5]); kit.put(LEATHER, box(.1, .34, .13, .03), [0, -.2, -.1], [-.3, 0, 0]);
  },
  dual_blazer(kit) {
    receiver(kit, .56, .15); for (const side of [-1, 1]) { kit.put(DARK, rodZ(.05, .06, .72), [side * .12, .03, .56]); for (const z of [.42, .62, .82]) kit.put(ALLOY, ringZ(.062, .014), [side * .12, .03, z]);
      kit.put(ALLOY, lathe([[.05, 0], [.085, .05], [.075, .15], [.05, .15]], 12).rotateX(Math.PI / 2), [side * .12, .03, .9]); kit.put(GLOW, rodZ(.045, .045, .03, 12), [side * .12, .03, 1.02]); }
    kit.put(ALLOY, box(.2, .035, .3), [0, .12, .52]);
  },
  burner_rifle(kit) {
    receiver(kit, .72, .13, false); kit.put(DARK, rodZ(.05, .065, .8), [0, .04, .72]); kit.put(ALLOY, lathe([[.055, 0], [.1, .12], [.085, .26], [.11, .32], [.06, .3]], 14).rotateX(Math.PI / 2), [0, .04, 1.06]);
    for (const z of [.5, .62, .74, .86, .98]) kit.put(ALLOY, lathe([[.06, -.012], [.095, 0], [.06, .012]], 14).rotateX(Math.PI / 2), [0, .04, z]);
    kit.put(ALLOY, new THREE.CapsuleGeometry(.1, .34, 5, 14).rotateX(Math.PI / 2), [0, -.17, .3]); kit.put(LEATHER, sweep([[0, -.17, .54], [0, -.16, .74], [0, -.02, .84]], [.02, .02, .02], 12)); kit.put(GLOW, ball(.035), [0, .02, 1.36]);
  },
  smart_disc(kit) {
    disc(kit, .3, .64, .045); petals(kit, 6, ALLOY, shaped(0, .3, 6, t => .075 * (1 - t) + .003, t => .13 * t * t, .014), .58, SINGLE, .5);
    kit.put(GLOW, ring(.42, .011, 40), [0, .034, 0]); kit.put(GLOW, ring(.42, .011, 40), [0, -.034, 0]);
    kit.put(LEATHER, rodZ(.036, .036, .62, 10)); kit.put(DARK, lathe([[0, -.05], [.1, -.045], [.12, 0], [.1, .045], [0, .05]], 16));
  },
  smart_disc_saw(kit) {
    disc(kit, .2, .52, .06); petals(kit, 14, ALLOY, shaped(0, .25, 4, t => .062 * (1 - t) + .003, t => .1 * t, .02), .47, SINGLE, .1);
    for (let i = 0; i < 7; i++) kit.put(DARK, ball(.034, .066, .034), [Math.sin(i / 7 * TAU) * .36, 0, Math.cos(i / 7 * TAU) * .36]);
    kit.put(BONE, lathe([[0, -.08], [.14, -.07], [.2, 0], [.14, .07], [0, .08]], 14)); kit.put(LEATHER, ring(.2, .025, 24));
  },
  nanovibronic_disc(kit) {
    disc(kit, .46, .68, .036); petals(kit, 3, ALLOY, shaped(0, .5, 8, t => .1 * (1 - t) ** .8 + .003, t => .24 * t * t, .016), .55, SINGLE, .7);
    kit.put(GLOW, ring(.475, .02, 48)); for (let i = 0; i < 3; i++) { kit.put(DARK, rodZ(.024, .034, .46, 8).translate(0, 0, .23), [0, 0, 0], [0, i / 3 * TAU, 0]); }
    kit.put(ALLOY, lathe([[0, -.06], [.09, -.05], [.12, 0], [.09, .05], [0, .06]], 16)); kit.put(GLOW, ball(.045, .03, .045), [0, .06, 0]);
  },
  shuriken(kit) {
    petals(kit, 6, ALLOY, shaped(0, .72, 9, t => (.035 + Math.sin(t * Math.PI * .75) * .062 - t * .035) * pointed(t, .3), t => .17 * t * t - .02, .018), .12, SINGLE);
    kit.put(DARK, lathe([[.05, -.045], [.17, -.04], [.19, 0], [.17, .04], [.05, .045], [.05, -.045]], 24)); kit.put(ALLOY, ring(.15, .014, 24), [0, .04, 0]); kit.put(GLOW, ball(.035, .03, .035));
  },
  shuriken_triple(kit) {
    petals(kit, 3, ALLOY, shaped(0, .86, 12, t => .07 + Math.sin(t * Math.PI * .6) * .1 - t * .16, t => .34 * t * t - .03, .026), .08, SINGLE); kit.put(BONE, lathe([[0, -.06], [.13, -.05], [.17, 0], [.13, .05], [0, .06]], 18)); kit.put(LEATHER, ring(.165, .02, 20));
  }
};

/** A strip following a drawn arc, inner side sharp. Points: [x, y, half width]. */
function hook(points, thick) {
  const positions = [], uvs = [], rows = points.map(([x, y, width], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(points.length - 1, i + 1)], length = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / length, ny = (bx - ax) / length;
    const t = thick * (1 - i / points.length * .8); return SINGLE.map(([across, up]) => [x + nx * across * width, y + ny * across * width, up * t]);
  });
  const face = (...list) => { for (const p of list) { positions.push(...p); uvs.push(p[0], p[1]); } };
  for (let i = 0; i < rows.length - 1; i++) for (let c = 0; c < SINGLE.length; c++) { const n = (c + 1) % SINGLE.length; face(rows[i][c], rows[i][n], rows[i + 1][c], rows[i][n], rows[i + 1][n], rows[i + 1][c]); }
  for (let c = 1; c < SINGLE.length - 1; c++) face(rows[0][0], rows[0][c + 1], rows[0][c]);
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); return grind(geometry);
}
function muzzle(kit, from, length, radius) {
  kit.put(DARK, rodZ(radius * .62, radius * .8, length), [0, .03, from + length / 2 - .08]);
  for (let i = 0; i < 3; i++) kit.put(i === 1 ? GLOW : ALLOY, ringZ(radius * .86, radius * .17, 20), [0, .03, from + length * (.22 + i * .2)]);
  kit.put(ALLOY, lathe([[radius * .6, 0], [radius * 1.15, length * .1], [radius * .95, length * .32], [radius * .6, length * .32]], 16).rotateX(Math.PI / 2), [0, .03, from + length * .72]);
  kit.put(GLOW, rodZ(radius * .58, radius * .58, .02, 14), [0, .03, from + length]);
}
function bow(kit, reach, limb, cams) {
  for (const side of [-1, 1]) {
    kit.put(limb, sweep(cams ? [[0, side * .12, .1], [0, side * reach * .45, .235], [0, side * reach * .82, .02], [0, side * reach, -.16]]
      : [[0, side * .1, .1], [0, side * reach * .4, .19], [0, side * reach * .78, .1], [0, side * reach, .2]], [.052, .05, .036, cams ? .024 : .01], 26, 9));
    if (cams) kit.put(DARK, sweep([[0, side * .1, .16], [0, side * reach * .4, .31], [0, side * reach * .62, .244]], [.03, .026, .008], 14));
    if (cams) { kit.put(ALLOY, new THREE.TorusGeometry(.085, .018, 6, 18).rotateY(Math.PI / 2), [0, side * reach, -.16]); kit.put(ALLOY, box(.04, .05, .05), [0, side * reach, -.16]); }
    else kit.put(LEATHER, ring(.05, .014, 12), [0, side * reach * .42, .19]);
  }
  const back = cams ? -.24 : .06; kit.put(LEATHER, rod(.006, .006, reach * 2, 5), [0, 0, back]); if (cams) kit.put(LEATHER, rod(.005, .005, reach * 2, 5), [.02, 0, -.09]);
  kit.put(LEATHER, rod(.055, .055, .26, 12), [0, 0, .1]); kit.put(ALLOY, rodZ(.01, .01, 1.05, 6), [.045, .1, back + .5]); kit.put(ALLOY, blade(shaped(0, .16, 4, t => .032 * (1 - t) + .002, undefined, .01)).rotateX(Math.PI / 2), [.045, .1, back + 1.0]);
}

/** Geometry of a held weapon; unknown ids get the smart disc. */
export function createHunterWeaponGeometry(id) { const kit = new Kit(), matrix = (BUILD[id] ?? BUILD.smart_disc)(kit); return kit.finish(matrix); }
