import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';

import { BossManager, resolveBossSpawnAudioCue } from '../js/entities/Bosses.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { AudioEngine } from '../js/engine/AudioEngine.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { SentryGun } from '../js/entities/SentryGun.js';
import { FalconDrone } from '../js/entities/FalconDrone.js';

function makeAudioSpy() {
  const calls = [];
  const audio = new Proxy({}, {
    get: (_, prop) => (...args) => { calls.push({ cue: String(prop), args }); }
  });
  return { audio, calls };
}

test('v79: every boss in BOSS_REGISTRY resolves to a real species-accurate AudioEngine cue (never Yautja roar on Xeno/Engineer/Fauna)', () => {
  const entries = Object.values(BOSS_REGISTRY);
  assert.ok(entries.length >= 42, `Expected >=42 bosses in registry, got ${entries.length}`);

  for (const def of entries) {
    const cue = resolveBossSpawnAudioCue(def.id, def);
    assert.equal(typeof AudioEngine.prototype[cue], 'function', `AudioEngine.${cue} must exist for boss ${def.id}`);
    if (def.species !== 'yautja') {
      assert.notEqual(cue, 'playYautjaRoar', `Non-Yautja boss ${def.id} (${def.species}) must never roar like a Yautja`);
    }
  }

  assert.equal(resolveBossSpawnAudioCue('xenomorph_queen'), 'playAlienQueenPheromoneHiss');
  assert.equal(resolveBossSpawnAudioCue('awakened_engineer'), 'playEngineerAwakeningRoar');
  assert.equal(resolveBossSpawnAudioCue('paradise_neomorph'), 'playNeomorphShriek');
  assert.equal(resolveBossSpawnAudioCue('the_offspring'), 'playOffspringShriek');
  assert.equal(resolveBossSpawnAudioCue('feral_predator_boss'), 'playFeralPredatorPrimalRoar');
  assert.equal(resolveBossSpawnAudioCue('berserker_super_predator'), 'playBerserkerRoar');
  assert.equal(resolveBossSpawnAudioCue('vydrach_boss'), 'playVydrachRoar');
  assert.equal(resolveBossSpawnAudioCue('vara_kesh_reaper'), 'playHellhoundSnarlRoar');
  assert.equal(resolveBossSpawnAudioCue('jungle_hunter_boss'), 'playYautjaRoar');

  // Verify live BossManager.spawnBoss invokes the authentic Queen cue rather than playYautjaRoar
  const scene = new THREE.Scene();
  const { audio, calls } = makeAudioSpy();
  const bm = new BossManager(scene, audio);
  bm.spawnBoss('xenomorph_queen', new THREE.Vector3(0, 0, 12));
  assert.ok(calls.some(c => c.cue === 'playAlienQueenPheromoneHiss'), 'Spawning Xenomorph Queen must trigger Queen hiss/shriek');
  assert.ok(!calls.some(c => c.cue === 'playYautjaRoar'), 'Spawning Xenomorph Queen must not play Yautja roar');
  bm.clear();
});

test('v79: Xenomorphs are biologically immune to Zero-G molecular acid globules while non-Xenomorphs burn', () => {
  const scene = new THREE.Scene();
  const { audio } = makeAudioSpy();
  const horde = new XenomorphHorde(scene, audio);
  const player = { hp: 1000, position: new THREE.Vector3(50, 0, 50), takeDamage() {} };

  const xenoMesh = new THREE.Group();
  xenoMesh.position.set(0, 1.2, 0);
  scene.add(xenoMesh);
  const xeno = { mesh: xenoMesh, type: 'warrior', hp: 200, maxHp: 200, speed: 0, radius: 1 };
  horde.aliens.push(xeno);

  horde.spawnZeroGAcidGlobule(new THREE.Vector3(0, 0.2, 0));
  assert.equal(horde.zeroGAcidGlobules.length, 1);
  horde.zeroGAcidGlobules[0].mesh.position.set(0, 1.2, 0);
  horde.zeroGAcidGlobules[0].baseY = 1.2;
  horde.zeroGAcidGlobules[0].driftVel.set(0, 0, 0);

  horde.update(0.016, player);
  assert.equal(xeno.hp, 200, 'Xenomorph bio-silicon carapace must be 100% immune to its own molecular acid');
  assert.equal(horde.zeroGAcidGlobules.length, 1, 'Globule must not be consumed by an immune Xenomorph');

  // A non-Xenomorph target (fauna) touching the same globule DOES take acid burn
  const faunaMesh = new THREE.Group();
  faunaMesh.position.set(0, 1.2, 0);
  scene.add(faunaMesh);
  const fauna = { mesh: faunaMesh, type: 'grizzly_bear', isFauna: true, home: new THREE.Vector3(0, 0, 0), hp: 300, maxHp: 300, speed: 0, radius: 1 };
  horde.aliens.push(fauna);

  horde.update(0.016, player);
  assert.equal(fauna.hp, 160, 'Non-Xenomorph fauna must take 140 acid damage from Zero-G acid globule');
  assert.equal(horde.zeroGAcidGlobules.length, 0, 'Globule dissipates on burning a non-Xenomorph target');
  horde.clearWave();
});

