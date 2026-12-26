import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';

import { BossManager } from '../js/entities/Bosses.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { CheyenneDropship } from '../js/entities/CheyenneDropship.js';

function makeAudioSpy() {
  const calls = [];
  const audio = new Proxy({}, {
    get: (_, prop) => (...args) => { calls.push({ cue: String(prop), args }); }
  });
  return { audio, calls };
}

test('v80: all 7 recently sculpted bosses have zero BoxGeometry cubes, curved silhouettes (>350 tris), and exact foot/height alignment', () => {
  const sculptedIds = [
    'stone_heart_boss',
    'predator_king_boss',
    'super_last_hunt_boss',
    'razor_claws_boss',
    'chrysalis_boss',
    'hunter_borgia_boss',
    'arachnoid_boss'
  ];
  const { audio } = makeAudioSpy();
  const manager = new BossManager(new THREE.Scene(), audio);

  for (const id of sculptedIds) {
    const def = BOSS_REGISTRY[id];
    assert.ok(def, `Boss ${id} must exist in BOSS_REGISTRY`);
    manager.spawnBoss(id, new THREE.Vector3(0, 0, 0));
    const boss = manager.activeBoss;
    boss.mesh.updateMatrixWorld(true);

    let boxCount = 0;
    let meshCount = 0;
    let triangles = 0;
    boss.mesh.traverse(node => {
      if (!node.isMesh) return;
      meshCount++;
      if (node.geometry?.type === 'BoxGeometry') boxCount++;
      triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3;
    });

    const bounds = new THREE.Box3().setFromObject(boss.mesh, true);
    assert.equal(boxCount, 0, `${id} must use sculpted curved geometries instead of BoxGeometry cubes`);
    // Parts are merged by material: detail is counted in triangles, draw calls stay few.
    assert.ok(meshCount >= 3 && meshCount <= 20, `${id} expected 3 to 20 merged parts, got ${meshCount}`);
    assert.ok(triangles > 10000, `${id} expected > 10000 triangles, got ${triangles}`);
    assert.ok(Math.abs(bounds.min.y) < 1e-4, `${id} feet must rest at y=0, got ${bounds.min.y}`);
    assert.ok(Math.abs(bounds.max.y - def.height) < 1e-4, `${id} height must equal ${def.height}, got ${bounds.max.y}`);
    manager.clear();
  }
});

test('v80: Netgun models AVP 2004 acid wire-melt (Grid < Xeno < Fauna) and emits species-accurate constriction blood', () => {
  const scene = new THREE.Scene();
  const { audio, calls } = makeAudioSpy();
  const bloodLog = [];
  const particles = {
    emitAlienBloodSpurt: () => bloodLog.push('alien'),
    emitHumanBlood: () => bloodLog.push('human'),
    emitSyntheticFluid: () => bloodLog.push('synthetic'),
    emitYautjaPhosphorBlood: () => bloodLog.push('yautja')
  };
  const wolfChar = CHARACTERS_DATA.find(c => c.id === 'wolf') ?? CHARACTERS_DATA[0];
  const player = new Player(scene, wolfChar, audio, false, particles);
  player.rotationY = 0;
  player.position.set(0, 0, 0);

  const mkActor = (type, extra = {}) => {
    const mesh = new THREE.Group();
    mesh.position.set(0, 0, 6);
    scene.add(mesh);
    return { mesh, type, hp: 500, maxHp: 500, radius: 1, ...extra };
  };

  const grid = mkActor('grid_alien');
  const xeno = mkActor('warrior');
  const fauna = mkActor('grizzly_bear', { isFauna: true });

  const horde = { aliens: [grid, xeno, fauna] };
  assert.equal(player.fireNetgun(horde), true);

  assert.equal(grid.netTimer, 1.6, 'Grid Alien must dissolve Yautja net fastest (1.6s AVP 2004 canon)');
  assert.equal(xeno.netTimer, 3.2, 'Xenomorph molecular acid must corrode net faster than normal prey (3.2s)');
  assert.equal(fauna.netTimer, 4.5, 'Non-acid fauna remains bound for full 4.5s');
  assert.ok(calls.some(c => c.cue === 'playAcidSizzle'), 'Netting Grid Alien must trigger acid sizzle');

  // Clear prior net intervals, then verify fauna constriction NEVER emits alien acid blood spurt
  grid.isNetEntangled = false;
  xeno.isNetEntangled = false;
  fauna.isNetEntangled = false;
  player.update(0.15);

  const origRandom = Math.random;
  Math.random = () => 0.05;
  try {
    const faunaOnlyHorde = { aliens: [mkActor('wolf', { isFauna: true })] };
    bloodLog.length = 0;
    player.fireNetgun(faunaOnlyHorde);
    player.update(0.35);
    assert.ok(bloodLog.length > 0 && bloodLog.every(b => b === 'human'), `Fauna net slicing must emit organic blood only, got ${JSON.stringify(bloodLog)}`);
  } finally {
    Math.random = origRandom;
    player.dispose();
  }
});

