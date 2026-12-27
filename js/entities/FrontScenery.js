/* High ground, low cover, a landmark and a named place on every front of the giant battles.
 *
 * Everything is physical: ramps are walked by hunters and pursuers alike, low shelters stop
 * bolts and are the ones riflemen already look for. A place is only used where no existing
 * prop, route, exit or objective stands, so each front keeps its passages. Original level
 * design in game units: no measured film location. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { frontSectorIndices } from '../battlefield/BattlefieldOperation.js';
import { buildBattlefieldRelief } from './BattlefieldRelief.js';
import { receiveBakedLight } from '../graphics/HorizonLandscape.js';
import { decorGeometry, decorInfo, decorLamps, decorMaterial, hasDecor, placeDecor } from '../graphics/DecorKit.js';
import { walkRampGeometry } from './ReferenceWalkSurfaces.js';
import { buildCover, buildDoor, buildGate, buildSetPiece, dressHighGround, GATE, SET_PIECES } from './FrontSetPieces.js';

export const FRONT_SCENERY = Object.freeze({
  /* Style of the shelters, what settles on them, then one place per front (A, B, C, D), read in the map's own brief. */
  maps: Object.freeze({
    'LD-11': ['station', null, ['control', 'containers', 'reactor', 'shuttle']], 'LD-12': ['temple', 'snow', ['gate', 'foundry', 'scout', 'antenna']],
    'LD-14': ['station', null, ['datacentre', 'antenna', 'shuttle']], 'LD-15': ['jungle', 'moss', ['containers', 'arch', 'train']],
    'LD-16': ['temple', 'snow', ['twinBeacons', 'bunker', 'cairn']], 'LD-17': ['temple', 'moss', ['arch', 'containers', 'twinBeacons']],
    'LD-18': ['city', null, ['foundry', 'antenna', 'containers']], 'LD-19': ['industrial', 'dust', ['foundry', 'train', 'silo']],
    'LD-20': ['station', null, ['control', 'generator', 'vault', 'shuttle']], 'LD-21': ['city', 'dust', ['clinic', 'antenna', 'convoy', 'tents']],
    'LD-22': ['station', null, ['airlock', 'control', 'train']], 'LD-23': ['hive', null, ['gate', 'antenna', 'hiveMouth']],
    'LD-24': ['temple', 'snow', ['scout', 'containers', 'hiveMouth', 'antenna']], 'LD-25': ['industrial', 'dust', ['antenna', 'airlock', 'arch', 'shuttle']],
    'LD-26': ['city', 'dust', ['clinic', 'wreck', 'antenna', 'scout']], 'LD-27': ['industrial', 'dust', ['habitat', 'filter', 'elevator']],
    'LD-28': ['station', null, ['containers', 'airlock', 'shuttle']], 'LD-29': ['city', null, ['foundry', 'datacentre', 'train', 'generator']],
    'LD-30': ['jungle', 'moss', ['watchtower', 'twinBeacons', 'tents']], 'LD-31': ['jungle', 'moss', ['cages', 'tents', 'antenna']],
    'LD-32': ['tundra', 'snow', ['wreck', 'tents', 'antenna']], 'LD-33': ['jungle', 'moss', ['habitat', 'silo', 'hiveMouth']],
    'LD-34': ['hive', 'dust', ['atmosphere', 'wreck', 'hiveMouth', 'twinBeacons']]
  }),
  deck: 9, height: 4.4, rampRun: 15, rampWidth: 5, covers: 9, coverHeight: 1.35, routeClearance: 5.5, landmark: 15,
  // Standing on the high ground reports the hostile groups in sight range, not their exact headcount.
  sight: 230, reportSeconds: 5, reportDuration: 14
});
const SURFACES = { hive: { color: 0x57434f, roughness: .55, surface: 'chitin' }, station: { color: 0x59666b, roughness: .6, metalness: .35, surface: 'metal' }, temple: { color: 0x858874, roughness: .92, surface: 'stone' }, jungle: { color: 0x5b5138, roughness: .95, surface: 'bark' },
  city: { color: 0x7d7d76, roughness: .9, surface: 'stone' }, industrial: { color: 0x6b655c, roughness: .7, metalness: .3, surface: 'metal' }, tundra: { color: 0x9fb0b6, roughness: .85, surface: 'stone' } };
