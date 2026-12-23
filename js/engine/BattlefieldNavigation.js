/* Navigation follows the rooms and actual corridor polylines. The local grid
 * handles clustered convex cover; it is rebuilt after a gate change or when a
 * moving obstacle invalidates the next step. Render visibility is irrelevant. */
import * as THREE from 'three';

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function trenchAt(point, trench, margin = 0) {
  return point.x >= trench.minX - margin && point.x <= trench.maxX + margin && point.z >= trench.minZ - margin && point.z <= trench.maxZ + margin &&
    !(trench.bridges ?? []).some(bridge => point.x >= bridge.minX + margin && point.x <= bridge.maxX - margin && point.z >= bridge.minZ - margin && point.z <= bridge.maxZ + margin);
}
function segmentRectangle(from, to, minX, maxX, minZ, maxZ) {
  let low = 0, high = 1;
  for (const [origin, delta, min, max] of [[from.x, to.x - from.x, minX, maxX], [from.z, to.z - from.z, minZ, maxZ]]) {
    if (Math.abs(delta) < 1e-9) { if (origin < min || origin > max) return false; }
    else { const a = (min - origin) / delta, b = (max - origin) / delta; low = Math.max(low, Math.min(a, b)); high = Math.min(high, Math.max(a, b)); }
  }
  return low < high - 1e-7 && high > 1e-7 && low < 1 - 1e-7;
}
function active(c, point) { return c.blocksNavigation !== false && c.enabled !== false && c.solid !== false && (!c.isCollisionActive || c.isCollisionActive()) && (!point || !c.isNavigationActive || c.isNavigationActive(point)); }
function intersects(point, collider, radius) {
  const dx = point.x - collider.x, dz = point.z - collider.z, box = collider.halfWidth != null;
  // Most outlines nearby are still out of reach: say so before asking anything else of them.
  if (!collider.navigationTest) { const reach = radius + (box ? collider.halfWidth + collider.halfDepth : collider.radius); if (dx > reach || dx < -reach || dz > reach || dz < -reach) return false; }
  if (point.y > (collider.baseY ?? 0) + collider.height + .2 || point.y + 1.4 < (collider.baseY ?? 0) || !active(collider, point)) return false;
  if (collider.navigationTest) return collider.navigationTest(point, radius);
  if (!box) return Math.hypot(dx, dz) < collider.radius + radius;
  const cos = Math.cos(collider.rotation ?? 0), sin = Math.sin(collider.rotation ?? 0);
  const x = Math.abs(dx * cos - dz * sin) - collider.halfWidth, z = Math.abs(dx * sin + dz * cos) - collider.halfDepth;
  return Math.hypot(Math.max(0, x), Math.max(0, z)) < radius;
}
export function clearSegment(environment, from, to, radius) {
  for (const trench of environment.acidTrenches ?? []) {
    if (from.y > .65 || trenchAt(from, trench)) continue;
    if (trench.maxX + radius < Math.min(from.x, to.x) || trench.minX - radius > Math.max(from.x, to.x) || trench.maxZ + radius < Math.min(from.z, to.z) || trench.minZ - radius > Math.max(from.z, to.z)) continue;
    let cursor = trench.minX - radius;
    for (const bridge of [...trench.bridges].sort((a, b) => a.minX - b.minX)) {
      if (segmentRectangle(from, to, cursor, bridge.minX + radius, trench.minZ - radius, trench.maxZ + radius)) return false;
      cursor = Math.max(cursor, bridge.maxX - radius);
    }
    if (segmentRectangle(from, to, cursor, trench.maxX + radius, trench.minZ - radius, trench.maxZ + radius)) return false;
  }
  // The outlines along this segment only, in the order of the full list.
  for (const c of environment._segmentColliders?.(from, to, { radius: radius + .5 }) ?? environment.colliders) {
    if (!active(c, from) || from.y > (c.baseY ?? 0) + c.height + .2 || from.y + 1.4 < (c.baseY ?? 0)) continue;
    const extent = (c.radius ?? Math.hypot(c.halfWidth, c.halfDepth)) + radius;
    if (c.x + extent < Math.min(from.x, to.x) || c.x - extent > Math.max(from.x, to.x) || c.z + extent < Math.min(from.z, to.z) || c.z - extent > Math.max(from.z, to.z)) continue;
    if (c.navigationTest) {
      const length=distance(from,to),steps=Math.max(1,Math.ceil(length/.5));
      // A raised ramp's navigation margin can touch the currently resolved
      // capsule by a few centimetres. Allow an IMMEDIATE exit from that
      // margin, but never an entrance, a crossing or movement within cover.
      const at=t=>new THREE.Vector3(THREE.MathUtils.lerp(from.x,to.x,t),
        from.y,THREE.MathUtils.lerp(from.z,to.z,t));
      const onEdge=c.navigationTest(from,radius);
      if(onEdge && length>.11 && c.navigationTest(at(.1/length),radius))return false;
      for(let i=onEdge?1:0;i<=steps;i++)if(c.navigationTest(at(i/steps),radius))return false;
      continue;
    }
    if (c.halfWidth == null) {
      const dx = to.x - from.x, dz = to.z - from.z, lengthSq = dx * dx + dz * dz;
      const t = lengthSq ? THREE.MathUtils.clamp(((c.x - from.x) * dx + (c.z - from.z) * dz) / lengthSq, 0, 1) : 0;
      if (Math.hypot(from.x + t * dx - c.x, from.z + t * dz - c.z) < extent) return false;
      continue;
    }
    const cos = Math.cos(c.rotation ?? 0), sin = Math.sin(c.rotation ?? 0);
    const x = (from.x - c.x) * cos - (from.z - c.z) * sin, z = (from.x - c.x) * sin + (from.z - c.z) * cos;
    const dx = (to.x - from.x) * cos - (to.z - from.z) * sin, dz = (to.x - from.x) * sin + (to.z - from.z) * cos;
    let low = 0, high = 1;
    for (const [origin, delta, half] of [[x, dx, c.halfWidth + radius], [z, dz, c.halfDepth + radius]]) {
      if (Math.abs(delta) < 1e-9) { if (Math.abs(origin) >= half) { low = 2; break; } }
      else { const a = (-half - origin) / delta, b = (half - origin) / delta; low = Math.max(low, Math.min(a, b)); high = Math.min(high, Math.max(a, b)); }
    }
    if (low < high - 1e-7 && high > 1e-7 && low < 1 - 1e-7) return false;
  }
  return true;
}

