/* Canonical Yautja franchise arrival craft registry (ships & drop pods).
 * Maps all 66 locations and signature hunters to their franchise-matched
 * insertion vehicle with explicit provenance and gameplay adaptation notes.
 * Every 3D craft is a procedural adaptation; fidelity1to1Verified stays false. */

export const INSERTION_PREFERENCE_KEY = 'yautja_insertion_craft';

export const CANONICAL_INSERTION_CRAFTS = Object.freeze({
  pod: Object.freeze({
    id: 'pod',
    category: 'pod',
    name: 'Capsule orbitale Yautja (AVP 2004)',
    shortName: 'CAPSULE ORBITALE · AVP (2004)',
    sourceWork: 'Alien vs. Predator (2004)',
    reference: 'AvP Galaxy avp2004-bluray-271 — coque sombre nervurée, 3 pales courbes en queue et 3 tuyères rouges',
    adaptationNote: 'Pose verticale sur les trois pales, cabine creuse et double porte frontale adaptées au gameplay.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['DESCENTE ORBITALE · AVP (2004)', 'Capsule à trois pales en entrée atmosphérique'],
      settling: ['IMPACT AU SOL', 'Stabilisation des pales et refroidissement de coque'],
      opening: ['DÉVERROUILLAGE DES SAS', 'Dépressurisation cryogénique et ouverture frontale'],
      exiting: ['SORTIE DU CHASSEUR', 'Déploiement hors de la capsule orbitale']
    })
  }),
  jungle_pod: Object.freeze({
    id: 'jungle_pod',
    category: 'pod',
    name: 'Capsule d’insertion Val Verde (Predator 1987)',
    shortName: 'CAPSULE VAL VERDE · PREDATOR (1987)',
    sourceWork: 'Predator (1987)',
    reference: 'Predator (1987) ouverture — capsule profilée en ogive sombre éjectée du vaisseau-mère avec moteur à impulsion arrière',
    adaptationNote: 'Coque aérodynamique allongée à carénage thermique, tuyère arrière et sas avant articulé adaptés à la sortie du chasseur.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['LARGAGE ORBITAL · PREDATOR (1987)', 'Capsule Val Verde en rentrée balistique'],
      settling: ['FREINAGE IMPULSIONNEL', 'Ancrage du bouclier thermique au sol'],
      opening: ['OUVERTURE DU CARÉNAGE', 'Vérins latéraux et purge thermique'],
      exiting: ['INFILTRATION EN JUNGLE', 'Le chasseur quitte la capsule Val Verde']
    })
  }),
  fugitive_pod: Object.freeze({
    id: 'fugitive_pod',
    category: 'pod',
    name: 'Capsule d’évasion de l’Arche (The Predator 2018)',
    shortName: 'CAPSULE DE L’ARCHE · THE PREDATOR (2018)',
    sourceWork: 'The Predator (2018)',
    reference: 'The Predator (2018) — capsule conique facettée en titane sombre du Fugitif, glyphes lumineux et béquilles d’impact',
    adaptationNote: 'Cabine hexagonale creuse à quatre vérins amortisseurs et portes blindées biseautées adaptées au déploiement.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['ÉJECTION D’URGENCE · THE PREDATOR (2018)', 'Capsule facettée de l’Arche en approche'],
      settling: ['AMORTISSEMENT DES BÉQUILLES', 'Verrouillage des rétrofusées dorsales'],
      opening: ['GLYPHES D’ACCÈS ACTIFS', 'Ouverture des panneaux blindés'],
      exiting: ['SORTIE TACTIQUE', 'Déploiement depuis la capsule de l’Arche']
    })
  }),
  scout: Object.freeze({
    id: 'scout',
    category: 'ship',
    name: 'Vaisseau éclaireur de Wolf (AVP: Requiem 2007)',
    shortName: 'VAISSEAU ÉCLAIREUR · AVP: REQUIEM (2007)',
    sourceWork: 'Aliens vs. Predator: Requiem (2007)',
    reference: 'AvP Galaxy avpr-bluray-0235/0236 — coque fuselée sombre, propulseur arrière unique lumineux et 4 pétales d’étrave',
    adaptationNote: 'Approche atmosphérique en vol ras, vol stationnaire, largage par soute ventrale et reprise d’altitude.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['APPROCHE ATMOSPHÉRIQUE · AVP: REQUIEM', 'Vaisseau éclaireur de Wolf en descente'],
      settling: ['VOL STATIONNAIRE', 'Stabilisation du propulseur ionique au-dessus de la zone'],
      opening: ['OUVERTURE DE LA SOUTE VENTRALE', 'Déverrouillage des panneaux de largage'],
      exiting: ['SAUT DE DÉPLOIEMENT', 'Atterrissage du chasseur et départ du vaisseau']
    })
  }),
  prey_ship: Object.freeze({
    id: 'prey_ship',
    category: 'ship',
    name: 'Vaisseau furtif scarabée (Prey 2022)',
    shortName: 'VAISSEAU FURTIF · PREY (2022)',
    sourceWork: 'Prey (2022)',
    reference: 'Prey (2022) — carapace chitineuse aplatie en scarabée, plaques superposées, propulseurs latéraux orientables et camouflage optique',
    adaptationNote: 'Descente sous camouflage optique, décamouflage en vol stationnaire, largage ventral et retour en furtivité.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['APPROCHE FURTIVE · PREY (2022)', 'Vaisseau scarabée camouflé traversant le ciel'],
      settling: ['DÉCAMOUFLAGE OPTIQUE', 'Propulseurs latéraux orientables en sustentation'],
      opening: ['OUVERTURE DE LA CARAPACE', 'Soute ventrale déverrouillée'],
      exiting: ['CHASSE PRIMITIVE', 'Saut au sol — le vaisseau reprend son camouflage']
    })
  }),
  lost_tribe_ship: Object.freeze({
    id: 'lost_tribe_ship',
    category: 'ship',
    name: 'Vaisseau du Clan Perdu (Predator 2, 1990)',
    shortName: 'VAISSEAU DU CLAN PERDU · PREDATOR 2 (1990)',
    sourceWork: 'Predator 2 (1990)',
    reference: 'Predator 2 (1990) — coque sombre bronze/acier patinée, arête dorsale dentelée, conduits apparents et glyphes ambrés dans la vapeur',
    adaptationNote: 'Approche furtive en sustentation basse, soute éclairée à la lueur ambrée et largage du chasseur.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['DESCENTE DU CLAN PERDU · PREDATOR 2', 'Vaisseau du Clan Perdu en approche basse'],
      settling: ['SUSTENTATION THERMIQUE', 'Vapeurs et glyphes ambrés activés'],
      opening: ['RAMPE VENTRALE OUVERTE', 'Sas biomécanique déployé'],
      exiting: ['ENTRÉE DU CHASSEUR', 'Déploiement sur zone et remontée du vaisseau']
    })
  }),
  super_predator_ship: Object.freeze({
    id: 'super_predator_ship',
    category: 'ship',
    name: 'Vaisseau des Super Predators (Predators 2010)',
    shortName: 'VAISSEAU SUPER PREDATOR · PREDATORS (2010)',
    sourceWork: 'Predators (2010)',
    reference: 'Predators (2010) — carapace massive insectoïde blindée, défenses frontales jumelles et double propulsion plasma',
    adaptationNote: 'Approche lourde de la navette de réserve de chasse, ouverture des trappes blindées et saut de combat.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['NAVIRE DE RÉSERVE · PREDATORS (2010)', 'Vaisseau des Super Predators en approche'],
      settling: ['SUSTENTATION LOURDE', 'Double tuyère plasma stabilisée'],
      opening: ['TRAPPES BLINDÉES OUVERTES', 'Libération de la baie de largage'],
      exiting: ['LÂCHER DE CHASSE', 'Atterrissage brutal et remontée du vaisseau']
    })
  }),
  badlands_skiff: Object.freeze({
    id: 'badlands_skiff',
    category: 'ship',
    name: 'Skiff du Clan de Dek (Predator: Badlands 2025)',
    shortName: 'SKIFF BADLANDS · PREDATOR (2025)',
    sourceWork: 'Predator: Badlands (2025)',
    reference: 'Yautja_Base yautja-film-badlands25-skiff — châssis léger des terres arides, nacelles répulsives jumelles et lames de proue',
    adaptationNote: 'Approche rase-mottes en suspension aride, déploiement des trappes ventrales et décollage rapide.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['APPROCHE DES BADLANDS · PREDATOR (2025)', 'Skiff du clan de Dek en approche rase'],
      settling: ['STABILISATION RÉPULSIVE', 'Nacelles latérales verrouillées au-dessus du canyon'],
      opening: ['SAS DU SKIFF OUVERT', 'Trappes ventrales arides déverrouillées'],
      exiting: ['CHASSE SUR GENNA', 'Le chasseur bondit hors du skiff Badlands']
    })
  }),
  kok_aerial_craft: Object.freeze({
    id: 'kok_aerial_craft',
    category: 'ship',
    name: 'Chasseur Spatial Aérien (Killer of Killers 2025)',
    shortName: 'INTERCEPTEUR AÉRIEN · KILLER OF KILLERS (2025)',
    sourceWork: 'Predator: Killer of Killers (2025)',
    reference: 'Yautja_Base yautja-film-kok25-aerial-hunter-spacecraft — intercepteur atmosphérique à ailes delta balayées et tuyères jumelles',
    adaptationNote: 'Piqué atmosphérique en vol stationnaire haut, ouverture de soute d’interception et reprise d’altitude supersonique.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['PIQUÉ ATMOSPHÉRIQUE · KILLER OF KILLERS', 'Intercepteur aérien Yautja en approche'],
      settling: ['FREINAGE VECTORIEL', 'Ailes delta stabilisées au-dessus de la zone'],
      opening: ['BAIE D’INTERCEPTION OUVERTE', 'Panneaux ventraux déployés'],
      exiting: ['DÉPLOIEMENT DU PILOTE', 'Saut de combat et départ supersonique']
    })
  }),
  avp_clan_ship: Object.freeze({
    id: 'avp_clan_ship',
    category: 'ship',
    name: 'Navette du Rite Antarctique (AVP 2004)',
    shortName: 'NAVETTE DU CLAN · AVP (2004)',
    sourceWork: 'Alien vs. Predator (2004)',
    reference: 'Yautja_Base yautja-film-reference-vehicle-avp-clan-ship — transport cérémoniel en obsidienne à trois ailerons et glyphes dorés',
    adaptationNote: 'Descente solennelle de la navette rituelle du clan, ouverture de la chambre ventrale et retrait orbital.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['APPROCHE RITUELLE · AVP (2004)', 'Navette du clan antarctique en descente'],
      settling: ['ALIGNEMENT DU RITE', 'Halo ventral stabilisé au-dessus du terrain'],
      opening: ['OUVERTURE DE LA SOUTE RITUELLE', 'Sceaux dorés déverrouillés'],
      exiting: ['ENTRÉE DANS L’ÉPREUVE', 'Le chasseur rejoint le champ de bataille']
    })
  }),
  beam: Object.freeze({
    id: 'beam',
    category: 'beam',
    name: 'Faisceau du vaisseau-mère (AVP 2004)',
    shortName: 'FAISCEAU ORBITAL · AVP (2004)',
    sourceWork: 'Alien vs. Predator (2004)',
    reference: 'Alien vs. Predator (2004) — colonne lumineuse bleue du vaisseau-mère (adaptation de transit)',
    adaptationNote: 'Conservé pour compatibilité des tests et séquences explicites ; hors rotation par défaut.',
    fidelity1to1Verified: false,
    phases: Object.freeze({
      descending: ['FAISCEAU DU VAISSEAU-MÈRE', 'Verrouillage de la zone'],
      settling: ['FAISCEAU STABILISÉ', 'Puissance maximale'],
      opening: ['DESCENTE DANS LE FAISCEAU', 'Chasseur en transit'],
      exiting: ['DÉPLOIEMENT TERMINÉ', 'Chasseur au sol']
    })
  })
});

