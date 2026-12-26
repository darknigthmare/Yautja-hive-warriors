/* What a body is covered with, drawn close: pores, weave, creases, worn edges, dust, wet shell.
 * Everything comes from the rest pose of the body and from the aCue attribute (see ModelDetail.js): no new image,
 * and the pattern stays on the skin while the body moves. Small detail fades before it could shimmer. */
import * as THREE from 'three';

const COMMON = /* glsl */`
varying vec3 vRest; varying vec3 vCue;
float bodyHash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float bodyNoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(bodyHash(i), bodyHash(i + vec3(1, 0, 0)), f.x), mix(bodyHash(i + vec3(0, 1, 0)), bodyHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(bodyHash(i + vec3(0, 0, 1)), bodyHash(i + vec3(1, 0, 1)), f.x), mix(bodyHash(i + vec3(0, 1, 1)), bodyHash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float bodyShade, bodyWear, bodyBroad, bodyFine, bodyRelief;
`;
/* Per covering: fine = scale of the closest detail; relief = its depth, in body units; paint = colour and roughness;
 * light = what the lit surface adds; blood = tint and strength of the light that crosses thin flesh, for skins only;
 * rim = strength of the sheen on an outline lit from behind. d is diffuseColor.rgb. */
const COVERINGS = {
  // Resin-like shell: dark pits, ridges polished by contact, a thin oily film at grazing angles.
  chitin: { fine: 'vec3(46., 30., 46.)', relief: .0021, rim: .07, paint: `
    bodyWear = smoothstep(.25, .9, vCue.y + (bodyBroad - .5) * .5);
    d *= .72 + bodyBroad * .5; d = mix(d, d * vec3(1.25, 1.12, .92), smoothstep(.55, .8, bodyBroad) * .5); d += vec3(.030, .034, .036) * bodyWear; d *= .82 + bodyFine * .36;
    roughnessFactor = clamp(roughnessFactor * (.72 + bodyBroad * .42 + bodyFine * .22) - bodyWear * .14 + bodyShade * .25, .12, 1.);`,
    light: `float film = pow(1. - bodyFacing, 2.5); reflectedLight.indirectSpecular *= mix(vec3(1.), .85 + .75 * cos(6.283 * (vec3(0., .33, .62) + bodyFacing * 1.15 + bodyBroad * .5)), film * .55); reflectedLight.indirectSpecular += vec3(.010, .013, .016) * film;` },
  // Hunter and hatchling hide: small scales, blood under the thin parts.
  skin: { fine: 'vec3(38.)', relief: .003, blood: 'vec3(.32, .17, .11)', rim: .025, paint: `
    d *= .84 + bodyBroad * .3; d *= .78 + bodyFine * .44; d = mix(d, d * vec3(1.12, .94, .82), vCue.y * .5);
    roughnessFactor = clamp(roughnessFactor * (.82 + bodyFine * .3) - bodyBroad * .08, .2, 1.);`,
    light: `reflectedLight.directDiffuse += reflectedLight.directDiffuse * vec3(.16, .03, -.02) * (1. - bodyFacing); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.10, .045, .03) * pow(1. - bodyFacing, 2.);` },
  humanSkin: { fine: 'vec3(95.)', relief: .0005, blood: 'vec3(.30, .155, .115)', rim: .02, paint: `
    d *= .93 + bodyBroad * .13; d = mix(d, d * vec3(1.10, .86, .80), clamp(vCue.y * .8 + (bodyBroad - .5) * .5, 0., 1.) * .6); d *= .95 + bodyFine * .1;
    roughnessFactor = clamp(roughnessFactor * (.86 + bodyBroad * .24), .3, 1.);`,
    light: `reflectedLight.directDiffuse *= vec3(1.05, 1., .97); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.16, .05, .03) * pow(1. - bodyFacing, 2.);` },
  // Cloth: folds run around the limb, a soft pale edge against the light.
  fabric: { fine: 'vec3(120., 150., 120.)', relief: .0008, folds: .020, paint: `
    d *= .82 + bodyBroad * .36; d *= .9 + bodyFine * .2; d *= 1. + vCue.y * .22; d = mix(d, vec3(.17, .145, .11), vCue.z * vCue.z * bodyBroad * .5);
    roughnessFactor = clamp(roughnessFactor + .06, .5, 1.);`,
    light: `reflectedLight.indirectDiffuse += diffuseColor.rgb * pow(1. - bodyFacing, 3.) * .55;` },
  leather: { fine: 'vec3(60.)', relief: .0016, paint: `
    bodyWear = smoothstep(.3, .8, vCue.y + (bodyBroad - .5) * .6); d *= .8 + bodyBroad * .36; d = mix(d, d * 1.9 + vec3(.022, .016, .010), bodyWear * .55); d = mix(d, vec3(.17, .145, .11), vCue.z * vCue.z * bodyBroad * .42);
    roughnessFactor = clamp(roughnessFactor * (.8 + bodyFine * .26) - bodyWear * .12, .3, 1.);`, light: '' },
  // Painted plate: the coat has gone from the edges and along a few scratches, bare metal shows.
  painted: { fine: 'vec3(70., 26., 70.)', relief: .0007, paint: `
    float scratch = smoothstep(.80, .86, bodyNoise(vRest * vec3(9., 74., 9.) + 7.)) * smoothstep(.5, .75, bodyBroad);
    bodyWear = clamp(smoothstep(.42, .72, vCue.y * .9 + (bodyFine - .5) * .55 + (bodyBroad - .5) * .5) + scratch * .7, 0., 1.);
    d *= .84 + bodyBroad * .3; d *= .94 + bodyFine * .12; d = mix(d, vec3(.17, .145, .11), vCue.z * vCue.z * bodyBroad * .5); d = mix(d, vec3(.34, .34, .33), bodyWear * .75);
    roughnessFactor = mix(clamp(roughnessFactor * (.86 + bodyBroad * .26), .3, 1.), .42, bodyWear); metalnessFactor = mix(metalnessFactor, .82, bodyWear * .8);`, light: '' },
  metal: { fine: 'vec3(110., 24., 110.)', relief: .0004, paint: `
    bodyWear = smoothstep(.35, .8, vCue.y + (bodyFine - .5) * .4); d *= .78 + bodyBroad * .4; d += vec3(.10, .10, .095) * bodyWear;
    roughnessFactor = clamp(roughnessFactor * (.78 + bodyBroad * .4 + bodyFine * .12) - bodyWear * .16, .16, 1.);`, light: '' },
  bone: { fine: 'vec3(70., 34., 70.)', relief: .0014, paint: `
    d *= .8 + bodyBroad * .3; d = mix(d, d * vec3(.62, .48, .33), bodyShade * .8); d *= .9 + bodyFine * .2;
    roughnessFactor = clamp(roughnessFactor * (.8 + bodyFine * .36), .22, 1.);`, light: '' }
};
COVERINGS.armor = COVERINGS.metal;
/* The main light again, for what a plain material leaves out: it bends past the terminator of flesh, crosses its thin
 * edges when it comes from behind, and slides along an outline. The body does not block its own light (the shadow is
 * read about a metre closer to the light), a wall still does. */
