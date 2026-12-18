/* One Musou per playable hunter (HW-DEC-85).
 * Original gameplay adaptation: each shape follows the kit's combat style in
 * hunterCombatStyles.js, not a film scene. Values are provisional, pending playtests.
 * All damage still goes through XenomorphHorde.checkMeleeHits and the boss and
 * Bad Blood damage paths; no unit is created and every death keeps its usual
 * BattleSimulation.recordDeath route. */
import { EXPANDED_YAUTJA_MUSOU_PROFILES_V93 } from './YautjaBaseExpandedHunters.js';
const profile = (name, shape, range, damage, bossDamage, extra = {}) => Object.freeze({
  name, shape, range, damage, bossDamage,
  halfAngleDegrees: extra.halfAngleDegrees ?? 180, width: extra.width ?? 0,
  launchVelY: extra.launchVelY ?? 28, knockback: extra.knockback ?? 18, color: extra.color ?? 0x00ffff,
  morale: 20, status: 'original_gameplay_adaptation', fidelity1to1Verified: false
});

export const HUNTER_MUSOU_PROFILES = Object.freeze({
  jungle_hunter: profile('Tempête plasma', 'nova', 40, 1200, 1500),
  city_hunter: profile('Ruée urbaine', 'nova', 28, 1400, 1500, { knockback: 26, color: 0x66ccff }),
  wolf_predator: profile('Nettoyeur', 'cone', 44, 1500, 1700, { halfAngleDegrees: 35, color: 0x99ffcc, launchVelY: 18 }),
  feral_predator: profile('Charge du bouclier', 'line', 36, 1600, 1500, { width: 6, knockback: 30, color: 0xffaa44 }),
  alpha_predator: profile('Jugement de l’Ancien', 'nova', 46, 1100, 1600, { color: 0xff66ff }),
  samurai_predator: profile('Iaijutsu', 'cone', 30, 1700, 1800, { halfAngleDegrees: 50, color: 0xffffff, launchVelY: 14 }),
  viking_predator: profile('Fureur boréale', 'nova', 34, 1500, 1600, { launchVelY: 36, knockback: 24, color: 0x88bbff })
});

