/* Custom Battle Arena Sandbox Editor */
import { LEVELS_DATA } from '../data/levelsData.js';
import { PLAYABLE_HUNTERS_DATA } from '../data/charactersData.js';
import { BOSS_REGISTRY } from '../data/BossRegistry.js';

export class SandboxEditor {
  constructor(onLaunchSandbox) {
    this.onLaunchSandbox = onLaunchSandbox;
    this.modal = globalThis.document?.getElementById?.('sandbox-modal') ?? null;

    this.config = {
      enemyCount: 60,
      enemySpeed: 1.0,
      acidDensity: 1.0,
      bossType: 'xenomorph_queen',
      levelId: null,
      characterId: null
    };

    this.populateSelectors();
    this.setupListeners();
  }

  populateSelectors() {
    if (typeof document === 'undefined') return;
    const levelSelect = document.getElementById('select-sandbox-level');
    if (levelSelect && levelSelect.options?.length === 0) {
      const autoOpt = document.createElement('option');
      autoOpt.value = '';
      autoOpt.textContent = 'Terrain actuellement sélectionné';
      levelSelect.appendChild(autoOpt);
      for (const lvl of LEVELS_DATA) {
        const opt = document.createElement('option');
        opt.value = lvl.id;
        opt.textContent = lvl.name;
        levelSelect.appendChild(opt);
      }
    }

    const hunterSelect = document.getElementById('select-sandbox-hunter');
    if (hunterSelect && hunterSelect.options?.length === 0) {
      const autoOpt = document.createElement('option');
      autoOpt.value = '';
      autoOpt.textContent = 'Chasseur actuellement sélectionné';
      hunterSelect.appendChild(autoOpt);
      for (const char of PLAYABLE_HUNTERS_DATA) {
        const opt = document.createElement('option');
        opt.value = char.id;
        opt.textContent = char.name;
        hunterSelect.appendChild(opt);
      }
    }

    const bossSelect = document.getElementById('select-sandbox-boss');
    if (bossSelect && bossSelect.options?.length === 0) {
      for (const boss of Object.values(BOSS_REGISTRY)) {
        if (boss.ascension) continue;
        const opt = document.createElement('option');
        opt.value = boss.id;
        opt.textContent = `${boss.label ?? boss.id} (${boss.hp} PV)`;
        if (boss.id === 'xenomorph_queen') opt.selected = true;
        bossSelect.appendChild(opt);
      }
      const noneOpt = document.createElement('option');
      noneOpt.value = 'none';
      noneOpt.textContent = 'Aucun boss — Horde seule';
      bossSelect.appendChild(noneOpt);
    }
  }

  setupListeners() {
    if (typeof document === 'undefined') return;
    const sliderCount = document.getElementById('slider-sandbox-count');
    const valCount = document.getElementById('val-sandbox-count');
    if (sliderCount && valCount) {
      sliderCount.addEventListener('input', (e) => {
        this.config.enemyCount = parseInt(e.target.value, 10) || 60;
        valCount.innerText = String(this.config.enemyCount);
      });
    }

    const sliderSpeed = document.getElementById('slider-sandbox-speed');
    const valSpeed = document.getElementById('val-sandbox-speed');
    if (sliderSpeed && valSpeed) {
      sliderSpeed.addEventListener('input', (e) => {
        const speed = Math.max(0.5, Math.min(2.0, Number(e.target.value) || 1.0));
        this.config.enemySpeed = speed;
        valSpeed.innerText = `${Math.round(speed * 100)}%`;
      });
    }

    const levelSelect = document.getElementById('select-sandbox-level');
    levelSelect?.addEventListener('change', (e) => {
      this.config.levelId = e.target.value || null;
    });

    const hunterSelect = document.getElementById('select-sandbox-hunter');
    hunterSelect?.addEventListener('change', (e) => {
      this.config.characterId = e.target.value || null;
    });

    const bossSelect = document.getElementById('select-sandbox-boss');
    bossSelect?.addEventListener('change', (e) => {
      this.config.bossType = e.target.value || 'xenomorph_queen';
    });

    const btnLaunch = document.getElementById('btn-launch-sandbox');
    if (btnLaunch) {
      btnLaunch.addEventListener('click', () => {
        this.onLaunchSandbox({ ...this.config });
      });
    }
  }
}
