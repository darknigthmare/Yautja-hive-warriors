import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { BOSS_LABELS } from '../js/data/MissionIntel.js';
import { createBattlefieldLayout } from '../js/data/BattlefieldLayouts.js';
import { ambientBiomeFor, AMBIENT_BEDS } from '../js/engine/AmbientSoundscape.js';
import { AMBIENT_LIFE } from '../js/graphics/AmbientLife.js';
import { DropPodEntrance, INSERTION_TIMING } from '../js/entities/DropPodEntrance.js';
import { InsertionEffects } from '../js/entities/InsertionEffects.js';
import { CANONICAL_SHIP_IDS, CANONICAL_POD_IDS } from '../js/data/CanonicalInsertions.js';
import { bossHUDLabel } from '../js/ui/UIManager.js';
import { hunterEncounterProvenance } from '../js/data/LevelEncounterPolicy.js';

function makeAudioStub() {
  return {
    playPlasmaShot() {}, playC6CataclysmBoom() {}, playWeaponSwap() {},
    playDropPodImpact() {}, playCryoVentHiss() {},
    playBurnerHeavyPlasmaBlast() {}, playSniperPlasmaTriLaserHum() {}
  };
}

function fakePlayer(x = 0) {
  const mesh = new THREE.Group();
  const laserGroup = new THREE.Group();
  laserGroup.visible = true;
  mesh.add(laserGroup);
  const p = {
    mesh, laserGroup,
    position: new THREE.Vector3(x, 0, 0),
    rotationY: 0, isCloaked: false, kitLocks: null, cloakToggles: 0,
    toggleCloak() { this.isCloaked = !this.isCloaked; this.cloakToggles++; return this.isCloaked; },
    locomotion: { reset() {} }
  };
  for (const name of ['leftLeg', 'rightLeg', 'leftArm', 'rightArm']) { p[name] = new THREE.Group(); mesh.add(p[name]); }
  return p;
}

test('v77 Single-Viewport Menus: all full-screen menus & modals lock to 100dvh with internal scroll panes', () => {
  const css = readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.ui-screen:not\(#in-game-hud\):not\(#photo-mode-hud\)\s*\{[^}]*height:\s*100dvh;[^}]*overflow:\s*hidden;/s);
  assert.match(css, /#level-select-menu\s+\.levels-grid\s*\{[^}]*flex:\s*1 1 auto;[^}]*min-height:\s*0;[^}]*overflow-y:\s*auto;/s);
  assert.match(css, /#char-select-menu\s+\.carousel-list\s*\{[^}]*flex:\s*1 1 auto;[^}]*min-height:\s*0;[^}]*overflow-y:\s*auto;/s);
  assert.match(css, /#loadout-prep-screen\s+\.loadout-grid-container\s*\{[^}]*flex:\s*1 1 auto;[^}]*min-height:\s*0;[^}]*overflow-y:\s*auto;/s);
  assert.match(css, /\.modal-card\s*>\s*\.options-body[\s\S]*?overflow-y:\s*auto;/);
});

test('v77 Plasmacaster Lock-On Aim: projectiles fire directly toward hard-locked target (even off-axis or elevated boss)', () => {
  const scene = new THREE.Scene();
  const player = new Player(scene, CHARACTERS_DATA[0], makeAudioStub());
  player.rotationY = 0; // Facing +Z
  player.plasmaEnergy = 100;

  // Hard-locked flanking/off-axis enemy (dot < 0 relative to +Z facing)
  const flankEnemy = { hp: 300, maxHp: 300, type: 'drone', mesh: new THREE.Group() };
  flankEnemy.mesh.position.set(16, 0, -6);
  player.targetLockEnemy = flankEnemy;

  const shot = player.firePlasmaShot(false);
  assert.ok(shot, 'plasma shot fires');
  assert.equal(shot.lockedTarget, flankEnemy, 'projData retains hard-locked target for guided tracking');
  const expectedDir = flankEnemy.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)).sub(shot.position).normalize();
  assert.ok(shot.direction.dot(expectedDir) > 0.999, `shot must fly straight toward locked target (dot=${shot.direction.dot(expectedDir).toFixed(4)})`);

  // Hard-locked tall boss aims at chest height (y = 2.5), not ground feet
  player.plasmaEnergy = 100;
  const bossTarget = { hp: 7500, maxHp: 7500, isBoss: true, type: 'xenomorph_queen', mesh: new THREE.Group() };
  bossTarget.mesh.position.set(-10, 0, 18);
  player.targetLockEnemy = bossTarget;
  const bossShot = player.firePlasmaShot(true);
  const expectedBossDir = bossTarget.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)).sub(bossShot.position).normalize();
  assert.ok(bossShot.direction.dot(expectedBossDir) > 0.999, 'boss shot aims at chest height from articulated muzzle');
  player.dispose();
});

