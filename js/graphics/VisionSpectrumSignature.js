/* Canonical Bio-Mask Vision Spectrum Signature Controller.
 * Differentiates combatant species by real franchise spectrum rules without cloning
 * materials or leaking GPU resources:
 * - thermal  (Predator 1987 / AVP)      : warm-blooded humans, fauna & Yautja glow hot red-orange;
 *                                         ambient Xenomorphs & Synthetics stay cool dim indigo-blue.
 * - em       (AVP 2004 / AVP 2010)      : Xenomorphs & Hive bosses glow vivid electric emerald-lime;
 *                                         humans & synthetics dim to dark slate.
 * - tech     (Predator 2 / AVP 2010)    : Synthetics, APC, dropships & sentry tech glow sharp ice-cyan;
 *                                         organics dim.
 * - sonar    (Acoustic Resonance)       : active hostiles emit clean cyan-blue echo silhouettes.
 * - unmasked (Predator 1987 unmasked)   : raw crimson-red Yautja retinal heat tint on living prey.
 * - normal                              : restores 100% of every material's original emissive state. */
import * as THREE from 'three';

const SPECTRUM_TABLE = Object.freeze({
  thermal: Object.freeze({
    human:     { color: 0xff4500, intensity: 1.35 },
    fauna:     { color: 0xff5a14, intensity: 1.25 },
    yautja:    { color: 0xff6b00, intensity: 1.15 },
    xenomorph: { color: 0x102a63, intensity: 0.35 },
    synthetic: { color: 0x16325c, intensity: 0.28 },
    tech:      { color: 0x1e3a5f, intensity: 0.3 }
  }),
  em: Object.freeze({
    xenomorph: { color: 0x22ff66, intensity: 1.45 },
    human:     { color: 0x13203d, intensity: 0.25 },
    fauna:     { color: 0x182b47, intensity: 0.25 },
    yautja:    { color: 0x1d4e66, intensity: 0.35 },
    synthetic: { color: 0x0f2544, intensity: 0.25 },
    tech:      { color: 0x12304e, intensity: 0.3 }
  }),
  tech: Object.freeze({
    synthetic: { color: 0x7ce8ff, intensity: 1.55 },
    tech:      { color: 0x38bdf8, intensity: 1.35 },
    yautja:    { color: 0x4ade80, intensity: 0.65 },
    human:     { color: 0x1a2636, intensity: 0.2 },
    fauna:     { color: 0x151e2b, intensity: 0.15 },
    xenomorph: { color: 0x162426, intensity: 0.2 }
  }),
  sonar: Object.freeze({
    xenomorph: { color: 0x38bdf8, intensity: 1.15 },
    human:     { color: 0x60a5fa, intensity: 1.0 },
    fauna:     { color: 0x38bdf8, intensity: 1.05 },
    yautja:    { color: 0x7dd3fc, intensity: 1.0 },
    synthetic: { color: 0x93c5fd, intensity: 1.05 },
    tech:      { color: 0x38bdf8, intensity: 0.9 }
  }),
  unmasked: Object.freeze({
    human:     { color: 0xdc2626, intensity: 0.95 },
    fauna:     { color: 0xdc2626, intensity: 0.85 },
    yautja:    { color: 0xea580c, intensity: 0.8 },
    xenomorph: { color: 0x7f1d1d, intensity: 0.5 },
    synthetic: { color: 0x450a0a, intensity: 0.3 },
    tech:      { color: 0x450a0a, intensity: 0.25 }
  })
});

export function visionModeKeyFor(mode, unmasked = false) {
  if (unmasked) return 'unmasked';
  if (mode === 1) return 'thermal';
  if (mode === 2) return 'em';
  if (mode === 3) return 'tech';
  if (mode === 4) return 'sonar';
  if (mode === 5) return 'unmasked';
  return 'normal';
}

export function classifyActorSpecies(actor, fallback = 'xenomorph') {
  if (!actor) return fallback;
  if (actor.isFauna) return 'fauna';
  const raw = String(actor.definition?.species ?? actor.species ?? '').toLowerCase();
  if (raw === 'human' || raw === 'civilian') return 'human';
  if (raw === 'yautja') return 'yautja';
  if (raw === 'synthetic') return 'synthetic';
  if (raw === 'fauna' || raw === 'organism') return 'fauna';
  if (raw === 'xenomorph' || raw === 'neomorph' || raw === 'hybrid' || raw === 'engineer') return 'xenomorph';
  if (actor.type === 'working_joe' || actor.type === 'weyland_combat') return 'synthetic';
  return fallback;
}

export class VisionSpectrumSignature {
  constructor() {
    this.originals = new WeakMap();
    this.touched = new Set();
    this.activeMode = 'normal';
  }

  _applyToObject(root, tint) {
    if (!root?.traverse || !tint) return;
    root.traverse(node => {
      if (!node.isMesh || !node.material) return;
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of mats) {
        if (!mat?.emissive || typeof mat.emissive.setHex !== 'function') continue;
        if (!this.originals.has(mat)) {
          this.originals.set(mat, {
            emissive: mat.emissive.clone(),
            emissiveIntensity: Number.isFinite(mat.emissiveIntensity) ? mat.emissiveIntensity : 1
          });
        }
        this.touched.add(mat);
        mat.emissive.setHex(tint.color);
        mat.emissiveIntensity = tint.intensity;
      }
    });
  }

  restore() {
    for (const mat of this.touched) {
      const saved = this.originals.get(mat);
      if (saved && mat?.emissive) {
        mat.emissive.copy(saved.emissive);
        mat.emissiveIntensity = saved.emissiveIntensity;
      }
    }
    this.touched.clear();
    this.activeMode = 'normal';
  }

  /**
   * Applies canonical per-species emissive spectrum signatures across live world actors.
   * Calling with mode='normal' restores every material to its exact original state.
   */
  apply(modeKey, sources = {}) {
    if (!modeKey || modeKey === 'normal' || !SPECTRUM_TABLE[modeKey]) {
      if (this.touched.size > 0 || this.activeMode !== 'normal') this.restore();
      return;
    }
    // Restore any previously highlighted meshes whose actors may have changed or been removed
    if (this.activeMode !== modeKey && this.touched.size > 0) this.restore();
    this.activeMode = modeKey;
    const palette = SPECTRUM_TABLE[modeKey];

    for (const alien of sources.aliens ?? []) {
      if (alien?.mesh) this._applyToObject(alien.mesh, palette[classifyActorSpecies(alien, 'xenomorph')]);
    }
    if (sources.boss?.mesh) {
      this._applyToObject(sources.boss.mesh, palette[classifyActorSpecies(sources.boss, 'xenomorph')]);
    }
    for (const marine of sources.marines ?? []) {
      if (marine?.mesh) this._applyToObject(marine.mesh, palette.human);
    }
    for (const syn of sources.synthetics ?? []) {
      if (syn?.mesh) this._applyToObject(syn.mesh, palette.synthetic);
    }
    for (const ally of sources.allies ?? []) {
      if (ally?.mesh) this._applyToObject(ally.mesh, palette.yautja);
    }
    if (sources.badBlood?.mesh) {
      this._applyToObject(sources.badBlood.mesh, palette.yautja);
    }
    for (const techMesh of sources.techObjects ?? []) {
      if (techMesh) this._applyToObject(techMesh, palette.tech);
    }
  }
}
