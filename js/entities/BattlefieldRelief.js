/* Ground that rises and sinks: mounds, craters and trenches one really walks on, hides behind and shoots over.
 *
 * One height function per piece is the only truth: the mesh is built from it, feet stand on it, shots and sight stop on
 * it. Pieces take the free ground of a front, off its roads and objective, so no strategic route ever climbs one.
 * Original level design in game units: no measured film location. */
import * as THREE from 'three';
import { projectGroundUV } from '../graphics/EnvironmentDetails.js';

const smooth = (a, b, value) => { const t = Math.max(0, Math.min(1, (value - a) / (b - a))); return t * t * (3 - 2 * t); };
/** half: half sizes [along, across]; height: metres at a local point, exactly 0 on and beyond the outline. */
const PIECES = {
  mound: { half: [12, 9], top: 2.8, height: (u, v) => 2.8 * (1 - smooth(.12, 1, Math.hypot(u / 12, v / 9))) },
  // Brought there, on ground nobody digs: snow blown over paving, earth and slag tipped on a yard.
  drift: { half: [13, 8], top: 2.4, cover: 'snow', height: (u, v) => { const w = v - 1.6 * Math.sin(u * .2); return 2.4 * (1 - smooth(.1, .8, Math.hypot(u / 13, w / 8))) * (.88 + .12 * Math.sin(u * .55 + 1)); } },
  heap: { half: [10, 9], top: 3, cover: 'earth', height: (u, v) => 3 * (1 - smooth(.05, .97, Math.hypot(u / 10, v / 9))) * (.86 + .09 * Math.sin(u * 1.1) * Math.cos(v * .9) + .05 * Math.sin(u * 2.3 + v * 1.7)) },
  crater: { half: [8.5, 8.5], top: .9, dug: true, height: (u, v) => { const r = Math.hypot(u, v) / 8.5; return r < .62 ? -1.5 + 2.4 * smooth(.1, .62, r) : .9 * (1 - smooth(.62, 1, r)); } },
  trench: { half: [15, 6.4], top: .75, dug: true, height: (u, v) => {
    const ends = 1 - smooth(9, 14.5, Math.abs(u)), across = Math.abs(v - .8 * Math.sin(u * .45) * ends);
    return ends * (across < 1.2 ? -1.5 : across < 3.2 ? -1.5 + 2.25 * (across - 1.2) / 2 : across < 3.7 ? .75 : .75 * (1 - smooth(3.7, 5.5, across))); },
    // Firing step: where a rifle rests on the parapet while the body stays below it.
    posts: [-6, -2, 2, 6].flatMap(u => [-1, 1].map(side => [u, .8 * Math.sin(u * .45) + side * 1.7])) }
};
/** Behind a crest, all around: low enough to hide the body, high enough to rest a rifle on it. */
for (const shape of [PIECES.mound, PIECES.drift, PIECES.heap]) shape.posts = Array.from({ length: 8 }, (_, i) => {
  const u = Math.cos(i * Math.PI / 4), v = Math.sin(i * Math.PI / 4); let far = 1; while (far < 12 && shape.height(u * far, v * far) > shape.top * .42) far += .1; return [u * far, v * far];
});
/** One list per front, in the order of the fronts. Only maps whose fronts stand on open earth, sand or snow. Flat on
 * purpose: ships, stations and docks (LD-11, 14, 20, 22, 28) and paved towns (LD-18, 21, 26, 29). */
