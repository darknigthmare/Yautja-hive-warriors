/** What each playable hunter wears: one of ten sculpted, rigged bodies and a biomask, in the colours of the character.
 *
 * Files come from scripts/blender/hunters.py. The seven hunters with a body of their own keep it (GeneratedAssetManifest).
 * Bodies are shared and recoloured: a study after each reference, never a certified copy of it. */

/** The frame of the masks inside the Head joint of each body: its turn, then the fit found by eye (size, right, up, ahead).
 * arms: what brings its arms from the A-pose of the file to its sides, measured on the skeleton. */
export const HEADS = Object.freeze({
  jungle: { turn: [-.05622, .03283, .03283, .99734], fit: [1, 0, 0, 0],
    arms: { leftArm: [-.091, 0, -.276, .9568], rightArm: [-.0702, 0, .3462, .9355], leftForeArm: [.0006, 0, -.0411, .9992], rightForeArm: [.0011, 0, .0405, .9992] } },
  wolf: { turn: [-.03859, .02494, .02494, .99863], fit: [1, 0, 0, 0],
    arms: { leftArm: [-.1185, 0, -.1773, .977], rightArm: [-.0671, 0, .1577, .9852], leftForeArm: [.0648, 0, .1119, .9916], rightForeArm: [-.0134, 0, .0534, .9985] } },
  alpha: { turn: [-.04894, .03165, .03165, .9978], fit: [1.05, 0, -.03, .06],
    arms: { leftArm: [-.016, 0, -.1316, .9912], rightArm: [-.0278, 0, .1132, .9932], leftForeArm: [-.0226, 0, .0389, .999], rightForeArm: [-.0182, 0, -.0053, .9998] } },
  samurai: { turn: [-.0629, .03985, .03985, .99643], fit: [1.06, 0, -.03, .17],
    arms: { leftArm: [-.082, 0, -.1651, .9829], rightArm: [-.0655, 0, .1651, .9841], leftForeArm: [.1213, 0, .0674, .9903], rightForeArm: [.073, 0, .0201, .9971] } },
  viking: { turn: [-.05085, .0376, .0376, .99729], fit: [1, 0, 0, 0],
    arms: { leftArm: [-.0873, 0, -.108, .9903], rightArm: [-.105, 0, .1068, .9887], leftForeArm: [.0266, 0, -.0367, .999], rightForeArm: [.0647, 0, .0873, .9941] } },
  feral: { turn: [.23303, .33153, .33153, .85198], fit: [1.02, 0, 0, -.06],
    arms: { leftArm: [-.0567, 0, -.0923, .9941], rightArm: [.0415, 0, .1892, .9811], leftForeArm: [-.0159, 0, -.0394, .9991], rightForeArm: [-.1043, 0, .1244, .9867] } },
  tov: { turn: [-.02639, .04112, .04112, .99796], fit: [1.02, 0, 0, -.03],
    arms: { leftArm: [-.0808, 0, -.2589, .9625], rightArm: [-.0831, 0, .2371, .9679], leftForeArm: [.0048, 0, .0456, .9989], rightForeArm: [-.0331, 0, .0416, .9986] } },
  saar: { turn: [-.05722, .04323, .04323, .99649], fit: [1, 0, 0, 0],
    arms: { leftArm: [-.0641, 0, -.1277, .9897], rightArm: [-.0648, 0, .1662, .984], leftForeArm: [-.0064, 0, .0074, 1], rightForeArm: [-.0347, 0, .0313, .9989] } },
  harek: { turn: [-.0513, .03198, .03198, .99766], fit: [1, 0, 0, 0],
    arms: { leftArm: [-.081, 0, -.2361, .9684], rightArm: [-.079, 0, .2371, .9683], leftForeArm: [.0015, 0, .0094, 1], rightForeArm: [.0163, 0, .0551, .9983] } },
  city: { turn: [-.05722, .03787, .03787, .99692], unit: 735.1996, fit: [1, 0, 0, 0] },
  yena: { turn: [-.04318, .03794, .03794, .99763], fit: [.94, 0, .01, -.05],
    arms: { leftArm: [-.0448, 0, -.1353, .9898], rightArm: [-.0546, 0, .166, .9846], leftForeArm: [.0937, 0, -.0075, .9956], rightForeArm: [.0825, 0, .0139, .9965] } }
});
/** Units of the Head joint in a metre of a hunter 4.31 tall. */
export const HEAD_UNIT = 51.0441;

