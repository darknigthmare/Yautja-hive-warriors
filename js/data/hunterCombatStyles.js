/* Original musou balancing for the seven playable kits, not film choreography.
 * All times are simulation seconds; distances remain game units. */
import { EXPANDED_YAUTJA_COMBAT_STYLES_V93 } from './YautjaBaseExpandedHunters.js';
const styles = {
  jungle_hunter: ['balanced', 5, .065, .060, 1, .16, .10, 1, 1, 1, 3, 16, 18, 2.4, 1, false, 'Recovery exposes the hunter after a crowd finisher.'],
  city_hunter: ['mobile', 4, .045, .055, .85, .12, .09, .85, .96, .95, 2.6, 15, 21, 2, 1.08, false, 'Shorter reach and lighter individual impacts.'],
  wolf_predator: ['precision', 3, .075, .055, .97, .18, .10, 1.06, 1.04, 1.08, 4, 20, 17, 2.6, 1, false, 'Short light chain and deliberate heavy commitment.'],
  feral_predator: ['pressure', 4, .045, .075, .93, .14, .10, .97, 1.06, 1.05, 3.8, 21, 17, 3, 1.04, false, 'Finite bolts; shield and sustained aggression consume reserves.'],
  alpha_predator: ['reach', 4, .085, .075, 1.09, .19, .11, 1.1, 1.1, 1.1, 4.2, 24, 16, 3.2, .95, false, 'Longer preparation and recovery.'],
  samurai_predator: ['duelist', 3, .04, .045, .8, .10, .08, .88, 1.03, 1.05, 4, 24, 16, 3, 1.02, false, 'Narrow active windows and costly crowd attacks.'],
  viking_predator: ['committed', 3, .12, .09, 1.22, .23, .12, 1.25, 1.12, 1.25, 5, 29, 13, 4, .9, true, 'Slow mobility, expensive finishers and long recovery.']
};
const makeStyleMap = entries => Object.freeze(Object.fromEntries(Object.entries(entries).map(([id, x]) => [id, Object.freeze({
  id: x[0], lightChainLength: x[1], lightWindup: x[2], lightActive: x[3], lightRecovery: x[4],
  heavyWindup: x[5], heavyActive: x[6], heavyRecovery: x[7], reach: x[8], damage: x[9],
  lightCost: x[10], heavyCost: x[11], regeneration: x[12], crowdCooldown: x[13], mobility: x[14],
  heavyHyperarmor: x[15], weakness: x[16], status: 'original_gameplay_adaptation', fidelity1to1Verified: false
})])));

export const HUNTER_COMBAT_STYLES = makeStyleMap(styles);

