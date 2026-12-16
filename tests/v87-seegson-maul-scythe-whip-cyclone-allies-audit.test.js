import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { YautjaAlliesManager } from '../js/entities/YautjaAllies.js';

const audio = new Proxy({}, { get: () => () => {} });
class OfflinePlayer extends Player { loadGeneratedVisual() { return Promise.resolve(false); } }
function makePlayer(scene) {
  const p = new OfflinePlayer(scene, CHARACTERS_DATA[0], audio);
  p.canUseArsenalEquipment = () => true;
  p.position.set(0, 0, 0);
  p.rotationY = 0;
  return p;
}

test('v87.0 Seegson Bolt Gun (Alien: Isolation canon) hits, EMP-stuns and defeats synthetics while stopping at walls', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);
  const prevWin = globalThis.window;

  const synBehindWall = { type: 'working_joe', hp: 500, mesh: new THREE.Group(), isEMPStunned: false, empStunTimer: 0 };
  synBehindWall.mesh.position.set(0, 0, 14);
  const synExposed = { type: 'working_joe', hp: 500, mesh: new THREE.Group(), isEMPStunned: false, empStunTimer: 0 };
  synExposed.mesh.position.set(0, 0, 8);
  const defeated = [];
  const synthetics = {
    androids: [synBehindWall, synExposed],
    emitWhiteSyntheticBlood() {},
    defeatSynthetic(a, d) { defeated.push({ a, d }); }
  };

  // Wall at z = 10 -> beamLength = 10/38 -> blocks synBehindWall (14m), hits synExposed (8m)
  globalThis.window = {
    gameInstance: {
      env: {
        traceSegment: () => ({ t: 10 / 38 }),
        hasLineOfSight: (_from, to) => to.z <= 10
      }
    }
  };
  try {
    player.seegsonBoltAmmo = 5;
    player.seegsonBoltCooldown = 0;
    assert.equal(player.fireSeegsonBoltGun({ aliens: [] }, null, synthetics, null, null), true);
    assert.equal(synBehindWall.hp, 500, 'Seegson bolt must not penetrate solid wall to hit synthetic behind cover');
    assert.equal(synExposed.isEMPStunned, true, 'Seegson tungsten bolt must EMP-shock Working Joe');
    assert.equal(defeated.length, 1);
    assert.equal(defeated[0].a, synExposed);
    assert.equal(defeated[0].d.cause, 'seegson-bolt-gun');
  } finally {
    globalThis.window = prevWin;
    player.dispose();
  }
});

test('v87.0 Maul Earthshaker preserves elevated catwalk floor elevation and hits/defeats synthetics', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);
  player.position.set(0, 6.0, 0); // Elevated catwalk at y = 6.0

  const env = {
    hasLineOfSight: () => true,
    getElevationAt: () => 6.0
  };
  const catwalkXeno = { hp: 2000, maxHp: 2000, isFrontalShielded: true, mesh: new THREE.Group() };
  catwalkXeno.mesh.position.set(0, 6.0, 2.5);
  const catwalkSyn = { hp: 300, mesh: new THREE.Group(), isEMPStunned: false, empStunTimer: 0 };
  catwalkSyn.mesh.position.set(0, 6.0, 3.0);
  const defeatedSyn = [];
  const synthetics = {
    androids: [catwalkSyn],
    emitWhiteSyntheticBlood() {},
    defeatSynthetic(a, d) { defeatedSyn.push({ a, d }); }
  };

  player.maulCooldown = 0;
  assert.equal(player.performMaulEarthshaker({ aliens: [catwalkXeno] }, null, synthetics, env, null, null), true);
  assert.ok(catwalkXeno.hp < 2000, 'Maul slam must hit enemies on elevated 6m catwalk');
  assert.equal(catwalkXeno.isFrontalShielded, false);
  assert.equal(catwalkSyn.isEMPStunned, true);
  assert.equal(defeatedSyn.length, 1);
  assert.equal(defeatedSyn[0].d.cause, 'tri-maul');

  // Advance timer past 320ms airborne drop -> must land back on y = 6.0, NOT clipped down to y = 0!
  player.update(0.4, {}, null, null, null);
  assert.equal(catwalkXeno.mesh.position.y, 6.0, 'Elevated enemy must return to actual deck elevation (6.0), not y = 0');
  player.dispose();
});

