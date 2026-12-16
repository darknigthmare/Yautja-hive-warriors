import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { SyntheticsManager } from '../js/entities/Synthetics.js';
import { applyWeaponRuneHit, getWeaponRune } from '../js/engine/WeaponAttributeRunes.js';
import { FalconDrone } from '../js/entities/FalconDrone.js';
import { BossManager } from '../js/entities/Bosses.js';
import { BadBloodManager } from '../js/entities/BadBloodEncounter.js';
import { CheyenneDropship } from '../js/entities/CheyenneDropship.js';
import { configureSupportFixture } from './helpers/finite-support-fixture.js';

const audio = new Proxy({}, { get: () => () => {} });
class CpuDrone extends FalconDrone { buildDroneMesh() { this.mesh = new THREE.Group(); } }
class CpuBadBlood extends BadBloodManager { createBadBloodMesh() { return new THREE.Group(); } }

test('v85.0 XenomorphHorde.checkMeleeHits and SyntheticsManager.checkHits attach live actor references for weapon runes', () => {
  const scene = new THREE.Scene();
  const horde = new XenomorphHorde(scene, audio);
  const warrior = horde.spawnBattleUnit({ id: 'rune-wire-xeno', actorType: 'warrior', factionId: 'hive', position: [2, 0], hp: 500, maxHp: 500 });
  const hits = horde.checkMeleeHits({ origin: new THREE.Vector3(0, 0, 0), radius: 4, damage: 50, type: 'wristblades' });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].alien, warrior, 'horde hit record must expose hits[i].alien for main.js rune pipeline');

  const synths = new SyntheticsManager(scene, audio);
  const syn = { type: 'weyland_combat', hp: 500, maxHp: 500, isBisected: false, mesh: new THREE.Group() };
  syn.mesh.position.set(2, 0, 0);
  synths.androids.push(syn);
  scene.add(syn.mesh);
  const sHits = synths.checkHits({ origin: new THREE.Vector3(0, 0, 0), radius: 4, damage: 50, type: 'wristblades' });
  assert.equal(sHits.length, 1);
  assert.equal(sHits[0].android, syn, 'synthetic hit record must expose hits[i].android for main.js rune pipeline');

  horde.clearWave();
  synths.clearSquad();
});

test('v85.0 WeaponAttributeRunes EMP stuns real synthetics (isEMPStunned), plasma runes refill plasmaEnergy, and thermal runes cauterize', () => {
  const synthTarget = { hp: 300, maxHp: 300, isStunned: false, stunTimer: 0, isEMPStunned: false, empStunTimer: 0 };
  const empPlayer = { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('emp_disruptor_edge') };
  const empRes = applyWeaponRuneHit({ player: empPlayer, target: synthTarget, baseDamage: 100, targetKind: 'synthetic', audio });
  assert.ok(empRes.bonusDamage > 0);
  assert.equal(synthTarget.isEMPStunned, true, 'emp_disruptor_edge must set Synthetics.js isEMPStunned');
  assert.ok(synthTarget.empStunTimer > 0, 'emp_disruptor_edge must set Synthetics.js empStunTimer');

  // Plasma energy refill on real Player field (plasmaEnergy / maxPlasmaEnergy)
  const solarPlayer = { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('solar_overcharge_core'), plasmaEnergy: 20, maxPlasmaEnergy: 100, musouEnergy: 10, maxMusouEnergy: 100 };
  applyWeaponRuneHit({ player: solarPlayer, target: { hp: 300 }, baseDamage: 100, targetKind: 'xenomorph', audio });
  assert.ok(solarPlayer.plasmaEnergy > 20, 'solar_overcharge_core must recharge real player.plasmaEnergy');

  const widowPlayer = { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('widow_clan_plasma_edge'), plasmaEnergy: 30, maxPlasmaEnergy: 100 };
  const xenoTarget = { hp: 500, maxHp: 500, regenActive: true, isFrontalShielded: true };
  applyWeaponRuneHit({ player: widowPlayer, target: xenoTarget, baseDamage: 100, targetKind: 'xenomorph', audio });
  assert.ok(widowPlayer.plasmaEnergy > 30, 'widow_clan_plasma_edge must recharge real player.plasmaEnergy');
  assert.equal(xenoTarget.regenActive, false, 'widow_clan_plasma_edge must cauterize Xenomorph regeneration');
  assert.equal(xenoTarget.isFrontalShielded, false, 'widow_clan_plasma_edge must melt frontal shield');

  // Thermal & magma runes also cauterize
  for (const runeId of ['thermal_plasma_edge', 'magma_obsidian_edge']) {
    const t = { hp: 500, maxHp: 500, regenActive: true, isFrontalShielded: true };
    applyWeaponRuneHit({ player: { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune(runeId) }, target: t, baseDamage: 100, targetKind: 'xenomorph', audio });
    assert.equal(t.regenActive, false, `${runeId} must cauterize regenActive`);
    assert.equal(t.isFrontalShielded, false, `${runeId} must break isFrontalShielded`);
  }
});

