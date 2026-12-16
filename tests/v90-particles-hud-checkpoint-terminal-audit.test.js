import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';
import { UIManager } from '../js/ui/UIManager.js';
import { snapshotOperationPlayer, restoreOperationPlayer } from '../js/battlefield/OperationPlayerState.js';
import { EnvironmentManager } from '../js/entities/Environment.js';

const audio = new Proxy({}, { get: () => () => {} });

test('v90.0 ParticleSystem disposes custom explosion ownedMat exactly once on expire and clear without leaking at saturation', () => {
  const scene = new THREE.Scene();
  const ps = new ParticleSystem(scene);

  // 1. Natural lifetime expiration disposes ownedMat once
  ps.emitExplosion(new THREE.Vector3(0, 1, 0), 0x38bdf8, 12);
  const ownedMats = new Set(ps.particles.map(p => p.ownedMat).filter(Boolean));
  assert.equal(ownedMats.size, 1);
  const mat1 = [...ownedMats][0];
  let disposed1 = 0;
  mat1.addEventListener('dispose', () => { disposed1++; });
  ps.update(1.0, new THREE.PerspectiveCamera());
  assert.equal(ps.particles.length, 0);
  assert.equal(disposed1, 1, 'Custom explosion material must be disposed exactly once when particles expire');

  // 2. clear() disposes ownedMat once
  ps.emitExplosion(new THREE.Vector3(0, 1, 0), 0xf97316, 9);
  const mat2 = ps.particles.find(p => p.ownedMat)?.ownedMat;
  assert.ok(mat2);
  let disposed2 = 0;
  mat2.addEventListener('dispose', () => { disposed2++; });
  ps.clear();
  assert.equal(disposed2, 1, 'Custom explosion material must be disposed exactly once on clear()');

  // 3. Saturation (maxParticles reached) must not allocate/leak an orphaned custom material
  ps.maxParticles = 3;
  ps.emitExplosion(new THREE.Vector3(0, 1, 0), 0x22c55e, 3);
  const beforeCount = ps.particles.length;
  ps.emitExplosion(new THREE.Vector3(0, 1, 0), 0xeab308, 10);
  assert.equal(ps.particles.length, beforeCount);
  ps.clear();
});

test('v90.0 UIManager HUD shows active shield, UV mode 5, unmasked vision, and Predator 1987 mud camouflage', () => {
  const prevDoc = globalThis.document;
  const bar = { innerHTML: '', dataset: {} };
  const fakeElements = new Map([['hud-active-states-bar', bar]]);
  globalThis.document = {
    getElementById: id => fakeElements.get(id) ?? null
  };
  try {
    const ui = Object.create(UIManager.prototype);
    ui.selectedLevel = { id: 'val_verde_jungle' };

    // 1. UV mode 5 + earned shield + Predator 1987 mud camouflage
    const chips1 = ui.updateActiveStatesBar({
      shield: 175,
      visionMode: 5,
      isUnmasked: () => false,
      isMudCamouflaged: true,
      mudCamouflageTimer: 18.4
    }, {});
    assert.ok(chips1.some(c => c.id === 'armor_shield' && c.label === 'BLINDAGE +175'));
    assert.ok(chips1.some(c => c.id === 'vision' && c.label === 'VISION UV'), 'Mode 5 must display VISION UV');
    assert.ok(chips1.some(c => c.id === 'mud' && c.label === 'BOUE 19S'), 'Predator 1987 mud camouflage must appear in HUD bar');

    // 2. Unmasked hunter shows unmasked natural vision rather than Bio-Mask mode
    const chips2 = ui.updateActiveStatesBar({
      shield: 0,
      visionMode: 3,
      isUnmasked: () => true
    }, {});
    assert.ok(!chips2.some(c => c.id === 'armor_shield'));
    assert.ok(chips2.some(c => c.id === 'vision' && c.label === 'VISION SANS MASQUE'));
  } finally {
    globalThis.document = prevDoc;
  }
});

test('v90.0 OperationPlayerState checkpoints preserve earned shield and visorAcidBurn (Contract #7)', () => {
  const player = {
    position: new THREE.Vector3(12, 0, -30),
    hp: 650,
    maxHp: 1000,
    shield: 220,
    maxShield: 300,
    visorAcidBurn: 0.65,
    plasmaEnergy: 50,
    maxPlasmaEnergy: 100,
    activeWeapon: 'wristblades'
  };
  const saved = snapshotOperationPlayer(player);
  assert.equal(saved.shield, 220);
  assert.equal(saved.visorAcidBurn, 0.65);

  player.shield = 0;
  player.visorAcidBurn = 0;
  restoreOperationPlayer(player, saved, { resolveMovement() {} });
  assert.equal(player.shield, 220, 'Checkpoint restore must preserve earned shield');
  assert.equal(player.visorAcidBurn, 0.65, 'Checkpoint restore must preserve visorAcidBurn');
});

test('v90.0 WY Plasma Capacitor Terminal notifies via UIManager.showAnnouncement when showNotification is absent', () => {
  const scene = new THREE.Scene();
  const env = new EnvironmentManager(scene);
  env.plasmaRechargeTerminals = [{
    pos: new THREE.Vector3(0, 0, 0),
    isAvailable: true,
    cooldown: 0,
    maxCooldown: 32,
    coilMesh: { material: { color: { setHex() {} } } },
    light: { color: { setHex() {} }, intensity: 2 }
  }];
  const announcements = [];
  const ui = { showAnnouncement(msg) { announcements.push(msg); } };
  const player = { position: new THREE.Vector3(0, 0, 0), plasmaEnergy: 10, maxPlasmaEnergy: 100 };

  assert.equal(env.checkPlasmaTerminalInteraction(player.position, player, audio, ui, null), true);
  assert.equal(player.plasmaEnergy, 100);
  assert.equal(announcements.length, 1, 'WY capacitor terminal must announce recharge on real UIManager.showAnnouncement');
});