/** Sculpted high ground of each style: the deck and its ramps. */
const STANDS = { hive: 'hive', station: 'station', industrial: 'station', temple: 'temple', tundra: 'city', city: 'city', jungle: 'jungle' };
/** Physical shapes stay in the scene for feet, sight and shots; the sculpted ones are what one sees. */
const unseen = env => { if (!env.materials.has('front-unseen')) env.materials.set('front-unseen', new THREE.MeshBasicMaterial({ visible: false })); return env.materials.get('front-unseen'); };
/** Painted parts share one material per surface; their own colours live in the geometry. */
const PAINTED = { armor: { finish: 'painted', roughness: .7, metalness: .12 }, metal: { finish: 'painted', roughness: .7, metalness: .15 }, stone: { roughness: .92 }, chitin: { roughness: .5 }, bark: { roughness: .95 }, wood: { roughness: .9 }, fabric: { roughness: .95 } };
const painted = (env, surface) => env.materials.get(`front-painted-${surface}`) ?? receiveBakedLight(env.material(`front-painted-${surface}`, { ...PAINTED[surface], color: 0xffffff, vertexColors: true, surface }));
const lampMaterial = env => { if (!env.materials.has('front-lamps')) env.materials.set('front-lamps', new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false })); return env.materials.get('front-lamps'); };

const segmentDistance = (x, z, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
};
function clearance(x, z, shape) {
  const dx = x - shape.x, dz = z - shape.z;
  if (shape.halfWidth == null) return Math.hypot(dx, dz) - (shape.radius ?? 0);
  const c = Math.cos(shape.rotation ?? 0), s = Math.sin(shape.rotation ?? 0), lx = Math.abs(dx * c - dz * s) - shape.halfWidth, lz = Math.abs(dx * s + dz * c) - shape.halfDepth;
  return Math.hypot(Math.max(0, lx), Math.max(0, lz)) + Math.min(0, Math.max(lx, lz));
}

/** A rectangle [halfAlong, halfAcross] at angle `turn` that touches nothing already there. */
/** Does this passage really open into the room? A tactical one may only be reached through another. */
const enters = ({ bounds: a }, { bounds: b }) => a.maxX > b.minX && a.minX < b.maxX && a.maxZ > b.minZ && a.minZ < b.maxZ;

function freeRectangle(env, sector, x, z, halfAlong, halfAcross, turn, { margin = 1.6, objective = 13, route = FRONT_SCENERY.routeClearance, onlyEntering = false } = {}) {
  const c = Math.cos(turn), s = Math.sin(turn), { bounds, cornerCut = 0, center } = sector, hw = (bounds.maxX - bounds.minX) / 2, hd = (bounds.maxZ - bounds.minZ) / 2;
  const reach = Math.hypot(halfAlong, halfAcross) + 4, near = env.colliders.filter(shape => clearance(x, z, shape) < reach), corridors = env.battlefieldLayout.corridors.filter(item => enters(item, sector) || !onlyEntering && (item.from === sector.id || item.to === sector.id));
  const lines = [...env.battlefieldLayout.strategicRoutes.flatMap(item => item.waypoints.slice(1).map((point, i) => [item.waypoints[i], point])), ...corridors.map(item => [center, item.center])];
  const steps = half => { const n = Math.max(1, Math.ceil(half)); return Array.from({ length: 2 * n + 1 }, (_, i) => (i - n) / n * half); };
  for (const along of steps(halfAlong)) for (const across of steps(halfAcross)) {
    const px = x + along * c + across * s, pz = z - along * s + across * c;
    if (px < bounds.minX + 4 || px > bounds.maxX - 4 || pz < bounds.minZ + 4 || pz > bounds.maxZ - 4 || Math.abs(px - center[0]) + Math.abs(pz - center[1]) > hw + hd - cornerCut - 5) return false;
    if (Math.hypot(px - sector.objective.position[0], pz - sector.objective.position[1]) < objective) return false;
    if (lines.some(([a, b]) => segmentDistance(px, pz, a, b) < route) || near.some(shape => clearance(px, pz, shape) < margin)) return false;
  }
  return true;
}

