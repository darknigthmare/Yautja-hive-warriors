/* Taking a base: a captain holds each hostile front. While that officer lives, the gates of the front shut before a hunter;
 * they give way to blows, the hunter's or those of allies beside the gate (GateAssault), or open when the captain dies. Only bodies near a hunter ever meet a shut door: groups far
 * away follow the same roads in the same time, so the war never depends on where the hunter stands. */
import * as THREE from 'three';
import { poseDoor } from '../entities/FrontScenery.js';
import { GateAssault } from './GateAssault.js';
import { GATE } from '../entities/FrontSetPieces.js';

export const STRONGHOLD = Object.freeze({ hp: 1500, shutWithin: 46, openBeyond: 64, morale: 8, moveSeconds: 1.1, fallSeconds: .55, lieSeconds: 7, prompt: 11 });
const approach = (value, goal, step) => value < goal ? Math.min(goal, value + step) : Math.max(goal, value - step);

export class Strongholds {
  constructor({ simulation, environment, bodies = () => [] }) {
    this.simulation = simulation; this.environment = environment; this.bodies = bodies; this.events = []; this.seen = new WeakMap(); this.captains = new Map(); this.named = new Map();
    this.assault = new GateAssault({ simulation, root: environment.root ?? null, strike: (item, damage) => this._damage(item, damage, true) });
    this.gates = (environment.frontScenery?.fronts ?? []).flatMap(front => front.gates.map((gate, i) => ({
      id: `${simulation.config.fronts[front.index]?.id}:gate${i}`, front, frontId: simulation.config.fronts[front.index]?.id, i, gate, hp: STRONGHOLD.hp, shut: false, sunk: 1, fallen: 0, shake: 0, lying: 0,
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

  _setShut(item, shut) {
    if (item.shut === shut) return; item.shut = shut; const env = this.environment;
    env.colliders = shut ? [...env.colliders, item.collider] : env.colliders.filter(collider => collider !== item.collider);
    env.navigation?.gridCache?.clear(); if (env.navigation) env.navigation.actorPaths = new WeakMap();
    for (const flow of this.flows?.() ?? []) flow.ground.clear();
  }

  /** @returns {string[]} what just happened, for the announcer. */
  update(delta, players) {
    const said = this.events; this.events = []; if (!(delta > 0)) return said;
    const held = new Map(); let bodies = null;
    for (const item of this.gates) {
      if (!held.has(item.frontId)) {
        const captain = this.captainOf(item.frontId), before = this.captains.get(item.frontId); held.set(item.frontId, captain); this.captains.set(item.frontId, captain?.id ?? null);
        if (before && !captain && !(this.simulation.units.get(before)?.hp > 0) && this.gates.some(other => other.frontId === item.frontId && other.shut)) said.push(`Capitaine abattu : les portes du front ${item.front.index + 1} s’ouvrent.`);
      }
      const near = Math.min(...players.filter(player => player?.hp > 0).map(player => Math.hypot(player.position.x - item.gate.x, player.position.z - item.gate.z)), Infinity);
      const wanted = item.hp > 0 && Boolean(held.get(item.frontId)) && near < (item.shut ? STRONGHOLD.openBeyond : STRONGHOLD.shutWithin);
      // Never shut on somebody: the panel waits until the way is clear.
      if (wanted && !item.shut) { bodies ??= [...players, ...this.bodies()].filter(Boolean); if (!bodies.some(body => { const at = body.position ?? body.mesh?.position; return at && this._gap(item, at.x, at.z, 1.1) === 0; })) this._setShut(item, true); }
      else if (!wanted) this._setShut(item, false);
      const was = item.sunk + item.fallen * 10 + item.shake * 100;
      item.shake = Math.max(0, item.shake - delta * 3);
      if (item.hp > 0) item.sunk = approach(item.sunk, item.shut ? 0 : 1, delta / STRONGHOLD.moveSeconds);
      else { item.fallen = approach(item.fallen, 1, delta / STRONGHOLD.fallSeconds); item.lying += delta; if (item.lying > STRONGHOLD.lieSeconds) item.sunk = approach(item.sunk, 1, delta / 6); }
      if (was !== item.sunk + item.fallen * 10 + item.shake * 100) poseDoor(item.front.doors, item.gate, item.i, { sunk: item.sunk, fallen: item.fallen ** 2, shake: item.shake ? Math.sin(item.shake * 40) * item.shake * .12 : 0 });
    }
    for (const item of this.assault.update(delta, this.gates.filter(item => item.shut && item.hp > 0), this.bodies)) said.push(`Vos alliés attaquent la porte du front ${item.front.index + 1}.`);
    said.push(...this.events.splice(0));
    for (const { front } of this.gates) for (const mesh of front.doors) mesh.visible = this.gates.some(item => item.front === front && item.sunk < 1);
    return said;
  }

  /** A hunter's blow on a shut door. One blow counts once, however many frames it lasts. */
  hitWithAttack(attack) {
    if (!attack?.origin?.isVector3 || !(attack.damage > 0) || !Number.isFinite(attack.radius) || attack.targetOnly) return [];
    let seen = this.seen.get(attack); if (!seen) this.seen.set(attack, seen = new Set());
    const hits = [];
    for (const item of this.gates) {
      if (!item.shut || item.hp <= 0 || seen.has(item) || attack.origin.y > 9 || this._gap(item, attack.origin.x, attack.origin.z) > attack.radius) continue;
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
    this._setShut(item, false); const shaken = this.simulation.breachGate?.(item.frontId, STRONGHOLD.morale);
    this.events.push(`Porte enfoncée${allies ? ' par vos alliés' : ''} au front ${item.front.index + 1}${shaken ? ' : la garnison vacille' : ''} !`); return true;
  }

  prompt(player) {
    const item = this.gates.find(item => item.shut && this._gap(item, player.position.x, player.position.z) < STRONGHOLD.prompt); if (!item || !(player.hp > 0)) return null;
    const crew = this.assault.crewAt(item);
    return `Porte fermée ${Math.ceil(100 * item.hp / STRONGHOLD.hp)} % : la frapper, ou abattre le capitaine${crew ? ` · ${crew} allié${crew > 1 ? 's' : ''} à l’assaut` : ''}`;
  }

  markers() { return this.gates.filter(item => item.shut).map(({ gate }) => ({ position: [gate.x, gate.z], label: 'porte fermée', glyph: '=' })); }
  serialize() { return { version: 1, gates: this.gates.map(({ id, hp }) => ({ id, hp })), sapped: [...this.assault.sapped], captains: [...this.named] }; }
  restore(saved) {
    if (saved?.version !== 1 || !Array.isArray(saved.gates)) return false;
    for (const row of saved.gates) { const item = this.gates.find(gate => gate.id === row?.id); if (item && Number.isFinite(row.hp) && row.hp >= 0 && row.hp <= STRONGHOLD.hp) { item.hp = row.hp; if (!row.hp) { item.fallen = 1; item.lying = Infinity; } } }
    if (Array.isArray(saved.captains)) for (const row of saved.captains) if (Array.isArray(row) && this.simulation.fronts.has(row[0]) && this.simulation.units.has(row[1])) this.named.set(row[0], row[1]);
    if (Array.isArray(saved.sapped)) for (const id of saved.sapped) if (this.simulation.units.has(id)) this.assault.sapped.add(id);
    return true;
  }
  dispose() { this.assault.dispose(); for (const item of this.gates) this._setShut(item, false); this.gates = []; }
}
