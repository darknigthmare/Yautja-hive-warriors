/* Seven-Rank Yautja Standing & Hunter Level Progression (HW-CAN-02, HW-DEC-34, HW-DEC-42).
 * Purely derived from persistent trophy/hunt counters and Ascension Blooded state so
 * existing localStorage saves remain 100% forward- and backward-compatible.
 * Note: project progression convention; Yautja_Base marks universal cross-work rank ladders as to_verify. */

export const YAUTJA_SEVEN_RANKS = Object.freeze([
  Object.freeze({ index: 0, id: 'youngling', label: 'YOUNGLING', frLabel: 'NOVICE', minXp: 0, minSkulls: 0, color: '#94a3b8' }),
  Object.freeze({ index: 1, id: 'unblooded', label: 'UNBLOODED', frLabel: 'INITIÉ', minXp: 150, minSkulls: 0, color: '#cbd5e1' }),
  Object.freeze({ index: 2, id: 'young_blood', label: 'YOUNG BLOOD', frLabel: 'JEUNE SANG', minXp: 600, minSkulls: 1, color: '#38bdf8' }),
  Object.freeze({ index: 3, id: 'blooded', label: 'BLOODED', frLabel: 'MARQUÉ', minXp: 1800, minSkulls: 3, color: '#22d3ee' }),
  Object.freeze({ index: 4, id: 'elite', label: 'ELITE', frLabel: 'ÉLITE', minXp: 4500, minSkulls: 8, color: '#f59e0b' }),
  Object.freeze({ index: 5, id: 'elder', label: 'ELDER', frLabel: 'ANCIEN', minXp: 10000, minSkulls: 18, color: '#fb923c' }),
  Object.freeze({ index: 6, id: 'ancient', label: 'ANCIENT', frLabel: 'VÉNÉRABLE', minXp: 22000, minSkulls: 35, color: '#fde047' })
]);

export function computeYautjaStanding({
  totalKos = 0,
  skullsCollected = 0,
  highestCombo = 0,
  ascensionBlooded = false
} = {}) {
  const kos = Math.max(0, Math.floor(Number(totalKos) || 0));
  const skulls = Math.max(0, Math.floor(Number(skullsCollected) || 0));
  const combo = Math.max(0, Math.floor(Number(highestCombo) || 0));
  const xp = kos * 10 + skulls * 250 + combo * 8;
  const hunterLevel = Math.min(50, 1 + Math.floor(Math.sqrt(xp / 40)));

  let current = YAUTJA_SEVEN_RANKS[0];
  for (const rank of YAUTJA_SEVEN_RANKS) {
    if (xp >= rank.minXp && skulls >= rank.minSkulls) {
      current = rank;
    }
  }
  if (ascensionBlooded && current.index < 3) {
    current = YAUTJA_SEVEN_RANKS[3];
  }

  const next = YAUTJA_SEVEN_RANKS[current.index + 1] ?? null;
  const nextXpProgressPct = next
    ? Math.max(0, Math.min(100, Math.floor(((xp - current.minXp) / Math.max(1, next.minXp - current.minXp)) * 100)))
    : 100;
  const nextSkullsRequired = next ? Math.max(0, next.minSkulls - skulls) : 0;
  // Rounding can also reach 100 before the XP threshold itself is met.
  const nextProgressPct = next ? Math.min(99, nextXpProgressPct) : 100;

  return Object.freeze({
    rankId: current.id,
    rankIndex: current.index,
    rankLabel: current.label,
    rankFrLabel: current.frLabel,
    color: current.color,
    hunterLevel,
    xp,
    nextRankLabel: next?.label ?? null,
    nextProgressPct,
    nextXpProgressPct,
    nextSkullsRequired,
    badgeText: `${current.label} · NV ${hunterLevel}`
  });
}