/** Masks that exist as files, and the bodies whose own face already wears one (`null` in a row keeps it). */
export const MASKS = Object.freeze(['classic', 'city', 'wolf', 'samurai', 'viking', 'bone', 'scar', 'celtic', 'chopper', 'berserker', 'tracker', 'falconer',
  'horned', 'fanged', 'jackal', 'sun', 'winged', 'crested', 'crown', 'cyber']);

/** What hangs from the back: a cape in its colour, or the trophies of the hunt. */
const BACKS = { elder_avp: { cape: 0x7a1414 }, njohrr_badlands: { cape: 0x3a2a22 }, ahab: { cape: 0x6b5a41 }, grendel_king: { cape: 0x651b1b }, father_phg: { cape: 0x6b4a1c },
  marvel_predator_king: { cape: 0x2c1546 }, homeworld_elder: { cape: 0x4a3a2a }, kalakta_elder: { cape: 0x2f3b4a }, grand_elder_neca: { cape: 0x5a1f1a }, lord: { cape: 0x4d3c22 }, phg_elder_150: { cape: 0x59261c },
  lost_tribe_shaman: { cape: 0x5a4a36 }, hornhead: { cape: 0x43352a }, chopper: { trophies: true }, bad_blood: { trophies: true }, skinner: { trophies: true }, scavage: { trophies: true }, graveyard: { trophies: true } };

