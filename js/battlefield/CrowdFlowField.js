/* One route map per hunter, shared by the whole crowd.
 *
 * A breadth-first flood starts at the hunter and covers the ground a crowd can walk.
 * Every pursuer then reads the next step from it: the cost depends on the ground
 * covered, never on how many soldiers use it. Ground checks are cached and paid a few
 * at a time, and the previous map stays in service while the next one is built.
 */
export const FLOW_POLICY = Object.freeze({ cell: 1.5, reach: 34, probesPerUpdate: 220, rebuildDistance: 3, rebuildSeconds: 1.2, groundSeconds: 12 });
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class CrowdFlowField {
  /** @param stand (x, z, fromY) => standing height, or null where a body cannot stand or step. */
  constructor(stand) { this.stand = stand; this.ground = new Map(); this.map = null; this.next = null; this.time = 0; }

  _key(cx, cz) { return (cx + 32768) * 65536 + cz + 32768; }

  /** Height reached from a neighbour; remembered for a while, because doors and bridges change. */
  _height(cx, cz, fromY) {
    const key = this._key(cx, cz) * 8 + (Math.round(fromY / 1.3) & 7), known = this.ground.get(key);
    if (known && known.until > this.time) return known.y;
    this.probes++;
    const y = this.stand((cx + .5) * FLOW_POLICY.cell, (cz + .5) * FLOW_POLICY.cell, fromY);
    this.ground.set(key, { y, until: this.time + FLOW_POLICY.groundSeconds });
    return y;
  }

  update(delta, goal) {
    this.time += delta;
    if (!this.next && (!this.map || this.time - this.map.at > FLOW_POLICY.rebuildSeconds &&
        (Math.hypot(goal.x - this.map.x, goal.z - this.map.z) > FLOW_POLICY.rebuildDistance || this.time - this.map.at > FLOW_POLICY.groundSeconds))) {
      if (this.ground.size > 40000) this.ground.clear();
      const cx = Math.floor(goal.x / FLOW_POLICY.cell), cz = Math.floor(goal.z / FLOW_POLICY.cell);
      this.next = { x: goal.x, z: goal.z, cx, cz, at: this.time, cells: new Map([[this._key(cx, cz), { cost: 0, y: goal.y }]]), queue: [[cx, cz, goal.y, 0]], head: 0 };
    }
    const build = this.next; if (!build) return;
    this.probes = 0;
    while (build.head < build.queue.length && this.probes < FLOW_POLICY.probesPerUpdate) {
      const [cx, cz, y, cost] = build.queue[build.head++];
      for (const [dx, dz] of SIDES) {
        const nx = cx + dx, nz = cz + dz, key = this._key(nx, nz);
        if (build.cells.has(key) || Math.max(Math.abs(nx - build.cx), Math.abs(nz - build.cz)) > FLOW_POLICY.reach) continue;
        const height = this._height(nx, nz, y);
        if (height === null) continue;
        build.cells.set(key, { cost: cost + 1, y: height }); build.queue.push([nx, nz, height, cost + 1]);
      }
    }
    if (build.head >= build.queue.length) { build.queue = null; build.at = this.time; this.map = build; this.next = null; }
  }

  /** Next point towards the hunter, or null when the straight line is as good, or no route is known. */
  step(position) {
    if (!this.map) return null;
    const { cell } = FLOW_POLICY, cx = Math.floor(position.x / cell), cz = Math.floor(position.z / cell), cells = this.map.cells;
    let here = cells.get(this._key(cx, cz));
    // Pressed against a wall, a body may stand in a cell whose centre is blocked: read the nearest open one.
    let best = null, cost = here?.cost ?? Infinity;
    const straight = (Math.abs(this.map.x - position.x) + Math.abs(this.map.z - position.z)) / cell;
    if (here && here.cost <= straight + 3) return null;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      if (!dx && !dz) continue;
      const next = cells.get(this._key(cx + dx, cz + dz));
      if (!next || next.cost >= cost || Math.abs(next.y - position.y) > 2) continue;
      if (here && dx && dz && (!cells.has(this._key(cx + dx, cz)) || !cells.has(this._key(cx, cz + dz)))) continue;
      cost = next.cost; best = [cx + dx, cz + dz];
    }
    return best ? { x: (best[0] + .5) * cell, z: (best[1] + .5) * cell } : null;
  }
}
