/* Reference-scoped kits. They restrict equipment; game statistics and moves
 * remain adaptations, and a licensed photograph is not a film-prop scan. */
import { resolveHunterSkin } from './hunterSkins.js';
import { EXPANDED_YAUTJA_ARSENAL_PROFILES_V93 } from './YautjaBaseExpandedHunters.js';
const freeze = value => { for (const item of Object.values(value)) if (item && typeof item === 'object') freeze(item); return Object.freeze(value); };

export const HUNTER_WEAPON_PROFILES = freeze({
  wristblades: { damage: 1, reach: 3.8, timing: 1 },
  combistick: { damage: 1.05, reach: 5.4, timing: 1.15 },
  katana: { damage: 1.15, reach: 4.2, timing: .9 },
  alpha_sickle: { damage: 1.2, reach: 4.4, timing: 1.1 },
  viking_axe: { damage: 1.4, reach: 4.5, timing: 1.5 },
  smart_disc: { damage: 1.1, reach: 4.8, timing: 1, projectileDamage: 340, projectileRange: 32, cooldown: 3.2 },
  shuriken: { damage: 1.05, reach: 4.2, timing: .85, projectileDamage: 550, projectileRange: 32, cooldown: 4 },
  compound_bow: { damage: .9, reach: 4.6, timing: 1, projectileDamage: 520, projectileRange: 136.4, cooldown: 4.2 },
  plasma_whip: { damage: 1.1, reach: 5.8, timing: 1.2 },
  crossbow: { damage: .85, reach: 3.5, timing: 1.1, cooldown: .8 },
  broadsword: { damage: 1.32, reach: 4.9, timing: 1.28 },
  nanovibronic_disc: { damage: 1.18, reach: 4.8, timing: .95, projectileDamage: 410, projectileRange: 36, cooldown: 3.0 },
  // v93.0 — Complete Yautja_Base @ 32018b8 Arsenal (+18 playable weapons -> 30 total)
  elder_sword: { damage: 1.24, reach: 4.6, timing: .95 },
  dual_swords: { damage: 1.16, reach: 4.1, timing: .78 },
  yautja_sword: { damage: 1.28, reach: 4.7, timing: 1.02 },
  single_scythe: { damage: 1.26, reach: 4.8, timing: 1.08 },
  maul: { damage: 1.34, reach: 5.0, timing: 1.25 },
  glaive: { damage: 1.22, reach: 6.0, timing: 1.22 },
  trident: { damage: 1.26, reach: 5.7, timing: 1.2 },
  norse_hammer: { damage: 1.52, reach: 4.8, timing: 1.58 },
  war_club: { damage: 1.44, reach: 4.6, timing: 1.42 },
  shock_gauntlet: { damage: 1.18, reach: 4.3, timing: .94 },
  speargun: { damage: .92, reach: 3.6, timing: 1.05, projectileDamage: 480, projectileRange: 64, cooldown: 2.2 },
  plasma_pistol: { damage: .88, reach: 3.4, timing: .9, projectileDamage: 320, projectileRange: 44, cooldown: 1.4 },
  netgun: { damage: .78, reach: 3.5, timing: 1.1, projectileDamage: 190, projectileRange: 34, cooldown: 4.5, snareDuration: 3.5 },
  energy_flechette: { damage: .94, reach: 3.6, timing: .88, projectileDamage: 360, projectileRange: 48, cooldown: 2.0 },
  eye_of_ra: { damage: .96, reach: 3.8, timing: 1.15, projectileDamage: 540, projectileRange: 58, cooldown: 3.4 },
  engineer_gun: { damage: 1.05, reach: 4.0, timing: 1.35, projectileDamage: 680, projectileRange: 72, cooldown: 4.2 },
  dual_blazer: { damage: .98, reach: 3.8, timing: 1.12, projectileDamage: 460, projectileRange: 52, cooldown: 2.8 },
  burner_rifle: { damage: .95, reach: 4.0, timing: 1.1, projectileDamage: 420, projectileRange: 30, cooldown: 2.6, burnDps: 85 },
  // Alternative versions, original to this game: the parent's moves and sounds, another shape and a trade.
  // Each one gains somewhere and pays elsewhere; none belongs to a reference kit, so faithful mode keeps them out.
  combistick_crescent: { parent: 'combistick', damage: 1.2, reach: 4.8, timing: 1.32 },
  yautja_sword_serrated: { parent: 'yautja_sword', damage: 1.46, reach: 5.0, timing: 1.3 },
  viking_axe_bearded: { parent: 'viking_axe', damage: 1.18, reach: 4.0, timing: 1.14 },
  war_club_skull: { parent: 'war_club', damage: 1.6, reach: 4.1, timing: 1.6 },
  smart_disc_saw: { parent: 'smart_disc', damage: 1.18, reach: 4.2, timing: 1.05, projectileDamage: 440, projectileRange: 24, cooldown: 4.4 },
  shuriken_triple: { parent: 'shuriken', damage: .95, reach: 3.9, timing: .75, projectileDamage: 390, projectileRange: 26, cooldown: 2.7 },
  compound_bow_recurve: { parent: 'compound_bow', damage: .88, reach: 4.0, timing: .88, projectileDamage: 350, projectileRange: 74, cooldown: 2.7 },
  plasma_pistol_heavy: { parent: 'plasma_pistol', damage: 1.05, reach: 3.9, timing: 1.15, projectileDamage: 470, projectileRange: 30, cooldown: 2 }
});
/** The weapon whose moves, sounds and cooldown slot an alternative reuses; any other id is its own base. */
export const baseWeaponId = id => HUNTER_WEAPON_PROFILES[id]?.parent ?? id;

