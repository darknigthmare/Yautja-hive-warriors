import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { EnvironmentManager } from '../js/entities/Environment.js';

const audio = new Proxy({}, { get: () => () => {} });
const ui = { showAnnouncement() {} };
class OfflinePlayer extends Player { loadGeneratedVisual() { return Promise.resolve(false); } }

function makePlayer(scene) {
  const p = new OfflinePlayer(scene, CHARACTERS_DATA[0], audio);
  p.position.set(0, 0, 0);
  return p;
}

test('v89.0 Player.shield absorbs incoming damage cleanly before HP and never produces NaN on armor/shield pickups', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);
  const env = new EnvironmentManager(scene);
  const origin = new THREE.Vector3(0, 0, 0);

  assert.equal(player.shield, 0);
  const startHp = player.hp;

  // With shield === 0, normal damage hits HP directly
  player.takeDamage(50, false);
  assert.equal(player.hp, startHp - 50);

  // Hopper Satchel (formerly produced player.armor = NaN) grants finite real shield
  env.hopperExecutionSite = { satchelPos: origin.clone(), isClaimed: false };
  assert.equal(env.checkHopperSatchelInteraction(player, ui, audio), true);
  assert.equal(player.shield, 350, 'Hopper satchel must grant finite 350 shield without NaN');
  assert.equal(Number.isNaN(player.armor), false, 'player.armor must not become NaN');

  // Incoming damage is absorbed by shield first, spilling remainder to HP
  const hpBefore = player.hp;
  player.takeDamage(200, false);
  assert.equal(player.shield, 150);
  assert.equal(player.hp, hpBefore, 'Shield must fully absorb 200 damage when shield is 350');
  player.takeDamage(250, false);
  assert.equal(player.shield, 0);
  assert.equal(player.hp, hpBefore - 100, 'Excess 100 damage after shield breaks must apply to HP');

  // Noland Hideout & Harrigan Cruiser & City Hunter Surgery & Ursa Shield (no NaN, no double grant, visor acid cleared)
  player.visorAcidBurn = 1.0;
  env.cityHunterSurgery = { pos: origin.clone(), isUsed: false };
  assert.equal(env.checkCityHunterSurgeryInteraction(player, ui, audio), true);
  assert.equal(player.shield, 300);
  assert.equal(player.visorAcidBurn, 0, 'City Hunter emergency surgery must clear visorAcidBurn');

  player.shield = 0;
  env.harriganCruiser = { pos: origin.clone(), isLooted: false };
  assert.equal(env.checkHarriganCruiserLoot(player, ui, audio), true);
  assert.equal(player.shield, 350);

  player.shield = 0;
  env.ursaShieldProw = { pos: origin.clone(), isClaimed: false };
  assert.equal(env.checkUrsaShieldInteraction(player, ui, audio), true);
  assert.equal(player.shield, 150, 'Ursa Shield must grant 150 shield once (not double-grant 300)');

  player.dispose();
});

test('v89.0 Player.addScore credits gameContext.score across environmental interactions', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);
  const env = new EnvironmentManager(scene);
  const origin = new THREE.Vector3(0, 0, 0);
  const prevWin = globalThis.window;
  const game = { score: 0 };
  globalThis.window = { gameInstance: game };
  try {
    env.ursaShieldProw = { pos: origin.clone(), isClaimed: false };
    assert.equal(env.checkUrsaShieldInteraction(player, ui, audio), true);
    assert.equal(game.score, 2000, 'player.addScore must credit live gameContext.score');

    env.caseyDeconStation = { pos: origin.clone(), isUsed: false };
    player.visorAcidBurn = 0.8;
    assert.equal(env.checkStargazerDecontamination(player, ui, audio), true);
    assert.equal(game.score, 4000);
    assert.equal(player.visorAcidBurn, 0, 'Casey Decon station must purge visorAcidBurn');
  } finally {
    globalThis.window = prevWin;
    player.dispose();
  }
});

test('v89.0 Predator 1987 thermal mud camouflage reduces thermal signature and Jerry Last Stand boosts attack cadence x1.5', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);

  // Predator 1987 thermal mud camouflage (Dutch Val Verde)
  assert.equal(player.getThermalSignatureMultiplier(), 1);
  player.applyMudCamouflage(25.0);
  assert.equal(player.getThermalSignatureMultiplier(), 0.55, 'Predator 1987 mud camouflage must mask thermal signature');

  // Jerry Last Stand (Predator 2 Subway #666) boosts light & heavy attack cadence x1.5
  player.stamina = 100;
  player.lightAttack();
  const baseLightTimer = player.attackTimer;
  player.isAttacking = false;
  player.attackTimer = 0;

  player.applyJerryLastStand(30.0);
  player.stamina = 100;
  player.lightAttack();
  const boostedLightTimer = player.attackTimer;
  assert.ok(Math.abs(boostedLightTimer - baseLightTimer / 1.5) < 1e-6, 'Jerry Last Stand must reduce light attack timer by 1.5x');

  player.isAttacking = false;
  player.attackTimer = 0;
  player.attackComboStep = 0;
  player.isJerryLastStandActive = false;
  player.stamina = 100;
  player.heavyAttack();
  const baseHeavyTimer = player.attackTimer;

  player.isAttacking = false;
  player.attackTimer = 0;
  player.attackComboStep = 0;
  player.applyJerryLastStand(30.0);
  player.stamina = 100;
  player.heavyAttack();
  const boostedHeavyTimer = player.attackTimer;
  assert.ok(boostedHeavyTimer < baseHeavyTimer * 0.85, `Jerry Last Stand must accelerate heavy attack cadence (${boostedHeavyTimer} < ${baseHeavyTimer})`);

  player.dispose();
});
