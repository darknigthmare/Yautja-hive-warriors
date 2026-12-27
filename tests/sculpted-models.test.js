import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BATTLE_BODIES, BOSS_BODIES, RARE_BODIES, BODY_ALIASES } from '../js/data/battleBodies.js';
import * as THREE from 'three';
import { BOSS_OUTFITS, HEADS, MASKS, SUITS, hunterOutfit } from '../js/data/hunterWardrobe.js';
import { hangSuit, maskCalibration, wardrobeEntry } from '../js/graphics/HunterWardrobe.js';
import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { ASCENSION_WORLDS } from '../js/data/AscensionWorlds.js';
import { createBattleBody } from '../js/graphics/BattleBodies.js';
import { GENERATED_ASSETS } from '../js/graphics/GeneratedAssetManifest.js';
import { createEggModel } from '../js/graphics/CreatureModels.js';

const root = new URL('../public/models/', import.meta.url);
const read = path => { const data = fs.readFileSync(new URL(path, root)); assert.equal(data.toString('latin1', 0, 4), 'glTF', path); return JSON.parse(data.toString('utf8', 20, 20 + data.readUInt32LE(12))); };
const triangles = (gltf, mesh) => mesh.primitives.reduce((sum, primitive) => sum + gltf.accessors[primitive.indices].count / 3, 0);

test('every sculpted body of the armies exists with five lighter and lighter levels', () => {
  const files = new Set(Object.values(BATTLE_BODIES).flat().map(entry => entry.file));
  for (const file of files) {
    const gltf = read(`battle/${file}.glb`), counts = gltf.meshes.map(mesh => ({ name: mesh.name, count: triangles(gltf, mesh) })).sort((a, b) => a.name.localeCompare(b.name)).map(level => level.count);
    assert.equal(counts.length, 5, file);
    for (let level = 1; level < 5; level++) assert.ok(counts[level] < counts[level - 1], `${file}: level ${level} is not lighter`);
    assert.ok(counts[0] <= 32000, `${file}: ${counts[0]} triangles close by`); assert.ok(counts[4] <= 1000, `${file}: ${counts[4]} triangles far away`);
  }
});

test('the special bodies are known, and loaded only by the missions that bring them', () => {
  for (const [boss, kind] of Object.entries(BOSS_BODIES)) { assert.ok(BOSS_REGISTRY[boss], boss); assert.ok(BATTLE_BODIES[kind], kind); assert.ok(RARE_BODIES.includes(kind), kind); }
  for (const alias of Object.values(BODY_ALIASES)) assert.ok(BATTLE_BODIES[alias], alias);
  const named = JSON.stringify(ASCENSION_WORLDS).match(/"(fauna|prey)-[a-z-]+"/g) ?? [];
  for (const kind of named) assert.ok(BATTLE_BODIES[JSON.parse(kind)], kind);
});

test('every playable hunter and hunter boss is dressed with files that exist', () => {
  const has = name => fs.existsSync(new URL(`hunters/${name}.glb`, root)), worn = [...PLAYABLE_HUNTERS_DATA.map(({ id }) => [id, hunterOutfit(id)]), ...Object.entries(BOSS_OUTFITS)];
  for (const [id, { body, mask, back }] of worn) {
    assert.ok(HEADS[body] && has(`body-${body}`), `${id}: body ${body}`);
    if (mask) { assert.ok(MASKS.includes(mask) && has(`mask-${mask}`), `${id}: mask ${mask}`); assert.ok(maskCalibration(body, mask).scale.every(value => value > 0), id); }
    for (const gear of Object.keys(back ?? {})) assert.ok(has(`gear-${gear}`), `${id}: ${gear}`);
  }
  for (const id of Object.keys(BOSS_OUTFITS)) assert.ok(BOSS_REGISTRY[id], id);
  assert.ok(PLAYABLE_HUNTERS_DATA.some(({ id }) => wardrobeEntry(id)));
});

test('the egg file holds a shell and four lips at three levels', () => {
  const names = read('battle/egg.glb').nodes.map(node => node.name);
  for (const piece of ['carapace', 'petal-0', 'petal-1', 'petal-2', 'petal-3']) for (const level of [0, 1, 2]) assert.ok(names.includes(`${piece}-${level}`), `${piece}-${level}`);
});

test('without the files the models written in code stay', () => {
  assert.equal(createBattleBody('warrior'), null);
  assert.equal(createEggModel().children.filter(part => part.name.startsWith('petal-')).length, 4);
});

test('a hunter weighs little enough to be ready behind the loading screen', () => {
  const weigh = key => fs.statSync(new URL(`../public${GENERATED_ASSETS[key].url}`, import.meta.url)).size / 1e6;
  for (const key of ['jungle_hunter', 'city_hunter', 'feral_predator', 'wolf_predator', 'alpha_predator', 'samurai_predator', 'viking_predator']) {
    const mask = GENERATED_ASSETS[key].characterRig.biomask?.assetKey, total = weigh(key) + (mask ? weigh(mask) : 0);
    assert.ok(total <= 28, `${key}: ${total.toFixed(1)} MB`);
  }
});

test('eight known hunters wear armour made for them, one mesh per bone, and it follows the bones', () => {
  const ids = Object.keys(SUITS); assert.equal(new Set(Object.values(SUITS)).size, 16);
  for (const id of ids) {
    const { body, suit } = hunterOutfit(`${id}_predator`), gltf = read(`hunters/suit-${suit}.glb`), bones = new Set(read(`hunters/body-${body}.glb`).nodes.map(node => node.name));
    assert.ok(PLAYABLE_HUNTERS_DATA.some(profile => profile.id === `${id}_predator`), id);
    const pieces = gltf.nodes.filter(node => node.mesh !== undefined);
    assert.ok(pieces.length >= 6 && pieces.every(node => bones.has(node.name.replace(/^on-/, ''))), suit);
    assert.ok(pieces.reduce((sum, node) => sum + triangles(gltf, gltf.meshes[node.mesh]), 0) <= 13500, suit);
  }
  const scene = new THREE.Group(), hips = new THREE.Bone(), chest = new THREE.Bone(); chest.name = 'Spine02'; chest.position.y = 1; hips.add(chest); scene.add(hips);
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1)); trunk.position.y = 1; scene.add(trunk);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .2), new THREE.MeshStandardMaterial()); plate.name = 'on-Spine02'; plate.position.y = 4.31 / 2;
  const worn = hangSuit({ scene }, { scene: new THREE.Group().add(plate) }).scene, piece = worn.getObjectByName('suit-Spine02'), at = new THREE.Vector3();
  worn.updateMatrixWorld(true); assert.ok(Math.abs(piece.getWorldPosition(at).y - 1) < 1e-6);
  piece.parent.position.y = 2; worn.updateMatrixWorld(true); assert.ok(Math.abs(piece.getWorldPosition(at).y - 2) < 1e-6);
  assert.equal(scene.getObjectByName('suit-Spine02'), undefined, 'the shared body stays bare');
});