function floorSegment(environment, from, to, radius) {
  const rectangles = environment.accessibleBattlefieldRects();
  if (!rectangles) return true;
  const steps = Math.max(1, Math.ceil(distance(from, to) / 3));
  for (let i = 0; i <= steps; i++) {
    const x = THREE.MathUtils.lerp(from.x, to.x, i / steps), z = THREE.MathUtils.lerp(from.z, to.z, i / steps);
    if (!rectangles.some(b => x >= b.minX + radius && x <= b.maxX - radius && z >= b.minZ + radius && z <= b.maxZ - radius)) return false;
  }
  return true;
}

function shortest(nodes, edges, start, end) {
  const cost = new Map([[start, 0]]), parent = new Map(), queue = new Set(nodes.keys());
  while (queue.size) {
    let current = null, best = Infinity;
    for (const id of queue) if ((cost.get(id) ?? Infinity) < best) { current = id; best = cost.get(id); }
    if (current === null || current === end) break;
    queue.delete(current);
    for (const next of edges.get(current) ?? []) {
      const candidate = best + distance(nodes.get(current), nodes.get(next));
      if (candidate < (cost.get(next) ?? Infinity)) { cost.set(next, candidate); parent.set(next, current); }
    }
  }
  if (!cost.has(end)) return [];
  const path = [end]; while (path[0] !== start) path.unshift(parent.get(path[0]));
  return path.map(id => nodes.get(id).clone());
}

export class BattlefieldNavigation {
  constructor(environment) {
    this.environment = environment; this.actorPaths = new WeakMap();
    this.gridCache = new Map(); this.colliderStamp = null;
    this.strategicPaths = new WeakMap(); this.strategicEpoch = this.actorPaths;
  }

