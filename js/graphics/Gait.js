/* One walk for every body, near or far. Each leg is two segments solved from the ground actually covered: a planted
 * foot stays where it was put while the body passes over it, then swings to the next print. The solver is plain
 * JavaScript so that contact can be measured; the vertex shader only bends the mesh at the hip, knee and ankle. */
import * as THREE from 'three';

const TAU = Math.PI * 2, clamp = (value, low, high) => Math.max(low, Math.min(high, value));
/* Heights and depths in game units, measured on the models. hip, knee, ankle: [height, forward]. cruise: speed of a full
 * run. stride: ground covered by one full cycle at a run. shoulder: height of the arm pivot; swing: arm amplitude; reach: strike. */
const HUMAN = { hip: [1.62, 0], knee: [.95, .05], ankle: [.2, 0], shoulder: 2.58, elbow: 2.2, armX: .4, cruise: 6.5, stride: 3.1, air: .34, swing: 0, reach: .25, lean: .2 };
const XENO = { hip: [1.84, -.08], knee: [1.12, .17], ankle: [.15, -.1], shoulder: 2.98, elbow: 2.35, armX: .46, cruise: 9.5, stride: 3.8, air: .35, swing: .75, reach: 1.15, lean: .3, tail: 1 };
/* The sculpted runner: shank level behind the knee, hock high, one long foot. thigh: how far ahead of and behind the ankle the leg reaches. */
const STALKER = { ...XENO, hip: [1.5, -.27], knee: [.95, -.3], ankle: [.17, -1.02], shoulder: 1.92, elbow: 1.1, armX: .22, cruise: 12, stride: 3.6, swing: 0, reach: .5, lean: .05, front: .3, thigh: [1.0, 1.14, .5, .7] };
const grown = (profile, k) => ({ ...profile, ...Object.fromEntries(['hip', 'knee', 'ankle', 'thigh'].filter(key => profile[key]).map(key => [key, profile[key].map(value => value * k)])), ...Object.fromEntries(['shoulder', 'elbow', 'armX', 'stride', 'front'].filter(key => profile[key]).map(key => [key, profile[key] * k])) });
export const GAIT_PROFILES = Object.freeze({
  stalker: STALKER, ram: { ...grown(STALKER, 1.16), cruise: 7.5, reach: .3 }, xeno_leader: grown(XENO, 1.1),
  human: HUMAN, synthetic: { ...HUMAN, cruise: 5.5, stride: 2.8, lean: .08 }, working_joe: { ...HUMAN, cruise: 4, stride: 2.3, air: .5, swing: .3, reach: .6, lean: .03 },
  yautja: { hip: [1.92, 0], knee: [1.16, .08], ankle: [.24, -.02], shoulder: 3.05, elbow: 2.55, armX: .62, cruise: 9, stride: 3.9, air: .33, swing: .5, reach: 1, lean: .26 },
  xenomorph: XENO, praetorian: { ...XENO, hip: [2.15, -.09], knee: [1.31, .2], ankle: [.18, -.12], shoulder: 3.49, elbow: 2.75, armX: .54, cruise: 7.5, stride: 4, air: .4 },
  runner: { ...XENO, hip: [1.27, -.78], knee: [.7, -.46], ankle: [.18, -.9], shoulder: 1.92, elbow: 1.1, armX: .3, cruise: 12, stride: 3.6, swing: 0, reach: .5, lean: .05, front: .45 },
  crusher: { ...XENO, hip: [1.82, -.9], knee: [1, -.52], ankle: [.21, -1.03], shoulder: 2.76, elbow: 1.27, armX: .9, cruise: 7.5, stride: 4.6, swing: 0, reach: .3, lean: 0, front: .52 },
  hound: { ...XENO, hip: [.86, -.5], knee: [.46, -.72], ankle: [.12, -.5], shoulder: .82, elbow: .45, armX: .42, cruise: 19, stride: 3.8, air: .22, swing: 0, reach: .35, lean: .05, front: .75, tail: 1 },
  // Sculpted beasts say themselves which points are legs: only the joints of the hind leg are needed here.
  beast: { ...XENO, hip: [.98, -.5], knee: [.42, -.74], ankle: [.11, -.5], shoulder: 1.05, elbow: .56, armX: .3, cruise: 11, stride: 3.2, air: .28, swing: 0, reach: .3, lean: .04, front: .74, tail: 1 },
  // The playable body and the hunters built like it: their arms belong to the combat poses.
  hunter: { hip: [2.18, 0], knee: [1.2, .05], ankle: [.2, 0], shoulder: 3.2, elbow: 2.6, armX: .56, cruise: 12, stride: 4.4, air: .32, swing: 0, reach: 0, lean: .22 },
  facehugger: { ...XENO, hip: [.3, 0], knee: [.18, .03], ankle: [.04, 0], shoulder: 9, elbow: 8, armX: 9, cruise: 10, stride: .8, swing: 0, reach: 0, lean: 0, crawl: true }
});

