/* The sculpted body and biomask of the hunters that have no model of their own. Same path as the seven others: Player reads
 * an entry, loads it, poses it. Only the colours are the character's, worn through the shader of the outfits. */
import { getGeneratedAssetEntry, loadGeneratedAsset, createGeneratedAssetLibrary, pageProgress } from './GeneratedAssetLibrary.js';
import { GENERATED_ASSETS } from './GeneratedAssetManifest.js';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { composeCharacterWithBiomask, parseBiomaskCalibration } from './BiomaskComposition.js';
import { applyHunterSkin } from './HunterSkins.js';
import { HEADS, HEAD_UNIT, MASKS, SUITS, BOSS_OUTFITS, hunterOutfit } from '../data/hunterWardrobe.js';
import { PLAYABLE_HUNTERS_DATA } from '../data/charactersData.js';

const characters = new Map(PLAYABLE_HUNTERS_DATA.map(profile => [profile.id, profile]));
const file = name => `/models/hunters/${name}.glb`, NO_SHA = '0'.repeat(64);
// The ten bodies share one skeleton family: the hands, the laser and the eyes were calibrated once, on this hunter.
const { biomask: _own, ...RIG } = GENERATED_ASSETS.jungle_hunter.characterRig;
const CLIPS = { feral: 'feral-predator', wolf: 'wolf-predator-unmasked', alpha: 'alpha-predator-unmasked', samurai: 'samurai-predator-unmasked', viking: 'viking-predator-unmasked', jungle: 'jungle-hunter' };
const clips = body => { if (body === 'city') return { walk: '/models/city-hunter-walk.glb', run: '/models/city-hunter-run.glb' }; const name = CLIPS[body] ?? `pack-${body}`; return { walk: `/models/${name}-walk.glb`, run: `/models/${name}-run.glb` }; };

const manifest = {};
for (const body of Object.keys(HEADS)) manifest[`body-${body}`] = { status: 'verified', type: 'character', url: file(`body-${body}`), animationUrls: clips(body) };
for (const mask of MASKS) manifest[`mask-${mask}`] = { status: 'verified', type: 'prop', url: file(`mask-${mask}`) };
for (const gear of ['cape', 'trophies']) manifest[`gear-${gear}`] = { status: 'verified', type: 'prop', url: file(`gear-${gear}`) };
for (const suit of Object.values(SUITS)) manifest[`suit-${suit}`] = { status: 'verified', type: 'prop', url: file(`suit-${suit}`) };
const wardrobe = createGeneratedAssetLibrary(manifest, undefined, pageProgress);

/** Where a mask of the shared frame sits in the Head joint of a body. */
export function maskCalibration(body, mask) {
  const { turn: [x, y, z, w], fit: [size, ...shift], unit = HEAD_UNIT } = HEADS[body], [a, b, c] = shift.map(value => value * unit);
  // shift, turned by the quaternion
  const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return { calibrated: true, assetKey: `mask-${mask}`, bone: 'Head', quaternion: [x, y, z, w], scale: Array(3).fill(unit * size),
    position: [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx] };
}

const entries = new Map();
export function wardrobeEntry(id) {
  if (!characters.has(id) || getGeneratedAssetEntry(id)) return null;
  if (!entries.has(id)) {
    const { body, mask, back, suit } = hunterOutfit(id);
    entries.set(id, { status: 'verified', type: 'character', url: file(`body-${body}`), sha256: NO_SHA, wardrobe: { body, mask, back, suit },
      characterRig: { ...RIG, poseOffsets: HEADS[body].arms, ...(mask ? { biomask: maskCalibration(body, mask) } : {}) } });
  }
  return entries.get(id);
}

/** The colours of a character as an outfit: [colour, strength, roughness, metalness]. */
export function characterColours(id) {
  const colors = characters.get(id)?.colors; if (!colors) return null;
  return { id: `colours-${id}`, skin: [colors.skin, .38], armor: [colors.armor, .6], mask: [colors.mask, .72] };
}

