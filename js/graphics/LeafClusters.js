/* Foliage out of a handful of faces: the crown keeps its few triangles and the shader breaks it into clumps of leaves.
 * Each clump turns its own way to the light, the gaps between clumps darken, and the outline is nibbled away where the
 * crown is seen edge-on. Nothing is added to the scene: same geometry, same draw. */
export function leafClusters(material, { size = 1.15, ragged = 1 } = {}) {
  const before = material.onBeforeCompile?.bind(material), key = material.customProgramCacheKey?.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before?.(shader, renderer);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLeafAt;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 leafAt = vec4(position, 1.);
          #ifdef USE_INSTANCING
          leafAt = instanceMatrix * leafAt;
          #endif
          vLeafAt = (modelMatrix * leafAt).xyz; }`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLeafAt;
      vec3 leafHash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      // Nearest clump: xyz points out of it, w is how far from its heart.
      vec4 leafClump(vec3 at) { vec3 base = floor(at - .5); vec4 best = vec4(0., 1., 0., 9.);
        for (int i = 0; i < 8; i++) { vec3 cell = base + vec3(float(i & 1), float((i >> 1) & 1), float((i >> 2) & 1)), d = at - cell - .2 - .6 * leafHash(cell); float l = dot(d, d); if (l < best.w) best = vec4(d, l); }
        return vec4(best.xyz, sqrt(best.w)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 leafBig = leafClump(vLeafAt / ${size.toFixed(2)}), leafSmall = leafClump((vLeafAt.yzx + leafBig.xyz * .4 + vLeafAt * .37) / ${(size * .36).toFixed(3)});
        float leafFar = smoothstep(60., 170., length(vViewPosition)), leafEdge = abs(dot(normalize(vNormal), normalize(vViewPosition)));
        if (leafEdge < ${ragged.toFixed(2)} * (leafBig.w * .75 + leafSmall.w * .55) * (1. - leafFar * .7)) discard;
        diffuseColor.rgb *= mix(1.32 - .62 * leafBig.w - .5 * leafSmall.w * (1. - leafFar), .92, leafFar * .5) * (.86 + .28 * leafHash(floor(vLeafAt / ${(size * 4).toFixed(2)})));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + mat3(viewMatrix) * (leafBig.xyz * .95 + leafSmall.xyz * .7 * (1. - leafFar)));`);
  };
  material.customProgramCacheKey = () => `${key?.() ?? ''}|leaves-${size}-${ragged}`;
  return material;
}
