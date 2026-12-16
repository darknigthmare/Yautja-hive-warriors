import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { Player } from '../js/entities/Player.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';

const audio = new Proxy({}, { get: () => () => {} });
class OfflinePlayer extends Player { loadGeneratedVisual() { return Promise.resolve(false); } }
function makePlayer(scene) {
  const p = new OfflinePlayer(scene, CHARACTERS_DATA[0], audio);
  p.canUseArsenalEquipment = () => true;
  p.position.set(0, 0, 0);
  p.rotationY = 0;
  return p;
}

test('v86.0 main.js Plasma Caster (standard & charged) and Wrist Nuke fire thermal plasma and charged blasts hit synthetics', () => {
  const mainSrc = fs.readFileSync('js/main.js', 'utf8');
  assert.match(mainSrc, /const plasmaBoltType = p\.projectileKind === 'feral_bolt' \? \(p\.isSuperCharged \? 'heavy' : 'bolt'\) : 'plasma';/);
  assert.match(mainSrc, /this\.horde\.checkMeleeHits\(\{ origin: p\.mesh\.position, radius: 8\.5, damage: p\.damage, type: plasmaBoltType \}\)/);
  assert.match(mainSrc, /this\.synthetics\?\.checkHits\(\{ origin: p\.mesh\.position, radius: 8\.5, damage: p\.damage, type: plasmaBoltType \}\)/);
  assert.match(mainSrc, /this\.horde\.checkMeleeHits\(\{ origin: p\.mesh\.position, radius: 2\.2, damage: p\.damage, type: plasmaBoltType \}\)/);
  assert.match(mainSrc, /this\.horde\.checkMeleeHits\(\{ origin: this\.player\.position, radius: 90, damage: 10000, type: 'plasma' \}\)/);
});

test('v86.0 Player.updateTripwireMines triggers on real synthetics.androids and detonates as thermal plasma', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);
  const horde = new XenomorphHorde(scene, audio);

  const warrior = horde.spawnBattleUnit({ id: 'mine-xeno', actorType: 'warrior', factionId: 'hive', position: [3, 0], hp: 1000, maxHp: 1000 });
  warrior.regenActive = true;
  warrior.isFrontalShielded = true;
  warrior.isOfficer = true;

  // Put warrior far outside 7m trigger initially, put a real synthetic android inside 7m!
  warrior.mesh.position.set(6, 0, 0);
  const synHits = [];
  const syn = { hp: 400, mesh: new THREE.Group() };
  syn.mesh.position.set(2, 0, 0);
  const synthetics = {
    androids: [syn],
    checkHits(attack) { synHits.push(attack); return []; }
  };

  const group = new THREE.Group();
  player._addOwnedEffect(group);
  player.tripwireMines.push({ group, pos: new THREE.Vector3(0, 0, 0), isArmed: true, armTimer: 0 });

  // Only synthetic triggers the mine (move warrior to 7.2m so synthetic MUST trigger, yet warrior is inside 7.5m blast)
  warrior.mesh.position.set(7.2, 0, 0);
  player.updateTripwireMines(0.1, horde, synthetics, { emitSparks() {} });

  assert.equal(player.tripwireMines.length, 0, 'real synthetics.androids must trigger plasma tripwire mine');
  assert.equal(synHits.length, 1);
  assert.equal(synHits[0].type, 'plasma');
  assert.equal(warrior.regenActive, false, 'plasma tripwire mine blast must cauterize Xenomorph regeneration');
  assert.equal(warrior.isFrontalShielded, false, 'plasma tripwire mine blast must melt frontal shield');

  horde.clearWave();
  player.dispose();
});

