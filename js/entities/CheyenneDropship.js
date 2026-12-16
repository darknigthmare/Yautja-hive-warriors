/* UD-4L Cheyenne Dropship Air Support & Napalm Bombing Run (Aliens 1986 Lore) */

import * as THREE from 'three';
import { createDropshipModel, createHelicopterModel } from '../graphics/SupportModels.js';
import { AIR_SUPPORT_PROFILES } from '../data/EraSupport.js';
import { disposeObject } from '../engine/SceneResources.js';
import { FiniteSupportPolicy, createSupportCombatant, supportDestroyedEvent } from '../engine/FiniteSupportPolicy.js';

export class CheyenneDropship {
  constructor(scene, audioEngine, particles) {
    this.scene = scene;
    this.audioEngine = audioEngine;
    this.particles = particles;
    this.shipMesh = null;
    this.isFlying = false;
    this.flightProgress = 0;
    this.napalmPools = [];
    this.pendingStrikes = [];
    this.microRockets = [];
    this.elapsed = 0;
    // The air slot keeps the 'cheyenne' policy key (saves, HUD); its aircraft follows the location's era.
    this.profile = AIR_SUPPORT_PROFILES.cheyenne;
    this.maxHp = this.profile.maxHp;
    this.policy = new FiniteSupportPolicy('cheyenne', { maxHp: this.maxHp, ammunition: { ...this.profile.ammunition } });
    this.flightCooldown = 0;
    this.lastPosition = new THREE.Vector3();
    this.combatant = createSupportCombatant(this, { kind: 'cheyenne', radius: 4.5, airborne: true });
  }

  get hp() { return this.policy.hp; }
  beginMission(context) {
    const profile = context?.airProfile ?? AIR_SUPPORT_PROFILES.cheyenne;
    if (profile.id !== this.profile.id) {
      this.clear(); this.profile = profile; this.maxHp = profile.maxHp;
      this.policy = new FiniteSupportPolicy('cheyenne', { maxHp: this.maxHp, ammunition: { ...profile.ammunition } });
    }
    const answer = this.policy.beginMission(context);
    if (answer.newMission) { this.clear(); this.flightCooldown = 0; }
    else if (!answer.accepted) this.clear();
    return answer;
  }
  isSupportActive() { return this.isFlying && !!this.shipMesh && this.policy.available; }
  getCombatant() { return this.isSupportActive() ? this.combatant : null; }
  getSupportState() { return { ...this.policy.getState(), flying: this.isFlying, cooldown: this.flightCooldown,
    // A location without human air support names the slot, not the USCM aircraft.
    profile: this.profile.id, label: this.policy.context?.allowedKinds && !this.policy.context.airProfile ? 'APPUI AÉRIEN' : this.profile.label,
    limits: { ...this.policy.limits } }; }
  takeDamage(amount, source) {
    if (!this.isSupportActive()) return 0;
    const dealt = this.policy.damage(amount);
    if (dealt && this.hp === 0) { this.clear(); this.policy.context?.onDestroyed?.(supportDestroyedEvent('cheyenne', source)); }
    return dealt;
  }
  serialize() { return { version: 1, policy: this.policy.serialize(), cooldown: this.flightCooldown,
    position: (this.shipMesh?.position ?? this.lastPosition).toArray(), wasFlying: this.isFlying }; }
  restore(state) {
    if (!state || state.version !== 1 || typeof state.wasFlying !== 'boolean' || !Number.isFinite(state.cooldown) || state.cooldown < 0 || state.cooldown > 4 ||
      !Array.isArray(state.position) || state.position.length !== 3 || !state.position.every(Number.isFinite) || !this.policy.restore(state.policy)) return false;
    // Reserved ordnance stays spent. Interrupted sorties are cancelled instead
    // of replaying impacts that may already have occurred before the save.
    const cooldown = Math.max(this.flightCooldown, state.cooldown); this.clear();
    this.flightCooldown = cooldown; this.lastPosition.fromArray(state.position); return true;
  }

