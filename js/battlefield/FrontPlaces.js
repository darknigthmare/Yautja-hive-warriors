/* What a place is worth in the battle: care, a relay that reveals a front, a hive mouth that can be sealed.
 *
 * Nothing is created: care closes a hunter's wounds a finite number of times, the relay reports groups that already
 * exist (never their headcount), and sealing destroys the supply source the hive already had on that front. */
import { TRANSIT_ISSUER } from './BattleSimulation.js';
const CARE = 'care', RELAY = 'relay', SEAL = 'seal', SUPPLY = 'supply', TRANSIT = 'transit';
/** Finite equipment a depot tops up, never above what the hunter landed with. */
const STOCK = ['medicompCharges', 'bearTrapCharges', 'feralBoltAmmo', 'acidSolventCharges', 'm41aGrenadeCharges', 'm77GaussAmmo', 'seegsonBoltAmmo', 'taabeArrowAmmo', 'naruAxeCharges'];
export const FRONT_PLACES = Object.freeze({
  kinds: Object.freeze({ clinic: CARE, tents: CARE, habitat: CARE, antenna: RELAY, control: RELAY, datacentre: RELAY, watchtower: RELAY, scout: RELAY, twinBeacons: RELAY, hiveMouth: SEAL, containers: SUPPLY, foundry: SUPPLY, bunker: SUPPLY, convoy: SUPPLY, train: TRANSIT, shuttle: TRANSIT }),
  care: Object.freeze({ seconds: 3, uses: 3, rest: 45, share: .4, glyph: '+' }),
  relay: Object.freeze({ seconds: 4, uses: 3, rest: 60, duration: 45, glyph: 'R' }),
  supply: Object.freeze({ seconds: 3, uses: 2, rest: 60, share: 1 / 3, glyph: 'M' }),
  transit: Object.freeze({ seconds: 4, uses: 2, rest: 60, glyph: 'T' }),
  seal: Object.freeze({ seconds: 6, uses: 1, rest: 0, glyph: '!' })
});
const PROMPTS = { care: 'soins', relay: 'prise du relais', supply: 'ravitaillement', transit: 'départ du convoi', seal: 'scellement de la ruche' };

export class FrontPlaces {
  constructor({ simulation, scenery }) {
    this.simulation = simulation;
    this.places = (scenery?.fronts ?? []).flatMap(({ index, place }) => { const effect = FRONT_PLACES.kinds[place?.kind], front = simulation.config.fronts[index];
      return effect && front && (effect !== SEAL || front.reinforcementSource) ? [{ id: `${front.id}:${place.kind}`, frontId: front.id, index, kind: place.kind, label: place.label, effect, x: place.x, z: place.z, reach: place.reach, uses: FRONT_PLACES[effect].uses, readyAt: 0, elapsed: 0, holder: null }] : []; });
    this.health = new WeakMap(); this.stocks = [];
  }

  /** Why this place cannot serve this hunter now, or null. */
  refusal(place, player) {
    const { simulation } = this, front = simulation.fronts.get(place.frontId), ours = simulation.relationship(front.owner, simulation.config.playerFaction) === 'allied';
    if (place.effect === SEAL) return front.sourceHP > 0 && !ours && front.owner ? null : 'closed';
    if (!place.uses) return 'spent';
    if (!ours || front.contested) return 'front_not_held';
    if (place.readyAt > simulation.time) return 'resting';
    if (place.effect === TRANSIT && !simulation.transitCandidate(place.frontId)) return 'nobody';
    return place.effect === CARE && player.hp >= player.maxHp * .95 ? 'unhurt' : null;
  }

  /** Stand there without being hit until the work is done. @returns {{text:string}[]} what just happened. */
  update(delta, players) {
    const done = []; if (!(delta > 0) || this.simulation.result) return done;
    players.forEach((player, i) => { this.stocks[i] ??= Object.fromEntries(STOCK.filter(key => player[key] > 0).map(key => [key, player[key]])); });
    const struck = new Set(); for (const player of players) { if (player.hp < (this.health.get(player) ?? player.hp) - .01) struck.add(player); this.health.set(player, player.hp); }
    for (const place of this.places) {
      const near = player => player.hp > 0 && Math.abs(player.position.y) < 6 && Math.hypot(player.position.x - place.x, player.position.z - place.z) <= place.reach;
      const holder = players.find(player => near(player) && !struck.has(player) && !this.refusal(place, player));
      place.elapsed = holder && (holder === place.holder || !place.holder) ? place.elapsed + delta : 0; place.holder = holder ?? null;
      if (!holder || place.elapsed < FRONT_PLACES[place.effect].seconds) continue;
      const text = this._serve(place, players.filter(near), players); place.elapsed = 0; place.holder = null; if (text) done.push({ place, text });
    }
    return done;
  }

