/* Diegetic biome-crafted perimeters and non-square polygonal floors.
 * Replaces greybox boundary walls with natural embankments, canyon cliffs,
 * biomechanical hive ribs, temple masonry, urban facades, and armored bulkheads.
 * Every geometry & material is owned by EnvironmentManager for single disposal. */
import * as THREE from 'three';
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

/**
 * Builds a non-square chamfered/organic polygonal floor mesh in local sector
 * coordinates (centered at [0,0] for placement at sector.center).
 */
export function buildPolygonalSectorFloorGeometry(sector) {
  const [cx, cz] = sector.center;
  const points = sector.footprint;
  if (!Array.isArray(points) || points.length < 3) {
    const width = sector.bounds.maxX - sector.bounds.minX;
    const depth = sector.bounds.maxZ - sector.bounds.minZ;
    const plane = new THREE.PlaneGeometry(width, depth, 12, 12);
    plane.rotateX(-Math.PI / 2);
    projectGroundUV(plane);
    plane.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: plane.attributes.position.count * 3 }, () => 0.87), 3));
    return plane;
  }
  const shape = new THREE.Shape();
  // Plane rotates -PI/2 around X: (x, y) -> (x, 0, -y), so feed (px - cx, -(pz - cz))
  points.forEach(([px, pz], idx) => {
    const sx = px - cx;
    const sy = -(pz - cz);
    if (idx === 0) shape.moveTo(sx, sy);
    else shape.lineTo(sx, sy);
  });
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape, 1);
  geometry.rotateX(-Math.PI / 2);
  projectGroundUV(geometry);
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const x = geometry.attributes.position.getX(i);
    const z = geometry.attributes.position.getZ(i);
    const shade = 0.84 + Math.sin(x * 0.08 + z * 0.07) * 0.04;
    colors[i * 3] = shade;
    colors[i * 3 + 1] = shade;
    colors[i * 3 + 2] = shade;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Creates a tapered, non-box extruded trapezoidal/organic wall segment along X
 * of given length so no perimeter looks like a flat rectangular prototype slab.
 */