// id (without "_predator"): [body, mask]. After the lore and the reference of each character; the closest owned body wins.
const ROWS = {
  // Films
  scar: ['wolf', 'scar'], celtic: ['jungle', 'celtic'], chopper: ['wolf', 'chopper'], elder_avp: ['saar', 'crown'],
  berserker: ['wolf', 'berserker'], tracker: ['jungle', 'tracker'], falconer: ['harek', 'falconer'], classic: ['jungle', 'classic'],
  greyback_elder: ['jungle', 'none'], fugitive: ['tov', 'falconer'], upgrade: ['alpha', 'none'], dek: ['harek', 'none'], kwei: ['harek', 'scar'], njohrr_badlands: ['viking', 'horned'],
  kok_viking_hunter: ['viking', 'chopper'], kok_samurai_hunter: ['tov', 'fanged'], kok_pilot: ['tov', null], grendel_king: ['viking', 'crown'],
  lost_tribe_guardian: ['jungle', 'chopper'], lost_tribe_warrior: ['harek', 'horned'], lost_tribe_boar: ['jungle', 'tracker'], lost_tribe_shaman: ['saar', 'bone'],
  lost_tribe_snake: ['wolf', 'falconer'], lost_tribe_stalker: ['saar', null], lost_tribe_armored: ['viking', 'cyber'], lost_tribe_scout: ['harek', null],
  // Games
  dark: ['wolf', 'scar'], lord: ['saar', 'crown'], spartan: ['viking', 'crested'], claw_avp2010: ['harek', 'celtic'], prince: ['jungle', 'classic'],
  scarface: ['jungle', 'scar'], long_spear: ['tov', 'cyber'], swift_knife: ['harek', 'cyber'], stone_heart: ['viking', 'cyber'],
  cleopatra: ['yena', 'sun'], anubis: ['wolf', 'jackal'], valkyrie: ['yena', 'winged'], pirate: ['saar', 'bone'], bionic: ['wolf', 'cyber'], emissary: ['tov', null],
  oni: ['samurai', 'fanged'], amazon: ['yena', null], witch: ['yena', 'horned'], exiled: ['saar', 'tracker'], jotun: ['viking', 'horned'], gladiator_phg: ['saar', 'crested'],
  exalted_phg: ['yena', 'crown'], captured_phg: ['jungle', 'classic'], father_phg: ['saar', 'crown'], phg_city_hunter_97: ['jungle', 'classic'], phg_elder_150: ['saar', 'scar'],
  phg_feral_class: ['feral', null], phg_jungle_hunter_87: ['jungle', 'classic'], phg_wolf_class: ['wolf', 'wolf'],
  ancient_primal: ['feral', null], vanguard_extinction: ['viking', 'celtic'], blazer_extinction: ['tov', null], hydra_extinction: ['tov', 'cyber'], spear_master_extinction: ['harek', 'chopper'],
  brawler_extinction: ['wolf', 'classic'], disc_master_extinction: ['jungle', 'falconer'], stalker_extinction: ['harek', 'falconer'], extinction_hunter: ['tov', 'classic'],
  capcom_warrior: ['jungle', 'classic'], capcom_hunter: ['harek', 'scar'], mad_predator_capcom: ['wolf', 'none'], last_clan_gb: ['saar', 'classic'], jaguar_warrior: ['wolf', 'classic'], mkx: ['harek', 'classic'],
  evo_jungle_protagonist: ['harek', 'classic'], evo_super_predator_leader: ['wolf', 'berserker'], wildlands_hunter: ['jungle', 'classic'], retro_nes: ['jungle', 'classic'],
  // Figures and comics
  ahab: ['saar', 'tracker'], broken_tusk: ['jungle', 'none'], top_knot: ['harek', 'none'], shorty: ['harek', 'classic'], enforcer: ['viking', 'falconer'], bad_blood: ['alpha', 'bone'], skinner: ['alpha', 'none'],
  big_mama: ['yena', 'celtic'], hornhead: ['viking', 'horned'], smiley: ['jungle', 'chopper'], sister_midnight: ['yena', 'falconer'], hashori: ['yena', 'scar'], yaquita_wounded: ['yena', 'cyber'],
  meta_predator_wonder_woman: ['yena', 'crown'], meta_predator_flash: ['harek', 'winged'], hekkati: ['yena', 'jackal'], sula_amini: ['yena', 'sun'], la_vindi: ['yena', null], shamana: ['yena', 'bone'],
  stalker_kenner: ['tov', 'falconer'], lasershot: ['wolf', 'cyber'], hive_wars: ['viking', 'crested'], nightstorm: ['saar', 'winged'], lava_planet: ['alpha', 'berserker'], viper: ['tov', 'fanged'],
  cracked_tusk: ['saar', 'tracker'], ghost: ['harek', 'falconer'], scavage: ['alpha', 'bone'], spiked_tail: ['alpha', 'chopper'], renegade: ['wolf', 'chopper'], shesh_kuk: ['viking', 'tracker'], grand_elder_neca: ['saar', 'horned'], ambush_kenner: ['tov', null],
  hybrid_king: ['alpha', 'crown'], marvel_predator_king: ['viking', 'crown'], wakanda_prince: ['wolf', 'jackal'], graveyard: ['alpha', 'bone'], super_last_hunt: ['wolf', 'horned'], predator_x_weapon_plus: ['alpha', 'cyber'],
  bear_skull: ['feral', null], punisher: ['tov', null], planet_apes: ['saar', 'celtic'], sea_hunter: ['tov', 'falconer'], wendigo: ['alpha', 'horned'], old_dragon: ['viking', 'fanged'], homeworld_elder: ['saar', 'crown'], tartarus_clan_elder: ['viking', 'crested'], kalakta_elder: ['saar', 'celtic'], primal_comic: ['feral', null],
  overkill: ['viking', 'cyber'], djinn: ['saar', 'sun'], springheeled_jack: ['harek', 'fanged'], see_through_slasher: ['harek', 'scar'], three_mandibled: ['wolf', 'none'], two_face: ['wolf', 'none'], ny_ytap_battlemaster: ['viking', 'crested']
};
// The other named hunters are known by text or a few panels: a stable draw among the plain looks, never the parade ones.
const PLAIN_BODIES = ['jungle', 'wolf', 'harek', 'saar', 'tov', 'viking'], PLAIN_MASKS = ['classic', 'scar', 'celtic', 'chopper', 'tracker', 'falconer', 'berserker', 'none'];

