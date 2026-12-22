// CPU-only, repeatable: real operation, real built environment, no browser, no GPU and no FPS claim.
// node scripts/benchmark-musou-crowd.mjs [operationId] [seconds] [passive]
import * as THREE from 'three';
import { performance } from 'node:perf_hooks';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { BattleSimulation } from '../js/battlefield/BattleSimulation.js';
import { SkirmishCrowd } from '../js/battlefield/SkirmishCrowd.js';
import { BattleCrowdProjection } from '../js/graphics/BattleCrowdProjection.js';
import { CombatDirector } from '../js/engine/CombatDirector.js';
import { CombatEvents } from '../js/engine/CombatEvents.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { getBattlefieldMapVariant } from '../js/data/BattlefieldMapVariants.js';
import { PLAYABLE_OPERATIONS } from '../js/data/BattleCatalog.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';

const passive = process.argv[4] === 'passive', operationId = process.argv[2] ?? 'AFF-14', seconds = Number(process.argv[3] ?? 40), STEP = 1 / 60, WARMUP = 5;
const variant = getBattlefieldMapVariant(PLAYABLE_OPERATIONS.find(row => row.id === operationId).mapId), level = LEVELS_DATA.find(row => row.id === variant.baseLevelId);
const scene = new THREE.Scene(), environment = new EnvironmentManager(scene);
environment.buildLevelEnvironment({ ...level, mapId: variant.id, mapSeed: 0, battlefield: true, strategicMode: true });
const operation = createOperationScene({ operationId, layout: environment.battlefieldLayout });
const simulation = new BattleSimulation(operation.config), director = new CombatDirector({ graceSeconds: 3 }), events = new CombatEvents({ runId: 'benchmark' });
const skirmish = new SkirmishCrowd(scene, environment, simulation, { combatDirector: director, combatEvents: events });
let bakeMs = performance.now();
const crowd = new BattleCrowdProjection(scene, environment, simulation, { skirmish, quality: 'high' });
bakeMs = performance.now() - bakeMs;
const front = [...simulation.fronts.values()][0], hurt = { count: 0, total: 0 };
const player = { position: new THREE.Vector3(front.position[0], environment.getElevationAt(...front.position) ?? 0, front.position[1]), hp: 1000, isCloaked: false,
  takeDamage(amount) { hurt.count++; hurt.total += amount; } };
const samples = { simulation: [], skirmish: [], crowd: [] };
const timed = (name, run, keep) => { const start = performance.now(); const result = run(); if (keep) samples[name].push(performance.now() - start); return result; };
let peak = 0, closest = Infinity, struck = 0, swings = 0, nextSwing = WARMUP, maxHits = 0;
for (let time = 0; time < seconds; time += STEP) {
  const keep = time > WARMUP; environment._frameStamp = (environment._frameStamp ?? 0) + 1;
  director.update(STEP, [player]);
  timed('simulation', () => simulation.update(STEP, { players: [{ id: 'player1', position: [player.position.x, player.position.z], hp: 1000 }] }), keep);
  timed('skirmish', () => skirmish.update(STEP, [player]), keep);
  timed('crowd', () => crowd.update(STEP, [player]), keep);
  const stats = crowd.getStats(); peak = Math.max(peak, stats.visible);
  for (const fighter of skirmish.targets()) if (fighter.target === player) closest = Math.min(closest, fighter.mesh.position.distanceTo(player.position));
  if (!passive && time >= nextSwing) { nextSwing += .8; swings++; const hits = skirmish.hit({ origin: player.position, radius: 5, damage: 90, type: 'wristblades', knockback: 3 }); struck += hits.length; maxHits = Math.max(maxHits, hits.length); }
}
simulation.assertConservation();
const describe = rows => { const sorted = [...rows].sort((a, b) => a - b), at = q => +sorted[Math.floor((sorted.length - 1) * q)].toFixed(3); return { mean: +(rows.reduce((a, b) => a + b, 0) / rows.length).toFixed(3), p95: at(.95), max: at(1) }; };
console.log(JSON.stringify({ operationId, seconds, node: process.version, allocated: simulation.units.size, bakeMs: Math.round(bakeMs), cpuMsPerFrame: Object.fromEntries(Object.entries(samples).map(([name, rows]) => [name, describe(rows)])),
  peakVisible: peak, end: crowd.getStats(), skirmish: skirmish.getStats(), closestChaser: +closest.toFixed(2), swings, struck, maxHitsInOneSwing: maxHits,
  deaths: simulation.deaths.size, hunterWounds: hurt, gpuTimeAvailable: false }, null, 1));
crowd.dispose(); skirmish.dispose(); simulation.dispose();