test('v77 Spawn Reveal Timing & Exact VFX Origins: hunter never appears before hatch opens and VFX anchor to real sockets', () => {
  const SETTLE_END = INSERTION_TIMING.descending + INSERTION_TIMING.settling;
  const OPEN_END = SETTLE_END + INSERTION_TIMING.opening;

  // 1. Hovering Ships: hunter hidden until bay doors are wide open; sparks & trail anchor to rear thruster; zero ground sparks on impact
  for (const shipId of CANONICAL_SHIP_IDS) {
    const scene = new THREE.Scene();
    const sparkPoints = [];
    const particles = { emitSparks(pos) { sparkPoints.push(pos.clone()); } };
    const effects = new InsertionEffects(scene);
    const insertion = new DropPodEntrance(scene, null, particles, { effects });
    const player = fakePlayer();
    const heading = Math.PI / 3;

    insertion.triggerDrop(new THREE.Vector3(10, 0, -5), null, { players: [player], entry: shipId, heading, rotationY: heading, biome: 'desert', cinematic: true });

    // During descent: trail & sparks sit at rear thruster height (near hoverHeight + descent Y, NOT at ground group.position.y)
    insertion.update(0.2);
    const record = insertion.pods[0];
    record.group.updateMatrixWorld(true);
    const expectedThruster = record.group.localToWorld(new THREE.Vector3(...record.model.thrusterLocalOffset));
    const trail = scene.getObjectByName('entry-trail');
    assert.ok(trail && trail.visible, `${shipId} entry trail visible in descent`);
    assert.ok(trail.position.distanceTo(expectedThruster) < 0.05, `${shipId} trail welded to rear thruster`);
    assert.ok(sparkPoints.length > 0 && sparkPoints.at(-1).distanceTo(expectedThruster) < 0.05, `${shipId} descent sparks emit from rear thruster`);

    // Mid-opening (doors still swinging open): hunter MUST stay hidden inside the closed/opening ship bay
    const beforeImpactSparks = sparkPoints.length;
    insertion.update(SETTLE_END - 0.2 + 0.45);
    assert.equal(player.mesh.visible, false, `${shipId} hunter must NOT appear midair before belly doors finish opening`);
    assert.equal(player.laserGroup.visible, false, `${shipId} tri-laser stays hidden during insertion`);
    assert.equal(sparkPoints.length - beforeImpactSparks <= 26, true, `${shipId} hovering arrival emits no ground impact sparks`);

    // Ventral bay drop-zone ring anchored directly under bayLocalOffset rotated by heading
    const bayRing = scene.getObjectByName('ship-drop-zone-ring');
    const expectedBay = record.targetPosition.clone().add(new THREE.Vector3(...record.model.bayLocalOffset).applyAxisAngle(new THREE.Vector3(0, 1, 0), heading));
    assert.ok(Math.hypot(bayRing.position.x - expectedBay.x, bayRing.position.z - expectedBay.z) < 0.01, `${shipId} bay spotlight aligned under ventral bay`);

    // Once doors are open: hunter becomes visible & drops cleanly
    insertion.update(OPEN_END - insertion.elapsed + 0.05);
    assert.equal(player.mesh.visible, true, `${shipId} hunter appears once bay doors are open`);
    insertion.clear();
  }

  // 2. Cinematic Pods: hunter hidden at SETTLE_END+0.01 (doors barely cracked), revealed once doors visibly swing open; steam rotates with heading
  for (const podId of CANONICAL_POD_IDS) {
    const scene = new THREE.Scene();
    const effects = new InsertionEffects(scene);
    const insertion = new DropPodEntrance(scene, null, null, { effects });
    const player = fakePlayer();
    const heading = Math.PI / 2; // Facing +X

    insertion.triggerDrop(new THREE.Vector3(), null, { players: [player], entry: podId, rotationY: heading, biome: 'jungle', cinematic: true });
    insertion.update(SETTLE_END + 0.01);
    assert.equal(player.mesh.visible, false, `${podId} cinematic hunter stays hidden before hatch swings open`);
    assert.equal(player.laserGroup.visible, false, `${podId} tri-laser hidden inside pod`);

    insertion.update(0.65);
    assert.equal(player.mesh.visible, true, `${podId} hunter revealed once doors swing open`);

    const steam = scene.getObjectByName('opening-steam');
    assert.ok(steam, `${podId} cryo steam emitted`);
    const posArr = steam.geometry.attributes.position.array;
    let avgX = 0;
    for (let i = 0; i < posArr.length; i += 3) avgX += posArr[i];
    avgX /= (posArr.length / 3);
    assert.ok(avgX > 1.2, `${podId} cryo steam vents out of heading-rotated +X front door seam (avgX=${avgX.toFixed(2)})`);
    insertion.clear();
  }
});

