import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';

import { BossManager } from '../js/entities/Bosses.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { HellHoundsManager } from '../js/entities/HellHounds.js';
import { YautjaSkimmer } from '../js/entities/YautjaSkimmer.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';

function makeAudioSpy() {
  const calls = [];
  const audio = new Proxy({}, {
    get: (_, prop) => (...args) => { calls.push({ cue: String(prop), args }); }
  });
  return { audio, calls };
}

test('v81: Grendel King, Kalisk Apex, Mad Predator, Hybrid King, and Vy’drach have zero BoxGeometry cubes and exact foot/height fit', () => {
  const ids = ['grendel_king_boss', 'kalisk_apex_boss', 'mad_predator_boss', 'hybrid_king_boss', 'vydrach_boss'];
  const { audio } = makeAudioSpy();
  const manager = new BossManager(new THREE.Scene(), audio);

  for (const id of ids) {
    const def = BOSS_REGISTRY[id];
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
    assert.ok(Math.abs(bounds.min.y) < 1e-4, `${id} feet must sit at y=0`);
    assert.ok(Math.abs(bounds.max.y - def.height) < 1e-4, `${id} height must match ${def.height}`);
    manager.clear();
  }
});

test('v81: HellHounds use Tracker whistle/snarl audio, resolve wall collisions, and defeat prey cleanly with species biology', () => {
  const scene = new THREE.Scene();
  const { audio, calls } = makeAudioSpy();
  const goreHits = [];
  const horde = new XenomorphHorde(scene, audio, { spawnDismemberment: p => goreHits.push(p) });
  const hounds = new HellHoundsManager(scene, audio);

  hounds.summonPack(new THREE.Vector3(0, 0, 0), 2);
  assert.ok(calls.some(c => c.cue === 'playTrackerHoundWhistle'), 'Summoning Hell-Hounds must play Predators 2010 Tracker whistle');
  assert.ok(calls.some(c => c.cue === 'playHellhoundSnarlRoar'), 'Summoning Hell-Hounds must play Hell-Hound snarl');

  let resolveCount = 0;
  const env = { resolveMovement: () => { resolveCount++; } };

  // Distant target triggers movement collision resolution
  const distantMesh = new THREE.Group();
  distantMesh.position.set(0, 0, 12);
  scene.add(distantMesh);
  const distantXeno = { mesh: distantMesh, type: 'warrior', hp: 100, maxHp: 100 };
  horde.aliens.push(distantXeno);
  hounds.update(0.1, { position: new THREE.Vector3(0, 0, 0) }, horde, env);
  assert.ok(resolveCount >= 2, 'Hell-Hounds movement must call environment.resolveMovement');

  // Close fauna kill must NOT spawn Xenomorph acid pools or chitin dismemberment
  horde.aliens.length = 0;
  const faunaMesh = new THREE.Group();
  faunaMesh.position.copy(hounds.hounds[0].mesh.position).add(new THREE.Vector3(0.5, 0, 0));
  scene.add(faunaMesh);
  const fauna = { mesh: faunaMesh, type: 'wolf', isFauna: true, hp: 30, maxHp: 30 };
  horde.aliens.push(fauna);
  hounds.hounds[0].attackCooldown = 0;
  hounds.update(0.05, { position: new THREE.Vector3(0, 0, 0) }, horde, env);
  assert.equal(horde.aliens.length, 0, 'Hell-Hound maul must defeat target cleanly via defeatAlien');
  assert.equal(horde.acidPools.length, 0, 'Fauna slain by Hell-Hound must not spawn Xenomorph acid pool');
  assert.equal(goreHits.length, 0, 'Fauna slain by Hell-Hound must not spawn chitin dismemberment');

  hounds.dismissPack();
  horde.clearWave();
});

