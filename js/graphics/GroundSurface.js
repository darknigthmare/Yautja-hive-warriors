/* Ground that looks walked on: large patches, wear and puddles painted by the shader in world metres, so that nothing
 * repeats, then small things lying around each hunter. Height never changes here: mounds and trenches belong to BattlefieldRelief. */
import * as THREE from 'three';
import { MIRROR, MIRROR_CODE } from './PlanarMirror.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* first / second: tint of the two patches against the floor's own colour; cover: a layer lying on the first patch; wet: how much the hollows shine; lift: overall value. */
const LOOKS = {
  soil: { first: [1, 1.75, .6], second: [1.35, 1, .72], wet: .75, lift: 1.5, relief: .5, cover: [.05, .068, .022], thick: .75 },
  sand: { first: [1.22, 1.12, .95], second: [.8, .74, .7], wet: 0, lift: 1.15, relief: .35 },
  flags: { first: [.78, 1.12, .7], second: [1.25, 1.2, 1.1], wet: .35, lift: 1.4, relief: .4 },
  resin: { first: [1.3, .9, 1.35], second: [.7, .75, .8], wet: .8, lift: 1.3, relief: .55 },
  street: { first: [1.25, 1.22, 1.15], second: [.66, .66, .72], wet: .7, lift: 1.3, relief: .2 },
  deck: { first: [1.12, 1.12, 1.1], second: [.84, .87, .92], wet: .25, lift: 1.7, relief: .1, lamps: [1, .86, .62] },
  snow: { first: [2.7, 2.72, 2.75], second: [.95, .9, .85], wet: .05, lift: 1.5, relief: .55, cover: [.74, .77, .81], thick: .96, spread: .2 }
};
export const groundLook = (type, cap = null) => cap === 'snow' ? 'snow' : { forest: 'soil', jungle: 'soil', desert: 'sand', temple: 'flags', hive: 'resin', city: 'street', rooftop: 'street' }[type] ?? 'deck';

/** `beside`: the floor a path runs through. Most of its colour is shared, so that patches cross the edge without a seam. */
export function enrichGround(material, look, beside = null) {
  if (!material?.isMeshStandardMaterial || material.userData.ground) return material; material.userData.ground = look;
  const { first, second, wet, lift, relief, cover, thick = .9, spread = 0, lamps } = LOOKS[look], before = Object.hasOwn(material, 'onBeforeCompile') ? material.onBeforeCompile : null, key = Object.hasOwn(material, 'customProgramCacheKey') ? material.customProgramCacheKey() : '', own = beside ? ['r', 'g', 'b'].map(c => 1 + .8 * (beside.color[c] / Math.max(.004, material.color[c]) - 1)) : [1, 1, 1], v = list => `vec3(${list.map(n => n.toFixed(3)).join()})`;
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer);
    Object.assign(shader.uniforms, MIRROR);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGroundAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vGroundAt = (modelMatrix * vec4(position, 1.)).xz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vGroundAt;
