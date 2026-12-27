/* Covered passages: between two rooms of a station, a hive or a clan ship, one walks through a gallery with walls, a vault
 * and a door, not under the open sky.
 *
 * One gallery per gate, centred on it. The vault is a real solid: it stops shots, jumps, falling support and the camera,
 * and whoever lands on top stands on it. The passage keeps its whole width: walls live inside the metre the boundary
 * already takes. The sculpted modules come from scripts/blender/decor_pieces.py (gallery_, mouth_, leaf_); without them
 * the same solid is drawn plain. Original level design: no measured film set. */
import * as THREE from 'three';
import { hasDecor, placeDecor } from '../graphics/DecorKit.js';
import { glowTexture } from '../graphics/GlowTexture.js';

export const GALLERY = Object.freeze({
  module: 8, most: 7, spare: 14, drawn: 20, // Length of a module, modules at most, metres left open at each end of a passage, width it was drawn for.
  wall: 6.6, height: 10.2, slope: 3.2, top: 11, // Where the vault starts, its underside, how far the slopes lean in, the walked top.
  near: 75, seen: 165, slide: 1.1 // Full modules, then plain ones, then nothing; seconds a door takes.
});
const SHIPS = /clan_ship|clan_dreadnought/;
/** 'station', 'hive', 'ship', or null where passages stay in the open air. */
export const galleryStyle = (type, levelId = '') => type === 'hive' ? 'hive' : type === 'station' ? SHIPS.test(levelId) ? 'ship' : 'station' : null;

/** Number of modules over a gate, 0 when its passage is too short to have both a roof and two open ends. */
export function galleryModules(corridor) {
  const { minX, maxX, minZ, maxZ } = corridor.bounds, length = corridor.axis === 'x' ? maxX - minX : maxZ - minZ, count = Math.min(GALLERY.most, Math.floor((length - 2 * GALLERY.spare) / GALLERY.module));
  return count < 3 ? 0 : count - (count + 1) % 2;
}

/** Another road cuts through here: no wall may shut it. */
const crossed = (layout, gate, corridor) => layout.corridors.some(({ id, axis, bounds: b }) => { if (id === corridor.id || axis === gate.axis) return false; const reach = galleryModules(corridor) * GALLERY.module / 2 + 2, [x, z] = gate.center, [rx, rz] = axis === 'z' ? [reach, 2] : [2, reach]; return b.maxX > x - rx && b.minX < x + rx && b.maxZ > z - rz && b.minZ < z + rz; });
/** Where the galleries of a layout stand: [{ gate, corridor, count, length }]. */
export function planGalleries(layout, type, levelId) {
  if (!layout || !galleryStyle(type, levelId)) return [];
  return layout.gates.flatMap(gate => {
    const corridor = layout.corridors.find(item => item.id === gate.corridorId);
    const count = corridor && !layout.tacticalBridges?.some(bridge => bridge.corridorId === corridor.id) && !crossed(layout, gate, corridor) ? galleryModules(corridor) : 0;
    return count ? [{ gate, corridor, count, length: count * GALLERY.module }] : [];
  });
}
/** What is left of an edge of the outer wall, [from, to] pairs, once each gallery has brought its own walls. axis: the way the edge runs. */
export function wallSpans(plan, axis, at, start, end) {
  let spans = [[start, end]];
  for (const { gate, corridor, length } of plan) {
    if (gate.axis !== axis) continue;
    const along = gate.center[axis === 'x' ? 0 : 1], { minX, maxX, minZ, maxZ } = corridor.bounds, sides = axis === 'x' ? [minZ, maxZ] : [minX, maxX];
    if (!sides.some(side => Math.abs(side - at) < .6)) continue;
    spans = spans.flatMap(([a, b]) => { const from = along - length / 2, to = along + length / 2; return to <= a || from >= b ? [[a, b]] : [[a, from], [to, b]].filter(([p, q]) => q - p > .4); });
  }
  return spans;
}
const POOLS = { station: 0xcfe6ff, ship: 0xffa54a, hive: 0x9fd65a };

/** The vault as a closed solid along z, `half` wide on each side. */
function vaultGeometry(half, length) {
  const { wall, height, slope, top } = GALLERY, lean = slope * half * 2 / GALLERY.drawn, shape = new THREE.Shape();
  [[-half - .6, wall], [-half, wall], [-half + lean, height], [half - lean, height], [half, wall], [half + .6, wall], [half + .6, top], [-half - .6, top]].forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
  return new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false }).translate(0, 0, -length / 2);
}