test('v86.0 Plasma Flamer, Plasma Pistol, M41A Grenades, Scout Beam & Dual Plasma Beam cauterize thermal and defeat synthetics', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);
  const makeTarget = (z = 4) => {
    const mesh = new THREE.Group();
    mesh.position.set(0, 0, z);
    return { hp: 2000, maxHp: 2000, radius: 1, regenActive: true, isFrontalShielded: true, mesh };
  };

  // 1. Plasma Flamer
  {
    const a = makeTarget(4);
    player.plasmaEnergy = 100;
    player.isFlamerActive = true;
    assert.equal(player.firePlasmaFlamer(0.2, { aliens: [a] }, null, null), true);
    assert.equal(a.regenActive, false, 'Plasma Flamer must cauterize regenActive');
    assert.equal(a.isFrontalShielded, false, 'Plasma Flamer must melt frontal shield');
    player.isFlamerActive = false;
  }

  // 2. Wolf Plasma Pistol
  {
    const a = makeTarget(6);
    player.plasmaEnergy = 100;
    player.plasmaPistolCooldown = 0;
    assert.equal(player.firePlasmaPistol({ aliens: [a] }, null, null, null), true);
    player.update(0.3, {}, null, null, null);
    assert.equal(a.regenActive, false, 'Plasma Pistol must cauterize regenActive');
    assert.equal(a.isFrontalShielded, false, 'Plasma Pistol must melt frontal shield');
  }

  // 3. M41A Grenade (thermal cauterization + zero-distance NaN safety + synthetic defeat)
  {
    const a = makeTarget(0); // exact overlap with grenade detonation point
    const defeatedSyn = [];
    const syn = { hp: 100, mesh: new THREE.Group() };
    syn.mesh.position.set(0, 0, 1);
    const synthetics = { androids: [syn], defeatSynthetic(s, d) { defeatedSyn.push({ s, d }); } };
    const mesh = new THREE.Group();
    mesh.position.set(0, 0.1, 0);
    player._addOwnedEffect(mesh);
    player.activeM41AGrenades.push({ mesh, velocity: new THREE.Vector3(0, -1, 0), gravity: -18, life: 0.01, radius: 8, damage: 400 });
    player.updateM41AGrenades(0.05, { aliens: [a] }, null, synthetics, null, null);
    assert.equal(a.regenActive, false);
    assert.equal(a.isFrontalShielded, false);
    assert.ok(Number.isFinite(a.mesh.position.x) && Number.isFinite(a.mesh.position.z));
    assert.equal(defeatedSyn.length, 1);
    assert.equal(defeatedSyn[0].d.cause, 'm41a-grenade');
  }

  // 4. Scout Ship Beam (thermal cauterization + synthetic defeat)
  {
    const a = makeTarget(2);
    const defeatedSyn = [];
    const syn = { hp: 50, mesh: new THREE.Group() };
    syn.mesh.position.set(0, 0, 2);
    const synthetics = { androids: [syn], defeatSynthetic(s, d) { defeatedSyn.push({ s, d }); } };
    const group = new THREE.Group();
    player._addOwnedEffect(group);
    player.activeScoutBeam = { group, pos: new THREE.Vector3(0, 0, 1.25), dir: new THREE.Vector3(0, 0, 1), timer: 2.0, slagTimer: 1.0 };
    player.updateScoutShipBeam(0.1, { aliens: [a] }, null, synthetics, null);
    assert.equal(a.regenActive, false);
    assert.equal(a.isFrontalShielded, false);
    assert.equal(defeatedSyn.length, 1);
    assert.equal(defeatedSyn[0].d.cause, 'scout-beam');
  }

  // 5. Dual Plasma Overcharge Beam (cauterizes regenActive & respects boss LOS)
  {
    const a = makeTarget(8);
    const bossMesh = new THREE.Group();
    bossMesh.position.set(0, 0, 12);
    const bossHits = [];
    const bosses = { activeBoss: { hp: 4000, mesh: bossMesh, regenActive: true }, takeDamage(dmg) { bossHits.push(dmg); } };
    let losOpen = false;
    const prevWin = globalThis.window;
    globalThis.window = { gameInstance: { env: { hasLineOfSight: () => losOpen } } };
    try {
      player.isDualPlasmaBeamActive = true;
      player.dualPlasmaBeamTimer = 2.0;

      // Blocked wall -> boss must NOT take damage
      player.updateDualPlasmaBeam(0.1, { aliens: [a] }, bosses, null);
      assert.equal(bossHits.length, 0, 'Dual Plasma Beam must respect wall LOS for bosses');

      // Open LOS -> both horde and boss take thermal damage and cauterize
      losOpen = true;
      player.updateDualPlasmaBeam(0.1, { aliens: [a] }, bosses, null);
      assert.equal(a.regenActive, false, 'Dual Plasma Beam must cauterize horde regenActive');
      assert.equal(bossHits.length, 1, 'Dual Plasma Beam hits boss when LOS is clear');
      assert.equal(bosses.activeBoss.regenActive, false);
    } finally {
      globalThis.window = prevWin;
    }
  }

  player.dispose();
});

