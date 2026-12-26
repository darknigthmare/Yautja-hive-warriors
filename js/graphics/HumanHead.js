/* A human head as one sculpted, painted surface: skull, sockets, nose with wings, lips, jaw; then eyeballs under real
 * lids, brows, ears and cropped hair. Faces are invented types of an anonymous squad: nobody's likeness.
 * Units are those of the support bodies (a head is .46 tall); the origin is the middle of the head, +z the face. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { finer, getFineness, sweptLimb } from './SupportSculpt.js';

const { lerp, smoothstep, clamp } = THREE.MathUtils;
const bell = (v, center, width) => Math.exp(-(((v - center) / width) ** 2));
/* tone, lip, hair, eye: colours. jaw, cheek, nose, brow, lips, wide: proportions around 1. stubble, age: 0 to 1. */
export const HUMAN_FACES = Object.freeze([
  { tone: 0xb98d75, lip: 0xa0605a, hair: 0x3a2a1e, eye: 0x4f6a72, jaw: 1, cheek: 1, nose: 1, brow: 1, lips: 1, wide: 1, stubble: .55, age: .35 },
  { tone: 0x674636, lip: 0x643a35, hair: 0x14100e, eye: 0x2c1c12, jaw: 1.04, cheek: 1.1, nose: 1.3, brow: 1.05, lips: 1.45, wide: 1.03, stubble: .2, age: .2 },
  { tone: 0xcaa38d, lip: 0xb0685e, hair: 0x8a5a34, eye: 0x5f7a52, jaw: 1.12, cheek: .8, nose: .92, brow: 1.3, lips: .8, wide: 1.05, stubble: .8, age: .8 },
  { tone: 0xb08c69, lip: 0x996050, hair: 0x15120f, eye: 0x2e2015, jaw: .94, cheek: 1.25, nose: .84, brow: .75, lips: 1.05, wide: 1.04, stubble: .1, age: .15 },
  { tone: 0xc0937b, lip: 0xac5f58, hair: 0x4a2c1b, eye: 0x4a5a38, jaw: .84, cheek: 1.15, nose: .78, brow: .6, lips: 1.25, wide: .96, stubble: 0, age: .1 },
  { tone: 0x866149, lip: 0x7b4a42, hair: 0x1c1512, eye: 0x33241a, jaw: 1.06, cheek: .95, nose: 1.12, brow: 1.2, lips: 1.1, wide: 1, stubble: .9, age: .55 }
].map(Object.freeze));
export const EYE = Object.freeze({ x: .060, y: .020, radius: .0245 });
export const MOUTH_Y = -.106;
// Height, half width, front, back: the skull seen from the front and from the side.
const RINGS = [[-.226, .036, .108, .035], [-.214, .070, .130, .0], [-.185, .090, .139, -.035], [-.15, .106, .140, -.07], [-.11, .117, .139, -.105], [-.06, .127, .141, -.14],
  [0, .139, .143, -.17], [.05, .145, .143, -.187], [.10, .149, .147, -.193], [.15, .141, .131, -.18], [.19, .115, .094, -.146], [.215, .076, .048, -.102], [.23, .004, -.026, -.034]];
