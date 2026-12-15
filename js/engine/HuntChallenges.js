/* Constrained Hunt Challenges (HW-DEC-36), Hunt Combat Difficulty Tiers (HW-DEC-36),
 * and Equipable Boss Trophy Relics (HW-DEC-34).
 *
 * Contract #3 (AGENTS.md): Hunt Combat Difficulty NEVER applies to strategic
 * BattleSimulation operations, whose tactical difficulty only adjusts AI
 * decisions and delays without changing allocations, identities, HP or damage. */
import { readStored, readStoredObject, writeStored } from '../ui/storage.js';

const COMPLETED_CHALLENGES_KEY = 'yautja_completed_challenges_v1';
const EQUIPPED_RELIC_KEY = 'yautja_equipped_relic_v1';
const HUNT_DIFFICULTY_KEY = 'yautja_hunt_difficulty_v1';

const deepFreeze = value => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return value;
};

export const HUNT_DIFFICULTY_TIERS = deepFreeze({
  initiate: {
    id: 'initiate',
    label: 'INITIÉ (Dégâts subis ×0.75 · Honneur ×0.85)',
    shortLabel: 'INITIÉ',
    enemyDamageMult: 0.75,
    enemySpeedMult: 0.92,
    honorMult: 0.85
  },
  standard: {
    id: 'standard',
    label: 'CHASSEUR — STANDARD (Équilibré ×1.0)',
    shortLabel: 'CHASSEUR',
    enemyDamageMult: 1.0,
    enemySpeedMult: 1.0,
    honorMult: 1.0
  },
  veteran: {
    id: 'veteran',
    label: 'ÉLITE ENSANGLANTÉ (Dégâts subis ×1.3 · Honneur ×1.35)',
    shortLabel: 'ÉLITE',
    enemyDamageMult: 1.30,
    enemySpeedMult: 1.08,
    honorMult: 1.35
  },
  apex: {
    id: 'apex',
    label: 'ANCIEN — CAUCHEMAR (Dégâts subis ×1.6 · Honneur ×1.75)',
    shortLabel: 'ANCIEN',
    enemyDamageMult: 1.60,
    enemySpeedMult: 1.15,
    honorMult: 1.75
  }
});

export function resolveHuntDifficulty(difficultyId, { isBattleSimulation = false } = {}) {
  if (isBattleSimulation) return HUNT_DIFFICULTY_TIERS.standard;
  if (typeof difficultyId === 'string' && Object.hasOwn(HUNT_DIFFICULTY_TIERS, difficultyId)) {
    return HUNT_DIFFICULTY_TIERS[difficultyId];
  }
  return HUNT_DIFFICULTY_TIERS.standard;
}

export function readStoredHuntDifficulty() {
  const saved = readStored(HUNT_DIFFICULTY_KEY, 'standard');
  return Object.hasOwn(HUNT_DIFFICULTY_TIERS, saved) ? saved : 'standard';
}

export function saveStoredHuntDifficulty(difficultyId) {
  const valid = typeof difficultyId === 'string' && Object.hasOwn(HUNT_DIFFICULTY_TIERS, difficultyId)
    ? difficultyId
    : 'standard';
  writeStored(HUNT_DIFFICULTY_KEY, valid);
  return valid;
}