  triggerAirstrike(playerPos, horde) {
    if (!playerPos?.isVector3 || ![playerPos.x, playerPos.y, playerPos.z].every(Number.isFinite)) return this.policy.refuse('invalid');
    if (this.isFlying || this.flightCooldown > 0) return this.policy.refuse('busy');
    const napalmCount = Math.min(this.profile.perSortie.napalm, this.policy.remaining.napalm);
    const napalmTargets = Array.from({ length: napalmCount }, (_, b) => new THREE.Vector3(playerPos.x + (b - 1.5) * 8, .05, playerPos.z + (b - 1.5) * 10));
    const rocketTargets = Array.from({ length: this.profile.perSortie.rockets }, (_, rocket) => playerPos.clone().add(new THREE.Vector3((rocket % 3 - 1) * 3, 0, (Math.floor(rocket / 3) - .5) * 4)));
    // Every impact footprint needs an explicit open sky check. Missing/throwing
    // callbacks fail closed; a bare level name does not establish access.
    for (const target of [playerPos, ...napalmTargets, ...rocketTargets]) {
      const access = this.policy.airAccess(target); if (!access.accepted) return access;
    }
    const accepted = this.policy.spend({ sorties: 1, rockets: this.profile.perSortie.rockets, napalm: napalmCount });
    if (!accepted.accepted) return accepted;

    if (this.shipMesh) {
      disposeObject(this.shipMesh);
    }

    const shipGroup = this.profile.model === 'dropship' ? createDropshipModel() : createHelicopterModel(this.profile.model);

    // Start 100m behind and 22m altitude
    shipGroup.position.set(playerPos.x - 20, 22, playerPos.z - this.profile.speed * 1.4);
    this.scene.add(shipGroup);
    this.shipMesh = shipGroup;
    this.lastPosition.copy(shipGroup.position);

    this.isFlying = true;
    this.flightProgress = 0;
    this.flightCooldown = 4;

    if (this.audioEngine && this.audioEngine.playDropshipFlyby) {
      this.audioEngine.playDropshipFlyby();
    }

    // Snapshot the target; queued strikes advance with the game, not wall-clock timers.
    this.pendingStrikes.push({ time: 1.2, kind: 'rocket', pos: playerPos.clone(), targets: rocketTargets, horde });
    for (let b = 0; b < napalmTargets.length; b++) {
      this.pendingStrikes.push({ time: 0.7 + b * 0.45, kind: 'napalm',
        pos: napalmTargets[b], horde });
    }
    return accepted;
  }

  spawnNapalmInferno(pos, horde) {
    if (!this.isSupportActive() || !pos?.isVector3 || ![pos.x, pos.y, pos.z].every(Number.isFinite) || !this.policy.airAccess(pos).accepted || !this.policy.spend({ napalm: 1 }).accepted) return false;
    return this._spawnNapalmInferno(pos, horde);
  }