const ring = y => { let i = 0; while (i < RINGS.length - 2 && y > RINGS[i + 1][0]) i++; const a = RINGS[i], b = RINGS[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(c => lerp(a[c], b[c], t)); };

/** Relief of the face over its plain mask. Lips are apart: the landmark tests measure them against the skin under them. */
function relief(x, y, f, lips = true) {
  const a = Math.abs(x); let z = 0;
  z -= .034 * bell(a, EYE.x + .002, .034) * bell(y, EYE.y + .001, .025);
  z += .010 * f.brow * bell(y, .055 - a * .06, .015) * bell(a, .055, .046) - .004 * bell(a, 0, .014) * bell(y, .058, .016);
  if (y > -.075 && y < .06) { // Bridge, tip, wings.
    const down = clamp((.046 - y) / .088, 0, 1), under = smoothstep(y, -.066, -.046);
    z += f.nose ** .5 * (.012 + .036 * down ** 1.1) * under * smoothstep(-y, -.06, -.03) * bell(a, 0, .0125 + .0085 * down * f.nose);
    z += .021 * bell(a, .0215 * f.nose, .0095) * bell(y, -.045, .0125) - .012 * bell(a, .012 * f.nose, .0055) * bell(y, -.0575, .005);
  }
  z += .009 * f.cheek * bell(a, .092, .030) * bell(y, -.022, .028) - .006 * f.cheek * bell(a, .088, .022) * bell(y, -.09, .032);
  z += .011 * bell(a, 0, .046) * bell(y, -.105, .036) - .003 * bell(a, 0, .006) * bell(y, -.078, .012);
  const fold = a - (.031 + (-.045 - y) * .34); if (y < -.04 && y > -.13) z -= (.0025 + .0035 * f.age) * bell(fold, 0, .006) * smoothstep(-y, .04, .06);
  z -= .006 * bell(a, 0, .034) * bell(y, -.137, .011); z += .012 * f.jaw * bell(a, 0, .030 * f.jaw) * bell(y, -.183, .026);
  z -= .003 * f.age * bell(a, .056, .03) * bell(y, -.018, .006) + .0015 * f.age * Math.sin(y * 420) * smoothstep(y, .07, .09) * smoothstep(-a, -.08, -.03);
  if (lips) z += lipRelief(a, y, f);
  return z;
}
const LIP = .037;
function lipRelief(a, y, f) {
  if (a > LIP + .006) return 0; const taper = Math.sqrt(Math.max(0, 1 - (a / LIP) ** 2)), up = .0105 * f.lips ** .5, bow = 1 - .35 * bell(a, 0, .006);
  return taper * (.0095 * bell(y, MOUTH_Y + up * .72 * bow, up * .55) + .011 * bell(y, MOUTH_Y - up * .85, up * .7)) - .006 * bell(y, MOUTH_Y, .0028) * smoothstep(-a, -LIP - .004, -LIP + .008);
}
/** How far the face reaches at (x, y), without its lips when asked. */
export function faceDepth(x, y, face = HUMAN_FACES[0], lips = true) {
  const [w, front] = ring(y), wide = w * face.wide, seat = .02 * smoothstep(-y, .1, .22) - .02;
  const t = clamp(Math.abs(x) / wide, 0, .999); return seat + (front - seat) * (1 - t ** 2.35) ** (1 / 2.35) + relief(x, y, face, lips);
}

/** hair: 'crop' (short cut), 'none' (bald or a mask). lidded = false leaves the sockets empty for other eyes. */
function skull(face, { hair = 'crop', paint = true, helmet = false }) {
  const columns = finer(60, 18), rows = finer(46, 17), positions = [], colors = [], uvs = [], index = [];
  const skin = new THREE.Color(face.tone), lip = new THREE.Color(face.lip), hairColor = new THREE.Color(face.hair), out = new THREE.Color(), other = new THREE.Color();
  // Rows gather between the chin and the brow; columns gather on the face.
  const heights = Array.from({ length: rows + 1 }, (_, i) => { const t = i / rows; return t < .8 ? lerp(-.226, .085, (t / .8)) : lerp(.085, .23, ((t - .8) / .2) ** .85); });
  for (let row = 0; row <= rows; row++) for (let column = 0; column <= columns; column++) {
    const u = column / columns * 2 - 1, angle = Math.PI * (Math.abs(u) < .62 ? u * .62 : Math.sign(u) * lerp(.62 * .62, 1, (Math.abs(u) - .62) / .38)); // 0 is the face
    let y = heights[row]; const [w, front, back] = ring(y), seat = .02 * smoothstep(-y, .1, .22) - .02, jaw = lerp(1, face.jaw, smoothstep(-y, .05, .15));
    const c = Math.cos(angle), s = Math.sin(angle), e = c > 0 ? 2.35 : 2, dome = helmet ? 1 - .2 * smoothstep(y, .085, .16) : 1, k = dome * (Math.abs(s) ** e + Math.abs(c) ** e) ** (-1 / e);
    let x = s * k * w * face.wide * jaw, z = seat + c * k * (c > 0 ? front - seat : seat - back);
    if (c > 0) z += relief(x / jaw, y, face) * smoothstep(c, .0, .35);
    y += .10 * smoothstep(-y, .11, .226) * smoothstep(-z, -.10, .03); // The jaw line climbs to the ear, the throat stays open to the neck.
    if (helmet) y = Math.min(y, .2 + (y - .2) * .2);
    const a = Math.abs(x), grain = Math.sin(x * 310 + y * 170) * Math.sin(y * 260 - z * 190) * .5 + .5;
    out.copy(skin);
    if (paint) {
      const blood = .5 * bell(a, .075, .035) * bell(y, -.03, .03) + .6 * bell(a, 0, .02) * bell(y, -.045, .02) + .3 * bell(a, 0, .05) * bell(y, .09, .03);
      out.multiply(other.setRGB(1 + blood * .10, 1 - blood * .16, 1 - blood * .16));
      out.multiplyScalar(1 - .34 * bell(a, EYE.x, .034) * bell(y, EYE.y - .004, .021) - .10 * face.age * bell(a, EYE.x, .03) * bell(y, -.012, .01));
      if (c > 0) out.multiplyScalar(1 - .75 * bell(a, .0125 * face.nose, .006) * bell(y, -.057, .0055) - .18 * bell(a, 0, .03) * bell(y, -.135, .008));
      const beard = face.stubble * smoothstep(-y, .066, .095) * smoothstep(z, -.05, .02) * (1 - .8 * bell(a, 0, .02) * bell(y, -.128, .01)) * (.65 + grain * .35) + face.stubble * .6 * bell(y, -.077, .009) * smoothstep(-a, -.045, -.025) * smoothstep(c, 0, .3);
      out.lerp(hairColor, clamp(beard * .42, 0, .5));
      if (c > 0 && a < LIP + .002) {
        const up = .0105 * face.lips ** .5, taper = Math.sqrt(Math.max(0, 1 - (a / (LIP + .002)) ** 2)), t = y - MOUTH_Y, inside = t > 0 ? smoothstep(-t, -up * 1.5 * taper - .001, -up * 1.3 * taper) : smoothstep(t, -up * 1.75 * taper - .001, -up * 1.5 * taper);
        out.lerp(lip, inside * (.75 - .35 * (1 - getFineness())) * Math.min(1, taper * 2)); out.multiplyScalar(1 - .72 * bell(t, 0, .0032) * Math.min(1, taper * 2.5));
      }
    }
    if (hair === 'crop') {
      // Hairline: temple, in front of the ear, around it, nape.
      const line = z > .06 ? .118 - .35 * Math.max(0, a - .075) : z > .02 ? lerp(-.03, .09, smoothstep(z, .02, .06)) : z > -.05 ? .03 : -.085;
      const cover = smoothstep(y, line - .008, line + .012); if (cover > 0) {
        const length = Math.hypot(x, y - .02, z) || 1, lift = cover * (.009 + .004 * grain + .010 * smoothstep(y, .1, .2)) * dome ** 6; x += x / length * lift; y += (y - .02) / length * lift; z += z / length * lift;
        out.lerp(other.copy(hairColor).multiplyScalar(.7 + grain * .6), cover * .94);
      }
    }
    positions.push(x, y, z); colors.push(out.r, out.g, out.b); uvs.push(column / columns, row / rows);
    if (row < rows && column < columns) { const p = row * (columns + 1) + column, q = p + columns + 1; index.push(p, p + 1, q, q, p + 1, q + 1); }
  }
  return shape(positions, colors, uvs, index, columns);
}
function shape(positions, colors, uvs, index, seam = 0) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  if (seam) { // Both sides of the seam behind the head share their light.
    const n = geometry.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
    for (let i = 0; i + seam < n.count; i += seam + 1) { v.fromBufferAttribute(n, i).add(w.fromBufferAttribute(n, i + seam)).normalize(); n.setXYZ(i, ...v); n.setXYZ(i + seam, ...v); }
  }
  return geometry;
}
const tinted = (geometry, color) => { const c = new THREE.Color(color), n = geometry.attributes.position.count, values = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(values, i * 3); geometry.setAttribute('color', new THREE.BufferAttribute(values, 3)); return geometry; };