export const EXTENDED_HUNTER_MUSOU_PROFILES = Object.freeze({
  scar_predator: profile('Vortex de Shuriken', 'nova', 38, 1380, 1620, { knockback: 22, color: 0x33eeff }),
  celtic_predator: profile('Écrasement de Bouvetøya', 'nova', 32, 1580, 1750, { launchVelY: 34, knockback: 28, color: 0x88ccdd }),
  chopper_predator: profile('Faucheuse Cérémonielle', 'cone', 34, 1520, 1680, { halfAngleDegrees: 55, color: 0xffaa33, launchVelY: 20 }),
  berserker_predator: profile('Carnage de la Réserve', 'cone', 38, 1720, 1900, { halfAngleDegrees: 48, color: 0xff2200, launchVelY: 24, knockback: 26 }),
  tracker_predator: profile('Traque Impitoyable', 'line', 40, 1460, 1640, { width: 7, knockback: 25, color: 0xcc8844 }),
  falconer_predator: profile('Piqué du Faucon', 'line', 42, 1420, 1660, { width: 5.5, knockback: 22, color: 0x66ffaa }),
  ahab_predator: profile('Harpon des Ingénieurs', 'cone', 44, 1600, 1950, { halfAngleDegrees: 32, color: 0xeebb55, launchVelY: 22 }),
  scarface_predator: profile('Vengeance de Neonopolis', 'nova', 40, 1650, 1850, { launchVelY: 30, knockback: 27, color: 0x44aaff }),
  dek_predator: profile('Épreuve des Badlands', 'line', 38, 1500, 1720, { width: 6.5, knockback: 28, color: 0xff7733 }),
  classic_predator: profile('Revanche du Crucifié', 'nova', 39, 1440, 1680, { knockback: 24, color: 0x55ddff }),
  fugitive_predator: profile('Évasion Supersonique', 'line', 42, 1480, 1660, { width: 6, knockback: 25, color: 0x33ffcc }),
  greyback_elder_predator: profile('Décret de Greyback (1718)', 'cone', 40, 1680, 1920, { halfAngleDegrees: 46, color: 0xffcc44, launchVelY: 22 }),
  elder_avp_predator: profile('Sentence de Bouvetøya', 'nova', 44, 1620, 1880, { knockback: 26, color: 0xdd4444 }),
  dark_predator: profile('Ombre du Sarcophage', 'cone', 42, 1640, 1860, { halfAngleDegrees: 40, color: 0x9988ff, launchVelY: 20 }),
  kok_pilot_predator: profile('Piqué du Pacifique', 'line', 44, 1540, 1740, { width: 7, knockback: 26, color: 0xff9933 }),
  broken_tusk_predator: profile('Serment de Dachande', 'cone', 42, 1660, 1900, { halfAngleDegrees: 44, color: 0xf5a623, launchVelY: 22 }),
  enforcer_predator: profile('Sentence de l’Arbitre', 'line', 40, 1620, 1880, { width: 6, knockback: 25, color: 0xe2e8f0 }),
  bad_blood_predator: profile('Massacre du Renégat', 'nova', 36, 1760, 1920, { launchVelY: 32, knockback: 30, color: 0xdc2626 }),
  prince_predator: profile('Assaut de LV-1201', 'nova', 40, 1560, 1780, { knockback: 24, color: 0x22d3ee }),
  upgrade_predator: profile('Écrasement Exo-Dermique', 'nova', 38, 1820, 2050, { launchVelY: 38, knockback: 32, color: 0xef4444 }),
  kok_viking_hunter: profile('Brise-Bouclier du Fjord', 'line', 36, 1680, 1840, { width: 7.5, knockback: 30, color: 0x34d399 }),
  kok_samurai_hunter: profile('Éclair de Sengoku', 'cone', 34, 1740, 1860, { halfAngleDegrees: 52, color: 0xf43f5e, launchVelY: 16 }),
  stalker_kenner_predator: profile('Traque Phosphorescente', 'cone', 42, 1520, 1740, { halfAngleDegrees: 38, color: 0x4ade80, launchVelY: 20 }),
  cleopatra_predator: profile('Tempête Solaire du Nil', 'nova', 30, 1560, 1760, { knockback: 26, color: 0xf59e0b, launchVelY: 18 }),
  anubis_predator: profile('Jugement du Chacal', 'cone', 38, 1660, 1840, { halfAngleDegrees: 44, color: 0x9333ea, launchVelY: 20 }),
  valkyrie_predator: profile('Descente de la Valkyrie', 'line', 40, 1620, 1820, { width: 7.5, knockback: 28, color: 0x38bdf8 }),
  pirate_predator: profile('Bordée du Corsaire', 'cone', 36, 1540, 1720, { halfAngleDegrees: 54, color: 0xf97316, launchVelY: 16 }),
  lord_predator: profile('Foudre du Sarcophage de Lord', 'nova', 34, 1780, 1980, { knockback: 32, color: 0xa78bfa, launchVelY: 22 }),
  big_mama_predator: profile('Courroux de la Matriarche', 'nova', 32, 1820, 2020, { knockback: 34, color: 0xe11d48, launchVelY: 24 }),
  bionic_predator: profile('Surtension Cybernétique', 'cone', 40, 1600, 1800, { halfAngleDegrees: 42, color: 0x06b6d4, launchVelY: 18 }),
  emissary_predator: profile('Barrage de l’Émissaire', 'line', 42, 1580, 1780, { width: 7.0, knockback: 26, color: 0x84cc16 }),
  oni_predator: profile('Fureur du Démon Oni', 'cone', 34, 1720, 1900, { halfAngleDegrees: 50, color: 0xef4444, launchVelY: 18 }),
  hornhead_predator: profile('Charge du Chef Cornu', 'line', 38, 1700, 1880, { width: 8.0, knockback: 32, color: 0xd97706 }),
  lasershot_predator: profile('Verrouillage Orbital Lasershot', 'cone', 46, 1640, 1860, { halfAngleDegrees: 34, color: 0x3b82f6, launchVelY: 20 }),
  capcom_warrior_predator: profile('Cyclone d’Arcade 1994', 'nova', 32, 1680, 1860, { knockback: 30, color: 0x10b981, launchVelY: 22 }),
  ancient_primal_predator: profile('Réveil de l’Ancien de LV-1201', 'nova', 34, 1760, 1960, { knockback: 32, color: 0xf59e0b, launchVelY: 22 }),
  vanguard_extinction_predator: profile('Percée de la Vanguard', 'line', 38, 1740, 1920, { width: 8.5, knockback: 34, color: 0xd97706 }),
  blazer_extinction_predator: profile('Fournaise Double Blazer', 'cone', 44, 1660, 1880, { halfAngleDegrees: 46, color: 0xf97316, launchVelY: 18 }),
  hydra_extinction_predator: profile('Salve Multi-Verrouillage Hydra', 'cone', 46, 1620, 1840, { halfAngleDegrees: 54, color: 0x38bdf8, launchVelY: 16 }),
  amazon_predator: profile('Flèche de la Canopée', 'line', 44, 1540, 1740, { width: 6.5, knockback: 24, color: 0x22c55e }),
  witch_predator: profile('Danse Rituelle de la Sorcière', 'nova', 30, 1640, 1820, { knockback: 28, color: 0xc084fc, launchVelY: 20 }),
  spartan_predator: profile('Discipline de l’Instructeur de BG-386', 'cone', 40, 1680, 1900, { halfAngleDegrees: 42, color: 0xeab308, launchVelY: 20 }),
  smiley_predator: profile('Sourire du Crâne Xénomorphe', 'line', 38, 1660, 1860, { width: 7.0, knockback: 28, color: 0x84cc16 }),
  top_knot_predator: profile('Défi de la Crête de Top-Knot', 'cone', 36, 1720, 1920, { halfAngleDegrees: 48, color: 0xf43f5e, launchVelY: 22 }),
  exiled_predator: profile('Entaille du Banni', 'line', 40, 1580, 1780, { width: 6.5, knockback: 26, color: 0xf97316 }),
  jotun_predator: profile('Marteau de Givre du Jotun', 'nova', 34, 1800, 2000, { knockback: 36, color: 0x60a5fa, launchVelY: 32 }),
  hive_wars_predator: profile('Purge Cobalt de la Ruche', 'nova', 38, 1700, 1900, { knockback: 30, color: 0x2563eb, launchVelY: 24 }),
  long_spear_predator: profile('Empalement Cyber de Long Spear', 'line', 46, 1680, 1900, { width: 7.0, knockback: 30, color: 0x06b6d4 }),
  swift_knife_predator: profile('Tourbillon Éclair de Swift Knife', 'cone', 34, 1620, 1820, { halfAngleDegrees: 58, color: 0x22d3ee, launchVelY: 16 }),
  gladiator_phg_predator: profile('Salve Triomphale du Gladiateur', 'nova', 34, 1740, 1940, { knockback: 32, color: 0xf59e0b, launchVelY: 26 }),
  capcom_hunter_predator: profile('Assaut Foudroyant Capcom 94', 'cone', 38, 1660, 1860, { halfAngleDegrees: 46, color: 0x34d399, launchVelY: 20 }),
  nightstorm_predator: profile('Tempête Solaire de Nightstorm', 'nova', 36, 1760, 1960, { knockback: 30, color: 0xd97706, launchVelY: 24 }),
  spear_master_extinction_predator: profile('Hallebarde de LV-742', 'line', 48, 1640, 1880, { width: 6.5, knockback: 28, color: 0xa855f7 }),
  brawler_extinction_predator: profile('Brise-Essaim du Brawler', 'nova', 32, 1780, 1960, { knockback: 34, color: 0xf97316, launchVelY: 28 }),
  disc_master_extinction_predator: profile('Orbite Tranchante du Disc Master', 'nova', 40, 1620, 1840, { knockback: 26, color: 0x38bdf8, launchVelY: 18 }),
  stalker_extinction_predator: profile('Visée Spectrale du Stalker LV-742', 'line', 48, 1660, 1900, { width: 6.0, knockback: 26, color: 0x22c55e }),
  exalted_phg_predator: profile('Lames Exaltées du Trophée', 'cone', 36, 1740, 1940, { halfAngleDegrees: 52, color: 0xf43f5e, launchVelY: 22 }),
  captured_phg_predator: profile('Bris des Chaînes de la Réserve', 'nova', 36, 1660, 1860, { knockback: 30, color: 0x38bdf8, launchVelY: 24 }),
  father_phg_predator: profile('Décret Sacré du Père Ancien', 'cone', 42, 1780, 1980, { halfAngleDegrees: 44, color: 0xfbbf24, launchVelY: 22 }),
  last_clan_gb_predator: profile('Dernière Vengeance d’Alpha Centauri', 'line', 44, 1680, 1880, { width: 7.0, knockback: 28, color: 0xa78bfa }),
  jaguar_warrior_predator: profile('Épreuve de Camp Golgotha 1994', 'nova', 36, 1640, 1860, { knockback: 28, color: 0x34d399, launchVelY: 22 }),
  mkx_predator: profile('Fatalité Plasma d’Outworld', 'cone', 38, 1760, 1980, { halfAngleDegrees: 48, color: 0xef4444, launchVelY: 24 }),
  kwei_predator: profile('Serment Fraternel de Genna', 'line', 46, 1720, 1920, { width: 7.2, knockback: 30, color: 0x38bdf8 }),
  lava_planet_predator: profile('Éruption Magmatique de la Caldeira', 'nova', 38, 1820, 2020, { knockback: 34, color: 0xf97316, launchVelY: 28 }),
  viper_predator: profile('Morsure Neuro-Venin de la Vipère', 'cone', 34, 1680, 1900, { halfAngleDegrees: 54, color: 0x22c55e, launchVelY: 20 }),
  cracked_tusk_predator: profile('Estocade du Croc Brisé', 'line', 46, 1740, 1940, { width: 7.0, knockback: 30, color: 0xf59e0b }),
  ghost_predator: profile('Déluge Spectral du Fantôme', 'nova', 38, 1660, 1880, { knockback: 26, color: 0xe2e8f0, launchVelY: 20 }),
  scavage_predator: profile('Fauchage Osseux de Scavage', 'cone', 36, 1800, 2000, { halfAngleDegrees: 52, color: 0xd97706, launchVelY: 26 }),
  spiked_tail_predator: profile('Salve Biomécanique Spiked Tail', 'line', 48, 1760, 1960, { width: 6.8, knockback: 32, color: 0x38bdf8 }),
  extinction_hunter_predator: profile('Tir de Précision LV-742', 'line', 48, 1680, 1900, { width: 6.2, knockback: 28, color: 0x22d3ee }),
  hashori_predator: profile('Danse de la Veuve (Widow Clan)', 'cone', 38, 1760, 1960, { halfAngleDegrees: 50, color: 0xf43f5e, launchVelY: 22 }),
  renegade_predator: profile('Assaut Dissident du Renégat', 'nova', 36, 1740, 1940, { knockback: 32, color: 0xf97316, launchVelY: 24 }),
  shesh_kuk_predator: profile('Fureur de la Glande Hish-Qu-Ten', 'nova', 38, 1800, 2000, { knockback: 34, color: 0xe11d48, launchVelY: 26 }),
  shorty_predator: profile('Tourbillon Impétueux de Shorty', 'cone', 34, 1680, 1880, { halfAngleDegrees: 54, color: 0xfacc15, launchVelY: 20 }),
  skinner_predator: profile('Écorchage Sanglant de Skinner', 'cone', 36, 1780, 1980, { halfAngleDegrees: 48, color: 0xdc2626, launchVelY: 24 }),
  tichinde_predator: profile('Charge Rebelle de Tichinde', 'line', 44, 1700, 1900, { width: 6.8, knockback: 30, color: 0xa855f7 }),
  predator_archie_crossover: profile('Chasse Pop de Riverdale', 'nova', 36, 1660, 1880, { knockback: 28, color: 0x38bdf8, launchVelY: 22 }),
  lost_tribe_guardian: profile('Rempart du Clan Perdu', 'nova', 36, 1740, 1940, { knockback: 32, color: 0xc29356, launchVelY: 26 }),
  lost_tribe_warrior: profile('Charge Cornue de Ram', 'line', 42, 1780, 1980, { width: 7.5, knockback: 34, color: 0x94a3b8 }),
  lost_tribe_boar: profile('Boutoir d’Os du Clan', 'nova', 34, 1820, 2000, { knockback: 36, color: 0xd97706, launchVelY: 30 }),
  lost_tribe_shaman: profile('Rite des Ossements de LA', 'cone', 40, 1680, 1900, { halfAngleDegrees: 52, color: 0xeab308, launchVelY: 20 }),
  lost_tribe_snake: profile('Morsure de l’Ombre 1997', 'line', 44, 1660, 1880, { width: 6.2, knockback: 26, color: 0x4ade80 }),
  lost_tribe_stalker: profile('Piste Thermique de Los Angeles', 'cone', 42, 1700, 1920, { halfAngleDegrees: 44, color: 0xf59e0b, launchVelY: 20 }),
  lost_tribe_armored: profile('Salve Blindée de Borg', 'cone', 46, 1760, 1980, { halfAngleDegrees: 38, color: 0x60a5fa, launchVelY: 22 }),
  lost_tribe_scout: profile('Tir de Guet du Clan Perdu', 'line', 48, 1640, 1880, { width: 5.8, knockback: 26, color: 0x2dd4bf }),
  kalakta_elder_predator: profile('Décret du 677e Clan', 'nova', 40, 1840, 2040, { knockback: 34, color: 0xfbbf24, launchVelY: 28 }),
  yaquita_wounded_predator: profile('Orbite Répulsive du Wounded Clan', 'cone', 46, 1720, 1940, { halfAngleDegrees: 48, color: 0x38bdf8, launchVelY: 20 }),
  ny_ytap_battlemaster_predator: profile('Foudre du Battlemaster LV-363', 'line', 46, 1800, 2000, { width: 7.4, knockback: 32, color: 0xf97316 }),
  wakanda_prince_predator: profile('Griffe Vibranium du Prince', 'nova', 38, 1780, 1980, { knockback: 32, color: 0xc084fc, launchVelY: 26 }),
  njohrr_badlands_predator: profile('Sentence du Patriarche de Genna', 'cone', 38, 1860, 2060, { halfAngleDegrees: 50, color: 0xea580c, launchVelY: 28 }),
  claw_avp2010_predator: profile('Lacération Élite de BG-386', 'cone', 36, 1740, 1940, { halfAngleDegrees: 54, color: 0x10b981, launchVelY: 22 }),
  overkill_predator: profile('Saturation Plasma Overkill', 'cone', 48, 1820, 2040, { halfAngleDegrees: 46, color: 0xef4444, launchVelY: 24 }),
  sister_midnight_predator: profile('Éclipse de Minuit', 'line', 44, 1720, 1940, { width: 6.4, knockback: 26, color: 0x818cf8 }),
  ...EXPANDED_YAUTJA_MUSOU_PROFILES_V93
});

