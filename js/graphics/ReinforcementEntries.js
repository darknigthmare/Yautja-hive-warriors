/* Where a reinforcement wave physically comes from.
 *
 * BattleSimulation decides which finite reserve group arrives, where and when.
 * This only shows it: the announcement opens an entry at the group's own place,
 * and its allocated soldiers climb, rope or drop out of it one after the other.
 * An entry never creates a soldier, moves a group or changes an arrival time.
 */
import * as THREE from 'three';
import { createDropshipModel } from './SupportModels.js';
import { disposeObject } from '../engine/SceneResources.js';

export const REINFORCEMENT_ENTRY_POLICY = Object.freeze({
  version: 'reinforcement-entries-v1', visibleDistance: 170, maxEntries: 8,
  // Seconds between two soldiers, and for one of them to come out.
  stagger: .22, emerge: Object.freeze({ aircraft: 1.3, hatch: 1.2, burrow: 1, drop: .6 }), linger: 5, approach: 3
});
const DEPTH = 3.8, HOVER = 11, BLACK = 0x050607;
const ease = t => t * t * (3 - 2 * t);

const COLONIAL_SQUADS = new Set(['GRP-39', 'GRP-60']);
/** Only Colonial Marines own a dropship here: the rendered level is a stage, not the operation's place or era. */
export const hasColonialMarines = config => config?.groups?.some(group => COLONIAL_SQUADS.has(group.sourceTemplateIds?.[0])) === true;

export class ReinforcementEntries {
  constructor(scene, environment, simulation, { players = () => [], audio = null } = {}) {
    this.scene = scene; this.environment = environment; this.simulation = simulation;
    this.players = players; this.audio = audio;
    this.root = new THREE.Group(); this.root.name = 'reinforcement-entries'; scene.add(this.root);
    this.entries = new Map(); this.leaving = new Map(); this.aircraft = undefined; this.time = 0; this.disposed = false;
  }

  /** Built behind the first frame rather than in the middle of a fight. */
  _prepareAircraft() {
    this.aircraft = hasColonialMarines(this.simulation.config) ? createDropshipModel() : null;
    if (this.aircraft) { this.aircraft.visible = false; this.aircraft.name = 'reinforcement-aircraft'; this.root.add(this.aircraft); }
  }

  /** Room for the ropes and the hull over the whole squad; unknown geometry counts as covered. */
  _openSky(position) {
    if (typeof this.environment?.traceSegment !== 'function') return false;
    const from = position.clone(); from.y += 5;
    return !this.environment.traceSegment(from, from.clone().setY(from.y + 60), { radius: 4 });
  }

  _style(species, position) {
    if (species === 'xenomorph' || species === 'xeno') return 'burrow';
    if (species === 'yautja') return 'drop';
    // One aircraft for human troops under an open sky; synthetics and covered places use the service lifts.
    const free = this.aircraft && ![...this.entries.values()].some(entry => entry.style === 'aircraft');
    return species === 'human' && free && this._openSky(position) ? 'aircraft' : 'hatch';
  }

  onEvent(event) {
    if (this.disposed) return;
    if (event?.type === 'reinforcements_inbound') this._open(event.groupId);
    else if (event?.type === 'reinforcements_cancelled') { const entry = this.entries.get(event.groupId); if (entry) entry.closeAt = this.time; }
    else if (event?.type === 'reinforcements_arrived') {
      const entry = this.entries.get(event.groupId) ?? this._open(event.groupId), group = this.simulation.groups.get(event.groupId);
      if (!entry || !group) return;
      let order = 0; const { stagger, emerge, linger } = REINFORCEMENT_ENTRY_POLICY;
      for (const id of group.units) if (this.simulation.units.get(id)?.state === 'distant') this.leaving.set(id, { style: entry.style, start: this.time + order++ * stagger });
      entry.arrived = this.time; entry.closeAt = this.time + order * stagger + emerge[entry.style] + linger;
    }
  }