test('v79: Celtic Bio-Mask applies its +25% acid resistance, water short-circuits cloak, and FalconDrone guards fauna kills', () => {
  const scene = new THREE.Scene();
  const { audio, calls } = makeAudioSpy();
  const player = new Player(scene, CHARACTERS_DATA[0], audio);

  // Baseline acid hit with Jungle Hunter mask (bioMaskIndex = 0)
  player.bioMaskIndex = 0;
  player.hp = 1000;
  player.maxHp = 1000;
  player.takeDamage(100, true);
  const baseDamage = 1000 - player.hp;

  // Celtic Bio-Mask (bioMaskIndex = 1) applies 25% acid damage reduction
  player.bioMaskIndex = 1;
  player.hp = 1000;
  player.takeDamage(100, true);
  const celticDamage = 1000 - player.hp;
  assert.ok(Math.abs(celticDamage - baseDamage * 0.75) < 0.01, `Expected Celtic acid damage ${baseDamage * 0.75}, got ${celticDamage}`);

  // Water cloak short-circuit (Predator 1987)
  player.isCloaked = true;
  player.waterCloakCooldown = 0;
  const sparks = [];
  player.triggerWaterCloakDisruption(audio, { emitSparks: (p, n) => sparks.push(n) }, null);
  assert.equal(player.isCloaked, false, 'Water immersion must short-circuit optical camouflage');
  assert.ok(player.cloakFlickerTimer > 0);
  assert.ok(sparks.length > 0);
  assert.ok(calls.some(c => c.cue === 'playWaterCloakShortCircuit'));
  player.dispose();

  // FalconDrone killing non-Xenomorph fauna must NOT spawn acid pools or chitin gore
  class TestDrone extends FalconDrone {
    buildDroneMesh() { this.mesh = new THREE.Group(); }
  }
  const drone = new TestDrone(scene, audio);
  const goreHits = [];
  const horde = new XenomorphHorde(scene, audio, { spawnDismemberment: p => goreHits.push(p) });
  const faunaMesh = new THREE.Group();
  scene.add(faunaMesh);
  const fauna = { mesh: faunaMesh, type: 'wolf', isFauna: true, hp: 50, maxHp: 50 };
  horde.aliens.push(fauna);
  drone.firePlasmaStrafing(fauna, horde);
  assert.equal(horde.acidPools.length, 0);
  assert.equal(goreHits.length, 0);
  drone.clear();
});

