import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Player } from '../js/entities/Player.js';
import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { HUNTER_WEAPON_PROFILES, HUNTER_ARSENAL_PROFILES, HUNTER_EQUIPMENT_LABELS, resolveHunterLoadout, getHunterLoadoutOptions } from '../js/data/hunterArsenal.js';
import { HUNTER_SKINS, SKIN_MARKS } from '../js/data/hunterSkins.js';
import { createHunterWeaponGeometry } from '../js/graphics/HunterWeapons.js';
import { applyHunterSkin } from '../js/graphics/HunterSkins.js';

const audio = new Proxy({}, { get: () => () => {} });
const makePlayer = (id = 'celtic_predator') => new Player(new THREE.Scene(), PLAYABLE_HUNTERS_DATA.find(hunter => hunter.id === id), audio);
const alternatives = Object.entries(HUNTER_WEAPON_PROFILES).filter(([, profile]) => profile.parent);
const LOWER_IS_BETTER = new Set(['timing', 'cooldown']);

test('each alternative weapon gains somewhere and pays elsewhere against its parent', () => {
  assert.equal(alternatives.length, 8);
  for (const [id, own] of alternatives) {
    const base = HUNTER_WEAPON_PROFILES[own.parent]; let better = 0, worse = 0;
    for (const key of Object.keys(base)) {
      assert.ok(Number.isFinite(own[key]), `${id}.${key}`);
      const gain = (own[key] / base[key] - 1) * (LOWER_IS_BETTER.has(key) ? -1 : 1);
      if (gain > 0) better++; if (gain < 0) worse++;
      assert.ok(Math.abs(gain) < .5, `${id}.${key} strays too far from its parent`);
    }
    assert.ok(better && worse, `${id} must be a trade`);
    // Sustained damage stays within 15 % of the parent, in melee and at range.
    assert.ok(Math.abs(own.damage / own.timing / (base.damage / base.timing) - 1) < .15, `${id} melee rate`);
    if (base.cooldown) assert.ok(Math.abs(own.projectileDamage / own.cooldown / (base.projectileDamage / base.cooldown) - 1) < .15, `${id} shot rate`);
    assert.match(HUNTER_EQUIPMENT_LABELS[id], /création/);
  }
});

test('alternatives and outfits stay out of every reference kit', () => {
  for (const character of Object.keys(HUNTER_ARSENAL_PROFILES)) {
    const options = getHunterLoadoutOptions(character, 'faithful');
    assert.ok(alternatives.every(([id]) => !options.weapons.includes(id)));
    const kit = resolveHunterLoadout(character, { fidelityMode: 'faithful', primary: 'war_club_skull', skin: 'ember' });
    assert.equal(kit.skin, 'original'); assert.ok(!HUNTER_WEAPON_PROFILES[kit.primary].parent);
  }
  const player = makePlayer(); player.applyLoadout({ fidelityMode: 'faithful', skin: 'ember' });
  assert.equal(player.hunterSkin, 'original'); assert.equal(player.selectWeapon('smart_disc_saw', false), false); player.dispose();
});

test('a saved loadout keeps its outfit; an older or altered one still loads', () => {
  const saved = JSON.parse(JSON.stringify(resolveHunterLoadout('celtic_predator', { primary: 'viking_axe_bearded', skin: 'abyss' })));
  const again = resolveHunterLoadout('celtic_predator', saved); assert.equal(again.skin, 'abyss'); assert.equal(again.primary, 'viking_axe_bearded');
  for (const skin of [undefined, null, 7, 'gone', '__proto__']) assert.equal(resolveHunterLoadout('celtic_predator', { primary: 'katana', skin }).skin, 'original');
});

test('alternatives use the moves of their parent with their own numbers', () => {
  const player = makePlayer(); player.applyLoadout({});
  const fire = { smart_disc_saw: 'throwSmartDisc', shuriken_triple: 'throwShuriken', compound_bow_recurve: 'fireCompoundBow', plasma_pistol_heavy: 'fireSpecialtyWeapon' };
  for (const [id, method] of Object.entries(fire)) {
    assert.ok(player.selectWeapon(id, false)); assert.equal(player.getWeaponState().actionMethod, method);
    const shot = player[method](null); assert.equal(shot.damage, HUNTER_WEAPON_PROFILES[id].projectileDamage);
    assert.equal(player.getWeaponState().actionCooldownRemaining, HUNTER_WEAPON_PROFILES[id].cooldown); assert.ok(!player[method](null), 'the shared cooldown holds');
  }
  assert.ok(player.selectWeapon('war_club_skull', false)); assert.equal(player.getWeaponState().actionMethod, 'lightAttack');
  player.dispose();
});

test('every weapon has its own silhouette and only names material slots that exist', () => {
  const player = makePlayer(), seen = new Set();
  for (const id of Object.keys(HUNTER_WEAPON_PROFILES).filter(id => id !== 'wristblades')) {
    const geometry = createHunterWeaponGeometry(id); geometry.computeBoundingBox();
    assert.ok(geometry.groups.length && geometry.groups.every(group => player.secWeaponMesh.material[group.materialIndex]), id);
    assert.ok(geometry.attributes.position.count / 3 < 5000, id);
    seen.add([geometry.attributes.position.count, ...geometry.boundingBox.getSize(new THREE.Vector3()).toArray().map(value => value.toFixed(3))].join()); geometry.dispose();
  }
  assert.equal(seen.size, Object.keys(HUNTER_WEAPON_PROFILES).length - 1);
  assert.ok(player.secWeaponMesh.material.every(material => player.armorMaterials.includes(material)), 'the cloak must reach every part of the weapon');
  player.dispose();
});

test('an outfit is private to one player, survives the cloak and comes off exactly', () => {
  const first = makePlayer(), second = makePlayer(), look = player => [...player.skinMaterials, ...player.armorMaterials].map(m => [m.name, m.color.getHex(), m.roughness, m.metalness, m.opacity, m.map?.uuid]);
  const before = look(first), other = look(second);
  for (const skin of HUNTER_SKINS) for (const marks of Object.values(skin.marks ?? {})) assert.ok(SKIN_MARKS.includes(marks.kind));
  applyHunterSkin(first, 'obsidian'); const dressed = look(first); assert.notDeepEqual(dressed, before); assert.deepEqual(look(second), other);
  first.toggleCloak(); applyHunterSkin(first, 'ember'); assert.ok(first.skinMaterials[0].opacity < .3); assert.equal(first.armorMaterials[0].roughness, .08);
  first.toggleCloak(); assert.equal(first.armorMaterials[0].roughness, .8); assert.equal(first.armorMaterials[0].opacity, 1);
  applyHunterSkin(first, 'original'); assert.deepEqual(look(first), before); first.dispose(); second.dispose();
});

test('cloak and outfit reach the materials that are drawn once the solved gait has taken the body over', () => {
  const player = makePlayer(), drawn = () => { const all = new Set(); player.locomotion.visualRoot.traverse(mesh => { if (mesh.isMesh) for (const m of [mesh.material].flat()) if (['skin', 'armor', 'honed-alloy'].includes(m.name)) all.add(m); }); return [...all]; };
  player.locomotion.enableGait(); player.locomotion.gait.scan(); assert.equal(drawn().length, 3);
  applyHunterSkin(player, 'ember'); assert.ok(drawn().every(material => material.customProgramCacheKey().startsWith('outfit-v1') && material.userData.gait));
  player.toggleCloak(); assert.ok(drawn().every(material => material.opacity < .3 && material.transparent)); player.dispose();
});
