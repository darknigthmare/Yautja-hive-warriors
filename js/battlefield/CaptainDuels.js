/* The officer who holds a front fights a duel: a short entrance, a guard to break, one signature attack that belongs to
 * his people and is always drawn on the ground first, and a reward once the front is taken.
 *
 * Hit points, damage profiles and identities are those of the allocated soldier. The guard only spreads the same life
 * over a real exchange. Attacks take their turn in the CombatDirector like every other. Four named rival chiefs fight
 * the same way wherever they stand, each with a signature of his own and two turning points on the life he already had;
 * the other named enemies keep their own encounter. Original moves, not taken from a film. */
import * as THREE from 'three';
import { canDetectConcealedTarget } from '../engine/HunterStealth.js';
import { releaseHostileAttack } from '../engine/HostilePressure.js';

export const CAPTAIN_DUEL = Object.freeze({ meet: 24, leave: 46, entranceSeconds: 1.8, guard: 100, guardShare: .2, guardPerLife: 60, guardPerBlow: 20, missGuard: 40, openSeconds: 3.6, first: 2.5, every: 6.5, retry: 1.5, rewardReach: 90, rewardScore: 750, turns: [.65, .3], quicker: .8 });
/** lane: a strip in front of the body; circle: around where the hunter stood, or around the body itself; ring: around
 * the body, safe against him. `turns`: several strips at once; `volley`: several circles, one after the other. */
export const SIGNATURES = Object.freeze({
  yautja: { name: 'Bond du jugement', shape: 'circle', radius: 3.4, windup: 1.25, damage: 1.7, until: 15, leap: true },
  human: { name: 'Tir de barrage', shape: 'lane', length: 22, width: 2.6, windup: 1.35, damage: 1.5, until: 20, ranged: true },
  synthetic: { name: 'Frappe de contention', shape: 'circle', radius: 4.8, windup: 1.4, damage: 1.8, until: 4.6, around: true },
  xenomorph: { name: 'Ruée de la ruche', shape: 'lane', length: 13, width: 3, windup: 1.1, damage: 1.7, until: 12, rush: true },
  runner: { name: 'Bond du coureur', shape: 'circle', radius: 2.8, windup: .9, damage: 1.6, until: 14, leap: true }
});
/** The chiefs of the original clans (catalogue BOS-26, 27, 37, 38): each move follows the trade written on his sheet. */
export const CHIEF_SIGNATURES = Object.freeze({
  'BOS-26': { name: 'Trois pistes', shape: 'lane', length: 19, width: 1.7, turns: [-.55, 0, .55], windup: 1.3, damage: 1.5, until: 18, ranged: true, shift: 6 },
  'BOS-27': { name: 'Salve de siège', shape: 'circle', radius: 3, volley: 3, spread: 4.4, beat: .45, windup: 1.4, damage: 1.7, until: 24, ranged: true, indirect: true },
  'BOS-37': { name: 'Chaîne de récupération', shape: 'lane', length: 15, width: 2.2, windup: 1.15, damage: 1.1, until: 14, ranged: true, drag: 2.8 },
  'BOS-38': { name: 'Cercle du gardien', shape: 'ring', radius: 10.5, inner: 4, windup: 1.45, damage: 1.8, until: 10, around: true }
});
const PEOPLE = { yautja: ['Chef de clan rival', 'Clan rival'], human: ['Officier', 'Force humaine'], synthetic: ['Unité meneuse', 'Synthétiques'], xenomorph: ['Meneur de la ruche', 'Ruche'] };
const isChief = unit => Object.hasOwn(CHIEF_SIGNATURES, unit.uniqueId ?? '');
export const signatureOf = unit => (isChief(unit) ? CHIEF_SIGNATURES[unit.uniqueId] : null) ?? SIGNATURES[unit.actorType] ?? SIGNATURES[unit.species] ?? SIGNATURES.yautja;
export const captainTitle = unit => /^original_/.test(unit.profileName ?? '') || !unit.profileName ? PEOPLE[unit.species]?.[0] ?? 'Officier' : unit.profileName;
const TROOPS = { yautja: ['Guerrier de clan', 'Officier de clan'], human: ['Soldat', 'Officier'], xeno: ['Xénomorphe', 'Meneur de la ruche'], synthetic: ['Synthétique', 'Unité meneuse'] };
/** What the hunter's mask reads on a locked body: never an internal id, never a note about the model used. */
export const targetTitle = body => {
  const [, species, role] = /^original_(yautja|human|xeno|synthetic)_(soldier|officer)$/.exec(body.profileName ?? '') ?? [];
  return species ? TROOPS[species][Number(role === 'officer')] : (body.profileName ?? body.name)?.replace(/ \([^)]*proxy\)/, '') ?? body.type ?? 'Cible';
};
const at = body => body.mesh.position;