export const BOSS_TROPHY_RELICS = deepFreeze([
  {
    id: 'none',
    name: 'AUCUNE RELIQUE ÉQUIPÉE',
    shortLabel: 'SANS RELIQUE',
    iconId: 'wristblades',
    requiredTrophies: 0,
    summary: 'Kit standard sans bonus passif de salle des trophées.',
    bonuses: {}
  },
  {
    id: 'queen_crest',
    name: 'ÉCUSSON CHITINEUX DE REINE',
    shortLabel: 'ÉCUSSON REINE',
    iconId: 'acid_solvent',
    requiredTrophies: 1,
    summary: '+20% résistance aux projections d’acide xénomorphe.',
    bonuses: { acidResistanceBonus: 0.20 }
  },
  {
    id: 'praetorian_fang',
    name: 'CROC DE PRÉTORIEN GRAVÉ',
    shortLabel: 'CROC PRÉTORIEN',
    iconId: 'alpha_sickle',
    requiredTrophies: 3,
    summary: '+12% dégâts d’armes de mêlée Yautja.',
    bonuses: { meleeDamageMult: 1.12 }
  },
  {
    id: 'bad_blood_mandible',
    name: 'MANDIBULE PURGÉE DE RENÉGAT',
    shortLabel: 'MANDIBULE RENÉGAT',
    iconId: 'shuriken',
    requiredTrophies: 6,
    summary: '+25% génération de furie Musou par élimination.',
    bonuses: { musouGainMult: 1.25 }
  },
  {
    id: 'engineer_oculus',
    name: 'OCULUS FOSSILISÉ D’INGÉNIEUR',
    shortLabel: 'OCULUS INGÉNIEUR',
    iconId: 'plasma_caster',
    requiredTrophies: 10,
    summary: '-15% coût énergétique des tirs plasma.',
    bonuses: { plasmaCostMult: 0.85 }
  },
  {
    id: 'empress_crown',
    name: 'COURONNE D’IMPÉRATRICE MATRIARCHE',
    shortLabel: 'COURONNE MATRIARCHE',
    iconId: 'combistick',
    requiredTrophies: 15,
    summary: '+150 PV maximum et +15% régénération d’endurance.',
    bonuses: { maxHpBonus: 150, staminaRegenMult: 1.15 }
  },
  {
    id: 'grendel_warlord_helm',
    name: 'HEAUME DE GUERRE DU ROI GRENDEL',
    shortLabel: 'HEAUME GRENDEL',
    iconId: 'viking_axe',
    requiredTrophies: 12,
    summary: '+15% dégâts de mêlée et +100 PV maximum (trophée de Killer of Killers).',
    bonuses: { meleeDamageMult: 1.15, maxHpBonus: 100 }
  },
  {
    id: 'kalisk_apex_heart',
    name: 'CŒUR RÉGÉNÉRATIF DU KALISK',
    shortLabel: 'CŒUR KALISK',
    iconId: 'bio_mask',
    requiredTrophies: 20,
    summary: '+200 PV max, +20% régénération d’endurance et +15% résistance acide.',
    bonuses: { maxHpBonus: 200, staminaRegenMult: 1.20, acidResistanceBonus: 0.15 }
  },
  {
    id: 'mad_predator_mask',
    name: 'MASQUE ENRAGÉ DU MAD PREDATOR',
    shortLabel: 'MASQUE ENRAGÉ',
    iconId: 'wristblades',
    requiredTrophies: 14,
    summary: '+14% dégâts de mêlée et +8% vitesse de déplacement (trophée Capcom 1994).',
    bonuses: { meleeDamageMult: 1.14, moveSpeedMult: 1.08 }
  },
  {
    id: 'hybrid_king_crown',
    name: 'COURONNE DU ROI HYBRIDE',
    shortLabel: 'COURONNE HYBRIDE',
    iconId: 'honor_code',
    requiredTrophies: 24,
    summary: '+220 PV max, +18% résistance acide et +12% recharge Musou.',
    bonuses: { maxHpBonus: 220, acidResistanceBonus: 0.18, musouGainMult: 1.12 }
  },
  {
    id: 'stone_heart_reactor',
    name: 'RÉACTEUR CYBER DE STONE HEART',
    shortLabel: 'RÉACTEUR CYBER',
    iconId: 'plasma_caster',
    requiredTrophies: 18,
    summary: '+15% dégâts plasma et +12% régénération d’endurance (trophée Concrete Jungle).',
    bonuses: { plasmaDamageMult: 1.15, staminaRegenMult: 1.12 }
  },
  {
    id: 'predator_king_sigil',
    name: 'SCEAU ROYAL DU PREDATOR KING',
    shortLabel: 'SCEAU ROYAL',
    iconId: 'shield',
    requiredTrophies: 28,
    summary: '+250 PV max, +12% dégâts de mêlée et +15% recharge Musou.',
    bonuses: { maxHpBonus: 250, meleeDamageMult: 1.12, musouGainMult: 1.15 }
  },
  {
    id: 'super_last_hunt_trophy',
    name: 'TROPHÉE DU SUPER PREDATOR (THE LAST HUNT)',
    shortLabel: 'TROPHÉE LAST HUNT',
    iconId: 'bio_mask',
    requiredTrophies: 26,
    summary: '+180 PV max, +12% dégâts plasma et +10% vitesse de déplacement.',
    bonuses: { maxHpBonus: 180, plasmaDamageMult: 1.12, moveSpeedMult: 1.10 }
  },
  {
    id: 'ancient_elder_crest',
    name: 'BLASON DU PATRIARCHE DU CODEX',
    shortLabel: 'BLASON ANCIEN',
    iconId: 'honor_code',
    requiredTrophies: 32,
    summary: '+300 PV max, +15% dégâts de mêlée et +20% régénération d’endurance.',
    bonuses: { maxHpBonus: 300, meleeDamageMult: 1.15, staminaRegenMult: 1.20 }
  },
  {
    id: 'razor_claws_talon',
    name: 'FAUX CHITINEUSE DE RAZOR CLAWS',
    shortLabel: 'FAUX RAZOR CLAWS',
    iconId: 'alpha_sickle',
    requiredTrophies: 16,
    summary: '+14% dégâts de mêlée et +12% régénération d’endurance.',
    bonuses: { meleeDamageMult: 1.14, staminaRegenMult: 1.12 }
  },
  {
    id: 'mkx_kombat_trophy',
    name: 'TROPHÉE D’OUTWORLD (KOMBAT X)',
    shortLabel: 'TROPHÉE OUTWORLD',
    iconId: 'smart_disc',
    requiredTrophies: 36,
    summary: '+220 PV max, +12% dégâts plasma et +12% dégâts de mêlée.',
    bonuses: { maxHpBonus: 220, plasmaDamageMult: 1.12, meleeDamageMult: 1.12 }
  },
  {
    id: 'chrysalis_carapace_plate',
    name: 'PLAQUE DORSALE DE CHRYSALIS',
    shortLabel: 'CARAPACE CHRYSALIS',
    iconId: 'shield',
    requiredTrophies: 20,
    summary: '+260 PV max et +15% régénération d’endurance.',
    bonuses: { maxHpBonus: 260, staminaRegenMult: 1.15 }
  },
  {
    id: 'cracked_tusk_fang',
    name: 'CROC BRISÉ DU VÉTÉRAN KENNER',
    shortLabel: 'CROC BRISÉ',
    iconId: 'honor_code',
    requiredTrophies: 30,
    summary: '+16% dégâts de mêlée et +12% recharge Musou.',
    bonuses: { meleeDamageMult: 1.16, musouGainMult: 1.12 }
  },
  {
    id: 'hunter_borgia_mask',
    name: 'MASQUE CYBER-HYBRIDE DE HUNTER BORGIA',
    shortLabel: 'MASQUE BORGIA',
    iconId: 'bio_mask',
    requiredTrophies: 38,
    summary: '+280 PV max, +15% dégâts de mêlée et +15% dégâts plasma.',
    bonuses: { maxHpBonus: 280, meleeDamageMult: 1.15, plasmaDamageMult: 1.15 }
  },
  {
    id: 'arachnoid_fang_crest',
    name: 'CHÉLICÈRES VENIMEUSES D’ARACHNOID',
    shortLabel: 'CHÉLICÈRES',
    iconId: 'acid_state',
    requiredTrophies: 22,
    summary: '+14% vitesse de déplacement et +15% régénération d’endurance.',
    bonuses: { moveSpeedMult: 1.14, staminaRegenMult: 1.15 }
  },
  {
    id: 'vydrach_alpha_horn',
    name: 'CORNE D’ALPHA VY’DRACH (LV-742)',
    shortLabel: 'CORNE VY’DRACH',
    iconId: 'warhorn',
    requiredTrophies: 24,
    summary: '+240 PV max et +16% dégâts de mêlée.',
    bonuses: { maxHpBonus: 240, meleeDamageMult: 1.16 }
  }
]);