  _serve(place, present, players) {
    const { simulation } = this, rule = FRONT_PLACES[place.effect], name = place.label[0].toUpperCase() + place.label.slice(1);
    if (place.effect === SEAL) { if (!simulation.damageSource(place.frontId, simulation.fronts.get(place.frontId).sourceHP, 'hive_mouth_sealed')) return null; place.uses = 0; return `Ruche scellée : plus aucun renfort ne sort au front ${place.index + 1}.`; }
    const spend = text => { place.uses--; place.readyAt = simulation.time + rule.rest; return `${name} : ${text} Encore ${place.uses} usage${place.uses > 1 ? 's' : ''}.`; };
    if (place.effect === SUPPLY) {
      for (const player of present) {
        for (const [key, full] of Object.entries(this.stocks[players.indexOf(player)] ?? {})) player[key] = Math.max(player[key], Math.min(full, player[key] + Math.ceil(full * rule.share)));
        for (const [key, top] of [['plasmaEnergy', 'maxPlasmaEnergy'], ['stamina', 'maxStamina']]) if (player[top] > 0) player[key] = Math.max(player[key], player[top]);
      }
      return spend('énergie et munitions refaites.');
    }
    if (place.effect === TRANSIT) {
      const group = simulation.transitCandidate(place.frontId); if (!group || !simulation.issueOrder(group.id, { type: 'defend', frontId: place.frontId, issuer: TRANSIT_ISSUER }).accepted) return null;
      return spend(`un groupe allié embarque au front ${[...simulation.fronts.keys()].indexOf(group.frontId) + 1} et vous rejoint.`);
    }
    if (place.effect === CARE) { for (const player of present) { player.hp = Math.min(player.maxHp, player.hp + player.maxHp * rule.share); this.health.set(player, player.hp); } }
    else {
      const hidden = new Map();
      for (const group of simulation.groups.values()) if (group.state !== 'reserve' && simulation.areHostile(simulation.config.playerFaction, group.factionId) && !(group.revealedUntil > simulation.time) && group.units.some(id => simulation.units.get(id)?.hp > 0)) hidden.set(group.frontId, [...(hidden.get(group.frontId) ?? []), group]);
      const [frontId, groups] = [...hidden].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))[0] ?? [];
      if (!frontId) { place.readyAt = simulation.time + 10; return `${name} : rien de nouveau à signaler.`; }
      for (const group of groups) simulation.revealGroup(group.id, { source: 'relay', duration: rule.duration });
      place.uses--; place.readyAt = simulation.time + rule.rest; return `${name} : front ${[...simulation.fronts.keys()].indexOf(frontId) + 1} révélé. Encore ${place.uses} usage${place.uses > 1 ? 's' : ''}.`;
    }
    place.uses--; place.readyAt = simulation.time + rule.rest; return `${name} : blessures soignées. Encore ${place.uses} usage${place.uses > 1 ? 's' : ''}.`;
  }

  /** One line for a hunter standing at a place, or null. */
  prompt(player) {
    const place = this.places.find(({ x, z, reach }) => Math.hypot(player.position.x - x, player.position.z - z) <= reach); if (!place || !(player.hp > 0)) return null;
    const name = place.label[0].toUpperCase() + place.label.slice(1), why = this.refusal(place, player);
    if (!why) return `${name} : ${PROMPTS[place.effect]} ${Math.round(100 * (place.holder === player ? place.elapsed : 0) / FRONT_PLACES[place.effect].seconds)} % (tenir sans être touché)`;
    return { spent: `${name} : épuisé`, front_not_held: `${name} : tenir d’abord ce front`, nobody: `${name} : aucun groupe allié disponible`, resting: `${name} : prêt dans ${Math.ceil(place.readyAt - this.simulation.time)} s` }[why] ?? null;
  }

  /** Places still worth a detour, for the map. */
  markers() { return this.places.filter(place => place.effect === SEAL ? !this.refusal(place, { hp: 0, maxHp: 1 }) : place.uses > 0).map(({ x, z, effect, label }) => ({ position: [x, z], label, glyph: FRONT_PLACES[effect].glyph })); }

  serialize() { return { version: 1, places: this.places.map(({ id, uses, readyAt }) => ({ id, uses, readyAt })), stocks: this.stocks }; }
  restore(saved) {
    if (saved?.version !== 1 || !Array.isArray(saved.places)) return false;
    for (const row of saved.places) { const place = this.places.find(item => item.id === row?.id); if (!place || !Number.isInteger(row.uses) || row.uses < 0 || row.uses > FRONT_PLACES[place.effect].uses || !Number.isFinite(row.readyAt) || row.readyAt < 0) continue;
      place.uses = row.uses; place.readyAt = Math.min(row.readyAt, this.simulation.time + FRONT_PLACES[place.effect].rest); }
    if (Array.isArray(saved.stocks)) this.stocks = saved.stocks.slice(0, 2).map(row => Object.fromEntries(STOCK.filter(key => Number.isFinite(row?.[key]) && row[key] > 0 && row[key] <= 999).map(key => [key, row[key]])));
    return true;
  }
}