test('v79: UA 571-C SentryGun exposes HUD/calibration state, enforces 120° arc + LOS + species biology, and cleans up tracers', () => {
  const scene = new THREE.Scene();
  const { audio } = makeAudioSpy();
  const sentry = new SentryGun(scene, audio);
  const goreHits = [];
  const horde = new XenomorphHorde(scene, audio, { spawnDismemberment: p => goreHits.push(p) });

  assert.equal(sentry.isDeployed, false);
  assert.equal(sentry.mesh, null);

  // Deploy facing +Z at origin
  const unit = sentry.deploySentry(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 1));
  assert.equal(sentry.isDeployed, true);
  assert.equal(sentry.mesh, unit.group);
  assert.equal(sentry.ammo, 500);
  assert.equal(sentry.maxAmmo, 500);
  assert.equal(sentry.findNearestSentry(new THREE.Vector3(1.5, 0, 1), 3.5), unit);

  // 1) Target BEHIND tripod (-Z) is outside canonical 120° arc → ignored
  const rearMesh = new THREE.Group();
  rearMesh.position.set(0, 0, -10);
  scene.add(rearMesh);
  const rearXeno = { mesh: rearMesh, type: 'warrior', hp: 100, maxHp: 100 };
  horde.aliens.push(rearXeno);
  sentry.update(0.1, horde, { hasLineOfSight: () => true });
  assert.equal(unit.target, null, 'Sentry must ignore targets behind its calibrated 120° arc');
  assert.equal(unit.ammo, 500);

  // 2) Target IN FRONT (+Z) but behind solid wall (hasLineOfSight: false) → ignored
  const frontMesh = new THREE.Group();
  frontMesh.position.set(0, 0, 10);
  scene.add(frontMesh);
  const frontXeno = { mesh: frontMesh, type: 'warrior', hp: 100, maxHp: 100 };
  horde.aliens.push(frontXeno);
  sentry.update(0.1, horde, { hasLineOfSight: () => false });
  assert.equal(unit.target, null, 'Sentry must never fire through solid walls when LOS is blocked');
  assert.equal(unit.ammo, 500);

  // 3) Clear LOS in front (+Z) → acquires target, fires 5-round burst, spawns 10mm tracer, kills Xenomorph with acid/gore
  sentry.update(0.1, horde, { hasLineOfSight: () => true });
  assert.equal(unit.ammo, 495);
  assert.equal(sentry.tracers.length, 1, 'Firing burst must spawn visible 10mm tracer line');
  assert.equal(horde.acidPools.length, 1, 'Killed Xenomorph spawns acid pool');
  assert.equal(goreHits.length, 1, 'Killed Xenomorph spawns chitin dismemberment');

  // Tracer expires cleanly in simulation time
  sentry.update(0.15, horde, { hasLineOfSight: () => true });
  assert.equal(sentry.tracers.length, 0, 'Tracer must expire and dispose cleanly via simulation delta');

  // 4) Killing non-Xenomorph fauna in front spawns ZERO acid pools or chitin limbs
  const faunaMesh = new THREE.Group();
  faunaMesh.position.set(0, 0, 8);
  scene.add(faunaMesh);
  const fauna = { mesh: faunaMesh, type: 'grizzly_bear', isFauna: true, hp: 50, maxHp: 50 };
  horde.aliens.push(fauna);
  unit.fireCooldown = 0;
  sentry.update(0.1, horde, { hasLineOfSight: () => true });
  assert.equal(horde.acidPools.length, 1, 'Fauna kill must NOT add an extra acid pool');
  assert.equal(goreHits.length, 1, 'Fauna kill must NOT add chitin dismemberment');

  sentry.clear();
  horde.clearWave();
  assert.equal(sentry.isDeployed, false);
  assert.equal(sentry.tracers.length, 0);
});

test('v79: AudioEngine biome footsteps and main.js water/rain cloak, Trax-Net synthetics, M314 tracker & hard-lock height', () => {
  const mainSrc = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const audioSrc = fs.readFileSync(new URL('../js/engine/AudioEngine.js', import.meta.url), 'utf8');

  for (const surface of ['water', 'earth', 'sand', 'stone', 'resin', 'grid']) {
    assert.match(audioSrc, new RegExp(`surface === '${surface}'`), `AudioEngine.playFootstepSurface must support ${surface}`);
  }
  assert.match(mainSrc, /triggerWaterCloakDisruption/, 'main.js must wire Predator 1987 aquatic cloak disruption');
  assert.match(mainSrc, /_rainCloakFlickerTimer/, 'main.js must wire AVP:R rain/storm cloak static shimmer');
  assert.match(mainSrc, /this\.sentryGun\.update\(delta, this\.strikeHorde, this\.env\)/, 'main.js must pass environment for SentryGun LOS');
  assert.match(mainSrc, /this\.synthetics\?\.androids/, 'main.js must read synthetics.androids for Trax-Net & M314 tracking');
  assert.match(mainSrc, /nearestDist < 25\.0 && !this\.player\.isUnmasked\?\.\(\)/, 'M314 electronic ping must mute when hunter is unmasked');
  assert.match(mainSrc, /getLockedTargetAimPosition\?\.\(hardLock\)/, 'Hard-lock reticle & tri-laser must use canonical target elevation');
});