  plannedStrategicPath(from, target) {
    // Route invalidation already replaces actorPaths for gates, bridges and
    // moving terrain. Share that epoch instead of inventing another lifetime.
    if (this.strategicEpoch !== this.actorPaths) { this.strategicEpoch = this.actorPaths; this.strategicPaths = new WeakMap(); }
    const corridor = this.environment.battlefieldLayout?.corridors.find(item => from.x >= item.bounds.minX && from.x <= item.bounds.maxX && from.z >= item.bounds.minZ && from.z <= item.bounds.maxZ);
    const room = this.environment.getSectorAt(from)?.id ?? corridor?.id ?? `outside:${Math.round(from.x / 8)},${Math.round(from.z / 8)}`;
    const signature = `${room}/${Math.round(target.x / 2)}/${Math.round(target.z / 2)}/${Math.round(from.y)}/${this.environment.openGates.size}`;
    let cached = this.strategicPaths.get(from);
    if (!cached || cached.signature !== signature) {
      cached = { signature, points: this.strategicPath(from, target) }; this.strategicPaths.set(from, cached);
    }
    // The consumer may skip a room center. Do not mutate the stored route.
    return cached.points.slice();
  }

  nearTrafficCorridor(position) {
    return this.environment.battlefieldLayout?.corridors.some(corridor => {
      const b = corridor.bounds;
      return position.x >= b.minX - 6 && position.x <= b.maxX + 6 && position.z >= b.minZ - 6 && position.z <= b.maxZ + 6;
    }) ?? false;
  }

  trafficWaypoint(from, goal, radius) {
    if (this.usingVerticalAccess || distance(from, goal) < 6) return null;
    for (const corridor of this.environment.battlefieldLayout?.corridors ?? []) {
      const b = corridor.bounds, along = corridor.axis, across = along === 'x' ? 'z' : 'x';
      const min = along === 'x' ? b.minX : b.minZ, max = along === 'x' ? b.maxX : b.maxZ;
      const middle = corridor.center[across === 'x' ? 0 : 1], halfWidth = ((across === 'x' ? b.maxX - b.minX : b.maxZ - b.minZ)) / 2;
      if (from[along] < min - 6 || from[along] > max + 6 || Math.abs(from[across] - middle) > halfWidth + 3) continue;
      const sign = Math.sign(goal[along] - from[along]);
      if (!sign || Math.abs(goal[along] - from[along]) < Math.abs(goal[across] - from[across])) continue;
      if (halfWidth < radius * 3 + 1) continue; // A very large actor keeps the physical path, without an invented narrow lane.
      const gate = this.environment.battlefieldLayout.gates.find(item => item.corridorId === corridor.id);
      if (gate && !this.environment.isGateOpen(gate.id)) continue;
      const side = sign * (along === 'z' ? 1 : -1);
      // Preserve parallel same-direction columns if already on their correct
      // side. Opposite traffic never receives the same centerline target.
      const offset = THREE.MathUtils.clamp((from[across] - middle) * side, Math.max(radius * 1.8, 2.2), Math.min(halfWidth - radius - .5, 4.5));
      const point = from.clone();
      point[along] = sign > 0 ? Math.min(goal[along], max + 4, from[along] + 10) : Math.max(goal[along], min - 4, from[along] - 10);
      point[across] = middle + side * offset;
      if (sign * (point[along] - from[along]) < .1) continue;
      if (floorSegment(this.environment, from, point, radius) && clearSegment(this.environment, from, point, radius)) return point;
    }
    return null;
  }


  /** The physical scenery can change without any route/order event: an APC
   * may be destroyed and a temporary wall or ramp collider removed.
   * Never keep an A* grid built against the previous collider set.
   * Count and active flags are O(n) only when pathfinding is requested. */
  _refreshObstacleCache() {
    const colliders = this.environment.colliders ?? [];
    let live = 0, moving = '';
    for (const c of colliders) {
      if (active(c)) live++;
      if (c.isCollisionActive || c.isNavigationActive) {
        // Moving armored hulls can rotate without changing X/Z. Track their
        // orientation and half-extents as well as position so a cached path
        // never treats the *old* M577 footprint as the current obstacle.
        moving += `/${Math.round((c.x ?? 0) * 10)},${Math.round((c.z ?? 0) * 10)},${Math.round((c.rotation ?? 0) * 20)},${Math.round((c.halfWidth ?? c.radius ?? 0) * 10)},${Math.round((c.halfDepth ?? c.radius ?? 0) * 10)},${active(c) ? 1 : 0}`;
      }
    }
    const stamp = `${colliders.length}:${live}${moving}`;
    if (stamp !== this.colliderStamp) {
      this.colliderStamp = stamp;
      this.gridCache.clear();
      this.actorPaths = new WeakMap();
    }
  }

