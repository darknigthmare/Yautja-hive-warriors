import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  CHARACTERS_DATA,
  EXTENDED_HUNTERS_DATA,
  PLAYABLE_HUNTERS_DATA,
  findPlayableHunter
} from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { resolveHunterLoadout } from '../js/data/hunterArsenal.js';
import { hunterCombatStyle } from '../js/data/hunterCombatStyles.js';
import { hunterMusouProfile } from '../js/data/hunterMusouProfiles.js';
import { HUNTER_MINIATURE_ILLUSTRATIONS, getHunterIllustration } from '../js/ui/ModernAaaVisualAssets.js';
import { Player } from '../js/entities/Player.js';
import { HonorLedger } from '../js/engine/HonorLedger.js';
import {
  BOSS_TROPHY_RELICS,
  HUNT_CHALLENGES,
  HUNT_DIFFICULTY_TIERS,
  applyTrophyRelicToPlayer,
  completeHuntChallenge,
  describeChallengeConstraints,
  evaluateChallengeViolation,
  isChallengeCompleted,
  isRelicUnlocked,
  resolveHuntDifficulty
} from '../js/engine/HuntChallenges.js';

const silentAudio = new Proxy({}, { get: () => () => {} });

test('200 playable hunters preserve original 7 indices, bind to Yautja_Base, and have 200 unique Musous and 240x240 SVGs', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.equal(EXTENDED_HUNTERS_DATA.length, 193);
  assert.equal(PLAYABLE_HUNTERS_DATA.length, 200);

  for (let i = 0; i < 7; i++) {
    assert.equal(PLAYABLE_HUNTERS_DATA[i].id, CHARACTERS_DATA[i].id);
  }

  const musouNames = new Set();
  const svgBodies = new Set();

  for (const hunter of PLAYABLE_HUNTERS_DATA) {
    assert.equal(hunter.reference.fidelity1to1Verified, false, hunter.id);
    assert.equal(Object.keys(hunter).includes('yautjaBaseRefs'), false, `${hunter.id} yautjaBaseRefs must be non-enumerable`);
    assert.ok(Array.isArray(hunter.yautjaBaseRefs) && hunter.yautjaBaseRefs.length >= 1, `${hunter.id} must resolve in Yautja_Base`);
    assert.equal(hunter.yautjaBaseRefs[0].visual_fidelity_verified, false);
    assert.equal(/\p{Extended_Pictographic}/u.test(hunter.icon), false, `${hunter.id} icon must be emoji-free`);

    const faithful = resolveHunterLoadout(hunter.id, { fidelityMode: 'faithful' });
    assert.equal(faithful.referenceKnown, true, hunter.id);

    const style = hunterCombatStyle(hunter.id);
    assert.equal(style.fidelity1to1Verified, false);

    const musou = hunterMusouProfile(hunter.id);
    assert.equal(musou.fidelity1to1Verified, false);
    musouNames.add(musou.name);

    assert.ok(Object.hasOwn(HUNTER_MINIATURE_ILLUSTRATIONS, hunter.id), `Missing dedicated SVG portrait for ${hunter.id}`);
    const svg = getHunterIllustration(hunter.id);
    assert.match(svg, /viewBox="0 0 240 240"/);
    svgBodies.add(svg);
  }

  assert.equal(musouNames.size, 200, 'Every playable hunter must have a distinct Musou');
  assert.equal(svgBodies.size, 200, 'Every playable hunter must have a distinct 240x240 SVG portrait');
  assert.equal(findPlayableHunter('dek_predator').id, 'dek_predator');
  assert.equal(findPlayableHunter('unknown_id').id, 'jungle_hunter');
});

test('extended hunters sample builds bounded 3D procedural meshes, disposes cleanly, and Dek enforces non-plasma faithful ranged kit', () => {
  const sample = [
    ...EXTENDED_HUNTERS_DATA.slice(0, 12),
    ...EXTENDED_HUNTERS_DATA.slice(-12)
  ];
  for (const data of sample) {
    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    let drawCalls = 0;
    player.mesh.traverse(obj => {
      if (obj.isMesh) drawCalls++;
    });
    assert.ok(drawCalls > 5 && drawCalls < 65, `${data.id} drawCalls=${drawCalls}`);

    if (data.id === 'dek_predator') {
      player.applyLoadout({ fidelityMode: 'faithful' });
      assert.equal(player._plasmaCasterVisual?.visible, false, 'Dek faithful kit hides shoulder plasma caster');
      const shot = player.fireRangedShot(false);
      assert.ok(shot, 'Dek fires guided bolt launcher in faithful mode');
    }

    const geometries = new Set();
    const materials = new Set();
    player.mesh.traverse(obj => {
      if (!obj.isMesh) return;
      if (obj.geometry) geometries.add(obj.geometry);
      for (const material of [obj.material].flat()) if (material) materials.add(material);
    });

    let disposedGeos = 0;
    let disposedMats = 0;
    geometries.forEach(g => g.addEventListener('dispose', () => disposedGeos++));
    materials.forEach(m => m.addEventListener('dispose', () => disposedMats++));
    player.dispose();
    assert.equal(disposedGeos, geometries.size, `${data.id} leaked geometry`);
    assert.equal(disposedMats, materials.size, `${data.id} leaked material`);
    assert.equal(scene.children.length, 0);
  }
});

