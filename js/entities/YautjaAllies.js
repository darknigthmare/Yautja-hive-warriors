/* Allied Yautja Honor Guard AI Squad Manager */

import * as THREE from 'three';
import { applyBattleUnit, despawnBattleActor, selectBattleTarget, battleHostile, moveBattleOrder, requestNPCStrike, maintainBattleFormation } from '../engine/BattleActorSupport.js';
import { recordCombatDeath } from '../engine/CombatEvents.js';
import { createClanOfficerModel, createHonorGuardModel } from '../graphics/SupportModels.js';
import { bodyVariant } from '../graphics/BattleBodies.js';
import { decorateClanOfficer } from '../graphics/PackMarks.js';
import { updateClanHunterVisual } from '../graphics/ClanHunterModel.js';
import { releaseHostileAttack, requestHostileAttack } from '../engine/HostilePressure.js';
import { disposeObject } from '../engine/SceneResources.js';
import { updateImportedCompanion } from '../graphics/ImportedCompanion.js';

export class YautjaAlliesManager {
  constructor(scene, audioEngine) {
    this.scene = scene;
    this.audioEngine = audioEngine;
    this.allies = [];
  }


  spawnSquad(playerPos, count = 3) {
    this.clearSquad();
    for (let i = 0; i < count; i++) {
      const group = createHonorGuardModel(i);
      const offset = new THREE.Vector3((i - 1) * 4.5, 0, (Math.random() - 0.5) * 4);
      group.position.copy(playerPos).add(offset);
      this.scene.add(group);
      this.allies.push({ mesh: group, hp: 950, maxHp: 950, moveSpeed: 14.5,
        damage: 110, radius: 1.3, attackTimer: 0, plasmaCooldown: 2.5 + Math.random() * 2.0 });
    }
  }


  clearSquad() {
    this.allies.forEach(a => disposeObject(a.mesh));
    this.allies = [];
  }


  update(delta, playerPos, horde) {
    if (!Number.isFinite(delta) || delta <= 0) return;
    this.time = (this.time ?? 0) + delta;
    for (const ally of [...this.allies]) {
      updateImportedCompanion(ally.mesh, delta);
      if (ally.hp <= 0) { this.defeatCombatant(ally, { cause: 'combat', killerFaction: ally.lastDamageFaction }); continue; }
      if (ally.isDowned || ally.isRescueRecovering) { releaseHostileAttack(this, ally); ally._npcPreparation = 0; continue; }
      if(maintainBattleFormation(this,ally,delta,ally.moveSpeed))continue;
      let target = null;
      if (ally.battleUnitId && this.battleSimulation) target = selectBattleTarget(this, ally, [], horde?.getActiveCombatants?.() ?? horde?.aliens ?? []);
      else {
        const nearest = (horde?.aliens ?? []).filter(actor => actor?.mesh && actor.hp > 0 && !actor.isBurrowed && !actor.isLatched && actor.mesh.position.distanceTo(ally.mesh.position) < 25).sort((a,b) => a.mesh.position.distanceToSquared(ally.mesh.position) - b.mesh.position.distanceToSquared(ally.mesh.position))[0];
        if (nearest) target = selectBattleTarget(this, ally, [], [nearest]);
      }
      if (!target) {
        if (ally.battleUnitId) { moveBattleOrder(this, ally, delta, ally.moveSpeed); continue; }
        const vertical = this.environment?.getVerticalNavigationTarget?.(ally.mesh.position, playerPos);
        const destination = vertical ?? playerPos;
        const direction = destination.clone().sub(ally.mesh.position).setY(0), distance = direction.length();
        if (vertical || distance > 6) { const previous = ally.mesh.position.clone(), step = Math.min(ally.moveSpeed * delta, Math.max(0, distance - (vertical ? 0 : 6))); if (step > 0) ally.mesh.position.addScaledVector(direction.normalize(), step); this.environment?.resolveAgentMovement?.(ally.mesh.position, destination, step, ally.radius, previous); }
        continue;
      }
      const vertical = this.environment?.getVerticalNavigationTarget?.(ally.mesh.position, target.position);
      const destination = vertical ?? target.position;
      const direction = destination.clone().sub(ally.mesh.position).setY(0), walkingDistance = direction.length();
      const distance = ally.mesh.position.distanceTo(target.position);
      if (this.environment?.hasLineOfSight && !this.environment.hasLineOfSight(ally.mesh.position.clone().add(new THREE.Vector3(0,1.8,0)), target.position.clone().add(new THREE.Vector3(0,1.5,0)))) {
        releaseHostileAttack(this, ally); ally._npcPreparation = 0;
        const previous = ally.mesh.position.clone();
        if (walkingDistance > .1) ally.mesh.position.addScaledVector(direction.normalize(), Math.min(ally.moveSpeed * delta, walkingDistance));
        this.environment.resolveAgentMovement?.(ally.mesh.position, destination, ally.moveSpeed * delta, ally.radius, previous); continue;
      }
      ally.attackTimer = Math.max(0, ally.attackTimer - delta); ally.plasmaCooldown = Math.max(0, ally.plasmaCooldown - delta);
      ally.mesh.rotation.y = Math.atan2(direction.x, direction.z);
      const ranged = ally.companionAllowsPlasma!==false && distance >= 6 && distance <= 22 && ally.plasmaCooldown <= 0;
      if ((vertical || distance > 2.2) && !ranged) { const previous = ally.mesh.position.clone(), step = Math.min(ally.moveSpeed * delta, Math.max(0, walkingDistance - (vertical ? 0 : 2.2))); if (step > 0) ally.mesh.position.addScaledVector(direction.normalize(), step); this.environment?.resolveAgentMovement?.(ally.mesh.position, destination, step, ally.radius, previous); }
      if (!ranged && (vertical || distance > 3 || Math.abs(target.position.y - ally.mesh.position.y) > 2.2 || ally.attackTimer > 0)) continue;
      const granted = target.isBattleNPC ? requestNPCStrike(ally, target, delta, { windup: .65, recovery: 1.1 })
        : requestHostileAttack(this, ally, target, delta, { kind: ranged ? 'ranged' : 'melee', windup: ranged ? 1.1 : .85, recovery: 1.6, duration: .35 });
      if (!granted) continue;
      if (ranged) {
        ally.plasmaCooldown = 4;
        this.audioEngine?.playPlasmaShot?.();
        const rawTarget = target.actor ?? target;
        if (rawTarget?.regenActive) rawTarget.regenActive = false;
        if (rawTarget?.isFrontalShielded) rawTarget.isFrontalShielded = false;
      } else {
        ally.attackTimer = .95;
        this.audioEngine?.playSlash?.();
      }
      const before = target.hp;
      target.takeDamage(ranged ? 60 : ally.damage, false, ally, { attackKind: ranged ? 'plasma' : 'melee', blockable: !ranged, parryable: !ranged });
      // A named companion's kills are tallied for the end-of-hunt count (Ascension rivalry with Harek).
      if (before > 0 && !(target.hp > 0)) this.onAllyKill?.(ally);
    }
  }