const HEIGHT = 4.31;
/** Hangs a piece drawn on a standing hunter from the upper spine of a body. The cached body is not touched. */
export function hangOnBack(gltf, piece, color) {
  const scene = cloneSkeleton(gltf.scene); scene.updateMatrixWorld(true);
  const bones = []; scene.traverse(node => { if (node.isBone) bones.push(node); });
  const chest = ['Spine02', 'Spine2', 'Spine01', 'Spine1', 'Spine'].map(name => bones.find(bone => bone.name === name)).find(Boolean); if (!chest) return gltf;
  const bounds = new THREE.Box3().setFromObject(scene, true), unit = (bounds.max.y - bounds.min.y) / HEIGHT;
  const place = new THREE.Matrix4().compose(new THREE.Vector3((bounds.min.x + bounds.max.x) / 2, bounds.min.y, chest.getWorldPosition(new THREE.Vector3()).z), new THREE.Quaternion(), new THREE.Vector3(unit, unit, unit));
  const root = new THREE.Group(); root.name = 'worn-on-the-back'; root.add(piece.scene.clone(true));
  if (color !== undefined) root.traverse(node => { if (node.isMesh) { node.material = node.material.clone(); node.material.color.setHex(color).multiplyScalar(1.6); } });
  place.premultiply(chest.matrixWorld.clone().invert()).decompose(root.position, root.quaternion, root.scale); chest.add(root);
  return { ...gltf, scene, scenes: [scene] };
}
/** Puts sculpted armour on a body in its rest pose: each mesh `on-<bone>` follows that bone. The cached body is not touched. */
export function hangSuit(gltf, suit) {
  const scene = cloneSkeleton(gltf.scene); scene.updateMatrixWorld(true);
  const bones = new Map(); scene.traverse(node => { if (node.isBone) bones.set(node.name, node); });
  const chest = bones.get('Spine02'); if (!chest) return gltf;
  const bounds = new THREE.Box3().setFromObject(scene, true), unit = (bounds.max.y - bounds.min.y) / HEIGHT;
  const place = new THREE.Matrix4().compose(new THREE.Vector3((bounds.min.x + bounds.max.x) / 2, bounds.min.y, chest.getWorldPosition(new THREE.Vector3()).z), new THREE.Quaternion(), new THREE.Vector3(unit, unit, unit));
  const worn = new Map();
  suit.scene.updateMatrixWorld(true);
  suit.scene.traverse(node => {
    const bone = node.isMesh && bones.get(node.name.replace(/^on-/, '')); if (!bone) return;
    const material = worn.get(node.material) ?? worn.set(node.material, node.material.clone()).get(node.material);
    material.userData.ownColours = true;
    const piece = new THREE.Mesh(node.geometry, material); piece.name = `suit-${bone.name}`; piece.castShadow = piece.receiveShadow = true;
    bone.matrixWorld.clone().invert().multiply(place).multiply(node.matrixWorld).decompose(piece.position, piece.quaternion, piece.scale);
    bone.add(piece);
  });
  return { ...gltf, scene, scenes: [scene] };
}
async function dressedBody({ body, back, suit }) {
  let gltf = await wardrobe.loadGeneratedAsset(`body-${body}`);
  if (suit) gltf = hangSuit(gltf, await wardrobe.loadGeneratedAsset(`suit-${suit}`));
  if (!back) return gltf;
  return hangOnBack(gltf, await wardrobe.loadGeneratedAsset(back.cape === undefined ? 'gear-trophies' : 'gear-cape'), back.cape);
}

const bosses = new Map();
export const bossWearsWardrobe = type => Object.hasOwn(BOSS_OUTFITS, type);
/** A boss hunter in one piece, made once: body, mask and back, its own materials in its own colours. */
export function loadBossHunter(type) {
  if (!bosses.has(type)) bosses.set(type, (async () => {
    const { body, mask, back, suit, colors } = BOSS_OUTFITS[type]; let gltf = await dressedBody({ body, back, suit });
    if (mask) gltf = composeCharacterWithBiomask(gltf, await wardrobe.loadGeneratedAsset(`mask-${mask}`), parseBiomaskCalibration(maskCalibration(body, mask)));
    else if (!back && !suit) { const scene = cloneSkeleton(gltf.scene); gltf = { ...gltf, scene, scenes: [scene] }; }
    if (colors) {
      const own = new Map(); gltf.scene.traverse(node => { if (node.isMesh) node.material = own.get(node.material) ?? own.set(node.material, node.material.clone()).get(node.material); });
      const worn = { id: `boss-${type}`, skin: [colors[0], .5], armor: [colors[1], .6], mask: [colors[2], .72] };
      applyHunterSkin({ skinMaterials: [], armorMaterials: [], characterColours: worn, _importedCharacter: { adapter: { root: gltf.scene, materials: [...own.values()], skinMaterials: [] } } });
    }
    // The clips were recorded on other proportions: only the turns of the joints are kept.
    const animations = gltf.animations.map(clip => new THREE.AnimationClip(clip.name, clip.duration, clip.tracks.filter(track => track.name.endsWith('.quaternion'))));
    return { ...gltf, animations };
  })().catch(error => { bosses.delete(type); throw error; }));
  return bosses.get(type);
}

/** Opens the body and the mask of a hunter ahead of the mission, so it never starts in its coded stand-in. */
export const prepareHunter = id => {
  const entry = hunterVisualLibrary.getGeneratedAssetEntry(id), mask = entry?.characterRig?.biomask?.assetKey;
  return Promise.allSettled([entry && id, mask].filter(Boolean).map(key => hunterVisualLibrary.loadGeneratedAsset(key)));
};
/** What Player asks by default: the verified models first, then the wardrobe. A browser is needed to read the files. */
export const hunterVisualLibrary = {
  getGeneratedAssetEntry: key => getGeneratedAssetEntry(key) ?? (/^mask-/.test(key) ? wardrobe.getGeneratedAssetEntry(key) : typeof window === 'undefined' ? null : wardrobeEntry(key)),
  loadGeneratedAsset: key => { const entry = getGeneratedAssetEntry(key) ? null : wardrobeEntry(key);
    return entry ? dressedBody(entry.wardrobe) : /^mask-/.test(key) ? wardrobe.loadGeneratedAsset(key) : loadGeneratedAsset(key); }
};