export const HUNTER_WEAPON_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'blades', label: 'LAMES & MÊLÉE RAPIDE', items: Object.freeze(['wristblades', 'katana', 'elder_sword', 'dual_swords', 'yautja_sword', 'single_scythe', 'alpha_sickle', 'shock_gauntlet']) }),
  Object.freeze({ id: 'heavy', label: 'ARMES D’HAST & LOURDES', items: Object.freeze(['combistick', 'glaive', 'trident', 'broadsword', 'maul', 'viking_axe', 'norse_hammer', 'war_club', 'plasma_whip']) }),
  Object.freeze({ id: 'thrown', label: 'DISQUES, SHURIKENS & ARCS', items: Object.freeze(['smart_disc', 'nanovibronic_disc', 'shuriken', 'compound_bow', 'crossbow']) }),
  Object.freeze({ id: 'ranged', label: 'ARMES À DISTANCE & PLASMA', items: Object.freeze(['speargun', 'plasma_pistol', 'netgun', 'energy_flechette', 'eye_of_ra', 'engineer_gun', 'dual_blazer', 'burner_rifle']) }),
  Object.freeze({ id: 'alternative', label: 'VERSIONS ALTERNATIVES · CRÉATIONS', items: Object.freeze(Object.keys(HUNTER_WEAPON_PROFILES).filter(id => HUNTER_WEAPON_PROFILES[id].parent)) })
]);
const PHG = 'https://predator.illfonic.com/the-predator/';
const profile = (continuity, weapons, gadgets, ranged, sourceUrls, defaults) => ({ continuity, weapons, gadgets, ranged, sourceUrls, defaults,
  evidence: 'licensed visual reference or documented game equipment; not an exhaustive scene inventory', fidelity1to1Verified: false });
