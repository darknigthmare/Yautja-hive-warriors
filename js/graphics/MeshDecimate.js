/* Quadric edge collapse (Garland and Heckbert, 1997): removes the edges whose loss changes the shape least, so a light
 * body keeps its outline, its thin limbs and closed surfaces. Deterministic; runs once per model, when it is baked. */

/** Merges points of the same part that coincide. */
export function weld({ positions, colors, parts, triangles }) {
  const keys = new Map(), map = new Int32Array(parts.length), out = { positions: [], colors: [], parts: [], triangles: [] }, seen = [];
  for (let i = 0; i < parts.length; i++) {
    const key = `${parts[i]}:${Math.round(positions[i * 3] * 5e3)}:${Math.round(positions[i * 3 + 1] * 5e3)}:${Math.round(positions[i * 3 + 2] * 5e3)}`;
    let at = keys.get(key);
    if (at === undefined) { at = out.parts.length; keys.set(key, at); out.parts.push(parts[i]); seen.push(0); for (let c = 0; c < 3; c++) { out.positions.push(positions[i * 3 + c]); out.colors.push(0); } }
    for (let c = 0; c < 3; c++) out.colors[at * 3 + c] += colors[i * 3 + c];
    seen[at]++; map[i] = at;
  }
  seen.forEach((count, at) => { for (let c = 0; c < 3; c++) out.colors[at * 3 + c] /= count; });
  for (let t = 0; t < triangles.length; t += 3) { const a = map[triangles[t]], b = map[triangles[t + 1]], c = map[triangles[t + 2]]; if (a !== b && b !== c && a !== c) out.triangles.push(a, b, c); }
  return out;
}