function placeHighGround(env, sector) {
  const { deck, rampRun } = FRONT_SCENERY, half = deck / 2, [cx, cz] = sector.center, limit = Math.max(sector.bounds.maxX - cx, sector.bounds.maxZ - cz) - 8;
  // Two ramps where there is room, so that nobody is trapped on top; one otherwise.
  for (const ramps of [[1, -1], [1], [-1]]) for (let radius = 22; radius < limit; radius += 3) for (let side = 0; side < 4; side++) for (let shift = -30; shift <= 30; shift += 5) {
    const across = side < 2, sign = side % 2 ? 1 : -1, x = cx + (across ? shift : sign * radius), z = cz + (across ? sign * radius : shift), turn = across ? 0 : Math.PI / 2;
    const offset = ramps.length === 2 ? 0 : ramps[0] * rampRun / 2, run = half + rampRun * ramps.length / 2 + 1.5;
    if (freeRectangle(env, sector, x + offset * Math.cos(turn), z - offset * Math.sin(turn), run, half + .3, turn)) return { x, z, turn, ramps };
  }
  return null;
}

function buildHighGround(env, sector, site, parent, material, trim, index, style, cap) {
  const sculpted = hasDecor(`stand_${STANDS[style]}`); if (sculpted) material = unseen(env);
  const { deck, height, rampRun, rampWidth } = FRONT_SCENERY, half = deck / 2, { x, z, turn, ramps } = site, alongX = Math.abs(Math.cos(turn)) > .5, id = `front-high-ground-${sector.id}`;
  const world = (along, across = 0) => alongX ? [x + along, z + across] : [x + across, z - along];
  const box = (from, to, side) => { const a = world(from, -side), b = world(to, side); return { minX: Math.min(a[0], b[0]), maxX: Math.max(a[0], b[0]), minZ: Math.min(a[1], b[1]), maxZ: Math.max(a[1], b[1]) }; };
  const body = new THREE.Mesh(new THREE.BoxGeometry(deck, height, deck), material); body.position.set(x, height / 2, z); body.castShadow = body.receiveShadow = true; body.name = id; parent.add(body);
  const slopes = ramps.map(way => {
    const foot = world(way * (half + rampRun)), top = world(way * half), middle = world(way * (half + rampRun / 2));
    const mesh = new THREE.Mesh(walkRampGeometry(rampWidth, rampRun, height), material); mesh.position.set(middle[0], 0, middle[1]);
    mesh.rotation.y = Math.atan2(top[0] - foot[0], top[1] - foot[1]); mesh.castShadow = mesh.receiveShadow = true; mesh.name = `${id}-ramp-${way > 0 ? 'a' : 'b'}`; parent.add(mesh);
    const heightAt = (px, pz) => { const along = (alongX ? px - x : z - pz) * way; return height * Math.max(0, Math.min(1, (half + rampRun - along) / rampRun)); };
    return { mesh, bounds: box(way * half, way * (half + rampRun), rampWidth / 2), heightAt, access: { bottom: [foot[0], 0, foot[1]], top: [top[0], height, top[1]] } };
  });
  if (sculpted) {
    placeDecor(env, `stand_${STANDS[style]}`, [{ position: [x, 0, z], yaw: turn }], parent, { cap, label: `${id}-dress` });
    placeDecor(env, `ramp_${STANDS[style]}`, slopes.map(({ mesh }) => ({ position: mesh.position.toArray(), yaw: mesh.rotation.y })), parent, { cap, label: `${id}-ramps` });
  }
  const onSlope = p => slopes.some(({ bounds: b, heightAt }) => p.x >= b.minX - .3 && p.x <= b.maxX + .3 && p.z >= b.minZ - .3 && p.z <= b.maxZ + .3 && p.y >= heightAt(p.x, p.z) - .7);
  const solid = (bounds, top) => (position, radius) => { // A mound: pushed back to its nearest face unless one stands on it or on a slope.
    if (position.y >= top - .1 || onSlope(position)) return;
    const gaps = [[position.x - bounds.minX + radius, 'x', bounds.minX - radius], [bounds.maxX + radius - position.x, 'x', bounds.maxX + radius], [position.z - bounds.minZ + radius, 'z', bounds.minZ - radius], [bounds.maxZ + radius - position.z, 'z', bounds.maxZ + radius]];
    if (gaps.some(([gap]) => gap <= 0)) return;
    gaps.sort((a, b) => a[0] - b[0]); position[gaps[0][1]] = gaps[0][2];
  };
  const bounds = box(-half, half, half);
  env.registerReferenceWalkSurface(body, { id: `${id}-deck`, kind: 'solid-deck', bounds, heightAt: () => height, accesses: slopes.map(slope => slope.access), resolveMovement: () => {} });
  for (const slope of slopes) env.registerReferenceWalkSurface(slope.mesh, { id: slope.mesh.name, kind: 'ramp', bounds: slope.bounds, heightAt: slope.heightAt, accesses: [slope.access] });
  env.colliders.push({ x, z, halfWidth: half, halfDepth: half, rotation: 0, baseY: 0, height: height - .25, owner: `${id}-body`, resolveMovement: solid(bounds, height), isNavigationActive: position => !onSlope(position) });
  // A waist-high lip on the sides without a ramp: seen from below, stepped over by a jump.
  const lip = [-1, 1].map(side => { const at = world(0, side * (half - .2)), mesh = new THREE.Mesh(new THREE.BoxGeometry(alongX ? deck : .35, .7, alongX ? .35 : deck), trim); mesh.position.set(at[0], height + .35, at[1]); mesh.castShadow = true; parent.add(mesh); return mesh; });
  return { id, position: new THREE.Vector3(x, height, z), bounds, ramps: slopes.length, mast: buildLandmark(sector, index, x, z, parent, trim), lip };
}

