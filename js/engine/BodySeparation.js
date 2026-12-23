/* Bodies take up room: one solver for hunters, detailed actors, light fighters and far silhouettes.
 *
 * Positions are relaxed pair by pair, heavier bodies yielding less, and a correction is never faster than a
 * brisk step, so nobody is teleported. It only ever moves bodies apart: no damage, target or identity here.
 * Hunters are never pushed; what stands on them gives way. */
export const BODY_SEPARATION = Object.freeze({ iterations: 3, maxSpeed: 11, storey: 2.2, cell: 4 });
/** Room taken by the trunk and shoulders in game units. Tails, rifles and spread limbs may cross. */
const ROOM = { facehugger: .5, runner: 1.05, praetorian: 1.35, crusher: 1.5, queen: 2.6, exosuit: 1.05 };
const PEOPLE = { human: .78, synthetic: .78, yautja: .98, xenomorph: .92, xeno: .92 };
/** How much a body yields: 0 never moves. */
const YIELD = { praetorian: .35, crusher: .3, exosuit: .5, queen: .04 };
export const bodyRoom = (type, species) => ROOM[type] ?? PEOPLE[species] ?? .9;
export const bodyYield = type => YIELD[type] ?? 1;

const SPLAY = 2.399963; // Golden angle: two bodies at the very same point leave in different, repeatable directions.

/** @param bodies [{x, z, y, room, give}] moved in place. @returns number of pairs that were too close on entry. */
export function relaxBodies(bodies, { iterations = BODY_SEPARATION.iterations } = {}) {
  const { cell, storey } = BODY_SEPARATION, grid = new Map(), count = bodies.length; let widest = 0, crossed = 0;
  for (let i = 0; i < count; i++) {
    const body = bodies[i], id = Math.floor(body.x / cell) * 73856093 ^ Math.floor(body.z / cell) * 19349663;
    widest = Math.max(widest, body.room); const list = grid.get(id); if (list) list.push(i); else grid.set(id, [i]);
  }
  const pairs = [], ring = Math.max(1, Math.ceil(widest * 2 / cell));
  for (let i = 0; i < count; i++) {
    const a = bodies[i], cx = Math.floor(a.x / cell), cz = Math.floor(a.z / cell);
    for (let u = -ring; u <= ring; u++) for (let v = -ring; v <= ring; v++) for (const j of grid.get((cx + u) * 73856093 ^ (cz + v) * 19349663) ?? []) {
      const b = bodies[j], room = a.room + b.room;
      if (j <= i || !(a.give + b.give) || Math.abs(a.y - b.y) > storey) continue;
      const dx = a.x - b.x, dz = a.z - b.z, gap2 = dx * dx + dz * dz;
      if (gap2 >= (room + .5) ** 2) continue;
      if (gap2 < room * room) crossed++;
      pairs.push(i, j);
    }
  }
  for (let turn = 0; crossed && turn < iterations; turn++) for (let k = 0; k < pairs.length; k += 2) {
    const a = bodies[pairs[k]], b = bodies[pairs[k + 1]], room = a.room + b.room; let dx = a.x - b.x, dz = a.z - b.z, gap = Math.hypot(dx, dz);
    if (gap >= room) continue;
    if (gap < .01) { dx = Math.sin(pairs[k + 1] * SPLAY); dz = Math.cos(pairs[k + 1] * SPLAY); dx *= .01; dz *= .01; gap = .01; }
    const push = (room - gap) / gap / (a.give + b.give);
    a.x += dx * push * a.give; a.z += dz * push * a.give; b.x -= dx * push * b.give; b.z -= dz * push * b.give;
  }
  return crossed;
}

/** Off the ground, in someone's hands or on someone's face: these bodies are ruled by their own motion. */
const free = actor => actor.isLatched || actor.isLeaping || actor.isAirborne || actor.isBurrowed || actor.isFlying || actor.isBisected || actor.carrierFlight || actor._terrainFall || actor.incapacitated || actor.isDowned ||
  actor.wallClimbPhase && actor.wallClimbPhase !== 'grounded' || actor.carriedBy || actor.lift > 0;

/**
 * One step for everything standing on the battlefield. Walls stay the last word: detailed actors go through the
 * environment's resolver right after, light fighters are only moved to a place where one can stand.
 * @param stand (x, z, y, body) => {x, y, z} | null for light fighters
 */
export function separateBodies(delta, { actors = [], fighters = [], players = [], stand = null } = {}) {
  if (!(delta > 0)) return 0;
  const bodies = [];
  for (const player of players) if (player?.hp > 0 && player.position) bodies.push({ x: player.position.x, z: player.position.z, y: player.position.y, room: .62, give: 0 });
  const add = (body, position, light) => {
    const type = body.battleActorType ?? body.actorType ?? body.type;
    bodies.push({ x: position.x, z: position.z, y: position.y, room: body.isBoss ? Math.max(1.2, Math.min(3, body.radius ?? 2)) : bodyRoom(type, body.species), give: body.isBoss ? .04 : bodyYield(type), body, position, light });
  };
  for (const actor of actors) if (actor?.mesh && actor.hp > 0 && !free(actor)) add(actor, actor.mesh.position, false);
  for (const fighter of fighters) if (fighter.hp > 0 && !free(fighter)) add(fighter, fighter.mesh.position, true);
  const crossed = relaxBodies(bodies), step = BODY_SEPARATION.maxSpeed * delta;
  if (crossed) for (const { x, z, position, light, give, body } of bodies) {
    if (!position) continue;
    const limit = step * give;
    let dx = x - position.x, dz = z - position.z; const length = Math.hypot(dx, dz);
    if (length < .012) continue; // Resting contact: not worth a step.
    if (length > limit) { dx *= limit / length; dz *= limit / length; }
    if (!light) { position.x += dx; position.z += dz; }
    else { const place = stand ? stand(position.x + dx, position.z + dz, position.y, body) : { x: position.x + dx, y: position.y, z: position.z + dz }; if (place) position.copy ? position.copy(place) : Object.assign(position, place); }
  }
  return crossed;
}