test('v85.0 Neomorph Bloodbursters (Alien: Covenant) bleed neomorph faction without green acid splashback, acid pools, or chestbursters', () => {
  const scene = new THREE.Scene();
  const horde = new XenomorphHorde(scene, audio);
  horde.isZeroGravity = true;

  let splashes = 0;
  let pools = 0;
  let chestbursters = 0;
  let globules = 0;
  horde.spawnAcidSplash = () => { splashes++; };
  horde.spawnAcidPool = () => { pools++; };
  horde.spawnChestburster = () => { chestbursters++; };
  horde.spawnZeroGAcidGlobule = () => { globules++; };

  const neoMesh = new THREE.Group();
  neoMesh.position.set(2, 0, 0);
  scene.add(neoMesh);
  const neo = { type: 'neomorph', species: 'neomorph', hp: 50, maxHp: 95, radius: 0.9, mesh: neoMesh };
  horde.aliens.push(neo);

  assert.equal(horde.actorBloodFaction(neo), 'neomorph');
  const hits = horde.checkMeleeHits({ origin: new THREE.Vector3(0, 0, 0), radius: 5, damage: 200, type: 'wristblades' });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].faction, 'neomorph');
  assert.equal(splashes, 0, 'Neomorph must not spray green pressurized Xenomorph acid');
  assert.equal(pools, 0, 'Neomorph death must not spawn green Xenomorph acid pool');
  assert.equal(chestbursters, 0, 'Neomorph must not spawn Ovomorph chestbursters');
  assert.equal(globules, 0, 'Neomorph must not spawn Zero-G green acid globules');
  horde.clearWave();
});

test('v85.0 Facehuggers and Royal Facehuggers cannot parasitize synthetic species and respect wall collisions', () => {
  const scene = new THREE.Scene();
  const horde = new XenomorphHorde(scene, audio);
  const moveCalls = [];
  horde.environment = {
    resolveMovement(pos) {
      moveCalls.push(pos.clone());
      pos.x = Math.min(3, pos.x); // Wall at x = 3
    }
  };

  assert.equal(horde._canParasitize({ species: 'synthetic', triggerFacehuggerLatch() { return true; } }, false), false);
  assert.equal(horde._canParasitize({ data: { species: 'synthetic' } }, true), false);

  // Royal facehugger gliding toward synthetic target behind wall must resolve movement and never latch a synthetic
  const rfMesh = new THREE.Group();
  rfMesh.position.set(1, 0.5, 0);
  scene.add(rfMesh);
  const rf = { type: 'royal_facehugger', hp: 50, glideSpeed: 20, mesh: rfMesh, isLatched: false, latchTimer: 5 };
  horde.royalFacehuggers.push(rf);
  const synthTarget = { hp: 500, species: 'synthetic', position: new THREE.Vector3(1.5, 0, 0), isRoyalFacehuggerLatched: false };
  horde._updateExtraActors(0.2, [synthTarget]);
  assert.equal(rf.isLatched, false, 'Royal facehugger must never latch onto synthetic android');
  assert.equal(synthTarget.isRoyalFacehuggerLatched, false);

  // Moving royal facehugger toward organic target beyond wall at x = 3 stops at wall
  const humanTarget = { hp: 500, species: 'yautja', position: new THREE.Vector3(8, 0, 0), isRoyalFacehuggerLatched: false };
  horde._updateExtraActors(0.5, [humanTarget]);
  assert.ok(moveCalls.length > 0, 'Royal facehugger glide must call environment.resolveMovement');
  assert.ok(rf.mesh.position.x <= 3.0001, 'Royal facehugger must not glide through solid wall');
  horde.clearWave();
});

