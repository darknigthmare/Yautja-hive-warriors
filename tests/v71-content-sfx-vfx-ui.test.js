import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { AudioEngine } from '../js/engine/AudioEngine.js';
import { ParticleSystem } from '../js/engine/ParticleSystem.js';
import { GamepadControls } from '../js/engine/GamepadControls.js';
import { GamepadGameBridge } from '../js/engine/GamepadGameBridge.js';
import { SyntheticsManager } from '../js/entities/Synthetics.js';
import { ColonialMarinesManager } from '../js/entities/ColonialMarines.js';
import { CHARACTERS_DATA } from '../js/data/charactersData.js';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { UIManager } from '../js/ui/UIManager.js';
import { WeaponWheel } from '../js/ui/WeaponWheel.js';
import { LoreCodexManager } from '../js/ui/LoreCodex.js';
import { SandboxEditor } from '../js/ui/SandboxEditor.js';
import { YAUTJA_SEVEN_RANKS, computeYautjaStanding } from '../js/engine/YautjaRankProgression.js';
import {
  HUNTER_MINIATURE_ILLUSTRATIONS,
  BIOME_MINIATURE_ILLUSTRATIONS,
  DEDICATED_TACTICAL_ICONS,
  getHunterIllustration,
  getBiomeIllustration,
  getDedicatedTacticalIcon,
  renderModernSquareSlot
} from '../js/ui/ModernAaaVisualAssets.js';

function createMockAudioContext() {
  let oscCount = 0;
  let bufferCount = 0;
  const param = () => ({
    value: 0,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {}
  });
  return {
    currentTime: 1.0,
    sampleRate: 44100,
    state: 'running',
    get stats() { return { oscCount, bufferCount }; },
    resume() {},
    createGain() { return { gain: param(), connect() {} }; },
    createBiquadFilter() { return { type: 'lowpass', frequency: param(), Q: param(), connect() {} }; },
    createOscillator() {
      oscCount++;
      return { type: 'sine', frequency: param(), detune: param(), connect() {}, start() {}, stop() {} };
    },
    createBuffer(_channels, length) {
      return { getChannelData: () => new Float32Array(length) };
    },
    createBufferSource() {
      bufferCount++;
      return { buffer: null, loop: false, playbackRate: param(), connect() {}, start() {}, stop() {} };
    }
  };
}

test('AudioEngine implements all 18 newly wired procedural Web Audio synthesizers without external audio files', () => {
  const audio = new AudioEngine();
  const ctx = createMockAudioContext();
  audio.ctx = ctx;
  audio.masterGain = ctx.createGain();
  audio.isInitialized = true;

  const methods = [
    'playGuanThweiRiposte',
    'playSmartDiscRicochet',
    'playBearTrapSnap',
    'playCheyenneFlyby',
    'playDistressBeaconPing',
    'playEngineerGravitationalVortex',
    'playExplosion',
    'playFeralBoltLaserLock',
    'playFlamethrowerRoar',
    'playPlasmaBurnerFlame',
    'playHealthPickup',
    'playMedicTreatment',
    'playSupplyPickup',
    'playHeavyHydraulicGate',
    'playSentrySpinUp',
    'playWarhornBlast',
    'playWristbladeClash',
    'playWristComputerBeep',
    'playM41aGrenadeLaunch'
  ];

  for (const name of methods) {
    assert.equal(typeof audio[name], 'function', `Missing AudioEngine.${name}`);
    const before = ctx.stats.oscCount + ctx.stats.bufferCount;
    audio[name]();
    const after = ctx.stats.oscCount + ctx.stats.bufferCount;
    assert.ok(after > before, `AudioEngine.${name}() must schedule procedural audio nodes`);
  }
});