const extendedStyles = {
  scar_predator: ['blooded_rite', 5, .055, .060, .94, .15, .10, .96, 1.04, 1.03, 3.2, 17, 18, 2.3, 1.03, false, 'Balanced rite cadence; overextending shuriken throws leaves flanks open.'],
  celtic_predator: ['brawler', 3, .085, .075, 1.08, .19, .11, 1.12, 1.05, 1.16, 4.4, 24, 15, 3.1, .94, true, 'Heavy grappling commitments trade agility for impact power.'],
  chopper_predator: ['twin_scimitar', 4, .050, .055, .88, .14, .09, .92, 1.02, 1.06, 3.5, 19, 17, 2.5, 1.02, false, 'Aggressive twin-blade flurries demand tight stamina discipline.'],
  berserker_predator: ['ruthless_apex', 3, .095, .080, 1.14, .21, .12, 1.18, 1.08, 1.22, 4.6, 26, 14, 3.4, .93, true, 'Brutal execution swings leave punishable recovery windows.'],
  tracker_predator: ['flusher', 4, .060, .060, .96, .16, .10, 1.00, 1.06, 1.04, 3.4, 18, 18, 2.4, 1.01, false, 'Zone control and trap setup slow direct duel burst.'],
  falconer_predator: ['aerial_scout', 4, .045, .050, .82, .12, .08, .86, .98, 1.00, 2.8, 16, 20, 2.1, 1.08, false, 'Fast skirmisher strikes carry lighter stagger per hit.'],
  ahab_predator: ['elder_titan_slayer', 4, .075, .065, 1.02, .18, .10, 1.05, 1.10, 1.12, 4.0, 22, 16, 2.8, .97, false, 'Deliberate Engineer-hunter spear thrusts punish missed spacing.'],
  scarface_predator: ['exile_enforcer', 4, .065, .065, .98, .17, .11, 1.04, 1.08, 1.15, 3.8, 22, 17, 2.6, 1.00, true, 'High-impact Neonopolis vengeance combos burn stamina rapidly.'],
  dek_predator: ['badlands_initiate', 5, .048, .058, .86, .13, .09, .90, 1.00, 1.02, 2.9, 16, 20, 2.2, 1.07, false, 'No shoulder plasma caster in reference kit; relies on earned Badlands tools.'],
  classic_predator: ['unchained_survivor', 5, .058, .060, .95, .15, .10, .98, 1.01, 1.05, 3.1, 17, 19, 2.3, 1.02, false, 'Stripped reserve kit leaves no exotic secondary melee reach.'],
  fugitive_predator: ['evasive_runner', 5, .042, .052, .80, .11, .08, .84, .97, .98, 2.5, 14, 22, 1.9, 1.10, false, 'Light armor framing trades raw heavy stagger for rapid evasion.'],
  greyback_elder_predator: ['clan_patriarch', 4, .068, .065, .96, .17, .10, 1.02, 1.08, 1.14, 3.9, 21, 17, 2.7, .98, true, 'Measured Elder swordsmanship requires deliberate stamina pacing.'],
  elder_avp_predator: ['antarctic_hierarch', 4, .072, .068, 1.00, .18, .11, 1.05, 1.11, 1.13, 4.1, 22, 16, 2.8, .96, true, 'Ceremonial polearm arcs expose flanks during long recovery.'],
  dark_predator: ['elite_infiltrator', 5, .050, .058, .88, .14, .09, .91, 1.04, 1.09, 3.3, 18, 19, 2.2, 1.05, false, 'Relentless BG-386 assassination tempo drains reserves under crowd pressure.'],
  kok_pilot_predator: ['sky_corsair', 4, .046, .054, .85, .13, .09, .89, 1.01, 1.03, 2.9, 16, 20, 2.1, 1.07, false, 'High-speed aerial raider cadence sacrifices sustained guard stability.'],
  broken_tusk_predator: ['clan_mentor', 4, .062, .062, .94, .16, .10, .98, 1.09, 1.13, 3.7, 20, 18, 2.5, 1.01, true, 'Disciplined Ryushi spear leadership demands clean spacing on flanks.'],
  enforcer_predator: ['clan_arbiter', 5, .052, .056, .89, .14, .09, .93, 1.05, 1.11, 3.4, 18, 19, 2.3, 1.04, false, 'Precise Bad Blood execution chains punish missed heavy timing.'],
  bad_blood_predator: ['feral_renegade', 3, .088, .078, 1.12, .20, .12, 1.16, 1.07, 1.24, 4.7, 26, 14, 3.3, .95, true, 'Reckless renegade cleaves expose wide recovery windows.'],
  prince_predator: ['prime_veteran', 5, .054, .058, .90, .15, .10, .94, 1.04, 1.08, 3.3, 18, 19, 2.3, 1.04, false, 'Versatile LV-1201 kit lacks heavy hyperarmor on finishers.'],
  upgrade_predator: ['apex_colossus', 3, .110, .088, 1.20, .22, .12, 1.24, 1.14, 1.28, 5.2, 30, 13, 3.8, .91, true, 'Massive exo-dermal frame moves slower with costly heavy recovery.'],
  kok_viking_hunter: ['fjord_raider', 3, .105, .082, 1.15, .21, .11, 1.18, 1.10, 1.21, 4.8, 27, 14, 3.5, .93, true, 'Historical 841 axe assaults omit shoulder plasma in reference mode.'],
  kok_samurai_hunter: ['shinobi_blade', 5, .038, .046, .78, .10, .08, .84, 1.02, 1.07, 3.1, 18, 20, 2.2, 1.09, false, 'Ultra-fast 1609 blade cadence trades raw poise for agility.'],
  stalker_kenner_predator: ['night_stalker', 5, .048, .055, .86, .13, .09, .90, 1.03, 1.06, 3.0, 17, 20, 2.2, 1.06, false, 'Ambush-oriented bow and spear kit favors hit-and-fade engagement.'],
  cleopatra_predator: ['desert_sovereign', 5, .046, .056, .87, .13, .09, .90, 1.06, 1.07, 3.1, 17, 20, 2.2, 1.06, false, 'Agile desert spear arcs sacrifice raw poise under heavy swarms.'],
  anubis_predator: ['jackal_reaper', 4, .064, .062, .95, .16, .10, .99, 1.08, 1.13, 3.7, 21, 17, 2.6, 1.01, false, 'Sweeping ritual sickle arcs leave open windows on missed finishers.'],
  valkyrie_predator: ['winged_raider', 4, .056, .060, .92, .15, .10, .96, 1.07, 1.12, 3.6, 20, 18, 2.5, 1.04, true, 'Aggressive aerial-charge axe strikes consume stamina rapidly.'],
  pirate_predator: ['corsair_cutlass', 5, .044, .054, .84, .12, .08, .88, 1.00, 1.05, 2.9, 16, 20, 2.1, 1.07, false, 'Fast boarding slashes trade heavy stagger for relentless mobility.'],
  lord_predator: ['ancient_hierarch', 4, .076, .068, 1.02, .18, .11, 1.06, 1.12, 1.17, 4.2, 23, 16, 2.9, .96, true, 'Ceremonial BG-386 lord strikes carry high stamina cost and long recovery.'],
  big_mama_predator: ['matriarch_titan', 3, .102, .084, 1.16, .21, .12, 1.20, 1.13, 1.25, 4.9, 28, 14, 3.6, .92, true, 'Towering matriarch power swings demand deliberate timing against flanks.'],
  bionic_predator: ['cyber_augment', 5, .048, .056, .88, .14, .09, .91, 1.03, 1.09, 3.2, 18, 19, 2.2, 1.05, false, 'Cybernetic precision strikes rely on energy pacing during long crowds.'],
  emissary_predator: ['tactical_emissary', 4, .058, .060, .93, .15, .10, .96, 1.05, 1.10, 3.5, 19, 18, 2.4, 1.02, false, 'Balanced military-plate kit trades extreme burst for steady zone control.'],
  oni_predator: ['demon_blade', 5, .039, .048, .80, .11, .08, .86, 1.04, 1.11, 3.3, 19, 19, 2.3, 1.07, false, 'Ferocious Oni katana flurries expose narrow guard recovery windows.'],
  hornhead_predator: ['horned_patriarch', 4, .068, .064, .97, .17, .10, 1.02, 1.09, 1.15, 3.9, 22, 17, 2.7, .99, true, 'Heavy LV-223 clan-leader thrusts require deliberate spacing on recovery.'],
  lasershot_predator: ['target_director', 4, .054, .058, .91, .15, .10, .95, 1.04, 1.08, 3.3, 18, 19, 2.3, 1.03, false, 'Precision targeting chassis excels at mid-range control over heavy brawls.'],
  capcom_warrior_predator: ['arcade_brawler', 5, .045, .058, .86, .13, .09, .90, 1.08, 1.12, 3.2, 18, 20, 2.1, 1.06, false, 'Relentless 1994 arcade spear combos drain stamina under prolonged crowd pressure.'],
  ancient_primal_predator: ['primal_relic', 4, .066, .064, .96, .17, .10, 1.00, 1.10, 1.15, 3.8, 21, 17, 2.6, .99, true, 'Centuries-old Primal Hunt spear technique demands clean spacing on recovery.'],
  vanguard_extinction_predator: ['shock_vanguard', 3, .092, .080, 1.14, .20, .11, 1.16, 1.09, 1.22, 4.6, 26, 15, 3.3, .94, true, 'Heavy LV-742 breakthrough swings trade dodge cadence for crushing poise.'],
  blazer_extinction_predator: ['thermal_blazer', 4, .062, .060, .95, .16, .10, .99, 1.03, 1.09, 3.6, 20, 18, 2.5, 1.00, false, 'Dual incendiary casters dominate ranged corridors at the cost of close guard.'],
  hydra_extinction_predator: ['multi_lock_hydra', 4, .056, .058, .92, .15, .10, .96, 1.05, 1.08, 3.4, 19, 18, 2.4, 1.02, false, 'Volley-focused LV-742 specialist lacks heavy melee hyperarmor.'],
  amazon_predator: ['canopy_huntress', 5, .042, .052, .81, .11, .08, .85, 1.00, 1.03, 2.7, 15, 21, 2.0, 1.10, false, 'High-velocity canopy strikes sacrifice raw stagger against armored bosses.'],
  witch_predator: ['ritual_hexblade', 5, .046, .054, .85, .13, .09, .89, 1.03, 1.08, 3.0, 17, 19, 2.2, 1.07, false, 'Deceptive curved-blade flurries expose flanks when overcommitted.'],
  spartan_predator: ['elder_instructor', 4, .062, .062, .94, .16, .10, .98, 1.09, 1.14, 3.7, 21, 18, 2.6, 1.01, true, 'Disciplined BG-386 instructor spear drills demand measured cadence.'],
  smiley_predator: ['trophy_stalker', 5, .044, .056, .86, .13, .09, .90, 1.06, 1.11, 3.2, 18, 19, 2.2, 1.06, false, 'Relentless skull-painted rush slashes trade guard poise for bleed pressure.'],
  top_knot_predator: ['clan_usurper', 4, .058, .060, .92, .15, .10, .96, 1.08, 1.14, 3.6, 20, 18, 2.5, 1.02, false, 'Ambitious broad-blade duels leave brief openings after heavy thrusts.'],
  exiled_predator: ['banished_hook', 5, .045, .054, .84, .12, .08, .88, 1.04, 1.09, 3.1, 17, 20, 2.1, 1.07, false, 'Hooking skirmish strikes excel at isolation rather than prolonged tanking.'],
  jotun_predator: ['frost_colossus', 3, .098, .082, 1.16, .21, .12, 1.20, 1.12, 1.24, 4.8, 27, 14, 3.5, .93, true, 'Heavy prosthetic-arm cleaves commit deeply with punishing windup.'],
  hive_wars_predator: ['nest_purger', 4, .056, .058, .91, .15, .10, .95, 1.07, 1.12, 3.5, 19, 18, 2.4, 1.03, false, 'Anti-hive spear sweeps clear swarms efficiently at steady stamina drain.'],
  long_spear_predator: ['cyber_lancer', 4, .060, .060, .93, .16, .10, .97, 1.12, 1.14, 3.7, 20, 18, 2.5, 1.02, false, 'Extended Borgia cyber-spear lunges reward reach discipline over brawls.'],
  swift_knife_predator: ['cyber_assassin', 5, .038, .048, .80, .11, .08, .84, 1.01, 1.07, 2.8, 16, 21, 2.0, 1.11, false, 'Blistering dual-blade speed trades poise for non-stop flank mobility.'],
  gladiator_phg_predator: ['arena_gladiator', 4, .068, .064, .97, .17, .10, 1.01, 1.08, 1.16, 4.0, 22, 17, 2.7, .99, true, 'Arena spear-and-shield drills favor counter-punches over hasty rushes.'],
  capcom_hunter_predator: ['arcade_hunter', 5, .044, .054, .85, .13, .09, .89, 1.06, 1.11, 3.1, 18, 20, 2.1, 1.06, false, 'Classic 1994 arcade hunter combos chain quickly with lighter hyperarmor.'],
  nightstorm_predator: ['desert_warlord', 4, .064, .062, .95, .16, .10, .99, 1.08, 1.15, 3.8, 21, 17, 2.6, 1.00, true, 'Ancient desert warlord arcs command space at higher stamina expenditure.'],
  spear_master_extinction_predator: ['extinction_pike', 4, .054, .058, .90, .15, .10, .94, 1.14, 1.13, 3.5, 19, 19, 2.4, 1.04, false, 'LV-742 Spear Master sweeps maximize reach while leaving rear angles open.'],
  brawler_extinction_predator: ['extinction_brawler', 4, .062, .062, .94, .16, .10, .98, 1.08, 1.16, 3.9, 21, 17, 2.7, 1.00, true, 'Frontline LV-742 wristblade rushes commit heavily with shorter ranged reach.'],
  disc_master_extinction_predator: ['disc_virtuoso', 5, .044, .054, .85, .13, .09, .89, 1.05, 1.09, 3.1, 17, 20, 2.2, 1.07, false, 'Spinning Smart-Disc arcs trade melee stagger for multi-target crowd control.'],
  stalker_extinction_predator: ['vision_sniper', 4, .052, .056, .89, .14, .09, .93, 1.04, 1.08, 3.3, 18, 19, 2.3, 1.05, false, 'Enhanced optical tracking excels at precision ambushes over sustained brawls.'],
  exalted_phg_predator: ['trophy_blade_queen', 5, .042, .052, .83, .12, .08, .87, 1.06, 1.12, 3.1, 18, 20, 2.2, 1.08, false, 'Ornate trophy-blade dances chain lethal combos with tight dodge recovery.'],
  captured_phg_predator: ['defiant_captive', 4, .054, .058, .90, .14, .09, .94, 1.05, 1.11, 3.4, 19, 19, 2.3, 1.04, false, 'Desperate breakout slashes hit hard but rely on timing rather than heavy armor.'],
  father_phg_predator: ['codex_patriarch', 4, .068, .064, .97, .17, .10, 1.02, 1.10, 1.16, 4.0, 22, 17, 2.8, .98, true, 'Strict Elder codex stances trade sprint agility for crushing ceremonial poise.'],
  last_clan_gb_predator: ['last_survivor_93', 5, .046, .056, .87, .13, .09, .91, 1.07, 1.10, 3.2, 18, 19, 2.2, 1.06, false, 'Relentless 1993 survivor spear chains demand stamina discipline against hives.'],
  jaguar_warrior_predator: ['jaguar_initiate_94', 5, .044, .054, .85, .13, .09, .89, 1.06, 1.11, 3.1, 18, 20, 2.1, 1.07, false, 'Classic 1994 Golgotha corridor speed sacrifices poise against heavy slams.'],
  mkx_predator: ['mkx_kombatant', 5, .042, .052, .84, .12, .08, .88, 1.08, 1.13, 3.3, 19, 20, 2.2, 1.08, false, 'Kombat variations chain fast wristblade juggles and low-snag traps with high stamina demand.'],
  kwei_predator: ['badlands_mentor', 4, .056, .060, .92, .15, .09, .96, 1.07, 1.12, 3.6, 20, 18, 2.5, 1.02, true, 'Disciplined Badlands mentor spear arcs prioritize guard break and steady poise.'],
  lava_planet_predator: ['volcanic_juggernaut', 4, .066, .064, .97, .17, .10, 1.02, 1.11, 1.16, 4.0, 22, 17, 2.8, .98, true, 'Magma-tempered thermal armor anchors devastating wide cleaves at slower sprint speed.'],
  viper_predator: ['serpentine_striker', 5, .040, .050, .82, .12, .08, .86, 1.05, 1.10, 3.0, 17, 21, 2.0, 1.09, false, 'Venom-fanged lunge cadence overwhelms flanks with minimal heavy-armor bulk.'],
  cracked_tusk_predator: ['cracked_tusk_veteran', 4, .058, .060, .93, .15, .10, .97, 1.08, 1.14, 3.7, 21, 18, 2.6, 1.01, true, 'Battle-scarred tusk veteran trades dash burst for armored halberd sweep stability.'],
  ghost_predator: ['spectral_phantom', 5, .040, .050, .81, .11, .08, .85, 1.04, 1.10, 3.0, 17, 21, 2.0, 1.10, false, 'Translucent stealth optics excel at rapid flanking slashes with fragile guard poise.'],
  scavage_predator: ['bone_reaver', 4, .064, .062, .96, .16, .10, 1.00, 1.10, 1.15, 3.9, 22, 17, 2.7, .99, true, 'Savage bone-jaw cleaves stagger crowds brutally with heavy recovery frames.'],
  spiked_tail_predator: ['biomech_gunner', 4, .054, .058, .90, .14, .09, .94, 1.06, 1.12, 3.5, 19, 19, 2.4, 1.03, false, 'Dual shoulder plasma mounts and spiked armor balance ranged salvoes with mid-range thrusts.'],
  extinction_hunter_predator: ['lv742_marksman', 4, .050, .056, .88, .13, .09, .92, 1.05, 1.09, 3.3, 18, 19, 2.3, 1.05, false, 'LV-742 ranged optics prioritize clean standoff volleys over heavy close-range armor.'],
  hashori_predator: ['widow_clan_duelist', 5, .042, .052, .83, .12, .08, .87, 1.07, 1.12, 3.2, 18, 20, 2.2, 1.08, false, 'Widow Clan katana footwork chains relentless pressure with lean poise.'],
  renegade_predator: ['renegade_raider', 4, .056, .058, .91, .15, .09, .95, 1.08, 1.13, 3.6, 20, 18, 2.5, 1.02, true, 'Heavy double-blade breaches punish staggered lines at higher stamina cost.'],
  shesh_kuk_predator: ['hish_commander', 4, .062, .062, .95, .16, .10, .99, 1.09, 1.15, 3.8, 21, 17, 2.6, 1.00, true, 'Hish-Qu-Ten pack leader swings wide ceremonial scythes with commanding stability.'],
  shorty_predator: ['rival_brawler', 5, .044, .054, .85, .13, .09, .89, 1.06, 1.11, 3.1, 18, 20, 2.1, 1.07, false, 'Compact fierce slashes overwhelm flanks quickly while leaving narrow parry windows.'],
  skinner_predator: ['clanless_flayer', 5, .046, .056, .87, .14, .09, .91, 1.09, 1.14, 3.4, 19, 19, 2.3, 1.06, false, 'Relentless Bad Blood flaying strikes trade defensive discipline for brutal bleed pressure.'],
  tichinde_predator: ['rebel_young_blood', 4, .052, .058, .89, .14, .09, .93, 1.06, 1.11, 3.4, 19, 19, 2.3, 1.04, false, 'Reckless spear thrusts open wide gaps in swarms at the cost of recovery frames.'],
  predator_archie_crossover: ['riverdale_wild_hunt', 5, .046, .054, .86, .13, .09, .90, 1.05, 1.10, 3.2, 18, 19, 2.2, 1.06, false, 'Unpredictable crossover disc combos balance agile retreats with flashy finishers.'],
  lost_tribe_guardian: ['lost_guardian_bulwark', 4, .062, .062, .94, .16, .10, .98, 1.08, 1.14, 3.7, 21, 18, 2.5, 1.01, true, 'Heavy Lost Tribe guardian stances sacrifice sprint agility for staunch poise.'],
  lost_tribe_warrior: ['ram_cleaver', 4, .066, .064, .96, .17, .10, 1.01, 1.09, 1.16, 3.9, 22, 17, 2.7, 1.00, true, 'Horned-mask war axe cleaves leave brief rear flanks open on heavy finishers.'],
  lost_tribe_boar: ['boar_juggernaut', 3, .086, .076, 1.08, .19, .11, 1.12, 1.10, 1.20, 4.4, 24, 15, 3.1, .95, true, 'Crushing broadsword rams demand deliberate recovery spacing.'],
  lost_tribe_shaman: ['shaman_ritualist', 5, .048, .056, .88, .14, .09, .91, 1.06, 1.10, 3.2, 18, 20, 2.2, 1.05, false, 'Curved ceremonial sickle arcs favor nimble spacing over direct brawling.'],
  lost_tribe_snake: ['shadow_serpent', 5, .040, .050, .82, .12, .08, .86, 1.04, 1.10, 2.9, 16, 21, 2.0, 1.09, false, 'Rapid nocturnal alley strikes trade armor poise for hit-and-fade speed.'],
  lost_tribe_stalker: ['lost_stalker_tracker', 5, .046, .055, .86, .13, .09, .90, 1.05, 1.09, 3.1, 17, 20, 2.2, 1.06, false, 'Methodical thermal ambush loops rely on stamina discipline in crowds.'],
  lost_tribe_armored: ['borg_ironclad', 3, .090, .078, 1.12, .20, .12, 1.16, 1.11, 1.21, 4.6, 26, 15, 3.2, .94, true, 'Reinforced Lost Tribe plating slows dodge cadence during heavy combos.'],
  lost_tribe_scout: ['lost_scout_marksman', 5, .040, .050, .80, .11, .08, .84, 1.02, 1.06, 2.8, 15, 22, 1.9, 1.11, false, 'Long-range recon agility carries lighter close-quarters hyperarmor.'],
  kalakta_elder_predator: ['elder_677_strategist', 4, .064, .064, .95, .17, .10, 1.00, 1.12, 1.18, 4.0, 22, 17, 2.7, .99, true, 'Commanding 677th Clan Elder swings expend high stamina on crowd sweeps.'],
  yaquita_wounded_predator: ['repulsor_harrier', 5, .042, .052, .82, .12, .08, .86, 1.06, 1.11, 2.9, 16, 21, 2.0, 1.10, false, 'Hover-rig mobility dominates ranged angles but avoids prolonged heavy tanking.'],
  ny_ytap_battlemaster_predator: ['rift_battlemaster', 4, .066, .064, .96, .17, .10, 1.02, 1.13, 1.17, 4.0, 22, 17, 2.7, .98, true, 'LV-363 Battlemaster halberd drills commit firmly into heavy arcs.'],
  wakanda_prince_predator: ['vibranium_duelist', 5, .044, .054, .85, .13, .09, .89, 1.07, 1.14, 3.2, 18, 20, 2.2, 1.07, false, 'Agile vibranium-prosthetic counters demand clean parry timing.'],
  njohrr_badlands_predator: ['badlands_patriarch', 3, .092, .080, 1.12, .20, .12, 1.16, 1.13, 1.24, 4.6, 26, 15, 3.3, .94, true, 'Relentless Genna patriarch greatsword swings leave wide recovery frames.'],
  claw_avp2010_predator: ['bg386_claw_striker', 5, .042, .054, .84, .12, .09, .88, 1.06, 1.13, 3.1, 18, 20, 2.1, 1.08, false, 'Relentless BG-386 dual wristblade flurries trade guard poise for bleed tempo.'],
  overkill_predator: ['overkill_ordnance', 3, .094, .082, 1.14, .21, .12, 1.18, 1.12, 1.23, 4.8, 27, 14, 3.4, .93, true, 'Heavy dual-caster ordnance kit carries slower recovery on melee finishers.'],
  sister_midnight_predator: ['midnight_assassin', 5, .038, .048, .79, .10, .08, .84, 1.05, 1.12, 2.8, 16, 21, 2.0, 1.11, false, 'Shadow-cloak assassination strings trade heavy stagger for unmatched speed.']
};

export const EXTENDED_HUNTER_COMBAT_STYLES = Object.freeze({
  ...makeStyleMap(extendedStyles),
  ...EXPANDED_YAUTJA_COMBAT_STYLES_V93
});

export const hunterCombatStyle = characterId =>
  (typeof characterId === 'string' && Object.hasOwn(EXTENDED_HUNTER_COMBAT_STYLES, characterId)
    ? EXTENDED_HUNTER_COMBAT_STYLES[characterId]
    : null) ??
  (typeof characterId === 'string' && Object.hasOwn(HUNTER_COMBAT_STYLES, characterId)
    ? HUNTER_COMBAT_STYLES[characterId]
    : null) ??
  HUNTER_COMBAT_STYLES.jungle_hunter;
