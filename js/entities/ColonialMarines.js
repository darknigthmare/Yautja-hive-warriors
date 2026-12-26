/* Colonial Marines USCM support against the hive. */

import * as THREE from 'three';
import { applyBattleUnit, despawnBattleActor, selectBattleTarget, battleHostile, moveBattleOrder, requestNPCStrike, maintainBattleFormation, applyBattleSplashDamage } from '../engine/BattleActorSupport.js';
import { recordCombatDeath } from '../engine/CombatEvents.js';
import { createMarineModel, createSharedMarineModel, addSentryMechanicalDetails } from '../graphics/SupportModels.js';
import { sourceUnitVisualKind } from '../data/SourceActorPresentation.js';
import { battleBody, bodyVariant, wearBattleBody } from '../graphics/BattleBodies.js';
import { attachHostParasiteVisual } from '../graphics/HostParasiteAttachment.js';
import { SPECIALIST_ATTACKS } from '../data/SourceSpecialistCombat.js';
import { disposeObject } from '../engine/SceneResources.js';
import { selectHostileTarget, requestHostileAttack, syncHostileWarning, releaseHostileAttack } from '../engine/HostilePressure.js';
import { humanSquadRole, humanFireTeamState, hasFriendlyFireLane, moveSquadActor } from '../engine/FactionSquadRoles.js';
import { attachImportedCompanion, updateImportedCompanion } from '../graphics/ImportedCompanion.js';

// AUD-031: a generic or USCM officer wears the Meshy officer model; named and corporate leaders
// keep their own look (USCM, USM, corporate forces are not interchangeable).
export const OFFICER_MODEL_PROFILES = Object.freeze(new Set(['original_human_officer', 'Section leader']));
export function usesOfficerModel(unit, profile) {
  return unit?.officer === true && (profile?.affiliation === 'uscm' || OFFICER_MODEL_PROFILES.has(profile?.id) || OFFICER_MODEL_PROFILES.has(profile?.name));
}
import { emitNPCShot, updateNPCShots, clearNPCShots } from '../graphics/NPCCombatFeedback.js';

/** The same soldier keeps the same face, near or far, before and after a save. */
const faceOf = id => battleBody('marine') ? bodyVariant('marine', id) : [...String(id)].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 7) % 6;

export class ColonialMarinesManager {
  constructor(scene, audioEngine) {
    this.scene = scene;
    this.audioEngine = audioEngine;
    this.marines = [];
    this.specialistMissiles = [];
    this.sentryGun = null;
    this.distressBeacon = null; this.beaconTriggered = false; this.airSupportPending = false; this.airSupportTimer = 0; this.strafeCenter = null;
    this.hostileToPlayers = false; // USCM support fights the hive, then holds cover.
  }


  spawnSquad(playerPos, count = 4) {
    this.clearSquad();
    this.spawnSentryGun(playerPos.clone().add(new THREE.Vector3(8, 0, 8)));

    for (let i = 0; i < count; i++) {
      const isSmartgunner = i % 2 === 0;
      const marineMesh = this.createMarineMesh(isSmartgunner, i);

      const angle = (i / count) * Math.PI * 2;
      marineMesh.position.set(
        playerPos.x + Math.cos(angle) * 24,
        0,
        playerPos.z + Math.sin(angle) * 24
      );

      this.scene.add(marineMesh);
      this.marines.push({
        mesh: marineMesh,
        type: isSmartgunner ? 'smartgunner' : 'flametrooper',
        hp: 150,
        maxHp: 150,
        damage: isSmartgunner ? 20 : 35,
        speed: 8,
        shootCooldown: 1.4 + i * 0.3,
        grenadeCooldown: 7 + i * 0.6
      });
    }
  }


