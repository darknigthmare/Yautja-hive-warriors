/* Forged Weapon Attribute Runes (HW-DEC-34 — Armes à attributs).
 * Runes are purchased once through HonorLedger (`forge:rune:<id>`) and strictly
 * bypassed in Faithful Reference Mode and BattleSimulation (Contract #3). */
import { readStored, writeStored } from '../ui/storage.js';

const EQUIPPED_RUNE_KEY = 'yautja_equipped_weapon_rune_v1';

const deepFreeze = value => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return value;
};

export const WEAPON_ATTRIBUTE_RUNES = deepFreeze([
  {
    id: 'none',
    name: 'ACIER PUR DU CLAN',
    shortLabel: 'ACIER PUR',
    iconId: 'wristblades',
    cost: 0,
    tone: 'cyan',
    summary: 'Alliage Yautja standard sans modificateur élémentaire.',
    effects: {}
  },
  {
    id: 'serrated_bleed',
    name: 'DENTELURE HÉMORRAGIQUE',
    shortLabel: 'RUNE SAIGNEMENT',
    iconId: 'alpha_sickle',
    cost: 2500,
    tone: 'crimson',
    summary: 'Applique un saignement sur les frappes de mêlée (35 dégâts/s pendant 3 s).',
    effects: { bleedDps: 35, bleedDuration: 3.0 }
  },
  {
    id: 'cryo_temper',
    name: 'TREMPE CRYOGÉNIQUE',
    shortLabel: 'RUNE CRYO',
    iconId: 'acid_solvent',
    cost: 3500,
    tone: 'cyan',
    summary: 'Ralentit les proies frappées (-28 % vitesse pendant 2,5 s) avec brume cryogénique.',
    effects: { slowFactor: 0.72, slowDuration: 2.5 }
  },
  {
    id: 'thermal_plasma_edge',
    name: 'FIL THERMIQUE SURCHAUFFÉ',
    shortLabel: 'RUNE THERMIQUE',
    iconId: 'plasma_caster',
    cost: 4500,
    tone: 'amber',
    summary: '+15 % dégâts de mêlée contre cibles blindées, officiers et boss.',
    effects: { armoredDamageMult: 1.15 }
  },
  {
    id: 'emp_disruptor_edge',
    name: 'RÉSONATEUR IONIQUE',
    shortLabel: 'RUNE IONIQUE',
    iconId: 'emp_mine',
    cost: 4000,
    tone: 'cyan',
    summary: '+25 % dégâts de mêlée contre Synthétiques/Working Joes et arc de perturbation.',
    effects: { syntheticDamageMult: 1.25, stunSeconds: 0.45 }
  },
  {
    id: 'acid_proof_alloy',
    name: 'ALLIAGE DLEX ANTI-ACIDE',
    shortLabel: 'ALLIAGE DLEX',
    iconId: 'shield',
    cost: 4200,
    tone: 'amber',
    summary: '+30 % résistance aux projections d’acide et +12 % dégâts contre xénomorphes.',
    effects: { acidResistanceBonus: 0.30, xenoDamageMult: 1.12 }
  },
  {
    id: 'vampiric_trophy_edge',
    name: 'TRANCHANT DU SANG-MARQUÉ',
    shortLabel: 'SANG-MARQUÉ',
    iconId: 'honor_code',
    cost: 5000,
    tone: 'crimson',
    summary: 'Chaque frappe de mêlée régénère +12 PV et +8 endurance (hors opérations stratégiques).',
    effects: { healOnHit: 12, staminaOnHit: 8 }
  },
  {
    id: 'kinetic_shock_edge',
    name: 'LAME À ONDE CINÉTIQUE',
    shortLabel: 'ONDE CINÉTIQUE',
    iconId: 'combistick',
    cost: 4800,
    tone: 'cyan',
    summary: '+10 % dégâts de mêlée et micro-étourdissement cinétique (0,35 s) sur cibles non-boss.',
    effects: { kineticDamageMult: 1.10, stunSeconds: 0.35 }
  },
  {
    id: 'solar_overcharge_core',
    name: 'NOYAU SOLAIRE D’HONNEUR',
    shortLabel: 'NOYAU SOLAIRE',
    iconId: 'plasma_caster',
    cost: 5500,
    tone: 'amber',
    summary: 'Chaque frappe de mêlée génère +6 énergie Musou et +5 énergie Plasma (hors opérations).',
    effects: { musouOnHit: 6, plasmaOnHit: 5 }
  },
  {
    id: 'vibranium_breaker_edge',
    name: 'BRISE-VIBRANIUM SOUVERAIN',
    shortLabel: 'BRISE-VIBRANIUM',
    iconId: 'shield',
    cost: 5800,
    tone: 'amber',
    summary: '+18 % dégâts de mêlée contre boss et adversaires Yautja avec décharge souveraine.',
    effects: { bossDamageMult: 1.18 }
  },
  {
    id: 'cloak_ambush_rune',
    name: 'LAME D’EMBUSCADE SPECTRALE',
    shortLabel: 'EMBUSCADE',
    iconId: 'cloak_state',
    cost: 5200,
    tone: 'cyan',
    summary: '+25 % dégâts de mêlée lorsqu’une attaque est portée sous camouflage actif.',
    effects: { cloakedDamageMult: 1.25 }
  },
  {
    id: 'magma_obsidian_edge',
    name: 'TRANCHANT MAGMA D’OBSIDIENNE',
    shortLabel: 'MAGMA',
    iconId: 'alpha_sickle',
    cost: 5600,
    tone: 'amber',
    summary: '+16 % dégâts de mêlée et brûlure thermique (40 dégâts/s pendant 2,5 s).',
    effects: { magmaDamageMult: 1.16, bleedDps: 40, bleedDuration: 2.5 }
  },
  {
    id: 'viper_neuro_venom',
    name: 'CROCS DE NEURO-VENIN VIPÈRE',
    shortLabel: 'NEURO-VENIN',
    iconId: 'acid_solvent',
    cost: 5400,
    tone: 'cyan',
    summary: '+14 % dégâts contre xénomorphes et ralentissement neurotoxique (-22 % pendant 2,5 s).',
    effects: { xenoDamageMult: 1.14, slowFactor: 0.78, slowDuration: 2.5 }
  },
  {
    id: 'ghost_phase_edge',
    name: 'LAME DE PHASE SPECTRALE (GHOST)',
    shortLabel: 'PHASE GHOST',
    iconId: 'cloak_state',
    cost: 5900,
    tone: 'cyan',
    summary: '+15 % dégâts de mêlée et régénération +6 endurance sur chaque frappe phasée.',
    effects: { phaseDamageMult: 1.15, staminaOnHit: 6 }
  },
  {
    id: 'chrysalis_shell_breaker',
    name: 'BRISE-CARAPACE CHRYSALIS',
    shortLabel: 'BRISE-COQUE',
    iconId: 'tri_maul',
    cost: 6000,
    tone: 'amber',
    summary: '+22 % dégâts de mêlée contre boss et cibles blindées avec onde de choc ambrée.',
    effects: { armoredDamageMult: 1.22 }
  },
  {
    id: 'borgia_blood_catalyst',
    name: 'CATALYSEUR HYBRIDE BORGIA',
    shortLabel: 'CATALYSEUR',
    iconId: 'neuro_scan',
    cost: 6200,
    tone: 'cyan',
    summary: '+18 % dégâts et siphon +15 PV sur les frappes contre boss et officiers.',
    effects: { bossDamageMult: 1.18, healOnHit: 15 }
  },
  {
    id: 'widow_clan_plasma_edge',
    name: 'TRANCHANT PLASMA DU WIDOW CLAN',
    shortLabel: 'WIDOW CLAN',
    iconId: 'plasma_caster',
    cost: 5700,
    tone: 'crimson',
    summary: '+14 % dégâts de mêlée et régénération +8 énergie plasma par impact.',
    effects: { meleeDamageMult: 1.14, plasmaOnHit: 8 }
  },
  {
    id: 'arachnoid_acid_barbs',
    name: 'BARBELURES ACIDES D’ARACHNOID',
    shortLabel: 'BARBELURES',
    iconId: 'acid_state',
    cost: 5500,
    tone: 'amber',
    summary: '+16 % dégâts contre xénomorphes et corrosion continue (38 dégâts/s pendant 3 s).',
    effects: { xenoDamageMult: 1.16, bleedDps: 38, bleedDuration: 3.0 }
  }
]);

