/* Musou crowd renderer: every ALLOCATED unit that is not a detailed actor.
 * Sculpted silhouettes, three levels of detail, one instanced draw per silhouette
 * and level actually in use. Far units are pictures of the strategic simulation;
 * light fighters (SkirmishCrowd) share the same meshes but own a real body.
 * Nothing here spawns, moves or reveals a soldier.
 */
import { blowCurve, fallPose } from './CombatPoses.js';
import { bodyRoom, relaxBodies } from '../engine/BodySeparation.js';
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { distantCrowdAppearance } from './DistantCrowdRoleAppearance.js';
import { MUSOU_CROWD_FRONT_POLICY, selectMusouFrontCandidates } from './MusouFrontVisibility.js';
import { plainKind, variantKind } from './BattleBodies.js';
import { CROWD_DETAIL_CELLS, crowdHunters, crowdTime, crowdGait, createCrowdMaterial, crowdGeometries, crowdProfile, crowdSilhouetteOf } from './CrowdSilhouettes.js';
import { createGaitState, advanceGait } from './Gait.js';

export const CROWD_VISUAL_POLICY = Object.freeze({
  version: 'musou-sculpted-crowd-v2',
  // A far unit nearer than this is hidden unless it has a light fighter's body: nobody untouchable in reach.
  minDistance: 34, maxDistance: 205,
  // Far units drawn at once per graphics preset. Light fighters are gameplay and never depend on it.
  maxVisible: Object.freeze({ low: 240, balanced: 480, high: 800, ultra: 1000 }),
  nearLod: 18, midLod: 48,
  // Enemy officers carry a mark only this close, and only while their body is in sight.
  officerMarkDistance: 30, maxOfficerMarks: 10,
  refreshSeconds: .4, visualFidelity1to1Verified: false
});
/* Claw of the hive, rank chevrons of soldiers, frame of machines, three points of a rival clan (original signs). */
export const OFFICER_MARKS = Object.freeze({ xenomorph: { color: 0xff6a3c }, human: { color: 0xffc940 }, synthetic: { color: 0xbfefff }, yautja: { color: 0xff3d4f } });
export function officerMarkGeometry(species) {
  const bar = (w, h, x, y, turn) => { const g = new THREE.BoxGeometry(w, h, .1); g.rotateZ(turn); g.translate(x, y, 0); return g; };
  const spike = (r, h, x, y, turn) => { const g = new THREE.ConeGeometry(r, h, 4); g.rotateX(Math.PI); g.rotateZ(turn); g.translate(x, y, 0); return g; };
  const parts = species === 'human' ? [-1, 1].flatMap(side => [0, .26].map(y => bar(.44, .13, side * .17, y, side * .62)))
    : species === 'synthetic' ? [bar(.62, .11, 0, .28, 0), bar(.62, .11, 0, -.28, 0), bar(.11, .62, .28, 0, 0), bar(.11, .62, -.28, 0, 0)]
    : species === 'yautja' ? [[0, .24], [-.24, -.16], [.24, -.16]].map(([x, y]) => { const g = new THREE.OctahedronGeometry(.17); g.translate(x, y, 0); return g.index ? g : mergeVertices(g); })
    : [spike(.13, .62, 0, -.04, 0), spike(.11, .5, -.27, .08, -.45), spike(.11, .5, .27, .08, .45)];
  const merged = mergeGeometries(parts); parts.forEach(part => part.dispose()); return merged;
}
const STANDING = Object.freeze([0, 0, 0, 0]), CARRIED = Object.freeze({ pitch: Math.PI / 2, lift: 2.75 });
const REST = createGaitState(0), MOTION = ['aCrowd', 'aPose', 'aLegs', 'aFeet', 'aDrop'];
const LEVELS = Object.keys(CROWD_DETAIL_CELLS);
const validPoint = value => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);
const point = player => {
  const p = player?.position ?? player;
  if (validPoint(p)) return [p[0], p[1]];
  return p?.isVector3 && Number.isFinite(p.x) && Number.isFinite(p.z) ? [p.x, p.z] : null;
};
const speciesOf = unit => unit.species === 'xeno' ? 'xenomorph' : unit.species;
const seedOf = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
const tints = new Map();
/** The role palette becomes a tint relative to its species, because bodies already carry their colours. */
function roleTint(species, appearance) {
  const id = `${species}:${appearance?.role ?? 'default'}`;
  if (!tints.has(id)) {
    const own = new THREE.Color(appearance?.color ?? 0xffffff), base = new THREE.Color(distantCrowdAppearance({ species, actorType: 'default' })?.color ?? 0xffffff);
    tints.set(id, ['r', 'g', 'b'].map(c => THREE.MathUtils.clamp(own[c] / Math.max(.004, base[c]), .65, 1.8)));
  }
  return tints.get(id);
}

