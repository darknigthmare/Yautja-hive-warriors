/* Diegetic biome-crafted perimeters and seamless sub-biome polygonal floors.
 * Natural outdoor biomes replace prototype room walls with low mossy root-banks,
 * dense multi-depth living treelines, coastal ocean vistas, and boulder groves
 * while preserving watertight physical union colliders and single disposal. */
import { hasDecor, placePerimeter } from './DecorKit.js';
import { leafClusters } from './LeafClusters.js';
import { HORIZON_VARIANTS, horizonGeometry, lightWindows } from './HorizonLandscape.js';
import * as THREE from 'three';
import { galleryStyle, planGalleries, wallSpans } from '../entities/Galleries.js';
import { createWaterMaterial, waterPlaneGeometry } from './WaterSurface.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { battlefieldUnionBoundary } from '../data/BattlefieldTopology.js';
import { beveledBlockGeometry, projectGroundUV } from './EnvironmentDetails.js';

function applyTriplanarUV(geometry, tile = 5) {
  const positions = geometry.attributes.position;
  const normals = geometry.attributes.normal;
  const uv = geometry.attributes.uv;
  if (!positions || !normals || !uv) return geometry;
  for (let i = 0; i < positions.count; i++) {
    const px = positions.getX(i), py = positions.getY(i), pz = positions.getZ(i);
    if (Math.abs(normals.getY(i)) > 0.5) uv.setXY(i, px / tile, pz / tile);
    else if (Math.abs(normals.getX(i)) > 0.5) uv.setXY(i, pz / tile, py / tile);
    else uv.setXY(i, px / tile, py / tile);
  }
  return geometry;
}

function pointInAnyRect(x, z, rects) {
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) return true;
  }
  return false;
}

/**
 * Builds a subdivided, non-square polygonal floor mesh in local sector
 * coordinates with radial vertex-color blending: the inner clearing carries
 * its narrative sub-biome palette (coastal sand, mossy loam, muddy camp,
 * wet riverbank, volcanic ash) and feathers softly at its rim into the
 * surrounding continuous world terrain so no hard room outline appears.
 */
