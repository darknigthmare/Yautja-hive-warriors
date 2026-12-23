import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';

import { computeRadialWheelLayout, WeaponWheel } from '../js/ui/WeaponWheel.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { sectorSupportPlan } from '../js/data/LevelEncounterPolicy.js';
import { Player } from '../js/entities/Player.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { PlayerDodge } from '../js/engine/PlayerDodge.js';
import { GamepadGameBridge } from '../js/engine/GamepadGameBridge.js';
import { pointInBattlefieldRect } from '../js/data/BattlefieldLayouts.js';

const levelById = id => LEVELS_DATA.find(level => level.id === id);

function makeAudioStub() {
  return new Proxy({}, { get: () => () => {} });
}

test('v74 Radial Weapon Wheel: zero AABB overlap for 8, 10 and 12 slots, responsive scaling, and keyboard control', () => {
  for (const count of [8, 10, 12]) {
    const layout = computeRadialWheelLayout(count, { viewportWidth: 1280, viewportHeight: 720 });
    assert.equal(layout.slots.length, count);
    assert.ok(layout.scale > 0 && layout.scale <= 1);
    assert.ok(layout.containerSize * layout.scale <= 720, `wheel height fits 720p for ${count} items`);
    // Slot 0 anchored at 12 o'clock (-PI/2)
    assert.ok(Math.abs(layout.slots[0].x) < 1e-6);
    assert.ok(layout.slots[0].y < 0);
    // Strict pairwise AABB separation
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = layout.slots[i].bounds;
        const b = layout.slots[j].bounds;
        const sepX = Math.max(b.left - a.right, a.left - b.right);
        const sepY = Math.max(b.top - a.bottom, a.top - b.bottom);
        assert.ok(sepX >= 8 || sepY >= 8, `slots ${i} and ${j} overlap for count=${count} (sepX=${sepX}, sepY=${sepY})`);
      }
    }
    // Compact viewport scaling
    const small = computeRadialWheelLayout(count, { viewportWidth: 800, viewportHeight: 540 });
    assert.ok(small.containerSize * small.scale <= 540 - 80, `fits compact 800x540 viewport for ${count} items`);
  }

  let selected = null;
  const wheel = new WeaponWheel(id => { selected = id; }, () => ({ activeWeapon: 'wristblades' }));
  wheel.open();
  assert.equal(wheel.isOpen, true);
  assert.equal(wheel.focusedIndex, 0);
  // Cycle clockwise via ArrowRight, select via Enter
  assert.equal(wheel.handleKeyDown({ code: 'ArrowRight', preventDefault() {} }), true);
  assert.equal(wheel.focusedIndex, 1);
  assert.equal(wheel.handleKeyDown({ code: 'Enter', preventDefault() {} }), true);
  assert.equal(selected, 'combistick');
  assert.equal(wheel.isOpen, false);

  // Instant digit equip & Tab/R/Escape close
  wheel.open();
  assert.equal(wheel.handleKeyDown({ code: 'Digit3', preventDefault() {} }), true);
  assert.equal(selected, 'smart_disc');
  assert.equal(wheel.isOpen, false);

  for (const closeCode of ['Tab', 'KeyR', 'Escape']) {
    wheel.open();
    assert.equal(wheel.handleKeyDown({ code: closeCode, preventDefault() {} }), true);
    assert.equal(wheel.isOpen, false, `${closeCode} must close open wheel`);
  }

  // CSS layout verification: fixed radial z-index and non-overlapping boss gauge vs pause button
  const css = readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8');
  assert.match(css, /#weapon-wheel-overlay\s*\{[\s\S]*?position:\s*fixed;[\s\S]*?z-index:\s*2500;/);
  assert.match(css, /#hud-boss-container\{position:absolute;top:56px;/, 'boss bar sits below pause button');
  assert.match(css, /\.slice-1\s*\{\s*left:\s*50%;\s*top:\s*12%;\s*\}/, 'legacy fallback slices use symmetric polar positions');
});