/** One head per front — ring, fork, disc, blade — recognised above the walls without reading the map. */
function buildLandmark(sector, index, x, z, parent, trim) {
  const top = FRONT_SCENERY.landmark, edge = FRONT_SCENERY.deck / 2 - .7, mast = new THREE.Mesh(new THREE.CylinderGeometry(.14, .3, top - FRONT_SCENERY.height, 8), trim);
  mast.position.set(x + edge, (top + FRONT_SCENERY.height) / 2, z + edge); mast.castShadow = true; mast.name = `front-landmark-mast-${sector.id}`; parent.add(mast);
  const prong = side => { const g = new THREE.BoxGeometry(.4, 2.6, .4); g.rotateZ(side * -.45); g.translate(side * .75, .9, 0); return g; };
  const parts = [() => [new THREE.TorusGeometry(1.35, .24, 8, 24)], () => [-1, 1].map(prong), () => [new THREE.CylinderGeometry(1.4, 1.4, .3, 20).rotateX(Math.PI / 2)], () => [new THREE.ConeGeometry(.8, 3.4, 4)]][index % 4]();
  const head = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshBasicMaterial({ color: 0xd8dcc8, toneMapped: false })); parts.forEach(part => part.dispose());
  head.position.set(x + edge, top + 1.1, z + edge); head.name = `front-landmark-${sector.id}`; parent.add(head); return head;
}

/** The place this front is named after, facing the middle of the field, on the nearest free ground. */
function placeSetPiece(env, sector, kind) {
  const { size: [along, across] } = SET_PIECES[kind], [cx, cz] = sector.center, limit = Math.max(sector.bounds.maxX - cx, sector.bounds.maxZ - cz) - 6;
  for (const margin of [2.4, 1.2]) for (let radius = 30; radius < limit; radius += 3) for (let step = 0; step < 24; step++) {
    const angle = sector.index * 1.1 + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * Math.PI / 12, x = cx + Math.sin(angle) * radius, z = cz + Math.cos(angle) * radius;
    for (const turn of [angle + Math.PI, Math.round(angle / (Math.PI / 2)) * Math.PI / 2 + Math.PI]) if (freeRectangle(env, sector, x, z, along, across, turn, { margin })) return { x, z, turn };
  }
  return null;
}
function buildPlace(env, sector, kind, site, parent, cap) {
  const { surface, label } = SET_PIECES[kind], { x, z, turn } = site, meshes = {}, { body, lamps, blocks } = buildSetPiece(kind, cap), c = Math.cos(turn), s = Math.sin(turn);
  const piece = `place_${kind}`, parts = hasDecor(piece) ? decorGeometry(piece, cap) : null; if (parts) { body?.dispose(); lamps?.dispose(); }
  for (const [geometry, material, name] of parts ? [[parts.body, decorMaterial(env, decorInfo(piece).surface, env.wallMat.color), 'body'], [parts.lamps, decorLamps(env), 'lamps']] : [[body, painted(env, surface), 'body'], [lamps, lampMaterial(env), 'lamps']]) if (geometry) {
    const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, 0, z); mesh.rotation.y = turn; mesh.name = `front-place-${sector.id}-${name}`; mesh.castShadow = mesh.receiveShadow = name === 'body'; parent.add(mesh); meshes[name] = mesh;
  }
  for (const b of blocks) { env.addBoxCollider(x + b.x * c + b.z * s, z - b.x * s + b.z * c, b.halfWidth, b.halfDepth, b.height, turn); env.colliders.at(-1).owner = `front-place-${sector.id}`; }
  return { kind, label, x, z, turn, reach: Math.hypot(...SET_PIECES[kind].size) + 3.5, lamps: meshes.lamps ?? null };
}

