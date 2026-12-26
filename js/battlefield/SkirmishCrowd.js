/* Light combat tier: ALLOCATED, distant battle units standing close to a hunter.
 *
 * The strategic simulation keeps ownership of every identity. A light fighter is
 * a body for one existing unit: it walks, fights and can be struck, but its HP is
 * unit.hp, its death is one entry in the shared death ledger and its state stays
 * `distant`, so the 32 detailed actors budget is untouched.
 * Strikes on a hunter go through the CombatDirector like everybody else's:
 * a crowd is a danger to manage, never one hit per soldier.
 */
import * as THREE from 'three';
import { GAIT_PROFILES, createGaitState, advanceGait } from '../graphics/Gait.js';
import { applyBattleFormationHit, targetView } from '../engine/BattleActorSupport.js';
import { recordCombatDeath } from '../engine/CombatEvents.js';
import { canDetectConcealedTarget } from '../engine/HunterStealth.js';
import { CrowdFlowField } from './CrowdFlowField.js';
import { breakDestination, squadBreak } from './SquadBreak.js';
import { releaseHostileAttack, requestHostileAttack, syncHostileWarning } from '../engine/HostilePressure.js';

export const SKIRMISH_POLICY = Object.freeze({
  version: 'finite-light-fighters-v1',
  enterDistance: 46, leaveDistance: 56, maxFighters: 240,
  // Two hunters on two battlefields: more bodies in total, and each hunter is sure of half of them.
  maxFightersApart: 360, apartDistance: 92, releasedPerCheck: 12,
  // Riflemen look for a low obstacle; a few probes per check keep that search cheap.
  coverChance: .5, coverSeconds: 7, coverProbes: 12, coverReach: 14, reliefReach: 24,
  woundedRatio: .4, carryReach: 5,
  membershipSeconds: .25, thinkSeconds: .1, targetSeconds: .4,
  playerAggro: 32, chasersPerPlayer: 48, leash: 26, huntLeash: 60,
  maxFallen: 96, fallenSeconds: 9, maxTracers: 64,
  honorValue: 25, scoreValue: 100
});

/* A strong blow turns its victim into a projectile: it knocks down those behind it, who may knock down others.
 * Bounded per swing, delayed body after body, and paid by the blow itself: no global pause, no invented kill. */
export const CROWD_IMPACT = Object.freeze({ version: 'crowd-impact-v1', minForce: 26, reach: 2.8, delay: .12, depth: 3, perBody: 2, perSwing: 14,
  damageShare: .3, maxDamage: 45, forceShare: .72, slamRadius: 2.6, chainShown: 5,
  executionReach: 5, executionHealth: .4, executionMinimum: 3, executionMaximum: 6, executionCooldown: 9 });

/* How each people fights once it has seen its prey, so that a camp is recognised by its movement:
 * the hive pours in from both flanks by pulses, soldiers cover one another while half of them advance,
 * machines walk straight and in step, a clan circles wide and leaps in alone. Pace stays close to one on average. */
export const CROWD_DOCTRINE = Object.freeze({
  swarm: { flank: .95, flankFrom: 8, rush: 1.25, prowl: .85, pulse: 3 },
  line: { bound: 3.2, from: 9, until: 34 },
  machine: { cadence: 6.2 },
  duel: { ring: 4.6, circle: 2.1, leap: 1.35, leapFrom: 3.5, leapUntil: 11 }
});
const MELEE = { range: 2.3, stop: 1.8, ranged: false, windup: .7, recovery: 1.4 };
const TRAITS = Object.freeze({
  runner: { ...MELEE, speed: 12 }, facehugger: { ...MELEE, speed: 10, damageScale: .5 },
  praetorian: { ...MELEE, speed: 7.5, radius: 1.3, range: 2.9, stop: 2.2 }, crusher: { ...MELEE, speed: 7.5, radius: 1.4, range: 3, stop: 2.3 },
  xenomorph: { ...MELEE, speed: 9.5 }, yautja: { ...MELEE, speed: 9, range: 2.7, stop: 2.1 },
  human: { speed: 6.5, range: 20, stop: 6, ranged: true, windup: .9, recovery: 1.6, tracer: 0xffc46b },
  flametrooper: { speed: 6, range: 5, stop: 3.8, ranged: true, windup: .8, recovery: 1.6, tracer: 0xff7a2a },
  synthetic: { speed: 5.5, range: 20, stop: 6, ranged: true, windup: .9, recovery: 1.9, tracer: 0xbfe6ff },
  working_joe: { ...MELEE, speed: 4 }
});
const doctrineOf = unit => unit.species === 'synthetic' ? 'machine' : unit.species === 'yautja' ? 'duel' : unit.species === 'human' ? 'line' : 'swarm';
const traitsOf = unit => TRAITS[unit.actorType] ?? TRAITS[unit.species] ?? TRAITS.xenomorph;
const CELL = 8, key = (x, z) => Math.floor(x / CELL) * 73856093 ^ Math.floor(z / CELL) * 19349663;
const seedOf = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
/** From behind a low obstacle the rifle fires over it, at the height where that shelter was checked. */
const muzzle = fighter => fighter.mesh.position.clone().setY(fighter.mesh.position.y + (fighter.cover ? 2.7 : 1.2));
const eye = position => position.clone().setY(position.y + 1.2);

/** Individuals with their own encounter, cargo, vehicle seat or rescue stay with the detailed systems. */
export function canSkirmish(unit) {
  return unit.state === 'distant' && unit.hp > 0 && !unit.incapacitated && !unit.uniqueId && !unit.sourceBossType &&
    unit.actorType !== 'queen' && !unit.carrierCargoIds?.length && unit.carriedByCarrierId === undefined &&
    unit.apcSeat === undefined && unit.apcCrewRole === undefined && !unit.infection && !unit.ravagerCatalepsy;
}

class LightFighter {
  constructor(crowd, unit, position) {
    this.unit = unit; this.combatManager = crowd; this.traits = traitsOf(unit); this.doctrine = doctrineOf(unit); this.pace = 1; this.beat = seedOf(unit.groupId ?? unit.id);
    this.battleUnitId = unit.id; this.battleGroupId = unit.groupId; this.factionId = unit.factionId; this.profileId = unit.profileId;
    this.profileName = unit.profileName; this.species = unit.species; this.type = unit.actorType; this.role = unit.role;
    this.isOfficer = this.officer = unit.officer === true; this.isLightFighter = true; this.canBeFacehugged = false;
    this.radius = this.traits.radius ?? .8; this.seed = seedOf(unit.id);
    this.mesh = new THREE.Object3D(); this.mesh.name = 'light-fighter'; this.mesh.position.copy(position);
    this.mesh.userData.battleUnitId = unit.id;
    this.view = position.clone(); this.home = [position.x, position.z]; this.written = [position.x, position.z];
    this.yaw = this.viewYaw = this.seed * Math.PI * 2; this.wait = this.seed * SKIRMISH_POLICY.thinkSeconds;
    this.retarget = this.seed * SKIRMISH_POLICY.targetSeconds; this.cadence = .4 + this.seed;
    this.target = null; this.push = null; this.lift = 0; this.liftVelocity = 0; this.stagger = 0;
    this.speed = this.traits.speed; this.doomed = false; this.gone = false;
    this.pose = [0, 0, 0, 0]; this.drawn = 0; this.hand = this.seed * 10 % 1 < .5 ? 1 : -1; this.cover = null; this.coverAt = 0; this.carrying = null; this.carriedBy = null;
    this.gait = createGaitState(this.seed); this.gaitProfile = GAIT_PROFILES[unit.actorType] ?? GAIT_PROFILES[unit.species] ?? GAIT_PROFILES.xenomorph; this.phase = this.gait.phase; this.stride = 0; this.moving = 0; this.action = 0; this.flash = 0;
  }
  /** A body whose unit left the light tier is inert for whoever still holds it (net, lock, delayed blow). */
  get hp() { return this.doomed || this.gone ? 0 : this.unit.hp; }
  /** Gadgets write HP directly: the loss is settled like any other blow, the death by whoever reports it. */
  set hp(value) {
    if (this.doomed || this.gone || !Number.isFinite(value)) return;
    if (value >= this.unit.hp) this.unit.hp = Math.min(this.unit.maxHp, value);
    else this.combatManager._wound(this, this.unit.hp - value);
  }
  get _npcTarget() { return this.target; }
  // The shared pressure rules let go of a hunter they can no longer see by clearing this field.
  set _npcTarget(target) { this.target = target; }
  get maxHp() { return this.unit.maxHp; }
  get coordinationStrength() { return this.combatManager.battleSimulation?.groups.get(this.battleGroupId)?.coordinationStrength ?? 1; }
}