test('v74 Landscape & Hors-Zone: outer horizon landscape covers all biome types without invading playable bounds', () => {
  const sampleIds = [
    'gunnison_forest',         // forest
    'val_verde_jungle',        // jungle
    'xenomorph_prime',         // hive
    'antarctic_pyramid',       // temple + snow
    'lava_planet_caldera',     // temple + ash
    'la_rooftops',             // rooftop
    'capcom_san_drad_city',    // city
    'ryushi_desert_outpost',   // desert
    'romulus_station'          // station
  ];

  const matrix = new THREE.Matrix4();
  const pos = new THREE.Vector3();

  for (const id of sampleIds) {
    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    const level = levelById(id);
    assert.ok(level, `missing level ${id}`);
    env.buildLevelEnvironment(level);

    const horizon = env.root.getObjectByName('detail-battlefield-horizon-landscape');
    assert.ok(horizon, `${id} must build outer horizon landscape`);
    assert.ok(horizon.getObjectByName('detail-battlefield-outer-skirt'), `${id} must build outer terrain skirt`);
    const outlines = horizon.children.filter(child => child.name.startsWith('detail-battlefield-horizon-silhouettes'));
    assert.ok(outlines.length >= 3 && outlines.every(mesh => mesh.isInstancedMesh) && outlines.reduce((sum, mesh) => sum + mesh.count, 0) >= 40, `${id} must place instanced perimeter silhouettes`);
    assert.equal(new Set(outlines.map(mesh => mesh.geometry)).size, outlines.length, `${id} varies its skyline`);

    const bounds = env.battlefieldOuterBounds;
    const playable = [...env.battlefieldLayout.sectors, ...env.battlefieldLayout.corridors].map(area => area.bounds);
    assert.ok(bounds && Number.isFinite(bounds.minX) && bounds.maxX > bounds.minX);
    for (const silhouettes of outlines) for (let i = 0; i < silhouettes.count; i++) {
      silhouettes.getMatrixAt(i, matrix);
      pos.setFromMatrixPosition(matrix);
      // v91 also fills the wild pockets between rooms: every room and corridor stays clear by 28 units.
      const strictlyOutside = playable.every(r => pos.x < r.minX - 28 || pos.x > r.maxX + 28 || pos.z < r.minZ - 28 || pos.z > r.maxZ + 28)
        || pos.x < bounds.minX || pos.x > bounds.maxX || pos.z < bounds.minZ || pos.z > bounds.maxZ;
      assert.equal(strictlyOutside, true, `${id} horizon silhouette #${i} (${pos.x.toFixed(1)}, ${pos.z.toFixed(1)}) must remain outside playable outer bounds`);
    }

    env.clearEnvironment();
    assert.equal(scene.children.length, 0, `${id} horizon landscape must dispose cleanly`);
    assert.equal(env.battlefieldOuterBounds, null);
  }
});

test('v74 Level Design Biomes: city and desert maps use dedicated architecture instead of space-station fallback', () => {
  const validEnvTypes = new Set(['forest', 'jungle', 'temple', 'hive', 'rooftop', 'city', 'desert', 'station']);
  for (const level of LEVELS_DATA) {
    assert.ok(validEnvTypes.has(level.environmentType), `level ${level.id} has unexpected environmentType=${level.environmentType}`);
  }
  assert.equal(levelById('ryushi_desert_outpost').environmentType, 'desert');
  assert.equal(levelById('borgia_tower_penthouse').era, '2030');

  // Verify desert map renders mesas/ridges, NOT cryo-pods or forest trunks
  for (const desertId of ['ryushi_desert_outpost', 'prosperity_wells_ryushi', 'lv742_vydrach_wastes']) {
    const env = new EnvironmentManager(new THREE.Scene());
    env.buildLevelEnvironment(levelById(desertId));
    assert.equal(env.geometries.has('cryo'), false, `${desertId} must not build space-station cryo pods`);
    assert.equal(env.geometries.has('tree-wood-sculpt'), false, `${desertId} must not build pine forest trunks`);
    assert.ok(env.geometries.has('desert-mesa-cover'), `${desertId} must build desert sandstone mesas`);
    assert.ok(env.root.getObjectByName('detail-desert-mesa-strata'), `${desertId} must build desert strata details`);
    env.clearEnvironment();
  }

  // Verify city map renders urban blocks, NOT space-station cryo pods
  for (const cityId of ['capcom_san_drad_city', 'borgia_tower_penthouse', 'new_way_city_neonopolis']) {
    const env = new EnvironmentManager(new THREE.Scene());
    env.buildLevelEnvironment(levelById(cityId));
    assert.equal(env.geometries.has('cryo'), false, `${cityId} must not build space-station cryo pods`);
    assert.ok(env.materials.has('city-concrete'), `${cityId} must build urban concrete architecture`);
    env.clearEnvironment();
  }
});