export function getTrophyRelic(relicId) {
  if (typeof relicId !== 'string') return BOSS_TROPHY_RELICS[0];
  return BOSS_TROPHY_RELICS.find(r => r.id === relicId) ?? BOSS_TROPHY_RELICS[0];
}

export function isRelicUnlocked(relicId, trophyCount = 0) {
  const relic = getTrophyRelic(relicId);
  const count = Number.isFinite(Number(trophyCount)) ? Math.max(0, Math.floor(Number(trophyCount))) : 0;
  return count >= relic.requiredTrophies;
}

export function readEquippedTrophyRelic(trophyCount = 0) {
  const saved = readStored(EQUIPPED_RELIC_KEY, 'none');
  return isRelicUnlocked(saved, trophyCount) ? getTrophyRelic(saved).id : 'none';
}

export function saveEquippedTrophyRelic(relicId, trophyCount = 0) {
  const target = getTrophyRelic(relicId);
  if (!isRelicUnlocked(target.id, trophyCount)) return 'none';
  writeStored(EQUIPPED_RELIC_KEY, target.id);
  return target.id;
}

export function applyTrophyRelicToPlayer(player, relicId, { trophyCount = 0, isBattleSimulation = false } = {}) {
  if (!player || isBattleSimulation) return BOSS_TROPHY_RELICS[0];
  const relic = isRelicUnlocked(relicId, trophyCount) ? getTrophyRelic(relicId) : BOSS_TROPHY_RELICS[0];
  player.equippedTrophyRelic = relic;
  if (relic.id === 'none') return relic;
  const b = relic.bonuses;
  if (b.acidResistanceBonus) {
    player.acidResistance = Math.min(0.85, (player.acidResistance || 0) + b.acidResistanceBonus);
  }
  if (b.meleeDamageMult) {
    player.meleeDamage = Math.round(player.meleeDamage * b.meleeDamageMult);
    if (Number.isFinite(player.baseMeleeDamage)) {
      player.baseMeleeDamage = Math.round(player.baseMeleeDamage * b.meleeDamageMult);
    }
  }
  if (b.musouGainMult) {
    player.relicMusouGainMult = b.musouGainMult;
  }
  if (b.plasmaCostMult && player.data?.stats?.plasmaEnergyCost) {
    player.relicPlasmaCostMult = b.plasmaCostMult;
  }
  if (b.maxHpBonus) {
    player.maxHp += b.maxHpBonus;
    player.hp = Math.min(player.maxHp, player.hp + b.maxHpBonus);
  }
  if (b.staminaRegenMult) {
    player.relicStaminaRegenMult = b.staminaRegenMult;
  }
  if (b.moveSpeedMult && Number.isFinite(player.moveSpeed)) {
    player.moveSpeed = +(player.moveSpeed * b.moveSpeedMult).toFixed(2);
  }
  if (b.plasmaDamageMult && Number.isFinite(player.plasmaDamage)) {
    player.plasmaDamage = Math.round(player.plasmaDamage * b.plasmaDamageMult);
  }
  return relic;
}