export const CANONICAL_POD_IDS = Object.freeze(['pod', 'jungle_pod', 'fugitive_pod']);
export const CANONICAL_SHIP_IDS = Object.freeze(['scout', 'prey_ship', 'lost_tribe_ship', 'super_predator_ship', 'badlands_skiff', 'kok_aerial_craft', 'avp_clan_ship']);
export const ALL_INSERTION_ENTRY_IDS = Object.freeze([...CANONICAL_POD_IDS, ...CANONICAL_SHIP_IDS, 'beam']);
export const INSERTION_PREFERENCE_MODES = Object.freeze(['auto', 'ship', 'auto_pod', ...CANONICAL_SHIP_IDS, ...CANONICAL_POD_IDS]);

// Explicit per-location canonical mapping: { defaultEntry, ship, pod }
// Every one of the 66 maps resolves deterministically to a canonical franchise craft.
const LEVEL_CANONICAL_ENTRIES = Object.freeze({
  // Predator (1987) — Jungle Hunter's Val Verde orbital drop pod
  val_verde_jungle: { defaultEntry: 'jungle_pod', ship: 'lost_tribe_ship', pod: 'jungle_pod' },

  // Predator 2 (1990) & Concrete Jungle (1930/2030) — Lost Tribe urban starship
  la_rooftops: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'jungle_pod' },
  la_slaughterhouse_subway: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'jungle_pod' },
  new_way_city_neonopolis: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'jungle_pod' },
  new_way_city_1930: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'jungle_pod' },
  borgia_tower_penthouse: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'jungle_pod' },

  // Alien vs. Predator (2004) — Three-bladed Yautja Drop Pod
  antarctic_pyramid: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  bouvetoya_whaling_station: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },

  // Aliens vs. Predator: Requiem (2007) — Wolf's Scout Ship
  gunnison_forest: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  gunnison_town: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  gunnison_sewers_treatment: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },

  // Predators (2010) & Badlands (2025) & Rage War / Clan Warships — Super Predator Ship
  game_preserve_planet: { defaultEntry: 'super_predator_ship', ship: 'super_predator_ship', pod: 'fugitive_pod' },
  genna_badlands: { defaultEntry: 'badlands_skiff', ship: 'badlands_skiff', pod: 'fugitive_pod' },
  widow_clan_dreadnought: { defaultEntry: 'super_predator_ship', ship: 'super_predator_ship', pod: 'pod' },
  human_sphere_rage_war: { defaultEntry: 'super_predator_ship', ship: 'super_predator_ship', pod: 'pod' },
  hish_prime_hunting_rift: { defaultEntry: 'super_predator_ship', ship: 'super_predator_ship', pod: 'fugitive_pod' },
  lava_planet_caldera: { defaultEntry: 'super_predator_ship', ship: 'super_predator_ship', pod: 'pod' },
  yautja_prime_arena: { defaultEntry: 'super_predator_ship', ship: 'super_predator_ship', pod: 'pod' },
  yautja_clan_ship: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'pod' },

  // The Predator (2018) & Hunting Grounds (2020) — Fugitive Ark Escape Pod / Drop Pod
  stargazer_facility: { defaultEntry: 'fugitive_pod', ship: 'scout', pod: 'fugitive_pod' },
  phg_overgrowth_jungle: { defaultEntry: 'jungle_pod', ship: 'scout', pod: 'jungle_pod' },
  phg_backwater_swamp: { defaultEntry: 'jungle_pod', ship: 'scout', pod: 'jungle_pod' },
  phg_excavation_mines: { defaultEntry: 'fugitive_pod', ship: 'scout', pod: 'fugitive_pod' },
  phg_airstrip_jungle: { defaultEntry: 'jungle_pod', ship: 'scout', pod: 'jungle_pod' },
  phg_headquarters_compound: { defaultEntry: 'fugitive_pod', ship: 'scout', pod: 'fugitive_pod' },
  phg_derailed_trainyard: { defaultEntry: 'fugitive_pod', ship: 'scout', pod: 'fugitive_pod' },

  // Prey (2022) & Killer of Killers (2025 historical eras) — Cloaked Scarab Ship
  prey_comanche_territory: { defaultEntry: 'prey_ship', ship: 'prey_ship', pod: 'jungle_pod' },
  kok_viking_fjord: { defaultEntry: 'prey_ship', ship: 'prey_ship', pod: 'jungle_pod' },
  kok_feudal_japan: { defaultEntry: 'prey_ship', ship: 'prey_ship', pod: 'jungle_pod' },
  kok_pacific_airfield: { defaultEntry: 'kok_aerial_craft', ship: 'kok_aerial_craft', pod: 'jungle_pod' },
  killer_of_killers_arena: { defaultEntry: 'prey_ship', ship: 'prey_ship', pod: 'pod' },

  // Alien & AVP colonies, hives, stations & expanded universe
  xenomorph_prime: { defaultEntry: 'pod', ship: 'super_predator_ship', pod: 'pod' },
  lv426_derelict: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  lv223_engineer_structures: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  hadleys_hope_colony: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  fiorina_161_foundry: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  nostromo_refinery: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  usm_auriga_labs: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  sevastopol_station: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  gateway_station_labs: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  romulus_station: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  charon_rogue_base: { defaultEntry: 'pod', ship: 'super_predator_ship', pod: 'pod' },
  paradise_covenant: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  prodigy_city_maginot: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'fugitive_pod' },
  ryushi_desert_outpost: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  prosperity_wells_ryushi: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  bg386_freya_prospect: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  lord_sarcophagus_temple: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  caparis_vii_outpost: { defaultEntry: 'pod', ship: 'super_predator_ship', pod: 'pod' },
  camp_golgotha_jaguar: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  avp_jaguar_colony_decks: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  new_shanghai_snes: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'pod' },
  lv363_rift_jungle: { defaultEntry: 'jungle_pod', ship: 'super_predator_ship', pod: 'jungle_pod' },
  bloodshed_arena_underground: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'pod' },
  alpha_centauri_3_colony: { defaultEntry: 'pod', ship: 'scout', pod: 'pod' },
  wakanda_crossover_hunt: { defaultEntry: 'prey_ship', ship: 'prey_ship', pod: 'jungle_pod' },
  cod_ghosts_mayan_ruins: { defaultEntry: 'jungle_pod', ship: 'prey_ship', pod: 'jungle_pod' },
  midnight_colony_world: { defaultEntry: 'fugitive_pod', ship: 'super_predator_ship', pod: 'fugitive_pod' },
  felicity_mining_outpost: { defaultEntry: 'fugitive_pod', ship: 'scout', pod: 'fugitive_pod' },
  stealthy_stronghold_island: { defaultEntry: 'jungle_pod', ship: 'scout', pod: 'jungle_pod' },
  marvel_invasion_citadel: { defaultEntry: 'super_predator_ship', ship: 'super_predator_ship', pod: 'fugitive_pod' },
  last_hunt_frozen_citadel: { defaultEntry: 'pod', ship: 'super_predator_ship', pod: 'pod' },
  capcom_san_drad_city: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'pod' },
  capcom_air_base_hangar: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  capcom_power_plant: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'pod' },
  lv742_vydrach_wastes: { defaultEntry: 'pod', ship: 'super_predator_ship', pod: 'pod' },
  // v92.0 — Yautja_Base @ 32018b8 locations & ships
  lv1201_primal_ruins: { defaultEntry: 'avp_clan_ship', ship: 'avp_clan_ship', pod: 'pod' },
  new_way_south_point_docks: { defaultEntry: 'lost_tribe_ship', ship: 'lost_tribe_ship', pod: 'jungle_pod' },
  avp_snes_waterfall_hive: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  evolution_berserker_arena: { defaultEntry: 'super_predator_ship', ship: 'super_predator_ship', pod: 'pod' },
  gunnison_hospital_cemetery: { defaultEntry: 'scout', ship: 'scout', pod: 'pod' },
  badlands_kalisk_gorge: { defaultEntry: 'badlands_skiff', ship: 'badlands_skiff', pod: 'fugitive_pod' }
});