function poolMaterial(env, style) {
  const key = `gallery-pool-${style}`;
  if (!env.materials.has(key)) env.materials.set(key, new THREE.MeshBasicMaterial({ color: POOLS[style], map: glowTexture(), transparent: true, opacity: style === 'hive' ? .1 : .16, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  return env.materials.get(key);
}

export function buildGalleries(env, levelConfig = {}) {
  const layout = env.battlefieldLayout, style = layout && galleryStyle(env.type, levelConfig.id), built = [];
  if (!style) return built;
  const sculpted = hasDecor(`gallery_${style}`), half = layout.corridorWidth / 2, wide = [half * 2 / GALLERY.drawn, 1, 1];
  if (!env.materials.has('gallery-unseen')) env.materials.set('gallery-unseen', new THREE.MeshBasicMaterial({ visible: false }));
  for (const { gate, corridor, count, length } of planGalleries(layout, env.type, levelConfig.id)) {
    const [x, z] = gate.center, turned = gate.axis === 'x', yaw = turned ? Math.PI / 2 : 0, group = new THREE.Group();
    group.name = `gallery-${gate.id}`; group.position.set(x, 0, z); group.rotation.y = yaw; group.userData.galleryStyle = style; env.root.add(group);
    const roof = new THREE.Mesh(env.geometry(`gallery-vault-${half}-${length}`, () => vaultGeometry(half, length)), sculpted ? env.materials.get('gallery-unseen') : env.wallMat);
    roof.name = `${group.name}-vault`; roof.castShadow = !sculpted; roof.receiveShadow = true; group.add(roof); group.updateMatrixWorld(true);
    const along = length / 2, across = half + .6, bounds = turned ? { minX: x - along, maxX: x + along, minZ: z - across, maxZ: z + across } : { minX: x - across, maxX: x + across, minZ: z - along, maxZ: z + along };
    // Never a floor for those below, nor a place to be sent to: only what already is up there stands on it.
    env.registerReferenceWalkSurface(roof, { id: roof.name, kind: 'gallery-roof', bounds, heightAt: () => GALLERY.top, requiresCurrentLayer: true, resolveMovement: () => {} });
    const gallery = { gate, group, roof, style, length, near: [], far: [], leaves: [], open: env.openGates.has(gate.id) ? 1 : 0 };
    if (sculpted) {
      const modules = Array.from({ length: count }, (_, i) => ({ position: [0, 0, (i - (count - 1) / 2) * GALLERY.module], scale: wide })), ends = [-1, 0, 1].map(side => ({ position: [0, 0, side * length / 2], scale: wide }));
      gallery.near = placeDecor(env, `gallery_${style}`, modules, group, { label: `${group.name}-modules` });
      gallery.far = placeDecor(env, `gallery_${style}`, modules, group, { label: `${group.name}-modules-far`, far: true });
      placeDecor(env, `mouth_${style}`, ends, group, { label: `${group.name}-mouths` });
      gallery.leaves = [0, 1].map(side => { const leaf = new THREE.Group(); leaf.rotation.y = side * Math.PI; group.add(leaf); placeDecor(env, `leaf_${style}`, [{ position: [0, 0, 0], scale: wide }], leaf, { label: `${group.name}-leaf-${side}` }); return leaf; });
      // The vault shades the ground: each lamp gives back its pool of light, under the marks and the shadows of bodies.
      if (typeof document !== 'undefined') {
        const pools = new THREE.InstancedMesh(env.geometry('gallery-pool', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), poolMaterial(env, style), count), pose = new THREE.Object3D();
        modules.forEach(({ position }, i) => { pose.position.set(0, .016, position[2]); pose.scale.set(half * 2.1, 1, GALLERY.module * 2.1); pose.updateMatrix(); pools.setMatrixAt(i, pose.matrix); });
        pools.name = `${group.name}-pools`; pools.computeBoundingSphere(); group.add(pools);
      }
      // The sculpted frame and door take the place of the drawn ones; the barrier keeps its collision.
      const visual = env.gateVisuals.get(gate.id), posts = env.corridorVisuals.get(corridor.id);
      if (visual) visual.frame.traverse(node => { if (node.isMesh) node.visible = false; });
      posts?.traverse(node => { if (node.isMesh) node.visible = false; });
      poseLeaves(gallery, half);
    }
    built.push(gallery);
  }
  return built;
}

/** A station door slides into the wall, a skin of resin draws back to it. */
function poseLeaves({ leaves, open, style }, half) {
  const eased = open * open * (3 - 2 * open);
  leaves.forEach((leaf, side) => {
    leaf.visible = open < 1; const way = side ? -1 : 1, reach = half * .945;
    if (style === 'hive') { const left = Math.max(.02, 1 - eased); leaf.scale.set(left, 1, 1); leaf.position.x = way * reach * (1 - left); } else leaf.position.x = way * reach * eased;
  });
}

export function updateGalleries(env, delta) {
  const half = env.battlefieldLayout?.corridorWidth / 2;
  for (const gallery of env.galleries ?? []) {
    const goal = env.openGates.has(gallery.gate.id) ? 1 : 0; if (gallery.open === goal) continue;
    gallery.open = goal ? Math.min(1, gallery.open + delta / GALLERY.slide) : Math.max(0, gallery.open - delta / GALLERY.slide); poseLeaves(gallery, half);
  }
}

export function updateGalleryDetail(env, positions) {
  for (const { gate, group, near, far, length } of env.galleries ?? []) {
    const away = Math.min(...positions.map(p => Math.hypot(p.x - gate.center[0], p.z - gate.center[1]))), close = away < GALLERY.near + length / 2;
    group.visible = away < GALLERY.seen; for (const mesh of near) mesh.visible = close; for (const mesh of far) mesh.visible = !close;
  }
}
/** True under a vault. */
export const underGallery = (env, x, z, y = 0) => (env.galleries ?? []).some(({ roof }) => { const b = env.referenceWalkSurfaces.find(surface => surface.mesh === roof)?.bounds; return b && y < GALLERY.height && x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ; });
