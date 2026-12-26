/* Hands with a palm, knuckles, jointed fingers and an opposed thumb, closed on a handle or left open.
 * Frame of a grip: `along` runs with the handle, `out` goes from the handle to the palm, `front` where the fingers start. */
import * as THREE from 'three';
import { finer } from './SupportSculpt.js';

const V = (...v) => new THREE.Vector3(...v);
/** A closed strip of superellipses: each station is a centre, its half width along `across` and its half thickness. */
export function slab(stations, across, { radial = 12, rows = 8, power = 2.4 } = {}) {
  radial = finer(radial, 6); rows = finer(rows, stations.length - 1);
  const curve = new THREE.CatmullRomCurve3(stations.map(s => V(...s[0])), false, 'catmullrom', .4), P = [], U = [], I = [], point = V(), tangent = V(), side = V(...across).normalize(), thick = V();
  const size = (t, c) => { const f = t * (stations.length - 1), i = Math.min(stations.length - 2, Math.floor(f)), k = f - i, s = k * k * (3 - 2 * k); return stations[i][c] * (1 - s) + stations[i + 1][c] * s; };
  for (let row = 0; row <= rows; row++) {
    const t = row / rows; curve.getPoint(t, point); curve.getTangent(t, tangent); thick.crossVectors(tangent, side).normalize(); const wide = V().crossVectors(thick, tangent).normalize(), a = size(t, 1), b = size(t, 2);
    for (let k = 0; k <= radial; k++) {
      const angle = k / radial * Math.PI * 2, c = Math.cos(angle), s = Math.sin(angle), x = Math.sign(c) * Math.abs(c) ** (2 / power) * a, y = Math.sign(s) * Math.abs(s) ** (2 / power) * b;
      P.push(point.x + wide.x * x + thick.x * y, point.y + wide.y * x + thick.y * y, point.z + wide.z * x + thick.z * y); U.push(k / radial, t);
      if (row < rows && k < radial) { const p = row * (radial + 1) + k, q = p + radial + 1; I.push(p, p + 1, q, q, p + 1, q + 1); }
    }
  }
  for (const [t, start, flip] of [[0, 0, true], [1, rows * (radial + 1), false]]) {
    curve.getPoint(t, point); curve.getTangent(t, tangent); const tip = P.length / 3, round = Math.min(size(t, 1), size(t, 2)) * (flip ? -.7 : .7);
    P.push(point.x + tangent.x * round, point.y + tangent.y * round, point.z + tangent.z * round); U.push(.5, t);
    for (let k = 0; k < radial; k++) if (flip) I.push(start + k, tip, start + k + 1); else I.push(start + k, start + k + 1, tip);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
}

const LENGTHS = [.92, 1, .97, .84], THICK = [1, 1.04, 1, .88];
function finger(parts, skin, glove, points, along, r) {
  // Knuckle, middle joint and tip: the joints are wider than the phalanges between them.
  const cut = 2, at = (i, w, t = w) => [points[i].toArray(), r * w, r * t];
  parts.add(slab([at(0, 1.16), at(1, 1.05), at(cut, 1.12)], along, { radial: 8, rows: 4, power: 2.2 }), glove);
  parts.add(slab([at(cut, .98), at(3, .90), at(4, .97), at(5, .86), at(6, .62, .56)], along, { radial: 8, rows: 7, power: 2.1 }), skin);
}

/** A fist closed on a handle. mats: skin and glove (fingerless gloves; pass the skin twice for a bare hand). */
export function closedHand(parts, { skin, glove }, { center, along, out, front, reach, wrist, hand = 1, lift = 0 }) {
  const c = V(...center), A = V(...along), O = V(...out), F = V(...front), [ro, rf] = reach, r = .0185, w = V(...wrist);
  const on = (degrees, slide, gap = 0) => { const a = degrees * Math.PI / 180; return c.clone().addScaledVector(O, Math.cos(a) * (ro + r + gap)).addScaledVector(F, Math.sin(a) * (rf + r + gap)).addScaledVector(A, slide + lift); };
  // Wrist, heel, back of the hand, row of knuckles: one piece of leather.
  const heel = on(-38, 0, .012), back = on(8, 0, .014), knuckles = on(48, 0, .004), from = w.clone().lerp(heel, -.12);
  parts.add(slab([[from.toArray(), .050, .040], [w.clone().lerp(heel, .5).toArray(), .056, .038], [heel.toArray(), .068, .034], [back.toArray(), .078, .029], [knuckles.toArray(), .076, .021]], along, { radial: 14, rows: 10, power: 2.7 }), glove);
  const start = 44, turn = Math.min(150, 330 * .15 / Math.max(.09, (ro + rf) * 1.0 + .06)); // A finger has one length: it goes less far around a fat handle.
  for (let i = 0; i < 4; i++) {
    const slide = (1.5 - i) * .0365, span = turn * LENGTHS[i], points = [0, .16, .34, .52, .68, .85, 1].map((t, k) => on(start + span * t, slide * (1 - .06 * t), k === 0 ? .006 : k === 2 || k === 4 ? .003 : -.001));
    finger(parts, skin, glove, points, along, r * THICK[i]);
  }
  // The thumb leaves the heel and crosses to the other side of the handle.
  const thumb = [[-30, .040, .012], [-58, .062, .010], [-88, .066, .004], [-116, .058, .002], [-138, .044, 0]].map(([d, s, g]) => on(d, s * hand, g));
  parts.add(slab([[thumb[0].toArray(), .030, .028], [thumb[1].toArray(), .025, .023], [thumb[2].toArray(), .0225, .021]], along, { radial: 9, rows: 4, power: 2.2 }), glove);
  parts.add(slab([[thumb[2].toArray(), .0205, .019], [thumb[3].toArray(), .0205, .0175], [thumb[4].toArray(), .013, .011]], along, { radial: 9, rows: 4, power: 2.2 }), skin);
}

/** A hand at rest, half closed: it follows the forearm. direction: from wrist to fingers; palm: where the palm looks. */
export function openHand(parts, material, { wrist, direction, palm, side, curl = 1, r = .0185 }) {
  const D = V(...direction).normalize(), P = V(...palm).normalize(), S = V().crossVectors(D, P).normalize().multiplyScalar(side), w = V(...wrist), at = (d, s, p) => w.clone().addScaledVector(D, d).addScaledVector(S, s).addScaledVector(P, p);
  parts.add(slab([[at(-.05, 0, 0).toArray(), .052, .045], [at(.02, 0, 0).toArray(), .054, .038], [at(.09, .002, -.002).toArray(), .074, .034], [at(.165, 0, .004).toArray(), .076, .024]], S.toArray(), { radial: 14, rows: 8, power: 2.6 }), material);
  for (let i = 0; i < 4; i++) {
    const s = (1.5 - i) * .0365, long = .165 * LENGTHS[i], points = [at(.15, s, .002)]; let d = .15, p = .002, angle = .18 * curl;
    for (let k = 0; k < 6; k++) { angle += [.12, .22, .12, .3, .14, .2][k] * curl; d += Math.cos(angle) * long / 6; p += Math.sin(angle) * long / 6; points.push(at(d, s * (1 + .05 * k / 6), p)); }
    finger(parts, material, material, points, S.toArray(), r * THICK[i]);
  }
  parts.add(slab([[at(.02, .045, .012).toArray(), .026, .030], [at(.075, .086, .03).toArray(), .023, .024], [at(.12, .098, .05).toArray(), .021, .02], [at(.165, .092, .072).toArray(), .012, .012]], P.toArray(), { radial: 10, rows: 8, power: 2.2 }), material);
}
