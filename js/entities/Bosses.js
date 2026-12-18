/* Mythic Boss Raid Manager (Predalien Queen & Flying Empress Matriarch) */

import { createFaunaModel } from '../graphics/FaunaModels.js';
import * as THREE from 'three';
import { disposeObject } from '../engine/SceneResources.js';
import { selectHostileTarget, requestHostileAttack, syncHostileWarning, releaseHostileAttack } from '../engine/HostilePressure.js';
import { createCreatureModel, animateCreatureModel } from '../graphics/CreatureModels.js';
import { buildHunterModel } from '../graphics/HunterModel.js';
import { CHARACTERS_DATA } from '../data/charactersData.js';
import { getBossDefinition, bossCanAttack } from '../data/BossRegistry.js';
import { validatePreparedBossEncounter, validateBossCombatState, BOSS_COOLDOWN_KEYS } from '../data/BossEncounterValidation.js';
import { getBossCombatPattern } from '../data/BossCombatPatterns.js';
import { applyBattleUnit, selectBattleTarget, listBattleTargets, moveBattleOrder, requestNPCStrike } from '../engine/BattleActorSupport.js';
import { recordCombatDeath } from '../engine/CombatEvents.js';
import { attachImportedCompanion, updateImportedCompanion, disposeImportedCompanion } from '../graphics/ImportedCompanion.js';
import { canExecuteCombatTarget, canDetectConcealedTarget } from '../engine/HunterStealth.js';
/* Fiorina runner (Alien 3 adaptation): it strikes, breaks contact, then turns back. A heavy hit
 * during the turn staggers it. Timings are gameplay choices, not film measurements. */
export const HIT_AND_RUN = Object.freeze({ retreat: 2.2, speed: 10.5, turnaround: 1.4, stagger: 1.6 });
/* Nostromo creature (Alien adaptation): after a bite it vanishes into the ducts and drops behind
 * the target (2 units behind it) at a point announced `warning` seconds early: standing still is bitten, leaving the ring is not. */
/* Paradise neomorph (Alien: Covenant adaptation): each leap landing releases a spore cloud, ringed
 * `arm` seconds before it harms; inside it, a hunter loses `damage` every `tick`. Leaving it is the answer. */
export const SPORE_CLOUD = Object.freeze({ radius: 5, arm: .6, life: 4.6, tick: .5, damage: 12 });
/* Hold predalien (Yautja clan ship, creation): after each melee it splits the deck ahead of it; the
 * lane is shown `arm` seconds early and vents plasma for the rest of its life. Stepping aside is the answer. */
export const DECK_LANE = Object.freeze({ length: 18, width: 3, arm: .7, life: 3.7, tick: .5, damage: 15 });
export const VENT_AMBUSH = Object.freeze({ hidden: 2.4, warning: 1.1, distance: 2, reach: 4.5, damage: 55, exposed: 1.3 });
import { isGreatPrey, stepGreatPrey, greatPreyAllows, startGreatPreyCharge, endGreatPreyCharge, greatPreyMeleeFactor, dueHivePulse, greatPreyReadout } from '../battlefield/GreatPreyMechanics.js';

/** AUD-066: the body footprint that collides with scenery, measured on the normalized
 * model. The 80th percentile of horizontal vertex distances ignores thin tails, crests
 * and wings, which may overhang cover without moving the body through it. The floor
 * keeps the 1.8 radius every boss used before; the ceiling fits an 18-unit corridor. Game units. */
export const BOSS_FOOTPRINT_LIMITS = Object.freeze({ min: 1.8, max: 3.4, scale: 1.35 });
export function measureBossFootprint(visualModel) {
  const distances = [], vertex = new THREE.Vector3();
  visualModel.updateMatrixWorld(true);
  visualModel.traverse(object => {
    const position = object.isMesh ? object.geometry?.attributes?.position : null;
    if (!position) return;
    const stride = Math.max(1, Math.floor(position.count / 4000));
    for (let index = 0; index < position.count; index += stride) {
      vertex.fromBufferAttribute(position, index).applyMatrix4(object.matrixWorld);
      distances.push(Math.hypot(vertex.x, vertex.z));
    }
  });
  if (!distances.length) return BOSS_FOOTPRINT_LIMITS.min;
  distances.sort((a, b) => a - b);
  const body = distances[Math.floor((distances.length - 1) * .8)] * BOSS_FOOTPRINT_LIMITS.scale;
  return THREE.MathUtils.clamp(Number.isFinite(body) ? body : BOSS_FOOTPRINT_LIMITS.min, BOSS_FOOTPRINT_LIMITS.min, BOSS_FOOTPRINT_LIMITS.max);
}

const QUEEN_BOSS_IDS = new Set(['xenomorph_queen', 'queen', 'imperial_queen', 'empress_matriarch', 'predalien_queen', 'predalien_matriarch_titan']);
const BERSERKER_BOSS_IDS = new Set(['berserker_super_predator', 'super_last_hunt_boss', 'mad_predator_boss']);
const GLADIATOR_BOSS_IDS = new Set(['apex_gladiator_predator', 'grendel_king_boss']);
const ROGUE_KING_BOSS_IDS = new Set(['rogue_king_prime', 'hybrid_king_boss']);

export function resolveBossSpawnAudioCue(type, definition = null) {
  const def = definition ?? (type ? getBossDefinition(type) : null);
  const id = def?.id ?? type;
  const species = String(def?.species ?? '').toLowerCase();
  if (id === 'feral_predator_boss') return 'playFeralPredatorPrimalRoar';
  if (id === 'the_offspring') return 'playOffspringShriek';
  if (id === 'vydrach_boss') return 'playVydrachRoar';
  if (id === 'predator_king_boss') return 'playPredatorKingRoar';
  if (id === 'ultimate_upgrade_predator') return 'playUltimatePredatorRoar';
  if (BERSERKER_BOSS_IDS.has(id)) return 'playBerserkerRoar';
  if (GLADIATOR_BOSS_IDS.has(id)) return 'playApexGladiatorRoar';
  if (ROGUE_KING_BOSS_IDS.has(id)) return 'playRogueKingRoar';
  if (id === 'awakened_engineer' || species === 'engineer') return 'playEngineerAwakeningRoar';
  if (id === 'paradise_neomorph' || species === 'neomorph') return 'playNeomorphShriek';
  if (QUEEN_BOSS_IDS.has(id)) return 'playAlienQueenPheromoneHiss';
  if (species === 'yautja') return 'playYautjaRoar';
  if (species === 'xenomorph' || species === 'hybrid') return 'playRavenXenoShriek';
  if (species === 'fauna' || species === 'organism') return 'playHellhoundSnarlRoar';
  return 'playBossPhaseRoar';
}

export class BossManager {
  constructor(scene, audioEngine) {
    this.scene = scene;
    this.audioEngine = audioEngine;
    this.activeBoss = null;
    this.sharedResources = new Set();
    this.acidSpitProjectiles = [];
    this.embryoProjectiles = [];
    this.pendingHatches = [];
    this.weaponProjectiles = [];
    this.pendingActions = [];
    this.effects = [];
    this.time = 0;
    this.suspendedCombat = null;
  }


  spawnBoss(type, spawnPos, prepared = null) {
    const definition = prepared ? validatePreparedBossEncounter(prepared, type) : getBossDefinition(type);
    if (!spawnPos?.isVector3 || !spawnPos.toArray().every(Number.isFinite)) throw new TypeError('Boss spawn position must be finite');
    type = definition.id;
    // Construction must also succeed before replacing an existing encounter.
    const visualModel = this.createBossMesh(type);
    if (!visualModel?.isObject3D) throw new TypeError('Boss builder must return a scene object');
    visualModel.traverse(child => { if (child.isMesh) child.castShadow = true; });
    visualModel.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(visualModel, true), height = bounds.max.y - bounds.min.y;
    if (!bounds.isEmpty() && ![...bounds.min.toArray(), ...bounds.max.toArray()].every(Number.isFinite)) {
      disposeObject(visualModel, this.sharedResources); throw new TypeError('Boss builder produced nonfinite geometry');
    }
    if (Number.isFinite(height) && height > 1e-5) {
      visualModel.scale.multiplyScalar(definition.height / height); visualModel.updateMatrixWorld(true);
      bounds.setFromObject(visualModel, true); visualModel.position.y -= bounds.min.y;
    }
    // The actor's root is its feet. Keep visual normalization separate from
    // physical movement, so bridges/culls cannot sink a tall model again.
    const footprintRadius = measureBossFootprint(visualModel);
    const arenaPosition = this.findBossArenaPosition(spawnPos, footprintRadius, definition.height);
    const mesh = new THREE.Group(); mesh.name = `boss-${type}`; mesh.add(visualModel); mesh.position.copy(arenaPosition);
    Object.assign(mesh.userData, visualModel.userData); mesh._bossHunterOwner = visualModel._bossHunterOwner;
    mesh.userData.encounterProfile = definition.id; mesh.userData.assetFidelity = definition.assetFidelity;
    this.clear(); this.scene.add(mesh);
    // A verified Meshy body replaces the procedural figure once loaded; collision and combat never depend on it.
    if (definition.importedModel && typeof window !== 'undefined') attachImportedCompanion(mesh, definition.importedModel, { height: definition.height });
    this.activeBoss = { type, definition, mesh, visualModel, hp: definition.hp, maxHp: definition.hp,
      footprintRadius, arena: { requested: spawnPos.toArray(), placed: arenaPosition.toArray(), moved: arenaPosition.distanceTo(spawnPos) > .05 },
      phase: 1, isStunned: false, stunTimer: 0, hasEnteredStun: false,
      contactCooldown: 1.4, tailWhipCooldown: 3.5, spitCooldown: 4,
      regurgitateCooldown: 5, shriekCooldown: 4, specialCooldown: 5,
      phaseShieldHp: 1800, hasPhaseShield: false, broodAllowance: 6, shieldUntil: 0,
      preparedEncounter: prepared ? { ...prepared } : null, pattern: getBossCombatPattern(type),
      weaponSequence: 0, pressureAim: null, exposedUntil: 0 };
    this.activeBoss.combatManager = this;
    this.activeBoss.takeDamage = (amount, details = {}) => this.takeDamage(amount, null, { killerFaction: 'player_clan', ...details });
    const cue = resolveBossSpawnAudioCue(type, definition);
    this._updateAttackReadout(this.activeBoss);
    if (typeof this.audioEngine?.[cue] === 'function') this.audioEngine[cue]();
    else this.audioEngine?.playBossPhaseRoar?.();
    return this.activeBoss;
  }

  /** Keep the requested point when the body fits there; otherwise take the nearest
   * free point on growing rings. The same collision resolver as movement decides. */
  findBossArenaPosition(requested, radius, height) {
    const environment = this.environment;
    if (!environment?.resolveMovement) return requested.clone();
    const margin = .6, fits = point => {
      const probe = point.clone(); environment.resolveMovement(probe, radius + margin, height);
      return Math.hypot(probe.x - point.x, probe.z - point.z) < .05;
    };
    if (fits(requested)) return requested.clone();
    for (let ring = 1; ring <= 12; ring++) {
      const distance = ring * Math.max(2, radius), samples = 8 + ring * 4;
      for (let step = 0; step < samples; step++) {
        const angle = step / samples * Math.PI * 2;
        const point = requested.clone().add(new THREE.Vector3(Math.sin(angle) * distance, 0, Math.cos(angle) * distance));
        if (fits(point)) return point;
      }
    }
    // No free ring: let the resolver push the body out of the closest overlap.
    const fallback = requested.clone(); environment.resolveMovement(fallback, radius, height); return fallback;
  }

  createBossMesh(type) {
    const definition = getBossDefinition(type);
    if (definition.species === 'fauna') return createFaunaModel(definition.faunaLook ?? {}, { prey: true });
    if (definition.hunterProfile) {
      const data = CHARACTERS_DATA.find(profile => profile.id === definition.hunterProfile);
      const owner = { data }; const mesh = buildHunterModel(owner); mesh._bossHunterOwner = owner; return mesh;
    }
    if (type === 'xenomorph_queen') type = 'queen';
    // Fiorina runner and Nostromo creature: existing creature models, scaled to the boss height (no dedicated model).
    if (type === 'fiorina_runner') return createCreatureModel('runner', this.sharedResources);
    if (type === 'nostromo_drone') return createCreatureModel('warrior', this.sharedResources);
    if (type === 'paradise_neomorph') return createCreatureModel('neomorph', this.sharedResources);
    if (type === 'hold_predalien') return createCreatureModel('predalien', this.sharedResources);
    if (!['the_offspring', 'empress_matriarch', 'predalien_queen', 'imperial_queen', 'praetorian', 'predalien', 'queen'].includes(type)) return this.createRecentBossMesh(type);
    const kind = type === 'the_offspring' ? 'offspring' : type === 'empress_matriarch' ? 'empress'
      : type === 'predalien_queen' ? 'predalien' : type === 'imperial_queen' ? 'imperial'
      : type === 'praetorian' ? 'praetorian' : type === 'predalien' ? 'predalien' : 'queen';
    return createCreatureModel(kind, this.sharedResources);
  }


