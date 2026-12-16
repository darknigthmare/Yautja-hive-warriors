import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { WeatherSystem } from '../js/engine/WeatherSystem.js';

const audio = new Proxy({}, { get: () => () => {} });
const ui = { showAnnouncement() {} };
const particles = {
  emitSparks() {},
  emitExplosion() {},
  emitAlienBloodSpurt() {},
  emitAcidSplash() {},
  emitPlasmaExplosion() {}
};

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

function makeBossManager(pos = new THREE.Vector3(), { hp = 5000, type = 'praetorian', hasPhaseShield = false } = {}) {
  const mesh = new THREE.Group();
  mesh.position.copy(pos);
  const calls = [];
  const boss = {
    hp,
    maxHp: hp,
    type,
    mesh,
    hasPhaseShield,
    phaseShieldHp: hasPhaseShield ? 500 : 0,
    regenActive: true,
    isFrontalShielded: true,
    isStunned: false,
    stunTimer: 0
  };
  const manager = {
    activeBoss: boss,
    calls,
    takeDamage(amount, horde, details) {
      calls.push({ amount, horde, details });
      boss.hp = Math.max(0, boss.hp - amount);
      return { damage: amount };
    }
  };
  return { boss, manager };
}

function makeAlien(pos = new THREE.Vector3(), opts = {}) {
  const mesh = new THREE.Group();
  mesh.position.copy(pos);
  return {
    hp: opts.hp ?? 1000,
    maxHp: opts.hp ?? 1000,
    speed: opts.speed ?? 10,
    type: opts.type ?? 'warrior',
    species: opts.species ?? 'xenomorph',
    isFauna: opts.isFauna ?? false,
    regenActive: opts.regenActive ?? true,
    isFrontalShielded: opts.isFrontalShielded ?? true,
    isStunned: false,
    stunTimer: 0,
    radius: 0.9,
    mesh
  };
}

test('v84.0 source audit: zero dead activeBosses loops or raw boss.hp -= bypasses remain in Player or ReferenceEnvironmentMechanisms', () => {
  const refSrc = fs.readFileSync('js/entities/ReferenceEnvironmentMechanisms.js', 'utf8');
  const playerSrc = fs.readFileSync('js/entities/Player.js', 'utf8');

  const activeBossesRefs = refSrc.match(/\bbosses\.activeBosses\b/g) || [];
  // Only the single backward-compat check inside _damageReferenceBoss is allowed (2 tokens: Array.isArray + for-of)
  assert.equal(activeBossesRefs.length, 2, 'activeBosses should only appear inside _damageReferenceBoss fallback');
  assert.equal(/\bactiveSynthetics\b/.test(refSrc.replace(/synthetics\?\.androids \?\? synthetics\?\.activeSynthetics/, '')), false);
  assert.equal(/bosses\.activeBoss\.hp\s*-=/.test(refSrc), false, 'ReferenceEnvironmentMechanisms must route boss damage via _damageReferenceBoss');
  assert.equal(/bosses\.activeBoss\.hp\s*-=/.test(playerSrc), false, 'Player must route boss damage via bosses.takeDamage');
});

