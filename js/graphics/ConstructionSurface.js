/* What the places are built of, in metres. Boxes of every size used to stretch one picture over each face, or wore no
 * picture at all: here plates, courses and boards keep their real size on any built part, whatever its shape or scale.
 *
 * The surface is read from the part's own space (so a door or a lift carries its plates along), on the axis its face
 * looks at. Rounded edges lose their paint, feet gather dirt, water runs down from the top. Two pictures per set, drawn by
 * scripts/build-construction-textures.py; while they load, or in Node, parts keep their plain colour. */
import * as THREE from 'three';

/* tile: metres covered by the picture. relief: strength of the normals. wear: colour of the bare edge against the
 * paint. lift: overall value. metal: added to the bare edge. */
export const CONSTRUCTION = Object.freeze({
  hull: { tile: 6, relief: 1, wear: [1.5, 1.42, 1.32], lift: .72, metal: .4 },
  concrete: { tile: 6, relief: .8, wear: [1.22, 1.2, 1.15], lift: .74, metal: 0 },
  masonry: { tile: 5, relief: 1, wear: [1.25, 1.22, 1.16], lift: .74, metal: 0 },
  rock: { tile: 7, relief: 1, wear: [1.15, 1.13, 1.1], lift: .76, metal: 0 },
  resin: { tile: 5, relief: 1, wear: [1.2, 1.12, 1.25], lift: .95, metal: 0 },
  timber: { tile: 3, relief: 1, wear: [1.15, 1.1, 1.02], lift: .9, metal: 0 },
  // Grounds: laid flat, under the patches and puddles of GroundSurface.js.
  deck: { tile: 6, relief: .8, wear: [1, 1, 1], lift: .36, metal: 0, ground: true },
  asphalt: { tile: 6, relief: .7, wear: [1, 1, 1], lift: .36, metal: 0, ground: true },
  flags: { tile: 5, relief: .7, wear: [1, 1, 1], lift: .45, metal: 0, ground: true, picture: 'masonry' },
  sand: { tile: 7, relief: .8, wear: [1, 1, 1], lift: .8, metal: 0, ground: true },
  lair: { tile: 5, relief: .9, wear: [1, 1, 1], lift: .5, metal: 0, ground: true, picture: 'resin' }
});
export const GROUND_SETS = Object.freeze({ deck: 'deck', street: 'asphalt', flags: 'flags', sand: 'sand', snow: 'sand', resin: 'lair' });
const WITH_METAL = .12, BY_TYPE = { temple: 'masonry', desert: 'rock', hive: 'resin', city: 'concrete', rooftop: 'concrete' }, BY_STONE = { city: 'concrete', rooftop: 'concrete', station: 'concrete', temple: 'masonry' };

const pictures = new Map();
let loader = null, anisotropy = 4;
const plain = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; };
/** One uniform per picture, shared by every material: it starts plain and receives the picture when it arrives. */
function picture(set, kind) {
  const key = `${set}-${kind}`; if (pictures.has(key)) return pictures.get(key);
  const slot = { value: kind === 'color' ? plain(188, 188, 188) : plain(128, 128, 180) }; pictures.set(key, slot);
  if (typeof window !== 'undefined' && typeof Image !== 'undefined') (loader ??= new THREE.TextureLoader()).load(`/assets/textures/construction/${key}.webp`, texture => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.anisotropy = anisotropy; texture.colorSpace = THREE.NoColorSpace; slot.value.dispose(); slot.value = texture;
  }, undefined, () => {});
  return slot;
}

/** Which set a material asks for, or null when it is not a built part (water, leaves, glass, light, signs…). */
export function constructionSet(material, type) {
  if (material?.type !== 'MeshStandardMaterial' && material?.type !== 'MeshPhysicalMaterial') return null;
  const { surfaceType, leaves, ground, construction, gait, plainSurface } = material.userData;
  if (construction || leaves || ground || gait || plainSurface || material.transparent || material.alphaTest > 0 || material.transmission > 0) return null;
  if (material.emissive && material.emissive.r + material.emissive.g + material.emissive.b > .75 && material.emissiveIntensity > .3) return null; // A light, not a wall.
  if (surfaceType) return { metal: 'hull', armor: 'hull', stone: BY_STONE[type] ?? 'rock', chitin: 'resin' }[surfaceType] ?? null;
  if (material.map || material.normalMap) return null; // It has a picture of its own: a sign, a screen, a model.
  return material.metalness > WITH_METAL ? 'hull' : BY_TYPE[type] ?? 'hull';
}