  regurgitateChestbursters(player, horde) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'embryos')) return false;
    this.audioEngine.playPredalienRegurgitate();

    const origin = this.activeBoss.mesh.position.clone().add(new THREE.Vector3(0, 3.2, 0));
    const target = player.position.clone();
    const dir = target.clone().sub(origin).normalize();

    // A volley may hit each player once; overlapping pods never stack three
    // unavoidable damage events in the same frame.
    const volley = { hitPlayers: new Set() };
    // Launch embryonic Chestburster pods
    for (let i = 0; i < 3; i++) {
      const spreadDir = dir.clone().add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.4,
        0.25 + Math.random() * 0.2,
        (Math.random() - 0.5) * 0.4
      )).normalize();

      const embryoGeo = new THREE.SphereGeometry(0.35, 8, 8);
      const embryoMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2, metalness: 0.1 });
      const embryoMesh = new THREE.Mesh(embryoGeo, embryoMat);
      embryoMesh.position.copy(origin);
      this.scene.add(embryoMesh);

      this.embryoProjectiles.push({
        mesh: embryoMesh,
        velocity: spreadDir.multiplyScalar(24),
        gravity: -20,
        damage: 60,
        life: 2.5,
        volley
      });
    }

    // Spawn a live Chestburster directly into horde
    if (horde && horde.spawnChestburster && this.activeBoss.broodAllowance > 0) {
      this.activeBoss.broodAllowance--;
      this.pendingHatches.push({ life: 0.35, pos: origin, horde });
    }
  }


  takeDamage(amount, horde = null, details = {}) {
    const boss = this.activeBoss;
    if (!boss || boss.hp <= 0 || !Number.isFinite(amount) || amount <= 0) return null;
    // Great prey signatures (GreatPreyMechanics.greatPreyDamageFactor), kept self-contained: tests run this method alone.
    if (boss.definition?.ascension) { amount *= boss.burrowed || boss.diving ? 0 : boss.pattern?.mechanic === 'swarm-core' && boss.swarmContracting ? .25 : 1; if (amount <= 0) return null; }
    if (boss.ventUntil > 0) return null; // vent-ambush: inside the ducts, nothing reaches it
    const heavy = ['heavy', 'charged', 'heavy-melee'].includes(details.attackKind ?? details.cause);
    const origin = details.origin ?? details.attacker?.position;
    if (boss.pattern?.frontalArmor && origin?.isVector3 && this.time >= boss.exposedUntil) {
      const direction = origin.clone().sub(boss.mesh.position).setY(0).normalize();
      const forward = new THREE.Vector3(Math.sin(boss.mesh.rotation.y), 0, Math.cos(boss.mesh.rotation.y));
      if (forward.dot(direction) > .45) amount *= boss.pattern.frontalArmor;
    }
    if (heavy && ((boss.pattern?.mechanic === 'interruptible-brood' && boss.pressureAction === 'embryos') ||
      (boss.pattern?.mechanic === 'heavy-charge-interrupt' && boss.pressureAction === 'charge'))) {
      releaseHostileAttack(this, boss); boss.pressureAction = null; boss.pressureAim = null;
      boss.isStunned = true; boss.stunTimer = 1.8; boss.specialCooldown = 5; boss.regurgitateCooldown = 5;
      boss.exposedUntil = this.time + 2.5; this.onCounterplay?.({ bossType: boss.type, reason: 'heavy_interrupt', duration: 1.8 });
    }
    if (heavy && boss.pattern?.mechanic === 'hit-and-run' && this.time < (boss.turnaroundUntil ?? 0)) {
      // Literal 1.6 s = HIT_AND_RUN.stagger (tests run this method alone).
      boss.turnaroundUntil = 0; boss.isStunned = true; boss.stunTimer = 1.6;
      boss.exposedUntil = this.time + 2.2; this.onCounterplay?.({ bossType: boss.type, reason: 'turnaround_stagger', duration: 1.6 });
    }
    if (boss.hasPhaseShield) {
      const absorbed = Math.min(boss.phaseShieldHp, amount * .6);
      boss.phaseShieldHp -= Math.min(boss.phaseShieldHp, absorbed * (heavy ? 2 : 1)); amount -= absorbed;
      if (boss.phaseShieldHp <= 0) { boss.hasPhaseShield = false; if (boss.mesh.userData.phaseShield) boss.mesh.userData.phaseShield.visible = false; this.audioEngine?.playEngineerBioArmorShatter?.(); }
    }
    if (boss.definition?.shield && this.time < boss.shieldUntil && details.cause !== 'reflected-bolt') amount *= .45;
    boss.hp = Math.max(0, boss.hp - amount);
    if (boss.hp === 0) {
      const event = recordCombatDeath(this, boss, { kind: boss.type, isBoss: true, cause: details.cause ?? 'combat', ...details });
      this.lastDeathEvent = event; this.onDefeated?.(event); this.clear(); return event;
    }
    this._syncPhaseFromHealth(boss, horde);
    this._updateAttackReadout(boss);
    return null;
  }

  _syncPhaseFromHealth(boss, horde = null) {
    const nextPhase = boss.hp <= boss.maxHp * .3 ? 3 : boss.hp <= boss.maxHp * .65 ? 2 : 1;
    if (nextPhase > boss.phase) {
      boss.phase = nextPhase;
      this.onPhaseChanged?.({ bossType: boss.type, bossId: boss.battleUnitId ?? boss.type, phase: boss.phase, hp: boss.hp, maxHp: boss.maxHp });
      if (boss.type === 'awakened_engineer' && nextPhase === 2) { boss.hasPhaseShield = true; if (boss.mesh.userData.phaseShield) boss.mesh.userData.phaseShield.visible = true; }
      if (boss.type.includes('predalien') && horde) this.triggerPregnantBurstFrenzy(horde);
    }
    if (nextPhase === 3 && !boss.hasEnteredStun) { boss.isStunned = true; boss.hasEnteredStun = true; boss.stunTimer = 3.5; }
  }

  executeBoss(victim, { player, range = 6, killerFaction = 'player_clan' } = {}) {
    if (victim !== this.activeBoss || !canExecuteCombatTarget(player, victim, { range, environment: this.environment,
      simulation: this.battleSimulation, requireStun: true, maxHealthFraction: .3 })) return null;
    victim.executionConsumed = true;
    victim.hp = 0; victim.hasPhaseShield = false; victim.phaseShieldHp = 0;
    const event = recordCombatDeath(this, victim, { kind: victim.type, isBoss: true, cause: 'execution', killerFaction });
    this.lastDeathEvent = event;
    if (event) this.onDefeated?.(event);
    this.clear();
    return event;
  }

  triggerTailWhip(player) {
    const boss = this.activeBoss;
    if (!boss || !bossCanAttack(boss.type, 'tail')) return false;
    this.audioEngine?.playQueenTailWhip?.(); boss.tailSpinLife = .32;
    const pattern = boss.pattern?.mechanic;
    const aimed = pattern === 'frontal-tail-pounce' ? this._insideAttackCone(player, Math.PI * .8)
      : pattern === 'frontal-carapace' ? this._insideAttackCone(player, Math.PI, true) : true;
    if (Math.hypot(boss.mesh.position.x - player.position.x, boss.mesh.position.z - player.position.z) <= 8.5 &&
        player.position.y < boss.mesh.position.y + 1.2 && aimed) {
      this.applyBossDamage(player, 100, 'tail', boss);
      const direction = player.position.clone().sub(boss.mesh.position).setY(0);
      if (direction.lengthSq() > 1e-6) {
        direction.normalize();
        const radius = player.radius ?? 0.75;
        const height = player.getCollisionHeight?.() ?? 1.4;
        if (typeof this.environment?.resolveKnockback === 'function') {
          this.environment.resolveKnockback(player.position, direction, 4, radius, height);
        } else {
          player.position.addScaledVector(direction, 4);
          this.environment?.resolveMovement?.(player.position, radius, height);
        }
        player.mesh?.position.copy(player.position);
      }
    }
    return true;
  }

  spitAcidMortar(player) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'spit')) return false;
    this.audioEngine.playQueenAcidSpit();

    const origin = this.activeBoss.mesh.position.clone().add(new THREE.Vector3(0, 4.0, 0));
    const target = (this.activeBoss.pressureAim ?? player.position).clone();
    const spitDir = target.clone().sub(origin).normalize();

    const acidGeo = new THREE.SphereGeometry(0.4, 8, 8);
    const acidMat = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
    const acidMesh = new THREE.Mesh(acidGeo, acidMat);
    acidMesh.position.copy(origin);
    this.scene.add(acidMesh);

    this.acidSpitProjectiles.push({
      mesh: acidMesh,
      velocity: spitDir.multiplyScalar(22).add(new THREE.Vector3(0, 8, 0)),
      gravity: -24,
      damage: 75,
      life: 2.5
    });
  }


  _releaseSporeCloud(boss) {
    const position = boss.mesh.position.clone().setY(0);
    const mesh = new THREE.Mesh(new THREE.RingGeometry(SPORE_CLOUD.radius * .15, SPORE_CLOUD.radius, 40), new THREE.MeshBasicMaterial({ color: 0xc9d39a, side: THREE.DoubleSide, transparent: true, opacity: .45, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.copy(position); mesh.position.y += .07; mesh.name = 'spore-cloud'; this.scene.add(mesh);
    (this.sporeClouds ??= []).push({ mesh, position, owner: boss, armAt: this.time + SPORE_CLOUD.arm, until: this.time + SPORE_CLOUD.life, nextTick: this.time + SPORE_CLOUD.arm });
  }

  _releaseDeckLane(boss) {
    const direction = new THREE.Vector3(Math.sin(boss.mesh.rotation.y), 0, Math.cos(boss.mesh.rotation.y));
    const position = boss.mesh.position.clone().setY(0), center = position.clone().addScaledVector(direction, DECK_LANE.length / 2);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(DECK_LANE.width, DECK_LANE.length), new THREE.MeshBasicMaterial({ color: 0xff7a3a, side: THREE.DoubleSide, transparent: true, opacity: .25, depthWrite: false }));
    mesh.rotation.set(-Math.PI / 2, 0, -boss.mesh.rotation.y); mesh.position.copy(center); mesh.position.y += .07; mesh.name = 'deck-lane'; this.scene.add(mesh);
    (this.sporeClouds ??= []).push({ kind: 'lane', mesh, position, direction, owner: boss, armAt: this.time + DECK_LANE.arm, until: this.time + DECK_LANE.life, nextTick: this.time + DECK_LANE.arm });
  }

  /** Ground hazards owned by the boss: spore clouds (circle) and deck lanes (rectangle ahead of the boss). */
  _hazardContains(cloud, target) {
    const dx = target.position.x - cloud.position.x, dz = target.position.z - cloud.position.z;
    if (cloud.kind !== 'lane') return Math.hypot(dx, dz) <= SPORE_CLOUD.radius;
    const along = dx * cloud.direction.x + dz * cloud.direction.z, across = Math.abs(dx * cloud.direction.z - dz * cloud.direction.x);
    return along >= 0 && along <= DECK_LANE.length && across <= DECK_LANE.width / 2;
  }

  _updateSporeClouds(players) {
    for (const cloud of [...(this.sporeClouds ?? [])]) {
      cloud.mesh.material.opacity = this.time < cloud.armAt ? .25 : .55;
      if (this.time >= cloud.until || this.activeBoss !== cloud.owner) { disposeObject(cloud.mesh); this.sporeClouds.splice(this.sporeClouds.indexOf(cloud), 1); continue; }
      if (this.time < cloud.nextTick) continue;
      const lane = cloud.kind === 'lane', damage = lane ? DECK_LANE.damage : SPORE_CLOUD.damage;
      cloud.nextTick += lane ? DECK_LANE.tick : SPORE_CLOUD.tick;
      for (const target of players) if (target.hp > 0 && this._hazardContains(cloud, target)) {
        if (this.combatDirector) this.combatDirector.applyHazardDamage(cloud, target, damage);
        else target.takeDamage(damage, true, cloud.owner, { attackKind: lane ? 'plasma-vent' : 'spores' });
      }
    }
  }

  /** Vent-ambush: hidden, then an announced drop point behind the target, then a bite there. */
  _updateVentAmbush(boss, player) {
    releaseHostileAttack(this, boss); boss.pressureAction = null; boss.pressureAim = null;
    if (!boss.emergeAt && this.time >= boss.ventUntil - VENT_AMBUSH.warning) {
      const away = player.position.clone().sub(boss.mesh.position).setY(0);
      if (away.lengthSq() < 1e-6) away.set(0, 0, 1);
      const wanted = player.position.clone().addScaledVector(away.normalize(), VENT_AMBUSH.distance); wanted.y = 0;
      boss.emergeAt = this.findBossArenaPosition(wanted, boss.footprintRadius ?? 1.8, boss.definition.height);
      const mesh = new THREE.Mesh(new THREE.RingGeometry(VENT_AMBUSH.reach * .82, VENT_AMBUSH.reach, 32), new THREE.MeshBasicMaterial({ color: 0x9fe3b0, side: THREE.DoubleSide, transparent: true, opacity: .65, depthWrite: false }));
      mesh.rotation.x = -Math.PI / 2; mesh.position.copy(boss.emergeAt); mesh.position.y += .06; mesh.name = 'vent-ambush-warning'; this.scene.add(mesh);
      this.effects.push({ mesh, life: VENT_AMBUSH.warning, duration: VENT_AMBUSH.warning });
    }
    if (this.time < boss.ventUntil) return;
    boss.ventUntil = 0; boss.mesh.position.copy(boss.emergeAt ?? boss.mesh.position); boss.mesh.visible = true; boss.emergeAt = null;
    boss.exposedUntil = Math.max(boss.exposedUntil, this.time + VENT_AMBUSH.exposed); boss.contactCooldown = Math.max(boss.contactCooldown ?? 0, 1.6);
    if (player.position.distanceTo(boss.mesh.position) <= VENT_AMBUSH.reach) this.applyBossDamage(player, VENT_AMBUSH.damage, 'melee', boss);
  }

  clear() {
    releaseHostileAttack(this, this.activeBoss);
    if (this.activeBoss?.mesh) disposeImportedCompanion(this.activeBoss.mesh);
    for (const cloud of this.sporeClouds ?? []) disposeObject(cloud.mesh); this.sporeClouds = [];
    disposeObject(this.activeBoss?.mesh, this.sharedResources);
    this.activeBoss = null;
    for (const list of [this.acidSpitProjectiles, this.embryoProjectiles, this.weaponProjectiles, this.effects]) for (const item of list ?? []) disposeObject(item.mesh);
    this.acidSpitProjectiles = []; this.embryoProjectiles = []; this.weaponProjectiles = []; this.effects = [];
    this.pendingHatches = []; this.pendingActions = []; this.maskTarget = null;
    this.suspendedCombat = null;
  }

  update(delta, player, horde = null) {
    if (!this.activeBoss || !Number.isFinite(delta) || delta <= 0) return;
    this.time += delta;
    const boss = this.activeBoss;
    if (boss.hp <= 0) { const event = recordCombatDeath(this, boss, { kind: boss.type, isBoss: true, killerFaction: boss.lastDamageFaction }); this.lastDeathEvent = event; if (event) this.onDefeated?.(event); this.clear(); return; }
    this._syncPhaseFromHealth(boss, horde);
    const living = this.combatDirector?.livingPlayers?.length ? this.combatDirector.livingPlayers : (Array.isArray(player) ? player : [player]);
    const players = boss.battleUnitId && this.battleSimulation ? listBattleTargets(this, boss, living) : living.filter(target => target?.hp > 0 && target.position);
    const collisionTarget = (position, radius) => players.filter(target => position.distanceTo(target.position) < radius)
      .sort((a, b) => position.distanceToSquared(a.position) - position.distanceToSquared(b.position))[0];
    for (let i = this.pendingActions.length - 1; i >= 0; i--) {
      const action = this.pendingActions[i]; action.life -= delta;
      if (action.life > 1e-8) continue;
      this.pendingActions.splice(i, 1);
      if (action.owner !== boss) continue;
      if (action.kind === 'burst') this.fireBossWeapon(action.target, action.weapon, { aim: action.aim, volley: action.volley, burstChild: true });
      else if (action.kind === 'shockwave') players.forEach((target, index) => this._shockwave(target, action.radius, action.damage, action.color, { innerRadius: action.innerRadius, visual: index === 0 }));
    }
    this._updateWeaponProjectiles(delta, players);
    this._updateSporeClouds(players);
    if (this.activeBoss !== boss) return;
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i]; fx.life -= delta;
      if (fx.mesh.material?.opacity !== undefined) fx.mesh.material.opacity = Math.max(0, fx.life / fx.duration) * .65;
      if (fx.expands) fx.mesh.scale.setScalar(1 + (fx.duration - fx.life) * 8);
      if (fx.life <= 0) { disposeObject(fx.mesh); this.effects.splice(i, 1); }
    }
    for (let i = this.pendingHatches.length - 1; i >= 0; i--) {
      const hatch = this.pendingHatches[i]; hatch.life -= delta;
      if (hatch.life <= 0) { if (this.activeBoss === boss) hatch.horde.spawnChestburster(hatch.pos); this.pendingHatches.splice(i, 1); }
    }
    for (const key of ['acidSpitProjectiles', 'embryoProjectiles']) for (let i = this[key].length - 1; i >= 0; i--) {
      const projectile = this[key][i]; projectile.life -= delta;
      const previous = projectile.mesh.position.clone();
      projectile.velocity.y += projectile.gravity * delta; projectile.mesh.position.addScaledVector(projectile.velocity, delta);
      const cover = this.environment?.traceSegment?.(previous, projectile.mesh.position, { radius: .35 });
      if (cover) projectile.mesh.position.copy(cover.point);
      const target = cover ? null : collisionTarget(projectile.mesh.position, key === 'embryoProjectiles' ? 2 : 2.2);
      if (target && !projectile.volley?.hitPlayers.has(target)) { target.takeDamage(projectile.damage, true, boss, { attackKind: 'acid', blockable: false, parryable: false }); projectile.volley?.hitPlayers.add(target); }
      if (target || cover || projectile.mesh.position.y <= .1 || projectile.life <= 0) { disposeObject(projectile.mesh); this[key].splice(i, 1); }
    }
    player = boss.battleUnitId && this.battleSimulation ? selectBattleTarget(this, boss, living) : selectHostileTarget(this, boss, Array.isArray(player) ? players[0] : player);
    if (boss.type === 'feral_predator_boss') {
      const detectable = players.filter(target => this._canFeralAcquire(target) && canDetectConcealedTarget(boss,target,this.environment)).sort((a, b) => boss.mesh.position.distanceToSquared(a.position) - boss.mesh.position.distanceToSquared(b.position));
      if (!player || !this._canFeralAcquire(player)) player = detectable[0] ?? null;
      const signature = (player ?? players[0])?.getThermalSignatureMultiplier?.() ?? 1;
      boss.thermalAcquireRange = 35 * (Number.isFinite(signature) ? Math.max(.1, Math.min(1, signature)) : 1);
      if (player) boss.lastKnownTarget = { position: player.position.clone(), time: this.time };
    }
    if (this.maskTarget) { this.maskTarget.life -= delta; if (this.maskTarget.life <= 0) this.maskTarget = null; }
    if (boss.charge) {
      const charge = boss.charge; charge.life -= delta;
      const before = boss.mesh.position.clone();
      boss.mesh.position.addScaledVector(charge.direction, charge.speed * delta);
      if (charge.kind === 'leap') { const t = Math.min(1, 1 - charge.life / charge.duration); boss.mesh.position.y = charge.startY + ((charge.landY ?? charge.startY) - charge.startY) * t + Math.sin(Math.PI * t) * 2.4; }
      this.environment?.resolveMovement?.(boss.mesh.position, boss.footprintRadius ?? 2.0, boss.definition.height);
      if (charge.kind === 'charge' && boss.pattern?.mechanic === 'wall-stagger' &&
          Math.hypot(boss.mesh.position.x - before.x, boss.mesh.position.z - before.z) < charge.speed * delta * .25) {
        boss.charge = null; boss.isLeaping = false; boss.isStunned = true; boss.stunTimer = 2.6; boss.exposedUntil = this.time + 3.2;
        this.onCounterplay?.({ bossType: boss.type, reason: 'charge_hit_cover', duration: 2.6 }); return;
      }
      const path = new THREE.Line3(before, boss.mesh.position), nearest = new THREE.Vector3();
      for (const target of players) if (!charge.hit.has(target)) {
        path.closestPointToPoint(target.position, true, nearest);
        if (nearest.distanceTo(target.position) <= 2.5 && target.position.y < charge.startY + 1.4) { charge.hit.add(target); this.applyBossDamage(target, charge.damage, charge.kind, boss); }
      }
      if (charge.life <= 0) {
        if (charge.kind === 'leap') boss.mesh.position.y = charge.startY;
        boss.charge = null; boss.isLeaping = false; boss.exposedUntil = this.time + 1.4;
        if (charge.kind === 'leap' && boss.pattern?.mechanic === 'spore-cloud') this._releaseSporeCloud(boss);
        if (charge.kind === 'leap' && boss.pattern?.mechanic === 'landing-aftershock') this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .65, radius: 7, innerRadius: 0, damage: 55, color: 0xffb36b });
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'warlord-shockwave') this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .45, radius: 7.5, innerRadius: 0, damage: 55, color: 0xf59e0b });
        if (charge.kind === 'leap' && boss.pattern?.mechanic === 'regenerative-pounce') this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .4, radius: 6.5, innerRadius: 0, damage: 50, color: 0xf43f5e });
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'berserk-twin-flurry') this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .42, radius: 7.0, innerRadius: 0, damage: 58, color: 0xef4444 });
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'monarch-acid-charge') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .45, radius: 7.8, innerRadius: 0, damage: 60, color: 0x84cc16 });
          this.onHybridAcidNova?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'cyber-juggernaut-slam') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .44, radius: 8.0, innerRadius: 0, damage: 64, color: 0x06b6d4 });
          this.onStoneHeartShockwave?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'sovereign-plasma-cleave') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .45, radius: 8.2, innerRadius: 0, damage: 66, color: 0xc084fc });
          this.onPredatorKingWave?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'apex-plasma-barrage') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .44, radius: 8.0, innerRadius: 0, damage: 65, color: 0xf43f5e });
          this.onSuperLastHuntNova?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'razor-rend-surge') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .44, radius: 7.9, innerRadius: 0, damage: 62, color: 0xa855f7 });
          this.onRazorClawsSlash?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'chrysalis-shell-roll') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .45, radius: 8.1, innerRadius: 0, damage: 64, color: 0xf59e0b });
          this.onChrysalisShellImpact?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'borgia-hybrid-overload') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .45, radius: 8.2, innerRadius: 0, damage: 66, color: 0x38bdf8 });
          this.onBorgiaHybridOverload?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'arachnoid-web-pounce') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .43, radius: 7.7, innerRadius: 0, damage: 60, color: 0x4ade80 });
          this.onArachnoidWebPounce?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'vydrach-rift-charge') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .45, radius: 8.0, innerRadius: 0, damage: 63, color: 0xf97316 });
          this.onVydrachCharge?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'grid-netscar-pounce') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .44, radius: 7.8, innerRadius: 0, damage: 61, color: 0x84cc16 });
          this.onGridNetscarPounce?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'specimen-six-ambush') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .44, radius: 8.0, innerRadius: 0, damage: 64, color: 0xc084fc });
          this.onSpecimenSixAmbush?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'river-ghost-shimmer-lunge') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .42, radius: 7.6, innerRadius: 0, damage: 60, color: 0x94a3b8 });
          this.onRiverGhostLunge?.(boss.mesh.position);
        }
        if (charge.kind === 'charge' && boss.pattern?.mechanic === 'crocodile-jaw-surge') {
          this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .46, radius: 8.3, innerRadius: 0, damage: 65, color: 0x22c55e });
          this.onCrocodileJawSurge?.(boss.mesh.position);
        }
        if (isGreatPrey(boss)) {
          for (const extra of endGreatPreyCharge(boss, charge, player, point => this.findBossArenaPosition(point, boss.footprintRadius ?? 1.8, boss.definition.height))) this.pendingActions.push({ ...extra, owner: boss });
          if (boss.signatureExposure) { boss.exposedUntil = Math.max(boss.exposedUntil, this.time + boss.signatureExposure); boss.signatureExposure = 0; }
        }
      }
      this._updateAttackReadout(boss); return;
    }
    if (!player || player.hp <= 0) {
      releaseHostileAttack(this, boss); boss.pressureAction = null; boss.pressureAim = null;
      if (boss.battleUnitId) moveBattleOrder(this, boss, delta, 7.5);
      else if (boss.lastKnownTarget && this.time - boss.lastKnownTarget.time <= 4) {
        const toward = boss.lastKnownTarget.position.clone().sub(boss.mesh.position).setY(0), distance = toward.length();
        if (distance > 3) {
          const step = Math.min(7.5 * delta, distance - 3); boss.mesh.position.addScaledVector(toward.normalize(), step);
          this.environment?.resolveAgentMovement?.(boss.mesh.position, boss.lastKnownTarget.position, step, boss.footprintRadius ?? 1.8);
        }
      }
      this._updateAttackReadout(boss); return;
    }
    if (boss.ventUntil > 0) { this._updateVentAmbush(boss, player); this._updateAttackReadout(boss); return; }
    if (boss.isStunned) { releaseHostileAttack(this, boss); boss.pressureAction = null; boss.pressureAim = null; boss.stunTimer -= delta; if (boss.stunTimer <= 0) boss.isStunned = false; this._updateAttackReadout(boss); return; }
    for (const [key, initial] of [['tailWhipCooldown', 3.5], ['spitCooldown', 4], ['regurgitateCooldown', 5], ['shriekCooldown', 4], ['contactCooldown', 1.4], ['specialCooldown', 5]]) boss[key] = Math.max(0, (boss[key] ?? initial) - delta);
    const dir = player.position.clone().sub(boss.mesh.position); dir.y = 0;
    boss.weaponRecovery = Math.max(0, (boss.weaponRecovery ?? 0) - delta);
    const distance = dir.length(), allowed = boss.definition.attacks;
    if (isGreatPrey(boss)) {
      stepGreatPrey(boss, player, distance, delta);
      const pulse = dueHivePulse(boss, delta); if (pulse) this.pendingActions.push({ ...pulse, owner: boss });
    }
    const choose = action => allowed.includes(action) && (!isGreatPrey(boss) || greatPreyAllows(boss, action));
    // Hit-and-run (Fiorina runner): no new attack is prepared while it breaks contact.
    if (!boss.pressureAction && !(boss.retreatUntil > this.time)) {
      if (distance <= 8.5 && boss.tailWhipCooldown <= 0 && choose('tail')) boss.pressureAction = 'tail';
      else if (distance <= 11 && boss.specialCooldown <= 0 && choose('gale')) boss.pressureAction = 'gale';
      else if (distance <= 10 && boss.specialCooldown <= 0 && choose('slam')) boss.pressureAction = 'slam';
      else if (distance <= 14 && boss.specialCooldown <= 0 && choose('vortex')) boss.pressureAction = 'vortex';
      else if (distance <= 6 && boss.specialCooldown <= 0 && choose('constrict')) boss.pressureAction = 'constrict';
      else if (distance <= 16 && boss.shriekCooldown <= 0 && choose('shriek')) boss.pressureAction = 'shriek';
      else if (distance > 6 && distance < 24 && boss.specialCooldown <= 0 && (choose('charge') || choose('leap'))) boss.pressureAction =
        ['landing-aftershock', 'regenerative-pounce'].includes(boss.pattern?.mechanic) && choose('leap') ? 'leap' : choose('charge') ? 'charge' : 'leap';
      else if (distance > 5 && distance < 28 && boss.regurgitateCooldown <= 0 && choose('embryos')) boss.pressureAction = 'embryos';
      else if (distance > 7 && distance < 35 && boss.spitCooldown <= 0) {
        const sequence = boss.pattern.weapons ?? ['bolt', 'plasma', 'disc', 'spit'];
        boss.pressureAction = sequence[boss.weaponSequence % sequence.length];
        if (!choose(boss.pressureAction)) boss.pressureAction = sequence.find(choose) ?? null;
      }
      else if (distance <= 3.8 && boss.contactCooldown <= 0) boss.pressureAction = 'melee';
      if (boss.pressureAction) boss.pressureAim = player.position.clone();
    }
    const action = boss.pressureAction;
    const ranges = { tail: 8.5, gale: 11, slam: 10, vortex: 14, constrict: 6, shriek: 16, charge: 24, leap: 24, embryos: 28, bolt: 35, plasma: 35, disc: 35, spit: 35, melee: 4.5 };
    if (action && distance > ranges[action] + 1) { releaseHostileAttack(this, boss); boss.pressureAction = null; boss.pressureAim = null; }
    else if (action && (player.isBattleNPC ? requestNPCStrike(boss, player, delta, {windup: action === 'melee' ? .95 : 1.25, recovery:1.8}) : requestHostileAttack(this, boss, player, delta, { kind: 'boss', windup: action === 'melee' ? .95 : 1.25, recovery: 1.8, duration: ['spit', 'embryos', 'bolt', 'plasma', 'disc'].includes(action) ? 2.5 : .65 }))) {
      if (action === 'tail') { boss.tailWhipCooldown = 4.8; this.triggerTailWhip(player); }
      else if (action === 'gale') { boss.specialCooldown = 7; this.triggerEmpressGale(player, horde); }
      else if (action === 'spit') { boss.spitCooldown = 5; this.spitAcidMortar(player); }
      else if (action === 'embryos') { boss.regurgitateCooldown = 7; this.regurgitateChestbursters(player, horde); }
      else if (['bolt', 'plasma', 'disc'].includes(action)) { boss.spitCooldown = action === 'bolt' ? 5 : 5.8; this.fireBossWeapon(player, action); boss.weaponSequence++; }
      else if (action === 'slam') { boss.specialCooldown = 7; this.triggerMatriarchRoyalSlam(player, horde); }
      else if (action === 'vortex') { boss.specialCooldown = 8; this.triggerEngineerGravitationalVortex(player, horde); }
      else if (action === 'constrict') { boss.specialCooldown = 6; this.triggerTrilobiteConstrict(player); }
      else if (action === 'charge' || action === 'leap') { const duration = action === 'leap' ? .85 : .7; boss.specialCooldown = 7; boss.isLeaping = action === 'leap'; boss.charge = { kind: action, direction: (boss.pressureAim ?? player.position).clone().sub(boss.mesh.position).setY(0).normalize(), life: duration, duration, startY: boss.mesh.position.y, speed: action === 'leap' ? Math.min(26, Math.max(12, distance / duration)) : 16, damage: 70, hit: new Set() }; if (isGreatPrey(boss)) startGreatPreyCharge(boss, boss.charge); }
      else if (action === 'shriek') { boss.shriekCooldown = 6; this.audioEngine?.playOffspringShriek?.(); if (distance <= 10 && this._insideAttackCone(player, Math.PI * .7) && this.applyBossDamage(player, 60, 'shriek', boss) && Number.isFinite(player.plasmaEnergy)) player.plasmaEnergy = Math.max(0, player.plasmaEnergy - 25); }
      else { boss.contactCooldown = 2.1; boss.shieldUntil = this.time + .85; if (distance <= 4.5) this.applyBossDamage(player, (boss.definition.species === 'yautja' ? 65 : boss.type === 'the_offspring' ? 50 : 35) * (isGreatPrey(boss) ? greatPreyMeleeFactor(boss) : 1), 'melee', boss);
        if (boss.pattern?.mechanic === 'hit-and-run') { boss.retreatUntil = this.time + HIT_AND_RUN.retreat; boss.turnaroundPending = true; }
        if (boss.pattern?.mechanic === 'deck-lane') this._releaseDeckLane(boss);
        if (boss.pattern?.mechanic === 'vent-ambush') { boss.ventUntil = this.time + VENT_AMBUSH.hidden; boss.emergeAt = null; boss.mesh.visible = false; } }
      boss.pressureAction = null; boss.pressureAim = null; boss.exposedUntil = Math.max(boss.exposedUntil, this.time + .6);
    }
    const warningRadius = ({ tail: 8.5, gale: 11, slam: boss.pattern.mechanic === 'three-seismic-pulses' ? 5 : 9,
      constrict: 5, shriek: 10, vortex: 14, melee: 4.5 })[boss.pressureAction] ?? 3.2;
    if (boss.attackWarning && Math.abs((boss.attackWarning.geometry.parameters.outerRadius ?? 0) - warningRadius) > .001) {
      boss.attackWarning.geometry.dispose(); boss.attackWarning.geometry = new THREE.RingGeometry(warningRadius * .82, warningRadius, 28);
    }
    boss.warningRadius = warningRadius; syncHostileWarning(this, boss, warningRadius);
    this._updateAttackReadout(boss);
    const preparing = this.combatDirector?.getAttackState(boss)?.phase === 'windup' || boss._localAttackPreparation;
    const moving = distance > 3.1 && !preparing && boss.weaponRecovery <= 0;
    boss.visualPhase = (boss.visualPhase || 0) + delta * 5;
    updateImportedCompanion(boss.mesh, delta);
    animateCreatureModel(boss.visualModel ?? boss.mesh, boss.visualPhase, moving);
    const owner = boss.mesh._bossHunterOwner;
    if (owner) for (const [role, sign] of [['leftArm',-1],['rightArm',1],['leftLeg',1],['rightLeg',-1]]) if (owner[role]) owner[role].rotation.x = moving ? Math.sin(boss.visualPhase) * sign * .22 : 0;
    if (boss.tailSpinLife > 0) { boss.tailSpinLife = Math.max(0, boss.tailSpinLife - delta); boss.mesh.rotation.y += Math.PI * 2 * delta / .32; }
    if (boss.retreatUntil > this.time) {
      // Breaks contact away from the target, then turns back: the turn is the opening.
      // Straight away first; when a wall holds it, the first side escape that really gains distance.
      const back = dir.lengthSq() > 1e-6 ? dir.clone().normalize().multiplyScalar(-1) : new THREE.Vector3(0, 0, -1), step = HIT_AND_RUN.speed * delta;
      const start = boss.mesh.position.clone(), before = start.distanceTo(player.position); let away = back, escaped = false;
      for (const turn of [0, boss.escapeTurn ?? .9, -(boss.escapeTurn ?? .9), 1.6, -1.6]) {
        away = back.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
        boss.mesh.position.copy(start).addScaledVector(away, step); this.environment?.resolveAgentMovement?.(boss.mesh.position, start.clone().addScaledVector(away, 20), step, boss.footprintRadius ?? 1.8); // steer toward the escape point, never the target
        if (boss.mesh.position.distanceTo(player.position) - before > step * .35) { if (turn) boss.escapeTurn = turn; escaped = true; break; }
      }
      // Cornered: it stays put and turns back at once, which opens the window early.
      if (!escaped) { boss.mesh.position.copy(start); boss.retreatUntil = this.time; away = back; }
      boss.mesh.rotation.y = Math.atan2(away.x, away.z); this._updateAttackReadout(boss); return;
    }
    if (boss.turnaroundPending) { boss.turnaroundPending = false; boss.turnaroundUntil = this.time + HIT_AND_RUN.turnaround; boss.exposedUntil = Math.max(boss.exposedUntil, boss.turnaroundUntil); }
    if (moving) { const speed = (boss.definition.species === 'yautja' ? 8.5 : boss.type === 'the_offspring' ? 10.5 : boss.pattern?.mechanic === 'hit-and-run' ? HIT_AND_RUN.speed : 7.5) * (boss.phase === 3 ? 1.15 : 1); boss.mesh.position.addScaledVector(dir.normalize(), Math.min(speed * delta, distance - 3.1)); this.environment?.resolveAgentMovement?.(boss.mesh.position, player.position, speed * delta, boss.footprintRadius ?? 1.8); if (!(boss.tailSpinLife > 0)) boss.mesh.rotation.y = Math.atan2(dir.x, dir.z); }
  }

  buildTrilobiteMesh(scale = 2.6) {
    const group = new THREE.Group();

    // Pale leathery cephalopod texture with subtle translucency (Prometheus 2012)
    const mantleMat = new THREE.MeshStandardMaterial({
      color: 0xe5e2da,
      roughness: 0.55,
      metalness: 0.05
    });
    const foldMat = new THREE.MeshStandardMaterial({
      color: 0xcdc9bd,
      roughness: 0.65,
      metalness: 0.08
    });
    const visceralMat = new THREE.MeshStandardMaterial({
      color: 0x9f1239,
      roughness: 0.35,
      metalness: 0.2
    });
    const suckerMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.25,
      metalness: 0.1
    });
    const beakMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.2,
      metalness: 0.85
    });

    // 1. Central Mantle Dome (flattened bulbous cephalopod body)
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(1.5 * scale, 16, 14), mantleMat);
    mantle.scale.set(1.4, 0.75, 1.6);
    mantle.position.y = 1.6 * scale;
    group.add(mantle);

    // Ribbed dorsal folds across the mantle
    for (let r = 0; r < 5; r++) {
      const fold = new THREE.Mesh(new THREE.TorusGeometry((1.2 - r * 0.15) * scale, 0.12 * scale, 6, 16), foldMat);
      fold.rotation.x = Math.PI / 2;
      fold.position.set(0, (1.8 + r * 0.12) * scale, (-0.6 + r * 0.35) * scale);
      fold.scale.set(1.3, 0.6, 1.0);
      group.add(fold);
    }

    // 2. Underside Oral Beak & Sphincter Cavity
    const sphincter = new THREE.Mesh(new THREE.TorusGeometry(0.55 * scale, 0.18 * scale, 8, 16), visceralMat);
    sphincter.rotation.x = Math.PI / 2;
    sphincter.position.set(0, 0.9 * scale, 0.2 * scale);
    group.add(sphincter);

    // Quad-Keratin Beak Teeth (Radial biting mandibles inside mouth)
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.08 * scale, 0.38 * scale, 4), beakMat);
      tooth.position.set(Math.cos(ang) * 0.35 * scale, 0.9 * scale, 0.2 * scale + Math.sin(ang) * 0.35 * scale);
      tooth.rotation.z = -Math.cos(ang) * 0.7;
      tooth.rotation.x = Math.sin(ang) * 0.7;
      group.add(tooth);
    }

    // 3. 7 Articulated Muscular Cephalopod Tentacles (Prometheus 2012 1:1 Canon)
    const tentacles = [];
    const tentacleAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4]; // 7 distinct radial tentacle roots

    tentacleAngles.forEach((ang, tIdx) => {
      const tentRoot = new THREE.Group();
      const rootX = Math.cos(ang) * 1.3 * scale;
      const rootZ = Math.sin(ang) * 1.4 * scale;
      tentRoot.position.set(rootX, 1.2 * scale, rootZ);

      const segments = [];
      let parentGroup = tentRoot;
      const numSegments = 5;

      for (let s = 0; s < numSegments; s++) {
        const segGroup = new THREE.Group();
        const segRadius = (0.24 - s * 0.035) * scale;
        const segLength = (1.5 - s * 0.12) * scale;

        const segMesh = new THREE.Mesh(new THREE.CylinderGeometry(segRadius * 0.8, segRadius, segLength, 8), mantleMat);
        segMesh.position.y = -segLength / 2;
        segGroup.add(segMesh);

        // Suction cup rings along the underside
        for (let u = 0; u < 2; u++) {
          const sucker = new THREE.Mesh(new THREE.TorusGeometry(segRadius * 0.35, segRadius * 0.1, 4, 8), suckerMat);
          sucker.position.set(0, -segLength * (0.3 + u * 0.4), segRadius * 0.75);
          sucker.rotation.x = Math.PI / 2;
          segGroup.add(sucker);
        }

        if (s === 0) {
          segGroup.rotation.y = ang;
          segGroup.rotation.z = 0.55;
        } else {
          segGroup.position.y = -segLength;
          segGroup.rotation.z = -0.15;
        }

        parentGroup.add(segGroup);
        parentGroup = segGroup;
        segments.push(segGroup);
      }

      group.add(tentRoot);
      tentacles.push({ root: tentRoot, segments });
    });

    group.userData.tentacles = tentacles;
    return group;
  }

  /* === CHANTIER 3 (v51.0): Mala'kak Awakened Engineer Titan Boss Mesh (Prometheus 2012 / Fire & Stone) === */

  buildEngineerTitanMesh(scale = 2.7) {
    const group = new THREE.Group();

    // Biomechanical pressure suit materials (dark ribbed obsidian alloy)
    const suitMat = new THREE.MeshStandardMaterial({
      color: 0x1f242c,
      metalness: 0.88,
      roughness: 0.25
    });

    // Pale alabaster marble flesh material (Prometheus Mala'kak phenotype)
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xdde0e6,
      metalness: 0.1,
      roughness: 0.45
    });

    // Flexible corrugated breathing hose material
    const pipeMat = new THREE.MeshStandardMaterial({
      color: 0x11141a,
      metalness: 0.95,
      roughness: 0.15
    });

    // Gravitational resonance staff alloy
    const staffMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.92,
      roughness: 0.2
    });

    // Glowing Gravimetric Core Orb
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.4,
      metalness: 0.2,
      roughness: 0.1,
      transparent: true,
      opacity: 0.95
    });

    // 1. Muscular Torso & Ribbed Abdominal Armor
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.7 * scale, 0.5 * scale, 1.8 * scale, 10), suitMat);
    torso.position.y = 2.4 * scale;
    group.add(torso);

    // Ribbed chest plates
    for (let r = 0; r < 5; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.55 * scale - r * 0.03 * scale, 0.04 * scale, 6, 12, Math.PI), pipeMat);
      rib.position.set(0, 2.7 * scale - r * 0.18 * scale, 0.25 * scale);
      rib.rotation.x = Math.PI / 2;
      group.add(rib);
    }

    // 2. Head with Classical Sculpted Face & Bald Cranium
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38 * scale, 14, 14), skinMat);
    head.position.set(0, 3.55 * scale, 0.08 * scale);
    head.scale.set(0.9, 1.15, 0.95);
    group.add(head);

    // Dark void eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x05070a });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06 * scale, 6, 6), eyeMat);
    eyeL.position.set(-0.12 * scale, 3.65 * scale, 0.38 * scale);
    group.add(eyeL);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.06 * scale, 6, 6), eyeMat);
    eyeR.position.set(0.12 * scale, 3.65 * scale, 0.38 * scale);
    group.add(eyeR);

    // 3. Iconic Biomechanical Elephantine Breathing Trunk / Helmet Hose
    const trunkSegments = 7;
    for (let i = 0; i < trunkSegments; i++) {
      const tProgress = i / trunkSegments;
      const tGeo = new THREE.CylinderGeometry((0.1 - tProgress * 0.03) * scale, (0.09 - tProgress * 0.03) * scale, 0.18 * scale, 8);
      const tMesh = new THREE.Mesh(tGeo, pipeMat);
      const angle = Math.PI * 0.45 * tProgress;
      tMesh.position.set(0, 3.4 * scale - i * 0.14 * scale, 0.35 * scale + Math.sin(angle) * 0.22 * scale);
      tMesh.rotation.x = 0.35 - tProgress * 0.7;
      group.add(tMesh);
    }

    // 4. Massive Shoulders and Pauldrons
    const pauldronGeo = new THREE.SphereGeometry(0.42 * scale, 8, 8);
    const pauldronL = new THREE.Mesh(pauldronGeo, suitMat);
    pauldronL.position.set(-0.85 * scale, 3.0 * scale, 0);
    group.add(pauldronL);
    const pauldronR = new THREE.Mesh(pauldronGeo, suitMat);
    pauldronR.position.set(0.85 * scale, 3.0 * scale, 0);
    group.add(pauldronR);

    // 5. Massive Armored Legs
    const legGeo = new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 1.6 * scale, 8);
    const legL = new THREE.Mesh(legGeo, suitMat);
    legL.position.set(-0.35 * scale, 0.8 * scale, 0);
    group.add(legL);
    const legR = new THREE.Mesh(legGeo, suitMat);
    legR.position.set(0.35 * scale, 0.8 * scale, 0);
    group.add(legR);

    // 6. Right Arm Holding Gravitational Resonance Staff
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.15 * scale, 1.4 * scale, 8), suitMat);
    armR.position.set(0.85 * scale, 2.2 * scale, 0.3 * scale);
    armR.rotation.x = -0.4;
    group.add(armR);

    // The Gravitational Resonance Staff (3.6m tall)
    const staffGroup = new THREE.Group();
    staffGroup.position.set(0.95 * scale, 1.9 * scale, 0.85 * scale);

    const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.05 * scale, 3.8 * scale, 8), staffMat);
    staffGroup.add(staffShaft);

    // Staff top concentric gravimetric rings
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.25 * scale, 0.03 * scale, 6, 16), staffMat);
    ring1.position.y = 1.7 * scale;
    ring1.rotation.x = Math.PI / 2;
    staffGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.18 * scale, 0.025 * scale, 6, 16), staffMat);
    ring2.position.y = 1.7 * scale;
    ring2.rotation.y = Math.PI / 2;
    staffGroup.add(ring2);

    // Central Pulsating Gravimetric Singularity Orb
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 12, 12), coreMat);
    orb.position.y = 1.7 * scale;
    staffGroup.add(orb);

    group.add(staffGroup);
    group.userData.staffGroup = staffGroup;
    group.userData.staffOrb = orb;

    // 7. Biomechanical Phase Shield (Translucent cyan dodecahedron)
    const shieldGeo = new THREE.DodecahedronGeometry(2.4 * scale, 1);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });
    const phaseShield = new THREE.Mesh(shieldGeo, shieldMat);
    phaseShield.position.y = 2.2 * scale;
    phaseShield.visible = false;
    group.add(phaseShield);
    group.userData.phaseShield = phaseShield;

    return group;
  }

  /* === CHANTIER 7 (v55.0): Bad Blood Berserker Super Predator Boss Mesh (Predators 2010 Mr. Black Canon) === */

  buildBerserkerPredatorMesh(scale = 2.6) {
    const group = new THREE.Group();

    // Reptilian scaly skin material
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0x333b26, // Dark olive-moss mottled reptilian flesh
      roughness: 0.65,
      metalness: 0.25
    });

    // Dark gunmetal armor material
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x1f2421,
      roughness: 0.35,
      metalness: 0.85
    });

    // Bone jawbone material
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xe2ded2, // Carved bleached Xenomorph mandible
      roughness: 0.45,
      metalness: 0.15
    });

    // 1. Sculpted Muscular Torso & Spiked Cuirass
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.76 * scale, 0.58 * scale, 1.8 * scale, 10), armorMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.4 * scale;
    torso.castShadow = true;
    group.add(torso);

    // 2. Distinctive Mr. Black Bio-Mask
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46 * scale, 10, 8), armorMat);
    head.scale.set(0.94, 1.12, 1.04);
    head.position.set(0, 3.6 * scale, 0.2 * scale);
    group.add(head);

    // Flayed Xenomorph Lower Jawbone attached to chin
    const jawbone = new THREE.Mesh(new THREE.TorusGeometry(0.48 * scale, 0.1 * scale, 6, 12, Math.PI), boneMat);
    jawbone.rotation.x = Math.PI / 2;
    jawbone.position.set(0, 3.25 * scale, 0.45 * scale);
    group.add(jawbone);

    // Red Tri-Laser Eye Visor
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff0033, emissive: 0xef4444, emissiveIntensity: 1.2, roughness: 0.2 });
    const eyeLens = new THREE.Mesh(new THREE.CapsuleGeometry(0.06 * scale, 0.42 * scale, 4, 8), eyeMat);
    eyeLens.rotation.z = Math.PI / 2;
    eyeLens.position.set(0, 3.65 * scale, 0.64 * scale);
    group.add(eyeLens);

    // 3. Thick Crimson & Charcoal Dreadlocks
    const dreadMat = new THREE.MeshStandardMaterial({ color: 0x1a0505, roughness: 0.8 });
    for (let d = 0; d < 14; d++) {
      const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.04 * scale, 1.6 * scale, 6), dreadMat);
      const angle = (d / 14) * Math.PI - Math.PI / 2;
      dread.position.set(Math.cos(angle) * 0.45 * scale, 3.4 * scale, -0.45 * scale);
      dread.rotation.set(-0.6, 0, Math.sin(angle) * 0.4);
      group.add(dread);
    }

    // 4. Shoulder Rotary Gatling Plasma Caster
    const gunGroup = new THREE.Group();
    gunGroup.position.set(-0.75 * scale, 3.5 * scale, -0.2 * scale);
    const gunBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.2 * scale, 0.6 * scale, 8), armorMat);
    gunBase.rotation.x = Math.PI / 2;
    gunGroup.add(gunBase);
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9 });
    for (let b = 0; b < 3; b++) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.04 * scale, 0.8 * scale, 6), barrelMat);
      barrel.rotation.x = Math.PI / 2;
      const bAngle = (b / 3) * Math.PI * 2;
      barrel.position.set(Math.cos(bAngle) * 0.08 * scale, Math.sin(bAngle) * 0.08 * scale, 0.4 * scale);
      gunGroup.add(barrel);
    }
    group.add(gunGroup);

    // 5. Right Arm with Colossal Extended Wristblade
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * scale, 1.02 * scale, 6, 8), skinMat);
    armR.position.set(0.95 * scale, 2.5 * scale, 0.2 * scale);
    group.add(armR);

    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.1 });
    const wristblade = new THREE.Mesh(new THREE.ConeGeometry(0.08 * scale, 2.65 * scale, 4), bladeMat);
    wristblade.rotation.x = Math.PI / 2;
    wristblade.position.set(1.05 * scale, 1.8 * scale, 1.5 * scale);
    group.add(wristblade);

    // Left Arm
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * scale, 1.02 * scale, 6, 8), skinMat);
    armL.position.set(-0.95 * scale, 2.5 * scale, 0.2 * scale);
    group.add(armL);

    // 6. Heavy Legs & Greaves
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 1.8 * scale, 8), armorMat);
    legL.position.set(-0.45 * scale, 0.9 * scale, 0);
    group.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 1.8 * scale, 8), armorMat);
    legR.position.set(0.45 * scale, 0.9 * scale, 0);
    group.add(legR);

    return group;
  }

  /* === PREY (2022): 3.1m Feral Predator Primordial Archaic Hunter Boss Mesh === */

  buildFeralPredatorMesh(scale = 2.9) {
    const group = new THREE.Group();

    // Pale leathery reptilian flesh
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0x4a4738,
      roughness: 0.72,
      metalness: 0.2
    });

    // Primitive carved bone skull mask
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xd6d3d1,
      roughness: 0.45,
      metalness: 0.15
    });

    // Dark obsidian volcanic glass
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.08,
      metalness: 0.95
    });

    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x271c14,
      roughness: 0.85
    });

    // 1. Sculpted Athletic Torso & Dorsal Spine Ridges
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.74 * scale, 0.54 * scale, 1.8 * scale, 10), skinMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.2 * scale;
    torso.castShadow = true;
    group.add(torso);

    for (let s = 0; s < 5; s++) {
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.08 * scale, 0.35 * scale, 5), boneMat);
      spine.rotation.x = -Math.PI / 3;
      spine.position.set(0, (1.6 + s * 0.3) * scale, -0.52 * scale);
      group.add(spine);
    }

    // 2. Feral Head, Exposed Animalistic Lower Mandibles & Curved Carved Bone Skull Mask
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.44 * scale, 10, 8), skinMat);
    head.scale.set(0.92, 1.08, 1.05);
    head.position.set(0, 3.4 * scale, 0.15 * scale);
    group.add(head);

    const boneMask = new THREE.Mesh(new THREE.SphereGeometry(0.46 * scale, 10, 8, -Math.PI * 0.45, Math.PI * 0.9, 0.25, Math.PI * 0.55), boneMat);
    boneMask.position.set(0, 3.55 * scale, 0.24 * scale);
    group.add(boneMask);

    [-0.28, 0.28].forEach(mx => {
      const mand = new THREE.Mesh(new THREE.ConeGeometry(0.08 * scale, 0.46 * scale, 5), boneMat);
      mand.rotation.x = Math.PI / 4;
      mand.rotation.z = mx > 0 ? -0.4 : 0.4;
      mand.position.set(mx * scale, 3.1 * scale, 0.48 * scale);
      group.add(mand);
    });

    const laserAperture = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.04 * scale, 0.15 * scale, 6), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    laserAperture.rotation.x = Math.PI / 2;
    laserAperture.position.set(-0.35 * scale, 3.65 * scale, 0.62 * scale);
    group.add(laserAperture);

    // 3. Right Arm: Telescopic Obsidian Spear / Cut Blade
    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * scale, 1.12 * scale, 6, 8), skinMat);
    rightArm.position.set(0.95 * scale, 2.1 * scale, 0);
    group.add(rightArm);

    const spearShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 2.6 * scale, 8), leatherMat);
    spearShaft.position.set(1.05 * scale, 2.0 * scale, 0.3 * scale);
    spearShaft.rotation.x = Math.PI / 3;
    group.add(spearShaft);

    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, 0.8 * scale, 4), obsidianMat);
    spearTip.position.set(1.05 * scale, 2.9 * scale, 0.9 * scale);
    spearTip.rotation.x = Math.PI / 3;
    group.add(spearTip);

    // 4. Left Arm: Curved Expanding Bone Fan Shield on Forearm
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * scale, 1.12 * scale, 6, 8), skinMat);
    leftArm.position.set(-0.95 * scale, 2.1 * scale, 0);
    group.add(leftArm);

    const shieldPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * scale, 0.42 * scale, 1.18 * scale, 8, 1, false, -Math.PI * 0.4, Math.PI * 0.8), boneMat);
    shieldPlate.rotation.y = -Math.PI / 2;
    shieldPlate.position.set(-1.12 * scale, 1.8 * scale, 0.25 * scale);
    group.add(shieldPlate);

    // 5. Powerful Digigrade Legs & Archaic Loincloth
    [-0.45, 0.45].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.23 * scale, 1.34 * scale, 6, 8), skinMat);
      leg.position.set(lx * scale, 0.9 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    const loincloth = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * scale, 0.64 * scale, 0.82 * scale, 10), leatherMat);
    loincloth.scale.set(1.0, 1.0, 0.68);
    loincloth.position.set(0, 1.4 * scale, 0);
    group.add(loincloth);

    group.castShadow = true;
    return group;
  }

  /* === PREDATOR: KILLER OF KILLERS (2025): 3.2m Apex Gladiator Grandmaster Predator Boss Mesh === */

  buildApexGladiatorMesh(scale = 3.2) {
    const group = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({
      color: 0x2e2d29,
      roughness: 0.65,
      metalness: 0.25
    });

    const armorMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, // Regal Gold Ancient Armor
      roughness: 0.28,
      metalness: 0.88
    });

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.92
    });

    const plasmaGlowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.1,
      roughness: 0.2
    });

    // 1. Sculpted Colosseum Armor Torso & Royal Pauldrons
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.84 * scale, 0.64 * scale, 1.8 * scale, 10), armorMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.4 * scale;
    torso.castShadow = true;
    group.add(torso);

    [-0.95, 0.95].forEach(px => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 10, 8), armorMat);
      pauldron.scale.set(1.18, 0.78, 1.12);
      pauldron.position.set(px * scale, 3.1 * scale, 0);
      group.add(pauldron);
    });

    // 2. Draped Ceremonial Battle Cape (Imperial Purple)
    const capeMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.85, side: THREE.DoubleSide });
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.68 * scale, 0.94 * scale, 1.68 * scale, 10, 1, true, Math.PI * 0.65, Math.PI * 0.7), capeMat);
    cape.position.set(0, 1.75 * scale, -0.14 * scale);
    group.add(cape);

    // 3. Ancient Bio-Mask with Horned Crest & Tri-Laser Optics
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.47 * scale, 10, 8), obsidianMat);
    head.scale.set(0.94, 1.06, 1.08);
    head.position.set(0, 3.45 * scale, 0.2 * scale);
    group.add(head);

    [-0.35, 0.35].forEach(hx => {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.12 * scale, 0.8 * scale, 6), armorMat);
      horn.position.set(hx * scale, 4.0 * scale, -0.1 * scale);
      horn.rotation.z = hx < 0 ? -0.5 : 0.5;
      group.add(horn);
    });

    // Tri-Laser Optics
    const triLaserLight = new THREE.PointLight(0xef4444, 2.0, 8.0);
    triLaserLight.position.set(0, 3.45 * scale, 0.7 * scale);
    group.add(triLaserLight);

    // Dreadlocks (Heavy Golden Ring Clamps)
    for (let d = -4; d <= 4; d++) {
      const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.04 * scale, 1.5 * scale, 6), skinMat);
      dread.position.set((d * 0.14) * scale, 3.0 * scale, -0.45 * scale);
      dread.rotation.x = -0.3;
      group.add(dread);
    }

    // 4. Dual Forearm Plasma Glaives (Left & Right)
    [-0.95, 0.95].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.21 * scale, 1.02 * scale, 6, 8), skinMat);
      arm.position.set(ax * scale, 2.3 * scale, 0);
      group.add(arm);

      // Tapered Double-Edged Plasma Glaive
      const glaive = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 1.88 * scale, 4), obsidianMat);
      glaive.rotation.x = Math.PI / 2 - 0.32;
      glaive.position.set(ax * scale, 2.15 * scale, 0.72 * scale);
      group.add(glaive);

      const edgeGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.04 * scale, 1.65 * scale, 6), plasmaGlowMat);
      edgeGlow.rotation.x = Math.PI / 2 - 0.32;
      edgeGlow.position.set(ax * scale, 2.15 * scale, 0.78 * scale);
      group.add(edgeGlow);
    });

    // 5. Heavy Armored Legs & Greaves
    [-0.45, 0.45].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.26 * scale, 1.38 * scale, 6, 8), armorMat);
      leg.position.set(lx * scale, 0.95 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === PREDATOR: KILLER OF KILLERS (2025): Grendel King Warlord Boss Mesh === */

  buildGrendelKingMesh(scale = 3.2) {
    const group = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.68, metalness: 0.2 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.34, metalness: 0.88 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.32, metalness: 0.85 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.48, metalness: 0.12 });
    const cloakMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.84, metalness: 0.08 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.0, roughness: 0.2 });

    // 1. Armored Warlord Torso & Heavy Spiked Pauldrons
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.86 * scale, 0.66 * scale, 1.9 * scale, 10), ironMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.4 * scale;
    torso.castShadow = true;
    group.add(torso);

    const chestPlate = new THREE.Mesh(new THREE.SphereGeometry(0.7 * scale, 10, 8), bronzeMat);
    chestPlate.scale.set(1.12, 0.85, 0.66);
    chestPlate.position.set(0, 2.6 * scale, 0.24 * scale);
    group.add(chestPlate);

    [-1.0, 1.0].forEach(px => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.45 * scale, 10, 8), bronzeMat);
      pauldron.scale.set(1.16, 0.8, 1.12);
      pauldron.position.set(px * scale, 3.15 * scale, 0);
      group.add(pauldron);
      const trophy = new THREE.Mesh(new THREE.ConeGeometry(0.14 * scale, 0.58 * scale, 6), boneMat);
      trophy.position.set(px * 1.12 * scale, 3.64 * scale, 0.05 * scale);
      trophy.rotation.z = px < 0 ? 0.3 : -0.3;
      group.add(trophy);
    });

    // 2. Draped Crimson War-Cape
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.72 * scale, 0.96 * scale, 1.95 * scale, 10, 1, true, Math.PI * 0.65, Math.PI * 0.7), cloakMat);
    cape.position.set(0, 1.92 * scale, -0.14 * scale);
    group.add(cape);

    // 3. Horned Iron Warlord Crown & Bio-Mask
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.47 * scale, 10, 8), ironMat);
    head.scale.set(0.94, 1.06, 1.06);
    head.position.set(0, 3.56 * scale, 0.18 * scale);
    group.add(head);

    const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.06 * scale, 0.44 * scale, 4, 8), visorMat);
    visor.rotation.z = Math.PI / 2;
    visor.position.set(0, 3.62 * scale, 0.62 * scale);
    group.add(visor);

    [-0.36, 0, 0.36].forEach((cx, idx) => {
      const crownHorn = new THREE.Mesh(new THREE.ConeGeometry((idx === 1 ? 0.12 : 0.09) * scale, (idx === 1 ? 0.8 : 0.64) * scale, 6), boneMat);
      crownHorn.position.set(cx * scale, 4.22 * scale, 0.12 * scale);
      crownHorn.rotation.z = cx < 0 ? 0.38 : cx > 0 ? -0.38 : 0;
      group.add(crownHorn);
    });

    // 4. Twin War-Gauntlets & Heavy Cleaver Forearms
    [-0.98, 0.98].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.22 * scale, 1.08 * scale, 6, 8), skinMat);
      arm.position.set(ax * scale, 2.25 * scale, 0.05 * scale);
      group.add(arm);

      const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.24 * scale, 0.66 * scale, 8), bronzeMat);
      gauntlet.position.set(ax * scale, 1.62 * scale, 0.16 * scale);
      group.add(gauntlet);

      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, 1.52 * scale, 4), ironMat);
      blade.rotation.x = Math.PI / 2 - 0.25;
      blade.position.set(ax * 1.1 * scale, 1.78 * scale, 0.68 * scale);
      group.add(blade);
    });

    // 5. Armored Greaves & Heavy Legs
    [-0.46, 0.46].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.26 * scale, 1.42 * scale, 6, 8), ironMat);
      leg.position.set(lx * scale, 0.96 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === PREDATOR: BADLANDS (2025): Kalisk Apex Predator of Genna Boss Mesh === */

  buildKaliskApexMesh(scale = 2.8) {
    const group = new THREE.Group();
    const carapaceMat = new THREE.MeshStandardMaterial({ color: 0x3b182a, roughness: 0.38, metalness: 0.45 });
    const fleshMat = new THREE.MeshStandardMaterial({ color: 0x58233a, roughness: 0.62, metalness: 0.15 });
    const crestMat = new THREE.MeshStandardMaterial({ color: 0x1e0e19, roughness: 0.28, metalness: 0.68 });
    const fangMat = new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.32, metalness: 0.1 });
    const bioGlowMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.1, roughness: 0.2 });

    // 1. Hunched Armored Apex Body & Dorsal Ridge
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.92 * scale, 12, 10), carapaceMat);
    torso.scale.set(0.92, 0.88, 1.16);
    torso.position.set(0, 2.05 * scale, 0);
    torso.castShadow = true;
    group.add(torso);

    for (let s = 0; s < 4; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.72 * scale, 6), crestMat);
      spike.position.set(0, (2.95 - s * 0.14) * scale, (0.45 - s * 0.42) * scale);
      spike.rotation.x = -0.35;
      group.add(spike);
    }

    // 2. Armored Crest Head & Bioluminescent Eye-Nodes + Sweeping Mandibles
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.58 * scale, 10, 8), crestMat);
    head.scale.set(0.96, 0.86, 1.14);
    head.position.set(0, 2.62 * scale, 1.05 * scale);
    group.add(head);

    const crestPlate = new THREE.Mesh(new THREE.ConeGeometry(0.68 * scale, 0.92 * scale, 6), carapaceMat);
    crestPlate.rotation.x = -Math.PI / 2 - 0.22;
    crestPlate.position.set(0, 3.06 * scale, 0.78 * scale);
    group.add(crestPlate);

    [-0.36, -0.14, 0.14, 0.36].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 6, 6), bioGlowMat);
      eye.position.set(ex * scale, 2.74 * scale, 1.66 * scale);
      group.add(eye);
    });

    [-0.48, 0.48].forEach(mx => {
      const mandible = new THREE.Mesh(new THREE.ConeGeometry(0.14 * scale, 0.78 * scale, 6), fangMat);
      mandible.position.set(mx * scale, 2.28 * scale, 1.62 * scale);
      mandible.rotation.set(Math.PI / 2.6, 0, mx > 0 ? -0.45 : 0.45);
      group.add(mandible);
    });

    // 3. Multi-Limbed Stalker Arms (Upper Claws & Lower Grasping Limbs)
    [-0.95, 0.95].forEach(ax => {
      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * scale, 1.15 * scale, 6, 8), fleshMat);
      upperArm.position.set(ax * scale, 1.95 * scale, 0.45 * scale);
      upperArm.rotation.x = 0.25;
      group.add(upperArm);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.14 * scale, 0.8 * scale, 5), fangMat);
      claw.position.set(ax * scale, 1.15 * scale, 0.82 * scale);
      claw.rotation.x = Math.PI / 3;
      group.add(claw);

      const lowerArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.15 * scale, 0.76 * scale, 5, 8), carapaceMat);
      lowerArm.position.set(ax * 0.85 * scale, 1.52 * scale, -0.05 * scale);
      group.add(lowerArm);
    });

    // 4. Muscular Hind Legs & Bioluminescent Tail Spine
    [-0.55, 0.55].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.26 * scale, 1.18 * scale, 6, 8), fleshMat);
      leg.position.set(lx * scale, 0.82 * scale, -0.35 * scale);
      leg.castShadow = true;
      group.add(leg);
    });

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.08 * scale, 1.65 * scale, 8), carapaceMat);
    tail.position.set(0, 1.45 * scale, -1.25 * scale);
    tail.rotation.x = Math.PI / 2.6;
    group.add(tail);

    group.castShadow = true;
    return group;
  }

  /* === ALIEN VS. PREDATOR (CAPCOM ARCADE 1994): Mad Predator Berserk Boss Mesh === */

  buildMadPredatorMesh(scale = 3.0) {
    const group = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x4b2824, roughness: 0.62, metalness: 0.2 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x26171a, roughness: 0.35, metalness: 0.85 });
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.2, roughness: 0.2 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.94 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.48, metalness: 0.12 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.8 * scale, 0.62 * scale, 1.85 * scale, 10), armorMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.35 * scale;
    torso.castShadow = true;
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45 * scale, 10, 8), skinMat);
    head.scale.set(0.94, 1.06, 1.04);
    head.position.set(0, 3.5 * scale, 0.18 * scale);
    group.add(head);

    // Cracked half bio-mask & glowing berserk optic
    const halfMask = new THREE.Mesh(new THREE.CylinderGeometry(0.47 * scale, 0.43 * scale, 0.68 * scale, 8, 1, false, -Math.PI * 0.5, Math.PI * 0.52), armorMat);
    halfMask.position.set(0, 3.52 * scale, 0.18 * scale);
    group.add(halfMask);

    const optic = new THREE.Mesh(new THREE.SphereGeometry(0.09 * scale, 8, 8), crimsonMat);
    optic.position.set(0.2 * scale, 3.6 * scale, 0.62 * scale);
    group.add(optic);

    [-0.96, 0.96].forEach(ax => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.36 * scale, 8, 8), boneMat);
      pauldron.position.set(ax * scale, 3.12 * scale, 0.04 * scale);
      group.add(pauldron);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.21 * scale, 1.06 * scale, 6, 8), skinMat);
      arm.position.set(ax * scale, 2.2 * scale, 0.08 * scale);
      group.add(arm);

      const glaive = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 1.62 * scale, 4), bladeMat);
      glaive.rotation.x = Math.PI / 2 - 0.3;
      glaive.position.set(ax * 1.12 * scale, 1.78 * scale, 0.68 * scale);
      group.add(glaive);
    });

    [-0.45, 0.45].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.24 * scale, 1.4 * scale, 6, 8), armorMat);
      leg.position.set(lx * scale, 0.94 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === AVP: DEADLIEST OF THE SPECIES (DARK HORSE): Hybrid King Monarch Boss Mesh === */

  buildHybridKingMesh(scale = 3.2) {
    const group = new THREE.Group();
    const chitinMat = new THREE.MeshStandardMaterial({ color: 0x1a1d1a, roughness: 0.28, metalness: 0.65 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.42, metalness: 0.18 });
    const acidMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x65a30d, emissiveIntensity: 1.0, roughness: 0.25 });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x3b2c40, roughness: 0.36, metalness: 0.78 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.86 * scale, 0.64 * scale, 1.95 * scale, 10), chitinMat);
    torso.scale.set(1.0, 1.0, 0.76);
    torso.position.y = 2.4 * scale;
    torso.castShadow = true;
    group.add(torso);

    const chestCrest = new THREE.Mesh(new THREE.SphereGeometry(0.66 * scale, 10, 8), plateMat);
    chestCrest.scale.set(1.06, 0.88, 0.68);
    chestCrest.position.set(0, 2.55 * scale, 0.26 * scale);
    group.add(chestCrest);

    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.44 * scale, 0.95 * scale, 6, 10), chitinMat);
    head.rotation.x = Math.PI / 2 - 0.15;
    head.position.set(0, 3.65 * scale, 0.38 * scale);
    group.add(head);

    // Sovereign Crown Ridges & Acid Glowing Mandible Nodes
    [-0.38, 0, 0.38].forEach((hx, i) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, (i === 1 ? 0.96 : 0.74) * scale, 6), boneMat);
      horn.position.set(hx * scale, 4.32 * scale, -0.1 * scale);
      horn.rotation.set(-0.4, 0, hx < 0 ? 0.35 : hx > 0 ? -0.35 : 0);
      group.add(horn);
    });
    [-0.34, 0.34].forEach(ex => {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 6, 6), acidMat);
      node.position.set(ex * scale, 3.7 * scale, 1.08 * scale);
      group.add(node);
    });

    [-1.02, 1.02].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.22 * scale, 1.12 * scale, 6, 8), plateMat);
      arm.position.set(ax * scale, 2.25 * scale, 0.14 * scale);
      group.add(arm);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, 0.94 * scale, 5), boneMat);
      claw.position.set(ax * 1.1 * scale, 1.55 * scale, 0.65 * scale);
      claw.rotation.x = Math.PI / 2.6;
      group.add(claw);
    });

    [-0.48, 0.48].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.26 * scale, 1.42 * scale, 6, 8), chitinMat);
      leg.position.set(lx * scale, 0.96 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.08 * scale, 1.9 * scale, 8), chitinMat);
    tail.position.set(0, 1.55 * scale, -1.25 * scale);
    tail.rotation.x = Math.PI / 2.4;
    group.add(tail);

    group.castShadow = true;
    return group;
  }

  /* === PREDATOR: CONCRETE JUNGLE (2005): Stone Heart Cyber-Augmented Yautja Juggernaut Boss === */

  buildStoneHeartMesh(scale = 3.1) {
    const group = new THREE.Group();
    const cyberAlloyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.88 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x4b5349, roughness: 0.65, metalness: 0.12 });
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x22d3ee, emissiveIntensity: 1.2, roughness: 0.2 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf87171, emissiveIntensity: 0.9, metalness: 0.8, roughness: 0.2 });

    // Sculpted cyber-juggernaut torso & armored collar
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.92 * scale, 0.72 * scale, 1.92 * scale, 10), cyberAlloyMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.42 * scale;
    torso.castShadow = true;
    group.add(torso);

    const chestPlate = new THREE.Mesh(new THREE.SphereGeometry(0.76 * scale, 10, 8), cyberAlloyMat);
    chestPlate.scale.set(1.15, 0.88, 0.78);
    chestPlate.position.set(0, 2.74 * scale, 0.18 * scale);
    group.add(chestPlate);

    // Borgia Industries cyber-reactor chest implant
    const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.28 * scale, 0.24 * scale, 12), coreMat);
    chestCore.position.set(0, 2.62 * scale, 0.68 * scale);
    chestCore.rotation.x = Math.PI / 2;
    group.add(chestCore);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48 * scale, 10, 8), skinMat);
    head.scale.set(0.94, 1.04, 1.08);
    head.position.set(0, 3.64 * scale, 0.12 * scale);
    group.add(head);

    const cyberVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.5 * scale, 0.46 * scale, 0.36 * scale, 10, 1, false, -Math.PI * 0.45, Math.PI * 0.9), cyberAlloyMat);
    cyberVisor.position.set(0, 3.68 * scale, 0.14 * scale);
    group.add(cyberVisor);

    const optic = new THREE.Mesh(new THREE.CapsuleGeometry(0.06 * scale, 0.46 * scale, 4, 8), coreMat);
    optic.rotation.z = Math.PI / 2;
    optic.position.set(0, 3.68 * scale, 0.62 * scale);
    group.add(optic);

    [-1.12, 1.12].forEach(ax => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 10, 8), cyberAlloyMat);
      pauldron.scale.set(1.15, 0.88, 1.1);
      pauldron.position.set(ax * scale, 3.2 * scale, 0.04 * scale);
      group.add(pauldron);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.24 * scale, 1.12 * scale, 6, 8), cyberAlloyMat);
      arm.position.set(ax * scale, 2.18 * scale, 0.14 * scale);
      arm.castShadow = true;
      group.add(arm);

      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 1.24 * scale, 4), bladeMat);
      blade.rotation.x = Math.PI / 2;
      blade.position.set(ax * 1.12 * scale, 1.58 * scale, 0.78 * scale);
      group.add(blade);
    });

    [-0.5, 0.5].forEach(lx => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.28 * scale, 0.72 * scale, 6, 8), cyberAlloyMat);
      thigh.position.set(lx * scale, 1.42 * scale, 0.04 * scale);
      thigh.castShadow = true;
      group.add(thigh);

      const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * scale, 0.3 * scale, 0.96 * scale, 8), cyberAlloyMat);
      greave.position.set(lx * scale, 0.48 * scale, 0);
      greave.castShadow = true;
      group.add(greave);
    });

    group.castShadow = true;
    return group;
  }

  /* === MARVEL CROSSOVER INVASION: Predator King Sovereign Vibranium-Armored Warlord Boss === */

  buildPredatorKingMesh(scale = 3.25) {
    const group = new THREE.Group();
    const royalArmorMat = new THREE.MeshStandardMaterial({ color: 0x2a1f3d, roughness: 0.25, metalness: 0.92 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9a226, roughness: 0.28, metalness: 0.9 });
    const vibMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.1, metalness: 0.85, roughness: 0.2 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.92 * scale, 0.68 * scale, 1.98 * scale, 10), royalArmorMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.46 * scale;
    torso.castShadow = true;
    group.add(torso);

    const breastplate = new THREE.Mesh(new THREE.SphereGeometry(0.72 * scale, 10, 8), goldMat);
    breastplate.scale.set(1.12, 0.86, 0.72);
    breastplate.position.set(0, 2.66 * scale, 0.24 * scale);
    group.add(breastplate);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.26 * scale, 0), vibMat);
    core.position.set(0, 2.66 * scale, 0.78 * scale);
    group.add(core);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.49 * scale, 10, 8), royalArmorMat);
    head.scale.set(0.94, 1.04, 1.1);
    head.position.set(0, 3.72 * scale, 0.12 * scale);
    group.add(head);

    // Royal Crown Fins & Dreadlock Mane
    [-0.34, 0, 0.34].forEach((cx, i) => {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, (i === 1 ? 0.88 : 0.64) * scale, 6), goldMat);
      fin.position.set(cx * scale, 4.38 * scale, 0.08 * scale);
      group.add(fin);
    });
    [-0.32, -0.14, 0.14, 0.32].forEach(dx => {
      const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.04 * scale, 1.05 * scale, 6), royalArmorMat);
      dread.position.set(dx * scale, 3.36 * scale, -0.34 * scale);
      dread.rotation.x = 0.28;
      group.add(dread);
    });

    [-1.14, 1.14].forEach(ax => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 10, 8), goldMat);
      pauldron.scale.set(1.18, 0.84, 1.08);
      pauldron.position.set(ax * scale, 3.26 * scale, 0.04 * scale);
      group.add(pauldron);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.23 * scale, 1.12 * scale, 6, 8), royalArmorMat);
      arm.position.set(ax * scale, 2.22 * scale, 0.14 * scale);
      arm.castShadow = true;
      group.add(arm);

      const sword = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 1.38 * scale, 4), vibMat);
      sword.rotation.x = Math.PI / 2;
      sword.position.set(ax * 1.14 * scale, 1.56 * scale, 0.84 * scale);
      group.add(sword);
    });

    [-0.5, 0.5].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.27 * scale, 1.42 * scale, 6, 8), royalArmorMat);
      leg.position.set(lx * scale, 0.97 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === MARVEL PREDATOR: THE LAST HUNT: Super Predator Nemesis Boss === */

  buildSuperLastHuntMesh(scale = 3.2) {
    const group = new THREE.Group();
    const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1c1722, roughness: 0.34, metalness: 0.82 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.5, metalness: 0.14 });
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.0, roughness: 0.25 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.88 * scale, 0.66 * scale, 1.96 * scale, 10), obsidianMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.44 * scale;
    torso.castShadow = true;
    group.add(torso);

    const bonePlate = new THREE.Mesh(new THREE.SphereGeometry(0.68 * scale, 10, 8), boneMat);
    bonePlate.scale.set(1.08, 0.85, 0.7);
    bonePlate.position.set(0, 2.6 * scale, 0.22 * scale);
    group.add(bonePlate);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48 * scale, 10, 8), obsidianMat);
    head.scale.set(0.92, 1.06, 1.12);
    head.position.set(0, 3.68 * scale, 0.12 * scale);
    group.add(head);

    const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.07 * scale, 0.52 * scale, 4, 8), crimsonMat);
    visor.rotation.z = Math.PI / 2;
    visor.position.set(0, 3.72 * scale, 0.58 * scale);
    group.add(visor);

    [-0.36, 0.36].forEach(hx => {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.1 * scale, 0.72 * scale, 6), boneMat);
      tusk.position.set(hx * scale, 4.24 * scale, 0.22 * scale);
      tusk.rotation.x = 0.45;
      group.add(tusk);
    });

    [-1.12, 1.12].forEach(ax => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.38 * scale, 10, 8), boneMat);
      pauldron.scale.set(1.15, 0.86, 1.05);
      pauldron.position.set(ax * scale, 3.22 * scale, 0.04 * scale);
      group.add(pauldron);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.22 * scale, 1.12 * scale, 6, 8), obsidianMat);
      arm.position.set(ax * scale, 2.2 * scale, 0.14 * scale);
      arm.castShadow = true;
      group.add(arm);

      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 1.28 * scale, 4), crimsonMat);
      blade.rotation.x = Math.PI / 2;
      blade.position.set(ax * 1.12 * scale, 1.54 * scale, 0.78 * scale);
      group.add(blade);
    });

    [-0.5, 0.5].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.26 * scale, 1.42 * scale, 6, 8), obsidianMat);
      leg.position.set(lx * scale, 0.96 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === AVP CAPCOM ARCADE (1994): Razor Claws Scythe-Limb Xenomorph Boss === */

  buildRazorClawsMesh(scale = 2.9) {
    const group = new THREE.Group();
    const carapaceMat = new THREE.MeshStandardMaterial({ color: 0x26143b, roughness: 0.26, metalness: 0.74 });
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.34, metalness: 0.62 });
    const razorMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 0.95, metalness: 0.85, roughness: 0.18 });

    // Sculpted arched Xenomorph ribcage torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.68 * scale, 1.02 * scale, 6, 10), carapaceMat);
    torso.scale.set(1.06, 1.0, 0.88);
    torso.position.set(0, 2.26 * scale, 0);
    torso.castShadow = true;
    group.add(torso);

    // Elongated domed Capcom Razor Claws cranium & dorsal crest
    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.38 * scale, 1.42 * scale, 6, 10), carapaceMat);
    head.rotation.x = Math.PI / 2 - 0.18;
    head.position.set(0, 3.32 * scale, 0.46 * scale);
    head.castShadow = true;
    group.add(head);

    const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.18 * scale, 1.65 * scale, 6), spineMat);
    ridge.rotation.x = -Math.PI / 2 + 0.15;
    ridge.position.set(0, 3.74 * scale, 0.16 * scale);
    group.add(ridge);

    // Twin dorsal exhaust tubes
    [-0.28, 0.28].forEach(dx => {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * scale, 0.14 * scale, 0.95 * scale, 8), spineMat);
      tube.position.set(dx * scale, 2.95 * scale, -0.58 * scale);
      tube.rotation.x = -0.52;
      group.add(tube);
    });

    [-1.02, 1.02].forEach(ax => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.36 * scale, 8, 8), spineMat);
      shoulder.position.set(ax * scale, 2.86 * scale, 0.16 * scale);
      group.add(shoulder);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * scale, 1.05 * scale, 6, 8), carapaceMat);
      forearm.position.set(ax * scale, 1.92 * scale, 0.34 * scale);
      forearm.rotation.x = -0.22;
      group.add(forearm);

      const scythe = new THREE.Mesh(new THREE.ConeGeometry(0.15 * scale, 1.72 * scale, 4), razorMat);
      scythe.rotation.x = Math.PI / 2 + 0.12;
      scythe.position.set(ax * 1.06 * scale, 1.32 * scale, 1.12 * scale);
      group.add(scythe);
    });

    [-0.46, 0.46].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.24 * scale, 1.32 * scale, 6, 8), carapaceMat);
      leg.position.set(lx * scale, 0.89 * scale, -0.06 * scale);
      leg.castShadow = true;
      group.add(leg);
    });

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.18 * scale, 1.95 * scale, 8), spineMat);
    tail.rotation.x = Math.PI / 2 - 0.32;
    tail.position.set(0, 1.32 * scale, -1.48 * scale);
    group.add(tail);

    group.castShadow = true;
    return group;
  }

  /* === AVP CAPCOM ARCADE (1994): Chrysalis Armored-Shell Juggernaut Boss === */

  buildChrysalisMesh(scale = 3.0) {
    const group = new THREE.Group();
    const shellMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1a, roughness: 0.3, metalness: 0.68 });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x78532a, roughness: 0.38, metalness: 0.54 });
    const emberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.9, roughness: 0.25 });

    // Heavily armored domed beetle-shell rolling carapace
    const carapace = new THREE.Mesh(new THREE.SphereGeometry(1.12 * scale, 12, 10), shellMat);
    carapace.scale.set(0.95, 1.02, 0.96);
    carapace.position.set(0, 2.38 * scale, -0.08 * scale);
    carapace.castShadow = true;
    group.add(carapace);

    const dorsalRidge = new THREE.Mesh(new THREE.CapsuleGeometry(0.46 * scale, 1.18 * scale, 6, 10), plateMat);
    dorsalRidge.rotation.x = Math.PI / 2;
    dorsalRidge.position.set(0, 3.38 * scale, -0.14 * scale);
    group.add(dorsalRidge);

    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.44 * scale, 1.15 * scale, 6, 10), shellMat);
    head.rotation.x = Math.PI / 2 - 0.1;
    head.position.set(0, 3.02 * scale, 0.76 * scale);
    group.add(head);

    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.32 * scale, 0.06 * scale, 6, 12, Math.PI), emberMat);
    seam.position.set(0, 3.08 * scale, 1.48 * scale);
    group.add(seam);

    [-1.18, 1.18].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.28 * scale, 1.15 * scale, 6, 8), plateMat);
      arm.position.set(ax * scale, 2.04 * scale, 0.22 * scale);
      arm.castShadow = true;
      group.add(arm);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.18 * scale, 0.96 * scale, 6), emberMat);
      claw.rotation.x = Math.PI / 2;
      claw.position.set(ax * 1.04 * scale, 1.24 * scale, 0.78 * scale);
      group.add(claw);
    });

    [-0.58, 0.58].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.34 * scale, 1.82 * scale, 8), shellMat);
      leg.position.set(lx * scale, 0.91 * scale, -0.06 * scale);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === CONCRETE JUNGLE (2005): Hunter Borgia Yautja-DNA Hybrid Boss === */

  buildHunterBorgiaMesh(scale = 3.1) {
    const group = new THREE.Group();
    const exoMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.88 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.36, metalness: 0.68 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.1, roughness: 0.2 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.88 * scale, 0.66 * scale, 2.0 * scale, 10), exoMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.46 * scale;
    torso.castShadow = true;
    group.add(torso);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42 * scale, 0), glowMat);
    core.position.set(0, 2.66 * scale, 0.68 * scale);
    group.add(core);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.47 * scale, 10, 8), trimMat);
    head.scale.set(0.92, 1.05, 1.08);
    head.position.set(0, 3.72 * scale, 0.1 * scale);
    group.add(head);

    const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.07 * scale, 0.48 * scale, 4, 8), glowMat);
    visor.rotation.z = Math.PI / 2;
    visor.position.set(0, 3.76 * scale, 0.58 * scale);
    group.add(visor);

    [-1.12, 1.12].forEach(ax => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.36 * scale, 8, 8), trimMat);
      pauldron.position.set(ax * scale, 3.18 * scale, 0.08 * scale);
      group.add(pauldron);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.23 * scale, 1.14 * scale, 6, 8), exoMat);
      arm.position.set(ax * scale, 2.18 * scale, 0.16 * scale);
      arm.castShadow = true;
      group.add(arm);

      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 1.32 * scale, 4), glowMat);
      blade.rotation.x = Math.PI / 2;
      blade.position.set(ax * 1.1 * scale, 1.5 * scale, 0.86 * scale);
      group.add(blade);
    });

    [-0.52, 0.52].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.26 * scale, 1.42 * scale, 6, 8), exoMat);
      leg.position.set(lx * scale, 0.96 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === AVP CAPCOM ARCADE (1994): Arachnoid Spider-Limbed Xenomorph Boss === */

  buildArachnoidMesh(scale = 2.8) {
    const group = new THREE.Group();
    const chitinMat = new THREE.MeshStandardMaterial({ color: 0x162a21, roughness: 0.24, metalness: 0.72 });
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.34, metalness: 0.56 });
    const venomMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x4ade80, emissiveIntensity: 0.9, roughness: 0.25 });

    // Sculpted chitinous thorax & abdomen (Capcom AvP 1994 Arachnoid Xenomorph)
    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.86 * scale, 12, 10), chitinMat);
    thorax.scale.set(0.95, 0.78, 1.25);
    thorax.position.set(0, 2.02 * scale, 0.08 * scale);
    thorax.castShadow = true;
    group.add(thorax);

    const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.68 * scale, 10, 8), spineMat);
    abdomen.scale.set(0.9, 0.72, 1.3);
    abdomen.position.set(0, 1.88 * scale, -0.98 * scale);
    abdomen.castShadow = true;
    group.add(abdomen);

    // Elongated domed cranium & translucent dorsal venom crest
    const dome = new THREE.Mesh(new THREE.CapsuleGeometry(0.38 * scale, 1.38 * scale, 6, 10), chitinMat);
    dome.rotation.x = Math.PI / 2 - 0.14;
    dome.position.set(0, 2.82 * scale, 0.72 * scale);
    dome.castShadow = true;
    group.add(dome);

    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.24 * scale, 1.45 * scale, 8), venomMat);
    crest.rotation.x = -Math.PI / 2 + 0.12;
    crest.position.set(0, 3.24 * scale, 0.42 * scale);
    group.add(crest);

    // Jointed arachnid-chitin limbs (upper femur + lower spiked tarsus)
    [-0.92, 0.92].forEach(sx => {
      [-0.56, 0.46].forEach(sz => {
        const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.18 * scale, 1.12 * scale, 8), spineMat);
        femur.position.set(sx * 0.85 * scale, 1.56 * scale, sz * scale);
        femur.rotation.z = sx > 0 ? 0.42 : -0.42;
        femur.castShadow = true;
        group.add(femur);

        const tarsus = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 1.32 * scale, 8), chitinMat);
        tarsus.rotation.x = Math.PI;
        tarsus.position.set(sx * 1.12 * scale, 0.66 * scale, sz * scale);
        tarsus.rotation.z = sx > 0 ? -0.14 : 0.14;
        tarsus.castShadow = true;
        group.add(tarsus);
      });
    });

    // Segmented venomous stinger tail
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.18 * scale, 1.65 * scale, 8), venomMat);
    tail.rotation.x = Math.PI / 2 - 0.34;
    tail.position.set(0, 1.72 * scale, -1.72 * scale);
    group.add(tail);

    group.castShadow = true;
    return group;
  }

  /* === AVP EXTINCTION (2003): LV-742 Vy'drach Native Apex Beast === */

  buildVydrachMesh(scale = 2.95) {
    const group = new THREE.Group();
    const hideMat = new THREE.MeshStandardMaterial({ color: 0x4a2918, roughness: 0.56, metalness: 0.22 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.48, metalness: 0.14 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.1, roughness: 0.2 });

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.98 * scale, 12, 10), hideMat);
    torso.scale.set(0.96, 1.02, 0.92);
    torso.position.set(0, 2.26 * scale, 0);
    torso.castShadow = true;
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.6 * scale, 10, 8), hideMat);
    head.scale.set(0.94, 0.88, 1.18);
    head.position.set(0, 3.44 * scale, 0.42 * scale);
    group.add(head);

    [-0.36, 0.36].forEach(hx => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14 * scale, 0.88 * scale, 6), boneMat);
      horn.position.set(hx * scale, 4.08 * scale, 0.36 * scale);
      horn.rotation.x = 0.35;
      group.add(horn);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 6, 6), eyeMat);
      eye.position.set(hx * 0.85 * scale, 3.52 * scale, 1.08 * scale);
      group.add(eye);
    });

    [-1.1, 1.1].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.25 * scale, 1.12 * scale, 6, 8), hideMat);
      arm.position.set(ax * scale, 1.98 * scale, 0.26 * scale);
      group.add(arm);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.76 * scale, 6), boneMat);
      claw.position.set(ax * scale, 1.18 * scale, 0.62 * scale);
      claw.rotation.x = Math.PI / 2;
      group.add(claw);
    });

    [-0.56, 0.56].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.28 * scale, 1.24 * scale, 6, 8), hideMat);
      leg.position.set(lx * scale, 0.88 * scale, -0.1 * scale);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === AVP (2004): Grid Alpha Xenomorph (Net-Scarred Drone Leader) === */
  buildGridAlphaMesh(scale = 2.75) {
    const group = new THREE.Group();
    const chitinMat = new THREE.MeshStandardMaterial({ color: 0x11151a, metalness: 0.84, roughness: 0.22 });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x1e2630, metalness: 0.72, roughness: 0.14 });
    const netScarMat = new THREE.MeshStandardMaterial({ color: 0x9ef01a, emissive: 0x4d7c0f, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.35 });
    const ribMat = new THREE.MeshStandardMaterial({ color: 0x1f242c, metalness: 0.7, roughness: 0.32 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.46 * scale, 1.38 * scale, 8, 12), chitinMat);
    torso.position.set(0, 2.05 * scale, 0);
    torso.rotation.x = 0.26;
    torso.castShadow = true;
    group.add(torso);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.44 * scale, 14, 12), domeMat);
    dome.scale.set(0.84, 0.92, 2.25);
    dome.position.set(0, 3.08 * scale, 0.62 * scale);
    dome.rotation.x = 0.16;
    dome.castShadow = true;
    group.add(dome);

    // Signature Yautja netgun cross-hatched acid scars across cranium dome
    [-0.22, 0, 0.22].forEach(zOff => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.36 * scale, 0.028 * scale, 6, 16, Math.PI), netScarMat);
      band.position.set(0, 3.16 * scale, (0.64 + zOff) * scale);
      band.rotation.y = Math.PI / 2;
      group.add(band);
    });
    [-0.14, 0.14].forEach(xOff => {
      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.92 * scale, 8), netScarMat);
      ridge.position.set(xOff * scale, 3.36 * scale, 0.66 * scale);
      ridge.rotation.x = Math.PI / 2 + 0.16;
      group.add(ridge);
    });

    // Four dorsal biomechanical exhaust tubes
    [-0.28, -0.1, 0.1, 0.28].forEach((tx, idx) => {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.11 * scale, (0.95 + (idx % 2) * 0.25) * scale, 8), ribMat);
      tube.position.set(tx * scale, 2.48 * scale, -0.48 * scale);
      tube.rotation.x = -0.52;
      group.add(tube);
    });

    [-0.84, 0.84].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.18 * scale, 1.15 * scale, 6, 8), chitinMat);
      arm.position.set(ax * scale, 1.98 * scale, 0.34 * scale);
      arm.rotation.z = ax > 0 ? -0.18 : 0.18;
      group.add(arm);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.68 * scale, 6), ribMat);
      claw.position.set(ax * scale, 1.18 * scale, 0.64 * scale);
      claw.rotation.x = Math.PI / 2;
      group.add(claw);
    });

    [-0.44, 0.44].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.21 * scale, 1.28 * scale, 6, 8), chitinMat);
      leg.position.set(lx * scale, 0.9 * scale, -0.06 * scale);
      leg.castShadow = true;
      group.add(leg);
    });

    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.11 * scale, 2.35 * scale, 6, 8), chitinMat);
    tail.position.set(0, 1.45 * scale, -1.42 * scale);
    tail.rotation.x = -1.18;
    group.add(tail);
    const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.18 * scale, 0.85 * scale, 6), netScarMat);
    tailBlade.position.set(0, 1.92 * scale, -2.55 * scale);
    tailBlade.rotation.x = -Math.PI / 2;
    group.add(tailBlade);

    group.castShadow = true;
    return group;
  }

  /* === AVP (2010): Specimen 6 / Number Six Alpha Matriarch === */
  buildSpecimenSixMesh(scale = 2.85) {
    const group = new THREE.Group();
    const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x161224, metalness: 0.86, roughness: 0.18 });
    const crestMat = new THREE.MeshStandardMaterial({ color: 0x2a1842, metalness: 0.78, roughness: 0.24 });
    const brandMat = new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0x9333ea, emissiveIntensity: 1.15, roughness: 0.2 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.48 * scale, 1.46 * scale, 8, 12), obsidianMat);
    torso.position.set(0, 2.1 * scale, 0);
    torso.rotation.x = 0.22;
    torso.castShadow = true;
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46 * scale, 14, 12), obsidianMat);
    head.scale.set(0.86, 0.94, 2.4);
    head.position.set(0, 3.16 * scale, 0.64 * scale);
    head.rotation.x = 0.12;
    head.castShadow = true;
    group.add(head);

    // Swept Praetorian-matriarch crest flare
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.76 * scale, 1.65 * scale, 10), crestMat);
    crest.scale.set(1.15, 1.0, 0.45);
    crest.position.set(0, 3.55 * scale, -0.18 * scale);
    crest.rotation.x = -1.18;
    group.add(crest);

    // Forehead "6" Weyland-Yutani laboratory laser brand ring
    const brandRing = new THREE.Mesh(new THREE.TorusGeometry(0.14 * scale, 0.03 * scale, 8, 16), brandMat);
    brandRing.position.set(0, 3.38 * scale, 1.38 * scale);
    brandRing.rotation.x = 0.35;
    group.add(brandRing);

    [-0.9, 0.9].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.19 * scale, 1.24 * scale, 6, 8), obsidianMat);
      arm.position.set(ax * scale, 2.02 * scale, 0.36 * scale);
      group.add(arm);
      const talon = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, 0.76 * scale, 6), brandMat);
      talon.position.set(ax * scale, 1.15 * scale, 0.72 * scale);
      talon.rotation.x = Math.PI / 2;
      group.add(talon);
    });

    [-0.46, 0.46].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.22 * scale, 1.34 * scale, 6, 8), obsidianMat);
      leg.position.set(lx * scale, 0.92 * scale, -0.05 * scale);
      leg.castShadow = true;
      group.add(leg);
    });

    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.12 * scale, 2.55 * scale, 6, 8), obsidianMat);
    tail.position.set(0, 1.54 * scale, -1.52 * scale);
    tail.rotation.x = -1.2;
    group.add(tail);
    const spear = new THREE.Mesh(new THREE.ConeGeometry(0.2 * scale, 0.96 * scale, 6), brandMat);
    spear.position.set(0, 2.02 * scale, -2.74 * scale);
    spear.rotation.x = -Math.PI / 2;
    group.add(spear);

    group.castShadow = true;
    return group;
  }

  /* === Predators (2010): River Ghost Stalker === */
  buildRiverGhostMesh(scale = 2.65) {
    const group = new THREE.Group();
    const boneShimmerMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.42,
      roughness: 0.34,
      transparent: true,
      opacity: 0.78
    });
    const sinewMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.3 });
    const opticMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x38bdf8, emissiveIntensity: 0.9 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36 * scale, 1.48 * scale, 8, 12), boneShimmerMat);
    torso.position.set(0, 2.15 * scale, 0);
    torso.rotation.x = 0.28;
    torso.castShadow = true;
    group.add(torso);

    // Gaunt skull with twin bone jaw-crests
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 12, 10), boneShimmerMat);
    skull.scale.set(0.82, 1.05, 1.32);
    skull.position.set(0, 3.22 * scale, 0.48 * scale);
    group.add(skull);

    [-0.24, 0.24].forEach(cx => {
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.72 * scale, 6), sinewMat);
      crest.position.set(cx * scale, 3.65 * scale, 0.16 * scale);
      crest.rotation.x = -0.45;
      group.add(crest);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 8, 8), opticMat);
      eye.position.set(cx * 0.65 * scale, 3.28 * scale, 0.92 * scale);
      group.add(eye);
    });

    // Elongated stalker limbs
    [-0.78, 0.78].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14 * scale, 1.42 * scale, 6, 8), boneShimmerMat);
      arm.position.set(ax * scale, 1.98 * scale, 0.28 * scale);
      group.add(arm);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.1 * scale, 0.78 * scale, 6), opticMat);
      blade.position.set(ax * scale, 1.04 * scale, 0.56 * scale);
      blade.rotation.x = Math.PI / 2;
      group.add(blade);
    });

    [-0.4, 0.4].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.16 * scale, 1.44 * scale, 6, 8), sinewMat);
      leg.position.set(lx * scale, 0.92 * scale, -0.04 * scale);
      leg.castShadow = true;
      group.add(leg);
    });

    group.castShadow = true;
    return group;
  }

  /* === Alien vs. Predator (SNES 1993): Crocodile Xenomorph === */
  buildCrocodileXenoMesh(scale = 2.85) {
    const group = new THREE.Group();
    const scaleHideMat = new THREE.MeshStandardMaterial({ color: 0x143826, metalness: 0.45, roughness: 0.36 });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x1f5c3a, metalness: 0.55, roughness: 0.28 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xd9f99d, emissive: 0x22c55e, emissiveIntensity: 0.45, roughness: 0.25 });

    // Low-slung muscular crocodilian torso
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.58 * scale, 2.05 * scale, 8, 12), scaleHideMat);
    body.position.set(0, 1.38 * scale, 0);
    body.rotation.x = Math.PI / 2 - 0.14;
    body.castShadow = true;
    group.add(body);

    // Armored dorsal osteoderm scutes along spine
    for (let i = 0; i < 6; i++) {
      const scute = new THREE.Mesh(new THREE.ConeGeometry(0.2 * scale, 0.54 * scale, 6), plateMat);
      scute.position.set(0, (1.96 - i * 0.04) * scale, (0.95 - i * 0.42) * scale);
      scute.rotation.x = -0.3;
      group.add(scute);
    }

    // Elongated xenomorph-crocodilian jaw snout
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.46 * scale, 1.65 * scale, 10), scaleHideMat);
    snout.position.set(0, 1.56 * scale, 1.82 * scale);
    snout.rotation.x = Math.PI / 2;
    snout.castShadow = true;
    group.add(snout);

    [-0.22, 0.22].forEach(fx => {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.08 * scale, 0.34 * scale, 6), toothMat);
      fang.position.set(fx * scale, 1.32 * scale, 2.38 * scale);
      fang.rotation.x = Math.PI;
      group.add(fang);
    });

    // Four heavy splayed reptilian legs
    [[-0.86, 0.84], [0.86, 0.84], [-0.88, -0.78], [0.88, -0.78]].forEach(([lx, lz]) => {
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.24 * scale, 0.96 * scale, 6, 8), plateMat);
      limb.position.set(lx * scale, 0.72 * scale, lz * scale);
      limb.rotation.z = lx > 0 ? -0.32 : 0.32;
      limb.castShadow = true;
      group.add(limb);
    });

    // Whip-armored aquatic tail
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.38 * scale, 2.85 * scale, 8), scaleHideMat);
    tail.position.set(0, 1.15 * scale, -2.35 * scale);
    tail.rotation.x = -Math.PI / 2 + 0.08;
    group.add(tail);

    group.castShadow = true;
    return group;
  }

  /* === THE PREDATOR (2018): 3.3m Ultimate Upgrade Genetically Hybridized Predator Boss Mesh === */

  buildUltimatePredatorMesh(scale = 3.3) {
    const group = new THREE.Group();

    // Genetically modified armored dermal exoskeleton
    const dermalMat = new THREE.MeshStandardMaterial({
      color: 0x1e2024,
      roughness: 0.42,
      metalness: 0.65
    });

    // Dark carbonized chitin carapace plates
    const carapaceMat = new THREE.MeshStandardMaterial({
      color: 0x111317,
      roughness: 0.28,
      metalness: 0.85
    });

    // Bone / razor tooth material
    const fangMat = new THREE.MeshStandardMaterial({
      color: 0xf3f4f6,
      roughness: 0.35,
      metalness: 0.1
    });

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xa1a1aa,
      metalness: 0.95,
      roughness: 0.15
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.2
    });

    // 1. Sculpted Colossal Muscular Torso & Armored Dermal Carapace
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.88 * scale, 0.66 * scale, 2.0 * scale, 10), dermalMat);
    torso.scale.set(1.0, 1.0, 0.72);
    torso.position.y = 2.4 * scale;
    torso.castShadow = true;
    group.add(torso);

    const chestPlates = new THREE.Mesh(new THREE.SphereGeometry(0.74 * scale, 10, 8), carapaceMat);
    chestPlates.scale.set(1.12, 0.86, 0.66);
    chestPlates.position.set(0, 2.7 * scale, 0.28 * scale);
    group.add(chestPlates);

    // 2. Unmasked Terrifying Genetic Head & Flared Mandibles
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.5 * scale, 10, 8), dermalMat);
    head.scale.set(0.94, 1.1, 1.06);
    head.position.set(0, 3.7 * scale, 0.2 * scale);
    group.add(head);

    // 4 Flared Mandibles
    [
      { x: -0.38, y: 3.35, z: 0.55, rx: 0.4, ry: 0.5 },
      { x: 0.38, y: 3.35, z: 0.55, rx: 0.4, ry: -0.5 },
      { x: -0.42, y: 3.15, z: 0.5, rx: -0.3, ry: 0.4 },
      { x: 0.42, y: 3.15, z: 0.5, rx: -0.3, ry: -0.4 }
    ].forEach(m => {
      const mand = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, 0.55 * scale, 5), fangMat);
      mand.position.set(m.x * scale, m.y * scale, m.z * scale);
      mand.rotation.set(m.rx, m.ry, 0);
      group.add(mand);
    });

    // Glowing Piercing Amber Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [-0.22, 0.22].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 6, 6), eyeMat);
      eye.position.set(ex * scale, 3.8 * scale, 0.72 * scale);
      group.add(eye);
    });

    // 3. Thick Heavy Dreadlocks with Tribal Brass Clasps
    const dreadMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.75 });
    for (let d = 0; d < 18; d++) {
      const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * scale, 0.04 * scale, 1.8 * scale, 6), dreadMat);
      const angle = (d / 18) * Math.PI - Math.PI / 2;
      dread.position.set(Math.cos(angle) * 0.52 * scale, 3.5 * scale, -0.4 * scale);
      dread.rotation.set(-0.55, 0, Math.sin(angle) * 0.4);
      group.add(dread);

      if (d % 3 === 0) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07 * scale, 0.02 * scale, 4, 8), brassMat);
        ring.position.set(Math.cos(angle) * 0.52 * scale, 3.1 * scale, -0.55 * scale);
        group.add(ring);
      }
    }

    // 4. Heavy Shoulder Plasma Cannon Mount
    const gunPod = new THREE.Mesh(new THREE.CylinderGeometry(0.19 * scale, 0.22 * scale, 0.76 * scale, 8), carapaceMat);
    gunPod.rotation.x = Math.PI / 2;
    gunPod.position.set(-0.85 * scale, 3.5 * scale, -0.1 * scale);
    group.add(gunPod);

    const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.08 * scale, 1.0 * scale, 8), carapaceMat);
    gunBarrel.rotation.x = Math.PI / 2;
    gunBarrel.position.set(-0.85 * scale, 3.5 * scale, 0.45 * scale);
    group.add(gunBarrel);

    // 5. Dual Forearms with Integrated Retractable Heavy Blades
    [-1, 1].forEach(side => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.22 * scale, 1.18 * scale, 6, 8), dermalMat);
      arm.position.set(side * 1.05 * scale, 2.5 * scale, 0.2 * scale);
      group.add(arm);

      const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.24 * scale, 0.78 * scale, 8), carapaceMat);
      gauntlet.position.set(side * 1.05 * scale, 2.0 * scale, 0.2 * scale);
      group.add(gauntlet);

      const dualBlade = new THREE.Mesh(new THREE.ConeGeometry(0.08 * scale, 2.35 * scale, 4), bladeMat);
      dualBlade.rotation.x = Math.PI / 2;
      dualBlade.position.set(side * 1.15 * scale, 1.8 * scale, 1.4 * scale);
      group.add(dualBlade);
    });

    // 6. Colossal Muscular Legs & Armored Greaves
    [-0.5, 0.5].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.2 * scale, 2.0 * scale, 8), carapaceMat);
      leg.position.set(lx * scale, 1.0 * scale, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    return group;
  }

  /* === CHANTIER 2 (v52.0): Rogue King Xenomorph Prime Boss Mesh (Aliens: Rogue 1993 Lore) === */

  buildRogueKingMesh(scale = 3.2) {
    const group = new THREE.Group();

    // Dark lustrous obsidian biomechanical chitin
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x090d14,
      metalness: 0.92,
      roughness: 0.16
    });

    // Barbed Horn & Crest Material
    const hornMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.95,
      roughness: 0.12
    });

    // 1. Massive Armored Skull & Flared Horned Crown
    const headGeo = new THREE.BoxGeometry(1.3 * scale, 0.9 * scale, 3.8 * scale);
    const head = new THREE.Mesh(headGeo, bodyMat);
    head.position.set(0, 3.6 * scale, 0.6 * scale);
    group.add(head);

    // Flared Hexagonal King Crown
    const crownGeo = new THREE.ConeGeometry(2.6 * scale, 4.0 * scale, 6);
    const crown = new THREE.Mesh(crownGeo, hornMat);
    crown.rotation.x = Math.PI / 2.25;
    crown.position.set(0, 4.4 * scale, -1.9 * scale);
    group.add(crown);

    // 4 Backward-Curving Heavy Horns on Crown
    const hornAngles = [-0.8, -0.28, 0.28, 0.8];
    hornAngles.forEach((ang, idx) => {
      const hornGeo = new THREE.ConeGeometry(0.18 * scale, 1.8 * scale, 6);
      const horn = new THREE.Mesh(hornGeo, hornMat);
      horn.position.set(ang * scale, 4.8 * scale + (idx === 1 || idx === 2 ? 0.3 * scale : 0), -2.2 * scale - (idx === 1 || idx === 2 ? 0.4 * scale : 0));
      horn.rotation.set(-0.8, 0, ang * 0.35);
      group.add(horn);
    });

    // 6 Massive Dorsal Exhaust Siphons
    for (let s = 0; s < 6; s++) {
      const pipeGeo = new THREE.CylinderGeometry(0.14 * scale, 0.09 * scale, 2.5 * scale, 6);
      const pipe = new THREE.Mesh(pipeGeo, hornMat);
      const side = s % 2 === 0 ? -0.75 : 0.75;
      const row = Math.floor(s / 2);
      pipe.position.set(side * scale, (3.4 - row * 0.45) * scale, (-1.0 - row * 0.45) * scale);
      pipe.rotation.x = -Math.PI / 4;
      pipe.rotation.z = side * -0.2;
      group.add(pipe);
    }

    // 2. Colossal Muscular Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * scale, 0.85 * scale, 4.2 * scale, 8), bodyMat);
    torso.position.y = 2.1 * scale;
    group.add(torso);

    // 3. Four Arms (2 Heavy Primary + 2 Smaller Secondary)
    const armGeo = new THREE.CylinderGeometry(0.18 * scale, 0.12 * scale, 2.2 * scale, 6);
    const armL = new THREE.Mesh(armGeo, bodyMat);
    armL.position.set(-1.1 * scale, 2.6 * scale, 0.6 * scale);
    armL.rotation.set(0.4, 0, -0.4);
    group.add(armL);

    const armR = new THREE.Mesh(armGeo, bodyMat);
    armR.position.set(1.1 * scale, 2.6 * scale, 0.6 * scale);
    armR.rotation.set(0.4, 0, 0.4);
    group.add(armR);

    // 4. Heavy Legs
    const legGeo = new THREE.CylinderGeometry(0.26 * scale, 0.18 * scale, 2.4 * scale, 6);
    const legL = new THREE.Mesh(legGeo, bodyMat);
    legL.position.set(-0.6 * scale, 1.1 * scale, -0.3 * scale);
    group.add(legL);
    const legR = new THREE.Mesh(legGeo, bodyMat);
    legR.position.set(0.6 * scale, 1.1 * scale, -0.3 * scale);
    group.add(legR);

    // 5. Tail ending in Trident Scythe Blade
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 1.4 * scale, -1.8 * scale);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.08 * scale, 4.5 * scale, 6), bodyMat);
    tail.rotation.x = Math.PI / 2.5;
    tailGroup.add(tail);

    const scytheGeo = new THREE.ConeGeometry(0.4 * scale, 1.5 * scale, 4);
    const scythe = new THREE.Mesh(scytheGeo, hornMat);
    scythe.position.set(0, -1.2 * scale, -3.8 * scale);
    scythe.rotation.x = -Math.PI / 3;
    tailGroup.add(scythe);
    group.add(tailGroup);

    return group;
  }


  triggerPregnantBurstFrenzy(horde) {
    const boss = this.activeBoss;
    if (!boss || !bossCanAttack(boss.type, 'embryos') || !horde?.spawnChestburster) return;
    const count = Math.min(2, boss.broodAllowance); boss.broodAllowance -= count;
    for (let i = 0; i < count; i++) this.pendingHatches.push({ life: .35 + i * .25, pos: boss.mesh.position.clone().add(new THREE.Vector3(i ? 1.5 : -1.5, 0, 1)), horde });
  }

  regurgitateBellyVomit(player, horde) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'embryos')) return false;
    this.regurgitateChestbursters(player, horde); return true;
  }

  triggerEngineerGravitationalVortex(player, horde) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'vortex')) return false;
    this.audioEngine?.playEngineerGravitationalVortex?.();
    const distance = player.position.distanceTo(this.activeBoss.mesh.position);
    const from = this.activeBoss.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), to = player.position.clone().add(new THREE.Vector3(0, 1.6, 0));
    if (this.environment?.hasLineOfSight?.(from, to) === false) return false;
    if (distance > 3 && distance <= 14) {
      const direction = this.activeBoss.mesh.position.clone().sub(player.position).setY(0).normalize();
      const requested = player.position.clone().addScaledVector(direction, Math.min(2.5, distance - 3));
      this.environment?.resolveMovement?.(requested, player.radius ?? 1);
      player.position.copy(requested); player.mesh?.position.copy(player.position);
    }
    return this._shockwave(player, 6, 75, 0x70afbd);
  }

  triggerEngineerSeismicStomp(player) { return this._shockwave(player, 8, 85, 0x70afbd); }

  triggerMatriarchRoyalSlam(player, horde) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'slam')) return false;
    this.audioEngine?.playRogueKingEarthquakeRoar?.();
    const boss = this.activeBoss;
    if (boss.pattern?.mechanic === 'annular-aftershock') this.pendingActions.push({ kind: 'shockwave', owner: boss, life: .85, radius: 15, innerRadius: 9, damage: 65, color: 0xffb57f });
    else if (boss.pattern?.mechanic === 'three-seismic-pulses') {
      for (const [life, radius] of [[.65, 10], [1.3, 15]]) this.pendingActions.push({ kind: 'shockwave', owner: boss, life, radius, innerRadius: 0, damage: 55, color: 0xdb947f });
      return this._shockwave(player, 5, 65, 0xc38e62);
    }
    return this._shockwave(player, 9, 85, 0xc38e62);
  }

  triggerTrilobiteConstrict(player) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'constrict')) return false;
    return this._shockwave(player, 5, 65, 0xe8d9bd);
  }

  spitMutagenSludge(player) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'spit')) return false;
    return this.spitAcidMortar(player);
  }

  triggerTailSkewer(player) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'tail')) return false;
    return this.triggerTailWhip(player);
  }

  triggerEmpressGale(player, horde) {
    if (!this.activeBoss || !bossCanAttack(this.activeBoss.type, 'gale')) return false;
    this.audioEngine?.playQueenTailWhip?.();
    if (!this._insideAttackCone(player, Math.PI * .85)) return false;
    const boss = this.activeBoss, damaged = this._shockwave(player, 11, 65, 0xb880d4);
    if (damaged && player.position.y < boss.mesh.position.y + 1.2) {
      const requested = player.position.clone().addScaledVector(player.position.clone().sub(boss.mesh.position).setY(0).normalize(), 3);
      this.environment?.resolveMovement?.(requested, player.radius ?? 1); player.position.copy(requested); player.mesh?.position.copy(requested);
    }
    return damaged;
  }

  createRecentBossMesh(type) {
    if (type === 'rogue_king_prime') {
      return this.buildRogueKingMesh(3.2);
    }
    if (type === 'awakened_engineer') {
      return this.buildEngineerTitanMesh(2.7);
    }
    if (type === 'trilobite_prime') {
      return this.buildTrilobiteMesh(2.6);
    }
    if (type === 'berserker_super_predator') {
      return this.buildBerserkerPredatorMesh(2.6);
    }
    if (type === 'ultimate_upgrade_predator') {
      return this.buildUltimatePredatorMesh(3.3);
    }
    if (type === 'feral_predator_boss') {
      return this.buildFeralPredatorMesh(2.9);
    }
    if (type === 'apex_gladiator_predator') {
      return this.buildApexGladiatorMesh(3.2);
    }
    if (type === 'grendel_king_boss') {
      return this.buildGrendelKingMesh(3.2);
    }
    if (type === 'kalisk_apex_boss') {
      return this.buildKaliskApexMesh(2.8);
    }
    if (type === 'mad_predator_boss') {
      return this.buildMadPredatorMesh(3.0);
    }
    if (type === 'hybrid_king_boss') {
      return this.buildHybridKingMesh(3.2);
    }
    if (type === 'stone_heart_boss') {
      return this.buildStoneHeartMesh(3.1);
    }
    if (type === 'predator_king_boss') {
      return this.buildPredatorKingMesh(3.25);
    }
    if (type === 'super_last_hunt_boss') {
      return this.buildSuperLastHuntMesh(3.2);
    }
    if (type === 'razor_claws_boss') {
      return this.buildRazorClawsMesh(2.9);
    }
    if (type === 'chrysalis_boss') {
      return this.buildChrysalisMesh(3.0);
    }
    if (type === 'hunter_borgia_boss') {
      return this.buildHunterBorgiaMesh(3.1);
    }
    if (type === 'arachnoid_boss') {
      return this.buildArachnoidMesh(2.8);
    }
    if (type === 'vydrach_boss') {
      return this.buildVydrachMesh(2.95);
    }
    if (type === 'grid_alpha_xenomorph') {
      return this.buildGridAlphaMesh(2.75);
    }
    if (type === 'specimen_six_alpha') {
      return this.buildSpecimenSixMesh(2.85);
    }
    if (type === 'river_ghost_stalker') {
      return this.buildRiverGhostMesh(2.65);
    }
    if (type === 'snes_crocodile_xenomorph') {
      return this.buildCrocodileXenoMesh(2.85);
    }

    const group = new THREE.Group();
    const isMatriarchTitan = type === 'predalien_matriarch_titan';
    const isEmpress = type === 'empress_matriarch';
    const isPredalien = type === 'predalien_queen' || type === 'predalien_abomination' || isMatriarchTitan;
    const isAbomination = type === 'predalien_abomination' || isMatriarchTitan;
    const isOffspring = type === 'the_offspring';
    const scale = isMatriarchTitan ? 3.0 : (type === 'imperial_queen' ? 2.8 : (isEmpress ? 2.5 : (isAbomination ? 2.4 : (type === 'predalien_queen' ? 2.1 : (isOffspring ? 2.2 : 2.0)))));

    const mat = new THREE.MeshStandardMaterial({
      color: isOffspring ? 0xe2dfd2 : (isMatriarchTitan ? 0x6b4c28 : (isAbomination ? 0x524330 : (isPredalien ? 0x5a4632 : (isEmpress ? 0x2b0d3d : 0x11161d)))),
      metalness: isOffspring ? 0.1 : (isMatriarchTitan ? 0.85 : (isAbomination ? 0.75 : 0.8)),
      roughness: isOffspring ? 0.35 : (isMatriarchTitan ? 0.22 : (isAbomination ? 0.3 : 0.25))
    });

    // Elongated Alien Cranium
    const headGeo = new THREE.BoxGeometry(1.2 * scale, 0.8 * scale, 3.5 * scale);
    const head = new THREE.Mesh(headGeo, mat);
    head.position.set(0, 3.5 * scale, 0.5);
    group.add(head);

    // 1:1 Canon Xenomorph Queen / Empress Flared Armored Head Crest (Aliens 1986 / AvP 2004 / AvP Extinction)
    if (!isOffspring) {
      const crownMat = new THREE.MeshStandardMaterial({
        color: isMatriarchTitan ? 0xb45309 : (isPredalien ? 0x4a3b2c : (isEmpress ? 0x3b1254 : 0x0a0e14)),
        metalness: isMatriarchTitan ? 0.92 : 0.85,
        roughness: isMatriarchTitan ? 0.15 : 0.2
      });
      // Flared hexagonal crown fan
      const crownGeo = new THREE.ConeGeometry(2.4 * scale, 3.8 * scale, 6);
      const crown = new THREE.Mesh(crownGeo, crownMat);
      crown.rotation.x = Math.PI / 2.3;
      crown.position.set(0, 4.3 * scale, -1.8 * scale);
      group.add(crown);

      // 4 Heavy Dorsal Biomechanical Exhaust Siphons
      for (let s = 0; s < 4; s++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.08 * scale, 2.2 * scale, 6), crownMat);
        pipe.position.set((s % 2 === 0 ? -0.7 : 0.7) * scale, 3.2 * scale + (s > 1 ? 0.6 : 0) * scale, -1.2 * scale - (s > 1 ? 0.4 : 0) * scale);
        pipe.rotation.x = -Math.PI / 4;
        group.add(pipe);
      }

      // Secondary Smaller Chest Arms (Queen Anatomical Characteristic)
      const secArmGeo = new THREE.CylinderGeometry(0.08 * scale, 0.06 * scale, 1.2 * scale, 5);
      const armL = new THREE.Mesh(secArmGeo, crownMat);
      armL.position.set(-0.5 * scale, 2.3 * scale, 0.9 * scale);
      armL.rotation.set(0.6, 0, -0.4);
      group.add(armL);

      const armR = new THREE.Mesh(secArmGeo, crownMat);
      armR.position.set(0.5 * scale, 2.3 * scale, 0.9 * scale);
      armR.rotation.set(0.6, 0, 0.4);
      group.add(armR);
    }

    const torsoGeo = new THREE.CylinderGeometry(1.0 * scale, 0.8 * scale, 4.0 * scale, 8);
    const torso = new THREE.Mesh(torsoGeo, mat);
    torso.position.y = 2.0 * scale;
    group.add(torso);

    if (isOffspring) {
      // Canon 1:1 The Offspring Anatomy (Alien: Romulus 2024)
      // Pale albaster humanoid face with black void eyes & pharyngeal inner jaw
      const faceMat = new THREE.MeshStandardMaterial({ color: 0xe8e5dc, roughness: 0.4, metalness: 0.05 });
      const face = new THREE.Mesh(new THREE.SphereGeometry(0.7 * scale, 12, 12), faceMat);
      face.position.set(0, 3.8 * scale, 1.2 * scale);
      face.scale.set(0.8, 1.2, 0.9);
      group.add(face);

      // Sunken black void eyes
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.12 * scale, 6, 6), eyeMat);
      eyeL.position.set(-0.25 * scale, 4.0 * scale, 1.8 * scale);
      group.add(eyeL);

      const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.12 * scale, 6, 6), eyeMat);
      eyeR.position.set(0.25 * scale, 4.0 * scale, 1.8 * scale);
      group.add(eyeR);

      // Pharyngeal Inner Jaw extending from humanoid mouth
      const jawMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.9, roughness: 0.2 });
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.25 * scale, 0.2 * scale, 1.3 * scale), jawMat);
      jaw.position.set(0, 3.4 * scale, 2.0 * scale);
      group.add(jaw);

      // Segmented Biomechanical Stinger Tail
      const tailMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.3, metalness: 0.8 });
      for (let t = 0; t < 7; t++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.14 * scale, 0.7 * scale, 6), tailMat);
        seg.position.set(0, 1.5 * scale - t * 0.25 * scale, -1.2 * scale - t * 0.5 * scale);
        seg.rotation.x = -Math.PI / 3 + t * 0.15;
        group.add(seg);
      }
      const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.8 * scale, 4), tailMat);
      stinger.rotation.x = -Math.PI / 2;
      stinger.position.set(0, 0.8 * scale, -4.5 * scale);
      group.add(stinger);

      // Elongated Slender Humanoid-Engineer Limbs & Claws (Romulus 2024 Canon)
      const limbMat = new THREE.MeshStandardMaterial({ color: 0xd8d4c7, roughness: 0.5, metalness: 0.1 });
      [-1, 1].forEach(side => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.08 * scale, 3.2 * scale, 6), limbMat);
        arm.position.set(side * 1.4 * scale, 2.2 * scale, 0.4 * scale);
        arm.rotation.z = side * 0.35;
        arm.rotation.x = 0.2;
        group.add(arm);

        // Long skeletal talons
        for (let f = 0; f < 4; f++) {
          const claw = new THREE.Mesh(new THREE.ConeGeometry(0.04 * scale, 0.45 * scale, 4), limbMat);
          claw.position.set(side * 1.8 * scale + (f - 1.5) * 0.08 * scale, 0.5 * scale, 0.6 * scale);
          claw.rotation.x = Math.PI / 3;
          group.add(claw);
        }
      });
    }

    if (isPredalien) {
      // Canon 1:1 Predalien Anatomy (AVP Requiem 2007 / AvP Extinction Matriarch Titan)
      // 1. Four articulable Yautja mandibles on the jaws
      const mandibleMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.4, metalness: 0.2 });
      const mandibleGeo = new THREE.ConeGeometry(0.18 * scale, 0.9 * scale, 5);

      const mUL = new THREE.Mesh(mandibleGeo, mandibleMat);
      mUL.position.set(-0.65 * scale, 3.3 * scale, 2.1 * scale);
      mUL.rotation.set(0.4, 0, -0.6);
      group.add(mUL);

      const mUR = new THREE.Mesh(mandibleGeo, mandibleMat);
      mUR.position.set(0.65 * scale, 3.3 * scale, 2.1 * scale);
      mUR.rotation.set(0.4, 0, 0.6);
      group.add(mUR);

      const mLL = new THREE.Mesh(mandibleGeo, mandibleMat);
      mLL.position.set(-0.5 * scale, 2.9 * scale, 2.2 * scale);
      mLL.rotation.set(0.2, 0, -0.4);
      group.add(mLL);

      const mLR = new THREE.Mesh(mandibleGeo, mandibleMat);
      mLR.position.set(0.5 * scale, 2.9 * scale, 2.2 * scale);
      mLR.rotation.set(0.2, 0, 0.4);
      group.add(mLR);

      // 2. Thick Yautja Dreadlocks crown trailing behind the biomechanical skull
      const dreadMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 });
      const dreadCount = isMatriarchTitan ? 8 : (isAbomination ? 6 : 4);
      for (let d = -dreadCount; d <= dreadCount; d++) {
        const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.05 * scale, 2.6 * scale, 6), dreadMat);
        const ang = (d / dreadCount) * Math.PI * 0.45;
        dread.position.set(Math.sin(ang) * 0.85 * scale, 3.3 * scale, -1.0 * scale - Math.cos(ang) * 0.35 * scale);
        dread.rotation.x = -0.55;
        dread.rotation.z = ang * 0.35;
        group.add(dread);

        if ((isAbomination || isMatriarchTitan) && Math.abs(d) % 2 === 0) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09 * scale, 0.02 * scale, 4, 8), ringMat);
          ring.position.set(Math.sin(ang) * 0.85 * scale, 3.1 * scale, -1.0 * scale - Math.cos(ang) * 0.35 * scale);
          group.add(ring);
        }
      }

      // 3. Swollen Pregnant Biomechanical Belly Organ (AVP-R Chet / Matriarch Twin Brood Sacs)
      if (isAbomination || isPredalien) {
        const bellyMat = new THREE.MeshStandardMaterial({
          color: 0x65a30d,
          emissive: 0x3f6212,
          roughness: 0.25,
          metalness: 0.15,
          transparent: true,
          opacity: 0.85
        });
        if (isMatriarchTitan) {
          // Twin glowing brood sacs for Predalien Matriarch Titan
          [-0.45, 0.45].forEach(bx => {
            const sac = new THREE.Mesh(new THREE.SphereGeometry(0.75 * scale, 10, 10), bellyMat);
            sac.position.set(bx * scale, 1.85 * scale, 0.72 * scale);
            sac.scale.set(0.85, 1.3, 1.1);
            group.add(sac);
          });
        } else {
          const belly = new THREE.Mesh(new THREE.SphereGeometry(0.85 * scale, 10, 10), bellyMat);
          belly.position.set(0, 1.8 * scale, 0.65 * scale);
          belly.scale.set(0.9, 1.25, 1.05);
          group.add(belly);
        }
      }
    }

    if (isEmpress) {
      // Massive Flying Wings
      const wingMat = new THREE.MeshBasicMaterial({ color: 0x581c87, side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
      const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wingMat);
      leftWing.position.set(-4, 4, 0);
      group.add(leftWing);

      const rightWing = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wingMat);
      rightWing.position.set(4, 4, 0);
      group.add(rightWing);
    }

    return group;
  }


  armFeralMaskTrap(position, aimPosition = null) {
    const boss = this.activeBoss;
    if (boss?.type !== 'feral_predator_boss' || !position?.isVector3 || !position.toArray().every(Number.isFinite)) return false;
    const aim = aimPosition?.isVector3 ? aimPosition.clone() : boss.mesh.position.clone().add(new THREE.Vector3(0, 2.1, 0));
    this.maskTarget = { position: position.clone(), aim, life: 16 };
    boss.mesh.userData.maskGuidanceArmed = true;
    this.audioEngine?.playFeralBoltLaserLock?.();
    return true; // Signal only. Damage requires a later, visible bolt collision.
  }

  fireBossWeapon(player, kind = 'bolt', { aim = null, volley = null, burstChild = false } = {}) {
    const boss = this.activeBoss;
    if (!boss || !player?.position?.isVector3 || !bossCanAttack(boss.type, kind)) return false;
    const mesh = kind === 'bolt' ? new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .9, 8), new THREE.MeshStandardMaterial({ color: 0xa8b0b3, metalness: .8, roughness: .3 }))
      : kind === 'disc' ? new THREE.Mesh(new THREE.TorusGeometry(.35, .065, 8, 24), new THREE.MeshStandardMaterial({ color: 0xc8c1a0, metalness: .85, roughness: .3 }))
      : new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), new THREE.MeshBasicMaterial({ color: 0x6fd9ff }));
    const aimedPosition = (aim ?? boss.pressureAim ?? player.position).clone();
    const target = aimedPosition.clone().add(new THREE.Vector3(0, 1.7, 0));
    const origin = boss.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0));
    const direction = target.sub(origin).normalize(); mesh.position.copy(origin);
    if (kind === 'bolt') mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), direction);
    this.scene.add(mesh);
    boss.weaponRecovery = .95;
    const hitPlayers = volley ?? new Set();
    this.weaponProjectiles.push({ mesh, velocity: direction.multiplyScalar(kind === 'bolt' ? 22 : 19), kind, life: 3, age: 0, damage: kind === 'bolt' ? 55 : 60, radius: .25,
      owner: boss, hitPlayers, redirected: false, returning: false, travelled: 0, outboundDistance: Math.min(23, origin.distanceTo(target)), guidance: kind === 'bolt' && this.maskTarget ? this.maskTarget.aim.clone() : null });
    if (!burstChild && kind === 'plasma' && boss.pattern?.mechanic === 'shared-plasma-burst') {
      for (const life of [.18, .36]) this.pendingActions.push({ kind: 'burst', owner: boss, target: player, weapon: kind, life, aim: aimedPosition.clone(), volley: hitPlayers });
    }
    this.audioEngine?.[kind === 'bolt' ? 'playFeralPredatorBoltFire' : 'playPlasmaShot']?.();
    return true;
  }

  _updateWeaponProjectiles(delta, players) {
    const segment = new THREE.Line3(), nearest = new THREE.Vector3(), body = new THREE.Vector3();
    for (let i = this.weaponProjectiles.length - 1; i >= 0; i--) {
      const shot = this.weaponProjectiles[i]; shot.life -= delta; shot.age += delta;
      if (shot.guidance && !shot.redirected && shot.age >= .35) { shot.velocity.copy(shot.guidance).sub(shot.mesh.position).normalize().multiplyScalar(22); shot.redirected = true; }
      segment.start.copy(shot.mesh.position); shot.mesh.position.addScaledVector(shot.velocity, delta); segment.end.copy(shot.mesh.position);
      shot.travelled += segment.start.distanceTo(segment.end);
      const cover = this.environment?.traceSegment?.(segment.start, segment.end, { radius: shot.radius });
      if (cover) { segment.end.copy(cover.point); shot.mesh.position.copy(cover.point); }
      if (shot.kind === 'bolt' && shot.velocity.lengthSq() > 0) shot.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), shot.velocity.clone().normalize());
      let consumed = false;
      if (shot.kind === 'disc' && shot.owner.pattern?.mechanic === 'returning-disc') {
        const holder = shot.owner.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0));
        if (!shot.returning && shot.travelled >= shot.outboundDistance) shot.returning = true;
        if (shot.returning) {
          segment.closestPointToPoint(holder, true, nearest);
          if (nearest.distanceTo(holder) < 1) consumed = true;
          else shot.velocity.copy(holder).sub(shot.mesh.position).normalize().multiplyScalar(22);
        }
        shot.mesh.rotation.y += delta * 16;
      }
      if (shot.redirected && this.activeBoss === shot.owner) {
        body.copy(shot.owner.mesh.position).add(new THREE.Vector3(0, 2.1, 0)); segment.closestPointToPoint(body, true, nearest);
        if (nearest.distanceTo(body) < 1.1) { const boss = shot.owner; this.takeDamage(1200, null, { cause: 'reflected-bolt', killerFaction: 'player_clan' }); if (this.activeBoss !== boss) return; boss.isStunned = true; boss.stunTimer = 2.2; consumed = true; }
      }
      if (!consumed) for (const player of players) if (!shot.hitPlayers.has(player)) {
        body.copy(player.position).add(new THREE.Vector3(0, 1.6, 0)); segment.closestPointToPoint(body, true, nearest);
        if (nearest.distanceTo(body) <= (player.radius ?? 1) * .65 + shot.radius) { shot.hitPlayers.add(player); this.applyBossDamage(player, shot.damage, shot.kind, shot.owner); consumed = shot.kind !== 'disc'; break; }
      }
      if (consumed || cover || shot.life <= 1e-8 || shot.mesh.position.y < -.1) { disposeObject(shot.mesh); const index = this.weaponProjectiles.indexOf(shot); if (index >= 0) this.weaponProjectiles.splice(index, 1); }
    }
  }

  _shockwave(player, radius, damage, color = 0xb99969, { innerRadius = 0, visual = true } = {}) {
    const boss = this.activeBoss; if (!boss) return false;
    if (visual) {
      const mesh = new THREE.Mesh(new THREE.RingGeometry(innerRadius || radius * .9, radius, 48), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: .65, depthWrite: false }));
      mesh.rotation.x = -Math.PI / 2; mesh.position.copy(boss.mesh.position); mesh.position.y += .05; this.scene.add(mesh);
      this.effects.push({ mesh, life: .5, duration: .5 });
    }
    const distance = player?.position ? Math.hypot(player.position.x - boss.mesh.position.x, player.position.z - boss.mesh.position.z) : Infinity;
    if (player?.hp > 0 && player.position.y < boss.mesh.position.y + 1.2 && distance >= innerRadius && distance <= radius) return this.applyBossDamage(player, damage, 'shockwave', boss);
    return false;
  }

  _insideAttackCone(player, angle, rear = false) {
    const boss = this.activeBoss; if (!boss || !player?.position) return false;
    const forward = !rear && boss.pressureAim ? boss.pressureAim.clone().sub(boss.mesh.position).setY(0).normalize()
      : new THREE.Vector3(Math.sin(boss.mesh.rotation.y), 0, Math.cos(boss.mesh.rotation.y));
    if (rear) forward.negate();
    const direction = player.position.clone().sub(boss.mesh.position).setY(0).normalize();
    return forward.dot(direction) >= Math.cos(angle / 2);
  }

  _canFeralAcquire(target) {
    const boss = this.activeBoss; if (!boss || !target?.position || !(target.hp > 0)) return false;
    const raw = target.getThermalSignatureMultiplier?.() ?? 1, signature = Number.isFinite(raw) ? Math.max(.1, Math.min(1, raw)) : 1;
    const distance = boss.mesh.position.distanceTo(target.position);
    if (distance <= 8) return true;
    const visible = this.environment?.hasLineOfSight?.(boss.mesh.position.clone().add(new THREE.Vector3(0, 3.2, 0)), target.position.clone().add(new THREE.Vector3(0, 1.6, 0))) !== false;
    return visible && distance <= Math.max(18, 35 * signature);
  }

  _updateAttackReadout(boss) {
    const local = boss._localAttackPreparation;
    const state = this.combatDirector?.getAttackState(boss) ?? (local ? { phase: 'windup', progress: local.elapsed / local.windup } : null);
    const preparing = state?.phase === 'windup';
    const readout = boss.encounterReadout ??= {};
    Object.assign(readout, { bossType: boss.type, label: boss.definition.label, phase: boss.phase, mechanic: boss.pattern.mechanic,
      preparing, action: boss.pressureAction ?? null, progress: preparing ? Math.max(0, Math.min(1, state.progress ?? 0)) : 0,
      read: boss.pattern.read, response: boss.pattern.response, exposedFor: Math.max(0, boss.exposedUntil - this.time), thermalAcquireRange: boss.thermalAcquireRange ?? null,
      warningRadius: boss.warningRadius ?? null, signature: isGreatPrey(boss) ? greatPreyReadout(boss) : null });
    boss.mesh.userData.encounterReadout = readout;
    if (boss.attackWarning) boss.attackWarning.position.y = .035;
    const laser = preparing && boss.pattern.mechanic === 'laser-committed-plasma' && boss.pressureAction === 'plasma' && boss.pressureAim;
    if (laser && !boss.aimBeam) {
      const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(18), 3));
      boss.aimBeam = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: 0xe74236, transparent: true, opacity: .65 }));
      boss.aimBeam.name = 'boss-committed-laser'; boss.aimBeam.frustumCulled = false; boss.mesh.add(boss.aimBeam);
    }
    if (boss.aimBeam) {
      boss.aimBeam.visible = Boolean(laser);
      if (laser) {
        boss.mesh.updateMatrixWorld(true); const attribute = boss.aimBeam.geometry.attributes.position;
        for (let index = 0; index < 3; index++) {
          const from = boss.mesh.worldToLocal(boss.mesh.position.clone().add(new THREE.Vector3((index - 1) * .09, 2.2, 0)));
          const to = boss.mesh.worldToLocal(boss.pressureAim.clone().add(new THREE.Vector3((index - 1) * .025, 1.7, 0)));
          attribute.setXYZ(index * 2, from.x, from.y, from.z); attribute.setXYZ(index * 2 + 1, to.x, to.y, to.z);
        }
        attribute.needsUpdate = true;
      }
    }
  }

  getEncounterReadout() { return this.activeBoss?.encounterReadout ? { ...this.activeBoss.encounterReadout } : null; }

  serializeCombatState() {
    const boss = this.activeBoss; if (!boss || boss.hp <= 0) return null;
    this._syncPhaseFromHealth(boss);
    const cooldowns = Object.fromEntries(BOSS_COOLDOWN_KEYS
      .map(key => [key, Math.max(0, boss[key] ?? 0)]));
    return { version: 1, bossType: boss.type, battleUnitId: boss.battleUnitId ?? null,
      hp: boss.hp, maxHp: boss.maxHp, position: boss.mesh.position.toArray(), phase: boss.phase,
      isStunned: boss.isStunned, stunTimer: Math.max(0, boss.stunTimer), hasEnteredStun: boss.hasEnteredStun,
      phaseShieldHp: boss.phaseShieldHp, hasPhaseShield: boss.hasPhaseShield, broodAllowance: boss.broodAllowance,
      weaponSequence: boss.weaponSequence, shieldRemaining: Math.max(0, boss.shieldUntil - this.time), exposedRemaining: Math.max(0, boss.exposedUntil - this.time),
      cooldowns, attackWasInProgress: Boolean(boss.pressureAction || boss.charge || this.pendingActions.length || this.weaponProjectiles.length || this.pendingHatches.length),
      simulationTime: this.battleSimulation?.time ?? null };
  }

  restoreCombatState(state, { preserveHealth = false, elapsed = 0 } = {}) {
    const boss = this.activeBoss;
    if (!boss || !Number.isFinite(elapsed) || elapsed < 0 || elapsed > 1e9) throw new TypeError('Invalid boss combat checkpoint');
    state = validateBossCombatState(state, { bossType: boss.type, battleUnitId: boss.battleUnitId ?? null, maxHp: boss.maxHp });
    const hp = preserveHealth ? boss.hp : state.hp, derivedPhase = hp <= boss.maxHp * .3 ? 3 : hp <= boss.maxHp * .65 ? 2 : 1;
    boss.hp = hp; boss.phase = Math.max(state.phase, derivedPhase); boss.mesh.position.fromArray(state.position);
    const enteredThirdPhase = derivedPhase === 3 && state.phase < 3 && !state.hasEnteredStun;
    boss.isStunned = enteredThirdPhase || state.isStunned && state.stunTimer > elapsed; boss.stunTimer = enteredThirdPhase ? 3.5 : Math.max(0, state.stunTimer - elapsed);
    boss.hasEnteredStun = state.hasEnteredStun || boss.phase === 3;
    boss.phaseShieldHp = state.phaseShieldHp; boss.hasPhaseShield = state.hasPhaseShield && state.phaseShieldHp > 0;
    if (boss.mesh.userData.phaseShield) boss.mesh.userData.phaseShield.visible = boss.hasPhaseShield;
    boss.broodAllowance = state.broodAllowance; boss.weaponSequence = state.weaponSequence;
    boss.shieldUntil = this.time + Math.max(0, state.shieldRemaining - elapsed); boss.exposedUntil = this.time + Math.max(0, state.exposedRemaining - elapsed);
    for (const key of BOSS_COOLDOWN_KEYS) boss[key] = Math.max(0, state.cooldowns[key] - elapsed);
    releaseHostileAttack(this, boss); boss.pressureAction = null; boss.pressureAim = null; boss.charge = null; boss.isLeaping = false;
    // Consumed volleys/charges are not refunded or replayed by a checkpoint.
    // Restoring an attack's exact trajectory is deliberately not claimed.
    for (const list of [this.acidSpitProjectiles, this.embryoProjectiles, this.weaponProjectiles, this.effects]) for (const item of list) disposeObject(item.mesh);
    this.acidSpitProjectiles = []; this.embryoProjectiles = []; this.weaponProjectiles = []; this.effects = []; this.pendingHatches = []; this.pendingActions = [];
    if (state.attackWasInProgress) boss.contactCooldown = Math.max(.75, boss.contactCooldown);
    this._updateAttackReadout(boss); return true;
  }

  applyBossDamage(player, amount, attackKind, boss = this.activeBoss) {
    if (!boss || !player || player.hp <= 0) return false;
    const from = boss.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), to = player.position.clone().add(new THREE.Vector3(0, 1.6, 0));
    if (this.environment?.hasLineOfSight && !this.environment.hasLineOfSight(from, to)) return false;
    const smallMelee = attackKind === 'melee' && boss.definition.species === 'yautja' && boss.definition.height <= 5.2;
    const shieldBolt = attackKind === 'bolt';
    player.takeDamage(amount, false, boss, { attackKind,
      blockable: smallMelee || shieldBolt, parryable: smallMelee,
      ...(shieldBolt ? { blockRequiresShield: true } : {}) });
    return true;
  }

  spawnBattleUnit(unit, group) {
    const type = unit.sourceBossType ?? unit.bossType ?? unit.actorType;
    getBossDefinition(type);
    if (this.activeBoss) return this.activeBoss.battleUnitId === unit.id ? this.activeBoss : null;
    const suspended = unit.encounterState ?? (this.suspendedCombat?.battleUnitId === unit.id ? this.suspendedCombat : null);
    const actor = this.spawnBoss(type, new THREE.Vector3(unit.position[0], 0, unit.position[1]));
    applyBattleUnit(this, actor, unit, group);
    actor.phase = actor.hp <= actor.maxHp * .3 ? 3 : actor.hp <= actor.maxHp * .65 ? 2 : 1;
    if (suspended) {
      this.restoreCombatState(suspended, { preserveHealth: true, elapsed: Math.max(0, (this.battleSimulation?.time ?? 0) - (suspended.simulationTime ?? 0)) });
      actor.mesh.position.set(unit.position[0], this.environment?.getElevationAt?.(unit.position[0], unit.position[1], actor.mesh.position.y) ?? 0, unit.position[1]);
    }
    return actor;
  }

  despawnBattleUnit(unitOrId) {
    const id = typeof unitOrId === 'string' ? unitOrId : unitOrId?.id;
    if (this.activeBoss?.battleUnitId !== id) return null;
    const actor = this.activeBoss, snapshot = { id, hp: Math.max(0, actor.hp), position: [actor.mesh.position.x, actor.mesh.position.z] };
    if (actor.hp <= 0) {
      const event = recordCombatDeath(this, actor, { kind: actor.type, isBoss: true, cause: 'synchronized-actor-death', killerFaction: actor.lastDamageFaction });
      if (event) { this.lastDeathEvent = event; this.onDefeated?.(event); }
    }
    const suspended = actor.hp > 0 ? this.serializeCombatState() : null;
    if (suspended) snapshot.encounterState = suspended;
    this.clear(); this.suspendedCombat = suspended; return snapshot;
  }

}