const angle = (y, z) => Math.atan2(z, -y);
const bones = profile => profile._bones ??= (() => {
  const [hy, hz] = profile.hip, [ky, kz] = profile.knee, [ay, az] = profile.ankle;
  return { upper: Math.hypot(ky - hy, kz - hz), lower: Math.hypot(ay - ky, az - kz), upperRest: angle(ky - hy, kz - hz), lowerRest: angle(ay - ky, az - kz),
    fold: kz >= hz + (az - hz) * (ky - hy) / (ay - hy) ? 1 : -1 }; // A knee folds forward, a hock backward.
})();
export const createGaitState = (seed = 0) => ({ phase: seed * TAU, stride: 0, speed: 0, along: 1, across: 0, legs: [0, 0, 0, 0], feet: [0, 0, 0, 0], drop: 0, time: seed * 9 });

/** Ground covered by one full cycle: short steps when slow, long ones at a run. */
export const strideLength = (profile, speed) => profile.stride * (.42 + .58 * clamp(speed / profile.cruise, 0, 1.25));
/** Share of the cycle a foot spends on the ground: two feet down when walking, a flight between steps when running. */
export const stanceShare = (profile, speed) => .62 - (.62 - (profile.air ?? .42)) * clamp(speed / profile.cruise, 0, 1);

/** Where a foot is, `turn` in 0..1: [forward, height, on the ground]. */
export function footPath(turn, share, length, lift) {
  const half = share * length / 2;
  if (turn < share) return [half - turn * length, 0, true];
  const t = (turn - share) / (1 - share), ease = t * t * (3 - 2 * t);
  return [-half + 2 * half * ease, lift * Math.sin(Math.PI * t) ** .9, false];
}

/**
 * Advances one body. dx, dz: ground covered since the last call, in the world; yaw: where the body faces (0 looks along +z).
 * crouch 0..1 bends both knees. cadence, in radians a second, makes a whole file step together: the stride then fits it.
 */
