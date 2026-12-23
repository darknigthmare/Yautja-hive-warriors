/* Shared support mesh batching; each finished actor owns its buffers. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { finer, getFineness } from './SupportSculpt.js';

export class Assembly {
  constructor(name) { this.name = name; this.parts = new Map(); this.dropped = new Map(); }
  add(geometry, material, position = [0, 0, 0], scale = [1, 1, 1], rotation = [0, 0, 0]) {
    const transform = new THREE.Matrix4().compose(new THREE.Vector3(...position), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(...scale));
    // Corners stay shared: a body costs a quarter of the vertices it had when every triangle owned its three.
    const prepared = geometry.clone(); geometry.dispose();
    if (!prepared.index) prepared.setIndex(Array.from({ length: prepared.attributes.position.count }, (_, i) => i));
    prepared.applyMatrix4(transform);
    if (!this.parts.has(material)) this.parts.set(material, []);
    // Laces, buckles and rivets are under a pixel where the lighter levels are drawn.
    const fineness = getFineness();
    if (fineness < 1) {
      prepared.computeBoundingSphere(); const { radius } = prepared.boundingSphere;
      if (radius < (fineness < .4 ? .075 : .028)) {
        const kept = this.dropped.get(material);
        if (!kept || kept.boundingSphere.radius < radius) { kept?.dispose(); this.dropped.set(material, prepared); } else prepared.dispose();
        return this;
      }
    }
    this.parts.get(material).push(prepared);
    return this;
  }
  box(material, position, size, rounded = false, rotation = [0, 0, 0]) {
    const geometry = rounded ? new RoundedBoxGeometry(1, 1, 1, finer(3, 1), 0.14) : new THREE.BoxGeometry(1, 1, 1);
    return this.add(geometry, material, position, size, rotation);
  }
  sphere(material, position, scale, segments = 28) {
    const radius = Math.max(...scale);
    const widthSegments = radius < 0.08 ? 12 : radius < 0.2 ? 20 : Math.max(24, segments);
    const heightSegments = radius < 0.08 ? 8 : radius < 0.2 ? 12 : 20;
    return this.add(new THREE.SphereGeometry(1, finer(widthSegments, 7), finer(heightSegments, 5)), material, position, scale);
  }
  cylinder(material, position, radii, height, rotation = [0, 0, 0], segments = 24) {
    return this.add(new THREE.CylinderGeometry(radii[0], radii[1], height, finer(Math.max(16, segments), 7)), material, position, [1, 1, 1], rotation);
  }
  bone(material, from, to, radius, endRadius = radius * 0.9, segments = 10) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), direction = b.clone().sub(a);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
    return this.add(new THREE.CylinderGeometry(endRadius, radius, direction.length(), finer(segments, 5)), material, a.clone().add(b).multiplyScalar(0.5).toArray(), [1, 1, 1], new THREE.Euler().setFromQuaternion(quaternion).toArray().slice(0, 3));
  }
  tube(material, points, radius, segments = 20, radialSegments = 10) {
    return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), finer(segments, Math.min(segments, points.length)), radius, finer(radialSegments, 3), false), material);
  }
  finish() {
    const group = new THREE.Group(); group.name = this.name;
    for (const [material, parts] of this.parts) {
      if (!parts.length) parts.push(this.dropped.get(material)); // A surface keeps at least one part at every level.
      const geometry = mergeGeometries(parts, false);
      parts.forEach(part => part.dispose());
      geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.name = `${this.name}-${material.name || 'surface'}`;
      group.add(mesh);
    }
    this.parts.clear(); this.dropped.clear();
    return group;
  }
}