export const hunterMusouProfile = characterId =>
  (typeof characterId === 'string' && Object.hasOwn(EXTENDED_HUNTER_MUSOU_PROFILES, characterId)
    ? EXTENDED_HUNTER_MUSOU_PROFILES[characterId]
    : null) ??
  (typeof characterId === 'string' && Object.hasOwn(HUNTER_MUSOU_PROFILES, characterId)
    ? HUNTER_MUSOU_PROFILES[characterId]
    : null) ??
  HUNTER_MUSOU_PROFILES.jungle_hunter;

/** Whether a target on the ground plane lies inside the Musou shape.
 * origin, facing and target are {x, z}; facing need not be normalised. */
export function musouCovers(musou, origin, facing, target, targetRadius = 1) {
  const dx = target.x - origin.x, dz = target.z - origin.z, distance = Math.hypot(dx, dz);
  if (distance > musou.range + targetRadius) return false;
  if (musou.shape === 'nova' || distance <= targetRadius) return true;
  const length = Math.hypot(facing.x, facing.z) || 1, fx = facing.x / length, fz = facing.z / length;
  const along = dx * fx + dz * fz;
  if (musou.shape === 'line') return along >= -targetRadius && Math.abs(dx * fz - dz * fx) <= musou.width / 2 + targetRadius;
  const cosine = along / distance;
  return cosine >= Math.cos(musou.halfAngleDegrees * Math.PI / 180);
}
