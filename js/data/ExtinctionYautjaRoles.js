/* Read-only presentation metadata; not a new combat profile or certified asset. */
const roles = {
 'Y-CHASSE': [['YAU-030','Hunter','fire_support'],['YAU-029','Brawler','melee'],['YAU-031','Spear Master','passage_guard'],['YAU-032','Stalker','tracking']],
 'Y-APPUI': [['YAU-033','Disc Master','line_control'],['YAU-034','Vanguard','axis_protection'],['YAU-035','Hydra','heavy_support'],['YAU-036','Blazer','area_denial']]
};
export function extinctionYautjaRole(unit) {
 if (unit?.species !== 'yautja' || unit.actorType !== 'clan_hunter' || unit.uniqueId || unit.sourceBossId || typeof unit.profileId !== 'string') return null;
 const match = /^source_.+_GRP-61_(Y-CHASSE|Y-APPUI)_([0-3])$/.exec(unit.profileId);
 if (!match) return null;
 const [catalogueId,label,tacticalIntent] = roles[match[1]][Number(match[2])];
 return Object.freeze({catalogueId,label,tacticalIntent,preset:match[1],slot:Number(match[2]),visualFidelity1to1Verified:false,abilitiesImplemented:false});
}
