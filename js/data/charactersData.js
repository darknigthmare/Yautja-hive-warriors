/* Cross-media armory index. A listed item does not imply a complete runtime
 * implementation or permission for every hunter. Reference cards use the same
 * equipment defaults as the loadout resolver; stats and musou are adaptations. */
import { getHunterReferenceCard } from './hunterArsenal.js';
import { resolveAlienBaseIdentityV1 } from './alien-base-v1.js';
import { getAlienBaseCrossReferencesV2 } from './alien-base-v2-crossrefs.js';
import { resolveYautjaBaseLocal, getYautjaBaseUnresolvedEntry, resolveYautjaBaseWeapon } from './YautjaBaseRegistry.js';
import { EXPANDED_YAUTJA_HUNTERS_V93, EXTENDED_YAUTJA_ARMORY_V93 } from './YautjaBaseExpandedHunters.js';

export const ULTIMATE_YAUTJA_ARMORY = [
  // 1-12: MELEE WEAPONS
  { id: 'wristblades', name: 'Dual Retractable Wristblades', origin: 'Predator 1987 / AVP' },
  { id: 'single_scythe', name: 'Extended Single Scythe Wristblade', origin: 'Predators 2010' },
  { id: 'super_cleaver', name: 'Super Scythe Arm Cleaver', origin: 'Predator Concrete Jungle' },
  { id: 'tri_maul', name: 'Tri-Blade Maul', origin: 'Concrete Jungle / AVP Capcom 1994' },
  { id: 'broadsword', name: 'Ceremonial Yautja Broadsword', origin: 'AVP Extinction' },
  { id: 'katana', name: 'Samurai Yautja Katana', origin: 'Hunting Grounds' },
  { id: 'alpha_sickle', name: 'Alpha Bone Sickle', origin: 'Hunting Grounds' },
  { id: 'viking_axe', name: 'Viking Battle Axe', origin: 'Hunting Grounds' },
  { id: 'daggers', name: 'Ceremonial Yautja Daggers', origin: 'Predator 2 / AVP' },
  { id: 'war_club', name: 'Bone War Club', origin: 'Hunting Grounds' },
  { id: 'feral_shield', name: 'Feral Shield & Cut Blade', origin: 'Prey 2022' },
  { id: 'pirate_hook', name: 'Pirate Arm Hook', origin: 'Hunting Grounds' },

  // 13-19: LONG REACH & RANGED BLADES
  { id: 'combistick', name: 'Telescopic Combistick Spear', origin: 'Predator 2 1990' },
  { id: 'glaive', name: 'Yautja Glaive Spear', origin: 'Concrete Jungle' },
  { id: 'smart_disc', name: 'Smart-Disc Laser Rotor', origin: 'Predator 2' },
  { id: 'shuriken', name: '6-Blade Telescopic Shuriken', origin: 'AVP 2004' },
  { id: 'compound_bow', name: 'Yautja Compound Bow', origin: 'Hunting Grounds' },
  { id: 'crossbow', name: 'Feral Guided Bolt Launcher', origin: 'Prey 2022' },
  { id: 'speargun', name: 'Laser Needle SpearGun', origin: 'Predator 2 / AVP 1999 PC' },

  // 20-25: HEAVY PLASMA WEAPONRY
  { id: 'plasma_caster', name: 'Shoulder Plasma Caster (Single)', origin: 'Predator 1987' },
  { id: 'dual_caster', name: 'Dual Shoulder Plasma Cannons', origin: 'AVP Requiem (Wolf)' },
  { id: 'plasma_pistol', name: 'Handheld Plasma Pistol', origin: 'AVP Requiem' },
  { id: 'gatling_plasma', name: 'Gatling Plasma Heavy Cannon', origin: 'Predators 2010' },
  { id: 'burner_rifle', name: 'Burner Plasma Rifle', origin: 'AVP Extinction' },
  { id: 'plasma_whip', name: 'Wolf Segmented Whip', origin: 'AVP Requiem' },

  // 26-36: TRAPS, GADGETS & TACTICAL DESTRUCTORS
  { id: 'netgun', name: 'Razor-Wire Netgun', origin: 'Predator 2' },
  { id: 'plasma_turret', name: 'Plasma Deployable Sentry Turret', origin: 'AVP Extinction' },
  { id: 'plasma_mines', name: 'Proximity Plasma Trip-Mines', origin: 'AVP 2010' },
  { id: 'emp_mine', name: 'Sonic EMP Disruption Mine', origin: 'The Predator 2018' },
  { id: 'bear_trap', name: 'Yautja Steel Bear Trap', origin: 'Hunting Grounds' },
  { id: 'audio_lure', name: 'Audio Lure & Voice Mimicry Module', origin: 'Predator 1987' },
  { id: 'medicomp', name: 'Medicomp Bio-Gel Injection Kit', origin: 'Predator 1987' },
  { id: 'acid_solvent', name: 'Dissolving Blue Acid Solvent Flask', origin: 'AVP Requiem' },
  { id: 'cloak', name: 'Active Camouflage Cloaking Device', origin: 'All Lore' },
  { id: 'thermal_mask', name: 'Thermal Multi-Vision Bio-Mask', origin: 'All Lore' },
  { id: 'nuke_gauntlet', name: 'Tactical Nuke Wrist Computer', origin: 'Predator 1987' }
];

const CHARACTER_PRESENTATIONS = [
  {
    id: 'jungle_hunter',
    name: 'JUNGLE HUNTER (1987)',
    classTag: 'GUERRIER ÉQUILIBRÉ',
    icon: 'hunter_jungle_1987',
    lore: 'Le prédateur classique des forêts tropicales. Lames de poignet jumelles, Canon Plasma d\'Épaule, Médicomp et dispositif d’autodestruction. Le kit de référence n’ajoute ni hache ni mines.',
    stats: { hp: 1000, maxHp: 1000, moveSpeed: 16, meleeDamage: 120, plasmaDamage: 250, plasmaEnergyCost: 20 },
    weapons: {
      uniqueAbility: 'Musou: Surcharge Plasma Dévastatrice'
    },
    colors: { skin: 0x8a795d, armor: 0x3a3f47, mask: 0x6e7582, plasma: 0x00d2ff, dreads: 0x111111 }
  },
  {
    id: 'wolf_predator',
    name: 'WOLF PREDATOR (AVP REQUIEM)',
    classTag: 'NETTOYEUR VÉTÉRAN',
    icon: 'hunter_wolf_2007',
    lore: 'Le nettoyeur d’AVP: Requiem. Deux canons plasma, fouet segmenté, liquide dissolvant et pistolet plasma. Les effets et le Musou sont adaptés au jeu.',
    stats: { hp: 1150, maxHp: 1150, moveSpeed: 17, meleeDamage: 145, plasmaDamage: 280, plasmaEnergyCost: 16 },
    weapons: {
      uniqueAbility: 'Musou: Solvant d\'Acide Liquéfacteur'
    },
    colors: { skin: 0x7a6c58, armor: 0x222830, mask: 0x505866, plasma: 0x00ffff, dreads: 0x0a0a0a }
  },
  {
    id: 'alpha_predator',
    name: 'ALPHA PREDATOR (HUNTING GROUNDS)',
    classTag: 'PRÉDATEUR ANCESTRAL',
    icon: 'hunter_alpha_phg',
    lore: 'L’incarnation Alpha de Predator: Hunting Grounds, associée à sa faucille. L’arc composite complète ici un kit de gameplay ; ce n’est pas un inventaire d’une scène de film.',
    stats: { hp: 1200, maxHp: 1200, moveSpeed: 18, meleeDamage: 160, plasmaDamage: 220, plasmaEnergyCost: 15 },
    weapons: {
      uniqueAbility: 'Musou: Massacre Ancestral à la Faux'
    },
    colors: { skin: 0x6e604f, armor: 0x3d3226, mask: 0x827059, plasma: 0x00d2ff, dreads: 0x14100c }
  },
  {
    id: 'feral_predator',
    name: 'FERAL PREDATOR (PREY 2022)',
    classTag: 'CHASSEUR ARCHAÏQUE',
    icon: 'hunter_feral_1719',
    lore: 'Le chasseur de Prey, situé en 1719 : lames de poignet, Combistick séparable, bouclier rétractable et lance-projectiles guidés. Le kit de référence n’utilise pas de canon plasma.',
    stats: { hp: 1000, maxHp: 1000, moveSpeed: 19, meleeDamage: 135, plasmaDamage: 210, plasmaEnergyCost: 15 },
    weapons: {
      uniqueAbility: 'Musou: Charge de Bouclier Mutilante'
    },
    colors: { skin: 0x635745, armor: 0x3d3123, mask: 0x4a3b2a, plasma: 0xff8800, dreads: 0x1c1712 }
  },
  {
    id: 'samurai_predator',
    name: 'SAMURAI PREDATOR (PHG DLC)',
    classTag: 'RONIN DU SANG',
    icon: 'hunter_samurai_phg',
    lore: 'La classe Samurai de Predator: Hunting Grounds et son katana. Cette incarnation du jeu reste distincte des chasseurs de Predator: Killer of Killers.',
    stats: { hp: 1050, maxHp: 1050, moveSpeed: 19, meleeDamage: 150, plasmaDamage: 200, plasmaEnergyCost: 18 },
    weapons: {
      uniqueAbility: 'Musou: Entaille du Dragon Ronin'
    },
    colors: { skin: 0x8a7761, armor: 0x4a1818, mask: 0x821c1c, plasma: 0xff3300, dreads: 0x1a1a1a }
  },
  {
    id: 'viking_predator',
    name: 'VIKING PREDATOR (PHG DLC)',
    classTag: 'BERSERKER NORDIQUE',
    icon: 'hunter_viking_phg',
    lore: 'La classe Viking de Predator: Hunting Grounds et sa hache de combat. Son kit jouable utilise un Smart-Disc ; aucun War Club non sélectionnable n’est annoncé comme arme équipée.',
    stats: { hp: 1350, maxHp: 1350, moveSpeed: 14, meleeDamage: 175, plasmaDamage: 260, plasmaEnergyCost: 30 },
    weapons: {
      uniqueAbility: 'Musou: Frénésie du Valhalla 360°'
    },
    colors: { skin: 0x5c4d3c, armor: 0x2e251c, mask: 0x6e5944, plasma: 0xffaa00, dreads: 0x0f0c09 }
  },
  {
    id: 'city_hunter',
    name: 'CITY HUNTER (PREDATOR 2)',
    classTag: 'TRAQUEUR AGILE',
    icon: 'hunter_city_1997',
    lore: 'Le chasseur urbain de Predator 2 (film de 1990, récit situé en 1997). Combistick, Smart-Disc, lance-filet et canon plasma d’épaule ; le pistolet de Wolf n’appartient pas à ce kit.',
    stats: { hp: 850, maxHp: 850, moveSpeed: 19, meleeDamage: 100, plasmaDamage: 180, plasmaEnergyCost: 15 },
    weapons: {
      uniqueAbility: 'Musou: Tempête de Disques Boomerang'
    },
    colors: { skin: 0x9e8869, armor: 0x4a3b2c, mask: 0x826c59, plasma: 0x00ffff, dreads: 0x1a1a1a }
  }
];