  strategicPath(from, target) {
    const environment = this.environment, layout = environment.battlefieldLayout;
    if (!layout) return [target.clone()];
    const nodes = new Map(), edges = new Map(), segments = [];
    const add = p => { const id = `${p[0]},${p[1]}`; if (!nodes.has(id)) { nodes.set(id, new THREE.Vector3(p[0], from.y, p[1])); edges.set(id, new Set()); } return id; };
    const connect = (a, b) => { edges.get(a).add(b); edges.get(b).add(a); };
    for (const sector of layout.sectors) add(sector.center);
    const line = points => { for (let i = 1; i < points.length; i++) { const a = add(points[i - 1]), b = add(points[i]); connect(a, b); segments.push([a, b]); } };
    for (const corridor of layout.corridors.filter(c => !c.tactical)) {
      const gate = layout.gates.find(g => g.corridorId === corridor.id);
      if (gate && !environment.isGateOpen(gate.id)) continue;
      line([layout.sectors.find(s => s.id === corridor.from).center, layout.sectors.find(s => s.id === corridor.to).center]);
    }
    for (const route of layout.strategicRoutes.filter(r => r.id.endsWith('-flank') || r.id.endsWith('-outer'))) {
      if (!layout.strategicMode || route.open === false || route.physicalGateIds.some(id => !environment.isGateOpen(id))) continue;
      line(route.waypoints);
    }
    // A route line can pass through room centers and other route corners.
    // Split it there so a walker in such a room can join it at that node.
    for (let index = segments.length - 1; index >= 0; index--) {
      const [a, b] = segments[index], p = nodes.get(a), q = nodes.get(b), delta = q.clone().sub(p), length = delta.length();
      const inner = [...nodes.keys()].filter(id => id !== a && id !== b).map(id => {
        const t = nodes.get(id).clone().sub(p).dot(delta) / (length * length);
        return { id, t, off: distance(nodes.get(id), p.clone().addScaledVector(delta, t)) };
      }).filter(item => item.t > 1e-6 && item.t < 1 - 1e-6 && item.off < .5).sort((x, y) => x.t - y.t);
      if (!inner.length) continue;
      const chain = [a, ...inner.map(item => item.id), b];
      edges.get(a).delete(b); edges.get(b).delete(a);
      segments.splice(index, 1, ...chain.slice(1).map((id, i) => [chain[i], id]));
      for (let i = 1; i < chain.length; i++) connect(chain[i - 1], chain[i]);
    }
    const attach = (point, id) => {
      nodes.set(id, point.clone()); edges.set(id, new Set());
      const room = environment.getSectorAt(point);
      if (room) { connect(id, add(room.center)); return; }
      // A flank can overlap a corridor line. Join every segment the point
      // lies on, not only the first nearest one, or the route doubles back.
      const near = [];
      for (const [a, b] of segments) {
        const p = nodes.get(a), q = nodes.get(b), delta = q.clone().sub(p);
        const t = THREE.MathUtils.clamp(point.clone().sub(p).dot(delta) / delta.lengthSq(), 0, 1);
        const projection = p.clone().addScaledVector(delta, t);
        near.push({ a, b, projection, d: distance(point, projection) });
      }
      const best = Math.min(Infinity, ...near.map(item => item.d));
      if (best <= layout.corridorWidth) for (const item of near.filter(item => item.d <= best + .5)) {
        const projection = add([item.projection.x, item.projection.z]); connect(id, projection); connect(projection, item.a); connect(projection, item.b);
      }
    };
    attach(from, '@start'); attach(target, '@goal');
    return shortest(nodes, edges, '@start', '@goal').slice(1);
  }