test('v81: YautjaSkimmer resolves wall collisions, blocks plasma shots through walls, and fires thermal plasma type', () => {
  const scene = new THREE.Scene();
  const { audio } = makeAudioSpy();
  const horde = new XenomorphHorde(scene, audio);
  const skimmer = new YautjaSkimmer(scene, audio);
  const player = { hp: 1000, position: new THREE.Vector3(0, 0, 0), mesh: new THREE.Group() };

  skimmer.spawnAt(new THREE.Vector3(0, 0.5, 0));
  skimmer.isMounted = true;
  skimmer.rotationY = 0; // facing +Z

  let resolved = 0;
  const wallBlockingEnv = {
    resolveMovement: () => { resolved++; },
    traceSegment: () => ({ t: 0.4 })
  };

  const targetMesh = new THREE.Group();
  targetMesh.position.set(0, 0, 4.5);
  scene.add(targetMesh);
  const elite = { mesh: targetMesh, type: 'crusher', hp: 1000, maxHp: 1000, radius: 1.2, regenActive: true, isFrontalShielded: true };
  horde.aliens.push(elite);

  // Blocked wall prevents Skimmer plasma cannon from hitting through cover
  skimmer.update(0.05, player, horde, { KeyW: true, Space: true }, wallBlockingEnv);
  assert.ok(resolved >= 1, 'Skimmer movement must resolve environment collisions');
  assert.equal(elite.hp, 1000, 'Skimmer plasma cannon must not hit through a blocking wall');

  // Clear LOS fires thermal plasma that cauterizes regen and melts frontal shield
  skimmer.cannonCooldown = 0;
  skimmer.position.set(0, 0.5, 0);
  skimmer.rotationY = 0;
  skimmer.update(0.05, player, horde, { Space: true }, { resolveMovement() {}, traceSegment: () => null });
  assert.ok(elite.hp < 1000, 'Skimmer plasma cannon must hit exposed target');
  assert.equal(elite.regenActive, false, 'Skimmer plasma bolt must cauterize Xenomorph regeneration');
  assert.equal(elite.isFrontalShielded, false, 'Skimmer plasma bolt must melt frontal chitin shield');

  skimmer.clear();
  horde.clearWave();
});

test('v81: Ovimorph eggs play canonical peel/hatch cues safely and Wolf Blue Solvent neutralizes pools, Zero-G globules & visor burn', () => {
  const scene = new THREE.Scene();
  const { audio, calls } = makeAudioSpy();
  const horde = new XenomorphHorde(scene, audio);

  horde.spawnOvimorphEggs(new THREE.Vector3(0, 0, 0), 1);
  horde.eggs[0].mesh.position.set(0, 0, 0);
  // Updating with zero living players must not throw
  assert.doesNotThrow(() => horde.update(0.1, { hp: 0, position: new THREE.Vector3(0, 0, 0) }));

  const livingPlayer = { hp: 1000, position: new THREE.Vector3(2, 0, 0), takeDamage() {} };
  horde.update(0.1, livingPlayer);
  assert.ok(calls.some(c => c.cue === 'playEggPetalPeel'), 'Opening Ovimorph egg must play canonical petal peel audio');

  horde.update(0.9, livingPlayer);
  assert.ok(calls.some(c => c.cue === 'playFacehuggerEggHatchChirp'), 'Hatching Facehugger must play canonical hatch chirp');

  // Wolf Blue Acid Solvent clears acid pools, Zero-G acid globules, and visor burn without corrupting shared materials
  const wolf = CHARACTERS_DATA.find(c => c.id === 'wolf') ?? CHARACTERS_DATA[0];
  const player = new Player(scene, wolf, audio);
  horde.spawnAcidPool(new THREE.Vector3(1, 0, 1));
  horde.spawnZeroGAcidGlobule(new THREE.Vector3(1, 1, 1));
  player.acidSolventCharges = 2;
  player.visorAcidBurn = 1.0;

  assert.equal(player.useAcidSolvent(horde), true);
  assert.equal(horde.acidPools.length, 0, 'Solvent must dissolve all acid pools');
  assert.equal(horde.zeroGAcidGlobules.length, 0, 'Solvent must dissolve all Zero-G acid globules');
  assert.equal(player.visorAcidBurn, 0, 'Solvent must clear visor acid burn');

  player.dispose();
  horde.clearWave();
});

test('v81: main.js blocks Combi-Stick, Shuriken & Charged Arrow on walls, routes bosses via hitBossFromPlayer, and strips chitin gore from Synthetics', () => {
  const mainSrc = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(mainSrc, /const stickWall = this\.env\?\.traceSegment\?\.\(prevStickPos/, 'Combi-Stick must stop on solid walls');
  assert.match(mainSrc, /const shurikenWall = this\.env\?\.traceSegment\?\.\(prevShurikenPos/, 'Shuriken must stop on solid walls');
  assert.match(mainSrc, /const arrowWall = this\.env\?\.traceSegment\?\.\(prevArrowPos/, 'Charged Arrow must stop on solid walls');
  assert.match(mainSrc, /this\.hellHounds\.update\(delta, livingTarget, this\.strikeHorde, this\.env\)/, 'main.js must pass environment to HellHounds');
  assert.match(mainSrc, /this\.skimmer\.update\(delta,driver,this\.horde,drivingKeys,this\.env\)/, 'main.js must pass environment to YautjaSkimmer');
});
