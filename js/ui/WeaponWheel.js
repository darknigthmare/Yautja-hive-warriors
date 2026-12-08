/* 360° Radial Holo-Weapon Wheel Manager */
import { getDedicatedTacticalIcon } from './ModernAaaVisualAssets.js';
import { HUNTER_ARSENAL_PROFILES } from '../data/hunterArsenal.js';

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

export class WeaponWheel {
  constructor(onSelectWeapon, getPlayer = () => null) {
    this.onSelectWeapon = onSelectWeapon;
    this.getPlayer = getPlayer;
    this.isOpen = false;
    this.scenarioMode = 'standard';
    this.overlay = globalThis.document?.getElementById?.('weapon-wheel-overlay') ?? null;
    this.wheelContainer = globalThis.document?.getElementById?.('wheel-items-container') ?? null;

    this.baseWeapons = [
      { id: 'wristblades', label: 'Lames de Poignet / Wristblades' },
      { id: 'combistick', label: 'Lance Combistick / Spear' },
      { id: 'smart_disc', label: 'Smart-Disc / Disque Laser' },
      { id: 'shuriken', label: 'Shuriken / Étoile à 6 Lames' },
      { id: 'katana', label: 'Katana du Samurai / Dlex' },
      { id: 'alpha_sickle', label: 'Faucille Alpha / Bone Sickle' },
      { id: 'viking_axe', label: 'Hache Viking / Battle Axe' },
      { id: 'compound_bow', label: 'Arc Composé / Compound Bow' }
    ];

    this.weapons = [...this.baseWeapons];
    this.buildWheel();
  }

  buildWheel() {
    if (!this.wheelContainer) return;
    this.wheelContainer.innerHTML = '';
    const count = this.weapons.length;
    const radius = 126;

    this.weapons.forEach((w, idx) => {
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'wheel-item tactical-square-slot';
      item.dataset.weaponId = w.id;
      item.style.left = `calc(50% + ${x}px)`;
      item.style.top = `calc(50% + ${y}px)`;

      if (w.periodLocked) {
        item.disabled = true;
        item.classList.add('period-locked');
        item.setAttribute('aria-disabled', 'true');
        item.title = `${w.label} — [Verrouillé] Arme anachronique hors fidélité 1719 (AUD-123)`;
        item.innerHTML = `<div class="slot-icon-container wheel-item-icon">${getDedicatedTacticalIcon(w.id)}</div><span class="wheel-item-label">${w.label}</span><span class="period-locked-badge"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="11" height="11" fill="currentColor" aria-hidden="true"><path d="M4 6V4a4 4 0 1 1 8 0v2h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h2zm2-2v2h4V4a2 2 0 1 0-4 0z"/></svg>1719</span>`;
      } else {
        item.title = w.label;
        item.innerHTML = `<div class="slot-icon-container wheel-item-icon">${getDedicatedTacticalIcon(w.id)}</div><span class="wheel-item-label">${w.label}</span>`;
        item.addEventListener('click', () => {
          this.onSelectWeapon(w.id);
          this.close();
        });
      }

      this.wheelContainer.appendChild(item);
    });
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
        this.weapons.push({ id: 'crossbow', label: 'Lance-projectiles du Feral', periodLocked: false });
      }
      if (!this.weapons.some(w => w.id === 'feral_shield')) {
        this.weapons.push({ id: 'feral_shield', label: 'Bouclier rétractable du Feral', periodLocked: false });
      }
    }

    if (equipment?.hasTaabeBow) {
      this.weapons.push({
        id: 'taabe_bow',
        label: `Arc de Taabe · ${equipment.taabeArrowAmmo} flèches`,
        periodLocked: false
      });
    }
    if (equipment?.hasNaruAxe) {
      this.weapons.push({
        id: 'naru_axe',
        label: `Hache de Naru · ${equipment.naruAxeCharges} coups`,
        periodLocked: false
      });
    }

    if (options.strictFilter && is1719) {
      this.weapons = this.weapons.filter(w => !w.periodLocked);
    }

    this.buildWheel();
    this.isOpen = true;
    if (this.overlay) {
      this.overlay.classList.remove('hidden');
      this.overlay.setAttribute('aria-hidden', 'false');
      this.overlay.querySelector('button:not([disabled])')?.focus();
    }
  }

  close() {
    this.isOpen = false;
    this.inputOwner = null;
    if (this.overlay) {
      this.overlay.classList.add('hidden');
      this.overlay.setAttribute('aria-hidden', 'true');
    }
    if (globalThis.document?.activeElement instanceof globalThis.HTMLElement) {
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