export class SkirmishCrowd {
  constructor(scene, environment, simulation, { combatDirector = null, combatEvents = null, detailedActors = () => [], audio = null, arrivals = null } = {}) {
    if (!scene?.add || !simulation?.units?.values) throw new TypeError('A skirmish crowd requires a live scene and battle');
    this.scene = scene; this.environment = environment; this.battleSimulation = simulation;
    this.combatDirector = combatDirector; this.combatEvents = combatEvents; this.detailedActors = detailedActors;
    this.audio = audio; this.arrivals = arrivals;
    this.root = new THREE.Group(); this.root.name = 'light-fighters'; scene.add(this.root);
    this.fighters = new Map(); this.fallen = []; this.tracers = []; this.cells = new Map(); this.squads = [];
    this.flows = new Map(); this.chasers = new Map(); this.refused = new Map(); this.elapsed = SKIRMISH_POLICY.membershipSeconds; this.time = 0; this.shotAt = 0;
    this.impacts = []; this.executionReadyAt = new Map(); this.onChain = null; this.kills = 0; this.revision = 0; this.disposed = false; this.scratch = new THREE.Vector3();
  }

  /** Live bodies other combat systems may aim at. */
  targets() { return this.fighters.values(); }

  /** Bodies the hunters' arsenal may strike. */
  *hostiles() {
    const faction = this.battleSimulation?.config.playerFaction;
    for (const fighter of this.fighters.values()) if (this.battleSimulation.areHostile(faction, fighter.factionId)) yield fighter;
  }

  /** Never leaves a living unit at zero HP: the ledger entry follows at once, or at the next update. */
  _wound(fighter, loss) {
    const simulation = this.battleSimulation, unit = fighter.unit;
    if (!simulation || unit.state !== 'distant' || !(unit.hp > 0)) return;
    fighter.flash = 1;
    const amount = simulation.absorbExosuitDamage?.(unit.id, loss) ?? loss;
    if (simulation.damageDistantRavager?.(unit.id, amount, { killerFaction: simulation.config.playerFaction })) return;
    unit.damageTaken += Math.min(amount, unit.hp);
    if (amount < unit.hp) unit.hp -= amount;
    else { fighter.doomed = true; unit.hp = Math.min(unit.hp, .001); }
  }

  _ground(x, z, y) {
    const environment = this.environment;
    // A first foothold uses measured floors: the nominal height may be a decorative roof nobody can reach.
    const height = (y === undefined ? environment?.getPlacementElevationAt?.(x, z) : null) ?? environment?.getElevationAt?.(x, z, y) ?? environment?.getPlacementElevationAt?.(x, z) ?? 0;
    return Number.isFinite(height) ? height : null;
  }

  _stand(x, z, fromY) {
    const y = this._ground(x, z, fromY);
    if (y === null || fromY !== undefined && Math.abs(y - fromY) > 1.3) return null;
    const point = this.scratch.set(x, y, z);
    return this.environment?.navigation?.canStand && !this.environment.navigation.canStand(point, .45) ? null : point;
  }

  /** A sidestep asked for by a neighbour. Where a wide circle was found free, the next steps inside it need no new probe. */
  makeRoom(x, z, y, fighter) {
    const known = fighter.openGround;
    if (known && Math.abs(known.y - y) < .02 && (known.x - x) ** 2 + (known.z - z) ** 2 < .8) return this.scratch.set(x, y, z);
    const place = this._stand(x, z, y); if (!place) return null;
    fighter.openGround = this.environment?.navigation?.canStand?.(place, 1.4) ? { x, y: place.y, z } : null;
    return place;
  }

  /** Same identity, same place: at most a three metre correction around a real obstacle. */
  _entryPoint(unit, level) {
    const [x, z] = unit.position;
    // A strategic place has no storey: the hunter's own comes first, a gallery above it only if no floor is free nearby.
    for (const storey of [level, undefined]) for (let ring = 0; ring < 9; ring++) {
      const reach = ring ? 1.5 + (ring > 4 ? 1.5 : 0) : 0, angle = ring * Math.PI / 2 + seedOf(unit.id) * 6.28;
      const px = x + Math.cos(angle) * reach, pz = z + Math.sin(angle) * reach;
      const y = storey === undefined ? undefined : this.environment?.getElevationAt?.(px, pz, storey);
      if (storey !== undefined && !Number.isFinite(y)) continue;
      const point = this._stand(px, pz, y);
      if (point) return point.clone();
    }
    return null;
  }

  _nearest(x, z, players) {
    let best = Infinity;
    for (const player of players) best = Math.min(best, (player.position.x - x) ** 2 + (player.position.z - z) ** 2);
    return best;
  }

  _drop(fighter) {
    releaseHostileAttack(this, fighter); this._putDown(fighter);
    fighter.gone = true; this.revision++;
    fighter.mesh.removeFromParent(); this.fighters.delete(fighter.battleUnitId);
  }

  _fall(fighter) {
    this.fallen.push({ unit: fighter.unit, position: fighter.view.clone(), yaw: fighter.viewYaw, age: 0, seed: fighter.seed, lift: fighter.lift, fling: fighter.fling ?? null, thrown: Boolean(fighter.fling) });
    if (this.fallen.length > SKIRMISH_POLICY.maxFallen) this.fallen.shift();
    this._drop(fighter);
  }

  /** A detailed actor leaves its body too: same identity, same list, same bound as the rest of the crowd. */
  layDown(actor, players = []) {
    const unit = this.battleSimulation?.units.get(actor?.battleUnitId), at = actor?.mesh?.position;
    if (this.disposed || !unit || !at || this.fighters.has(unit.id) || actor.isBoss || actor.isBisected || this.fallen.some(body => body.unit === unit)) return false;
    const floor = this._ground(at.x, at.z, at.y) ?? at.y, near = players.find(player => player?.position && Math.hypot(at.x - player.position.x, at.z - player.position.z) < 7);
    const dx = near ? at.x - near.position.x : 0, dz = near ? at.z - near.position.z : 0, far = Math.hypot(dx, dz) || 1, laid = actor.isDowned || actor._visualFloored;
    this.fallen.push({ unit, position: at.clone().setY(floor), yaw: actor.mesh.rotation.y, age: laid ? .72 : 0, seed: Math.abs(Math.sin(at.x * 12.9 + at.z * 78.2)), lift: Math.max(0, at.y - floor),
      fling: near && !laid ? [dx / far * 6, dz / far * 6, 3.5] : null, thrown: Boolean(near) });
    if (this.fallen.length > SKIRMISH_POLICY.maxFallen) this.fallen.shift();
    return true;
  }