export function advanceGait(state, profile, dx, dz, yaw, delta, { crouch = 0, limp = 0, cadence = 0, scale = 1 } = {}) {
  if (!(delta > 0)) return state;
  const step = Math.hypot(dx, dz) / scale, jumped = step > Math.max(1.2, profile.cruise * delta * 4), ease = 1 - Math.exp(-delta * 10);
  const speed = jumped ? 0 : step / delta; state.time += delta;
  state.speed += (speed - state.speed) * ease;
  if (!jumped && step > 1e-5) {
    const s = Math.sin(yaw), c = Math.cos(yaw), along = (dx * s + dz * c) / scale / step, across = (dx * c - dz * s) / scale / step;
    state.along += (along - state.along) * ease; state.across += (across - state.across) * ease;
  }
  const pace = state.speed, moving = clamp(pace / (profile.cruise * .12), 0, 1); state.stride = moving * clamp(.35 + .65 * pace / profile.cruise, 0, 1);
  let length = strideLength(profile, pace);
  if (cadence && moving > .5) { length = Math.max(.2, pace * TAU / cadence); state.phase += delta * cadence; }
  else if (!jumped) state.phase += step / length * TAU;
  state.phase %= TAU;
  if (profile.crawl) return state;
  const { upper, lower, upperRest, lowerRest, fold } = bones(profile), [hy, hz] = profile.hip, [ay, az] = profile.ankle;
  const share = stanceShare(profile, pace), half = Math.min(share * length / 2, hy * .62) * moving, span = half * 2 / share, reach = (upper + lower) * .992;
  // The hips sink just enough for the widest step, bounce between two steps, and settle in a crouch.
  const run = clamp(pace / profile.cruise, 0, 1), tall = hy - ay, wide = Math.sqrt(Math.max(.1, reach * reach - (half + Math.abs(az - hz)) ** 2));
  state.drop = Math.max(0, tall - wide) + hy * (.02 * moving + crouch * .4) + Math.cos(state.phase * 2) * hy * .022 * run + (1 - moving) * Math.sin(state.time * 1.7) * .006 * hy;
  for (let i = 0; i < 2; i++) {
    const turn = ((state.phase / TAU + i * .5) % 1 + 1) % 1, short = i && limp ? 1 - limp * .5 : 1;
    const [forward, height, planted] = footPath(turn, share, span, hy * (.1 + .16 * run) * moving);
    // A kneeling body puts one foot ahead of the other.
    const kneel = crouch * hy * (i ? .3 : -.24) * (1 - moving), z = az - hz + forward * state.along * short + kneel, y = ay + height * short - hy + state.drop;
    const far = clamp(Math.hypot(y, z), Math.abs(upper - lower) + .01, upper + lower - .001), aim = angle(y, z);
    const open = Math.acos(clamp((upper * upper + far * far - lower * lower) / (2 * upper * far), -1, 1)), thigh = aim + open * fold;
    const ky = -Math.cos(thigh) * upper, kz = Math.sin(thigh) * upper, shin = angle(y - ky, z - kz);
    state.legs[i * 2] = thigh - upperRest; state.legs[i * 2 + 1] = shin - lowerRest;
    // Heel up behind, toes up before the next print; flat on the ground in between.
    const t = planted ? 0 : (turn - share) / (1 - share), late = planted ? Math.max(0, turn / share - .72) / .28 : 0;
    state.feet[i * 2] = moving * (planted ? -.55 * late * late : -.55 * (1 - t) ** 2 * (1 - t) + .3 * Math.sin(Math.PI * t) * t) * Math.sign(state.along || 1);
    state.feet[i * 2 + 1] = forward * state.across * short;
  }
  return state;
}

/** Skeletons with their own knees: the same solved legs, turned at the bones. Measured once on the standing pose. */
export function createBoneGait(root, bones, base = GAIT_PROFILES.hunter) {
  const names = ['Leg', 'LowerLeg', 'Foot'], legs = ['left', 'right'].map(side => names.map(name => bones[side + name])); if (legs.flat().some(bone => !bone)) return null;
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert(), at = bone => new THREE.Vector3().setFromMatrixPosition(bone.matrixWorld).applyMatrix4(inverse), mean = i => { const a = at(legs[0][i]), b = at(legs[1][i]); return [(a.y + b.y) / 2, (a.z + b.z) / 2]; };
  const [hip, knee, ankle] = [0, 1, 2].map(mean); if (!(hip[0] > knee[0] && knee[0] > ankle[0] && ankle[0] > 0)) return null;
  const size = hip[0] / base.hip[0], profile = { ...base, _bones: undefined, hip, knee, ankle, cruise: base.cruise * size, stride: base.stride * size };
  const rootTurn = root.getWorldQuaternion(new THREE.Quaternion()).invert(), rest = legs.map(leg => leg.map(bone => bone.getWorldQuaternion(new THREE.Quaternion()).premultiply(rootTurn)));
  const pelvis = legs[0][0].parent, turn = new THREE.Quaternion(), parent = new THREE.Quaternion(), wanted = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), drop = new THREE.Vector3(), place = pelvis.position.clone();
  if (pelvis !== legs[1][0].parent) return null;
  return { profile, apply(state) {
    pelvis.position.copy(place); root.updateMatrixWorld(true); root.getWorldQuaternion(rootTurn).invert();
    // World offset of the hips, brought into the frame of the bone that carries them.
    drop.set(0, -state.drop, 0).applyMatrix3(basis.setFromMatrix4(root.matrixWorld)); inverse.copy(pelvis.parent.matrixWorld).invert();
    const e = inverse.elements, { x, y, z } = drop; pelvis.position.x += e[0] * x + e[4] * y + e[8] * z; pelvis.position.y += e[1] * x + e[5] * y + e[9] * z; pelvis.position.z += e[2] * x + e[6] * y + e[10] * z; pelvis.updateMatrixWorld(true);
    legs.forEach((leg, i) => { const turns = [state.legs[i * 2], state.legs[i * 2 + 1], state.feet[i * 2]];
      leg.forEach((bone, j) => { wanted.setFromAxisAngle(X, -turns[j]).multiply(rest[i][j]); bone.parent.getWorldQuaternion(parent).premultiply(rootTurn).invert(); bone.quaternion.copy(parent).multiply(wanted); bone.updateMatrixWorld(true); });
    });
  } };
}
const basis = new THREE.Matrix3();