test('v84.0 traps route boss damage through real BossManager.activeBoss & takeDamage with thermal cauterization', () => {
  const { env } = makeEnv();
  const origin = new THREE.Vector3(0, 0, 0);

  // 1. Dutch Log Trap
  {
    const { boss, manager } = makeBossManager(new THREE.Vector3(3, 0, 0));
    env.dutchLogTrap = { pos: origin.clone(), triggerPos: origin.clone(), isTriggered: false };
    assert.equal(env.checkDutchLogTrapTrigger(origin, true, audio, { aliens: [] }, manager, particles, ui), true);
    assert.equal(manager.calls.length, 1);
    assert.equal(manager.calls[0].amount, 420);
    assert.equal(boss.isStunned, true);
    assert.ok(boss.stunTimer >= 2.5);
  }

  // 2. Rebel Fuel Barrels + Val Verde active fire zone burn & cauterize
  {
    const { boss, manager } = makeBossManager(new THREE.Vector3(4, 0, 0));
    const alien = makeAlien(new THREE.Vector3(4, 0, 0));
    const horde = { aliens: [alien] };
    env.rebelFuelDepot = { pos: origin.clone(), isBlown: false };
    assert.equal(env.checkRebelFuelBarrelsDamage(origin, 100, audio, horde, manager, particles, ui), true);
    assert.equal(manager.calls.length, 1);
    assert.equal(manager.calls[0].amount, 400);
    assert.equal(boss.regenActive, false);
    assert.equal(boss.isFrontalShielded, false);
    assert.equal(alien.regenActive, false);
    assert.equal(alien.isFrontalShielded, false);
    const hpAfterBlast = alien.hp;
    // Active Val Verde fire zone must keep burning & cauterizing during updateLevelDesignV56
    alien.regenActive = true;
    env.updateLevelDesignV56(0.5, null, horde, manager, audio, particles, ui);
    assert.ok(alien.hp < hpAfterBlast - 40, 'activeValVerdeFireZones must burn enemies inside 8.5m');
    assert.equal(alien.regenActive, false);
  }

  // 3. Mac's Perimeter Flare/Claymore Tripwire
  {
    const { boss, manager } = makeBossManager(new THREE.Vector3(3, 0, 0));
    const alien = makeAlien(new THREE.Vector3(2, 0, 0));
    env.macPerimeterTripwire = { pos: origin.clone(), isTriggered: false };
    assert.equal(env.checkFlareTripwireTrigger(origin, audio, { aliens: [alien] }, manager, particles, ui), true);
    assert.equal(manager.calls.length, 1);
    assert.equal(manager.calls[0].amount, 350);
    assert.equal(alien.regenActive, false);
    assert.equal(alien.isFrontalShielded, false);
  }

  // 4. Eastern Columbia Lightning & 5. Neon Transformer
  {
    const { manager: m1 } = makeBossManager(new THREE.Vector3(5, 0, 0));
    env.easternColumbiaSpire = { pos: origin.clone(), cooldown: 0 };
    assert.equal(env.checkEasternColumbiaLightning({ position: origin.clone() }, ui, audio, { aliens: [] }, m1, particles), true);
    assert.equal(m1.calls[0].amount, 350);

    const { manager: m2 } = makeBossManager(new THREE.Vector3(5, 0, 0));
    env.neonTransformer = { pos: origin.clone(), isOverloaded: false };
    assert.equal(env.checkNeonTransformerOverload(origin, 50, audio, { aliens: [] }, m2, particles, ui), true);
    assert.equal(m2.calls[0].amount, 280);
  }

  // 6. Boiling Tar (300°C) + 7. Boulder Deadfall
  {
    const { boss, manager } = makeBossManager(new THREE.Vector3(3, 0, 0));
    const alien = makeAlien(new THREE.Vector3(3, 0, 0));
    env.boilingTarKettle = { pos: origin.clone(), isSpilled: false };
    assert.equal(env.checkBoilingTarSpillDamage(origin, 50, audio, { aliens: [alien] }, manager, particles, ui), true);
    assert.equal(manager.calls[0].amount, 260);
    assert.equal(boss.regenActive, false);
    assert.equal(alien.regenActive, false);
    assert.equal(alien.isFrontalShielded, false);

    const { manager: mBoulder } = makeBossManager(new THREE.Vector3(2, 0, 0));
    const trap = { pos: origin.clone(), pegPos: origin.clone(), isDropped: false, isDropping: false, boulderMesh: new THREE.Group(), group: new THREE.Group() };
    env.boulderTraps = [trap];
    assert.equal(env.checkBoulderDeadfallDamage(origin, 50, audio, { aliens: [] }, mBoulder, particles, ui), true);
    assert.equal(mBoulder.calls[0].amount, 500);
  }

  // 8. Nikolai Claymores + 9. Mr. Black Super Predator Ship Thruster + 10. Royce Tripwire + 11. Cuchillo Decoy
  {
    const { manager: mNik } = makeBossManager(new THREE.Vector3(4, 0, 0));
    env.nikolaiBlastMemorial = { craterPos: origin.clone(), isDetonated: false };
    assert.equal(env.checkNikolaiClaymoreInteraction({ position: origin.clone() }, ui, audio, { aliens: [] }, mNik, particles), true);
    assert.equal(mNik.calls[0].amount, 650);

    const { manager: mShip } = makeBossManager(new THREE.Vector3(0, 0, -25));
    env.superPredatorShipDais = { pos: new THREE.Vector3(0, 0, -30), consolePos: new THREE.Vector3(0, 0, -30), isOverloaded: false };
    assert.equal(env.checkSuperPredatorShipInteraction({ position: new THREE.Vector3(0, 0, -30) }, ui, audio, { aliens: [] }, mShip, particles), true);
    assert.equal(mShip.calls[0].amount, 750);

    const { manager: mRoyce } = makeBossManager(new THREE.Vector3(2, 0, 0));
    env.royceTripwireTrap = { pos: origin.clone(), isTripped: false, group: new THREE.Group() };
    assert.equal(env.checkRoyceTripwireTrigger(origin, audio, { aliens: [] }, mRoyce, particles, ui), true);
    assert.equal(mRoyce.calls[0].amount, 380);

    const { manager: mCuch } = makeBossManager(new THREE.Vector3(2, 0, 0));
    env.cuchilloAcousticDecoy = { decoyPos: origin.clone(), isDetonated: false, isDisarmed: false };
    env.triggerCuchilloDecoyBlast(audio, { aliens: [] }, mCuch, particles, ui);
    assert.equal(mCuch.calls[0].amount, 400);
  }

  // 12. Cryo Nitrogen Tank + 13. Nebraska Harpoon + 14. Ark Turbine Overload
  {
    const { manager: mCryo } = makeBossManager(new THREE.Vector3(3, 0, 0));
    env.cryoNitrogenTanks = [{ pos: origin.clone(), isRuptured: false }];
    assert.equal(env.checkCryoNitrogenTankTrigger(origin, audio, { aliens: [] }, mCryo, particles, ui), true);
    assert.equal(mCryo.calls[0].amount, 350);

    const { manager: mHarp } = makeBossManager(new THREE.Vector3(3, 0, 0));
    env.nebraskaHarpoonRig = { pos: origin.clone(), isFired: false };
    assert.equal(env.checkNebraskaHarpoonRig({ position: origin.clone() }, ui, audio, { aliens: [] }, mHarp, particles), true);
    assert.equal(mHarp.calls[0].amount, 700);

    const { boss: bTurb, manager: mTurb } = makeBossManager(new THREE.Vector3(3, 4.5, 0));
    env.crashedArkTurbine = { pos: new THREE.Vector3(0, 4.5, 0), isDetonated: false };
    assert.equal(env.checkTurbineCoreOverload({ position: new THREE.Vector3(0, 5.0, 0) }, ui, audio, { aliens: [] }, mTurb, particles), true);
    assert.equal(mTurb.calls[0].amount, 900);
    assert.equal(bTurb.regenActive, false);
  }

  env.clearEnvironment();
});