export const RELIEF_MAPS = Object.freeze({
  'LD-30': [['trench', 'mound', 'crater'], ['trench', 'mound', 'trench', 'crater'], ['trench', 'mound', 'crater', 'mound']],
  'LD-32': [['trench', 'mound', 'crater'], ['trench', 'mound', 'crater', 'trench'], ['trench', 'crater', 'mound', 'trench']],
  'LD-23': [['mound', 'crater'], ['crater', 'mound', 'crater', 'mound'], ['mound', 'crater', 'mound', 'crater']],
  // Paved with great slabs, nobody digs here: the wind has laid drifts across the approaches.
  'LD-12': [['drift', 'drift'], ['drift', 'drift', 'drift'], ['drift', 'drift', 'drift'], ['drift', 'drift', 'drift']],
  // Ravines and embankments of a convoy road; one ambush trench over the middle of it.
  'LD-15': [['mound', 'mound'], ['trench', 'mound', 'crater', 'mound'], ['mound', 'crater', 'mound']],
  'LD-16': [['drift', 'drift'], ['drift', 'drift', 'drift'], ['drift', 'drift', 'drift']],
  // A plateau under truce: hillocks only, nobody has dug or shelled it.
  'LD-17': [['mound'], ['mound', 'mound', 'mound'], ['mound', 'mound']],
  'LD-24': [['drift', 'drift'], ['drift', 'drift'], ['drift', 'drift', 'drift'], ['drift', 'drift', 'drift']],
  // Yards of plate and concrete: spoil heaps of the works, earth banks of an outpost, never a pit.
  'LD-19': [['heap', 'heap'], ['heap', 'heap', 'heap'], ['heap', 'heap']],
  'LD-25': [['heap', 'heap'], ['heap', 'heap'], ['heap', 'heap', 'heap'], ['heap', 'heap']],
  'LD-27': [['heap', 'heap'], ['heap', 'heap', 'heap'], ['heap', 'heap']],
  // Hunting ground: hillocks and pits; no soldier dug here.
  'LD-31': [['mound', 'crater'], ['mound', 'crater', 'mound'], ['mound', 'mound', 'crater']],
  'LD-33': [['mound', 'mound'], ['crater', 'mound', 'mound'], ['crater', 'mound', 'crater']],
  // Volcanic basin, sunken by the hive.
  'LD-34': [['mound', 'crater'], ['crater', 'mound', 'mound'], ['crater', 'mound', 'crater', 'mound'], ['trench', 'mound', 'crater']]
});

export class BattlefieldRelief {
  constructor() { this.pieces = []; this.posts = []; }

  add(kind, x, z, turn) {
    const shape = PIECES[kind], c = Math.cos(turn), s = Math.sin(turn), reach = Math.hypot(...shape.half), piece = { kind, x, z, turn, c, s, shape, reach };
    this.pieces.push(piece);
    for (const [u, v] of shape.posts ?? []) this.posts.push({ x: x + u * c + v * s, z: z - u * s + v * c });
    return piece;
  }

  /** Height of the ground, or 0 on the plain. */
  heightAt(x, z) {
    for (const { x: px, z: pz, c, s, shape, reach } of this.pieces) {
      const dx = x - px, dz = z - pz; if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
      const u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) < shape.half[0] && Math.abs(v) < shape.half[1]) return shape.height(u, v);
    }
    return 0;
  }

  /** First point where a shot or a look enters the ground of this piece. */
  trace(piece, from, to) {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, length = Math.hypot(dx, dy, dz); if (length < 1e-6 || Math.min(from.y, to.y) > piece.shape.top) return null;
    let low = 0, high = 1; // Only the part of the segment above the piece's outline.
    for (const [start, delta, half] of [[(from.x - piece.x) * piece.c - (from.z - piece.z) * piece.s, dx * piece.c - dz * piece.s, piece.shape.half[0]], [(from.x - piece.x) * piece.s + (from.z - piece.z) * piece.c, dx * piece.s + dz * piece.c, piece.shape.half[1]]]) {
      if (Math.abs(delta) < 1e-9) { if (Math.abs(start) > half) return null; continue; }
      const a = (-half - start) / delta, b = (half - start) / delta; low = Math.max(low, Math.min(a, b)); high = Math.min(high, Math.max(a, b));
    }
    if (low >= high) return null;
    const under = t => from.y + dy * t < this.heightAt(from.x + dx * t, from.z + dz * t) - .04, steps = Math.max(1, Math.ceil((high - low) * length / .4));
    let before = low;
    for (let i = 0; i <= steps; i++) {
      const t = low + (high - low) * i / steps; if (!under(t)) { before = t; continue; }
      let a = before, b = t; for (let k = 0; k < 5; k++) { const m = (a + b) / 2; if (under(m)) b = m; else a = m; }
      const x = from.x + dx * b, z = from.z + dz * b, e = .2;
      return { t: b, distance: b * length, point: new THREE.Vector3(x, from.y + dy * b, z), normal: new THREE.Vector3(this.heightAt(x - e, z) - this.heightAt(x + e, z), 2 * e, this.heightAt(x, z - e) - this.heightAt(x, z + e)).normalize() };
    }
    return null;
  }
}