/** A ball looking forward, its iris painted by angle, and two lids wrapped on it. */
function eye(side, face, { lids = true } = {}) {
  const { radius: r } = EYE, cx = side * EYE.x, cz = eyeSeat(face), parts = [], white = new THREE.Color(0xb9b0a4), iris = new THREE.Color(face.eye), c = new THREE.Color();
  const steps = finer(14, 8), rings = [0, .19, .26, .50, .57, .9, 1.35], positions = [], colors = [], uvs = [], index = [];
  rings.forEach((polar, i) => { for (let k = 0; k <= steps; k++) {
    const a = k / steps * Math.PI * 2, bulge = polar < .5 ? 1.03 : 1; positions.push(cx + Math.sin(polar) * Math.cos(a) * r * bulge, EYE.y + Math.sin(polar) * Math.sin(a) * r * bulge, cz + Math.cos(polar) * r * bulge);
    c.copy(i < 2 ? new THREE.Color(0x050505) : i < 4 ? iris : white); if (i === 3) c.multiplyScalar(.45); if (i > 4) c.multiplyScalar(.82);
    if (i === 2 && Math.abs(a - 1.9) < .5) c.setRGB(.95, .95, .95); // The light caught by the cornea.
    colors.push(c.r, c.g, c.b); uvs.push(k / steps, polar);
    if (i + 1 < rings.length && k < steps) { const p = i * (steps + 1) + k, q = p + steps + 1; index.push(p, q, p + 1, q, q + 1, p + 1); }
  } });
  parts.push(shape(positions, colors, uvs, index));
  if (lids) for (const upper of [1, -1]) {
    const P = [], C = [], U = [], I = [], across = finer(10, 6), tone = new THREE.Color(face.tone), lash = new THREE.Color(0x1b1310), radii = [1.045, 1.13, 1.12, .98];
    for (let i = 0; i <= across; i++) {
      const t = i / across * 2 - 1, az = t * 1.12, open = Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.2)), edge = upper > 0 ? .02 + .23 * open - .05 * t * side : -.02 - .27 * open;
      for (let j = 0; j < 4; j++) {
        const el = edge + upper * [0, .07, .42, 1.0][j], d = r * radii[j]; P.push(cx + Math.sin(az) * Math.cos(el) * d, EYE.y + Math.sin(el) * d, cz + Math.cos(az) * Math.cos(el) * d);
        c.copy(tone).multiplyScalar([.55, .92, .74, .8][j]); if (j === 0 && upper > 0) c.lerp(lash, .8); if (j === 0 && upper < 0) c.setRGB(tone.r * .75, tone.g * .45, tone.b * .42); C.push(c.r, c.g, c.b); U.push(i / across, j / 3);
        if (i < across && j < 3) { const p = i * 4 + j; if (upper > 0) I.push(p, p + 4, p + 1, p + 4, p + 5, p + 1); else I.push(p, p + 1, p + 4, p + 4, p + 1, p + 5); }
      }
    }
    parts.push(shape(P, C, U, I));
  }
  return parts;
}
const eyeSeat = face => faceDepth(EYE.x, EYE.y, face, false) + .017 - EYE.radius;