test('v84.0 wall-safe trap knockback prevents clipping and zero-vector NaN', () => {
  const { env } = makeEnv();
  const origin = new THREE.Vector3(0, 0, 0);
  const knockCalls = [];
  env.resolveKnockback = (pos, dir, dist) => {
    knockCalls.push({ dir: dir.clone(), dist });
    // Simulate a solid wall at x = 4
    pos.x = Math.min(4, pos.x + dir.x * dist);
  };

  const nearWall = makeAlien(new THREE.Vector3(2, 0, 0));
  const exactOrigin = makeAlien(new THREE.Vector3(0, 0, 0));
  env.macPerimeterTripwire = { pos: origin.clone(), isTriggered: false };
  env.checkFlareTripwireTrigger(origin, audio, { aliens: [nearWall, exactOrigin] }, null, particles, ui);

  assert.equal(knockCalls.length, 1, 'exact-origin actor skips zero-vector normalize without NaN');
  assert.equal(nearWall.mesh.position.x, 4, 'knockback stops cleanly at solid wall');
  assert.ok(Number.isFinite(exactOrigin.mesh.position.x) && Number.isFinite(exactOrigin.mesh.position.z));
  env.clearEnvironment();
});

test('v84.0 dead entity APIs fixed: LA Water Tower hits synthetics.androids & Killer of Killers props hit real horde actors', () => {
  const { env } = makeEnv();
  const origin = new THREE.Vector3(0, 0, 0);

  // 1. Water Tower electrocutes real synthetics.androids and calls defeatSynthetic
  const defeatedSyn = [];
  const syn = { hp: 300, mesh: new THREE.Group(), isEMPStunned: false, empStunTimer: 0 };
  syn.mesh.position.set(3, 0, 0);
  const synthetics = {
    androids: [syn],
    defeatSynthetic(actor, details) { defeatedSyn.push({ actor, details }); }
  };
  env.laRooftopExpansion = { towerPos: origin.clone(), towerHp: 50, isTowerRuptured: false, towerGroup: new THREE.Group() };
  env.checkWaterTowerDamage({ origin: origin.clone(), radius: 2, damage: 100 }, audio, particles, { aliens: [] }, synthetics);
  assert.equal(syn.isEMPStunned, true);
  assert.equal(defeatedSyn.length, 1);
  assert.equal(defeatedSyn[0].details.cause, 'environment-water-tower');

  // 2. Trio Cryo-Stasis Pods hits real horde actors (mesh.position / hp) & routes Apex Gladiator boss via takeDamage after stripping shield
  const hordeHits = [];
  const xeno = makeAlien(new THREE.Vector3(4, 0, 0), { hp: 800 });
  const horde = {
    aliens: [xeno],
    applyDamage(actor, amount, details) { hordeHits.push({ actor, amount, details }); actor.hp = Math.max(0, actor.hp - amount); }
  };
  const { boss, manager } = makeBossManager(new THREE.Vector3(4, 0, 0), { type: 'apex_gladiator_predator', hasPhaseShield: true });
  env.trioCryoStasisPods = { pos: origin.clone(), isAwakened: false };
  assert.equal(env.checkStasisTrioAwakeningInteraction({ position: origin.clone(), maxHp: 1000, hp: 500 }, ui, audio, manager, horde, particles), true);
  assert.equal(hordeHits.length, 1);
  assert.equal(hordeHits[0].amount, 1000);
  assert.equal(boss.hasPhaseShield, false);
  assert.equal(boss.phaseShieldHp, 0);
  assert.equal(manager.calls.length, 1);
  assert.equal(manager.calls[0].amount, 2000);

  // 3. Kenji Bamboo Decoy & 4. Torres Browning .50 Cal operate on real horde actors
  const xeno2 = makeAlien(new THREE.Vector3(6, 0, 0), { hp: 800 });
  const horde2 = { aliens: [xeno2], applyDamage(actor, amount) { actor.hp = Math.max(0, actor.hp - amount); } };
  env.kenjiBambooDecoy = { pos: origin.clone(), isTriggered: false };
  assert.equal(env.checkKenjiBambooDecoyInteraction({ position: origin.clone() }, ui, audio, horde2), true);
  assert.equal(xeno2.distractionTimer, 8.0);
  assert.ok(xeno2.targetPosition.equals(origin));

  env.torresBrowningNest = { pos: origin.clone(), isFired: false };
  assert.equal(env.checkTorresBrowningInteraction({ position: origin.clone() }, ui, audio, horde2, particles), true);
  assert.equal(xeno2.hp, 0);
  env.clearEnvironment();
});

