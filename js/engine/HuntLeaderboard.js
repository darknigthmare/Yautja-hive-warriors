/* Local Hall of Records & Hunt Honor Grade (HW-DEC-36).
 * Persists plausibility-clamped hunt summaries locally without claiming remote sync
 * or modifying BattleSimulation strategic balances (Contract #3). */
import { readStored, writeStored } from '../ui/storage.js';

export const HUNT_RECORDS_STORAGE_KEY = 'yautja_hunt_records_v1';
export const MAX_HUNT_RECORDS = 15;

const DIFFICULTY_SCORE_MULT = Object.freeze({
  initiate: 0.85,
  standard: 1.0,
  veteran: 1.25,
  blooded: 1.25, // Legacy saved difficulty alias.
  apex: 1.5
});

const GRADE_TIERS = Object.freeze([
  Object.freeze({ grade: 'S', minScore: 9000, label: 'RANG S — ÉLITE DE CLAN', color: '#fbbf24' }),
  Object.freeze({ grade: 'A', minScore: 5500, label: 'RANG A — SANG-MARQUÉ', color: '#38bdf8' }),
  Object.freeze({ grade: 'B', minScore: 2600, label: 'RANG B — CHASSEUR CONFIRMÉ', color: '#34d399' }),
  Object.freeze({ grade: 'C', minScore: 0, label: 'RANG C — NOVICE', color: '#94a3b8' })
]);

function clampInt(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function sanitizeLabel(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.trim().slice(0, 80);
  return cleaned || fallback;
}

export function formatHuntDuration(durationSec) {
  const total = clampInt(durationSec, 0, 86400);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeHuntGrade({
  isVictory = false,
  kos = 0,
  skulls = 0,
  maxCombo = 0,
  durationSec = 180,
  difficultyId = 'standard'
} = {}) {
  const safeKos = clampInt(kos, 0, 99999);
  const safeSkulls = clampInt(skulls, 0, 9999);
  const safeCombo = clampInt(maxCombo, 0, 9999);
  const safeDuration = clampInt(durationSec, 1, 86400);
  const mult = Object.hasOwn(DIFFICULTY_SCORE_MULT, difficultyId) ? DIFFICULTY_SCORE_MULT[difficultyId] : 1.0;

  const speedBonus = isVictory ? Math.max(0, Math.round(2400 - safeDuration * 4)) : 0;
  const victoryBonus = isVictory ? 2500 : 0;
  const rawScore = safeKos * 45 + safeSkulls * 320 + safeCombo * 60 + speedBonus + victoryBonus;
  const score = Math.max(0, Math.round(rawScore * mult));

  const tier = GRADE_TIERS.find(t => score >= t.minScore) ?? GRADE_TIERS[GRADE_TIERS.length - 1];
  // Defeat caps displayed grade at B so S/A require actual completion.
  const effectiveTier = !isVictory && (tier.grade === 'S' || tier.grade === 'A')
    ? GRADE_TIERS.find(t => t.grade === 'B')
    : tier;

  return Object.freeze({
    grade: effectiveTier.grade,
    label: effectiveTier.label,
    color: effectiveTier.color,
    score
  });
}

function normalizeRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const isVictory = Boolean(raw.isVictory);
  const kos = clampInt(raw.kos, 0, 99999);
  const skulls = clampInt(raw.skulls, 0, 9999);
  const maxCombo = clampInt(raw.maxCombo, 0, 9999);
  const durationSec = clampInt(raw.durationSec, 1, 86400);
  const difficultyId = typeof raw.difficultyId === 'string' && Object.hasOwn(DIFFICULTY_SCORE_MULT, raw.difficultyId)
    ? (raw.difficultyId === 'blooded' ? 'veteran' : raw.difficultyId)
    : 'standard';
  const computed = computeHuntGrade({ isVictory, kos, skulls, maxCombo, durationSec, difficultyId });
  return Object.freeze({
    hunterId: sanitizeLabel(raw.hunterId, 'jungle_hunter'),
    hunterName: sanitizeLabel(raw.hunterName, 'Chasseur Yautja'),
    levelId: sanitizeLabel(raw.levelId, 'val_verde_jungle'),
    levelName: sanitizeLabel(raw.levelName, 'Terrain de Chasse'),
    difficultyId,
    isVictory,
    kos,
    skulls,
    maxCombo,
    durationSec,
    durationFormatted: formatHuntDuration(durationSec),
    score: computed.score,
    grade: computed.grade,
    gradeLabel: computed.label,
    gradeColor: computed.color,
    timestamp: clampInt(raw.timestamp ?? Date.now(), 0, Number.MAX_SAFE_INTEGER)
  });
}

export function readHuntRecords(storage = null) {
  let raw = '[]';
  if (storage?.getItem) {
    try { raw = storage.getItem(HUNT_RECORDS_STORAGE_KEY) ?? '[]'; } catch { raw = '[]'; }
  } else {
    raw = readStored(HUNT_RECORDS_STORAGE_KEY, '[]');
  }
  let list = [];
  try { list = JSON.parse(raw); } catch { list = []; }
  if (!Array.isArray(list)) return [];
  return list
    .map(normalizeRecord)
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.durationSec - b.durationSec)
    .slice(0, MAX_HUNT_RECORDS);
}

export function recordHuntResult(entry, storage = null) {
  const normalized = normalizeRecord({ ...entry, timestamp: entry?.timestamp ?? Date.now() });
  if (!normalized) return null;
  const existing = readHuntRecords(storage);
  const updated = [...existing, normalized]
    .sort((a, b) => b.score - a.score || a.durationSec - b.durationSec)
    .slice(0, MAX_HUNT_RECORDS);
  const serialized = JSON.stringify(updated);
  if (storage?.setItem) {
    try { storage.setItem(HUNT_RECORDS_STORAGE_KEY, serialized); } catch {}
  } else {
    writeStored(HUNT_RECORDS_STORAGE_KEY, serialized);
  }
  return normalized;
}

export function clearHuntRecords(storage = null) {
  if (storage?.setItem) {
    try { storage.setItem(HUNT_RECORDS_STORAGE_KEY, '[]'); } catch {}
  } else {
    writeStored(HUNT_RECORDS_STORAGE_KEY, '[]');
  }
}