export class CaptainDuels {
  constructor({ simulation, environment, strongholds, director, bodyOf, root = null }) {
    this.simulation = simulation; this.environment = environment; this.strongholds = strongholds; this.director = director; this.bodyOf = bodyOf; this.root = root;
    this.duels = new Map(); this.met = new Set(); this.beaten = new Map(); this.rewarded = new Set(); this.events = []; this.time = 0; this.chiefs = [...simulation.units.values()].filter(isChief); simulation.captainDuels = this;
  }

  /** Wounds on a captain on his guard. Called once per blow by every damage door. @returns the damage that goes through. */
  guard(body, amount) {
    const duel = body?.duel; if (!duel || !(amount > 0) || duel.open > 0) return amount;
    duel.guard -= Math.min(CAPTAIN_DUEL.guardPerBlow, amount / body.maxHp * CAPTAIN_DUEL.guardPerLife); if (duel.guard <= 0) { this._open(duel); return amount; }
    return amount * CAPTAIN_DUEL.guardShare;
  }

  _open(duel) {
    duel.guard = 0; duel.open = CAPTAIN_DUEL.openSeconds; this._cancel(duel, CAPTAIN_DUEL.openSeconds + 1); duel.body.duelBusy = true;
    this.events.push({ kind: 'open', position: at(duel.body).clone(), text: 'Garde brisée : frappez !' });
  }
  _cancel(duel, wait = CAPTAIN_DUEL.retry) { if (duel.attack) { releaseHostileAttack(duel.body.combatManager ?? { combatDirector: this.director }, duel.body); this._hideMark(duel); duel.attack = null; } duel.wait = Math.max(duel.wait, wait); duel.body.duelBusy = false; }

  update(delta, players) {
    const { simulation } = this, living = players.filter(player => player?.hp > 0), said = this.events; this.events = []; if (!(delta > 0)) return said;
    this.time += delta;
    for (const front of simulation.fronts.values()) {
      const unit = this.strongholds.captainOf(front.id); this._watch(front.id, unit && !unit.uniqueId && !unit.sourceBossType ? unit : null, front.id, living, delta); this._outcome(front, living);
    }
    for (const unit of this.chiefs) this._watch(unit.id, unit.hp > 0 && simulation.areHostile(simulation.config.playerFaction, unit.factionId) ? unit : null, simulation.groups.get(unit.groupId).frontId, living, delta);
    said.push(...this.events.splice(0)); return said;
  }

  /** One possible duel, held under `key`: a front for its captain, the soldier himself for a named chief. */
  _watch(key, unit, frontId, living, delta) {
    let duel = this.duels.get(key); if (duel && duel.unit !== unit) { this._leave(key, duel); duel = null; }
    const body = unit ? this.bodyOf(unit.id) : null; if (!body?.mesh || !(body.hp > 0)) { if (duel) this._leave(key, duel); return; }
    const near = living.reduce((best, player) => { const d = player.position.distanceTo(at(body)); return d < best.d ? { d, player } : best; }, { d: Infinity, player: null });
    if (duel && duel.body !== body) { this._cancel(duel); duel.body.duel = null; duel.body = body; body.duel = duel; } // The same soldier, drawn with more or less detail.
    if (!duel && near.d < CAPTAIN_DUEL.meet && canDetectConcealedTarget(body, near.player, this.environment) && this._sees(body, near.player)) {
      duel = { frontId, unit, body, guard: CAPTAIN_DUEL.guard, open: 0, wait: CAPTAIN_DUEL.first, entrance: 0, attack: null, target: near.player, turn: this._turn(body) }; this.duels.set(key, duel); body.duel = duel;
      if (!this.met.has(unit.id)) { this.met.add(unit.id); duel.entrance = CAPTAIN_DUEL.entranceSeconds; duel.wait += duel.entrance; body.duelBusy = true; releaseHostileAttack(body.combatManager ?? { combatDirector: this.director }, body);
        this.events.push({ kind: 'entrance', species: unit.species, position: at(body).clone(), title: captainTitle(unit), text: isChief(unit) ? `${captainTitle(unit)} vous défie !` : `${captainTitle(unit)} tient le front ${this._number(frontId)}. Duel !` }); }
    } else if (duel && near.d > CAPTAIN_DUEL.leave) { this._leave(key, duel); return; }
    if (duel) this._fight(duel, delta, near.player);
  }
  /** A chief's turning points, read from the life he has: nothing to save, nothing given back. */
  _turn(body) { return CAPTAIN_DUEL.turns.filter(share => body.hp <= body.maxHp * share).length; }