// UIManager keeps its public schema, while all four equipment fields now come
// from the same reference kit that Player.applyLoadout resolves.
const buildCharacterRecord = character => {
  const card = getHunterReferenceCard(character.id);
  if (!card) throw new Error(`Missing hunter reference card: ${character.id}`);
  const { weapons, ...reference } = card;
  return {
    ...character,
    weapons: {
      ...weapons,
      uniqueAbility: `${character.weapons.uniqueAbility} — adaptation de gameplay`
    },
    reference
  };
};

export const CHARACTERS_DATA = CHARACTER_PRESENTATIONS.map(buildCharacterRecord);

const EXTENDED_CHARACTER_PRESENTATIONS = [
  {
    id: 'scar_predator',
    name: 'SCAR PREDATOR (AVP 2004)',
    classTag: 'INITIÉ ENSANGLANTÉ',
    icon: 'hunter_scar_2004',
    lore: 'Chasseur engagé dans le rite antarctique d’Alien vs. Predator (2004) ; désignation de repérage non prononcée dans le film. Combistick, shuriken déployable, canon plasma et marque rituelle frontale.',
    stats: { hp: 1080, maxHp: 1080, moveSpeed: 17.5, meleeDamage: 138, plasmaDamage: 245, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Vortex de Shuriken' },
    colors: { skin: 0x84765d, armor: 0x464e56, mask: 0x77818c, plasma: 0x33eeff, dreads: 0x111111 }
  },
  {
    id: 'celtic_predator',
    name: 'CELTIC PREDATOR (AVP 2004)',
    classTag: 'LUTTEUR D’ASSAUT',
    icon: 'hunter_celtic_2004',
    lore: 'Chasseur massif du trio d’Alien vs. Predator (2004) ; désignation de production reprise dans Hunting Grounds. Lames de poignet longues, lance-filet, Smart-Disc et biomask gravé.',
    stats: { hp: 1280, maxHp: 1280, moveSpeed: 15.2, meleeDamage: 162, plasmaDamage: 230, plasmaEnergyCost: 22 },
    weapons: { uniqueAbility: 'Musou: Écrasement de Bouvetøya' },
    colors: { skin: 0x7b6d56, armor: 0x3f474e, mask: 0x6c757d, plasma: 0x88ccdd, dreads: 0x0e0e0e }
  },
  {
    id: 'chopper_predator',
    name: 'CHOPPER PREDATOR (AVP 2004)',
    classTag: 'EXÉCUTEUR AUX CIMETERRES',
    icon: 'hunter_chopper_2004',
    lore: 'Troisième chasseur du rite de Bouvetøya (Alien vs. Predator, 2004). Trophées dorsaux osseux, lames longues et shuriken déployable ; les mouvements restent une adaptation de jeu.',
    stats: { hp: 1060, maxHp: 1060, moveSpeed: 17.2, meleeDamage: 148, plasmaDamage: 225, plasmaEnergyCost: 19 },
    weapons: { uniqueAbility: 'Musou: Faucheuse Cérémonielle' },
    colors: { skin: 0x837158, armor: 0x4d3f32, mask: 0x7a6a58, plasma: 0xffaa33, dreads: 0x15110e }
  },
  {
    id: 'berserker_predator',
    name: 'BERSERKER PREDATOR (PREDATORS 2010)',
    classTag: 'TRAQUEUR DE LA RÉSERVE',
    icon: 'hunter_berserker_2010',
    lore: 'Chasseur au biomask orné d’une mâchoire osseuse dans Predators (2010) ; désignation de production également connue comme Mr. Black dans Hunting Grounds, sans sous-espèce scientifique établie.',
    stats: { hp: 1320, maxHp: 1320, moveSpeed: 15.8, meleeDamage: 172, plasmaDamage: 270, plasmaEnergyCost: 22 },
    weapons: { uniqueAbility: 'Musou: Carnage de la Réserve' },
    colors: { skin: 0x4f2c24, armor: 0x1d1f22, mask: 0x2b2d30, plasma: 0xff2200, dreads: 0x090909 }
  },
  {
    id: 'tracker_predator',
    name: 'TRACKER PREDATOR (PREDATORS 2010)',
    classTag: 'MAÎTRE DE TRAQUE',
    icon: 'hunter_tracker_2010',
    lore: 'Chasseur de la planète-réserve (Predators, 2010) reconnaissable aux défenses jumelles de son biomask. Ici adapté autour du rabattage par pièges, mines et fouet tactique.',
    stats: { hp: 1160, maxHp: 1160, moveSpeed: 16.8, meleeDamage: 142, plasmaDamage: 255, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Traque Impitoyable' },
    colors: { skin: 0x5c4738, armor: 0x2a241e, mask: 0x3b352e, plasma: 0xff5522, dreads: 0x120e0b }
  },
  {
    id: 'falconer_predator',
    name: 'FALCONER PREDATOR (PREDATORS 2010)',
    classTag: 'ÉCLAIREUR DU CIEL',
    icon: 'hunter_falconer_2010',
    lore: 'Chasseur de Predators (2010) associé à un dispositif de reconnaissance volant et repris dans Hunting Grounds. Lame longue, Smart-Disc et mobilité d’escarmouche rapide.',
    stats: { hp: 980, maxHp: 980, moveSpeed: 19.2, meleeDamage: 144, plasmaDamage: 215, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Piqué du Faucon' },
    colors: { skin: 0x58614c, armor: 0x283028, mask: 0x4b564b, plasma: 0x66ffaa, dreads: 0x0d100d }
  },
  {
    id: 'ahab_predator',
    name: 'AHAB PREDATOR (FIRE AND STONE)',
    classTag: 'ANCIEN CHASSEUR DE TITANS',
    icon: 'hunter_ahab_elder',
    lore: 'Vétéran borgne du cycle Fire and Stone (Dark Horse / déclinaison NECA), reconnaissable à sa cape d’épaule et à sa cicatrice optique droite. Spécialisé contre les cibles colossales.',
    stats: { hp: 1240, maxHp: 1240, moveSpeed: 16.4, meleeDamage: 158, plasmaDamage: 265, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Harpon des Ingénieurs' },
    colors: { skin: 0x8b7556, armor: 0x544530, mask: 0x9c8259, plasma: 0xeebb55, dreads: 0x241d16 }
  },
  {
    id: 'scarface_predator',
    name: 'SCARFACE (CONCRETE JUNGLE 2005)',
    classTag: 'EXILÉ DE NEONOPOLIS',
    icon: 'hunter_scarface_2005',
    lore: 'Le chasseur exilé de Predator: Concrete Jungle (2005), revenu purger sa technologie dérobée à New Way City / Neonopolis. Combistick, Smart-Disc, shuriken et puissance de mêlée implacable.',
    stats: { hp: 1260, maxHp: 1260, moveSpeed: 16.6, meleeDamage: 165, plasmaDamage: 260, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Vengeance de Neonopolis' },
    colors: { skin: 0x766857, armor: 0x2c3542, mask: 0x637082, plasma: 0x44aaff, dreads: 0x101216 }
  },
  {
    id: 'dek_predator',
    name: 'DEK (PREDATOR: BADLANDS 2025)',
    classTag: 'EXILÉ DE GENNA',
    icon: 'hunter_dek_badlands',
    lore: 'Jeune Yautja exclu de son clan dans Predator: Badlands (2025), engagé sur les terres hostiles de Genna où chaque arme se gagne par l’épreuve. Aucun canon plasma d’épaule en mode Référence.',
    stats: { hp: 960, maxHp: 960, moveSpeed: 19.4, meleeDamage: 138, plasmaDamage: 195, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Épreuve des Badlands' },
    colors: { skin: 0x7c634c, armor: 0x473425, mask: 0x694e38, plasma: 0xff7733, dreads: 0x18120d }
  },
  {
    id: 'classic_predator',
    name: 'CLASSIC PREDATOR (PREDATORS 2010)',
    classTag: 'SURVIVANT LIBÉRÉ',
    icon: 'hunter_classic_2010',
    lore: 'Chasseur captif sur la planète-réserve de Predators (2010), libéré pour affronter Berserker. Biomask cabossé de type 1987, lames de poignet et canon plasma d’épaule.',
    stats: { hp: 1060, maxHp: 1060, moveSpeed: 17.0, meleeDamage: 136, plasmaDamage: 255, plasmaEnergyCost: 19 },
    weapons: { uniqueAbility: 'Musou: Revanche du Crucifié' },
    colors: { skin: 0x87775c, armor: 0x3b4248, mask: 0x7a838b, plasma: 0x55ddff, dreads: 0x121212 }
  },
  {
    id: 'fugitive_predator',
    name: 'FUGITIVE PREDATOR (THE PREDATOR 2018)',
    classTag: 'ÉCLAIREUR FUGITIF',
    icon: 'hunter_fugitive_2018',
    lore: 'Le chasseur échappé du complexe Stargazer dans The Predator (2018), distinct d’Upgrade. Armure chromée fuselée, grande vitesse d’esquive, shuriken et canon plasma.',
    stats: { hp: 990, maxHp: 990, moveSpeed: 19.6, meleeDamage: 134, plasmaDamage: 240, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Évasion Supersonique' },
    colors: { skin: 0x8a765e, armor: 0x4f5b66, mask: 0x9aa8b4, plasma: 0x33ffcc, dreads: 0x141414 }
  },
  {
    id: 'greyback_elder_predator',
    name: 'GREYBACK ELDER (PREDATOR 2 / 1718)',
    classTag: 'ANCIEN DE LA TRIBU',
    icon: 'hunter_greyback_1990',
    lore: 'L’Ancien remettant le pistolet à silex « Raphael Adolini 1715 » dans Predator 2 (1990), relié par NECA à Predator: 1718 (Golden Angel). Lame cérémonielle, Combistick et crinière grisonnante.',
    stats: { hp: 1220, maxHp: 1220, moveSpeed: 16.2, meleeDamage: 164, plasmaDamage: 270, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Décret de Greyback (1718)' },
    colors: { skin: 0x8c7b65, armor: 0x5c472c, mask: 0xb89658, plasma: 0xffcc44, dreads: 0x5c6066 }
  },
  {
    id: 'elder_avp_predator',
    name: 'ANTARCTIC ELDER (AVP 2004)',
    classTag: 'HIÉRARQUE DU RITE',
    icon: 'hunter_elder_avp_2004',
    lore: 'L’Ancien à cape écarlate qui honore Lex Woods au terme d’Alien vs. Predator (2004) ; identité maintenue distincte de Greyback conformément à Yautja_Base.',
    stats: { hp: 1260, maxHp: 1260, moveSpeed: 15.8, meleeDamage: 160, plasmaDamage: 275, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Sentence de Bouvetøya' },
    colors: { skin: 0x7d6e59, armor: 0x4a3f35, mask: 0x877b6c, plasma: 0xff5544, dreads: 0x484b50 }
  },
  {
    id: 'dark_predator',
    name: 'DARK (ALIENS VS. PREDATOR 2010)',
    classTag: 'ÉLITE DE BG-386',
    icon: 'hunter_dark_2010',
    lore: 'Protagoniste de la campagne Yautja d’Aliens vs. Predator (2010) sur BG-386, investi du masque ancestral de Lord dans le sarcophage enfoui. Lames jumelles, Combistick, Smart-Disc et mines.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 18.2, meleeDamage: 156, plasmaDamage: 265, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Ombre du Sarcophage' },
    colors: { skin: 0x6c6052, armor: 0x262930, mask: 0x4e5463, plasma: 0x9988ff, dreads: 0x0c0d10 }
  },
  {
    id: 'kok_pilot_predator',
    name: 'AVIATOR HUNTER (KILLER OF KILLERS 2025)',
    classTag: 'TRAQUEUR DU PACIFIQUE',
    icon: 'hunter_kok_pilot_2025',
    lore: 'Chasseur associé au troisième récit aérien (Pacifique, Seconde Guerre mondiale) de Predator: Killer of Killers (2025). Harpon-filet, Smart-Disc et assauts fulgurants.',
    stats: { hp: 1040, maxHp: 1040, moveSpeed: 19.0, meleeDamage: 146, plasmaDamage: 235, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Piqué du Pacifique' },
    colors: { skin: 0x756854, armor: 0x38433d, mask: 0x64736a, plasma: 0xff9933, dreads: 0x141614 }
  },
  {
    id: 'broken_tusk_predator',
    name: 'BROKEN TUSK / DACHANDE (AVP 1989)',
    classTag: 'MENTOR DE RYUSHI',
    icon: 'hunter_broken_tusk_1989',
    lore: 'Chef de chasse de la bande dessinée fondatrice Aliens vs. Predator (Dark Horse, 1989) lié au parcours de Machiko Noguchi sur Ryushi. Combistick, Smart-Disc et discipline exemplaire.',
    stats: { hp: 1220, maxHp: 1220, moveSpeed: 17.0, meleeDamage: 162, plasmaDamage: 260, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Serment de Dachande' },
    colors: { skin: 0x877052, armor: 0x52402b, mask: 0xa6895a, plasma: 0xf5a623, dreads: 0x1a1510 }
  },
  {
    id: 'enforcer_predator',
    name: 'ENFORCER PREDATOR (BAD BLOOD)',
    classTag: 'ARBITRE DU CLAN',
    icon: 'hunter_enforcer_dh',
    lore: 'L’Exécuteur mandaté pour traquer le renégat Bad Blood dans la série Dark Horse Predator: Bad Blood et le coffret NECA. Biomask blanc-acier, Combistick et shuriken de précision.',
    stats: { hp: 1140, maxHp: 1140, moveSpeed: 18.0, meleeDamage: 156, plasmaDamage: 255, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Sentence de l’Arbitre' },
    colors: { skin: 0x7d6d58, armor: 0x3c4552, mask: 0xd8e0e8, plasma: 0x38bdf8, dreads: 0x12151a }
  },
  {
    id: 'bad_blood_predator',
    name: 'BAD BLOOD (DARK HORSE / NECA)',
    classTag: 'RENÉGAT SANGLANT',
    icon: 'hunter_bad_blood_dh',
    lore: 'L’individu nommé Bad Blood dans le comic homonyme de Dark Horse : chasseur hors-la-loi orné de crânes de ses pairs et d’une faucille brutale. Kit adapté au jeu.',
    stats: { hp: 1300, maxHp: 1300, moveSpeed: 16.0, meleeDamage: 176, plasmaDamage: 240, plasmaEnergyCost: 21 },
    weapons: { uniqueAbility: 'Musou: Massacre du Renégat' },
    colors: { skin: 0x61423a, armor: 0x2b1616, mask: 0x5c2424, plasma: 0xdc2626, dreads: 0x140808 }
  },
  {
    id: 'prince_predator',
    name: 'PRINCE (AVP2 2001)',
    classTag: 'VÉTÉRAN DE LV-1201',
    icon: 'hunter_prince_2001',
    lore: 'Protagoniste de la campagne Yautja d’Aliens versus Predator 2 (2001) sur LV-1201. Arsenal polyvalent combinant lames de poignet, Combistick, filet et Smart-Disc.',
    stats: { hp: 1120, maxHp: 1120, moveSpeed: 17.8, meleeDamage: 152, plasmaDamage: 255, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Assaut de LV-1201' },
    colors: { skin: 0x80725c, armor: 0x2c3e4c, mask: 0x6b8294, plasma: 0x22d3ee, dreads: 0x11151a }
  },
  {
    id: 'upgrade_predator',
    name: 'UPGRADE PREDATOR (THE PREDATOR 2018)',
    classTag: 'COLOSSE EXO-DERMIQUE',
    icon: 'hunter_upgrade_2018',
    lore: 'Le chasseur génétiquement augmenté de The Predator (2018), distinct du Fugitive. Carapace exo-dermique lourde, puissance de frappe colossale et endurance de colosse.',
    stats: { hp: 1400, maxHp: 1400, moveSpeed: 14.8, meleeDamage: 185, plasmaDamage: 285, plasmaEnergyCost: 24 },
    weapons: { uniqueAbility: 'Musou: Écrasement Exo-Dermique' },
    colors: { skin: 0x4a3b34, armor: 0x1e2024, mask: 0x363940, plasma: 0xef4444, dreads: 0x0b0c0e }
  },
  {
    id: 'kok_viking_hunter',
    name: 'FJORD HUNTER 841 (KILLER OF KILLERS)',
    classTag: 'PILLARD BORÉAL 841',
    icon: 'hunter_kok_viking_841',
    lore: 'Le chasseur du récit scandinave de 841 dans Predator: Killer of Killers (2025), distinct de la classe Viking de Hunting Grounds et du Roi Grendel. Hache lourde et bouclier.',
    stats: { hp: 1320, maxHp: 1320, moveSpeed: 15.4, meleeDamage: 174, plasmaDamage: 215, plasmaEnergyCost: 22 },
    weapons: { uniqueAbility: 'Musou: Brise-Bouclier du Fjord' },
    colors: { skin: 0x685a4a, armor: 0x2a3636, mask: 0x596b6b, plasma: 0x34d399, dreads: 0x101414 }
  },
  {
    id: 'kok_samurai_hunter',
    name: 'SENGOKU HUNTER 1609 (KILLER OF KILLERS)',
    classTag: 'OMBRE DE SENGOKU 1609',
    icon: 'hunter_kok_samurai_1609',
    lore: 'Le chasseur du récit japonais de 1609 dans Predator: Killer of Killers (2025), distinct de la classe Samurai de Hunting Grounds. Katana, shuriken et rapidité d’exécution.',
    stats: { hp: 1020, maxHp: 1020, moveSpeed: 19.6, meleeDamage: 154, plasmaDamage: 205, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Éclair de Sengoku' },
    colors: { skin: 0x7c6a58, armor: 0x291824, mask: 0x522638, plasma: 0xf43f5e, dreads: 0x120b10 }
  },
  {
    id: 'stalker_kenner_predator',
    name: 'STALKER (HOMMAGE KENNER / NECA)',
    classTag: 'TRAQUEUR PHOSPHORESCENT',
    icon: 'hunter_stalker_kenner',
    lore: 'Déclinaison Stalker issue de la série hommage Kenner / NECA Series 16 documentée dans Yautja_Base (distincte des membres de la Tribu perdue). Combistick, arc et pièges nocturnes.',
    stats: { hp: 1080, maxHp: 1080, moveSpeed: 18.4, meleeDamage: 148, plasmaDamage: 245, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Traque Phosphorescente' },
    colors: { skin: 0x5c7558, armor: 0x28362a, mask: 0x8ad682, plasma: 0x4ade80, dreads: 0x0e140e }
  },
  {
    id: 'cleopatra_predator',
    name: 'CLEOPATRA (HUNTING GROUNDS)',
    classTag: 'REINE DES SABLES',
    icon: 'hunter_cleopatra_phg',
    lore: 'Classe DLC Cleopatra de Predator: Hunting Grounds, parée d’un bio-masque solaire doré et d’une armure cérémonielle inspirée de l’Égypte antique. Lance, Smart-Disc et agilité.',
    stats: { hp: 1120, maxHp: 1120, moveSpeed: 18.4, meleeDamage: 152, plasmaDamage: 260, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Tempête Solaire du Nil' },
    colors: { skin: 0x7a5c46, armor: 0xb88628, mask: 0xd9a838, plasma: 0xf59e0b, dreads: 0x17110a }
  },
  {
    id: 'anubis_predator',
    name: 'ANUBIS (HUNTING GROUNDS)',
    classTag: 'GARDIEN D’OBSIDIENNE',
    icon: 'hunter_anubis_phg',
    lore: 'Classe DLC Anubis de Predator: Hunting Grounds, au bio-masque chacal sculpté d’obsidienne et d’or. Faucille rituelle, Combistick et pièges de sanctuaire.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 17.2, meleeDamage: 162, plasmaDamage: 270, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Jugement du Chacal' },
    colors: { skin: 0x564844, armor: 0x1a1524, mask: 0x2e2240, plasma: 0x9333ea, dreads: 0x0b0812 }
  },
  {
    id: 'valkyrie_predator',
    name: 'VALKYRIE (HUNTING GROUNDS)',
    classTag: 'CHASSERESSE AILÉE',
    icon: 'hunter_valkyrie_phg',
    lore: 'Classe DLC Valkyrie de Predator: Hunting Grounds, distincte du chasseur de 841 de Killer of Killers. Heaume ailé, hache nordique rapide et arc composite Yautja.',
    stats: { hp: 1160, maxHp: 1160, moveSpeed: 18.0, meleeDamage: 160, plasmaDamage: 245, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Descente de la Valkyrie' },
    colors: { skin: 0x70655a, armor: 0x384d5e, mask: 0x8ea7ba, plasma: 0x38bdf8, dreads: 0x121820 }
  },
  {
    id: 'pirate_predator',
    name: 'PIRATE (HUNTING GROUNDS)',
    classTag: 'CORSAIRE DES CARAÏBES',
    icon: 'hunter_pirate_phg',
    lore: 'Classe DLC Pirate de Predator: Hunting Grounds, équipée d’un masque crânien de corsaire, d’une lame courbe d’abordage et d’un arsenal de harcèlement rapide.',
    stats: { hp: 1090, maxHp: 1090, moveSpeed: 18.6, meleeDamage: 150, plasmaDamage: 250, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Bordée du Corsaire' },
    colors: { skin: 0x735b46, armor: 0x422b1e, mask: 0x8a6d52, plasma: 0xf97316, dreads: 0x1a110b }
  },
  {
    id: 'lord_predator',
    name: 'LORD (AVP 2010 — BG-386)',
    classTag: 'SEIGNEUR DU SARCOPHAGE',
    icon: 'hunter_lord_2010',
    lore: 'Ancien seigneur Yautja enseveli dans la pyramide de BG-386 (Aliens vs. Predator, 2010), dont Dark porte le masque légendaire. Lance ancestrale et surtension plasma.',
    stats: { hp: 1320, maxHp: 1320, moveSpeed: 16.2, meleeDamage: 174, plasmaDamage: 300, plasmaEnergyCost: 20 },
    weapons: { uniqueAbility: 'Musou: Foudre du Sarcophage de Lord' },
    colors: { skin: 0x625a4e, armor: 0x2a243b, mask: 0x9c8244, plasma: 0xa78bfa, dreads: 0x100d17 }
  },
  {
    id: 'big_mama_predator',
    name: 'BIG MAMA (DEADLIEST OF THE SPECIES)',
    classTag: 'MATRIARCHE DE CLAN',
    icon: 'hunter_big_mama_dh',
    lore: 'Guerrière Yautja d’envergure exceptionnelle issue d’Aliens/Predator: Deadliest of the Species (Dark Horse). Armure pourpre-bronze, faux de guerre et shuriken lourd.',
    stats: { hp: 1360, maxHp: 1360, moveSpeed: 15.6, meleeDamage: 180, plasmaDamage: 280, plasmaEnergyCost: 21 },
    weapons: { uniqueAbility: 'Musou: Courroux de la Matriarche' },
    colors: { skin: 0x6c4c48, armor: 0x4a192c, mask: 0x9c5a6c, plasma: 0xe11d48, dreads: 0x17080e }
  },
  {
    id: 'bionic_predator',
    name: 'BIONIC (HUNTING GROUNDS)',
    classTag: 'AUGMENTÉ CYBERNÉTIQUE',
    icon: 'hunter_bionic_phg',
    lore: 'Classe DLC Bionic de Predator: Hunting Grounds, au châssis cybernétique renforcé et à l’optique intégrée. Précision soutenue au plasma et lames à haute cadence.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 18.0, meleeDamage: 156, plasmaDamage: 285, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Surtension Cybernétique' },
    colors: { skin: 0x606b74, armor: 0x1e293b, mask: 0x94a3b8, plasma: 0x06b6d4, dreads: 0x0f172a }
  },
  {
    id: 'emissary_predator',
    name: 'EMISSARY (HUNTING GROUNDS)',
    classTag: 'ÉMISSAIRE TACTIQUE',
    icon: 'hunter_emissary_phg',
    lore: 'Classe DLC Emissary de Predator: Hunting Grounds, inspirée des chasseurs en armure tactique militaire. Contrôle de secteur, Combistick et mines.',
    stats: { hp: 1200, maxHp: 1200, moveSpeed: 17.4, meleeDamage: 158, plasmaDamage: 265, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Barrage de l’Émissaire' },
    colors: { skin: 0x6a6e58, armor: 0x36402a, mask: 0x64754e, plasma: 0x84cc16, dreads: 0x141810 }
  },
  {
    id: 'oni_predator',
    name: 'ONI (HUNTING GROUNDS)',
    classTag: 'DÉMON DE GUERRE ONI',
    icon: 'hunter_oni_phg',
    lore: 'Classe DLC Oni de Predator: Hunting Grounds, distincte du Samurai PHG et du chasseur 1609 de Killer of Killers. Masque démoniaque cornu, katana et shuriken.',
    stats: { hp: 1100, maxHp: 1100, moveSpeed: 18.8, meleeDamage: 162, plasmaDamage: 250, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Fureur du Démon Oni' },
    colors: { skin: 0x733a36, armor: 0x3b1212, mask: 0x991b1b, plasma: 0xef4444, dreads: 0x140606 }
  },
  {
    id: 'hornhead_predator',
    name: 'HORNHEAD (LIFE AND DEATH)',
    classTag: 'CHEF DE CLAN CORNU',
    icon: 'hunter_hornhead_dh',
    lore: 'Chef de clan Yautja d’Aliens vs. Predator: Life and Death (Dark Horse), reconnaissable à son bio-masque orné de cornes rituelles et à son commandement sur LV-223.',
    stats: { hp: 1260, maxHp: 1260, moveSpeed: 16.8, meleeDamage: 168, plasmaDamage: 275, plasmaEnergyCost: 19 },
    weapons: { uniqueAbility: 'Musou: Charge du Chef Cornu' },
    colors: { skin: 0x755c44, armor: 0x452d19, mask: 0xb47b3a, plasma: 0xd97706, dreads: 0x170f08 }
  },
  {
    id: 'lasershot_predator',
    name: 'LASERSHOT (HOMMAGE KENNER / NECA)',
    classTag: 'CHEF CYBER-VISEUR',
    icon: 'hunter_lasershot_kenner',
    lore: 'Chef de clan cybernétique issu de la lignée hommage Kenner / NECA documentée dans Yautja_Base. Optique de visée électronique, Combistick et tir plasma de précision.',
    stats: { hp: 1160, maxHp: 1160, moveSpeed: 17.6, meleeDamage: 154, plasmaDamage: 305, plasmaEnergyCost: 14 },
    weapons: { uniqueAbility: 'Musou: Verrouillage Orbital Lasershot' },
    colors: { skin: 0x627380, armor: 0x1d3557, mask: 0x60a5fa, plasma: 0x3b82f6, dreads: 0x0c1624 }
  },
  {
    id: 'capcom_warrior_predator',
    name: 'PREDATOR WARRIOR (CAPCOM ARCADE 1994)',
    classTag: 'COMBATTANT D’ARCADE 94',
    icon: 'hunter_capcom_warrior',
    lore: 'Combattant Yautja jouable du classique arcade Alien vs. Predator (Capcom, 1994). Combos aériens au Combistick, Smart-Disc et cadence offensive soutenue.',
    stats: { hp: 1150, maxHp: 1150, moveSpeed: 18.6, meleeDamage: 164, plasmaDamage: 265, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Cyclone d’Arcade 1994' },
    colors: { skin: 0x6e7c58, armor: 0x1e3a2f, mask: 0x52b788, plasma: 0x10b981, dreads: 0x0d1914 }
  },
  {
    id: 'ancient_primal_predator',
    name: 'ANCIENT PREDATOR (PRIMAL HUNT 2002)',
    classTag: 'ANCÊTRE DE LV-1201',
    icon: 'hunter_ancient_primal',
    lore: 'Ancien guerrier Yautja éveillé de stase sur LV-1201 dans Aliens versus Predator 2: Primal Hunt (2002). Lance cérémonielle, Smart-Disc et science martiale ancestrale.',
    stats: { hp: 1280, maxHp: 1280, moveSpeed: 16.6, meleeDamage: 170, plasmaDamage: 280, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Réveil de l’Ancien de LV-1201' },
    colors: { skin: 0x73634a, armor: 0x3d2e1e, mask: 0xc9a255, plasma: 0xf59e0b, dreads: 0x16110a }
  },
  {
    id: 'vanguard_extinction_predator',
    name: 'VANGUARD (AVP: EXTINCTION)',
    classTag: 'BRISEUR DE LIGNE LV-742',
    icon: 'hunter_vanguard_ext',
    lore: 'Caste d’assaut lourd d’Aliens versus Predator: Extinction (2003) déployée sur LV-742. Armure renforcée, faucille d’enfoncement et haute résistance aux essaims.',
    stats: { hp: 1350, maxHp: 1350, moveSpeed: 15.6, meleeDamage: 178, plasmaDamage: 250, plasmaEnergyCost: 20 },
    weapons: { uniqueAbility: 'Musou: Percée de la Vanguard' },
    colors: { skin: 0x615548, armor: 0x4a311e, mask: 0xa16207, plasma: 0xd97706, dreads: 0x17100a }
  },
  {
    id: 'blazer_extinction_predator',
    name: 'MILITARY BLAZER (AVP: EXTINCTION)',
    classTag: 'ARTILLEUR THERMIQUE',
    icon: 'hunter_blazer_ext',
    lore: 'Spécialiste militaire d’Aliens versus Predator: Extinction (2003), équipé de doubles canons incendiaires d’épaule pour purger les nids de LV-742.',
    stats: { hp: 1200, maxHp: 1200, moveSpeed: 16.8, meleeDamage: 154, plasmaDamage: 325, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Fournaise Double Blazer' },
    colors: { skin: 0x6b564a, armor: 0x451a12, mask: 0xea580c, plasma: 0xf97316, dreads: 0x180a06 }
  },
  {
    id: 'hydra_extinction_predator',
    name: 'MILITARY HYDRA (AVP: EXTINCTION)',
    classTag: 'TIREUR MULTI-CIBLES',
    icon: 'hunter_hydra_ext',
    lore: 'Caste militaire Hydra d’Aliens versus Predator: Extinction (2003), conçue pour le verrouillage simultané de cibles multiples à distance sur LV-742.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 17.4, meleeDamage: 152, plasmaDamage: 310, plasmaEnergyCost: 14 },
    weapons: { uniqueAbility: 'Musou: Salve Multi-Verrouillage Hydra' },
    colors: { skin: 0x5c6b75, armor: 0x1e3247, mask: 0x38bdf8, plasma: 0x38bdf8, dreads: 0x0c141d }
  },
  {
    id: 'amazon_predator',
    name: 'AMAZON (HUNTING GROUNDS)',
    classTag: 'CHASSERESSE DE CANOPÉE',
    icon: 'hunter_amazon_phg',
    lore: 'Classe DLC Amazon de Predator: Hunting Grounds, chasseuse rapide spécialisée dans le harcèlement à l’arc composite et les assauts éclair dans la jungle.',
    stats: { hp: 1060, maxHp: 1060, moveSpeed: 19.6, meleeDamage: 148, plasmaDamage: 245, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Flèche de la Canopée' },
    colors: { skin: 0x687354, armor: 0x263d28, mask: 0x65a30d, plasma: 0x22c55e, dreads: 0x0d170e }
  },
  {
    id: 'witch_predator',
    name: 'WITCH (HUNTING GROUNDS)',
    classTag: 'TRAQUEUSE RITUELLE',
    icon: 'hunter_witch_phg',
    lore: 'Classe DLC Witch de Predator: Hunting Grounds, au bio-masque sculpté à motifs occultes, katana vif, shuriken et pièges de secteur.',
    stats: { hp: 1100, maxHp: 1100, moveSpeed: 18.8, meleeDamage: 156, plasmaDamage: 265, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Danse Rituelle de la Sorcière' },
    colors: { skin: 0x5e5368, armor: 0x2b1d3d, mask: 0xa855f7, plasma: 0xc084fc, dreads: 0x100a17 }
  },
  {
    id: 'spartan_predator',
    name: 'SPARTAN (AVP 2010 — BG-386)',
    classTag: 'INSTRUCTEUR ÉLITE',
    icon: 'hunter_spartan_2010',
    lore: 'Ancien instructeur d’Aliens vs. Predator (2010) supervisant l’épreuve de Dark avant l’expédition de BG-386. Armure cérémonielle bronze-or, Combistick et Smart-Disc.',
    stats: { hp: 1260, maxHp: 1260, moveSpeed: 17.0, meleeDamage: 166, plasmaDamage: 285, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Discipline de l’Instructeur de BG-386' },
    colors: { skin: 0x70604c, armor: 0x5c4620, mask: 0xd4a343, plasma: 0xeab308, dreads: 0x1a140c }
  },
  {
    id: 'smiley_predator',
    name: 'SMILEY (CIVILIZED BEASTS)',
    classTag: 'TRAQUEUR AU CRÂNE PEINT',
    icon: 'hunter_smiley_dh',
    lore: 'Chef de chasse d’Aliens vs. Predator: Civilized Beasts (Dark Horse), surnommé Smiley par les colons en raison du crâne xénomorphe peint sur son masque.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 18.4, meleeDamage: 164, plasmaDamage: 265, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Sourire du Crâne Xénomorphe' },
    colors: { skin: 0x6b7054, armor: 0x2c3626, mask: 0xd9e0cf, plasma: 0x84cc16, dreads: 0x12170e }
  },
  {
    id: 'top_knot_predator',
    name: 'TOP-KNOT (AVP: WAR / MACHIKO)',
    classTag: 'CHEF DE CLAN RIVAL',
    icon: 'hunter_top_knot_dh',
    lore: 'Rival de Broken Tusk et chef de clan redouté du cycle Machiko Noguchi (Dark Horse). Coiffure haute nouée, lame longue, Smart-Disc et duels sans concession.',
    stats: { hp: 1240, maxHp: 1240, moveSpeed: 17.4, meleeDamage: 170, plasmaDamage: 270, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Défi de la Crête de Top-Knot' },
    colors: { skin: 0x735948, armor: 0x451a24, mask: 0xb9425a, plasma: 0xf43f5e, dreads: 0x18090c }
  },
  {
    id: 'exiled_predator',
    name: 'EXILED (HUNTING GROUNDS)',
    classTag: 'CHASSEUR BANNI',
    icon: 'hunter_exiled_phg',
    lore: 'Classe DLC Exiled de Predator: Hunting Grounds, paria nomade armé d’un crochet-lame de chasse et d’un arc composite pour survivre en solitaire.',
    stats: { hp: 1140, maxHp: 1140, moveSpeed: 18.6, meleeDamage: 158, plasmaDamage: 255, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Entaille du Banni' },
    colors: { skin: 0x6e5a47, armor: 0x432818, mask: 0xc26d3a, plasma: 0xf97316, dreads: 0x1a0e07 }
  },
  {
    id: 'jotun_predator',
    name: 'JOTUN (HUNTING GROUNDS)',
    classTag: 'COLOSSE À PROTHÈSE',
    icon: 'hunter_jotun_phg',
    lore: 'Classe DLC Jotun de Predator: Hunting Grounds, guerrier brutal doté d’une prothèse de combat remplaçant sa main, conçu pour briser les lignes lourdes.',
    stats: { hp: 1380, maxHp: 1380, moveSpeed: 15.4, meleeDamage: 184, plasmaDamage: 260, plasmaEnergyCost: 20 },
    weapons: { uniqueAbility: 'Musou: Marteau de Givre du Jotun' },
    colors: { skin: 0x5c6875, armor: 0x1f3246, mask: 0x93c5fd, plasma: 0x60a5fa, dreads: 0x0b141f }
  },
  {
    id: 'hive_wars_predator',
    name: 'HIVE WARS (HOMMAGE KENNER / NECA)',
    classTag: 'PURGEUR DE RUCHE',
    icon: 'hunter_hive_wars_kenner',
    lore: 'Chasseur anti-ruche de la série hommage Kenner / NECA documentée dans Yautja_Base. Blindage cobalt anti-acide, Combistick et Shuriken déployable.',
    stats: { hp: 1220, maxHp: 1220, moveSpeed: 17.6, meleeDamage: 166, plasmaDamage: 280, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Purge Cobalt de la Ruche' },
    colors: { skin: 0x546478, armor: 0x172554, mask: 0x3b82f6, plasma: 0x2563eb, dreads: 0x080f26 }
  },
  {
    id: 'long_spear_predator',
    name: 'LONG SPEAR (CONCRETE JUNGLE 2005)',
    classTag: 'LANCIER CYBERNÉTIQUE',
    icon: 'hunter_long_spear_cj',
    lore: 'Chasseur modifié par Borgia Industries dans Predator: Concrete Jungle (2005), spécialiste des assauts à la lance télescopique et au Smart-Disc.',
    stats: { hp: 1200, maxHp: 1200, moveSpeed: 17.8, meleeDamage: 166, plasmaDamage: 275, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Empalement Cyber de Long Spear' },
    colors: { skin: 0x616c66, armor: 0x1e2e36, mask: 0x38bdf8, plasma: 0x06b6d4, dreads: 0x0b1418 }
  },
  {
    id: 'swift_knife_predator',
    name: 'SWIFT KNIFE (CONCRETE JUNGLE 2005)',
    classTag: 'ASSASSIN CYBER-VÉLOCE',
    icon: 'hunter_swift_knife_cj',
    lore: 'Compagnon cyber-modifié de Predator: Concrete Jungle (2005), calibré pour une vitesse de frappe fulgurante aux doubles lames et au shuriken.',
    stats: { hp: 1080, maxHp: 1080, moveSpeed: 19.8, meleeDamage: 158, plasmaDamage: 255, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Tourbillon Éclair de Swift Knife' },
    colors: { skin: 0x5e696e, armor: 0x1c2430, mask: 0x67e8f9, plasma: 0x22d3ee, dreads: 0x091016 }
  },
  {
    id: 'gladiator_phg_predator',
    name: 'GLADIATOR (HUNTING GROUNDS 2024)',
    classTag: 'GLADIATEUR D’ARÈNE',
    icon: 'hunter_gladiator_phg',
    lore: 'Classe DLC Gladiator de Predator: Hunting Grounds (2024), inspirée des champions d’arène antiques avec cimier blindé, lance et bouclier rétractable.',
    stats: { hp: 1300, maxHp: 1300, moveSpeed: 16.6, meleeDamage: 174, plasmaDamage: 265, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Salve Triomphale du Gladiateur' },
    colors: { skin: 0x765c45, armor: 0x543818, mask: 0xd99b26, plasma: 0xf59e0b, dreads: 0x1a1006 }
  },
  {
    id: 'capcom_hunter_predator',
    name: 'PREDATOR HUNTER (CAPCOM ARCADE 1994)',
    classTag: 'CHASSEUR D’ARCADE 94',
    icon: 'hunter_capcom_hunter',
    lore: 'Second Yautja jouable d’Alien vs. Predator (Capcom, 1994), distinct du Predator Warrior : combinaisons incisives aux lames de poignet et lance.',
    stats: { hp: 1140, maxHp: 1140, moveSpeed: 18.8, meleeDamage: 162, plasmaDamage: 270, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Assaut Foudroyant Capcom 94' },
    colors: { skin: 0x697a58, armor: 0x19382a, mask: 0x34d399, plasma: 0x34d399, dreads: 0x0a1711 }
  },
  {
    id: 'nightstorm_predator',
    name: 'NIGHTSTORM (HOMMAGE KENNER / NECA)',
    classTag: 'SEIGNEUR ANCIEN DES SABLES',
    icon: 'hunter_nightstorm_kenner',
    lore: 'Guerrier antique de la lignée hommage Kenner / NECA documentée dans Yautja_Base. Armure dorée-obsidienne gravée, faucille rituelle et Smart-Disc.',
    stats: { hp: 1280, maxHp: 1280, moveSpeed: 16.8, meleeDamage: 172, plasmaDamage: 280, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Tempête Solaire de Nightstorm' },
    colors: { skin: 0x705842, armor: 0x3d2814, mask: 0xe6a130, plasma: 0xd97706, dreads: 0x170f08 }
  },
  {
    id: 'spear_master_extinction_predator',
    name: 'SPEAR MASTER (AVP: EXTINCTION)',
    classTag: 'MAÎTRE DE LA LANCE LV-742',
    icon: 'hunter_spear_master_ext',
    lore: 'Caste d’élite Spear Master d’Aliens versus Predator: Extinction (2003), expert du combat de portée à la lance cérémonielle sur LV-742.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 18.0, meleeDamage: 164, plasmaDamage: 265, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Hallebarde de LV-742' },
    colors: { skin: 0x625870, armor: 0x2e1f45, mask: 0xc084fc, plasma: 0xa855f7, dreads: 0x120b1d }
  },
  {
    id: 'brawler_extinction_predator',
    name: 'BRAWLER (AVP: EXTINCTION)',
    classTag: 'ASSAULT LAMES LV-742',
    icon: 'hunter_brawler_ext',
    lore: 'Caste Brawler d’Aliens versus Predator: Extinction (2003), guerrier de première ligne spécialisé dans le combat rapproché brutal aux lames de poignet.',
    stats: { hp: 1320, maxHp: 1320, moveSpeed: 16.4, meleeDamage: 178, plasmaDamage: 255, plasmaEnergyCost: 19 },
    weapons: { uniqueAbility: 'Musou: Brise-Essaim du Brawler' },
    colors: { skin: 0x6e5947, armor: 0x4a2511, mask: 0xf97316, plasma: 0xf97316, dreads: 0x1a0c05 }
  },
  {
    id: 'disc_master_extinction_predator',
    name: 'DISC MASTER (AVP: EXTINCTION)',
    classTag: 'MAÎTRE DU SMART-DISC',
    icon: 'hunter_disc_master_ext',
    lore: 'Caste Disc Master d’Aliens versus Predator: Extinction (2003), virtuose du Smart-Disc guidé capable de découper des rangées entières de xénomorphes.',
    stats: { hp: 1140, maxHp: 1140, moveSpeed: 18.4, meleeDamage: 158, plasmaDamage: 280, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Orbite Tranchante du Disc Master' },
    colors: { skin: 0x5c6978, armor: 0x172b42, mask: 0x38bdf8, plasma: 0x38bdf8, dreads: 0x0a131f }
  },
  {
    id: 'stalker_extinction_predator',
    name: 'STALKER (AVP: EXTINCTION)',
    classTag: 'TIREUR D’ÉLITE LV-742',
    icon: 'hunter_stalker_ext',
    lore: 'Caste Stalker d’Aliens versus Predator: Extinction (2003), éclaireur à vision multispectrale avancée spécialiste de la traque à distance.',
    stats: { hp: 1120, maxHp: 1120, moveSpeed: 18.6, meleeDamage: 154, plasmaDamage: 300, plasmaEnergyCost: 14 },
    weapons: { uniqueAbility: 'Musou: Visée Spectrale du Stalker LV-742' },
    colors: { skin: 0x586b58, armor: 0x1d3822, mask: 0x4ade80, plasma: 0x22c55e, dreads: 0x0c170e }
  },
  {
    id: 'exalted_phg_predator',
    name: 'EXALTED (HUNTING GROUNDS)',
    classTag: 'CHASSERESSE AUX LAMES-TROPHÉES',
    icon: 'hunter_exalted_phg',
    lore: 'Classe DLC Exalted de Predator: Hunting Grounds, guerrière ornée de lames de trophées forgées en parure de combat et experte au katana.',
    stats: { hp: 1160, maxHp: 1160, moveSpeed: 19.0, meleeDamage: 168, plasmaDamage: 270, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Lames Exaltées du Trophée' },
    colors: { skin: 0x6e545c, armor: 0x421524, mask: 0xfb7185, plasma: 0xf43f5e, dreads: 0x18070d }
  },
  {
    id: 'captured_phg_predator',
    name: 'CAPTURED (HUNTING GROUNDS)',
    classTag: 'PRISONNIER LIBÉRÉ',
    icon: 'hunter_captured_phg',
    lore: 'Classe Captured de Predator: Hunting Grounds, inspirée du chasseur enchaîné sur la planète de chasse : bio-masque marqué au combat, lames et Combistick.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 18.2, meleeDamage: 164, plasmaDamage: 275, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Bris des Chaînes de la Réserve' },
    colors: { skin: 0x6d6552, armor: 0x2d3740, mask: 0x94a3b8, plasma: 0x38bdf8, dreads: 0x111518 }
  },
  {
    id: 'father_phg_predator',
    name: 'FATHER ELDER (HUNTING GROUNDS)',
    classTag: 'PATRIARCHE DU CODEX',
    icon: 'hunter_father_phg',
    lore: 'Chef Elder Father de Predator: Hunting Grounds, gardien strict du Codex Yautja. Armure dorée-bronze cérémonielle, katana ancien et Smart-Disc.',
    stats: { hp: 1320, maxHp: 1320, moveSpeed: 16.4, meleeDamage: 176, plasmaDamage: 290, plasmaEnergyCost: 18 },
    weapons: { uniqueAbility: 'Musou: Décret Sacré du Père Ancien' },
    colors: { skin: 0x73634b, armor: 0x4a3519, mask: 0xf59e0b, plasma: 0xfbbf24, dreads: 0x1a130a }
  },
  {
    id: 'last_clan_gb_predator',
    name: 'DERNIER DU CLAN (GAME BOY 1993)',
    classTag: 'SURVIVANT D’ALPHA CENTAURI',
    icon: 'hunter_last_clan_gb',
    lore: 'Protagoniste d’Alien vs Predator: The Last of His Clan (Game Boy, 1993), dernier guerrier de son clan lancé seul contre la Reine d’Alpha Centauri 3.',
    stats: { hp: 1200, maxHp: 1200, moveSpeed: 18.0, meleeDamage: 166, plasmaDamage: 270, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Dernière Vengeance d’Alpha Centauri' },
    colors: { skin: 0x605872, armor: 0x2a1f45, mask: 0xa78bfa, plasma: 0xa78bfa, dreads: 0x120c1f }
  },
  {
    id: 'jaguar_warrior_predator',
    name: 'JEUNE GUERRIER (ATARI JAGUAR 1994)',
    classTag: 'INITIÉ DE CAMP GOLGOTHA',
    icon: 'hunter_jaguar_1994',
    lore: 'Protagoniste Yautja d’Alien vs Predator (Atari Jaguar, 1994), accomplissant son épreuve d’honneur dans les coursives infestées de Camp Golgotha.',
    stats: { hp: 1160, maxHp: 1160, moveSpeed: 18.4, meleeDamage: 164, plasmaDamage: 275, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Épreuve de Camp Golgotha 1994' },
    colors: { skin: 0x5d705c, armor: 0x1a382c, mask: 0x34d399, plasma: 0x34d399, dreads: 0x0a1712 }
  },
  {
    id: 'mkx_predator',
    name: 'PREDATOR (MORTAL KOMBAT X)',
    classTag: 'COMBATTANT D’OUTWORLD',
    icon: 'hunter_mkx_guest',
    lore: 'Invité emblématique de Mortal Kombat X (2015) réunissant ses styles Hish-Qu-Ten, Warrior et Hunter : lames fulgurantes, pièges lasers et Smart-Disc.',
    stats: { hp: 1220, maxHp: 1220, moveSpeed: 18.8, meleeDamage: 174, plasmaDamage: 285, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Fatalité Plasma d’Outworld' },
    colors: { skin: 0x706552, armor: 0x302424, mask: 0xd1d5db, plasma: 0xef4444, dreads: 0x140d0d }
  },
  {
    id: 'kwei_predator',
    name: 'KWEI (BADLANDS)',
    classTag: 'FRÈRE & MENTOR DE DEK',
    icon: 'hunter_kwei_badlands',
    lore: 'Guerrier aguerri de Predator: Badlands, frère aîné et protecteur de Dek face aux rigueurs du clan. Armure sobre de terrain et lance Combistick maîtrisée.',
    stats: { hp: 1260, maxHp: 1260, moveSpeed: 17.6, meleeDamage: 170, plasmaDamage: 280, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Serment Fraternel de Genna' },
    colors: { skin: 0x6f614d, armor: 0x26323d, mask: 0x94a3b8, plasma: 0x38bdf8, dreads: 0x101419 }
  },
  {
    id: 'lava_planet_predator',
    name: 'LAVA PLANET (KENNER / NECA)',
    classTag: 'TRAQUEUR VOLCANIQUE',
    icon: 'hunter_lava_planet',
    lore: 'Chasseur de la gamme Kenner/NECA équipé d’un blindage thermique obsidienne-magma conçu pour les caldeiras actives et les proies blindées.',
    stats: { hp: 1340, maxHp: 1340, moveSpeed: 16.4, meleeDamage: 180, plasmaDamage: 295, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Éruption Magmatique de la Caldeira' },
    colors: { skin: 0x5c3728, armor: 0x261410, mask: 0xf97316, plasma: 0xfb923c, dreads: 0x140805 }
  },
  {
    id: 'viper_predator',
    name: 'VIPER (KENNER / NECA)',
    classTag: 'EMBUSQUÉ VENIMEUX',
    icon: 'hunter_viper_neca',
    lore: 'Prédateur serpentine de l’hommage Kenner/NECA au bio-masque à crocs émeraude, spécialisé dans les frappes foudroyantes en milieu marécageux.',
    stats: { hp: 1140, maxHp: 1140, moveSpeed: 19.2, meleeDamage: 166, plasmaDamage: 270, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Morsure Neuro-Venin de la Vipère' },
    colors: { skin: 0x4b6b45, armor: 0x173020, mask: 0x4ade80, plasma: 0x22c55e, dreads: 0x09160e }
  },
  {
    id: 'cracked_tusk_predator',
    name: 'CRACKED TUSK (KENNER / NECA)',
    classTag: 'VÉTÉRAN AU CROC BRISÉ',
    icon: 'hunter_cracked_tusk',
    lore: 'Chasseur vétéran de l’hommage Kenner/NECA reconnu à sa mandibule fracturée, sa cuirasse dorée-bronze et sa lance Combistick de bataille.',
    stats: { hp: 1280, maxHp: 1280, moveSpeed: 17.2, meleeDamage: 174, plasmaDamage: 280, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Estocade du Croc Brisé' },
    colors: { skin: 0x73624a, armor: 0x47331a, mask: 0xf59e0b, plasma: 0xfbbf24, dreads: 0x18120a }
  },
  {
    id: 'ghost_predator',
    name: 'GHOST (KENNER / NECA)',
    classTag: 'SPECTRE CAMOUFLÉ',
    icon: 'hunter_ghost_neca',
    lore: 'Chasseur furtif de la lignée Kenner/NECA à l’armure chrome-albâtre optimisée pour la réfraction optique et les exécutions silencieuses au katana.',
    stats: { hp: 1120, maxHp: 1120, moveSpeed: 19.5, meleeDamage: 168, plasmaDamage: 275, plasmaEnergyCost: 14 },
    weapons: { uniqueAbility: 'Musou: Déluge Spectral du Fantôme' },
    colors: { skin: 0x7d8a96, armor: 0x334155, mask: 0xe2e8f0, plasma: 0x93c5fd, dreads: 0x1e293b }
  },
  {
    id: 'scavage_predator',
    name: 'SCAVAGE (KENNER / NECA)',
    classTag: 'FAUCHEUR D’OSSEMENTS',
    icon: 'hunter_scavage_neca',
    lore: 'Prédateur barbare de la gamme Kenner/NECA au masque de crâne massif, mêlant faucille Alpha et hache lourde pour briser les carapaces.',
    stats: { hp: 1320, maxHp: 1320, moveSpeed: 16.6, meleeDamage: 178, plasmaDamage: 270, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Fauchage Osseux de Scavage' },
    colors: { skin: 0x6b5643, armor: 0x38281c, mask: 0xd6ccc2, plasma: 0xf59e0b, dreads: 0x17100b }
  },
  {
    id: 'spiked_tail_predator',
    name: 'SPIKED TAIL (KENNER / NECA)',
    classTag: 'ARTILLEUR BIOMÉCANIQUE',
    icon: 'hunter_spiked_tail',
    lore: 'Guerrier cyber-organique Kenner/NECA doté d’une crête dorsale à pointes et d’une double batterie plasma pour saturer les fronts de la ruche.',
    stats: { hp: 1240, maxHp: 1240, moveSpeed: 17.8, meleeDamage: 170, plasmaDamage: 300, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Salve Biomécanique Spiked Tail' },
    colors: { skin: 0x546670, armor: 0x1d2b3a, mask: 0x38bdf8, plasma: 0x0ea5e9, dreads: 0x0b121a }
  },
  {
    id: 'extinction_hunter_predator',
    name: 'HUNTER (AVP EXTINCTION)',
    classTag: 'TIREUR D’ÉLITE LV-742',
    icon: 'hunter_extinction_ranged',
    lore: 'Unité Hunter d’Aliens versus Predator: Extinction (2003), spécialisée dans la détection multi-spectrale et l’appui plasma à longue distance.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 18.2, meleeDamage: 164, plasmaDamage: 295, plasmaEnergyCost: 14 },
    weapons: { uniqueAbility: 'Musou: Tir de Précision LV-742' },
    colors: { skin: 0x5c6e68, armor: 0x183036, mask: 0x22d3ee, plasma: 0x06b6d4, dreads: 0x0b161a }
  },
  {
    id: 'hashori_predator',
    name: 'HASHORI (WIDOW CLAN · RAGE WAR)',
    classTag: 'GUERRIÈRE DU WIDOW CLAN',
    icon: 'hunter_hashori_widow',
    lore: 'Guerrière Yautja du Widow Clan dans la trilogie The Rage War, redoutable duelliste au katana engagée contre la Rage et les essaims hybrides.',
    stats: { hp: 1200, maxHp: 1200, moveSpeed: 19.2, meleeDamage: 174, plasmaDamage: 280, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Danse de la Veuve (Widow Clan)' },
    colors: { skin: 0x6e545c, armor: 0x3b1224, mask: 0xf43f5e, plasma: 0xfb7185, dreads: 0x17060d }
  },
  {
    id: 'renegade_predator',
    name: 'RENEGADE (KENNER / NECA)',
    classTag: 'DISSIDENT CUIRASSÉ',
    icon: 'hunter_renegade_neca',
    lore: 'Prédateur dissident de l’hommage Kenner/NECA à la cuirasse bronze-carbone et au bio-masque nervuré, armé d’un Combistick et d’un Smart-Disc.',
    stats: { hp: 1260, maxHp: 1260, moveSpeed: 17.6, meleeDamage: 172, plasmaDamage: 285, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Assaut Dissident du Renégat' },
    colors: { skin: 0x6e5c48, armor: 0x3d2414, mask: 0xf97316, plasma: 0xfb923c, dreads: 0x170c06 }
  },
  {
    id: 'shesh_kuk_predator',
    name: 'SHESH-KUK (HISH-QU-TEN)',
    classTag: 'CHEF D’EXPÉDITION HISH',
    icon: 'hunter_shesh_kuk',
    lore: 'Chef de chasse Hish-Qu-Ten de Forever Midnight : stature imposante, faucille rituelle et maîtrise des terrains nocturnes extrêmes.',
    stats: { hp: 1320, maxHp: 1320, moveSpeed: 16.8, meleeDamage: 178, plasmaDamage: 285, plasmaEnergyCost: 17 },
    weapons: { uniqueAbility: 'Musou: Fureur de la Glande Hish-Qu-Ten' },
    colors: { skin: 0x66494e, armor: 0x33141f, mask: 0xe11d48, plasma: 0xf43f5e, dreads: 0x14060b }
  },
  {
    id: 'shorty_predator',
    name: 'SHORTY / LAR’NIX’VA (AVP WAR)',
    classTag: 'RIVAL DE MACHIKO',
    icon: 'hunter_shorty_war',
    lore: 'Jeune chasseur impétueux du clan de Top-Knot dans AVP: War et Hunter’s Planet, vif au corps-à-corps et rival farouche de Machiko Noguchi.',
    stats: { hp: 1140, maxHp: 1140, moveSpeed: 19.0, meleeDamage: 168, plasmaDamage: 270, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Tourbillon Impétueux de Shorty' },
    colors: { skin: 0x70674c, armor: 0x363119, mask: 0xfacc15, plasma: 0xfde047, dreads: 0x171408 }
  },
  {
    id: 'skinner_predator',
    name: 'SKINNER (MARVEL · BAD BLOOD)',
    classTag: 'ÉCORCHEUR SANS CLAN',
    icon: 'hunter_skinner_marvel',
    lore: 'Bad Blood solitaire de Predator vs. Spider-Man, chasseur sans clan ni honneur maniant faucille et hache lourde dans des embuscades brutales.',
    stats: { hp: 1240, maxHp: 1240, moveSpeed: 18.4, meleeDamage: 178, plasmaDamage: 275, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Écorchage Sanglant de Skinner' },
    colors: { skin: 0x5c4242, armor: 0x2b1010, mask: 0xdc2626, plasma: 0xef4444, dreads: 0x120505 }
  },
  {
    id: 'tichinde_predator',
    name: 'TICHINDE (AVP PREY · MACHIKO)',
    classTag: 'JEUNE SANG REBELLE',
    icon: 'hunter_tichinde_prey',
    lore: 'Chasseur rebelle du roman AVP: Prey (cycle Machiko), dont la désobéissance précipite la chute de l’expédition sur Ryushi.',
    stats: { hp: 1180, maxHp: 1180, moveSpeed: 18.2, meleeDamage: 168, plasmaDamage: 275, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Charge Rebelle de Tichinde' },
    colors: { skin: 0x61576e, armor: 0x2a1c3d, mask: 0xa855f7, plasma: 0xc084fc, dreads: 0x110a1a }
  },
  {
    id: 'predator_archie_crossover',
    name: 'CHASSEUR DE RIVERDALE (ARCHIE VS PREDATOR)',
    classTag: 'TRAQUEUR CROSSOVER',
    icon: 'hunter_archie_crossover',
    lore: 'Incarnation crossover d’Archie vs. Predator (Dark Horse), adaptant l’arsenal classique Yautja à une traque décalée hors continuité principale.',
    stats: { hp: 1160, maxHp: 1160, moveSpeed: 18.6, meleeDamage: 166, plasmaDamage: 280, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Chasse Pop de Riverdale' },
    colors: { skin: 0x626c75, armor: 0x1e2e42, mask: 0x38bdf8, plasma: 0x0ea5e9, dreads: 0x0c141f }
  },
  // === v92.0 — Yautja_Base @ 32018b8 Roster Expansion (Lost Tribe, Rage War, Rift War, Badlands, AVP 2010 & Comics) ===
  {
    id: 'lost_tribe_guardian',
    name: 'GUARDIAN / GORT (LOST TRIBE · P2)',
    classTag: 'GARDE DU VAISSEAU PERDU',
    icon: 'hunter_lost_tribe_guardian',
    lore: 'Membre cuirassé du Clan Perdu de Predator 2 (1990), reconnaissable à son bio-masque nervuré Gort hérité du prototype initial et son armure bronze patinée.',
    stats: { hp: 1310, maxHp: 1310, moveSpeed: 17.5, meleeDamage: 174, plasmaDamage: 290, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Rempart du Clan Perdu' },
    colors: { skin: 0x73624a, armor: 0x3e2d1c, mask: 0xc29356, plasma: 0xf59e0b, dreads: 0x1a120a }
  },
  {
    id: 'lost_tribe_warrior',
    name: 'WARRIOR / RAM (LOST TRIBE · P2)',
    classTag: 'GUERRIER DE LA TRIBU PERDUE',
    icon: 'hunter_lost_tribe_warrior',
    lore: 'Guerrier d’assaut du vaisseau de Predator 2 (1990) à la peau sombre bleutée, doté d’un bio-masque cornu et d’une hache cérémonielle de combat rapproché.',
    stats: { hp: 1290, maxHp: 1290, moveSpeed: 17.9, meleeDamage: 178, plasmaDamage: 280, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Charge Cornue de Ram' },
    colors: { skin: 0x4b5c6e, armor: 0x26313d, mask: 0x94a3b8, plasma: 0x38bdf8, dreads: 0x0f172a }
  },
  {
    id: 'lost_tribe_boar',
    name: 'BOAR (LOST TRIBE · P2)',
    classTag: 'BRISEUR DE LIGNE · P2',
    icon: 'hunter_lost_tribe_boar',
    lore: 'Chasseur massif du Clan Perdu de Los Angeles, frère d’armes de Guardian portant un bio-masque allongé et des défenses d’os sur l’épaulette.',
    stats: { hp: 1340, maxHp: 1340, moveSpeed: 17.1, meleeDamage: 180, plasmaDamage: 275, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Boutoir d’Os du Clan' },
    colors: { skin: 0x755948, armor: 0x38251a, mask: 0xd97706, plasma: 0xfb923c, dreads: 0x1c100a }
  },
  {
    id: 'lost_tribe_shaman',
    name: 'SHAMAN / HIPPIE (LOST TRIBE · P2)',
    classTag: 'MYSTIQUE DU CLAN PERDU',
    icon: 'hunter_lost_tribe_shaman',
    lore: 'Sage rituel du Clan Perdu (Predator 2), paré d’ornements osseux, d’une cape tissée et d’une lame courbe d’offrande pour les chasses cérémonielles.',
    stats: { hp: 1210, maxHp: 1210, moveSpeed: 18.4, meleeDamage: 170, plasmaDamage: 295, plasmaEnergyCost: 14 },
    weapons: { uniqueAbility: 'Musou: Rite des Ossements de LA' },
    colors: { skin: 0x6f6853, armor: 0x363222, mask: 0xeab308, plasma: 0xfde047, dreads: 0x1c1911 }
  },
  {
    id: 'lost_tribe_snake',
    name: 'SNAKE / SHADOW (LOST TRIBE · P2)',
    classTag: 'OMBRE FURTIVE · P2',
    icon: 'hunter_lost_tribe_snake',
    lore: 'Infiltrateur furtif du Clan Perdu à la peau écaillée sombre, privilégiant les attaques par surprise au Combistick et au Smart-Disc dans les ruelles nocturnes.',
    stats: { hp: 1170, maxHp: 1170, moveSpeed: 19.3, meleeDamage: 172, plasmaDamage: 280, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Morsure de l’Ombre 1997' },
    colors: { skin: 0x454f44, armor: 0x1b241d, mask: 0x4ade80, plasma: 0x22c55e, dreads: 0x0a110c }
  },
  {
    id: 'lost_tribe_stalker',
    name: 'STALKER (LOST TRIBE · P2)',
    classTag: 'TRAQUEUR NOCTURNE · P2',
    icon: 'hunter_lost_tribe_stalker',
    lore: 'Vétéran agile du vaisseau de Predator 2, reconnaissable à son plastron léger cuivré et ses traques méthodiques sous vision thermique.',
    stats: { hp: 1200, maxHp: 1200, moveSpeed: 18.8, meleeDamage: 170, plasmaDamage: 285, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Piste Thermique de Los Angeles' },
    colors: { skin: 0x6e5f4b, armor: 0x3b2c1d, mask: 0xb45309, plasma: 0xf59e0b, dreads: 0x1a120a }
  },
  {
    id: 'lost_tribe_armored',
    name: 'ARMORED LOST / BORG (LOST TRIBE · P2)',
    classTag: 'CUIRASSIER CYBERNÉTIQUE · P2',
    icon: 'hunter_lost_tribe_armored',
    lore: 'Chasseur lourdement blindé du Clan Perdu surnommé Borg, doté d’un bio-masque angulaire renforcé et d’un canon plasma calibré pour les cibles blindées.',
    stats: { hp: 1360, maxHp: 1360, moveSpeed: 16.9, meleeDamage: 176, plasmaDamage: 300, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Salve Blindée de Borg' },
    colors: { skin: 0x57616b, armor: 0x222c36, mask: 0x60a5fa, plasma: 0x3b82f6, dreads: 0x0c131a }
  },
  {
    id: 'lost_tribe_scout',
    name: 'SCOUT (LOST TRIBE · P2)',
    classTag: 'ÉCLAIREUR TIREUR · P2',
    icon: 'hunter_lost_tribe_scout',
    lore: 'Éclaireur rapide du Clan Perdu spécialisé dans la reconnaissance à longue portée et les tirs plasma chirurgicaux depuis les toits.',
    stats: { hp: 1140, maxHp: 1140, moveSpeed: 19.6, meleeDamage: 162, plasmaDamage: 305, plasmaEnergyCost: 13 },
    weapons: { uniqueAbility: 'Musou: Tir de Guet du Clan Perdu' },
    colors: { skin: 0x646e5d, armor: 0x263329, mask: 0x2dd4bf, plasma: 0x14b8a6, dreads: 0x0d1712 }
  },
  {
    id: 'kalakta_elder_predator',
    name: 'KALAKTA (677e CLAN · RAGE WAR)',
    classTag: 'ANCIEN STRATÈGE · RAGE WAR',
    icon: 'hunter_kalakta_rage_war',
    lore: 'Ancien respecté du 677e clan dans la trilogie The Rage War (Incursion / Invasion), orchestrant la coalition Yautja face à la menace de la Rage.',
    stats: { hp: 1380, maxHp: 1380, moveSpeed: 17.4, meleeDamage: 184, plasmaDamage: 305, plasmaEnergyCost: 14 },
    weapons: { uniqueAbility: 'Musou: Décret du 677e Clan' },
    colors: { skin: 0x6b5c4a, armor: 0x3b2a17, mask: 0xfbbf24, plasma: 0xf59e0b, dreads: 0x1c140a }
  },
  {
    id: 'yaquita_wounded_predator',
    name: 'YAQUITA (WOUNDED CLAN · RAGE WAR)',
    classTag: 'CHASSEUSE À RÉPULSEUR',
    icon: 'hunter_yaquita_wounded',
    lore: 'Chasseuse vétérane du Wounded Clan (Armageddon), amputée des deux jambes et montée sur harnais répulseur anti-gravité, redoutable en précision tactique.',
    stats: { hp: 1190, maxHp: 1190, moveSpeed: 19.4, meleeDamage: 168, plasmaDamage: 310, plasmaEnergyCost: 13 },
    weapons: { uniqueAbility: 'Musou: Orbite Répulsive du Wounded Clan' },
    colors: { skin: 0x5c6870, armor: 0x1f2d3d, mask: 0x38bdf8, plasma: 0x0ea5e9, dreads: 0x0c1520 }
  },
  {
    id: 'ny_ytap_battlemaster_predator',
    name: 'NY’YTAP (BATTLEMASTER · RIFT WAR)',
    classTag: 'ANCIEN BATTLEMASTER LV-363',
    icon: 'hunter_ny_ytap_rift',
    lore: 'Ancien Battlemaster d’Aliens vs. Predators: Rift War, commandant les forces Yautja sur LV-363 avec une maîtrise absolue de la lance et du plasma.',
    stats: { hp: 1350, maxHp: 1350, moveSpeed: 17.3, meleeDamage: 182, plasmaDamage: 295, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Foudre du Battlemaster LV-363' },
    colors: { skin: 0x63554b, armor: 0x2d221c, mask: 0xf97316, plasma: 0xea580c, dreads: 0x140e0b }
  },
  {
    id: 'wakanda_prince_predator',
    name: 'PRINCE YAUTJA (WAKANDA)',
    classTag: 'HÉRITIER ROYAL · WAKANDA',
    icon: 'hunter_wakanda_prince',
    lore: 'Fils cadet du Predator King et frère de Graveyard (Predator vs. Black Panther), stratège intrépide équipé d’une prothèse de combat renforcée au vibranium.',
    stats: { hp: 1260, maxHp: 1260, moveSpeed: 18.7, meleeDamage: 178, plasmaDamage: 295, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Griffe Vibranium du Prince' },
    colors: { skin: 0x554c66, armor: 0x261a3d, mask: 0xc084fc, plasma: 0xa855f7, dreads: 0x120a1f }
  },
  {
    id: 'njohrr_badlands_predator',
    name: 'NJOHRR (PÈRE DE DEK · BADLANDS)',
    classTag: 'PATRIARCHE DE GENNA',
    icon: 'hunter_njohrr_badlands',
    lore: 'Père impitoyable de Dek et Kwei dans Predator: Badlands (2025), chef de clan au bio-masque ancestral imposant les lois brutales des terres arides.',
    stats: { hp: 1390, maxHp: 1390, moveSpeed: 17.0, meleeDamage: 186, plasmaDamage: 290, plasmaEnergyCost: 16 },
    weapons: { uniqueAbility: 'Musou: Sentence du Patriarche de Genna' },
    colors: { skin: 0x6e5043, armor: 0x361e16, mask: 0xea580c, plasma: 0xf97316, dreads: 0x170c08 }
  },
  {
    id: 'claw_avp2010_predator',
    name: 'CLAW (AVP 2010 · BG-386)',
    classTag: 'GRIFFE ÉLITE BG-386',
    icon: 'hunter_claw_avp2010',
    lore: 'Chasseur d’élite d’Aliens vs. Predator (2010) opérant sur BG-386, reconnaissable à ses lames renforcées et sa traque impitoyable dans les ruines de la pyramide.',
    stats: { hp: 1230, maxHp: 1230, moveSpeed: 18.9, meleeDamage: 176, plasmaDamage: 285, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Lacération Élite de BG-386' },
    colors: { skin: 0x526158, armor: 0x1e2c24, mask: 0x10b981, plasma: 0x34d399, dreads: 0x0b140f }
  },
  {
    id: 'overkill_predator',
    name: 'OVERKILL (COMICS EXPANDED)',
    classTag: 'ARSENAL LOURD',
    icon: 'hunter_overkill_comics',
    lore: 'Chasseur lourdement surarmé recensé dans le catalogue étendu Yautja_Base, privilégiant la puissance de feu saturante et les lames massives.',
    stats: { hp: 1370, maxHp: 1370, moveSpeed: 16.7, meleeDamage: 184, plasmaDamage: 310, plasmaEnergyCost: 15 },
    weapons: { uniqueAbility: 'Musou: Saturation Plasma Overkill' },
    colors: { skin: 0x614c4c, armor: 0x361616, mask: 0xef4444, plasma: 0xf87171, dreads: 0x170808 }
  },
  {
    id: 'sister_midnight_predator',
    name: 'SISTER MIDNIGHT (COMICS EXPANDED)',
    classTag: 'LAME NOCTURNE',
    icon: 'hunter_sister_midnight',
    lore: 'Chasseuse nocturne de l’univers étendu comics (Yautja_Base), experte des embuscades silencieuses, du camouflage prolongé et des frappes chirurgicales.',
    stats: { hp: 1160, maxHp: 1160, moveSpeed: 19.7, meleeDamage: 174, plasmaDamage: 285, plasmaEnergyCost: 14 },
    weapons: { uniqueAbility: 'Musou: Éclipse de Minuit' },
    colors: { skin: 0x454761, armor: 0x161830, mask: 0x818cf8, plasma: 0x6366f1, dreads: 0x080917 }
  },
  ...EXPANDED_YAUTJA_HUNTERS_V93.map(h => ({
    id: h.id,
    name: h.name,
    classTag: h.classTag,
    icon: h.icon,
    media: h.media,
    lore: h.lore,
    stats: { ...h.stats },
    weapons: { uniqueAbility: h.weapons.uniqueAbility },
    colors: { ...h.colors }
  }))
];

export const EXTENDED_HUNTERS_DATA = Object.freeze(EXTENDED_CHARACTER_PRESENTATIONS.map(buildCharacterRecord));
export const PLAYABLE_HUNTERS_DATA = Object.freeze([...CHARACTERS_DATA, ...EXTENDED_HUNTERS_DATA]);

const existingArmoryIds = new Set(ULTIMATE_YAUTJA_ARMORY.map(i => i.id));
export const COMPLETE_YAUTJA_ARMORY = Object.freeze([
  ...ULTIMATE_YAUTJA_ARMORY,
  ...EXTENDED_YAUTJA_ARMORY_V93.filter(item => !existingArmoryIds.has(item.id)).map(item => {
    const rec = {
      id: item.id,
      name: item.name,
      origin: item.source,
      category: item.category,
      desc: item.desc,
      fidelity1to1Verified: false
    };
    const resolved = resolveYautjaBaseWeapon(item.id);
    Object.defineProperty(rec, 'yautjaBaseRefs', { value: resolved ? Object.freeze([resolved]) : Object.freeze([]) });
    Object.defineProperty(rec, 'yautjaBaseStatus', { value: resolved?.verification ?? 'unmapped' });
    return Object.freeze(rec);
  })
]);

export function findPlayableHunter(characterId) {
  if (typeof characterId !== 'string') return PLAYABLE_HUNTERS_DATA[0];
  return PLAYABLE_HUNTERS_DATA.find(c => c.id === characterId) || PLAYABLE_HUNTERS_DATA[0];
}

// Documentary identities accompany the current reference kits. They never
// replace display labels, local save IDs, equipment permissions or statistics.
for (const [group, collection, records] of [
  ['armory', 'hive-armory', ULTIMATE_YAUTJA_ARMORY],
  ['characters', 'hive-characters', CHARACTERS_DATA],
  ['characters', 'hive-characters', EXTENDED_HUNTERS_DATA]
]) {
  for (const record of records) {
    const identity = resolveAlienBaseIdentityV1(group, record.id);
    if (identity) {
      Object.defineProperty(record, 'sharedEntityId', { value: identity.id });
      const references = getAlienBaseCrossReferencesV2(identity.id);
      if (references.length) Object.defineProperty(record, 'sharedSourceRefsV2', { value: references });
    }
    const ybRefs = resolveYautjaBaseLocal(record.id, collection);
    const ybStatus = ybRefs.length ? ybRefs[0].verification : (getYautjaBaseUnresolvedEntry(record.id, collection) ? 'unresolved' : 'unmapped');
    Object.defineProperty(record, 'yautjaBaseRefs', { value: ybRefs });
    Object.defineProperty(record, 'yautjaBaseStatus', { value: ybStatus });
  }
}

export { resolveAlienBaseIdentityV1, YAUTJA_ALIEN_BASE_V1 } from './alien-base-v1.js';
export { ALIEN_BASE_V2_CROSSREF_PREVIEW, getAlienBaseCrossReferencesV2 } from './alien-base-v2-crossrefs.js';
export {
  YAUTJA_BASE_AUTHORITY,
  YAUTJA_BASE_REGISTRY,
  resolveYautjaBaseLocal,
  resolveYautjaBaseExternal,
  resolveYautjaBaseBiomask,
  resolveYautjaBaseVehicle,
  resolveYautjaBaseLocation,
  resolveYautjaBaseBoss,
  resolveYautjaBaseWeapon,
  getYautjaBaseSharedArsenalLinks,
  getYautjaBaseSharedArsenalCandidate,
  getYautjaBaseReviewIssues,
  getYautjaBaseUnresolvedArmory,
  getYautjaBaseDossierSummary
} from './YautjaBaseRegistry.js';
