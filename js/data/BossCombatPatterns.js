/* Original encounter rules tied to existing source-inspired arsenals. Neither
 * these timings nor the counters certify a film performance or scale. */
const pattern = (mechanic, read, response, extra = {}) => Object.freeze({ mechanic, read, response, ...extra });
export const BOSS_COMBAT_PATTERNS = Object.freeze({
  xenomorph_queen: pattern('circular-tail', 'La queue se prépare tout autour de la reine.', 'Sautez au passage du balayage ou sortez de sa portée.'),
  praetorian: pattern('frontal-carapace', 'La carapace fait face au tireur ; le balayage couvre l’arrière.', 'Attendez la récupération ou frappez un flanc.', { frontalArmor: .45 }),
  predalien: pattern('frontal-tail-pounce', 'La trajectoire du bond est annoncée ; la queue frappe devant.', 'Décalez-vous de côté, puis exploitez la réception.'),
  predalien_queen: pattern('interruptible-brood', 'La régurgitation est préparée avant de libérer une couvée finie.', 'Une attaque lourde pendant cette préparation interrompt la couvée.'),
  imperial_queen: pattern('annular-aftershock', 'Un premier choc proche précède une couronne extérieure.', 'Sautez le premier choc, puis revenez à l’intérieur de la couronne.'),
  empress_matriarch: pattern('directional-gale', 'Le souffle vise un cône fixé pendant la préparation.', 'Sortez latéralement du cône ; un couvert arrête aussi le souffle.'),
  the_offspring: pattern('focused-shriek', 'Le cri vise le secteur annoncé et peut vider l’énergie.', 'Cassez la ligne de vue ou quittez le cône avant le cri.'),
  predalien_abomination: pattern('brood-pounce', 'Le bond verrouille sa trajectoire avant la couvée.', 'Esquivez la réception et utilisez la récupération pour vous replacer.'),
  predalien_matriarch_titan: pattern('three-seismic-pulses', 'Trois impacts concentriques sont espacés.', 'Anticipez le départ vers le bord : le saut ne remplace pas l’évacuation de la zone.'),
  rogue_king_prime: pattern('wall-stagger', 'La charge se fixe sur une trajectoire droite.', 'Attirez la charge vers un obstacle solide : le choc étourdit le roi.'),
  fiorina_runner: pattern('hit-and-run', 'Après chaque morsure, le Runner rompt le contact puis se retourne.', 'Ne le poursuivez pas : préparez une attaque lourde pour le moment où il se retourne.'),
  nostromo_drone: pattern('vent-ambush', 'Après une morsure, il disparaît dans les conduits ; un cercle marque l’endroit où il va retomber.', 'Quittez le cercle avant sa chute, puis frappez pendant qu’il se redresse.'),
  paradise_neomorph: pattern('spore-cloud', 'À chaque réception de bond, un nuage de spores pâle se forme autour de lui.', 'Sortez du cercle avant qu’il ne devienne opaque, puis frappez de l’extérieur.'),
  hold_predalien: pattern('deck-lane', 'Après chaque coup, il fend le pont devant lui : le couloir rougeoie avant de cracher du plasma.', 'Écartez-vous sur le côté du couloir, puis frappez-le de flanc.'),
  awakened_engineer: pattern('heavy-shield-overload', 'Le bouclier absorbe une partie des impacts.', 'Les attaques lourdes brisent plus vite le bouclier ; évitez ensuite le vortex.'),
  trilobite_prime: pattern('low-constriction', 'L’organisme prépare une saisie au ras du sol.', 'Sautez sa zone de saisie ou reculez avant sa fermeture.'),
  berserker_super_predator: pattern('shared-plasma-burst', 'Trois traits partagent un verrouillage visible.', 'Quittez cette ligne ou prenez un couvert ; la rafale ne cumule pas trois impacts sur vous.', { weapons: Object.freeze(['plasma']) }),
  ultimate_upgrade_predator: pattern('heavy-charge-interrupt', 'L’armure se referme pendant la préparation de charge.', 'Une attaque lourde interrompt cette charge ; sinon sortez de son axe.'),
  feral_predator_boss: pattern('mask-guided-bolt', 'Le masque signale la visée du véritable bolt.', 'Évitez sa trajectoire ou orientez le masque pour renvoyer un bolt.'),
  apex_gladiator_predator: pattern('landing-aftershock', 'Le bond est suivi d’un impact de réception.', 'Évitez le point annoncé, puis sautez l’onde qui suit.'),
  jungle_hunter_boss: pattern('laser-committed-plasma', 'Le triple laser conserve la visée pendant la préparation.', 'Rompez la ligne laser, puis attaquez pendant la récupération.', { weapons: Object.freeze(['plasma']) }),
  city_hunter_boss: pattern('returning-disc', 'Le disque alterne avec le plasma et revient vers son propriétaire.', 'Évitez le trajet aller et le retour ; ne traversez pas trop tôt.', { weapons: Object.freeze(['disc', 'plasma']) }),
  grendel_king_boss: pattern('warlord-shockwave', 'Le Roi Grendel charge puis écrase ses gantelets de guerre pour déclencher une onde radiale.', 'Sortez de l’axe de sa charge puis sautez par-dessus l’onde de choc à l’impact.'),
  kalisk_apex_boss: pattern('regenerative-pounce', 'Le Kalisk de Genna verrouille son bond puis saisit la zone de réception avec ses mandibules.', 'Esquivez latéralement le bond et punissez ses flancs pendant sa récupération.'),
  mad_predator_boss: pattern('berserk-twin-flurry', 'Le Mad Predator enragé enchaîne une ruée puis libère une décharge de lames circulaires à l’arrêt.', 'Esquivez l’axe de la ruée puis sautez la décharge radiale avant de contre-attaquer.'),
  hybrid_king_boss: pattern('monarch-acid-charge', 'Le Roi Hybride charge puis libère une onde corrosive au point d’impact.', 'Quittez la trajectoire de sa charge et sautez par-dessus l’onde acide finale.'),
  stone_heart_boss: pattern('cyber-juggernaut-slam', 'Stone Heart fonce avec son exosquelette Borgia puis déclenche une onde cyber-électrique au sol.', 'Esquivez l’axe de sa ruée cybernétique et sautez l’onde de choc énergétique à l’impact.'),
  predator_king_boss: pattern('sovereign-plasma-cleave', 'Le Predator King charge avec son armure de vibranium puis projette une onde souveraine radiale.', 'Dérobez-vous sur le flanc de sa ruée puis sautez l’onde souveraine au moment de l’impact.'),
  super_last_hunt_boss: pattern('apex-plasma-barrage', 'Le Super Predator fonce sous surcharge thermique puis libère une nova cramoisie au point d’arrêt.', 'Esquivez latéralement sa charge puis sautez par-dessus la nova thermique finale.'),
  razor_claws_boss: pattern('razor-rend-surge', 'Razor Claws fauche droit devant lui puis projette une onde tranchante violette au point d’impact.', 'Quittez l’axe de sa ruée de faux puis sautez par-dessus l’onde tranchante finale.'),
  chrysalis_boss: pattern('chrysalis-shell-roll', 'Chrysalis se replie sous sa coquille blindée, fonce en ligne droite puis libère un choc sismique ambré.', 'Dégagez l’axe de sa charge blindée puis sautez l’onde de choc à l’arrêt.'),
  hunter_borgia_boss: pattern('borgia-hybrid-overload', 'Hunter Borgia surcharge son armure hybride, charge puis libère une déflagration cyan-violet.', 'Esquivez latéralement la charge cybernétique puis sautez l’onde de choc hybride.'),
  arachnoid_boss: pattern('arachnoid-web-pounce', 'L’Arachnoid s’élance en ruée rapide puis libère un anneau de venin acide au point d’impact.', 'Dérobez-vous sur le flanc de sa ruée puis sautez l’anneau corrosif final.'),
  vydrach_boss: pattern('vydrach-rift-charge', 'Le Vy’drach piétine en ligne droite puis écrase ses griffes pour déclencher une secousse tellurique.', 'Sortez de la trajectoire du piétinement puis sautez la secousse radiale finale.'),
  grid_alpha_xenomorph: pattern('grid-netscar-pounce', 'Grid s’élance en charge fulgurante puis déclenche un fouet acide circulaire à la réception.', 'Esquivez l’axe de sa charge puis sautez par-dessus la balayage acide final.'),
  specimen_six_alpha: pattern('specimen-six-ambush', 'Specimen 6 fonce depuis l’ombre puis projette une onde acide émeraude à l’impact.', 'Dégagez la ligne de sa ruée puis sautez l’onde acide au moment de l’arrêt.'),
  river_ghost_stalker: pattern('river-ghost-shimmer-lunge', 'Le River Ghost vacille en camouflage optique, bondit en ligne droite puis libère une onde cinétique.', 'Suivez son miroitement, sortez de sa trajectoire puis sautez l’onde d’impact.'),
  snes_crocodile_xenomorph: pattern('crocodile-jaw-surge', 'Le Crocodile Alien charge au ras du sol puis claque ses mâchoires en onde sismique acide.', 'Quittez l’axe de sa charge rampante puis sautez l’onde de choc à l’arrêt.'),
  // Great prey of the Ascension mode: reads taken from the campaign bible (Bible V6 lines where they exist).
  vara_kesh_reaper: pattern('branch-pounce', 'Le Faucheur se ramasse sur une branche forte avant de bondir.', 'Attirez-le sur un passage dégagé, esquivez le bond et frappez à la réception.'),
  eshra_hydra: pattern('many-heads', 'Les têtes frappent tour à tour depuis la brume.', 'Restez hors de portée de la tête qui se dresse ; chaque tête abattue l’affaiblit.'),
  kharuun_sand_maw: pattern('emerging-charge', 'Le sable se soulève sur la trajectoire de la charge.', 'Restez sur la roche, sortez de l’axe, frappez quand elle émerge.'),
  terek_va_hive_mind: pattern('swarm-core', 'La nuée se resserre autour du centre avant chaque frappe.', 'Traversez la nuée entre deux resserrements, puis frappez le centre.'),
  nereth_jaw: pattern('frozen-corridor-charge', 'La Mâchoire charge depuis un couloir gelé, annoncée par l’écho thermique.', 'Changez de vision pour la voir venir, puis sortez du couloir.'),
  oshara_swimmer: pattern('shore-switch', 'Le Nageur plonge et change de rive après chaque immersion.', 'Surveillez la rive opposée ; frappez pendant la sortie de l’eau.'),
  rukh_tal_spur: pattern('steam-cycle-charge', 'La charge part à la fin d’un cycle de vapeur.', 'Comptez les cycles, quittez l’axe de la charge, frappez pendant sa récupération.'),
  dharos_watcher: pattern('window-drop', 'Le Guetteur observe depuis une hauteur avant de descendre.', 'Esquivez le point de chute, puis exploitez la réception.')
});

export function getBossCombatPattern(id) {
  const key = id === 'queen' ? 'xenomorph_queen' : id;
  if (!Object.hasOwn(BOSS_COMBAT_PATTERNS, key)) throw new RangeError(`Unknown boss combat pattern: ${String(id)}`);
  return BOSS_COMBAT_PATTERNS[key];
}