  _number(frontId) { return this.simulation.config.fronts.findIndex(front => front.id === frontId) + 1; }
  _sees(body, player) { return this.environment.hasLineOfSight?.(at(body).clone().setY(at(body).y + 1.4), player.position.clone().setY(player.position.y + 1.4)) !== false; }

  _fight(duel, delta, player) {
    const { body } = duel, sign = signatureOf(duel.unit), here = at(body); duel.target = player ?? duel.target; if (!player) { this._cancel(duel); return; }
    if (isChief(duel.unit)) { const turn = this._turn(body); if (turn > duel.turn) this.events.push({ kind: 'turn', species: duel.unit.species, position: here.clone(), text: turn > 1 ? `${captainTitle(duel.unit)} joue sa vie.` : `${captainTitle(duel.unit)} presse l’attaque.` }); duel.turn = turn; }
    if (duel.entrance > 0) { duel.entrance -= delta; this._face(body, player.position); if (duel.entrance <= 0) body.duelBusy = false; return; }
    if (duel.open > 0) { duel.open -= delta; if (duel.open <= 0) { duel.guard = CAPTAIN_DUEL.guard; body.duelBusy = false; } return; }
    if (body.isStunned || body.isNetEntangled || body.isAirborne || body.lift > 0) { this._cancel(duel); return; }
    if (duel.attack) { this._attack(duel, sign, delta); return; }
    if ((duel.wait -= delta) > 0) return;
    const distance = here.distanceTo(player.position); if (distance > sign.until || !this._sees(body, player) || !canDetectConcealedTarget(body, player, this.environment)) return;
    if (this.director.getAttackState(body)) return; // An ordinary blow is under way: it goes first.
    this.director.requestAttack(body, player, { kind: 'signature', windup: sign.windup, recovery: 1.6, duration: .5 });
    if (this.director.getAttackState(body)?.kind !== 'signature') { this.director.reserve(player, body, 'signature'); return; } // His turn comes next.
    const dx = player.position.x - here.x, dz = player.position.z - here.z, gap = Math.hypot(dx, dz) || 1;
    duel.attack = { target: player, phase: 'windup', age: 0, ux: dx / gap, uz: dz / gap, from: here.clone(), centre: sign.shape === 'circle' && !sign.around ? player.position.clone() : here.clone(), hit: new Set(), zones: [] }; this._place(duel.attack, sign);
    body.duelBusy = true; this._face(body, player.position); this._showMark(duel, sign); this.events.push({ kind: 'signature', species: duel.unit.species, position: here.clone(), name: sign.name });
  }