${MIRROR_CODE}
      float groundHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      // Value and slope of smooth noise.
      vec3 groundNoise(vec2 p) { vec2 i = floor(p), f = p - i, u = f * f * (3. - 2. * f), d = 6. * f * (1. - f); float a = groundHash(i), b = groundHash(i + vec2(1., 0.)), c = groundHash(i + vec2(0., 1.)), e = groundHash(i + 1.);
        return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + e) * u.x * u.y, d * (vec2(b - a, c - a) + (a - b - c + e) * u.yx)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float groundNear = 1. - smoothstep(18., 70., length(vViewPosition));
        vec3 broad = groundNoise(vGroundAt / 17.), patchy = groundNoise(vGroundAt.yx / 4.7 + broad.x * 2.), grain = groundNoise(vGroundAt / .55) * vec3(1., groundNear, groundNear);
        float firstPatch = smoothstep(${(.5 - spread).toFixed(2)}, ${(.72 - spread).toFixed(2)}, broad.x * .55 + patchy.x * .45 + (grain.x - .5) * .18 * groundNear), secondPatch = smoothstep(.54, .74, (1. - broad.x) * .5 + groundNoise(vGroundAt / 6.3 + 40.).x * .5 + (grain.x - .5) * .16 * groundNear);
        float hollow = smoothstep(.62, .72, (1. - patchy.x) * .6 + (1. - broad.x) * .4) * ${wet.toFixed(2)};
        diffuseColor.rgb *= ${v(own)} * ${lift.toFixed(2)} * mix(mix(vec3(1.), ${v(first)}, firstPatch), ${v(second)}, secondPatch) * (.86 + .28 * mix(.5, grain.x, groundNear)) * (1. - .3 * hollow);${cover ? `
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v(cover)} * (.85 + .3 * grain.x), ${thick.toFixed(2)} * firstPatch);` : ''}`)
      .replace('#include <opaque_fragment>', `{ // Rain-soaked hollows mirror what stands around (Ultra).
        vec3 groundWorld = vec3(vGroundAt.x, cameraPosition.y + vFogRay.y, vGroundAt.y); vec4 mirrored = mirrorAt(groundWorld, (patchy.yz + grain.yz * .3) * .004); float glance = 1. - clamp(abs(normalize(vFogRay).y), 0., 1.);
        outgoingLight = mix(outgoingLight, mirrored.rgb, mirrored.a * smoothstep(.1, .6, hollow) * mix(.25, 1., uMirrorAt.z) * (.05 + .85 * pow(glance, 4.)));
      }
      #include <opaque_fragment>`)
      .replace('#include <emissivemap_fragment>', !lamps ? '#include <emissivemap_fragment>' : `#include <emissivemap_fragment>
        { // Work lights set in the deck: a strip every eighteen metres, and the pool of light around it.
          vec2 bay = vGroundAt / 18., cell = floor(bay), at = (fract(bay) - .5) * 18.; float live = step(.22, groundHash(cell)); if (groundHash(cell + 7.) > .5) at = at.yx;
          float away = length(vec2(max(abs(at.x) - 1.6, 0.), at.y)), strip = smoothstep(.16, .1, max(abs(at.x) - 1.6, abs(at.y))) * live;
          totalEmissiveRadiance += ${v(lamps)} * (strip * 2.2 + diffuseColor.rgb * live * 1.5 / (1. + away * away * .16) * (1. - smoothstep(6., 9., away)));
          // Panels of the deck, six metres wide.
          vec2 seam = abs(fract(vGroundAt / 6. + .5) - .5) * 6.; totalEmissiveRadiance *= 1. - .6 * (1. - smoothstep(.02, .06, min(seam.x, seam.y))) * groundNear; diffuseColor.rgb *= 1. - .55 * (1. - smoothstep(.02, .07, min(seam.x, seam.y))) * groundNear;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n        roughnessFactor = mix(clamp(roughnessFactor + .12 * firstPatch, .04, 1.), .2, hollow * .8);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(mix(normal, normalize(vNormal), hollow * .7) - mat3(viewMatrix) * vec3(patchy.z * .35 + grain.y, 0., patchy.y * .35 + grain.z) * ${relief.toFixed(2)} * .35 * (1. - hollow));`);
  };
  material.customProgramCacheKey = () => `${key}|ground-${look}-${own.map(n => n.toFixed(2)).join()}`; material.needsUpdate = true; return material;
}

/* What lies on the ground, as one little mesh per kind. Colours are in the geometry. */
const paint = (geometry, color, foot = .5) => { const g = geometry.index ? geometry.toNonIndexed() : geometry, tint = new THREE.Color(color), p = g.attributes.position; g.computeBoundingBox(); const top = Math.max(.01, g.boundingBox.max.y); g.deleteAttribute('uv');
  g.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from({ length: p.count * 3 }, (_, i) => tint.toArray()[i % 3] * (foot + (1 - foot) * Math.max(0, p.getY(i / 3 | 0)) / top)), 3)); g.computeVertexNormals(); return g; };