/** Broken arcs around the middle of the front, always leaving gaps wider than a squad between two shelters. */
function placeCovers(env, sector, highGround) {
  const placed = [], phase = (sector.index * 1.7) % (Math.PI * 2);
  for (const radius of [19, 27, 35, 43]) for (let step = 0; step < 14 && placed.length < FRONT_SCENERY.covers; step++) {
    const angle = phase + radius + step * Math.PI / 7, x = sector.center[0] + Math.sin(angle) * radius, z = sector.center[1] + Math.cos(angle) * radius;
    if (placed.some(other => Math.hypot(other.x - x, other.z - z) < 11) || highGround?.ramps && Math.hypot(highGround.position.x - x, highGround.position.z - z) < 12) continue;
    if (freeRectangle(env, sector, x, z, 2.5, .8, angle, { margin: 2.6, objective: 11, route: 4 })) placed.push({ x, z, angle });
  }
  return placed;
}

/** A front is a stronghold: a gate astride each road that reaches it, walls on both sides of the gate. The ring stays
 * open between two gates, so nobody is ever locked in or out, and the road itself keeps its whole width. */
function placeGates(env, sector) {
  const [cx, cz] = sector.center, { bounds } = sector, limit = Math.min(bounds.maxX - cx, bounds.maxZ - cz, cx - bounds.minX, cz - bounds.minZ) - 7, gates = [];
  const roads = [...env.battlefieldLayout.strategicRoutes.flatMap(route => route.waypoints.slice(1).map((point, i) => [route.waypoints[i], point])), ...env.battlefieldLayout.corridors.filter(item => (item.from === sector.id || item.to === sector.id) && enters(item, sector)).map(item => [sector.center, item.center])];
  const wing = GATE.wall + GATE.tower + .1, offset = GATE.opening + wing;
  // Not where something already narrows the road.
  const opening = (x, z, turn) => [-1, 0, 1].every(side => [-3, 0, 3].every(across => { const px = x + side * 4.6 * Math.cos(turn) + across * Math.sin(turn), pz = z - side * 4.6 * Math.sin(turn) + across * Math.cos(turn); return env.colliders.every(shape => clearance(px, pz, shape) > 1); }));
  for (const [a, b] of roads) for (let radius = limit; radius >= 34; radius -= 3) {
    // Where this road crosses the ring, coming in square to the wall.
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz); if (length < 1) break;
    const px = a[0] - cx, pz = a[1] - cz, half = (px * dx + pz * dz) / length, root = half * half - px * px - pz * pz + radius * radius; if (root < 0) break;
    const spots = [-half - Math.sqrt(root), -half + Math.sqrt(root)].filter(t => t >= 0 && t <= length).map(t => { const x = a[0] + dx / length * t, z = a[1] + dz / length * t, out = Math.atan2(x - cx, z - cz); return { x, z, out, turn: Math.atan2(dx, dz) }; })
      .filter(({ out, turn, x, z }) => Math.abs(Math.sin(out - turn)) < .5 && opening(x, z, turn) && !gates.some(gate => Math.hypot(gate.x - x, gate.z - z) < 34) && [-1, 1].every(side => freeRectangle(env, sector, x + side * offset * Math.cos(turn), z - side * offset * Math.sin(turn), wing, 1.5, turn, { margin: 1.4, route: 5.2, onlyEntering: true })));
    if (spots.length) { gates.push(...spots.slice(0, 1)); break; }
  }
  return gates.slice(0, 4);
}
/** A swallow-tailed cloth marked with three claw strokes, darker towards the foot. */
function bannerCloth() {
  const claw = x => new THREE.Shape([[x + .3, 1.1], [x + .42, 1], [x - .12, -.75]].map(([a, b]) => new THREE.Vector2(a, b))), outline = (w, top, foot, notch) => new THREE.Shape([[-w, top], [w, top], [w, foot], [0, notch], [-w, foot]].map(([x, y]) => new THREE.Vector2(x, y)));
  const parts = [[outline(.78, 1.8, -1.9, -1.2), 0, 1], ...[-.45, -.1, .25].map(x => [claw(x), .03, 2.2])].map(([shape, z, light]) => { const g = new THREE.ShapeGeometry(shape).toNonIndexed().translate(0, 0, z), p = g.attributes.position; g.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from({ length: p.count * 3 }, (_, i) => light * (.62 + .2 * p.getY(i / 3 | 0) / 1.8)), 3)); return g; });
  const cloth = mergeGeometries(parts); parts.forEach(part => part.dispose()); return cloth;
}
function buildGates(env, sector, style, cap, parent) {
  const gates = placeGates(env, sector); if (!gates.length) return { gates, banner: null, doors: [] };
  const built = buildGate(style, cap), pose = new THREE.Object3D(), banner = new THREE.MeshLambertMaterial({ color: 0xd8dcc8, vertexColors: true, side: THREE.DoubleSide });
  const cloth = bannerCloth(), cloths = mergeGeometries([-1, 1].map(side => cloth.clone().translate(side * 7.9, 6.2, 1.75)).concat([-1, 1].map(side => cloth.clone().rotateY(Math.PI).translate(side * 7.9, 6.2, -1.75)))); cloth.dispose();
  for (const [geometry, material, name] of [[built.body, painted(env, SURFACES[style].surface), 'body'], [built.lamps, lampMaterial(env), 'lamps'], [cloths, banner, 'banners']]) {
    if (!geometry) continue; const mesh = new THREE.InstancedMesh(geometry, material, gates.length);
    gates.forEach((gate, i) => { pose.position.set(gate.x, 0, gate.z); pose.rotation.y = gate.turn; pose.updateMatrix(); mesh.setMatrixAt(i, pose.matrix); });
    mesh.name = `front-gates-${sector.id}-${name}`; mesh.castShadow = mesh.receiveShadow = name === 'body'; mesh.computeBoundingSphere(); parent.add(mesh);
  }
  for (const gate of gates) { const c = Math.cos(gate.turn), s = Math.sin(gate.turn); for (const b of built.blocks) { env.addBoxCollider(gate.x + b.x * c, gate.z - b.x * s, b.halfWidth, b.halfDepth, b.height, gate.turn); env.colliders.at(-1).owner = `front-gate-${sector.id}`; } }
  const leaf = buildDoor(style, cap), doors = [[leaf.body, painted(env, SURFACES[style].surface), 'doors'], [leaf.lamps, lampMaterial(env), 'door-lamps']].filter(([geometry]) => geometry).map(([geometry, material, name]) => {
    const mesh = new THREE.InstancedMesh(geometry, material, gates.length * 2); mesh.name = `front-gates-${sector.id}-${name}`; mesh.castShadow = mesh.receiveShadow = name === 'doors'; mesh.frustumCulled = false; mesh.visible = false; parent.add(mesh); return mesh; });
  gates.forEach((gate, i) => poseDoor(doors, gate, i, { sunk: 1 }));
  return { gates, banner, doors };
}
const DOOR = { body: new THREE.Matrix4(), part: new THREE.Matrix4(), flip: new THREE.Matrix4().makeRotationY(Math.PI) };
/** sunk 0..1: from shut to hidden in the ground. fallen 0..1: from upright to flat on the ground, inside the stronghold. */
export function poseDoor(doors, gate, index, { sunk = 0, fallen = 0, shake = 0 }) {
  const inward = Math.cos(gate.out - gate.turn) > 0 ? -1 : 1;
  DOOR.body.makeRotationY(gate.turn).setPosition(gate.x + shake * Math.sin(gate.turn), .25 * fallen - 8.3 * sunk, gate.z + shake * Math.cos(gate.turn)).multiply(DOOR.part.makeRotationX(inward * fallen * Math.PI / 2));
  for (const mesh of doors) { mesh.setMatrixAt(index * 2, DOOR.body); mesh.setMatrixAt(index * 2 + 1, DOOR.part.multiplyMatrices(DOOR.body, DOOR.flip)); mesh.instanceMatrix.needsUpdate = true; }
}

