/* Taking a base: a captain holds each hostile front. While that officer lives, the gates of the front shut before a hunter;
 * they give way to blows, the hunter's or those of allies beside the gate (GateAssault), or open when the captain dies. Only bodies near a hunter ever meet a shut door: groups far
 * away follow the same roads in the same time, so the war never depends on where the hunter stands.
 *
 * Once our side holds the front, the same gates serve its garrison: they shut before an enemy at hand, open for a hunter,
 * and the enemy must break them (GateAssault). A front that has changed hands raises its broken gates again. */
import * as THREE from 'three';
import { poseDoor } from '../entities/FrontScenery.js';
import { GateAssault } from './GateAssault.js';
import { GATE } from '../entities/FrontSetPieces.js';

export const STRONGHOLD = Object.freeze({ hp: 1500, shutWithin: 46, openBeyond: 64, morale: 8, moveSeconds: 1.1, fallSeconds: .55, lieSeconds: 7, prompt: 11, alarm: 44, door: 6, clear: 10, hold: 14, repairSeconds: 90 });
const approach = (value, goal, step) => value < goal ? Math.min(goal, value + step) : Math.max(goal, value - step);

export class Strongholds {
  constructor({ simulation, environment, bodies = () => [] }) {
    this.simulation = simulation; this.environment = environment; this.bodies = bodies; this.events = []; this.seen = new WeakMap(); this.captains = new Map(); this.named = new Map();
    this.assault = new GateAssault({ simulation, root: environment.root ?? null, strike: (item, damage) => this._damage(item, damage, true) }); simulation.gateHold = (group, to) => this._holds(group, to);
    this.gates = (environment.frontScenery?.fronts ?? []).flatMap(front => front.gates.map((gate, i) => ({
      id: `${simulation.config.fronts[front.index]?.id}:gate${i}`, front, frontId: simulation.config.fronts[front.index]?.id, i, gate, hp: STRONGHOLD.hp, shut: false, sunk: 1, fallen: 0, shake: 0, lying: 0, defended: false, brokenUnder: null, repair: 0,
      inner: Math.sign((simulation.config.fronts[front.index]?.position[0] - gate.x) * Math.sin(gate.turn) + (simulation.config.fronts[front.index]?.position[1] - gate.z) * Math.cos(gate.turn)) || -1,
      collider: { x: gate.x, z: gate.z, halfWidth: GATE.opening, halfDepth: .45, height: 7.8, rotation: gate.turn, owner: `front-door-${front.sectorId}` } }))).filter(item => item.frontId);
  }

  /** The one officer who holds this front against the hunters, or null once he is dead: nobody steps into his place
   * until the front has changed hands. An officer who marches away hands it over. */
  captainOf(frontId) {
    const { simulation } = this, front = simulation.fronts.get(frontId); if (!front?.owner || !simulation.areHostile(simulation.config.playerFaction, front.owner)) { this.named.delete(frontId); return null; }
    const known = simulation.units.get(this.named.get(frontId)); if (known) { if (!(known.hp > 0)) return null; const group = simulation.groups.get(known.groupId); if (group?.frontId === frontId && group.state !== 'reserve') return known; }
    for (const group of simulation.groups.values()) { const officer = group.frontId === frontId && group.state !== 'reserve' && simulation.areHostile(simulation.config.playerFaction, group.factionId) ? simulation.units.get(group.officerId) : null; if (officer?.hp > 0 && officer.state !== 'reserve') { this.named.set(frontId, officer.id); return officer; } }
    return null;
  }

