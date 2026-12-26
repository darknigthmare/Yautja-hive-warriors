import { bodyRoom, relaxBodies } from '../engine/BodySeparation.js';
import { decorateHumanOfficer } from '../graphics/PackMarks.js';
import * as THREE from 'three';
import { applyBattleFormationHit } from '../engine/BattleActorSupport.js';
import { recordCombatDeath } from '../engine/CombatEvents.js';
import { sourceUnitVisualKind } from '../data/SourceActorPresentation.js';
import { allowsDetailedXenomorphProfile } from './ExtinctionCastePolicy.js';
import { originalMusouSquadRole } from '../data/OriginalMusouSquadRoles.js';
import { attachOriginalMusouFieldGear, isPresentDayOperation } from '../graphics/OriginalMusouFieldGear.js';
const ACTOR_TYPES = {
  xenomorph: new Set(['warrior', 'runner', 'spitter', 'boiler', 'neomorph', 'praetomorph', 'red_warrior', 'facehugger', 'officer', 'crusher', 'praetorian', 'grid_alien', 'cyber_xeno', 'cryo_xeno', 'xenomorph', 'queen', 'carrier', 'ravager']),
  human: new Set(['marine', 'human', 'smartgunner', 'flametrooper']),
  yautja: new Set(['yautja', 'honor_guard', 'clan_hunter', 'bad_blood']),
  synthetic: new Set(['synthetic', 'working_joe', 'weyland_combat'])
};

/** Projects allocated identities into the actual combat managers. Returning to
 * a distant front removes only its rendered actors, preserving HP and losses. */
export class BattleActorBridge {
  static unsupportedProfiles(config) {
    const used = new Set((config.groups ?? []).flatMap(group => group.units ?? []).map(unit => unit.profileId));
    return (config.profiles ?? []).filter(profile => used.has(profile.id) &&
      (!ACTOR_TYPES[profile.species === 'xeno' ? 'xenomorph' : profile.species]?.has(profile.actorType)||
       !allowsDetailedXenomorphProfile(profile,config.id))).map(profile => profile.id);
  }

  constructor(game) {
    this.game = game;
    this.actors = new Map();
    this.disposed = false;
    this.simulation = null;
    this.previous = new Map();
    this.managers = { xenomorph: game.horde, human: game.marines, yautja: game.allies, synthetic: game.synthetics, queen: game.bosses };
    this.arrayKeys = new Map([[game.horde, 'aliens'], [game.marines, 'marines'], [game.allies, 'allies'], [game.synthetics, 'androids']]);
  }

  bind(simulation) {
    if (this.simulation || this.disposed) throw new Error('A battle projection can be bound only once');
    this.simulation = simulation;
    const provider = () => [...new Set([this.game.player, this.game.player2, ...(this.game.horde.getActiveCombatants?.() ?? []), ...(this.game.operationWorld?.combatants ?? []), ...(this.game.hiveNodeWorld?.combatants ?? []), ...(this.game.getSupportCombatants?.()??[]), ...(this.game.battleSkirmish?.targets() ?? []), ...this.actors.values()].map(item => item?.actor ?? item).filter(Boolean))];
    for (const manager of new Set(Object.values(this.managers))) {
      this.previous.set(manager, { battleSimulation: manager.battleSimulation, provider: manager.combatActorsProvider, director: manager.combatDirector, environment: manager.environment });
      manager.battleSimulation = simulation;manager.environment=this.game.env;
      manager.combatActorsProvider = provider;
      manager.combatDirector = this.game.combatDirector;
    }
    this.originalMelee = this.game.horde.checkMeleeHits;
    this.meleeWrapper = attack => [...this.originalMelee.call(this.game.horde, attack), ...this.hitOtherHostiles(attack)];
    this.game.horde.checkMeleeHits = this.meleeWrapper;
    this.game.horde.cancelPendingSpawns?.();
    this.previousCarrierLaunch=this.game.horde.carrierCargoLaunch;
    this.carrierLaunchHandler=(carrier,target)=>
      this.launchCarrierFacehugger(carrier,target);
    this.game.horde.carrierCargoLaunch=this.carrierLaunchHandler;
  }

