/* Puts a special outfit on a hunter's own materials: colour, finish and a drawn pattern, inside the shader.
 *
 * Nothing is replaced: textures keep giving the relief and the light and dark of the surface, and the original finish
 * is kept to be put back exactly. Materials belong to one player, so two hunters never share an outfit. */
import * as THREE from 'three';
import { hunterSkin, DEFAULT_HUNTER_SKIN, SKIN_MARKS } from '../data/hunterSkins.js';

const ROLES = { skin: 'skin', armor: 'armor', 'bio-mask': 'mask', leather: 'leather', dreadlocks: 'dreads', bone: 'bone', 'blade-alloy': 'metal', 'honed-alloy': 'metal' };
const dressed = new WeakMap();

const VERTEX = `
varying vec3 vOutfitAt; uniform float uOutfitUnit;`;
const FRAGMENT = `
varying vec3 vOutfitAt;
uniform vec4 uOutfitA, uOutfitB; uniform vec3 uMarkA, uMarkB; uniform vec4 uMarkSetA, uMarkSetB; uniform vec2 uOutfitTone; uniform float uOutfitOn;
vec3 outfitGlow = vec3(0.);
float outfitHash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float outfitNoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(outfitHash(i), outfitHash(i + vec3(1,0,0)), f.x), mix(outfitHash(i + vec3(0,1,0)), outfitHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(outfitHash(i + vec3(0,0,1)), outfitHash(i + vec3(1,0,1)), f.x), mix(outfitHash(i + vec3(0,1,1)), outfitHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float outfitFbm(vec3 p) { return outfitNoise(p) * .56 + outfitNoise(p * 2.1 + 7.) * .29 + outfitNoise(p * 4.3 + 19.) * .15; }
// Distance between the two nearest seeds: thin where two cells meet.
float outfitCell(vec3 p) { vec3 i = floor(p), f = fract(p); float a = 9., b = 9.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 c = vec3(x, y, z), s = i + c;
    vec3 d = c + vec3(outfitHash(s), outfitHash(s + 17.3), outfitHash(s + 41.7)) - f; float l = dot(d, d); if (l < a) { b = a; a = l; } else if (l < b) b = l; }
  return sqrt(b) - sqrt(a); }
float outfitMark(float kind, vec3 p, float scale) {
  if (kind < .5) return 0.;
  if (kind < 1.5) return (1. - smoothstep(.007 * scale, .024 * scale, outfitCell(p + outfitNoise(p * 2.) * .35))) * smoothstep(.3, .55, outfitNoise(p * .6 + 3.) + .12);
  if (kind < 2.5) return smoothstep(.12, .42, sin(p.y * 5.2 + outfitFbm(p * 1.3) * 7.) * .5 + outfitNoise(p * 2.2) * .5 - .18);
  if (kind < 3.5) return smoothstep(.5, .57, outfitFbm(p));
  if (kind < 4.5) { // Short strokes on a grid wound around the body, never letters of an existing alphabet.
    vec2 g = vec2(atan(p.x, p.z + .0001) * length(p.xz), p.y), id = floor(g), f = fract(g) - .5; float h = outfitHash(vec3(id, 5.)), k = outfitHash(vec3(id, 9.));
    float s = 9.; s = min(s, max(abs(f.x + (h - .5) * .3), abs(f.y) - .32)); s = min(s, max(abs(f.y - f.x * (h > .5 ? .9 : -.9) - (k - .5) * .4), abs(f.x) - .24)); if (k > .45) s = min(s, max(abs(f.y + (h - .5) * .5), abs(f.x) - .2));
    return (1. - smoothstep(.045, .085, s)) * step(.3, outfitHash(vec3(id, 2.))); }
  if (kind < 5.5) { vec3 i = floor(p), f = fract(p) - .5; float h = outfitHash(i); return (1. - smoothstep(.07 + h * .1, .14 + h * .12, length(f - (vec3(h, outfitHash(i + 3.), outfitHash(i + 8.)) - .5) * .4))) * step(.3, h) * smoothstep(.38, .5, outfitNoise(p * .33) + .08); }
  return smoothstep(.52, .6, outfitFbm(vec3(p.x * 2.6, p.y * .55, p.z * 2.6)) + .06 * sin(p.y * 9.));
}
vec3 outfitWear(vec3 base, vec4 tint, vec3 mark, vec4 set) {
  float seen = smoothstep(0., uOutfitTone.x, dot(base, vec3(.3, .59, .11)));
  vec3 color = mix(base, tint.rgb * mix(uOutfitTone.y, 1.25, seen) * (.84 + .32 * outfitFbm(vOutfitAt * 3.1)), tint.a);
  float drawn = outfitMark(set.x, vOutfitAt * set.y, set.w); outfitGlow += mark * drawn * set.z * (.55 + .45 * seen);
  return mix(color, mark * mix(.6, 1.1, seen), drawn * .9);
}`;
// B is worn where a one-material import says "metal"; hand-built parts have one role each and only use A.
const COLOR = `
if (uOutfitOn > .5) {
  float outfitPlate = 0.;
  #ifdef USE_METALNESSMAP
    if (uOutfitB.a >= 0.) outfitPlate = smoothstep(.12, .4, texture2D(metalnessMap, vMetalnessMapUv).b);
  #endif
  vec3 outfitBase = diffuseColor.rgb;
  if (outfitPlate < .99) diffuseColor.rgb = outfitWear(outfitBase, uOutfitA, uMarkA, uMarkSetA);
  if (outfitPlate > .01) { vec3 kept = outfitGlow; outfitGlow = vec3(0.); diffuseColor.rgb = mix(diffuseColor.rgb, outfitWear(outfitBase, uOutfitB, uMarkB, uMarkSetB), outfitPlate); outfitGlow = mix(kept, outfitGlow, outfitPlate); }
}`;

