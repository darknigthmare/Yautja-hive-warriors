import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';

import { VisionSpectrumSignature, visionModeKeyFor, classifyActorSpecies } from '../js/graphics/VisionSpectrumSignature.js';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { SyntheticsManager } from '../js/entities/Synthetics.js';

function makeAudioStub() {
  return new Proxy({}, { get: () => () => {} });
}

function makeActorMesh(emissiveHex = 0x112233, emissiveIntensity = 0.42) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0x808080,
    emissive: emissiveHex,
    emissiveIntensity
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
  return { mesh, mat };
}

test('v78: VisionSpectrumSignature applies canonical per-species heat/EM/tech/unmasked spectra and restores exact originals', () => {
  const spectrum = new VisionSpectrumSignature();
  const human = makeActorMesh(0x101010, 0.15);
  const fauna = makeActorMesh(0x201005, 0.2);
  const yautja = makeActorMesh(0x003311, 0.5);
  const xeno = makeActorMesh(0x050505, 0.1);
  const synth = makeActorMesh(0x222233, 0.3);
  const apc = makeActorMesh(0x081828, 0.6);

  const sources = {
    aliens: [
      { mesh: xeno.mesh, type: 'warrior' },
      { mesh: fauna.mesh, type: 'grizzly_bear', isFauna: true }
    ],
    marines: [{ mesh: human.mesh, type: 'marine' }],
    synthetics: [{ mesh: synth.mesh, type: 'working_joe' }],
    allies: [{ mesh: yautja.mesh, species: 'yautja' }],
    techObjects: [apc.mesh]
  };

  assert.equal(visionModeKeyFor(0, false), 'normal');
  assert.equal(visionModeKeyFor(1, false), 'thermal');
  assert.equal(visionModeKeyFor(2, false), 'em');
  assert.equal(visionModeKeyFor(3, false), 'tech');
  assert.equal(visionModeKeyFor(4, false), 'sonar');
  assert.equal(visionModeKeyFor(5, false), 'unmasked');
  assert.equal(visionModeKeyFor(2, true), 'unmasked');
  assert.equal(classifyActorSpecies({ isFauna: true }), 'fauna');
  assert.equal(classifyActorSpecies({ type: 'working_joe' }), 'synthetic');

  // Thermal IR: warm-blooded glow incandescent red-orange; cold Xenomorph & Synthetic stay dim blue
  spectrum.apply('thermal', sources);
  assert.ok(human.mat.emissiveIntensity > 1.0 && human.mat.emissive.r > human.mat.emissive.b);
  assert.ok(fauna.mat.emissiveIntensity > 1.0 && fauna.mat.emissive.r > fauna.mat.emissive.b);
  assert.ok(yautja.mat.emissiveIntensity > 1.0 && yautja.mat.emissive.r > yautja.mat.emissive.b);
  assert.ok(xeno.mat.emissiveIntensity < 0.5 && xeno.mat.emissive.b > xeno.mat.emissive.r);
  assert.ok(synth.mat.emissiveIntensity < 0.5 && synth.mat.emissive.b > synth.mat.emissive.r);

  // EM Xeno: Xenomorph glows electric emerald-lime; humans & synthetics dim
  spectrum.apply('em', sources);
  assert.ok(xeno.mat.emissiveIntensity > 1.2 && xeno.mat.emissive.g > xeno.mat.emissive.r);
  assert.ok(human.mat.emissiveIntensity < 0.4);
  assert.ok(synth.mat.emissiveIntensity < 0.4);

  // Tech: Synthetics & APC glow bright cyan; organics dim
  spectrum.apply('tech', sources);
  assert.ok(synth.mat.emissiveIntensity > 1.2 && synth.mat.emissive.b > 0.8);
  assert.ok(apc.mat.emissiveIntensity > 1.2);
  assert.ok(human.mat.emissiveIntensity < 0.4);
  assert.ok(xeno.mat.emissiveIntensity < 0.4);

  // Unmasked natural Yautja crimson vision
  spectrum.apply('unmasked', sources);
  assert.ok(human.mat.emissive.r > human.mat.emissive.g && human.mat.emissive.r > human.mat.emissive.b);

  // Normal restores every material's exact original emissive hex and intensity
  spectrum.apply('normal', sources);
  assert.equal(human.mat.emissive.getHex(), 0x101010);
  assert.equal(human.mat.emissiveIntensity, 0.15);
  assert.equal(fauna.mat.emissive.getHex(), 0x201005);
  assert.equal(fauna.mat.emissiveIntensity, 0.2);
  assert.equal(yautja.mat.emissive.getHex(), 0x003311);
  assert.equal(yautja.mat.emissiveIntensity, 0.5);
  assert.equal(xeno.mat.emissive.getHex(), 0x050505);
  assert.equal(xeno.mat.emissiveIntensity, 0.1);
  assert.equal(synth.mat.emissive.getHex(), 0x222233);
  assert.equal(synth.mat.emissiveIntensity, 0.3);
  assert.equal(apc.mat.emissive.getHex(), 0x081828);
  assert.equal(apc.mat.emissiveIntensity, 0.6);
});

