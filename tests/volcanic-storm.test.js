import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { LEVELS_DATA } from '../js/data/levelsData.js';

test('the ash storm of Acheron names levels that exist and blows nowhere else', async () => {
  const source = await readFile(new URL('../js/entities/ReferenceEnvironmentMechanisms.js', import.meta.url), 'utf8');
  const body = source.slice(source.indexOf('  updateVolcanicAshStorm('), source.indexOf('\n  }\n', source.indexOf('  updateVolcanicAshStorm(')));
  const update = new Function('glowTexture', 'THREE', `return ({ ${body.trim()} } }).updateVolcanicAshStorm`)(() => null, { BufferGeometry: class { setAttribute() {} attributes = {}; }, BufferAttribute: class {}, PointsMaterial: class {}, Points: class {} });
  const told = level => { let said = 0; update.call({ root: { name: `arena-${level}` }, random: Math.random, addReferenceObject() {}, volcanicStorm: { active: false, timer: 1, duration: 0, ashSystem: null } }, 2, null, null, { showAnnouncement: () => { said++; } }); return said; };
  assert.deepEqual(LEVELS_DATA.filter(level => told(level.id)).map(level => level.id).sort(), ['hadleys_hope_colony', 'lv426_derelict']);
});