export const HUNT_CHALLENGES = deepFreeze([
  {
    id: 'val_verde_purist',
    title: 'PURISTE DE VAL VERDE (1987)',
    subtitle: 'Chasse aux lames sans artillerie plasma ni frappe orbitale',
    characterId: 'jungle_hunter',
    levelId: 'val_verde_jungle',
    difficultyId: 'veteran',
    honorReward: 2500,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'comanche_rite_1719',
    title: 'SERMENT DES GRANDES PLAINES (1719)',
    subtitle: 'Kit archaïque strict de 1719 sans technologie anachronique',
    characterId: 'feral_predator',
    levelId: 'prey_comanche_territory',
    difficultyId: 'veteran',
    honorReward: 3000,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'bouvetoya_initiation',
    title: 'RITE ANTARCTIQUE DE BOUVETØYA',
    subtitle: 'Survivre à la pyramide enfouie sans injection de Médicomp',
    characterId: 'scar_predator',
    levelId: 'bouvetoya_whaling_station',
    difficultyId: 'veteran',
    honorReward: 3500,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'slaughterhouse_duel',
    title: 'ABATTOIR DE LOS ANGELES (1997)',
    subtitle: 'Purger l’abattoir au corps-à-corps en gardant au moins 35% de PV',
    characterId: 'city_hunter',
    levelId: 'la_slaughterhouse_subway',
    difficultyId: 'veteran',
    honorReward: 3500,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.35
    }
  },
  {
    id: 'neonopolis_vengeance',
    title: 'VENGEANCE DE NEONOPOLIS (2030)',
    subtitle: 'Reprendre la technologie volée sans appui orbital (PV ≥ 40%)',
    characterId: 'scarface_predator',
    levelId: 'new_way_city_neonopolis',
    difficultyId: 'veteran',
    honorReward: 4000,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.40
    }
  },
  {
    id: 'genna_earned_hunt',
    title: 'ÉPREUVE DES TERRES DE GENNA',
    subtitle: 'Kit Badlands strict sans canon plasma ni Médicomp en rang Ancien',
    characterId: 'dek_predator',
    levelId: 'genna_badlands',
    difficultyId: 'apex',
    honorReward: 5000,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'derelict_titan_slayer',
    title: 'TRAQUEUR D’INGÉNIEURS (LV-426)',
    subtitle: 'Triompher dans l’épave du Derelict en rang Ancien (PV ≥ 30%)',
    characterId: 'ahab_predator',
    levelId: 'lv426_derelict',
    difficultyId: 'apex',
    honorReward: 5000,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'yautja_prime_crucible',
    title: 'CREUSET DES ANCIENS (YAUTJA PRIME)',
    subtitle: 'Sans Médicomp ni frappe orbitale, maintenir au moins 50% de PV',
    characterId: 'wolf_predator',
    levelId: 'yautja_prime_arena',
    difficultyId: 'apex',
    honorReward: 6000,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: false,
      minHpRatio: 0.50
    }
  },
  {
    id: 'prosperity_wells_stand',
    title: 'SERMENT DE PROSPERITY WELLS (RYUSHI)',
    subtitle: 'Tenir le corral avec Broken Tusk en kit de référence sans frappe orbitale',
    characterId: 'broken_tusk_predator',
    levelId: 'prosperity_wells_ryushi',
    difficultyId: 'veteran',
    honorReward: 3500,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.25
    }
  },
  {
    id: 'lord_tomb_vigil',
    title: 'VEILLE DU SARCOPHAGE DE LORD (BG-386)',
    subtitle: 'Purger la crypte avec Dark sans Médicomp (PV ≥ 30%)',
    characterId: 'dark_predator',
    levelId: 'lord_sarcophagus_temple',
    difficultyId: 'veteran',
    honorReward: 4000,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'fjord_grendel_reckoning',
    title: 'JUGEMENT DU FJORD 841 (ROI GRENDEL)',
    subtitle: 'Défier le Roi Grendel en kit historique 841 sans plasma ni appui orbital',
    characterId: 'kok_viking_hunter',
    levelId: 'kok_viking_fjord',
    difficultyId: 'apex',
    honorReward: 5500,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'bad_blood_purge',
    title: 'SENTENCE DE L’ENFORCER (CAPARIS VII)',
    subtitle: 'Nettoyer la frontière minière sans Médicomp ni frappe orbitale en rang Ancien',
    characterId: 'enforcer_predator',
    levelId: 'caparis_vii_outpost',
    difficultyId: 'apex',
    honorReward: 5000,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'camp_golgotha_breach',
    title: 'BRÈCHE DE CAMP GOLGOTHA (AVP JAGUAR)',
    subtitle: 'Franchir les ponts scellés avec Prince (PV ≥ 35%, sans frappe orbitale)',
    characterId: 'prince_predator',
    levelId: 'camp_golgotha_jaguar',
    difficultyId: 'veteran',
    honorReward: 3800,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.35
    }
  },
  {
    id: 'overgrowth_phg_hunt',
    title: 'CHASSE SOLAIRE D’OVERGROWTH (PHG)',
    subtitle: 'Éliminer la cible dans les ruines avec Cleopatra sans canon plasma (PV ≥ 40%)',
    characterId: 'cleopatra_predator',
    levelId: 'phg_overgrowth_jungle',
    difficultyId: 'apex',
    honorReward: 5200,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.40
    }
  },
  {
    id: 'derailed_capcom_showdown',
    title: 'DUEL ARCADE 1994 (DERAILED)',
    subtitle: 'Terrasser le Mad Predator avec Predator Warrior sans Médicomp ni frappe orbitale',
    characterId: 'capcom_warrior_predator',
    levelId: 'phg_derailed_trainyard',
    difficultyId: 'apex',
    honorReward: 5400,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'human_sphere_monarch_fall',
    title: 'CHUTE DU ROI HYBRIDE (RAGE WAR)',
    subtitle: 'Défier le Roi Hybride avec Big Mama sur la Sphère Humaine (PV ≥ 35%, sans orbitale)',
    characterId: 'big_mama_predator',
    levelId: 'human_sphere_rage_war',
    difficultyId: 'apex',
    honorReward: 6200,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.35
    }
  },
  {
    id: 'alpha_centauri_last_clan',
    title: 'DERNIER DU CLAN (ALPHA CENTAURI 3)',
    subtitle: 'Purger Alpha Centauri 3 avec Military Blazer sans Médicomp ni orbitale',
    characterId: 'blazer_extinction_predator',
    levelId: 'alpha_centauri_3_colony',
    difficultyId: 'veteran',
    honorReward: 4200,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'headquarters_bionic_raid',
    title: 'RAID CYBERNÉTIQUE SUR LE QG (PHG)',
    subtitle: 'Infiltrer Headquarters avec Bionic sans canon plasma (PV ≥ 40%)',
    characterId: 'bionic_predator',
    levelId: 'phg_headquarters_compound',
    difficultyId: 'veteran',
    honorReward: 4400,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.40
    }
  },
  {
    id: 'new_way_1930_stone_heart',
    title: 'EXIL DES DOCKS 1930 (STONE HEART)',
    subtitle: 'Affronter Stone Heart avec Scarface sans canon plasma ni frappe orbitale',
    characterId: 'scarface_predator',
    levelId: 'new_way_city_1930',
    difficultyId: 'apex',
    honorReward: 5800,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.25
    }
  },
  {
    id: 'mayan_ruins_spartan_trial',
    title: 'ÉPREUVE DES RUINES MAYAS (SPARTAN)',
    subtitle: 'Maîtriser le temple mexicain avec Spartan en kit de référence sans orbitale',
    characterId: 'spartan_predator',
    levelId: 'cod_ghosts_mayan_ruins',
    difficultyId: 'veteran',
    honorReward: 4000,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'midnight_eclipse_jotun',
    title: 'ÉCLIPSE DE MIDNIGHT (JOTUN)',
    subtitle: 'Survivre à la nuit perpétuelle avec Jotun en rang Ancien sans Médicomp',
    characterId: 'jotun_predator',
    levelId: 'midnight_colony_world',
    difficultyId: 'apex',
    honorReward: 5600,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'felicity_hive_purge',
    title: 'PURGE MINIÈRE DE FELICITY (HIVE WARS)',
    subtitle: 'Nettoyer la colonie de Felicity avec Hive Wars en gardant au moins 35% de PV',
    characterId: 'hive_wars_predator',
    levelId: 'felicity_mining_outpost',
    difficultyId: 'veteran',
    honorReward: 4500,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.35
    }
  },
  {
    id: 'stealthy_stronghold_stalk',
    title: 'ENCEINTE DE STEALTHY STRONGHOLD',
    subtitle: 'Traquer la jungle murée avec Gladiator sans canon plasma ni frappe orbitale',
    characterId: 'gladiator_phg_predator',
    levelId: 'stealthy_stronghold_island',
    difficultyId: 'veteran',
    honorReward: 4200,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.30
    }
  },
  {
    id: 'invasion_citadel_kingfall',
    title: 'CHUTE DU PREDATOR KING (CITADELLE)',
    subtitle: 'Renverser le souverain avec Long Spear en rang Ancien (PV ≥ 30%, sans orbitale)',
    characterId: 'long_spear_predator',
    levelId: 'marvel_invasion_citadel',
    difficultyId: 'apex',
    honorReward: 6500,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'capcom_hunter_derailed_blitz',
    title: 'ASSAUT ARCADE 94 (PREDATOR HUNTER)',
    subtitle: 'Survivre au convoi déraillé sans Médicomp ni frappe orbitale',
    characterId: 'capcom_hunter_predator',
    levelId: 'phg_derailed_trainyard',
    difficultyId: 'veteran',
    honorReward: 4600,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'nightstorm_ryushi_storm',
    title: 'TEMPÊTE DES SABLES (NIGHTSTORM)',
    subtitle: 'Défendre Ryushi avec Nightstorm en kit de référence (PV ≥ 35%)',
    characterId: 'nightstorm_predator',
    levelId: 'ryushi_desert_outpost',
    difficultyId: 'apex',
    honorReward: 5500,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.35
    }
  },
  {
    id: 'lv742_brawler_gauntlet',
    title: 'GANT DU BRAWLER (MONDE-RUCHE)',
    subtitle: 'Survivre à Xenomorph Prime avec Brawler sans canon plasma (PV ≥ 30%)',
    characterId: 'brawler_extinction_predator',
    levelId: 'xenomorph_prime',
    difficultyId: 'veteran',
    honorReward: 4600,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'disc_master_citadel_spin',
    title: 'DISQUE DE LA CITADELLE (DISC MASTER)',
    subtitle: 'Renverser le Predator King sans Médicomp ni frappe orbitale en rang Ancien',
    characterId: 'disc_master_extinction_predator',
    levelId: 'marvel_invasion_citadel',
    difficultyId: 'apex',
    honorReward: 6400,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'stalker_backwater_optics',
    title: 'OPTIQUE DES MARAIS (STALKER LV-742)',
    subtitle: 'Traquer Backwater en kit de référence sans appui orbital (PV ≥ 40%)',
    characterId: 'stalker_extinction_predator',
    levelId: 'phg_backwater_swamp',
    difficultyId: 'veteran',
    honorReward: 4200,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.40
    }
  },
  {
    id: 'exalted_wakanda_blades',
    title: 'LAMES EXALTÉES DU WAKANDA (PHG)',
    subtitle: 'Triompher au Wakanda avec Exalted sans canon plasma en rang Ancien',
    characterId: 'exalted_phg_predator',
    levelId: 'wakanda_crossover_hunt',
    difficultyId: 'apex',
    honorReward: 5800,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.25
    }
  },
  {
    id: 'jaguar_lower_decks_trial',
    title: 'SOUS-PONTS DE GOLGOTHA (JAGUAR 1994)',
    subtitle: 'Accomplir l’épreuve du Jeune Guerrier en kit de référence (PV ≥ 30%)',
    characterId: 'jaguar_warrior_predator',
    levelId: 'avp_jaguar_colony_decks',
    difficultyId: 'veteran',
    honorReward: 4400,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'last_hunt_apex_duel',
    title: 'DUEL GLACIAL (THE LAST HUNT)',
    subtitle: 'Vaincre le Super Predator avec Father Elder sans Médicomp en rang Ancien',
    characterId: 'father_phg_predator',
    levelId: 'last_hunt_frozen_citadel',
    difficultyId: 'apex',
    honorReward: 6600,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'captured_preserve_breakout',
    title: 'ÉVASION DE LA RÉSERVE (CAPTURED)',
    subtitle: 'Briser ses chaînes sur la planète de chasse sans canon plasma ni orbitale',
    characterId: 'captured_phg_predator',
    levelId: 'game_preserve_planet',
    difficultyId: 'veteran',
    honorReward: 4200,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.25
    }
  },
  {
    id: 'last_clan_1993_vengeance',
    title: 'SERMENT DU DERNIER DU CLAN (1993)',
    subtitle: 'Purger Alpha Centauri 3 en rang Ancien en kit de référence (PV ≥ 35%)',
    characterId: 'last_clan_gb_predator',
    levelId: 'alpha_centauri_3_colony',
    difficultyId: 'apex',
    honorReward: 5800,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.35
    }
  },
  {
    id: 'san_drad_1994_arcade_purge',
    title: 'PURGE DE SAN DRAD (CAPCOM 1994)',
    subtitle: 'Terrasser Razor Claws avec le Predator MKX sans appui orbital (PV ≥ 25%)',
    characterId: 'mkx_predator',
    levelId: 'capcom_san_drad_city',
    difficultyId: 'veteran',
    honorReward: 4800,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.25
    }
  },
  {
    id: 'lava_planet_caldera_trial',
    title: 'FORGE DE LA CALDEIRA (LAVA PLANET)',
    subtitle: 'Survivre à Lava Planet sans Médicomp en rang Ancien avec le chasseur volcanique',
    characterId: 'lava_planet_predator',
    levelId: 'lava_planet_caldera',
    difficultyId: 'apex',
    honorReward: 6800,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'badlands_kwei_oath',
    title: 'SERMENT DE KWEI (GENNA BADLANDS)',
    subtitle: 'Honorer le mentor de Dek sur Genna en kit de référence sans canon plasma',
    characterId: 'kwei_predator',
    levelId: 'genna_badlands',
    difficultyId: 'veteran',
    honorReward: 4600,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'viper_jungle_ambush',
    title: 'EMBUSCADE DE LA VIPÈRE (BACKWATER)',
    subtitle: 'Nettoyer le marécage Backwater avec Viper en rang Ancien (PV ≥ 35%)',
    characterId: 'viper_predator',
    levelId: 'phg_backwater_swamp',
    difficultyId: 'apex',
    honorReward: 5600,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.35
    }
  },
  {
    id: 'capcom_hangar_chrysalis_purge',
    title: 'HANGAR EN ALERTE (CHRYSALIS 1994)',
    subtitle: 'Briser la carapace de Chrysalis avec Cracked Tusk sans appui orbital (PV ≥ 30%)',
    characterId: 'cracked_tusk_predator',
    levelId: 'capcom_air_base_hangar',
    difficultyId: 'veteran',
    honorReward: 4800,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'hish_rift_ghost_stalk',
    title: 'TRAQUE SPECTRALE HISH-QU-TEN',
    subtitle: 'Purger la Faille Hish-Qu-Ten avec Ghost sans Médicomp en rang Ancien',
    characterId: 'ghost_predator',
    levelId: 'hish_prime_hunting_rift',
    difficultyId: 'apex',
    honorReward: 6900,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: false,
      minHpRatio: 0
    }
  },
  {
    id: 'scavage_foundry_hunt',
    title: 'CARNAGE OSSEUX À FIORINA 161',
    subtitle: 'Terrasser la fonderie avec Scavage sans canon plasma ni orbitale',
    characterId: 'scavage_predator',
    levelId: 'fiorina_161_foundry',
    difficultyId: 'veteran',
    honorReward: 4500,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.25
    }
  },
  {
    id: 'spiked_tail_arena_clash',
    title: 'SALVE DE YAUTJA PRIME (SPIKED TAIL)',
    subtitle: 'Triompher de l’Arène avec Spiked Tail en kit de référence (PV ≥ 35%)',
    characterId: 'spiked_tail_predator',
    levelId: 'yautja_prime_arena',
    difficultyId: 'apex',
    honorReward: 6200,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.35
    }
  },
  {
    id: 'borgia_penthouse_renegade_duel',
    title: 'SOMMET BORGIA (CONCRETE JUNGLE)',
    subtitle: 'Terrasser Hunter Borgia au sommet avec Renegade sans Médicomp en rang Ancien',
    characterId: 'renegade_predator',
    levelId: 'borgia_tower_penthouse',
    difficultyId: 'apex',
    honorReward: 7200,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0
    }
  },
  {
    id: 'capcom_power_plant_arachnoid',
    title: 'CENTRALE DE SAN DRAD (ARACHNOID 1994)',
    subtitle: 'Éliminer l’Arachnoid avec Extinction Hunter sans appui orbital (PV ≥ 30%)',
    characterId: 'extinction_hunter_predator',
    levelId: 'capcom_power_plant',
    difficultyId: 'veteran',
    honorReward: 4800,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'lv742_vydrach_alpha_hunt',
    title: 'TRAQUE VY’DRACH SUR LV-742',
    subtitle: 'Dompter les terres de LV-742 avec Shorty sans canon plasma ni orbitale',
    characterId: 'shorty_predator',
    levelId: 'lv742_vydrach_wastes',
    difficultyId: 'veteran',
    honorReward: 4900,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.25
    }
  },
  {
    id: 'widow_clan_flagship_defense',
    title: 'DÉFENSE DU CUIRASSÉ WIDOW CLAN',
    subtitle: 'Repousser la Rage avec Hashori en rang Ancien en kit de référence (PV ≥ 35%)',
    characterId: 'hashori_predator',
    levelId: 'widow_clan_dreadnought',
    difficultyId: 'apex',
    honorReward: 6800,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.35
    }
  },
  {
    id: 'forever_midnight_shesh_kuk',
    title: 'EXPÉDITION DE SHESH-KUK (MIDNIGHT)',
    subtitle: 'Dominer la colonie Midnight avec Shesh-Kuk sans Médicomp (PV ≥ 25%)',
    characterId: 'shesh_kuk_predator',
    levelId: 'midnight_colony_world',
    difficultyId: 'apex',
    honorReward: 6400,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: true,
      forceFaithful: true,
      minHpRatio: 0.25
    }
  },
  {
    id: 'skinner_bad_blood_rampage',
    title: 'CHASSE SANS HONNEUR (SKINNER)',
    subtitle: 'Raser l’arène clandestine Bloodshed avec Skinner sans canon plasma',
    characterId: 'skinner_predator',
    levelId: 'bloodshed_arena_underground',
    difficultyId: 'veteran',
    honorReward: 4700,
    constraints: {
      forbidPlasmaCaster: true,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.20
    }
  },
  {
    id: 'tichinde_ryushi_redemption',
    title: 'RÉDEMPTION DE TICHINDE (RYUSHI)',
    subtitle: 'Affronter la Reine de Ryushi en kit de référence sans appui orbital (PV ≥ 30%)',
    characterId: 'tichinde_predator',
    levelId: 'ryushi_desert_outpost',
    difficultyId: 'veteran',
    honorReward: 4600,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: true,
      minHpRatio: 0.30
    }
  },
  {
    id: 'riverdale_crossover_brawl',
    title: 'EMBUSCADE CROSSOVER (RIVERDALE)',
    subtitle: 'Triompher de Stealthy Stronghold avec le chasseur crossover (PV ≥ 35%)',
    characterId: 'predator_archie_crossover',
    levelId: 'stealthy_stronghold_island',
    difficultyId: 'veteran',
    honorReward: 4400,
    constraints: {
      forbidPlasmaCaster: false,
      forbidOrbital: true,
      forbidMedicomp: false,
      forceFaithful: false,
      minHpRatio: 0.35
    }
  }
]);