test('ParticleSystem emits distinct four-faction visceral fluids, explosions, and floating spore clouds within budget', () => {
  const scene = new THREE.Scene();
  const ps = new ParticleSystem(scene);
  const origin = new THREE.Vector3(2, 1.2, -3);

  ps.emitAlienBloodSpurt(origin, 14);
  assert.ok(ps.particles.some(p => p.mesh.material.color.getHex() === 0x39ff14 || p.mesh.material.color.getHex() === 0x84cc16));

  const countAfterXeno = ps.particles.length;
  ps.emitSyntheticFluid(origin, 12);
  assert.ok(ps.particles.length > countAfterXeno);
  assert.ok(ps.particles.some(p => p.mesh.material.color.getHex() === 0xf5f5fa));

  const countAfterSynth = ps.particles.length;
  ps.emitHumanBlood(origin, 10);
  assert.ok(ps.particles.length > countAfterSynth);
  assert.ok(ps.particles.some(p => p.mesh.material.color.getHex() === 0x8a0303));

  ps.emitYautjaPhosphorBlood(origin, 10);
  ps.emitExplosion(origin, 0xff5500, 18);
  ps.emitSporeCloud(origin, 10);
  ps.emitSmoke(origin, 6);
  ps.emitAcidSmoke(origin, 10);
  assert.ok(ps.particles.some(p => p.noGravity === true), 'Spore and smoke particles must drift without downward gravity');
  assert.ok(ps.particles.length <= ps.maxParticles, 'Particle pool must stay bounded');

  ps.update(0.05);
  ps.clear();
  assert.equal(ps.particles.length, 0);
});

test('GamepadControls and GamepadGameBridge trigger W3C dual-rumble haptics and respect reduced-motion', () => {
  let lastEffect = null;
  const mockPad = {
    connected: true,
    vibrationActuator: {
      type: 'dual-rumble',
      playEffect(type, params) {
        lastEffect = { type, params };
        return Promise.resolve('complete');
      }
    }
  };
  const controls = new GamepadControls({ getGamepads: () => [mockPad] });
  const ok = controls.triggerHaptic({ duration: 150, strongMagnitude: 0.8, weakMagnitude: 0.4 });
  assert.equal(ok, true);
  assert.equal(lastEffect.type, 'dual-rumble');
  assert.equal(lastEffect.params.duration, 150);
  assert.equal(lastEffect.params.strongMagnitude, 0.8);

  const bridge = Object.assign(Object.create(GamepadGameBridge.prototype), { controls });
  lastEffect = null;
  assert.equal(bridge.triggerHapticPulse({ duration: 90, strongMagnitude: 0.5, weakMagnitude: 0.25 }), true);
  assert.equal(lastEffect.params.duration, 90);
});

test('SyntheticsManager and ColonialMarinesManager differentiate Seegson, USCM, and National Guard callouts and fluids', () => {
  const scene = new THREE.Scene();
  const announcements = [];
  let synthFluidCalls = 0;
  const mockUi = { showAnnouncement: msg => announcements.push(msg) };
  const mockParticles = {
    emitSyntheticFluid() { synthFluidCalls++; },
    emitHumanBlood() {}
  };

  const mockAudio = new Proxy({}, { get: () => () => {} });
  const synths = new SyntheticsManager(scene, mockAudio, mockParticles);
  synths.ui = mockUi;
  synths.spawnSquad(new THREE.Vector3(0, 0, 0), 1, 'working_joe');
  synths.checkHits({ origin: synths.androids[0].mesh.position.clone(), radius: 4, damage: 45 });
  assert.ok(synthFluidCalls >= 1, 'Damaging a Working Joe must emit milky synthetic fluid');

  const targetMesh = new THREE.Group();
  targetMesh.position.copy(synths.androids[0].mesh.position).add(new THREE.Vector3(1.2, 0, 0));
  const dummyXeno = { mesh: targetMesh, position: targetMesh.position, hp: 100, maxHp: 100, takeDamage() {} };
  synths.androids[0].shootCooldown = 0;
  synths._seegsonDialogueCooldown = 0;
  synths.update(0.1, null, { aliens: [dummyXeno], checkMeleeHits() { return []; } });
  assert.ok(announcements.some(m => m.includes('WORKING JOE SEEGSON')), `Expected Seegson callout, got: ${announcements.join(' | ')}`);
  synths.clearSquad();

  const marines = new ColonialMarinesManager(scene, mockAudio);
  marines.ui = mockUi;
  marines.particles = mockParticles;
  marines.spawnSquad(new THREE.Vector3(0, 0, 0), 1);
  targetMesh.position.copy(marines.marines[0].mesh.position).add(new THREE.Vector3(8, 0, 0));
  marines.marines[0].shootCooldown = 0;
  marines._calloutCooldown = 0;
  announcements.length = 0;
  marines.update(0.1, null, { aliens: [dummyXeno], checkMeleeHits() { return []; } });
  assert.ok(announcements.some(m => m.includes('ESCADRON USCM')), `Expected USCM callout, got: ${announcements.join(' | ')}`);
  marines.clearSquad();

  marines.spawnNationalGuard(new THREE.Vector3(0, 0, 0), 1);
  targetMesh.position.copy(marines.marines[0].mesh.position).add(new THREE.Vector3(8, 0, 0));
  marines.marines[0].shootCooldown = 0;
  marines._calloutCooldown = 0;
  announcements.length = 0;
  marines.update(0.1, null, { aliens: [dummyXeno], checkMeleeHits() { return []; } });
  assert.ok(announcements.some(m => m.includes('GARDE NATIONALE')), `Expected National Guard callout, got: ${announcements.join(' | ')}`);
  marines.clearSquad();
});

