/* User Interface Manager & Minimap Renderer */

import { updateSecondHunterPanel } from './SecondHunterPanel.js';
import confetti from 'canvas-confetti';
import { AccessibilityPreferences, drawAccessibleMarker } from './AccessibilityPreferences.js';
import { readStored, readStoredNumber, writeStored } from './storage.js';
import * as THREE from 'three';
import { PLAYABLE_HUNTERS_DATA } from '../data/charactersData.js';
import { HUNTER_WEAPON_PROFILES, baseWeaponId, hunterEquipmentLabel } from '../data/hunterArsenal.js';
import { LEVELS_DATA } from '../data/levelsData.js';
import { BOSS_REGISTRY } from '../data/BossRegistry.js';
import {
  getHunterIllustration,
  getBiomeIllustration,
  getDedicatedTacticalIcon,
  getYautjaRankBadgeUrl,
  renderAaaHunterVisual,
  renderAaaBiomeVisual
} from './ModernAaaVisualAssets.js';
import { computeYautjaStanding } from '../engine/YautjaRankProgression.js';
import { readHuntRecords } from '../engine/HuntLeaderboard.js';
import {
  BOSS_TROPHY_RELICS,
  HUNT_CHALLENGES,
  HUNT_DIFFICULTY_TIERS,
  describeChallengeConstraints,
  isChallengeCompleted,
  isRelicUnlocked,
  readEquippedTrophyRelic,
  saveEquippedTrophyRelic
} from '../engine/HuntChallenges.js';
import { hiveCoordinationFeedback } from './OperationPanel.js';
import { debriefConsequences, combatReadabilityState } from './TacticalPresentation.js';
import { operationMapFrontEntries, renderOperationFrontLegend, drawOperationFrontLabel } from './OperationMapLabels.js';
import { readInsertionPreference, writeInsertionPreference } from '../data/CanonicalInsertions.js';

const bossDisplayNames = {
  xenomorph_queen:'REINE XÉNOMORPHE',fiorina_runner:'RUNNER DE FIORINA',nostromo_drone:'XÉNOMORPHE DU NOSTROMO',paradise_neomorph:'NÉOMORPHE DE PARADISE',hold_predalien:'PREDALIEN DE LA CALE',queen:'REINE XÉNOMORPHE',praetorian:'PRÉTORIEN',predalien:'PRÉDALIEN',predalien_queen:'PRÉDALIEN — RENCONTRE ADAPTÉE',imperial_queen:'REINE IMPÉRIALE',empress_matriarch:'IMPÉRATRICE DE LA RUCHE',the_offspring:'THE OFFSPRING',predalien_abomination:'ABOMINATION PRÉDALIENNE',predalien_matriarch_titan:'MATRIARCHE TITAN — CRÉATION ORIGINALE',rogue_king_prime:'ROGUE KING',awakened_engineer:'INGÉNIEUR ÉVEILLÉ',trilobite_prime:'TRILOBITE PRIME',berserker_super_predator:'BERSERKER / MR. BLACK',ultimate_upgrade_predator:'UPGRADE PREDATOR',feral_predator_boss:'FERAL PREDATOR',apex_gladiator_predator:'GLADIATEUR DE L’ARÈNE',jungle_hunter_boss:'JUNGLE HUNTER',city_hunter_boss:'CITY HUNTER',grendel_king_boss:'ROI GRENDEL — SEIGNEUR D’ARÈNE',kalisk_apex_boss:'KALISK — PRÉDATEUR APEX DE GENNA',mad_predator_boss:'MAD PREDATOR — CHASSEUR ENRAGÉ',hybrid_king_boss:'ROI HYBRIDE — SOUVERAIN MUTANT',stone_heart_boss:'STONE HEART — COLOSSE CYBERNÉTIQUE',predator_king_boss:'PREDATOR KING — SOUVERAIN DE L’INVASION',super_last_hunt_boss:'SUPER PREDATOR — PRÉDATEUR ULTIME',razor_claws_boss:'RAZOR CLAWS — FAUCHEUR BIOMÉCANIQUE',chrysalis_boss:'CHRYSALIS — CUIRASSÉ DE LA RUCHE',hunter_borgia_boss:'HUNTER BORGIA — HYBRIDE CYBERNÉTIQUE',arachnoid_boss:'ARACHNOID — CHASSEUR ACIDE',vydrach_boss:'VY’DRACH ALPHA — PRÉDATEUR DE LV-742',grid_alpha_xenomorph:'GRID — ALPHA BALAFRÉ DU FILET',specimen_six_alpha:'SPECIMEN 6 — MATRIARCHE ALPHA',river_ghost_stalker:'RIVER GHOST — TRAQUEUR CAMOUFLÉ',snes_crocodile_xenomorph:'CROCODILE XÉNOMORPHE — REPTILE DE LA RUCHE'
};
export const bossHUDLabel = boss => boss?.profileName ?? bossDisplayNames[boss?.type] ?? BOSS_REGISTRY[boss?.type]?.label?.toUpperCase() ?? 'ADVERSAIRE';

const cardinalDirections = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];

