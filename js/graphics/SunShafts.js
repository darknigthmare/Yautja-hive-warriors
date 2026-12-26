/* Volumetric sunlight (High and Ultra): the sun's shadow map is walked along each view ray at half resolution, so beams
 * appear between trunks, frames and bodies. Needs the depth the ambient occlusion pass has already drawn. */
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const MARCH = /* glsl */`
#include <packing>
uniform sampler2D tDepth, tShadow; uniform mat4 uToWorld, uToShadow; uniform vec3 uEye, uSun; uniform vec4 uAir; varying vec2 vUv;
void main() {
  vec4 far = uToWorld * vec4( vUv * 2.0 - 1.0, texture2D( tDepth, vUv ).x * 2.0 - 1.0, 1.0 ); vec3 ray = far.xyz / far.w - uEye;
  float reach = min( length( ray ), uAir.y ); ray = normalize( ray );
  float noise = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ), stride = reach / float( STEPS ), light = 0.0;
  for ( int i = 0; i < STEPS; i ++ ) {
    vec3 at = uEye + ray * ( ( float( i ) + noise ) * stride ); vec3 s = ( uToShadow * vec4( at, 1.0 ) ).xyz;
    vec2 off = s.xy * 2.0 - 1.0; float inside = 1.0 - smoothstep( 0.25, 1.0, dot( off, off ) ); if ( inside <= 0.0 || s.z > 1.0 ) continue; // Fades out in a round, never at the edge of the map.
    light += step( s.z - 0.0008, unpackRGBAToDepth( texture2D( tShadow, s.xy ) ) ) * inside * exp( - max( 0.0, at.y ) * uAir.z );
  }
  float c = dot( ray, uSun ), phase = 0.3 / pow( 1.36 - 1.2 * c, 1.5 ) - 0.03;
  gl_FragColor = vec4( vec3( light * stride * phase * uAir.x ), 1.0 );
}`;
const BLEND = /* glsl */`
uniform sampler2D tDiffuse, tLight; uniform vec2 uTexel; uniform vec3 uColor; varying vec2 vUv;
void main() { // The jitter repeats every four pixels: a four by four blur removes it.
  float light = 0.0; for ( int x = 0; x < 4; x ++ ) for ( int y = 0; y < 4; y ++ ) light += texture2D( tLight, vUv + ( vec2( float( x ), float( y ) ) - 1.5 ) * uTexel ).r;
  vec4 base = texture2D( tDiffuse, vUv ); gl_FragColor = vec4( base.rgb + uColor * light / 16.0, base.a );
}`;

export class SunShaftPass extends Pass {
  constructor(camera, light, depthTexture, steps = 20) {
    super(); this.camera = camera; this.light = light; this.air = { strength: 0, reach: 70, thin: .05, color: new THREE.Color(1, 1, 1) };
    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }); this.quad = new FullScreenQuad();
    this.march = new THREE.ShaderMaterial({ defines: { STEPS: steps }, vertexShader: VERTEX, fragmentShader: MARCH, depthTest: false, depthWrite: false,
      uniforms: { tDepth: { value: depthTexture }, tShadow: { value: null }, uToWorld: { value: new THREE.Matrix4() }, uToShadow: { value: light.shadow.matrix }, uEye: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3() }, uAir: { value: new THREE.Vector4() } } });
    this.blend = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: BLEND, depthTest: false, depthWrite: false, uniforms: { tDiffuse: { value: null }, tLight: { value: this.target.texture }, uTexel: { value: new THREE.Vector2() }, uColor: { value: this.air.color } } });
  }

  setSize(width, height) { const w = Math.max(1, width >> 1), h = Math.max(1, height >> 1); this.target.setSize(w, h); this.blend.uniforms.uTexel.value.set(1 / w, 1 / h); }

  render(renderer, writeBuffer, readBuffer) {
    const { march, blend, camera, light, air } = this, shadow = light.shadow.map?.texture, u = march.uniforms, lit = Boolean(shadow) && air.strength > .001;
    if (lit) {
      u.tShadow.value = shadow; u.uToWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); u.uEye.value.setFromMatrixPosition(camera.matrixWorld);
      u.uSun.value.copy(light.position).sub(light.target.position).normalize(); u.uAir.value.set(air.strength, air.reach, air.thin, 0);
    }
    renderer.setRenderTarget(this.target);
    if (lit) { this.quad.material = march; this.quad.render(renderer); } else renderer.clear();
    blend.uniforms.tDiffuse.value = readBuffer.texture; this.quad.material = blend;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
  }

  dispose() { this.target.dispose(); this.march.dispose(); this.blend.dispose(); this.quad.dispose(); }
}
