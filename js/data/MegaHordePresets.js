/* Benchmark inputs only: not registered playable operations. */
const preset=(id,forces,terrain='benchmark',mode='spectator')=>Object.freeze({id,terrain,mode,forces:Object.freeze(forces.map(([id,species,count])=>Object.freeze({id,species,count}))),total:forces.reduce((n,f)=>n+f[2],0)});
export const MEGA_HORDE_PRESETS=Object.freeze([
 preset('clan_vs_hive',[['clan','yautja',1000],['hive','xenomorph',1000]]),
 preset('uscm_vs_hive',[['uscm','human',1000],['hive','xenomorph',2000]]),
 preset('clan_vs_uscm',[['clan','yautja',1000],['uscm','human',1000]]),
 preset('hive_war',[['hive_a','xenomorph',2500],['hive_b','xenomorph',2500]]),
 preset('clan_war',[['clan_a','yautja',2000],['clan_b','yautja',2000]]),
 preset('synthetic_siege',[['synthetics','synthetic',1000],['hive','xenomorph',2000]]),
 preset('three_way',[['clan','yautja',1000],['uscm','human',1000],['hive','xenomorph',3000]]),
 preset('prime_spectator_5800',[['clan','yautja',2300],['hive','xenomorph',2000],['uscm','human',1000],['synthetics','synthetic',500]],'prime'),
 // Cinematic adaptations: counts are gameplay targets, not film casualty claims.
 preset('avp_ancient_pyramid_last_stand',[['ancient_hunters','yautja',3],['hive','xenomorph',1000]],'ancient_pyramid','hunter'),
 preset('avp_ancient_pyramid_siege',[['ancient_hunters','yautja',3],['hive','xenomorph',3000]],'ancient_pyramid','hunter'),
 preset('hadley_colony_last_stand',[['uscm','human',24],['hive','xenomorph',1000]],'hadleys_hope','hunter'),
 preset('isolated_clan_defense',[['clan','yautja',12],['hive','xenomorph',2000]],'prime','hunter'),
 preset('stress_10000',[['clan','yautja',2500],['hive','xenomorph',2500],['uscm','human',2500],['synthetics','synthetic',2500]]),
 preset('stress_20000',[['clan','yautja',5000],['hive','xenomorph',5000],['uscm','human',5000],['synthetics','synthetic',5000]])
]);