  /** Spawn a REAL allocated Facehugger only after physical destination and
   * source Carrier authorization. The Bridge owns its live projection and
   * rolls it back if the finite strategic transition is refused. */
  launchCarrierFacehugger(carrierActor,target){
    const sim=this.simulation,env=this.game.env,nav=env?.navigation;
    const id=carrierActor?.battleUnitId,entry=this.actors.get(id),
      source=sim?.units?.get(id),cargo=source?.carrierCargoIds??[],
      targetPos=target?.position??target?.mesh?.position,
      targetFaction=target?.factionId??(target?.takeDamage?
        sim?.config?.playerFaction:null);
    if(this.disposed||!sim||sim.paused||sim.result||
      entry?.actor!==carrierActor||!cargo.length||
      source?.actorType!=='carrier'||!targetPos?.isVector3||
      !(target?.hp>0)||!targetFaction||
      !sim.areHostile(source.factionId,targetFaction)||!nav?.canStand||
      !nav.safeSpawnNear||!env.getElevationAt)return{accepted:false,reason:'no_source_launch'};
    const start=carrierActor.mesh.position.clone(),gap=start.distanceTo(targetPos);
    if(gap>13||gap<.5||Math.abs(targetPos.y-start.y)>3)
      return{accepted:false,reason:'target_outside_carrier_arc'};
    const occupied=[...this.actors.values()].map(({actor})=>({
      position:actor.mesh.position,radius:actor.radius??.8
    }));
    occupied.push({position:targetPos,radius:target?.radius??.8});
    const destination=nav.safeSpawnNear(targetPos.clone(),.6,occupied,5);
    if(!destination?.isVector3||!nav.canStand(destination,.6)||
      destination.distanceTo(start)>19||
      Math.abs(destination.y-start.y)>2||
      env.hasLineOfSight?.(
        start.clone().add(new THREE.Vector3(0,2,0)),
        destination.clone().add(new THREE.Vector3(0,.5,0)))===false)
      return{accepted:false,reason:'no_clear_physical_carrier_arc'};
    const faceId=cargo[0],face=sim.units.get(faceId),group=sim.groups.get(source.groupId);
    if(!face||this.actors.has(faceId)||!group)
      return{accepted:false,reason:'carrier_payload_unavailable'};
    let actor;
    try{
      actor=this.game.horde.spawnBattleUnit({...face,position:[start.x,start.z]},
        sim.getGroup(group.id));
      if(!actor?.mesh||actor.battleUnitId!==faceId)
        throw new Error('unowned projected parasite');
      const accepted=sim.launchCarrierFacehugger(id,faceId,[start.x,start.z]);
      if(!accepted.accepted){
        this.game.horde.despawnBattleUnit(faceId);
        return accepted;
      }
      const roof=start.clone().add(new THREE.Vector3(0,2.05,0));
      actor.mesh.position.copy(roof);
      actor.carrierFlight={start:roof,end:destination.clone(),elapsed:0,duration:1.0};
      actor.lastDamageFaction=null;
      this.actors.set(faceId,{
        actor,manager:this.game.horde,groupId:group.id,unitId:faceId
      });
      return{accepted:true,facehuggerId:faceId,landing:[destination.x,destination.z]};
    }catch(error){
      if(actor)this.game.horde.despawnBattleUnit(faceId);
      return{accepted:false,reason:'carrier_launch_projection_failed'};
    }
  }

  /** A strategic place has no storey: take the nearest hunter's, unless only an upper floor is free there. */
  _entryElevation(actor) {
    const env=this.game.env,{x,y,z}=actor.mesh.position,fallback=env.getElevationAt?.(x,z)??y;
    const hunter=[this.game.player,this.game.player2].filter(player=>player?.hp>0&&player.position).sort((a,b)=>Math.hypot(a.position.x-x,a.position.z-z)-Math.hypot(b.position.x-x,b.position.z-z))[0];
    const floor=hunter?env.getElevationAt?.(x,z,hunter.position.y):fallback;
    return Number.isFinite(floor)&&floor<fallback&&env.navigation?.canStand?.(actor.mesh.position.clone().setY(floor),actor.radius??1)?floor:fallback;
  }