test('v87.0 Plasma Scythe Slash cauterizes thermal, respects wall LOS, and defeats synthetics', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);

  const exposedXeno = { hp: 1000, maxHp: 1000, regenActive: true, isFrontalShielded: true, mesh: new THREE.Group() };
  exposedXeno.mesh.position.set(2, 0, 0);
  const hiddenXeno = { hp: 1000, maxHp: 1000, regenActive: true, isFrontalShielded: true, mesh: new THREE.Group() };
  hiddenXeno.mesh.position.set(-2, 0, 0);

  const syn = { hp: 300, mesh: new THREE.Group() };
  syn.mesh.position.set(3, 0, 0);
  const defeatedSyn = [];
  const synthetics = { androids: [syn], defeatSynthetic(a, d) { defeatedSyn.push({ a, d }); } };
  const env = { hasLineOfSight: (_from, to) => to.x >= 0 };

  player.plasmaEnergy = 100;
  assert.equal(player.performPlasmaScytheSlash({ aliens: [exposedXeno, hiddenXeno] }, null, synthetics, env, null), true);
  assert.equal(exposedXeno.regenActive, false);
  assert.equal(exposedXeno.isFrontalShielded, false);
  assert.equal(hiddenXeno.hp, 1000, 'Plasma Scythe must respect solid wall LOS');
  assert.equal(defeatedSyn.length, 1);
  assert.equal(defeatedSyn[0].d.cause, 'plasma-scythe');
  player.dispose();
});

test('v87.0 Spine Whip reels safely against walls and Cyclone Whirl avoids double wall-clipping push & defeats manta swarmers', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);
  const prevWin = globalThis.window;

  // Wall at z = 5 blocks reeling alien at z = 7 past z = 5
  globalThis.window = {
    gameInstance: {
      env: {
        hasLineOfSight: () => true,
        resolveKnockback(pos, dir, dist) {
          pos.z = Math.max(5, Math.min(8, pos.z + dir.z * dist));
        }
      }
    }
  };
  try {
    const alien = { hp: 1000, maxHp: 1000, radius: 0.9, mesh: new THREE.Group() };
    alien.mesh.position.set(0, 0, 7);
    player.spineWhipCooldown = 0;
    assert.equal(player.triggerSpineWhipSlash({ aliens: [alien], checkMeleeHits() { return []; } }, null, null), true);
    assert.ok(alien.mesh.position.z >= 5, 'Spine whip reel must stop at solid wall');

    // Cyclone Whirl uses horde.checkMeleeHits once (no extra raw wall-clipping push) and defeats mantaSwarmers
    const horde = new XenomorphHorde(scene, audio);
    horde.environment = globalThis.window.gameInstance.env;
    const xeno = horde.spawnBattleUnit({ id: 'cyclone-xeno', actorType: 'warrior', factionId: 'hive', position: [0, 3], hp: 1000, maxHp: 1000 });
    const manta = { hp: 200, mesh: new THREE.Group(), type: 'manta_swarmer' };
    manta.mesh.position.set(0, 2, 3);
    horde.mantaSwarmers.push(manta);
    scene.add(manta.mesh);

    player.cycloneWhirlCooldown = 0;
    assert.equal(player.performCombistickCycloneWhirl(horde, null, null, audio, null, null), true);
    assert.ok(xeno.mesh.position.z <= 8.0001, 'Cyclone Whirl knockback must respect solid wall at z = 8');
    assert.equal(horde.mantaSwarmers.length, 0, 'Cyclone Whirl must cleanly defeat killed mantaSwarmers');
    horde.clearWave();
  } finally {
    globalThis.window = prevWin;
    player.dispose();
  }
});

test('v87.0 YautjaAllies ignore burrowed/latched targets and their Plasma Caster shots cauterize Xenomorphs', () => {
  const scene = new THREE.Scene();
  const allies = new YautjaAlliesManager(scene, audio);
  allies.spawnSquad(new THREE.Vector3(0, 0, 0), 1);
  const ally = allies.allies[0];
  ally.mesh.position.set(0, 0, 0);
  ally.plasmaCooldown = 0;

  const burrowed = { hp: 500, isBurrowed: true, regenActive: true, mesh: new THREE.Group() };
  burrowed.mesh.position.set(0, 0, 8);
  const active = { hp: 500, isBurrowed: false, isLatched: false, regenActive: true, isFrontalShielded: true, mesh: new THREE.Group(), takeDamage(dmg) { this.hp -= dmg; } };
  active.mesh.position.set(0, 0, 12);

  // Advance enough ticks for windup (.65s) + ranged plasma shot against active target (ignoring closer burrowed alien)
  const horde = { aliens: [burrowed, active] };
  for (let i = 0; i < 20; i++) {
    allies.update(0.1, new THREE.Vector3(0, 0, 0), horde);
  }
  assert.equal(burrowed.hp, 500, 'Allied Yautja must ignore burrowed Xenomorphs');
  assert.ok(active.hp < 500, 'Allied Yautja shoots exposed Xenomorph with Plasma Caster');
  assert.equal(active.regenActive, false, 'Allied Yautja Plasma Caster must cauterize regenActive');
  assert.equal(active.isFrontalShielded, false, 'Allied Yautja Plasma Caster must melt frontal shield');
  allies.clearSquad();
});