test('v84.0 acid trenches spare acid-immune Xenomorphs while dissolving non-Xeno fauna; acid rain respects overhead shelter & hastes only Xenos', () => {
  const { env } = makeEnv();

  // Acid trench biology
  const xeno = makeAlien(new THREE.Vector3(0, -1.2, 0), { hp: 500, species: 'xenomorph' });
  const fauna = makeAlien(new THREE.Vector3(0, -1.2, 0), { hp: 50, species: 'fauna', isFauna: true, type: 'hellhound' });
  const defeated = [];
  const horde = {
    aliens: [xeno, fauna],
    isXenomorphActor: a => a.species === 'xenomorph' && !a.isFauna,
    defeatAlien(a, d) { defeated.push({ a, d }); }
  };
  env.acidTrenches = [{ minX: -5, maxX: 5, minZ: -5, maxZ: 5, baseY: -1.5, bridges: [] }];
  env.updateReferenceMechanisms(1.0, horde, audio, null, particles, null, ui, null);
  assert.equal(xeno.hp, 500, 'Xenomorph must be immune to acid trenches');
  assert.ok(fauna.hp <= 0, 'Non-Xenomorph fauna dissolves in acid trench');
  assert.equal(defeated.length, 1);

  // Acid rain shelter + cloak flicker + Xenomorph-only +15% haste
  env.acidRainParticleSystem = new THREE.Group();
  env.acidRainDrops = [];
  env.acidRainActive = true;
  env.acidRainDuration = 10;
  env.acidRainTimer = 50;

  let exposedDmg = 0;
  const cloakedPlayer = {
    position: new THREE.Vector3(0, 6.0, 0), // Perched high in open sky: still exposed!
    isCloaked: true,
    cloakFlickerTimer: 0,
    takeDamage(dmg) { exposedDmg += dmg; }
  };
  env.canAccessAir = () => true; // Open sky (no roof)
  const rainXeno = makeAlien(new THREE.Vector3(0, 0, 0), { speed: 10, species: 'xenomorph' });
  const rainFauna = makeAlien(new THREE.Vector3(2, 0, 0), { speed: 10, species: 'fauna', isFauna: true });
  const rainHorde = { aliens: [rainXeno, rainFauna], isXenomorphActor: a => a.species === 'xenomorph' && !a.isFauna };
  env.updateAcidRain(0.5, rainHorde, cloakedPlayer, audio);
  assert.ok(exposedDmg > 0, 'Exposed perched cloaked hunter still takes acid rain damage');
  assert.ok(cloakedPlayer.cloakFlickerTimer > 0, 'Falling acid rain flickers optical cloak');
  assert.ok(Math.abs(rainXeno.speed - 11.5) < 1e-6, 'Xenomorph receives canonical +15% caustic haste');
  assert.equal(rainFauna.speed, 10, 'Non-Xenomorph fauna does not receive Xenomorph caustic haste');
  assert.equal(rainXeno.mesh.position.y, 0, 'Acid rain must not jitter actor Y');

  // Under roof shelter -> zero damage
  let shelteredDmg = 0;
  const shelteredPlayer = { position: new THREE.Vector3(0, 0, 0), isCloaked: false, takeDamage(dmg) { shelteredDmg += dmg; } };
  env.canAccessAir = () => false; // Covered by roof
  env.updateAcidRain(0.5, rainHorde, shelteredPlayer, audio);
  assert.equal(shelteredDmg, 0, 'Player under physical roof shelter takes zero acid rain damage');
  env.clearEnvironment();
});

