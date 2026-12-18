import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import {
  CANONICAL_INSERTION_CRAFTS,
  CANONICAL_POD_IDS,
  CANONICAL_SHIP_IDS,
  resolveCanonicalInsertion,
  getCanonicalCraftSpec,
  isPodEntry,
  isShipEntry
} from '../js/data/CanonicalInsertions.js';
import { createInsertionCraftModel } from '../js/graphics/InsertionVariants.js';
import { DropPodEntrance, INSERTION_TIMING } from '../js/entities/DropPodEntrance.js';
import { InsertionEffects } from '../js/entities/InsertionEffects.js';
import { disposeObject } from '../js/engine/SceneResources.js';

const TOTAL = INSERTION_TIMING.descending + INSERTION_TIMING.settling + INSERTION_TIMING.opening + INSERTION_TIMING.exiting;

function fakePlayer(x = 0) {
  const mesh = new THREE.Group();
  const p = {
    mesh,
    position: new THREE.Vector3(x, 0, 0),
    rotationY: 0,
    isCloaked: false,
    kitLocks: null,
    cloakToggles: 0,
    toggleCloak() { this.isCloaked = !this.isCloaked; this.cloakToggles++; return this.isCloaked; },
    locomotion: { reset() {} }
  };
  for (const name of ['leftLeg', 'rightLeg', 'leftArm', 'rightArm']) { p[name] = new THREE.Group(); mesh.add(p[name]); }
  return p;
}

function ray(model, origin, direction, far = 10) {
  model.group.updateMatrixWorld(true);
  return new THREE.Raycaster(new THREE.Vector3(...origin), new THREE.Vector3(...direction), 0, far).intersectObject(model.group, true);
}

test('v76 Canonical Registry: all 72 maps resolve to franchise ships/pods with provenance (no non-canonical beam in auto/ship/pod)', () => {
  assert.equal(LEVELS_DATA.length, 72);
  const autoEntries = new Set();
  for (const level of LEVELS_DATA) {
    const autoId = resolveCanonicalInsertion({ level, preference: 'auto' });
    const shipId = resolveCanonicalInsertion({ level, preference: 'ship' });
    const podId = resolveCanonicalInsertion({ level, preference: 'auto_pod' });
    assert.ok(isShipEntry(autoId) || isPodEntry(autoId), `${level.id} auto resolved to non-canonical ${autoId}`);
    assert.ok(isShipEntry(shipId), `${level.id} ship mode must return canonical ship, got ${shipId}`);
    assert.ok(isPodEntry(podId), `${level.id} pod mode must return canonical pod, got ${podId}`);
    autoEntries.add(autoId);
  }
  assert.equal(autoEntries.size, 10, 'all 10 canonical craft (7 ships + 3 pods) are actively assigned across the 72 maps');

  // Verify signature film locations map to their exact franchise arrival craft
  assert.equal(resolveCanonicalInsertion({ level: { id: 'gunnison_forest' } }), 'scout');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'antarctic_pyramid' } }), 'pod');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'val_verde_jungle' } }), 'jungle_pod');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'la_rooftops' } }), 'lost_tribe_ship');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'prey_comanche_territory' } }), 'prey_ship');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'game_preserve_planet' } }), 'super_predator_ship');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'stargazer_facility' } }), 'fugitive_pod');
  assert.equal(resolveCanonicalInsertion({ level: { id: 'prey_comanche_territory' }, cinematicOff: true }), 'pod');

  for (const id of [...CANONICAL_SHIP_IDS, ...CANONICAL_POD_IDS]) {
    const spec = getCanonicalCraftSpec(id);
    assert.equal(spec.id, id);
    assert.ok(spec.sourceWork && spec.reference && spec.adaptationNote);
    assert.equal(spec.fidelity1to1Verified, false, 'Contract #8: procedural models do not claim certified 1:1 scan fidelity');
    assert.ok(spec.phases.descending && spec.phases.settling && spec.phases.opening && spec.phases.exiting);
  }
});

