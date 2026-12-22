/* The hive as a hunter's arsenal sees it: detailed xenomorphs PLUS the hostile light fighters around.
 *
 * Gadgets, traps and supports walk `horde.aliens` and settle deaths through `horde.defeatAlien`.
 * This view adds the light tier to that roster and routes each death to the owner of the body;
 * everything else is the real horde. Area blows (`checkMeleeHits`) already reach the light tier
 * through the battle bridge and are left alone, so nobody is struck twice.
 */
export const STRIKE_GORE_PER_SECOND = 10;

export function createStrikeHorde(horde, skirmish) {
  let roster = null, revision = -1, length = -1, time = -1, second = -1, gore = 0;
  const bound = new Map();
  const aliens = () => {
    if (!roster || revision !== skirmish.revision || length !== horde.aliens.length || time !== skirmish.time) {
      revision = skirmish.revision; length = horde.aliens.length; time = skirmish.time;
      roster = [...horde.aliens, ...skirmish.hostiles()];
    }
    return roster;
  };
  // A blow that fells forty soldiers must not flood the ground with forty acid pools.
  const mayBleed = () => {
    if (Math.floor(skirmish.time) !== second) { second = Math.floor(skirmish.time); gore = 0; }
    return ++gore <= STRIKE_GORE_PER_SECOND;
  };
  const own = {
    defeatAlien: (actor, details) => actor?.isLightFighter ? skirmish.defeatCombatant(actor, details) : horde.defeatAlien(actor, details),
    applyDamage: (actor, amount, details) => actor?.isLightFighter ? skirmish.applyDamage(actor, amount, details) : horde.applyDamage(actor, amount, details),
    spawnAcidPool: (...args) => mayBleed() ? horde.spawnAcidPool(...args) : undefined
  };
  return new Proxy(horde, {
    get(target, property) {
      if (property === 'aliens') return aliens();
      if (Object.hasOwn(own, property)) return own[property];
      const value = Reflect.get(target, property, target);
      if (typeof value !== 'function') return value;
      if (bound.get(property)?.source !== value) bound.set(property, { source: value, call: value.bind(target) });
      return bound.get(property).call;
    },
    set: (target, property, value) => Reflect.set(target, property, value, target)
  });
}