  _spawnNapalmInferno(pos, horde) {
    if (this.audioEngine && this.audioEngine.playNapalmBarrage) {
      this.audioEngine.playNapalmBarrage();
    }

    // Fiery pool mesh
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff3700,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const poolGeo = new THREE.CircleGeometry(3.8, 16);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMesh = new THREE.Mesh(poolGeo, flameMat);
    poolMesh.position.copy(pos);
    this.scene.add(poolMesh);

    // Vertical flickering flame pillar
    const flameCoreGeo = new THREE.CylinderGeometry(0.5, 2.8, 2.5, 8);
    const flameCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      transparent: true,
      opacity: 0.75,
      depthWrite: false
    });
    const coreMesh = new THREE.Mesh(flameCoreGeo, flameCoreMat);
    coreMesh.position.set(pos.x, 1.25, pos.z);
    this.scene.add(coreMesh);

    if (this.particles) {
      this.particles.emitSparks(pos, 15);
    }

    this.napalmPools.push({
      poolMesh,
      coreMesh,
      pos: pos.clone(),
      life: 7.5,
      damage: 70
    });

    // Immediate incendiary blast damage (thermal fire cauterizes Xenomorph regeneration & frontal shields)
    if (horde) {
      horde.checkMeleeHits({
        origin: pos,
        radius: 4.5,
        damage: 180,
        type: 'incendiary', killerFaction: this.policy.context?.factionId ?? 'player_clan'
      });
    }
    return true;
  }

  update(delta, horde = null) {
    if (!Number.isFinite(delta) || delta <= 0) return;
    this.flightCooldown = Math.max(0, this.flightCooldown - delta);
    if (!this.policy.permission().accepted && (this.isFlying || this.pendingStrikes.length || this.microRockets.length || this.napalmPools.length)) this.clear();
    this.elapsed += delta;
    for (let i = this.pendingStrikes.length - 1; i >= 0; i--) {
      const strike = this.pendingStrikes[i];
      strike.time -= delta;
      if (strike.time > 0) continue;
      this.pendingStrikes.splice(i, 1);
      const targets = horde || strike.horde;
      if (!this.isSupportActive()) continue;
      if (strike.kind === 'napalm') { if (this.policy.airAccess(strike.pos).accepted) this._spawnNapalmInferno(strike.pos, targets); }
      else for (const [rocket, target] of strike.targets.entries()) {
        if (this.policy.airAccess(target).accepted) this._launchMicroRocket(rocket % 2 ? 4 : -4, target, targets);
      }
    }
    for (let i = this.microRockets.length - 1; i >= 0; i--) {
      const rocket = this.microRockets[i], distance = rocket.mesh.position.distanceTo(rocket.target);
      rocket.life -= delta; const step = Math.min(distance, rocket.speed * delta);
      rocket.mesh.position.addScaledVector(rocket.dir, step);
      if (distance <= step + .05) {
        if (this.policy.airAccess(rocket.target).accepted) (horde ?? rocket.horde)?.checkMeleeHits({ origin: rocket.target, radius: 3.8, damage: 210, type: 'incendiary', killerFaction: this.policy.context?.factionId ?? 'player_clan' });
        this.particles?.emitSparks?.(rocket.target, 12); disposeObject(rocket.mesh); this.microRockets.splice(i, 1);
      } else if (rocket.life <= 0) { disposeObject(rocket.mesh); this.microRockets.splice(i, 1); }
    }
    // 1. Dropship Flight Trajectory
    if (this.isFlying && this.shipMesh) {
      this.shipMesh.position.z += this.profile.speed * delta;
      this.shipMesh.userData.mainRotor?.rotateY(delta * 38); this.shipMesh.userData.tailRotor?.rotateX(delta * 60);
      this.lastPosition.copy(this.shipMesh.position);
      this.flightProgress += delta;

      if (this.flightProgress >= 4.0) {
        disposeObject(this.shipMesh);
        this.shipMesh = null;
        this.isFlying = false;
      }
    }

    // 2. Active Napalm Burning Hazards Update
    for (let i = this.napalmPools.length - 1; i >= 0; i--) {
      const p = this.napalmPools[i];
      const burnStep = Math.min(delta, p.life); p.life -= delta;

      // Flame flicker animation
      p.poolMesh.material.opacity = 0.65 + Math.sin((this.elapsed * 1000) * 0.015) * 0.2;
      p.coreMesh.scale.set(
        1.0 + Math.sin((this.elapsed * 1000) * 0.02) * 0.15,
        1.0 + Math.cos((this.elapsed * 1000) * 0.02) * 0.2,
        1.0 + Math.sin((this.elapsed * 1000) * 0.02) * 0.15
      );

      // Continuous incendiary burn damage (thermal flame cauterizes Xenomorph regen & carapace)
      if (horde) {
        horde.checkMeleeHits({
          origin: p.pos,
          radius: 3.8,
          damage: p.damage * burnStep,
          type: 'flame', killerFaction: this.policy.context?.factionId ?? 'player_clan'
        });
      }

      if (p.life <= 0) {
        disposeObject(p.poolMesh);
        disposeObject(p.coreMesh);
        this.napalmPools.splice(i, 1);
      }
    }
  }

  clear() {
    for (const rocket of this.microRockets) disposeObject(rocket.mesh);
    this.microRockets = []; this.elapsed = 0;
    this.pendingStrikes = [];
    this.isFlying = false;
    this.flightProgress = 0;
    if (this.shipMesh) {
      this.lastPosition.copy(this.shipMesh.position);
      disposeObject(this.shipMesh);
      this.shipMesh = null;
      this.isFlying = false;
    }
    this.napalmPools.forEach(p => {
      disposeObject(p.poolMesh);
      disposeObject(p.coreMesh);
    });
    this.napalmPools = [];
  }

  fireMicroRocket(podXOffset, targetPos, horde) {
    if (!this.isSupportActive() || !Number.isFinite(podXOffset) || !targetPos?.isVector3 || ![targetPos.x, targetPos.y, targetPos.z].every(Number.isFinite) || !this.policy.airAccess(targetPos).accepted || !this.policy.spend({ rockets: 1 }).accepted) return false;
    return this._launchMicroRocket(podXOffset, targetPos, horde);
  }

  _launchMicroRocket(podXOffset, targetPos, horde) {
    if (!this.isSupportActive() || !targetPos?.isVector3) return false;

    const startPos = this.shipMesh.position.clone().add(new THREE.Vector3(podXOffset, 0.8, 1.0));
    const rocketGroup = new THREE.Group();

    // Missile Body
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.4, 6), bodyMat);
    body.rotation.x = Math.PI / 2;
    rocketGroup.add(body);

    // High-Explosive Warhead Tip
    const tipMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.45, 6), tipMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 0, 0.8);
    rocketGroup.add(tip);

    // Blazing Rocket Exhaust Plume
    const exhaustMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    const exhaust = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.6, 6), exhaustMat);
    exhaust.rotation.x = -Math.PI / 2;
    exhaust.position.set(0, 0, -0.9);
    rocketGroup.add(exhaust);

    rocketGroup.position.copy(startPos);
    rocketGroup.lookAt(targetPos);
    this.scene.add(rocketGroup);

    if (this.audioEngine && this.audioEngine.playLauncherWhoosh) {
      this.audioEngine.playLauncherWhoosh();
    } else if (this.audioEngine && this.audioEngine.playFlechetteVolleyLaunch) {
      this.audioEngine.playFlechetteVolleyLaunch();
    }

    const dir = targetPos.clone().sub(startPos).normalize();
    this.microRockets.push({
      mesh: rocketGroup,
      dir,
      target: targetPos.clone(),
      horde,
      speed: 52.0,
      life: 2.5
    });
    return true;
  }
}