  localPath(from, target, radius) {
    this._refreshObstacleCache();
    const environment = this.environment, sector = environment.getSectorAt(from);
    if (sector && environment.getSectorAt(target)?.id !== sector.id) return [];
    // Non-battlefield arenas also contain real meshes and hulls but do not
    // expose a 6-sector battlefieldLayout. A direct target fallback there
    // silently disables A* exactly when an enemy must skirt a prop.
    const half = environment.halfSize;
    if (!sector && (environment.battlefieldLayout || !Number.isFinite(half) || half <= 0)) return [];
    const span = Math.max(Math.abs(target.x-from.x), Math.abs(target.z-from.z));
    const padding = Math.min(45, Math.max(28, span * .4));
    const bounds = sector?.bounds ?? (half <= 100
      ? { minX:-half, maxX:half, minZ:-half, maxZ:half }
      : { minX:Math.max(-half, Math.floor((Math.min(from.x,target.x)-padding)/6)*6),
          maxX:Math.min(half, Math.ceil((Math.max(from.x,target.x)+padding)/6)*6),
          minZ:Math.max(-half, Math.floor((Math.min(from.z,target.z)-padding)/6)*6),
          maxZ:Math.min(half, Math.ceil((Math.max(from.z,target.z)+padding)/6)*6) });
    const room = sector ?? { id:`arena:${bounds.minX}:${bounds.maxX}:${bounds.minZ}:${bounds.maxZ}`, bounds };
    const step = sector ? 3 : 2, b = room.bounds, width = Math.floor((b.maxX - b.minX - 2) / step) + 1;
    const depth = Math.floor((b.maxZ - b.minZ - 2) / step) + 1;
    const key = `${room.id}/${Math.ceil(radius * 10)}/${from.y.toFixed(3)}/${environment.openGates.size}/${this.usingVerticalAccess ? 1 : 0}`;
    let grid = this.gridCache.get(key);
    if (!grid) {
      const clear = new Uint8Array(width * depth), candidates = environment.colliders.filter(c => {
        const extent = c.radius ?? Math.hypot(c.halfWidth, c.halfDepth);
        return active(c) && c.x + extent >= b.minX && c.x - extent <= b.maxX && c.z + extent >= b.minZ && c.z - extent <= b.maxZ;
      });
      for (let z = 0; z < depth; z++) for (let x = 0; x < width; x++) {
        const point = new THREE.Vector3(b.minX + 1 + x * step, from.y, b.minZ + 1 + z * step);
        const unsafeFloor = from.y <= .65 && (environment.acidTrenches ?? []).some(trench => trenchAt(point, trench, radius + .12));
        // The collision grid must also obey the actually constructed floor
        // union. Otherwise A* may walk through empty space between two rooms.
        const absentFloor = !floorSegment(environment, point, point, radius + .12);
        clear[z * width + x] = absentFloor || unsafeFloor ||
          candidates.some(c => intersects(point, c, radius + .12)) ? 0 : 1;
      }
      grid = { clear }; this.gridCache.set(key, grid);
      if (this.gridCache.size > 32) this.gridCache.delete(this.gridCache.keys().next().value);
    }
    const pointAt = id => new THREE.Vector3(b.minX + 1 + id % width * step, from.y, b.minZ + 1 + Math.floor(id / width) * step);
    const nearest = point => {
      let best = Infinity, result = -1;
      for (let id = 0; id < grid.clear.length; id++) if (grid.clear[id]) {
        const p = pointAt(id), d = distance(point, p);
        if (d < best && floorSegment(environment, point, p, radius) && clearSegment(environment, point, p, radius)) { best = d; result = id; }
      }
      return result;
    };
    const blockedGoal = !clearSegment(environment, target, target, radius) ||
      !floorSegment(environment, target, target, radius);
    // An APC's centre or a hostile inside a pillar is not navigable. Select
    // a real contact cell on its outside, never a point through the hull.
    const start = nearest(from);
    let end = blockedGoal ? -1 : nearest(target);
    if (blockedGoal) {
      let best = Infinity, bestApproach = Infinity;
      for (let id = 0; id < grid.clear.length; id++) if (grid.clear[id]) {
        const p = pointAt(id), d = distance(target,p), approach = distance(from,p);
        // Both sides of a vehicle have equally close hull cells. The old
        // raster-order tie picked the OPPOSITE side, sending a nearby Joe
        // around the entire APC instead of to its reachable near flank.
        if (d < best - 1e-7 || Math.abs(d-best) <= 1e-7 && approach < bestApproach) {
          best = d; bestApproach = approach; end = id;
        }
      }
    }
    if (start < 0 || end < 0) return [];
    const costs = new Map([[start, 0]]), parent = new Map(), open = new Set([start]);
    while (open.size) {
      let current = -1, best = Infinity;
      for (const id of open) { const f = costs.get(id) + distance(pointAt(id), pointAt(end)); if (f < best) { best = f; current = id; } }
      if (current === end) break;
      open.delete(current);
      const x = current % width, z = Math.floor(current / width);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, nz = z + dz, next = nz * width + nx;
        if (nx < 0 || nz < 0 || nx >= width || nz >= depth || !grid.clear[next]) continue;
        if (!floorSegment(environment, pointAt(current), pointAt(next), radius) || !clearSegment(environment, pointAt(current), pointAt(next), radius)) continue;
        const cost = costs.get(current) + Math.hypot(dx, dz) * step;
        if (cost + 1e-6 < (costs.get(next) ?? Infinity)) { costs.set(next, cost); parent.set(next, current); open.add(next); }
      }
    }
    if (!costs.has(end)) return [];
    const path = [end]; while (path[0] !== start) path.unshift(parent.get(path[0]));
    return blockedGoal ? path.map(pointAt) : [...path.map(pointAt), target.clone()];
  }

  /** Authoritative occupancy of the built scene, including real colliders,
   * trenches, closed gates, floor union and elevation. Intended for materializing
   * an already allocated Musou identity; never changes its ID or its budget. */
  canStand(position, radius = .65, {ignoreOwner=null} = {}) {
    if (!position?.isVector3 || ![position.x, position.y, position.z, radius].every(Number.isFinite) ||
        radius <= 0 || radius > 6) return false;
    const env = this.environment;
    if (!floorSegment(env, position, position, radius)) return false;
    if (position.y <= .65 && (env.acidTrenches ?? []).some(trench => trenchAt(position, trench, radius))) return false;
    // Same answer as the full list, from the outlines near this spot only: a crowd asks this thousands of times a second.
    return !(env._segmentColliders?.(position, position, { radius: radius + .5 }) ?? env.colliders ?? []).some(collider =>
      !(ignoreOwner&&collider.owner===ignoreOwner)&&intersects(position, collider, radius));
  }

  /** Find a deterministic, short, SAME-sector spawn detour around a collider.
   * Another visible soldier's capsule is reserved as well. Returning null
   * means defer the whole group; do not silently place a unit in a wall. */
  safeSpawnNear(origin, radius = .75, occupied = [], maxDistance = 18) {
    if (!origin?.isVector3 || ![origin.x, origin.y, origin.z, radius, maxDistance].every(Number.isFinite) ||
        radius <= 0 || radius > 6 || maxDistance < 0 || maxDistance > 24) return null;
    const env = this.environment, sourceSector = env.getSectorAt?.(origin)?.id ?? null;
    const valid = (x, z) => {
      const candidate = new THREE.Vector3(x, origin.y, z);
      if (sourceSector && env.getSectorAt?.(candidate)?.id !== sourceSector) return null;
      const elevation = env.getElevationAt?.(x, z, origin.y);
      if (Number.isFinite(elevation)) candidate.y = elevation;
      if (!this.canStand(candidate, radius)) return null;
      if (occupied.some(item => {
        const position = item?.position ?? item?.mesh?.position, otherRadius = item?.radius ?? 1;
        return position?.isVector3 && Math.abs(position.y - candidate.y) <= 2.5 &&
          Math.hypot(position.x - x, position.z - z) < radius + otherRadius + .25;
      })) return null;
      return candidate;
    };
    const start = valid(origin.x, origin.z);
    if (start) return start;
    for (let distance = 3; distance <= maxDistance + 1e-7; distance += 3) {
      for (let direction = 0; direction < 16; direction++) {
        const angle = direction * Math.PI / 8;
        const candidate = valid(origin.x + Math.cos(angle) * distance,
          origin.z + Math.sin(angle) * distance);
        if (candidate) return candidate;
      }
    }
    return null;
  }

  /** Farthest physically clear point (at least 4 m away) on the straight segment toward a point. */
  _clearToward(from, point, radius, navigable) {
    const length = distance(from, point);
    for (let along = length - 2; along >= 4; along -= 2) {
      const candidate = from.clone().lerp(point, along / length);
      if (navigable(candidate)) return candidate;
    }
    return null;
  }

  /** A partial advance counts only if it actually leaves the room; a clear stretch
   * that ends against the room's own wall would make the walker oscillate. */
  _leavesRoom(from, point, radius, navigable, room) {
    const ahead = this._clearToward(from, point, radius, navigable);
    return ahead && this.environment.getSectorAt(ahead)?.id !== room.id ? ahead : null;
  }

  /** A walker resolved against a ramp's side can rest inside its navigation margin, where every
   * path is refused. Step straight away from that side, never toward the ramp. */
  _leaveMargin(from, radius) {
    for (const c of this.environment.colliders) {
      if (!c.navigationTest || !active(c, from) || !c.navigationTest(from, radius)) continue;
      const x = THREE.MathUtils.clamp(from.x, c.x - c.halfWidth, c.x + c.halfWidth), z = THREE.MathUtils.clamp(from.z, c.z - c.halfDepth, c.z + c.halfDepth);
      const dx = from.x - x, dz = from.z - z, gap = Math.hypot(dx, dz);
      if (gap < 1e-4) continue;
      const point = new THREE.Vector3(x + dx / gap * (radius + .3), from.y, z + dz / gap * (radius + .3));
      if (this.canStand(point, radius)) return point;
    }
    // The same trap exists on the lip of an acid trench: step back from its nearest long side.
    if (from.y <= .65) for (const trench of this.environment.acidTrenches ?? []) {
      if (!trenchAt(from, trench, radius + .12)) continue;
      const near = from.z < (trench.minZ + trench.maxZ) / 2;
      const point = new THREE.Vector3(from.x, from.y, near ? trench.minZ - radius - .3 : trench.maxZ + radius + .3);
      if (this.canStand(point, radius)) return point;
    }
    return null;
  }

  /** Last standable point inside the room on the straight route from its center to the next node. */
  _roomExit(room, center, next, radius) {
    const { minX, maxX, minZ, maxZ } = room.bounds, dx = next.x - center.x, dz = next.z - center.z, inset = radius + 2;
    const reach = Math.min(1, dx ? ((dx > 0 ? maxX - inset : minX + inset) - center.x) / dx : 1, dz ? ((dz > 0 ? maxZ - inset : minZ + inset) - center.z) / dz : 1);
    const length = Math.hypot(dx, dz) * reach;
    for (let along = length; along > 0; along -= 2) {
      const point = new THREE.Vector3(center.x + dx * reach * along / length, center.y, center.z + dz * reach * along / length);
      if (floorSegment(this.environment, point, point, radius) && clearSegment(this.environment, point, point, radius)) return point;
    }
    return null;
  }

  waypoint(from, target, radius = .65) {
    if (!from || !target || ![from.x, from.z, target.x, target.z].every(Number.isFinite)) return null;
    this._refreshObstacleCache();
    const environment = this.environment;
    // Never return an unobstructed *line* that crosses a missing floor
    // polygon, nor a destination when A* found no physical route.
    const navigable = point => floorSegment(environment, from, point, radius) &&
      clearSegment(environment, from, point, radius);
    // Near arrival, graph projections can include a distant corridor end.
    // Finish on the actual destination instead of repeatedly skipping its
    // <1.5-unit node and selecting that end behind the walker. This is only a
    // local, supported approach on the same layer, with capsule clearance.
    if (distance(from, target) <= 4 && Math.abs(from.y - target.y) <= .65 &&
        floorSegment(environment, from, target, radius) && clearSegment(environment, from, target, radius)) return target.clone();
    let goal = target;
    if (environment.getSectorAt(from)?.id !== environment.getSectorAt(target)?.id || !environment.getSectorAt(from)) {
      const path = this.plannedStrategicPath(from, target);
      if (!path.length) return from.clone();
      // A raised insertion can make the room center inaccessible from the
      // ramp foot. Advance only when the next actual route segment is safe.
      const room = environment.getSectorAt(from);
      if (room && path.length > 1 && path[0].x === room.center[0] && path[0].z === room.center[1] &&
          (floorSegment(environment, from, path[1], radius) && clearSegment(environment, from, path[1], radius) ||
           this._leavesRoom(from, path[1], radius, navigable, room))) path.shift();
      // The center is only a routing node. When it sits under scenery (a raised
      // helipad), or the walker is already past it (landed capsules stand there),
      // aim for the point where the route leaves the room instead.
      else if (room && path.length > 1 && path[0].x === room.center[0] && path[0].z === room.center[1] &&
          ((from.x - path[0].x) * (path[1].x - path[0].x) + (from.z - path[0].z) * (path[1].z - path[0].z) > 0 ||
           !(floorSegment(environment, path[0], path[0], radius) && clearSegment(environment, path[0], path[0], radius)))) {
        const exit = this._roomExit(room, path[0], path[1], radius);
        if (exit) path[0] = exit;
      }
      // Outside a room the cached route starts at the walker's projection on the
      // corridor line, taken where it was planned. Never walk back to a point
      // already passed on the way to the next one.
      while (!room && path.length > 1 && distance(from, path[1]) < distance(path[0], path[1])) path.shift();
      // Past a bend, the walker already stands on a later leg: resume from the
      // farthest leg it is on, as long as the way just ahead on it is clear.
      if (!room) for (let leg = path.length - 2; leg > 0; leg--) {
        const p = path[leg], dx = path[leg + 1].x - p.x, dz = path[leg + 1].z - p.z;
        const t = THREE.MathUtils.clamp(((from.x - p.x) * dx + (from.z - p.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
        if (t <= 0 || Math.hypot(from.x - p.x - dx * t, from.z - p.z - dz * t) >= 4.5) continue;
        const ahead = Math.min(1, t + 8 / (Math.hypot(dx, dz) || 1));
        if (navigable(new THREE.Vector3(p.x + dx * ahead, from.y, p.z + dz * ahead))) { path.splice(0, leg + 1); break; }
      }
      goal = path.find(point => distance(point, from) > 1.5) ?? target;
      // A follower already inside the room need not return to its exact center
      // each frame. Advance past centers only while the real floor connects
      // the segment; this keeps L-shaped corridors from becoming diagonals.
      for (const point of path) {
        if (distance(point, from) < 1.5) continue;
        if (!floorSegment(environment, from, point, radius) || !clearSegment(environment, from, point, radius)) break;
        goal = point;
      }
    }
    const flow = this.trafficWaypoint(from, goal, radius);
    if (flow) { this.actorPaths.delete(from); return flow; }
    if (navigable(goal)) { this.actorPaths.delete(from); return goal.clone(); }
    // The next room's center can itself be built over (a raised pad). The
    // room-local grid cannot reach into another room, so advance along the
    // strategic segment to its farthest physically clear point instead.
    const here = environment.getSectorAt(from);
    if (here && environment.getSectorAt(goal)?.id !== here.id) {
      const point = this._leavesRoom(from, goal, radius, navigable, here);
      if (point) { this.actorPaths.delete(from); return point; }
    }
    const signature = `${Math.round(goal.x)},${Math.round(goal.z)},${Math.round(from.y)},${environment.openGates.size},${this.usingVerticalAccess ? 1 : 0}`;
    let cached = this.actorPaths.get(from);
    if (!cached || cached.signature !== signature || !cached.points.length) {
      cached = { signature, points: this.localPath(from, goal, radius) }; this.actorPaths.set(from, cached);
    }
    while (cached.points.length > 1 && distance(from, cached.points[0]) < 1) cached.points.shift();
    if (cached.points.length && !navigable(cached.points[0])) {
      // Lifts, vehicles and removable cover can change after grid creation.
      this.gridCache.clear(); cached.points = this.localPath(from, goal, radius);
    }
    // Skip visible intermediate grid points, without cutting a cover corner.
    while (cached.points.length > 1 && navigable(cached.points[1])) cached.points.shift();
    // A wall spanning the entire room or a void between decks has no safe
    // detour. Hold the actor in place rather than force it through geometry.
    const next = cached.points[0];
    return next && navigable(next) ? next.clone() : this._leaveMargin(from, radius) ?? from.clone();
  }
}