  // Called once by the main frame after bridge/environment/vehicle corrections.
  // update() can attempt movement that collision subsequently cancels: sampling
  // there would generate footsteps against a wall or a convoy.
  updateVisuals(delta) {
    if (!Number.isFinite(delta) || delta <= 0) return;
    for (const ally of this.allies) updateClanHunterVisual(ally, delta);
  }

  spawnBattleUnit(unit, group) {
    const existing = this.allies.find(actor => actor.battleUnitId === unit.id); if (existing) return existing;
    if (!['yautja','honor_guard','clan_hunter','bad_blood'].includes(unit.actorType)) throw new RangeError(`Unsupported detailed clan profile: ${unit.actorType}`);
    const sculpted = unit.officer === true ? createClanOfficerModel() : null;
    const actor = { mesh: sculpted ?? createHonorGuardModel(bodyVariant('yautja', unit.id)), type: unit.actorType === 'bad_blood' ? 'bad_blood' : 'clan_hunter', moveSpeed: 12,
      damage: 55, radius: 1.3, attackTimer: 1, plasmaCooldown: 3 };
    if (unit.officer === true && !sculpted) decorateClanOfficer(actor.mesh);
    this.allies.push(applyBattleUnit(this, actor, unit, group)); return actor;
  }

  despawnBattleUnit(unitOrId) { return despawnBattleActor(this, this.allies, unitOrId); }



  defeatCombatant(actor, details = {}) {
    if (!actor) return null;
    if (this.rescueSystem?.tryDown(actor, details)) { releaseHostileAttack(this, actor); actor._npcPreparation = 0; return null; }
    const event = recordCombatDeath(this, actor, { kind: actor.type ?? 'yautja', ...details });
    this.rescueSystem?.onActorDeath(actor, details);
    actor.hp = 0; releaseHostileAttack(this, actor); const index = this.allies.indexOf(actor); if (index >= 0) this.allies.splice(index, 1);
    if (!actor._combatDisposed) { disposeObject(actor.mesh, this.sharedResources); actor._combatDisposed = true; } if (event) this.onDefeated?.(event); return event;
  }


}