/** The low shelters of this map, for whoever needs more of them: variant -> { geometry, material }. Null off the battle maps. */
export function frontCover(env) {
  const [style, cap] = FRONT_SCENERY.maps[env.battlefieldLayout?.mapId] ?? []; if (!style) return null;
  return variant => ({ geometry: env.geometry(`front-cover-${style}-${cap}-${variant}`, () => buildCover(style, variant, cap).body), material: painted(env, SURFACES[style].surface) });
}

export function buildFrontScenery(env) {
  const layout = env.battlefieldLayout, [style, cap, places] = layout?.strategicMode ? FRONT_SCENERY.maps[layout.mapId] ?? [] : [];
  if (!style) return null;
  const material = env.material(`front-scenery-${style}`, SURFACES[style]), trim = env.material(`front-scenery-trim-${style}`, { ...SURFACES[style], color: new THREE.Color(SURFACES[style].color).multiplyScalar(1.45).getHex() });
  const fronts = frontSectorIndices(layout, places.length).map((at, index) => {
    const sector = layout.sectors[at], sectorId = sector.id, parent = env.sectorVisuals.get(sectorId) ?? env.root, site = placeHighGround(env, sector);
    const highGround = site ? buildHighGround(env, sector, site, parent, material, trim, index, style, cap) : null;
    if (site && !hasDecor(`stand_${STANDS[style]}`)) {
      const { body, lamps } = dressHighGround(style, cap, FRONT_SCENERY), group = new THREE.Group(); group.position.set(site.x, 0, site.z); group.rotation.y = site.turn; group.name = `front-high-ground-dress-${sectorId}`; parent.add(group);
      for (const [geometry, look] of [[body, painted(env, SURFACES[style].surface)], [lamps, lampMaterial(env)]]) if (geometry) { const mesh = new THREE.Mesh(geometry, look); mesh.castShadow = mesh.receiveShadow = look !== lampMaterial(env); group.add(mesh); }
    }
    const spot = placeSetPiece(env, sector, places[index]), place = spot && buildPlace(env, sector, places[index], spot, parent, cap), covers = placeCovers(env, sector, highGround);
    for (const variant of [0, 1]) {
      const own = covers.filter((_, i) => i % 2 === variant); if (!own.length) continue;
      const { geometry, material: coat } = frontCover(env)(variant), mesh = new THREE.InstancedMesh(geometry, coat, own.length), pose = new THREE.Object3D();
      own.forEach((cover, i) => { pose.position.set(cover.x, 0, cover.z); pose.rotation.y = cover.angle; pose.updateMatrix(); mesh.setMatrixAt(i, pose.matrix); env.addBoxCollider(cover.x, cover.z, 2.4, .75, FRONT_SCENERY.coverHeight, cover.angle); env.colliders.at(-1).owner = `front-cover-${sectorId}`; });
      mesh.name = `front-covers-${sectorId}-${variant}`; mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); parent.add(mesh);
    }
    const { gates, banner, doors } = buildGates(env, sector, style, cap, parent);
    return { sectorId, index, highGround, covers, place, gates, banner, doors };
  });
  // Last, on what is still free: ground that rises and sinks, on the pilot maps.
  env.relief = buildBattlefieldRelief(env, fronts.map(front => layout.sectors.find(sector => sector.id === front.sectorId)), (sector, half, order) => placeRelief(env, sector, half, order));
  return { style, fronts, reports: new Map() };
}
/** Broadside to the middle of the front, so that a line can hold it, on the nearest free ground. */
function placeRelief(env, sector, [along, across], order) {
  const [cx, cz] = sector.center, limit = Math.max(sector.bounds.maxX - cx, sector.bounds.maxZ - cz) - across - 3, matrix = new THREE.Matrix4(), standing = [];
  // Tall ornaments of the sector have no collider: they need level ground all the same.
  env.root.traverse(mesh => { if (mesh.isInstancedMesh && /-landmarks$/.test(mesh.name)) for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, matrix); standing.push([matrix.elements[12] + mesh.position.x, matrix.elements[14] + mesh.position.z]); } });
  // The plain must be the same all around: no paving of a corridor, nor the cross and ring of the landing sector (Environment.buildRoutes).
  const paved = (x, z) => env.battlefieldLayout.corridors.some(({ bounds: b }) => x > b.minX - 1 && x < b.maxX + 1 && z > b.minZ - 1 && z < b.maxZ + 1) || sector.id === 'insertion' && (Math.abs(x) < 6 || Math.abs(z) < 6 || Math.hypot(x, z) < 32);
  const steps = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1];
  for (let radius = 20; radius < limit; radius += 3) for (let step = 0; step < 20; step++) {
    const angle = sector.index * 1.9 + order * 2.1 + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * Math.PI / 10, x = cx + Math.sin(angle) * radius, z = cz + Math.cos(angle) * radius, c = Math.cos(angle), s = Math.sin(angle);
    if (standing.some(([px, pz]) => { const dx = px - x, dz = pz - z; return Math.abs(dx * c - dz * s) < along + 2 && Math.abs(dx * s + dz * c) < across + 2; })) continue;
    if (steps.some(a => steps.some(b => paved(x + a * along * c + b * across * s, z - a * along * s + b * across * c)))) continue;
    if (freeRectangle(env, sector, x, z, along, across, angle, { margin: 1.2, objective: 9, route: 4.5 })) return { x, z, turn: angle };
  }
  return null;
}

