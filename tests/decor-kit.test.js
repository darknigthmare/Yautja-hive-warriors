import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { CONSTRUCTION, buildWith, constructionSet, dressConstruction } from '../js/graphics/ConstructionSurface.js';
import { framedBlock, frameBlocks } from '../js/graphics/FramedBlocks.js';
import { decorGeometry, hasDecor, loadDecorKit, placeDecor, readDecorKit } from '../js/graphics/DecorKit.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';

const HOME = new URL('../public', import.meta.url), table = JSON.parse(readFileSync(new URL('../public/assets/decor/kit.json', import.meta.url)));
const bytes = () => { const b = readFileSync(new URL('../public/assets/decor/kit.bin', import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const build = id => { const env = new EnvironmentManager(new THREE.Scene()); env.buildLevelEnvironment(LEVELS_DATA.find(level => level.id === id)); return env; };
const solid = env => env.colliders.map(c => [c.x, c.z, c.radius, c.halfWidth, c.halfDepth, c.height, c.owner].join('/')).join('\n');

test('every construction set has its two pictures', () => {
  for (const [set, look] of Object.entries(CONSTRUCTION)) for (const kind of ['color', 'relief']) assert.ok(existsSync(new URL(`${HOME}/assets/textures/construction/${look.picture ?? set}-${kind}.webp`)), `${set} ${kind}`);
});

test('water, glass, lamps and pictured signs keep their own surface', () => {
  const of = (o, type = 'station') => constructionSet(new THREE.MeshStandardMaterial(o), type);
  assert.equal(of({ color: 0x888888, metalness: .6 }), 'hull'); assert.equal(of({ color: 0x888888, metalness: 0 }, 'temple'), 'masonry');
  assert.equal(of({ transparent: true, opacity: .4 }), null); assert.equal(of({ emissive: 0xffffff, emissiveIntensity: 1 }), null); assert.equal(of({ map: new THREE.Texture() }), null);
  const root = new THREE.Group(), material = new THREE.MeshStandardMaterial(); root.add(new THREE.Mesh(new THREE.BoxGeometry(), material), new THREE.Mesh(new THREE.BoxGeometry(), material));
  assert.equal(dressConstruction(root, 'station'), 1); assert.equal(dressConstruction(root, 'station'), 0, 'a material is dressed once');
  assert.throws(() => buildWith(new THREE.MeshStandardMaterial(), 'cheese'));
});

test('a framed block fills exactly the box it replaces', () => {
  for (const [w, h, d] of [[10, 8, 2.5], [2.4, 5.5, .4], [32, .8, 1.2], [1.1, 1.4, 1], [.4, 1, .4], [6, 3, 6]]) for (const grown of [false, true]) {
    const g = framedBlock(w, h, d, grown); g.computeBoundingBox(); const size = g.boundingBox.getSize(new THREE.Vector3());
    [w, h, d].forEach((value, i) => assert.ok(Math.abs(size.getComponent(i) - value) < .02, `${w}x${h}x${d}`)); assert.ok(g.attributes.position.count / 3 < 1500);
    const p = g.attributes.position, n = g.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); assert.ok(b.cross(c).dot(m.fromBufferAttribute(n, i)) > 0, 'faces look outwards'); }
  }
});

test('the kit is whole: positions within bounds, both parts drawn, nothing cut short', () => {
  const pieces = readDecorKit(table, bytes()); assert.ok(pieces.size >= 30);
  assert.throws(() => readDecorKit(table, new ArrayBuffer(1000)), /cut short/);
  for (const info of pieces.values()) assert.ok(info.far <= info.solid && info.solid <= info.indices && info.vertices < 65536, info.name);
});

test('the sculpted places keep the collision volumes and walk surfaces of the coded ones', async () => {
  assert.equal(hasDecor('wall_station'), false); assert.equal(placeDecor(null, 'wall_station', [{}], null), null, 'without the kit callers keep their own shapes');
  const levels = ['romulus_station', 'antarctic_pyramid', 'capcom_san_drad_city', 'xenomorph_prime', 'ryushi_desert_outpost'], before = levels.map(id => { const env = build(id), out = [solid(env), env.referenceWalkSurfaces.length]; env.clearEnvironment(); return out; });
  assert.equal(await loadDecorKit(async (url, kind) => kind === 'json' ? table : bytes()), true);
  for (const name of Object.keys(table)) { const { body } = decorGeometry(name, 'snow'); assert.ok(body.index.count > 100, name); assert.ok([...body.attributes.position.array.slice(0, 300)].every(Number.isFinite)); }
  levels.forEach((id, i) => {
    const env = build(id); assert.equal(solid(env), before[i][0], `${id}: colliders`); assert.equal(env.referenceWalkSurfaces.length, before[i][1]);
    let placed = 0; env.root.traverse(node => { if (node.userData.sculptedDecor) placed++; }); assert.ok(placed > 6, `${id}: ${placed} sculpted parts`);
    assert.ok(env.perimeterModules.length > 0); env.updateBattlefieldVisibility([new THREE.Vector3()]); assert.ok(env.perimeterModules.every(({ near, far }) => near[0].visible !== far[0].visible), 'one version of a wall at a time');
    env.clearEnvironment();
  });
});