  _open(groupId) {
    const group = this.simulation.groups.get(groupId), players = this.players().filter(player => player?.hp > 0 && player.position);
    if (!group || this.entries.size >= REINFORCEMENT_ENTRY_POLICY.maxEntries) return null;
    const [x, z] = group.position, near = players.map(player => ({ player, distance: Math.hypot(player.position.x - x, player.position.z - z) })).sort((a, b) => a.distance - b.distance)[0];
    if (!near || near.distance > REINFORCEMENT_ENTRY_POLICY.visibleDistance) return null;
    const y = this.environment?.getElevationAt?.(x, z, near.player.position.y) ?? near.player.position.y, position = new THREE.Vector3(x, y, z);
    const species = this.simulation.units.get(group.units[0])?.species, style = this._style(species, position);
    const entry = { style, position, openedAt: this.time, arrived: null, closeAt: Infinity, heading: Math.atan2(near.player.position.x - x, near.player.position.z - z) };
    entry.mesh = this[`_build_${style}`](); entry.mesh.position.copy(position); entry.mesh.rotation.y = entry.heading;
    entry.mesh.traverse(part => { part.raycast = () => {}; }); entry.mesh.userData = { purelyVisual: true, notACombatant: true, reinforcementStyle: style };
    this.root.add(entry.mesh); this.entries.set(groupId, entry);
    if (near.distance < 110) this.audio?.[{ aircraft: 'playDropshipFlyby', hatch: 'playHydraulicDoorGrind', burrow: 'playXenoHiss', drop: 'playYautjaDropshipSwoop' }[style]]?.();
    return entry;
  }