/** Where the solved leg really puts its ankle, [height, forward], in the frame of the body: used to measure sliding. */
export function solvedAnkle(state, profile, leg = 0) {
  const { upper, lower, upperRest, lowerRest } = bones(profile), a = state.legs[leg * 2] + upperRest, b = state.legs[leg * 2 + 1] + lowerRest;
  return [profile.hip[0] - state.drop - Math.cos(a) * upper - Math.cos(b) * lower, profile.hip[1] + Math.sin(a) * upper + Math.sin(b) * lower];
}

const v2 = (value, scale = 1) => `vec2(${(value[1] * scale).toFixed(4)}, ${(value[0] * scale).toFixed(4)})`, f = value => value.toFixed(4);
/** GLSL: gaitPose(point, normal) bends a rest body, standing at the origin and facing +z. Legs left (x < 0) then right.
 * marked: the mesh says itself what is an arm (1) or a leg (-1); otherwise both are told by where they stand. */
export const limbsMarked = geometry => Boolean(geometry?.attributes?._limb);
export function gaitChunk(profile, marked = false) {
  const p = profile, k = p.knee[0], front = p.front ?? 0, thigh = p.thigh ?? [.5, .65, .42, .62];
  return /* glsl */`${marked ? '\nattribute float _limb;' : ''}
vec2 gaitTurn(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }
/* state = phase, stride, strike, time. pose = crouch, rifle raised, bend, limp. legs = thigh and shin turns, left then right.
 * feet = pitch and sideways offset, left then right. */
void gaitPose(inout vec3 p, inout vec3 n, vec4 state, vec4 pose, vec4 legs, vec4 feet, float drop, float rifle, float hand) {
  hand *= 1. - rifle; float blow = state.z * mix(1., -.8, rifle); // A blow leads with one arm (hand: 1 right, -1 left, 0 both); a rifle kicks back.
  vec3 rest = p; float right = step(0., rest.x), wave = sin(state.x), sideSign = right * 2. - 1.;
  vec2 bend = mix(legs.xy, legs.zw, right), foot = mix(feet.xy, feet.zw, right);
  float arm = smoothstep(${f(p.armX - .09)}, ${f(p.armX + .1)}, abs(rest.x)) * smoothstep(${f(p.hip[0] * .55)}, ${f(p.hip[0] * .8)}, rest.y);
  ${p.tail && !front ? `arm *= smoothstep(-.34, -.2, rest.z) * mix(smoothstep(.55, .63, abs(rest.x)), 1., smoothstep(${f(p.elbow - .28)}, ${f(p.elbow - .08)}, rest.y)); // Below the elbow only the hands are that far out, not the thighs.` : ''}
  ${front ? `arm = smoothstep(${f(front - .42)}, ${f(front - .3)}, rest.z) * (1. - smoothstep(${f(front + .75)}, ${f(front + .9)}, rest.z)) * max(0., smoothstep(${f(p.armX - .1)}, ${f(p.armX + .05)}, abs(rest.x)) * smoothstep(${f(p.shoulder + .1)}, ${f(p.shoulder - .5)}, rest.y));` : ''}
  vec2 H = ${v2(p.hip)}, K = ${v2(p.knee)}, A = ${v2(p.ankle)};
  float leg = smoothstep(${f(p.hip[0] + .1)}, ${f(p.hip[0] - .22)}, rest.y) * (1. - arm) * (1. - smoothstep(${f(thigh[0])}, ${f(thigh[1])}, rest.z - A.x)) * (1. - smoothstep(${f(thigh[2])}, ${f(thigh[3])}, A.x - rest.z));
  ${front ? 'leg *= step(rest.z, -.05);' : ''}
  ${p.tail && !front ? `leg *= mix(smoothstep(.05, .15, abs(rest.x)) * (1. - smoothstep(.17, .3, abs(rest.z - H.x))), 1., smoothstep(${f(p.hip[0] - .2)}, ${f(p.hip[0] - .5)}, rest.y)); // The pelvis and the root of the tail stay whole.` : ''}
  ${marked ? 'arm = max(0., _limb); leg = max(0., -_limb);' : ''}
  float upper = clamp(rest.y / ${f(p.hip[0])} - 1., 0., 1.), tail = ${p.tail ? `max(0., -rest.z - .7)${p.thigh ? ` * smoothstep(${f(p.hip[0] * .72)}, ${f(p.hip[0] * .92)}, rest.y)` : ''}` : '0.'};
  ${p.crawl ? `
  p.y += abs(sin(state.x * 2. + rest.z * 9. + sideSign)) * state.y * .05 * smoothstep(.15, .4, abs(rest.x));
  p.z += sin(state.x * 2. + rest.z * 9. + sideSign * 1.5) * state.y * .09 * smoothstep(.15, .4, abs(rest.x));` : `
  vec2 q = rest.zy, hipped = H + gaitTurn(q - H, bend.x), knee = H + gaitTurn(K - H, bend.x), shinned = knee + gaitTurn(q - K, bend.y), ankle = knee + gaitTurn(A - K, bend.y);
  float below = smoothstep(${f(k + .13)}, ${f(k - .13)}, rest.y), sole = smoothstep(${f(p.ankle[0] + .09)}, ${f(p.ankle[0] - .06)}, rest.y);
  vec2 bent = mix(mix(hipped, shinned, below), ankle + gaitTurn(q - A, foot.x), sole);
  p.zy = mix(q, bent, leg); p.x += foot.y * leg * (1. - rest.y / ${f(p.hip[0])});
  n.zy = mix(n.zy, gaitTurn(n.zy, mix(mix(bend.x, bend.y, below), foot.x, sole)), leg);`}
  // Arms answer the opposite leg; elbows close at a run; a strike throws them forward.
  float opposite = mix(legs.z, legs.x, right), turn = ${front ? `mix(mix(legs.z, legs.w, .5), mix(legs.x, legs.y, .5), right) * ${f(front * 1.9)}` : `opposite * ${f(p.swing)} * (1. - rifle)`} + blow * ${f(p.reach)} * mix(1., .65 + .35 * sideSign * sign(hand), abs(hand));
  float fore = smoothstep(${f(p.elbow + .16)}, ${f(p.elbow - .12)}, rest.y) * state.y * ${f(front ? 0 : p.swing * .75)} * (1. - rifle);
  vec2 S = vec2(${f(front ? front : 0)}, ${f(p.shoulder)}), E = vec2(${f(front ? front : .04)}, ${f(p.elbow)});
  vec2 armed = rest.zy; armed = mix(armed, E + gaitTurn(armed - E, fore), step(.001, fore)); armed = S + gaitTurn(armed - S, turn);
  p.zy = mix(p.zy, armed, arm); n.zy = mix(n.zy, gaitTurn(n.zy, turn + fore), arm);
  // Chest: counter-turn, lean into the run, weight over the standing foot.
  float twist = -(wave * state.y * .13 + hand * blow * .75) * upper * ${front ? '0.' : '1.'}, ct = cos(twist), st = sin(twist); p.xz = vec2(p.x * ct + p.z * st, -p.x * st + p.z * ct);
  float over = smoothstep(${f(p.hip[0] * .9)}, ${f(p.hip[0] * 1.5)}, rest.y); p.x -= wave * state.y * .045 * (1. - leg);
  p.z += upper * (state.y * ${f(p.lean)} * 1.6 + blow * ${f(p.reach)} * .35);
  p.y += upper * sin(state.w * 1.7 + 1.) * .018;
  // Gun up, back bent or thrown, a dip on the hurt leg.
  p.y += smoothstep(.12, .5, rest.z) * smoothstep(${f(p.hip[0] * .75)}, ${f(p.hip[0])}, rest.y) * pose.y * rifle * .5;
  p.z += upper * pose.z * ${f(p.hip[0] * .42)}; p.y -= upper * upper * abs(pose.z) * ${f(p.hip[0] * .14)} + max(0., wave) * pose.w * state.y * upper * .16;
  // The tail balances the hips and never stops.
  p.x += (sin(state.w * 1.3 + rest.z * .9) * .1 + sin(state.x + rest.z * .8) * state.y * .13) * tail; p.y += sin(state.w * .9 + rest.z * .7) * tail * .05;
  p.y -= drop${front ? ` * max(leg, clamp((${f(front)} - rest.z) / ${f(front - p.hip[1] + .3)}, 0., 1.))` : ''}; // On four legs the haunches sink, the hands stay on the ground.
}`;
}

const ACTOR = { state: () => new THREE.Vector4(), pose: () => new THREE.Vector4(), legs: () => new THREE.Vector4(), feet: () => new THREE.Vector4() };
function patchActorMaterial(material, profile, uniforms, key, marked = false) {
  const before = Object.hasOwn(material, 'onBeforeCompile') ? material.onBeforeCompile : null, beforeKey = Object.hasOwn(material, 'customProgramCacheKey') ? material.customProgramCacheKey() : '';
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer); Object.assign(shader.uniforms, uniforms);
    const depth = material.isMeshDepthMaterial || material.isMeshBasicMaterial, // Neither carries a normal to turn.
      anchor = shader.vertexShader.includes('#include <skinning_vertex>') ? '#include <skinning_vertex>' : '#include <begin_vertex>';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform mat4 uGaitFrame; uniform vec4 uGaitState, uGaitPose, uGaitLegs, uGaitFeet; uniform vec3 uGaitDrop;\n${gaitChunk(profile, marked)}`)
      .replace(anchor, `${anchor}
        { mat4 gaitTo = uGaitFrame * modelMatrix; vec3 gaitAt = (gaitTo * vec4(transformed, 1.)).xyz, gaitWas = gaitAt, gaitN = vec3(0., 1., 0.);
          float gaitSize = max(1e-6, dot(gaitTo[0].xyz, gaitTo[0].xyz));
          ${depth ? '' : '#ifndef FLAT_SHADED\n          gaitN = normalize(mat3(gaitTo) * objectNormal);\n          #endif'}
          gaitPose(gaitAt, gaitN, uGaitState, uGaitPose, uGaitLegs, uGaitFeet, uGaitDrop.x, uGaitDrop.y, uGaitDrop.z);
          transformed += (transpose(mat3(gaitTo)) * (gaitAt - gaitWas)) / gaitSize;
          ${depth ? '' : '#ifndef FLAT_SHADED\n          vNormal = normalize(normalMatrix * (transpose(mat3(gaitTo)) * gaitN));\n          #endif'}
        }`);
  };
  material.customProgramCacheKey = () => `gait-v3-${key}${marked ? '-limbs' : ''}-${beforeKey}`; material.userData.gait = uniforms; material.needsUpdate = true;
}