export class BattleCrowdProjection {
  constructor(scene, environment, simulation, { skirmish = null, quality = 'high', arrivals = null } = {}) {
    if (!scene?.add || !simulation?.units?.values) throw new TypeError('Crowd projection requires live scene and battle');
    this.scene = scene; this.environment = environment; this.simulation = simulation; this.skirmish = skirmish; this.arrivals = arrivals;
    this.maxVisible = CROWD_VISUAL_POLICY.maxVisible[quality] ?? CROWD_VISUAL_POLICY.maxVisible.high;
    this.elapsed = 0; this.disposed = false; this.refreshes = 0; this.time = 0;
    this.byRole = {}; this.byFront = {}; this.floorProbes = 0; this.sourceCount = 0;
    this.visibleCounts = { yautja: 0, xenomorph: 0, human: 0, synthetic: 0 };
    this.far = new Map(); this.floors = new Map(); this.pools = new Map();
    this.matrix = new THREE.Matrix4(); this.rotation = new THREE.Quaternion(); this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
    this.place = new THREE.Vector3(); this.scale = new THREE.Vector3();
    // Roles are allocated once and never change: resolve each identity's silhouette a single time.
    this.kinds = new Map();
    const population = new Map(), wide = new Map(), add = (map, kind) => map.set(kind, (map.get(kind) ?? 0) + 1);
    for (const unit of simulation.units.values()) {
      const role = crowdSilhouetteOf(unit, simulation.config, simulation.groups?.get(unit.groupId));
      if (!role) continue;
      const kind = variantKind(role, unit.id);
      this.kinds.set(unit.id, kind); add(population, kind); add(wide, crowdProfile(kind).base ?? kind);
    }
    for (const kind of new Set([...population.keys(), ...wide.keys()])) this._createPool(kind, population.get(kind) ?? 0, wide.get(kind) ?? 0);
    this.tracers = skirmish ? this._createTracers() : null; this.marks = skirmish ? this._createMarks() : null;
  }