  /** Bodies each hunter may keep: the shared total alone, a guaranteed half each once they fight far apart. */
  _shares(players, demand) {
    const { maxFighters, maxFightersApart, apartDistance } = SKIRMISH_POLICY;
    if (players.length < 2 || players[0].position.distanceTo(players[1].position) < apartDistance) return null;
    const half = maxFightersApart / players.length, spare = players.map((_, i) => Math.max(0, half - demand[i])).reduce((a, b) => a + b, 0);
    return demand.map(count => Math.min(maxFighters, half + (count > half ? spare : 0)));
  }

  _ownerOf(x, z, players) {
    let owner = 0;
    for (let i = 1; i < players.length; i++) if ((players[i].position.x - x) ** 2 + (players[i].position.z - z) ** 2 < (players[owner].position.x - x) ** 2 + (players[owner].position.z - z) ** 2) owner = i;
    return owner;
  }

  /** A comrade too hurt to run is taken on the shoulders of the nearest healthy one: two real soldiers, one pace. */
  _pickUp(fighter) {
    if (fighter.carrying || fighter.carriedBy || fighter.traits.ranged !== true || fighter.unit.hp < fighter.maxHp * .6) return;
    let best = null, reach = SKIRMISH_POLICY.carryReach;
    this._neighbours(fighter.mesh.position.x, fighter.mesh.position.z, other => {
      if (other === fighter || other.battleGroupId !== fighter.battleGroupId || other.carriedBy || other.carrying || !(other.hp > 0) || other.lift > 0 || other.unit.hp > other.maxHp * SKIRMISH_POLICY.woundedRatio) return;
      const distance = other.mesh.position.distanceTo(fighter.mesh.position);
      if (distance < reach) { reach = distance; best = other; }
    });
    if (best) { releaseHostileAttack(this, best); best.target = null; best.carriedBy = fighter; fighter.carrying = best; }
  }

  _putDown(fighter) {
    if (fighter.carrying) { fighter.carrying.carriedBy = null; fighter.carrying = null; }
    if (fighter.carriedBy) { fighter.carriedBy.carrying = null; fighter.carriedBy = null; }
  }

  /** The far side of a real low obstacle: it hides the legs, not the rifle. */
  _findCover(fighter, target) {
    const { x, y, z } = fighter.mesh.position, at = target.mesh?.position ?? target.position, environment = this.environment, { coverReach } = SKIRMISH_POLICY, range = fighter.traits?.range ?? Infinity;
    if (!environment?.colliders || !environment.hasLineOfSight || this.probes <= 0) return null;
    if (this.lowSource !== environment.colliders.length) {
      this.lowSource = environment.colliders.length;
      this.low = environment.colliders.filter(shape => shape.height >= 1 && shape.height <= 2.6 && Math.max(shape.halfWidth, shape.halfDepth) < 8);
    }
    // The ground first: from the firing step of a trench or behind a crest, the body is hidden and the rifle clears it.
    for (const post of environment.relief?.posts ?? []) {
      if (this.probes <= 0 || Math.hypot(post.x - x, post.z - z) > SKIRMISH_POLICY.reliefReach || Math.hypot(post.x - at.x, post.z - at.z) < 9 || Math.hypot(post.x - at.x, post.z - at.z) > range) continue;
      let taken = false; this._neighbours(post.x, post.z, other => { taken ||= other !== fighter && other.cover && Math.hypot(other.cover.x - post.x, other.cover.z - post.z) < 1; }); if (taken) continue;
      this.probes--; const place = this._stand(post.x, post.z)?.clone(); if (!place) continue;
      const aim = at.clone().setY(at.y + 1.6); if (!environment.hasLineOfSight(place.clone().setY(place.y + .8), aim) && environment.hasLineOfSight(place.clone().setY(place.y + 2.7), aim)) return place;
    }
    for (const shape of this.low) {
      if (Math.hypot(shape.x - x, shape.z - z) > coverReach || this.probes <= 0) continue;
      const dx = shape.x - at.x, dz = shape.z - at.z, gap = Math.hypot(dx, dz) || 1, side = (fighter.seed - .5) * 1.6 * Math.min(shape.halfWidth, shape.halfDepth);
      if (gap < 7 || gap > range) continue;
      this.probes--;
      const back = Math.hypot(shape.halfWidth, shape.halfDepth) * .8 + 1;
      const place = this._stand(shape.x + dx / gap * back - dz / gap * side, shape.z + dz / gap * back + dx / gap * side, y)?.clone();
      if (!place) continue;
      const low = place.clone().setY(place.y + .8), high = place.clone().setY(place.y + 2.7), aim = at.clone().setY(at.y + 1.6);
      if (!environment.hasLineOfSight(low, aim) && environment.hasLineOfSight(high, aim)) return place;
    }
    return null;
  }

  /** The manner of its people, laid over the way it was already going. */
  _maneuver(fighter, dx, dz, distance, engaged) {
    const { swarm, line, duel } = CROWD_DOCTRINE;
    if (fighter.doctrine === 'swarm') {
      fighter.pace = distance < 5 ? 1 : (this.time / swarm.pulse + fighter.beat * 2) % 2 < 1 ? swarm.rush : swarm.prowl;
      const turn = (fighter.seed - .5) * 2 * swarm.flank * Math.min(1, Math.max(0, (distance - swarm.flankFrom) / 12)), cos = Math.cos(turn), sin = Math.sin(turn);
      return [dx * cos + dz * sin, dz * cos - dx * sin];
    }
    if (fighter.doctrine === 'line' && fighter.traits.ranged && distance > line.from && distance < line.until) {
      // Two halves of a squad: one kneels and covers, the other runs, then they change over.
      fighter.bounding = (Math.floor(this.time / line.bound + fighter.beat * 2) + (fighter.seed < .5 ? 0 : 1)) % 2 === 0;
      if (fighter.bounding) return [0, 0];
      fighter.pace = 1.3;
    } else if (fighter.doctrine === 'duel' && engaged && distance > duel.leapFrom && distance < duel.leapUntil) fighter.pace = duel.leap;
    return [dx, dz];
  }

  /** What the body shows: [crouch, aim, bend, limp]. Read from its real situation, never the other way round. */
  _posture(fighter, broken) {
    const { traits, seed } = fighter, human = traits.ranged === true, hurt = fighter.unit.hp < fighter.maxHp * SKIRMISH_POLICY.woundedRatio;
    const still = fighter.moving < .2, target = fighter.target, pose = fighter.wish ??= [0, 0, 0, 0];
    pose[0] = pose[1] = pose[2] = 0; pose[3] = hurt ? 1 : 0;
    if (broken === 'rout') pose[2] = .7;
    else if (human) {
      pose[1] = target ? 1 : 0;
      if (still && fighter.cover) pose[0] = fighter.action > .2 ? .35 : 1;
      else if (fighter.bounding) pose[0] = 1;
      else if (still && target && fighter.doctrine !== 'machine') pose[0] = seed < .35 ? 1 : seed < .5 ? .3 : 0;
      else if (!target && still && fighter.doctrine !== 'machine') pose[0] = seed > .82 ? 1 : 0;
      else if (target && fighter.doctrine !== 'machine') pose[2] = .25;
    } else if (fighter.species === 'yautja') {
      pose[0] = still && target ? .3 : 0; pose[2] = target ? .3 : seed < .3 ? -.25 : 0;
    } else {
      // Aliens: low stalkers, upright hissers and everything between, changing as the ring turns.
      const mood = (seed * 5 + this.time * .12) % 1;
      pose[0] = mood < .35 ? .75 : mood < .5 ? .35 : 0; pose[2] = mood < .35 ? .5 : mood > .8 && still ? -.5 : .1;
      if (broken === 'confusion') pose[2] = -.6;
    }
    if (hurt) pose[2] = Math.max(pose[2], .35);
    if (fighter.carrying) { pose[0] = .15; pose[2] = .5; }
  }

