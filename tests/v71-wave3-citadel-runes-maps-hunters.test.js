import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { YautjaCitadel, CITADEL_STATIONS } from '../js/entities/YautjaCitadel.js';
import { CAMPAIGN_CHAPTERS } from '../js/engine/StoryCampaign.js';
import { AudioEngine } from '../js/engine/AudioEngine.js';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';
import { HonorLedger } from '../js/engine/HonorLedger.js';
import {
  WEAPON_ATTRIBUTE_RUNES,
  applyWeaponRuneHit,
  getWeaponRune,
  isRuneUnlocked,
  resolveActiveWeaponRune,
  tickWeaponRuneStatuses
} from '../js/engine/WeaponAttributeRunes.js';

function createMockAudioContext() {
  const param = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  return {
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    createGain: () => ({ gain: param(), connect() {} }),
    createOscillator: () => ({ type: 'sine', frequency: param(), connect() {}, start() {}, stop() {} }),
    createBiquadFilter: () => ({ type: 'bandpass', frequency: param(), Q: param(), connect() {} }),
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => ({ buffer: null, loop: false, connect() {}, start() {}, stop() {} })
  };
}

test('4 Wave 3 canonical maps build connected 6-sector 3D environments and custom landmark colliders cleanly', () => {
  const newIds = ['kok_pacific_airfield', 'lord_sarcophagus_temple', 'gunnison_sewers_treatment', 'caparis_vii_outpost'];
  assert.ok(LEVELS_DATA.length >= 36);
  for (const id of newIds) {
    const level = LEVELS_DATA.find(l => l.id === id);
    assert.ok(level, `Missing level ${id}`);
    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    env.buildLevelEnvironment({ ...level, battlefield: true });
    assert.ok(env.battlefieldLayout?.sectors?.length >= 4 && env.battlefieldLayout?.sectors?.length <= 9, `${id} must build 4..9 varied sectors`);
    assert.ok(env.colliders.length >= 2, `${id} must register physical landmark colliders`);
    env.clearEnvironment();
  }
});

test('WeaponAttributeRunes (HW-DEC-34) unlock via HonorLedger, enforce faithful/BattleSimulation bypass, and drive elemental effects', () => {
  assert.ok(WEAPON_ATTRIBUTE_RUNES.length >= 5);
  assert.equal(getWeaponRune('__proto__').id, 'none');

  const mem = new Map();
  const storage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  const ledger = new HonorLedger({ storage });
  assert.equal(isRuneUnlocked('none', ledger), true);
  assert.equal(isRuneUnlocked('cryo_temper', ledger), false);

  ledger.earn({ id: 'test:honor:1', amount: 10000, kind: 'combat' });
  assert.equal(ledger.spend({ id: 'forge:rune:cryo_temper', amount: 3500, kind: 'upgrade' }), true);
  assert.equal(isRuneUnlocked('cryo_temper', ledger), true);

  const player = { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('cryo_temper') };
  assert.equal(resolveActiveWeaponRune(player, { isBattleSimulation: false }).id, 'cryo_temper');
  assert.equal(resolveActiveWeaponRune(player, { isBattleSimulation: true }).id, 'none', 'Contract #3 bypasses runes on BattleSimulation');
  assert.equal(resolveActiveWeaponRune({ ...player, fidelityMode: 'faithful' }, { isBattleSimulation: false }).id, 'none', 'Faithful mode bypasses runes');

  const scene = new THREE.Scene();
  const particles = new ParticleSystem(scene);
  const audio = new AudioEngine();
  audio.ctx = createMockAudioContext();
  audio.masterGain = audio.ctx.createGain();
  audio.isMuted = false;

  // Cryo slow + restore
  const cryoTarget = { hp: 300, speed: 10, mesh: { position: new THREE.Vector3(1, 0, 1) } };
  const cryoHit = applyWeaponRuneHit({ player, target: cryoTarget, baseDamage: 100, particles, audio });
  assert.equal(cryoHit.statusApplied, 'cryo');
  assert.ok(cryoTarget.speed < 8, 'Cryo slows target');
  assert.ok(particles.particles.length > 0, 'Cryo emits frost particles');
  tickWeaponRuneStatuses([cryoTarget], 3.0);
  assert.equal(cryoTarget.speed, 10, 'Cryo restores original speed after expiry');

  // Bleed DoT + death callback
  const bleedPlayer = { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('serrated_bleed') };
  const bleedTarget = { hp: 50, speed: 8, mesh: { position: new THREE.Vector3(2, 0, 2) } };
  applyWeaponRuneHit({ player: bleedPlayer, target: bleedTarget, baseDamage: 100, particles, audio });
  let died = false;
  tickWeaponRuneStatuses([bleedTarget], 2.0, () => { died = true; });
  assert.equal(died, true, 'Bleed DoT triggers death callback cleanly');

  // Thermal bonus on boss
  const thermalPlayer = { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('thermal_plasma_edge') };
  const bossHit = applyWeaponRuneHit({ player: thermalPlayer, target: { hp: 5000, maxHp: 5000 }, baseDamage: 200, targetKind: 'boss', position: new THREE.Vector3(), particles, audio });
  assert.equal(bossHit.bonusDamage, 30);

  // Ionic bonus + stun on synthetic
  const ionicPlayer = { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('emp_disruptor_edge') };
  const synthTarget = { hp: 400, isStunned: false, stunTimer: 0, mesh: { position: new THREE.Vector3() } };
  const synthHit = applyWeaponRuneHit({ player: ionicPlayer, target: synthTarget, baseDamage: 200, targetKind: 'synthetic', particles, audio });
  assert.equal(synthHit.bonusDamage, 50);
  assert.equal(synthTarget.isStunned, true);
  assert.ok(synthTarget.stunTimer >= 0.45);

  audio.playCitadelFocusChime();
  particles.clear();
});

test('Living 3D Citadel Hub (HW-DEC-39) exposes 6 focusable camera stations and Campaign carries written intro/outro narratives', () => {
  assert.equal(CITADEL_STATIONS.length, 6);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 200);
  const citadel = new YautjaCitadel(scene);
  citadel.buildCitadelRoom(8);
  citadel.show();

  const flint = citadel.focusStation('flintlock_1715', { camera, immediate: true });
  assert.equal(flint.id, 'flintlock_1715');
  assert.equal(citadel.activeStationId, 'flintlock_1715');
  assert.equal(Math.round(camera.position.x * 10), Math.round(flint.cameraPos[0] * 10));

  const shrine = citadel.focusStation('ritual_shrine');
  assert.equal(shrine.id, 'ritual_shrine');
  const beforeZ = camera.position.z;
  citadel.update(0.05);
  citadel.applyCamera(camera, 0.25);
  assert.notEqual(camera.position.z, beforeZ, 'Citadel camera smoothly interpolates toward focused station');
  citadel.hide();

  assert.equal(CAMPAIGN_CHAPTERS.length, 5);
  for (const ch of CAMPAIGN_CHAPTERS) {
    assert.ok(typeof ch.introNarrative === 'string' && ch.introNarrative.length > 40, `Missing introNarrative on ch.${ch.chapter}`);
    assert.ok(typeof ch.outroNarrative === 'string' && ch.outroNarrative.length > 40, `Missing outroNarrative on ch.${ch.chapter}`);
  }
});
