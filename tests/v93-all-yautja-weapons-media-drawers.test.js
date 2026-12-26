import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';

import {
  CHARACTERS_DATA,
  EXTENDED_HUNTERS_DATA,
  PLAYABLE_HUNTERS_DATA,
  ULTIMATE_YAUTJA_ARMORY,
  COMPLETE_YAUTJA_ARMORY,
  resolveYautjaBaseWeapon
} from '../js/data/charactersData.js';
import {
  EXPANDED_YAUTJA_HUNTERS_V93,
  EXTENDED_YAUTJA_ARMORY_V93
} from '../js/data/YautjaBaseExpandedHunters.js';
import {
  HUNTER_WEAPON_PROFILES,
  HUNTER_WEAPON_CATEGORIES,
  ADAPTED_GADGETS,
  resolveHunterLoadout,
  hunterEquipmentLabel
} from '../js/data/hunterArsenal.js';
import { hunterCombatStyle } from '../js/data/hunterCombatStyles.js';
import { hunterMusouProfile } from '../js/data/hunterMusouProfiles.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { createHunterWeaponGeometry } from '../js/graphics/HunterModel.js';
import { Player } from '../js/entities/Player.js';
import { AudioEngine } from '../js/engine/AudioEngine.js';
import { UIManager } from '../js/ui/UIManager.js';
import { WeaponWheel } from '../js/ui/WeaponWheel.js';
import { getHunterIllustration, getDedicatedTacticalIcon } from '../js/ui/ModernAaaVisualAssets.js';

const silentAudio = new Proxy({}, { get: () => () => {} });

function createMockAudioContext() {
  let nodes = 0;
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  return {
    currentTime: 1.0,
    sampleRate: 44100,
    state: 'running',
    get nodes() { return nodes; },
    createGain() { return { gain: param(), connect() {} }; },
    createBiquadFilter() { return { type: 'bandpass', frequency: param(), Q: param(), connect() {} }; },
    createOscillator() { nodes++; return { type: 'sine', frequency: param(), connect() {}, start() {}, stop() {} }; },
    createBuffer(_c, len) { return { getChannelData: () => new Float32Array(len) }; },
    createBufferSource() { nodes++; return { buffer: null, playbackRate: param(), connect() {}, start() {}, stop() {} }; }
  };
}

function makeFakeElement(tag) {
  let _html = '';
  const el = {
    tag,
    className: '',
    get innerHTML() { return _html; },
    set innerHTML(v) { _html = String(v ?? ''); if (_html === '') el.children = []; },
    innerText: '',
    textContent: '',
    open: false,
    disabled: false,
    type: '',
    dataset: {},
    style: {},
    attrs: {},
    classes: new Set(),
    children: [],
    classList: {
      add(...cs) { for (const c of cs) el.classes.add(c); },
      remove(...cs) { for (const c of cs) el.classes.delete(c); },
      toggle(c, force) { if (force === undefined) { if (el.classes.has(c)) el.classes.delete(c); else el.classes.add(c); } else if (force) el.classes.add(c); else el.classes.delete(c); },
      contains(c) { return el.classes.has(c); }
    },
    setAttribute(k, v) { el.attrs[k] = v; },
    appendChild(child) { el.children.push(child); return child; },
    append(...kids) { el.children.push(...kids); },
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; }
  };
  return el;
}

test('v93.0 Complete Yautja Roster (200 playable): every Yautja_Base character binds cleanly with unique Musou, portrait & stats', () => {
  assert.equal(CHARACTERS_DATA.length, 7);
  assert.equal(EXTENDED_HUNTERS_DATA.length, 193);
  assert.equal(PLAYABLE_HUNTERS_DATA.length, 200);
  assert.equal(EXPANDED_YAUTJA_HUNTERS_V93.length, 100);

  const ids = new Set();
  const musous = new Set();
  const portraits = new Set();
  for (const h of PLAYABLE_HUNTERS_DATA) {
    assert.equal(ids.has(h.id), false, `Duplicate hunter id ${h.id}`);
    ids.add(h.id);
    assert.equal(h.reference.fidelity1to1Verified, false);
    assert.ok(Array.isArray(h.yautjaBaseRefs) && h.yautjaBaseRefs.length >= 1, `${h.id} missing Yautja_Base ref`);
    assert.ok(h.stats.hp > 0 && h.stats.maxHp === h.stats.hp && h.stats.moveSpeed > 0, `${h.id} invalid stats`);
    assert.equal(resolveHunterLoadout(h.id, { fidelityMode: 'faithful' }).referenceKnown, true, h.id);
    assert.equal(hunterCombatStyle(h.id).fidelity1to1Verified, false);
    const m = hunterMusouProfile(h.id);
    assert.equal(m.fidelity1to1Verified, false);
    musous.add(m.name);
    const svg = getHunterIllustration(h.id);
    assert.match(svg, /viewBox="0 0 240 240"/);
    portraits.add(svg);
  }
  assert.equal(musous.size, 200);
  assert.equal(portraits.size, 200);

  // Build & dispose representative 3D meshes across all 5 media buckets
  for (const id of ['grendel_king_predator', 'stone_heart_predator', 'grand_elder_neca_predator', 'meta_predator_green_lantern', 'ca_toll_predator', 'mal_rek_hish', 'three_sparks_predator']) {
    const data = PLAYABLE_HUNTERS_DATA.find(h => h.id === id);
    assert.ok(data, `Missing representative hunter ${id}`);
    const scene = new THREE.Scene();
    const player = new Player(scene, data, silentAudio);
    player.dispose();
    assert.equal(scene.children.length, 0);
  }
});