test('v76 Canonical Ships: all 4 franchise ships build distinctly with >=4.3m belly clearance, attached departing doors & clean disposal', () => {
  const signatures = new Set();
  for (const id of CANONICAL_SHIP_IDS) {
    const model = createInsertionCraftModel(id);
    try {
      assert.equal(model.entry, id);
      assert.equal(model.flightApproach, true);
      assert.equal(model.noCollision, true);
      assert.equal(model.group.userData.insertionVariant.fidelity1to1Verified, false);

      model.group.updateMatrixWorld(true);
      const belly = new THREE.Box3().setFromObject(model.visual).min.y;
      assert.ok(belly - model.seatPosition.y >= 4.3, `${id}: hunter 4.3m clearance failed (${(belly - model.seatPosition.y).toFixed(2)}m)`);

      let tris = 0;
      const ownedGeos = new Set();
      model.group.traverse(node => {
        if (!node.isMesh) return;
        ownedGeos.add(node.geometry);
        for (const attr of ['position', 'normal']) {
          assert.ok(node.geometry.attributes[attr].array.every(Number.isFinite), `${id} non-finite ${attr}`);
        }
        tris += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3;
      });
      assert.ok(tris > 1500 && tris < 40000, `${id} triangle budget ${tris}`);
      signatures.add(`${Math.round(tris)}:${model.hoverHeight}`);

      // Verify bay doors open and climb WITH the ship visual on departure (zero floating leftovers)
      model.updateOpening(1);
      model.updateDeparture(3);
      model.group.updateMatrixWorld(true);
      const afterBox = new THREE.Box3().setFromObject(model.group);
      assert.ok(afterBox.min.y > model.hoverHeight + 10, `${id} entire craft including doors must climb away (min.y=${afterBox.min.y.toFixed(2)})`);

      if (model.cloaksOnTransit) {
        model.setCloakShimmer(0.85);
        model.setCloakShimmer(0);
      }

      let disposed = 0;
      for (const geo of ownedGeos) geo.addEventListener('dispose', () => disposed++);
      disposeObject(model.group);
      assert.equal(disposed, ownedGeos.size, `${id} exact single geometry disposal`);
    } catch (err) {
      disposeObject(model.group);
      throw err;
    }
  }
  assert.equal(signatures.size, CANONICAL_SHIP_IDS.length, 'each canonical ship has a distinct sculpted silhouette');
});

test('v76 Canonical Drop Pods: all 3 franchise pods have hollow cabins, occluding doors, clear open exits, co-op spacing & clean disposal', () => {
  const signatures = new Set();
  for (const id of CANONICAL_POD_IDS) {
    const pod = createInsertionCraftModel(id);
    try {
      // Closed doors occlude occupant
      pod.updateOpening(0);
      for (const x of [-0.7, 0, 0.7]) {
        assert.ok(ray(pod, [x, 2.2, 4], [0, 0, -1], 3.2).length > 0, `${id} closed door gap at x=${x}`);
      }
      // Open doors clear standing exit corridor
      pod.updateOpening(1);
      for (const x of [-0.7, 0, 0.7]) {
        assert.equal(ray(pod, [x, 2.2, 0], [0, 0, 1], 4.8).length, 0, `${id} open exit blocked at x=${x}`);
      }
      // Floor stays flush with Y=0
      const floorHits = ray(pod, [0, 0.3, 1.5], [0, -1, 0], 1);
      assert.ok(floorHits.every(h => h.point.y <= 0.002), `${id} floor protrudes above Y=0`);
      // Width keeps 2 co-op pods 6m apart cleanly separated
      pod.group.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(pod.group);
      assert.ok(box.max.x < 2.48 && box.min.x > -2.48, `${id} width ${box.min.x.toFixed(2)}..${box.max.x.toFixed(2)} exceeds co-op budget`);

      let tris = 0;
      const ownedGeos = new Set();
      pod.group.traverse(node => {
        if (!node.isMesh) return;
        ownedGeos.add(node.geometry);
        tris += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3;
      });
      signatures.add(`${Math.round(tris)}:${box.max.y.toFixed(2)}`);

      let disposed = 0;
      for (const geo of ownedGeos) geo.addEventListener('dispose', () => disposed++);
      disposeObject(pod.group);
      assert.equal(disposed, ownedGeos.size, `${id} exact single geometry disposal`);
    } catch (err) {
      disposeObject(pod.group);
      throw err;
    }
  }
  assert.equal(signatures.size, CANONICAL_POD_IDS.length, 'each canonical drop pod has its own distinct 3D geometry');
});

