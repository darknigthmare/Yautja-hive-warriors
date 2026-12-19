/* Planning manifests only: no entitlement, controller or playable unlock implied. */
const entry=(id,title,factions,modes,dependencies=[])=>Object.freeze({id,title,factions:Object.freeze(factions),modes:Object.freeze(modes),dependencies:Object.freeze(dependencies),status:'planned',playableVerified:false});
export const BASE_PLAYABLE_FACTION='yautja';
export const FACTION_EXPANSIONS=Object.freeze([
 entry('dlc_uscm','Colonial Warfare',['uscm'],['campaign','hero_survival','colonial_defense','commander']),
 entry('dlc_xenomorph','Rise of the Hive',['xenomorph'],['campaign','hive_war','hero_survival','conquest']),
 entry('dlc_engineers','Legacy of the Engineers',['engineer'],['campaign','ancient_conflict','hero_survival','commander']),
 entry('dlc_species_war','War of the Species',['yautja','uscm','xenomorph','engineer'],['total_war','conquest','last_stand','alliance','betrayal','commander','spectator','sandbox','alternate_history'],['dlc_uscm','dlc_xenomorph','dlc_engineers'])
]);