  _createPool(kind, own, wide) {
    const geometries = crowdGeometries(kind), material = createCrowdMaterial(kind), nearMaterial = geometries.nearMaterial ? createCrowdMaterial(kind, 'near') : material, meshes = {};
    // Fallen bodies are bounded separately and come from the same identities, so the population is enough.
    for (const level of LEVELS) {
      const count = level === 'far' ? wide : own;
      if (!count) continue;
      const geometry = new THREE.BufferGeometry(), source = geometries[level];
      for (const [name, attribute] of Object.entries(source.attributes)) geometry.setAttribute(name, attribute);
      geometry.setIndex(source.index); geometry.boundingBox = source.boundingBox;
      const crowd = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4); crowd.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('aCrowd', crowd);
      const pose = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4); pose.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('aPose', pose);
      for (const [name, size] of [['aLegs', 4], ['aFeet', 4], ['aDrop', 2]]) geometry.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(count * size), size).setUsage(THREE.DynamicDrawUsage));
      const mesh = new THREE.InstancedMesh(geometry, level === 'near' ? nearMaterial : material, count);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
      mesh.name = `musou-crowd-${kind}-${level}`; mesh.count = 0; mesh.visible = false; mesh.frustumCulled = false;
      mesh.castShadow = level === 'near'; mesh.customDepthMaterial = material.userData.depth; mesh.receiveShadow = true;
      mesh.userData = { purelyVisual: true, notACombatant: true, visualFidelity1to1Verified: false, source: 'already-allocated-battle-units' };
      mesh.raycast = () => {}; // Strikes go through SkirmishCrowd, never through a picture.
      meshes[level] = mesh; this.scene.add(mesh);
    }
    geometries.settle(); (this.painted ??= new Set()).add(geometries);
    this.pools.set(kind, { material, nearMaterial, meshes, species: crowdProfile(kind).species });
  }

  _headHeight(unitId) { return this.pools.get(this.kinds.get(unitId))?.meshes.near?.geometry.boundingBox.max.y ?? 4; }

  /** One instanced mark per hostile people: its shape names the camp before its colour does. */
  _createMarks() {
    const marks = new Map(), { config } = this.simulation;
    for (const unit of this.simulation.units.values()) {
      const species = speciesOf(unit); if (unit.factionId === config.playerFaction || marks.has(species)) continue;
      const mesh = new THREE.InstancedMesh(officerMarkGeometry(species), new THREE.MeshBasicMaterial({ color: OFFICER_MARKS[species]?.color ?? 0xff7a3c, toneMapped: false, side: THREE.DoubleSide }), CROWD_VISUAL_POLICY.maxOfficerMarks * 2);
      mesh.name = `musou-officer-marks-${species}`; mesh.count = 0; mesh.visible = false; mesh.frustumCulled = false; mesh.raycast = () => {};
      mesh.userData = { purelyVisual: true, notACombatant: true };
      this.scene.add(mesh); marks.set(species, mesh);
    }
    return marks;
  }

  /** Whom to cut down first: the nearest hostile officers. Walls hide the mark like they hide the body. */
  _drawMarks(observers) {
    const faction = this.simulation.config.playerFaction, reach = CROWD_VISUAL_POLICY.officerMarkDistance ** 2, near = [];
    const consider = (officer, place, lift) => {
      if (!(officer.hp > 0) || !this.simulation.areHostile(faction, officer.factionId)) return;
      let distSq = Infinity, owner = 0;
      observers.forEach(([x, z], i) => { const own = (x - place.x) ** 2 + (z - place.z) ** 2; if (own < distSq) { distSq = own; owner = i; } });
      if (distSq < reach) near.push({ distSq, owner, species: speciesOf(this.simulation.units.get(officer.battleUnitId) ?? officer), place, y: place.y + lift + this._headHeight(officer.battleUnitId) });
    };
    for (const fighter of this.skirmish.fighters.values()) if (fighter.isOfficer && fighter.unit.state === 'distant' && !this.arrivals?.pose(fighter.battleUnitId)) consider(fighter, fighter.view, fighter.lift);
    for (const actor of this.skirmish.detailedActors()) if (actor.isOfficer && actor.mesh && !actor.isBoss) consider(actor, actor.mesh.position, 0);
    near.sort((a, b) => a.distSq - b.distSq);
    const seats = observers.map(() => CROWD_VISUAL_POLICY.maxOfficerMarks), shown = near.filter(({ owner }) => seats[owner]-- > 0);
    for (const mesh of this.marks.values()) mesh.count = 0;
    for (const { place, y, species, distSq, owner } of shown) {
      const mesh = this.marks.get(species); if (!mesh || mesh.count >= mesh.instanceMatrix.count) continue;
      // Turned to its hunter, and smaller at arm's length: it points at a leader without covering the fight.
      this.rotation.setFromEuler(this.euler.set(0, Math.atan2(observers[owner][0] - place.x, observers[owner][1] - place.z), 0));
      this.scale.setScalar(Math.min(1.15, .45 + Math.sqrt(distSq) / 24));
      mesh.setMatrixAt(mesh.count++, this.matrix.compose(this.place.set(place.x, y + .7 + Math.sin(this.time * 3) * .1, place.z), this.rotation, this.scale));
    }
    this.scale.set(1, 1, 1);
    for (const mesh of this.marks.values()) { mesh.visible = mesh.count > 0; if (mesh.visible) mesh.instanceMatrix.needsUpdate = true; }
  }

  _createTracers() {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .05, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 64);
    mesh.name = 'musou-crowd-tracers'; mesh.count = 0; mesh.visible = false; mesh.frustumCulled = false; mesh.raycast = () => {};
    mesh.userData = { purelyVisual: true, notACombatant: true };
    this.scene.add(mesh); return mesh;
  }

  /** Floor under a unit, probed again only after it has really moved. */
  _floor(unit) {
    const [x, z] = unit.position, known = this.floors.get(unit.id);
    if (known && (known.x - x) ** 2 + (known.z - z) ** 2 < .5) return known.y;
    this.floorProbes++;
    let y = this.environment?.getPlacementElevationAt?.(x, z) ?? this.environment?.getElevationAt?.(x, z) ?? 0;
    const stands = height => Number.isFinite(height) && (!this.environment?.navigation?.canStand || this.environment.navigation.canStand(new THREE.Vector3(x, height, z), .35));
    // Under a walkable gallery the battle is on the ground, not on the upper storey.
    const ground = y > 1.3 ? this.environment?.getElevationAt?.(x, z, 0) : y;
    y = ground < y && stands(ground) ? ground : stands(y) ? y : null;
    this.floors.set(unit.id, { x, z, y });
    return y;
  }

  _refresh(observers) {
    const near2 = CROWD_VISUAL_POLICY.minDistance ** 2, far2 = CROWD_VISUAL_POLICY.maxDistance ** 2, candidates = [];
    for (const geometries of this.painted ?? []) geometries.settle();
    this.refreshes++; this.sourceCount = 0; this.floorProbes = 0; this.byFront = {};
    for (const unit of this.simulation.units.values()) {
      if (unit.state !== 'distant' || !(unit.hp > 0) || !validPoint(unit.position) || !this.kinds.has(unit.id)) continue;
      this.sourceCount++;
      if (!observers.length || this.skirmish?.fighters.has(unit.id)) continue;
      let distSq = Infinity, owner = 0;
      observers.forEach(([x, z], i) => { const own = (x - unit.position[0]) ** 2 + (z - unit.position[1]) ** 2; if (own < distSq) { distSq = own; owner = i; } });
      if (distSq < near2 || distSq > far2) continue;
      candidates.push({ id: unit.id, unit, distSq, owner, frontId: this.simulation.groups?.get(unit.groupId)?.frontId ?? null });
    }
    const kept = new Map(), probeLimit = this.maxVisible * MUSOU_CROWD_FRONT_POLICY.maxFloorProbesMultiplier;
    for (const { id, unit, frontId } of this._shareSeats(candidates, observers.length)) {
      if (kept.size >= this.maxVisible || this.floorProbes >= probeLimit) break;
      const y = this._floor(unit);
      if (y === null) continue;
      const entry = this.far.get(id) ?? { unit, x: unit.position[0], y, z: unit.position[1], yaw: null, seed: seedOf(id), stride: 0, phase: seedOf(id) * 6.28 };
      entry.floor = y; entry.facing = this._facing(unit); entry.yaw ??= entry.facing;
      kept.set(id, entry);
      if (frontId) { const label = `${speciesOf(unit)}:${frontId}`; this.byFront[label] = (this.byFront[label] ?? 0) + 1; }
    }
    this.far = kept;
    this._spread();
  }

  /** Squads sharing one post are drawn beside each other: only their picture shifts, never their strategic place. */
  _spread() {
    const bodies = [], hold = (position, type, species) => bodies.push({ x: position.x, z: position.z, y: position.y, room: bodyRoom(type, species), give: 0 });
    for (const entry of this.far.values()) bodies.push({ x: entry.unit.position[0], z: entry.unit.position[1], y: entry.floor, room: bodyRoom(entry.unit.actorType, entry.unit.species), give: 1, entry });
    if (this.skirmish) { for (const f of this.skirmish.fighters.values()) hold(f.view, f.type, f.species); for (const a of this.skirmish.detailedActors()) if (a.mesh) hold(a.mesh.position, a.type, a.species); }
    relaxBodies(bodies, { iterations: 5 });
    for (const { entry, x, z } of bodies) if (entry) {
      const dx = x - entry.unit.position[0], dz = z - entry.unit.position[1], shrink = Math.min(1, 3 / (Math.hypot(dx, dz) || 1));
      entry.ox = dx * shrink; entry.oz = dz * shrink;
    }
  }

  /** Each hunter's horizon is served in turn: a dense army around one never empties the other's battlefield. */
  _shareSeats(candidates, hunters) {
    if (hunters < 2) return selectMusouFrontCandidates(candidates, this.maxVisible);
    const lists = Array.from({ length: hunters }, (_, i) => selectMusouFrontCandidates(candidates.filter(item => item.owner === i), Math.ceil(this.maxVisible / hunters))), order = [];
    for (let i = 0; i < Math.max(...lists.map(list => list.length)); i++) for (const list of lists) if (i < list.length) order.push(list[i]);
    return order;
  }

  /** A held line looks at its front's centre; a marching one is turned by its own motion. */
  _facing(unit) {
    const front = this.simulation.fronts?.get(this.simulation.groups?.get(unit.groupId)?.frontId);
    return front ? Math.atan2(front.position[0] - unit.position[0], front.position[1] - unit.position[1]) : 0;
  }

  _write(unit, x, y, z, yaw, { pitch = 0, roll = 0, turn = 0, lift = 0, hand = 0, phase = 0, stride = 0, action = 0, flash = 0, seed = .5, sink = 0, pose = STANDING, gait = REST }, observers, counted = true) {
    const own = this.kinds.get(unit.id), entry = this.arrivals?.pose(unit.id);
    if (!own || entry?.hidden) return;
    if (entry) lift += entry.lift;
    let distSq = Infinity;
    for (const [ox, oz] of observers) distSq = Math.min(distSq, (ox - x) ** 2 + (oz - z) ** 2);
    const level = distSq < CROWD_VISUAL_POLICY.nearLod ** 2 ? 'near' : distSq < CROWD_VISUAL_POLICY.midLod ** 2 ? 'mid' : 'far';
    const kind = level === 'far' ? crowdProfile(own).base ?? own : own, mesh = this.pools.get(kind).meshes[level], index = mesh.count, appearance = distantCrowdAppearance(unit), species = speciesOf(unit);
    if (index >= mesh.instanceMatrix.count) return;
    mesh.count++;
    const size = .95 + seed * .1, sculpted = !['marine', 'warrior', 'yautja', 'synthetic', 'working_joe'].includes(plainKind(kind));
    // Silhouettes with their own sculpture already have the right proportions; other roles vary moderately.
    const width = sculpted ? 1 : THREE.MathUtils.clamp(appearance?.width ?? 1, .85, 1.3), height = sculpted ? 1 : THREE.MathUtils.clamp(appearance?.height ?? 1, .85, 1.3);
    this.rotation.setFromEuler(this.euler.set(pitch, yaw + turn, roll));
    this.matrix.compose(this.place.set(x, y + lift - sink, z), this.rotation, this.scale.set(width * size, height * size, width * size));
    mesh.setMatrixAt(index, this.matrix);
    mesh.geometry.attributes.aCrowd.setXYZW(index, phase, stride, action, flash); mesh.geometry.attributes.aPose.setXYZW(index, pose[0], pose[1], pose[2], pose[3]);
    mesh.geometry.attributes.aLegs.array.set(gait.legs, index * 4); mesh.geometry.attributes.aFeet.array.set(gait.feet, index * 4); mesh.geometry.attributes.aDrop.setXY(index, gait.drop, hand);
    const tint = roleTint(species, appearance), shade = .84 + seed * .32;
    mesh.instanceColor.setXYZ(index, tint[0] * shade, tint[1] * shade, tint[2] * shade);
    if (!counted) return;
    this.visibleCounts[species] = (this.visibleCounts[species] ?? 0) + 1;
    const role = `${species}:${appearance?.role ?? 'default'}`; this.byRole[role] = (this.byRole[role] ?? 0) + 1;
  }

  /** A wound throws the chest back for an instant, on top of whatever the body was doing. */
  _bent({ pose, flash, stagger }) { const back = Math.max(flash, Math.min(1, stagger)) * .6; if (!back) return pose; const bent = this.bent ??= [0, 0, 0, 0]; bent[0] = pose[0]; bent[1] = pose[1]; bent[2] = pose[2] - back; bent[3] = pose[3]; return bent; }

  /** Selection runs at 2.5 Hz; bodies move every frame. Returns true when the selection was refreshed. */
  update(delta, players, { force = false } = {}) {
    if (this.disposed || !Number.isFinite(delta) || delta < 0) return false;
    this.time += delta; this.elapsed += delta; crowdTime.value = this.time;
    const observers = (players ?? []).map(point).filter(Boolean), refreshed = force || this.elapsed + 1e-9 >= CROWD_VISUAL_POLICY.refreshSeconds;
    if (refreshed) { this.elapsed = 0; this._refresh(observers); }
    crowdHunters.value.forEach((slot, i) => { const at = players?.[i]?.position; if (at?.isVector3) slot.set(at.x, at.y + 1.8, at.z, 1); else slot.w = 0; });
    for (const mesh of this._meshes()) mesh.count = 0;
    for (const species of Object.keys(this.visibleCounts)) this.visibleCounts[species] = 0;
    this.byRole = {};
    const ease = 1 - Math.exp(-delta * 5);
    for (const [id, entry] of this.far) {
      const { unit } = entry;
      // Promoted, embodied or dead since the last selection: its picture must not linger beside its body.
      if (unit.state !== 'distant' || !(unit.hp > 0) || this.skirmish?.fighters.has(id)) { this.far.delete(id); continue; }
      const dx = unit.position[0] + (entry.ox ?? 0) - entry.x, dz = unit.position[1] + (entry.oz ?? 0) - entry.z, gap = Math.hypot(dx, dz);
      if (gap > 12) { entry.x += dx; entry.z += dz; } else { entry.x += dx * ease; entry.z += dz * ease; }
      entry.y += (entry.floor - entry.y) * ease;
      const marching = gap > .6 || (unit.position[0] - (entry.px ?? unit.position[0])) ** 2 + (unit.position[1] - (entry.pz ?? unit.position[1])) ** 2 > 1e-6, facing = marching ? Math.atan2(dx, dz) : entry.facing;
      entry.px = unit.position[0]; entry.pz = unit.position[1];
      entry.yaw += Math.atan2(Math.sin(facing - entry.yaw), Math.cos(facing - entry.yaw)) * ease;
      const engaged = this.simulation.fronts?.get(this.simulation.groups?.get(unit.groupId)?.frontId)?.contested;
      entry.action = engaged && !marching ? Math.max(0, Math.sin(this.time * (2.2 + entry.seed) + entry.seed * 40)) ** 6 : 0;
      // Far lines are not a parade: a third kneels, the rest stands; aliens crouch or rear up.
      const ranged = unit.species === 'human' || unit.species === 'synthetic', pose = entry.pose ??= [0, 0, 0, 0], low = marching ? 0 : entry.seed < .35 ? 1 : 0;
      pose[0] += ((ranged ? low : low * .7) - pose[0]) * ease; pose[1] = ranged && engaged ? 1 : 0; pose[2] = ranged ? 0 : entry.seed > .8 && !marching ? -.4 : .15;
      const gait = entry.gait ??= createGaitState(entry.seed);
      advanceGait(gait, crowdGait(this.kinds.get(id)), entry.x - (entry.gx ?? entry.x), entry.z - (entry.gz ?? entry.z), entry.yaw, delta, { crouch: pose[0] });
      entry.gx = entry.x; entry.gz = entry.z; entry.phase = gait.phase; entry.stride = gait.stride;
      this._write(unit, entry.x, entry.y, entry.z, entry.yaw, entry, observers);
    }
    if (this.skirmish) {
      for (const f of this.skirmish.fighters.values()) if (f.hp > 0 && f.unit.state === 'distant')
        // A carried comrade lies across the shoulders of the one who runs.
        if (f.carriedBy) this._write(f.unit, f.view.x + Math.cos(f.viewYaw) * 1.5, f.view.y, f.view.z - Math.sin(f.viewYaw) * 1.5, f.viewYaw - Math.PI / 2, { ...CARRIED, flash: f.flash, seed: f.seed }, observers);
        else this._write(f.unit, f.view.x, f.view.y, f.view.z, f.viewYaw, { lift: f.lift, pitch: f.stagger ? -f.stagger * .5 : 0, phase: f.phase, stride: f.stride, action: f.drawn > 0 ? -.6 * f.drawn : blowCurve(f.action), hand: f.hand, flash: f.flash, seed: f.seed, pose: this._bent(f), gait: f.gait }, observers);
      for (const body of this.skirmish.fallen) {
        const fall = fallPose(crowdGait(this.kinds.get(body.unit.id)), body.age, body.seed, body.thrown);
        this._write(body.unit, body.position.x, body.position.y, body.position.z, body.yaw,
          { ...fall, lift: fall.lift + (body.lift ?? 0), seed: body.seed, sink: Math.max(0, body.age - 7.5) * .5 }, observers, false);
      }
      this._drawTracers(); this._drawMarks(observers);
    }
    for (const mesh of this._meshes()) {
      mesh.visible = mesh.count > 0;
      if (mesh.count) for (const attribute of [mesh.instanceMatrix, mesh.instanceColor, ...MOTION.map(name => mesh.geometry.attributes[name])]) {
        attribute.clearUpdateRanges(); attribute.addUpdateRange(0, mesh.count * attribute.itemSize); attribute.needsUpdate = true;
      }
    }
    return refreshed;
  }

  *_meshes() { for (const { meshes } of this.pools.values()) yield* Object.values(meshes); }

  _drawTracers() {
    const mesh = this.tracers, list = this.skirmish.tracers; mesh.count = Math.min(64, list.length); mesh.visible = mesh.count > 0;
    const color = this.tracerColor ??= new THREE.Color(), target = this.tracerTarget ??= new THREE.Vector3(), up = this.tracerUp ??= new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < mesh.count; i++) {
      const { from, to, age, color: hex } = list[i], t = Math.min(.9, age / .12), length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
      // A short bright streak travelling along the line of fire.
      this.place.set(from[0], from[1], from[2]).lerp(target.set(to[0], to[1], to[2]), t + .05);
      this.matrix.lookAt(this.place, target, up).scale(this.scale.set(1, 1, Math.min(3.5, length * .3))).setPosition(this.place);
      mesh.setMatrixAt(i, this.matrix); mesh.setColorAt(i, color.setHex(hex));
    }
    if (mesh.count) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; }
  }

  /** Bio-mask spectra treat a crowd like any other body of its species. */
  visionSources() { return [...this.pools.values()].filter(({ meshes }) => meshes.near).map(({ meshes, species }) => ({ mesh: meshes.near, species })); }

  getStats() {
    const meshes = [...this._meshes()], used = meshes.filter(mesh => mesh.count > 0);
    return { policy: CROWD_VISUAL_POLICY.version, drawCallsAtMost: meshes.length + (this.tracers ? 1 + this.marks.size : 0), drawCalls: used.length + (this.tracers?.visible ? 1 : 0) + (this.marks?.visible ? 1 : 0),
      officerMarks: [...this.marks?.values() ?? []].reduce((sum, mesh) => sum + mesh.count, 0),
      triangles: used.reduce((sum, mesh) => sum + mesh.count * mesh.geometry.index.count / 3, 0),
      maxVisible: this.maxVisible, visible: Object.values(this.visibleCounts).reduce((a, b) => a + b, 0),
      bySpecies: { ...this.visibleCounts }, byRole: { ...this.byRole }, byFront: { ...this.byFront }, floorProbes: this.floorProbes,
      lightFighters: this.skirmish?.fighters.size ?? 0, fallen: this.skirmish?.fallen.length ?? 0,
      sourceDistantUnits: this.sourceCount, refreshes: this.refreshes, visualFidelity1to1Verified: false };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const { meshes, material, nearMaterial } of this.pools.values()) {
      nearMaterial.dispose();
      material.dispose();
      for (const mesh of Object.values(meshes)) { this.scene.remove(mesh); mesh.dispose(); mesh.geometry.dispose(); }
    }
    for (const mesh of [this.tracers, ...this.marks?.values() ?? []]) if (mesh) { this.scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose(); }
    this.pools.clear(); this.kinds.clear(); this.far.clear(); this.floors.clear();
    this.simulation = this.environment = this.scene = this.skirmish = this.tracers = this.marks = this.arrivals = null;
  }
}