  _membership(players) {
    this.probes = SKIRMISH_POLICY.coverProbes;
    const simulation = this.battleSimulation, { enterDistance, leaveDistance, maxFighters } = SKIRMISH_POLICY;
    for (const fighter of [...this.fighters.values()]) {
      const unit = fighter.unit;
      if (!canSkirmish(unit)) { this._drop(fighter); continue; }
      if (this._nearest(unit.position[0], unit.position[1], players) > leaveDistance ** 2) {
        // Out of sight, a straggler rejoins the post its squad has already reached.
        if (Math.hypot(fighter.home[0] - unit.position[0], fighter.home[1] - unit.position[1]) > SKIRMISH_POLICY.leash &&
            this._nearest(...fighter.home, players) > leaveDistance ** 2) simulation.syncUnit(unit.id, { position: [...fighter.home] });
        this._drop(fighter); continue;
      }
      // The strategic layer moved the group: the body follows by walking, and its post moves with it.
      const dx = unit.position[0] - fighter.written[0], dz = unit.position[1] - fighter.written[1];
      if (dx || dz) { fighter.home[0] += dx; fighter.home[1] += dz; fighter.written = [unit.position[0], unit.position[1]]; }
    }
    if (players.length) {
      const entering = [], held = players.map(() => []);
      for (const fighter of this.fighters.values()) held[this._ownerOf(fighter.mesh.position.x, fighter.mesh.position.z, players)].push(fighter);
      for (const unit of simulation.units.values()) {
        if (this.fighters.has(unit.id) || !canSkirmish(unit) || (this.refused.get(unit.id) ?? 0) > this.time) continue;
        const distance = this._nearest(unit.position[0], unit.position[1], players);
        if (distance <= enterDistance ** 2) entering.push({ unit, distance, owner: this._ownerOf(unit.position[0], unit.position[1], players) });
      }
      entering.sort((a, b) => a.distance - b.distance || a.unit.id.localeCompare(b.unit.id));
      const demand = held.map((list, i) => list.length + entering.filter(item => item.owner === i).length), shares = this._shares(players, demand), count = held.map(list => list.length);
      if (shares) held.forEach((list, i) => {
        // The other hunter's battle needs these places: the farthest idle bodies become silhouettes again, a few at a time.
        const from = players[i].position, excess = Math.min(SKIRMISH_POLICY.releasedPerCheck, list.length - shares[i]);
        if (excess > 0) for (const fighter of list.sort((a, b) => b.mesh.position.distanceToSquared(from) - a.mesh.position.distanceToSquared(from)).slice(0, excess)) { this._drop(fighter); count[i]--; }
      });
      for (const { unit, owner } of entering) {
        if (shares ? count[owner] >= shares[owner] || this.fighters.size >= SKIRMISH_POLICY.maxFightersApart : this.fighters.size >= maxFighters) { if (shares) continue; break; }
        const point = this._entryPoint(unit, players[owner].position.y);
        if (!point) { this.refused.set(unit.id, this.time + 3); continue; }
        const fighter = new LightFighter(this, unit, point);
        fighter.written = [unit.position[0], unit.position[1]];
        this.root.add(fighter.mesh); this.fighters.set(unit.id, fighter); this.revision++; count[owner]++;
      }
    }
    this.cells.clear(); this.chasers.clear();
    const squads = new Map();
    for (const fighter of this.fighters.values()) {
      const { x, z } = fighter.mesh.position, cell = key(x, z);
      if (!this.cells.has(cell)) this.cells.set(cell, []);
      this.cells.get(cell).push(fighter);
      if (fighter.target?.isLightFighter !== true && players.includes(fighter.target)) this.chasers.set(fighter.target, (this.chasers.get(fighter.target) ?? 0) + 1);
      let squad = squads.get(fighter.battleGroupId);
      if (!squad) squads.set(fighter.battleGroupId, squad = { factionId: fighter.factionId, x: 0, z: 0, count: 0 });
      squad.x += x; squad.z += z; squad.count++;
    }
    this.squads = [...squads.values()].map(squad => ({ factionId: squad.factionId, x: squad.x / squad.count, z: squad.z / squad.count }));
  }