  _attack(duel, sign, delta) {
    const { body, attack } = duel, state = this.director.getAttackState(body); attack.age += delta;
    if (attack.phase === 'windup') {
      if (state?.kind !== 'signature') { this._cancel(duel); return; }
      // The place is settled for good at mid-windup: from there a hunter who moves is safe.
      if (state.progress < .5 && !sign.around) { const p = attack.target.position, dx = p.x - at(body).x, dz = p.z - at(body).z, gap = Math.hypot(dx, dz) || 1; attack.ux = dx / gap; attack.uz = dz / gap; if (sign.shape === 'circle') attack.centre.copy(p); this._place(attack, sign); this._face(body, p); }
      this._poseMark(duel, sign, state.progress); body.duelDrawn = state.progress;
      if (!this.director.requestAttack(body, attack.target, { kind: 'signature' })) return;
      attack.phase = 'impact'; attack.age = 0; attack.from.copy(at(body)); body.duelDrawn = 0; if (body.isLightFighter) body.action = 1;
      if (sign.ranged) { for (const zone of attack.zones) if (sign.shape === 'lane') this.events.push({ kind: sign.turns ? 'lances' : sign.drag ? 'chain' : 'barrage', from: at(body).clone(), ux: zone.ux, uz: zone.uz, length: sign.length }); this._strike(duel, sign); }
      return;
    }
    if (attack.phase === 'shift') { // The tracker never shoots twice from the same place.
      const t = Math.min(1, attack.age / .3); this._move(body, attack.from.x + attack.uz * attack.side * sign.shift * t, attack.from.z - attack.ux * attack.side * sign.shift * t, Math.sin(Math.PI * t) * .8); if (t === 1) this._finish(duel); return;
    }
    if (attack.dragged) this._drag(attack.dragged, body, sign, delta);
    if (sign.volley) this._strike(duel, sign);
    const last = sign.leap || sign.rush ? .34 : sign.volley ? (sign.volley - 1) * sign.beat + .01 : attack.dragged ? .5 : .12, t = Math.min(1, attack.age / last);
    if (sign.leap || sign.rush) {
      const reach = sign.rush ? sign.length : Math.max(0, Math.hypot(attack.centre.x - attack.from.x, attack.centre.z - attack.from.z) - .9), x = attack.from.x + attack.ux * reach * t, z = attack.from.z + attack.uz * reach * t;
      this._move(body, x, z, sign.leap ? Math.sin(Math.PI * t) * 1.2 : 0); if (sign.rush) this._strike(duel, sign);
    }
    if (t < 1) return;
    if (!sign.ranged && !sign.rush) { this._strike(duel, sign); this.events.push({ kind: 'slam', position: attack.centre.clone() }); }
    this._hideMark(duel); if (sign.shift) { this.side = -(this.side ?? 1); Object.assign(attack, { phase: 'shift', age: 0, side: this.side }); attack.from.copy(at(body)); return; }
    this._finish(duel);
  }

  _finish(duel) {
    const { attack, body } = duel; this._hideMark(duel); duel.attack = null; body.duelBusy = false; duel.wait = CAPTAIN_DUEL.every * CAPTAIN_DUEL.quicker ** (isChief(duel.unit) ? duel.turn : 0);
    // Struck at nothing: his guard drops.
    if (!attack.hit.size) { duel.guard -= CAPTAIN_DUEL.missGuard; if (duel.guard <= 0) this._open(duel); }
  }

  _move(body, x, z, hop = 0) {
    const p = at(body), step = Math.hypot(x - p.x, z - p.z), goal = new THREE.Vector3(x, p.y, z);
    // Small steps against the real obstacles: a wall stops the charge.
    for (let i = Math.ceil(step / .5); i > 0; i--) { const before = p.clone(); p.x += (x - p.x) / i; p.z += (z - p.z) / i; this.environment.resolveMovement?.(p, body.radius ?? .9); if (p.distanceTo(goal) > before.distanceTo(goal)) { p.copy(before); break; } }
    p.y = (this.environment.getElevationAt?.(p.x, p.z, p.y) ?? p.y) + hop; this.simulation.syncUnit?.(body.battleUnitId, { position: [p.x, p.z] }); if (body.written) body.written = [p.x, p.z];
  }