export function getHuntChallenge(challengeId) {
  if (typeof challengeId !== 'string') return null;
  return HUNT_CHALLENGES.find(c => c.id === challengeId) ?? null;
}

export function describeChallengeConstraints(challenge) {
  if (!challenge?.constraints) return [];
  const rules = [];
  const c = challenge.constraints;
  if (c.forceFaithful) rules.push('Kit Référence imposé');
  if (c.forbidPlasmaCaster) rules.push('Canon plasma interdit');
  if (c.forbidMedicomp) rules.push('Médicomp interdit');
  if (c.forbidOrbital) rules.push('Frappe orbitale interdite');
  if (c.minHpRatio > 0) rules.push(`PV minimum ≥ ${Math.round(c.minHpRatio * 100)}%`);
  return rules;
}

export function evaluateChallengeViolation(challenge, { usedPlasma = false, usedMedicomp = false, usedOrbital = false, hpRatio = 1 } = {}) {
  if (!challenge?.constraints) return null;
  const c = challenge.constraints;
  if (c.forbidPlasmaCaster && usedPlasma) return 'Canon plasma interdit par cette épreuve';
  if (c.forbidMedicomp && usedMedicomp) return 'Médicomp interdit par cette épreuve';
  if (c.forbidOrbital && usedOrbital) return 'Frappe orbitale interdite par cette épreuve';
  if (c.minHpRatio > 0 && Number.isFinite(hpRatio) && hpRatio < c.minHpRatio) {
    return `Seuil vital rompu (${Math.floor(hpRatio * 100)}% < ${Math.round(c.minHpRatio * 100)}%)`;
  }
  return null;
}