function dress(material) {
  let state = dressed.get(material); if (state) return state;
  const uniforms = { uOutfitUnit: { value: 1 }, uOutfitA: { value: new THREE.Vector4() }, uOutfitB: { value: new THREE.Vector4(0, 0, 0, -1) }, uMarkA: { value: new THREE.Color() }, uMarkB: { value: new THREE.Color() },
    uMarkSetA: { value: new THREE.Vector4() }, uMarkSetB: { value: new THREE.Vector4() }, uOutfitTone: { value: new THREE.Vector2(.3, .4) }, uOutfitOn: { value: 0 } };
  state = { uniforms, roughness: material.roughness, metalness: material.metalness, color: material.color.clone(), emissive: material.emissive?.clone() };
  const before = Object.hasOwn(material, 'onBeforeCompile') ? material.onBeforeCompile : null, key = Object.hasOwn(material, 'customProgramCacheKey') ? material.customProgramCacheKey : null;
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer); Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>${VERTEX}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvOutfitAt = position * uOutfitUnit;');
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', `${FRAGMENT}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>${COLOR}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += outfitGlow * diffuseColor.a; // The cloak hides the glow too.');
  };
  material.customProgramCacheKey = () => `outfit-v1|${key?.call(material) ?? ''}`;
  material.needsUpdate = true; dressed.set(material, state); return state;
}

const tint = new THREE.Color();
function wear(target, [color, strength], least = 0) { tint.setHex(color); target.value.set(tint.r, tint.g, tint.b, Math.max(least, strength)); }
function draw(color, set, marks, unit = 1) {
  color.value.setHex(marks?.color ?? 0); set.value.set(Math.max(0, SKIN_MARKS.indexOf(marks?.kind)), (marks?.scale ?? 1) * unit, marks?.glow ?? 0, marks?.scale ?? 1);
}
/** While cloaked, the finish of the outfit goes to the values restored when the cloak drops. */
function finish(player, material, values) {
  const kept = player._uncloakedSurfaces?.get(material);
  if (kept) Object.assign(kept, values); if (!kept || !player.isCloaked) Object.assign(material, values);
}