test('v93.0 Complete Yautja Armory (30 playable weapons, 11 gadgets, 51 codex items): 3D geometry, icons, SFX & combat actions', () => {
  const allWeaponIds = Object.keys(HUNTER_WEAPON_PROFILES);
  // 30 sourced weapons, plus the original alternative versions that name one of them as parent.
  assert.equal(allWeaponIds.filter(id => !HUNTER_WEAPON_PROFILES[id].parent).length, 30);
  assert.equal(ADAPTED_GADGETS.length, 11);
  assert.equal(ULTIMATE_YAUTJA_ARMORY.length, 36);
  assert.equal(COMPLETE_YAUTJA_ARMORY.length, 51);
  assert.equal(EXTENDED_YAUTJA_ARMORY_V93.length, 23);

  const categorized = HUNTER_WEAPON_CATEGORIES.flatMap(c => c.items);
  assert.equal(new Set(categorized).size, allWeaponIds.length, 'HUNTER_WEAPON_CATEGORIES must cover all playable weapons');

  for (const id of allWeaponIds) {
    assert.ok(hunterEquipmentLabel(id).length > 3, `Missing label for ${id}`);
    assert.match(getDedicatedTacticalIcon(id), /viewBox="0 0 64 64"/, `Missing 64x64 icon for ${id}`);
    const geo = createHunterWeaponGeometry(id);
    assert.ok(geo.attributes.position.count >= 24, `${id} sculpted geometry empty`);
    assert.ok(geo.attributes.position.array.every(Number.isFinite), `${id} non-finite vertex`);
    geo.dispose();
  }
  for (const gid of ADAPTED_GADGETS) {
    assert.ok(hunterEquipmentLabel(gid).length > 3);
    assert.match(getDedicatedTacticalIcon(gid), /viewBox="0 0 64 64"/);
  }
  for (const item of EXTENDED_YAUTJA_ARMORY_V93) {
    assert.ok(resolveYautjaBaseWeapon(item.id)?.id === item.ybId, `Missing Yautja_Base weapon binding for ${item.id}`);
  }

  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isInitialized = true;
  audio.isMuted = false;

  for (const fn of [
    'playHeavyImpactHammer', 'playShockGauntletPulse', 'playSpeargunFire',
    'playPlasmaPistolShot', 'playEnergyFlechetteBurst', 'playDualBlazerBeam',
    'playBurnerRifleBlast', 'playEngineerRifleShot'
  ]) {
    const before = ctx.nodes;
    audio[fn]();
    assert.ok(ctx.nodes > before, `${fn} must schedule Web Audio nodes`);
  }

  const scene = new THREE.Scene();
  const grendel = PLAYABLE_HUNTERS_DATA.find(h => h.id === 'grendel_king_predator');
  const player = new Player(scene, grendel, audio);
  player.applyLoadout({ fidelityMode: 'adapted', primary: 'norse_hammer', secondary: 'engineer_gun' });

  player.activeWeapon = 'norse_hammer';
  assert.equal(player.getWeaponState().actionMethod, 'lightAttack');
  assert.ok(player.lightAttack()?.damage > 0);

  for (const rangedId of ['speargun', 'plasma_pistol', 'netgun', 'energy_flechette', 'eye_of_ra', 'engineer_gun', 'dual_blazer', 'burner_rifle']) {
    player.activeWeapon = rangedId;
    player.specialtyWeaponCooldown = 0;
    assert.equal(player.getWeaponState().actionMethod, 'fireSpecialtyWeapon');
    const shot = player.fireSpecialtyWeapon(null);
    assert.ok(shot && shot.weaponId === rangedId && shot.damage > 0, `${rangedId} failed to fire`);
  }

  // WeaponWheel dynamically exposes newly equipped weapons outside 1719 strict mode
  const wheel = new WeaponWheel(() => {}, () => player);
  wheel.open();
  assert.ok(wheel.weapons.some(w => w.id === 'norse_hammer'));
  assert.ok(wheel.weapons.some(w => w.id === 'engineer_gun'));
  player.dispose();
});

