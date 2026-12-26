/* Which prepared body each kind of fighter wears. Files: public/models/battle/<file>.glb, made by scripts/blender/.
 *
 * gait: profile of js/graphics/Gait.js, left out when the kind already names it. size: the body against that profile.
 * scale: scale its actor group had with the coded model, kept so that everything hung on it stays in place.
 * height: only where the body has to be brought to another size. tint: colour multiplied on the textures.
 * Kinds that share a file are the same sculpture in another coat: adaptations of this game, not separate references. */
const XENO = { gait: 'xenomorph' };
const HUMAN = { gait: 'human' };
const BEAST = { gait: 'beast' };
/** Role of a field squad -> trade that carries its equipment. */
const FIELD_ROLES = { rifleman: 'marine', guard: 'marine', squad_leader: 'marine', commander: 'commander', radio: 'commtech', capture_specialist: 'capture', sapper: 'sapper', support: 'support',
  shield_guard: 'shield_guard', observer: 'observer', counter_surveillance: 'observer', technician: 'technician', breacher: 'breacher', liaison: 'liaison' };
const one = entry => Object.freeze([Object.freeze(entry)]);
export const BATTLE_BODIES = Object.freeze({
  yautja: Object.freeze([{ file: 'clan-hunter-a' }, { file: 'clan-hunter-b' }, { file: 'clan-hunter-c' }]),
  yautja_officer: one({ file: 'clan-officer', gait: 'yautja' }),
  warrior: one({ file: 'xeno-warrior', ...XENO }),
  drone: one({ file: 'xeno-drone', ...XENO }),
  spitter: one({ file: 'xeno-spitter', ...XENO }),
  xeno_officer: one({ file: 'xeno-leader', gait: 'xeno_leader', scale: 1.08 }),
  praetorian: one({ file: 'xeno-praetorian', gait: 'praetorian', scale: 1.17 }),
  runner: one({ file: 'xeno-runner', gait: 'stalker', scale: 1.2 }),
  crusher: one({ file: 'xeno-crusher', gait: 'ram', scale: 1.38 }),
  carrier: one({ file: 'xeno-carrier', gait: 'ram', scale: 1.38 }),
  ravager: one({ file: 'xeno-ravager', ...XENO, size: 1.15, height: 6.43, scale: 1.52 }),
  neomorph: one({ file: 'xeno-neomorph', ...XENO }),
  facehugger: one({ file: 'xeno-facehugger', gait: 'facehugger' }),
  red_warrior: one({ file: 'xeno-warrior', ...XENO, tint: 0xff7a66 }),
  praetomorph: one({ file: 'xeno-drone', ...XENO, tint: 0xd9b79a }),
  boiler: one({ file: 'xeno-warrior', ...XENO, tint: 0xc9d08a }),
  grid: one({ file: 'xeno-grid', ...XENO }),
  predalien: one({ file: 'xeno-predalien', ...XENO, height: 9.12, scale: 1.85 }),
  queen: one({ file: 'xeno-queen', ...XENO, size: 1.316, height: 9.12, scale: 1.85 }),
  imperial: one({ file: 'xeno-queen', ...XENO, size: 1.316, height: 10.6, scale: 2.15, tint: 0xffc4a0 }),
  empress: one({ file: 'xeno-queen', ...XENO, size: 1.316, height: 9.61, scale: 1.95, tint: 0xd8a8ff }),
  rogue_king: one({ file: 'xeno-praetorian', gait: 'praetorian', height: 5.59, scale: 1.17, tint: 0xa8c0ff }),
  hybrid_king: one({ file: 'xeno-leader', gait: 'xeno_leader', height: 4.58, tint: 0xc0a0e0 }),
  predalien_titan: one({ file: 'xeno-predalien', ...XENO, height: 9.12, scale: 1.85, tint: 0xffdcb0 }),
  predalien_abomination: one({ file: 'xeno-predalien', ...XENO, height: 9.12, scale: 1.85, tint: 0xd8c8a8 }),
  razor_claws: one({ file: 'xeno-ravager', ...XENO, size: 1.15, height: 6.43, scale: 1.52, tint: 0xb8a0ff }),
  chrysalis: one({ file: 'xeno-crusher', gait: 'ram', scale: 1.38, tint: 0xffc080 }),
  arachnoid: one({ file: 'xeno-runner', gait: 'stalker', scale: 1.2, tint: 0x8ad0a0 }),
  crocodile: one({ file: 'xeno-runner', gait: 'stalker', scale: 1.2, tint: 0xb0e090 }),
  specimen_six: one({ file: 'xeno-leader', gait: 'xeno_leader', scale: 1.08, tint: 0xc8b0e0 }),
  offspring: one({ file: 'boss-offspring', ...XENO, height: 9.13, scale: 2.05 }),
  chestburster: one({ file: 'xeno-chestburster', scale: 1 }),
  engineer: one({ file: 'boss-engineer', ...HUMAN }),
  trilobite: one({ file: 'boss-trilobite', gait: 'facehugger', size: 5 }),
  // Beasts share one walk. The herds of a world are told apart by their build and by the colour of their hide.
  hound: one({ file: 'beast-hound', ...BEAST }),
  kalisk: one({ file: 'beast-kalisk', ...BEAST }),
  vydrach: one({ file: 'beast-vydrach', ...BEAST }),
  ...Object.fromEntries(['grazer', 'grazer-leader', 'lizard', 'lizard-leader', 'crab', 'crab-leader', 'wolf', 'bear'].map(kind => [`fauna-${kind}`, one({ file: `fauna-${kind}`, ...BEAST })])),
  ...Object.fromEntries(['reaper', 'hydra', 'sand-maw', 'hive-mind', 'ice-jaw', 'swimmer', 'spur', 'watcher'].map(kind => [`prey-${kind}`, one({ file: `prey-${kind}`, ...BEAST })])),
  // Colonial Marines. Trades of the same corps share one body; what they carry is their own.
  marine: Object.freeze([{ file: 'soldier-marine', ...HUMAN }, { file: 'soldier-marine-b', ...HUMAN }, { file: 'soldier-marine-c', ...HUMAN }]),
  ...Object.fromEntries(['smartgunner', 'flametrooper', 'medic', 'commtech', 'sniper', 'sadar', 'exosuit'].map(trade => [trade, one({ file: `soldier-${trade}`, ...HUMAN })])),
  synthetic: one({ file: 'synthetic-combat', gait: 'synthetic' }),
  working_joe: one({ file: 'working-joe' }),
  // `gear:<role>:<era>`: squads of the original operations and every human officer. Present-day troops wear their own helmet and rifle.
  ...Object.fromEntries(Object.entries(FIELD_ROLES).flatMap(([role, trade]) => [['colonial', 'soldier'], ['present', 'guard']].map(([era, corps]) => [`gear:${role}:${era}`, one({ file: `${corps}-${trade}`, ...HUMAN })])))
});
/** Bodies met one at a time: opened with the mission that brings them, never with an ordinary battle. */
export const RARE_BODIES = Object.freeze(Object.keys(BATTLE_BODIES).filter(kind => /^(fauna|prey)-|^(offspring|engineer|trilobite|kalisk|vydrach)$/.test(kind)));
/** Boss -> its body here, when the two names differ. */
export const BOSS_BODIES = Object.freeze({ the_offspring: 'offspring', awakened_engineer: 'engineer', trilobite_prime: 'trilobite', kalisk_apex_boss: 'kalisk', vydrach_boss: 'vydrach' });
/** Names the hive code uses for the same bodies. */
export const BODY_ALIASES = Object.freeze({ officer: 'xeno_officer', grid_alien: 'grid' });