/** Bodies with a skeleton of their own keep it. */
const imported = (node, root) => { for (; node && node !== root; node = node.parent) if (node.name === 'imported-creature' || node.userData.ownPose) return true; return false; };

/** Detailed bodies: every rigid part of the actor follows the same solved legs, boots, armour, claws and weapon included. */
export class ActorGait {
  constructor(actor, kind, { rifle = false, scale = 1, seed = 0, root = actor.mesh, inPlace = false } = {}) {
    this.inPlace = inPlace; // For a body whose materials are its own: cloak and outfit keep reaching what is drawn.
    this.actor = actor; this.kind = kind; this.profile = GAIT_PROFILES[kind]; this.root = root; this.scale = scale; this.rifle = rifle ? 1 : 0;
    this.state = createGaitState(seed); this.last = root.getWorldPosition(new THREE.Vector3()); this.at = new THREE.Vector3(); this.turn = new THREE.Quaternion(); this.size = new THREE.Vector3(scale, scale, scale); this.strike = 0; this.crouch = 0; this.hurt = 0; this.hand = 1; this.hp = actor.hp; this.struck = null; this.sinceScan = Infinity;
    this.uniforms = { uGaitFrame: { value: new THREE.Matrix4() }, uGaitDrop: { value: new THREE.Vector3(0, this.rifle, 0) } };
    for (const [name, make] of Object.entries(ACTOR)) this.uniforms[`uGait${name[0].toUpperCase()}${name.slice(1)}`] = { value: make() };
    this.owned = new Map(); this.depths = [];
  }
  /** Parts come and go (gear, dropped weapon, imported body): the scan is cheap and runs a few times a second. */
  scan() {
    this.sinceScan = 0; const own = (material, marked) => {
      if (!material || material.transparent && material.isSpriteMaterial || material.isShaderMaterial || material.userData.gait === this.uniforms) return material;
      let copy = this.owned.get(material);
      if (!copy) { copy = this.inPlace ? material : material.clone(); if (Object.hasOwn(material, 'onBeforeCompile')) copy.onBeforeCompile = material.onBeforeCompile; if (Object.hasOwn(material, 'customProgramCacheKey')) copy.customProgramCacheKey = material.customProgramCacheKey; patchActorMaterial(copy, this.profile, this.uniforms, this.kind, marked); this.owned.set(material, copy); }
      return copy;
    };
    this.root.traverse(mesh => {
      if (!mesh.isMesh || mesh.isInstancedMesh || mesh.material?.blending === THREE.AdditiveBlending || imported(mesh, this.root)) return;
      const marked = limbsMarked(mesh.geometry);
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(material => own(material, marked)) : own(mesh.material, marked);
      if (mesh.castShadow && !mesh.customDepthMaterial) mesh.customDepthMaterial = this.depths[Number(marked)] ??= (() => { const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); patchActorMaterial(depth, this.profile, this.uniforms, `${this.kind}-depth`, marked); return depth; })();
    });
  }
  update(delta, { grounded = true, strike = 0, crouch = 0, limp = 0, cadence = 0, still = false, blow = null } = {}) {
    if ((this.sinceScan += delta) > .5) this.scan();
    const { root, state, uniforms: u } = this; root.updateWorldMatrix(true, false); root.matrixWorld.decompose(this.at, this.turn, this.where ??= new THREE.Vector3());
    const e = root.matrixWorld.elements, yaw = Math.atan2(e[8], e[10]), dx = this.at.x - this.last.x, dz = this.at.z - this.last.z; this.last.copy(this.at);
    const ease = 1 - Math.exp(-delta * 9), { actor } = this;
    // Each new blow comes from the other arm; each wound throws the chest back.
    if (blow && blow !== this.struck && this.strike > -.1 && this.strike < .15) this.hand = -this.hand; this.struck = blow;
    if (actor.hp < this.hp - .01) this.hurt = Math.min(1, Math.max(this.hurt, .45 + 2 * (this.hp - actor.hp) / Math.max(1, actor.maxHp || this.hp))); this.hp = actor.hp; this.hurt *= Math.exp(-delta * 7); this.crouch += (crouch - this.crouch) * ease; this.strike += (strike - this.strike) * (1 - Math.exp(-delta * (strike > this.strike ? 22 : 8)));
    advanceGait(state, this.profile, grounded ? dx : 0, grounded ? dz : 0, yaw, delta, { crouch: this.crouch, limp, cadence, scale: this.scale });
    // The frame of the body: its place and heading, without its own scale, which the profile already counts.
    u.uGaitFrame.value.compose(this.at, this.turn, this.size).invert();
    u.uGaitState.value.set(state.phase, state.stride, this.strike, state.time); u.uGaitPose.value.set(this.crouch, 0, -.6 * this.hurt, limp);
    if (still) { state.legs.fill(0); state.feet.fill(0); state.drop = state.stride = 0; u.uGaitState.value.set(0, 0, 0, 0); u.uGaitPose.value.set(0, 0, 0, 0); } // Fallen, carried or cut down: another system owns the pose.
    u.uGaitLegs.value.fromArray(state.legs); u.uGaitFeet.value.fromArray(state.feet); u.uGaitDrop.value.x = state.drop; u.uGaitDrop.value.z = still ? 0 : this.hand;
  }
  dispose() { for (const copy of this.owned.values()) copy.dispose(); for (const depth of this.depths) depth?.dispose(); this.owned.clear(); }
}