test('v80: Scout Ship stratospheric beam refuses launch under roofs/indoor stations and fires in open sky', () => {
  const scene = new THREE.Scene();
  const { audio } = makeAudioSpy();
  const wolfChar = CHARACTERS_DATA.find(c => c.id === 'wolf') ?? CHARACTERS_DATA[0];
  const player = new Player(scene, wolfChar, audio);
  player.scoutBeamCooldown = 0;

  // Enclosed roof / sealed hull denies stratospheric orbital beam
  const announcements = [];
  player.missionSupportContext = { allowed: true, canAccessAir: () => false };
  assert.equal(player.triggerScoutShipBeam({ showAnnouncement: m => announcements.push(m) }), false);
  assert.equal(player.scoutBeamCooldown, 0);
  assert.equal(player.activeScoutBeam, null);
  assert.ok(announcements.some(m => /BLOQUÉE|COUVERTE/i.test(m)));

  // Open sky allows stratospheric orbital beam
  player.missionSupportContext = { allowed: true, canAccessAir: () => true };
  assert.equal(player.triggerScoutShipBeam({ showAnnouncement: m => announcements.push(m) }), true);
  assert.ok(player.activeScoutBeam !== null);
  assert.ok(player.scoutBeamCooldown > 0);
  player.dispose();
});

test('v80: Cheyenne Dropship napalm strikes & burning pools use thermal incendiary/flame types to cauterize regen and frontal shields', () => {
  const scene = new THREE.Scene();
  const { audio } = makeAudioSpy();
  const horde = new XenomorphHorde(scene, audio);
  const dropship = new CheyenneDropship(scene, audio);
  dropship.beginMission({ missionId: 'v80-napalm', allowed: true, canAccessAir: () => true, factionId: 'player_clan' });

  const mesh = new THREE.Group();
  mesh.position.set(0, 0, 0);
  scene.add(mesh);
  const elite = {
    mesh,
    type: 'crusher',
    hp: 2000,
    maxHp: 2000,
    radius: 1.4,
    regenActive: true,
    isFrontalShielded: true
  };
  horde.aliens.push(elite);

  dropship._spawnNapalmInferno(new THREE.Vector3(0, 0, 0), horde);
  assert.equal(elite.regenActive, false, 'Napalm incendiary blast must cauterize Xenomorph regeneration');
  assert.equal(elite.isFrontalShielded, false, 'Napalm thermal blast must break frontal chitin shield');

  // Re-enable regen/shield and confirm continuous burning pool flame also cauterizes
  elite.regenActive = true;
  elite.isFrontalShielded = true;
  dropship.update(0.2, horde);
  assert.equal(elite.regenActive, false, 'Burning napalm pool (flame) must cauterize regeneration');
  assert.equal(elite.isFrontalShielded, false, 'Burning napalm pool (flame) must melt frontal shield');

  dropship.clear();
  horde.clearWave();
});

test('v80: main.js wires player.targetLockEnemy into Flechettes, boss/synthetic/wall hits, and species-guarded Smart-Disc gore', () => {
  const mainSrc = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.doesNotMatch(mainSrc, /triggerFlechetteVolley\(this\.targetLockEnemy\)/, 'Dead this.targetLockEnemy reference must be removed');
  assert.match(mainSrc, /triggerFlechetteVolley\(this\.player\.targetLockEnemy/, 'Flechette volley must receive live player.targetLockEnemy');
  assert.match(mainSrc, /hits\.some\(h => h\.faction === 'xenomorph'\)/, 'Smart-Disc chitin dismemberment must check xenomorph faction');
  assert.match(mainSrc, /type: 'flechette'/, 'Guided flechette must check horde, synthetics, and bosses');
  assert.match(mainSrc, /const prevFlechettePos = p\.mesh\.position\.clone\(\);/, 'Guided flechette must stop on physical cover');
});
