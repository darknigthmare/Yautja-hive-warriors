/* v93.0 — Complete Yautja_Base @ 32018b8 Yautja Roster (+100 hunters -> 200 total)
 * and Expanded Yautja Armory (+18 weapons, +5 gadgets -> 30 playable weapons, 11 gadgets).
 * Single source of truth consumed by charactersData, YautjaBaseRegistry, hunterArsenal,
 * hunterCombatStyles, hunterMusouProfiles, ModernAaaVisualAssets, and LoreCodex.
 * Contract #8: all entries carry fidelity1to1Verified: false (playable gameplay adaptations). */

const BASE_SOURCE_URL = 'https://github.com/darknigthmare/Yautja_Base';

// Compact tuple specs: [id, ybId, name, media, sourceWork, classTag, primary, secondary, gadgets, ranged, archetype, maskHex, armorHex, accentHex, musouName]
const EXPANDED_HUNTER_TUPLES = [
  // === FILMS & ANIMATION (+1) ===
  ['grendel_king_predator', 'yautja-film-grendel-king', 'GRENDEL KING (SEIGNEUR D’ARÈNE)', 'film', 'Predator: Killer of Killers (2025)', 'SOUVERAIN D’ARÈNE · KILLER OF KILLERS', 'norse_hammer', 'glaive', ['medicomp', 'nuke'], 'plasma_caster', 'juggernaut', '#d97706', '#2b1810', '#fbbf24', 'DÉCRET DU ROI GRENDEL'],

  // === JEUX VIDÉO (+11) ===
  ['mad_predator_capcom', 'yautja-game-capcom-mad-predator', 'MAD PREDATOR (CAPCOM 1994)', 'game', 'Alien vs. Predator — Capcom Arcade (1994)', 'CHASSEUR ENRAGÉ · ARCADE 1994', 'dual_swords', 'plasma_pistol', ['medicomp', 'mines'], 'plasma_caster', 'berserker', '#dc2626', '#1f1014', '#f87171', 'FRÉNÉSIE ARCADE SAN DRAD'],
  ['stone_heart_predator', 'yautja-game-concrete-stone-heart', 'STONE HEART (CONCRETE JUNGLE)', 'game', 'Predator: Concrete Jungle (2005)', 'COLOSSE CYBERNÉTIQUE · NEW WAY', 'maul', 'shock_gauntlet', ['medicomp', 'phoenix_armor'], 'dual_caster', 'juggernaut', '#38bdf8', '#172030', '#7dd3fc', 'SURCHARGE BORGIA STONE HEART'],
  ['phg_city_hunter_97', 'yautja-game-phg-class-city-hunter-97', 'CITY HUNTER ’97 (PHG)', 'game', 'Predator: Hunting Grounds (2020)', 'CLASSE CHASSEUR URBAIN · PHG', 'combistick', 'smart_disc', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#b45309', '#2b1e14', '#fb923c', 'TRAQUE MÉTROPOLITAINE 97'],
  ['phg_elder_150', 'yautja-game-phg-class-elder', 'ELDER NIVEAU 150 (PHG)', 'game', 'Predator: Hunting Grounds (2020)', 'ANCIEN VÉTÉRAN · PHG', 'elder_sword', 'plasma_pistol', ['medicomp', 'nuke'], 'plasma_caster', 'master', '#eab308', '#262115', '#fde047', 'JUGEMENT DE L’ANCIEN 150'],
  ['phg_feral_class', 'yautja-game-phg-class-feral', 'FERAL CLASS (PHG NEXT-GEN)', 'game', 'Predator: Hunting Grounds (2020)', 'TRAQUEUR PRIMITIF · PHG', 'combistick', 'crossbow', ['medicomp', 'feral_shield'], 'crossbow', 'skirmisher', '#a8a29e', '#26211d', '#d6d3d1', 'PRÉDATION OSSEUSE PHG'],
  ['phg_jungle_hunter_87', 'yautja-game-phg-class-jungle-hunter-87', 'JUNGLE HUNTER ’87 (PHG)', 'game', 'Predator: Hunting Grounds (2020)', 'CLASSE VAL VERDE ’87 · PHG', 'wristblades', 'yautja_sword', ['medicomp', 'nuke'], 'plasma_caster', 'stalker', '#65a30d', '#1d2b18', '#a3e635', 'OMBRE DE LA CANOPÉE 87'],
  ['phg_wolf_class', 'yautja-game-phg-class-wolf', 'WOLF CLEANER (PHG)', 'game', 'Predator: Hunting Grounds (2020)', 'NETTOYEUR ÉLITE · PHG', 'plasma_whip', 'shuriken', ['medicomp', 'laser_mines'], 'dual_caster', 'master', '#64748b', '#171d26', '#38bdf8', 'PURGE TOTALE DE GUNNISON'],
  ['evo_jungle_protagonist', 'yautja-game-evolution-character-jungle-hunter-protagonist', 'YOUNG BLOOD D’EVOLUTION', 'game', 'Alien vs. Predator: Evolution (2013)', 'INITIÉ DU CLAN JUNGLE · EVOLUTION', 'single_scythe', 'nanovibronic_disc', ['medicomp', 'laser_mines'], 'plasma_caster', 'skirmisher', '#22c55e', '#102419', '#4ade80', 'ÉPREUVE DU TEMPLE EVOLUTION'],
  ['evo_super_predator_leader', 'yautja-game-evolution-character-super-predator-leader', 'CHEF SUPER PREDATOR (EVOLUTION)', 'game', 'Alien vs. Predator: Evolution (2013)', 'SEIGNEUR DU CLAN SUPER · EVOLUTION', 'broadsword', 'dual_blazer', ['medicomp', 'mines'], 'dual_caster', 'berserker', '#ef4444', '#260d10', '#fca5a5', 'DOMINATION DU CLAN SUPER'],
  ['wildlands_hunter_predator', 'yautja-game-wildlands-crossover-predator-boss', 'CHASSEUR DE BOLIVIE (WILDLANDS)', 'game', 'Ghost Recon Wildlands — Crossover (2017)', 'FANTÔME DE CAIMANES · CROSSOVER', 'wristblades', 'speargun', ['medicomp', 'nuke'], 'plasma_caster', 'stalker', '#10b981', '#0f241e', '#6ee7b7', 'EMBUSCADE DE CAIMANES'],
  ['retro_nes_predator', 'yautja-game-retro-nes-predator', 'CHASSEUR 8-BIT (RÉTRO 1987-92)', 'game', 'Predator (NES / 8-16 bits / Mega Drive)', 'HOMMAGE RÉTRO · 8/16 BITS', 'wristblades', 'burner_rifle', ['medicomp', 'remote_bomb'], 'plasma_caster', 'skirmisher', '#ec4899', '#241226', '#f472b6', 'RAFALE PIXEL PLASMA'],

  // === FIGURINES & TRIBUTS NECA / KENNER (+2) ===
  ['grand_elder_neca_predator', 'yautja-print-grand-elder', 'GRAND ELDER (CLAN LEADER NECA)', 'toy', 'NECA Predator Series 16 — Clan Leader (2016)', 'SOUVERAIN DE YAUTJA PRIME · NECA', 'trident', 'elder_sword', ['medicomp', 'phoenix_armor'], 'dual_caster', 'master', '#f59e0b', '#2b1e0a', '#fef08a', 'COURONNE DE YAUTJA PRIME'],
  ['ambush_kenner_predator', 'yautja-print-ambush', 'AMBUSH PREDATOR (KENNER 1994)', 'toy', 'Kenner Predator — Ambush Predator (1994)', 'CAMOUFLAGE CAMÉLÉON · KENNER', 'glaive', 'netgun', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#84cc16', '#1b2912', '#bef264', 'PIÈGE CAMÉLÉON KENNER'],

  // === COMICS & CROSSOVERS DARK HORSE / MARVEL / DC (+39) ===
  ['hybrid_king_predator', 'yautja-print-hybrid-king', 'HYBRID KING (DEADLIEST OF THE SPECIES)', 'comic', 'Aliens/Predator: Deadliest of the Species', 'SOUVERAIN HYBRIDE · DARK HORSE', 'single_scythe', 'dual_blazer', ['medicomp', 'nuke'], 'dual_caster', 'juggernaut', '#a855f7', '#201030', '#d8b4fe', 'RÈGNE DU ROI HYBRIDE'],
  ['marvel_predator_king', 'yautja-print-marvel-king', 'PREDATOR KING (VIBRANIUM MARVEL)', 'comic', 'Predator Kills the Marvel Universe', 'CONQUÉRANT VIBRANIUM · MARVEL', 'broadsword', 'shock_gauntlet', ['medicomp', 'phoenix_armor'], 'dual_caster', 'juggernaut', '#8b5cf6', '#1b1136', '#c4b5fd', 'INVASION VIBRANIUM ROYALE'],
  ['super_last_hunt_predator', 'yautja-print-super-last', 'SUPER PREDATOR (THE LAST HUNT)', 'comic', 'Predator: The Last Hunt (Marvel)', 'TRAQUEUR DE LA RÉSERVE · MARVEL', 'maul', 'energy_flechette', ['medicomp', 'mines'], 'plasma_caster', 'berserker', '#e11d48', '#290d16', '#fda4af', 'DERNIÈRE CHASSE STELLAIRE'],
  ['djinn_predator', 'yautja-print-candidate-djinn', 'DJINN (PREDATOR: HUNTERS)', 'comic', 'Predator: Hunters (Dark Horse)', 'ASSASSIN DU DÉSERT · HUNTERS', 'dual_swords', 'shuriken', ['medicomp', 'sonic_mine'], 'plasma_caster', 'assassin', '#06b6d4', '#0b2229', '#67e8f9', 'MIRAGE LAME DU DJINN'],
  ['meta_predator_atom', 'yautja-print-meta-predator-atom', 'META-PREDATOR ATOM (JLA VS PREDATOR)', 'comic', 'JLA versus Predator (DC / Dark Horse)', 'MÉTA-CHASSEUR SUBATOMIQUE · DC', 'shock_gauntlet', 'nanovibronic_disc', ['medicomp', 'plasma_turret'], 'plasma_caster', 'assassin', '#2563eb', '#101b38', '#93c5fd', 'FRAPPE QUANTIQUE ATOM'],
  ['meta_predator_flash', 'yautja-print-meta-predator-flash', 'META-PREDATOR FLASH (JLA VS PREDATOR)', 'comic', 'JLA versus Predator (DC / Dark Horse)', 'MÉTA-CHASSEUR VÉLOCE · DC', 'dual_swords', 'energy_flechette', ['medicomp', 'sonic_mine'], 'plasma_caster', 'skirmisher', '#ef4444', '#330d0d', '#fde047', 'TORNADE SUPERSONIQUE MÉTA'],
  ['meta_predator_green_lantern', 'yautja-print-meta-predator-green-lantern', 'META-PREDATOR LANTERN (JLA VS PREDATOR)', 'comic', 'JLA versus Predator (DC / Dark Horse)', 'MÉTA-CHASSEUR ÉMERAUDE · DC', 'yautja_sword', 'eye_of_ra', ['medicomp', 'phoenix_armor'], 'dual_caster', 'master', '#16a34a', '#0c2916', '#86efac', 'CONSTRUCTION PLASMA ÉMERAUDE'],
  ['meta_predator_martian_manhunter', 'yautja-print-meta-predator-martian-manhunter', 'META-PREDATOR MARTIAN (JLA VS PREDATOR)', 'comic', 'JLA versus Predator (DC / Dark Horse)', 'MÉTA-CHASSEUR TÉLÉPATHE · DC', 'plasma_whip', 'dual_blazer', ['medicomp', 'acid_solvent'], 'dual_caster', 'stalker', '#15803d', '#112622', '#4ade80', 'PHANTASME MARTIEN YAUTJA'],
  ['meta_predator_wonder_woman', 'yautja-print-meta-predator-wonder-woman', 'META-PREDATOR AMAZONIA (JLA VS PREDATOR)', 'comic', 'JLA versus Predator (DC / Dark Horse)', 'MÉTA-CHASSEUSE AMAZONE · DC', 'trident', 'plasma_whip', ['medicomp', 'feral_shield'], 'plasma_caster', 'master', '#eab308', '#331217', '#fef08a', 'LASSO SOLAIRE DES AMAZONES'],
  ['graveyard_predator', 'yautja-print-candidate-graveyard', 'GRAVEYARD (PRINCE ROYAL MARVEL)', 'comic', 'Predator Kills the Marvel Universe', 'FRÈRE DU PRINCE · MARVEL', 'elder_sword', 'speargun', ['medicomp', 'mines'], 'plasma_caster', 'berserker', '#94a3b8', '#1b2029', '#cbd5e1', 'NÉCROPOLE DU CLAN ROYAL'],
  ['predator_x_weapon_plus', 'yautja-print-candidate-predator-x', 'PREDATOR X (WEAPON PLUS)', 'comic', 'Predator Kills the Marvel Universe', 'ARME BIOLOGIQUE · WEAPON PLUS', 'single_scythe', 'shock_gauntlet', ['medicomp', 'phoenix_armor'], 'plasma_caster', 'berserker', '#f43f5e', '#260b14', '#fb7185', 'SURCHARGE WEAPON PLUS'],
  ['tartarus_clan_elder', 'yautja-print-candidate-tartarus-elder', 'ANCIEN DU CLAN TARTARUS', 'comic', 'Predator: Life and Death (Dark Horse)', 'PATRIARCHE TARTARUS · LV-223', 'elder_sword', 'engineer_gun', ['medicomp', 'nuke'], 'dual_caster', 'master', '#ca8a04', '#241b0b', '#fde68a', 'SENTENCE DU CLAN TARTARUS'],
  ['bear_skull_predator', 'yautja-print-bear-skull', 'BEAR SKULL PREDATOR (VS WOLVERINE)', 'comic', 'Predator vs. Wolverine (Marvel)', 'CHASSEUR DE LOGAN · MARVEL', 'war_club', 'crossbow', ['medicomp', 'bear_trap'], 'plasma_caster', 'juggernaut', '#d6d3d1', '#2b1d14', '#fca5a5', 'TRAQUE SÉCULAIRE DE L’OURS'],
  ['lucky_boy_predator', 'yautja-print-lucky-boy', 'LUCKY BOY (BLOODWOOD)', 'comic', 'Predator: Black, White & Blood', 'JEUNE CHASSEUR MANCHOT · MARVEL', 'single_scythe', 'shuriken', ['medicomp', 'mines'], 'plasma_caster', 'assassin', '#f97316', '#24150d', '#fdba74', 'RIPOSTE DE BLOODWOOD'],
  ['punisher_predator', 'yautja-print-punisher', 'PUNISHER PREDATOR (LISTE DE KRAVEN)', 'comic', 'Predator Kills the Marvel Universe', 'CHASSEUR CRÂNE BLANC · MARVEL', 'burner_rifle', 'speargun', ['medicomp', 'remote_bomb'], 'dual_caster', 'berserker', '#f8fafc', '#111317', '#ef4444', 'EXÉCUTION TACTIQUE KRAVEN'],
  ['planet_apes_predator', 'yautja-print-planet-apes', 'CHASSEUR D’URSUS (PLANET OF THE APES)', 'comic', 'Predator vs. the Planet of the Apes', 'CHASSEUR ASSERVI · CROSSOVER', 'combistick', 'netgun', ['medicomp', 'bear_trap'], 'plasma_caster', 'skirmisher', '#a16207', '#261b0e', '#fde047', 'RUPTURE DU JOUG D’URSUS'],
  ['hook_predator', 'yautja-print-candidate-hook', 'HOOK (THICKER THAN BLOOD)', 'comic', 'Alien vs. Predator: Thicker Than Blood', 'CHASSEUR AU CROCHET · DARK HORSE', 'alpha_sickle', 'netgun', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#b91c1c', '#211212', '#fca5a5', 'CROCHET DE SANG ÉPAIS'],
  ['splitter_predator', 'yautja-print-candidate-splitter', 'SPLITTER (THICKER THAN BLOOD)', 'comic', 'Alien vs. Predator: Thicker Than Blood', 'ÉCORCHEUR DE MEUTE · DARK HORSE', 'maul', 'smart_disc', ['medicomp', 'mines'], 'plasma_caster', 'berserker', '#ea580c', '#26130a', '#fdba74', 'FENTE TRANCHANTE SPLITTER'],
  ['light_stepper_predator', 'yautja-print-candidate-light-stepper', 'LIGHT-STEPPER (BLOOD TIME)', 'comic', 'Aliens vs. Predator: Blood Time', 'ÉCLAIREUR FURTIF · BLOOD TIME', 'katana', 'compound_bow', ['medicomp', 'sonic_mine'], 'plasma_caster', 'assassin', '#14b8a6', '#0c2422', '#99f6e4', 'PAS D’OMBRE SILENCIEUX'],
  ['two_stripes_predator', 'yautja-print-candidate-two-stripes', 'TWO STRIPES (BLOOD TIME)', 'comic', 'Aliens vs. Predator: Blood Time', 'GUERRIER MARQUÉ · BLOOD TIME', 'glaive', 'shuriken', ['medicomp', 'mines'], 'plasma_caster', 'skirmisher', '#f59e0b', '#261a0a', '#fcd34d', 'DOUBLE BALAFRE DU CLAN'],
  ['forest_devil_predator', 'yautja-print-candidate-forest-devil', 'FOREST DEVIL (PRIDE AT NGHASA)', 'comic', 'Predator: The Pride at Nghasa', 'DÉMON DE SAVANE · NGHASA', 'war_club', 'speargun', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#65a30d', '#1c2410', '#bef264', 'TERREUR DE NGHASA'],
  ['springheeled_jack_predator', 'yautja-print-candidate-springheeled-jack', 'SPRINGHEELED JACK (NEMESIS)', 'comic', 'Predator: Nemesis (Londres 1896)', 'SPECTRE VICTORIEN · NEMESIS', 'dual_swords', 'plasma_whip', ['medicomp', 'sonic_mine'], 'plasma_caster', 'assassin', '#6366f1', '#141529', '#a5b4fc', 'BOND DE WHITECHAPEL'],
  ['sea_hunter_predator', 'yautja-print-candidate-sea-hunter', 'SEA HUNTER (HELL & HOT WATER)', 'comic', 'Predator: Hell & Hot Water', 'CHASSEUR ABYSSAL · DARK HORSE', 'trident', 'speargun', ['medicomp', 'netgun'], 'plasma_caster', 'stalker', '#0284c7', '#0a1e2e', '#7dd3fc', 'HARPON DES ABYSSES'],
  ['hishinde_predator', 'yautja-print-candidate-hishinde', 'HISHINDE (BLACK, WHITE & BLOOD)', 'comic', 'Predator: Black, White & Blood', 'DUÉLISTE MONOCHROME · MARVEL', 'yautja_sword', 'nanovibronic_disc', ['medicomp', 'laser_mines'], 'plasma_caster', 'assassin', '#e2e8f0', '#18181b', '#f43f5e', 'ESTAMPE ÉCARLATE HISHINDE'],
  ['captain_hunter_predator', 'yautja-print-candidate-captain-hunter', 'CAPTAIN HUNTER (THREE WORLD WAR)', 'comic', 'Aliens vs. Predator: Three World War', 'CAPITAINE DE COMPAGNIE · 3WW', 'broadsword', 'dual_blazer', ['medicomp', 'plasma_turret'], 'dual_caster', 'master', '#0ea5e9', '#122130', '#7dd3fc', 'ASSAUT DES TROIS MONDES'],
  ['mystery_competitor_predator', 'yautja-print-candidate-mystery-competitor', 'MYSTERY COMPETITOR (BLOODSHED)', 'comic', 'Predator: Bloodshed', 'GLADIATEUR MASQUÉ · BLOODSHED', 'shock_gauntlet', 'maul', ['medicomp', 'mines'], 'plasma_caster', 'berserker', '#db2777', '#260d1c', '#f9a8d4', 'ARÈNE CLANDESTINE BLOODSHED'],
  ['blade_comic_predator', 'yautja-print-candidate-blade', 'BLADE (SPLICE AND DICE)', 'comic', 'Predator vs. Judge Dredd vs. Aliens', 'EXÉCUTEUR LAMES · MEGA-CITY', 'dual_swords', 'shuriken', ['medicomp', 'laser_mines'], 'plasma_caster', 'assassin', '#38bdf8', '#141c2b', '#bae6fd', 'TRANCHANT MEGA-CITY ONE'],
  ['bosu_predator', 'yautja-print-candidate-bosu', 'BOSU (SPLICE AND DICE)', 'comic', 'Predator vs. Judge Dredd vs. Aliens', 'BRUTE DE TRAQUE · MEGA-CITY', 'norse_hammer', 'netgun', ['medicomp', 'bear_trap'], 'plasma_caster', 'juggernaut', '#d97706', '#261a10', '#fcd34d', 'ÉCRASEMENT DE BOSU'],
  ['snare_predator', 'yautja-print-candidate-snare', 'SNARE (SPLICE AND DICE)', 'comic', 'Predator vs. Judge Dredd vs. Aliens', 'PIÉGEUR TACTIQUE · MEGA-CITY', 'combistick', 'netgun', ['medicomp', 'sonic_mine'], 'plasma_caster', 'stalker', '#10b981', '#0e241d', '#6ee7b7', 'FILET ÉLECTRIQUE SNARE'],
  ['two_face_predator', 'yautja-print-candidate-two-face', 'TWO-FACE (SPLICE AND DICE)', 'comic', 'Predator vs. Judge Dredd vs. Aliens', 'MASQUE BIFACE · MEGA-CITY', 'single_scythe', 'plasma_pistol', ['medicomp', 'mines'], 'plasma_caster', 'skirmisher', '#a855f7', '#1e1329', '#e9d5ff', 'DOUBLE SENTENCE BIFACE'],
  ['sky_devil_predator', 'yautja-print-candidate-sky-devil', 'SKY DEVIL (SUPERMAN VS PREDATOR)', 'comic', 'Superman vs. Predator (DC / Dark Horse)', 'TRAQUEUR MÉTROPOLIS · DC', 'glaive', 'eye_of_ra', ['medicomp', 'phoenix_armor'], 'dual_caster', 'master', '#dc2626', '#1c152e', '#fbbf24', 'RAYON SOLAIRE SKY DEVIL'],
  ['see_through_slasher_predator', 'yautja-print-candidate-see-through-slasher', 'SEE-THROUGH SLASHER (BATMAN VS PREDATOR)', 'comic', 'Batman versus Predator (DC / Dark Horse)', 'SPECTRE DE GOTHAM · DC', 'wristblades', 'speargun', ['medicomp', 'remote_bomb'], 'plasma_caster', 'stalker', '#475569', '#11161f', '#94a3b8', 'TRAQUE NOCTURNE DE GOTHAM'],
  ['three_mandibled_predator', 'yautja-print-candidate-three-mandibled', 'THREE-MANDIBLED (DAY OF THE HUNTER)', 'comic', 'Predator (2022) — Day of the Hunter', 'MUTANT TRI-MANDIBULE · MARVEL', 'alpha_sickle', 'energy_flechette', ['medicomp', 'mines'], 'plasma_caster', 'berserker', '#be123c', '#260d14', '#fda4af', 'MORSURE TRI-MANDIBULE'],
  ['old_dragon_predator', 'yautja-print-candidate-old-dragon', 'OLD DRAGON (XENOGENESIS)', 'comic', 'Predator: Xenogenesis (Dark Horse)', 'VÉTÉRAN DRAGON · XENOGENESIS', 'elder_sword', 'burner_rifle', ['medicomp', 'nuke'], 'plasma_caster', 'master', '#15803d', '#152414', '#86efac', 'SOUFFLE DU VIEUX DRAGON'],
  ['homeworld_elder_predator', 'yautja-print-candidate-homeworld-elder', 'HOMEWORLD ELDER (HOMEWORLD)', 'comic', 'Predator: Homeworld (Dark Horse)', 'ANCIEN DE YAUTJA PRIME', 'trident', 'yautja_sword', ['medicomp', 'phoenix_armor'], 'dual_caster', 'master', '#d97706', '#24190c', '#fde68a', 'LOI DE LA PLANÈTE MÈRE'],
  ['primal_comic_predator', 'yautja-print-candidate-primal', 'PRIMAL (ALASKA WILDERNESS)', 'comic', 'Predator: Primal (Dark Horse)', 'CHASSEUR BORÉAL · ALASKA', 'war_club', 'compound_bow', ['medicomp', 'bear_trap'], 'plasma_caster', 'juggernaut', '#0284c7', '#13222e', '#bae6fd', 'FUREUR DES GLACES PRIMAL'],
  ['red_ridge_predator', 'yautja-print-candidate-chasseur-de-red-ridge', 'CHASSEUR DE RED RIDGE (KINDRED)', 'comic', 'Predator: Kindred (Dark Horse)', 'OMBRE DE RED RIDGE · KINDRED', 'combistick', 'smart_disc', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#b45309', '#241812', '#fdba74', 'CRÊTE ROUGE DE KINDRED'],
  ['ozarks_predator', 'yautja-print-candidate-chasseur-des-ozarks', 'CHASSEUR DES OZARKS (HELL COME A-WALKIN’)', 'comic', 'Predator: Hell Come a-Walkin’ (1863)', 'CAVALIER DES OZARKS · 1863', 'broadsword', 'crossbow', ['medicomp', 'mines'], 'plasma_caster', 'skirmisher', '#92400e', '#241910', '#fcd34d', 'ORAGE DES MONTAGNES OZARKS'],
  ['north_am_predator', 'yautja-print-candidate-chasseur-de-north-am', 'CHASSEUR DE NORTH AM (VS MAGNUS)', 'comic', 'Predator versus Magnus, Robot Fighter', 'CHASSEUR DE SYNTHÉTIQUES · 4000', 'shock_gauntlet', 'engineer_gun', ['medicomp', 'plasma_turret'], 'dual_caster', 'master', '#06b6d4', '#0f2029', '#a5f3fc', 'IMPULSION ANTI-ROBOTS 4000'],

  // === ROMANS (+16) ===
  ['wendigo_predator', 'yautja-print-wendigo', 'WENDIGO (PREDATOR: INCURSION)', 'novel', 'Predator: Incursion (Rage War)', 'TRAQUEUR DE LOVE GROVE · ROMAN', 'alpha_sickle', 'compound_bow', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#cbd5e1', '#1c242b', '#93c5fd', 'HURLEMENT DU WENDIGO'],
  ['shamana_predator', 'yautja-print-shamana', 'SHAMANA (PREDATOR: INCURSION)', 'novel', 'Predator: Incursion (Rage War)', 'CHASSEUSE DE LOVE GROVE · ROMAN', 'glaive', 'energy_flechette', ['medicomp', 'sonic_mine'], 'plasma_caster', 'assassin', '#c084fc', '#1f132e', '#f0abfc', 'RITUEL DE SHAMANA'],
  ['ca_toll_predator', 'yautja-print-ca-toll', 'CA’TOLL (CAPITAINE RIFT WAR)', 'novel', 'Aliens vs. Predators: Rift War', 'CAPITAINE D’EXPÉDITION · RIFT WAR', 'elder_sword', 'nanovibronic_disc', ['medicomp', 'nuke'], 'dual_caster', 'master', '#ea580c', '#26140c', '#fed7aa', 'COMMANDEMENT DE CA’TOLL'],
  ['t_u_sa_predator', 'yautja-print-t-u-sa', 'T’U’SA (RIFT WAR)', 'novel', 'Aliens vs. Predators: Rift War', 'ÉCLAIREUR LV-363 · RIFT WAR', 'combistick', 'speargun', ['medicomp', 'laser_mines'], 'plasma_caster', 'skirmisher', '#16a34a', '#102416', '#86efac', 'PERCÉE DE T’U’SA'],
  ['t_see_ka_predator', 'yautja-print-t-see-ka', 'T’SEE’KA (RIFT WAR)', 'novel', 'Aliens vs. Predators: Rift War', 'CHASSEUSE DE FLANC · RIFT WAR', 'dual_swords', 'shuriken', ['medicomp', 'sonic_mine'], 'plasma_caster', 'assassin', '#0d9488', '#0d2422', '#5eead4', 'FENTE SILENCIEUSE T’SEE’KA'],
  ['vai_ke_predator', 'yautja-print-vai-ke', 'VAI’KE (RIFT WAR)', 'novel', 'Aliens vs. Predators: Rift War', 'ARTILLEUR PLASMA · RIFT WAR', 'yautja_sword', 'burner_rifle', ['medicomp', 'plasma_turret'], 'dual_caster', 'master', '#f59e0b', '#261b0c', '#fde68a', 'BARRAGE THERMIQUE VAI’KE'],
  ['ar_wen_predator', 'yautja-print-ar-wen', 'AR’WEN (FRÈRE DE CA’TOLL)', 'novel', 'Aliens vs. Predators: Rift War', 'FRÈRE D’ARMES · RIFT WAR', 'broadsword', 'plasma_pistol', ['medicomp', 'mines'], 'plasma_caster', 'berserker', '#dc2626', '#261012', '#fca5a5', 'SERMENT FRATERNEL AR’WEN'],
  ['vk_leita_predator', 'yautja-print-vk-leita', 'VK’LEITA (AVP: PREY ROMAN)', 'novel', 'Aliens vs. Predator: Prey (Roman)', 'CHASSEUR DE RYUSHI · ROMAN', 'combistick', 'smart_disc', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#ca8a04', '#261c0e', '#fef08a', 'TRAQUE DES PLAINES VK’LEITA'],
  ['bakuub_predator', 'yautja-print-bakuub', 'BAKUUB (HUNTER’S PLANET)', 'novel', 'Aliens vs. Predator: Hunter’s Planet', 'GLADIATEUR DE RÉSERVE · ROMAN', 'maul', 'netgun', ['medicomp', 'mines'], 'plasma_caster', 'juggernaut', '#9a3412', '#26140c', '#fdba74', 'CHARGE BRUTALE DE BAKUUB'],
  ['nat_ka_pu_predator', 'yautja-print-nat-ka-pu', 'NAT’KA’PU (HUNTER’S PLANET)', 'novel', 'Aliens vs. Predator: Hunter’s Planet', 'TRAQUEUR VÉTÉRAN · ROMAN', 'glaive', 'speargun', ['medicomp', 'laser_mines'], 'plasma_caster', 'stalker', '#4d7c0f', '#18240e', '#bef264', 'EMBUSCADE DE NAT’KA’PU'],
  ['three_spot_predator', 'yautja-print-three-spot', 'THREE-SPOT (AVP: WAR ROMAN)', 'novel', 'Aliens vs. Predator: War (Roman)', 'GUERRIER TRI-MARQUES · ROMAN', 'single_scythe', 'shuriken', ['medicomp', 'nuke'], 'plasma_caster', 'berserker', '#be185d', '#260d18', '#f9a8d4', 'TRIADE SANGLANTE THREE-SPOT'],
  ['adilgashii_predator', 'yautja-print-adilgashii', 'ADILGASHII (BIG GAME ROMAN)', 'novel', 'Predator: Big Game (Roman)', 'SORCIER DU DÉSERT · BIG GAME', 'war_club', 'eye_of_ra', ['medicomp', 'sonic_mine'], 'plasma_caster', 'master', '#d97706', '#29170b', '#fcd34d', 'SOLSTICE D’ADILGASHII'],
  ['mal_rek_hish', 'yautja-print-mal-rek', 'MAL-REK (HISH — FLESH & BLOOD)', 'novel', 'Predator: Flesh and Blood (Roman)', 'CHEF DE CHASSE HISH · FELICITY', 'broadsword', 'dual_blazer', ['medicomp', 'phoenix_armor'], 'dual_caster', 'juggernaut', '#e11d48', '#290d14', '#fda4af', 'LIGNÉE DE SANG MAL-REK'],
  ['heith_rek_hish', 'yautja-print-heith-rek', 'HEITH-REK (HISH — FLESH & BLOOD)', 'novel', 'Predator: Flesh and Blood (Roman)', 'GUERRIER HISH · FELICITY', 'dual_swords', 'plasma_pistol', ['medicomp', 'mines'], 'plasma_caster', 'berserker', '#f97316', '#26140c', '#fed7aa', 'RAGE HISH D’HEITH-REK'],
  ['bet_karh_hish', 'yautja-print-bet-karh', 'BET-KARH (HISH — FLESH & BLOOD)', 'novel', 'Predator: Flesh and Blood (Roman)', 'PIÉGEUR HISH · FELICITY', 'trident', 'netgun', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#84cc16', '#182410', '#d9f99d', 'RETS DE BET-KARH'],
  ['kaleps_sis_hish', 'yautja-print-kaleps-sis', 'KALEPS-SIS (HISH — FOREVER MIDNIGHT)', 'novel', 'Predator: Forever Midnight (Roman)', 'TRAQUEUR NOCTURNE HISH · MIDNIGHT', 'yautja_sword', 'energy_flechette', ['medicomp', 'laser_mines'], 'plasma_caster', 'assassin', '#6366f1', '#14122e', '#c7d2fe', 'ÉCLIPSE DE KALEPS-SIS'],

  // === ANTHOLOGIES & NOUVELLES (+31) ===
  ['vagouti_predator', 'yautja-print-vagouti', 'VAGOUTI (IF IT BLEEDS — REMATCH)', 'novel', 'Predator: If It Bleeds — Rematch', 'DUÉLISTE DE REVANCHE · ANTHOLOGIE', 'elder_sword', 'smart_disc', ['medicomp', 'mines'], 'plasma_caster', 'master', '#f59e0b', '#261b0e', '#fde047', 'REVANCHE DE VAGOUTI'],
  ['nakande_predator', 'yautja-print-nakande', 'NAKANDE (IF IT BLEEDS — REMATCH)', 'novel', 'Predator: If It Bleeds — Rematch', 'CHASSEUR COMPAGNON · ANTHOLOGIE', 'combistick', 'speargun', ['medicomp', 'bear_trap'], 'plasma_caster', 'skirmisher', '#10b981', '#0f241c', '#6ee7b7', 'PERCÉE DE NAKANDE'],
  ['a_kael_predator', 'yautja-print-a-kael', 'A’KAEL (EYES OF THE DEMON)', 'novel', 'Predator: Eyes of the Demon — Proving Ground', 'INITIÉ DU TERRAIN D’ÉPREUVE', 'single_scythe', 'shuriken', ['medicomp', 'bear_trap'], 'plasma_caster', 'skirmisher', '#38bdf8', '#10202e', '#bae6fd', 'ÉPREUVE D’A’KAEL'],
  ['zan_tih_predator', 'yautja-print-zan-tih', 'ZAN’TIH (EYES OF THE DEMON)', 'novel', 'Predator: Eyes of the Demon — Proving Ground', 'TRAQUEUR D’ÉPREUVE · ANTHOLOGIE', 'katana', 'compound_bow', ['medicomp', 'sonic_mine'], 'plasma_caster', 'assassin', '#a855f7', '#1e122e', '#e9d5ff', 'LAME FURTIVE ZAN’TIH'],
  ['bachaann_predator', 'yautja-print-bachaann', 'BACHAANN (EYES OF THE DEMON)', 'novel', 'Predator: Eyes of the Demon — Proving Ground', 'COLOSSE D’ÉPREUVE · ANTHOLOGIE', 'norse_hammer', 'shock_gauntlet', ['medicomp', 'mines'], 'plasma_caster', 'juggernaut', '#ef4444', '#291010', '#fca5a5', 'FRACAS DE BACHAANN'],
  ['thwutha_predator', 'yautja-print-thwutha', 'THWUTHA (EYES OF THE DEMON)', 'novel', 'Predator: Eyes of the Demon — Proving Ground', 'HARPONNEUR D’ÉPREUVE · ANTHOLOGIE', 'trident', 'netgun', ['medicomp', 'bear_trap'], 'plasma_caster', 'stalker', '#14b8a6', '#0e2422', '#99f6e4', 'TRIDENT DE THWUTHA'],
  ['yeh_kull_predator', 'yautja-print-yeh-kull', 'YEH’KULL (ULTIMATE PREY)', 'novel', 'AVP: Ultimate Prey — Another Mother', 'CHASSEUR DE REINE · ANTHOLOGIE', 'glaive', 'burner_rifle', ['medicomp', 'acid_solvent'], 'plasma_caster', 'berserker', '#84cc16', '#19260f', '#bef264', 'FLAMME DE YEH’KULL'],
  ['blood_venom_predator', 'yautja-print-blood-venom', 'BLOOD VENOM (BLOOD AND HONOR)', 'novel', 'AVP: Ultimate Prey — Blood and Honor', 'VÉTÉRAN AU VENIN · ANTHOLOGIE', 'alpha_sickle', 'plasma_whip', ['medicomp', 'acid_solvent'], 'plasma_caster', 'berserker', '#22c55e', '#102614', '#86efac', 'VENIN ACIDE BLOOD VENOM'],
  ['r_kyn_predator', 'yautja-print-r-kyn', 'R’KYN (LITTLE MISS NIGHTMARE)', 'novel', 'Predator: Eyes of the Demon', 'TRAQUEUR NOCTURNE · ANTHOLOGIE', 'dual_swords', 'energy_flechette', ['medicomp', 'sonic_mine'], 'plasma_caster', 'assassin', '#ec4899', '#260e1c', '#fbcfe8', 'CAUCHEMAR DE R’KYN'],
  ['la_vindi_predator', 'yautja-print-la-vindi', 'LA’VINDI (CANNON FODDER)', 'novel', 'Predator: Eyes of the Demon — Cannon Fodder', 'OFFICIER DE CHASSE · ANTHOLOGIE', 'broadsword', 'plasma_pistol', ['medicomp', 'plasma_turret'], 'plasma_caster', 'master', '#f97316', '#26150b', '#fed7aa', 'SALVE DE LA’VINDI'],
  ['ak_kili_predator', 'yautja-print-ak-kili', 'AK’KILI (BITTER HUNT)', 'novel', 'Predator: Eyes of the Demon — Bitter Hunt', 'CHASSEUR AMER · ANTHOLOGIE', 'maul', 'speargun', ['medicomp', 'bear_trap'], 'plasma_caster', 'juggernaut', '#b45309', '#24170c', '#fde68a', 'CHASSE AMÈRE D’AK’KILI'],
  ['donatiki_predator', 'yautja-print-donatiki', 'DONATIKI (FIELD TRIP)', 'novel', 'Predator: Eyes of the Demon — Field Trip', 'INSTRUCTEUR DE CLAN · ANTHOLOGIE', 'elder_sword', 'combistick', ['medicomp', 'nuke'], 'plasma_caster', 'master', '#eab308', '#261e0c', '#fef08a', 'LEÇON DE DONATIKI'],
  ['nk_mecci_predator', 'yautja-print-nk-mecci', 'NK’MECCI (IF IT BLEEDS — RECON)', 'novel', 'Predator: If It Bleeds — Recon', 'ÉCLAIREUR RECON · ANTHOLOGIE', 'yautja_sword', 'nanovibronic_disc', ['medicomp', 'laser_mines'], 'plasma_caster', 'stalker', '#0ea5e9', '#0e212e', '#bae6fd', 'BALAYAGE RECON NK’MECCI'],
  ['twakese_predator', 'yautja-print-twakese', 'TWAKESE (BITTER HUNT)', 'novel', 'Predator: Eyes of the Demon — Bitter Hunt', 'PISTEUR DE MEUTE · ANTHOLOGIE', 'combistick', 'compound_bow', ['medicomp', 'bear_trap'], 'plasma_caster', 'skirmisher', '#65a30d', '#19240f', '#d9f99d', 'FLÈCHE TRAQUEUSE TWAKESE'],
  ['dakdwade_predator', 'yautja-print-dakdwade', 'DAKDWADE (BITTER HUNT)', 'novel', 'Predator: Eyes of the Demon — Bitter Hunt', 'EXÉCUTEUR LOURD · ANTHOLOGIE', 'war_club', 'dual_blazer', ['medicomp', 'mines'], 'dual_caster', 'juggernaut', '#dc2626', '#261010', '#fca5a5', 'MARTÈLEMENT DE DAKDWADE'],
  ['hekkati_predator', 'yautja-print-hekkati', 'HEKKATI (CANNON FODDER)', 'novel', 'Predator: Eyes of the Demon — Cannon Fodder', 'GUERRIER DE LIGNE · ANTHOLOGIE', 'glaive', 'smart_disc', ['medicomp', 'mines'], 'plasma_caster', 'skirmisher', '#7c3aed', '#1d122e', '#ddd6fe', 'ARC DE GUERRE HEKKATI'],
  ['sula_amini_predator', 'yautja-print-sula-amini', 'SULA’AMINI (CANNON FODDER)', 'novel', 'Predator: Eyes of the Demon — Cannon Fodder', 'CHASSEUSE DE FLANC · ANTHOLOGIE', 'dual_swords', 'shuriken', ['medicomp', 'sonic_mine'], 'plasma_caster', 'assassin', '#06b6d4', '#0c2229', '#a5f3fc', 'DANSE DES LAMES SULA’AMINI'],
  ['zalande_predator', 'yautja-print-zalande', 'ZALANDE (CANNON FODDER)', 'novel', 'Predator: Eyes of the Demon — Cannon Fodder', 'ARTILLEUR DE CLAN · ANTHOLOGIE', 'shock_gauntlet', 'burner_rifle', ['medicomp', 'remote_bomb'], 'dual_caster', 'berserker', '#f43f5e', '#260d14', '#fecdd3', 'DÉFLAGRATION ZALANDE'],
  ['old_rhino_predator', 'yautja-print-old-rhino', 'OLD RHINO (BLOOD AND HONOR)', 'novel', 'AVP: Ultimate Prey — Blood and Honor', 'COLOSSE BLINDÉ · ANTHOLOGIE', 'norse_hammer', 'engineer_gun', ['medicomp', 'phoenix_armor'], 'plasma_caster', 'juggernaut', '#94a3b8', '#1d2229', '#e2e8f0', 'CHARGE BLINDÉE OLD RHINO'],
  ['nightmare_kid_predator', 'yautja-print-nightmare-kid', 'NIGHTMARE KID (GAMEWORLD)', 'novel', 'Predator: If It Bleeds — Gameworld', 'PRODIGE D’ARÈNE · ANTHOLOGIE', 'single_scythe', 'nanovibronic_disc', ['medicomp', 'laser_mines'], 'plasma_caster', 'assassin', '#c026d3', '#240d29', '#f5d0fe', 'VERTIGE DE GAMEWORLD'],
  ['ta_roga_predator', 'yautja-print-ta-roga', 'TA’ROGA (SKELD’S KEEP)', 'novel', 'Predator: If It Bleeds — Skeld’s Keep', 'ASSAULT MÉDIÉVAL · ANTHOLOGIE', 'broadsword', 'crossbow', ['medicomp', 'feral_shield'], 'plasma_caster', 'juggernaut', '#d97706', '#24180c', '#fde68a', 'SIÈGE DE SKELD’S KEEP'],
  ['kata_nu_predator', 'yautja-print-kata-nu', 'KATA’NU (SKELD’S KEEP)', 'novel', 'Predator: If It Bleeds — Skeld’s Keep', 'CHASSEUR DES REMPARTS · ANTHOLOGIE', 'viking_axe', 'speargun', ['medicomp', 'bear_trap'], 'plasma_caster', 'berserker', '#b91c1c', '#241010', '#fca5a5', 'HACHE DE KATA’NU'],
  ['tli_uukop_predator', 'yautja-print-tli-uukop', 'TLI’UUKOP (SKELD’S KEEP)', 'novel', 'Predator: If It Bleeds — Skeld’s Keep', 'OMBRE DES DOUVES · ANTHOLOGIE', 'katana', 'netgun', ['medicomp', 'sonic_mine'], 'plasma_caster', 'stalker', '#0d9488', '#0d2224', '#99f6e4', 'EMBUSCADE TLI’UUKOP'],
  ['g_kon_dchah_predator', 'yautja-print-g-kon-dchah', 'G’KON’DCHAH (FIRST HUNT)', 'novel', 'AVP: Ultimate Prey — First Hunt', 'INITIÉ PREMIÈRE CHASSE · ANTHOLOGIE', 'combistick', 'smart_disc', ['medicomp', 'bear_trap'], 'plasma_caster', 'skirmisher', '#16a34a', '#102416', '#bbf7d0', 'BAPTÊME DE G’KON’DCHAH'],
  ['bo_kui_predator', 'yautja-print-bo-kui', 'BO’KUI (FIRST HUNT)', 'novel', 'AVP: Ultimate Prey — First Hunt', 'MENTOR DE CHASSE · ANTHOLOGIE', 'elder_sword', 'plasma_whip', ['medicomp', 'nuke'], 'plasma_caster', 'master', '#ca8a04', '#241b0c', '#fef08a', 'DISCIPLINE DE BO’KUI'],
  ['hin_tui_predator', 'yautja-print-hin-tui', 'HIN’TUI (THE HOTEL MARIPOSA)', 'novel', 'AVP: Ultimate Prey — Hotel Mariposa', 'TRAQUEUR URBAIN · ANTHOLOGIE', 'yautja_sword', 'plasma_pistol', ['medicomp', 'remote_bomb'], 'plasma_caster', 'stalker', '#ec4899', '#240f1e', '#fbcfe8', 'NUIT DE L’HÔTEL MARIPOSA'],
  ['kwei_lar_ja_predator', 'yautja-print-kwei-lar-ja', 'KWEI LAR’JA (SLY DARK)', 'novel', 'Predator: Eyes of the Demon — Sly Dark', 'CHASSEUR CRÉPUSCULAIRE · ANTHOLOGIE', 'alpha_sickle', 'energy_flechette', ['medicomp', 'laser_mines'], 'plasma_caster', 'assassin', '#4f46e5', '#14142b', '#c7d2fe', 'OMBRE DIURNE KWEI LAR’JA'],
  ['dean_yautja_predator', 'yautja-print-dean', 'DEAN (BELOW TOP SECRET)', 'novel', 'AVP: Ultimate Prey — Below Top Secret', 'INFILTRATEUR BUNKER · ANTHOLOGIE', 'shock_gauntlet', 'eye_of_ra', ['medicomp', 'plasma_turret'], 'plasma_caster', 'stalker', '#0284c7', '#0e1e2b', '#7dd3fc', 'BRÈCHE CLASSIFIÉE DEAN'],
  ['tel_yautja_predator', 'yautja-print-tel', 'TEL (THE DISTANCE IN THEIR EYES)', 'novel', 'Predator: Eyes of the Demon', 'SNIPER PLASMA · ANTHOLOGIE', 'glaive', 'engineer_gun', ['medicomp', 'mines'], 'dual_caster', 'master', '#10b981', '#0e241d', '#a7f3d0', 'TIR LONGUE PORTÉE TEL'],
  ['ki_sei_predator', 'yautja-print-ki-sei', 'KI’SEI (STORM BLOOD)', 'novel', 'Predator: If It Bleeds — Storm Blood', 'CHASSEUR DE TEMPÊTE · ANTHOLOGIE', 'trident', 'dual_blazer', ['medicomp', 'phoenix_armor'], 'dual_caster', 'berserker', '#3b82f6', '#101b33', '#93c5fd', 'FOUDRE DE SANG KI’SEI'],
  ['three_sparks_predator', 'yautja-print-three-sparks', 'THREE SPARKS (THREE SPARKS)', 'novel', 'Predator: If It Bleeds — Three Sparks', 'PYROMANE PLASMA · ANTHOLOGIE', 'yautja_sword', 'burner_rifle', ['medicomp', 'nuke'], 'dual_caster', 'berserker', '#f97316', '#29140a', '#fde047', 'TROIS ÉTINCELLES DE PLASMA']
];

const ARCHETYPE_STATS = {
  juggernaut: { hp: 1440, moveSpeed: 15.8, meleeDamage: 184, plasmaDamage: 270, plasmaEnergyCost: 20 },
  berserker:  { hp: 1320, moveSpeed: 17.2, meleeDamage: 180, plasmaDamage: 265, plasmaEnergyCost: 19 },
  master:     { hp: 1300, moveSpeed: 17.6, meleeDamage: 172, plasmaDamage: 300, plasmaEnergyCost: 16 },
  stalker:    { hp: 1180, moveSpeed: 18.8, meleeDamage: 160, plasmaDamage: 280, plasmaEnergyCost: 16 },
  skirmisher: { hp: 1200, moveSpeed: 19.0, meleeDamage: 164, plasmaDamage: 268, plasmaEnergyCost: 17 },
  assassin:   { hp: 1120, moveSpeed: 19.8, meleeDamage: 174, plasmaDamage: 260, plasmaEnergyCost: 15 }
};

const ARCHETYPE_COMBAT = {
  juggernaut: { id: 'v93_juggernaut', lightChainLength: 3, lightWindup: 0.09, lightActive: 0.078, lightRecovery: 1.12, heavyWindup: 0.2, heavyActive: 0.12, heavyRecovery: 1.16, reach: 1.12, damage: 1.22, lightCost: 4.5, heavyCost: 25, regeneration: 15, crowdCooldown: 3.2, mobility: 0.94, heavyHyperarmor: true, weakness: 'Heavy finishers leave brief recovery windows.' },
  berserker:  { id: 'v93_berserker', lightChainLength: 4, lightWindup: 0.068, lightActive: 0.064, lightRecovery: 0.96, heavyWindup: 0.17, heavyActive: 0.1, heavyRecovery: 1.02, reach: 1.08, damage: 1.18, lightCost: 3.9, heavyCost: 22, regeneration: 17, crowdCooldown: 2.7, mobility: 1.01, heavyHyperarmor: true, weakness: 'Aggressive melee commits drain stamina rapidly.' },
  master:     { id: 'v93_master', lightChainLength: 4, lightWindup: 0.064, lightActive: 0.062, lightRecovery: 0.94, heavyWindup: 0.16, heavyActive: 0.1, heavyRecovery: 0.99, reach: 1.1, damage: 1.16, lightCost: 3.8, heavyCost: 21, regeneration: 18, crowdCooldown: 2.6, mobility: 1.0, heavyHyperarmor: true, weakness: 'Measured strikes require disciplined spacing.' },
  stalker:    { id: 'v93_stalker', lightChainLength: 5, lightWindup: 0.046, lightActive: 0.055, lightRecovery: 0.86, heavyWindup: 0.13, heavyActive: 0.09, heavyRecovery: 0.9, reach: 1.05, damage: 1.09, lightCost: 3.1, heavyCost: 17, regeneration: 20, crowdCooldown: 2.2, mobility: 1.06, heavyHyperarmor: false, weakness: 'Lighter hyperarmor in dense frontal swarms.' },
  skirmisher: { id: 'v93_skirmisher', lightChainLength: 5, lightWindup: 0.044, lightActive: 0.054, lightRecovery: 0.85, heavyWindup: 0.13, heavyActive: 0.09, heavyRecovery: 0.89, reach: 1.04, damage: 1.1, lightCost: 3.0, heavyCost: 17, regeneration: 20, crowdCooldown: 2.1, mobility: 1.08, heavyHyperarmor: false, weakness: 'Relies on mobility over raw poise.' },
  assassin:   { id: 'v93_assassin', lightChainLength: 5, lightWindup: 0.039, lightActive: 0.049, lightRecovery: 0.8, heavyWindup: 0.11, heavyActive: 0.08, heavyRecovery: 0.85, reach: 1.04, damage: 1.13, lightCost: 2.8, heavyCost: 16, regeneration: 21, crowdCooldown: 2.0, mobility: 1.11, heavyHyperarmor: false, weakness: 'Low armor poise rewards flanking ambush timing.' }
};

const ARCHETYPE_MUSOU_SHAPE = {
  juggernaut: { shape: 'nova', range: 36, halfAngleDegrees: 180, width: 0, launchVelY: 30, knockback: 34 },
  berserker:  { shape: 'cone', range: 38, halfAngleDegrees: 50, width: 0, launchVelY: 24, knockback: 30 },
  master:     { shape: 'nova', range: 40, halfAngleDegrees: 180, width: 0, launchVelY: 26, knockback: 32 },
  stalker:    { shape: 'cone', range: 42, halfAngleDegrees: 46, width: 0, launchVelY: 20, knockback: 26 },
  skirmisher: { shape: 'line', range: 44, halfAngleDegrees: 180, width: 6.6, launchVelY: 22, knockback: 28 },
  assassin:   { shape: 'line', range: 44, halfAngleDegrees: 180, width: 6.2, launchVelY: 20, knockback: 26 }
};

const hexInt = s => Number.parseInt(String(s).replace('#', ''), 16);

export const EXPANDED_YAUTJA_HUNTERS_V93 = Object.freeze(EXPANDED_HUNTER_TUPLES.map((tuple, idx) => {
  const [id, ybId, name, media, sourceWork, classTag, primary, secondary, gadgets, ranged, archetype, maskHex, armorHex, accentHex, musouName] = tuple;
  const base = ARCHETYPE_STATS[archetype] ?? ARCHETYPE_STATS.stalker;
  const delta = (idx % 5) * 15;
  const maxHp = base.hp + delta;
  const stats = {
    hp: maxHp,
    maxHp,
    moveSpeed: Number((base.moveSpeed + ((idx % 3) - 1) * 0.2).toFixed(1)),
    meleeDamage: base.meleeDamage + (idx % 4) * 2,
    plasmaDamage: base.plasmaDamage + (idx % 4) * 4,
    plasmaEnergyCost: base.plasmaEnergyCost
  };
  const weaponSet = [...new Set(['wristblades', primary, secondary, ...(ranged === 'crossbow' ? ['crossbow'] : ['plasma_caster']), ...(ranged === 'dual_caster' ? ['dual_caster'] : [])])];
  const mShape = ARCHETYPE_MUSOU_SHAPE[archetype] ?? ARCHETYPE_MUSOU_SHAPE.stalker;
  return Object.freeze({
    id,
    ybId,
    name,
    media,
    classTag,
    icon: `hunter_${id}`,
    lore: `${name} — ${sourceWork}. Adaptation jouable issue de Yautja_Base (${ybId}), spécialisée ${primary} et ${secondary}.`,
    stats: Object.freeze(stats),
    colors: Object.freeze({
      skin: hexInt(armorHex) ^ 0x1a140e,
      armor: hexInt(armorHex),
      mask: hexInt(maskHex),
      dreads: 0x141210,
      plasma: hexInt(accentHex)
    }),
    visualPalette: Object.freeze({ maskHex, armorHex, accentHex, idx }),
    weapons: Object.freeze({
      melee: primary,
      ranged,
      uniqueAbility: `Musou: ${musouName}`
    }),
    arsenal: Object.freeze({
      continuity: `${sourceWork} — ${name}`,
      weapons: Object.freeze(weaponSet),
      gadgets: Object.freeze([...gadgets]),
      ranged,
      sourceUrls: Object.freeze([BASE_SOURCE_URL]),
      defaults: Object.freeze({ primary, secondary, gadgets: Object.freeze([...gadgets]) }),
      evidence: `Yautja_Base @ 32018b8 (${ybId}); adaptation de gameplay`,
      fidelity1to1Verified: false
    }),
    combatStyle: Object.freeze({
      ...ARCHETYPE_COMBAT[archetype],
      status: 'original_gameplay_adaptation',
      fidelity1to1Verified: false
    }),
    musou: Object.freeze({
      name: musouName,
      shape: mShape.shape,
      range: mShape.range,
      damage: 1680 + (idx % 5) * 35,
      bossDamage: 1880 + (idx % 5) * 40,
      halfAngleDegrees: mShape.halfAngleDegrees,
      width: mShape.width,
      launchVelY: mShape.launchVelY,
      knockback: mShape.knockback,
      color: hexInt(accentHex),
      morale: 20,
      status: 'original_gameplay_adaptation',
      fidelity1to1Verified: false
    }),
    reference: Object.freeze({
      continuity: `${sourceWork} [${media}]`,
      sourceWork,
      media,
      yautjaBaseId: ybId,
      fidelity1to1Verified: false,
      adaptationNote: `Adaptation jouable de ${name} référencé dans Yautja_Base @ 32018b8 (${ybId}); non certifié 1:1.`
    })
  });
}));

export const EXPANDED_YAUTJA_BINDINGS_V93 = Object.freeze(
  Object.fromEntries(EXPANDED_YAUTJA_HUNTERS_V93.map(h => [h.id, h.ybId]))
);

export const EXPANDED_YAUTJA_ARSENAL_PROFILES_V93 = Object.freeze(
  Object.fromEntries(EXPANDED_YAUTJA_HUNTERS_V93.map(h => [h.id, h.arsenal]))
);

export const EXPANDED_YAUTJA_COMBAT_STYLES_V93 = Object.freeze(
  Object.fromEntries(EXPANDED_YAUTJA_HUNTERS_V93.map(h => [h.id, h.combatStyle]))
);

export const EXPANDED_YAUTJA_MUSOU_PROFILES_V93 = Object.freeze(
  Object.fromEntries(EXPANDED_YAUTJA_HUNTERS_V93.map(h => [h.id, h.musou]))
);

export function buildExpandedHunterPortraitSvg(hunter) {
  const { id, name, media, visualPalette: { maskHex, armorHex, accentHex, idx } } = hunter;
  const uid = `v93_${idx}_${id.slice(0, 6)}`;
  const crestModes = [
    `<path d="M96 56 L120 34 L144 56" fill="none" stroke="${accentHex}" stroke-width="2.4"/>`,
    `<polygon points="120,32 134,58 120,76 106,58" fill="none" stroke="${accentHex}" stroke-width="2"/>`,
    `<circle cx="120" cy="58" r="12" fill="none" stroke="${accentHex}" stroke-width="2"/><circle cx="120" cy="58" r="4" fill="${accentHex}"/>`,
    `<line x1="92" y1="62" x2="148" y2="142" stroke="${accentHex}" stroke-width="2.4"/><line x1="148" y1="62" x2="92" y2="142" stroke="${accentHex}" stroke-width="1.4" opacity="0.6"/>`,
    `<path d="M84 146 Q74 128 84 112 M156 146 Q166 128 156 112" fill="none" stroke="${accentHex}" stroke-width="2.6"/>`,
    `<rect x="106" y="42" width="28" height="16" rx="3" fill="none" stroke="${accentHex}" stroke-width="2"/>`
  ];
  const crest = crestModes[idx % crestModes.length];
  const triLaser = idx % 2 === 0
    ? `<circle cx="144" cy="70" r="2.6" fill="#ef4444"/><circle cx="151" cy="76" r="2.6" fill="#ef4444"/><circle cx="139" cy="79" r="2.6" fill="#ef4444"/>`
    : `<circle cx="96" cy="70" r="2.6" fill="#38bdf8"/><circle cx="89" cy="76" r="2.6" fill="#38bdf8"/><circle cx="101" cy="79" r="2.6" fill="#38bdf8"/>`;
  const shortTitle = name.replace(/\s*\([^)]*\)/g, '').slice(0, 18).toUpperCase();
  const mediaBadge = media.toUpperCase();
  const safeAlt = `${name} (${media})`.replace(/["&<>]/g, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" class="hunter-miniature-svg" role="img" aria-label="${safeAlt}"><defs><radialGradient id="${uid}-bg" cx="50%" cy="38%" r="68%"><stop offset="0%" stop-color="${armorHex}"/><stop offset="100%" stop-color="#05070a"/></radialGradient><linearGradient id="${uid}-mk" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${accentHex}"/><stop offset="48%" stop-color="${maskHex}"/><stop offset="100%" stop-color="${armorHex}"/></linearGradient></defs><rect width="240" height="240" fill="url(#${uid}-bg)" rx="12"/><polygon points="120,24 158,54 166,102 148,154 120,182 92,154 74,102 82,54" fill="url(#${uid}-mk)" stroke="${accentHex}" stroke-width="2"/>${crest}${triLaser}<polygon points="90,96 114,104 112,112 88,105" fill="#090d12" stroke="${accentHex}" stroke-width="1.2"/><polygon points="150,96 126,104 128,112 152,105" fill="#090d12" stroke="${accentHex}" stroke-width="1.2"/><rect x="3" y="3" width="234" height="234" rx="10" fill="none" stroke="${accentHex}" stroke-width="1.5" opacity="0.62"/><text x="120" y="210" font-family="'Orbitron', sans-serif" font-size="8" fill="${accentHex}" text-anchor="middle" letter-spacing="2">${mediaBadge}</text><text x="120" y="226" font-family="'Orbitron', sans-serif" font-size="9.5" fill="#f8fafc" text-anchor="middle" letter-spacing="1.6">${shortTitle}</text></svg>`;
}

export const EXPANDED_HUNTER_PORTRAITS_V93 = Object.freeze(
  Object.fromEntries(EXPANDED_YAUTJA_HUNTERS_V93.map(h => [h.id, buildExpandedHunterPortraitSvg(h)]))
);

// === EXPANDED YAUTJA ARMORY ITEMS (18 new playable weapons + 5 new gadgets = 23 items) ===
export const EXTENDED_YAUTJA_ARMORY_V93 = Object.freeze([
  { id: 'elder_sword', ybId: 'yautja-game-phg-elder-sword', name: 'ÉPÉE D’ANCIEN (ELDER SWORD)', category: 'MÊLÉE & LAMES', source: 'Predator 2 / Hunting Grounds', desc: 'Sabre cérémoniel d’Ancien Yautja à tranchant monomoléculaire et critique élevé.' },
  { id: 'dual_swords', ybId: 'yautja-game-phg-dual-swords', name: 'DOUBLES ÉPÉES EXALTED', category: 'MÊLÉE & LAMES', source: 'Predator: Hunting Grounds', desc: 'Paire de lames jumelles rapides pour enchaînements fulgurants au corps à corps.' },
  { id: 'yautja_sword', ybId: 'yautja-game-phg-yautja-sword', name: 'ÉPÉE PLASMA YAUTJA / FOLDING SWORD', category: 'MÊLÉE & LAMES', source: 'Hunting Grounds / Badlands 2025', desc: 'Lame pliable à fil surchauffé cautérisant la régénération ennemie.' },
  { id: 'single_scythe', ybId: 'yautja-reference-arsenal-single-scythe', name: 'FAUX DE POIGNET ÉTENDUE (SCYTHE)', category: 'MÊLÉE & LAMES', source: 'Yautja_Base Arsenal Partagé', desc: 'Lame de poignet unique courbée à grande allonge pour fendre la chitine.' },
  { id: 'maul', ybId: 'yautja-game-concrete-maul', name: 'MAUL DOUBLE-LAME (CONCRETE JUNGLE)', category: 'ARMES LOURDES & HAST', source: 'Predator: Concrete Jungle (2005)', desc: 'Double lame d’avant-bras lourde de Scarface conçue pour balayer les foules.' },
  { id: 'glaive', ybId: 'yautja-game-extinction-plasma-glaive', name: 'GLAIVE PLASMA (CONCRETE / EXTINCTION)', category: 'ARMES LOURDES & HAST', source: 'Concrete Jungle / AvP Extinction', desc: 'Hallebarde cérémonielle allongée à tranchant plasma haute portée.' },
  { id: 'trident', ybId: 'yautja-game-phg-trident', name: 'TRIDENT DU GLADIATEUR', category: 'ARMES LOURDES & HAST', source: 'Predator: Hunting Grounds', desc: 'Arme d’hast à trois pointes perçant les carapaces de Prétoriens.' },
  { id: 'norse_hammer', ybId: 'yautja-game-phg-norse-hammer', name: 'MARTEAU DE GUERRE NORSE', category: 'ARMES LOURDES & HAST', source: 'Predator: Hunting Grounds (Valkyrie)', desc: 'Marteau lourd à deux mains infligeant un étourdissement massif en zone.' },
  { id: 'war_club', ybId: 'yautja-game-phg-war-club', name: 'MASSUE DE GUERRE YAUTJA', category: 'ARMES LOURDES & HAST', source: 'Predator: Hunting Grounds', desc: 'Massue rituelle en alliage et ossements brisant les gardes lourdes.' },
  { id: 'shock_gauntlet', ybId: 'yautja-game-phg-shock-gauntlet', name: 'GANTELET ULTRASONIQUE (SHOCK GAUNTLET)', category: 'MÊLÉE & LAMES', source: 'Predator: Hunting Grounds', desc: 'Gantelet cinétique projetant une onde ultrasonique qui repousse la meute.' },
  { id: 'speargun', ybId: 'yautja-game-concrete-speargun', name: 'HARPONNEUR SPEARGUN / BLEEDER SPEARS', category: 'DISTANCE & PLASMA', source: 'AvP Classic / AvP2 / Concrete Jungle', desc: 'Lance-harpons cinétiques à très haute vélocité perforant les armures.' },
  { id: 'plasma_pistol', ybId: 'yautja-game-avp2-plasma-pistol', name: 'PISTOLET PLASMA PORTABLE', category: 'DISTANCE & PLASMA', source: 'AvP2 / AVP: Requiem / PHG', desc: 'Canon plasma tenu en main à cadence rapide et éclaboussure énergétique.' },
  { id: 'netgun', ybId: 'yautja-film-netgun', name: 'LANCE-FILET RASOIR (NETGUN)', category: 'DISTANCE & PLASMA', source: 'Predator 2 / AvP2 / PHG', desc: 'Projette un filet métallique auto-serrant immobilisant et cisaillant la cible.' },
  { id: 'energy_flechette', ybId: 'yautja-game-primal-energy-flechette', name: 'FLÉCHETTES ÉNERGÉTIQUES (PRIMAL HUNT)', category: 'DISTANCE & PLASMA', source: 'AvP2: Primal Hunt (2002)', desc: 'Salve rapide d’aiguilles plasma perçant plusieurs cibles alignées.' },
  { id: 'eye_of_ra', ybId: 'yautja-game-phg-eye-of-ra', name: 'ŒIL DE RÂ (SCEPTRE PLASMA)', category: 'DISTANCE & PLASMA', source: 'Predator: Hunting Grounds (Cleopatra)', desc: 'Émetteur plasma solaire tenu en main concentrant un rayon de haute précision.' },
  { id: 'engineer_gun', ybId: 'yautja-print-ahab-engineer-gun', name: 'FUSIL D’INGÉNIEUR D’AHAB', category: 'DISTANCE & PLASMA', source: 'Fire and Stone (Dark Horse / NECA)', desc: 'Arme lourde récupérée sur un Ingénieur tirant un trait perforant dévastateur.' },
  { id: 'dual_blazer', ybId: 'yautja-game-extinction-dual-blazer', name: 'DOUBLE BLAZER PLASMA (EXTINCTION)', category: 'DISTANCE & PLASMA', source: 'AvP: Extinction (2003)', desc: 'Émetteurs doubles à faisceau continu haute température anti-blindage.' },
  { id: 'burner_rifle', ybId: 'yautja-reference-arsenal-burner-rifle', name: 'FUSIL INCENDIAIRE BURNER PLASMA', category: 'DISTANCE & PLASMA', source: 'Yautja_Base Arsenal Partagé', desc: 'Projecteur thermique à large cône embrasant les couvées de Xénomorphes.' },
  { id: 'laser_mines', ybId: 'yautja-film-avpr-detail-laser-mines', name: 'MINES LASER DE WOLF (TRIP MINES)', category: 'GADGETS & PIÈGES', source: 'AVP: Requiem (2007)', desc: 'Mines à faisceau laser triple déclenchant une détonation ciblée au passage.' },
  { id: 'remote_bomb', ybId: 'yautja-game-avp2-remote-bomb', name: 'BOMBE TÉLÉCOMMANDÉE (AVP2)', category: 'GADGETS & PIÈGES', source: 'Aliens versus Predator 2 (2001)', desc: 'Charge plasma posable à détonation manuelle pour embuscades tactiques.' },
  { id: 'sonic_mine', ybId: 'yautja-game-concrete-sonic-mine', name: 'MINE SONIQUE (CONCRETE JUNGLE)', category: 'GADGETS & PIÈGES', source: 'Predator: Concrete Jungle (2005)', desc: 'Mine à impulsion acoustique désorientant et étourdissant les ennemis proches.' },
  { id: 'plasma_turret', ybId: 'yautja-reference-arsenal-plasma-turret', name: 'TOURELLE PLASMA DÉPLOYABLE', category: 'GADGETS & PIÈGES', source: 'Yautja_Base Arsenal Partagé', desc: 'Sentinelle Yautja autonome verrouillant les menaces hostiles dans le secteur.' },
  { id: 'phoenix_armor', ybId: 'yautja-game-extinction-phoenix-armor', name: 'ARMURE PHÉNIX (EXTINCTION)', category: 'GADGETS & PIÈGES', source: 'AvP: Extinction (2003)', desc: 'Surcharge protectrice d’armure renforçant la résistance et la récupération.' }
].map(item => Object.freeze({ ...item, fidelity1to1Verified: false })));
