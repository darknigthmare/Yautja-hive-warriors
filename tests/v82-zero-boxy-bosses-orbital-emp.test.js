import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';

import { BossManager } from '../js/entities/Bosses.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { OrbitalStrikeManager } from '../js/engine/OrbitalStrike.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { SyntheticsManager } from '../js/entities/Synthetics.js';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';

function makeAudioSpy() {
  const calls = [];
  const audio = new Proxy({}, {
    get: (_, prop) => (...args) => { calls.push({ cue: String(prop), args }); }
  });
  return { audio, calls };
}

test('v82: final 4 Predator bosses have zero BoxGeometry cubes and all 42 bosses pass sculpted silhouette/foot/height checks', () => {
  const finalFour = new Set([
    'berserker_super_predator',
    'feral_predator_boss',
    'apex_gladiator_predator',
    'ultimate_upgrade_predator'
  ]);
  const { audio } = makeAudioSpy();
  const manager = new BossManager(new THREE.Scene(), audio);
  const allDefs = Object.values(BOSS_REGISTRY);
  assert.ok(allDefs.length >= 42);

  for (const def of allDefs) {
    manager.spawnBoss(def.id, new THREE.Vector3(0, 0, 0));
    const boss = manager.activeBoss;
    boss.mesh.updateMatrixWorld(true);

    let boxCount = 0;
    let triangles = 0;
    boss.mesh.traverse(node => {
      if (!node.isMesh) return;
      if (node.geometry?.type === 'BoxGeometry') boxCount++;
      triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3;
    });

    const bounds = new THREE.Box3().setFromObject(boss.mesh, true);
    assert.ok(Math.abs(bounds.min.y) < 1e-4, `${def.id} feet must rest at y=0`);
    assert.ok(Math.abs(bounds.max.y - def.height) < 1e-4, `${def.id} height must equal ${def.height}`);
    assert.ok(triangles > 100, `${def.id} triangle count too low (${triangles})`);

    if (finalFour.has(def.id)) {
      assert.equal(boxCount, 0, `${def.id} must have zero BoxGeometry cubes`);
      assert.ok(triangles > 350, `${def.id} expected > 350 triangles, got ${triangles}`);
    } else if (!def.hunterProfile) {
      // Non-hunter-rig custom bosses must never be Minecraft cube stacks
      assert.ok(boxCount <= 2, `${def.id} still has ${boxCount} BoxGeometry cubes`);
    }
    manager.clear();
  }
});

test('v82: OrbitalStrike fires thermal plasma (cauterizes regen/shields), damages exposed Synthetics, and uses orbital barrage audio', () => {
  const scene = new THREE.Scene();
  const { audio, calls } = makeAudioSpy();
  const orbital = new OrbitalStrikeManager(scene, audio);
  orbital.supportContext = {
    allowed: true,
    // Small roofed bunker around x=20, z=0 where roofedSyn shelters; 30m perimeter and origin stay open sky
    canAccessAir: pt => !(pt.x > 18 && pt.x < 22 && Math.abs(pt.z) < 2)
  };
  const horde = new XenomorphHorde(scene, audio);
  const synthetics = new SyntheticsManager(scene, audio);

  const xenoMesh = new THREE.Group();
  xenoMesh.position.set(2, 0, 0);
  scene.add(xenoMesh);
  const elite = { mesh: xenoMesh, type: 'crusher', hp: 5000, maxHp: 5000, radius: 1.4, regenActive: true, isFrontalShielded: true };
  horde.aliens.push(elite);

  const exposedSynMesh = new THREE.Group();
  exposedSynMesh.position.set(3, 0, 0);
  scene.add(exposedSynMesh);
  const exposedSyn = { mesh: exposedSynMesh, type: 'working_joe', hp: 100, maxHp: 100, isBisected: false };

  const roofedSynMesh = new THREE.Group();
  roofedSynMesh.position.set(20, 0, 0);
  scene.add(roofedSynMesh);
  const roofedSyn = { mesh: roofedSynMesh, type: 'working_joe', hp: 100, maxHp: 100, isBisected: false };

  synthetics.androids.push(exposedSyn, roofedSyn);

  const fired = orbital.triggerStrike(
    new THREE.Vector3(0, 0, 0),
    horde,
    { activeBoss: null },
    { emitSparks() {}, spawnDamagePopup() {} },
    synthetics
  );
  assert.equal(fired, true);
  assert.ok(calls.some(c => c.cue === 'playPlanetaryOrbitalBarrage'), 'Orbital strike should play canonical orbital barrage cue');
  assert.equal(elite.regenActive, false, 'Orbital plasma strike must cauterize Xenomorph regeneration');
  assert.equal(elite.isFrontalShielded, false, 'Orbital plasma strike must melt frontal chitin shield');
  assert.equal(exposedSyn.isBisected, true, 'Exposed synthetic under orbital beam must suffer heavy damage/bisection');
  assert.equal(roofedSyn.hp, 100, 'Synthetic under roof cover must be protected from orbital strike');

  orbital.clear();
  horde.clearWave();
  synthetics.clearSquad();
});

test('v82: Gauntlet EMP respects faction hostility, cleanly defeats lethal synthetics, and releases owned shockwave effect', () => {
  const scene = new THREE.Scene();
  const { audio } = makeAudioSpy();
  const wolf = CHARACTERS_DATA.find(c => c.id === 'wolf') ?? CHARACTERS_DATA[0];
  const player = new Player(scene, wolf, audio);
  player.empCooldown = 0;
  player.position.set(0, 0, 0);

  const synthetics = new SyntheticsManager(scene, audio);
  synthetics.battleSimulation = {
    config: { playerFaction: 'player_clan' },
    areHostile: (a, b) => a !== b
  };

  const hostileMesh = new THREE.Group();
  hostileMesh.position.set(4, 0, 0);
  scene.add(hostileMesh);
  const hostileSyn = { mesh: hostileMesh, type: 'working_joe', factionId: 'weyland', hp: 80, maxHp: 200 };

  const alliedMesh = new THREE.Group();
  alliedMesh.position.set(4, 0, 2);
  scene.add(alliedMesh);
  const alliedSyn = { mesh: alliedMesh, type: 'working_joe', factionId: 'player_clan', hp: 200, maxHp: 200 };

  synthetics.androids.push(hostileSyn, alliedSyn);

  assert.equal(player.triggerGauntletEMP({ aliens: [] }, synthetics), true);
  assert.equal(alliedSyn.hp, 200, 'Allied synthetic must not be damaged by friendly EMP');
  assert.equal(alliedSyn.isEMPStunned, undefined);
  assert.equal(synthetics.androids.length, 1, 'Lethal EMP damage must cleanly defeat hostile synthetic via defeatSynthetic');
  assert.equal(synthetics.androids[0], alliedSyn);

  // Advance simulation time until shockwave expires and verify zero stale owned effects
  player.update(1.5);
  assert.equal(player._effects.size, 0, 'Expired EMP shockwave must be removed from _effects');

  player.dispose();
  synthetics.clearSquad();
});

test('v82: main.js forwards synthetics into OrbitalStrikeManager.triggerStrike', () => {
  const mainSrc = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(mainSrc, /this\.orbital\.triggerStrike\(this\.player\.position, this\.strikeHorde, this\.bosses, this\.particles, this\.synthetics\)/);
});