test('v93.0 Filter "TOUS" Media Drawers: Character Select & Level Select render collapsible <details> drawers by media and auto-open on search', () => {
  const prevDoc = globalThis.document;
  try {
    const charList = makeFakeElement('div');
    const levelGrid = makeFakeElement('div');
    const allCharPill = makeFakeElement('button');
    const allLevelPill = makeFakeElement('button');
    const charFilterBar = makeFakeElement('div');
    charFilterBar.querySelector = sel => (sel.includes('all') ? allCharPill : null);
    const levelFilterBar = makeFakeElement('div');
    levelFilterBar.querySelector = sel => (sel.includes('all') ? allLevelPill : null);

    globalThis.document = {
      getElementById(id) {
        if (id === 'char-list-buttons') return charList;
        if (id === 'char-filter-bar') return charFilterBar;
        if (id === 'levels-grid-container') return levelGrid;
        if (id === 'level-filter-bar') return levelFilterBar;
        return null;
      },
      createElement: makeFakeElement,
      querySelectorAll: () => []
    };

    const ui = Object.create(UIManager.prototype);
    ui.selectedChar = PLAYABLE_HUNTERS_DATA[0];
    ui.selectedLevel = LEVELS_DATA[0];
    ui.selectCharacter = c => { ui.selectedChar = c; };

    // 1. Filter 'all' renders 5 collapsible media drawers covering all 200 hunters
    ui.initCharacterSelect('all', '');
    assert.equal(allCharPill.textContent, 'TOUS (200)');
    assert.equal(charList.classList.contains('has-media-drawers'), true);
    assert.equal(charList.children.length, 5, 'Should render 5 media drawers (film, game, comic, novel, toy)');
    const buckets = charList.children.map(d => d.dataset.mediaBucket);
    assert.deepEqual(buckets, ['film', 'game', 'comic', 'novel', 'toy']);
    const totalCards = charList.children.reduce((sum, d) => sum + d.children[1].children.length, 0);
    assert.equal(totalCards, 200, 'All 200 hunters must be distributed across the 5 media drawers');
    assert.equal(charList.children[0].open, true, 'Film drawer open by default');
    assert.equal(charList.children[3].open, false, 'Unselected Novel drawer collapsed by default');

    // 2. Searching auto-opens matching drawers
    ui.initCharacterSelect('all', 'Ca’toll');
    assert.equal(charList.children.length, 1);
    assert.equal(charList.children[0].dataset.mediaBucket, 'novel');
    assert.equal(charList.children[0].open, true, 'Matching drawer auto-opens on search');

    // 3. Specific media filter renders flat list without drawers
    ui.initCharacterSelect('toy', '');
    assert.equal(charList.classList.contains('has-media-drawers'), false);
    assert.ok(charList.children.length >= 2 && charList.children.every(c => c.tag === 'button'));

    // 4. Level Select filter 'all' renders 3 media drawers covering all 72 maps
    ui.initLevelSelect('all', '');
    assert.equal(allLevelPill.textContent, 'TOUS (72)');
    assert.equal(levelGrid.classList.contains('has-media-drawers'), true);
    assert.equal(levelGrid.children.length, 3);
    const totalMaps = levelGrid.children.reduce((sum, d) => sum + d.children[1].children.length, 0);
    assert.equal(totalMaps, 72);

    // 5. HTML & CSS declare drawer pills and rules
    const html = readFileSync(resolve('index.html'), 'utf8');
    const css = readFileSync(resolve('css/styles.css'), 'utf8');
    assert.ok(html.includes('data-filter="novel"') && html.includes('data-filter="toy"'));
    assert.ok(css.includes('.media-drawer-group') && css.includes('.media-drawer-summary'));
  } finally {
    globalThis.document = prevDoc;
  }
});