export function buildPolygonalSectorFloorGeometry(sector) {
  const [cx, cz] = sector.center;
  const points = sector.footprint;
  const tint = sector.narrative?.groundTint ?? [0.88, 0.88, 0.88];
  const edgeFade = sector.narrative?.edgeFade ?? 0.84;

  if (!Array.isArray(points) || points.length < 3) {
    const width = sector.bounds.maxX - sector.bounds.minX;
    const depth = sector.bounds.maxZ - sector.bounds.minZ;
    const plane = new THREE.PlaneGeometry(width, depth, 12, 12);
    plane.rotateX(-Math.PI / 2);
    projectGroundUV(plane);
    const count = plane.attributes.position.count;
    const colors = new Float32Array(count * 3);
    const hw = Math.max(1, width * 0.5), hd = Math.max(1, depth * 0.5);
    for (let i = 0; i < count; i++) {
      const x = plane.attributes.position.getX(i), z = plane.attributes.position.getZ(i);
      const rim = Math.min(1, Math.max(Math.abs(x) / hw, Math.abs(z) / hd));
      const blend = rim * rim;
      const noise = Math.sin((x + cx) * 0.08 + (z + cz) * 0.07) * 0.035;
      colors[i * 3] = THREE.MathUtils.lerp(tint[0] * 0.9, edgeFade, blend) + noise;
      colors[i * 3 + 1] = THREE.MathUtils.lerp(tint[1] * 0.9, edgeFade, blend) + noise;
      colors[i * 3 + 2] = THREE.MathUtils.lerp(tint[2] * 0.9, edgeFade, blend) + noise;
    }
    plane.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return plane;
  }

  // Subdivided radial fan (center + mid clearing ring + feathered outer boundary)
  // keeps all vertices strictly on Y=0 with exact isotropic 5m ground UVs.
  const n = points.length;
  const localPts = points.map(([px, pz]) => [px - cx, pz - cz]);
  const positions = [0, 0, 0];
  const colors = [];
  const indices = [];

  const pushColor = (x, z, edgeWeight) => {
    const ripple = Math.sin((x + cx) * 0.075 + (z + cz) * 0.065) * 0.035
      + Math.cos((z + cz) * 0.11 - (x + cx) * 0.05) * 0.025;
    const r = THREE.MathUtils.clamp(THREE.MathUtils.lerp(tint[0] * 0.9, edgeFade, edgeWeight) + ripple, 0.45, 1.35);
    const g = THREE.MathUtils.clamp(THREE.MathUtils.lerp(tint[1] * 0.9, edgeFade, edgeWeight) + ripple, 0.45, 1.35);
    const b = THREE.MathUtils.clamp(THREE.MathUtils.lerp(tint[2] * 0.9, edgeFade, edgeWeight) + ripple, 0.45, 1.35);
    colors.push(r, g, b);
  };

  pushColor(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const mx = localPts[i][0] * 0.62, mz = localPts[i][1] * 0.62;
    positions.push(mx, 0, mz);
    pushColor(mx, mz, 0.18);
  }
  for (let i = 0; i < n; i++) {
    const ox = localPts[i][0], oz = localPts[i][1];
    positions.push(ox, 0, oz);
    pushColor(ox, oz, 1.0);
  }

  // Winding order in XZ plane: ensure upward +Y normals regardless of polygon chirality
  let signedArea = 0;
  for (let i = 0; i < n; i++) {
    const [x1, z1] = localPts[i];
    const [x2, z2] = localPts[(i + 1) % n];
    signedArea += x1 * z2 - x2 * z1;
  }
  const flip = signedArea > 0;
  const pushTri = (a, b, c) => {
    if (flip) indices.push(a, c, b);
    else indices.push(a, b, c);
  };

  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const midA = 1 + i, midB = 1 + next;
    const outA = 1 + n + i, outB = 1 + n + next;
    pushTri(0, midA, midB);
    pushTri(midA, outA, outB);
    pushTri(midA, outB, midB);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  projectGroundUV(geometry);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Creates a tapered, sculpted embankment/cliff/wall segment along X.
 */
function buildSculptedWallSegment(length, height, bottomHalf, topHalf, crestWave = 0, segments = 4) {
  const segCount = Math.max(1, segments);
  const geo = new THREE.BoxGeometry(length, height, bottomHalf * 2, segCount, 1, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const tY = (y + height * 0.5) / height;
    const widthScale = THREE.MathUtils.lerp(1, topHalf / Math.max(0.1, bottomHalf), tY);
    const wave = crestWave > 0 && tY > 0.35
      ? Math.sin(x * 0.19 + tY * 2.1) * crestWave * tY + Math.cos(x * 0.09) * crestWave * 0.45 * tY
      : 0;
    const zJitter = crestWave > 0 ? Math.sin(x * 0.14 + y * 0.4) * crestWave * 0.22 : 0;
    pos.setXYZ(i, x, y + wave, z * widthScale + zJitter);
  }
  geo.computeVertexNormals();
  return geo.index ? geo.toNonIndexed() : geo;
}

/** The first outline keeps the batch name; the others share its material. */
function createVariedBatch(env, name, kind, material, entries) {
  for (let variant = 0; variant < HORIZON_VARIANTS; variant++) createInstancedBatch(env, variant ? `${name}-${variant}` : name, env.geometry(`horizon-${kind}-${variant}`, () => horizonGeometry(kind, variant)), material, entries.filter((_, index) => index % HORIZON_VARIANTS === variant), false);
}
function createInstancedBatch(env, name, geometry, material, entries, castShadow = false) {
  if (!entries.length) return null;
  const mesh = new THREE.InstancedMesh(geometry, material, entries.length);
  mesh.name = name;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    dummy.position.set(...e.position);
    dummy.scale.set(...(e.scale ?? [1, 1, 1]));
    dummy.rotation.set(...(e.rotation ?? [0, e.yaw ?? 0, 0]));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  env.root.add(mesh);
  return mesh;
}

/**
 * Builds a coastal ocean & surf shoreline vista strictly behind the rear
 * non-exit beach edge of coastal insertion maps (e.g. Val Verde beach landing).
 */
function buildCoastalBeachShoreline(env, coastalEdge, outX, outZ, levelConfig) {
  const isArctic = levelConfig?.weather === 'snow';
  const alongX = coastalEdge.axis === 'z';
  const length = Math.max(150, (coastalEdge.end - coastalEdge.start) + 96);
  const middle = (coastalEdge.start + coastalEdge.end) * 0.5;
  const oceanDepth = 170;
  const surfDepth = 16;

  // Next-gen ocean (22 Dec 2026): dielectric water with swell, wind waves and sky reflections.
  const waterMat = createWaterMaterial('ocean', isArctic ? { deep: 0x0d2a3a, shallow: 0x3c6f86 } : {});
  const surfMat = env.material('coastal-surf-foam', {
    color: isArctic ? 0xbdd7e6 : 0xb8dfd8,
    emissive: isArctic ? 0x2c485a : 0x2b6e6c,
    emissiveIntensity: 0.18,
    roughness: 0.42,
    metalness: 0.06,
    surface: 'soil'
  });

  const waterW = alongX ? length : oceanDepth;
  const waterD = alongX ? oceanDepth : length;
  const waterGeo = env.geometry(`coastal-ocean-plane-${Math.round(waterW)}x${Math.round(waterD)}`, () => waterPlaneGeometry(waterW, waterD, 'ocean'));
  const wx = (alongX ? middle : coastalEdge.at) + outX * (oceanDepth * 0.5 + 3.5);
  const wz = (alongX ? coastalEdge.at : middle) + outZ * (oceanDepth * 0.5 + 3.5);
  const ocean = env.mesh(waterGeo, waterMat, [wx, -0.02, wz]);
  ocean.name = 'detail-coastal-ocean-shoreline';
  ocean.castShadow = false;

  const surfW = alongX ? length : surfDepth;
  const surfD = alongX ? surfDepth : length;
  const surfGeo = env.geometry('coastal-surf-strip', () => {
    const g = new THREE.PlaneGeometry(surfW, surfD, 16, 2);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const wave = Math.sin((alongX ? x : z) * 0.12) * 1.4 + Math.cos((alongX ? x : z) * 0.29) * 0.55;
      if (alongX) pos.setZ(i, z + wave);
      else pos.setX(i, x + wave);
    }
    g.computeVertexNormals();
    return g;
  });
  const sx = (alongX ? middle : coastalEdge.at) + outX * (surfDepth * 0.5 + 1.2);
  const sz = (alongX ? coastalEdge.at : middle) + outZ * (surfDepth * 0.5 + 1.2);
  const surf = env.mesh(surfGeo, surfMat, [sx, -0.008, sz]);
  surf.name = 'detail-coastal-surf-foam';
  surf.castShadow = false;
}

