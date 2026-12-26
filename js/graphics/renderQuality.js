// Rendering budgets never change model topology or gameplay simulation.
export const RENDER_QUALITY_PRESETS = Object.freeze({
  // Sky: cloudSteps 0 = 2D cloud layer; > 0 = raymarched deck (lightSteps toward the sun per step).
  // envRefreshSeconds: how often image-based lighting is rebuilt from the live sky (0 = fixed room probe).
  // softShadows: penumbra grows with distance. shaftSteps: volumetric sun beams. mirror: one planar reflection (solo).
  // shadowExtent: half-size of the sun shadow frustum around the focus point, in world units.
  low: Object.freeze({ label: 'Performance', maxPixelRatio: 1.25, shadowSize: 1024, postprocessing: false, ambientOcclusion: false, bloomStrength: 0, anisotropy: 2, cloudSteps: 0, lightSteps: 1, envRefreshSeconds: 0, shadowExtent: 30 }),
  balanced: Object.freeze({ label: 'Équilibré', maxPixelRatio: 1.5, shadowSize: 1536, postprocessing: true, ambientOcclusion: false, bloomStrength: 0.22, anisotropy: 4, cloudSteps: 0, lightSteps: 1, envRefreshSeconds: 20, shadowExtent: 30 }),
  high: Object.freeze({ label: 'Élevé', maxPixelRatio: 1.75, shadowSize: 2048, postprocessing: true, ambientOcclusion: true, bloomStrength: 0.27, anisotropy: 8, cloudSteps: 18, lightSteps: 2, envRefreshSeconds: 8, shadowExtent: 36, softShadows: true, shaftSteps: 14 }),
  // Ultra (22 Dec 2026): next-gen sky and lighting for strong GPUs; not measured in the software-rendered test container.
  ultra: Object.freeze({ label: 'Ultra', maxPixelRatio: 2, shadowSize: 4096, postprocessing: true, ambientOcclusion: true, bloomStrength: 0.29, anisotropy: 16, cloudSteps: 40, lightSteps: 4, envRefreshSeconds: 3, shadowExtent: 48, softShadows: true, shaftSteps: 24, mirror: true })
});

export function normalizeRenderQuality(value) {
  return Object.hasOwn(RENDER_QUALITY_PRESETS, value) ? value : 'balanced';
}

export function isSoftwareGraphicsRenderer(rendererName = '') {
  return /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(rendererName);
}

export function getRenderQualityProfile(requested, {
  softwareRenderer = false, compact = false, webgl2 = true,
  maxTextureSize = 4096, floatTargets = true, allowSoftwareEffects = false
} = {}) {
  const quality = normalizeRenderQuality(requested);
  const limited = (softwareRenderer && !allowSoftwareEffects) || !webgl2 || !floatTargets || maxTextureSize < 2048;
  const effectiveQuality = limited ? 'low' : quality;
  const preset = RENDER_QUALITY_PRESETS[effectiveQuality];
  return {
    ...preset, quality, effectiveQuality, limited,
    maxPixelRatio: compact ? Math.min(1.25, preset.maxPixelRatio) : preset.maxPixelRatio,
    // Software rasterizers pay a large cost for shadow fill as geometry grows.
    // Keep the detailed models/textures, and reduce only the automatic effects.
    shadowSize: Math.max(1, Math.min(preset.shadowSize, maxTextureSize,
      softwareRenderer && !allowSoftwareEffects ? 512 : Infinity))
  };
}
