/* Whoever besieges a shut gate breaks it: allies beside the hunter, or the enemy when our side holds the base
 * (`item.defended`). Four bearers swing a ram, sappers set one charge each, the others strike. A hive carries no tool:
 * four bodies throw themselves at the panel together, claws rake it, and each spitter's acid is spent once.
 *
 * Only soldiers already standing near the gate take part, on their own side of it and with no enemy at hand; they can be
 * killed like anywhere else. A gate is only ever shut near a hunter, so none of this happens in the war far away.
 * The ram, the charges and the heave are original level design, not equipment seen in a film. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GATE } from '../entities/FrontSetPieces.js';

export const GATE_ASSAULT = Object.freeze({ reach: 36, crew: 10, threat: 7, thinkSeconds: .5, bearers: 4, ramDamage: 110, ramSeconds: 2.4, bladeDamage: 14, heaveDamage: 80, bladeSeconds: 1.5, sapperEvery: 3, chargeDamage: 240, plantSeconds: 2, fuseSeconds: 3, patience: 9 });
const BEARERS = [[-.95, 2.4], [.95, 2.4], [-.95, 4.4], [.95, 4.4]], FACE = [-3.1, 3.1, -4.7, 4.7, -1.3, 1.3, -5.7, 5.7, 0, 2.2].map(u => [u, 1.7]);
const at = body => body.mesh?.position ?? body.position;
const seed = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

function ramGeometry() {
  const paint = (g, color) => { const tint = new THREE.Color(color).toArray(), p = g.toNonIndexed(); p.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from({ length: p.attributes.position.count * 3 }, (_, i) => tint[i % 3] * (.75 + .25 * Math.sin(i / 3 | 0))), 3)); return p; };
  const along = (g, z) => g.rotateX(Math.PI / 2).translate(0, 0, z);
  const parts = [paint(along(new THREE.CylinderGeometry(.33, .38, 4.6, 10), .1), 0x5b4029), paint(along(new THREE.CylinderGeometry(.44, .5, .7, 10), -2.2), 0x8a6b35), paint(along(new THREE.ConeGeometry(.42, .7, 6), 0).rotateX(Math.PI).translate(0, 0, -2.75), 0x9a7c42)];
  for (const z of [-1, .5, 2]) parts.push(paint(along(new THREE.CylinderGeometry(.42, .42, .22, 10), z), 0x3a332b), paint(new THREE.CylinderGeometry(.06, .06, 2.1, 6).rotateZ(Math.PI / 2).translate(0, .05, z), 0x3a332b));
  const merged = mergeGeometries(parts); parts.forEach(part => part.dispose()); return merged;
}

export class GateAssault {
  constructor({ simulation, root = null, strike }) { this.simulation = simulation; this.root = root; this.strike = strike; this.crews = new Map(); this.sapped = new Set(); this.effects = []; this.time = 0; this.thought = 0; }

  _place({ gate }, side, [u, d]) { const c = Math.cos(gate.turn), s = Math.sin(gate.turn); return { x: gate.x + u * c + side * d * s, z: gate.z - u * s + side * d * c, yaw: Math.atan2(-side * s, -side * c) }; }
  _local({ gate }, { x, z }) { const dx = x - gate.x, dz = z - gate.z, c = Math.cos(gate.turn), s = Math.sin(gate.turn); return [dx * c - dz * s, dx * s + dz * c]; }

  /** Who goes to this gate: the side with most free besiegers, nearest first; from outside only against a held base. */
  _muster(item, bodies) {
    const { simulation } = this, own = simulation.config.playerFaction, near = [], enemy = faction => simulation.areHostile(own, faction) !== Boolean(item.defended);
    for (const body of bodies) { const p = body && at(body); if (!p || !(body.hp > 0) || !body.battleUnitId || !body.factionId) continue; const [u, d] = this._local(item, p); if (Math.hypot(u, d) < GATE_ASSAULT.reach + GATE_ASSAULT.threat) near.push({ body, u, d, side: Math.sign(d) || 1, hostile: enemy(body.factionId) }); }
    if (item.defended) for (const { position, hp } of this.hunters ?? []) if (hp > 0) { const [u, d] = this._local(item, position); near.push({ body: {}, u, d, side: Math.sign(d) || 1, hostile: true }); }
    const free = near.filter(({ body, u, d, side, hostile }) => {
      if (hostile || body.isStunned || body.isDowned || body.isRescueRecovering || body.infection || body.carrying || body.carriedBy || body.companionOrderTarget || body.isBoss || Math.hypot(u, d) > GATE_ASSAULT.reach || !item.defended && simulation.relationship(body.factionId, own) !== 'allied') return false;
      const group = simulation.groups.get(body.battleGroupId); if (!group || ['retreat', 'regroup'].includes(group.order?.type) || group.reconstitution?.required) return false;
      return !near.some(other => other.hostile && other.side === side && Math.hypot(other.u - u, other.d - d) < GATE_ASSAULT.threat);
    });
    const count = side => free.filter(entry => entry.side === side).length, side = item.defended ? -item.inner : count(1) >= count(-1) ? 1 : -1;
    return { side, crew: free.filter(entry => entry.side === side).sort((a, b) => Math.hypot(a.u, a.d) - Math.hypot(b.u, b.d) || String(a.body.battleUnitId).localeCompare(String(b.body.battleUnitId))).slice(0, GATE_ASSAULT.crew).map(entry => entry.body) };
  }

  _assign(item, bodies) {
    let party = this.crews.get(item); const { side, crew } = this._muster(item, bodies);
    if (!party) { if (!crew.length) return; this.crews.set(item, party = { side, crew: [], defended: item.defended, hive: this.simulation.factions.get(crew[0].factionId)?.moraleModel === 'hive', swing: 0, struck: false, ram: null, charges: [], said: false }); }
    // A ram already lying on one side stays there; its crew only changes sides with it.
    if (side !== party.side && crew.length) { party.side = side; party.swing = 0; }
    const members = side === party.side ? crew : [], ram = members.length >= GATE_ASSAULT.bearers && !party.scattered, slots = ram && !party.hive ? [...BEARERS, ...FACE.slice(0, 4), FACE[6], FACE[7]] : FACE;
    for (const body of party.crew) if (!members.includes(body)) body.siege = null;
    const taken = new Set(), kept = members.map(body => { const slot = body.siege?.slot; if (body.siege?.ram === ram && slot < slots.length && !taken.has(slot)) { taken.add(slot); return slot; } return null; });
    members.forEach((body, i) => { let slot = kept[i]; if (slot === null) { slot = 0; while (taken.has(slot)) slot++; taken.add(slot); } body.siege = { ...(body.siege ?? { drawn: 0, blow: 0, wait: seed(body.battleUnitId) % 10 / 10, planting: 0 }), ...this._place(item, party.side, slots[slot]), slot, ram, bearer: ram && slot < GATE_ASSAULT.bearers }; });
    party.crew = members;
  }

  _swing(body) { if (body.isLightFighter) { body.action = 1; body.hand = -body.hand; } body.siege.drawn = 0; body.siege.blow = .3; }

  /** @param gates shut gates, still standing. @returns the gates whose assault has just begun. */
  update(delta, gates, bodies, hunters = []) {
    this.time += delta; this.hunters = hunters; const begun = [];
    for (const [item, party] of this.crews) if (!gates.includes(item) || party.defended !== item.defended) this._disband(item, party);
    if (!gates.length) return begun;
    if ((this.thought -= delta) <= 0) { this.thought = GATE_ASSAULT.thinkSeconds; const all = [...bodies()]; for (const item of gates) this._assign(item, all); }
    for (const [item, party] of this.crews) {
      const posted = party.crew.filter(body => { const s = body.siege; if (!s || !(body.hp > 0)) return false; const p = at(body); s.posted = Math.hypot(p.x - s.x, p.z - s.z) < 2; s.blow = Math.max(0, s.blow - delta); return s.posted; });
      if (posted.length && !party.said) { party.said = true; begun.push(item); }
      const bearers = posted.filter(body => body.siege.bearer), manned = bearers.length === GATE_ASSAULT.bearers;
      // Bearers who cannot reach their place: the others stop waiting for the ram.
      party.waiting = manned || !party.crew.some(body => body.siege?.bearer) ? 0 : (party.waiting ?? 0) + delta; if (party.waiting > GATE_ASSAULT.patience) { party.scattered = true; this.thought = 0; }
      if (manned) {
        const before = party.swing; party.swing += delta / GATE_ASSAULT.ramSeconds; const phase = party.swing % 1; for (const body of bearers) body.siege.drawn = phase < .65 ? phase / .65 : 0;
        if (before % 1 < .74 && (phase >= .74 || phase < before % 1)) { const { x, z } = this._place(item, party.side, [0, .5]); for (const body of bearers) this._swing(body); this.effects.push({ kind: party.hive ? 'heave' : 'ram', position: new THREE.Vector3(x, 1.7, z) }); this.strike(item, party.hive ? GATE_ASSAULT.heaveDamage : GATE_ASSAULT.ramDamage); }
      } else for (const body of bearers) body.siege.drawn = 0;
      if (!party.hive) this._drawRam(item, party, party.crew.some(body => body.siege?.bearer), manned);
      for (const body of posted) {
        const s = body.siege; if (s.bearer || item.hp <= 0) continue;
        if (seed(body.battleUnitId) % GATE_ASSAULT.sapperEvery === 0 && !this.sapped.has(body.battleUnitId)) {
          s.planting += delta; s.drawn = .4;
          if (s.planting >= GATE_ASSAULT.plantSeconds) { this.sapped.add(body.battleUnitId); s.drawn = 0; this._plant(item, party, s.slot); }
          continue;
        }
        s.wait += delta; s.drawn = Math.min(1, s.wait / GATE_ASSAULT.bladeSeconds);
        if (s.wait < GATE_ASSAULT.bladeSeconds) continue;
        s.wait = 0; this._swing(body); const p = at(body); this.effects.push({ kind: party.hive ? 'claw' : 'blade', position: new THREE.Vector3(p.x + Math.sin(s.yaw) * 1.2, p.y + 1.6, p.z + Math.cos(s.yaw) * 1.2) }); this.strike(item, GATE_ASSAULT.bladeDamage);
      }
      for (const charge of [...party.charges]) {
        charge.left -= delta; if (charge.mesh) charge.mesh.children[0].visible = charge.left * (charge.left < 1 ? 8 : 3) % 1 < .5;
        if (charge.left > 0) continue;
        party.charges.splice(party.charges.indexOf(charge), 1); charge.mesh?.removeFromParent(); this.effects.push({ kind: party.hive ? 'acid' : 'charge', position: charge.position }); this.strike(item, GATE_ASSAULT.chargeDamage);
      }
    }
    return begun;
  }

  _drawRam(item, party, present, manned) {
    if (!this.root) return;
    if (present && !party.ram) { this.geometry ??= ramGeometry(); this.material ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: .15 }); party.ram = new THREE.Mesh(this.geometry, this.material); party.ram.name = 'gate-ram'; party.ram.castShadow = party.ram.receiveShadow = true; this.root.add(party.ram); party.height = .45; }
    if (!party.ram) return; if (!present && party.scattered) { party.ram.removeFromParent(); party.ram = null; return; }
    const phase = party.swing % 1, back = !manned ? 0 : phase < .65 ? Math.sin(phase / .65 * Math.PI / 2) * 1.4 : phase < .74 ? 1.4 * (1 - ((phase - .65) / .09) ** 2) : 0, { x, z, yaw } = this._place(item, party.side, [0, 3.55 + back]);
    // On the ground until four soldiers hold it.
    party.height += ((manned ? 1.75 : .45) - party.height) * .12; party.ram.position.set(x, party.height, z); party.ram.rotation.y = yaw + Math.PI;
  }

  _plant(item, party, slot) {
    const u = FACE[slot % FACE.length][0], { x, z } = this._place(item, party.side, [u, .62]), position = new THREE.Vector3(x, 1.5, z); let mesh = null; if (party.hive) this.effects.push({ kind: 'spit', position });
    if (this.root && !party.hive) { this.box ??= new THREE.BoxGeometry(.5, .42, .22); this.dot ??= new THREE.SphereGeometry(.1, 8, 6); this.shell ??= new THREE.MeshStandardMaterial({ color: 0x4a4238, metalness: .6, roughness: .5 }); this.light ??= new THREE.MeshBasicMaterial({ color: 0xff3a22, toneMapped: false });
      mesh = new THREE.Mesh(this.box, this.shell); mesh.name = 'gate-charge'; mesh.position.copy(position); mesh.rotation.y = item.gate.turn; const dot = new THREE.Mesh(this.dot, this.light); dot.position.z = party.side * .14; mesh.add(dot); this.root.add(mesh); }
    party.charges.push({ left: GATE_ASSAULT.fuseSeconds, position, mesh });
  }

  crewAt(item) { return this.crews.get(item)?.crew.filter(body => body.siege?.posted && body.hp > 0).length ?? 0; }
  takeEffects() { const list = this.effects; this.effects = []; return list; }
  _disband(item, party) { for (const body of party.crew) body.siege = null; party.ram?.removeFromParent(); for (const { mesh } of party.charges) mesh?.removeFromParent(); this.crews.delete(item); }
  dispose() { for (const [item, party] of [...this.crews]) this._disband(item, party); for (const owned of [this.geometry, this.material, this.box, this.dot, this.shell, this.light]) owned?.dispose(); this.effects = []; }
}