test('v74 Out-of-Bounds Containment: shadow dash, iaijutsu dash, pole vault, knockbacks and airborne enemies cannot escape bounds or tunnel locked gates', () => {
  const scene = new THREE.Scene();
  const env = new EnvironmentManager(scene);
  env.buildLevelEnvironment(levelById('gunnison_forest'));

  const accessible = () => env.accessibleBattlefieldRects();
  const insideAccessible = (pos, margin = 0.2) => accessible().some(rect => pointInBattlefieldRect(pos, rect, margin));

  // 1. Massive knockback aimed straight at the outer wall cannot tunnel out
  const entry = env.battlefieldLayout.sectors[0];
  const probe = new THREE.Vector3(entry.bounds.maxX - 1.2, 0, entry.center[1]);
  env.resolveKnockback(probe, new THREE.Vector3(1, 0, 0), 16.0, 0.75);
  assert.equal(insideAccessible(probe), true, 'sub-stepped knockback must remain strictly inside accessible battlefield rects');

  // 2. Massive knockback aimed at a locked sector gate cannot tunnel into the locked sector
  const firstGate = env.battlefieldLayout.gates[0];
  assert.equal(env.isGateOpen(firstGate.id), false);
  const gateDir = new THREE.Vector3(
    Math.sign(firstGate.center[0] - entry.center[0]),
    0,
    Math.sign(firstGate.center[1] - entry.center[1])
  ).normalize();
  const gateProbe = new THREE.Vector3(firstGate.center[0], 0, firstGate.center[1]).addScaledVector(gateDir, -2.5);
  env.resolveKnockback(gateProbe, gateDir, 12.0, 0.75);
  assert.equal(insideAccessible(gateProbe), true, 'knockback must not tunnel past locked gate');
  const nextSector = env.battlefieldLayout.sectors.find(s => s.id === firstGate.to);
  assert.equal(pointInBattlefieldRect(gateProbe, nextSector.bounds, 0), false, 'knockback must not enter locked destination sector');

  // 3. Player Shadow Dash (6.5m) & Iaijutsu Slash (8.5m) near outer wall stay strictly inside bounds
  const prevWin = globalThis.window;
  const gameCtx = { env };
  globalThis.window = { game: gameCtx };
  const player = new Player(scene, makeAudioStub());
  try {
    player.position.set(entry.bounds.maxX - 1.5, 0, entry.center[1]);
    player.rotationY = Math.PI / 2; // facing +X outer wall
    player.performHunterShadowDash(null, null);
    assert.equal(insideAccessible(player.position), true, 'Shadow Dash must stay inside playable battlefield bounds');

    player.position.set(entry.bounds.maxX - 1.5, 0, entry.center[1]);
    player.rotationY = Math.PI / 2;
    player.iaijutsuCooldown = 0;
    player.performIaijutsuSlash({ checkMeleeHits: () => [] }, null, null, null);
    assert.equal(insideAccessible(player.position), true, 'Iaijutsu Slash dash must stay inside playable battlefield bounds');

    // 4. Pole vault lands cleanly on elevated terrain & respects bounds
    const elevatedEnv = {
      resolveMovement(p) { p.x = Math.min(p.x, 10); },
      resolveVerticalMovement() { return { blocked: false }; },
      getElevationAt() { return 3.2; }
    };
    gameCtx.env = elevatedEnv;
    player.position.set(14, 3.2, 0);
    player.isPoleVaulting = true;
    player.poleVaultVelocityY = 4;
    for (let i = 0; i < 40; i++) player._updateLegacyStates(0.05, null, null, null);
    assert.equal(player.isPoleVaulting, false);
    assert.ok(player.position.x <= 10, 'pole vault resolves horizontal bounds');
    assert.ok(Math.abs(player.position.y - 3.2) < 1e-6, 'pole vault lands on elevated floor rather than falling to y=0');

    // 5. PlayerDodge rejects pole-vaulting state & syncs elevation + mesh
    const dodge = new PlayerDodge(elevatedEnv);
    const dummyPlayer = { hp: 100, stamina: 100, rotationY: 0, isPoleVaulting: true, position: new THREE.Vector3(0, 3.2, 0), mesh: new THREE.Object3D() };
    assert.equal(dodge.start(dummyPlayer, { x: 1, y: 0 }), false, 'cannot dodge while pole vaulting');
    dummyPlayer.isPoleVaulting = false;
    assert.equal(dodge.start(dummyPlayer, { x: 1, y: 0 }), true);
    dodge.update(0.22);
    assert.equal(dummyPlayer.position.y, 3.2, 'dodge preserves elevated surface height');
    assert.deepEqual(dummyPlayer.mesh.position.toArray(), dummyPlayer.position.toArray(), 'dodge syncs mesh position');

    // 6. Airborne juggled xenomorph stays inside bounds
    const horde = new XenomorphHorde(scene, makeAudioStub());
    horde.environment = env;
    const actor = {
      mesh: new THREE.Object3D(),
      radius: 0.9,
      isAirborne: true,
      airborneVelY: 16,
      airborneVelHoriz: new THREE.Vector3(45, 0, 0)
    };
    actor.mesh.position.set(entry.bounds.maxX - 1.5, 1, entry.center[1]);
    for (let i = 0; i < 20; i++) horde._advanceAirborneActor(actor, 0.05);
    assert.equal(insideAccessible(actor.mesh.position), true, 'airborne juggled enemy cannot fly outside bounds');
  } finally {
    globalThis.window = prevWin;
    player.dispose?.();
    env.clearEnvironment();
  }
});