/** The plain gives way where the ground is dug. The plane is only not drawn there: nothing else reads it. */
function openGround(material, pits) {
  const before = Object.hasOwn(material, 'onBeforeCompile') ? material.onBeforeCompile : null, key = Object.hasOwn(material, 'customProgramCacheKey') ? material.customProgramCacheKey() : '';
  const at = { value: pits.map(({ x, z, c, s }) => new THREE.Vector4(x, z, c, s)) }, size = { value: pits.map(({ shape }) => new THREE.Vector2(...shape.half)) };
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer); shader.uniforms.uPitAt = at; shader.uniforms.uPitSize = size;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPitAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vPitAt = (modelMatrix * vec4(position, 1.)).xz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vPitAt; uniform vec4 uPitAt[${pits.length}]; uniform vec2 uPitSize[${pits.length}];`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      for (int i = 0; i < ${pits.length}; i++) { vec2 d = vPitAt - uPitAt[i].xy; if (all(lessThan(abs(vec2(d.x * uPitAt[i].z - d.y * uPitAt[i].w, d.x * uPitAt[i].w + d.y * uPitAt[i].z)), uPitSize[i] - .02))) discard; }`);
  };
  material.customProgramCacheKey = () => `${key}|pits-${pits.length}`; material.needsUpdate = true;
}

/** One grid per piece in world metres, so that patches and puddles of the plain run across it. */
function pieceGeometry(relief, { x, z, turn, shape }, cover = shape.cover) {
  const [hu, hv] = shape.half, cell = cover ? .4 : .6, geometry = new THREE.PlaneGeometry(hu * 2, hv * 2, Math.round(hu * 2 / cell), Math.round(hv * 2 / cell)).rotateX(-Math.PI / 2).rotateY(turn).translate(x, 0, z), p = geometry.attributes.position, n = geometry.attributes.normal, size = cover ? 4 : 3, colors = new Float32Array(p.count * size), e = .3;
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i), pz = p.getZ(i), h = relief.heightAt(px, pz), nx = relief.heightAt(px - e, pz) - relief.heightAt(px + e, pz), nz = relief.heightAt(px, pz - e) - relief.heightAt(px, pz + e), length = Math.hypot(nx, 2 * e, nz);
    // A hair above the plain, except on the outline where both meet.
    p.setY(i, h + (h > 0 ? .02 : 0) + (cover && !shape.cover ? .025 : 0)); n.setXYZ(i, nx / length, 2 * e / length, nz / length);
    const shade = .88 * (1 + Math.min(.12, Math.max(0, h) * .05)) * (h < 0 ? 1 + h * .28 : 1) * (.8 + .2 * 2 * e / length); colors.set([shade, shade * .98, shade * .95], i * size);
    // A covering thins out over the ground it lies on, along an uneven edge.
    if (cover) colors[i * 4 + 3] = smooth(.02, .5, Math.abs(h) - .05 * (1 + Math.sin(px * 1.9 + pz * .7) * Math.cos(pz * 2.3 - px * .4)));
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, size)); projectGroundUV(geometry); return geometry;
}