  _neighbours(x, z, visit) {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const other of this.cells.get(key(x + i * CELL, z + j * CELL)) ?? []) visit(other);
  }

  /** A squad led by a named individual keeps its post, so its duel can still be staged in full detail. */
  _escort(group) { return group.units.some(id => { const unit = this.battleSimulation.units.get(id); return unit?.hp > 0 && (unit.uniqueId || unit.sourceBossType); }); }

  _chooseTarget(fighter, players, detailed, group) {
    const simulation = this.battleSimulation, { x, z } = fighter.mesh.position, previous = fighter.target;
    let best = null, score = Infinity;
    const consider = (candidate, position, weight, reach) => {
      const distance = Math.hypot(position.x - x, position.z - z);
      if (distance <= reach && Math.abs(position.y - fighter.mesh.position.y) < 4 && distance * weight < score) { score = distance * weight; best = candidate; }
    };
    if (simulation.areHostile(fighter.factionId, simulation.config.playerFaction)) for (const player of players) {
      if (!(player.hp > 0) || !canDetectConcealedTarget(fighter, player, this.environment)) continue;
      if (previous !== player && (this.chasers.get(player) ?? 0) >= SKIRMISH_POLICY.chasersPerPlayer) continue;
      consider(player, player.position, .6, this._escort(group) ? 9 : SKIRMISH_POLICY.playerAggro);
    }
    this._neighbours(x, z, other => { if (other.hp > 0 && simulation.areHostile(fighter.factionId, other.factionId)) consider(other, other.mesh.position, 1, 20); });
    for (const actor of detailed) if (actor.hp > 0 && actor.mesh && actor.factionId && simulation.areHostile(fighter.factionId, actor.factionId)) consider(actor, actor.mesh.position, 1, 20);
    if (best && previous !== best && players.includes(best)) this.chasers.set(best, (this.chasers.get(best) ?? 0) + 1);
    if (previous && previous !== best) releaseHostileAttack(this, fighter);
    fighter.target = best;
    fighter.front = null;
    if (!best) {
      // Nobody in reach: close on the nearest hostile squad, which is what makes two lines meet.
      let nearest = 44;
      for (const squad of this.squads) if (simulation.areHostile(fighter.factionId, squad.factionId)) {
        const distance = Math.hypot(squad.x - x, squad.z - z);
        if (distance < nearest) { nearest = distance; fighter.front = squad; }
      }
    }
  }

  _step(fighter, dx, dz, dt) {
    const length = Math.hypot(dx, dz), position = fighter.mesh.position;
    if (length < .02) return false;
    const reach = Math.min(length, fighter.speed * dt), ux = dx / length * reach, uz = dz / length * reach, side = fighter.seed < .5 ? 1 : -1;
    for (const [mx, mz] of [[ux, uz], [ux * .5 - uz * side * .85, uz * .5 + ux * side * .85], [ux * .5 + uz * side * .85, uz * .5 - ux * side * .85]]) {
      const point = this._stand(position.x + mx, position.z + mz, position.y);
      if (point) { position.copy(point); return true; }
    }
    return false;
  }

  _strike(fighter, target, players, dt, distance) {
    const { traits } = fighter, simulation = this.battleSimulation, profile = simulation.profiles.get(fighter.profileId);
    const isPlayer = players.includes(target);
    if (isPlayer) {
      const granted = requestHostileAttack(this, fighter, target, dt, { kind: traits.ranged ? 'ranged' : 'melee', windup: traits.windup, recovery: traits.recovery });
      const state = this.combatDirector?.getAttackState(fighter);
      fighter.drawn = state?.phase === 'windup' ? Math.max(.2, state.progress) : 0; // Drawn back for as long as the blow is announced.
      if (!granted) return;
      fighter.action = 1; fighter.hand = -fighter.hand;
      if (traits.ranged) this._shoot(fighter, target.position);
      if (this.environment?.hasLineOfSight?.(muzzle(fighter), eye(target.position)) === false) return;
      target.takeDamage(profile.damage * (traits.damageScale ?? 1), false, fighter, { attackKind: traits.ranged ? 'projectile' : 'melee', blockable: true, parryable: !traits.ranged });
      return;
    }
    fighter.cadence -= dt;
    if (fighter.cadence > 0) return;
    fighter.cadence = 1 + fighter.seed * .9; fighter.action = 1; fighter.hand = -fighter.hand;
    const body = target.mesh.position;
    if (traits.ranged) this._shoot(fighter, body);
    // Light against light is resolved by the strategic layer (distant combat), which owns that damage.
    // Against a detailed actor the unit spends that SAME attack budget; one light strike per actor and second.
    if (target.isLightFighter || fighter.unit.nextAttack > simulation.time || (target._lightStrikeAt ?? -1) > this.time) return;
    if (traits.ranged && this.environment?.hasLineOfSight?.(muzzle(fighter), eye(body)) === false) return;
    target._lightStrikeAt = this.time + 1; fighter.unit.nextAttack = simulation.time + profile.attackInterval;
    targetView(target, fighter).takeDamage(profile.damage * (traits.damageScale ?? 1));
  }

  _shoot(fighter, at) {
    const from = fighter.mesh.position;
    if (this.tracers.length >= SKIRMISH_POLICY.maxTracers) this.tracers.shift();
    this.tracers.push({ from: [from.x, from.y + 2.2, from.z], to: [at.x + (fighter.seed - .5), at.y + 1.6, at.z + (fighter.seed - .5)], color: fighter.traits.tracer, age: 0 });
    if (this.time >= this.shotAt) { this.shotAt = this.time + .45; this.audio?.playPulseRifleBurst?.(); }
  }

  _think(fighter, dt, players, detailed) {
    const simulation = this.battleSimulation, group = simulation.groups.get(fighter.battleGroupId), position = fighter.mesh.position;
    if (fighter.isStunned) { fighter.stunTimer = (fighter.stunTimer ?? 1) - dt; if (fighter.stunTimer <= 0) fighter.isStunned = false; }
    fighter.stagger = Math.max(0, fighter.stagger - dt);
    if (fighter.isNetEntangled) { fighter.netTimer = (fighter.netTimer ?? 0) - dt; if (fighter.netTimer <= 0) fighter.isNetEntangled = false; }
    if (fighter.bleedTimer > 0) { fighter.hp -= (fighter.bleedDps ?? 0) * Math.min(dt, fighter.bleedTimer); fighter.bleedTimer -= dt; if (!(fighter.hp > 0)) return; }
    if (fighter.push) {
      this._stand(position.x + fighter.push[0] * dt, position.z + fighter.push[1] * dt, position.y) && position.copy(this.scratch);
      fighter.push = Math.hypot(fighter.push[0], fighter.push[1]) < 1 ? null : [fighter.push[0] * .55, fighter.push[1] * .55];
    }
    fighter.moving = 0; fighter.pace = 1; fighter.bounding = false;
    // Still climbing out of its hatch, burrow or aircraft.
    if (this.arrivals?.pose(fighter.battleUnitId)) { releaseHostileAttack(this, fighter); fighter.target = null; return; }
    if (fighter.carriedBy) {
      fighter.target = null;
      if (!(fighter.carriedBy.hp > 0)) this._putDown(fighter);
      else { simulation.syncUnit(fighter.battleUnitId, { position: [position.x, position.z] }); fighter.written = [position.x, position.z]; }
      return;
    }
    let broken = null;
    if (fighter.duel) { fighter.stagger = fighter.duel.open > 0 ? .2 : 0; if (!fighter.duel.open) fighter.push = null; } // On his guard a captain does not give ground.
    const disabled = fighter.duelBusy || fighter.isStunned || fighter.isNetEntangled || fighter.stagger > 0 || fighter.lift > 0 || (group?.rootUntil ?? 0) > simulation.time;
    if (fighter.decoyTimer > 0) fighter.decoyTimer -= dt;
    if (fighter.duelBusy) fighter.drawn = fighter.duelDrawn ?? 0;
    else if (disabled) releaseHostileAttack(this, fighter);
    else if (fighter.decoyTimer > 0 && fighter.decoyTarget) {
      // Lured by a voice: it walks to the sound and forgets its prey.
      releaseHostileAttack(this, fighter); fighter.target = null; fighter.retarget = .3;
      const dx = fighter.decoyTarget.x - position.x, dz = fighter.decoyTarget.z - position.z;
      fighter.yaw = Math.atan2(dx, dz);
      if (Math.hypot(dx, dz) > 1.5 + fighter.seed * 3 && this._step(fighter, dx, dz, dt)) fighter.moving = 1;
    } else {
      const breaking = ['retreat', 'regroup'].includes(group.order?.type) || group.reconstitution?.required; broken = squadBreak(simulation, group);
      if (broken === 'rout' || breaking) this._pickUp(fighter); else if (fighter.carrying) this._putDown(fighter);
      const siege = !broken && !breaking && fighter.siege || null; // At a shut gate with the assault party: the door is its enemy.
      fighter.retarget -= dt;
      if (siege) { if (fighter.target) releaseHostileAttack(this, fighter); fighter.target = fighter.front = fighter.cover = null; fighter.retarget = 0; }
      else if (fighter.retarget <= 0 || fighter.target && !(fighter.target.hp > 0)) {
        fighter.retarget = SKIRMISH_POLICY.targetSeconds * (.8 + fighter.seed * .4);
        if (breaking || broken) { releaseHostileAttack(this, fighter); fighter.target = fighter.front = null; } else this._chooseTarget(fighter, players, detailed, group);
        if (!fighter.target || !fighter.traits.ranged) fighter.cover = null;
        else if (this.time >= fighter.coverAt && (fighter.target.mesh?.position ?? fighter.target.position).distanceTo(position) >= 6 && (fighter.seed * 13) % 1 < SKIRMISH_POLICY.coverChance) { fighter.cover = this._findCover(fighter, fighter.target); if (fighter.cover) fighter.coverAt = this.time + SKIRMISH_POLICY.coverSeconds; }
      }
      const homeX = fighter.home[0] - position.x, homeZ = fighter.home[1] - position.z, target = fighter.target, { traits } = fighter;
      let dx = 0, dz = 0;
      if (broken) {
        // Officer down: nobody in this squad strikes until it has pulled itself together.
        if (target) { releaseHostileAttack(this, fighter); fighter.target = fighter.front = null; }
        const away = breakDestination(broken, position, players, fighter.seed);
        if (away) { dx = away[0] - position.x; dz = away[1] - position.z; }
        else if (broken === 'confusion') { const turn = fighter.seed * 6.28 + this.time * (fighter.seed < .5 ? 1.6 : -1.6); dx = Math.sin(turn) * .5; dz = Math.cos(turn) * .5; }
      } else if (siege) {
        dx = siege.x - position.x; dz = siege.z - position.z; if (Math.hypot(dx, dz) < .35) dx = dz = 0;
      } else if (target) {
        const at = target.mesh?.position ?? target.position, tx = at.x - position.x, tz = at.z - position.z, distance = Math.hypot(tx, tz) || .001;
        const isPlayer = players.includes(target), reach = traits.range + (isPlayer ? .4 : target.radius ?? .8);
        // The director grants a few engagement places; everyone else holds a loose, shifting ring.
        const engaged = !isPlayer || !this.combatDirector || distance > 9 || this.combatDirector.canEngage(fighter, target);
        const stop = traits.ranged ? traits.stop + fighter.seed * 9 : engaged ? traits.stop : (fighter.doctrine === 'duel' ? CROWD_DOCTRINE.duel.ring : 2.9) + fighter.seed * 5;
        fighter.yaw = Math.atan2(tx, tz);
        // Reached or flanked, the shelter is worthless.
        if (fighter.cover && (distance < 6 || Math.hypot(fighter.cover.x - at.x, fighter.cover.z - at.z) > reach)) fighter.cover = null; // A shelter is worth the walk if the enemy is in range from there.
        const shelter = fighter.cover;
        const detour = isPlayer && distance > 3 ? this.flows.get(target)?.step(position) : null;
        if (shelter) { dx = shelter.x - position.x; dz = shelter.z - position.z; if (Math.hypot(dx, dz) < .5) dx = dz = 0; }
        else if (detour) { dx = detour.x - position.x; dz = detour.z - position.z; const far = Math.hypot(dx, dz) || 1; dx *= 2 / far; dz *= 2 / far; fighter.yaw = Math.atan2(dx, dz); }
        else if (distance > stop) { const go = distance - stop; dx = tx / distance * go; dz = tz / distance * go; }
        else if (!detour && !engaged && distance < stop - 1) { dx = -tx / distance; dz = -tz / distance; }
        if (isPlayer && distance < 1.35) { dx = -tx / distance; dz = -tz / distance; }
        if (!engaged && !detour && !shelter) { const turn = (fighter.seed < .5 ? 1 : -1) * (fighter.doctrine === 'duel' ? CROWD_DOCTRINE.duel.circle : fighter.doctrine === 'machine' ? 0 : 1.2); dx += -tz / distance * turn; dz += tx / distance * turn; }
        if (!shelter) [dx, dz] = this._maneuver(fighter, dx, dz, distance, engaged);
        if (distance <= reach && engaged) this._strike(fighter, target, players, dt, distance);
        else if (this.combatDirector?.getAttackState(fighter)?.phase === 'windup' && distance > reach * 1.5) releaseHostileAttack(this, fighter);
        // Past its leash a pursuer gives up and walks back to its post, unless the prey is within arm's reach.
        if (distance > 8 && Math.hypot(homeX, homeZ) > (isPlayer ? SKIRMISH_POLICY.huntLeash : SKIRMISH_POLICY.leash) && (detour || dx * homeX + dz * homeZ < 0)) {
          releaseHostileAttack(this, fighter); fighter.target = null; fighter.retarget = 3; dx = homeX; dz = homeZ;
        }
      } else if (fighter.front && Math.hypot(homeX, homeZ) < SKIRMISH_POLICY.leash) { dx = fighter.front.x - position.x; dz = fighter.front.z - position.z; }
      else if (Math.hypot(homeX, homeZ) > 1.5) { dx = homeX; dz = homeZ; }
      if (fighter.hp <= 0) return;
      // Personal space wins over eagerness: a crowd surrounds its prey, it never stacks on it.
      let sx = 0, sz = 0;
      const ix = position.x % CELL, iz = position.z % CELL, low = value => ((value + CELL) % CELL) < CELL / 2 ? -1 : 1;
      for (const [cx, cz] of [[0, 0], [low(ix), 0], [0, low(iz)], [low(ix), low(iz)]]) for (const other of this.cells.get(key(position.x + cx * CELL, position.z + cz * CELL)) ?? []) {
        if (other === fighter) continue;
        const ox = position.x - other.mesh.position.x, oz = position.z - other.mesh.position.z, room = (fighter.radius + other.radius) * 1.15, gap = Math.hypot(ox, oz);
        if (gap < room) { const force = (room - gap) / room / (gap || .1); sx += (ox || fighter.seed - .5) * force; sz += (oz || .5 - fighter.seed) * force; }
      }
      // Nobody stands inside a hunter, however hard the ranks behind are pushing.
      for (const player of players) {
        const ox = position.x - player.position.x, oz = position.z - player.position.z, gap = Math.hypot(ox, oz), room = fighter.radius + .6;
        if (gap < room) { const force = (room - gap) / room * 5 / (gap || .1); sx += (ox || fighter.seed - .5) * force; sz += (oz || .5 - fighter.seed) * force; }
      }
      const wish = Math.hypot(dx, dz), crush = Math.hypot(sx, sz), will = wish > .3 ? Math.min(1, wish) / wish / (1 + crush * 12) : 0;
      if (siege?.posted) { fighter.yaw = siege.yaw; fighter.drawn = siege.drawn; } else if (will && !fighter.target) fighter.yaw = Math.atan2(dx, dz);
      if (will || crush > .08) {
        const mx = dx * will + sx * 4, mz = dz * will + sz * 4, pace = Math.min(1, Math.hypot(mx, mz)) * fighter.speed * fighter.pace * (fighter.carrying ? .7 : 1) * dt / (Math.hypot(mx, mz) || 1);
        if (this._step(fighter, mx * pace, mz * pace, dt)) fighter.moving = Math.min(1, Math.hypot(mx, mz));
      }
    }
    if (fighter.carrying) { const other = fighter.carrying; other.mesh.position.copy(position); other.yaw = fighter.yaw; other.moving = 0; }
    this._posture(fighter, broken);
    syncHostileWarning(this, fighter, 1.2);
    if (position.x !== fighter.written[0] || position.z !== fighter.written[1]) {
      // The body's place IS the unit's place: checkpoints and detailed projection start from here.
      simulation.syncUnit(fighter.battleUnitId, { position: [position.x, position.z] });
      fighter.written = [position.x, position.z];
    }
  }

  update(delta, players = []) {
    if (this.disposed || !Number.isFinite(delta) || delta <= 0 || this.battleSimulation.result) return false;
    this.time += delta; this.elapsed += delta;
    const living = players.filter(player => player?.hp > 0 && player.position?.isVector3);
    if (this.elapsed >= SKIRMISH_POLICY.membershipSeconds) { this.elapsed = 0; this._membership(living); }
    for (const player of this.flows.keys()) if (!living.includes(player)) this.flows.delete(player);
    for (const player of living) if (this.chasers.get(player)) {
      if (!this.flows.has(player)) this.flows.set(player, new CrowdFlowField((x, z, y) => this._stand(x, z, y)?.y ?? null));
      this.flows.get(player).update(delta, player.position);
    }
    const detailed = [...this.detailedActors()], ease = 1 - Math.exp(-delta * 12);
    for (const fighter of this.fighters.values()) {
      // Promoted or killed by the strategic layer this very tick: leave or fall at once.
      if (fighter.unit.state === 'dead') { this._fall(fighter); continue; }
      if (fighter.unit.state !== 'distant') { this._drop(fighter); continue; }
      if (fighter.doomed) { this.defeatCombatant(fighter, { cause: 'gadget', killerFaction: this.battleSimulation.config.playerFaction }); continue; }
      if (fighter.isAirborne) { fighter.isAirborne = false; fighter.lift = .05; fighter.liftVelocity = Math.max(8, fighter.airborneVelY ?? 0); }
      fighter.wait += delta;
      if (fighter.wait >= SKIRMISH_POLICY.thinkSeconds) { const dt = Math.min(.25, fighter.wait); fighter.wait = 0; fighter.drawn = 0; this._think(fighter, dt, living, detailed); }
      if (fighter.lift > 0 || fighter.liftVelocity > 0) {
        fighter.liftVelocity -= 34 * delta; fighter.lift = Math.max(0, fighter.lift + fighter.liftVelocity * delta);
        if (!fighter.lift) {
          fighter.liftVelocity = 0;
          if (fighter.slam) { this._impact(fighter.mesh.position, 0, 0, fighter.slam, 0, fighter); fighter.slam = null; }
        }
      }
      const wasX = fighter.view.x, wasZ = fighter.view.z;
      fighter.view.lerp(fighter.mesh.position, ease);
      fighter.viewYaw += Math.atan2(Math.sin(fighter.yaw - fighter.viewYaw), Math.cos(fighter.yaw - fighter.viewYaw)) * ease;
      fighter.mesh.rotation.y = fighter.viewYaw;
      const { gait } = fighter; // Steps follow the ground covered: planted feet stay put. Machines share one step for the whole file.
      if (fighter.doctrine === 'machine' && gait.stride < .3) gait.phase = this.time * CROWD_DOCTRINE.machine.cadence % (Math.PI * 2);
      advanceGait(gait, fighter.gaitProfile, fighter.lift > 0 ? 0 : fighter.view.x - wasX, fighter.lift > 0 ? 0 : fighter.view.z - wasZ, fighter.viewYaw, delta,
        { crouch: fighter.pose[0], limp: fighter.pose[3], cadence: fighter.doctrine === 'machine' ? CROWD_DOCTRINE.machine.cadence : 0 });
      fighter.phase = gait.phase; fighter.stride = gait.stride;
      if (fighter.wish) for (let i = 0; i < 4; i++) fighter.pose[i] += (fighter.wish[i] - fighter.pose[i]) * ease * .6;
      fighter.action = Math.max(0, fighter.action - delta * 2.6); fighter.flash = Math.max(0, fighter.flash - delta * 6);
    }
    this._impactStep();
    for (const body of this.fallen) {
      body.age += delta;
      if (!body.fling) continue;
      // The dead fly too, but never through a wall nor off the floor they fell on.
      const { fling } = body; fling[2] -= 34 * delta; body.lift = Math.max(0, body.lift + fling[2] * delta);
      const point = this._stand(body.position.x + fling[0] * delta, body.position.z + fling[1] * delta, body.position.y);
      if (point) body.position.copy(point); else fling[0] = fling[1] = 0;
      const drag = Math.exp(-delta * (body.lift ? .6 : 7)); fling[0] *= drag; fling[1] *= drag;
      if (!body.lift && Math.hypot(fling[0], fling[1]) < .5) body.fling = null;
    }
    while (this.fallen[0]?.age > SKIRMISH_POLICY.fallenSeconds) this.fallen.shift();
    for (const tracer of this.tracers) tracer.age += delta;
    while (this.tracers[0]?.age > .12) this.tracers.shift();
    return true;
  }

  /** Public damage door shared by the player's arsenal and by detailed actors. */
  applyDamage(fighter, amount, { cause = 'combat', damageType = 'kinetic', killerFaction = null } = {}) {
    const simulation = this.battleSimulation, unit = fighter.unit;
    if (this.disposed || fighter.hp <= 0 || unit.state !== 'distant' || !Number.isFinite(amount) || amount <= 0) return { damage: 0, killed: false };
    fighter.lastDamageFaction = killerFaction; fighter.flash = 1;
    const before = unit.hp, special = simulation.damageDistantRavager?.(unit.id, amount, { damageType, killerFaction });
    if (!special) { unit.hp = Math.max(0, unit.hp - amount); unit.damageTaken += amount; }
    if (unit.hp > 0) return { damage: before - unit.hp, killed: false };
    const event = this.defeatCombatant(fighter, { cause, killerFaction });
    return { damage: before, killed: true, event };
  }

  defeatCombatant(fighter, { cause = 'combat', killerFaction = null } = {}) {
    if (!this.fighters.has(fighter.battleUnitId)) return null;
    fighter.unit.hp = 0;
    const event = recordCombatDeath(this, fighter, { kind: fighter.type, cause, killerFaction,
      honorValue: SKIRMISH_POLICY.honorValue, scoreValue: SKIRMISH_POLICY.scoreValue });
    // The ledger normally reaches the simulation through the game's death listener; this is idempotent.
    this.battleSimulation.recordDeath({ entityId: fighter.battleUnitId, cause, killerFaction });
    this.kills++; this._fall(fighter);
    return event;
  }

  /** Queue what a flying, or landing, body does to its neighbours a moment later. */
  _impact(from, dx, dz, swing, depth, source) {
    if (swing.left > 0) { swing.pending++; this.impacts.push({ at: this.time + CROWD_IMPACT.delay, x: from.x, y: from.y, z: from.z, dx, dz, swing, depth, source }); }
  }

  _impactStep() {
    while (this.impacts[0]?.at <= this.time) {
      const { x, y, z, dx, dz, swing, depth, source } = this.impacts.shift(), radial = !dx && !dz, found = []; swing.pending--;
      if (swing.left > 0) for (const other of this.fighters.values()) {
        const at = other.mesh.position, ox = at.x - x, oz = at.z - z, distance = Math.hypot(ox, oz);
        if (other === source || swing.struck.has(other) || !(other.hp > 0) || other.lift > 1 || Math.abs(at.y - y) > 2 || distance > (radial ? CROWD_IMPACT.slamRadius : CROWD_IMPACT.reach)) continue;
        if (!radial && ox * dx + oz * dz < .35 * distance || !this.battleSimulation.areHostile(swing.faction, other.factionId)) continue;
        found.push({ other, distance, ox, oz });
      }
      found.sort((a, b) => a.distance - b.distance);
      for (const { other, distance, ox, oz } of found.slice(0, CROWD_IMPACT.perBody)) {
        if (swing.left <= 0) break;
        swing.left--; swing.count++; swing.struck.add(other);
        const nx = radial ? ox / (distance || 1) : dx, nz = radial ? oz / (distance || 1) : dz, force = swing.force * CROWD_IMPACT.forceShare ** (CROWD_IMPACT.depth - depth + 1), from = other.mesh.position.clone();
        other.fling = [nx * force * .5, nz * force * .5, 5];
        const result = this.applyDamage(other, swing.damage, { cause: 'body-impact', killerFaction: swing.faction });
        if (!result.killed) { other.fling = null; other.stagger = Math.max(other.stagger, .55); other.push = [nx * force, nz * force]; releaseHostileAttack(this, other); }
        if (depth > 0) this._impact(from, nx, nz, swing, depth - 1, other);
      }
      if (!swing.pending && swing.count >= CROWD_IMPACT.chainShown) this.onChain?.(swing.count);
    }
  }

  /** Hostile bodies around this hunter weak or helpless enough to be finished in one gesture, or none. */
  executable(player) {
    if (this.disposed || !(player?.hp > 0) || (this.executionReadyAt.get(player) ?? 0) > this.time) return [];
    const found = [], from = eye(player.position);
    for (const fighter of this.hostiles()) {
      const distance = fighter.mesh.position.distanceTo(player.position);
      if (distance > CROWD_IMPACT.executionReach || !(fighter.hp > 0) || fighter.lift > 1 || fighter.hp > fighter.maxHp * CROWD_IMPACT.executionHealth && !fighter.isStunned && !fighter.isNetEntangled) continue;
      if (this.environment?.hasLineOfSight?.(from, eye(fighter.mesh.position)) === false) continue;
      found.push({ fighter, distance });
    }
    return found.length < CROWD_IMPACT.executionMinimum ? [] : found.sort((a, b) => a.distance - b.distance).slice(0, CROWD_IMPACT.executionMaximum).map(({ fighter }) => fighter);
  }

  /** Finish them all: each death is an ordinary ledger entry; those who saw it stagger back. */
  executeGroup(player) {
    const victims = this.executable(player), faction = this.battleSimulation?.config.playerFaction, hits = [];
    if (!victims.length) return hits;
    this.executionReadyAt.set(player, this.time + CROWD_IMPACT.executionCooldown);
    const away = position => { const dx = position.x - player.position.x, dz = position.z - player.position.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; };
    for (const fighter of victims) {
      const pos = fighter.mesh.position.clone(), [nx, nz] = away(pos), { isOfficer, profileName, species } = fighter;
      fighter.fling = [nx * 13, nz * 13, 9 + fighter.seed * 4];
      const result = this.applyDamage(fighter, fighter.hp, { cause: 'group-execution', killerFaction: faction });
      hits.push({ alien: fighter, pos, damage: result.damage, killed: result.killed, event: result.event, faction: species === 'xeno' ? 'xenomorph' : species, isOfficer, officerTitle: isOfficer ? profileName ?? null : null });
    }
    for (const fighter of this.hostiles()) if (fighter.mesh.position.distanceTo(player.position) < 7) {
      const [nx, nz] = away(fighter.mesh.position); fighter.push = [nx * 22, nz * 22]; fighter.stagger = Math.max(fighter.stagger, .9); releaseHostileAttack(this, fighter);
    }
    return hits;
  }

  /** Every hostile body inside the blow is struck: that is the point of a musou swing. */
  hit(attack) {
    if (this.disposed || !attack?.origin?.isVector3 || !(attack.damage > 0) || !(attack.radius >= 0)) return [];
    const simulation = this.battleSimulation, faction = attack.killerFaction ?? simulation.config.playerFaction, hits = [];
    if (attack.targetOnly && !attack.targetOnly.isLightFighter) return hits;
    const force = Math.min(12, attack.knockback ?? (attack.isLauncher ? 5 : 0)) * 4.5;
    const swing = { faction, force, left: CROWD_IMPACT.perSwing, count: 0, pending: 0, damage: 0, struck: new Set() };
    const from = eye(attack.origin), thermal = /plasma|flame|fire|incendiary/.test(attack.type ?? '');
    for (const fighter of [...this.fighters.values()]) {
      if (attack.targetOnly && fighter !== attack.targetOnly || fighter.unit.state !== 'distant' || !(fighter.hp > 0) || this.arrivals?.pose(fighter.battleUnitId)?.lift > 2) continue;
      const position = fighter.mesh.position, dx = position.x - attack.origin.x, dz = position.z - attack.origin.z, distance = Math.hypot(dx, dz);
      if (position.distanceTo(attack.origin) > attack.radius + fighter.radius + (fighter.lift > 0 ? .5 : 0) || !simulation.areHostile(faction, fighter.factionId)) continue;
      if (this.environment?.hasLineOfSight?.(from, eye(position)) === false) continue;
      const requested = typeof attack.damageForTarget === 'function' ? attack.damageForTarget(fighter, attack.damage) : attack.damage;
      if (!Number.isFinite(requested) || requested <= 0) continue;
      const raw = applyBattleFormationHit(this, fighter, attack, requested);
      const dealt = simulation.absorbExosuitDamage?.(fighter.battleUnitId, raw) ?? raw;
      swing.struck.add(fighter); swing.damage = Math.min(CROWD_IMPACT.maxDamage, Math.max(swing.damage, dealt * CROWD_IMPACT.damageShare));
      const nx = dx / (distance || 1), nz = dz / (distance || 1), strong = force >= CROWD_IMPACT.minForce;
      fighter.fling = strong ? [nx * force * .45, nz * force * .45, attack.isLauncher ? 12 : 6] : null;
      const pos = position.clone(), result = this.applyDamage(fighter, dealt, { cause: attack.type ?? 'melee', damageType: thermal ? 'fire' : 'kinetic', killerFaction: faction });
      if (!result.killed) {
        fighter.fling = null;
        if (force) fighter.push = [nx * force, nz * force];
        if (attack.isLauncher && !(fighter.duel && !(fighter.duel.open > 0))) { fighter.lift = .05; fighter.liftVelocity = Math.min(16, attack.launchVelY || 13); fighter.slam = swing; }
        if (requested >= 20 && !fighter.duel) { fighter.stagger = .35; releaseHostileAttack(this, fighter); }
      }
      if (strong && !(attack.isLauncher && !result.killed)) this._impact(pos, nx, nz, swing, CROWD_IMPACT.depth, fighter);
      hits.push({ alien: fighter, pos, damage: result.damage, killed: result.killed, event: result.event,
        faction: fighter.species === 'xeno' ? 'xenomorph' : fighter.species, isOfficer: fighter.isOfficer, officerTitle: fighter.isOfficer ? fighter.profileName ?? null : null });
    }
    return hits;
  }

  getStats() {
    let chasing = 0; for (const count of this.chasers.values()) chasing += count;
    return { policy: SKIRMISH_POLICY.version, fighters: this.fighters.size, chasing, fallen: this.fallen.length, kills: this.kills,
      inCover: [...this.fighters.values()].filter(fighter => fighter.cover).length, carried: [...this.fighters.values()].filter(fighter => fighter.carriedBy).length };
  }

  dispose() {
    if (this.disposed) return;
    for (const fighter of [...this.fighters.values()]) this._drop(fighter);
    this.disposed = true; this.root.removeFromParent();
    this.fallen.length = this.tracers.length = this.impacts.length = 0; this.executionReadyAt.clear(); this.onChain = null; this.cells.clear(); this.chasers.clear(); this.flows.clear(); this.squads = [];
    this.detailedActors = () => []; this.battleSimulation = this.environment = this.combatDirector = this.combatEvents = this.audio = this.arrivals = null;
  }
}