  spawnGroup(group, units) {
    if (this.disposed) return false;
    const returningWoundedGroup=this.simulation.relationship(group.factionId,this.simulation.config.playerFaction)==='allied'&&units.some(unit=>unit.incapacitated&&this.game.allyRescue?.hasDowned(unit.id));
    const added = [];
    try {
      for (const unit of units) {
        if (this.actors.has(unit.id)) continue;
        const species = unit.species ?? group.species;
        const manager = this.managers[unit.actorType === 'queen' ? 'queen' : species === 'xeno' ? 'xenomorph' : species];
        if (!manager?.spawnBattleUnit) throw new Error(`No detailed combat manager for ${unit.species ?? group.species}`);
        const actor = manager.spawnBattleUnit(unit, group);
        if (!actor?.mesh || actor.battleUnitId !== unit.id) throw new Error('The combat manager did not preserve its allocated identity');
        const sourceSlot=originalMusouSquadRole(this.simulation.config,group,unit);
        actor.profileName = sourceUnitVisualKind(unit) === 'drone'
          ? 'Drone — constructeur de nodules (modèle procédural)'
          : sourceSlot?.label ?? unit.profileName ?? actor.profileName;
        if (sourceSlot) {
          actor.originalMusouRole = sourceSlot; // No change to actorType or combat stats.
          if(actor.mesh.userData)actor.mesh.userData.originalMusouRole = sourceSlot.role;
          if(sourceSlot.species==='human')attachOriginalMusouFieldGear(actor.mesh,sourceSlot);
        }
        if (species === 'human' && unit.officer === true) decorateHumanOfficer(actor.mesh, isPresentDayOperation(this.simulation.config.id) ? 'present' : 'colonial');
        const entry = { actor, manager, groupId: group.id, unitId: unit.id };
        this.actors.set(unit.id, entry); added.push(entry);
        if (this.simulation.config.context?.frontAllocationProvenance === 'original-audit-front-v1; not canon' &&
            this.game.env.navigation?.safeSpawnNear) {
          // Real props/gates are only known after Environment.buildLevelEnvironment.
          // Reposition the rendered actor locally without editing the signed
          // battle group, its IDs, supply, budget or historical checkpoint.
          const occupied = [...this.actors.values()].filter(item => item.actor !== actor)
            .map(item => ({ position: item.actor.mesh.position, radius: item.actor.radius ?? 1 }));
          const safe = this.game.env.navigation.safeSpawnNear(
            actor.mesh.position, actor.radius ?? 1, occupied);
          if (!safe) throw new Error('No physically safe Musou squad spawn in this constructed sector');
          actor.mesh.position.copy(safe);
        }
        this.game.env.resolveMovement(actor.mesh.position, actor.radius ?? 1);
        if(!actor.isFlying&&!actor._terrainFall)actor.mesh.position.y=this._entryElevation(actor);
        this.game.allyRescue?.onMaterialize(actor);
        const minimum = this.simulation.budgets.spawnDistance;
        if (!returningWoundedGroup&&[this.game.player, this.game.player2].some(player => player?.hp > 0 && Math.hypot(player.position.x-actor.mesh.position.x,player.position.z-actor.mesh.position.z)<minimum)) throw new Error('The physical spawn would breach player insertion distance');
      }
      return true;
    } catch (error) {
      for (const entry of added) { entry.manager.despawnBattleUnit(entry.unitId); this.actors.delete(entry.unitId); }
      this.lastError = error.message;
      return false;
    }
  }

  despawnGroup(group, units) {
    const snapshots = [];
    for (const unit of units) {
      const entry = this.actors.get(unit.id);
      if (!entry) continue;
      const snapshot = entry.manager.despawnBattleUnit(unit.id);
      if (snapshot) snapshots.push(snapshot);
      this.game.allyRescue?.onDematerialize(unit.id,snapshot);
      this.actors.delete(unit.id);
    }
    return snapshots;
  }