const RUNE_MAP = Object.freeze(Object.fromEntries(WEAPON_ATTRIBUTE_RUNES.map(r => [r.id, r])));

export function getWeaponRune(runeId) {
  if (typeof runeId !== 'string' || !Object.hasOwn(RUNE_MAP, runeId)) {
    return WEAPON_ATTRIBUTE_RUNES[0];
  }
  return RUNE_MAP[runeId];
}

export function isRuneUnlocked(runeId, honorLedger = null) {
  const rune = getWeaponRune(runeId);
  if (rune.cost <= 0) return true;
  if (honorLedger?.getSnapshot?.().recoveryRequired) return false;
  return Boolean(honorLedger?.hasTransaction?.(`forge:rune:${rune.id}`));
}

export function readEquippedWeaponRune(honorLedger = null) {
  const saved = readStored(EQUIPPED_RUNE_KEY, 'none');
  const rune = getWeaponRune(saved);
  return isRuneUnlocked(rune.id, honorLedger) ? rune.id : 'none';
}

export function saveEquippedWeaponRune(runeId, honorLedger = null) {
  const rune = getWeaponRune(runeId);
  if (!isRuneUnlocked(rune.id, honorLedger)) return 'none';
  writeStored(EQUIPPED_RUNE_KEY, rune.id);
  return rune.id;
}

