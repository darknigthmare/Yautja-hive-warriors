/* What a squad does in the seconds after its officer falls.
 *
 * Read from the shared death ledger only, so nothing is added to the save and a
 * resumed battle keeps the same reaction. Morale itself stays the property of
 * BattleSimulation; this only tells living bodies how to behave near a hunter.
 * Humans lose their nerve, a clan falls back and re-forms, a hive has no fear:
 * it only loses its coordination for a moment. Machines do not react.
 */
export const SQUAD_BREAK_POLICY = Object.freeze({
  version: 'squad-break-v1',
  // Seconds: a human squad runs longer when its morale was already low.
  human: 5, humanLowMorale: 5, clan: 4, hive: 2.5, safeDistance: 34
});

/** @returns {'rout'|'fallback'|'confusion'|null} */
export function squadBreak(simulation, group) {
  const death = group?.officerId ? simulation?.deaths?.get(group.officerId) : null;
  if (!death) return null;
  const elapsed = simulation.time - death.time, policy = SQUAD_BREAK_POLICY;
  if (!(elapsed >= 0) || elapsed > policy.human + policy.humanLowMorale) return null;
  const officer = simulation.units.get(group.officerId), faction = simulation.factions.get(group.factionId);
  if (!officer || !faction || officer.species === 'synthetic') return null;
  if (faction.moraleModel === 'hive') return elapsed < policy.hive ? 'confusion' : null;
  if (faction.moraleModel === 'clan') return elapsed < policy.clan ? 'fallback' : null;
  return elapsed < policy.human + policy.humanLowMorale * (1 - Math.min(100, group.morale) / 100) ? 'rout' : null;
}

/** Individuals with a name, a boss role or an artificial mind never break. */
export function actorBreak(manager, actor) {
  if (!actor?.battleGroupId || actor.uniqueId || actor.isBoss || actor.sourceBossType || actor.species === 'synthetic') return null;
  const simulation = manager?.battleSimulation, unit = simulation?.units?.get(actor.battleUnitId);
  if (!unit || unit.uniqueId || unit.species === 'synthetic') return null;
  return squadBreak(simulation, simulation.groups?.get(actor.battleGroupId));
}

/** Point a broken body walks to, or null when it only holds its fire. */
export function breakDestination(kind, position, threats, seed = .5) {
  if (kind === 'confusion') return null;
  let nearest = null, gap = kind === 'rout' ? SQUAD_BREAK_POLICY.safeDistance : 12;
  for (const threat of threats) {
    if (!(threat?.hp > 0) || !threat.position) continue;
    const distance = Math.hypot(position.x - threat.position.x, position.z - threat.position.z);
    if (distance < gap) { gap = distance; nearest = threat; }
  }
  if (!nearest) return null;
  // A rout scatters: every soldier runs its own way.
  const angle = Math.atan2(position.x - nearest.position.x, position.z - nearest.position.z) + (kind === 'rout' ? (seed - .5) * 1.4 : 0);
  return [position.x + Math.sin(angle) * 6, position.z + Math.cos(angle) * 6];
}
