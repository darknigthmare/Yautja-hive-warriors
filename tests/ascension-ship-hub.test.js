import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { AscensionShipHub } from '../js/engine/AscensionShipHub.js';
import { AscensionProgress } from '../js/data/AscensionProgress.js';

/* HW-DEC-108: La Lame Patiente answers [E] at its places; the bridge stays closed to Unblooded. */
const memory = () => { const data = new Map(); return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }; };

test('the ship shows earned tools and prey, cycles open worlds and launches from the drop bay', () => {
  const storage = memory(), progress = new AscensionProgress(storage); progress.complete('vara_kesh');
  const scene = new THREE.Scene(), lines = [], launched = [];
  const hub = new AscensionShipHub(scene, progress, { onLine: line => lines.push(line), onLaunch: id => launched.push(id) }).build();
  try {
    assert.deepEqual(hub.places.map(place => place.id), ['bay', 'map', 'rack', 'skulls', 'masks', 'bridge']);
    assert.ok(hub.group.getObjectByName('rack-netgun')); assert.ok(hub.group.getObjectByName('skull-vara_kesh'));
    assert.ok(hub.group.getObjectByName('saar') && hub.group.getObjectByName('kaedh'));
    assert.equal(hub.targetWorldId, 'eshra', 'the next world is the default target');
    const at = (x, z) => ({ position: new THREE.Vector3(x, 0, z) });
    hub.interact(at(6, -9)); assert.equal(hub.targetWorldId, 'vara_kesh', 'the map cycles the open worlds only');
    hub.interact(at(6, -9)); assert.equal(hub.targetWorldId, 'eshra');
    hub.interact(at(0, -12)); assert.deepEqual(launched, ['eshra']);
    hub.interact(at(0, 14)); assert.match(lines.at(-1), /Pas encore/);
    assert.equal(hub.interact(at(30, 30)), false, 'nothing to use far from the places');
  } finally { hub.dispose(); }
  assert.equal(scene.children.length, 0, 'the ship leaves no object behind');
});

test('the rite opens after the eight worlds, its triad is chosen on the bridge, and Blooded is given once', async () => {
  const { ASCENSION_WORLDS, ritekitGates } = await import('../js/data/AscensionWorlds.js');
  const { prepareBossEncounter } = await import('../js/data/BossEncounterValidation.js');
  const { LEVELS_DATA } = await import('../js/data/levelsData.js');
  const progress = new AscensionProgress(memory());
  assert.equal(progress.riteOpen(), false); assert.equal(progress.completeRite(), false);
  for (const world of ASCENSION_WORLDS) progress.complete(world.id);
  const lines = [], hub = new AscensionShipHub(new THREE.Scene(), progress, { onLine: line => lines.push(line) }).build();
  try {
    assert.ok(hub.targets().includes('rite'));
    hub.interact({ position: new THREE.Vector3(0, 0, 14) });
    assert.deepEqual(progress.triad(), ['Harek', 'Tov']); assert.match(lines.at(-1), /Il est à toi/);
  } finally { hub.dispose(); }
  const gates = ritekitGates(progress.state.tools);
  assert.equal(gates.has('burner_rifle'), false); assert.equal(gates.has('mines'), false); assert.equal(gates.has('combistick'), true);
  const pyramid = LEVELS_DATA.find(level => level.id === 'antarctic_pyramid');
  assert.equal(prepareBossEncounter({ level: pyramid, bossType: 'praetorian', mode: 'rite' }).bossType, 'praetorian');
  assert.throws(() => prepareBossEncounter({ level: pyramid, bossType: 'xenomorph_queen', mode: 'rite' }));
  assert.equal(progress.completeRite(), true); assert.equal(progress.completeRite(), false, 'once');
  assert.equal(progress.state.blooded, true);
});

test('the tribute display hangs a shared clone of each verified mask, and nothing when unavailable', async () => {
  const { attachTributeMask } = await import('../js/engine/AscensionShipHub.js');
  const parent = new THREE.Group(), template = new THREE.Group(); template.add(new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1)));
  const mask = await attachTributeMask(parent, 'wolf_predator_biomask', new THREE.Vector3(1, .75, 0), { load: async () => ({ scene: template }), entry: { status: 'verified' } });
  assert.equal(parent.children.length, 1); assert.equal(mask.userData.sharedGeneratedClone, true);
  const placed = new THREE.Box3().setFromObject(mask);
  assert.ok(Math.abs(placed.max.y - placed.min.y - .7) < 1e-6); assert.ok(Math.abs(placed.min.y - .75) < 1e-6, 'rests on the display');
  assert.equal(attachTributeMask(new THREE.Group(), 'missing', new THREE.Vector3(), { entry: null }), null);
});

test('La Lame Patiente hull suppresses outer station towers beyond ±25m and worlds 5-8 build 3D Xenomorph traces', async () => {
  const { EnvironmentManager } = await import('../js/entities/Environment.js');
  const { SHIP_LEVEL } = await import('../js/engine/AscensionShipHub.js');
  const { ascensionLevel } = await import('../js/data/AscensionWorlds.js');
  const { LEVELS_DATA } = await import('../js/data/levelsData.js');

  const shipScene = new THREE.Scene();
  const shipEnv = new EnvironmentManager(shipScene);
  shipEnv.buildLevelEnvironment(SHIP_LEVEL);
  let outsideHull = 0;
  shipEnv.root.traverse(obj => {
    if (obj.isMesh && (Math.abs(obj.position.x) > 26 || Math.abs(obj.position.z) > 26)) outsideHull++;
  });
  assert.equal(outsideHull, 0, 'no station towers, labs or cryo pods leak outside La Lame Patiente');

  const hub = new AscensionShipHub(shipScene, new AscensionProgress(memory())).build();
  assert.ok(hub.group.getObjectByName('lame-patiente-hull'));
  assert.ok(hub.group.getObjectByName('kaedh')?.getObjectByName('kaedh-elite-regalia'));
  hub.dispose();
  shipEnv.dispose?.();

  for (const worldId of ['nereth', 'oshara', 'rukh_tal', 'dharos']) {
    const env = new EnvironmentManager(new THREE.Scene());
    env.buildLevelEnvironment(ascensionLevel(worldId, LEVELS_DATA));
    let foundTrace = false;
    env.root.traverse(obj => {
      if (obj.name === `ascension-trace-${worldId}`) foundTrace = true;
    });
    assert.equal(foundTrace, true, `world ${worldId} must materialize its 3D Xenomorph trace`);
  }
});