/**
 * Replaces prototype box walls with seamless biome-matched perimeters:
 * - Organic biomes (`jungle`, `forest`): low natural mossy embankments completely
 *   screened by dense multi-depth living treelines & moss boulders (plus open
 *   ocean coastline on coastal beach insertion maps) — zero visible dungeon walls!
 * - Architectural & arid biomes: canyon cliffs, hive ribs, temple masonry,
 *   urban facades, and armored bulkheads.
 */
export function buildDiegeticBattlefieldWalls(env, levelConfig = {}) {
  const layout = env.battlefieldLayout;
  if (!layout) return null;

  const weather = levelConfig.weather ?? 'none';
  const isSnow = weather === 'snow';
  const isVolcanic = weather === 'ash' || /lava|caldera|hish_prime/i.test(levelConfig.id ?? '');
  const isOrganic = env.organic;
  const isDesert = env.type === 'desert';
  const isHive = env.type === 'hive';
  const isUrban = env.type === 'city' || env.type === 'rooftop';
  const isStation = env.type === 'station';
  const isTemple = env.type === 'temple';

  const diegeticStyle = isOrganic ? 'natural-embankment-treeline'
    : isDesert ? 'stratified-canyon-cliffs'
    : isHive ? 'biomechanical-resin-cavern'
    : isUrban ? 'urban-barricade-facades'
    : isStation ? 'armored-hull-bulkheads'
    : isSnow ? 'glacial-crag-masonry'
    : isVolcanic ? 'obsidian-caldera-cliff'
    : 'monolithic-temple-retaining-wall';

  // Organic biomes use low natural soil root-banks concealed behind dense living forest
  // walls so clearings and forest trails NEVER look like walled rooms or tunnels.
  const baseHeight = isOrganic ? 1.25 : isDesert ? 6.8 : isHive ? 7.8 : isUrban ? 2.4 : isStation ? 7.2 : 6.6;
  const wallPieces = [];
  // Sculpted modules close the field when they are loaded; the shapes drawn here stay the fallback.
  const sculpted = !hasDecor('wall_city') || isOrganic ? null : isStation ? galleryStyle(env.type, levelConfig.id) === 'ship' && hasDecor('wall_ship') ? 'wall_ship' : 'wall_station' : isHive ? 'wall_hive' : isDesert ? 'wall_desert' : isUrban ? 'wall_city' : 'wall_temple', modules = [], galleries = sculpted ? planGalleries(layout, env.type, levelConfig.id) : [];
  const trimPieces = [];
  const propEntries = [];
  const secondaryPropEntries = [];
  const block = env.geometry('beveled-box', beveledBlockGeometry);

  const rectangles = [
    ...layout.sectors.map(sector => sector.bounds),
    ...layout.corridors.map(corridor => corridor.bounds)
  ];
  const edges = battlefieldUnionBoundary(rectangles);

  // Determine the rear ocean direction for coastal insertion maps (opposite first trail exit)
  let coastalDirX = 0, coastalDirZ = 0;
  const insertionBounds = layout.sectors[0]?.bounds;
  if (layout.coastalInsertion && layout.sectors.length >= 2) {
    const s0 = layout.sectors[0].center, s1 = layout.sectors[1].center;
    const dx = s1[0] - s0[0], dz = s1[1] - s0[1];
    if (Math.abs(dx) >= Math.abs(dz)) coastalDirX = -Math.sign(dx || 1);
    else coastalDirZ = -Math.sign(dz || 1);
  }
  let coastalShoreBuilt = false;

  for (let edgeIdx = 0; edgeIdx < edges.length; edgeIdx++) {
    const edge = edges[edgeIdx];
    const middle = (edge.start + edge.end) / 2;
    const length = edge.end - edge.start;
    if (length < 0.2) continue;

    const alongX = edge.axis === 'z';
    const cx = alongX ? middle : edge.at;
    const cz = alongX ? edge.at : middle;
    const colW = alongX ? length : 2;
    const colD = alongX ? 2 : length;

    // Exact outward unit normal pointing into the non-playable exterior
    let outX = 0, outZ = 0;
    if (alongX) {
      outZ = pointInAnyRect(cx, cz + 1.2, rectangles) ? -1 : 1;
    } else {
      outX = pointInAnyRect(cx + 1.2, cz, rectangles) ? -1 : 1;
    }

    // Preserve exact physical containment collider along the union boundary (Contract #5)
    env.addBoxCollider(cx, cz, colW / 2, colD / 2, Math.max(6, isOrganic ? 6.5 : baseHeight));

    const isCoastalEdge = Boolean(
      layout.coastalInsertion && isOrganic && insertionBounds &&
      ((coastalDirZ !== 0 && alongX && outZ === coastalDirZ && Math.abs(cz - (coastalDirZ > 0 ? insertionBounds.maxZ : insertionBounds.minZ)) < 4 && cx >= insertionBounds.minX - 6 && cx <= insertionBounds.maxX + 6) ||
       (coastalDirX !== 0 && !alongX && outX === coastalDirX && Math.abs(cx - (coastalDirX > 0 ? insertionBounds.maxX : insertionBounds.minX)) < 4 && cz >= insertionBounds.minZ - 6 && cz <= insertionBounds.maxZ + 6))
    );

    if (isCoastalEdge && !coastalShoreBuilt && length >= 40) {
      buildCoastalBeachShoreline(env, edge, outX, outZ, levelConfig);
      coastalShoreBuilt = true;
    }

    if (sculpted) {
      const yaw = Math.atan2(-outX, -outZ), along = alongX ? [1, 0] : [0, 1], street = env.type === 'city' && length > 9, wide = street ? 15 : sculpted === 'wall_desert' ? 15 : 14;
      for (const [from, to] of galleries.length ? wallSpans(galleries, alongX ? 'x' : 'z', edge.at, edge.start, edge.end) : [[edge.start, edge.end]]) {
        const span = to - from, count = Math.max(1, Math.round(span / wide));
        for (let i = 0; i < count; i++) {
          const at = from + (i + .5) * span / count - middle, back = street ? 1.7 : 0;
          modules.push({ piece: street ? ['facade_a', 'facade_c', 'facade_b', 'facade_c'][(edgeIdx * 3 + i) % 4] : sculpted, position: [cx + along[0] * at + outX * back, 0, cz + along[1] * at + outZ * back], yaw, scale: [span / count / wide, 1, 1] });
        }
      }
      if (!isVolcanic) continue;
    }

    // Sculpted biome edge geometry (coastal shoreline stays flat beach sand)
    const segHeight = isCoastalEdge ? 0.24 : baseHeight;
    const bottomHalf = isOrganic ? (isCoastalEdge ? 2.8 : 3.2) : isDesert ? 2.5 : isHive ? 1.85 : isTemple ? 1.95 : isUrban ? 0.9 : 1.15;
    const topHalf = isOrganic ? (isCoastalEdge ? 1.8 : 0.58) : isDesert ? 0.95 : isHive ? 1.25 : isTemple ? 1.05 : isUrban ? 0.65 : 0.95;
    const crestWave = isOrganic ? (isCoastalEdge ? 0.06 : 0.42) : isDesert ? 0.9 : isHive ? 0.55 : isVolcanic || isSnow ? 0.8 : 0;
    const segs = Math.max(1, Math.min(8, Math.round(length / 20)));

    const seg = buildSculptedWallSegment(length + 0.6, segHeight, bottomHalf, topHalf, crestWave, segs);
    if (!alongX) seg.rotateY(Math.PI / 2);
    // Offset natural embankments slightly outward so the combat lane feels open and unboxed
    const outwardShift = isOrganic ? 1.35 : 0;
    seg.translate(cx + outX * outwardShift, segHeight * 0.5 - 0.16, cz + outZ * outwardShift);
    applyTriplanarUV(seg, 5);
    if (!sculpted) wallPieces.push(seg);

    if (isDesert) {
      const midLedge = buildSculptedWallSegment(length, baseHeight * 0.42, 2.95, 1.95, 0.4, segs);
      if (!alongX) midLedge.rotateY(Math.PI / 2);
      midLedge.translate(cx, baseHeight * 0.21, cz);
      applyTriplanarUV(midLedge, 5);
      wallPieces.push(midLedge);
    } else if (isStation || isTemple) {
      const rail = block.clone().scale(alongX ? length : 1.5, 0.28, alongX ? 1.5 : length);
      rail.translate(cx, baseHeight - 0.12, cz);
      trimPieces.push(rail.index ? rail.toNonIndexed() : rail);
    } else if (isUrban) {
      const rail = block.clone().scale(alongX ? length : 0.3, 0.18, alongX ? 0.3 : length);
      rail.translate(cx, baseHeight + 0.35, cz);
      trimPieces.push(rail.index ? rail.toNonIndexed() : rail);
    } else if (isVolcanic) {
      const seam = block.clone().scale(alongX ? length * 0.9 : 2.3, 0.22, alongX ? 2.3 : length * 0.9);
      seam.translate(cx, 0.25, cz);
      trimPieces.push(seam.index ? seam.toNonIndexed() : seam);
    }

    // Place instanced diegetic perimeter features strictly on/outside the boundary line
    const organicStep = layout.sectors.length >= 7 ? 19.5 : 16;
    const step = isOrganic ? (isCoastalEdge ? 34 : organicStep) : isUrban ? 18 : isDesert ? 15 : isHive ? 14 : 14;
    const count = Math.max(isOrganic && !isCoastalEdge && length >= 12 ? 1 : 0, Math.floor(length / step));
    for (let k = 0; k < count && !sculpted; k++) {
      const offset = -length * 0.5 + (k + 0.5) * (length / count);
      const jitterAlong = isOrganic ? Math.sin(edgeIdx * 5.7 + k * 2.9) * Math.min(3.4, step * 0.24) : 0;
      const basePx = alongX ? cx + offset + jitterAlong : cx;
      const basePz = alongX ? cz : cz + offset + jitterAlong;
      const yaw = alongX ? 0 : Math.PI / 2;

      if (isOrganic) {
        // Inner living treeline framing the trail/clearing edge (pushed strictly outward!)
        const seedHash = (edgeIdx * 13 + k * 7) % 11;
        const innerPush = isCoastalEdge ? 2.2 : (2.2 + (seedHash % 3) * 0.9);
        const sc = isCoastalEdge ? (0.95 + (seedHash % 3) * 0.14) : (1.18 + (seedHash % 5) * 0.14);
        const leanX = isCoastalEdge ? outZ * -0.18 : Math.sin(edgeIdx + k * 2.1) * 0.06;
        const leanZ = isCoastalEdge ? outX * 0.18 : Math.cos(edgeIdx * 1.7 + k) * 0.06;
        propEntries.push({
          position: [basePx + outX * innerPush, 0.15, basePz + outZ * innerPush],
          scale: [sc, sc * (1.06 + (k % 3) * 0.14), sc],
          rotation: [leanX, (edgeIdx * 1.1 + k * 1.73), leanZ]
        });

        // Second deeper forest wall row so trails & clearings dissolve into endless woods
        if (!isCoastalEdge && (k + edgeIdx) % 4 === 0) {
          const outerPush = 7.8 + (seedHash % 4) * 1.8;
          const scOuter = 1.38 + (seedHash % 4) * 0.16;
          propEntries.push({
            position: [basePx + outX * outerPush, -0.05, basePz + outZ * outerPush],
            scale: [scOuter, scOuter * 1.24, scOuter],
            rotation: [-leanX * 0.7, (edgeIdx * 2.3 + k * 2.11), -leanZ * 0.7]
          });
        }

        // Mossy boulders & coastal driftwood outcrops hugging the natural boundary
        if ((k + edgeIdx) % 3 === 0) {
          const rockPush = isCoastalEdge ? 1.8 : (1.25 + (seedHash % 3) * 0.55);
          secondaryPropEntries.push({
            position: [basePx + outX * rockPush, isCoastalEdge ? 0.35 : 0.65, basePz + outZ * rockPush],
            scale: [2.2 + (k % 3) * 0.55, (isCoastalEdge ? 0.68 : 1.18) + (k % 2) * 0.45, 2.0 + (edgeIdx % 2) * 0.5],
            rotation: [0.12, (k + edgeIdx) * 0.9, -0.09]
          });
        }
      } else if (isDesert) {
        const h = 4.5 + ((edgeIdx + k * 5) % 5) * 1.4;
        propEntries.push({ position: [basePx + outX * 1.2, h * 0.5, basePz + outZ * 1.2], scale: [2.8, h, 2.6], yaw: (k + edgeIdx) * 0.65 });
      } else if (isHive) {
        propEntries.push({ position: [basePx, 4.2, basePz], scale: [1.3, 1.2 + (k % 3) * 0.16, 1.3], yaw });
        if (k % 2 === 0) {
          secondaryPropEntries.push({ position: [basePx, 5.6, basePz], scale: [0.42, 0.42, 0.42], yaw });
        }
      } else if (isUrban) {
        const h = 11 + ((edgeIdx * 3 + k * 7) % 6) * 2.8;
        propEntries.push({ position: [basePx, h * 0.5, basePz], scale: [alongX ? 12 : 4.2, h, alongX ? 4.2 : 12], yaw: 0 });
        secondaryPropEntries.push({
          position: [basePx, 3.5, basePz], // Street level: shop fronts and signs, the storeys above light their own windows.
          scale: [alongX ? 8.4 : 4.6, 0.34, alongX ? 4.6 : 8.4],
          yaw: 0
        });
      } else if (isStation) {
        propEntries.push({ position: [basePx, baseHeight * 0.5, basePz], scale: [alongX ? 1.1 : 2.9, baseHeight + 0.5, alongX ? 2.9 : 1.1], yaw: 0 });
        secondaryPropEntries.push({ position: [basePx, 3.2, basePz], scale: [alongX ? 5.2 : 2.25, 0.24, alongX ? 2.25 : 5.2], yaw: 0 });
      } else {
        const h = baseHeight + 1.4 + (k % 3) * 0.9;
        propEntries.push({ position: [basePx, h * 0.5, basePz], scale: [2.4, h, 2.4], yaw: isSnow || isVolcanic ? k * 0.7 : 0 });
      }
    }
  }

  // Non-square corner framing inside each non-insertion sector's 4 outer corners.
  // Natural biomes use dense organic tree groves & mossy boulder clusters instead
  // of straight diagonal wall slabs so clearings read as wild open terrain!
  for (const sector of layout.sectors) {
    if (sector.id === 'insertion') continue;
    const cut = sector.cornerCut ?? 18;
    const { minX, maxX, minZ, maxZ } = sector.bounds;
    const [ox, oz] = sector.objective.position;
    const corners = [
      [minX + cut * 0.36, minZ + cut * 0.36, Math.PI * 0.25],
      [maxX - cut * 0.36, minZ + cut * 0.36, -Math.PI * 0.25],
      [maxX - cut * 0.36, maxZ - cut * 0.36, Math.PI * 0.25],
      [minX + cut * 0.36, maxZ - cut * 0.36, -Math.PI * 0.25]
    ];
    for (let ci = 0; ci < corners.length; ci++) {
      const [kx, kz, rot] = corners[ci];
      if (Math.hypot(kx - ox, kz - oz) < cut + 10) continue;
      if (Math.abs(kx - sector.center[0]) < 20 || Math.abs(kz - sector.center[1]) < 20) continue;
      const diagLen = cut * 1.12;
      const diagThick = Math.max(3.6, cut * 0.34);
      const h = isOrganic ? 6.5 : isUrban ? baseHeight + 3.2 : baseHeight + 0.8;

      if (isOrganic) {
        // Organic grove of layered broad trees + mossy boulders forming a rounded clearing edge
        for (const t of [-0.85, 0.85]) {
          const along = t * (diagLen * 0.36);
          const tx = kx + Math.cos(rot) * along;
          const tz = kz - Math.sin(rot) * along;
          const sc = 1.15 + ((sector.index + ci + (t > 0 ? 1 : 0)) % 3) * 0.16;
          propEntries.push({
            position: [tx, 0, tz],
            scale: [sc, sc * 1.2, sc],
            rotation: [t * 0.04, (sector.index * 1.7 + ci * 0.9 + t), -t * 0.03]
          });
          secondaryPropEntries.push({
            position: [tx, 0.78, tz],
            scale: [2.5 + (ci % 2) * 0.5, 1.25 + (t > 0 ? 0.3 : 0), 2.3 + (ci % 2) * 0.45],
            rotation: [0.08, rot + t * 0.6, -0.06]
          });
        }
      } else if (sculpted) {
        // The slab across the corner, seen from the middle of the sector.
        const inX = sector.center[0] - kx, inZ = sector.center[1] - kz, face = Math.sin(rot) * inX + Math.cos(rot) * inZ > 0 ? 1 : -1, forward = diagThick * .45 - 1.1, count = Math.max(1, Math.round(diagLen * .9 / 14));
        for (let i = 0; i < count; i++) {
          const at = ((i + .5) / count - .5) * diagLen * .9;
          modules.push({ piece: sculpted, position: [kx + Math.cos(rot) * at + Math.sin(rot) * face * forward, 0, kz - Math.sin(rot) * at + Math.cos(rot) * face * forward], yaw: rot + (face < 0 ? Math.PI : 0), scale: [diagLen * .9 / count / 14, 1, 1] });
        }
      } else {
        const cornerGeo = buildSculptedWallSegment(diagLen, h, diagThick * 0.55, diagThick * 0.32, crestWaveOf(isOrganic, isDesert, isHive, isVolcanic), 2);
        cornerGeo.rotateY(rot);
        cornerGeo.translate(kx, h * 0.5 - 0.1, kz);
        applyTriplanarUV(cornerGeo, 5);
        wallPieces.push(cornerGeo);
      }
      env.addBoxCollider(kx, kz, diagLen * 0.45, diagThick * 0.45, h, rot);
    }
  }

  if (modules.length) placePerimeter(env, modules, isSnow ? 'snow' : isVolcanic ? 'dust' : null);

  const boundaryMaterial = env.material('battlefield-boundary', {
    color: isSnow ? 0x8ea4b8 : isVolcanic ? 0x332422 : isOrganic ? new THREE.Color(levelConfig.floorColor ?? env.floorMat.color.getHex()).multiplyScalar(0.86).getHex() : env.wallMat.color.getHex(),
    roughness: isOrganic || isDesert || isTemple ? 0.96 : isUrban ? 0.72 : 0.62,
    metalness: isOrganic || isDesert || isTemple ? 0.02 : isStation ? 0.48 : 0.22,
    surface: isOrganic ? 'soil' : isDesert || isTemple ? 'stone' : isHive ? 'chitin' : 'metal'
  });

  if (wallPieces.length) {
    const wallGeo = env.geometry('battlefield-walls', () => mergeGeometries(wallPieces, false));
    wallPieces.forEach(p => p.dispose());
    const wallMesh = env.mesh(wallGeo, boundaryMaterial);
    wallMesh.name = 'battlefield-walls';
    wallMesh.userData.diegeticStyle = diegeticStyle;
    wallMesh.userData.seamlessOrganicPerimeter = isOrganic;
  }

  if (trimPieces.length) {
    const trimMat = isVolcanic
      ? env.material('battlefield-magma-seam', { color: 0xff5a22, emissive: 0xff4510, emissiveIntensity: 0.95, roughness: 0.4 })
      : env.trimMat;
    const trimGeo = env.geometry('battlefield-wall-caps', () => mergeGeometries(trimPieces, false));
    trimPieces.forEach(p => p.dispose());
    const trimMesh = env.mesh(trimGeo, trimMat);
    trimMesh.name = 'battlefield-wall-caps';
    trimMesh.castShadow = false;
  }

  // Emit diegetic biome perimeter instanced dressings (kept low-poly so even
  // lush 9-sector forests stay comfortably inside 500k visible / 1.2M resident tris).
  if (isOrganic && propEntries.length) {
    const rich = env.battlefieldLayout?.strategicMode === true; // The great battles have room for rounder trees.
    const trunkGeo = env.geometry('perimeter-trunk', () => {
      const g = new THREE.CylinderGeometry(0.4, 0.98, 10.8, rich ? 7 : 4, 1, true);
      g.translate(0, 5.2, 0);
      return g;
    });
    const canopyGeo = env.geometry('perimeter-canopy', () => {
      const g = new THREE.IcosahedronGeometry(5.6, rich ? 2 : 0);
      const pos = g.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i), length = Math.hypot(vx, vy, vz);
        g.attributes.normal.setXYZ(i, vx / length, vy / length, vz / length); // Rounded light, same twenty faces.
        // Boughs: three lobes around, a hollow under them, so that the outline is a tree and not a ball.
        const around = Math.atan2(vz, vx), ripple = rich ? 0.86 + 0.17 * Math.sin(around * 3 + vy * 0.5) + 0.12 * Math.sin(around * 5 - vy * 1.1 + 1) + 0.1 * Math.sin(vy * 1.7 + vx) : 0.88 + 0.16 * Math.sin(vx * 1.25 + vz * 1.1);
        const y = vy * ripple * 0.76 + 9.2;
        pos.setXYZ(i, vx * ripple * 1.26, y, vz * ripple * 1.26);
        const yNorm = THREE.MathUtils.clamp((y - 5.5) / 7.5, 0, 1);
        const shade = 0.72 + yNorm * 0.28;
        colors[i * 3] = shade * 0.88;
        colors[i * 3 + 1] = shade;
        colors[i * 3 + 2] = shade * 0.78;
      }
      g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      return g;
    });
    const barkMat = env.materials.get('bark') ?? boundaryMaterial;
    const leafMat = env.materials.get('perimeter-foliage') ?? leafClusters(env.material('perimeter-foliage', { color: env.materials.get('leaf')?.color.getHex() ?? 0x55703f, roughness: 0.92, surface: 'leaf', alphaTest: 0, map: null, normalMap: null, vertexColors: true }));
    createInstancedBatch(env, 'detail-perimeter-trees', trunkGeo, barkMat, propEntries, false);
    createInstancedBatch(env, 'detail-perimeter-canopies', canopyGeo, leafMat, propEntries, false);
    if (secondaryPropEntries.length) {
      const rockGeo = env.geometry('perimeter-boulder', () => new THREE.OctahedronGeometry(1, 0));
      const rockMat = env.materials.get('rock') ?? boundaryMaterial;
      createInstancedBatch(env, 'detail-perimeter-boulders', rockGeo, rockMat, secondaryPropEntries, false);
    }
  } else if (isDesert && propEntries.length) {
    createVariedBatch(env, 'detail-perimeter-canyon-spires', 'crag', boundaryMaterial, propEntries);
  } else if (isHive && propEntries.length) {
    const ribGeo = env.geometry('perimeter-hive-rib', () => new THREE.TorusGeometry(2.6, 0.34, 6, 12, Math.PI));
    createInstancedBatch(env, 'detail-perimeter-hive-ribs', ribGeo, boundaryMaterial, propEntries, false);
    if (secondaryPropEntries.length) {
      const sporeGeo = env.geometry('perimeter-hive-spore', () => new THREE.SphereGeometry(1, 6, 5));
      createInstancedBatch(env, 'detail-perimeter-hive-spores', sporeGeo, env.trimMat, secondaryPropEntries, false);
    }
  } else if (isUrban && propEntries.length) {
    const facadeMat = env.material('perimeter-urban-facade', { color: new THREE.Color(env.wallMat.color.getHex()).multiplyScalar(1.7).getHex(), roughness: 0.68, metalness: 0.25, surface: 'stone' });
    const winMat = env.material('perimeter-urban-windows', { color: 0xfde68a, emissive: levelConfig.accentColor ?? 0xf59e0b, emissiveIntensity: 0.65, roughness: 0.3 });
    if (!facadeMat.userData.windows) { facadeMat.userData.windows = true; lightWindows(facadeMat, levelConfig.accentColor ?? 0xf59e0b, { storey: 2.9, bay: 1.7, lit: 0.34 }); }
    createVariedBatch(env, 'detail-perimeter-urban-facades', 'tower', facadeMat, propEntries);
    if (secondaryPropEntries.length) createInstancedBatch(env, 'detail-perimeter-urban-windows', block, winMat, secondaryPropEntries, false);
  } else if (isStation && propEntries.length) {
    const ribMat = env.material('perimeter-hull-ribs', { color: 0x3b4852, roughness: 0.45, metalness: 0.72, surface: 'metal' });
    createInstancedBatch(env, 'detail-perimeter-hull-ribs', block, ribMat, propEntries, false);
    if (secondaryPropEntries.length) createInstancedBatch(env, 'detail-perimeter-hull-viewports', block, env.trimMat, secondaryPropEntries, false);
  } else if (propEntries.length) {
    createVariedBatch(env, 'detail-perimeter-monoliths', isSnow || isVolcanic ? 'crag' : 'pilaster', boundaryMaterial, propEntries);
  }

  return diegeticStyle;
}

function crestWaveOf(isOrganic, isDesert, isHive, isVolcanic) {
  return isOrganic ? 0.55 : isDesert ? 0.65 : isHive ? 0.45 : isVolcanic ? 0.65 : 0;
}