test('ModernAaaVisualAssets provides 8 unique hunter portraits, 26 unique panoramic map miniatures, and zero-emoji data', () => {
  const hunters = ['jungle_hunter', 'city_hunter', 'wolf_predator', 'berserker_predator', 'alpha_predator', 'feral_predator', 'samurai_predator', 'viking_predator'];
  const hunterSvgs = new Set(hunters.map(id => getHunterIllustration(id)));
  assert.equal(hunterSvgs.size, 8);
  for (const svg of hunterSvgs) {
    assert.ok(svg.startsWith('<svg') && svg.includes('viewBox="0 0 240 240"'));
  }

  assert.equal(LEVELS_DATA.length, 72);
  const levelSvgs = new Set();
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

  for (const lvl of LEVELS_DATA) {
    assert.equal(emojiRegex.test(lvl.icon), false, `Level ${lvl.id} icon must be emoji-free`);
    assert.ok(lvl.icon.startsWith('biome_'), `Level ${lvl.id} icon must use biome_* token`);
    const svg = getBiomeIllustration(lvl.id);
    assert.ok(svg.startsWith('<svg') && svg.includes('viewBox="0 0 320 180"'), `Invalid panoramic SVG for ${lvl.id}`);
    assert.equal(levelSvgs.has(svg), false, `Duplicate panoramic SVG miniature on level ${lvl.id}`);
    levelSvgs.add(svg);
  }
  assert.equal(levelSvgs.size, 72);

  for (const char of CHARACTERS_DATA) {
    assert.equal(emojiRegex.test(char.icon), false, `Character ${char.id} icon must be emoji-free`);
    assert.equal(emojiRegex.test(char.weapons.uniqueAbility), false, `Character ${char.id} uniqueAbility must be emoji-free`);
  }

  for (const iconKey of ['wristblades', 'combistick', 'smart_disc', 'bolt_gun', 'smartgun', 'warhorn', 'shield', 'cloak_state', 'parry_state', 'mud_state', 'acid_state', 'target_lock', 'period_1719']) {
    assert.ok(Object.hasOwn(DEDICATED_TACTICAL_ICONS, iconKey), `Missing dedicated icon: ${iconKey}`);
    assert.ok(getDedicatedTacticalIcon(iconKey).includes('viewBox="0 0 64 64"'));
  }
  assert.ok(renderModernSquareSlot('wristblades', { label: 'LAMES', tier: 'elite' }).includes('tactical-square-slot'));
});

