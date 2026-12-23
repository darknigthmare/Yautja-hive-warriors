/* Spatial preselection of colliders for Environment.resolveMovement (performance pass of
 * 22 Nov 2026). Plain static colliders go into a uniform grid; any collider that resolves its
 * own shape, can switch itself off or exposes a moving position (functions or accessors) is
 * always tested. Queries return collider indices in ascending order, so pushes are applied in
 * exactly the order of the full scan. The grid is rebuilt by its owner at least once per frame. */
const CELL = 24;
const cellKey = (cx, cz) => (cx + 32768) * 65536 + (cz + 32768); // numeric, no string allocation

function isDynamic(collider) {
  if (!collider || typeof collider !== 'object') return true;
  if (typeof collider.resolveMovement === 'function' || typeof collider.isCollisionActive === 'function' || typeof collider.isNavigationActive === 'function') return true;
  for (const key of ['x', 'z', 'radius', 'halfWidth', 'halfDepth', 'rotation']) {
    const descriptor = Object.getOwnPropertyDescriptor(collider, key);
    if (descriptor && (descriptor.get || descriptor.set)) return true;
  }
  return false;
}

function extentOf(collider) {
  const extent = collider.halfWidth != null ? Math.hypot(collider.halfWidth, collider.halfDepth ?? collider.halfWidth) : collider.radius;
  return Number.isFinite(extent) && extent >= 0 && Number.isFinite(collider.x) && Number.isFinite(collider.z) ? extent : null;
}

export class ColliderBroadphase {
  constructor(cell = CELL) { this.cell = cell; this.snapshot = new Float64Array(0); this.source = null; this.length = -1; this.cells = new Map(); this.dynamic = []; this.extent = []; this.stamp = null; this.seen = new Uint32Array(0); this.visit = 0; }

  /** Rebuild from the current collider list; `stamp` identifies the frame it was built for. */
  rebuild(colliders, stamp = null) {
    this.source = colliders; this.length = colliders.length; this.stamp = stamp;
    if (this.seen.length < colliders.length) { this.seen = new Uint32Array(colliders.length + 64); this.visit = 0; }
    this.cells.clear(); this.dynamic = []; this.extent = new Array(colliders.length); this.snapshot = new Float64Array(colliders.length * 3).fill(NaN);
    for (let index = 0; index < colliders.length; index++) {
      const collider = colliders[index];
      const extent = isDynamic(collider) ? null : extentOf(collider);
      if (extent === null) { this.dynamic.push(index); continue; }
      this.extent[index] = extent; this.snapshot[index * 3] = collider.x; this.snapshot[index * 3 + 1] = collider.z; this.snapshot[index * 3 + 2] = extent;
      const minX = Math.floor((collider.x - extent) / this.cell), maxX = Math.floor((collider.x + extent) / this.cell);
      const minZ = Math.floor((collider.z - extent) / this.cell), maxZ = Math.floor((collider.z + extent) / this.cell);
      for (let cx = minX; cx <= maxX; cx++) for (let cz = minZ; cz <= maxZ; cz++) {
        const key = cellKey(cx, cz); let bucket = this.cells.get(key);
        if (!bucket) { bucket = []; this.cells.set(key, bucket); }
        bucket.push(index);
      }
    }
    return this;
  }

  /** A new frame only costs a rebuild when the list changed or a static collider moved or resized. */
  isStale(colliders, stamp) {
    if (this.source !== colliders || this.length !== colliders.length) return true;
    if (this.stamp === stamp) return false;
    for (let index = 0; index < colliders.length; index++) {
      const extent = this.extent[index]; if (extent === undefined) continue;
      const collider = colliders[index];
      if (collider.x !== this.snapshot[index * 3] || collider.z !== this.snapshot[index * 3 + 1] || extentOf(collider) !== this.snapshot[index * 3 + 2]) return true;
    }
    this.stamp = stamp; return false;
  }

  /** A crowd asks thousands of times a second: marks in one array instead of a new Set per question. */
  _collect(minX, maxX, minZ, maxZ, after) {
    const found = [], { cell, seen, source, extent: extents } = this, mark = this.visit = this.visit === 0xffffffff ? (seen.fill(0), 1) : this.visit + 1;
    for (const index of this.dynamic) if (index > after) found.push(index);
    const lastX = Math.floor(maxX / cell), lastZ = Math.floor(maxZ / cell);
    for (let cx = Math.floor(minX / cell); cx <= lastX; cx++) for (let cz = Math.floor(minZ / cell); cz <= lastZ; cz++) {
      const bucket = this.cells.get(cellKey(cx, cz)); if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const index = bucket[i]; if (index <= after || seen[index] === mark) continue; seen[index] = mark;
        const collider = source[index], extent = extents[index];
        if (collider.x + extent >= minX && collider.x - extent <= maxX && collider.z + extent >= minZ && collider.z - extent <= maxZ) found.push(index);
      }
    }
    return found.length > 1 ? found.sort((a, b) => a - b) : found;
  }

  /** Indices, ascending, of colliders whose outline may overlap the box [minX, maxX] x [minZ, maxZ]. */
  queryBox(minX, maxX, minZ, maxZ) { return this._collect(minX, maxX, minZ, maxZ, -1); }

  /** Indices, ascending, of colliders whose outline may lie within `reach` of (x, z). */
  query(x, z, reach, after = -1) { return this._collect(x - reach, x + reach, z - reach, z + reach, after); }
}
