/* Halts along the long roads of the battle maps. Between two rooms one crosses 250 to 2,300 units of ground: every eighty
 * or so there is a place with a use, two staggered shelters that hold back a low shot, a beacon that shows how far the
 * next one is, and in stations, ships and hives a portal. Always against the walls, so a column, an APC and an
 * evacuation keep the middle of the road. Original level design, no film location. */
import * as THREE from 'three';
import { placeDecor } from '../graphics/DecorKit.js';
import { frontCover } from './FrontScenery.js';
import { galleryStyle, planGalleries } from './Galleries.js';

export const ROAD_STOPS = Object.freeze({ every: 80, first: 40, apart: 45, stagger: 5, turn: Math.PI / 3, seen: 170, coverHeight: 1.35, halfWidth: 2.4, halfDepth: .75 });
const crosses = (b, x, z, margin) => x > b.minX - margin && x < b.maxX + margin && z > b.minZ - margin && z < b.maxZ + margin;

/** Where the halts stand: [{ x, z, axis, corridorId, order }]. The same map always gets the same ones. */
export function planRoadStops(layout, type, levelId) {
  const plan = planGalleries(layout, type, levelId), stops = [];
  for (const corridor of layout.corridors) {
    const { axis, bounds } = corridor, [low, high] = axis === 'x' ? [bounds.minX, bounds.maxX] : [bounds.minZ, bounds.maxZ], length = high - low - 2 * ROAD_STOPS.first; if (length < 20) continue;
    const count = Math.max(1, Math.round(length / ROAD_STOPS.every));
    for (let order = 0; order < count; order++) {
      const along = low + ROAD_STOPS.first + (order + .5) * length / count, [x, z] = axis === 'x' ? [along, corridor.center[1]] : [corridor.center[0], along];
      if (layout.sectors.some(sector => crosses(sector.bounds, x, z, 9))) continue; // The room has its own cover.
      if (layout.corridors.some(other => other !== corridor && other.axis !== axis && crosses(other.bounds, x, z, 9))) continue; // Crossroads stay open.
      if (layout.gates.some(gate => Math.hypot(gate.center[0] - x, gate.center[1] - z) < 26 + (plan.find(item => item.gate === gate)?.length ?? 0) / 2)) continue;
      if (layout.tacticalBridges.some(({ spec, center = spec?.center }) => center && Math.hypot(center[0] - x, center[1] - z) < 60)) continue;
      if (stops.some(stop => Math.hypot(stop.x - x, stop.z - z) < ROAD_STOPS.apart)) continue; // Two roads may share a stretch.
      stops.push({ x, z, axis, corridorId: corridor.id, order });
    }
  }
  return stops;
}

export function buildRoadStops(env, levelConfig = {}) {
  const layout = env.battlefieldLayout, cover = layout?.strategicMode && frontCover(env); if (!cover) return [];
  const half = layout.corridorWidth / 2, portal = galleryStyle(env.type, levelConfig.id), { halfWidth, halfDepth, turn, stagger, coverHeight } = ROAD_STOPS;
  const side = half - 1.2 - halfWidth * Math.cos(turn) - halfDepth * Math.sin(turn), pose = new THREE.Object3D();
  return planRoadStops(layout, env.type, levelConfig.id).map(stop => {
    const yaw = stop.axis === 'x' ? Math.PI / 2 : 0, group = new THREE.Group(), flip = stop.order % 2 ? -1 : 1; group.name = `road-stop-${stop.corridorId}-${stop.order}`; group.position.set(stop.x, 0, stop.z); group.rotation.y = yaw; group.visible = false; env.root.add(group);
    // Splayed like a funnel: each one covers whoever comes from its own end of the road.
    const shelters = [-1, 1].map(way => ({ x: way * flip * side, z: way * stagger, turn: way * flip * turn }));
    const { geometry, material } = cover(stop.order % 2), mesh = new THREE.InstancedMesh(geometry, material, shelters.length);
    shelters.forEach((item, i) => {
      pose.position.set(item.x, 0, item.z); pose.rotation.y = item.turn; pose.updateMatrix(); mesh.setMatrixAt(i, pose.matrix);
      const c = Math.cos(yaw), s = Math.sin(yaw); env.addBoxCollider(stop.x + item.x * c + item.z * s, stop.z - item.x * s + item.z * c, halfWidth, halfDepth, coverHeight, item.turn + yaw); env.colliders.at(-1).owner = group.name;
    });
    mesh.name = `${group.name}-shelters`; mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); group.add(mesh);
    if (portal && stop.order % 2 === 0) placeDecor(env, `mouth_${portal}`, [{ position: [0, 0, 0], scale: [half / 10, 1, 1] }], group, { label: `${group.name}-portal` });
    else placeDecor(env, 'beacon', [-1, 1].map(way => ({ position: [way * -flip * (half - 1.7), 0, way * stagger] })), group, { label: `${group.name}-beacons` });
    return { ...stop, group, shelters };
  });
}

export function updateRoadStops(env, positions) {
  for (const { group, x, z } of env.roadStops ?? []) group.visible = positions.some(p => Math.hypot(p.x - x, p.z - z) < ROAD_STOPS.seen);
}
