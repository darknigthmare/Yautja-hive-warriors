/* Light inside living matter, for the sculpted bodies, the eggs and the leaves. An approximation in two terms, without a
 * second pass: light bends past the terminator of flesh and comes out tinted by what lies under the skin, and it crosses
 * the thin edges when the sun stands behind them. Metal, glass and dark plates let nothing through. */

/* under: tint of the light once inside. wrap: how far past the terminator. through: against the light.
 * skin: share kept by what does not look like bare skin (cloth, plates), when the body wears some. */
export const LIVING = Object.freeze({
  human: { under: [1, .34, .2], wrap: 1.1, through: .9, skin: .12 },
  hunter: { under: [1, .5, .28], wrap: .9, through: .8, skin: .4 },
  shell: { under: [.75, .62, .36], wrap: .4, through: 1.1, skin: 1 }, // The dark carapace shows it on its thin parts only.
  pale: { under: [1, .52, .42], wrap: 1.2, through: 1.3, skin: 1 },
  egg: { under: [1, .56, .26], wrap: 1.2, through: 2.2, skin: 1 },
  milk: { under: [.86, .9, 1], wrap: .8, through: .5, skin: .5 }, // Silicone over an artificial frame.
  leaf: { under: [.72, 1, .24], wrap: .8, through: 1.9, skin: 1 }
});
const PALE = new Set(['neomorph', 'offspring', 'engineer', 'chestburster', 'trilobite', 'praetomorph', 'facehugger']);
/** What a sculpted body is made of, from the name of its kind. */
export function livingMatter(kind = '') {
  const name = String(kind).split('~')[0];
  if (PALE.has(name)) return 'pale'; if (name === 'egg') return 'egg'; if (name === 'synthetic' || name === 'working_joe') return 'milk';
  if (name === 'yautja' || name === 'yautja_officer') return 'hunter';
  if (/^(gear:|marine|smartgunner|flametrooper|medic|commtech|sniper|sadar|exosuit)/.test(name)) return 'human';
  return /^(fauna-|prey-|hound|kalisk|vydrach)/.test(name) ? 'hunter' : 'shell';
}

const light = ({ under, wrap, through, skin }) => `#include <aomap_fragment>
  #if NUM_DIR_LIGHTS > 0
  { vec3 sunAt = directionalLights[0].direction, eyeAt = normalize(vViewPosition); float ndl = dot(normal, sunAt), facing = saturate(dot(normal, eyeAt)), against = saturate(-dot(eyeAt, sunAt));
    float bare = ${skin >= 1 ? '1.' : `mix(${skin.toFixed(2)}, 1., smoothstep(1.12, 1.4, diffuseColor.r / max(diffuseColor.g, .004)))`} * (1. - smoothstep(.15, .6, metalnessFactor));
    float bent = saturate((ndl + .45) / 1.45) - saturate(ndl), crossed = pow(against, 2.5) * pow(1. - facing, 1.6) * saturate(ndl + 1.2);
    float amount = bare * (bent * ${wrap.toFixed(2)} + crossed * ${through.toFixed(2)});
    if (amount > .004) { float open = 1.;
      #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      if (receiveShadow) open = getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias - .01, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
      #endif
      reflectedLight.directDiffuse += directionalLights[0].color * open * RECIPROCAL_PI * amount * sqrt(diffuseColor.rgb * mix(vec3(max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))), diffuseColor.rgb, .7) + 1e-5) * vec3(${under.map(n => n.toFixed(2)).join()}); }
  }
  #endif`;

/** Lets light into a material. Earlier patches are kept; done once per material, not carried by clones. */
export function letLightIn(material, matter = 'hunter') {
  const look = LIVING[matter]; if (!look || !material?.isMeshStandardMaterial || material.transparent && !material.alphaTest || lit.has(material)) return material;
  lit.add(material);
  const before = Object.hasOwn(material, 'onBeforeCompile') ? material.onBeforeCompile : null, key = Object.hasOwn(material, 'customProgramCacheKey') ? material.customProgramCacheKey : null;
  material.onBeforeCompile = (shader, renderer) => { before?.call(material, shader, renderer); shader.fragmentShader = shader.fragmentShader.replace('#include <aomap_fragment>', light(look)); };
  material.customProgramCacheKey = () => `${key?.call(material) ?? ''}|living-${matter}`; material.needsUpdate = true;
  return material;
}
const lit = new WeakSet();
