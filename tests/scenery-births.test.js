import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { XenomorphHorde } from '../js/entities/XenomorphHorde.js';
import { buildBattlefield } from '../scripts/lib/counterflow-stress.mjs';

const audio = new Proxy({}, { get: () => () => {} });

test('a nursery hatches at most four live facehuggers, on walkable ground, and keeps the other eggs sealed', () => {
  const env = buildBattlefield('xenomorph_prime'), horde = new XenomorphHorde(new THREE.Scene(), audio);
  horde.environment = env;
  const nursery = env.eggNurseries[0], player = { hp: 100, position: nursery.pos.clone(), isCloaked: false };
  const step = () => env.updateReferenceMechanisms(.05, horde, audio, player);
  step();
  const born = horde.aliens.filter(alien => alien.type === 'facehugger');
  assert.equal(born.length, 4);
  assert.equal(nursery.eggs.filter(egg => egg.isHatched).length, 4);
  for (const actor of born) assert.ok(env.navigation.canStand(actor.mesh.position.clone().setY(0), .6));
  step();
  assert.equal(horde.aliens.length, 4, 'no fifth birth while four are alive');
  born.forEach(actor => { actor.hp = 0; });
  step();
  assert.equal(nursery.eggs.filter(egg => egg.isHatched).length, 8);
  born.forEach(actor => horde.aliens.splice(horde.aliens.indexOf(actor), 1));
  step();
  assert.equal(horde.aliens.length, 4, 'eight eggs never give more than eight births');
});

test('a finite operation gets no birth from the scenery', () => {
  const horde = new XenomorphHorde(new THREE.Scene(), audio);
  horde.battleSimulation = {};
  assert.equal(horde.spawnAlien('facehugger', new THREE.Vector3()), null);
  assert.equal(horde.aliens.length, 0);
});

test('a hunter standing under a cocoon can open it, and an ambush releases one actor', () => {
  const env = buildBattlefield('xenomorph_prime'), horde = new XenomorphHorde(new THREE.Scene(), audio);
  horde.environment = env;
  const [ambush, moult] = env.chrysalisCocoons;
  ambush.isAmbush = true; moult.isAmbush = false;
  assert.equal(env.checkCocoonInteraction(ambush.pos.clone().setY(0), horde, audio, null, null), 'ambush');
  assert.equal(horde.aliens.length, 1);
  assert.equal(env.checkCocoonInteraction(moult.pos.clone().setY(0), horde, audio, null, null), 'harvest');
  assert.equal(horde.aliens.length, 1);
});

test('main.js passes the interaction helpers their arguments in the declared order', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /checkCocoonInteraction\(player\.position, this\.strikeHorde, this\.audio, this\.ui, this\.particles\)/);
  assert.match(main, /checkAirlockConsoleInteraction\(player\.position, this\.audio, this\.ui\)/);
  assert.match(main, /spawnOrbitalDropPodResupply\(dropPos, this\.player, this\.strikeHorde, this\.audio, this\.particles, this\.ui\)/);
});