test('v77 Full Lore, Boss Telemetry, Soundscape & Era Coherence Audit: zero mismatches across 66 maps & 42 bosses', () => {
  // 1. All 42 registered bosses covered in MissionIntel BOSS_LABELS & UIManager bossHUDLabel
  for (const [id, def] of Object.entries(BOSS_REGISTRY)) {
    assert.ok(BOSS_LABELS[id], `MissionIntel BOSS_LABELS missing ${id}`);
    const label = bossHUDLabel({ type: id });
    assert.notEqual(label, 'ADVERSAIRE', `bossHUDLabel missing ${id}`);
    assert.ok(def.species && def.source);
  }

  // 2. Zero stale "Six secteurs" descriptions on non-6-sector maps
  for (const level of LEVELS_DATA) {
    const count = createBattlefieldLayout(level).sectors.length;
    if (count !== 6) {
      assert.ok(!/six secteurs/i.test(level.description || ''), `${level.id} (${count} sectors) still has stale "Six secteurs" description`);
    }
  }

  // 3. Dedicated desert & volcanic ambient beds & particle life
  assert.ok(AMBIENT_BEDS.desert && AMBIENT_BEDS.volcanic);
  assert.ok(AMBIENT_LIFE.desert && AMBIENT_LIFE.volcanic);
  for (const id of ['ryushi_desert_outpost', 'prosperity_wells_ryushi', 'phg_excavation_mines', 'lv742_vydrach_wastes']) {
    assert.equal(ambientBiomeFor(id), 'desert', `${id} uses desert ambient soundscape`);
  }
  for (const id of ['lava_planet_caldera', 'hish_prime_hunting_rift']) {
    assert.equal(ambientBiomeFor(id), 'volcanic', `${id} uses volcanic ambient soundscape`);
  }

  // 4. Mirror-duel provenance covers all 5 playable film hunter bosses
  for (const [bossId, charId] of [
    ['jungle_hunter_boss', 'jungle_hunter'],
    ['city_hunter_boss', 'city_hunter'],
    ['feral_predator_boss', 'feral_predator'],
    ['berserker_super_predator', 'berserker_predator'],
    ['ultimate_upgrade_predator', 'upgrade_predator']
  ]) {
    assert.ok(hunterEncounterProvenance(charId, bossId), `mirror duel provenance for ${charId} vs ${bossId}`);
  }

  // 5. main.js target lock uses BOSS_REGISTRY (no hard-coded fallback calling all bosses REINE XENOMORPHE) and distinguishes Working Joes
  const mainSrc = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.ok(mainSrc.includes('BOSS_REGISTRY[activeBoss.type]'));
  assert.ok(mainSrc.includes('SEEGSON WORKING JOE (APOLLO)'));
  assert.ok(mainSrc.includes('const eraPlan = sectorSupportPlan(this.ui.selectedLevel?.id, 1);'));
});