  sync() {
    if (this.disposed || !this.simulation) return;
    // Squads holding one post are given the same slots: each body gets its own place beside the others.
    const places = [];
    for (const directive of this.simulation.getActorDirectives()) {
      const entry = this.actors.get(directive.id);
      if (!entry) continue;
      entry.actor.battleOrder = directive.order;
      entry.actor.coordinationStrength=directive.coordinationStrength??1;
      const [x, z] = directive.targetPosition;
      places.push({ actor: entry.actor, x, z, y: 0, room: bodyRoom(entry.actor.type, entry.actor.species) + .1, give: 1 });
    }
    relaxBodies(places, { iterations: 8 });
    for (const { actor, x, z } of places) { actor.battleOrderTarget = [x, z]; actor.battleFormationTarget = [x, z]; }
    const unavailableGroups = new Set();
    for (const [unitId, { actor, manager, groupId }] of this.actors) {
      manager.syncBattleRavager?.(actor, {
        cause: actor.lastDamageType ?? 'detailed-combat', killerFaction: actor.lastDamageFaction
      });
      // A persistent death may be owned by a non-rendered system (incubation,
      // campaign consequence, environmental effect). Never resurrect that ID
      // from a stale still-alive mesh or mark its whole group unavailable.
      if (this.simulation.units.get(unitId)?.state === 'dead') {
        manager.despawnBattleUnit?.(unitId);
        this.actors.delete(unitId);
        continue;
      }
      // The Horde owns this allocated parasite's one-second physical arc.
      // Game.update synchronizes AFTER Horde.update and before rendering, so
      // walking-floor projection here would erase every visible airborne pose.
      if(!actor.isFlying&&!actor.isLeaping&&!actor.carrierFlight&&!actor._terrainFall)actor.mesh.position.y=this.game.env.getElevationAt?.(actor.mesh.position.x,actor.mesh.position.z,actor.mesh.position.y)??actor.mesh.position.y;
      const present = manager === this.game.bosses ? manager.activeBoss === actor : manager[this.arrayKeys.get(manager)]?.includes(actor);
      if (!present && actor.hp > 0) {
        this.simulation.syncUnit(unitId, { hp: actor.hp, position: [actor.mesh.position.x, actor.mesh.position.z] });
        unavailableGroups.add(groupId);
      } else if (actor.hp <= 0) {
        const details = { cause: 'observed-detailed-death', killerFaction: actor.lastDamageFaction };
        if (manager.defeatAlien) manager.defeatAlien(actor, details);
        else if (manager.defeatSynthetic) manager.defeatSynthetic(actor, details);
        else if (manager.defeatCombatant) manager.defeatCombatant(actor, details);
        else if (manager === this.game.bosses) manager.despawnBattleUnit(unitId);
        if(actor.hp>0&&actor.isDowned){this.simulation.syncUnit(unitId,{hp:actor.hp,position:[actor.mesh.position.x,actor.mesh.position.z]});continue;}
        recordCombatDeath(manager, actor, details);
        this.simulation.recordDeath({ entityId: unitId, cause: 'detailed-combat', killerFaction: actor.lastDamageFaction });
        if (present) manager.despawnBattleUnit(unitId);
        this.actors.delete(unitId);
      } else this.simulation.syncUnit(unitId, { hp: actor.hp, position: [actor.mesh.position.x, actor.mesh.position.z],...(manager===this.game.bosses?{encounterState:manager.serializeCombatState?.()}: {}) });
    }
    for (const groupId of unavailableGroups) this.simulation.releaseGroupDetail?.(groupId, 'detailed-actor-unavailable');
  }

  hitOtherHostiles(attack) {
    if (this.disposed || !attack?.origin?.isVector3 || !(attack.damage > 0) || !Number.isFinite(attack.radius)) return [];
    const faction = attack.killerFaction ?? this.simulation.config.playerFaction;
    const hits = [];
    // Synthetics have their own public hit API, already called by player skills.
    // Only human/clan units need this extension of the historical hive query.
    for (const { actor, manager } of [...this.actors.values()]) {
      if ((attack.targetOnly&&actor!==attack.targetOnly) || manager === this.game.horde || manager === this.game.synthetics || manager === this.game.bosses || actor.hp <= 0 ||
          !this.simulation.areHostile(faction, actor.factionId) || actor.mesh.position.distanceTo(attack.origin) > attack.radius + (actor.radius ?? 1) ||
          this.game.env.hasLineOfSight?.(attack.origin.clone().add({x:0,y:1.2,z:0}),actor.mesh.position.clone().add({x:0,y:1.2,z:0})) === false) continue;
      const raw=applyBattleFormationHit(manager,actor,attack);
      const dealt=this.simulation.absorbExosuitDamage?.(actor.battleUnitId,raw) ?? raw;
      actor.lastDamageFaction=faction;
      actor.hp = Math.max(0, actor.hp - dealt);
      const event = actor.hp <= 0 ? manager.defeatCombatant(actor, { cause: attack.type ?? 'player-hit', killerFaction: faction }) : null;
      const killed = actor.hp <= 0;
      hits.push({ pos: actor.mesh.position.clone(), damage: dealt, killed, event, isOfficer: actor.isOfficer === true });
    }
    hits.push(...(this.game.battleSkirmish?.hit(attack) ?? []));
    hits.push(...(this.game.hiveNodeWorld?.hitWithAttack(attack, faction) ?? []));
    if (faction === this.simulation.config.playerFaction) hits.push(...(this.game.strongholds?.hitWithAttack(attack) ?? []));
    return hits;
  }

  getStats() {
    return { materializedActors: this.actors.size, ids: [...this.actors.keys()], disposed: this.disposed, lastError: this.lastError ?? null };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const [unitId, { manager }] of this.actors) manager.despawnBattleUnit(unitId);
    this.actors.clear();
    if (this.game.horde.checkMeleeHits === this.meleeWrapper) this.game.horde.checkMeleeHits = this.originalMelee;
    if(this.game.horde.carrierCargoLaunch===this.carrierLaunchHandler)
      this.game.horde.carrierCargoLaunch=this.previousCarrierLaunch;
    for (const [manager, previous] of this.previous) {
      manager.battleSimulation = previous.battleSimulation;
      manager.combatActorsProvider = previous.provider;
      manager.combatDirector = previous.director;manager.environment=previous.environment;
    }
    this.previous.clear();
  }
}