const blade = (turn, lean, height, width, color) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-width, 0, 0, width, 0, 0, 0, height, lean], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(6, 2)); g.rotateY(turn).translate(Math.sin(turn) * .12, 0, Math.cos(turn) * .12); const painted = paint(g, color, .5), n = painted.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); return painted; };
const stone = (x, z, size, color, flat = .6) => paint(new THREE.IcosahedronGeometry(size, 0).scale(1.2, flat, 1).rotateY(x * 9).translate(x, size * flat * .35, z), color);
const slab = (x, z, w, h, d, turn, color) => paint(new THREE.BoxGeometry(w, h, d).rotateY(turn).translate(x, h / 2, z), color, .8);
const PIECES = {
  soil: [() => Array.from({ length: 26 }, (_, i) => blade(i * 2.4, .14 + i % 3 * .1, .3 + i * 7 % 5 * .1, .04, [0x7d9a4a, 0x93ab55, 0xa9b468, 0x6c8a44][i % 4]).translate(Math.sin(i * 2.4) * Math.sqrt(i) * .2, 0, Math.cos(i * 2.4) * Math.sqrt(i) * .2)), () => [stone(0, 0, .22, 0x7d7a68), stone(.4, .2, .12, 0x8d8a76), stone(-.25, .35, .09, 0x6d6a5a)]],
  sand: [() => [stone(0, 0, .2, 0xa98a66), stone(.38, .1, .12, 0xb99a74), stone(-.2, .3, .08, 0x94755a)], () => Array.from({ length: 6 }, (_, i) => blade(i * 2.4, .3, .4 + i % 3 * .12, .03, 0xd2bd7c))],
  flags: [() => [slab(0, 0, .5, .12, .34, .4, 0x9a9c88), slab(.45, .2, .24, .1, .2, 1.1, 0x86887a), stone(-.3, .25, .1, 0x9a9c88)], () => Array.from({ length: 7 }, (_, i) => blade(i * 2.4, .2, .3 + i % 3 * .12, .04, 0xa9c878))],
  resin: [() => [stone(0, 0, .26, 0x5b4557, .5), stone(.36, .16, .17, 0x6d5268, .7), stone(-.26, .3, .12, 0x4d3a4a, .8)], () => [paint(new THREE.TorusGeometry(.42, .06, 4, 9, 3.4).rotateX(-Math.PI / 2).translate(0, .04, 0), 0x6a5066, .8)]],
  street: [() => [slab(0, 0, .42, .16, .28, .5, 0x9b9a94), slab(.4, .18, .2, .12, .18, 1.3, 0x84837e), slab(-.3, .3, .14, .08, .12, .2, 0xa9a69c)], () => [slab(0, 0, .32, .015, .24, .7, 0xc9c4b2), slab(.5, .3, .28, .015, .2, 1.9, 0xb7b2a0)]],
  deck: [() => [slab(0, 0, .5, .05, .16, .4, 0x7f8b92), slab(.3, .3, .12, .12, .12, 1, 0xb07a34)], () => [paint(new THREE.TorusGeometry(.4, .035, 4, 10, 4.2).rotateX(-Math.PI / 2).translate(0, .035, 0), 0x3b444a, .9)]],
  snow: [() => [stone(0, 0, .34, 0xdfe8ee, .4), stone(.42, .15, .2, 0xcfdae2, .5)], () => [stone(0, 0, .2, 0x747b80), stone(.3, .2, .12, 0x868d92)]]
};
export const GROUND_COVER = Object.freeze({ cell: 2.6, reach: 13, perFrame: 90, share: { soil: .8, sand: .4, flags: .45, resin: .5, street: .32, deck: .2, snow: .45 } });
const hash = (x, z, salt) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(salt, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

/** Tufts, stones and debris on the cells around one hunter. A cell always holds the same thing, so nothing swims or pops when it comes back. */
export class GroundCover {
  constructor(environment, look, parent) {
    const { reach } = GROUND_COVER; this.environment = environment; this.look = look; this.side = reach * 2 + 1; this.cells = new Int32Array(this.side * this.side * 2).fill(1 << 30); this.pending = []; this.pose = new THREE.Object3D(); this.centre = null; this.spot = new THREE.Vector3();
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    // A blade of grass is lit alike on both sides.
    this.material.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);'); };
    this.meshes = PIECES[look].map((build, i) => { const parts = build(), geometry = mergeGeometries(parts); parts.forEach(part => part.dispose()); const mesh = new THREE.InstancedMesh(geometry, this.material, this.side * this.side); mesh.name = `ground-cover-${look}-${i}`; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.raycast = () => {}; mesh.userData = { purelyVisual: true };
      const none = new THREE.Matrix4().makeScale(0, 0, 0); for (let n = 0; n < mesh.count; n++) mesh.setMatrixAt(n, none); parent.add(mesh); return mesh; });
  }

  update({ x, z }) {
    const { cell, reach, perFrame } = GROUND_COVER, cx = Math.floor(x / cell), cz = Math.floor(z / cell), { side } = this;
    if (!this.centre || cx !== this.centre[0] || cz !== this.centre[1]) {
      this.centre = [cx, cz]; this.pending.length = 0;
      for (let dx = -reach; dx <= reach; dx++) for (let dz = -reach; dz <= reach; dz++) { const gx = cx + dx, gz = cz + dz, slot = ((gx % side + side) % side) * side + (gz % side + side) % side; if (this.cells[slot * 2] !== gx || this.cells[slot * 2 + 1] !== gz) this.pending.push([gx, gz, slot, dx * dx + dz * dz]); }
      this.pending.sort((a, b) => b[3] - a[3]);
    }
    for (let i = 0; i < perFrame && this.pending.length; i++) this._fill(...this.pending.pop());
  }

  _fill(gx, gz, slot) {
    const { cell, share } = GROUND_COVER, { environment: env, pose } = this; this.cells[slot * 2] = gx; this.cells[slot * 2 + 1] = gz;
    const x = (gx + .15 + hash(gx, gz, 1) * .7) * cell, z = (gz + .15 + hash(gx, gz, 2) * .7) * cell, kind = hash(gx, gz, 3) < .68 ? 0 : 1;
    // Only on bare ground, level or not: not under a building, not on a ramp, not on the landing pad.
    const y = env.relief?.heightAt(x, z) || 0;
    const pad = env.battlefieldLayout?.sectors?.[0]?.center ?? [0, 0];
    const lies = hash(gx, gz, 4) < share[this.look] && Math.hypot(x - pad[0], z - pad[1]) > 11 && Math.abs(env.getElevationAt(x, z, y) - y) < .02 && (env.navigation?.canStand?.(this.spot.set(x, y, z), .35) ?? true);
    this.meshes.forEach((mesh, i) => { const size = lies && i === kind ? .75 + hash(gx, gz, 5) * .8 : 0; pose.position.set(x, y, z); pose.rotation.y = hash(gx, gz, 6) * 6.283; pose.scale.setScalar(size); pose.updateMatrix(); mesh.setMatrixAt(slot, pose.matrix); mesh.instanceMatrix.needsUpdate = true; });
  }

  dispose() { for (const mesh of this.meshes) { mesh.removeFromParent(); mesh.geometry.dispose(); mesh.dispose(); } this.material.dispose(); }
}