function ear(side, face) {
  // A shell folded over itself: the rim, the hollow and the lobe come from one strip bent around the opening.
  const around = finer(16, 9), profile = [[0, 0, .2], [.45, .004, .55], [.72, -.004, .62], [.9, .012, .95], [1, .010, .9], [.93, -.004, .7]], P = [], C = [], U = [], I = [], tone = new THREE.Color(face.tone), c = new THREE.Color();
  for (let i = 0; i <= around; i++) {
    const a = i / around * Math.PI * 2, high = Math.sin(a), wide = .026 + .006 * high, tall = high > 0 ? .046 : .043;
    profile.forEach(([radius, out, light], j) => {
      const flat = radius * wide * Math.cos(a) * (high < -.3 ? .75 : 1); P.push(side * (.139 * face.wide + .004 + out * 1.1 + .010 * (Math.cos(a) < 0 ? 1 : .2) * radius), -.012 + radius * tall * high, -.018 + flat - .006 * high);
      c.copy(tone).multiplyScalar(light); c.r = Math.min(1, c.r * 1.06); C.push(c.r, c.g, c.b); U.push(i / around, j / 5);
      if (i < around && j < 5) { const p = i * 6 + j; if (side > 0) I.push(p, p + 1, p + 6, p + 6, p + 1, p + 7); else I.push(p, p + 6, p + 1, p + 6, p + 7, p + 1); }
    });
  }
  return shape(P, C, U, I);
}

function brow(side, face) {
  const at = (x, y, r) => [side * x, y, faceDepth(x, y, face) + .001, r, .0035];
  return tinted(sweptLimb([at(.026, .050, .005), at(.052, .0565, .0065 * face.brow ** .5), at(.080, .055, .005), at(.100, .045, .002)], 6, 7), new THREE.Color(face.hair).multiplyScalar(.8));
}

/** The whole head in one vertex-coloured geometry. Same number of points for every face at a given fineness. */
export function humanHeadGeometry(face = HUMAN_FACES[0], { hair = 'crop', ears = true, eyes = true, brows = true, paint = true, helmet = false } = {}) {
  const light = getFineness() < .4, parts = [skull(face, { hair, paint, helmet })];
  if (ears) parts.push(ear(-1, face), ear(1, face));
  if (eyes) for (const side of [-1, 1]) parts.push(...eye(side, face, { lids: !light }));
  if (brows && !light) parts.push(brow(-1, face), brow(1, face));
  const merged = mergeGeometries(parts); parts.forEach(part => part.dispose()); return merged;
}
export function headLandmarks(face, center) {
  const [cx, cy, cz] = center, marks = [-1, 1].map(side => { const surface = faceDepth(EYE.x, EYE.y, face, false); return { kind: 'eye', side, surface: [cx + side * EYE.x, cy + EYE.y, cz + surface], position: [cx + side * EYE.x, cy + EYE.y, cz + surface + .017] }; });
  const y = MOUTH_Y - .009 * face.lips ** .5; marks.push({ kind: 'mouth', surface: [cx, cy + y, cz + faceDepth(0, y, face, false)], position: [cx, cy + y, cz + faceDepth(0, y, face)] }); return marks;
}