test('Hunt Difficulty scales non-strategic combat damage while strictly preserving Contract #3 on BattleSimulation', () => {
  assert.equal(resolveHuntDifficulty('standard').enemyDamageMult, 1.0);
  assert.equal(resolveHuntDifficulty('apex').enemyDamageMult, 1.6);
  assert.equal(resolveHuntDifficulty('apex', { isBattleSimulation: true }).enemyDamageMult, 1.0);
  assert.equal(resolveHuntDifficulty('__proto__').id, 'standard');

  const scene = new THREE.Scene();
  const player = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  player.huntEnemyDamageMult = HUNT_DIFFICULTY_TIERS.apex.enemyDamageMult;
  const startHp = player.hp;
  player.takeDamage(100, false, { id: 'horde-drone' });
  const nonSimLoss = startHp - player.hp;

  const playerSim = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  playerSim.huntEnemyDamageMult = HUNT_DIFFICULTY_TIERS.apex.enemyDamageMult;
  const simStartHp = playerSim.hp;
  playerSim.takeDamage(100, false, { battleUnitId: 'unit-xen-1' });
  const simLoss = simStartHp - playerSim.hp;

  assert.ok(nonSimLoss > simLoss * 1.4, `Non-simulation damage (${nonSimLoss}) must scale while BattleSimulation (${simLoss}) stays untouched`);
  player.dispose();
  playerSim.dispose();
});

test('Boss Trophy Relics unlock by skull count, grant passive hunt bonuses, and bypass BattleSimulation', () => {
  assert.equal(BOSS_TROPHY_RELICS.length, 21);
  assert.equal(isRelicUnlocked('queen_crest', 0), false);
  assert.equal(isRelicUnlocked('queen_crest', 1), true);
  assert.equal(isRelicUnlocked('empress_crown', 15), true);

  const scene = new THREE.Scene();
  const player = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const baseHp = player.maxHp;
  const applied = applyTrophyRelicToPlayer(player, 'empress_crown', { trophyCount: 16, isBattleSimulation: false });
  assert.equal(applied.id, 'empress_crown');
  assert.equal(player.maxHp, baseHp + 150);
  assert.equal(player.relicStaminaRegenMult, 1.15);

  const simPlayer = new Player(scene, PLAYABLE_HUNTERS_DATA[0], silentAudio);
  const simRelic = applyTrophyRelicToPlayer(simPlayer, 'empress_crown', { trophyCount: 20, isBattleSimulation: true });
  assert.equal(simRelic.id, 'none');
  assert.equal(simPlayer.maxHp, baseHp);

  player.dispose();
  simPlayer.dispose();
});

test('50 Clan Hunt Challenges reference valid hunters/maps, detect constraint violations, and credit Honor once', () => {
  assert.equal(HUNT_CHALLENGES.length, 50);
  const levelIds = new Set(LEVELS_DATA.map(l => l.id));
  const hunterIds = new Set(PLAYABLE_HUNTERS_DATA.map(h => h.id));

  for (const ch of HUNT_CHALLENGES) {
    assert.ok(hunterIds.has(ch.characterId), `Unknown challenge hunter: ${ch.characterId}`);
    assert.ok(levelIds.has(ch.levelId), `Unknown challenge level: ${ch.levelId}`);
    assert.ok(describeChallengeConstraints(ch).length >= 2);
  }

  const slaughter = HUNT_CHALLENGES.find(c => c.id === 'slaughterhouse_duel');
  assert.equal(evaluateChallengeViolation(slaughter, { hpRatio: 0.5 }), null);
  assert.match(evaluateChallengeViolation(slaughter, { usedPlasma: true, hpRatio: 0.8 }), /Canon plasma interdit/);
  assert.match(evaluateChallengeViolation(slaughter, { hpRatio: 0.2 }), /Seuil vital rompu/);

  const memStore = new Map();
  const storage = {
    getItem: k => (memStore.has(k) ? memStore.get(k) : null),
    setItem: (k, v) => memStore.set(k, String(v))
  };
  const ledger = new HonorLedger({ storage });
  assert.equal(isChallengeCompleted('genna_earned_hunt', ledger), false);

  const first = completeHuntChallenge('genna_earned_hunt', ledger);
  assert.equal(first.completed, true);
  assert.equal(first.firstTimeReward, 5000);
  assert.equal(ledger.balance, 5000);
  assert.equal(isChallengeCompleted('genna_earned_hunt', ledger), true);

  const second = completeHuntChallenge('genna_earned_hunt', ledger);
  assert.equal(second.completed, true);
  assert.equal(second.firstTimeReward, 0, 'Replay must not duplicate one-time milestone Honor');
  assert.equal(ledger.balance, 5000);
});