  /** Service lift: two steel leaves slide apart over a lit shaft. */
  _build_hatch() {
    const root = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: 0x4b5154, roughness: .55, metalness: .6 });
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ color: BLACK })); shaft.rotation.x = -Math.PI / 2; shaft.position.y = .05; root.add(shaft);
    const warning = new THREE.MeshBasicMaterial({ color: 0xffa21f, toneMapped: false });
    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(4.6, .14, 9.2), steel); leaf.name = 'leaf'; leaf.userData.side = side; leaf.position.set(side * 2.3, .1, 0); root.add(leaf);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, 9.8), steel); curb.position.set(side * 4.75, .15, 0); root.add(curb);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(.1, .08, 9.6), warning); strip.position.set(side * 4.75, .34, 0); root.add(strip);
    }
    return root;
  }

  /** Resin mound torn open from below. */
  _build_burrow() {
    const root = new THREE.Group(), resin = new THREE.MeshStandardMaterial({ color: 0x1d1a17, roughness: .32, metalness: .1, flatShading: true });
    const hole = new THREE.Mesh(new THREE.CircleGeometry(4, 20), new THREE.MeshBasicMaterial({ color: BLACK })); hole.rotation.x = -Math.PI / 2; hole.position.y = .06; root.add(hole);
    const rim = new THREE.TorusGeometry(4.2, .75, 6, 22), point = rim.attributes.position;
    for (let i = 0; i < point.count; i++) { const angle = Math.atan2(point.getY(i), point.getX(i)), swell = 1 + Math.sin(angle * 5) * .1 + Math.sin(angle * 9 + 1) * .07; point.setXYZ(i, point.getX(i) * swell, point.getY(i) * swell, point.getZ(i) * (1 + Math.sin(angle * 7) * .35)); }
    rim.computeVertexNormals(); const mound = new THREE.Mesh(rim, resin); mound.rotation.x = -Math.PI / 2; root.add(mound);
    for (let i = 0; i < 7; i++) {
      const angle = i / 7 * Math.PI * 2 + .3, rib = new THREE.Mesh(new THREE.ConeGeometry(.28, 1.8 + i % 3 * .5, 5), resin);
      rib.position.set(Math.cos(angle) * 4.6, .7, Math.sin(angle) * 4.6); rib.rotation.set(Math.sin(angle) * .5, 0, -Math.cos(angle) * .5); root.add(rib);
    }
    return root;
  }

  /** Clan landing: a shimmer where a cloaked ship hangs, a ring where they land. */
  _build_drop() {
    const root = new THREE.Group(), glow = opacity => new THREE.MeshBasicMaterial({ color: 0x7fe6ff, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const column = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.2, 14, 24, 1, true), glow(.03)); column.position.y = 7; column.name = 'shimmer'; root.add(column);
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.9, 4.3, 40), glow(.55)); ring.rotation.x = -Math.PI / 2; ring.position.y = .08; ring.name = 'shimmer'; root.add(ring);
    return root;
  }

  /** Four ropes under the shared aircraft, which flies in during the announcement. */
  _build_aircraft() {
    const root = new THREE.Group(), rope = new THREE.MeshStandardMaterial({ color: 0x1c1d1c, roughness: .9 });
    for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) { const line = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, HOVER, 5), rope); line.name = 'rope'; line.position.set(x, HOVER / 2, z); line.visible = false; root.add(line); }
    return root;
  }

  /** Null once a soldier stands on the ground. `lift` is metres above (or below) the floor. */
  pose(unitId) {
    const leaving = this.leaving.get(unitId);
    if (!leaving) return null;
    const t = (this.time - leaving.start) / REINFORCEMENT_ENTRY_POLICY.emerge[leaving.style];
    if (t < 0) return { hidden: true, lift: leaving.style === 'aircraft' || leaving.style === 'drop' ? HOVER - 2 : -DEPTH };
    if (t >= 1) return null;
    return { hidden: false, lift: leaving.style === 'aircraft' ? (HOVER - 2) * (1 - t) : leaving.style === 'drop' ? (HOVER - 2) * (1 - t * t) : -DEPTH * (1 - ease(t)) };
  }

  update(delta) {
    if (this.disposed || !(delta > 0)) return;
    if (this.aircraft === undefined) this._prepareAircraft();
    this.time += delta;
    for (const [id, leaving] of this.leaving) if (this.time - leaving.start >= REINFORCEMENT_ENTRY_POLICY.emerge[leaving.style]) this.leaving.delete(id);
    for (const [groupId, entry] of this.entries) {
      const age = this.time - entry.openedAt, gone = this.time - entry.closeAt, open = Math.min(1, age / 1.2) * (1 - THREE.MathUtils.clamp(gone, 0, 1));
      if (entry.style === 'aircraft') {
        // In from sixty metres behind its troops, then away over the front.
        const inbound = 1 - Math.min(1, age / REINFORCEMENT_ENTRY_POLICY.approach), out = Math.max(0, gone + REINFORCEMENT_ENTRY_POLICY.linger - .6);
        const along = -60 * inbound * inbound + 9 * out * out, ship = this.aircraft;
        ship.visible = true; ship.rotation.set(-.06 * inbound + Math.min(.12, out * .06), entry.heading, 0);
        ship.position.set(entry.position.x + Math.sin(entry.heading) * along, entry.position.y + HOVER + 5 * inbound + out * out * 1.5 + Math.sin(this.time * 1.7) * .15, entry.position.z + Math.cos(entry.heading) * along);
        for (const rope of entry.mesh.children) rope.visible = !inbound && !out;
        if (out > 3.4) { ship.visible = false; this._close(groupId, entry); }
        continue;
      }
      if (entry.style === 'hatch') for (const leaf of entry.mesh.children) { if (leaf.name === 'leaf') leaf.position.x = leaf.userData.side * (2.3 + ease(open) * 4.4); }
      else if (entry.style === 'burrow') entry.mesh.scale.set(Math.max(.01, ease(open)), Math.max(.01, open), Math.max(.01, ease(open)));
      else for (const part of entry.mesh.children) part.material.opacity = (part.geometry.type === 'RingGeometry' ? .55 : .03) * open * (.8 + Math.sin(this.time * 17) * .2);
      if (gone > 1) this._close(groupId, entry);
    }
  }

  _close(groupId, entry) { disposeObject(entry.mesh); this.entries.delete(groupId); }

  getStats() { return { policy: REINFORCEMENT_ENTRY_POLICY.version, entries: [...this.entries.values()].map(entry => entry.style), leaving: this.leaving.size }; }

  dispose() {
    if (this.disposed) return;
    for (const [id, entry] of [...this.entries]) this._close(id, entry);
    if (this.aircraft) disposeObject(this.aircraft);
    this.disposed = true; this.root.removeFromParent(); this.leaving.clear();
    this.simulation = this.environment = this.audio = this.aircraft = null; this.players = () => [];
  }
}