function dressBuilt(player, material, skin, original) {
  if (material.name === 'plasma') {
    if (original && !dressed.has(material)) return;
    let state = dressed.get(material); if (!state) dressed.set(material, state = { color: material.color.clone(), emissive: material.emissive.clone() });
    if (original || !skin.plasma) { material.color.copy(state.color); material.emissive.copy(state.emissive); } else { material.color.setHex(skin.plasma); material.emissive.setHex(skin.plasma); }
    return;
  }
  const role = ROLES[material.name]; if (!role || original && !dressed.has(material)) return;
  const state = dress(material), spec = skin[role] ?? (role === 'mask' ? skin.armor : null); state.uniforms.uOutfitOn.value = spec && !original ? 1 : 0;
  if (!spec || original) { finish(player, material, { roughness: state.roughness, metalness: state.metalness }); return; }
  wear(state.uniforms.uOutfitA, spec);
  // The texture multiplies the material colour, so "bright" for this part is a share of that colour.
  state.uniforms.uOutfitTone.value.set(Math.max(.02, (state.color.r * .3 + state.color.g * .59 + state.color.b * .11) * .8), .4);
  draw(state.uniforms.uMarkA, state.uniforms.uMarkSetA, role === 'skin' ? skin.marks?.skin : role === 'armor' || role === 'mask' ? skin.marks?.armor : null);
  finish(player, material, { roughness: spec[2] ?? state.roughness, metalness: spec[3] ?? state.metalness });
}

function dressImported(player, adapter, skin, original) {
  // Imported parts have their own units: patterns are drawn at the size the part has on the hunter.
  const masks = new Set(); adapter.root.getObjectByName('generated-biomask')?.traverse(node => { if (node.isMesh) for (const material of [node.material].flat()) masks.add(material); });
  const units = new Map(), extent = new THREE.Vector3(), scale = new THREE.Vector3(); adapter.root.updateMatrixWorld(true);
  adapter.root.traverse(node => {
    if (!node.isMesh) return; if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
    const size = Math.max(...node.geometry.boundingBox.getSize(extent).toArray()), unit = node.isSkinnedMesh ? 4.3 / (size || 1) : Math.abs(node.getWorldScale(scale).y);
    for (const material of [node.material].flat()) if (!units.has(material) || node.isSkinnedMesh) units.set(material, unit);
  });
  for (const material of adapter.materials) {
    if (!material.isMeshStandardMaterial || original && !dressed.has(material)) continue;
    const { uniforms, roughness, metalness } = dress(material); uniforms.uOutfitOn.value = original ? 0 : 1;
    if (original) { finish(player, material, { roughness, metalness }); continue; }
    uniforms.uOutfitUnit.value = units.get(material) ?? 1; uniforms.uOutfitTone.value.set(.32, .28);
    if (material.userData.ownColours && player.characterColours === skin) { // Sculpted for this hunter: painted in the workshop.
      uniforms.uOutfitA.value.set(0, 0, 0, 0); uniforms.uOutfitB.value.set(0, 0, 0, 0);
      draw(uniforms.uMarkA, uniforms.uMarkSetA, null); draw(uniforms.uMarkB, uniforms.uMarkSetB, null);
      continue;
    }
    if (skin.mask && masks.has(material) && player.characterColours === skin) { // Only its metal takes the colour: bone, gold and lenses keep theirs.
      uniforms.uOutfitA.value.set(0, 0, 0, 0); wear(uniforms.uOutfitB, skin.mask); draw(uniforms.uMarkA, uniforms.uMarkSetA, null); draw(uniforms.uMarkB, uniforms.uMarkSetB, null);
      continue;
    }
    const flesh = adapter.skinMaterials.includes(material), mapped = Boolean(material.metalnessMap);
    wear(uniforms.uOutfitA, flesh || mapped ? skin.skin : skin.armor, .7); draw(uniforms.uMarkA, uniforms.uMarkSetA, flesh || mapped ? skin.marks?.skin : skin.marks?.armor);
    if (mapped && !flesh) { wear(uniforms.uOutfitB, skin.armor); draw(uniforms.uMarkB, uniforms.uMarkSetB, skin.marks?.armor); }
    finish(player, material, { roughness: Math.min(1, roughness * (skin.armor[2] ?? .6) / .5), metalness });
  }
}

/** Dresses the hunter, or gives its own look back with the default id. Safe to call again at any time. */
export function applyHunterSkin(player, id = DEFAULT_HUNTER_SKIN) {
  const skin = hunterSkin(id), original = skin.id === DEFAULT_HUNTER_SKIN, adapter = player._importedCharacter?.adapter;
  for (const material of [...player.skinMaterials, ...player.armorMaterials]) if (!adapter?.materials.includes(material)) dressBuilt(player, material, skin, original);
  // A shared body always wears something: the colours of its character when no outfit was chosen.
  if (adapter) { const own = original ? player.characterColours : null; dressImported(player, adapter, own ?? skin, original && !own); }
  return skin.id;
}