test('v86.0 Sonic Trap respects wall collisions and Plasma Sniper Lance uses species blood & clean defeats', () => {
  const scene = new THREE.Scene();
  const player = makePlayer(scene);
  const prevWin = globalThis.window;

  // Wall at z = 4 blocks Sonic Trap at z = 0 from pulling alien at z = 6 through the wall
  globalThis.window = {
    gameInstance: {
      env: {
        hasLineOfSight: () => true,
        resolveKnockback(pos, dir, dist) {
          pos.z = Math.max(4, pos.z + dir.z * dist);
        }
      }
    }
  };
  try {
    const alien = { hp: 500, radius: 0.9, mesh: new THREE.Group() };
    alien.mesh.position.set(0, 0, 6);
    const trapMesh = new THREE.Group();
    player._addOwnedEffect(trapMesh);
    player.activeSonicTraps.push({
      mesh: trapMesh,
      core: new THREE.Group(),
      waveRing: new THREE.Group(),
      position: new THREE.Vector3(0, 0, 0),
      radius: 14,
      timer: 3.0
    });
    player.updateSonicTraps(0.5, { aliens: [alien] }, null, null);
    assert.ok(alien.mesh.position.z >= 4, 'Sonic trap pull must stop at solid wall');

    // Plasma Sniper Lance: thermal cauterization + species blood (Neomorph gets spores/human blood, NOT green acid) + clean defeat of horde & synthetics
    const particlesLog = { acid: 0, spore: 0, human: 0 };
    const particles = {
      emitAlienBloodSpurt() { particlesLog.acid++; },
      emitSporeCloud() { particlesLog.spore++; },
      emitHumanBlood() { particlesLog.human++; },
      emitExplosion() {},
      emitSparks() {}
    };
    const neo = { type: 'neomorph', species: 'neomorph', hp: 500, maxHp: 500, regenActive: true, isFrontalShielded: true, mesh: new THREE.Group() };
    neo.mesh.position.set(0, 0, 10); // Grounded target at y = 0 hit from shoulder muzzle
    const upperFloor = { type: 'warrior', species: 'xenomorph', hp: 500, maxHp: 500, regenActive: true, mesh: new THREE.Group() };
    upperFloor.mesh.position.set(0, 10, 12); // Separate floor 10m up must NOT be hit by horizontal shot
    const defeatedAliens = [];
    const horde = {
      aliens: [neo, upperFloor],
      goreEngine: { spawnDismemberment() { throw new Error('Neomorph must not spawn Xenomorph chitin gore'); } },
      spawnAcidPool() { throw new Error('Neomorph must not spawn green Xenomorph acid pool'); },
      defeatAlien(a, d) { defeatedAliens.push({ a, d }); }
    };
    const defeatedSyn = [];
    const syn = { hp: 400, mesh: new THREE.Group() };
    syn.mesh.position.set(0, 0, 15); // Grounded synthetic at y = 0
    const synthetics = { androids: [syn], defeatSynthetic(s, d) { defeatedSyn.push({ s, d }); } };

    player.plasmaEnergy = 100;
    player.sniperCooldown = 0;
    player.isSniperMode = true;
    assert.equal(player.fireSniperPlasmaLance(horde, null, synthetics, particles, audio, null), true);

    assert.equal(neo.regenActive, false);
    assert.equal(neo.isFrontalShielded, false);
    assert.equal(upperFloor.hp, 500, 'Horizontal sniper lance must not hit enemies on a separate upper floor');
    assert.equal(particlesLog.acid, 0, 'Plasma Sniper Lance must not emit green acid blood on Neomorph');
    assert.equal(particlesLog.spore, 1, 'Plasma Sniper Lance emits spore cloud on Neomorph');
    assert.equal(defeatedAliens.length, 1);
    assert.equal(defeatedSyn.length, 1);
    assert.equal(defeatedSyn[0].d.cause, 'plasma_sniper_lance');
  } finally {
    globalThis.window = prevWin;
    player.dispose();
  }
});