export function readCompletedChallenges() {
  return readStoredObject(COMPLETED_CHALLENGES_KEY, {});
}

export function isChallengeCompleted(challengeId, honorLedger = null) {
  if (typeof challengeId !== 'string') return false;
  if (honorLedger?.hasTransaction?.(`challenge:${challengeId}`)) return true;
  const completed = readCompletedChallenges();
  return Object.hasOwn(completed, challengeId) && completed[challengeId] === true;
}

export function completeHuntChallenge(challengeId, honorLedger = null) {
  const challenge = getHuntChallenge(challengeId);
  if (!challenge) return { completed: false, firstTimeReward: 0 };
  const alreadyDone = isChallengeCompleted(challenge.id, honorLedger);
  const completed = readCompletedChallenges();
  completed[challenge.id] = true;
  writeStored(COMPLETED_CHALLENGES_KEY, JSON.stringify(completed));
  let rewarded = 0;
  if (!alreadyDone && honorLedger?.earn) {
    const ok = honorLedger.earn({
      id: `challenge:${challenge.id}`,
      amount: challenge.honorReward,
      kind: 'challenge',
      trophy: `ÉPREUVE: ${challenge.title}`
    });
    if (ok || honorLedger.hasPendingReward?.(`challenge:${challenge.id}`)) {
      rewarded = challenge.honorReward;
    }
  }
  return { completed: true, firstTimeReward: rewarded, challenge };
}
