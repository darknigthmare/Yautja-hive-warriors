/* Bounded gameplay gore effects; anatomical and physical adaptations. */

import * as THREE from 'three';
import { splatMask } from '../graphics/SprayBatch.js';
import { disposeObject } from './SceneResources.js';

export const GORE_RESOURCE_LIMITS = Object.freeze({ severedParts: 90, acidGibs: 100, acidSlagDecals: 24 });
const validPoint = point => point && [point.x, point.y, point.z].every(Number.isFinite);

export class GoreEngine {
  constructor(scene) {
    this.scene = scene;
    this.elapsed = 0;
    this.acidSlagDecals = [];
    this.severedParts = [];
    this.acidGibs = [];

    // Materials
    this.xenoFleshMat = new THREE.MeshStandardMaterial({
      color: 0x11161d,
      roughness: 0.3,
      metalness: 0.8
    });
    this.acidGlowMat = new THREE.MeshBasicMaterial({
      color: 0x39ff14,
      transparent: true,
      opacity: 0.85
    });
    this.yautjaBloodMat = new THREE.MeshBasicMaterial({
      color: 0x76ff03,
      transparent: true,
      opacity: 0.9
    });
    this.splashMat = this.acidGlowMat.clone(); this.splashMat.alphaMap = splatMask(); this.splashMat.depthWrite = false;
    this.sharedResources = new Set([this.splashMat, this.xenoFleshMat, this.acidGlowMat, this.yautjaBloodMat]);
  }

  spawnDismemberment(pos, weaponType = 'wristblades') {
    if (!validPoint(pos)) return false;
    const isHeavyCut = weaponType === 'heavy' || weaponType === 'smart_disc' || weaponType === 'bone_scythe' || weaponType === 'spine_rip';
    const partsCount = isHeavyCut ? 3 : 2;
    // Reserve the whole incoming burst, rather than exceeding the budget until
    // the next death happens. Keep the most recent impact visible at saturation.
    while (this.severedParts.length + partsCount > GORE_RESOURCE_LIMITS.severedParts) {
      disposeObject(this.severedParts.shift().mesh, this.sharedResources);
    }

    for (let i = 0; i < partsCount; i++) {
      let partType = 'head';
      if (i === 1) partType = 'arm';
      else if (i === 2) partType = isHeavyCut && Math.random() < 0.5 ? 'torso_bisected' : 'tail';

      const mesh = this.createPartMesh(partType);
      mesh.position.copy(pos);
      mesh.position.y += 0.8 + Math.random() * 0.5;

      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        6 + Math.random() * 8,
        (Math.random() - 0.5) * 12
      );
      const rotSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15
      );

