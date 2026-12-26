/* The enemy comes back for a base the hunters' side has taken.
 *
 * One announced assault at a time, by squads already on the battlefield or, failing that, one squad of the finite reserve:
 * they walk the real roads, fight, and the front changes hands through the ordinary capture. Every date comes from the
 * saved clock and nothing here reads where a hunter stands, so a remote war is the same with or without him.
 * Difficulty only moves the delays, the garrison left behind and the odds accepted, through config.ai. */
export const COUNTERATTACK = Object.freeze({ issuer: 'counterattack', hold: 6, rest: 12, squads: 3, near: 70, giveUp: 900, rewardReach: 90, rewardScore: 500 });
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ready = unit => unit?.hp > 0 && !unit.incapacitated && ['active', 'distant'].includes(unit.state);
const pace = simulation => simulation.config.ai?.interval ?? 20;
export const newCounterattack = () => ({ nextAt: 0, active: null });

/** Hostile squads of one front that may leave together, strongest first; its garrison stays. */
function bandFrom(simulation, frontId) {
  const squads = [], keep = simulation.config.ai?.minimumGarrisonGroups ?? 1, front = simulation.fronts.get(frontId); let garrison = 0;
  for (const group of simulation.groups.values()) {
    if (group.frontId !== frontId || group.factionId !== front.owner || group.path.length || group.reconstitution?.required || ['retreat', 'regroup'].includes(group.order?.type)) continue;
    const units = group.units.map(id => simulation.units.get(id)), count = units.filter(ready).length; if (!count) continue;
    garrison++;
    if (group.materialized || group.brood || group.apcCarrierId || group.supportsReconstitutionOf || units.some(unit => unit.hp > 0 && (unit.uniqueId || unit.sourceBossType)) || !ready(simulation.units.get(group.officerId)) ||
      simulation.factions.get(group.factionId).moraleModel !== 'hive' && group.morale < 35) continue;
    squads.push({ group, count });
  }
  return squads.sort((a, b) => b.count - a.count || a.group.id.localeCompare(b.group.id)).slice(0, Math.max(0, Math.min(COUNTERATTACK.squads, garrison - keep)));
}

function launch(simulation) {
  const own = simulation.config.playerFaction, held = 6 * pace(simulation), first = new Map(simulation.config.fronts.map(front => [front.id, front.owner ?? null]));
  const defenders = id => [...simulation.units.values()].filter(unit => ready(unit) && simulation.groups.get(unit.groupId).frontId === id && !simulation.groups.get(unit.groupId).path.length && !simulation.areHostile(own, unit.factionId)).length;
  // Only ground the hunters' side has conquered: the fronts whose loss ends the war were never the enemy's.
  const targets = [...simulation.fronts.values()].filter(front => simulation.relationship(front.owner, own) === 'allied' && simulation.relationship(first.get(front.id), own) !== 'allied' && !front.contested && simulation.time - (front.takenAt ?? 0) >= held)
    .map(front => ({ front, defence: defenders(front.id) })).sort((a, b) => a.defence - b.defence || a.front.id.localeCompare(b.front.id));
  for (const { front, defence } of targets) {
    const odds = simulation.config.ai?.assaultMinRatio ?? 0, roads = [...simulation.fronts.values()].filter(from => from.owner && simulation.areHostile(own, from.owner) && !from.contested)
      .map(from => ({ from, path: simulation._path(from.id, front.id) })).filter(({ path }) => path?.length).sort((a, b) => a.path.length - b.path.length || a.from.id.localeCompare(b.from.id));
    for (const { from } of roads) {
      const band = bandFrom(simulation, from.id); if (!band.length || band.reduce((sum, { count }) => sum + count, 0) < defence * odds) continue;
      const sent = band.filter(({ group }) => simulation.issueOrder(group.id, { type: 'attack', frontId: front.id, issuer: COUNTERATTACK.issuer }).accepted).map(({ group }) => group);
      if (sent.length) return begin(simulation, front, from.id, sent);
    }
    // Nobody can be spared: the finite reserve sends one squad through a source it still holds.
    for (const faction of simulation.factions.values()) {
      if (!simulation.areHostile(own, faction.id)) continue;
      const answer = simulation.requestReinforcements(faction.id, front.id); if (answer.accepted) return begin(simulation, front, answer.sourceId, [simulation.groups.get(answer.groupId)]);
    }
  }
}
function begin(simulation, front, fromId, groups) {
  simulation.counterattack.active = { frontId: front.id, fromId, factionId: groups[0].factionId, groupIds: groups.map(group => group.id), announcedAt: simulation.time, near: false };
  simulation._emit('counterattack_announced', { frontId: front.id, fromId, factionId: groups[0].factionId, newUnitsCreated: 0 }, 3);
}
function finish(simulation, outcome) {
  const { frontId, factionId } = simulation.counterattack.active; simulation.counterattack = { nextAt: simulation.time + COUNTERATTACK.rest * pace(simulation), active: null };
  simulation._emit(`counterattack_${outcome}`, { frontId, factionId }, outcome === 'called_off' ? 1 : 3);
}