/** @param place (sector, half, turnOf, order) => {x, z, turn} | null, free ground of that front. */
export function buildBattlefieldRelief(env, sectors, place) {
  const plan = RELIEF_MAPS[env.battlefieldLayout?.mapId]; if (!plan) return null;
  const relief = new BattlefieldRelief();
  sectors.forEach((sector, index) => { (plan[index] ?? []).forEach((kind, order) => {
    const { half, top } = PIECES[kind], site = place(sector, half, order); if (!site) return;
    const piece = relief.add(kind, site.x, site.z, site.turn), owner = `front-relief-${sector.id}-${order}`; piece.sectorId = sector.id;
    // Its own height answers for feet; as an obstacle it only stops shots and sight. Below every body: never a wall.
    env.colliders.push({ x: site.x, z: site.z, radius: piece.reach, baseY: -50, height: 0, owner, blocksNavigation: false, blocksCamera: !PIECES[kind].dug, relief: kind, top, resolveMovement() {}, traceSegment: (from, to) => relief.trace(piece, from?.isVector3 ? from : new THREE.Vector3(...from), to?.isVector3 ? to : new THREE.Vector3(...to)) });
  }); });
  if (!relief.pieces.length) return null;
  const material = env.floorMat.clone(); // Same look, without the openings.
  material.onBeforeCompile = env.floorMat.onBeforeCompile; material.customProgramCacheKey = env.floorMat.customProgramCacheKey; env.materials.set('front-relief', material);
  // The plain changes later: its photographic textures arrive, rain darkens it. The relief follows.
  const plain = env.floorMat; material.onBeforeRender = () => { material.color.copy(plain.color); material.roughness = plain.roughness; for (const slot of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) if (material[slot] !== plain[slot]) { if (!material[slot] !== !plain[slot]) material.needsUpdate = true; material[slot] = plain[slot]; } };
  const covering = kind => {
    const name = `front-relief-${kind}`, look = { metalness: 0, vertexColors: true, transparent: true }; if (kind === 'earth') return env.material(name, { ...look, color: 0x7d6c56, roughness: 1, surface: 'soil' });
    if (!env.materials.has(name)) env.materials.set(name, new THREE.MeshStandardMaterial({ ...look, color: 0x98a6b6, roughness: .85 })); return env.materials.get(name); // Fresh snow has no pattern of its own.
  };
  const paved = /^(stone|metal)/.test(env.floorMat.name);
  relief.pieces.forEach((piece, i) => { const geometry = pieceGeometry(relief, piece); env.geometries.set(`front-relief-${i}`, geometry); const mesh = env.mesh(geometry, piece.shape.cover ? covering(piece.shape.cover) : material); mesh.name = `front-relief-${piece.kind}-${piece.sectorId}-${i}`; mesh.castShadow = mesh.receiveShadow = true; piece.mesh = mesh;
    // Dug or raised through a paved plain: the earth underneath shows on it, instead of slabs that bend.
    if (paved && !piece.shape.cover) { const layer = pieceGeometry(relief, piece, 'earth'); env.geometries.set(`front-relief-earth-${i}`, layer); piece.bared = env.mesh(layer, covering('earth')); piece.bared.name = `front-relief-earth-${piece.sectorId}-${i}`; piece.bared.receiveShadow = true; } });
  // Ferns and leaves of the landing sector stand on the new ground.
  const matrix = new THREE.Matrix4(); env.root.traverse(mesh => { if (!mesh.isInstancedMesh || !/^detail-/.test(mesh.name)) return; for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, matrix); const h = relief.heightAt(matrix.elements[12], matrix.elements[14]); if (h && matrix.elements[13] < 1) { matrix.elements[13] += h; mesh.setMatrixAt(i, matrix); mesh.instanceMatrix.needsUpdate = true; } } });
  const pits = relief.pieces.filter(({ shape }) => shape.dug);
  if (pits.length) for (const name of ['floor', 'path', 'battlefield-outer-skirt']) { const ground = env.materials.get(name); if (ground) openGround(ground, pits); }
  return relief;
}
