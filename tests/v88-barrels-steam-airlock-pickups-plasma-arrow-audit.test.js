import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';

const audio = new Proxy({}, { get: () => () => {} });
const ui = { showAnnouncement() {} };

function makeEnv() {
  const scene = new THREE.Scene();
  const env = new EnvironmentManager(scene);
  env.root = new THREE.Group();
  env.referenceRoot = new THREE.Group();
  env.root.add(env.referenceRoot);
  scene.add(env.root);
  env.envObjects.push(env.root);
  return { scene, env };
}

test('v88.0 JP-4 Explosive Barrels damage real synthetics.androids, treat fire as non-acid, cauterize regen/shield, and guard Neomorph blood', () => {
  const { env } = makeEnv();
  const pos = new THREE.Vector3(0, 0, 0);
  const barrelGroup = new THREE.Group();
  env.addReferenceObject(barrelGroup);
  env.explosiveBarrels = [{ pos: pos.clone(), hp: 40, isDetonated: false, group: barrelGroup }];

  const xeno = { type: 'warrior', species: 'xenomorph', hp: 1000, regenActive: true, isFrontalShielded: true, mesh: new THREE.Group() };
  xeno.mesh.position.set(2, 0, 0);
  const neo = { type: 'neomorph', species: 'neomorph', hp: 1000, regenActive: true, isFrontalShielded: true, mesh: new THREE.Group() };
  neo.mesh.position.set(-2, 0, 0);

  const defeatedSyn = [];
  const syn = { hp: 400, mesh: new THREE.Group() };
  syn.mesh.position.set(3, 0, 0);
  const synthetics = { androids: [syn], defeatSynthetic(s, d) { defeatedSyn.push({ s, d }); } };

  const playerHits = [];
  const player = { position: new THREE.Vector3(2, 0, 0), takeDamage(dmg, isAcid) { playerHits.push({ dmg, isAcid }); } };

  let acidSpurts = 0;
  const particles = { emitSparks() {}, emitExplosion() {}, emitAlienBloodSpurt() { acidSpurts++; } };

  env.checkBarrelHits({ origin: pos.clone(), radius: 2, damage: 100 }, audio, particles, { aliens: [xeno, neo] }, player, synthetics);

  assert.equal(xeno.regenActive, false, 'JP-4 barrel blast must cauterize Xenomorph regenActive');
  assert.equal(xeno.isFrontalShielded, false, 'JP-4 barrel blast must melt frontal shield');
  assert.equal(neo.regenActive, false);
  assert.equal(acidSpurts, 1, 'Only true acid-blood Xenomorph emits green acid blood spurt (not Neomorph)');
  assert.equal(defeatedSyn.length, 1, 'JP-4 barrel blast must hit and defeat real synthetics.androids');
  assert.equal(defeatedSyn[0].d.cause, 'environment-jp4-barrel');
  assert.equal(playerHits.length, 1);
  assert.equal(playerHits[0].isAcid, false, 'JP-4 jet fuel blast must pass isAcid = false (fire, not acid)');

  // Residual fire puddle also cauterizes and passes isAcid = false
  xeno.regenActive = true;
  xeno.isFrontalShielded = true;
  env.updateExplosiveBarrels(0.5, player, { aliens: [xeno] }, particles);
  assert.equal(xeno.regenActive, false);
  assert.equal(xeno.isFrontalShielded, false);
  assert.equal(playerHits[1].isAcid, false, 'JP-4 residual fire puddle must pass isAcid = false');
  env.clearEnvironment();
});

test('v88.0 Steam Conduits cauterize regeneration without inflicting Xenomorph visor acid burn, and Airlock suction stops at walls', () => {
  const { env } = makeEnv();
  env.resolveKnockback = (pos, dir, dist) => {
    pos.z = Math.min(5, pos.z + dir.z * dist); // Wall/bulkhead at z = 5
  };

  // Steam conduit
  let acidBurnCalls = 0;
  let dmgTaken = 0;
  const player = {
    position: new THREE.Vector3(0, 0, 2),
    mesh: new THREE.Group(),
    takeDamage(d, isAcid) { dmgTaken += d; assert.equal(isAcid, false); },
    inflictVisorAcidBurn() { acidBurnCalls++; }
  };
  const xeno = { type: 'warrior', hp: 500, regenActive: true, speed: 10, radius: 0.9, mesh: new THREE.Group() };
  xeno.mesh.position.set(0, 0, 2);

  env.steamConduits = [{ pos: new THREE.Vector3(0, 0, 2), isRuptured: true, steamTimer: 5 }];
  env.decompressionAirlock = {
    isOpen: true,
    timer: 5,
    pos: new THREE.Vector3(0, 0, 12),
    doorL: { position: { x: -4 } },
    doorR: { position: { x: 4 } }
  };

  env.updateReferenceMechanisms(0.5, { aliens: [xeno] }, audio, player, null, null, ui, null);
  assert.ok(dmgTaken > 0);
  assert.equal(acidBurnCalls, 0, 'Scalding water steam must not inflict Xenomorph visor acid burn');
  assert.equal(xeno.regenActive, false, 'Scalding steam conduit must cauterize Xenomorph regeneration');
  assert.ok(player.position.z <= 5, 'Airlock suction must respect solid bulkhead/wall on player');
  assert.ok(xeno.mesh.position.z <= 5, 'Airlock suction must respect solid bulkhead/wall on aliens');
  env.clearEnvironment();
});

