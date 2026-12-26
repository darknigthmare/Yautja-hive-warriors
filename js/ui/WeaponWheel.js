/* 360° Radial Holo-Weapon Wheel Manager */
import { getDedicatedTacticalIcon } from './ModernAaaVisualAssets.js';
import { HUNTER_ARSENAL_PROFILES, HUNTER_WEAPON_PROFILES, baseWeaponId, hunterEquipmentLabel } from '../data/hunterArsenal.js';

export const PREY_1719_ALLOWED_ARSENAL = Object.freeze(new Set([
  ...(HUNTER_ARSENAL_PROFILES.feral_predator?.weapons ?? ['wristblades', 'combistick', 'crossbow', 'feral_shield']),
  'shield',
  'bolt_gun',
  'taabe_bow',
  'naru_axe'
]));

export function isWeaponAllowedIn1719(weaponId) {
  return typeof weaponId === 'string' && PREY_1719_ALLOWED_ARSENAL.has(weaponId);
}

/**
 * Computes a collision-free circular layout for N radial weapon cards.
 * Slot 0 is anchored at 12 o'clock (-PI/2) and proceeds clockwise.
 * Guarantees zero AABB overlap between any pair of cards and fits cleanly
 * inside the provided viewport via responsive uniform scaling.
 */
export function computeRadialWheelLayout(count, options = {}) {
  const safeCount = Math.max(1, Math.floor(Number(count) || 1));
  const viewportWidth = Number.isFinite(options.viewportWidth) && options.viewportWidth > 0 ? options.viewportWidth : 1280;
  const viewportHeight = Number.isFinite(options.viewportHeight) && options.viewportHeight > 0 ? options.viewportHeight : 720;

  const cardWidth = safeCount <= 8 ? 116 : safeCount <= 10 ? 106 : 96;
  const cardHeight = safeCount <= 8 ? 72 : safeCount <= 10 ? 66 : 60;
  const gap = safeCount <= 8 ? 14 : 10;

  // Start from an ergonomic radius and expand deterministically until no two
  // slot bounding boxes overlap (with breathing margin).
  let radius = safeCount <= 8 ? 186 : safeCount <= 10 ? 206 : 224;
  const computePositions = (r) => {
    const slots = [];
    for (let idx = 0; idx < safeCount; idx++) {
      const angle = (idx / safeCount) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      slots.push({
        index: idx,
        angle,
        x,
        y,
        bounds: {
          left: x - cardWidth / 2,
          right: x + cardWidth / 2,
          top: y - cardHeight / 2,
          bottom: y + cardHeight / 2
        }
      });
    }
    return slots;
  };

  const hasOverlap = (slots) => {
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        const a = slots[i].bounds;
        const b = slots[j].bounds;
        const sepX = Math.max(b.left - a.right, a.left - b.right);
        const sepY = Math.max(b.top - a.bottom, a.top - b.bottom);
        if (sepX < gap && sepY < gap) return true;
      }
    }
    return false;
  };

  let slots = computePositions(radius);
  while (safeCount > 1 && hasOverlap(slots) && radius < 380) {
    radius += 4;
    slots = computePositions(radius);
  }

  const containerSize = Math.ceil(radius * 2 + Math.max(cardWidth, cardHeight) + 28);
  const centerReticleSize = Math.max(118, Math.min(168, Math.floor((radius - Math.max(cardWidth, cardHeight) * 0.55) * 1.45)));
  const maxAllowed = Math.max(260, Math.min(viewportWidth - 36, viewportHeight - 96));
  const scale = Math.min(1, maxAllowed / containerSize);

  return Object.freeze({
    count: safeCount,
    radius,
    cardWidth,
    cardHeight,
    containerSize,
    centerReticleSize,
    scale,
    slots: Object.freeze(slots.map(s => Object.freeze({
      ...s,
      bounds: Object.freeze({ ...s.bounds })
    })))
  });
}

export class WeaponWheel {
  constructor(onSelectWeapon, getPlayer = () => null) {
    this.onSelectWeapon = onSelectWeapon;
    this.getPlayer = getPlayer;
    this.isOpen = false;
    this.scenarioMode = 'standard';
    this.focusedIndex = 0;
    this.layout = null;
    this.overlay = globalThis.document?.getElementById?.('weapon-wheel-overlay') ?? null;
    this.wheelContainer = globalThis.document?.getElementById?.('wheel-items-container') ?? null;

    this.baseWeapons = [
      { id: 'wristblades', shortLabel: 'Lames Poignet', label: 'Lames de Poignet / Wristblades' },
      { id: 'combistick', shortLabel: 'Combi-Stick', label: 'Lance Combistick / Spear' },
      { id: 'smart_disc', shortLabel: 'Smart-Disc', label: 'Smart-Disc / Disque Laser' },
      { id: 'shuriken', shortLabel: 'Shuriken', label: 'Shuriken / Étoile à 6 Lames' },
      { id: 'katana', shortLabel: 'Katana Dlex', label: 'Katana du Samurai / Dlex' },
      { id: 'alpha_sickle', shortLabel: 'Faucille Alpha', label: 'Faucille Alpha / Bone Sickle' },
      { id: 'viking_axe', shortLabel: 'Hache Viking', label: 'Hache Viking / Battle Axe' },
      { id: 'compound_bow', shortLabel: 'Arc Composé', label: 'Arc Composé / Compound Bow' }
    ];

    this.weapons = [...this.baseWeapons];
    this._bindOverlayEvents();
    this.buildWheel();
  }