// Iconic hunters override generic fallback maps when player preference is 'auto'
function hunterSignatureEntry(characterId = '') {
  const id = String(characterId || '').toLowerCase();
  if (/wolf/.test(id)) return 'scout';
  if (/dek|kwei|njohrr/.test(id)) return 'badlands_skiff';
  if (/kok_pilot/.test(id)) return 'kok_aerial_craft';
  if (/elder_avp|kalakta|ny_ytap/.test(id)) return 'avp_clan_ship';
  if (/feral|viking|samurai|ronin|oni|alpha/.test(id)) return 'prey_ship';
  if (/city_hunter|elder_greyback|lost_tribe|scarface|shaman|boar|snake|guardian|borg|stalker|scout_predator/.test(id)) return 'lost_tribe_ship';
  if (/berserker|falconer|tracker|super_predator|upgrade|assassin|bad_blood|stone_heart|king|warlord|overkill/.test(id)) return 'super_predator_ship';
  if (/fugitive|emissary/.test(id)) return 'fugitive_pod';
  if (/jungle_hunter|crucified|dutch/.test(id)) return 'jungle_pod';
  if (/scar|celtic|chopper|ancient|temple_guard|dark_avp|claw/.test(id)) return 'pod';
  return null;
}

export function isPodEntry(entry) {
  return CANONICAL_POD_IDS.includes(entry);
}