/** Whoever holds the high ground reads the field. @returns {{frontIndex:number, groups:number}|null} on a new report. */
export function watchFromHighGround(scenery, player, simulation) {
  if (!scenery || !simulation || !(player?.hp > 0)) return null;
  const post = scenery.fronts.find(({ highGround }) => highGround && player.position.y > FRONT_SCENERY.height - .4 && player.position.x >= highGround.bounds.minX && player.position.x <= highGround.bounds.maxX && player.position.z >= highGround.bounds.minZ && player.position.z <= highGround.bounds.maxZ);
  if (!post || (scenery.reports.get(player) ?? -Infinity) > simulation.time) return null;
  scenery.reports.set(player, simulation.time + FRONT_SCENERY.reportSeconds);
  let groups = 0;
  for (const group of simulation.groups.values()) {
    if (group.state === 'reserve' || !simulation.areHostile(simulation.config.playerFaction, group.factionId) || Math.hypot(group.position[0] - player.position.x, group.position[1] - player.position.z) > FRONT_SCENERY.sight) continue;
    if (!group.units.some(id => simulation.units.get(id)?.hp > 0)) continue;
    groups++; if ((group.revealedUntil ?? 0) < simulation.time + FRONT_SCENERY.reportSeconds + 1) simulation.revealGroup(group.id, { source: 'high_ground', duration: FRONT_SCENERY.reportDuration });
  }
  return { frontIndex: post.index, groups };
}

/** The landmark and the banners of the gates take the colour of whoever is known to hold the front. */
export function paintLandmarks(scenery, fronts, playerFaction) {
  for (const { index, highGround, banner, place } of scenery?.fronts ?? []) if (fronts[index]) {
    if (place?.kind === 'hiveMouth' && place.lamps) place.lamps.visible = fronts[index].sourceHP !== 0; // A sealed mouth goes dark.
    const colour = fronts[index].contested ? 0xffc940 : fronts[index].owner === playerFaction ? 0x59e6a0 : fronts[index].owner ? 0xff5a4a : 0xd8dcc8;
    highGround?.mast.material.color.setHex(colour); banner?.color.setHex(colour).multiplyScalar(.85);
  }
}