/** Returns one lighter mesh per target (a descending list of triangle counts and of the smallest piece worth drawing). */
export function decimate(mesh, targets) {
  const count = mesh.parts.length, P = Float64Array.from(mesh.positions), C = Float32Array.from(mesh.colors), T = Int32Array.from(mesh.triangles), triangles = T.length / 3;
  const alive = new Uint8Array(triangles).fill(1), Q = new Float64Array(count * 10), faces = Array.from({ length: count }, () => []), stamp = new Uint32Array(count), gone = new Uint8Array(count), share = new Float32Array(count).fill(1);
  let left = triangles;
  const normal = (a, b, c, out) => {
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    out[0] = uy * vz - uz * vy; out[1] = uz * vx - ux * vz; out[2] = ux * vy - uy * vx; return Math.hypot(out[0], out[1], out[2]);
  };
  const plane = (v, x, y, z, d, w) => { const q = v * 10; Q[q] += w * x * x; Q[q + 1] += w * x * y; Q[q + 2] += w * x * z; Q[q + 3] += w * x * d; Q[q + 4] += w * y * y; Q[q + 5] += w * y * z; Q[q + 6] += w * y * d; Q[q + 7] += w * z * z; Q[q + 8] += w * z * d; Q[q + 9] += w * d * d; };
  const n = [0, 0, 0], m = [0, 0, 0], edges = new Map();
  for (let t = 0; t < triangles; t++) {
    const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]], length = normal(v[0] * 3, v[1] * 3, v[2] * 3, n);
    v.forEach(id => faces[id].push(t));
    if (length > 1e-12) { const [x, y, z] = n.map(k => k / length), d = -(x * P[v[0] * 3] + y * P[v[0] * 3 + 1] + z * P[v[0] * 3 + 2]); for (const id of v) plane(id, x, y, z, d, length / 2); }
    for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3], key = a < b ? a * count + b : b * count + a; edges.set(key, edges.has(key) ? -1 : t); }
  }
  // An open rim holds its line: a wall standing on it makes leaving it expensive.
  for (const [key, t] of edges) if (t >= 0) {
    const a = Math.floor(key / count), b = key % count; if (normal(T[t * 3] * 3, T[t * 3 + 1] * 3, T[t * 3 + 2] * 3, n) < 1e-12) continue;
    const ex = P[b * 3] - P[a * 3], ey = P[b * 3 + 1] - P[a * 3 + 1], ez = P[b * 3 + 2] - P[a * 3 + 2]; let x = ey * n[2] - ez * n[1], y = ez * n[0] - ex * n[2], z = ex * n[1] - ey * n[0]; const length = Math.hypot(x, y, z) || 1; x /= length; y /= length; z /= length;
    const d = -(x * P[a * 3] + y * P[a * 3 + 1] + z * P[a * 3 + 2]), w = (ex * ex + ey * ey + ez * ez) * .5; plane(a, x, y, z, d, w); plane(b, x, y, z, d, w);
  }
  const error = (a, b, x, y, z) => { const i = a * 10, j = b * 10, q = k => Q[i + k] + Q[j + k]; return q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9); };
  // Heap of candidate edges: cost, ends, their versions, and where the merged point goes (0 at a, 1 at b, 0.5 between).
  const heap = [];
  const push = item => { let i = heap.push(item) - 1; while (i) { const up = (i - 1) >> 1; if (heap[up][0] <= item[0]) break; heap[i] = heap[up]; i = up; } heap[i] = item; };
  const pop = () => { const top = heap[0], last = heap.pop(), size = heap.length; if (size) { let i = 0; for (;;) { let next = i * 2 + 1; if (next >= size) break; if (next + 1 < size && heap[next + 1][0] < heap[next][0]) next++; if (heap[next][0] >= last[0]) break; heap[i] = heap[next]; i = next; } heap[i] = last; } return top; };
  const consider = (a, b) => {
    const A = a * 3, B = b * 3, long = (P[A] - P[B]) ** 2 + (P[A + 1] - P[B + 1]) ** 2 + (P[A + 2] - P[B + 2]) ** 2; let best = Infinity, at = 0;
    for (const s of [.5, 0, 1]) { const cost = error(a, b, P[A] + (P[B] - P[A]) * s, P[A + 1] + (P[B + 1] - P[A + 1]) * s, P[A + 2] + (P[B + 2] - P[A + 2]) * s); if (cost < best - 1e-12) { best = cost; at = s; } }
    push([Math.max(0, best) + long * long * 1e-4 + long * 1e-7, a, b, stamp[a], stamp[b], at]);
  };
  for (const key of edges.keys()) consider(Math.floor(key / count), key % count);
  const flips = (v, other, x, y, z) => {
    for (const t of faces[v]) {
      if (!alive[t]) continue; const ids = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]; if (ids.includes(other)) continue;
      const before = normal(ids[0] * 3, ids[1] * 3, ids[2] * 3, n), V = v * 3, old = [P[V], P[V + 1], P[V + 2]];
      P[V] = x; P[V + 1] = y; P[V + 2] = z; const after = normal(ids[0] * 3, ids[1] * 3, ids[2] * 3, m); [P[V], P[V + 1], P[V + 2]] = old;
      if (after < 1e-12 || n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < .15 * before * after) return true;
    }
    return false;
  };
  const collapse = ([, a, b, , , s]) => {
    const A = a * 3, B = b * 3, x = P[A] + (P[B] - P[A]) * s, y = P[A + 1] + (P[B + 1] - P[A + 1]) * s, z = P[A + 2] + (P[B + 2] - P[A + 2]) * s;
    if (flips(a, b, x, y, z) || flips(b, a, x, y, z)) return;
    P[A] = x; P[A + 1] = y; P[A + 2] = z; const mix = share[b] / (share[a] += share[b]); for (let c = 0; c < 3; c++) C[A + c] += (C[B + c] - C[A + c]) * mix; // The mean colour of what disappears stays.
    for (let k = 0; k < 10; k++) Q[a * 10 + k] += Q[b * 10 + k];
    gone[b] = 1; stamp[a]++;
    for (const t of faces[b]) {
      if (!alive[t]) continue;
      if (T[t * 3] === a || T[t * 3 + 1] === a || T[t * 3 + 2] === a) { alive[t] = 0; left--; continue; }
      for (let k = 0; k < 3; k++) if (T[t * 3 + k] === b) T[t * 3 + k] = a;
      faces[a].push(t);
    }
    faces[a] = faces[a].filter(t => alive[t]); faces[b] = [];
    const around = new Set(); for (const t of faces[a]) for (let k = 0; k < 3; k++) if (T[t * 3 + k] !== a) around.add(T[t * 3 + k]);
    for (const v of around) consider(a, v);
  };
  const dropSmall = size => {
    const seen = new Uint8Array(count);
    for (let start = 0; start < count; start++) {
      if (seen[start] || gone[start] || !faces[start].length) continue;
      const piece = [start], low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity]; seen[start] = 1;
      for (let i = 0; i < piece.length; i++) { const v = piece[i]; for (let c = 0; c < 3; c++) { low[c] = Math.min(low[c], P[v * 3 + c]); high[c] = Math.max(high[c], P[v * 3 + c]); } for (const t of faces[v]) if (alive[t]) for (let k = 0; k < 3; k++) { const w = T[t * 3 + k]; if (!seen[w]) { seen[w] = 1; piece.push(w); } } }
      if (Math.hypot(high[0] - low[0], high[1] - low[1], high[2] - low[2]) >= size) continue;
      for (const v of piece) { for (const t of faces[v]) if (alive[t]) { alive[t] = 0; left--; } gone[v] = 1; faces[v] = []; }
    }
  };
  return targets.map(({ triangles: goal = Infinity, piece = 0 }) => {
    dropSmall(piece);
    while (left > goal && heap.length) { const edge = pop(); if (!gone[edge[1]] && !gone[edge[2]] && stamp[edge[1]] === edge[3] && stamp[edge[2]] === edge[4]) collapse(edge); }
    const map = new Map(), out = { positions: [], colors: [], parts: [], triangles: [] };
    for (let t = 0; t < triangles; t++) if (alive[t]) for (let k = 0; k < 3; k++) {
      const v = T[t * 3 + k]; let at = map.get(v);
      if (at === undefined) { at = out.parts.length; map.set(v, at); out.parts.push(mesh.parts[v]); for (let c = 0; c < 3; c++) { out.positions.push(P[v * 3 + c]); out.colors.push(C[v * 3 + c]); } }
      out.triangles.push(at);
    }
    return out;
  });
}