// Keep the objective copy and map projection deterministic for UI checks and
// for callers that do not own a DOM (the progression state is read-only here).
export function battlefieldHUDState(progression, layout, player, combatDirector, players = []) {
  if (!progression || !layout?.sectors?.length || !player?.position) return null;
  const sector = progression.currentSector;
  if (!sector) return null;
  const progress = progression.progress;
  const completed = new Set(progression.completedSectorIds);
  const unlocked = new Set(progression.unlockedSectorIds);
  const target = progression.objectivePosition;
  const dx = (target?.x ?? player.position.x) - player.position.x;
  const dz = (target?.z ?? player.position.z) - player.position.z;
  const distance = Math.hypot(dx, dz);
  const direction = cardinalDirections[(Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8];
  const primaryCanInteract = Boolean(progression.canInteract?.(player));
  const secondaryCanInteract = players.some(other => other && other !== player && progression.canInteract?.(other));
  const interactionText = primaryCanInteract && secondaryCanInteract ? '[ E / Entrée ] Activer le relais'
    : secondaryCanInteract ? '[ Entrée ] Joueur 2 · Activer le relais' : '[ E ] Activer le relais';
  return {
    sectorId: sector.id,
    sectorName: sector.name,
    sectorCount: `${progress.index + 1} / ${progress.total}`,
    objectiveText: progression.objectiveText,
    navigationText: progression.complete ? 'Toutes les zones sont sécurisées.'
      : `${direction} · ${Math.round(distance)} m${progress.completed ? ' · Passage ouvert' : ' · Objectif'}`,
    canInteract: primaryCanInteract || secondaryCanInteract,
    interactionText,
    relayPhase: sector.objective.type === 'interact' ? (progression.currentState?.relayPhase ?? 'awaiting-activation') : null,
    inGrace: Boolean(combatDirector?.isInGrace),
    steps: layout.sectors.map((item, index) => ({ id: item.id, name: item.name, number: index + 1,
      state: completed.has(item.id) ? 'complete' : item.id === sector.id ? 'active' : unlocked.has(item.id) ? 'unlocked' : 'locked' }))
  };
}

export class UIManager {
  get selectedLevel() { return this._selectedLevel; }
  set selectedLevel(level) {
    this._selectedLevel = level;
    for (const card of this.levelSelectMenu?.querySelectorAll('.level-card') ?? []) {
      const selected = card.dataset.levelId === level?.id;
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-pressed', String(selected));
      card.disabled = Boolean(this._operationLevelBound);
    }
  }

  setOperationLevel(level) {
    // An authored operation owns its terrain. Only manual card clicks are
    // constrained; checkpoint and mission restoration may still set the level.
    this._operationLevelBound = Boolean(level);
    this.selectedLevel = level ?? this.selectedLevel;
    const grid = this.levelSelectMenu?.querySelector?.('#levels-grid-container');
    if (!grid) return;
    if (!this.operationLevelNotice) {
      this.operationLevelNotice = document.createElement('p');
      this.operationLevelNotice.className = 'operation-level-notice';
      this.operationLevelNotice.setAttribute('data-operation-level-notice', '');
      this.operationLevelNotice.setAttribute('role', 'status');
      grid.before(this.operationLevelNotice);
    }
    this.operationLevelNotice.classList.toggle('hidden', !level);
    this.operationLevelNotice.textContent = level
      ? `Terrain de cette opération : ${level.name}. Pour choisir un autre terrain, sélectionnez « Trois fronts — terrain sélectionné » ou le mode Chasse.` : '';
  }

  constructor() {
    // Screens
    this.mainMenu = document.getElementById('main-menu');
    this.charSelectMenu = document.getElementById('char-select-menu');
    this.levelSelectMenu = document.getElementById('level-select-menu');
    this.inGameHud = document.getElementById('in-game-hud');
    this.trophyModal = document.getElementById('trophy-modal');
    this.challengesModal = document.getElementById('challenges-modal');
    this.citadelScreen = document.getElementById('citadel-screen');
    this.optionsModal = document.getElementById('options-modal');
    this.gameOverScreen = document.getElementById('game-over-screen');

    // Overlays
    this.thermalOverlay = document.getElementById('thermal-overlay');
    this.cloakOverlay = document.getElementById('cloak-overlay');
    this.screenFlash = document.getElementById('screen-flash');

    // HUD Elements
    this.hudPlayerName = document.getElementById('hud-player-name');
    this.hudHpFill = document.getElementById('hud-hp-fill');
    this.hudHpText = document.getElementById('hud-hp-text');
    this.hudPlasmaFill = document.getElementById('hud-plasma-fill');
    this.hudPlasmaText = document.getElementById('hud-plasma-text');
    this.hudMusouFill = document.getElementById('hud-musou-fill');
    this.hudMusouText = document.getElementById('hud-musou-text');
    this.hudKoCount = document.getElementById('hud-ko-count');
    this.hudHonorScore = document.getElementById('hud-honor-score');
    this.hudLevelName = document.getElementById('hud-level-name');
    this.hudWaveCounter = document.getElementById('hud-wave-counter');
    this.battlefieldObjective = document.getElementById('battlefield-objective');
    this.battlefieldSectorName = document.getElementById('battlefield-sector-name');
    this.battlefieldSectorCount = document.getElementById('battlefield-sector-count');
    this.battlefieldSectorProgress = document.getElementById('battlefield-sector-progress');
    this.battlefieldObjectiveText = document.getElementById('battlefield-objective-text');
    this.battlefieldNavigation = document.getElementById('battlefield-navigation');
    this.battlefieldInteraction = document.getElementById('battlefield-interaction');
    this.battlefieldGrace = document.getElementById('battlefield-grace');
    this._battlefieldHUD = null;

    // Prompts
    this.comboDisplay = document.getElementById('combo-display');
    this.comboCount = document.getElementById('combo-count');
    this.executionPrompt = document.getElementById('execution-prompt');
    this.announcementBanner = document.getElementById('ability-announcement');
    this.announcementQueue = [];
    this.isShowingAnnouncement = false;
    this.announcementTimeout = null;

    // Minimap
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

    // Selections
    this.selectedChar = PLAYABLE_HUNTERS_DATA[0];
    this.selectedLevel = LEVELS_DATA[0];

    // Trophy Data Persistent Storage
    this.trophyStats = {
      totalKos: Math.floor(readStoredNumber('yautja_total_kos')),
      skullsCollected: Math.floor(readStoredNumber('yautja_skulls')),
      highestCombo: Math.floor(readStoredNumber('yautja_max_combo'))
    };

    this.initCharacterSelect();
    this.initLevelSelect();
    this.initHudAndForgeIcons();
    this.setupAccessibility();
    this.setupSettings();
    this.updateMainMenuTelemetry();
  }

  updateMainMenuTelemetry() {
    const bar = document.getElementById?.('menu-aaa-telemetry-bar');
    if (!bar) return;
    const standing = this.getHunterStanding?.();
    const skulls = this.trophyStats?.skullsCollected ?? 0;
    const bossCount = Object.keys(BOSS_REGISTRY).length;
    const rankSegment = standing ? `${standing.rankLabel} (NV.${standing.hunterLevel}) · ${skulls} CRÂNES · ` : '';
    const line = `${rankSegment}${PLAYABLE_HUNTERS_DATA.length} CHASSEURS · ${LEVELS_DATA.length} TERRAINS · ${bossCount} BOSS · ${HUNT_CHALLENGES.length} ÉPREUVES`;
    const medal = document.getElementById?.('menu-rank-medallion');
    if (medal && standing) medal.src = getYautjaRankBadgeUrl(standing.rankId);
    const textEl = document.getElementById?.('menu-aaa-telemetry-text');
    if (textEl) textEl.textContent = line;
    else bar.textContent = line;
  }

  initHudAndForgeIcons() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    for (const iconNode of document.querySelectorAll('[data-tactical-icon]')) {
      const iconId = iconNode.getAttribute('data-tactical-icon');
      if (iconId) iconNode.innerHTML = getDedicatedTacticalIcon(iconId);
    }
    for (const slot of document.querySelectorAll('#hud-equipped-slots-container .ability-slot')) {
      if (slot.querySelector('.slot-icon-container')) continue;
      const iconBox = document.createElement('div');
      iconBox.className = 'slot-icon-container hud-slot-icon';
      iconBox.innerHTML = getDedicatedTacticalIcon(slot.id);
      slot.prepend(iconBox);
    }
    for (const card of document.querySelectorAll('#clan-armory-forge-modal .forge-item-card')) {
      const btn = card.querySelector('button[id]');
      const iconEl = card.querySelector('.forge-icon');
      if (btn && iconEl) {
        iconEl.classList.add('slot-icon-container');
        iconEl.innerHTML = getDedicatedTacticalIcon(btn.id);
      }
    }
    for (const item of document.querySelectorAll('#game-over-screen .end-stat-item')) {
      if (item.querySelector('.slot-icon-container')) continue;
      item.classList.add('tactical-square-slot');
      const valEl = item.querySelector('.value');
      const slotId = valEl?.id === 'end-ko-count' ? 'trophy_harvest' : valEl?.id === 'end-honor-pts' ? 'honor_score' : 'skull_trophies';
      const iconBox = document.createElement('div');
      iconBox.className = 'slot-icon-container end-stat-icon';
      iconBox.innerHTML = getDedicatedTacticalIcon(slotId);
      item.prepend(iconBox);
    }
    for (const card of document.querySelectorAll('#trophy-modal .trophy-stat-card')) {
      if (card.querySelector('.slot-icon-container')) continue;
      card.classList.add('tactical-square-slot');
      const numEl = card.querySelector('.stat-num');
      const iconId = numEl?.id === 'trophy-total-kos' ? 'trophy_harvest' : numEl?.id === 'trophy-skulls-collected' ? 'skull_trophies' : 'shuriken';
      const iconBox = document.createElement('div');
      iconBox.className = 'slot-icon-container trophy-stat-icon';
      iconBox.innerHTML = getDedicatedTacticalIcon(iconId);
      card.prepend(iconBox);
    }
  }

  showScreen(screenElement) {
    document.querySelectorAll('.ui-screen').forEach(screen => {
      const hidden = screen !== screenElement;
      screen.classList.toggle('hidden', hidden);
      screen.setAttribute('aria-hidden', String(hidden));
    });
    if (!screenElement) return;
    screenElement.scrollTop = 0;
    document.dispatchEvent(new CustomEvent('ui-screen-change', { detail: { screen: screenElement.id } }));
    // Never steal keyboard focus from the game canvas during combat.
    if (!['in-game-hud', 'photo-mode-hud'].includes(screenElement.id)) {
      requestAnimationFrame(() => screenElement.querySelector('button:not(:disabled), input')?.focus({ preventScroll: true }));
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  setupAccessibility() {
    document.querySelectorAll('.ui-screen').forEach(screen => {
      screen.setAttribute('aria-hidden', String(screen.classList.contains('hidden')));
      const heading = screen.querySelector('h1, h2');
      if (heading && !heading.id) heading.id = `${screen.id}-title`;
      if (heading) screen.setAttribute('aria-labelledby', heading.id);
    });
    document.querySelectorAll('.modal-card').forEach(card => {
      if (card.parentElement.getAttribute('role') !== 'dialog') card.setAttribute('role', 'dialog');
      const heading = card.querySelector('h1, h2');
      if (heading) card.setAttribute('aria-labelledby', heading.id || `${card.parentElement.id}-title`);
    });
    window.addEventListener('keydown', event => {
      const visible = document.querySelector('.ui-screen:not(.hidden)');
      if (event.key === 'Escape' && !window.game?.isPlaying && visible && visible !== this.mainMenu) {
        event.preventDefault();
        this.showScreen(visible.id === 'loadout-prep-screen' ? this.levelSelectMenu : this.mainMenu);
      }
      if (event.key === 'Tab' && visible?.querySelector('.modal-card')) {
        const controls = [...visible.querySelectorAll('button:not(:disabled), input, select, [tabindex="0"]')].filter(e => e.getClientRects().length);
        if (!controls.length) return;
        const target = event.shiftKey && document.activeElement === controls[0] ? controls.at(-1)
          : !event.shiftKey && document.activeElement === controls.at(-1) ? controls[0] : null;
        if (target) { event.preventDefault(); target.focus(); }
      }
    });
  }

  setupSettings() {
    this.presentationPreferences=new AccessibilityPreferences({document});
    const prefControls={palette:document.getElementById('setting-map-palette'),symbols:document.getElementById('setting-marker-symbols'),reducedFlashes:document.getElementById('setting-reduced-flashes')};
    for(const[key,control]of Object.entries(prefControls))if(control){if(key==='palette')control.value=this.presentationPreferences.get()[key];else control.checked=this.presentationPreferences.get()[key];control.addEventListener('change',()=>this.presentationPreferences.set({[key]:key==='palette'?control.value:control.checked}));}

    const graphics = document.getElementById('setting-graphics-quality');
    const graphicsStatus = document.getElementById('graphics-quality-status');
    if (graphics) {
      const saved = readStored('yautja_graphics_quality', 'balanced');
      graphics.value = ['low', 'balanced', 'high'].includes(saved) ? saved : 'balanced';
      const updateStatus = () => {
        const info = window.game?.renderer.getQualityInfo?.();
        if (graphicsStatus) graphicsStatus.textContent = info && info.effective !== info.requested
          ? 'Les effets ont été adaptés pour garder une image fluide.' : '';
      };
      graphics.addEventListener('change', () => {
        writeStored('yautja_graphics_quality', graphics.value);
        window.game?.renderer.setQuality?.(graphics.value);
        updateStatus();
      });
      document.addEventListener('graphics-quality-change', updateStatus);
      document.addEventListener('ui-screen-change', updateStatus);
    }
    const detailedHUD=document.getElementById('setting-detailed-hud');
    if(detailedHUD){detailedHUD.checked=readStored('yautja_detailed_hud','false')==='true';document.body.classList.toggle('hud-detailed',detailedHUD.checked);detailedHUD.addEventListener('change',()=>{document.body.classList.toggle('hud-detailed',detailedHUD.checked);writeStored('yautja_detailed_hud',String(detailedHUD.checked));});}
    const volume = document.getElementById('setting-volume');
    const output = document.getElementById('setting-volume-value');
    if (volume) {
      volume.value = String(Math.round(Math.min(1, readStoredNumber('yautja_audio_volume', 0.5)) * 100));
      output.textContent = `${volume.value} %`;
      volume.addEventListener('input', () => {
        const value = Number(volume.value) / 100;
        output.textContent = `${volume.value} %`;
        writeStored('yautja_audio_volume', value);
        window.game?.audio.setVolume(value);
      });
    }
    const musicVolume = document.getElementById('setting-music-volume'), musicOutput = document.getElementById('setting-music-volume-value');
    if (musicVolume) {
      musicVolume.value = String(Math.round(Math.min(1, readStoredNumber('yautja_music_volume', .6)) * 100));
      if (musicOutput) musicOutput.textContent = `${musicVolume.value} %`;
      musicVolume.addEventListener('input', () => { if (musicOutput) musicOutput.textContent = `${musicVolume.value} %`; window.game?.music?.setVolume(Number(musicVolume.value) / 100) ?? writeStored('yautja_music_volume', Number(musicVolume.value) / 100); });
    }
    const cinematics = document.getElementById('setting-cinematics');
    if (cinematics) {
      const saved = readStored('yautja_cinematics', 'full'); cinematics.value = ['full', 'short', 'off'].includes(saved) ? saved : 'full';
      cinematics.addEventListener('change', () => writeStored('yautja_cinematics', cinematics.value));
    }
    const insertionSelects = [
      document.getElementById('setting-insertion-craft'),
      document.getElementById('insertion-craft-select')
    ].filter(Boolean);
    if (insertionSelects.length) {
      const initialPref = readInsertionPreference();
      for (const select of insertionSelects) {
        select.value = initialPref;
        select.addEventListener('change', () => {
          const normalized = writeInsertionPreference(select.value);
          for (const other of insertionSelects) if (other !== select) other.value = normalized;
        });
      }
    }
    const reducedMotion = document.getElementById('setting-reduced-motion');
    if (reducedMotion) {
      reducedMotion.checked = readStored('yautja_reduced_motion', String(matchMedia('(prefers-reduced-motion: reduce)').matches)) === 'true';
      document.body.classList.toggle('reduced-motion', reducedMotion.checked);
      reducedMotion.addEventListener('change', () => {
        document.body.classList.toggle('reduced-motion', reducedMotion.checked);
        writeStored('yautja_reduced_motion', reducedMotion.checked);
      });
    }
  }

  _hunterFilterBucket(char) {
    if (char?.media === 'film' || char?.media === 'game' || char?.media === 'comic' || char?.media === 'novel' || char?.media === 'toy') {
      return char.media;
    }
    const src = `${char?.reference?.continuity ?? char?.reference?.sourceWork ?? ''} ${char?.name ?? ''} ${char?.classTag ?? ''}`.toLowerCase();
    if (/hunting grounds|concrete jungle|avp\s*\(?2010\)?|aliens vs\. predator \(2010\)|bg-386|avp2|2001|extinction|primal hunt|capcom|arcade|game boy|atari|jaguar|mortal kombat|mkx|evolution|wildlands|nes|retro/.test(src)) return 'game';
    if (/dark horse|comic|omnibus|kenner|neca|bad blood|fire and stone|life and death|deadliest of the species|rage war|forever midnight|marvel|archie|widow clan|machiko|1989|1718/.test(src)) return 'comic';
    return 'film';
  }

  _hunterMediaDrawerBucket(char) {
    if (char?.media === 'film' || char?.media === 'game' || char?.media === 'comic' || char?.media === 'novel' || char?.media === 'toy') {
      return char.media;
    }
    const src = `${char?.reference?.continuity ?? char?.reference?.sourceWork ?? ''} ${char?.name ?? ''} ${char?.classTag ?? ''}`.toLowerCase();
    if (/kenner|neca|series 16|tribute/.test(src) && !/fire and stone|bad blood|concrete jungle|predator 2|1987|prey/.test(src)) return 'toy';
    if (/rage war|rift war|forever midnight|flesh and blood|incursion|if it bleeds|eyes of the demon|ultimate prey|hunter’s planet|big game|south china sea|roman|anthologie/.test(src)) return 'novel';
    return this._hunterFilterBucket(char);
  }

  _levelMediaDrawerBucket(lvl) {
    const m = String(lvl?.sourceMedia ?? '').toLowerCase();
    if (m === 'film') return 'film';
    if (m === 'game') return 'game';
    return 'comic';
  }

  _createHunterCardButton(char, isSelected) {
    const btn = document.createElement('button');
    btn.type = 'button';
    if (btn.dataset) btn.dataset.hunterId = char.id;
    btn.setAttribute?.('aria-pressed', String(isSelected));
    btn.className = `char-btn-card tactical-square-slot ${isSelected ? 'active' : ''}`;
    btn.innerHTML = `
      <span class="slot-bracket-corner top-left"></span>
      <span class="slot-bracket-corner bottom-right"></span>
      <div class="char-avatar miniature-illustration-frame">${renderAaaHunterVisual(char.id)}</div>
      <div class="char-btn-info">
        <h4>${char.name}</h4>
        <p>${char.classTag}</p>
      </div>
    `;
    btn.addEventListener?.('click', () => {
      document.querySelectorAll?.('.char-btn-card')?.forEach(c => { c.classList?.remove?.('active'); c.setAttribute?.('aria-pressed', 'false'); });
      btn.classList?.add?.('active');
      btn.setAttribute?.('aria-pressed', 'true');
      this.selectCharacter(char);
    });
    return btn;
  }

  initCharacterSelect(filter = this._charFilter ?? 'all', query = this._charSearchQuery ?? '') {
    this._charFilter = filter;
    this._charSearchQuery = typeof query === 'string' ? query : '';
    const listContainer = document.getElementById('char-list-buttons');
    if (!listContainer) return;

    const filterBar = document.getElementById('char-filter-bar');
    if (filterBar) {
      const allPill = filterBar.querySelector?.('.filter-pill-btn[data-filter="all"]');
      if (allPill) allPill.textContent = `TOUS (${PLAYABLE_HUNTERS_DATA.length})`;
    }
    if (filterBar && !filterBar.dataset?.bound) {
      if (filterBar.dataset) filterBar.dataset.bound = '1';
      filterBar.querySelectorAll?.('.filter-pill-btn')?.forEach(pill => {
        pill.addEventListener?.('click', () => {
          const chosen = pill.dataset?.filter || 'all';
          filterBar.querySelectorAll?.('.filter-pill-btn')?.forEach(p => {
            const active = (p.dataset?.filter || 'all') === chosen;
            p.classList?.toggle?.('active', active);
            p.setAttribute?.('aria-pressed', String(active));
          });
          this.initCharacterSelect(chosen, this._charSearchQuery ?? '');
        });
      });
    }

    const searchInput = document.getElementById('char-search-input');
    if (searchInput && !searchInput.dataset?.bound) {
      if (searchInput.dataset) searchInput.dataset.bound = '1';
      searchInput.addEventListener?.('input', () => {
        this.initCharacterSelect(this._charFilter ?? 'all', searchInput.value ?? '');
      });
    }

    const q = this._charSearchQuery.trim().toLowerCase();
    const visibleHunters = PLAYABLE_HUNTERS_DATA.filter(c => {
      if (filter !== 'all') {
        const bucket = (filter === 'novel' || filter === 'toy') ? this._hunterMediaDrawerBucket(c) : this._hunterFilterBucket(c);
        if (bucket !== filter) return false;
      }
      if (!q) return true;
      return `${c.name} ${c.id} ${c.classTag} ${c.lore} ${c.reference?.continuity ?? ''} ${c.media ?? ''}`.toLowerCase().includes(q);
    });
    const currentId = this.selectedChar?.id ?? visibleHunters[0]?.id ?? PLAYABLE_HUNTERS_DATA[0].id;
    const hasCurrent = visibleHunters.some(h => h.id === currentId);

    listContainer.innerHTML = '';
    listContainer.classList?.toggle?.('has-media-drawers', filter === 'all');

    if (filter === 'all' && visibleHunters.length > 0) {
      const MEDIA_DRAWERS = [
        { id: 'film', label: 'FILMS & ANIMATION' },
        { id: 'game', label: 'JEUX VIDÉO' },
        { id: 'comic', label: 'COMICS & CROSSOVERS' },
        { id: 'novel', label: 'ROMANS & ANTHOLOGIES' },
        { id: 'toy', label: 'FIGURINES & TRIBUTS (NECA / KENNER)' }
      ];
      const grouped = new Map(MEDIA_DRAWERS.map(d => [d.id, []]));
      for (const char of visibleHunters) {
        const b = this._hunterMediaDrawerBucket(char);
        (grouped.get(b) ?? grouped.get('comic')).push(char);
      }
      let firstAssigned = false;
      for (const drawer of MEDIA_DRAWERS) {
        const items = grouped.get(drawer.id) ?? [];
        if (!items.length) continue;
        const details = document.createElement('details');
        details.className = 'media-drawer-group';
        if (details.dataset) details.dataset.mediaBucket = drawer.id;
        const containsSelected = items.some(h => h.id === currentId);
        details.open = Boolean(q || containsSelected || drawer.id === 'film');

        const summary = document.createElement('summary');
        summary.className = 'media-drawer-summary';
        summary.innerHTML = `<span class="media-drawer-title">${drawer.label}</span><span class="media-drawer-count">${items.length} CHASSEURS</span><span class="media-drawer-chevron" aria-hidden="true">▾</span>`;

        const grid = document.createElement('div');
        grid.className = 'media-drawer-grid';
        for (const char of items) {
          const isSelected = char.id === currentId || (!hasCurrent && !firstAssigned);
          if (isSelected) firstAssigned = true;
          grid.appendChild?.(this._createHunterCardButton(char, isSelected));
        }

        details.appendChild?.(summary);
        details.appendChild?.(grid);
        listContainer.appendChild?.(details);
      }
    } else {
      visibleHunters.forEach((char, index) => {
        const isSelected = char.id === currentId || (!hasCurrent && index === 0);
        listContainer.appendChild?.(this._createHunterCardButton(char, isSelected));
      });
    }

    const chosenChar = visibleHunters.find(h => h.id === currentId) ?? visibleHunters[0] ?? PLAYABLE_HUNTERS_DATA[0];
    this.selectCharacter(chosenChar);
  }

  selectCharacter(char) {
    this.selectedChar = char;
    const classTagEl = document.getElementById('char-class-tag');
    const nameEl = document.getElementById('char-name');
    const descEl = document.getElementById('char-desc');
    if (classTagEl) classTagEl.innerText = char.classTag;
    if (nameEl) nameEl.innerText = char.name;
    if (descEl) descEl.innerText = char.lore;

    let heroPreview = document.getElementById('char-hero-preview');
    if (!heroPreview && descEl && typeof document.createElement === 'function') {
      heroPreview = document.createElement('div');
      heroPreview.id = 'char-hero-preview';
      heroPreview.className = 'char-hero-preview miniature-illustration-frame';
      descEl.after?.(heroPreview);
    }
    if (heroPreview) heroPreview.innerHTML = renderAaaHunterVisual(char.id);

    const hudAvatar = document.getElementById('hud-avatar-icon');
    if (hudAvatar) {
      this._hudAvatarCharId = char.id;
      hudAvatar.classList?.add?.('miniature-illustration-frame');
      hudAvatar.innerHTML = renderAaaHunterVisual(char.id);
    }

    const hpEl = document.getElementById('stat-hp');
    const speedEl = document.getElementById('stat-speed');
    const dmgEl = document.getElementById('stat-damage');
    const plasmaEl = document.getElementById('stat-plasma');
    if (hpEl) hpEl.style.width = `${(char.stats.maxHp / 1400) * 100}%`;
    if (speedEl) speedEl.style.width = `${(char.stats.moveSpeed / 20) * 100}%`;
    if (dmgEl) dmgEl.style.width = `${(char.stats.meleeDamage / 200) * 100}%`;
    if (plasmaEl) plasmaEl.style.width = `${(char.stats.plasmaDamage / 350) * 100}%`;

    const cleanLabel = text => text ? String(text).replace(/^[^\w\sÀ-ÿ]+/, '').trim() : '';
    const primaryId = ({
      alpha_predator: 'alpha_sickle',
      samurai_predator: 'katana',
      viking_predator: 'viking_axe',
      city_hunter: 'combistick',
      scar_predator: 'combistick',
      ahab_predator: 'combistick',
      scarface_predator: 'combistick',
      dek_predator: 'combistick',
      greyback_elder_predator: 'katana',
      elder_avp_predator: 'combistick',
      broken_tusk_predator: 'combistick',
      enforcer_predator: 'combistick',
      bad_blood_predator: 'super_cleaver',
      prince_predator: 'combistick',
      upgrade_predator: 'super_cleaver',
      kok_viking_hunter: 'viking_axe',
      kok_samurai_hunter: 'katana',
      stalker_kenner_predator: 'combistick',
      cleopatra_predator: 'combistick',
      anubis_predator: 'alpha_sickle',
      valkyrie_predator: 'viking_axe',
      pirate_predator: 'katana',
      lord_predator: 'combistick',
      big_mama_predator: 'alpha_sickle',
      bionic_predator: 'wristblades',
      emissary_predator: 'combistick',
      oni_predator: 'katana',
      hornhead_predator: 'combistick',
      lasershot_predator: 'wristblades',
      capcom_warrior_predator: 'combistick',
      ancient_primal_predator: 'combistick',
      vanguard_extinction_predator: 'alpha_sickle',
      blazer_extinction_predator: 'wristblades',
      hydra_extinction_predator: 'wristblades',
      amazon_predator: 'combistick',
      witch_predator: 'katana',
      spartan_predator: 'combistick',
      smiley_predator: 'wristblades',
      top_knot_predator: 'katana',
      exiled_predator: 'alpha_sickle',
      jotun_predator: 'viking_axe',
      hive_wars_predator: 'combistick',
      long_spear_predator: 'combistick',
      swift_knife_predator: 'wristblades',
      gladiator_phg_predator: 'combistick',
      capcom_hunter_predator: 'wristblades',
      nightstorm_predator: 'alpha_sickle',
      spear_master_extinction_predator: 'combistick',
      brawler_extinction_predator: 'wristblades',
      disc_master_extinction_predator: 'wristblades',
      stalker_extinction_predator: 'combistick',
      exalted_phg_predator: 'katana',
      captured_phg_predator: 'combistick',
      father_phg_predator: 'katana',
      last_clan_gb_predator: 'wristblades',
      jaguar_warrior_predator: 'combistick',
      mkx_predator: 'wristblades',
      kwei_predator: 'combistick',
      lava_planet_predator: 'alpha_sickle',
      viper_predator: 'wristblades',
      cracked_tusk_predator: 'combistick',
      ghost_predator: 'katana',
      scavage_predator: 'alpha_sickle',
      spiked_tail_predator: 'combistick',
      extinction_hunter_predator: 'wristblades',
      hashori_predator: 'katana',
      renegade_predator: 'combistick',
      shesh_kuk_predator: 'alpha_sickle',
      shorty_predator: 'wristblades',
      skinner_predator: 'alpha_sickle',
      tichinde_predator: 'combistick',
      predator_archie_crossover: 'wristblades'
    })[char.id] || 'wristblades';
    const specialId = ({
      feral_predator: 'crossbow',
      dek_predator: 'crossbow',
      kok_viking_hunter: 'crossbow',
      kok_samurai_hunter: 'crossbow',
      wolf_predator: 'dual_plasma',
      blazer_extinction_predator: 'dual_plasma',
      spiked_tail_predator: 'dual_plasma'
    })[char.id] || 'plasma_cannon';
    const abilityId = ({
      feral_predator: 'shield',
      alpha_predator: 'alpha_sickle',
      wolf_predator: 'acid_solvent',
      samurai_predator: 'katana',
      viking_predator: 'viking_axe',
      city_hunter: 'smart_disc',
      scar_predator: 'shuriken',
      celtic_predator: 'netgun',
      chopper_predator: 'shuriken',
      berserker_predator: 'alpha_sickle',
      tracker_predator: 'bear_trap',
      falconer_predator: 'falcon_drone',
      ahab_predator: 'compound_bow',
      scarface_predator: 'smart_disc',
      dek_predator: 'compound_bow',
      classic_predator: 'audio_lure',
      fugitive_predator: 'shuriken',
      greyback_elder_predator: 'katana',
      elder_avp_predator: 'combistick',
      dark_predator: 'plasma_mines',
      kok_pilot_predator: 'netgun',
      broken_tusk_predator: 'honor_code',
      enforcer_predator: 'smart_disc',
      bad_blood_predator: 'super_cleaver',
      prince_predator: 'netgun',
      upgrade_predator: 'bio_mask',
      kok_viking_hunter: 'shield',
      kok_samurai_hunter: 'katana',
      stalker_kenner_predator: 'thermal_vision',
      cleopatra_predator: 'smart_disc',
      anubis_predator: 'alpha_sickle',
      valkyrie_predator: 'compound_bow',
      pirate_predator: 'netgun',
      lord_predator: 'shuriken',
      big_mama_predator: 'shuriken',
      bionic_predator: 'smart_disc',
      emissary_predator: 'plasma_mines',
      oni_predator: 'katana',
      hornhead_predator: 'smart_disc',
      lasershot_predator: 'plasma_caster',
      capcom_warrior_predator: 'combistick',
      ancient_primal_predator: 'smart_disc',
      vanguard_extinction_predator: 'alpha_sickle',
      blazer_extinction_predator: 'plasma_caster',
      hydra_extinction_predator: 'target_lock',
      amazon_predator: 'compound_bow',
      witch_predator: 'shuriken',
      spartan_predator: 'smart_disc',
      smiley_predator: 'shuriken',
      top_knot_predator: 'smart_disc',
      exiled_predator: 'compound_bow',
      jotun_predator: 'viking_axe',
      hive_wars_predator: 'shuriken',
      long_spear_predator: 'smart_disc',
      swift_knife_predator: 'shuriken',
      gladiator_phg_predator: 'shield',
      capcom_hunter_predator: 'combistick',
      nightstorm_predator: 'smart_disc',
      spear_master_extinction_predator: 'combistick',
      brawler_extinction_predator: 'alpha_sickle',
      disc_master_extinction_predator: 'smart_disc',
      stalker_extinction_predator: 'compound_bow',
      exalted_phg_predator: 'shuriken',
      captured_phg_predator: 'combistick',
      father_phg_predator: 'smart_disc',
      last_clan_gb_predator: 'shuriken',
      jaguar_warrior_predator: 'thermal_vision',
      mkx_predator: 'smart_disc',
      kwei_predator: 'combistick',
      lava_planet_predator: 'alpha_sickle',
      viper_predator: 'shuriken',
      cracked_tusk_predator: 'smart_disc',
      ghost_predator: 'cloak_state',
      scavage_predator: 'viking_axe',
      spiked_tail_predator: 'plasma_caster',
      extinction_hunter_predator: 'compound_bow',
      hashori_predator: 'shuriken',
      renegade_predator: 'smart_disc',
      shesh_kuk_predator: 'combistick',
      shorty_predator: 'smart_disc',
      skinner_predator: 'viking_axe',
      tichinde_predator: 'smart_disc',
      predator_archie_crossover: 'smart_disc'
    })[char.id] || 'honor_code';

    const primaryEl = document.getElementById('char-weapon-primary');
    if (primaryEl) primaryEl.innerHTML = `<div class="slot-icon-container">${getDedicatedTacticalIcon(primaryId)}</div><span class="weapon-tag-label">${cleanLabel(char.weapons.primary)}</span>`;
    const specialEl = document.getElementById('char-weapon-special');
    if (specialEl) specialEl.innerHTML = `<div class="slot-icon-container">${getDedicatedTacticalIcon(specialId)}</div><span class="weapon-tag-label">${cleanLabel(char.weapons.special)}</span>`;
    const abilityEl = document.getElementById('char-ability-unique');
    if (abilityEl) abilityEl.innerHTML = `<div class="slot-icon-container">${getDedicatedTacticalIcon(abilityId)}</div><span class="weapon-tag-label">${cleanLabel(char.weapons.uniqueAbility)}</span>`;
  }

  _levelFilterBucket(lvl) {
    const c = String(lvl?.continuity ?? '').toLowerCase();
    if (c === 'predator') return 'predator';
    if (c === 'alien') return 'alien';
    return 'avp';
  }

  initLevelSelect(filter = this._levelFilter ?? 'all', query = this._levelSearchQuery ?? '') {
    this._levelFilter = filter;
    this._levelSearchQuery = typeof query === 'string' ? query : '';
    const gridContainer = document.getElementById('levels-grid-container');
    if (!gridContainer) return;

    const filterBar = document.getElementById('level-filter-bar');
    if (filterBar) {
      const allPill = filterBar.querySelector?.('.filter-pill-btn[data-filter="all"]');
      if (allPill) allPill.textContent = `TOUS (${LEVELS_DATA.length})`;
    }
    if (filterBar && !filterBar.dataset?.bound) {
      if (filterBar.dataset) filterBar.dataset.bound = '1';
      filterBar.querySelectorAll?.('.filter-pill-btn')?.forEach(pill => {
        pill.addEventListener?.('click', () => {
          const chosen = pill.dataset?.filter || 'all';
          filterBar.querySelectorAll?.('.filter-pill-btn')?.forEach(p => {
            const active = (p.dataset?.filter || 'all') === chosen;
            p.classList?.toggle?.('active', active);
            p.setAttribute?.('aria-pressed', String(active));
          });
          this.initLevelSelect(chosen, this._levelSearchQuery ?? '');
        });
      });
    }

    const searchInput = document.getElementById('level-search-input');
    if (searchInput && !searchInput.dataset?.bound) {
      if (searchInput.dataset) searchInput.dataset.bound = '1';
      searchInput.addEventListener?.('input', () => {
        this.initLevelSelect(this._levelFilter ?? 'all', searchInput.value ?? '');
      });
    }

    const q = this._levelSearchQuery.trim().toLowerCase();
    const visibleLevels = LEVELS_DATA.filter(l => {
      if (filter !== 'all' && this._levelFilterBucket(l) !== filter) return false;
      if (!q) return true;
      return `${l.name} ${l.id} ${l.sourceWork ?? ''} ${l.continuity ?? ''} ${l.bossType ?? ''} ${l.desc ?? ''}`.toLowerCase().includes(q);
    });

    const createLevelCard = lvl => {
      const card = document.createElement('button');
      card.type = 'button';
      if (card.dataset) card.dataset.levelId = lvl.id;
      card.disabled = Boolean(this._operationLevelBound);
      const selected = lvl.id === this.selectedLevel?.id;
      card.setAttribute?.('aria-pressed', String(selected));
      card.className = `level-card tactical-square-slot ${selected ? 'selected' : ''}`;
      if (lvl.accentColor && card.style) card.style.borderTopColor = typeof lvl.accentColor === 'number' ? `#${lvl.accentColor.toString(16).padStart(6, '0')}` : lvl.accentColor;
      card.innerHTML = `
        <span class="slot-bracket-corner top-left"></span>
        <span class="slot-bracket-corner bottom-right"></span>
        <div class="level-card-illustration miniature-illustration-frame">${renderAaaBiomeVisual(lvl.id)}</div>
        <span class="level-badge ${lvl.difficultyBadge || 'badge-hard'}">${lvl.difficulty || 'ÉLITE'}</span>
        <h3>${lvl.name}</h3>
        <p>${lvl.desc ?? lvl.description}</p>
        ${lvl.battlefield ? '<span class="level-layout-summary">Zones reliées · Passages à débloquer</span>' : ''}
        ${this.legendaryChronicles && lvl.sourceWork ? '<span class="level-layout-summary">Chronique légendaire — vous êtes Blooded</span>' : ''}
      `;
      card.addEventListener?.('click', () => {
        if (card.disabled) return;
        this.selectedLevel = lvl;
      });
      return card;
    };

    gridContainer.innerHTML = '';
    gridContainer.classList?.toggle?.('has-media-drawers', filter === 'all');

    if (filter === 'all' && visibleLevels.length > 0) {
      const LEVEL_DRAWERS = [
        { id: 'film', label: 'FILMS & ANIMATION' },
        { id: 'game', label: 'JEUX VIDÉO' },
        { id: 'comic', label: 'COMICS, ROMANS & ÉTENDU' }
      ];
      const grouped = new Map(LEVEL_DRAWERS.map(d => [d.id, []]));
      for (const lvl of visibleLevels) {
        const b = this._levelMediaDrawerBucket(lvl);
        (grouped.get(b) ?? grouped.get('comic')).push(lvl);
      }
      for (const drawer of LEVEL_DRAWERS) {
        const items = grouped.get(drawer.id) ?? [];
        if (!items.length) continue;
        const details = document.createElement('details');
        details.className = 'media-drawer-group';
        if (details.dataset) details.dataset.mediaBucket = drawer.id;
        details.open = Boolean(q || items.some(l => l.id === this.selectedLevel?.id) || drawer.id === 'film');

        const summary = document.createElement('summary');
        summary.className = 'media-drawer-summary';
        summary.innerHTML = `<span class="media-drawer-title">${drawer.label}</span><span class="media-drawer-count">${items.length} TERRAINS</span><span class="media-drawer-chevron" aria-hidden="true">▾</span>`;

        const grid = document.createElement('div');
        grid.className = 'media-drawer-grid level-drawer-grid';
        for (const lvl of items) grid.appendChild?.(createLevelCard(lvl));

        details.appendChild?.(summary);
        details.appendChild?.(grid);
        gridContainer.appendChild?.(details);
      }
    } else {
      visibleLevels.forEach(lvl => gridContainer.appendChild?.(createLevelCard(lvl)));
    }
  }

  updateHUD(player, horde, bossManager, waveIndex, totalWaves, score, factions = {}) {
    const playerName = player.data?.name ?? this.selectedChar?.name ?? 'YAUTJA';
    if (this.hudPlayerName && this.hudPlayerName.textContent !== playerName) this.hudPlayerName.textContent = playerName;
    const charId = player.data?.id ?? this.selectedChar?.id ?? 'jungle_hunter';
    if (this._hudAvatarCharId !== charId) {
      const hudAvatar = document.getElementById('hud-avatar-icon');
      if (hudAvatar) {
        this._hudAvatarCharId = charId;
        hudAvatar.classList?.add?.('miniature-illustration-frame');
        hudAvatar.innerHTML = getHunterIllustration(charId);
      }
    }
    // Player HP (+ active armor/shield pool when earned)
    const hpPct = Math.max(0, (player.hp / player.maxHp) * 100);
    this.hudHpFill.style.width = `${hpPct}%`;
    const activeShield = Number.isFinite(player.shield) && player.shield > 0 ? Math.ceil(player.shield) : 0;
    this.hudHpText.innerText = activeShield > 0
      ? `${Math.ceil(player.hp)} / ${player.maxHp} HP (+${activeShield} BLD)`
      : `${Math.ceil(player.hp)} / ${player.maxHp} HP`;

    // Critical health warning vignette, acid corrosion & EMP disruption visor overlays
    const criticalVignette = document.getElementById('critical-health-vignette');
    if (criticalVignette) {
      const isCritical = player.hp > 0 && player.hp <= player.maxHp * 0.25;
      criticalVignette.classList.toggle('hidden', !isCritical);
    }
    const acidOverlay = document.getElementById('acid-corrosion-overlay');
    if (acidOverlay) {
      if ((player.visorAcidBurn ?? 0) > 0.05) {
        acidOverlay.classList.remove('hidden');
        acidOverlay.style.opacity = String(Math.min(1.0, player.visorAcidBurn));
      } else {
        acidOverlay.classList.add('hidden');
        acidOverlay.style.opacity = '0';
      }
    }
    const empOverlay = document.getElementById('emp-glitch-overlay');
    if (empOverlay) {
      const empTimer = Math.max(player.empDisruptedTimer ?? 0, player.empStunTimer ?? 0);
      empOverlay.classList.toggle('hidden', !(empTimer > 0.05));
    }
    this.updateActiveStatesBar(player, factions);

    // Plasma Energy
    const plasmaPct = (player.plasmaEnergy / player.maxPlasmaEnergy) * 100;
    this.hudPlasmaFill.style.width = `${plasmaPct}%`;
    const combat = player.getCombatState?.(), weapon = player.getWeaponState?.();
    this.hudPlasmaText.innerText = weapon?.actionResource === 'arrows' ? `FLÈCHES DE TAABE : ${weapon.actionAmmo}/12` : weapon?.actionResource === 'axe_charges' ? `HACHE DE NARU : ${weapon.actionAmmo}/4 COUPS` : weapon?.rangedResource === 'bolts' ? `BOULONS : ${weapon?.boltAmmo ?? player.boltAmmo ?? 0}` : `ÉNERGIE PLASMA : ${Math.ceil(plasmaPct)}%`;
    if(combat){const staminaFill=document.getElementById('hud-stamina-fill'),staminaText=document.getElementById('hud-stamina-text');if(staminaFill)staminaFill.style.width=`${Math.max(0,combat.stamina/combat.maxStamina*100)}%`;if(staminaText)staminaText.textContent=`ENDURANCE ${Math.ceil(combat.stamina)}/${combat.maxStamina}`;}
    const readability=combatReadabilityState(combat,weapon),costs=document.getElementById('hud-combat-costs'),status=document.getElementById('hud-combat-state');
    if(costs&&costs.textContent!==readability.costs)costs.textContent=readability.costs;
    if(status){if(status.textContent!==readability.status)status.textContent=readability.status;status.classList.toggle('is-impaired',readability.impaired);}
    this.hudHpFill?.parentElement?.classList.toggle('is-in-acid',!!readability.inAcid);
    updateSecondHunterPanel(factions.secondaryPlayer, { front: factions.secondaryFront });
    document.getElementById('wrist-ecg-holoscan')?.classList.toggle('is-critical',Boolean(player.isChestbursterImplanted||player.isFacehuggerLatched));
    const rankBadge = document.getElementById('wrist-blooded-badge');
    if (rankBadge) {
      const standing = this.getHunterStanding(player);
      if (rankBadge.textContent !== standing.badgeText) {
        rankBadge.textContent = standing.badgeText;
        rankBadge.style.color = standing.color;
        rankBadge.style.borderColor = standing.color;
      }
    }
    const activeWeapon=document.getElementById('hud-active-weapon');if(activeWeapon)activeWeapon.textContent=({wristblades:'LAMES DE POIGNET',combistick:'COMBISTICK',smart_disc:'SMART-DISC',crossbow:'LANCE-BOULONS',shuriken:'SHURIKEN',compound_bow:'ARC COMPOSÉ',taabe_bow:'ARC DE TAABE',naru_axe:'HACHE DE NARU',katana:'KATANA',viking_axe:'HACHE',alpha_sickle:'FAUCILLE'})[weapon?.id]??(HUNTER_WEAPON_PROFILES[weapon?.id]?hunterEquipmentLabel(weapon.id).split('(')[0].trim().toUpperCase():'ARME PRINCIPALE');
    const supportStatus=document.getElementById('hud-support-status');
    supportStatus?.classList.toggle('hidden',!factions.supports);
    if(supportStatus&&factions.supports){const {apc,cheyenne}=factions.supports;
      const label=(state,name,ammunition)=>state.hp<=0?`${name} DÉTRUIT`:!state.allowed?`${name} INDISPONIBLE`:`${name} ${Math.ceil(state.hp)} PV · ${ammunition}${state.lastRefusal?' · Dernier refus : '+state.refusalMessage:''}`;
      supportStatus.textContent=`${label(apc,'APC',`${apc.remaining.rounds}/48 OBUS`)} | ${(()=>{const max=cheyenne.limits??{sorties:2,rockets:12,napalm:6};return label(cheyenne,cheyenne.label??'CHEYENNE',`${cheyenne.remaining.sorties}/${max.sorties} SORTIES · ${cheyenne.remaining.rockets}/${max.rockets} ROQUETTES${max.napalm?` · ${cheyenne.remaining.napalm}/${max.napalm} INCENDIAIRES`:''}`);})()}`;
    }

    // Musou Gauge
    const musouPct = (player.musouEnergy / player.maxMusouEnergy) * 100;
    this.hudMusouFill.style.width = `${musouPct}%`;
    this.hudMusouText.innerText = musouPct >= 100 ? 'SURCHARGE PRÊTE ! [ESPACE]' : `SURCHARGE MUSOU: ${Math.ceil(musouPct)}%`;

    // Counters & Score
    this.hudKoCount.innerText = factions.sessionDefeats ?? horde.deadCount;
    this.hudHonorScore.innerText = `${score} PTS`;
    this.hudLevelName.innerText = this.selectedLevel.name;
    this.hudWaveCounter.innerText = this._operationHUD
      ? `${this._operationHUD.state.fronts.length} FRONTS · RÉSERVES FINIES`
      : factions.waveLabel ?? `VAGUE ${waveIndex}/${totalWaves}`;

    // Chantier 1: Grand Musou Boss Health Gauge
    const bossContainer = document.getElementById('hud-boss-container');
    if (bossContainer) {
      if (bossManager && bossManager.activeBoss && bossManager.activeBoss.hp > 0) {
        bossContainer.classList.remove('hidden');
        const b = bossManager.activeBoss;
        const bPct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));

        const bossFill = document.getElementById('hud-boss-hp-fill');
        const bossText = document.getElementById('hud-boss-hp-text');
        const bossName = document.getElementById('hud-boss-name');
        const bossIcon = document.getElementById('hud-boss-icon');
        const bossBadge = document.getElementById('hud-boss-badge');

        if (bossFill) bossFill.style.width = `${bPct}%`;
        if (bossText) bossText.innerText = `${Math.ceil(b.hp)} / ${b.maxHp} HP (${Math.ceil(bPct)}%)`;

        const title = bossHUDLabel(b);
        const iconId = /predator|hunter/.test(b.type) ? 'wristblades' : 'super_cleaver';
        if (bossName) bossName.innerText = title;
        if (bossIcon && this._bossHudIconId !== iconId) {
          this._bossHudIconId = iconId;
          bossIcon.classList?.add?.('slot-icon-container');
          bossIcon.innerHTML = getDedicatedTacticalIcon(iconId);
        }

        if (bossBadge) {
          if (b.isStunned && bPct <= 30) {
            bossBadge.innerText = (b.type === 'predalien_abomination') ? 'EXÉCUTION DÉCAPITANTE [E] : ARRACHEZ LE CRÂNE HYBRIDE !' : (b.type === 'rogue_king_prime' ? 'ÉTOURDI — ARRACHEZ LA COURONNE CORNUE [E] !' : 'ÉTOURDI — EXÉCUTION SPINERIP [E] !');
            bossBadge.style.color = '#ff3300';
            bossBadge.style.borderColor = '#ff3300';
          } else if (bPct < 25 && b.type === 'predalien_abomination') {
            bossBadge.innerText = 'SEUIL CRITIQUE D\'ÉPUISEMENT (<25%)';
            bossBadge.style.color = '#f97316';
            bossBadge.style.borderColor = '#f97316';
          } else if (bPct < 45) {
            bossBadge.innerText = (b.type === 'predalien_abomination' || b.type === 'predalien_queen') ? 'FUREUR GESTANTE : CRACHAT D\'ACIDE & COUVÉE !' : (b.type === 'rogue_king_prime' ? 'FUREUR DU ROI XÉNO : CHARGES DÉVASTATRICES & ONDE PHÉROMONE !' : 'ÉTAT ENRAGÉ DÉCHAÎNÉ (<45%) !');
            bossBadge.style.color = '#ef4444';
            bossBadge.style.borderColor = '#ef4444';
          } else if (bPct < 65 && b.type === 'predalien_abomination') {
            bossBadge.innerText = 'PHASE 2 : DÉGORGEMENT D\'ACIDE CORROSIF';
            bossBadge.style.color = '#84cc16';
            bossBadge.style.borderColor = '#84cc16';
          } else {
            bossBadge.innerText = b.isStunned ? 'DÉSÉQUILIBRÉ — OUVERTURE POUR ATTAQUER' : 'PHASE 1 : COMBAT OUVERT';
            bossBadge.style.color = '#fef08a';
            bossBadge.style.borderColor = '#facc15';
          }
        }
      } else {
        bossContainer.classList.add('hidden');
      }
    }

    // Chantier 10 & Marc QA (v52.0): Colossal Boss Multi-Segment Health HUD
    const colossalHud = document.getElementById('colossal-boss-hud');
    if (colossalHud) {
      if (bossManager && bossManager.activeBoss && bossManager.activeBoss.hp > 0) {
        colossalHud.classList.remove('hidden');
        const b = bossManager.activeBoss;
        const bPct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
        const fillEl = document.getElementById('colossal-boss-bar-fill');
        const titleEl = document.getElementById('colossal-boss-title');
        const phaseEl = document.getElementById('colossal-boss-phase');
        const hpTextEl = document.getElementById('colossal-boss-hp-text');
        const armorEl = document.getElementById('colossal-boss-armor-status');

        if (fillEl) fillEl.style.width = `${bPct}%`;
        if (hpTextEl) hpTextEl.innerText = `${Math.ceil(b.hp)} / ${b.maxHp} PV (${Math.ceil(bPct)}%)`;

        if (titleEl) titleEl.innerText = bossHUDLabel(b);

        if (phaseEl) {
          if (b.isStunned) {
            phaseEl.innerText = bPct <= 30 ? 'ÉTOURDI — EXÉCUTION [E] À MOINS DE 8 UNITÉS' : 'DÉSÉQUILIBRÉ — OUVERTURE POUR ATTAQUER';
            phaseEl.style.borderColor = '#ff3300';
            phaseEl.style.color = '#ff3300';
          } else if (bPct < 25) {
            phaseEl.innerText = 'PHASE 3 : SEUIL CRITIQUE';
            phaseEl.style.borderColor = '#ef4444';
            phaseEl.style.color = '#ef4444';
          } else if (bPct < 50) {
            phaseEl.innerText = 'PHASE 2 : FUREUR ENRAGÉE';
            phaseEl.style.borderColor = '#f97316';
            phaseEl.style.color = '#f97316';
          } else {
            phaseEl.innerText = 'PHASE 1 : COMBAT OUVERT';
            phaseEl.style.borderColor = '#00ffff';
            phaseEl.style.color = '#00ffff';
          }
        }

        if (armorEl && b.definition?.ascension) {
          // Great prey have no chitin: the line shows the state of their signature mechanic instead.
          armorEl.innerText = (b.encounterReadout?.signature ?? b.pattern?.read ?? '').toUpperCase();
        } else if (armorEl) {
          armorEl.innerText = bPct > 50 ? 'BLINDAGE CHITINEUX : INTACT' : (bPct > 20 ? 'BLINDAGE CHITINEUX : FRACTURÉ (-30%)' : 'BLINDAGE : DÉTRUIT (VULNÉRABLE)');
        }
      } else {
        colossalHud.classList.add('hidden');
      }
    }

    // Chantier 10: Hive Bio-Acoustic Danger & Pressure Meter (Aliens 1986 / Romulus)
    const pContainer = document.getElementById('hud-hive-pressure-container');
    if (pContainer && horde) {
      let nearestDist = 999;
      if (horde.aliens && horde.aliens.length > 0) {
        horde.aliens.forEach(a => {
          if (a.hp > 0) {
            const d = a.mesh.position.distanceTo(player.position);
            if (d < nearestDist) nearestDist = d;
          }
        });
      }

      const countFactor = Math.min(60, (horde.aliens.length / 35) * 60);
      const proxFactor = Math.max(0, (28 - Math.min(28, nearestDist)) / 28) * 40;
      const pressure = Math.min(100, Math.ceil(countFactor + proxFactor));

      const pFill = document.getElementById('hive-pressure-fill');
      const pVal = document.getElementById('hive-pressure-val');
      const pTag = document.getElementById('hive-pressure-tag');
      const pWarn = document.getElementById('hive-pressure-warning');

      if (pFill) pFill.style.width = `${pressure}%`;
      if (pVal) pVal.innerText = `${pressure}%`;

      if (pTag && pWarn) {
        if (pressure >= 80) {
          pTag.innerText = 'DANGER CRITIQUE';
          pTag.className = 'pressure-badge badge-danger';
          pWarn.innerText = 'EMBUSCADE EN MASSE IMMINENTE !';
          pWarn.style.color = '#ef4444';
        } else if (pressure >= 45) {
          pTag.innerText = 'VIGILANCE ACCRUE';
          pTag.className = 'pressure-badge badge-warning';
          pWarn.innerText = 'ACTIVITÉ RUCHE INTENSE';
          pWarn.style.color = '#f59e0b';
        } else {
          pTag.innerText = 'CALME';
          pTag.className = 'pressure-badge badge-calm';
          pWarn.innerText = 'ÉCHO BIO-RADAR STABLE';
          pWarn.style.color = '#34d399';
        }
      }
    }

    // Chantier 8: Render Multi-Faction Minimap
    this._minimapActors = { horde, bossManager, factions };
    if (!this._battlefieldHUD && this._minimapDue()) this.renderMinimap(player, horde, bossManager, factions);
  }

  /**
   * Diegetic Biomask Active State Bar: surfaces live tactical toggles, parry/riposte
   * windows, vision filters, mud/acid coatings, and target lock with zero per-frame DOM churn.
   */
  updateActiveStatesBar(player, factions = {}) {
    const bar = typeof document !== 'undefined' ? document.getElementById?.('hud-active-states-bar') : null;
    if (!bar || !player) return [];
    const chips = [];
    if (player.isCloaked) {
      chips.push({ id: 'cloak', icon: 'cloak_state', label: 'CAMOUFLAGE', tone: 'cyan' });
    }
    if (player.hasParryRiposte) {
      const sec = Math.max(1, Math.ceil(player.riposteTimer ?? 2));
      chips.push({ id: 'riposte', icon: 'parry_state', label: `RIPOSTE ${sec}S`, tone: 'amber' });
    } else if (player.isParrying) {
      chips.push({ id: 'parry', icon: 'parry_state', label: 'PARADE [F]', tone: 'amber' });
    }
    if (player.isBlocking || player.isShieldDeployed || player.isWhirlShieldActive) {
      chips.push({ id: 'shield', icon: 'shield', label: 'BOUCLIER', tone: 'amber' });
    }
    if (Number.isFinite(player.shield) && player.shield > 0) {
      chips.push({ id: 'armor_shield', icon: 'shield', label: `BLINDAGE +${Math.ceil(player.shield)}`, tone: 'cyan' });
    }
    if (player.isPerched) {
      chips.push({ id: 'perch', icon: 'falcon_drone', label: 'AFFÛT PERCHÉ', tone: 'cyan' });
    }
    if (player.isExosuitActive) {
      chips.push({ id: 'exosuit', icon: 'bio_mask', label: 'EXOSQUELETTE', tone: 'cyan' });
    }
    if (player.isUnmasked?.()) {
      chips.push({ id: 'vision', icon: 'thermal_vision', label: 'VISION SANS MASQUE', tone: 'crimson' });
    } else if ((player.visionMode ?? 0) > 0) {
      const vLabel = ['', 'VISION IR', 'VISION XÉNO EM', 'SCAN TECH', 'SONAR', 'VISION UV'][player.visionMode] ?? 'VISION';
      chips.push({ id: 'vision', icon: 'thermal_vision', label: vLabel, tone: 'cyan' });
    }
    if (factions.lockedTarget || globalThis.window?.game?.lockedTargetPos) {
      chips.push({ id: 'lock', icon: 'target_lock', label: 'VERROUILLAGE', tone: 'crimson' });
    }
    const mudRemaining = Math.max(
      player.isMudCoated ? (player.mudCoatedTimer ?? 0) : 0,
      player.isMudCamouflaged ? (player.mudCamouflageTimer ?? 0) : 0
    );
    if (mudRemaining > 0) {
      chips.push({ id: 'mud', icon: 'mud_state', label: `BOUE ${Math.ceil(mudRemaining)}S`, tone: 'earth' });
    }
    if ((player.visorAcidBurn ?? 0) > 0.05) {
      chips.push({ id: 'acid', icon: 'acid_state', label: `ACIDE ${Math.round(player.visorAcidBurn * 100)}%`, tone: 'acid' });
    }
    if (player.fidelityMode === 'faithful' && this.selectedLevel?.id === 'prey_comanche_territory') {
      chips.push({ id: 'era1719', icon: 'period_1719', label: 'FIDÉLITÉ 1719', tone: 'earth' });
    }
    if (player.equippedTrophyRelic?.id && player.equippedTrophyRelic.id !== 'none') {
      chips.push({ id: 'relic', icon: player.equippedTrophyRelic.iconId || 'honor_code', label: player.equippedTrophyRelic.shortLabel, tone: 'amber' });
    }
    if (player.equippedWeaponRune?.id && player.equippedWeaponRune.id !== 'none') {
      chips.push({ id: 'rune', icon: player.equippedWeaponRune.iconId || 'wristblades', label: player.equippedWeaponRune.shortLabel, tone: player.equippedWeaponRune.tone || 'cyan' });
    }
    if (player.weaponSwapFinisherReady) {
      const sec = Math.max(1, Math.ceil(player.weaponSwapFinisherTimer ?? 2));
      chips.push({ id: 'swap_finisher', icon: 'wristblades', label: `FINITION COMBO ${sec}S`, tone: 'amber' });
    }
    const gameRef = globalThis.window?.game;
    if (gameRef && !gameRef.battleSimulation && gameRef.activeHuntDifficulty?.id && gameRef.activeHuntDifficulty.id !== 'standard') {
      chips.push({
        id: 'difficulty',
        icon: 'honor_code',
        label: `RANG ${gameRef.activeHuntDifficulty.shortLabel}`,
        tone: gameRef.activeHuntDifficulty.id === 'apex' ? 'crimson' : 'amber'
      });
    }
    if (gameRef?.activeChallenge) {
      const failed = Boolean(gameRef.challengeViolationReason);
      chips.push({
        id: 'challenge',
        icon: 'shuriken',
        label: failed ? 'ÉPREUVE ROMPUE' : 'ÉPREUVE ACTIVE',
        tone: failed ? 'crimson' : 'cyan'
      });
    }

    const key = chips.map(c => `${c.id}:${c.label}`).join('|');
    if (this._activeStatesKey !== key) {
      this._activeStatesKey = key;
      bar.classList?.toggle?.('hidden', chips.length === 0);
      bar.innerHTML = chips.map(chip =>
        `<span class="hud-state-chip tone-${chip.tone}" data-state-id="${chip.id}"><span class="hud-state-chip-icon">${getDedicatedTacticalIcon(chip.icon)}</span><span class="hud-state-chip-label">${chip.label}</span></span>`
      ).join('');
    }
    return chips;
  }

  /** Per-frame minimap redraws are capped at 10 per second (performance pass, 22 Nov 2026). */
  _minimapDue(intervalMs = 100) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this._minimapAt !== undefined && now - this._minimapAt < intervalMs && now >= this._minimapAt) return false;
    this._minimapAt = now; return true;
  }

  updateOperationHUD(state, layout, players = [], objectives = null) {
    this._operationHUD = state ? {state,layout,players,objectives} : null;
    const entries=operationMapFrontEntries(state?.fronts);
    const compact=entries.some(entry=>entry.compact);
    if(compact&&this.minimapCanvas&&!this.operationFrontLegend){
      this.operationFrontLegend=document.createElement('ol');
      this.operationFrontLegend.id='operation-minimap-fronts';
      this.operationFrontLegend.className='operation-front-index minimap-front-index';
      this.operationFrontLegend.setAttribute('aria-label','Repères des fronts');
      this.minimapCanvas.after(this.operationFrontLegend);
    }
    this.operationFrontLegend?.classList.toggle('hidden',!compact);
    if(compact){renderOperationFrontLegend(this.operationFrontLegend,entries);this.minimapCanvas?.setAttribute('aria-describedby','operation-minimap-fronts');}
    else this.minimapCanvas?.removeAttribute('aria-describedby');
    if (!state) return;
    this.hudWaveCounter.textContent = `${state.fronts.length} FRONTS · RÉSERVES FINIES`;
    const weapon = this._minimapActors?.player?.getCombatState?.();
    if (weapon) this.hudPlasmaText.textContent += ` · ENDURANCE ${Math.ceil(weapon.stamina ?? 0)}`;
    this.minimapCanvas?.setAttribute('aria-label','Carte des fronts et rapports de positions connus');
    if (this._minimapDue()) this.renderOperationMap();
  }

  renderOperationMap() {
    if(!this.minimapCtx||!this._operationHUD)return;
    const {state,layout,players,objectives}=this._operationHUD,ctx=this.minimapCtx,{width,height}=this.minimapCanvas;
    const b=layout.bounds,pad=12,scale=Math.min((width-2*pad)/(b.maxX-b.minX),(height-2*pad)/(b.maxZ-b.minZ));
    const project=point=>[width/2+(point[0]-(b.minX+b.maxX)/2)*scale,height/2+(point[1]-(b.minZ+b.maxZ)/2)*scale];
    const preferences=this.presentationPreferences?.get();
    ctx.clearRect(0,0,width,height);
    for(const sector of layout.sectors){ctx.fillStyle='#243e39';if(Array.isArray(sector.footprint)&&sector.footprint.length>=3){ctx.beginPath();sector.footprint.forEach((pt,i)=>{const[px,py]=project(pt);if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);});ctx.closePath();ctx.fill();}else{const[x,y]=project([sector.bounds.minX,sector.bounds.minZ]);ctx.fillRect(x,y,(sector.bounds.maxX-sector.bounds.minX)*scale,(sector.bounds.maxZ-sector.bounds.minZ)*scale);}}
    for(const route of state.routes){ctx.save();ctx.setLineDash(route.open?[]:[4,3]);ctx.strokeStyle=route.open?'#a6c5b9':'#f8fafc';ctx.lineWidth=2;ctx.beginPath();for(const[index,point]of(route.waypoints??[]).entries()){const[x,y]=project(point);if(index)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();}
    const dot=(point,size,role,factionId='',label='',filled=true)=>{const[x,y]=project(point);drawAccessibleMarker(ctx,{x,y,size,role,factionId,label,filled},preferences);};
    const frontEntries=operationMapFrontEntries(state.fronts);
    for(const[index,front]of state.fronts.entries()){dot(front.position,6,front.owner===state.playerFaction?'ally':'objective',front.owner,front.label);const[x,y]=project(front.position);drawOperationFrontLabel(ctx,frontEntries[index],x,y,width,height,9);}
    for(const group of state.groups)if(group.alive>0){const relation=state.relationships?.[group.factionId],role=group.factionId===state.playerFaction||relation==='allied'?'ally':relation==='hostile'?'hostile':'neutral';dot(group.position,3,role,group.factionId,group.label,group.precisePositionKnown);}
    for(const task of objectives?.tasks??[])if(task.available&&task.status!=='done')dot(task.position,5,'objective','',task.label);
    for(const place of state.places??[]){const[x,y]=project(place.position);drawAccessibleMarker(ctx,{x,y,size:5,role:'place',label:place.label,glyph:place.glyph},preferences);}
    for(const player of players)if(player.hp>0)dot(player.position,5,'player',state.playerFaction,player.id??'Joueur');
  }

  updateBattlefieldHUD(progression, layout, player, combatDirector, players = []) {
    if (this._operationHUD) { this.renderOperationMap(); return; }
    const state = battlefieldHUDState(progression, layout, player, combatDirector, players);
    this._battlefieldHUD = state ? { progression, layout, player, players, state } : null;
    this.battlefieldObjective?.classList.toggle('hidden', !state);
    this.battlefieldObjective?.setAttribute('data-phase', state?.relayPhase ?? 'encounter');
    if (!state) {
      this._battlefieldStepsKey = null;
      this.minimapCanvas?.setAttribute('aria-label', 'Carte des ennemis à proximité');
      this.minimapCtx?.clearRect(0, 0, this.minimapCanvas.width, this.minimapCanvas.height);
      return;
    }
    const setText = (element, value) => { if (element && element.textContent !== value) element.textContent = value; };
    setText(this.battlefieldSectorName, state.sectorName);
    setText(this.battlefieldSectorCount, state.sectorCount);
    setText(this.battlefieldObjectiveText, state.objectiveText);
    setText(this.battlefieldNavigation, state.navigationText);
    setText(this.battlefieldInteraction, state.interactionText);
    this.battlefieldInteraction?.classList.toggle('hidden', !state.canInteract);
    this.battlefieldGrace?.classList.toggle('hidden', !state.inGrace);
    setText(this.hudWaveCounter, `ZONE ${state.sectorCount}`);
    const stepsKey = state.steps.map(step => `${step.id}:${step.state}`).join('|');
    if (this.battlefieldSectorProgress && this._battlefieldStepsKey !== stepsKey) {
      this._battlefieldStepsKey = stepsKey;
      this.battlefieldSectorProgress.replaceChildren(...state.steps.map(step => {
        const element = document.createElement('span');
        element.className = `battlefield-step ${step.state}`;
        element.textContent = step.state === 'complete' ? '✓' : String(step.number);
        element.title = `${step.number}. ${step.name}`;
        element.setAttribute('aria-label', `${step.name} : ${step.state === 'complete' ? 'sécurisée' : step.state === 'active' ? 'objectif actuel' : step.state === 'unlocked' ? 'accessible' : 'verrouillée'}`);
        return element;
      }));
    }
    this.minimapCanvas?.setAttribute('aria-label', `Champ de bataille : ${state.sectorName}, zone ${state.sectorCount}. ${state.objectiveText}`);
    this.renderMinimap(player, this._minimapActors?.horde ?? { aliens: [] }, this._minimapActors?.bossManager ?? {}, this._minimapActors?.factions ?? {});
  }

  renderMinimap(player, horde, bossManager, factions = {}) {
    if (!this.minimapCtx) return;
    if (this._operationHUD) return this.renderOperationMap();
    if (this._battlefieldHUD) return this.renderBattlefieldMap(player, horde, bossManager);
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    ctx.clearRect(0, 0, w, h);

    const scale = 1.6;
    const cx = w / 2;
    const cy = h / 2;

    // 1. Draw Xenomorph Horde Dots (Red)
    ctx.fillStyle = '#ff1a1a';
    horde.aliens.forEach(xeno => {
      const relX = (xeno.mesh.position.x - player.position.x) * scale;
      const relZ = (xeno.mesh.position.z - player.position.z) * scale;
      if (Math.abs(relX) < cx && Math.abs(relZ) < cy) {
        ctx.beginPath();
        ctx.arc(cx + relX, cy + relZ, xeno.isOfficer ? 3.5 : 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 2. USCM Colonial Marines (Cobalt Blue)
    if (factions.marines && factions.marines.marines) {
      ctx.fillStyle = '#3b82f6';
      factions.marines.marines.forEach(m => {
        if (m.hp > 0 && m.mesh) {
          const relX = (m.mesh.position.x - player.position.x) * scale;
          const relZ = (m.mesh.position.z - player.position.z) * scale;
          if (Math.abs(relX) < cx && Math.abs(relZ) < cy) {
            ctx.beginPath();
            ctx.arc(cx + relX, cy + relZ, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
    }

    // 3. Yautja Clan Allies (Cyan)
    if (factions.allies && factions.allies.allies) {
      ctx.fillStyle = '#06b6d4';
      factions.allies.allies.forEach(a => {
        if (a.hp > 0 && a.mesh) {
          const relX = (a.mesh.position.x - player.position.x) * scale;
          const relZ = (a.mesh.position.z - player.position.z) * scale;
          if (Math.abs(relX) < cx && Math.abs(relZ) < cy) {
            ctx.beginPath();
            ctx.arc(cx + relX, cy + relZ, 3.0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
    }

    // 4. Weyland-Yutani Synthetics (Clinical White)
    if (factions.synthetics && factions.synthetics.androids) {
      ctx.fillStyle = '#f8fafc';
      factions.synthetics.androids.forEach(s => {
        if (s.hp > 0 && s.mesh) {
          const relX = (s.mesh.position.x - player.position.x) * scale;
          const relZ = (s.mesh.position.z - player.position.z) * scale;
          if (Math.abs(relX) < cx && Math.abs(relZ) < cy) {
            ctx.beginPath();
            ctx.arc(cx + relX, cy + relZ, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
    }

    // 5. Bad Blood Renegade Yautja (Crimson & Purple pulsating skull)
    if (factions.badBlood && factions.badBlood.isActive && factions.badBlood.badBlood) {
      const bb = factions.badBlood.badBlood;
      const relX = (bb.mesh.position.x - player.position.x) * scale;
      const relZ = (bb.mesh.position.z - player.position.z) * scale;
      if (Math.abs(relX) < cx && Math.abs(relZ) < cy) {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(cx + relX, cy + relZ, 5.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // 6. Draw Active Boss Dot (Gold with glowing aura ring)
    if (bossManager.activeBoss) {
      const boss = bossManager.activeBoss;
      const relX = (boss.mesh.position.x - player.position.x) * scale;
      const relZ = (boss.mesh.position.z - player.position.z) * scale;

      if (Math.abs(relX) < cx && Math.abs(relZ) < cy) {
        // Outer pulsing ring
        const pulse = 7.0 + Math.sin(Date.now() * 0.008) * 2.0;
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx + relX, cy + relZ, pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(cx + relX, cy + relZ, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 7. Draw Player Dot (Green) & Direction Cone
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Direction arrow
    const pRot = player.rotationY || 0;
    const dirLen = 8;
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(pRot) * dirLen, cy + Math.cos(pRot) * dirLen);
    ctx.stroke();
  }

  renderBattlefieldMap(player, horde, bossManager) {
    const ctx = this.minimapCtx, { width, height } = this.minimapCanvas;
    const { progression, layout, players } = this._battlefieldHUD;
    const bounds = layout.bounds;
    if (!bounds) return;
    const padding = 12, scale = Math.min((width - padding * 2) / (bounds.maxX - bounds.minX), (height - padding * 2) / (bounds.maxZ - bounds.minZ));
    const centerX = (bounds.minX + bounds.maxX) / 2, centerZ = (bounds.minZ + bounds.maxZ) / 2;
    const project = (x, z) => [width / 2 + (x - centerX) * scale, height / 2 + (z - centerZ) * scale];
    const rectangle = (box, fill, stroke) => {
      const [x, y] = project(box.minX, box.minZ), w = (box.maxX - box.minX) * scale, h = (box.maxZ - box.minZ) * scale;
      ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h); }
    };
    const dot = (position, color, radius) => {
      if (!position || !Number.isFinite(position.x) || !Number.isFinite(position.z)) return;
      const [x, y] = project(position.x, position.z);
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    };
    ctx.clearRect(0, 0, width, height);
    const open = new Set(progression.openGateIds), unlocked = new Set(progression.unlockedSectorIds), completed = new Set(progression.completedSectorIds);
    for (const corridor of layout.corridors ?? []) {
      const gate = layout.gates.find(item => item.from === corridor.from && item.to === corridor.to);
      rectangle(corridor.bounds, gate && open.has(gate.id) ? '#527d69' : '#283a3d');
    }
    const sectorPolygon = (sector, fill, stroke) => {
      if (Array.isArray(sector.footprint) && sector.footprint.length >= 3) {
        ctx.beginPath();
        sector.footprint.forEach((pt, idx) => {
          const [px, py] = project(pt[0], pt[1]);
          if (idx) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
        return;
      }
      rectangle(sector.bounds, fill, stroke);
    };
    for (const sector of layout.sectors) {
      const current = sector.id === progression.currentSector.id;
      sectorPolygon(sector, completed.has(sector.id) ? '#254c40' : current ? '#344c4d' : unlocked.has(sector.id) ? '#243c3e' : '#15262b', current ? '#d8e5c6' : unlocked.has(sector.id) ? '#688f80' : '#37494d');
      const [x, y] = project(...sector.center);
      ctx.fillStyle = current ? '#f2f8e9' : unlocked.has(sector.id) ? '#a3bbaa' : '#77868b';
      ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(layout.sectors.indexOf(sector) + 1), x, y);
    }
    for (const gate of layout.gates) {
      if (open.has(gate.id)) continue;
      const [x, y] = project(...gate.center);
      ctx.strokeStyle = '#e7a46f'; ctx.lineWidth = 3; ctx.beginPath();
      if (gate.axis === 'z') { ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); }
      else { ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); }
      ctx.stroke();
    }
    // A diamond marks the next objective; it remains visible under enemy dots.
    const target = progression.objectivePosition;
    if (target && !progression.complete) {
      const [x, y] = project(target.x, target.z);
      ctx.fillStyle = progression.currentState?.relayPhase === 'counterattack' ? '#ff9b68' : '#ffd879'; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fill();
    }
    for (const alien of horde.aliens ?? []) dot(alien.mesh?.position, '#ff7974', 1.5);
    const factionActors=this._minimapActors?.factions??{};
    for(const[actors,role,factionId]of[[factionActors.marines?.marines,'hostile','human_force'],[factionActors.allies?.allies,'ally','player_clan'],[factionActors.synthetics?.androids,'hostile','synthetic']])for(const actor of actors??[])if(actor.hp>0&&actor.mesh){const[x,y]=project(actor.mesh.position.x,actor.mesh.position.z);if(ctx.save)drawAccessibleMarker(ctx,{x,y,size:3,role,factionId,label:role==='ally'?'Allié':'Hostile'},this.presentationPreferences?.get());else dot(actor.mesh.position,role==='ally'?'#75d8b1':'#e08e84',2);}

    if (bossManager.activeBoss) dot(bossManager.activeBoss.mesh?.position, '#ffb703', 4);
    for (const other of players) if (other !== player && other?.hp > 0) dot(other.position, '#80d9ee', 3.5);
    dot(player.position, '#c8ff99', 4);
    const [px, py] = project(player.position.x, player.position.z);
    ctx.strokeStyle = '#071714'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.stroke();
  }

  showCombo(count) {
    if (count < 2) {
      this.comboDisplay.classList.add('hidden');
      return;
    }
    this.comboDisplay.classList.remove('hidden');
    this.comboCount.innerText = count;

    if (count > this.trophyStats.highestCombo) {
      this.trophyStats.highestCombo = count;
      writeStored('yautja_max_combo', count);
    }
  }

  /** @param {boolean|string} show a text names a particular execution; true keeps the usual one. */
  showExecutionPrompt(show) {
    const label = this.executionPrompt.querySelector?.('.execution-text'), text = typeof show === 'string' ? show : 'ARRACHEZ LA COLONNE VERTÉBRALE (SPINE RIP) !';
    if (show && label && label.textContent !== text) label.textContent = text;
    if (show) {
      this.executionPrompt.classList.remove('hidden');
    } else {
      this.executionPrompt.classList.add('hidden');
    }
  }

  showAnnouncement(msg) {
    if (!msg) return;
    const globalStatus = document.getElementById('global-status');
    if (this.inGameHud.classList.contains('hidden') && globalStatus) {
      clearTimeout(this.announcementTimer); globalStatus.textContent = msg; globalStatus.classList.remove('hidden');
      this.announcementTimer = setTimeout(() => globalStatus.classList.add('hidden'), 3500); return;
    }
    if (!msg) return;
    this.announcementQueue.push(msg);
    if (!this.isShowingAnnouncement) {
      this.processAnnouncementQueue();
    }
  }

  processAnnouncementQueue() {
    if (this.announcementQueue.length === 0) {
      this.isShowingAnnouncement = false;
      return;
    }
    this.isShowingAnnouncement = true;
    const nextMsg = this.announcementQueue.shift();
    if (this.announcementBanner) {
      const emojiRegex = /^[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE0F}\s]+/u;
      const cleanText = typeof nextMsg === 'string' ? nextMsg.replace(emojiRegex, '').trim() : String(nextMsg);
      const upper = typeof nextMsg === 'string' ? nextMsg.toUpperCase() : '';
      let iconKey = 'wristblades';
      if (upper.includes('SEEGSON') || upper.includes('WORKING JOE') || upper.includes('SYNTHÉTIQUE') || upper.includes('ANDROÏDE')) iconKey = 'bolt_gun';
      else if (upper.includes('USCM') || upper.includes('GARDE NATIONALE') || upper.includes('MOTION TRACKER') || upper.includes('SMARTGUN') || upper.includes('PULSE RIFLE') || upper.includes('FIRETEAM')) iconKey = 'smartgun';
      else if (upper.includes('RUGISSEMENT') || upper.includes('COR DE GUERRE') || upper.includes('DÉFI')) iconKey = 'warhorn';
      else if (upper.includes('PIÈGE') || upper.includes('TRIPWIRE') || upper.includes('FILET') || upper.includes('NETGUN')) iconKey = 'bear_trap';
      else if (upper.includes('ARC') || upper.includes('ARBALÈTE') || upper.includes('FLÈCHE')) iconKey = 'compound_bow';
      else if (upper.includes('ACIDE') || upper.includes('SOLVANT')) iconKey = 'acid_solvent';
      else if (upper.includes('FAUX') || upper.includes('SICKLE')) iconKey = 'alpha_sickle';
      else if (upper.includes('KATANA') || upper.includes('SABRE')) iconKey = 'katana';
      else if (upper.includes('HACHE')) iconKey = 'viking_axe';
      else if (upper.includes('TROPHÉE') || upper.includes('CRÂNE') || upper.includes('RÉCOLTE')) iconKey = 'super_cleaver';
      else if (upper.includes('HONNEUR') || upper.includes('CLAN') || upper.includes('ANCIEN') || upper.includes('MARQUE')) iconKey = 'honor_code';
      else if (upper.includes('ALERTE') || upper.includes('BAD BLOOD') || upper.includes('ATTENTION') || upper.includes('EMP')) iconKey = 'emp_mine';
      else if (upper.includes('OFFICIER') || upper.includes('BOSS') || upper.includes('MATRIARCHE') || upper.includes('REINE')) iconKey = 'super_cleaver';
      else if (upper.includes('BARRAGE') || upper.includes('ORBITAL') || upper.includes('CHEYENNE') || upper.includes('DROPSHIP')) iconKey = 'cheyenne_dropship';
      else if (upper.includes('FORGE') || upper.includes('MASSE')) iconKey = 'tri_maul';
      else if (upper.includes('MEDICOMP') || upper.includes('SOIN') || upper.includes('SANTÉ') || upper.includes('PURIFIÉ')) iconKey = 'medicomp';
      else if (upper.includes('BOUCLIER') || upper.includes('PARADE') || upper.includes('PARRY') || upper.includes('BIO-MASQUE')) iconKey = 'bio_mask';
      else if (upper.includes('PLASMA') || upper.includes('TIR') || upper.includes('SNIPER')) iconKey = 'orbital_strike';
      else if (upper.includes('COMBI') || upper.includes('LANCE')) iconKey = 'combistick';
      else if (upper.includes('DISC') || upper.includes('DISQUE') || upper.includes('SHURIKEN')) iconKey = 'smart_disc';

      const iconSvg = getDedicatedTacticalIcon(iconKey);
      this.announcementBanner.innerText = cleanText;
      this.announcementBanner.innerHTML = `<span class="announcement-tactical-icon">${iconSvg}</span><span class="announcement-text">${cleanText}</span>`;
      this.announcementBanner.classList.remove('hidden');
      this.announcementBanner.style.opacity = '1';
      this.announcementBanner.style.transform = 'translateX(-50%) scale(1.04)';

      if (this.announcementTimeout) clearTimeout(this.announcementTimeout);
      this.announcementTimeout = setTimeout(() => {
        if (this.announcementBanner) {
          this.announcementBanner.style.opacity = '0';
          this.announcementBanner.style.transform = 'translateX(-50%) scale(0.96)';
          this.announcementTransitionTimer = setTimeout(() => {
            if (this.announcementBanner) this.announcementBanner.classList.add('hidden');
            this.processAnnouncementQueue();
          }, 240);
        } else {
          this.processAnnouncementQueue();
        }
      }, 2200);
    } else {
      this.isShowingAnnouncement = false;
    }
  }

  /** Life and guard of the captain being fought; the boss gauge keeps its place when both are there. */
  updateDuelGauge(duel) {
    const root = document.getElementById('hud-duel'); if (!root) return;
    const boss = document.getElementById('hud-boss-container'), shown = Boolean(duel) && (!boss || boss.classList.contains('hidden')); root.classList.toggle('hidden', !shown); if (!shown) return;
    const text = (id, value) => { const node = document.getElementById(id); if (node.textContent !== value) node.textContent = value; }, bar = (id, value) => { document.getElementById(id).style.transform = `scaleX(${Math.max(0, Math.min(1, value)).toFixed(3)})`; };
    text('hud-duel-name', `${duel.name} · ${duel.people}`); text('hud-duel-state', duel.open ? 'GARDE BRISÉE' : duel.attack ? `⚠ ${duel.attack}` : `Garde ${Math.round(duel.guard * 100)} %`);
    root.classList.toggle('is-open', duel.open); root.classList.toggle('is-striking', Boolean(duel.attack)); bar('hud-duel-health', duel.health); bar('hud-duel-guard', duel.guard);
  }

  showOfficerDefeatedBanner(officerTitle = 'PRAETORIAN ROYAL GUARD') {
    if (!this.officerBanner) {
      this.officerBanner = document.getElementById('officer-defeated-banner');
      this.officerNameEl = document.getElementById('musou-officer-name');
    }
    if (this.officerBanner) {
      if (this.officerNameEl) this.officerNameEl.innerText = officerTitle.toUpperCase();
      this.officerBanner.classList.remove('hidden');
      if (this.officerTimeout) clearTimeout(this.officerTimeout);
      this.officerTimeout = setTimeout(() => {
        this.officerBanner.classList.add('hidden');
      }, 2800);
    }
  }

  clearTransientState() {
    for (const key of ['announcementTimer', 'announcementTimeout', 'announcementTransitionTimer', 'officerTimeout', 'flashTimeout']) {
      clearTimeout(this[key]); this[key] = null;
    }
    this.announcementQueue.length = 0;
    this.isShowingAnnouncement = false;
    this.announcementBanner?.classList.add('hidden');
    this.officerBanner?.classList.add('hidden');
    document.getElementById('global-status')?.classList.add('hidden');
    if (this.screenFlash) this.screenFlash.className = '';
  }

  flashScreen(type) {
    this.screenFlash.style.opacity=document.body.classList.contains('reduced-flashes')?'.08':'';
    this.screenFlash.className = `${type}-flash`;
    clearTimeout(this.flashTimeout);
    this.flashTimeout = setTimeout(() => {
      this.screenFlash.className = '';
    }, 200);
  }

  getHunterStanding(player = null) {
    const sessionKos = Number(globalThis.window?.game?._sessionDefeats ?? 0) || 0;
    const sessionSkulls = Number(globalThis.window?.game?.sessionSkulls ?? 0) || 0;
    return computeYautjaStanding({
      totalKos: (this.trophyStats?.totalKos ?? 0) + sessionKos,
      skullsCollected: (this.trophyStats?.skullsCollected ?? 0) + sessionSkulls,
      highestCombo: this.trophyStats?.highestCombo ?? 0,
      ascensionBlooded: Boolean(this.legendaryChronicles || player?.isBloodedWarrior)
    });
  }

  updateTrophyRoom() {
    const totalEl = document.getElementById('trophy-total-kos');
    const skullsEl = document.getElementById('trophy-skulls-collected');
    const comboEl = document.getElementById('trophy-highest-combo');
    if (totalEl) totalEl.innerText = this.trophyStats.totalKos;
    if (skullsEl) skullsEl.innerText = this.trophyStats.skullsCollected;
    if (comboEl) comboEl.innerText = this.trophyStats.highestCombo;
    const rankBanner = document.getElementById('trophy-rank-standing');
    if (rankBanner) {
      const standing = this.getHunterStanding();
      rankBanner.textContent = `RANG DU CLAN : ${standing.rankLabel} (${standing.rankFrLabel}) · NIVEAU ${standing.hunterLevel} · ${standing.xp} XP${standing.nextRankLabel ? ` · PROCHAIN RANG : ${standing.nextRankLabel} (${standing.nextProgressPct}%)` : ' · SOMMET ATTEINT'}`;
      rankBanner.style.color = standing.color;
    }
    this.updateMainMenuTelemetry();

    const relicsGrid = document.getElementById('trophy-relics-grid');
    const skullCount = this.trophyStats.skullsCollected ?? 0;
    if (relicsGrid) {
      const equippedId = readEquippedTrophyRelic(skullCount);
      relicsGrid.innerHTML = '';
      for (const relic of BOSS_TROPHY_RELICS) {
        const unlocked = isRelicUnlocked(relic.id, skullCount);
        const equipped = relic.id === equippedId;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = !unlocked;
        btn.dataset.relicId = relic.id;
        btn.setAttribute('aria-pressed', String(equipped));
        btn.className = `trophy-relic-btn tactical-square-slot${equipped ? ' equipped' : ''}`;
        btn.innerHTML = `
          <div class="slot-icon-container trophy-relic-icon">${getDedicatedTacticalIcon(relic.iconId)}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:0.78rem;font-weight:800;color:${equipped ? '#00e5ff' : (unlocked ? '#e2e8f0' : '#64748b')};">${relic.name}</div>
            <div style="font-size:0.72rem;color:#94a3b8;margin-top:2px;">${unlocked ? relic.summary : `Requis : ${relic.requiredTrophies} crâne(s) d’élite (${skullCount}/${relic.requiredTrophies})`}</div>
          </div>
        `;
        btn.addEventListener('click', () => {
          if (!unlocked) return;
          saveEquippedTrophyRelic(relic.id, skullCount);
          globalThis.window?.game?.audio?.playRelicResonanceChime?.();
          this.updateTrophyRoom();
        });
        relicsGrid.appendChild(btn);
      }
    }

    const leaderboardEl = document.getElementById('trophy-leaderboard-list');
    if (leaderboardEl && typeof document?.createElement === 'function') {
      const records = readHuntRecords();
      leaderboardEl.innerHTML = '';
      if (!records.length) {
        const empty = document.createElement('p');
        empty.className = 'codex-entry-context';
        empty.textContent = 'Aucune chasse consignée pour l’instant. Terminez une mission pour enregistrer votre rang S–C.';
        leaderboardEl.appendChild?.(empty);
      } else {
        records.slice(0, 8).forEach((rec, idx) => {
          const row = document.createElement('div');
          row.className = 'trophy-leaderboard-row';
          row.innerHTML = `
            <span class="trophy-leaderboard-grade" style="color:${rec.gradeColor};border-color:${rec.gradeColor};">${rec.grade}</span>
            <div>
              <strong>#${idx + 1} · ${rec.hunterName}</strong>
              <div style="font-size:0.75rem;color:#94a3b8;">${rec.levelName} · ${rec.isVictory ? 'VICTOIRE' : 'CHUTE'} · ${rec.durationFormatted}</div>
            </div>
            <span style="color:#fbbf24;font-weight:700;">${rec.score.toLocaleString('fr-FR')} PTS</span>
            <span style="font-size:0.76rem;color:#94a3b8;">${rec.kos} K.O. · ${rec.maxCombo}×</span>
          `;
          leaderboardEl.appendChild?.(row);
        });
      }
    }

    const container = document.getElementById('trophies-container');
    if (!container) return;

    const list = [
      { name: 'JEUNE GUERRIER / YOUNG BLOOD', desc: 'Éliminer 50 xénomorphes au combat.', req: 50, current: this.trophyStats.totalKos, iconId: 'wristblades' },
      { name: 'CHASSEUR DE RUCHE / BLOODED', desc: 'Éliminer 250 xénomorphes.', req: 250, current: this.trophyStats.totalKos, iconId: 'combistick' },
      { name: 'PURIFICATEUR THERMIQUE / HIVE BANE', desc: 'Éliminer 500 xénomorphes.', req: 500, current: this.trophyStats.totalKos, iconId: 'plasma_caster' },
      { name: 'RÉCOLTEUR DE CRÂNES / SKULL TROPHY', desc: 'Collecter 10 crânes trophées intacts.', req: 10, current: this.trophyStats.skullsCollected, iconId: 'super_cleaver' },
      { name: 'CHASSEUR DE CYBORGS / SYNTHETIC PURGE', desc: 'Neutraliser 50 unités synthétiques ou androïdes industriels.', req: 50, current: this.trophyStats.syntheticKos ?? Math.floor(this.trophyStats.totalKos * 0.15), iconId: 'emp_mine' },
      { name: 'SEIGNEUR DU COMBO / COMBO MASTER', desc: 'Atteindre un combo de 50 frappes ininterrompues.', req: 50, current: this.trophyStats.highestCombo, iconId: 'shuriken' },
      { name: 'CODE DU CLAN / HONOR KEEPER', desc: 'Chasser selon le code d’honneur du clan.', req: 1, current: (this.honorDirector?.isBadBlood ? 0 : 1), iconId: 'honor_code' },
      { name: 'GRAND AÎNÉ YAUTJA / CLAN ELDER', desc: 'Éliminer 1500 xénomorphes confirmés.', req: 1500, current: this.trophyStats.totalKos, iconId: 'bio_mask' }
    ];

    container.innerHTML = '';
    list.forEach(t => {
      const unlocked = t.current >= t.req;
      const progressPct = Math.min(100, Math.round((t.current / t.req) * 100));
      const iconSvg = getDedicatedTacticalIcon(t.iconId);
      const item = document.createElement('div');
      item.className = `trophy-item tactical-square-slot ${unlocked ? 'unlocked' : ''}`;
      item.innerHTML = `
        <div class="slot-bracket-corner top-left"></div>
        <div class="slot-bracket-corner bottom-right"></div>
        <div class="slot-icon-container trophy-icon">${iconSvg}</div>
        <div class="trophy-details" style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h4 style="color:${unlocked ? '#00e5ff' : '#8fa398'};font-size:0.95rem;margin:0;">${t.name}</h4>
            <span style="font-size:0.75rem;font-weight:700;color:${unlocked ? '#00e5ff' : '#77887e'};">${unlocked ? '✓ RITUEL VALIDÉ' : `${progressPct}%`}</span>
          </div>
          <p style="font-size:0.8rem;color:#acc5b1;margin:4px 0 6px 0;">${t.desc}</p>
          <div class="trophy-progress-gauge" style="width:100%;height:4px;background:rgba(255,255,255,0.08);border-radius:2px;overflow:hidden;">
            <div style="width:${progressPct}%;height:100%;background:${unlocked ? '#00e5ff' : '#ff4400'};border-radius:2px;transition:width 0.3s ease;"></div>
          </div>
        </div>
      `;
      container.appendChild(item);
    });
  }

  renderChallengesModal(onStartChallenge, honorLedger = null, filter = this._challengeFilter ?? 'all') {
    this._challengeFilter = filter;
    this._lastChallengeArgs = { onStartChallenge, honorLedger };
    const grid = typeof document !== 'undefined' ? document.getElementById?.('challenges-grid-container') : null;
    if (!grid) return;

    const filterBar = document.getElementById?.('challenges-filter-bar');
    if (filterBar && !filterBar.dataset?.bound) {
      if (filterBar.dataset) filterBar.dataset.bound = '1';
      filterBar.querySelectorAll?.('.filter-pill-btn')?.forEach(pill => {
        pill.addEventListener?.('click', () => {
          const chosen = pill.dataset?.filter || 'all';
          filterBar.querySelectorAll?.('.filter-pill-btn')?.forEach(p => {
            const active = (p.dataset?.filter || 'all') === chosen;
            p.classList?.toggle?.('active', active);
            p.setAttribute?.('aria-pressed', String(active));
          });
          this.renderChallengesModal(this._lastChallengeArgs?.onStartChallenge, this._lastChallengeArgs?.honorLedger, chosen);
        });
      });
    }

    const summaryEl = document.getElementById?.('challenges-progress-summary');
    let completedCount = 0;
    grid.innerHTML = '';

    for (const challenge of HUNT_CHALLENGES) {
      const done = isChallengeCompleted(challenge.id, honorLedger);
      if (done) completedCount++;
      if (filter === 'todo' && done) continue;
      if (filter === 'done' && !done) continue;
      const hunter = PLAYABLE_HUNTERS_DATA.find(c => c.id === challenge.characterId) ?? PLAYABLE_HUNTERS_DATA[0];
      const level = LEVELS_DATA.find(l => l.id === challenge.levelId) ?? LEVELS_DATA[0];
      const diff = HUNT_DIFFICULTY_TIERS[challenge.difficultyId] ?? HUNT_DIFFICULTY_TIERS.veteran;
      const rules = describeChallengeConstraints(challenge);

      const card = document.createElement('div');
      card.className = `challenge-card tactical-square-slot${done ? ' completed' : ''}`;
      card.dataset.challengeId = challenge.id;
      card.innerHTML = `
        <span class="slot-bracket-corner top-left"></span>
        <span class="slot-bracket-corner bottom-right"></span>
        <div class="challenge-thumbs">
          <div class="challenge-hunter-thumb miniature-illustration-frame">${renderAaaHunterVisual(hunter.id)}</div>
          <div class="challenge-biome-thumb miniature-illustration-frame">${renderAaaBiomeVisual(level.id)}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <h3 style="font-size:0.92rem;margin:0;color:${done ? '#34d399' : '#00e5ff'};">${challenge.title}</h3>
          <span style="font-size:0.72rem;font-weight:800;color:${done ? '#34d399' : '#fbbf24'};">${done ? '✓ ACCOMPLIE' : `+${challenge.honorReward} HONNEUR`}</span>
        </div>
        <p style="font-size:0.78rem;color:#cbd5e1;margin:0;">${challenge.subtitle}</p>
        <p style="font-size:0.73rem;color:#94a3b8;margin:0;"><strong>${hunter.name}</strong> · ${level.name} · Rang <strong>${diff.shortLabel}</strong></p>
        <div class="challenge-constraints">
          ${rules.map(r => `<span class="challenge-rule-chip">${r}</span>`).join('')}
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary full-width';
      btn.style.marginTop = 'auto';
      btn.textContent = done ? 'REJOUER L’ÉPREUVE' : 'RELEVER L’ÉPREUVE';
      btn.addEventListener('click', () => onStartChallenge?.(challenge.id));
      card.appendChild(btn);
      grid.appendChild(card);
    }

    if (summaryEl) {
      summaryEl.textContent = `PROGRESSION DES ÉPREUVES DU CLAN : ${completedCount} / ${HUNT_CHALLENGES.length} ACCOMPLIE(S) · La prime d’honneur unique est créditée à la première réussite sans rupture de contrainte.`;
    }
  }

  renderCitadelHub(stations = [], activeStation = null, onSelectStation = null) {
    if (typeof document === 'undefined') return;
    const standingEl = document.getElementById('citadel-standing-bar');
    if (standingEl) {
      const standing = this.getHunterStanding();
      standingEl.textContent = `${standing.rankLabel} (${standing.rankFrLabel}) · NIVEAU ${standing.hunterLevel} · ${this.trophyStats.skullsCollected ?? 0} CRÂNES D’ÉLITE`;
    }
    const list = document.getElementById('citadel-station-buttons');
    const titleEl = document.getElementById('citadel-station-title');
    const descEl = document.getElementById('citadel-station-desc');
    const current = activeStation ?? stations[0] ?? null;
    if (titleEl && current) titleEl.textContent = current.title;
    if (descEl && current) descEl.textContent = current.desc;
    if (!list) return;
    list.innerHTML = '';
    for (const station of stations) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.stationId = station.id;
      const isCurrent = station.id === current?.id;
      btn.className = `citadel-station-btn${isCurrent ? ' active' : ''}`;
      btn.setAttribute('aria-pressed', String(isCurrent));
      btn.innerHTML = `<span class="slot-icon-container" style="width:20px;height:20px;">${getDedicatedTacticalIcon(station.iconId)}</span><span>${station.label}</span>`;
      btn.addEventListener('click', () => onSelectStation?.(station.id));
      list.appendChild(btn);
    }
  }

  renderCampaignNarrative(chapter = null) {
    if (typeof document === 'undefined') return;
    const banner = document.getElementById('campaign-narrative-banner');
    if (!banner) return;
    if (!chapter || !chapter.introNarrative) {
      banner.classList.add('hidden');
      return;
    }
    banner.classList.remove('hidden');
    const titleEl = document.getElementById('campaign-narrative-title');
    const introEl = document.getElementById('campaign-narrative-intro');
    if (titleEl) titleEl.textContent = `${chapter.title} — ${chapter.objective}`;
    if (introEl) introEl.textContent = chapter.introNarrative;
  }

  renderPauseOverview(game) {
    const overview = typeof document !== 'undefined' ? document.getElementById?.('pause-tactical-overview') : null;
    if (!overview || !game?.player) return;
    const charId = game.player.data?.id || this.selectedChar?.id || 'jungle_hunter';
    const biomeId = this.selectedLevel?.id || 'gunnison_forest';
    const weaponId = game.player.getWeaponState?.()?.id || game.player.activeWeapon || 'wristblades';
    const standing = this.getHunterStanding(game.player);
    const diffLabel = game.battleSimulation
      ? 'OPÉRATION (3 FRONTS)'
      : (game.activeHuntDifficulty?.shortLabel || game.activeHuntDifficulty?.label || 'STANDARD');
    const relicLabel = game.player.equippedTrophyRelic?.id && game.player.equippedTrophyRelic.id !== 'none'
      ? (game.player.equippedTrophyRelic.shortLabel || game.player.equippedTrophyRelic.name)
      : 'AUCUNE';
    const runeLabel = game.player.equippedWeaponRune?.id && game.player.equippedWeaponRune.id !== 'none'
      ? (game.player.equippedWeaponRune.shortLabel || game.player.equippedWeaponRune.name)
      : 'AUCUNE';
    const maxComboVal = Math.max(0, Math.floor(Number(game.maxCombo ?? game.player.maxCombo ?? this.trophyStats?.highestCombo ?? 0) || 0));
    const challengeBroken = Boolean(game.challengeViolationReason);
    const challengeChip = game.activeChallenge
      ? `<div class="pause-tactical-chip${challengeBroken ? ' warn' : ''}" data-pause-field="challenge"><strong>ÉPREUVE</strong>${game.activeChallenge.title} · ${challengeBroken ? 'ROMPUE' : 'INTACTE'}</div>`
      : '';
    overview.innerHTML = `
      <div class="pause-intel-grid">
        <div class="pause-portrait-box miniature-illustration-frame" aria-label="Chasseur Déployé">
          ${renderAaaHunterVisual(charId)}
          <div class="pause-portrait-label">${game.player.data?.name || this.selectedChar?.name || 'GUERRIER YAUTJA'} · ${standing.badgeText}</div>
        </div>
        <div class="pause-biome-box miniature-illustration-frame" aria-label="Secteur de Chasse">
          ${renderAaaBiomeVisual(biomeId)}
          <div class="pause-biome-label">${this.selectedLevel?.name || 'ZONE DE CONTACT'}</div>
        </div>
      </div>
      <div class="pause-stats-row">
        <div class="tactical-square-slot small tier-standard">
          <div class="slot-bracket-corner top-left"></div>
          <div class="slot-bracket-corner bottom-right"></div>
          <div class="slot-icon-container">${getDedicatedTacticalIcon(baseWeaponId(weaponId))}</div>
          <span class="slot-label">${hunterEquipmentLabel(weaponId).toUpperCase()}</span>
        </div>
        <div class="tactical-square-slot small tier-standard">
          <div class="slot-bracket-corner top-left"></div>
          <div class="slot-bracket-corner bottom-right"></div>
          <div class="slot-icon-container">${getDedicatedTacticalIcon('honor_code')}</div>
          <span class="slot-label">${game.score || 0} PTS</span>
        </div>
        <div class="tactical-square-slot small tier-standard">
          <div class="slot-bracket-corner top-left"></div>
          <div class="slot-bracket-corner bottom-right"></div>
          <div class="slot-icon-container">${getDedicatedTacticalIcon('super_cleaver')}</div>
          <span class="slot-label">${game.sessionSkulls || 0} CRÂNES</span>
        </div>
      </div>
      <div class="pause-tactical-strip" aria-label="Synthèse tactique de chasse">
        <div class="pause-tactical-chip" data-pause-field="difficulty"><strong>DIFFICULTÉ</strong>${diffLabel}</div>
        <div class="pause-tactical-chip" data-pause-field="relic"><strong>RELIQUE</strong>${relicLabel}</div>
        <div class="pause-tactical-chip" data-pause-field="rune"><strong>RUNE</strong>${runeLabel}</div>
        <div class="pause-tactical-chip" data-pause-field="combo"><strong>COMBO MAX</strong>${maxComboVal}×</div>
        ${challengeChip}
      </div>
    `;
  }

  renderBattleDebrief(debrief) {
    const root=document.getElementById('battle-debrief');root.replaceChildren();root.classList.toggle('hidden',!debrief);if(!debrief)return;
    const title=document.createElement('h3');title.textContent=debrief.label;const reason=document.createElement('p');reason.textContent=debrief.reason;root.append(title,reason);
    for(const text of debriefConsequences(debrief)){const p=document.createElement('p');p.textContent=text;root.append(p);}
    const scroll=document.createElement('div');scroll.className='debrief-table-scroll';const table=document.createElement('table');
    const headings=['Camp','Alloués','Détaillés','Distants','Réserves','Pertes','Évacués','Capturés'];const header=document.createElement('tr');for(const text of headings){const cell=document.createElement('th');cell.textContent=text;header.append(cell);}table.append(header);
    for(const row of debrief.rows){const tr=document.createElement('tr');for(const value of[row.label,row.allocated,row.active,row.distant,row.reserve,row.dead,row.evacuated,row.captured]){const cell=document.createElement('td');cell.textContent=value;tr.append(cell);}table.append(tr);}scroll.append(table);root.append(scroll);
    const note=document.createElement('p');note.textContent='Chaque combattant appartient à un seul état. Les changements de niveau de détail ne comptent pas comme des pertes.';root.append(note);
    if(debrief.noncombatants){const n=debrief.noncombatants,p=document.createElement('p');p.textContent=`Non-combattants : ${n.allocated} personnes · ${n.captive} captives · ${n.rescued} secourues · ${n.evacuated} évacuées · ${n.dead} perdues.`;root.append(p);}if(debrief.civilians?.allocated){const c=debrief.civilians,p=document.createElement('p');p.textContent=`Civils comptés par l’audit (${c.label}) : ${c.allocated} · ${c.sheltering} à l’abri · ${c.fleeing} en fuite · ${c.trapped} bloqués · ${c.dead} perdus.`;root.append(p);}
    if(debrief.named.length){const p=document.createElement('p');p.textContent='Destins confirmés : '+debrief.named.map(item=>`${item.label} — ${({dead:'vaincu',evacuated:'évacué',captured:'capturé'})[item.state]}`).join(' · ');root.append(p);}
    const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Journal des causes connues';details.append(summary);const list=document.createElement('ol');const names={unit_died:'Combattant perdu',base_captured:'Contrôle du front changé',morale_changed:'Cohésion modifiée',source_disabled:'Source de renfort neutralisée',reinforcements_inbound:'Renforts en route',reinforcements_arrived:'Renforts arrivés',route_changed:'Passage modifié',operation_finished:'Résultat confirmé',group_order:'Ordre transmis',tactic_ordered:'Tactique collective',companion_ability:'Action du compagnon'};for(const event of debrief.journal.filter(item=>item.priority>=1).slice(-24)){const li=document.createElement('li');li.textContent=`${Math.floor(event.time/60)}:${String(Math.floor(event.time%60)).padStart(2,'0')} · ${hiveCoordinationFeedback(event)??`${names[event.type]??'Rapport de mission'}${event.before!==undefined?' · '+Math.round(event.before)+' → '+Math.round(event.after):''}`}`;list.append(li);}details.append(list);root.append(details);
  }

  recordEndSession(kos, skulls, honor, sessionId) {
    this._recordedSessions ??= new Set();
    if (sessionId !== undefined && this._recordedSessions.has(sessionId)) return false;
    if (sessionId !== undefined) this._recordedSessions.add(sessionId);
    kos = Math.max(0, Math.floor(Number(kos) || 0));
    skulls = Math.max(0, Math.floor(Number(skulls) || 0));
    this.trophyStats.totalKos += kos;
    this.trophyStats.skullsCollected += skulls;
    writeStored('yautja_total_kos', this.trophyStats.totalKos);
    writeStored('yautja_skulls', this.trophyStats.skullsCollected);

    document.getElementById('end-ko-count').innerText = kos;
    document.getElementById('end-honor-pts').innerText = honor;
    document.getElementById('end-trophies').innerText = skulls;

    if (kos > 20 && !document.body.classList.contains('reduced-motion')) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  }

  /* Chantier 10: Bio-Mask Target Lock Telemetry & Weakpoint Scanning Reticle */
  updateTargetLockTelemetry(target, camera, player, visionMode = 0) {
    const reticleElem = document.getElementById('hud-tri-target-lock');
    if (!reticleElem) return;

    if (!target || !target.mesh || target.hp <= 0 || !camera) {
      reticleElem.classList.add('hidden');
      return;
    }

    // Project 3D enemy world position to 2D screen coordinates
    const targetPos = target.mesh.position.clone();
    targetPos.y += (target.height || 1.4) * 0.7;

    const projected = targetPos.clone().project(camera);
    if (projected.z > 1.0) {
      // Behind camera view frustum
      reticleElem.classList.add('hidden');
      return;
    }

    const screenX = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const screenY = (-(projected.y * 0.5) + 0.5) * window.innerHeight;

    reticleElem.style.left = `${screenX}px`;
    reticleElem.style.top = `${screenY}px`;
    reticleElem.classList.remove('hidden');

    // Genus & Threat Classification
    let genus = 'GENUS : XX121 GUERRIER XÉNOMORPHE';
    let weakpoint = 'FAIBLESSE : DÔME CRÂNIEN (-40% ARMURE)';
    let threat = 'ÉLEVÉE';

    if (target.type === 'queen') {
      genus = 'GENUS : REINE GESTANTE MATRIARCH';
      weakpoint = 'FAIBLESSE : SAC D\'INOCULATION & ÉCUSSON CERVICAL';
      threat = 'EXTRÊME / NIVEAU OMEGA';
    } else if (target.type === 'praetorian') {
      genus = 'GENUS : GARDE ROYALE PRAETORIEN';
      weakpoint = 'FAIBLESSE : TUBES RESPIRATOIRES DORSAL';
      threat = 'LÉTALE';
    } else if (target.type === 'crusher') {
      genus = 'GENUS : BROYEUR BLINDÉ (CRUSHER)';
      weakpoint = 'FAIBLESSE : FLANC & ARTICULATIONS POSTÉRIEURES';
      threat = 'MAXIMALE';
    } else if (target.type === 'facehugger') {
      genus = 'GENUS : ARACHNIDE PARASITE (FACEHUGGER)';
      weakpoint = 'FAIBLESSE : CORPUS EMBRYONNAIRE VITAL';
      threat = 'IMMÉDIATE';
    } else if (target.type === 'grid_alien') {
      genus = 'GENUS : ALIEN BALAFRÉ (GRID CELTIC NEMESIS)';
      weakpoint = 'FAIBLESSE : CICATRICES CARAPACE (BRÈCHES FIBREUSES)';
      threat = 'APEX';
    } else if (target.type === 'spitter') {
      genus = 'GENUS : CRACHEUR D\'ACIDE SPITTER';
      weakpoint = 'FAIBLESSE : POCHES GASTRIQUES ACIDIFIÉES';
      threat = 'DISTANCE HAUTE';
    } else if (target.type === 'red_warrior') {
      genus = 'GENUS : GUERRIER KAINDE AMEDHA ÉCARLATE';
      weakpoint = 'FAIBLESSE : ÉCORCE CHITINEUSE CHAUFFÉE';
      threat = 'FRENZY';
    } else if (target.isMarvelAlpha || target.type === 'marvel_alpha') {
      genus = 'GENUS : ALPHA EPSILON APEX (MARVEL CANON)';
      weakpoint = 'FAIBLESSE : FAUX DORSALES & ÉPINE CENTRALE';
      threat = 'COMMANDEMENT / APEX CRITIQUE';
    } else if (target.type === 'cryo_xeno') {
      genus = 'GENUS : XÉNOMORPHE CRYO-SUBZÉRO (LV-695)';
      weakpoint = 'FAIBLESSE : CRISTAUX DE GIVRE (VULNÉRABLE AU PLASMA)';
      threat = 'GLACIALE / RALENTISSEMENT';
    } else if (target.type === 'cyber_xeno') {
      genus = 'GENUS : CYBORG XÉNOMORPHE STEEL TEAM (W-Y ICARUS)';
      weakpoint = 'FAIBLESSE : HARNAIS TITANE & DIODE OPTIQUE';
      threat = 'BALISTIQUE / ARTIFICIELLE';
    }

    const dist = player && player.position ? player.position.distanceTo(target.mesh.position).toFixed(1) : '12.0';

    const genusElem = document.getElementById('hud-telemetry-genus');
    const statsElem = document.getElementById('hud-telemetry-stats');
    const weakpointElem = document.getElementById('hud-telemetry-weakpoint');

    if (genusElem) genusElem.innerText = genus;
    if (statsElem) statsElem.innerText = `DISTANCE : ${dist}M | MENACE : ${threat}`;
    if (weakpointElem) weakpointElem.innerText = weakpoint;
  }

  /* Chantier 3: Trax-Net Micro-Beacon Dart Gun Wall-Penetrating Tracker HUD */
  updateTraxNetTelemetry(taggedTargets, camera, player) {
    const container = document.getElementById('trax-net-container');
    if (!container) return;

    if (!taggedTargets || taggedTargets.length === 0 || !camera) {
      container.innerHTML = '';
      return;
    }

    let html = '';
    taggedTargets.forEach(target => {
      if (!target || !target.mesh || target.hp <= 0) return;
      const pos = target.mesh.position.clone();
      pos.y += (target.height || 1.5) * 0.5;

      const projected = pos.clone().project(camera);
      if (projected.z > 1.0) return; // Behind camera

      const screenX = (projected.x * 0.5 + 0.5) * window.innerWidth;
      const screenY = (-(projected.y * 0.5) + 0.5) * window.innerHeight;
      const dist = player && player.position ? player.position.distanceTo(target.mesh.position).toFixed(1) : '10.0';
      const timeLeft = target.traxTimer ? target.traxTimer.toFixed(1) : '20.0';

      html += `
        <div class="trax-net-bracket" style="left: ${screenX}px; top: ${screenY}px;">
          <div class="trax-net-diamond"></div>
          <div class="trax-net-tag">
            <span class="trax-title">🎯 TRAX-NET // ${timeLeft}s</span>
            <span class="trax-meta">${dist}m | VULNÉRABILITÉ +25%</span>
          </div>
        </div>
      `;
    });
    container.innerHTML = html;
  }

  /* Chantier 5: Sentry Gun Reload & Calibration Proximity Prompt */
  updateSentryProximityPrompt(isNear, sentry) {
    const promptElem = document.getElementById('sentry-proximity-prompt');
    if (!promptElem) return;
    if (isNear && sentry && sentry.isDeployed) {
      promptElem.classList.remove('hidden');
      const ammoElem = document.getElementById('sentry-prompt-ammo');
      if (ammoElem) ammoElem.innerText = `${sentry.ammo} / ${sentry.maxAmmo || 500} RDS`;
    } else {
      promptElem.classList.add('hidden');
    }
  }

  /* Chantier 3 (v43): Smart-Disc Remote Laser Guidance HUD */
  updateSmartDiscGuidance(isGuiding) {
    const hud = document.getElementById('smartdisc-guidance-hud');
    if (!hud) return;
    if (isGuiding) {
      hud.classList.remove('hidden');
    } else {
      hud.classList.add('hidden');
    }
  }

  /* Chantier 4 (v43): Fallen Marine Scavenge Proximity Prompt */
  updateMarineScavengePrompt(isNear, marine) {
    const prompt = document.getElementById('marine-scavenge-prompt');
    if (!prompt) return;
    if (isNear && marine && !marine.isScavenged) {
      prompt.classList.remove('hidden');
    } else {
      prompt.classList.add('hidden');
    }
  }

  /* === CHANTIER 1 (v46): USCM M56 Smartgun Turret Proximity & Mount Prompt === */
  updateSmartgunPrompt(isNear, isMounted, smartgun) {
    const prompt = document.getElementById('smartgun-turret-prompt');
    if (!prompt) return;
    if (isNear || isMounted) {
      prompt.classList.remove('hidden');
      const textElem = prompt.querySelector('.smartgun-text');
      if (textElem && smartgun) {
        textElem.innerText = isMounted
          ? `TOURELLE M56 ACTIVE // [CLIC GAUCHE] TIRER (${smartgun.ammo}/${smartgun.maxAmmo} RDS) | [E] DÉMONTER`
          : `MONTER LA TOURELLE M56 SMARTGUN (${smartgun.ammo}/${smartgun.maxAmmo} RDS)`;
      }
    } else {
      prompt.classList.add('hidden');
    }
  }

  /* === CHANTIER 9 (v46): USCM Cargo Crane Operator Console Prompt === */
  updateCargoCranePrompt(isNear, craneConsole) {
    const prompt = document.getElementById('cargo-crane-prompt');
    if (!prompt) return;
    if (isNear && craneConsole && !craneConsole.isUsed) {
      prompt.classList.remove('hidden');
    } else {
      prompt.classList.add('hidden');
    }
  }

  /* === CHANTIER 2 (v46): Derelict LV-426 Low Gravity & Laser Mist HUD Banner === */
  updateDerelictHud(isInside) {
    const banner = document.getElementById('derelict-atmosphere-hud');
    if (!banner) return;
    if (isInside) {
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  /* === CHANTIER 6 (v47): Weyland-Yutani Atmospheric Cooling Tower Cryo-Vent Purge Prompt === */
  updateCryoVentPrompt(isNear, cryoVent) {
    const prompt = document.getElementById('cryo-vent-prompt');
    if (!prompt) return;
    if (isNear && cryoVent) {
      prompt.classList.remove('hidden');
      const textElem = prompt.querySelector('.cryo-vent-text');
      if (textElem) {
        if (cryoVent.cooldown > 0) {
          textElem.innerText = `PURGE EN RECHARGE CRYOGÉNIQUE (${Math.ceil(cryoVent.cooldown)}S)`;
          prompt.style.borderColor = '#64748b';
        } else {
          textElem.innerText = `[E] PURGE D'AZOTE LIQUIDE (ZONE 18M, SHATTER X3)`;
          prompt.style.borderColor = '#38bdf8';
        }
      }
    } else {
      prompt.classList.add('hidden');
    }
  }

  /* === CHANTIER 4 (v48): Fiorina 161 Molten Lead Foundry Valve Prompt === */
  updateFoundryValvePrompt(isNear, foundry) {
    const prompt = document.getElementById('foundry-valve-prompt');
    if (!prompt) return;
    if (isNear && foundry) {
      prompt.classList.remove('hidden');
      const textElem = prompt.querySelector('.foundry-valve-text');
      if (textElem) {
        if (foundry.isPouring) {
          textElem.innerText = `COULÉE EN COURS : 12 TONNES DE PLOMB 1200°C (${Math.ceil(foundry.pourTimer)}S)`;
          prompt.style.borderColor = '#ff5500';
        } else if (foundry.cooldown > 0) {
          textElem.innerText = `CREUSET EN RECHARGE THERMIQUE (${Math.ceil(foundry.cooldown)}S)`;
          prompt.style.borderColor = '#64748b';
        } else {
          textElem.innerText = `[E] DÉVERSER 12 TONNES DE PLOMB EN FUSION 1200°C (CANAL 14M, 280 DÉGÂTS/S)`;
          prompt.style.borderColor = '#f97316';
        }
      }
    } else {
      prompt.classList.add('hidden');
    }
  }

  /* === QA AUDIT #2 (Elena - Diegetic Yautja Immersion): Wrist Gauntlet Telemetry HUD === */
  updateDiegeticWristTelemetry(player, env, isEndless = false) {
    const hud = document.getElementById('diegetic-wrist-gauntlet-hud');
    if (!hud || !player) return;

    const maskElem = document.getElementById('wrist-mask-name');
    if (maskElem) {
      maskElem.innerText = player.bioMaskName || 'JUNGLE HUNTER (1987)';
    }

    const blessingElem = document.getElementById('wrist-blessing-tag');
    if (blessingElem) {
      if (env && env.ancientShrine && env.ancientShrine.blessingActive) {
        const names = ["KOS'KANTI (ENERGIE)", "FUREUR PAYA (+50% DMG)", "SOUFFLE CETANU (AURA)"];
        const bName = names[env.ancientShrine.blessingIndex] || 'ACTIVE';
        blessingElem.innerText = `${bName} (${Math.ceil(env.ancientShrine.blessingTimer)}S)`;
        blessingElem.style.color = '#38bdf8';
      } else {
        blessingElem.innerText = 'AUCUNE BÉNÉDICTION';
        blessingElem.style.color = '#64748b';
      }
    }

    const glyphsElem = document.getElementById('wrist-matrix-glyphs');
    if (glyphsElem) {
      // Yautja red countdown matrix glyph sequence (Predator 1987 Wrist Computer Lore)
      const glyphChars = ['⋈','⋉','⋊','⋐','⋑','⋒','⋓','⋔','⋕','⋖','⋗','⟢','⟣','⟤','⟥'];
      const tick = Math.floor(Date.now() / 140);
      const g1 = glyphChars[tick % glyphChars.length];
      const g2 = glyphChars[(tick + 3) % glyphChars.length];
      const g3 = glyphChars[(tick + 7) % glyphChars.length];
      const g4 = glyphChars[(tick + 11) % glyphChars.length];
      glyphsElem.innerText = `${g1} ${g2} : ${g3} ${g4}`;
    }

    const ammoGauss = document.getElementById('wrist-ammo-gauss');
    if (ammoGauss) ammoGauss.innerText = `M77: ${player.m77GaussAmmo ?? 12}/12`;

    const ammoBolt = document.getElementById('wrist-ammo-bolt');
    if (ammoBolt) ammoBolt.innerText = `BOLT: ${player.seegsonBoltAmmo ?? 10}/10`;

    const ammoGrenade = document.getElementById('wrist-ammo-grenades');
    if (ammoGrenade) ammoGrenade.innerText = `HEDP: ${player.m41aGrenadeCharges ?? 4}/6`;
  }
}
