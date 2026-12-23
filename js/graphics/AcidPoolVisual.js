import * as THREE from 'three';

/* An acid pool is read at a glance: it falls (hollow, flickering ring, harmless), burns (bright notched rim, bubbling
 * heart), then dries up from the edge inwards. What is drawn is exactly what burns, so stepping over the rim is enough. */
export const ACID_POOL = Object.freeze({ radius: 1.8, maxRadius: 2.6, growth: .2, mergeDistance: 1.5, life: 10, armSeconds: .6, dryingSeconds: 2.5, driedScale: .35 });

export function acidPoolRadius(pool) {
  const drying = Math.min(1, Math.max(0, pool.life / ACID_POOL.dryingSeconds));
  return (pool.radius ?? ACID_POOL.radius) * (ACID_POOL.driedScale + (1 - ACID_POOL.driedScale) * drying);
}

/** A pool pushed without an age is already on the ground. */
export const acidPoolBurns = pool => pool.life > 0 && (pool.age ?? Infinity) >= ACID_POOL.armSeconds;

export function createAcidPoolMesh() {
  const geometry = new THREE.CircleGeometry(1, 40); geometry.rotateX(-Math.PI / 2);
  const material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false,
    uniforms: { uTime: { value: 0 }, uArmed: { value: 0 }, uFade: { value: 1 }, uSeed: { value: Math.random() * 40 } },
    vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime,uArmed,uFade,uSeed;varying vec2 vP;
      float cell(vec2 p){vec2 i=floor(p),f=fract(p);float d=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(float(x),float(y)),h=fract(sin(vec2(dot(i+g,vec2(127.1,311.7)),dot(i+g,vec2(269.5,183.3)))+uSeed)*43758.5);d=min(d,length(g+.5+.38*sin(uTime*1.7+6.28*h)-f));}return d;}
      void main(){float r=length(vP),a=atan(vP.y,vP.x);if(r>1.)discard;
        float rim=smoothstep(.8,.86,r),notch=step(.32,fract(a*2.5465+uTime*.12)),bubble=smoothstep(.34,.1,cell(vP*3.2));
        float flicker=mix(.35+.65*step(.5,fract(uTime*7.)),1.,uArmed);
        vec3 color=mix(vec3(.03,.16,.01),vec3(.35,.95,.08),bubble*.75);color=mix(color,mix(vec3(.05,.1,.0),vec3(.85,1.,.25),notch),rim);
        float alpha=mix(mix(.06,.5+.3*bubble,uArmed),.95,rim)*flicker*uFade;gl_FragColor=vec4(color,alpha);}` });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'acid-pool'; mesh.renderOrder = 2; mesh.userData.purelyVisual = true;
  return mesh;
}

export function updateAcidPoolMesh(pool) {
  const uniforms = pool.mesh.material?.uniforms; if (!uniforms?.uArmed) return;
  const falling = Math.min(1, (pool.age ?? ACID_POOL.armSeconds) / ACID_POOL.armSeconds);
  uniforms.uTime.value = pool.age ?? 0; uniforms.uArmed.value = acidPoolBurns(pool) ? 1 : 0; uniforms.uFade.value = Math.min(1, .35 + pool.life / ACID_POOL.dryingSeconds);
  const size = acidPoolRadius(pool) * (.55 + .45 * falling); pool.mesh.scale.set(size, 1, size);
}