  /** Colorado National Guard riflemen for the Gunnison hunt: no sentry, no USCM kit. */
  spawnNationalGuard(playerPos, count = 4) {
    for (let i = 0; i < count; i++) {
      const mesh = this.createMarineMesh(false, i + 2);
      if (!wearBattleBody(mesh, 'gear:rifleman:present')) mesh.traverse(child => { if (child.isMesh && child.material?.color && !child.material.transparent) { child.material = child.material.clone(); child.material.color.setHex(0x55603f); } });
      mesh.name = 'national-guard-rifleman';
      const angle = (i / count) * Math.PI * 2 + 0.4;
      mesh.position.set(playerPos.x + Math.cos(angle) * 20, 0, playerPos.z + Math.sin(angle) * 20);
      this.scene.add(mesh);
      this.marines.push({ mesh, type: 'national_guard', affiliation: 'us_national_guard', hp: 120, maxHp: 120, damage: 14, speed: 8,
        shootCooldown: 1.2 + i * 0.3, grenadeCooldown: Infinity });
    }
  }

  createMarineMesh(isSmartgunner, face = null) {
    return createSharedMarineModel(isSmartgunner, face);
  }


  /** One missile belongs to the physical shooter but not to a new soldier.
   * Terrain blocks each guided step; cleanup never grants the ammunition back. */
  queueSadarMissile(shooter, target, targetsPlayer, horde) {
    const rule = SPECIALIST_ATTACKS.sadar;
    const origin = shooter.mesh.position.clone().add(new THREE.Vector3(0, 2.45, .4));
    const geometry = new THREE.CylinderGeometry(.055, .085, .56, 8);
    const material = new THREE.MeshStandardMaterial({ color: 0x727e7e, metalness: .73, roughness: .33,
      emissive: 0x28352b, emissiveIntensity: .25 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'sadar-guided-projectile'; mesh.position.copy(origin);
    const exhaust = new THREE.Mesh(new THREE.ConeGeometry(.095, .28, 8),
      new THREE.MeshBasicMaterial({ color: 0xff8e32, transparent: true, opacity: .83, depthWrite: false }));
    exhaust.name = 'sadar-exhaust'; exhaust.position.y = -.39;
    exhaust.rotation.z = Math.PI;
    mesh.add(exhaust);
    this.scene.add(mesh);
    this.specialistMissiles.push({ mesh, shooter, target, targetsPlayer, horde,
      travelled: 0, life: 0, lastDestination: target.position?.clone?.() ?? target.mesh.position.clone() });
  }

  updateSpecialistMissiles(delta) {
    const rule = SPECIALIST_ATTACKS.sadar;
    for (let i = this.specialistMissiles.length - 1; i >= 0; i--) {
      const missile = this.specialistMissiles[i];
      const target = missile.target, live = target?.hp > 0;
      if (live) missile.lastDestination.copy(target.position ?? target.mesh.position);
      const destination = missile.lastDestination.clone().add(new THREE.Vector3(0, 1.1, 0));
      const vector = destination.sub(missile.mesh.position);
      const remaining = vector.length(), step = Math.min(remaining, rule.missileSpeed * delta);
      missile.life += delta;
      const next = missile.mesh.position.clone().addScaledVector(vector.normalize(), step);
      const blocked = this.environment?.hasLineOfSight &&
        !this.environment.hasLineOfSight(missile.mesh.position, next);
      const exhausted = missile.travelled + step > rule.range || missile.life > 4;
      if (blocked || exhausted) {
        disposeObject(missile.mesh); this.specialistMissiles.splice(i, 1); continue;
      }
      missile.mesh.position.copy(next);
      missile.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vector);
      missile.travelled += step;
      if (remaining > step + .75) continue;
      // The projectile has reached its real, terrain-tested impact point.
      // Do not damage dead/disposed/friendly targets or through a final wall.
      const primary = target?.actor ?? target;
      if (live && battleHostile(this, missile.shooter, primary) &&
          (!this.environment?.hasLineOfSight ||
            this.environment.hasLineOfSight(missile.mesh.position,
              (target.position ?? target.mesh.position).clone().add(new THREE.Vector3(0, 1, 0))))) {
        if (missile.targetsPlayer) {
          target.takeDamage(rule.playerDamage, false, missile.shooter,
            { attackKind: 'explosive', blockable: false, parryable: false });
        } else if (target.isBattleNPC) target.takeDamage(rule.damage);
        else {
          target.hp -= rule.damage; target.lastDamageFaction = missile.shooter.factionId ?? 'uscm';
          if (target.hp <= 0) missile.horde?.defeatAlien?.(target,
            { cause: 'sadar', killerFaction: target.lastDamageFaction });
        }
      }
      applyBattleSplashDamage(this, missile.shooter, missile.mesh.position, {
        radius: rule.splashRadius, damage: rule.splashDamage, exclude: target
      });
      this.audioEngine?.playExplosion?.();
      disposeObject(missile.mesh); this.specialistMissiles.splice(i, 1);
    }
  }

  update(delta, player, horde) {
    if (!Number.isFinite(delta) || delta <= 0) return;
    this.time = (this.time ?? 0) + delta;
    if (this._calloutCooldown > 0) this._calloutCooldown = Math.max(0, this._calloutCooldown - delta);
    updateNPCShots(this, delta);
    this.updateSpecialistMissiles(delta);
    if (this.distressBeacon) { this.distressBeacon.life -= delta; if (this.distressBeacon.life <= 0) { disposeObject(this.distressBeacon.mesh); this.distressBeacon = null; } }
    if (this.airSupportPending) { this.airSupportTimer -= delta; if (this.airSupportTimer <= 0) { this.airSupportPending = false; if (horde) horde.checkMeleeHits({ origin: this.strafeCenter, radius: 7, damage: 180, type: 'gunship', killerFaction: this.factionId ?? 'uscm' }); } }
    for (const m of [...this.marines]) {
      updateImportedCompanion(m.mesh, delta);
      if (m.hp <= 0) { this.defeatCombatant(m, { cause: 'combat', killerFaction: m.lastDamageFaction }); continue; }
      // A paralyzed host must never walk to formation or start an attack
      // while its Facehugger is attached, even if its battle slot moved.
      if (m.isFacehuggerLatched) {
        m.facehuggerHold -= delta;
        if (m.facehuggerHold > 0) { releaseHostileAttack(this,m); continue; }
        m.isFacehuggerLatched = false;
      }
      if(maintainBattleFormation(this,m,delta,m.speed))continue;
      if (m.sourceVisualKind === 'medic' && m.battleUnitId && this.battleSimulation) {
        m.medicCooldown = Math.max(0, (m.medicCooldown ?? 0) - delta);
        if (m.medicCooldown <= 0) {
          // Only actual allocated human allies can receive a field treatment.
          // The simulation owns the two finite charges and persists their use.
          const patients = this.marines.filter(other => other !== m && other.battleUnitId &&
            other.factionId === m.factionId && other.hp > 0 && other.hp < other.maxHp &&
            !other.isDowned && !other.isRescueRecovering &&
            m.mesh.position.distanceToSquared(other.mesh.position) <= 100 &&
            (!this.environment?.hasLineOfSight || this.environment.hasLineOfSight(
              m.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
              other.mesh.position.clone().add(new THREE.Vector3(0, 1.6, 0)))));
          patients.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp ||
            a.mesh.position.distanceToSquared(m.mesh.position) - b.mesh.position.distanceToSquared(m.mesh.position));
          for (const patient of patients) {
            // The render-side HP and positions are authoritative for the
            // ongoing frame. Sync them before spending a finite treatment.
            if (!this.battleSimulation.syncUnit(m.battleUnitId, {
              hp: m.hp, position: [m.mesh.position.x, m.mesh.position.z] })) continue;
            if (!this.battleSimulation.syncUnit(patient.battleUnitId, {
              hp: patient.hp, position: [patient.mesh.position.x, patient.mesh.position.z] })) continue;
            const healed = this.battleSimulation.applyMedicHeal(m.battleUnitId, patient.battleUnitId);
            if (!healed) continue;
            patient.hp = healed.hp;
            m.medicCooldown = 6;
            this.audioEngine?.playMedicTreatment?.();
            break;
          }
          if (m.medicCooldown > 0) continue;
        }
      }
      if (m.sourceVisualKind === 'commtech' && m.battleUnitId && this.battleSimulation) {
        m.repairCooldown = Math.max(0, (m.repairCooldown ?? 0) - delta);
        if (m.repairCooldown <= 0) {
          const candidates = (this.combatActorsProvider?.() ?? []).filter(other =>
            other !== m && other?.battleUnitId && other.hp > 0 &&
            other.hp < other.maxHp && other.factionId === m.factionId &&
            !other.isBisected && !other.isDowned && !other.isRescueRecovering &&
            m.mesh.position.distanceToSquared(other.mesh.position) <= 64 &&
            (!this.environment?.hasLineOfSight || this.environment.hasLineOfSight(
              m.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
              other.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)))));
          candidates.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
          for (const patient of candidates) {
            const unit = this.battleSimulation.getUnit(patient.battleUnitId);
            if (unit?.species !== 'synthetic' && sourceUnitVisualKind(unit) !== 'exosuit') continue;
            if (!this.battleSimulation.syncUnit(m.battleUnitId,
              { hp: m.hp, position: [m.mesh.position.x, m.mesh.position.z] }) ||
                !this.battleSimulation.syncUnit(patient.battleUnitId,
              { hp: patient.hp, position: [patient.mesh.position.x, patient.mesh.position.z] })) continue;
            const repaired = this.battleSimulation.applyCommTechRepair(m.battleUnitId, patient.battleUnitId);
            if (!repaired) continue;
            patient.hp = repaired.hp;
            m.repairCooldown = 7;
            this.audioEngine?.playMedicTreatment?.();
            break;
          }
          if (m.repairCooldown <= 0) m.repairCooldown = .5;
          if (m.repairCooldown > 1) continue;
        }
      }
      let targetPlayer = null, targetPos = null, target = null, targetsPlayer = false;
      if (m.battleUnitId && this.battleSimulation) {
        target = selectBattleTarget(this, m, player, horde?.getActiveCombatants?.() ?? horde?.aliens ?? []);
        if (!target) { releaseHostileAttack(this, m); moveBattleOrder(this, m, delta, m.speed); continue; }
        targetPos = target.position; targetsPlayer = !target.isBattleNPC; targetPlayer = target;
      } else {
        targetPlayer = selectHostileTarget(this, m, player);
        let nearestDist = Infinity;
        for (const alien of horde?.aliens ?? []) { if (alien.hp <= 0) continue; const distance = m.mesh.position.distanceTo(alien.mesh.position); if (distance < nearestDist) { nearestDist = distance; target = alien; targetPos = alien.mesh.position; } }
        targetsPlayer = !targetPos;
        if (targetsPlayer) { if (!this.hostileToPlayers || !targetPlayer || targetPlayer.hp <= 0) { releaseHostileAttack(this, m); continue; } targetPos = targetPlayer.position; target = targetPlayer; }
      }
      m.shootCooldown = Math.max(0, (m.shootCooldown ?? 1.4) - delta); m.grenadeCooldown = Math.max(0, (m.grenadeCooldown ?? 7) - delta);
      const distance = targetPos.distanceTo(m.mesh.position);
      const access = this.environment?.getVerticalNavigationTarget?.(m.mesh.position, targetPos);
      const direction = (access ?? targetPos).clone().sub(m.mesh.position).setY(0), moveDistance = direction.length(); m.mesh.rotation.y = Math.atan2(direction.x, direction.z);
      const specialist = SPECIALIST_ATTACKS[m.sourceVisualKind];
      const range = specialist?.range ?? (m.type === 'flametrooper' ? 5 : 20);
      const stopping = specialist?.stopping ?? (m.type === 'flametrooper' ? 3.5 : 12);
      const covered = this.environment?.hasLineOfSight && !this.environment.hasLineOfSight(m.mesh.position.clone().add(new THREE.Vector3(0, 2, 0)), targetPos.clone().add(new THREE.Vector3(0, 1.6, 0)));
      m.tacticalState = humanFireTeamState(m, this.marines, this.time, distance, covered, { range, stopping });
      m.mesh.userData.tacticalState = m.tacticalState;
      if (m.tacticalState === 'withdraw') {
        // A wounded soldier creates a finite nine-unit gap, without healing,
        // discarding its identity or ignoring collision/navigation constraints.
        const away = m.mesh.position.clone().sub(targetPos).setY(0);
        if (away.lengthSq() < .01) away.set(1, 0, 0);
        const destination = m.mesh.position.clone().addScaledVector(away.normalize(), 10 - distance);
        moveSquadActor(this, m, destination, delta, m.speed * .75);
        releaseHostileAttack(this, m); m._npcPreparation = 0; continue;
      }
      if (m.tacticalState !== 'covering' && (distance > stopping || covered || access && distance > range)) { const step = access || covered ? Math.min(m.speed * delta, moveDistance || m.speed * delta) : Math.min(m.speed * delta, distance - stopping); const previous = m.mesh.position.clone(); m.mesh.position.addScaledVector(direction.normalize(), step); this.environment?.resolveAgentMovement?.(m.mesh.position, targetPos, step, .8, previous); }
      if (covered || distance > range) { releaseHostileAttack(this, m); m.pressureAction = null; continue; }
      if (!hasFriendlyFireLane(m, targetPos, this.marines)) {
        // Step out of a friendly silhouette instead of shooting through it.
        const side = m.squadRole === 'pointman' ? 1 : -1;
        const lane = m.mesh.position.clone().add(new THREE.Vector3(direction.z * side, 0, -direction.x * side).normalize().multiplyScalar(2));
        moveSquadActor(this, m, lane, delta, m.speed * .5);
        releaseHostileAttack(this, m); m._npcPreparation = 0; continue;
      }
      if (m.shootCooldown > 0) continue;
      const granted = targetsPlayer ? requestHostileAttack(this, m, targetPlayer, delta, { kind: 'ranged', windup: specialist?.windup ?? .8, recovery: specialist?.recovery ?? 1.5, duration: .3 })
        : !target.isBattleNPC || requestNPCStrike(m, target, delta, { windup: specialist?.windup ?? .6, recovery: specialist?.recovery ?? 1.45 });
      if (!granted) { if (targetsPlayer) syncHostileWarning(this, m); continue; }
      if (['sniper', 'sadar'].includes(m.sourceVisualKind) &&
          !this.battleSimulation?.consumeSpecialistAmmo(m.battleUnitId, m.sourceVisualKind)) {
        m.shootCooldown = .65; releaseHostileAttack(this, m); continue;
      }
      m.shootCooldown = specialist?.cooldown ?? (m.type === 'flametrooper' ? 1.65 : 1.45);
      if (m.sourceVisualKind === 'sadar') {
        this.queueSadarMissile(m, target, targetsPlayer, horde);
        (this.audioEngine?.playMissileLaunch ?? this.audioEngine?.playPulseRifleBurst)?.call(this.audioEngine);
        releaseHostileAttack(this, m);
        continue;
      }
      const shotSound = m.sourceVisualKind === 'sniper' ? this.audioEngine?.playSniperRifleShot
        : m.sourceVisualKind === 'medic' ? this.audioEngine?.playPistolShot
        : m.sourceVisualKind === 'commtech' ? this.audioEngine?.playSMGBurst
        : null;
      if (m.type === 'flametrooper') (this.audioEngine?.playFlamethrowerBurn ?? this.audioEngine?.playFlamethrowerRoar ?? this.audioEngine?.playAcidSizzle)?.call(this.audioEngine);
      else (shotSound ?? this.audioEngine?.playPulseRifleBurst ?? this.audioEngine?.playPlasmaShot)?.call(this.audioEngine);
      if ((this._calloutCooldown ?? 0) <= 0 && this.ui?.showAnnouncement) {
        const isGuard = m.affiliation === 'us_national_guard';
        const lines = isGuard
          ? [
              'GARDE NATIONALE : « Contact visuel dans le secteur ! Ouvrez le feu ! »',
              'GARDE NATIONALE : « Tenez le périmètre — repli civil en cours ! »'
            ]
          : [
              'ESCADRON USCM : « Signal sur le détecteur de mouvement ! Feu de couverture ! »',
              'ESCADRON USCM : « Contacts multiples ! Tenez le couloir en binôme ! »',
              'ESCADRON USCM : « Courtes rafales contrôlées — couvrez les flancs ! »'
            ];
        this._calloutIdx = ((this._calloutIdx ?? -1) + 1) % lines.length;
        this._calloutCooldown = 15;
        this.ui.showAnnouncement(lines[this._calloutIdx]);
      }
      // M240 Incinerator fire is thermal fire (isAcid = false), never Xenomorph molecular acid
      if (targetsPlayer) targetPlayer.takeDamage(specialist?.playerDamage ?? (m.type === 'flametrooper' ? 12 : 9),
        false, m, { attackKind: m.type === 'flametrooper' ? 'fire' : 'ballistic', blockable: false, parryable: false });
      else if (target.isBattleNPC) target.takeDamage(specialist?.damage ?? m.damage);
      else {
        let dmg = specialist?.damage ?? m.damage;
        if (m.type === 'flametrooper') {
          // Aliens (1986) Canon: M240 napalm fire cauterizes Xenomorph regeneration & melts frontal carapace shields
          target.regenActive = false;
          target.isFrontalShielded = false;
        } else if (target.isFrontalShielded && target.mesh?.quaternion) {
          // Crusher frontal chitin deflects 75% of frontal 10mm ballistic rifle rounds
          const toward = m.mesh.position.clone().sub(target.mesh.position).setY(0).normalize();
          const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(target.mesh.quaternion);
          if (toward.dot(forward) > 0.4) dmg *= 0.25;
        }
        target.hp -= dmg;
        target.lastDamageFaction = m.factionId ?? 'uscm';
        if (target.hp <= 0) horde.defeatAlien?.(target, { cause: m.type, killerFaction: target.lastDamageFaction });
      }
      emitNPCShot(this, m.mesh.position.clone().add(new THREE.Vector3(0, 2, 0)),
        targetPos.clone().add(new THREE.Vector3(0, 1.6, 0)), m.type === 'flametrooper' ? 'fire' : 'ballistic');
      syncHostileWarning(this, m);
    }
    if (this.sentryGun?.ammo > 0) {
      const target = (horde?.aliens ?? []).filter(a => a.hp > 0 && this.sentryGun.mesh.position.distanceTo(a.mesh.position) <= this.sentryGun.range).sort((a,b) => this.sentryGun.mesh.position.distanceToSquared(a.mesh.position) - this.sentryGun.mesh.position.distanceToSquared(b.mesh.position))[0];
      this.sentryGun.fireCooldown = Math.max(0, this.sentryGun.fireCooldown - delta);
      const clear = target && (!this.environment?.hasLineOfSight || this.environment.hasLineOfSight(this.sentryGun.mesh.position.clone().add(new THREE.Vector3(0,1.2,0)), target.mesh.position.clone().add(new THREE.Vector3(0,1.6,0))));
      if (clear && this.sentryGun.fireCooldown <= 0) { this.sentryGun.fireCooldown = .35; const rounds = Math.min(4, this.sentryGun.ammo); this.sentryGun.ammo -= rounds; target.hp -= this.sentryGun.damage * rounds; this.audioEngine?.playSentryGunBurst?.(); if (target.hp <= 0) horde.defeatAlien?.(target, { cause: 'sentry', killerFaction: this.factionId ?? 'uscm' }); }
    }
  }

  spawnSentryGun(pos) {
    if (this.sentryGun) {
      disposeObject(this.sentryGun.mesh);
    }
    const mesh = this.createSentryGunMesh();
    mesh.position.copy(pos);
    this.scene.add(mesh);

    this.sentryGun = {
      mesh,
      ammo: 500,
      fireCooldown: 0,
      range: 26,
      damage: 18
    };
  }


  createSentryGunMesh() {
    const group = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 });

    // Tripod Base
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 6), metalMat);
      const angle = (i / 3) * Math.PI * 2;
      leg.position.set(Math.cos(angle) * 0.5, 0.6, Math.sin(angle) * 0.5);
      leg.rotation.z = Math.cos(angle) * 0.35;
      leg.rotation.x = Math.sin(angle) * 0.35;
      group.add(leg);
    }

    // Central Swivel Mount
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.6, 8), darkMat);
    mount.position.y = 1.2;
    group.add(mount);

    // Twin Rotating Machine Gun Receiver
    const gunBox = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 1.2), darkMat);
    gunBox.position.set(0, 1.5, 0);
    group.add(gunBox);

    // Dual Barrels
    for (let b = -1; b <= 1; b += 2) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), metalMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(b * 0.15, 1.5, 0.9);
      group.add(barrel);
    }

    // Ammo Drum Magazine
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.35, 12), metalMat);
    drum.position.set(0, 1.2, -0.4);
    group.add(drum);

    const details = new THREE.Group();
    details.position.y = 1.5;
    addSentryMechanicalDetails(details);
    group.add(details);
    return group;
  }


  clearSquad() {
    clearNPCShots(this);
    for (const missile of this.specialistMissiles) disposeObject(missile.mesh);
    this.specialistMissiles = [];
    if (this.distressBeacon) disposeObject(this.distressBeacon.mesh); this.distressBeacon = null; this.airSupportPending = false; this.beaconTriggered = false;
    this.marines.forEach(m => { releaseHostileAttack(this, m); disposeObject(m.mesh); });
    this.marines = [];
    if (this.sentryGun) {
      disposeObject(this.sentryGun.mesh);
      this.sentryGun = null;
    }
  }
  deployDistressBeacon(position) {
    if (!position?.isVector3 || this.beaconTriggered) return false;
    this.beaconTriggered = true;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(.18, .24, .6, 12), new THREE.MeshStandardMaterial({ color: 0x2b4434, roughness: .6 }));
    mesh.position.copy(position).setY(.3); this.scene.add(mesh); this.distressBeacon = { mesh, life: 12 };
    this.audioEngine?.playDistressBeaconPing?.();
    return true;
  }

  triggerGunshipStrafe(position) {
    if (!position?.isVector3 || this.airSupportPending) return false;
    this.strafeCenter = position.clone(); this.airSupportTimer = 2.5; this.airSupportPending = true;
    this.audioEngine?.playCheyenneFlyby?.(); return true;
  }

  spawnBattleUnit(unit, group) {
    const existing = this.marines.find(actor => actor.battleUnitId === unit.id); if (existing) return existing;
    if (!['marine','human','smartgunner','flametrooper'].includes(unit.actorType)) throw new RangeError(`Unsupported detailed human profile: ${unit.actorType}`);
    const weaponKind = ['flametrooper', 'smartgunner'].includes(unit.actorType) ? unit.actorType : 'marine';
    const sourceVisualKind = sourceUnitVisualKind(unit);
    // Visual role can change without mutating the persistent strategic
    // actorType or claiming that its specialist ability is implemented.
    const heavyFrame = sourceVisualKind === 'exosuit';
    const actor = { mesh: this.createMarineMesh(sourceVisualKind ?? weaponKind, faceOf(unit.id)), type: weaponKind,
      sourceVisualKind, squadRole: humanSquadRole(unit, group), visualFidelity1to1Verified: false,
      damage: heavyFrame ? SPECIALIST_ATTACKS.exosuit.damage : weaponKind === 'flametrooper' ? 35 : 20,
      speed: heavyFrame ? 5.0 : 8, radius: heavyFrame ? 1.12 : .8,
      shootCooldown: 1.5, grenadeCooldown: 7 };
    if (unit.infection) attachHostParasiteVisual(actor.mesh);
    if (!battleBody('gear:commander:colonial') && usesOfficerModel(unit, this.battleSimulation?.profiles?.get(unit.profileId))) attachImportedCompanion(actor.mesh, 'uscm_officer', { height: 3.44 });
    this.marines.push(applyBattleUnit(this, actor, unit, group)); return actor;
  }

  despawnBattleUnit(unitOrId) { return despawnBattleActor(this, this.marines, unitOrId); }



  defeatCombatant(actor, details = {}) {
    if (!actor) return null;
    if (actor.mesh?.position) this.particles?.emitHumanBlood?.(actor.mesh.position, 14);
    const event = recordCombatDeath(this, actor, { kind: actor.type ?? 'marine', ...details });
    actor.hp = 0; releaseHostileAttack(this, actor); const index = this.marines.indexOf(actor); if (index >= 0) this.marines.splice(index, 1);
    if (!actor._combatDisposed) { disposeObject(actor.mesh, this.sharedResources); actor._combatDisposed = true; } if (event) this.onDefeated?.(event); return event;
  }


}