const throughBody = (blood, rim) => `
  #if NUM_DIR_LIGHTS > 0
  { vec3 sunAt = directionalLights[0].direction, eyeAt = normalize(vViewPosition); float ndl = dot(normal, sunAt), against = saturate(-dot(eyeAt, sunAt));
    float edge = pow(1. - bodyFacing, 4.) * (.25 + .75 * against) * saturate(ndl + .55)${blood ? `, wrap = saturate((ndl + .5) / 1.5) - saturate(ndl), through = pow(against, 3.) * pow(1. - bodyFacing, 1.5) * .8` : ''};
    float amount = edge${blood ? ' + wrap + through' : ''};
    if (amount > .004) { float open = 1.;
      #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      if (receiveShadow) open = getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias - .01, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
      #endif
      vec3 sun = directionalLights[0].color * open * bodyOpen; reflectedLight.directSpecular += sun * edge * ${rim.toFixed(3)};${blood ? `
      reflectedLight.directDiffuse += sun * RECIPROCAL_PI * diffuseColor.rgb * ${blood} * (wrap * 1.6 + through);` : ''} } }
  #endif`;
export const BODY_COVERINGS = Object.freeze(Object.keys(COVERINGS));

function drawBody(shader) {
  const covering = COVERINGS[this.userData.bodySurface], { fine, relief, folds = 0, paint, light, blood, rim } = covering;
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCue; varying vec3 vRest; varying vec3 vCue;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRest = position; vCue = aCue.xyz;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON}`)
    .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      bodyShade = vCue.x; bodyWear = 0.; bodyBroad = bodyNoise(vRest * 3.7) * .62 + bodyNoise(vRest * 11.3 + 5.) * .38;
      vec3 grainAt = vRest * ${fine}; float bodyNear = 1. - smoothstep(.22, .75, length(fwidth(grainAt))); bodyFine = .5; bodyRelief = 0.;
      if (bodyNear > 0.) { float grain = bodyNoise(grainAt); grain = mix(grain, bodyNoise(grainAt * 2.3 + 3.), .32 * bodyNear); bodyFine = mix(.5, grain, bodyNear); bodyRelief = (grain - .5) * ${relief.toFixed(5)} * bodyNear; }
      ${folds ? `{ float fold = bodyNoise(vec3(vRest.x * 5., vRest.y * 12. + vRest.x * 3., vRest.z * 5.)) * .7 + bodyNoise(vec3(vRest.x * 9., vRest.y * 25., vRest.z * 9.) + 9.) * .3; bodyRelief += fold * ${folds.toFixed(4)} * (1. - smoothstep(14., 30., vViewPosition.z)); diffuseColor.rgb *= .84 + fold * .32; }` : ''}
      { vec3 d = diffuseColor.rgb; ${paint} d *= mix(vec3(1.), vec3(.42, .38, .36), bodyShade * bodyShade); diffuseColor.rgb = d; }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (bodyRelief != 0.) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
        normal = normalize(abs(det) * normal - sign(det) * (dFdx(bodyRelief) * r1 + dFdy(bodyRelief) * r2)); }`)
    .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      { float bodyOpen = 1. - bodyShade * .82, bodyFacing = saturate(dot(normal, normalize(vViewPosition))); ${light}${rim ? throughBody(blood, rim) : ''}
        reflectedLight.indirectDiffuse *= bodyOpen; reflectedLight.indirectSpecular *= bodyOpen * bodyOpen; reflectedLight.directSpecular *= mix(1., bodyOpen, .8); reflectedLight.directDiffuse *= mix(1., bodyOpen, .35); }`);
}
function bodyKey() { return `body-v2-${this.userData.bodySurface}`; }

/** An ordinary standard material that draws a covering. Clones keep it, and later patches (gait, cloak) come on top. */
export class BodyMaterial extends THREE.MeshStandardMaterial {
  constructor(parameters) { super(parameters); this.onBeforeCompile = drawBody; this.customProgramCacheKey = bodyKey; }
}