export function isShipEntry(entry) {
  return CANONICAL_SHIP_IDS.includes(entry);
}

export function getCanonicalCraftSpec(entry) {
  return CANONICAL_INSERTION_CRAFTS[entry] ?? CANONICAL_INSERTION_CRAFTS.pod;
}

export function readInsertionPreference(storage = globalThis.localStorage) {
  try {
    const value = storage?.getItem?.(INSERTION_PREFERENCE_KEY);
    return INSERTION_PREFERENCE_MODES.includes(value) ? value : 'auto';
  } catch {
    return 'auto';
  }
}

export function writeInsertionPreference(value, storage = globalThis.localStorage) {
  const normalized = INSERTION_PREFERENCE_MODES.includes(value) ? value : 'auto';
  try { storage?.setItem?.(INSERTION_PREFERENCE_KEY, normalized); } catch {}
  return normalized;
}

/**
 * Resolves the canonical arrival craft for a given level, hunter, and user preference.
 * Never returns the non-canonical 'beam' automatically; every map resolves to a
 * franchise-grounded Yautja ship or drop pod.
 */
export function resolveCanonicalInsertion({ level = null, character = null, preference = 'auto', cinematicOff = false } = {}) {
  if (cinematicOff) return 'pod';
  const pref = INSERTION_PREFERENCE_MODES.includes(preference) ? preference : 'auto';
  if (CANONICAL_POD_IDS.includes(pref) || CANONICAL_SHIP_IDS.includes(pref)) return pref;

  const levelId = typeof level === 'string' ? level : level?.id;
  const mapping = LEVEL_CANONICAL_ENTRIES[levelId] ?? null;

  if (pref === 'ship') {
    if (mapping?.ship) return mapping.ship;
    const byHunter = hunterSignatureEntry(character?.id);
    if (byHunter && isShipEntry(byHunter)) return byHunter;
    const envType = level?.environmentType;
    if (envType === 'city' || envType === 'rooftop') return 'lost_tribe_ship';
    if (envType === 'forest' || envType === 'jungle') return 'prey_ship';
    if (envType === 'hive' || envType === 'desert') return 'super_predator_ship';
    return 'scout';
  }

  if (pref === 'auto_pod') {
    if (mapping?.pod) return mapping.pod;
    const byHunter = hunterSignatureEntry(character?.id);
    if (byHunter && isPodEntry(byHunter)) return byHunter;
    const envType = level?.environmentType;
    if (envType === 'jungle' || envType === 'forest') return 'jungle_pod';
    return 'pod';
  }

  // 'auto': canonical match to location first (exact film/game venue), else hunter signature, else biome-matched craft
  if (mapping?.defaultEntry) return mapping.defaultEntry;
  const byHunter = hunterSignatureEntry(character?.id);
  if (byHunter) return byHunter;
  const envType = level?.environmentType;
  if (envType === 'city' || envType === 'rooftop') return 'lost_tribe_ship';
  if (envType === 'jungle') return 'jungle_pod';
  if (envType === 'forest') return 'prey_ship';
  if (envType === 'station') return 'scout';
  if (envType === 'desert') return 'super_predator_ship';
  return 'pod';
}
