/* Persistent in-world route cues, independent of the HUD. Single chevrons
 * follow the main passage; paired chevrons identify an optional flank. */
import * as THREE from 'three';

/** Painted or inlaid long ago: the marks are chipped, and long runs break up where feet and tracks have passed. */
function worn(mesh) {
  const material = mesh.material = mesh.material.clone(); material.name = 'wayfinding-worn';
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMark;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vMark = (modelMatrix * vec4(position, 1.)).xz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vMark; float markHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float markNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(markHash(i), markHash(i + vec2(1., 0.)), f.x), mix(markHash(i + vec2(0., 1.)), markHash(i + 1.), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float wear = markNoise(vMark / 2.6) * .62 + markNoise(vMark / .32) * .38; if (wear > .56) discard; diffuseColor.rgb *= .62 + .7 * (.56 - wear);`);
  };
  material.customProgramCacheKey = () => 'wayfinding-worn'; mesh.userData.ownsMaterial = true; mesh.geometry.addEventListener('dispose', () => material.dispose());
}

export function buildBattlefieldWayfinding(environment) {
  const layout = environment.battlefieldLayout; if (!layout) return [];
  const positions = [], uvs = [], cues = [];
  const startingHeight = (x, z) => {
    // A route starts on the ground, or on an actually solid support such as
    // the LA helipad. An overhead branch/catwalk is a different walking layer.
    let height = environment.getElevationAt(x, z, 0);
    for (const surface of environment.referenceWalkSurfaces ?? []) {
      if (surface.kind !== 'solid-deck' || !surface.collider.isCollisionActive()) continue;
      const b = surface.bounds;
      if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) continue;
      const top = surface.heightAt(x, z);
      if (Number.isFinite(top)) height = Math.max(height, top);
    }
    return height;
  };
  const followFloor = (start, end, initialY = startingHeight(...start)) => {
    const distance = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const steps = Math.max(1, Math.ceil(distance / .5)); let height = initialY;
    for (let step = 1; step <= steps; step++) {
      const t = step / steps;
      height = environment.getElevationAt(start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t, height);
    }
    return height;
  };
  const quad = (centerX, centerZ, dx, dz, corners, layerY) => {
    const points = corners.map(([side, along]) => {
      const x = centerX + dz * side + dx * along, z = centerZ - dx * side + dz * along;
      return [x, environment.getElevationAt(x, z, layerY) + .045, z];
    });
    // A marking cannot bridge two floors: interpolating a chevron between a
    // deck and its roof creates a tall sheet directly in front of the camera.
    const heights=points.map(point=>point[1]);
    if(Math.max(...heights)-Math.min(...heights)>.65)return;
    for (const index of [0, 2, 1, 0, 3, 2]) { positions.push(...points[index]); uvs.push(points[index][0] / 4, points[index][2] / 4); }
  };
  const chevron = (x, z, dx, dz, layerY) => {
    quad(x, z, dx, dz, [[-1.15, -1], [-.55, -1], [0, .35], [0, 1.05]], layerY);
    quad(x, z, dx, dz, [[1.15, -1], [0, 1.05], [0, .35], [.55, -1]], layerY);
  };
  const ribbon = (start, end, halfWidth = .24) => {
    const dx = end[0] - start[0], dz = end[1] - start[1], length = Math.hypot(dx, dz);
    if (length < .1) return;
    const segments = Math.ceil(length / 2);
    let previous = start, height = startingHeight(...start);
    for (let segment = 0; segment < segments; segment++) {
      const along = length * (segment + .5) / segments, halfLength = length / segments / 2;
      const center = [start[0] + dx / length * along, start[1] + dz / length * along];
      height = followFloor(previous, center, height); previous = center;
      quad(...center, dx / length, dz / length,
        [[-halfWidth, -halfLength], [halfWidth, -halfLength], [halfWidth, halfLength], [-halfWidth, halfLength]], height);
    }
  };
  for (const sector of layout.sectors) {
    const exits = layout.gates.filter(gate => gate.from === sector.id);
    for (const gate of exits) {
      const dx = gate.center[0] - sector.center[0], dz = gate.center[1] - sector.center[1], distance = Math.hypot(dx, dz);
      if (!distance || dx && dz) continue;
      const forwardX = dx / distance, forwardZ = dz / distance, samples = [];
      let previous = sector.center, height = startingHeight(...previous);
      for (let along = 6; along <= Math.min(distance - 3, 100); along += 10) {
        const x = sector.center[0] + forwardX * along, z = sector.center[1] + forwardZ * along;
        height = followFloor(previous, [x, z], height); previous = [x, z];
        chevron(x, z, forwardX, forwardZ, height);
        if (gate.tactical) chevron(x - forwardX * 2.5, z - forwardZ * 2.5, forwardX, forwardZ, height);
        samples.push([x, height + .045, z]);
      }
      cues.push({ sectorId: sector.id, gateId: gate.id, targetSectorId: gate.to,
        kind: gate.tactical ? 'flank' : 'main', symbol: gate.tactical ? 'paired-chevrons' : 'single-chevron', samples });
    }
    // Narrow inlaid approach rails lead from the actual entrance to the
    // objective. The calm observation pocket uses an open-bracket shape; it
    // is not a fake pickup, immunity field or additional HUD marker.
    const plan = sector.planning;
    if (plan && sector.index > 0) {
      for (let index = 1; index < plan.approachTrail.length; index++) ribbon(plan.approachTrail[index - 1], plan.approachTrail[index]);
      const rear = plan.zones.find(zone => zone.kind === 'quiet'), [cx, cz] = rear.center;
      const [dx, dz] = plan.arrival;
      for (const side of [-1, 1]) {
        const x = cx + dz * side * 5.5, z = cz - dx * side * 5.5;
        ribbon([x - dx * 3, z - dz * 3], [x + dx * 3, z + dz * 3], .16);
      }
    }
  }
  if (positions.length) {
    const geometry = environment.geometry('battlefield-wayfinding-floor', () => {
      const result = new THREE.BufferGeometry(); result.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      result.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); result.computeVertexNormals(); return result;
    });
    const material = environment.organic ? environment.material('wayfinding-inlaid-stone', { color: 0xc2b79d, roughness: .98, metalness: 0, surface: 'stone' }) : environment.trimMat;
    const mesh = environment.mesh(geometry, material, [0, 0, 0]); mesh.name = 'battlefield-wayfinding-floor'; worn(mesh); mesh.castShadow = false;
    mesh.userData.physicalRouteCues = cues;
  }
  environment.root.userData.wayfinding = { main: 'single-chevron', flank: 'paired-chevrons', rearObservationPocket: 'open-brackets', objectiveApproach: 'inlaid-rail', cueCount: cues.length, interpretation: 'Original game route markings; human readability remains to be evaluated' };
  return cues;
}