const VERTEX = `
varying vec3 vBuiltAt; varying vec3 vBuiltFacing; varying float vBuiltFoot;`, PLACE = `
{ mat4 builtMatrix = modelMatrix;
#ifdef USE_INSTANCING
  builtMatrix = modelMatrix * instanceMatrix;
#endif
  vec3 builtScale = vec3(length(builtMatrix[0].xyz), length(builtMatrix[1].xyz), length(builtMatrix[2].xyz));
  vBuiltAt = transformed * builtScale; vBuiltFacing = objectNormal / max(builtScale, vec3(1e-4)); vBuiltFoot = (builtMatrix * vec4(transformed, 1.0)).y;
#ifdef USE_INSTANCING
  vBuiltAt += floor(fract(instanceMatrix[3].xzx * vec3(.131, .173, .219)) * 8.) * vec3(.75, 0., .75); // Two crates side by side do not show the same plates.
#endif
}`;
const fragment = ({ tile, relief, wear, lift, metal, ground }) => ({
  common: `
varying vec3 vBuiltAt; varying vec3 vBuiltFacing; varying float vBuiltFoot; uniform sampler2D builtColor; uniform sampler2D builtRelief;
vec3 builtN, builtT, builtB, builtTexel; float builtEdge, builtNear;
float builtHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float builtNoise(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(builtHash(i), builtHash(i + vec2(1., 0.)), f.x), mix(builtHash(i + vec2(0., 1.)), builtHash(i + 1.), f.x), f.y); }`,
  color: `
{ builtN = normalize(vBuiltFacing); vec3 side = abs(builtN), way = sign(builtN), at = vBuiltAt / ${tile.toFixed(2)};
  vec2 uv; if (side.y > max(side.x, side.z)) { uv = at.xz * vec2(1., -way.y); builtT = vec3(1., 0., 0.); builtB = vec3(0., 0., -way.y); }
  else if (side.x > side.z) { uv = vec2(-way.x * at.z, at.y); builtT = vec3(0., 0., -way.x); builtB = vec3(0., 1., 0.); }
  else { uv = vec2(way.z * at.x, at.y); builtT = vec3(way.z, 0., 0.); builtB = vec3(0., 1., 0.); }
  // The axis jumps at a corner: the gradients come from the position, not from the jump.
  vec3 dx = dFdx(at), dy = dFdy(at); vec2 gx = vec2(dot(builtT, dx), dot(builtB, dx)), gy = vec2(dot(builtT, dy), dot(builtB, dy));
  builtTexel = textureGrad(builtRelief, uv, gx, gy).rgb; vec3 paint = textureGrad(builtColor, uv, gx, gy).rgb;
  builtNear = 1. - smoothstep(25., 90., length(vViewPosition));
  float broad = builtNoise(uv * 1.7 + 3.), fine = builtNoise(uv * 41.), foot = 1. - smoothstep(0., 1.5, vBuiltFoot + broad * .6 - .3);
  // A rounded edge turns the normal between two axes: that is where the paint goes first.
  builtEdge = smoothstep(.985, .8, max(side.x, max(side.y, side.z))) * smoothstep(.32, .6, broad * .5 + fine * .5) * builtNear;
  diffuseColor.rgb *= paint * ${(2 * lift).toFixed(2)} * (.84 + .32 * broad);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(${wear.map(n => n.toFixed(2)).join()}) + .03, builtEdge);
${ground ? '' : `
  diffuseColor.rgb *= 1. - .42 * foot * (1. - smoothstep(.75, .95, side.y)) - .12 * step(.5, -builtN.y);`}
}`,
  roughness: `
roughnessFactor = clamp(mix(roughnessFactor, builtTexel.b, .6) - .12 * builtEdge, .16, 1.);`,
  metalness: `
metalnessFactor = clamp(metalnessFactor + ${metal.toFixed(2)} * builtEdge, 0., 1.);`,
  normal: `
{ vec2 slope = (builtTexel.rg * 2. - 1.) * ${relief.toFixed(2)} * mix(.35, 1., builtNear); // From the part's space to the eye's: the interpolated normal gives the turn between the two.
  vec3 px = dFdx(vBuiltAt), py = dFdy(vBuiltAt), ex = dFdx(vViewPosition), ey = dFdy(vViewPosition), r1 = cross(ey, normal), r2 = cross(normal, ex); float det = dot(ex, r1);
  vec3 tu = r1 * dot(px, builtT) + r2 * dot(py, builtT), tv = r1 * dot(px, builtB) + r2 * dot(py, builtB); float size = max(dot(tu, tu), dot(tv, tv));
  if (size > 1e-20) { float k = inversesqrt(size) * -sign(det); normal = normalize(normal + (tu * slope.x + tv * slope.y) * k); }
}`
});
const cut = (source, chunk, added, keep = true) => source.replace(`#include <${chunk}>`, `${keep ? `#include <${chunk}>` : ''}${added}`);

/** Gives a material one of the sets above. Its hue, metalness, light and earlier patches are kept. */
export function buildWith(material, set) {
  const look = CONSTRUCTION[set]; if (!look) throw new Error(`Unknown construction set: ${set}`);
  const before = Object.hasOwn(material, 'onBeforeCompile') ? material.onBeforeCompile : null, key = Object.hasOwn(material, 'customProgramCacheKey') ? material.customProgramCacheKey : null, code = fragment(look), color = picture(look.picture ?? set, 'color'), relief = picture(look.picture ?? set, 'relief');
  material.userData.construction = set;
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer);
    shader.uniforms.builtColor = color; shader.uniforms.builtRelief = relief;
    shader.vertexShader = cut(cut(shader.vertexShader, 'common', VERTEX), 'project_vertex', PLACE);
    let f = cut(shader.fragmentShader, 'common', code.common);
    f = cut(f, 'map_fragment', '', false); f = cut(f, 'color_fragment', code.color); f = cut(f, 'aomap_fragment', '', false);
    f = f.replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness;${code.roughness}`); f = cut(f, 'metalnessmap_fragment', code.metalness);
    shader.fragmentShader = f.replace('#include <normal_fragment_maps>', code.normal);
  };
  material.customProgramCacheKey = () => `${key?.call(material) ?? ''}|built-${set}`; material.needsUpdate = true;
  return material;
}

/** Every built part of a finished level. @returns {number} materials dressed. */
export function dressConstruction(root, type) {
  const seen = new Set(); let dressed = 0;
  root.traverse(object => { if (!object.isMesh || object.isSkinnedMesh) return; for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
    if (seen.has(material)) continue; seen.add(material); const set = constructionSet(material, type); if (set) { buildWith(material, set); dressed++; } } });
  return dressed;
}
export const setConstructionAnisotropy = max => { anisotropy = Math.max(1, Math.min(8, Math.floor(max) || 1)); for (const { value } of pictures.values()) if (value.isTexture && value.anisotropy !== anisotropy) { value.anisotropy = anisotropy; value.needsUpdate = true; } };
