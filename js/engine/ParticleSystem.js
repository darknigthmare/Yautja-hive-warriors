/* 3D Particle Emitter System (Blood, Acid, Plasma Sparks & Damage Popups) */

import * as THREE from 'three';
import { disposeObject } from './SceneResources.js';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.popups = [];
    this.decals = [];
    this.maxParticles = 500;
    this.maxDecals = 40;

    // Shared Particle Geometries & Materials
    this.bloodGeo = new THREE.SphereGeometry(0.12, 4, 4);

    this.acidMat = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
    // Luminescent neon phosphorescent bio-fluid with high emission
    this.yautjaBloodMat = new THREE.MeshBasicMaterial({ color: 0x1aff00 });
    this.syntheticFluidMat = new THREE.MeshBasicMaterial({ color: 0xf5f5fa });
    this.humanBloodMat = new THREE.MeshBasicMaterial({ color: 0x8a0303 });
    this.acidSmokeMat = new THREE.MeshBasicMaterial({ color: 0x84cc16, transparent: true, opacity: 0.55 });
    this.explosionMat = new THREE.MeshBasicMaterial({ color: 0xff6a00 });
    this.sporeMat = new THREE.MeshBasicMaterial({ color: 0xcbd5c0, transparent: true, opacity: 0.6 });
    this.smokeMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 });
    this.sparkMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
    this.goldMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    this.steamMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
    this.cryoMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72 });
    this.ionicMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
    this.finisherMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  }

  emitBlood(pos, count = 12, isAcid = true) {
    const mat = isAcid ? this.acidMat : this.yautjaBloodMat;

    count = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.bloodGeo, mat);
      mesh.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8 + 1.2,
        (Math.random() - 0.5) * 0.8
      ));
      this.scene.add(mesh);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        Math.random() * 8 + 3,
        (Math.random() - 0.5) * 12
      );

      this.particles.push({
        mesh: mesh,
        velocity: vel,
        life: 0.6,
        maxLife: 0.6
      });
    }
  }

  emitYautjaPhosphorBlood(pos, count = 15) {
    count = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.bloodGeo, this.yautjaBloodMat);
      mesh.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.5,
        1.5 + (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5
      ));
      this.scene.add(mesh);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        Math.random() * 6 + 2,
        (Math.random() - 0.5) * 14
      );

      this.particles.push({
        mesh: mesh,
        velocity: vel,
        life: 0.8,
        maxLife: 0.8,
        isYautjaGlow: true
      });
    }

    // Leave a persistent glowing green bio-splatter stain on the terrain
    const stainGeo = new THREE.CircleGeometry(0.4 + Math.random() * 0.3, 8);
    stainGeo.rotateX(-Math.PI / 2);
    const stainMat = new THREE.MeshBasicMaterial({
      color: 0x22ff00,
      transparent: true,
      opacity: 0.85
    });
    const stain = new THREE.Mesh(stainGeo, stainMat);
    stain.position.set(pos.x + (Math.random() - 0.5) * 0.8, 0.03, pos.z + (Math.random() - 0.5) * 0.8);
    this.scene.add(stain);

    this.addDecal([stain], 8, 1.7);
  }

  emitAlienBloodSpurt(pos, count = 18) {
    if (!pos) return;
    this.emitBlood(pos, count, true);
    const smokeCount = Math.min(6, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < smokeCount; i++) {
      const puff = new THREE.Mesh(this.bloodGeo, this.acidSmokeMat);
      puff.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.4 + Math.random() * 0.5, (Math.random() - 0.5) * 0.7));
      this.scene.add(puff);
      this.particles.push({
        mesh: puff,
        velocity: new THREE.Vector3((Math.random() - 0.5) * 2.2, 2.5 + Math.random() * 2.5, (Math.random() - 0.5) * 2.2),
        life: 0.75,
        maxLife: 0.75,
        noGravity: true
      });
    }
    const puddleGeo = new THREE.CircleGeometry(0.45 + Math.random() * 0.35, 10);
    puddleGeo.rotateX(-Math.PI / 2);
    const puddleMat = new THREE.MeshBasicMaterial({ color: 0x39ff14, transparent: true, opacity: 0.8 });
    const puddle = new THREE.Mesh(puddleGeo, puddleMat);
    puddle.position.set(pos.x + (Math.random() - 0.5) * 0.6, 0.028, pos.z + (Math.random() - 0.5) * 0.6);
    this.scene.add(puddle);
    this.addDecal([puddle], 6, 1.8);
  }

  emitSyntheticFluid(pos, count = 14) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const mat = i % 4 === 0 ? this.sparkMat : this.syntheticFluidMat;
      const mesh = new THREE.Mesh(this.bloodGeo, mat);
      mesh.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 1.1 + (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3((Math.random() - 0.5) * 11, Math.random() * 6 + 2, (Math.random() - 0.5) * 11),
        life: 0.65,
        maxLife: 0.65
      });
    }
    const stainGeo = new THREE.CircleGeometry(0.38 + Math.random() * 0.25, 8);
    stainGeo.rotateX(-Math.PI / 2);
    const stainMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.82 });
    const stain = new THREE.Mesh(stainGeo, stainMat);
    stain.position.set(pos.x + (Math.random() - 0.5) * 0.6, 0.026, pos.z + (Math.random() - 0.5) * 0.6);
    this.scene.add(stain);
    this.addDecal([stain], 7, 1.8);
  }

  emitHumanBlood(pos, count = 14) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const mesh = new THREE.Mesh(this.bloodGeo, this.humanBloodMat);
      mesh.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 1.1 + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.6));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3((Math.random() - 0.5) * 10, Math.random() * 5.5 + 2, (Math.random() - 0.5) * 10),
        life: 0.65,
        maxLife: 0.65
      });
    }
    const stainGeo = new THREE.CircleGeometry(0.4 + Math.random() * 0.28, 8);
    stainGeo.rotateX(-Math.PI / 2);
    const stainMat = new THREE.MeshBasicMaterial({ color: 0x6b0505, transparent: true, opacity: 0.85 });
    const stain = new THREE.Mesh(stainGeo, stainMat);
    stain.position.set(pos.x + (Math.random() - 0.5) * 0.6, 0.025, pos.z + (Math.random() - 0.5) * 0.6);
    this.scene.add(stain);
    this.addDecal([stain], 7, 1.8);
  }

  emitExplosion(pos, colorOrCount = 24, maybeCount = undefined) {
    if (!pos) return;
    const customColor = maybeCount !== undefined && Number.isFinite(colorOrCount) ? colorOrCount : null;
    const rawCount = maybeCount !== undefined ? maybeCount : colorOrCount;
    const budget = Math.min(Math.max(1, Number(rawCount) || 24), Math.max(0, this.maxParticles - this.particles.length));
    const ownedMat = customColor !== null && budget > 0 ? new THREE.MeshBasicMaterial({ color: customColor }) : null;
    const mat = ownedMat ?? this.explosionMat;
    if (ownedMat) ownedMat._refCount = 0;
    for (let i = 0; i < budget; i++) {
      const useOwned = ownedMat !== null && i % 3 !== 0;
      if (useOwned) ownedMat._refCount++;
      const mesh = new THREE.Mesh(this.bloodGeo, useOwned ? ownedMat : (i % 3 === 0 ? this.goldMat : mat));
      mesh.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 0.4 + Math.random() * 1.0, (Math.random() - 0.5) * 1.2));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        ownedMat: useOwned ? ownedMat : null,
        velocity: new THREE.Vector3((Math.random() - 0.5) * 20, Math.random() * 14 + 4, (Math.random() - 0.5) * 20),
        life: 0.55,
        maxLife: 0.55
      });
    }
    if (ownedMat && ownedMat._refCount === 0) ownedMat.dispose();
    this.spawnPlasmaScorch(pos);
  }

  emitSporeCloud(pos, count = 18) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const mesh = new THREE.Mesh(this.bloodGeo, this.sporeMat);
      mesh.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 1.6, 0.5 + Math.random() * 1.2, (Math.random() - 0.5) * 1.6));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3((Math.random() - 0.5) * 3.5, 1.2 + Math.random() * 1.8, (Math.random() - 0.5) * 3.5),
        life: 1.1,
        maxLife: 1.1,
        noGravity: true
      });
    }
  }

  emitSmoke(pos, count = 6) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const mesh = new THREE.Mesh(this.bloodGeo, this.smokeMat);
      mesh.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.9, 0.2 + Math.random() * 0.6, (Math.random() - 0.5) * 0.9));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3((Math.random() - 0.5) * 2.2, 1.8 + Math.random() * 2.4, (Math.random() - 0.5) * 2.2),
        life: 0.9,
        maxLife: 0.9,
        noGravity: true
      });
    }
  }

  emitAcidSmoke(pos, count = 14) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const mesh = new THREE.Mesh(this.bloodGeo, this.acidSmokeMat);
      mesh.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 1.1, 0.2 + Math.random() * 0.7, (Math.random() - 0.5) * 1.1));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3((Math.random() - 0.5) * 2.8, 2.2 + Math.random() * 2.6, (Math.random() - 0.5) * 2.8),
        life: 0.95,
        maxLife: 0.95,
        noGravity: true
      });
    }
  }

  emitSparks(pos, count = 10) {
    count = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.bloodGeo, this.sparkMat);
      mesh.position.copy(pos);
      this.scene.add(mesh);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 16,
        Math.random() * 10 + 2,
        (Math.random() - 0.5) * 16
      );

      this.particles.push({
        mesh: mesh,
        velocity: vel,
        life: 0.4,
        maxLife: 0.4
      });
    }
  }

  emitGoldRageSparks(pos, count = 20) {
    const goldMat = this.goldMat;
    const geo = this.bloodGeo;
    count = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, goldMat);
      mesh.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 1.5,
        1.0 + Math.random() * 2.0,
        (Math.random() - 0.5) * 1.5
      ));
      this.scene.add(mesh);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        Math.random() * 12 + 4,
        (Math.random() - 0.5) * 10
      );
      this.particles.push({
        mesh: mesh,
        velocity: vel,
        life: 0.8,
        maxLife: 0.8
      });
    }
  }

  emitMedicompSteam(pos, count = 22) {
    const steamMat = this.steamMat;
    const geo = this.bloodGeo;
    count = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, steamMat);
      mesh.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.8,
        1.2 + Math.random() * 0.8,
        (Math.random() - 0.5) * 0.8
      ));
      this.scene.add(mesh);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 2.5,
        Math.random() * 4.5 + 2.0,
        (Math.random() - 0.5) * 2.5
      );
      this.particles.push({
        mesh: mesh,
        velocity: vel,
        life: 1.1,
        maxLife: 1.1
      });
    }
  }

  emitCloakSparkFlicker(pos, count = 15) {
    const sparkMat = this.sparkMat;
    const geo = this.bloodGeo;
    count = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, sparkMat);
      mesh.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 1.2,
        0.5 + Math.random() * 2.5,
        (Math.random() - 0.5) * 1.2
      ));
      this.scene.add(mesh);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12
      );
      this.particles.push({
        mesh: mesh,
        velocity: vel,
        life: 0.35,
        maxLife: 0.35
      });
    }
  }

  emitCryoFrost(pos, count = 12) {
    count = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.bloodGeo, this.cryoMat);
      mesh.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 1.1,
        0.6 + Math.random() * 1.4,
        (Math.random() - 0.5) * 1.1
      ));
      this.scene.add(mesh);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 3.2,
        Math.random() * 2.2 + 0.8,
        (Math.random() - 0.5) * 3.2
      );
      this.particles.push({
        mesh,
        velocity: vel,
        life: 0.9,
        maxLife: 0.9,
        noGravity: true
      });
    }
  }

  emitIonicArc(pos, count = 12) {
    count = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < count; i++) {
      const mat = i % 2 === 0 ? this.ionicMat : this.sparkMat;
      const mesh = new THREE.Mesh(this.bloodGeo, mat);
      mesh.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 1.0,
        0.8 + Math.random() * 1.6,
        (Math.random() - 0.5) * 1.0
      ));
      this.scene.add(mesh);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        Math.random() * 10 + 2,
        (Math.random() - 0.5) * 14
      );
      this.particles.push({
        mesh,
        velocity: vel,
        life: 0.32,
        maxLife: 0.32
      });
    }
  }

  spawnDamagePopup(pos, damageAmount, isCrit = false) {
    if (this.popups.length >= 50) return;
    const layer = document.getElementById('ui-layer');
    if (!layer) return;
    const div = document.createElement('div');
    div.className = `damage-popup ${isCrit ? 'crit' : ''}`;
    div.innerText = Math.ceil(damageAmount);

    layer.appendChild(div);

    this.popups.push({
      element: div,
      pos: pos.clone(),
      life: 0.85,
      maxLife: 0.85
    });
  }

  spawnPlasmaScorch(pos) {
    const scorchGeo = new THREE.CircleGeometry(1.2 + Math.random() * 0.5, 12);
    scorchGeo.rotateX(-Math.PI / 2);
    const scorchMat = new THREE.MeshBasicMaterial({
      color: 0x00d2ff, // Plasma blue molten glow
      transparent: true,
      opacity: 0.85
    });
    const scorch = new THREE.Mesh(scorchGeo, scorchMat);
    scorch.position.set(pos.x, 0.02, pos.z);
    this.scene.add(scorch);

    // Inner black carbonized core
    const coreGeo = new THREE.CircleGeometry(0.7, 8);
    coreGeo.rotateX(-Math.PI / 2);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x050810, transparent: true, opacity: 0.9 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(pos.x, 0.025, pos.z);
    this.scene.add(core);

    this.addDecal([scorch, core], 7, 2.2);
  }

  emitSwapFinisherShockwave(pos, count = 18) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mat = i % 2 === 0 ? this.finisherMat : this.sparkMat;
      const mesh = new THREE.Mesh(this.bloodGeo, mat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 0.8, 1.15, Math.sin(angle) * 0.8));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 14, 2.4 + Math.random() * 2.5, Math.sin(angle) * 14),
        life: 0.52,
        maxLife: 0.52,
        noGravity: true
      });
    }
  }

  emitBossPhaseShockwave(pos, phase = 2, count = 24) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    const matA = phase >= 3 ? this.ionicMat : this.explosionMat;
    const matB = this.finisherMat;
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? matA : matB);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.4, 1.5, Math.sin(angle) * 1.4));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 16, 3.2 + Math.random() * 3.0, Math.sin(angle) * 16),
        life: 0.65,
        maxLife: 0.65,
        noGravity: true
      });
    }
  }

  emitComboMilestoneBurst(pos, count = 16) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.goldMat : this.yautjaBloodMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 0.6, 1.35, Math.sin(angle) * 0.6));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 9, 5.5 + Math.random() * 3.5, Math.sin(angle) * 9),
        life: 0.55,
        maxLife: 0.55,
        noGravity: true
      });
    }
  }

  emitHybridAcidNova(pos, count = 20) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.acidMat : this.ionicMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.1, 1.4, Math.sin(angle) * 1.1));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 15, 2.8 + Math.random() * 3.2, Math.sin(angle) * 15),
        life: 0.62,
        maxLife: 0.62,
        noGravity: true
      });
    }
  }

  emitCyberJuggernautBurst(pos, count = 22) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.sparkMat : this.explosionMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.25, 1.25, Math.sin(angle) * 1.25));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 16.5, 3.0 + Math.random() * 2.8, Math.sin(angle) * 16.5),
        life: 0.58,
        maxLife: 0.58,
        noGravity: true
      });
    }
  }

  emitKineticShockRing(pos, count = 14) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.sparkMat : this.cryoMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 0.65, 1.05, Math.sin(angle) * 0.65));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 11, 1.4 + Math.random() * 1.5, Math.sin(angle) * 11),
        life: 0.4,
        maxLife: 0.4,
        noGravity: true
      });
    }
  }

  emitSovereignPlasmaWave(pos, count = 24) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.ionicMat : this.goldMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.35, 1.5, Math.sin(angle) * 1.35));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 17, 3.4 + Math.random() * 2.6, Math.sin(angle) * 17),
        life: 0.64,
        maxLife: 0.64,
        noGravity: true
      });
    }
  }

  emitCrimsonPlasmaNova(pos, count = 22) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.explosionMat : this.finisherMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.25, 1.45, Math.sin(angle) * 1.25));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 16, 3.1 + Math.random() * 2.9, Math.sin(angle) * 16),
        life: 0.60,
        maxLife: 0.60,
        noGravity: true
      });
    }
  }

  emitRazorVioletSlash(pos, count = 20) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.finisherMat : this.ionicMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.15, 1.35, Math.sin(angle) * 1.15));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 17, 2.4 + Math.random() * 2.6, Math.sin(angle) * 17),
        life: 0.54,
        maxLife: 0.54,
        noGravity: true
      });
    }
  }

  emitChrysalisAmberShock(pos, count = 22) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.sparkMat : this.explosionMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.35, 1.15, Math.sin(angle) * 1.35));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 15, 3.6 + Math.random() * 2.8, Math.sin(angle) * 15),
        life: 0.62,
        maxLife: 0.62,
        noGravity: true
      });
    }
  }

  emitBorgiaCyberBurst(pos, count = 22) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.ionicMat : this.finisherMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.25, 1.4, Math.sin(angle) * 1.25));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 16.5, 3.2 + Math.random() * 2.6, Math.sin(angle) * 16.5),
        life: 0.58,
        maxLife: 0.58,
        noGravity: true
      });
    }
  }

  emitArachnoidAcidWeb(pos, count = 20) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, this.alienBloodMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.1, 1.2, Math.sin(angle) * 1.1));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 14, 2.2 + Math.random() * 2.4, Math.sin(angle) * 14),
        life: 0.56,
        maxLife: 0.56,
        noGravity: true
      });
    }
  }

  emitVydrachRiftDust(pos, count = 20) {
    if (!pos) return;
    const budget = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
    for (let i = 0; i < budget; i++) {
      const angle = (i / Math.max(1, budget)) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.bloodGeo, i % 2 === 0 ? this.sparkMat : this.explosionMat);
      mesh.position.copy(pos).add(new THREE.Vector3(Math.cos(angle) * 1.3, 1.0, Math.sin(angle) * 1.3));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * 15, 3.8 + Math.random() * 2.5, Math.sin(angle) * 15),
        life: 0.60,
        maxLife: 0.60,
        noGravity: true
      });
    }
  }

  addDecal(meshes, hold, fade) {
    while (this.decals.length >= this.maxDecals) {
      this.decals.shift().meshes.forEach(mesh => disposeObject(mesh));
    }
    this.decals.push({ meshes, hold, fade, life: hold + fade });
  }

  _releaseParticle(p) {
    this.scene.remove(p.mesh);
    if (p.ownedMat) {
      p.ownedMat._refCount = (p.ownedMat._refCount ?? 1) - 1;
      if (p.ownedMat._refCount <= 0) {
        p.ownedMat.dispose();
      }
      p.ownedMat = null;
    }
  }

  clear() {
    this.particles.forEach(p => this._releaseParticle(p));
    this.particles = [];
    this.popups.forEach(p => p.element.remove());
    this.popups = [];
    this.decals.forEach(decal => decal.meshes.forEach(mesh => disposeObject(mesh)));
    this.decals = [];
  }

  update(delta, camera) {
    for (let i = this.decals.length - 1; i >= 0; i--) {
      const decal = this.decals[i];
      decal.life -= delta;
      if (decal.life <= 0) {
        decal.meshes.forEach(mesh => disposeObject(mesh));
        this.decals.splice(i, 1);
      } else if (decal.life < decal.fade) {
        decal.meshes.forEach(mesh => { mesh.material.opacity = (decal.life / decal.fade) * 0.85; });
      }
    }
    // Update 3D Physics Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;

      if (p.life <= 0) {
        this._releaseParticle(p);
        this.particles.splice(i, 1);
        continue;
      }

      // Apply Gravity unless buoyant gas/spore
      if (!p.noGravity) p.velocity.y -= 25 * delta;
      p.mesh.position.addScaledVector(p.velocity, delta);
      const scale = p.life / p.maxLife;
      p.mesh.scale.set(scale, scale, scale);
    }

    // Update Floating Damage Popups (Project 3D position to 2D Screen Screen coordinates)
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= delta;

      if (pop.life <= 0) {
        pop.element.remove();
        this.popups.splice(i, 1);
        continue;
      }

      pop.pos.y += 2.0 * delta; // Float upwards

      // Screen projection
      const screenVector = pop.pos.clone().project(camera);
      const x = (screenVector.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-(screenVector.y * 0.5) + 0.5) * window.innerHeight;

      pop.element.style.display = screenVector.z < -1 || screenVector.z > 1 ? 'none' : '';
      pop.element.style.left = `${x}px`;
      pop.element.style.top = `${y}px`;
      pop.element.style.opacity = (pop.life / pop.maxLife).toString();
    }
  }
}