test('v78: Player vision cycles all 6 modes (0..5), locks to natural IR when unmasked, and flickers cloak on hit', () => {
  const scene = new THREE.Scene();
  const player = new Player(scene, CHARACTERS_DATA[0], makeAudioStub());
  player.visionMode = 0;

  const seen = [];
  for (let i = 0; i < 6; i++) {
    seen.push(player.cycleVisionMode());
  }
  assert.deepEqual(seen, [1, 2, 3, 4, 5, 0]);

  // While unmasked via real unmaskFor() (separate biomask removed), electronic filter cycling is refused and holds mode 5
  const maskRoot = new THREE.Group();
  const bodyRoot = new THREE.Group();
  player._importedCharacter = {
    root: bodyRoot,
    transforms: {},
    latest: new Map(),
    laserBaseY: 0,
    adapter: { visualGroundOffsetY: 0, update() {} },
    biomask: { root: maskRoot }
  };
  assert.equal(player.unmaskFor(6.0), true);
  assert.equal(player.isUnmasked(), true);
  assert.equal(player.cycleVisionMode(), 5);
  assert.equal(player.visionMode, 5);

  // When biomaskOffTimer expires via update(), biomask returns and electronic vision filters resume
  player.update(6.5);
  assert.equal(player.isUnmasked(), false);
  assert.equal(maskRoot.visible, true);
  assert.equal(player.cycleVisionMode(), 0);
  player._importedCharacter = null;

  // Cloak flicker triggers on hit while preserving stealth contract
  player.isCloaked = true;
  player.cloakFlickerTimer = 0;
  player.takeDamage(20);
  assert.ok(player.cloakFlickerTimer > 0, 'Taking damage while cloaked must trigger cloak shimmer flicker');
  assert.equal(player.isCloaked, true, 'Minor hit must preserve active cloak status for stealth contract');
  player.dispose();
});

test('v78: XenomorphHorde gates Zero-G acid globules to orbital stations and tags canonical species blood/gore', () => {
  const scene = new THREE.Scene();
  const goreCalls = [];
  const gore = { spawnDismemberment: (pos, style) => goreCalls.push({ pos: pos.clone(), style }) };
  const horde = new XenomorphHorde(scene, makeAudioStub(), gore);

  // 1) Planetary jungle map: Xenomorph spawns acid pool + chitin gore, ZERO Zero-G floating acid globules
  horde.environment = { type: 'jungle', root: { name: 'arena-val_verde_jungle' } };
  assert.equal(horde.isZeroGravityEnvironment(), false);

  const xenoMesh = new THREE.Group();
  xenoMesh.position.set(2, 0, 0);
  scene.add(xenoMesh);
  horde.aliens.push({ mesh: xenoMesh, type: 'warrior', isOfficer: true, hp: 10, maxHp: 10, radius: 1 });

  const faunaMesh = new THREE.Group();
  faunaMesh.position.set(2.2, 0, 0);
  scene.add(faunaMesh);
  horde.aliens.push({ mesh: faunaMesh, type: 'grizzly_bear', isFauna: true, hp: 10, maxHp: 10, radius: 1 });

  const splashSources = [];
  const origSplash = horde.spawnAcidSplash.bind(horde);
  horde.spawnAcidSplash = (from, to, opts) => {
    splashSources.push(opts?.source);
    return origSplash(from, to, opts);
  };

  const hits = horde.checkMeleeHits({ origin: new THREE.Vector3(0, 0, 0), radius: 5, damage: 50, type: 'wristblades' });
  assert.equal(hits.length, 2);
  const faunaHit = hits.find(h => h.faction === 'human');
  const xenoHit = hits.find(h => h.faction === 'xenomorph');
  assert.ok(faunaHit && faunaHit.killed, 'Fauna hit must carry organic blood faction');
  assert.ok(xenoHit && xenoHit.killed, 'Xenomorph hit must carry xenomorph acid faction');
  assert.equal(goreCalls.length, 1, 'Only true Xenomorph kill spawns black chitin dismemberment');
  assert.equal(horde.acidPools.length, 1, 'Only true Xenomorph kill spawns molecular acid pool');
  assert.equal(splashSources.length, 1, 'Only true Xenomorph sprays pressurized acid splashback');
  assert.equal(splashSources[0]?.type, 'warrior');
  assert.equal(horde.zeroGAcidGlobules.length, 0, 'Planetary 1G jungle must NEVER spawn Zero-G floating acid globules');

  // 2) Planetary colony reusing indoor station visuals (Hadley's Hope) is NOT Zero-G
  horde.environment = { type: 'station', root: { name: 'arena-hadleys_hope_colony' } };
  assert.equal(horde.isZeroGravityEnvironment(), false);

  // 3) Orbital station (Alien: Romulus Renaissance Station) DOES spawn Zero-G floating acid globules
  horde.environment = { type: 'station', root: { name: 'arena-romulus_station' } };
  assert.equal(horde.isZeroGravityEnvironment(), true);
  const orbitalXeno = new THREE.Group();
  orbitalXeno.position.set(1, 0, 0);
  scene.add(orbitalXeno);
  horde.aliens.push({ mesh: orbitalXeno, type: 'drone', hp: 10, maxHp: 10, radius: 1 });
  horde.checkMeleeHits({ origin: new THREE.Vector3(0, 0, 0), radius: 4, damage: 50, type: 'wristblades' });
  assert.ok(horde.zeroGAcidGlobules.length >= 1, 'Orbital station kills must spawn Alien: Romulus Zero-G acid globules');
});