test('v88.0 Environmental pickups write real Player ammo, medicomp, visorAcidBurn and cooldown fields', () => {
  const { env } = makeEnv();
  const origin = new THREE.Vector3(0, 0, 0);
  const player = {
    position: origin.clone(),
    plasmaEnergy: 10,
    maxPlasmaEnergy: 100,
    armor: 100,
    maxArmor: 600,
    shield: 100,
    maxShield: 600,
    stamina: 20,
    maxStamina: 100,
    visorAcidBurn: 1.0,
    medicompCharges: 1,
    m41aGrenadeCharges: 1,
    m77GaussAmmo: 2,
    traxNetCooldown: 10,
    combiStickCooldown: 10,
    flechetteCooldown: 10,
    smartDiscCooldown: 10,
    shurikenCooldown: 10
  };

  // 1. Gunnison Crypt Reliquary -> real medicompCharges
  env.cryptReliquaryVault = { pos: origin.clone(), isOpened: false };
  assert.equal(env.checkCryptReliquaryInteraction(player, ui, audio), true);
  assert.equal(player.medicompCharges, 3, 'Gunnison Crypt Reliquary must grant real player.medicompCharges');

  // 2. Nikolai Claymores -> real m41aGrenadeCharges
  env.nikolaiBlastMemorial = { craterPos: origin.clone(), isDetonated: false };
  assert.equal(env.checkNikolaiClaymoreInteraction(player, ui, audio, { aliens: [] }, null, null), true);
  assert.equal(player.m41aGrenadeCharges, 7, 'Nikolai Claymores must refill real player.m41aGrenadeCharges');

  // 3. Royce Cliff Waterfall Plunge -> clears real visorAcidBurn
  player.position.set(0, 8.5, 0);
  env.royceCliffWaterfall = { pos: new THREE.Vector3(0, 8.5, 0) };
  assert.equal(env.checkRoyceCliffLeapInteraction(player, ui, audio, null), true);
  assert.equal(player.visorAcidBurn, 0, 'Waterfall plunge must wash off real player.visorAcidBurn');

  // 4. Danny Boy Netgun, Cartel Penthouse & Kenji Masamune -> reset real cooldowns
  player.position.copy(origin);
  env.dannyBoyNetgun = { pos: origin.clone(), isClaimed: false };
  assert.equal(env.checkDannyBoyNetgunInteraction(player, ui, audio), true);
  assert.equal(player.traxNetCooldown, 0);
  assert.equal(player.combiStickCooldown, 0);

  env.cartelPenthouse = { pos: origin.clone(), isLooted: false };
  assert.equal(env.checkCartelPenthouseLoot(player, ui, audio), true);
  assert.equal(player.flechetteCooldown, 0);

  env.kenjiKatanaStand = { pos: origin.clone(), isClaimed: false };
  assert.equal(env.checkKenjiKatanaInteraction(player, ui, audio), true);
  assert.equal(player.smartDiscCooldown, 0);
  assert.equal(player.shurikenCooldown, 0);

  // 5. Isabelle Blaser R93 -> real m77GaussAmmo
  player.position.set(0, 8.0, 0);
  env.isabelleSniperStash = { stashPos: new THREE.Vector3(0, 8.0, 0), isClaimed: false };
  assert.equal(env.checkIsabelleSniperStash(player, ui, audio), true);
  assert.equal(player.m77GaussAmmo, 10, 'Isabelle sniper cache must refill real player.m77GaussAmmo');

  env.clearEnvironment();
});

test('v88.0 main.js disposes vaporized Zero-G acid globules and Compound Bow Plasma Arrows cauterize Xenomorphs', () => {
  const mainSrc = fs.readFileSync('js/main.js', 'utf8');
  assert.match(mainSrc, /disposeObject\(glob\.mesh, this\.horde\.sharedResources\)/);
  assert.match(mainSrc, /type: 'plasma_arrow'/);

  const scene = new THREE.Scene();
  const horde = new XenomorphHorde(scene, audio);
  const warrior = horde.spawnBattleUnit({ id: 'plasma-arrow-xeno', actorType: 'warrior', factionId: 'hive', position: [3, 0], hp: 1000, maxHp: 1000 });
  warrior.regenActive = true;
  warrior.isFrontalShielded = true;
  warrior.isOfficer = true;

  horde.checkMeleeHits({ origin: new THREE.Vector3(3, 0, 0), radius: 2.2, damage: 150, type: 'plasma_arrow' });
  assert.equal(warrior.regenActive, false, 'plasma_arrow must cauterize Xenomorph regeneration');
  assert.equal(warrior.isFrontalShielded, false, 'plasma_arrow must melt frontal chitin shield');
  horde.clearWave();
});
