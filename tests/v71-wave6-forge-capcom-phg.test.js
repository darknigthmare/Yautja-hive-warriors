import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { BOSS_REGISTRY, bossAllowedInLevel } from '../js/data/BossRegistry.js';
import { getBossCombatPattern } from '../js/data/BossCombatPatterns.js';
import { BossManager, BOSS_FOOTPRINT_LIMITS } from '../js/entities/Bosses.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { Player } from '../js/entities/Player.js';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';
import {
  WEAPON_ATTRIBUTE_RUNES,
  applyWeaponRuneHit,
  getWeaponRune
} from '../js/engine/WeaponAttributeRunes.js';
import { bossHUDLabel } from '../js/ui/UIManager.js';

const silentAudio = new Proxy({}, { get: () => () => {} });

test('Wave 6 adds 6 Yautja_Base hunters (42+ total) and Mad Predator boss (#33+) with finite 3D meshes', () => {
  assert.ok(PLAYABLE_HUNTERS_DATA.length >= 42);
  const newHunters = ['bionic_predator', 'emissary_predator', 'oni_predator', 'hornhead_predator', 'lasershot_predator', 'capcom_warrior_predator'];
  for (const id of newHunters) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing hunter ${id}`);
    assert.ok(Array.isArray(data.yautjaBaseRefs) && data.yautjaBaseRefs.length >= 1, `${id} must bind to Yautja_Base`);
    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    player.dispose();
    assert.equal(scene.children.length, 0);
  }

  assert.ok(Object.keys(BOSS_REGISTRY).length >= 33);
  assert.equal(getBossCombatPattern('mad_predator_boss').mechanic, 'berserk-twin-flurry');
  assert.equal(bossAllowedInLevel('mad_predator_boss', 'phg_derailed_trainyard'), true);
  assert.notEqual(bossHUDLabel({ type: 'mad_predator_boss' }), 'ADVERSAIRE');

  const scene = new THREE.Scene();
  const manager = new BossManager(scene, silentAudio);
  const boss = manager.spawnBoss('mad_predator_boss', new THREE.Vector3(0, 0, 0));
  assert.ok(boss.footprintRadius >= BOSS_FOOTPRINT_LIMITS.min && boss.footprintRadius <= BOSS_FOOTPRINT_LIMITS.max);
  manager.clear();
  assert.equal(scene.children.length, 0);
});

test('Wave 6 adds 4 canonical 6-sector maps (48+ total) with solid landmark colliders', () => {
  assert.ok(LEVELS_DATA.length >= 48);
  for (const id of ['phg_airstrip_jungle', 'phg_headquarters_compound', 'phg_derailed_trainyard', 'alpha_centauri_3_colony']) {
    const level = LEVELS_DATA.find(l => l.id === id);
    assert.ok(level, `Missing map ${id}`);
    const scene = new THREE.Scene();
    const env = new EnvironmentManager(scene);
    env.buildLevelEnvironment({ ...level, battlefield: true });
    assert.ok(env.battlefieldLayout?.sectors?.length >= 4 && env.battlefieldLayout?.sectors?.length <= 9, `${id} must build 4..9 varied sectors`);
    assert.ok(env.colliders.length >= 2, `${id} must register landmark colliders`);
    env.clearEnvironment();
  }
});

test('Wave 6 expands Forged Weapon Attribute Runes to 7+ (Dlex Anti-Acid + Sang-Marqué Siphon) with Contract #3 bypass', () => {
  assert.ok(WEAPON_ATTRIBUTE_RUNES.length >= 7);
  const scene = new THREE.Scene();
  const particles = new ParticleSystem(scene);

  const dlexPlayer = { fidelityMode: 'adapted', equippedWeaponRune: getWeaponRune('acid_proof_alloy') };
  const xenoHit = applyWeaponRuneHit({
    player: dlexPlayer,
    target: { hp: 300, mesh: { position: new THREE.Vector3(1, 0, 1) } },
    baseDamage: 200,
    targetKind: 'xenomorph',
    particles,
    audio: silentAudio
  });
  assert.equal(xenoHit.statusApplied, 'dlex');
  assert.equal(xenoHit.bonusDamage, 24);

  const siphonPlayer = {
    fidelityMode: 'adapted',
    hp: 500, maxHp: 1000,
    stamina: 40, maxStamina: 100,
    equippedWeaponRune: getWeaponRune('vampiric_trophy_edge')
  };
  const siphonHit = applyWeaponRuneHit({
    player: siphonPlayer,
    target: { hp: 300, mesh: { position: new THREE.Vector3(2, 0, 2) } },
    baseDamage: 150,
    targetKind: 'xenomorph',
    particles,
    audio: silentAudio
  });
  assert.equal(siphonHit.statusApplied, 'siphon');
  assert.equal(siphonPlayer.hp, 512);
  assert.equal(siphonPlayer.stamina, 48);

  const simHit = applyWeaponRuneHit({
    player: siphonPlayer,
    target: { hp: 300 },
    baseDamage: 150,
    isBattleSimulation: true
  });
  assert.equal(simHit.runeId, 'none', 'Contract #3 strictly bypasses runes on BattleSimulation');
  particles.clear();
});
