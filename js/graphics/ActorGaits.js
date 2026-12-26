/* Gives every detailed body its walk, whatever team built it: called once a frame, after contacts have settled who stands where. */
import { ActorGait } from './Gait.js';

/** The people a body belongs to and its size against that profile, or null when it does not walk. */
export function gaitOf(actor, family) {
  const root = actor.isBoss ? actor.visualModel ?? actor.ravagerVisual ?? actor.mesh : actor.ravagerVisual ?? actor.mesh;
  let model = null; root?.traverse(node => { model ??= node._creatureRig ? node : null; });
  const grown = node => { let size = 1; for (; node && node !== actor.mesh.parent; node = node.parent) size *= node.scale.x; return size; };
  const sculpted = model?.userData.battleGait ?? null;
  if (sculpted) return sculpted.kind ? { kind: sculpted.kind, root: model, scale: grown(model) * sculpted.size } : null;
  if (model) {
    const leg = model._creatureRig['leg-left'], kind = model.userData.visualProfile?.kind;
    if (!leg) return kind === 'facehugger' ? { kind: 'facehugger', root: model, scale: grown(model) } : null;
    if (leg.position.z > -.3) return { kind: 'xenomorph', root: model, scale: grown(model) * leg.position.y / 1.84 };
    return leg.position.x < -.5 ? { kind: 'crusher', root: model, scale: grown(model) / 1.38 } : { kind: 'runner', root: model, scale: grown(model) / 1.2 };
  }
  if (actor.isBoss) return actor.mesh._bossHunterOwner?.leftLeg ? { kind: 'hunter', root, scale: grown(root) } : null;
  if (family === 'human' || family === 'synthetic') { if (actor.isDrone || actor.isSentry || actor.type === 'sentry' || actor.type === 'drone') return null; return { kind: actor.type === 'working_joe' ? 'working_joe' : family, root, scale: actor.mesh.scale.x, rifle: actor.type !== 'working_joe' }; }
  if (family === 'yautja') return { kind: 'yautja', root, scale: actor.mesh.scale.x / 1.2 };
  return family === 'hound' ? { kind: 'hound', root, scale: actor.mesh.scale.x } : null;
}

export class ActorGaits {
  constructor() { this.gaits = new Map(); }
  update(delta, groups, director) {
    if (!(delta > 0)) return;
    const seen = new Set();
    for (const [family, actors] of groups) for (const actor of actors) {
      if (!actor?.mesh?.parent || seen.has(actor)) continue; seen.add(actor);
      let gait = this.gaits.get(actor);
      if (gait === undefined || gait && gait.owner !== actor.mesh) {
        gait?.dispose(); const found = gaitOf(actor, family);
        gait = found ? new ActorGait(actor, found.kind, { ...found, seed: (this.gaits.size * .618) % 1 }) : null;
        if (gait) { gait.owner = actor.mesh; found.root.userData.gait = gait.state; } this.gaits.set(actor, gait);
      }
      if (!gait) continue;
      if (actor.mesh.morphTargetInfluences == null && family === 'yautja') gait.root.traverse(mesh => mesh.morphTargetInfluences?.fill(0)); // The stiff walk baked in the model gives way.
      const attack = director?.getAttackState?.(actor), melee = attack?.kind !== 'ranged', siege = actor.siege?.posted ? actor.siege : null, open = actor.duel?.open > 0;
      gait.update(delta, {
        grounded: !(actor.isLeaping || actor.isAirborne || actor.isFlying || actor.airborneY > 0),
        still: Boolean(actor.isBisected || actor.isDowned || actor.isLatched || actor.isBurrowed || actor.hp <= 0),
        // Drawn back while the blow is announced, thrown forward as it lands.
        strike: !attack ? siege ? siege.blow > 0 ? 1 : -.6 * siege.drawn : 0 : attack.phase === 'windup' ? melee ? -.6 * attack.progress : 0 : 1, blow: attack || siege ? 'blow' : null,
        crouch: open ? .7 : actor.duel?.entrance > 0 ? .25 : attack && melee ? attack.phase === 'windup' ? .35 * attack.progress : .3 : actor.isLeaping ? .4 : 0,
        limp: open ? 1 : actor.maxHp > 0 && actor.hp < actor.maxHp * .35 && !actor.isBoss ? .8 : 0
      });
    }
    for (const [actor, gait] of this.gaits) if (!seen.has(actor)) { gait?.dispose(); this.gaits.delete(actor); }
  }
  dispose() { for (const gait of this.gaits.values()) gait?.dispose(); this.gaits.clear(); }
}