  /** Every place the blow will reach, from the point and the line it is aimed at. */
  _place(attack, sign) {
    const { ux, uz, centre, from } = attack;
    attack.zones = sign.shape === 'lane' ? (sign.turns ?? [0]).map(turn => ({ x: from.x, z: from.z, y: from.y, ux: ux * Math.cos(turn) + uz * Math.sin(turn), uz: uz * Math.cos(turn) - ux * Math.sin(turn), at: 0 }))
      : Array.from({ length: sign.volley ?? 1 }, (_, i) => { const aside = i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * sign.spread : 0; return { x: centre.x + uz * aside, z: centre.z - ux * aside, y: centre.y, ux, uz, at: i * (sign.beat ?? 0) }; });
  }
  _inside(zone, sign, { x, z }, margin = .5) {
    const dx = x - zone.x, dz = z - zone.z, reach = Math.hypot(dx, dz); if (sign.shape !== 'lane') return reach < sign.radius + margin && reach > (sign.inner ?? -1);
    const along = dx * zone.ux + dz * zone.uz; return along > 0 && along < sign.length + margin && Math.abs(dx * zone.uz - dz * zone.ux) < sign.width / 2 + margin;
  }
  /** Hooked, not teleported: pulled along the ground, stopped by whatever stands between. */
  _drag(player, body, sign, delta) {
    const p = player.position, dx = at(body).x - p.x, dz = at(body).z - p.z, gap = Math.hypot(dx, dz), step = Math.min(26 * delta, gap - sign.drag); if (!(step > 0) || !(player.hp > 0)) return;
    for (let i = Math.ceil(step / .5), left = step; i > 0; i--) { const part = left / i; p.x += dx / gap * part; p.z += dz / gap * part; left -= part; this.environment.resolveMovement?.(p, player.radius ?? .6); }
  }
  _strike(duel, sign) {
    const { body, attack } = duel, profile = this.simulation.profiles.get(duel.unit.profileId);
    const zones = attack.zones.filter(zone => zone.at <= attack.age && !(sign.volley && zone.done));
    for (const player of this.director.livingPlayers) {
      if (attack.hit.has(player) || !(player.hp > 0) || player !== attack.target && this.director.slots.has(player) || !zones.some(zone => this._inside(zone, sign, player.position)) || Math.abs(player.position.y - at(body).y) > 2.6) continue;
      if (sign.rush && player.position.distanceTo(at(body)) > 2.6 || !sign.indirect && !this._sees(body, player)) continue;
      attack.hit.add(player); const before = player.hp; player.takeDamage(profile.damage * sign.damage, false, body, { attackKind: sign.ranged ? 'projectile' : 'melee', blockable: true, parryable: !sign.ranged });
      if (sign.drag && player.hp < before) attack.dragged = player;
    }
    if (sign.volley) for (const zone of zones) { zone.done = true; this.events.push({ kind: 'shell', position: new THREE.Vector3(zone.x, zone.y, zone.z) }); }
  }
  _face(body, p) { const yaw = Math.atan2(p.x - at(body).x, p.z - at(body).z); if (body.isLightFighter) body.yaw = yaw; else body.mesh.rotation.y = yaw; }

  _showMark(duel, sign) {
    if (!this.root) return; const round = sign.shape !== 'lane', sheet = () => round ? new THREE.RingGeometry((sign.inner ?? .001) / sign.radius, 1, 48, 4).rotateX(-Math.PI / 2) : new THREE.PlaneGeometry(1, 1, 2, 18).rotateX(-Math.PI / 2).translate(0, 0, .5);
    // Each whole place at once, and a second sheet that fills it until the blow.
    duel.mark = new THREE.Group(); duel.mark.name = 'captain-signature-mark'; for (const zone of duel.attack.zones) for (const opacity of [.2, .34]) { const mesh = new THREE.Mesh(sheet(), new THREE.MeshBasicMaterial({ color: 0xff4a26, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, toneMapped: false, side: THREE.DoubleSide })); mesh.renderOrder = 3; duel.mark.add(mesh); }
    this.root.add(duel.mark); this._poseMark(duel, sign, 0);
  }
  _poseMark({ mark, attack }, sign, progress) {
    if (!mark) return; const { relief } = this.environment;
    attack.zones.forEach((zone, i) => {
      const y = this.environment.getElevationAt?.(zone.x, zone.z, zone.y) ?? 0, turn = Math.atan2(zone.ux, zone.uz), c = Math.cos(turn), s = Math.sin(turn), pair = mark.children.slice(i * 2, i * 2 + 2), [whole, fill] = pair, grown = Math.max(.01, progress);
      for (const mesh of pair) { mesh.position.set(zone.x, y + .07, zone.z); mesh.rotation.y = turn; }
      if (sign.shape === 'lane') { whole.scale.set(sign.width, 1, sign.length); fill.scale.set(sign.width, 1, sign.length * grown); } else { whole.scale.set(sign.radius, 1, sign.radius); if (sign.inner) { fill.scale.copy(whole.scale); fill.material.opacity = .4 * progress; } else fill.scale.set(sign.radius * grown, 1, sign.radius * grown); }
      // Laid over mounds and trenches, so that the warning is never buried.
      if (relief) for (const { geometry, scale } of pair) { const v = geometry.attributes.position; for (let k = 0; k < v.count; k++) { const lx = v.getX(k) * scale.x, lz = v.getZ(k) * scale.z; v.setY(k, relief.heightAt(zone.x + lx * c + lz * s, zone.z - lx * s + lz * c) - y); } v.needsUpdate = true; geometry.boundingSphere = null; }
    });
  }
  _hideMark(duel) { if (!duel.mark) return; duel.mark.removeFromParent(); for (const mesh of duel.mark.children) { mesh.geometry.dispose(); mesh.material.dispose(); } duel.mark = null; }

