/* One real planar reflection (Ultra, solo): the scene drawn again from under the nearest water, or under a rain-soaked street.
 * Water and puddles read it with their own waves; everything else keeps reflecting the sky probe. */
import * as THREE from 'three';

export const MIRROR = Object.freeze({ uMirror: { value: null }, uMirrorMatrix: { value: new THREE.Matrix4() }, uMirrorAt: { value: new THREE.Vector3() } }); // strength, height of the plane, how wet the ground is
export const MIRROR_CODE = /* glsl */`
uniform sampler2D uMirror; uniform mat4 uMirrorMatrix; uniform vec3 uMirrorAt;
// The reflected colour, and how much of it there is here.
vec4 mirrorAt( vec3 world, vec2 slope ) {
  if ( uMirrorAt.x <= 0.0 || abs( world.y - uMirrorAt.y ) > 0.45 ) return vec4( 0.0 );
  vec4 p = uMirrorMatrix * vec4( world.x, uMirrorAt.y, world.z, 1.0 ); vec2 uv = p.xy / p.w + slope;
  return vec4( texture2D( uMirror, clamp( uv, 0.002, 0.998 ) ).rgb, uMirrorAt.x );
}`;

const plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), sphere = new THREE.Sphere(), look = new THREE.Vector3(), eye = new THREE.Vector3(), up = new THREE.Vector3();
export class PlanarMirror {
  constructor() { this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 0 }); this.camera = new THREE.PerspectiveCamera(); this.waters = []; this.scan = 0; MIRROR.uMirror.value = this.target.texture; }

  /** Height of the plane worth reflecting from here, or null. */
  choose(scene, camera, wetGround, step) {
    if ((this.scan -= step) <= 0) { this.scan = 2; this.waters.length = 0; scene.traverse(node => { if (node.isMesh && node.material?.userData?.water && node.material.userData.water.kind !== 'fall') this.waters.push(node); }); }
    let best = null, near = 55;
    for (const mesh of this.waters) {
      let shown = Boolean(mesh.parent); for (let node = mesh; node && shown; node = node.parent) shown = node.visible; if (!shown) continue;
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere(); sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(mesh.matrixWorld);
      const distance = Math.max(0, sphere.center.distanceTo(camera.position) - sphere.radius); if (distance < near && sphere.center.y < camera.position.y) { near = distance; best = mesh.matrixWorld.elements[13]; }
    }
    return best ?? (wetGround ? 0 : null);
  }

  render(renderer, scene, camera, height, width, tall, wetness = 0) {
    const mirror = this.camera, w = Math.max(1, width >> 1), h = Math.max(1, tall >> 1); if (this.target.width !== w || this.target.height !== h) this.target.setSize(w, h);
    camera.updateMatrixWorld(); eye.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(look); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    mirror.position.set(eye.x, 2 * height - eye.y, eye.z); mirror.up.set(up.x, -up.y, up.z);
    mirror.lookAt(mirror.position.x + look.x, mirror.position.y - look.y, mirror.position.z + look.z); mirror.projectionMatrix.copy(camera.projectionMatrix); mirror.updateMatrixWorld(); mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
    MIRROR.uMirrorMatrix.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
    // Near plane laid on the water (Lengyel), so that nothing below it is reflected.
    plane.set(up.set(0, 1, 0), -height - .02).applyMatrix4(mirror.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = mirror.projectionMatrix.elements; q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(q)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    const shadows = renderer.shadowMap.autoUpdate, before = renderer.getRenderTarget(), hidden = this.waters.filter(mesh => mesh.visible); renderer.shadowMap.autoUpdate = false; MIRROR.uMirrorAt.value.x = 0; for (const mesh of hidden) mesh.visible = false;
    try { renderer.setRenderTarget(this.target); renderer.clear(); renderer.render(scene, mirror); }
    finally { for (const mesh of hidden) mesh.visible = true; renderer.shadowMap.autoUpdate = shadows; renderer.setRenderTarget(before); }
    MIRROR.uMirrorAt.value.set(1, height, wetness);
  }

  dispose() { this.target.dispose(); this.waters.length = 0; MIRROR.uMirror.value = null; MIRROR.uMirrorAt.value.x = 0; }
}
export const noMirror = () => { MIRROR.uMirrorAt.value.x = 0; };