test('v78: SyntheticsManager tags every hit (wound, bisection, kill) with faction synthetic for milky coolant VFX', () => {
  const scene = new THREE.Scene();
  const synMgr = new SyntheticsManager(scene, makeAudioStub());
  const mesh = new THREE.Group();
  mesh.position.set(1, 0, 0);
  scene.add(mesh);
  const android = { mesh, type: 'working_joe', hp: 100, maxHp: 100, isBisected: false, radius: 1 };
  synMgr.androids.push(android);

  const woundHits = synMgr.checkHits({ origin: new THREE.Vector3(0, 0, 0), radius: 4, damage: 40, type: 'wristblades' });
  assert.equal(woundHits.length, 1);
  assert.equal(woundHits[0].faction, 'synthetic');
  assert.equal(woundHits[0].killed, false);

  const bisectHits = synMgr.checkHits({ origin: new THREE.Vector3(0, 0, 0), radius: 4, damage: 100, type: 'wristblades' });
  assert.equal(bisectHits.length, 1);
  assert.equal(bisectHits[0].faction, 'synthetic');
  assert.equal(bisectHits[0].bisected, true);

  const killHits = synMgr.checkHits({ origin: new THREE.Vector3(0, 0, 0), radius: 4, damage: 999, type: 'wristblades' });
  assert.equal(killHits.length, 1);
  assert.equal(killHits[0].faction, 'synthetic');
  assert.equal(killHits[0].killed, true);
});

test('v78: Player legacy kill helper blocks Xenomorph chitin gore and acid pools on non-Xenomorph actors', () => {
  const scene = new THREE.Scene();
  const player = new Player(scene, CHARACTERS_DATA[0], makeAudioStub());
  const pools = [];
  const gore = [];
  const mockHorde = {
    spawnAcidPool: pos => pools.push(pos),
    goreEngine: { spawnDismemberment: (pos, style) => gore.push({ pos, style }) }
  };
  const pos = new THREE.Vector3(3, 0, 4);

  player._emitXenomorphKillEffects(mockHorde, { isFauna: true, mesh: { position: pos } }, 'heavy', true);
  player._emitXenomorphKillEffects(mockHorde, { species: 'human', mesh: { position: pos } }, 'heavy', true);
  player._emitXenomorphKillEffects(mockHorde, { species: 'yautja', mesh: { position: pos } }, 'heavy', true);
  player._emitXenomorphKillEffects(mockHorde, { species: 'synthetic', mesh: { position: pos } }, 'heavy', true);
  assert.equal(pools.length, 0);
  assert.equal(gore.length, 0);

  player._emitXenomorphKillEffects(mockHorde, { type: 'warrior', mesh: { position: pos } }, 'heavy', true);
  assert.equal(pools.length, 1);
  assert.equal(gore.length, 1);
  player.dispose();
});

test('v78: main.js and Renderer.js enforce clean Standard vision reset, unmasked HUD disable, and nuke arsenal guard', () => {
  const mainSrc = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const rendererSrc = fs.readFileSync(new URL('../js/engine/Renderer.js', import.meta.url), 'utf8');

  assert.match(mainSrc, /VisionSpectrumSignature/, 'main.js must wire VisionSpectrumSignature');
  assert.match(mainSrc, /VISION : STANDARD/, 'mode 0 must explicitly restore VISION : STANDARD without stuck UV overlay');
  assert.match(mainSrc, /this\.player\.isUnmasked\?\.\(\)/, 'main.js must disable Bio-Mask targeting HUD while unmasked');
  assert.match(mainSrc, /canUseArsenalEquipment\('nuke'\)/, 'Nuke self-destruct sequence must respect hunter arsenal canon');
  assert.match(mainSrc, /species==='fauna'\|\|species==='organism'\|\|species==='engineer'/, 'Organic/fauna/engineer bosses must bleed organic blood, not Xenomorph acid');
  assert.match(rendererSrc, /mode === 'em'/, 'Renderer must define canonical EM Xeno spectrum lighting');
  assert.match(rendererSrc, /mode === 'unmasked'/, 'Renderer must define natural unmasked Yautja crimson lighting');
});