      this.scene.add(mesh);
      this.severedParts.push({
        mesh,
        velocity,
        rotSpeed,
        life: 15,
        floorY: pos.y,
        groundY: pos.y + 0.2,
        onGround: false
      });
    }

    // Spawn sizzling acid spray
    this.spawnAcidSplatter(pos);
    return true;
  }

  createPartMesh(type) {
    const group = new THREE.Group();

    if (type === 'head') {
      const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.28, 1.2, 8),
        this.xenoFleshMat
      );
      head.rotation.x = Math.PI / 2;
      group.add(head);

      // Pharyngeal Inner Jaw extending from severed head
      const innerJawMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.1 });
      const innerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.4), innerJawMat);
      innerJaw.position.set(0, 0, 0.7);
      group.add(innerJaw);

      // Sizzling acid neck gore stump
      const stump = new THREE.Mesh(
        new THREE.CircleGeometry(0.2, 8),
        this.acidGlowMat
      );
      stump.position.z = -0.6;
      group.add(stump);
    } else if (type === 'arm') {
      const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.05, 0.9, 6),
        this.xenoFleshMat
      );
      arm.rotation.z = Math.PI / 3;
      group.add(arm);

      // Claws on forearm
      const clawMat = new THREE.MeshStandardMaterial({ color: 0x0a0e14, metalness: 0.95 });
      for (let c = 0; c < 3; c++) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.18, 4), clawMat);
        claw.position.set(-0.35 + c * 0.04, -0.4, 0);
        group.add(claw);
      }
    } else if (type === 'torso_bisected') {
      // Bisected alien torso with exposed ribs and glowing acid viscera
      const halfTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.9, 8), this.xenoFleshMat);
      group.add(halfTorso);

      const viscera = new THREE.Mesh(new THREE.CircleGeometry(0.3, 8), this.acidGlowMat);
      viscera.position.y = -0.45;
      viscera.rotation.x = Math.PI / 2;
      group.add(viscera);
    } else {
      // Articulated Segmented Tail with Diamond Stinger
      const tailGroup = new THREE.Group();
      for (let t = 0; t < 4; t++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.07 - t * 0.012, 0.05 - t * 0.012, 0.35, 6), this.xenoFleshMat);
        seg.position.set(0, 0, t * 0.32);
        seg.rotation.x = Math.PI / 2 + t * 0.08;
        tailGroup.add(seg);
      }
      const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 4), this.xenoFleshMat);
      stinger.position.set(0, 0, 1.35);
      stinger.rotation.x = Math.PI / 2;
      tailGroup.add(stinger);

      group.add(tailGroup);
    }

    return group;
  }

  spawnAcidSplatter(pos) {
    if (!validPoint(pos)) return false;
    while (this.acidGibs.length >= GORE_RESOURCE_LIMITS.acidGibs) disposeObject(this.acidGibs.shift().mesh, this.sharedResources);
    const splashGeo = new THREE.CircleGeometry(1.4 + Math.random() * 0.9, 16).rotateX(-Math.PI / 2).rotateY(Math.random() * 6);
    const splash = new THREE.Mesh(splashGeo, this.splashMat);
    splash.position.set(pos.x + (Math.random() - 0.5) * 2, pos.y + 0.02, pos.z + (Math.random() - 0.5) * 2);
    this.scene.add(splash);

    this.acidGibs.push({
      mesh: splash,
      life: 8
    });
    return true;
  }

  _updateCore(delta) {
    // Update flying severed body parts
    for (let i = this.severedParts.length - 1; i >= 0; i--) {
      const part = this.severedParts[i];
      part.life -= delta;

      if (!part.onGround) {
        part.velocity.y -= 25 * delta; // Gravity
        part.mesh.position.addScaledVector(part.velocity, delta);
        part.mesh.rotation.x += part.rotSpeed.x * delta;
        part.mesh.rotation.y += part.rotSpeed.y * delta;
        part.mesh.rotation.z += part.rotSpeed.z * delta;

        if (part.mesh.position.y <= part.groundY) {
          part.mesh.position.y = part.groundY;
          part.onGround = true;
          part.velocity.set(0, 0, 0);
          this.spawnAcidSplatter({ x: part.mesh.position.x, y: part.floorY, z: part.mesh.position.z });
        }
      }

      if (part.life <= 0) {
        disposeObject(part.mesh, this.sharedResources);
        this.severedParts.splice(i, 1);
      }
    }

    // Update acid splatter dissipation
    for (let i = this.acidGibs.length - 1; i >= 0; i--) {
      const gib = this.acidGibs[i];
      gib.life -= delta;
      if (gib.life <= 0) {
        disposeObject(gib.mesh, this.sharedResources);
        this.acidGibs.splice(i, 1);
      }
    }
  }

  _clearCore() {
    this.severedParts.forEach(p => disposeObject(p.mesh, this.sharedResources));
    this.severedParts = [];
    this.acidGibs.forEach(g => disposeObject(g.mesh, this.sharedResources));
    this.acidGibs = [];
  }

  spawnAcidSlagDecal(pos, radius = 2.4, audioEngine = null) {
    if (!validPoint(pos)) return false;
    radius = Number.isFinite(radius) ? Math.max(0.25, Math.min(8, radius)) : 2.4;
    while (this.acidSlagDecals.length >= GORE_RESOURCE_LIMITS.acidSlagDecals) {
      disposeObject(this.acidSlagDecals.shift().group, this.sharedResources);
    }
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y + 0.03, pos.z);

    // Deep caustic crater on metallic floor
    const craterGeo = new THREE.RingGeometry(0.2, radius, 16);
    craterGeo.rotateX(-Math.PI / 2);
    const craterMat = new THREE.MeshStandardMaterial({
      color: 0x080c10,
      roughness: 0.95,
      metalness: 0.7
    });
    const crater = new THREE.Mesh(craterGeo, craterMat);
    group.add(crater);

    // Sizzling acid fluorescent erosion veins
    const veinGeo = new THREE.RingGeometry(0.1, radius * 0.75, 12);
    veinGeo.rotateX(-Math.PI / 2);
    // Each fading decal owns its opacity. It must not fade a newer impact or
    // blood spray by mutating the manager's shared acid material.
    const vein = new THREE.Mesh(veinGeo, this.splashMat.clone());
    vein.position.y = 0.01;
    group.add(vein);

    // Rising vapor wisps
    const wisps = [];
    const wispMat = new THREE.MeshBasicMaterial({ color: 0x84cc16, transparent: true, opacity: 0.5 });
    for (let w = 0; w < 3; w++) {
      const wisp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.12, 1.6, 6), wispMat);
      const angle = (w / 3) * Math.PI * 2;
      wisp.position.set(Math.cos(angle) * (radius * 0.4), 0.8, Math.sin(angle) * (radius * 0.4));
      group.add(wisp);
      wisps.push(wisp);
    }

    this.scene.add(group);
    this.acidSlagDecals.push({
      group: group,
      vein: vein,
      wisps: wisps,
      life: 18.0
    });

    if (audioEngine && audioEngine.playAcidFloorHiss) {
      audioEngine.playAcidFloorHiss();
    }
    return true;
  }

  update(delta) {
    if (!Number.isFinite(delta) || delta <= 0) return;
    this.elapsed += delta; this._updateCore(delta);
    for (let i = this.acidSlagDecals.length - 1; i >= 0; i--) {
      const slag = this.acidSlagDecals[i]; slag.life -= delta;
      if (slag.vein?.material) slag.vein.material.opacity = Math.min(.85, slag.life / 18) * (.6 + Math.sin(this.elapsed * 9) * .2);
      for (const [index, wisp] of (slag.wisps ?? []).entries()) { wisp.rotation.y += delta * 2; wisp.position.y = .8 + Math.sin(this.elapsed * 4 + index) * .25; }
      if (slag.life <= 0) { disposeObject(slag.group, this.sharedResources); this.acidSlagDecals.splice(i, 1); }
    }
  }
  clear() {
    this._clearCore();
    for (const slag of this.acidSlagDecals) disposeObject(slag.group, this.sharedResources);
    this.acidSlagDecals = []; this.elapsed = 0;
  }

}