export function counterattackStep(simulation) {
  const state = simulation.counterattack, { active } = state;
  if (!active) {
    const every = pace(simulation), due = Math.floor((simulation.time + 1e-8) / every) > Math.floor((simulation.time - simulation.step + 1e-8) / every);
    if (due && simulation.config.ai?.enabled !== false && simulation.time >= state.nextAt) launch(simulation); return;
  }
  const front = simulation.fronts.get(active.frontId); if (simulation.areHostile(simulation.config.playerFaction, front.owner)) { finish(simulation, 'lost'); return; }
  let coming = 0, broken = 0, closest = Infinity;
  for (const id of active.groupIds) {
    const group = simulation.groups.get(id);
    if (simulation.pendingArrivals.some(arrival => arrival.groupId === id && arrival.frontId === front.id)) { coming++; continue; }
    if (!group.units.some(unitId => ready(simulation.units.get(unitId))) || group.reconstitution?.required || ['retreat', 'regroup'].includes(group.order.type)) { broken++; continue; }
    if (group.order.type === 'attack' && group.order.frontId === front.id) { coming++; closest = Math.min(closest, gap(group.position, front.position)); }
  }
  if (!coming) { finish(simulation, broken ? 'repelled' : 'called_off'); return; }
  if (simulation.time - active.announcedAt > COUNTERATTACK.giveUp) { finish(simulation, 'called_off'); return; }
  if (!active.near && closest < front.radius + COUNTERATTACK.near) { active.near = true; simulation._emit('counterattack_near', { frontId: front.id, factionId: active.factionId }, 3); }
}

export const counterattackHolds = (simulation, groupId) => Boolean(simulation.counterattack.active?.groupIds.includes(groupId));

/** Older saves know nothing of it. @returns the state, or null when the saved one does not belong to this war. */
export function restoreCounterattack(saved, simulation, time) {
  if (saved === undefined) return { nextAt: time + pace(simulation), active: null };
  const good = value => Number.isFinite(value) && value >= 0, a = saved?.active;
  if (!saved || !good(saved.nextAt) || saved.nextAt > time + COUNTERATTACK.rest * pace(simulation) + 1) return null;
  if (a === null) return { nextAt: saved.nextAt, active: null };
  if (!a || !simulation.fronts.has(a.frontId) || !simulation.fronts.has(a.fromId) || !simulation.factions.has(a.factionId) || !good(a.announcedAt) || a.announcedAt > time || typeof a.near !== 'boolean' ||
    !Array.isArray(a.groupIds) || !a.groupIds.length || a.groupIds.length > COUNTERATTACK.squads || new Set(a.groupIds).size !== a.groupIds.length || a.groupIds.some(id => simulation.groups.get(id)?.factionId !== a.factionId)) return null;
  return { nextAt: saved.nextAt, active: { frontId: a.frontId, fromId: a.fromId, factionId: a.factionId, groupIds: [...a.groupIds], announcedAt: a.announcedAt, near: a.near } };
}