test('v84.0 Player.performGroundSlam routes boss damage via takeDamage and cleanly defeats killed synthetics', () => {
  const scene = new THREE.Scene();
  const player = new Player(scene, CHARACTERS_DATA[0], audio);
  player.position.set(0, 0, 0);
  const slamPos = new THREE.Vector3(2, 0, 0);

  const { manager } = makeBossManager(slamPos);
  const defeatedSyn = [];
  const syn = { hp: 200, mesh: new THREE.Group(), isEMPStunned: false, empStunTimer: 0, isBisected: false };
  syn.mesh.position.copy(slamPos);
  const synthetics = {
    androids: [syn],
    emitWhiteSyntheticBlood() {},
    bisectSynthetic(a) { a.isBisected = true; },
    defeatSynthetic(a, details) { defeatedSyn.push({ a, details }); }
  };

  assert.equal(player.performGroundSlam({ aliens: [] }, manager, synthetics, ui, particles), true);
  // Advance simulation clock past 280ms slam delay
  player.update(0.35, {}, null, null, null);

  assert.equal(manager.calls.length, 1);
  assert.equal(manager.calls[0].amount, 300);
  assert.equal(defeatedSyn.length, 1);
  assert.equal(defeatedSyn[0].details.cause, 'cybernetic-slam');
  player.dispose?.();
});

test('v84.0 WeatherSystem gas pipe explosions fire incendiary thermal hits and steam vents cauterize regeneration', () => {
  const scene = new THREE.Scene();
  const weather = new WeatherSystem(scene);
  const horde = new XenomorphHorde(scene, audio);

  weather.spawnGasPipes(2);
  const pipePos = weather.pipes[0].pos.clone();
  const warrior = horde.spawnBattleUnit({ id: 'gas-test-xeno', actorType: 'warrior', factionId: 'hive', position: [pipePos.x, pipePos.z], hp: 2000, maxHp: 2000 });
  warrior.regenActive = true;
  warrior.isFrontalShielded = true;
  warrior.isOfficer = true;

  weather.checkExplosions(pipePos, 1.5, horde, particles);
  assert.ok(warrior.hp < 2000, 'Gas pipe explosion damages nearby Xenomorph');
  assert.equal(warrior.regenActive, false, 'Gas pipe explosion must cauterize Xenomorph regeneration');
  assert.equal(warrior.isFrontalShielded, false, 'Gas pipe explosion must melt frontal chitin shield');

  // Steam vent cauterization + null-mesh resilience
  weather.spawnSteamVents(1);
  const vent = weather.steamVents[0];
  vent.isErupting = true;
  vent.eruptDuration = 2.4;
  const steamVictim = { hp: 1000, mesh: new THREE.Group(), isAirborne: true, regenActive: true };
  steamVictim.mesh.position.copy(vent.pos);
  const nullMeshActor = { hp: 500, mesh: null, regenActive: true };
  weather.update(0.5, undefined, null, null, { aliens: [steamVictim, nullMeshActor] });
  assert.equal(steamVictim.regenActive, false, 'Superheated steam vent must cauterize Xenomorph regeneration');
  assert.ok(Math.abs(steamVictim.hp - (1000 - 47.5)) < 1e-6);

  weather.clear();
  horde.clearWave();
});