  _bindOverlayEvents() {
    if (!this.overlay || typeof this.overlay.addEventListener !== 'function') return;
    if (this.overlay.dataset?.wheelBound === 'true') return;
    if (this.overlay.dataset) this.overlay.dataset.wheelBound = 'true';

    this.overlay.addEventListener('click', (event) => {
      if (event.target === this.overlay) this.close();
    });

    if (this.wheelContainer && typeof this.wheelContainer.addEventListener === 'function') {
      this.wheelContainer.addEventListener('mousemove', (event) => {
        if (!this.isOpen || !this.weapons.length || typeof this.wheelContainer.getBoundingClientRect !== 'function') return;
        const rect = this.wheelContainer.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = event.clientX - cx;
        const dy = event.clientY - cy;
        if (Math.hypot(dx, dy) < Math.min(rect.width, rect.height) * 0.14) return;
        const angle = (Math.atan2(dy, dx) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
        const index = Math.round((angle / (Math.PI * 2)) * this.weapons.length) % this.weapons.length;
        this.focusIndex(index, { focusButton: false });
      });
    }
  }

  _getViewportSize() {
    const win = globalThis.window;
    return {
      viewportWidth: Number.isFinite(win?.innerWidth) && win.innerWidth > 0 ? win.innerWidth : 1280,
      viewportHeight: Number.isFinite(win?.innerHeight) && win.innerHeight > 0 ? win.innerHeight : 720
    };
  }

  _updateCenterReadout(index) {
    if (!this.wheelContainer || typeof this.wheelContainer.querySelector !== 'function') return;
    const weapon = this.weapons[index];
    const nameEl = this.wheelContainer.querySelector('.wheel-reticle-name');
    const metaEl = this.wheelContainer.querySelector('.wheel-reticle-meta');
    const iconEl = this.wheelContainer.querySelector('.wheel-reticle-icon');
    const needleEl = this.wheelContainer.querySelector('.wheel-reticle-needle');
    if (!weapon) return;

    const player = this.inputOwner ?? this.getPlayer();
    const isEquipped = player?.activeWeapon === weapon.id;
    if (iconEl) iconEl.innerHTML = getDedicatedTacticalIcon(baseWeaponId(weapon.id));
    if (nameEl) nameEl.textContent = weapon.shortLabel || weapon.label;
    if (metaEl) {
      if (weapon.periodLocked) metaEl.textContent = 'VERROUILLÉ · FIDÉLITÉ 1719';
      else if (isEquipped) metaEl.textContent = `ÉQUIPÉE · [${index < 9 ? index + 1 : 'CLIC'}]`;
      else metaEl.textContent = `${weapon.label} · [${index < 9 ? index + 1 : 'CLIC'}]`;
    }
    if (needleEl && this.layout?.slots?.[index]) {
      const deg = (this.layout.slots[index].angle * 180) / Math.PI + 90;
      needleEl.style.transform = `translate(-50%, -100%) rotate(${deg.toFixed(1)}deg)`;
    }
  }

  focusIndex(index, { focusButton = true } = {}) {
    if (!this.weapons.length) return -1;
    const normalized = ((index % this.weapons.length) + this.weapons.length) % this.weapons.length;
    this.focusedIndex = normalized;

    if (this.wheelContainer && typeof this.wheelContainer.querySelectorAll === 'function') {
      const buttons = [...this.wheelContainer.querySelectorAll('button.wheel-item')];
      buttons.forEach((btn, idx) => {
        btn.classList?.toggle?.('is-focused', idx === normalized);
      });
      if (focusButton && buttons[normalized] && !buttons[normalized].disabled) {
        buttons[normalized].focus?.();
      }
    }
    this._updateCenterReadout(normalized);
    return normalized;
  }

  selectIndex(index) {
    const weapon = this.weapons[index];
    if (!weapon || weapon.periodLocked) return false;
    this.onSelectWeapon(weapon.id);
    this.close();
    return true;
  }

  handleKeyDown(event) {
    if (!this.isOpen || !event) return false;
    const code = event.code;
    if (code === 'Escape' || code === 'Tab' || code === 'KeyR') {
      event.preventDefault?.();
      this.close();
      return true;
    }
    if (code === 'ArrowRight' || code === 'ArrowDown' || code === 'KeyD' || code === 'KeyS') {
      event.preventDefault?.();
      this.focusIndex(this.focusedIndex + 1);
      return true;
    }
    if (code === 'ArrowLeft' || code === 'ArrowUp' || code === 'KeyA' || code === 'KeyW') {
      event.preventDefault?.();
      this.focusIndex(this.focusedIndex - 1);
      return true;
    }
    if (code === 'Enter' || code === 'Space') {
      event.preventDefault?.();
      return this.selectIndex(this.focusedIndex);
    }
    if (/^Digit[1-9]$/.test(code)) {
      const slot = Number(code.slice(5)) - 1;
      if (slot >= 0 && slot < this.weapons.length) {
        event.preventDefault?.();
        return this.selectIndex(slot);
      }
    }
    return false;
  }

  buildWheel() {
    this.layout = computeRadialWheelLayout(this.weapons.length, this._getViewportSize());
    if (!this.wheelContainer) return this.layout;

    const player = this.inputOwner ?? this.getPlayer();
    const activeId = player?.activeWeapon ?? null;
    const { containerSize, cardWidth, cardHeight, centerReticleSize, scale, slots } = this.layout;

    this.wheelContainer.innerHTML = '';
    if (this.wheelContainer.style) {
      this.wheelContainer.style.setProperty?.('--wheel-size', `${containerSize}px`);
      this.wheelContainer.style.setProperty?.('--wheel-card-w', `${cardWidth}px`);
      this.wheelContainer.style.setProperty?.('--wheel-card-h', `${cardHeight}px`);
      this.wheelContainer.style.setProperty?.('--wheel-reticle-size', `${centerReticleSize}px`);
      this.wheelContainer.style.setProperty?.('--wheel-scale', String(Number(scale.toFixed(3))));
      this.wheelContainer.style.width = `${containerSize}px`;
      this.wheelContainer.style.height = `${containerSize}px`;
    }

    const reticle = document.createElement('div');
    reticle.className = 'wheel-hud-reticle';
    reticle.setAttribute?.('aria-live', 'polite');
    reticle.innerHTML =
      '<div class="wheel-reticle-needle" aria-hidden="true"></div>' +
      '<div class="wheel-reticle-icon"></div>' +
      '<div class="wheel-reticle-name">ARSENAL YAUTJA</div>' +
      '<div class="wheel-reticle-meta">SÉLECTIONNER [1-9 / CLIC]</div>';
    this.wheelContainer.appendChild(reticle);

    this.weapons.forEach((w, idx) => {
      const slot = slots[idx];
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'wheel-item tactical-square-slot';
      if (activeId && w.id === activeId) item.classList.add('is-active-weapon');
      item.dataset.weaponId = w.id;
      item.dataset.slotIndex = String(idx);
      item.style.left = `calc(50% + ${slot.x.toFixed(1)}px)`;
      item.style.top = `calc(50% + ${slot.y.toFixed(1)}px)`;
      item.style.width = `${cardWidth}px`;
      item.style.height = `${cardHeight}px`;

      const keyTag = idx < 9 ? `<span class="wheel-item-hotkey">${idx + 1}</span>` : '';
      const displayLabel = w.shortLabel || w.label;

      if (w.periodLocked) {
        item.disabled = true;
        item.classList.add('period-locked');
        item.setAttribute('aria-disabled', 'true');
        item.title = `${w.label} — [Verrouillé] Arme anachronique hors fidélité 1719 (AUD-123)`;
        item.innerHTML = `${keyTag}<div class="slot-icon-container wheel-item-icon">${getDedicatedTacticalIcon(baseWeaponId(w.id))}</div><span class="wheel-item-label">${displayLabel}</span><span class="period-locked-badge"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="10" height="10" fill="currentColor" aria-hidden="true"><path d="M4 6V4a4 4 0 1 1 8 0v2h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h2zm2-2v2h4V4a2 2 0 1 0-4 0z"/></svg>1719</span>`;
      } else {
        item.title = w.label;
        item.innerHTML = `${keyTag}<div class="slot-icon-container wheel-item-icon">${getDedicatedTacticalIcon(baseWeaponId(w.id))}</div><span class="wheel-item-label">${displayLabel}</span>`;
        item.addEventListener('mouseenter', () => this.focusIndex(idx, { focusButton: false }));
        item.addEventListener('focus', () => this.focusIndex(idx, { focusButton: false }));
        item.addEventListener('click', () => this.selectIndex(idx));
      }

      this.wheelContainer.appendChild(item);
    });

    const initialIdx = Math.max(0, this.weapons.findIndex(w => !w.periodLocked && w.id === activeId));
    const fallbackIdx = initialIdx >= 0 && !this.weapons[initialIdx]?.periodLocked
      ? initialIdx
      : Math.max(0, this.weapons.findIndex(w => !w.periodLocked));
    this.focusedIndex = fallbackIdx;
    this._updateCenterReadout(fallbackIdx);
    return this.layout;
  }

  open(options = {}) {
    const player = this.inputOwner ?? this.getPlayer();
    const equipment = player?.serializePreyEquipment?.();
    const levelId = player?.preyEquipmentSourceLevel ?? globalThis.window?.game?.ui?.selectedLevel?.id ?? null;
    const inferred1719 = player?.fidelityMode === 'faithful' && (levelId === 'prey_comanche_territory' || levelId === 'comanche_camp_1719');
    const mode = options.mode ?? (inferred1719 ? '1719-reference' : (options.resetMode ? 'standard' : this.scenarioMode)) ?? 'standard';

    const is1719 = mode === '1719-reference';
    this.scenarioMode = mode;

    this.weapons = this.baseWeapons.map(w => ({
      ...w,
      periodLocked: is1719 ? !isWeaponAllowedIn1719(w.id) : false
    }));

    if (is1719) {
      if (!this.weapons.some(w => w.id === 'crossbow')) {
        this.weapons.push({ id: 'crossbow', shortLabel: 'Fléchettes', label: 'Lance-projectiles du Feral', periodLocked: false });
      }
      if (!this.weapons.some(w => w.id === 'feral_shield')) {
        this.weapons.push({ id: 'feral_shield', shortLabel: 'Bouclier Feral', label: 'Bouclier rétractable du Feral', periodLocked: false });
      }
    }

    if (equipment?.hasTaabeBow) {
      this.weapons.push({
        id: 'taabe_bow',
        shortLabel: `Arc Taabe (${equipment.taabeArrowAmmo})`,
        label: `Arc de Taabe · ${equipment.taabeArrowAmmo} flèches`,
        periodLocked: false
      });
    }
    if (equipment?.hasNaruAxe) {
      this.weapons.push({
        id: 'naru_axe',
        shortLabel: `Hache Naru (${equipment.naruAxeCharges})`,
        label: `Hache de Naru · ${equipment.naruAxeCharges} coups`,
        periodLocked: false
      });
    }

    if (!is1719 && player) {
      const equippedExtras = [player.loadout?.primary, player.loadout?.secondary, player.activeWeapon]
        .filter(id => typeof id === 'string' && Object.hasOwn(HUNTER_WEAPON_PROFILES, id) && !this.weapons.some(w => w.id === id));
      for (const id of [...new Set(equippedExtras)]) {
        const fullLabel = hunterEquipmentLabel(id);
        this.weapons.push({
          id,
          shortLabel: fullLabel.split('(')[0].trim().slice(0, 18),
          label: fullLabel,
          periodLocked: false
        });
      }
    }

    if (options.strictFilter && is1719) {
      this.weapons = this.weapons.filter(w => !w.periodLocked);
    }

    this.buildWheel();
    this.isOpen = true;
    if (this.overlay) {
      this.overlay.classList.remove('hidden');
      this.overlay.setAttribute('aria-hidden', 'false');
      this.focusIndex(this.focusedIndex, { focusButton: true });
    }
  }

  close() {
    this.isOpen = false;
    this.inputOwner = null;
    if (this.overlay) {
      this.overlay.classList.add('hidden');
      this.overlay.setAttribute('aria-hidden', 'true');
    }
    if (typeof globalThis.HTMLElement === 'function' && globalThis.document?.activeElement instanceof globalThis.HTMLElement) {
      globalThis.document.activeElement.blur();
    }
  }

  toggle(options = {}) {
    if (this.isOpen) this.close();
    else this.open(options);
  }

  getComplianceReport() {
    const is1719 = this.scenarioMode === '1719-reference';
    const admitted = this.weapons.filter(w => !w.periodLocked).map(w => w.id);
    const locked = this.weapons.filter(w => w.periodLocked).map(w => w.id);
    return Object.freeze({
      mode: this.scenarioMode,
      is1719Reference: is1719,
      totalCount: this.weapons.length,
      admittedWeapons: Object.freeze(admitted),
      lockedWeapons: Object.freeze(locked),
      compliantWithAud123: is1719
        ? locked.every(id => !PREY_1719_ALLOWED_ARSENAL.has(id)) && admitted.every(id => PREY_1719_ALLOWED_ARSENAL.has(id))
        : true
    });
  }
}