export const HUNTER_ARSENAL_PROFILES = freeze({
  jungle_hunter: profile('Predator (1987)', ['wristblades', 'plasma_caster', 'audio_lure'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/products/predator-ultimate-jungle-hunter-7-scale-action-figure'], { primary: 'wristblades', secondary: 'wristblades', gadgets: ['medicomp', 'nuke'] }),
  city_hunter: profile('Predator 2 — Los Angeles 1997', ['wristblades', 'combistick', 'smart_disc', 'netgun', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/shipping-this-week-predator-2-ultimate-city-hunter-action-figure'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  wolf_predator: profile('AVP: Requiem (2007)', ['wristblades', 'combistick', 'shuriken', 'plasma_whip', 'plasma_caster', 'dual_caster', 'plasma_pistol'], ['medicomp', 'acid_solvent', 'mines'], 'dual_caster',
    ['https://www.prime1studio.com/avpr-wolf-predator/REMAVP-01DXS.html'], { primary: 'wristblades', secondary: 'plasma_whip', gadgets: ['medicomp', 'acid_solvent'] }),
  feral_predator: profile('Prey — Northern Great Plains 1719', ['wristblades', 'combistick', 'crossbow', 'feral_shield'], ['medicomp', 'feral_shield'], 'crossbow',
    ['https://www.prime1studio.com/fp-feral-predator/MMPR-07DXS.html', 'https://store.necaonline.com/collections/pre-orders/products/prey-ultramate-feral-predator-7-inch-scale-action-figure'], { primary: 'wristblades', secondary: 'crossbow', gadgets: ['medicomp', 'feral_shield'] }),
  alpha_predator: profile('Predator: Hunting Grounds — game adaptation', ['wristblades', 'alpha_sickle', 'compound_bow', 'plasma_caster', 'smart_disc', 'combistick'], ['medicomp', 'bear_trap', 'mines'], 'plasma_caster', [PHG, 'https://blog.playstation.com/2020/07/17/july-free-update-comes-to-predator-hunting-grounds/'], { primary: 'alpha_sickle', secondary: 'compound_bow', gadgets: ['medicomp', 'bear_trap'] }),
  samurai_predator: profile('Predator: Hunting Grounds — game adaptation', ['wristblades', 'katana', 'smart_disc', 'combistick', 'plasma_caster'], ['medicomp', 'bear_trap', 'mines'], 'plasma_caster', [PHG, 'https://predator.illfonic.com/'], { primary: 'katana', secondary: 'smart_disc', gadgets: ['medicomp', 'bear_trap'] }),
  viking_predator: profile('Predator: Hunting Grounds — game adaptation', ['wristblades', 'viking_axe', 'smart_disc', 'combistick', 'plasma_caster'], ['medicomp', 'bear_trap', 'mines'], 'plasma_caster', [PHG, 'https://predator.illfonic.com/'], { primary: 'viking_axe', secondary: 'smart_disc', gadgets: ['medicomp', 'bear_trap'] }),
  scar_predator: profile('Alien vs. Predator (2004) / Hunting Grounds', ['wristblades', 'combistick', 'shuriken', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://forum.predator.illfonic.com/t/hunting-party-dlc-pack-3/29879'], { primary: 'combistick', secondary: 'shuriken', gadgets: ['medicomp', 'nuke'] }),
  celtic_predator: profile('Alien vs. Predator (2004) / Hunting Grounds', ['wristblades', 'combistick', 'smart_disc', 'netgun', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://forum.predator.illfonic.com/t/hunting-party-dlc-pack-3/29879'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'bear_trap'] }),
  chopper_predator: profile('Alien vs. Predator (2004) / Hunting Grounds', ['wristblades', 'katana', 'shuriken', 'combistick', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://forum.predator.illfonic.com/t/hunting-party-dlc-pack-3/29879'], { primary: 'wristblades', secondary: 'shuriken', gadgets: ['medicomp', 'bear_trap'] }),
  berserker_predator: profile('Predators (2010) / Hunting Grounds', ['wristblades', 'alpha_sickle', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://blog.playstation.com/2021/12/15/predator-hunting-grounds-introduces-the-hunting-party/'], { primary: 'wristblades', secondary: 'wristblades', gadgets: ['medicomp', 'mines'] }),
  tracker_predator: profile('Predators (2010) — adaptation de chasse', ['wristblades', 'combistick', 'plasma_whip', 'plasma_caster'], ['bear_trap', 'mines', 'medicomp'], 'plasma_caster',
    ['https://blog.playstation.com/2021/12/15/predator-hunting-grounds-introduces-the-hunting-party/'], { primary: 'wristblades', secondary: 'plasma_whip', gadgets: ['bear_trap', 'mines'] }),
  falconer_predator: profile('Predators (2010) / Hunting Grounds', ['wristblades', 'katana', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://blog.playstation.com/2021/12/15/predator-hunting-grounds-introduces-the-hunting-party/'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  ahab_predator: profile('Fire and Stone — Dark Horse / NECA', ['wristblades', 'combistick', 'smart_disc', 'compound_bow', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/san-diego-comic-con/sdcc-feature-friday-4-exclusive-fire-and-stone-ahab-predator-action-figure'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  scarface_predator: profile('Predator: Concrete Jungle (2005) — adaptation', ['wristblades', 'combistick', 'smart_disc', 'shuriken', 'plasma_whip', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/behind-the-scenes/closer-look-video-game-appearance-ultimate-scarface-predator'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  dek_predator: profile('Predator: Badlands (2025) — adaptation', ['wristblades', 'combistick', 'compound_bow', 'crossbow', 'feral_shield'], ['medicomp', 'feral_shield', 'bear_trap'], 'crossbow',
    ['https://thewaltdisneycompany.com/news/predator-badlands/'], { primary: 'combistick', secondary: 'compound_bow', gadgets: ['medicomp', 'feral_shield'] }),
  classic_predator: profile('Predators (2010) — Classic Predator', ['wristblades', 'plasma_caster', 'audio_lure'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://en.wikipedia.org/wiki/Predators_(2010_film)'], { primary: 'wristblades', secondary: 'wristblades', gadgets: ['medicomp', 'nuke'] }),
  fugitive_predator: profile('The Predator (2018) — Fugitive Predator', ['wristblades', 'shuriken', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://en.wikipedia.org/wiki/The_Predator_(film)'], { primary: 'wristblades', secondary: 'shuriken', gadgets: ['medicomp', 'mines'] }),
  greyback_elder_predator: profile('Predator 2 (1990) / Predator: 1718 — Elder Greyback', ['wristblades', 'katana', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits', 'https://store.necaonline.com/blogs/toy-fair/toy-fair-2018-day-2-reveals-action-figures-from-aliens-series-13-alien-vs-predator-arcade-more'], { primary: 'katana', secondary: 'combistick', gadgets: ['medicomp', 'nuke'] }),
  elder_avp_predator: profile('Alien vs. Predator (2004) — Antarctic Elder', ['wristblades', 'combistick', 'shuriken', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://www.imdb.com/title/tt0370263/plotsummary/'], { primary: 'combistick', secondary: 'shuriken', gadgets: ['medicomp', 'nuke'] }),
  dark_predator: profile('Aliens vs. Predator (2010) — Dark', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Dark'], { primary: 'wristblades', secondary: 'combistick', gadgets: ['medicomp', 'mines'] }),
  kok_pilot_predator: profile('Predator: Killer of Killers (2025) — segment aérien', ['wristblades', 'combistick', 'smart_disc', 'netgun', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://www.20thcenturystudios.com/movies/predator-killer-of-killers'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  broken_tusk_predator: profile('Aliens vs. Predator (Dark Horse 1989) — Broken Tusk / Dachande', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/shipping-this-week-predator-series-18-aliens-ultimate-warriors-chucky-body-knocker-and-ultimate-chucky-restock-1'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  enforcer_predator: profile('Predator: Bad Blood (Dark Horse / NECA) — Enforcer', ['wristblades', 'combistick', 'smart_disc', 'shuriken', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/shipping-this-week-nightmare-on-elm-street-accessory-set-ultimate-bad-blood-enforcer-predator-2-pack-1'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  bad_blood_predator: profile('Predator: Bad Blood (Dark Horse / NECA) — Bad Blood', ['wristblades', 'alpha_sickle', 'combistick', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/shipping-this-week-nightmare-on-elm-street-accessory-set-ultimate-bad-blood-enforcer-predator-2-pack-1'], { primary: 'alpha_sickle', secondary: 'combistick', gadgets: ['medicomp', 'bear_trap'] }),
  prince_predator: profile('Aliens versus Predator 2 (2001) — Prince', ['wristblades', 'combistick', 'smart_disc', 'netgun', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Prince'], { primary: 'wristblades', secondary: 'combistick', gadgets: ['medicomp', 'mines'] }),
  upgrade_predator: profile('The Predator (2018) — Upgrade Predator (adaptation jouable)', ['wristblades', 'alpha_sickle', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://en.wikipedia.org/wiki/The_Predator_(film)'], { primary: 'wristblades', secondary: 'alpha_sickle', gadgets: ['medicomp', 'mines'] }),
  kok_viking_hunter: profile('Predator: Killer of Killers (2025) — segment viking (841)', ['wristblades', 'viking_axe', 'combistick', 'crossbow', 'feral_shield'], ['medicomp', 'feral_shield', 'bear_trap'], 'crossbow',
    ['https://www.20thcenturystudios.com/movies/predator-killer-of-killers'], { primary: 'viking_axe', secondary: 'combistick', gadgets: ['medicomp', 'feral_shield'] }),
  kok_samurai_hunter: profile('Predator: Killer of Killers (2025) — segment japonais (1609)', ['wristblades', 'katana', 'shuriken', 'compound_bow', 'crossbow'], ['medicomp', 'bear_trap'], 'crossbow',
    ['https://www.20thcenturystudios.com/movies/predator-killer-of-killers'], { primary: 'katana', secondary: 'shuriken', gadgets: ['medicomp', 'bear_trap'] }),
  stalker_kenner_predator: profile('Kenner Tribute / NECA Series 16 — Stalker Predator', ['wristblades', 'combistick', 'smart_disc', 'compound_bow', 'plasma_caster'], ['medicomp', 'mines', 'bear_trap'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/closer-look-predator-series-16-action-figures-a-kenner-tribute'], { primary: 'combistick', secondary: 'compound_bow', gadgets: ['medicomp', 'bear_trap'] }),
  cleopatra_predator: profile('Predator: Hunting Grounds — Cleopatra Predator', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'bear_trap', 'mines'], 'plasma_caster',
    [PHG], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'bear_trap'] }),
  anubis_predator: profile('Predator: Hunting Grounds — Anubis Predator', ['wristblades', 'alpha_sickle', 'combistick', 'plasma_caster'], ['medicomp', 'mines', 'bear_trap'], 'plasma_caster',
    [PHG], { primary: 'alpha_sickle', secondary: 'combistick', gadgets: ['medicomp', 'mines'] }),
  valkyrie_predator: profile('Predator: Hunting Grounds — Valkyrie Predator', ['wristblades', 'viking_axe', 'compound_bow', 'smart_disc', 'plasma_caster'], ['medicomp', 'bear_trap', 'mines'], 'plasma_caster',
    [PHG], { primary: 'viking_axe', secondary: 'compound_bow', gadgets: ['medicomp', 'bear_trap'] }),
  pirate_predator: profile('Predator: Hunting Grounds — Pirate Predator', ['wristblades', 'katana', 'netgun', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    [PHG], { primary: 'katana', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  lord_predator: profile('Aliens vs. Predator (2010) — Lord (BG-386)', ['wristblades', 'combistick', 'smart_disc', 'shuriken', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Lord'], { primary: 'combistick', secondary: 'shuriken', gadgets: ['medicomp', 'nuke'] }),
  big_mama_predator: profile('AVP: Deadliest of the Species (Dark Horse) — Big Mama', ['wristblades', 'alpha_sickle', 'combistick', 'shuriken', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Big_Mama'], { primary: 'alpha_sickle', secondary: 'shuriken', gadgets: ['medicomp', 'nuke'] }),
  bionic_predator: profile('Predator: Hunting Grounds — Bionic Predator', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    [PHG], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  emissary_predator: profile('Predator: Hunting Grounds — Emissary Predator', ['wristblades', 'combistick', 'shuriken', 'plasma_caster'], ['medicomp', 'mines', 'bear_trap'], 'plasma_caster',
    [PHG], { primary: 'combistick', secondary: 'shuriken', gadgets: ['medicomp', 'mines'] }),
  oni_predator: profile('Predator: Hunting Grounds — Oni Predator', ['wristblades', 'katana', 'shuriken', 'compound_bow', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    [PHG], { primary: 'katana', secondary: 'shuriken', gadgets: ['medicomp', 'bear_trap'] }),
  hornhead_predator: profile('AVP: Life and Death (Dark Horse) — Hornhead', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Hornhead'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  lasershot_predator: profile('Kenner Tribute / NECA — Lasershot Clan Leader', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/closer-look-lasershot-predator'], { primary: 'wristblades', secondary: 'combistick', gadgets: ['medicomp', 'mines'] }),
  capcom_warrior_predator: profile('Alien vs. Predator (Capcom Arcade 1994) — Predator Warrior', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Predator_Warrior_(Capcom)'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  ancient_primal_predator: profile('AvP2: Primal Hunt (2002) — Ancient Predator', ['wristblades', 'combistick', 'smart_disc', 'netgun', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Ancient_Predator_(Primal_Hunt)'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  vanguard_extinction_predator: profile('AvP: Extinction (2003) — Predator Vanguard', ['wristblades', 'alpha_sickle', 'combistick', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'], { primary: 'alpha_sickle', secondary: 'combistick', gadgets: ['medicomp', 'mines'] }),
  blazer_extinction_predator: profile('AvP: Extinction (2003) — Military Blazer', ['wristblades', 'combistick', 'plasma_caster', 'dual_caster'], ['medicomp', 'mines'], 'dual_caster',
    ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'], { primary: 'wristblades', secondary: 'combistick', gadgets: ['medicomp', 'mines'] }),
  hydra_extinction_predator: profile('AvP: Extinction (2003) — Military Hydra', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines', 'bear_trap'], 'plasma_caster',
    ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  amazon_predator: profile('Predator: Hunting Grounds — Amazon Predator', ['wristblades', 'compound_bow', 'combistick', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    [PHG], { primary: 'wristblades', secondary: 'compound_bow', gadgets: ['medicomp', 'bear_trap'] }),
  witch_predator: profile('Predator: Hunting Grounds — Witch Predator', ['wristblades', 'katana', 'alpha_sickle', 'shuriken', 'plasma_caster'], ['medicomp', 'mines', 'bear_trap'], 'plasma_caster',
    [PHG], { primary: 'katana', secondary: 'shuriken', gadgets: ['medicomp', 'mines'] }),
  spartan_predator: profile('Aliens vs. Predator (2010) — Spartan (Ancien de BG-386)', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Spartan'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  smiley_predator: profile('AVP: Civilized Beasts (Dark Horse) — Smiley', ['wristblades', 'combistick', 'shuriken', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Smiley'], { primary: 'wristblades', secondary: 'combistick', gadgets: ['medicomp', 'nuke'] }),
  top_knot_predator: profile('AVP: War / Cycle Machiko (Dark Horse) — Top-Knot', ['wristblades', 'katana', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Top-Knot'], { primary: 'katana', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  exiled_predator: profile('Predator: Hunting Grounds — Exiled Predator', ['wristblades', 'alpha_sickle', 'compound_bow', 'smart_disc', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    [PHG], { primary: 'alpha_sickle', secondary: 'compound_bow', gadgets: ['medicomp', 'bear_trap'] }),
  jotun_predator: profile('Predator: Hunting Grounds — Jotun Predator', ['wristblades', 'viking_axe', 'combistick', 'plasma_caster'], ['medicomp', 'bear_trap', 'mines'], 'plasma_caster',
    [PHG], { primary: 'viking_axe', secondary: 'combistick', gadgets: ['medicomp', 'bear_trap'] }),
  hive_wars_predator: profile('Kenner Tribute / NECA — Hive Wars Predator', ['wristblades', 'combistick', 'smart_disc', 'shuriken', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/hive-wars-predator'], { primary: 'combistick', secondary: 'shuriken', gadgets: ['medicomp', 'mines'] }),
  long_spear_predator: profile('Predator: Concrete Jungle (2005) — Long Spear', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Long_Spear'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  swift_knife_predator: profile('Predator: Concrete Jungle (2005) — Swift Knife', ['wristblades', 'katana', 'shuriken', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Swift_Knife'], { primary: 'wristblades', secondary: 'shuriken', gadgets: ['medicomp', 'mines'] }),
  gladiator_phg_predator: profile('Predator: Hunting Grounds — Gladiator Predator', ['wristblades', 'combistick', 'viking_axe', 'plasma_caster'], ['medicomp', 'feral_shield', 'bear_trap'], 'plasma_caster',
    [PHG], { primary: 'combistick', secondary: 'viking_axe', gadgets: ['medicomp', 'feral_shield'] }),
  capcom_hunter_predator: profile('Alien vs. Predator (Capcom Arcade 1994) — Predator Hunter', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Predator_Hunter_(Capcom)'], { primary: 'wristblades', secondary: 'combistick', gadgets: ['medicomp', 'nuke'] }),
  nightstorm_predator: profile('Kenner Tribute / NECA — Nightstorm Predator', ['wristblades', 'alpha_sickle', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/nightstorm-predator'], { primary: 'alpha_sickle', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  spear_master_extinction_predator: profile('AvP: Extinction (2003) — Spear Master', ['wristblades', 'combistick', 'shuriken', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'], { primary: 'combistick', secondary: 'shuriken', gadgets: ['medicomp', 'mines'] }),
  brawler_extinction_predator: profile('AvP: Extinction (2003) — Brawler', ['wristblades', 'alpha_sickle', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'], { primary: 'wristblades', secondary: 'alpha_sickle', gadgets: ['medicomp', 'mines'] }),
  disc_master_extinction_predator: profile('AvP: Extinction (2003) — Disc Master', ['wristblades', 'smart_disc', 'shuriken', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  stalker_extinction_predator: profile('AvP: Extinction (2003) — Stalker', ['wristblades', 'combistick', 'compound_bow', 'plasma_caster'], ['medicomp', 'bear_trap', 'mines'], 'plasma_caster',
    ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'], { primary: 'combistick', secondary: 'compound_bow', gadgets: ['medicomp', 'bear_trap'] }),
  exalted_phg_predator: profile('Predator: Hunting Grounds — Exalted Predator', ['wristblades', 'katana', 'combistick', 'shuriken', 'plasma_caster'], ['medicomp', 'bear_trap', 'mines'], 'plasma_caster',
    [PHG], { primary: 'katana', secondary: 'shuriken', gadgets: ['medicomp', 'bear_trap'] }),
  captured_phg_predator: profile('Predator: Hunting Grounds — Captured Predator', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    [PHG], { primary: 'wristblades', secondary: 'combistick', gadgets: ['medicomp', 'nuke'] }),
  father_phg_predator: profile('Predator: Hunting Grounds — Father Predator (Elder)', ['wristblades', 'katana', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    [PHG], { primary: 'katana', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  last_clan_gb_predator: profile('Alien vs Predator: The Last of His Clan (Game Boy 1993)', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Alien_vs_Predator:_The_Last_of_His_Clan'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  jaguar_warrior_predator: profile('Alien vs Predator (Atari Jaguar 1994) — Young Warrior', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Alien_vs_Predator_(Atari_Jaguar)'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  mkx_predator: profile('Mortal Kombat X (2015) — Guest Predator (Hish-Qu-Ten / Warrior / Hunter)', ['wristblades', 'smart_disc', 'combistick', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://mortalkombat.fandom.com/wiki/Predator'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  kwei_predator: profile('Predator: Badlands (2025) — Kwei (Frère et mentor de Dek)', ['wristblades', 'combistick', 'shuriken', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://www.20thcenturystudios.com/movies/predator-badlands'], { primary: 'combistick', secondary: 'shuriken', gadgets: ['medicomp', 'bear_trap'] }),
  lava_planet_predator: profile('Kenner Tribute / NECA — Lava Planet Predator', ['wristblades', 'alpha_sickle', 'combistick', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/lava-planet-predator'], { primary: 'alpha_sickle', secondary: 'combistick', gadgets: ['medicomp', 'mines'] }),
  viper_predator: profile('Kenner Tribute / NECA — Viper Predator', ['wristblades', 'katana', 'shuriken', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/viper-predator'], { primary: 'wristblades', secondary: 'shuriken', gadgets: ['medicomp', 'bear_trap'] }),
  cracked_tusk_predator: profile('Kenner Tribute / NECA — Cracked Tusk Predator', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/cracked-tusk-predator'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  ghost_predator: profile('Kenner Tribute / NECA — Ghost Predator', ['wristblades', 'katana', 'shuriken', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/ghost-predator'], { primary: 'katana', secondary: 'shuriken', gadgets: ['medicomp', 'bear_trap'] }),
  scavage_predator: profile('Kenner Tribute / NECA — Scavage Predator', ['wristblades', 'alpha_sickle', 'viking_axe', 'plasma_caster'], ['medicomp', 'bear_trap', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/scavage-predator'], { primary: 'alpha_sickle', secondary: 'viking_axe', gadgets: ['medicomp', 'bear_trap'] }),
  spiked_tail_predator: profile('Kenner Tribute / NECA — Spiked Tail Predator', ['wristblades', 'combistick', 'plasma_caster', 'dual_caster'], ['medicomp', 'mines', 'nuke'], 'dual_caster',
    ['https://store.necaonline.com/blogs/news/spiked-tail-predator'], { primary: 'combistick', secondary: 'wristblades', gadgets: ['medicomp', 'mines'] }),
  extinction_hunter_predator: profile('AvP: Extinction (2003) — Predator Hunter (Ranged & Vision)', ['wristblades', 'combistick', 'compound_bow', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'], { primary: 'wristblades', secondary: 'compound_bow', gadgets: ['medicomp', 'mines'] }),
  hashori_predator: profile('The Rage War Trilogy — Hashori (Widow Clan)', ['wristblades', 'katana', 'combistick', 'shuriken', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Hashori'], { primary: 'katana', secondary: 'shuriken', gadgets: ['medicomp', 'mines'] }),
  renegade_predator: profile('Kenner Tribute / NECA — Renegade Predator', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://store.necaonline.com/blogs/news/renegade-predator'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  shesh_kuk_predator: profile('Predator: Forever Midnight — Shesh-Kuk (Hish-Qu-Ten)', ['wristblades', 'alpha_sickle', 'combistick', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Shesh-Kuk'], { primary: 'alpha_sickle', secondary: 'combistick', gadgets: ['medicomp', 'nuke'] }),
  shorty_predator: profile('AVP: War / Hunter’s Planet (Dark Horse) — Shorty (Lar’nix’va)', ['wristblades', 'combistick', 'smart_disc', 'shuriken', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Shorty'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'bear_trap'] }),
  skinner_predator: profile('Marvel Crossover (Predator vs. Spider-Man) — Skinner (Bad Blood)', ['wristblades', 'alpha_sickle', 'viking_axe', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://www.marvel.com/comics'], { primary: 'alpha_sickle', secondary: 'viking_axe', gadgets: ['medicomp', 'bear_trap'] }),
  tichinde_predator: profile('AVP: Prey (Cycle Machiko) — Tichinde', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Tichinde'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  predator_archie_crossover: profile('Archie vs. Predator (Dark Horse Crossover) — Riverdale Hunter', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://www.darkhorse.com/'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  lost_tribe_guardian: profile('Predator 2 (1990) — Lost Tribe · Guardian / Gort', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits'], { primary: 'combistick', secondary: 'smart_disc', gadgets: ['medicomp', 'nuke'] }),
  lost_tribe_warrior: profile('Predator 2 (1990) — Lost Tribe · Warrior / Ram', ['wristblades', 'viking_axe', 'combistick', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits'], { primary: 'viking_axe', secondary: 'combistick', gadgets: ['medicomp', 'bear_trap'] }),
  lost_tribe_boar: profile('Predator 2 (1990) — Lost Tribe · Boar', ['wristblades', 'broadsword', 'combistick', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits'], { primary: 'broadsword', secondary: 'combistick', gadgets: ['medicomp', 'mines'] }),
  lost_tribe_shaman: profile('Predator 2 (1990) — Lost Tribe · Shaman / Hippie', ['wristblades', 'alpha_sickle', 'combistick', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits'], { primary: 'alpha_sickle', secondary: 'combistick', gadgets: ['medicomp', 'bear_trap'] }),
  lost_tribe_snake: profile('Predator 2 (1990) — Lost Tribe · Snake / Shadow', ['wristblades', 'combistick', 'smart_disc', 'shuriken', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  lost_tribe_stalker: profile('Predator 2 (1990) — Lost Tribe · Stalker', ['wristblades', 'combistick', 'compound_bow', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits'], { primary: 'combistick', secondary: 'compound_bow', gadgets: ['medicomp', 'bear_trap'] }),
  lost_tribe_armored: profile('Predator 2 (1990) — Lost Tribe · Armored Lost / Borg', ['wristblades', 'broadsword', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits'], { primary: 'broadsword', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  lost_tribe_scout: profile('Predator 2 (1990) — Lost Tribe · Scout', ['wristblades', 'smart_disc', 'compound_bow', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://www.stanwinstonschool.com/blog/predator-2-making-the-predator-suits'], { primary: 'wristblades', secondary: 'compound_bow', gadgets: ['medicomp', 'mines'] }),
  kalakta_elder_predator: profile('The Rage War Trilogy — Kalakta (677e Clan Elder)', ['wristblades', 'broadsword', 'combistick', 'nanovibronic_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Kalakta'], { primary: 'broadsword', secondary: 'nanovibronic_disc', gadgets: ['medicomp', 'nuke'] }),
  yaquita_wounded_predator: profile('The Rage War Trilogy (Armageddon) — Yaquita (Wounded Clan)', ['wristblades', 'combistick', 'nanovibronic_disc', 'dual_caster', 'plasma_caster'], ['medicomp', 'mines'], 'dual_caster',
    ['https://avp.fandom.com/wiki/Yaquita'], { primary: 'combistick', secondary: 'nanovibronic_disc', gadgets: ['medicomp', 'mines'] }),
  ny_ytap_battlemaster_predator: profile('AVP: Rift War — Ny’ytap (Ancien Battlemaster)', ['wristblades', 'combistick', 'broadsword', 'smart_disc', 'plasma_caster'], ['medicomp', 'nuke'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Rift_War'], { primary: 'combistick', secondary: 'broadsword', gadgets: ['medicomp', 'nuke'] }),
  wakanda_prince_predator: profile('Predator vs. Black Panther — Prince Yautja de Wakanda', ['wristblades', 'combistick', 'shuriken', 'feral_shield', 'plasma_caster'], ['medicomp', 'feral_shield'], 'plasma_caster',
    ['https://www.marvel.com/comics'], { primary: 'combistick', secondary: 'shuriken', gadgets: ['medicomp', 'feral_shield'] }),
  njohrr_badlands_predator: profile('Predator: Badlands (2025) — Njohrr (Père de Dek)', ['wristblades', 'broadsword', 'combistick', 'feral_shield', 'plasma_caster'], ['medicomp', 'feral_shield', 'nuke'], 'plasma_caster',
    ['https://thewaltdisneycompany.com/news/predator-badlands/'], { primary: 'broadsword', secondary: 'combistick', gadgets: ['medicomp', 'feral_shield'] }),
  claw_avp2010_predator: profile('Aliens vs. Predator (2010) — Claw (BG-386)', ['wristblades', 'combistick', 'smart_disc', 'plasma_caster'], ['medicomp', 'mines'], 'plasma_caster',
    ['https://avp.fandom.com/wiki/Claw'], { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'mines'] }),
  overkill_predator: profile('Yautja_Base Expanded Comics — Overkill Predator', ['wristblades', 'broadsword', 'dual_caster', 'plasma_caster'], ['medicomp', 'mines', 'nuke'], 'dual_caster',
    ['https://github.com/darknigthmare/Yautja_Base'], { primary: 'broadsword', secondary: 'wristblades', gadgets: ['medicomp', 'mines'] }),
  sister_midnight_predator: profile('Yautja_Base Expanded Comics — Sister Midnight', ['wristblades', 'katana', 'shuriken', 'nanovibronic_disc', 'plasma_caster'], ['medicomp', 'bear_trap'], 'plasma_caster',
    ['https://github.com/darknigthmare/Yautja_Base'], { primary: 'katana', secondary: 'nanovibronic_disc', gadgets: ['medicomp', 'bear_trap'] }),
  ...EXPANDED_YAUTJA_ARSENAL_PROFILES_V93
});
export const ADAPTED_GADGETS = Object.freeze([
  'medicomp', 'bear_trap', 'acid_solvent', 'nuke', 'mines', 'feral_shield',
  'laser_mines', 'remote_bomb', 'sonic_mine', 'plasma_turret', 'phoenix_armor'
]);
export function resolveHunterLoadout(characterId, configuration = {}) {
  const config = configuration && typeof configuration === 'object' && !Array.isArray(configuration) ? configuration : {};
  const fidelityMode = config.fidelityMode === 'faithful' ? 'faithful' : 'adapted';
  const reference = getHunterArsenalReference(characterId);
  const strict = fidelityMode === 'faithful', allowed = strict ? reference?.weapons ?? ['wristblades'] : Object.keys(HUNTER_WEAPON_PROFILES);
  const defaults = strict ? reference?.defaults ?? { primary: 'wristblades', secondary: 'wristblades', gadgets: [] } : { primary: 'wristblades', secondary: 'smart_disc', gadgets: ['medicomp', 'bear_trap'] };
  const choose = (value, fallback) => typeof value === 'string' && Object.hasOwn(HUNTER_WEAPON_PROFILES, value) && allowed.includes(value) ? value : fallback;
  const permittedGadgets = strict ? reference?.gadgets ?? [] : ADAPTED_GADGETS;
  const requested = Array.isArray(config.gadgets) ? config.gadgets : defaults.gadgets;
  return { fidelityMode, primary: choose(config.primary, defaults.primary), secondary: choose(config.secondary, defaults.secondary),
    gadgets: [...new Set(requested.filter(id => permittedGadgets.includes(id)))].slice(0, 2),
    ranged: strict ? reference?.ranged ?? null : 'plasma_caster', skin: resolveHunterSkin(config.skin, fidelityMode), referenceKnown: reference !== null };
}

// Internal ids stay stable for saved loadouts and action guards. Display names
// distinguish the Feral bolt launcher from a bow and Wolf's whip from a caster.
export const HUNTER_EQUIPMENT_LABELS = freeze({
  wristblades: 'Lames de poignet', combistick: 'Lance télescopique Combistick',
  katana: 'Katana du Samurai (Hunting Grounds)', alpha_sickle: 'Faucille Alpha (Hunting Grounds)',
  viking_axe: 'Hache de combat Viking (Hunting Grounds)', smart_disc: 'Disque de chasse Smart-Disc',
  shuriken: 'Shuriken déployable', compound_bow: 'Arc composite Yautja',
  plasma_whip: 'Fouet segmenté de Wolf', crossbow: 'Lance-projectiles guidés du Feral',
  plasma_caster: 'Canon plasma d’épaule', dual_caster: 'Deux canons plasma d’épaule',
  plasma_pistol: 'Pistolet plasma de Wolf', netgun: 'Lance-filet', audio_lure: 'Leurre vocal',
  medicomp: 'Médicomp', bear_trap: 'Piège de chasse (Hunting Grounds)',
  acid_solvent: 'Liquide dissolvant de Wolf', nuke: 'Dispositif d’autodestruction',
  mines: 'Mines — adaptation du jeu', feral_shield: 'Bouclier rétractable du Feral',
  broadsword: 'Épée large cérémonielle Yautja', nanovibronic_disc: 'Disque nanovibronique (AVP Evolution)',
  elder_sword: 'Épée d’Ancien (Elder Sword)', dual_swords: 'Doubles épées Exalted (PHG)',
  yautja_sword: 'Épée plasma Yautja / Folding Sword', single_scythe: 'Faux de poignet étendue',
  maul: 'Maul double-lame (Concrete Jungle)', glaive: 'Glaive plasma cérémoniel',
  trident: 'Trident du Gladiateur (PHG)', norse_hammer: 'Marteau de guerre Norse (PHG)',
  war_club: 'Massue de guerre Yautja (PHG)', shock_gauntlet: 'Gantelet ultrasonique (PHG)',
  speargun: 'Harponneur Speargun / Bleeder Spears', energy_flechette: 'Fléchettes énergétiques (Primal Hunt)',
  eye_of_ra: 'Œil de Râ (Sceptre plasma PHG)', engineer_gun: 'Fusil d’Ingénieur d’Ahab',
  dual_blazer: 'Double Blazer plasma (Extinction)', burner_rifle: 'Fusil incendiaire Burner Plasma',
  laser_mines: 'Mines laser de Wolf (Trip Mines)', remote_bomb: 'Bombe télécommandée (AvP2)',
  sonic_mine: 'Mine sonique (Concrete Jungle)', plasma_turret: 'Tourelle plasma déployable',
  phoenix_armor: 'Armure Phénix (AvP Extinction)',
  combistick_crescent: 'Combistick à croissants (création)', yautja_sword_serrated: 'Grand sabre dentelé (création)',
  viking_axe_bearded: 'Hache barbue (création)', war_club_skull: 'Massue-crâne (création)',
  smart_disc_saw: 'Disque-scie (création)', shuriken_triple: 'Shuriken tri-lame (création)',
  compound_bow_recurve: 'Arc court en os (création)', plasma_pistol_heavy: 'Pistolet plasma lourd (création)'
});

export function getHunterArsenalReference(characterId) {
  return typeof characterId === 'string' && Object.hasOwn(HUNTER_ARSENAL_PROFILES, characterId)
    ? HUNTER_ARSENAL_PROFILES[characterId] : null;
}

export function hunterEquipmentLabel(id) {
  return typeof id === 'string' && Object.hasOwn(HUNTER_EQUIPMENT_LABELS, id)
    ? HUNTER_EQUIPMENT_LABELS[id] : 'Équipement non référencé';
}

/** Choices are the same implemented weapon ids accepted by the runtime resolver.
 * A source's passive equipment/ranged action is not silently made a weapon slot.
 * Each caller receives private arrays so UI edits cannot alter the source kit. */
export function getHunterLoadoutOptions(characterId, fidelityMode = 'adapted') {
  const reference = getHunterArsenalReference(characterId);
  const mode = fidelityMode === 'faithful' ? 'faithful' : 'adapted';
  const strict = mode === 'faithful';
  return {
    fidelityMode: mode, referenceKnown: reference !== null,
    continuity: reference?.continuity ?? null, sourceUrls: [...(reference?.sourceUrls ?? [])],
    weapons: Object.keys(HUNTER_WEAPON_PROFILES).filter(id => !strict || (reference?.weapons ?? ['wristblades']).includes(id)),
    gadgets: [...(strict ? reference?.gadgets ?? [] : ADAPTED_GADGETS)],
    defaults: resolveHunterLoadout(characterId, { fidelityMode: mode }),
    fidelity1to1Verified: false
  };
}

/** The character card describes its reference default, not every cross-media
 * button in adapted mode. Stats, musou and model fidelity remain independent. */
export function getHunterReferenceCard(characterId) {
  const reference = getHunterArsenalReference(characterId);
  if (!reference) return null;
  const loadout = resolveHunterLoadout(characterId, { fidelityMode: 'faithful' });
  return {
    continuity: reference.continuity, sourceUrls: [...reference.sourceUrls],
    referenceScope: 'equipment-restricted-default; not an exhaustive scene inventory',
    fidelity1to1Verified: false,
    weapons: {
      primary: hunterEquipmentLabel(loadout.primary),
      secondary: loadout.secondary === loadout.primary
        ? `Même arme : ${hunterEquipmentLabel(loadout.secondary)}` : hunterEquipmentLabel(loadout.secondary),
      special: loadout.ranged ? hunterEquipmentLabel(loadout.ranged) : 'Aucun tir dédié',
      gadgets: loadout.gadgets.map(hunterEquipmentLabel).join(' · ') || 'Aucun gadget'
    }
  };
}

// All additions remain callable in the explicit adapted kit; reference kits
// reject undocumented technologies before consuming resources or creating FX.
export const HUNTER_ACTION_EQUIPMENT = freeze({
  triggerNukeSelfDestruct: 'nuke', triggerHybridMetamorphosis: 'hybrid_mutation', consumeRoyalJelly: 'royal_jelly',
  throwCombiStick: 'combistick', throwShuriken: 'shuriken', throwSmartDisc: 'smart_disc', fireNetgun: 'netgun',
  fireFlechetteNeedler: 'speargun', triggerFlechetteVolley: 'crossbow', fireCompoundBow: 'compound_bow',
  triggerSpineWhipSlash: 'plasma_whip', triggerPowerGloveSlam: 'power_glove', triggerGauntletEMP: 'emp_mine',
  triggerPlasmaGlaive: 'glaive', performIaijutsuSlash: 'katana', deployAntiGravDisruptor: 'anti_grav',
  fireTraxNetDart: 'trax_dart', toggleWhirlShield: 'glaive', deployTripwireMine: 'mines',
  startSmartDiscRemoteGuidance: 'smart_disc', togglePlasmaFlamer: 'plasma_flamer', firePlasmaFlamer: 'plasma_flamer',
  firePlasmaPistol: 'plasma_pistol', activateCyberExosuit: 'cyber_exosuit', throwNeurotoxinCanister: 'neurotoxin',
  togglePlasmaScythe: 'plasma_scythe', performPlasmaScytheSlash: 'plasma_scythe', fireM41AGrenade: 'm41a',
  triggerScoutShipBeam: 'scout_beam', fireM77GaussRifle: 'm77_gauss', performMaulEarthshaker: 'tri_maul',
  deploySonicTrapMine: 'sonic_mine', fireSeegsonBoltGun: 'seegson_bolt', callInfiltrationDropshipBombing: 'dropship_bombing',
  fireDualPlasmaOverchargeBeam: 'dual_caster', performCombistickPoleVault: 'combistick', performCombistickCycloneWhirl: 'combistick',
  performSmartDiscMultiLock: 'smart_disc', fireBurnerHeavyPlasma: 'burner_rifle', toggleSniperPlasmaMode: 'plasma_caster', fireSniperPlasmaLance: 'plasma_caster'
});