function buildSculptedWallSegment(length, height, bottomHalf, topHalf, crestWave = 0, segments = 4) {
  const segCount = Math.max(1, segments);
  const geo = new THREE.BoxGeometry(length, height, bottomHalf * 2, segCount, 1, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const tY = (y + height * 0.5) / height; // 0 at base, 1 at crest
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
 * Replaces flat greybox walls with diegetic biome-matched perimeters + sculpted
 * non-square corner masses while preserving watertight physical union colliders.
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

  const baseHeight = isOrganic ? 5.2 : isDesert ? 6.8 : isHive ? 7.8 : isUrban ? 2.4 : isStation ? 7.2 : 6.6;
  const wallPieces = [];
  const trimPieces = [];
  const propEntries = [];
  const secondaryPropEntries = [];
  const block = env.geometry('beveled-box', beveledBlockGeometry);

  const rectangles = [
    ...layout.sectors.map(sector => sector.bounds),
    ...layout.corridors.map(corridor => corridor.bounds)
  ];
  const edges = battlefieldUnionBoundary(rectangles);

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

    // Preserve exact physical containment collider along the union boundary
    env.addBoxCollider(cx, cz, colW / 2, colD / 2, Math.max(6, baseHeight));

    // Build sculpted, non-box diegetic edge geometry
    const bottomHalf = isOrganic ? 2.15 : isDesert ? 2.3 : isHive ? 1.85 : isTemple ? 1.95 : isUrban ? 0.9 : 1.15;
    const topHalf = isOrganic ? 0.72 : isDesert ? 0.95 : isHive ? 1.25 : isTemple ? 1.05 : isUrban ? 0.65 : 0.95;
    const crestWave = isOrganic ? 0.95 : isDesert ? 0.85 : isHive ? 0.55 : isVolcanic || isSnow ? 0.8 : 0;
    const segs = Math.max(1, Math.min(8, Math.round(length / 22)));

    const seg = buildSculptedWallSegment(length + 0.4, baseHeight, bottomHalf, topHalf, crestWave, segs);
    if (!alongX) seg.rotateY(Math.PI / 2);
    seg.translate(cx, baseHeight * 0.5 - 0.15, cz);
    applyTriplanarUV(seg, 5);
    wallPieces.push(seg);

    // Secondary stepped ledges / cornices / rails (architectural detail, never a flat slab)
    if (isDesert) {
      const midLedge = buildSculptedWallSegment(length, baseHeight * 0.42, 2.75, 1.85, 0.35, segs);
      if (!alongX) midLedge.rotateY(Math.PI / 2);
      midLedge.translate(cx, baseHeight * 0.21, cz);
      applyTriplanarUV(midLedge, 5);
      wallPieces.push(midLedge);
    } else if (isStation || isTemple) {
      const rail = block.clone().scale(alongX ? length : 1.5, 0.28, alongX ? 1.5 : length);
      rail.translate(cx, baseHeight - 0.12, cz);
      trimPieces.push(rail.index ? rail.toNonIndexed() : rail);
    } else if (isUrban) {
      // Parapet steel rail along street/rooftop barrier
      const rail = block.clone().scale(alongX ? length : 0.3, 0.18, alongX ? 0.3 : length);
      rail.translate(cx, baseHeight + 0.35, cz);
      trimPieces.push(rail.index ? rail.toNonIndexed() : rail);
    } else if (isVolcanic) {
      // Glowing magma seam along caldera cliff base
      const seam = block.clone().scale(alongX ? length * 0.9 : 2.3, 0.22, alongX ? 2.3 : length * 0.9);
      seam.translate(cx, 0.25, cz);
      trimPieces.push(seam.index ? seam.toNonIndexed() : seam);
    }

    // Place instanced diegetic perimeter features along the segment (strictly outside/on the wall line)
    const step = isOrganic ? 26 : isUrban ? 18 : isDesert ? 16 : isHive ? 14 : 14;
    const count = Math.floor(length / step);
    for (let k = 0; k < count; k++) {
      const offset = -length * 0.5 + (k + 0.5) * (length / count);
      const px = alongX ? cx + offset : cx;
      const pz = alongX ? cz : cz + offset;
      const yaw = alongX ? 0 : Math.PI / 2;

      if (isOrganic) {
        // Living treeline + boulders crowning the embankment
        const sc = 0.85 + ((edgeIdx * 7 + k * 3) % 5) * 0.12;
        propEntries.push({ position: [px, 1.4, pz], scale: [sc, sc * 1.15, sc], yaw: (edgeIdx + k) * 1.37 });
        if ((k + edgeIdx) % 2 === 0) {
          secondaryPropEntries.push({
            position: [px, 0.85, pz],
            scale: [1.9 + (k % 3) * 0.45, 1.35 + (k % 2) * 0.4, 1.7 + (edgeIdx % 2) * 0.4],
            rotation: [0.1, (k + edgeIdx) * 0.9, -0.08]
          });
        }
      } else if (isDesert) {
        // Eroded sandstone monoliths & scree rock formations
        const h = 4.5 + ((edgeIdx + k * 5) % 5) * 1.4;
        propEntries.push({ position: [px, h * 0.5, pz], scale: [2.6, h, 2.4], yaw: (k + edgeIdx) * 0.65 });
      } else if (isHive) {
        // Curving biomechanical resin ribs arching over the cavern rim
        propEntries.push({ position: [px, 4.2, pz], scale: [1.3, 1.2 + (k % 3) * 0.16, 1.3], yaw });
        if (k % 2 === 0) {
          secondaryPropEntries.push({ position: [px, 5.6, pz], scale: [0.42, 0.42, 0.42], yaw });
        }
      } else if (isUrban) {
        // Recessed multi-story surrounding urban building blocks & glowing window bands
        const h = 11 + ((edgeIdx * 3 + k * 7) % 6) * 2.8;
        propEntries.push({ position: [px, h * 0.5, pz], scale: [alongX ? 12 : 4.2, h, alongX ? 4.2 : 12], yaw: 0 });
        secondaryPropEntries.push({
          position: [px, h * 0.62, pz],
          scale: [alongX ? 9.6 : 4.35, 0.65, alongX ? 4.35 : 9.6],
          yaw: 0
        });
      } else if (isStation) {
        // Structural angled bulkhead rib gantries + glowing deck status strips
        propEntries.push({ position: [px, baseHeight * 0.5, pz], scale: [alongX ? 1.1 : 2.9, baseHeight + 0.5, alongX ? 2.9 : 1.1], yaw: 0 });
        secondaryPropEntries.push({ position: [px, 3.2, pz], scale: [alongX ? 5.2 : 2.25, 0.24, alongX ? 2.25 : 5.2], yaw: 0 });
      } else {
        // Temple / glacial / volcanic perimeter monolith pilasters
        const h = baseHeight + 1.4 + (k % 3) * 0.9;
        propEntries.push({ position: [px, h * 0.5, pz], scale: [2.4, h, 2.4], yaw: isSnow || isVolcanic ? k * 0.7 : 0 });
      }
    }
  }

  // Sculpted non-square corner masses inside each sector's 4 outer corners
  // (strictly clear of corridor axes & objectives, giving rooms authentic non-box silhouettes!)
  for (const sector of layout.sectors) {
    if (sector.id === 'insertion') continue; // Keep insertion reference landmarks 100% untouched
    const cut = sector.cornerCut ?? 18;
    const { minX, maxX, minZ, maxZ } = sector.bounds;
    const [ox, oz] = sector.objective.position;
    const corners = [
      [minX + cut * 0.36, minZ + cut * 0.36, Math.PI * 0.25],
      [maxX - cut * 0.36, minZ + cut * 0.36, -Math.PI * 0.25],
      [maxX - cut * 0.36, maxZ - cut * 0.36, Math.PI * 0.25],
      [minX + cut * 0.36, maxZ - cut * 0.36, -Math.PI * 0.25]
    ];
    for (const [kx, kz, rot] of corners) {
      // Never intrude near the objective or corridor axis centerlines
      if (Math.hypot(kx - ox, kz - oz) < cut + 10) continue;
      if (Math.abs(kx - sector.center[0]) < 20 || Math.abs(kz - sector.center[1]) < 20) continue;
      const diagLen = cut * 1.12;
      const diagThick = Math.max(3.6, cut * 0.34);
      const h = isUrban ? baseHeight + 3.2 : baseHeight + 0.8;
      const cornerGeo = buildSculptedWallSegment(diagLen, h, diagThick * 0.55, diagThick * 0.32, crestWaveOf(isOrganic, isDesert, isHive, isVolcanic), 2);
      cornerGeo.rotateY(rot);
      cornerGeo.translate(kx, h * 0.5 - 0.1, kz);
      applyTriplanarUV(cornerGeo, 5);
      wallPieces.push(cornerGeo);
      env.addBoxCollider(kx, kz, diagLen * 0.45, diagThick * 0.45, h, rot);
    }
  }

  const boundaryMaterial = env.material('battlefield-boundary', {
    color: isSnow ? 0x8ea4b8 : isVolcanic ? 0x332422 : env.wallMat.color.getHex(),
    roughness: isOrganic || isDesert || isTemple ? 0.95 : isUrban ? 0.72 : 0.62,
    metalness: isOrganic || isDesert || isTemple ? 0.03 : isStation ? 0.48 : 0.22,
    surface: isOrganic || isDesert || isTemple ? 'stone' : isHive ? 'chitin' : 'metal'
  });

  if (wallPieces.length) {
    const wallGeo = env.geometry('battlefield-walls', () => mergeGeometries(wallPieces, false));
    wallPieces.forEach(p => p.dispose());
    const wallMesh = env.mesh(wallGeo, boundaryMaterial);
    wallMesh.name = 'battlefield-walls';
    wallMesh.userData.diegeticStyle = diegeticStyle;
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

  // Emit diegetic biome perimeter instanced dressings (dedicated low-poly silhouettes
  // so 4–9 sector maps stay well inside the 500k visible / 1.2M resident triangle budget)
  if (isOrganic && propEntries.length) {
    const trunkGeo = env.geometry('perimeter-trunk', () => {
      const g = new THREE.CylinderGeometry(0.42, 0.88, 9.2, 5, 1, true);
      g.translate(0, 4.4, 0);
      return g;
    });
    const canopyGeo = env.geometry('perimeter-canopy', () => {
      const g = new THREE.IcosahedronGeometry(3.8, 0);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        const ripple = 0.9 + 0.14 * Math.sin(vx * 1.4 + vz * 1.1);
        pos.setXYZ(i, vx * ripple * 1.16, vy * ripple * 0.78 + 8.4, vz * ripple * 1.16);
      }
      g.computeVertexNormals();
      return g;
    });
    const barkMat = env.materials.get('bark') ?? boundaryMaterial;
    const leafMat = env.materials.get('leaf') ?? env.material('perimeter-foliage', { color: 0x395133, roughness: 0.92, surface: 'leaf' });
    createInstancedBatch(env, 'detail-perimeter-trees', trunkGeo, barkMat, propEntries, false);
    createInstancedBatch(env, 'detail-perimeter-canopies', canopyGeo, leafMat, propEntries, false);
    if (secondaryPropEntries.length) {
      const rockGeo = env.geometry('perimeter-boulder', () => new THREE.OctahedronGeometry(1, 0));
      const rockMat = env.materials.get('rock') ?? boundaryMaterial;
      createInstancedBatch(env, 'detail-perimeter-boulders', rockGeo, rockMat, secondaryPropEntries, false);
    }
  } else if (isDesert && propEntries.length) {
    const spireGeo = env.geometry('perimeter-canyon-spire', () => new THREE.CylinderGeometry(0.55, 1.0, 1, 7));
    createInstancedBatch(env, 'detail-perimeter-canyon-spires', spireGeo, boundaryMaterial, propEntries, false);
  } else if (isHive && propEntries.length) {
    const ribGeo = env.geometry('perimeter-hive-rib', () => new THREE.TorusGeometry(2.6, 0.34, 6, 12, Math.PI));
    createInstancedBatch(env, 'detail-perimeter-hive-ribs', ribGeo, boundaryMaterial, propEntries, false);
    if (secondaryPropEntries.length) {
      const sporeGeo = env.geometry('perimeter-hive-spore', () => new THREE.SphereGeometry(1, 6, 5));
      createInstancedBatch(env, 'detail-perimeter-hive-spores', sporeGeo, env.trimMat, secondaryPropEntries, false);
    }
  } else if (isUrban && propEntries.length) {
    const facadeMat = env.material('perimeter-urban-facade', { color: new THREE.Color(env.wallMat.color.getHex()).multiplyScalar(0.85).getHex(), roughness: 0.68, metalness: 0.25, surface: 'stone' });
    const winMat = env.material('perimeter-urban-windows', { color: 0xfde68a, emissive: levelConfig.accentColor ?? 0xf59e0b, emissiveIntensity: 0.65, roughness: 0.3 });
    createInstancedBatch(env, 'detail-perimeter-urban-facades', block, facadeMat, propEntries, false);
    if (secondaryPropEntries.length) createInstancedBatch(env, 'detail-perimeter-urban-windows', block, winMat, secondaryPropEntries, false);
  } else if (isStation && propEntries.length) {
    const ribMat = env.material('perimeter-hull-ribs', { color: 0x3b4852, roughness: 0.45, metalness: 0.72, surface: 'metal' });
    createInstancedBatch(env, 'detail-perimeter-hull-ribs', block, ribMat, propEntries, false);
    if (secondaryPropEntries.length) createInstancedBatch(env, 'detail-perimeter-hull-viewports', block, env.trimMat, secondaryPropEntries, false);
  } else if (propEntries.length) {
    const monoGeo = isSnow || isVolcanic
      ? env.geometry('perimeter-crag-spire', () => new THREE.ConeGeometry(0.75, 1, 6))
      : env.geometry('perimeter-temple-pilaster', () => new THREE.CylinderGeometry(0.55, 0.82, 1, 4));
    createInstancedBatch(env, 'detail-perimeter-monoliths', monoGeo, boundaryMaterial, propEntries, false);
  }

  return diegeticStyle;
}

function crestWaveOf(isOrganic, isDesert, isHive, isVolcanic) {
  return isOrganic ? 0.75 : isDesert ? 0.65 : isHive ? 0.45 : isVolcanic ? 0.65 : 0;
}