test('v76 End-to-End Arrival Sequence: all 7 canonical craft run angled flight / ballistic re-entry, drop-leap touchdown, co-op & zero leaks', () => {
  for (const id of [...CANONICAL_SHIP_IDS, ...CANONICAL_POD_IDS]) {
    const scene = new THREE.Scene();
    const shakes = [];
    const effects = new InsertionEffects(scene, null, { onShake: (...args) => shakes.push(args) });
    const insertion = new DropPodEntrance(scene, null, null, { effects });
    const p1 = fakePlayer(0);
    const p2 = fakePlayer(4);
    let done = 0;

    insertion.triggerDrop(new THREE.Vector3(), () => done++, {
      players: [p1, p2],
      entry: id,
      biome: 'desert',
      cinematic: true
    });

    assert.equal(insertion.entry, id);
    assert.equal(insertion.pods.length, 2, `${id} co-op spawns 2 vehicles`);
    assert.ok(insertion.pods[1].targetPosition.distanceTo(insertion.pods[0].targetPosition) >= 6);

    // Step slightly into descent to verify angled flight approach for ships
    insertion.update(0.05);
    if (isShipEntry(id)) {
      assert.ok(insertion.pods[0].group.position.z < -20, `${id} swoops in along forward flight vector`);
    } else {
      assert.ok(insertion.pods[0].group.position.y > 40, `${id} descends ballistically from orbit`);
    }

    let sawGroundedMidExit = false;
    let sawBayRing = false;
    let sawCrater = false;
    for (let t = 0.05; t < TOTAL + 0.12; t += 1 / 60) {
      insertion.update(1 / 60);
      if (scene.getObjectByName('ship-drop-zone-ring')?.visible) sawBayRing = true;
      if (scene.getObjectByName('impact-crater')) sawCrater = true;
      if (insertion.phase === 'exiting' && insertion.phaseProgress > 0.5 && insertion.phaseProgress < 0.85) {
        if (Math.abs(p1.position.y) < 1e-6) sawGroundedMidExit = true;
      }
    }

    assert.equal(done, 1, `${id} fires completion once`);
    assert.equal(insertion.phase, 'complete');
    assert.equal(shakes.length, 1, `${id} emits exactly one touchdown shake`);
    assert.equal(p1.isCloaked, false, `${id} P1 decloaks by completion`);
    assert.equal(p2.isCloaked, false, `${id} P2 decloaks by completion`);
    assert.ok(sawGroundedMidExit, `${id} hunter lands on Y=0 before finishing stride`);
    assert.ok(p1.position.distanceTo(insertion.pods[0].model.exitPosition) < 1e-5, `${id} P1 ends at exact exit`);
    if (isShipEntry(id)) assert.ok(sawBayRing, `${id} projects ventral drop-zone spotlight ring`);
    if (isPodEntry(id)) assert.ok(sawCrater, `${id} leaves scorched impact crater`);

    // Post-completion departure update + full cleanup
    insertion.update(2.0);
    insertion.clear();
    assert.equal(scene.children.length, 0, `${id} clear() leaves zero leaked scene nodes`);
  }

  // UI exposes the canonical arrival selectors in index.html
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('id="insertion-craft-select"'));
  assert.ok(html.includes('id="setting-insertion-craft"'));
  for (const id of Object.keys(CANONICAL_INSERTION_CRAFTS).filter(k => k !== 'beam')) {
    assert.ok(html.includes(`value="${id}"`), `index.html selector lists ${id}`);
  }
});