  /** Distance from a point to the closed panel, on the ground. */
  _gap({ gate }, x, z, margin = 0) {
    const dx = x - gate.x, dz = z - gate.z, c = Math.cos(gate.turn), s = Math.sin(gate.turn);
    return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - GATE.opening - margin), Math.max(0, Math.abs(dx * s + dz * c) - .45 - margin));
  }

  /** Our side holds this front with soldiers of its own standing there. */
  _garrisoned(frontId) {
    const { simulation } = this, ours = faction => faction && simulation.relationship(faction, simulation.config.playerFaction) === 'allied'; if (!ours(simulation.fronts.get(frontId).owner)) return false;
    for (const group of simulation.groups.values()) if (group.frontId === frontId && !group.path.length && ours(group.factionId) && group.units.some(id => { const unit = simulation.units.get(id); return unit.hp > 0 && !unit.incapacitated && ['active', 'distant'].includes(unit.state); })) return true;
    return false;
  }
  /** An enemy outside the wall shuts the gate; a hunter who comes to it with nobody at his heels has it opened. */
  _alarmed(item, players, bodies) {
    const own = this.simulation.config.playerFaction; let outside = false, close = false;
    for (const body of bodies) { const p = body?.mesh?.position; if (!p || !(body.hp > 0) || !body.factionId || !this.simulation.areHostile(own, body.factionId)) continue; const dx = p.x - item.gate.x, dz = p.z - item.gate.z, gap = Math.hypot(dx, dz); if (gap < STRONGHOLD.clear) close = true; if (gap < STRONGHOLD.alarm && (dx * Math.sin(item.gate.turn) + dz * Math.cos(item.gate.turn)) * item.inner < 0) outside = true; }
    return outside && (close || !players.some(player => player?.hp > 0 && this._gap(item, player.position.x, player.position.z) < STRONGHOLD.door));
  }
  /** A squad still drawn from afar does not walk through a panel shut in its face. Only ever true near a hunter. */
  _holds(group, to) {
    if (!this.simulation.areHostile(this.simulation.config.playerFaction, group.factionId)) return false;
    return this.gates.some(item => { if (!item.defended || !item.shut || item.hp <= 0 || item.frontId !== to) return false; const [u, d] = this.assault._local(item, { x: group.position[0], z: group.position[1] }); return d * item.inner < 0 && Math.abs(d) < STRONGHOLD.hold && Math.abs(u) < STRONGHOLD.hold; });
  }

  _setShut(item, shut) {
    if (item.shut === shut) return; item.shut = shut; const env = this.environment;
    env.colliders = shut ? [...env.colliders, item.collider] : env.colliders.filter(collider => collider !== item.collider);
    env.navigation?.gridCache?.clear(); if (env.navigation) env.navigation.actorPaths = new WeakMap();
    for (const flow of this.flows?.() ?? []) flow.ground.clear();
  }

  /** @returns {string[]} what just happened, for the announcer. */
  update(delta, players) {
    const said = this.events; this.events = []; if (!(delta > 0)) return said;
    const held = new Map(), ours = new Map(), crowd = [...this.bodies()].filter(Boolean); let bodies = null;
    for (const item of this.gates) {
      if (!held.has(item.frontId)) {
        const captain = this.captainOf(item.frontId), before = this.captains.get(item.frontId); held.set(item.frontId, captain); this.captains.set(item.frontId, captain?.id ?? null);
        if (before && !captain && !(this.simulation.units.get(before)?.hp > 0) && this.gates.some(other => other.frontId === item.frontId && other.shut)) said.push(`Capitaine abattu : les portes du front ${item.front.index + 1} s’ouvrent.`);
      }
      const near = Math.min(...players.filter(player => player?.hp > 0).map(player => Math.hypot(player.position.x - item.gate.x, player.position.z - item.gate.z)), Infinity);
      const within = near < (item.shut ? STRONGHOLD.openBeyond : STRONGHOLD.shutWithin); if (within && !ours.has(item.frontId)) ours.set(item.frontId, this._garrisoned(item.frontId));
      item.defended = within && Boolean(ours.get(item.frontId));
      const wanted = item.hp > 0 && within && (Boolean(held.get(item.frontId)) || item.defended && this._alarmed(item, players, crowd));
      if (item.hp <= 0) this._rebuild(item, delta);
      // Never shut on somebody: the panel waits until the way is clear.
      if (wanted && !item.shut) { bodies ??= [...players, ...crowd].filter(Boolean); if (!bodies.some(body => { const at = body.position ?? body.mesh?.position; return at && this._gap(item, at.x, at.z, 1.1) === 0; })) this._setShut(item, true); }
      else if (!wanted) this._setShut(item, false);
      const was = item.sunk + item.fallen * 10 + item.shake * 100;
      item.shake = Math.max(0, item.shake - delta * 3);
      if (item.hp > 0) item.sunk = approach(item.sunk, item.shut ? 0 : 1, delta / STRONGHOLD.moveSeconds);
      else { item.fallen = approach(item.fallen, 1, delta / STRONGHOLD.fallSeconds); item.lying += delta; if (item.lying > STRONGHOLD.lieSeconds) item.sunk = approach(item.sunk, 1, delta / 6); }
      if (was !== item.sunk + item.fallen * 10 + item.shake * 100) poseDoor(item.front.doors, item.gate, item.i, { sunk: item.sunk, fallen: item.fallen ** 2, shake: item.shake ? Math.sin(item.shake * 40) * item.shake * .12 : 0 });
    }
    for (const item of this.assault.update(delta, this.gates.filter(item => item.shut && item.hp > 0), () => crowd, players)) said.push(item.defended ? `L’ennemi attaque la porte du front ${item.front.index + 1} !` : `Vos alliés attaquent la porte du front ${item.front.index + 1}.`);
    said.push(...this.events.splice(0));
    for (const { front } of this.gates) for (const mesh of front.doors) mesh.visible = this.gates.some(item => item.front === front && item.sunk < 1);
    return said;
  }

  /** Whoever took the front raises its gate again once the ground has been quiet for a while. */
  _rebuild(item, delta) {
    const front = this.simulation.fronts.get(item.frontId); if (!front.owner || front.owner === item.brokenUnder || front.contested) { item.repair = 0; return; }
    if ((item.repair += delta) < STRONGHOLD.repairSeconds) return;
    Object.assign(item, { hp: STRONGHOLD.hp, repair: 0, brokenUnder: null, fallen: 0, lying: 0, sunk: 1, shake: 0 }); this.events.push(`Porte du front ${item.front.index + 1} relevée par ses nouveaux maîtres.`);
  }

  /** A hunter's blow on a shut door. One blow counts once, however many frames it lasts. */
  hitWithAttack(attack) {
    if (!attack?.origin?.isVector3 || !(attack.damage > 0) || !Number.isFinite(attack.radius) || attack.targetOnly) return [];
    let seen = this.seen.get(attack); if (!seen) this.seen.set(attack, seen = new Set());
    const hits = [];
    for (const item of this.gates) {
      if (!item.shut || item.defended || item.hp <= 0 || seen.has(item) || attack.origin.y > 9 || this._gap(item, attack.origin.x, attack.origin.z) > attack.radius) continue;
      seen.add(item);
      const { gate } = item, c = Math.cos(gate.turn), s = Math.sin(gate.turn), along = Math.max(-6, Math.min(6, (attack.origin.x - gate.x) * c - (attack.origin.z - gate.z) * s));
      hits.push({ pos: new THREE.Vector3(gate.x + along * c, 2.4, gate.z - along * s), damage: attack.damage, killed: false, kind: 'front_gate', destroyed: this._damage(item, attack.damage) });
    }
    return hits;
  }

  /** @returns {boolean} whether the gate has just given way. */
  _damage(item, amount, allies = false) {
    if (!item.shut || item.hp <= 0) return false;
    item.hp = Math.max(0, item.hp - amount); item.shake = 1; if (item.hp > 0) return false;
    this._setShut(item, false); item.brokenUnder = this.simulation.fronts.get(item.frontId).owner; item.repair = 0; const shaken = this.simulation.breachGate?.(item.frontId, STRONGHOLD.morale, item.defended);
    this.events.push(`Porte enfoncée${item.defended ? ' par l’ennemi' : allies ? ' par vos alliés' : ''} au front ${item.front.index + 1}${shaken ? item.defended ? ' : vos alliés vacillent' : ' : la garnison vacille' : ''} !`); return true;
  }

  prompt(player) {
    const item = this.gates.find(item => item.shut && this._gap(item, player.position.x, player.position.z) < STRONGHOLD.prompt); if (!item || !(player.hp > 0)) return null;
    const crew = this.assault.crewAt(item); if (item.defended) return `Porte tenue par vos alliés ${Math.ceil(100 * item.hp / STRONGHOLD.hp)} %${crew ? ` · ${crew} assaillant${crew > 1 ? 's' : ''} : repoussez-les` : ''}`;
    return `Porte fermée ${Math.ceil(100 * item.hp / STRONGHOLD.hp)} % : la frapper, ou abattre le capitaine${crew ? ` · ${crew} allié${crew > 1 ? 's' : ''} à l’assaut` : ''}`;
  }

  markers() { return this.gates.filter(item => item.shut).map(({ gate, defended }) => ({ position: [gate.x, gate.z], label: defended ? 'porte tenue par vos alliés' : 'porte fermée', glyph: '=' })); }
  serialize() { return { version: 1, gates: this.gates.map(({ id, hp, brokenUnder, repair }) => ({ id, hp, ...(hp ? {} : { brokenUnder, repair }) })), sapped: [...this.assault.sapped], captains: [...this.named] }; }
  restore(saved) {
    if (saved?.version !== 1 || !Array.isArray(saved.gates)) return false;
    for (const row of saved.gates) { const item = this.gates.find(gate => gate.id === row?.id); if (item && Number.isFinite(row.hp) && row.hp >= 0 && row.hp <= STRONGHOLD.hp) { item.hp = row.hp; if (!row.hp) { item.fallen = 1; item.lying = Infinity; item.brokenUnder = this.simulation.factions.has(row.brokenUnder) ? row.brokenUnder : this.simulation.config.fronts.find(front => front.id === item.frontId).owner ?? null; item.repair = Number.isFinite(row.repair) && row.repair >= 0 ? Math.min(row.repair, STRONGHOLD.repairSeconds) : 0; } } }
    if (Array.isArray(saved.captains)) for (const row of saved.captains) if (Array.isArray(row) && this.simulation.fronts.has(row[0]) && this.simulation.units.has(row[1])) this.named.set(row[0], row[1]);
    if (Array.isArray(saved.sapped)) for (const id of saved.sapped) if (this.simulation.units.has(id)) this.assault.sapped.add(id);
    return true;
  }
  dispose() { this.simulation.gateHold = null; this.assault.dispose(); for (const item of this.gates) this._setShut(item, false); this.gates = []; }
}