test('WeaponWheel enforces 1719 period lock (AUD-123) and Diegetic Biomask Active State Bar reflects live combat states', () => {
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  try {
    const bar = {
      innerHTML: '',
      hidden: true,
      classList: {
        toggle(cls, force) { if (cls === 'hidden') bar.hidden = Boolean(force); }
      }
    };
    const banner = {
      innerText: '',
      innerHTML: '',
      style: {},
      classList: { remove() {}, add() {} }
    };
    globalThis.document = {
      getElementById(id) {
        if (id === 'hud-active-states-bar') return bar;
        return null;
      }
    };
    globalThis.window = { game: { lockedTargetPos: new THREE.Vector3(1, 2, 3) } };

    const wheel = new WeaponWheel(() => {}, () => ({
      fidelityMode: 'faithful',
      preyEquipmentSourceLevel: 'prey_comanche_territory',
      serializePreyEquipment: () => ({ hasTaabeBow: true, taabeArrowAmmo: 5, hasNaruAxe: false })
    }));
    wheel.open();
    const report = wheel.getComplianceReport();
    assert.equal(report.is1719Reference, true);
    assert.equal(report.compliantWithAud123, true);
    assert.ok(report.admittedWeapons.includes('wristblades'));
    assert.ok(report.admittedWeapons.includes('taabe_bow'));
    assert.ok(report.lockedWeapons.includes('smart_disc'));
    assert.ok(report.lockedWeapons.includes('katana'));

    const ui = Object.create(UIManager.prototype);
    ui.selectedLevel = { id: 'prey_comanche_territory' };
    const chips = ui.updateActiveStatesBar({
      isCloaked: true,
      hasParryRiposte: true,
      riposteTimer: 2.4,
      isBlocking: true,
      visionMode: 1,
      isMudCoated: true,
      mudCoatedTimer: 11.2,
      visorAcidBurn: 0.35,
      fidelityMode: 'faithful'
    });
    const ids = chips.map(c => c.id);
    assert.deepEqual(ids, ['cloak', 'riposte', 'shield', 'vision', 'lock', 'mud', 'acid', 'era1719']);
    assert.equal(bar.hidden, false);
    assert.ok(bar.innerHTML.includes('RIPOSTE 3S'));
    assert.ok(bar.innerHTML.includes('FIDÉLITÉ 1719'));

    ui.announcementBanner = banner;
    ui.announcementQueue = ['WORKING JOE SEEGSON : "Vous ne devriez pas être ici."'];
    ui.processAnnouncementQueue();
    assert.ok(banner.innerHTML.includes('Seegson Tungsten Bolt Gun'));
    clearTimeout(ui.announcementTimeout);
  } finally {
    globalThis.document = prevDoc;
    globalThis.window = prevWin;
  }
});

test('YautjaRankProgression, 8-tab LoreCodex encyclopedia, and SandboxEditor cover all 7 ranks, 36 armory items, and 32 terrains', () => {
  assert.equal(YAUTJA_SEVEN_RANKS.length, 7);
  assert.deepEqual(YAUTJA_SEVEN_RANKS.map(r => r.id), ['youngling', 'unblooded', 'young_blood', 'blooded', 'elite', 'elder', 'ancient']);
  assert.equal(computeYautjaStanding({ totalKos: 0, skullsCollected: 0 }).rankId, 'youngling');
  assert.equal(computeYautjaStanding({ totalKos: 5, skullsCollected: 0, ascensionBlooded: true }).rankId, 'blooded');
  assert.equal(computeYautjaStanding({ totalKos: 2500, skullsCollected: 40, highestCombo: 120 }).rankId, 'ancient');

  const prevDoc = globalThis.document;
  try {
    const mkSelect = () => ({ options: [], appendChild(o) { this.options.push(o); }, addEventListener() {} });
    const selects = {
      'select-sandbox-level': mkSelect(),
      'select-sandbox-hunter': mkSelect(),
      'select-sandbox-boss': mkSelect()
    };
    globalThis.document = {
      getElementById: id => selects[id] ?? null,
      createElement: tag => ({ tag, className: '', innerText: '', textContent: '', innerHTML: '', children: [], options: [], appendChild(c) { this.children.push(c); }, addEventListener() {} }),
      createTextNode: text => ({ text })
    };

    const sandbox = new SandboxEditor(() => {});
    assert.equal(sandbox.config.bossType, 'xenomorph_queen');
    assert.equal(selects['select-sandbox-level'].options.length, 73); // 1 default + 72 maps
    assert.equal(selects['select-sandbox-hunter'].options.length, 101); // 1 default + 100 playable hunters
    assert.ok(selects['select-sandbox-boss'].options.some(o => o.value === 'trilobite_prime'));
    assert.ok(selects['select-sandbox-boss'].options.some(o => o.value === 'none'));

    const codex = Object.create(LoreCodexManager.prototype);
    codex.contentBox = {
      children: [],
      set innerHTML(v) { this._html = v; this.children = []; },
      get innerHTML() { return this._html ?? ''; },
      appendChild(c) { this.children.push(c); }
    };

    codex.activeTab = 'bosses';
    codex.renderTabContent();
    assert.equal(codex.contentBox.children.length, 46);

    codex.activeTab = 'armory';
    codex.renderTabContent();
    assert.equal(codex.contentBox.children.length, 36);

    codex.activeTab = 'atlas';
    codex.renderTabContent();
    assert.equal(codex.contentBox.children.length, 72);
  } finally {
    globalThis.document = prevDoc;
  }
});