export function resolveActiveWeaponRune(player, { isBattleSimulation = false } = {}) {
  if (!player || isBattleSimulation || player.fidelityMode === 'faithful') {
    return WEAPON_ATTRIBUTE_RUNES[0];
  }
  const id = player.equippedWeaponRune?.id ?? player.equippedWeaponRuneId ?? 'none';
  return getWeaponRune(id);
}

export function applyWeaponRuneHit({
  player,
  target,
  baseDamage = 0,
  targetKind = 'xenomorph',
  position = null,
  particles = null,
  audio = null,
  isBattleSimulation = false
} = {}) {
  const rune = resolveActiveWeaponRune(player, { isBattleSimulation });
  if (!target || rune.id === 'none') {
    return { runeId: 'none', bonusDamage: 0, statusApplied: null };
  }
  const pos = position ?? target.mesh?.position ?? null;
  let bonusDamage = 0;
  let statusApplied = null;

  if (rune.id === 'serrated_bleed') {
    target._runeBleedTimer = rune.effects.bleedDuration;
    target._runeBleedDps = rune.effects.bleedDps;
    statusApplied = 'bleed';
    if (pos) particles?.emitBlood?.(pos, 6, targetKind === 'xenomorph');
  } else if (rune.id === 'cryo_temper') {
    if (Number.isFinite(target.speed)) {
      if (!Number.isFinite(target._runeBaseSpeed)) target._runeBaseSpeed = target.speed;
      target.speed = target._runeBaseSpeed * rune.effects.slowFactor;
    }
    target._runeCryoTimer = rune.effects.slowDuration;
    statusApplied = 'cryo';
    if (pos) particles?.emitCryoFrost?.(pos, 10);
    audio?.playCryoBladeFrost?.();
  } else if (rune.id === 'thermal_plasma_edge') {
    const isArmored = targetKind === 'boss' || Boolean(target.isOfficer || target.maxHp >= 400);
    if (isArmored && Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.armoredDamageMult - 1));
    }
    if (target.regenActive) target.regenActive = false;
    if (target.isFrontalShielded) target.isFrontalShielded = false;
    statusApplied = 'thermal';
    if (pos) particles?.emitSparks?.(pos, 10);
    audio?.playThermalEdgeSizzle?.();
  } else if (rune.id === 'emp_disruptor_edge') {
    if (targetKind === 'synthetic') {
      if (Number.isFinite(baseDamage) && baseDamage > 0) {
        bonusDamage = Math.round(baseDamage * (rune.effects.syntheticDamageMult - 1));
      }
      target.isStunned = true;
      target.stunTimer = Math.max(target.stunTimer || 0, rune.effects.stunSeconds);
      target.isEMPStunned = true;
      target.empStunTimer = Math.max(target.empStunTimer || 0, rune.effects.stunSeconds);
    }
    statusApplied = 'ionic';
    if (pos) particles?.emitIonicArc?.(pos, 10);
    audio?.playIonicRuneArc?.();
  } else if (rune.id === 'acid_proof_alloy') {
    if (targetKind === 'xenomorph' && Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.xenoDamageMult - 1));
    }
    statusApplied = 'dlex';
    if (pos) particles?.emitSparks?.(pos, 8);
    audio?.playWristbladeClash?.();
  } else if (rune.id === 'vampiric_trophy_edge') {
    if (Number.isFinite(player.hp) && Number.isFinite(player.maxHp)) {
      player.hp = Math.min(player.maxHp, player.hp + rune.effects.healOnHit);
    }
    if (Number.isFinite(player.stamina) && Number.isFinite(player.maxStamina)) {
      player.stamina = Math.min(player.maxStamina, player.stamina + rune.effects.staminaOnHit);
    }
    statusApplied = 'siphon';
    if (pos) particles?.emitYautjaPhosphorBlood?.(pos, 6);
    audio?.playHealthPickup?.();
  } else if (rune.id === 'kinetic_shock_edge') {
    if (Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.kineticDamageMult - 1));
    }
    if (targetKind !== 'boss') {
      target.isStunned = true;
      target.stunTimer = Math.max(target.stunTimer || 0, rune.effects.stunSeconds);
    }
    statusApplied = 'kinetic';
    if (pos) particles?.emitKineticShockRing?.(pos, 14);
    audio?.playKineticShockPulse?.();
  } else if (rune.id === 'solar_overcharge_core') {
    if (Number.isFinite(player.musouEnergy) && Number.isFinite(player.maxMusouEnergy)) {
      player.musouEnergy = Math.min(player.maxMusouEnergy, player.musouEnergy + rune.effects.musouOnHit);
    }
    if (Number.isFinite(player.plasmaEnergy) && Number.isFinite(player.maxPlasmaEnergy)) {
      player.plasmaEnergy = Math.min(player.maxPlasmaEnergy, player.plasmaEnergy + rune.effects.plasmaOnHit);
    }
    if (Number.isFinite(player.energy) && Number.isFinite(player.maxEnergy)) {
      player.energy = Math.min(player.maxEnergy, player.energy + rune.effects.plasmaOnHit);
    }
    statusApplied = 'solar';
    if (pos) particles?.emitSparks?.(pos, 10);
    audio?.playThermalEdgeSizzle?.();
  } else if (rune.id === 'vibranium_breaker_edge') {
    if ((targetKind === 'boss' || targetKind === 'yautja') && Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.bossDamageMult - 1));
    }
    statusApplied = 'vibranium';
    if (pos) particles?.emitIonicArc?.(pos, 12);
    audio?.playIonicRuneArc?.();
  } else if (rune.id === 'cloak_ambush_rune') {
    if (player.isCloaked && Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.cloakedDamageMult - 1));
    }
    statusApplied = 'ambush';
    if (pos) particles?.emitCloakSparkFlicker?.(pos, 10);
    audio?.playKineticShockPulse?.();
  } else if (rune.id === 'magma_obsidian_edge') {
    if (Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.magmaDamageMult - 1));
    }
    if (target.regenActive) target.regenActive = false;
    if (target.isFrontalShielded) target.isFrontalShielded = false;
    target._runeBleedTimer = rune.effects.bleedDuration;
    target._runeBleedDps = rune.effects.bleedDps;
    statusApplied = 'magma';
    if (pos) particles?.emitExplosion?.(pos, 0xf97316, 10);
    audio?.playThermalEdgeSizzle?.();
  } else if (rune.id === 'viper_neuro_venom') {
    if (targetKind === 'xenomorph' && Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.xenoDamageMult - 1));
    }
    if (Number.isFinite(target.speed)) {
      if (!Number.isFinite(target._runeBaseSpeed)) target._runeBaseSpeed = target.speed;
      target.speed = target._runeBaseSpeed * rune.effects.slowFactor;
    }
    target._runeCryoTimer = rune.effects.slowDuration;
    statusApplied = 'venom';
    if (pos) particles?.emitAcidSmoke?.(pos, 8);
    audio?.playCryoBladeFrost?.();
  } else if (rune.id === 'ghost_phase_edge') {
    if (Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.phaseDamageMult - 1));
    }
    if (Number.isFinite(player.stamina) && Number.isFinite(player.maxStamina)) {
      player.stamina = Math.min(player.maxStamina, player.stamina + rune.effects.staminaOnHit);
    }
    statusApplied = 'phase';
    if (pos) particles?.emitCloakSparkFlicker?.(pos, 10);
    audio?.playKineticShockPulse?.();
  } else if (rune.id === 'chrysalis_shell_breaker') {
    const isHeavy = targetKind === 'boss' || Boolean(target.isOfficer || target.maxHp >= 400);
    if (isHeavy && Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.armoredDamageMult - 1));
    }
    statusApplied = 'shell_breaker';
    if (pos) particles?.emitKineticShockRing?.(pos, 14);
    audio?.playChrysalisShellImpact?.();
  } else if (rune.id === 'borgia_blood_catalyst') {
    const isElite = targetKind === 'boss' || Boolean(target.isOfficer);
    if (isElite && Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.bossDamageMult - 1));
      if (Number.isFinite(player.hp) && Number.isFinite(player.maxHp)) {
        player.hp = Math.min(player.maxHp, player.hp + rune.effects.healOnHit);
      }
    }
    statusApplied = 'borgia_catalyst';
    if (pos) particles?.emitBorgiaCyberBurst?.(pos, 10);
    audio?.playIonicRuneArc?.();
  } else if (rune.id === 'widow_clan_plasma_edge') {
    if (Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.meleeDamageMult - 1));
    }
    if (target.regenActive) target.regenActive = false;
    if (target.isFrontalShielded) target.isFrontalShielded = false;
    if (Number.isFinite(player.plasmaEnergy) && Number.isFinite(player.maxPlasmaEnergy)) {
      player.plasmaEnergy = Math.min(player.maxPlasmaEnergy, player.plasmaEnergy + rune.effects.plasmaOnHit);
    }
    if (Number.isFinite(player.energy) && Number.isFinite(player.maxEnergy)) {
      player.energy = Math.min(player.maxEnergy, player.energy + rune.effects.plasmaOnHit);
    }
    statusApplied = 'widow_plasma';
    if (pos) particles?.emitSparks?.(pos, 10);
    audio?.playThermalEdgeSizzle?.();
  } else if (rune.id === 'arachnoid_acid_barbs') {
    if (targetKind === 'xenomorph' && Number.isFinite(baseDamage) && baseDamage > 0) {
      bonusDamage = Math.round(baseDamage * (rune.effects.xenoDamageMult - 1));
    }
    target._runeBleedTimer = rune.effects.bleedDuration;
    target._runeBleedDps = rune.effects.bleedDps;
    statusApplied = 'acid_barbs';
    if (pos) particles?.emitArachnoidAcidWeb?.(pos, 10);
    audio?.playAcidBurn?.();
  }

  return { runeId: rune.id, bonusDamage, statusApplied };
}

export function tickWeaponRuneStatuses(targets, delta, onBleedDeath = null) {
  if (!Array.isArray(targets) || !Number.isFinite(delta) || delta <= 0) return 0;
  let bleedDamageTotal = 0;
  for (const target of targets) {
    if (!target) continue;
    if (target._runeCryoTimer > 0) {
      target._runeCryoTimer = Math.max(0, target._runeCryoTimer - delta);
      if (target._runeCryoTimer <= 0 && Number.isFinite(target._runeBaseSpeed)) {
        target.speed = target._runeBaseSpeed;
      }
    }
    if (target._runeBleedTimer > 0 && target.hp > 0) {
      const tick = Math.min(target._runeBleedTimer, delta);
      target._runeBleedTimer = Math.max(0, target._runeBleedTimer - delta);
      const dmg = (target._runeBleedDps || 35) * tick;
      target.hp -= dmg;
      bleedDamageTotal += dmg;
      if (target.hp <= 0) {
        target._runeBleedTimer = 0;
        onBleedDeath?.(target);
      }
    }
  }
  return bleedDamageTotal;
}