test('v85.0 FalconDrone micro-plasma cauterizes regeneration/frontal shields and delegates kills through horde.defeatAlien', () => {
  const scene = new THREE.Scene();
  const horde = new XenomorphHorde(scene, audio);
  const drone = new CpuDrone(scene, audio);
  const warrior = horde.spawnBattleUnit({ id: 'falcon-thermal-xeno', actorType: 'warrior', factionId: 'hive', position: [4, 0], hp: 500, maxHp: 500 });
  warrior.regenActive = true;
  warrior.isFrontalShielded = true;

  drone.firePlasmaStrafing(warrior, horde);
  assert.equal(warrior.regenActive, false, 'Falcon micro-plasma must cauterize regenActive');
  assert.equal(warrior.isFrontalShielded, false, 'Falcon micro-plasma must melt frontal shield');
  assert.equal(warrior.hp, 350);

  // Lethal hit routes through defeatAlien cleanly
  let defeatCalled = 0;
  const origDefeat = horde.defeatAlien.bind(horde);
  horde.defeatAlien = (actor, details) => { defeatCalled++; return origDefeat(actor, details); };
  warrior.hp = 100;
  drone.firePlasmaStrafing(warrior, horde);
  assert.equal(defeatCalled, 1);
  assert.equal(horde.aliens.length, 0);
  drone.clear();
  horde.clearWave();
});

test('v85.0 BossManager.triggerTailWhip and BadBloodManager honor duels never clip through walls or produce NaN', () => {
  const scene = new THREE.Scene();
  const bossMgr = new BossManager(scene, audio);
  bossMgr.environment = {
    resolveKnockback(pos, dir, dist) { pos.x = Math.min(3.5, pos.x + dir.x * dist); }
  };
  const bossMesh = new THREE.Group();
  bossMesh.position.set(0, 0, 0);
  bossMgr.activeBoss = {
    type: 'xenomorph_queen',
    hp: 4000,
    maxHp: 4000,
    mesh: bossMesh,
    definition: { species: 'xenomorph', height: 6 },
    pattern: {}
  };
  const player = {
    hp: 1000,
    position: new THREE.Vector3(2, 0, 0),
    mesh: new THREE.Group(),
    takeDamage() {}
  };
  assert.equal(bossMgr.triggerTailWhip(player), true);
  assert.equal(player.position.x, 3.5, 'Boss tail whip knockback must stop at solid wall');

  // Overlapping player position must not produce NaN
  player.position.set(0, 0, 0);
  assert.equal(bossMgr.triggerTailWhip(player), true);
  assert.ok(Number.isFinite(player.position.x) && Number.isFinite(player.position.z));
  bossMgr.clear();

  // BadBlood honor duel positioning resolves walls & overlapping failure never produces NaN
  const bbMgr = new CpuBadBlood(scene, audio);
  bbMgr.environment = {
    resolveMovement(pos) { pos.x = Math.max(-1, pos.x); pos.z = Math.max(-1, pos.z); }
  };
  bbMgr.spawnAmbush(new THREE.Vector3(0, 0, 0));
  bbMgr.badBlood.mesh.position.set(0, 0, 0);
  const duelPlayer = { hp: 1000, position: new THREE.Vector3(0, 0, 0), mesh: new THREE.Group(), takeDamage() {} };
  bbMgr.startHonorDuel(duelPlayer, null);
  assert.ok(Number.isFinite(bbMgr.badBlood.mesh.position.x) && bbMgr.badBlood.mesh.position.z >= -1);
  bbMgr.badBlood.mesh.position.copy(duelPlayer.position);
  bbMgr.failHonorDuel(duelPlayer, null);
  assert.ok(Number.isFinite(duelPlayer.position.x) && Number.isFinite(duelPlayer.position.z));
  bbMgr.clear();
});

test('v85.0 CheyenneDropship micro-rockets fire incendiary type to cauterize Xenomorph regeneration', () => {
  const scene = new THREE.Scene();
  const ship = configureSupportFixture(new CheyenneDropship(scene, audio, null));
  const strikes = [];
  const horde = { checkMeleeHits: hit => strikes.push({ damage: hit.damage, type: hit.type }) };
  ship.triggerAirstrike(new THREE.Vector3(), horde);
  for (let i = 0; i < 600; i++) ship.update(1 / 60, horde);
  const rockets = strikes.filter(s => s.damage === 210);
  assert.equal(rockets.length, 6);
  assert.ok(rockets.every(s => s.type === 'incendiary'), 'Cheyenne micro-rockets must use incendiary thermal damage type');
  assert.ok(strikes.every(s => s.type === 'incendiary' || s.type === 'flame'), 'All Cheyenne airstrike impacts must be thermal');
  ship.clear();
});