/** Hunters whose armour was sculpted for them alone, on the body their row names (scripts/blender/suits.py). */
export const SUITS = Object.freeze({ scar: 'scar', celtic: 'celtic', chopper: 'chopper', berserker: 'berserker', tracker: 'tracker', falconer: 'falconer', greyback_elder: 'greyback', dek: 'dek',
  ahab: 'ahab', broken_tusk: 'broken_tusk', bad_blood: 'bad_blood', big_mama: 'big_mama', enforcer: 'enforcer', kwei: 'kwei', njohrr_badlands: 'njohrr', elder_avp: 'elder_avp' });

export function hunterOutfit(id) {
  const key = String(id).replace(/_predator$/, ''), row = ROWS[key] ?? ROWS[id];
  if (row) return { body: row[0], mask: row[1] === 'none' ? null : row[1], back: BACKS[key] ?? null, suit: SUITS[key] ?? null, studied: true };
  let h = 7; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const body = PLAIN_BODIES[h % 6], mask = PLAIN_MASKS[(h >>> 5) % 8];
  return { body, mask: mask === 'none' ? null : mask, back: null, suit: null, studied: false };
}
export const DRESSED_BY_NAME = Object.freeze(Object.keys(ROWS));

/** The hunters met as bosses: body, mask, back and [skin, armour, mask] colours of their encounter. Studies, like the rest. */
export const BOSS_OUTFITS = Object.freeze({
  berserker_super_predator: { body: 'wolf', mask: 'berserker', suit: 'berserker', colors: [0x5f6647, 0x2c302d, 0x23272a] },
  ultimate_upgrade_predator: { body: 'alpha', mask: null, colors: [0x55585a, 0x26292d, 0x26292d] },
  feral_predator_boss: { body: 'feral', mask: null, colors: null },
  apex_gladiator_predator: { body: 'saar', mask: 'horned', back: { cape: 0x43206f }, colors: [0x6d6249, 0xa87528, 0xa87528] },
  grendel_king_boss: { body: 'viking', mask: 'crown', back: { cape: 0x651b1b }, colors: [0x6e5640, 0x5a4a38, 0x3a3c42] },
  mad_predator_boss: { body: 'wolf', mask: null, colors: [0x8a6552, 0x4b2a2c, 0x4b2a2c] },
  stone_heart_boss: { body: 'viking', mask: 'cyber', colors: [0x757e6e, 0x3d4b5e, 0x3d4b5e] },
  predator_king_boss: { body: 'saar', mask: 'crown', back: { cape: 0x2c1546 }, colors: [0x6a5a58, 0x35294a, 0x45355e] },
  super_last_hunt_boss: { body: 'wolf', mask: 'horned', back: { trophies: true }, colors: [0x59504f, 0x3a3142, 0x2a2430] },
  hunter_borgia_boss: { body: 'harek', mask: 'cyber', colors: [0x8d8a86, 0x2b3850, 0x2b3850] },
  river_ghost_stalker: { body: 'feral', mask: null, colors: [0xc4c9ca, 0x8f9a9e, 0x8f9a9e] },
  jungle_hunter_boss: { body: 'jungle', mask: 'classic', colors: null },
  city_hunter_boss: { body: 'city', mask: 'city', colors: null }
});
