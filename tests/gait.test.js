import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GAIT_PROFILES, advanceGait, createGaitState, solvedAnkle } from '../js/graphics/Gait.js';
import { ActorGaits, gaitOf } from '../js/graphics/ActorGaits.js';
import { createCreatureModel } from '../js/graphics/CreatureModels.js';
import { createSharedMarineModel, createHonorGuardModel } from '../js/graphics/SupportModels.js';

const DT = 1 / 60;

test('a planted foot stays where it landed and never sinks, for every kind of body', () => {
  for (const [kind, profile] of Object.entries(GAIT_PROFILES)) for (const share of [.3, .8]) {
    if (profile.crawl) continue;
    const state = createGaitState(.2), step = profile.cruise * share * DT; let slide = 0, planted = 0, last = [];
    for (let i = 0; i < 240; i++) {
      advanceGait(state, profile, 0, step, 0, DT);
      for (const leg of [0, 1]) {
        const [y, z] = solvedAnkle(state, profile, leg), floor = profile.ankle[0];
        assert.ok(y > floor - .06 * profile.hip[0], `${kind} sinks to ${y}`);
        const down = y < floor + .012, world = z + step * i;
        if (i > 90 && down && last[leg]?.down) { slide = Math.max(slide, Math.abs(world - last[leg].world)); planted++; }
        last[leg] = { down, world };
      }
    }
    assert.ok(planted > 5, `${kind} never stands`);
    assert.ok(slide < step * .35, `${kind} at ${share} slides ${slide.toFixed(4)} for a step of ${step.toFixed(4)}`);
  }
});

test('a body at rest settles, and one pushed aside still steps', () => {
  const profile = GAIT_PROFILES.human, state = createGaitState(0);
  for (let i = 0; i < 60; i++) advanceGait(state, profile, profile.cruise * DT, 0, 0, DT);
  assert.ok(Math.abs(state.across) > .3 || state.speed > 1, 'sideways ground is walked, not slid over');
  for (let i = 0; i < 240; i++) advanceGait(state, profile, 0, 0, 0, DT);
  assert.ok(state.speed < .05); assert.ok(state.stride < .05);
});

const actorOf = (mesh, extra = {}) => { new THREE.Scene().add(mesh); return { mesh, hp: 10, maxHp: 10, ...extra }; };

test('each family walks on its own profile, with its own materials, and gives them back', () => {
  const a = actorOf(createCreatureModel('warrior')), b = actorOf(createCreatureModel('warrior')), marine = actorOf(createSharedMarineModel('marine'), { type: 'marine' }), hunter = actorOf(createHonorGuardModel(0));
  assert.equal(gaitOf(a, 'xenomorph').kind, 'xenomorph'); assert.equal(gaitOf(actorOf(createCreatureModel('runner')), 'xenomorph').kind, 'runner');
  assert.equal(gaitOf(actorOf(createCreatureModel('crusher')), 'xenomorph').kind, 'crusher'); assert.equal(gaitOf(marine, 'human').kind, 'human');
  assert.equal(gaitOf({ ...marine, isSentry: true }, 'human'), null, 'a gun on a tripod does not walk');
  const gaits = new ActorGaits(), groups = [['xenomorph', [a, b]], ['human', [marine]], ['yautja', [hunter]]];
  for (let i = 0; i < 40; i++) { for (const actor of [a, marine]) actor.mesh.position.z += .08; gaits.update(DT, groups, null); }
  assert.ok(gaits.gaits.get(a).state.speed > 1); assert.ok(gaits.gaits.get(b).state.speed < .01, 'a neighbour of the same caste keeps its own legs');
  gaits.update(DT, [['human', [marine]]], null);
  assert.equal(gaits.gaits.size, 1); gaits.dispose(); assert.equal(gaits.gaits.size, 0);
});

test('a fallen body leaves its legs to the system that laid it down', () => {
  const actor = actorOf(createSharedMarineModel('marine'), { type: 'marine' }), gaits = new ActorGaits();
  for (let i = 0; i < 30; i++) { actor.mesh.position.z += .1; gaits.update(DT, [['human', [actor]]], null); }
  assert.ok(gaits.gaits.get(actor).state.legs.some(angle => Math.abs(angle) > .1));
  actor.isDowned = true; gaits.update(DT, [['human', [actor]]], null);
  assert.ok(gaits.gaits.get(actor).state.legs.every(angle => angle === 0)); gaits.dispose();
});