test('v74 Unit & Era Coherence across all 66 maps: no anachronistic industrial pipes and accurate corporate security', () => {
  const nonIndustrialIds = [
    'widow_clan_dreadnought',
    'bloodshed_arena_underground',
    'new_way_city_1930',
    'prey_comanche_territory',
    'kok_viking_fjord',
    'kok_feudal_japan',
    'kok_pacific_airfield',
    'lava_planet_caldera',
    'hish_prime_hunting_rift',
    'yautja_prime_arena'
  ];
  for (const id of nonIndustrialIds) {
    for (let sector = 0; sector < 6; sector++) {
      assert.equal(sectorSupportPlan(id, sector).gasPipes, 0, `${id} must not spawn modern human industrial gas pipes`);
    }
  }

  const borgia = sectorSupportPlan('borgia_tower_penthouse', 2);
  assert.equal(borgia.synthetics, 2);
  assert.equal(borgia.syntheticProfile, 'weyland_combat');
  assert.equal(borgia.marines, 0);
  assert.equal(borgia.apc, false);

  assert.equal(sectorSupportPlan('usm_auriga_labs', 1).gasPipes, 4);
  assert.equal(sectorSupportPlan('gateway_station_labs', 1).gasPipes, 4);
});

test('v74 Gameplay Feel: lock-on ignores allied marines, survives brief pillar occlusion, and melee input buffer queues cleanly', () => {
  const player = {
    position: new THREE.Vector3(0, 0, 0),
    rotationY: 0,
    hp: 100,
    targetLockEnemy: null
  };
  const friendlyMarine = { hp: 100, mesh: new THREE.Object3D() };
  friendlyMarine.mesh.position.set(0, 0, 6);
  const hostileAlien = { hp: 120, mesh: new THREE.Object3D() };
  hostileAlien.mesh.position.set(0, 0, 14);

  let losVisible = true;
  const fakeGame = {
    player,
    player2: null,
    battleSimulation: null,
    env: { hasLineOfSight: () => losVisible },
    horde: { aliens: [hostileAlien] },
    marines: { marines: [friendlyMarine] },
    synthetics: { androids: [] },
    bosses: { activeBoss: null },
    badBlood: { badBlood: null }
  };

  const bridge = Object.create(GamepadGameBridge.prototype);
  bridge.game = fakeGame;
  bridge.looks = [{ x: 0, y: 0 }, { x: 0, y: 0 }];

  const candidates = bridge.lockCandidates(player);
  assert.equal(candidates.includes(friendlyMarine), false, 'lock-on must never target allied marines in non-simulation hunt');
  assert.equal(candidates[0], hostileAlien);

  bridge.lock(player);
  assert.equal(player.targetLockEnemy, hostileAlien);

  // Brief LOS occlusion (< 0.35s) retains lock-on without flickering off
  losVisible = false;
  bridge.applyAim(0, 0.15);
  assert.equal(player.targetLockEnemy, hostileAlien, 'brief 150ms LOS dip must not drop lock-on');
  bridge.applyAim(0, 0.25);
  assert.equal(player.targetLockEnemy, null, 'sustained >350ms LOS break releases lock-on cleanly');

  // Re-lock and verify instant drop on death
  losVisible = true;
  bridge.lock(player);
  assert.equal(player.targetLockEnemy, hostileAlien);
  hostileAlien.hp = 0;
  bridge.applyAim(0, 0.016);
  assert.equal(player.targetLockEnemy, null, 'dead target drops lock-on immediately');

  // Combat input buffer queues during attack and fires cleanly once recovery finishes
  const livePlayer = new Player(new THREE.Scene(), makeAudioStub(), null);
  livePlayer.isAttacking = true;
  livePlayer.attackTimer = 0.08;
  assert.equal(livePlayer.queueCombatInput('heavy', 0.14), true);
  assert.equal(livePlayer.consumeBufferedAttack(), null, 'buffered attack waits until current swing ends');
  livePlayer.update(0.1, null);
  assert.equal(livePlayer.isAttacking, false);
  assert.equal(livePlayer.consumeBufferedAttack(), 'heavy', 'buffered attack fires as soon as swing completes');
  assert.equal(livePlayer.consumeBufferedAttack(), null, 'buffered attack is consumed once');

  // Buffer expires if attack lasts longer than TTL
  livePlayer.isAttacking = true;
  livePlayer.attackTimer = 0.4;
  livePlayer.queueCombatInput('light', 0.1);
  livePlayer.update(0.15, null);
  livePlayer.isAttacking = false;
  assert.equal(livePlayer.consumeBufferedAttack(), null, 'expired buffered input does not fire late');
  livePlayer.dispose?.();
});