  _leave(key, duel) { this._cancel(duel); duel.body.duel = null; duel.body.duelBusy = false; duel.body.duelDrawn = 0; this.duels.delete(key); }

  /** Beaten by the hunters' side, then the front taken: one reward per front, and never a soldier. */
  _outcome(front, living) {
    const own = this.simulation.config.playerFaction;
    if (!this.beaten.has(front.id)) for (const id of this.met) { const death = this.simulation.deaths.get(id); if (death?.killerFaction && !this.simulation.areHostile(own, death.killerFaction) && this.simulation.groups.get(death.groupId)?.frontId === front.id) this.beaten.set(front.id, id); }
    if (!this.beaten.has(front.id) || this.rewarded.has(front.id) || !front.owner || this.simulation.areHostile(own, front.owner)) return;
    this.rewarded.add(front.id); const near = living.filter(player => Math.hypot(player.position.x - front.position[0], player.position.z - front.position[1]) < CAPTAIN_DUEL.rewardReach);
    for (const player of near) { player.hp = Math.min(player.maxHp, player.hp + player.maxHp * .35); for (const [key, top] of [['stamina', 'maxStamina'], ['plasmaEnergy', 'maxPlasmaEnergy'], ['musouEnergy', 'maxMusouEnergy']]) if (player[top] > 0) player[key] = player[top]; }
    this.events.push({ kind: 'reward', score: CAPTAIN_DUEL.rewardScore, text: `Front ${this._number(front.id)} pris après duel : trophée du capitaine, forces rendues.` });
  }

  /** The gauge of the nearest duel, or null. */
  getHUDState() {
    const duel = [...this.duels.values()].filter(({ body }) => body.hp > 0).sort((a, b) => at(a.body).distanceTo(a.target.position) - at(b.body).distanceTo(b.target.position))[0]; if (!duel) return null;
    return { name: captainTitle(duel.unit), people: PEOPLE[duel.unit.species]?.[1] ?? '', health: duel.body.hp / duel.body.maxHp, guard: Math.max(0, duel.guard) / CAPTAIN_DUEL.guard, open: duel.open > 0, turn: duel.turn, attack: duel.attack?.phase === 'windup' ? signatureOf(duel.unit).name : null };
  }

  serialize() { return { version: 1, met: [...this.met], beaten: [...this.beaten], rewarded: [...this.rewarded] }; }
  restore(saved) {
    if (saved?.version !== 1 || ![saved.met, saved.beaten, saved.rewarded].every(Array.isArray)) return false; const { units, fronts } = this.simulation;
    for (const id of saved.met) if (units.has(id)) this.met.add(id); for (const row of saved.beaten) if (Array.isArray(row) && fronts.has(row[0]) && units.has(row[1])) this.beaten.set(row[0], row[1]); for (const id of saved.rewarded) if (fronts.has(id)) this.rewarded.add(id); return true;
  }
  dispose() { for (const [key, duel] of [...this.duels]) this._leave(key, duel); this.events = []; if (this.simulation.captainDuels === this) this.simulation.captainDuels = null; }
}
