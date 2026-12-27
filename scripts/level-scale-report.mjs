#!/usr/bin/env node
/* AUD-055/057/069/070: sizes of bodies and places, walking times and densities, measured on the built battle maps.
 * Usage: node scripts/level-scale-report.mjs [--out file.json] [--md file.md] [--only LD-19,LD-23]
 * Nothing here is a source measurement: a place of the films has no known plan, and says so. */
import { readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { BATTLE_BODIES } from '../js/data/battleBodies.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { BATTLE_CATALOG_DATA } from '../js/data/BattleCatalogData.js';
import { PLAYABLE_OPERATIONS } from '../js/data/BattleCatalog.js';
import { getBattlefieldMapVariant } from '../js/data/BattlefieldMapVariants.js';
import { createOperationScene } from '../js/battlefield/OperationScene.js';
import { EnvironmentManager } from '../js/entities/Environment.js';
import { GATE } from '../js/entities/FrontSetPieces.js';
import { FRONT_SCENERY } from '../js/entities/FrontScenery.js';
import { GALLERY } from '../js/entities/Galleries.js';

const argument = name => { const at = process.argv.indexOf(name); return at > 0 ? process.argv[at + 1] : null; };
const only = argument('--only')?.split(','), round = (value, digits = 2) => +value.toFixed(digits);
/** A soldier in a helmet is taken as 1.85 m: the only convention of this table, everything else follows from it. */
const SOLDIER_METRES = 1.85;
const sculpture = file => { const raw = readFileSync(new URL(`../public/models/battle/${file}.glb`, import.meta.url)), json = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12))); return json.accessors[json.meshes[json.nodes.find(node => node.mesh !== undefined).mesh].primitives[0].attributes.POSITION].max[1]; };
const tall = kind => BATTLE_BODIES[kind][0].height ?? sculpture(BATTLE_BODIES[kind][0].file);
const unit = tall('marine') / SOLDIER_METRES;

/* Public heights: a performer in the suit, not the suit itself. Queen and Engineer: no figure found that could be cited. */
const HALL = { metres: 2.18, from: 'taille de Kevin Peter Hall, en.wikipedia.org/wiki/Kevin_Peter_Hall' }, BADEJO = { metres: 2.08, from: 'taille de Bolaji Badejo, en.wikipedia.org/wiki/Bolaji_Badejo' };
export const ACTORS = [
  ['Marine casqué', tall('marine'), null, 'convention de l’échelle : 1,85 m'],
  ['Officier humain', tall('gear:commander:colonial'), null, 'exception : un chef doit se repérer dans la foule sans couleur (AUD-026)'],
  ['Synthétique de combat', tall('synthetic'), null, ''], ['Working Joe', tall('working_joe'), null, ''],
  ['Chasseur jouable', 4.31, HALL, 'masque et dreadlocks compris'],
  ['Guerrier de clan', tall('yautja'), HALL, ''], ['Officier de clan', tall('yautja_officer'), HALL, 'exception : chef repérable sans couleur (AUD-026)'],
  ['Drone (1979)', tall('drone'), BADEJO, ''], ['Guerrier (1986)', tall('warrior'), null, 'posture fléchie'], ['Runner', tall('runner'), null, 'quadrupède, hauteur au dos'],
  ['Praetorian', tall('praetorian'), null, 'caste des jeux'], ['Reine sur le champ de bataille', tall('queen'), null, 'hauteur de crête ; aucune mesure de la marionnette n’a pu être citée'],
  ...['xenomorph_queen', 'imperial_queen', 'the_offspring', 'awakened_engineer', 'jungle_hunter_boss', 'nostromo_drone'].map(id => [`Boss : ${BOSS_REGISTRY[id].label}`, BOSS_REGISTRY[id].height, id === 'jungle_hunter_boss' ? HALL : id === 'nostromo_drone' ? BADEJO : null, 'exception : taille de boss, adaptation de jeu'])
].map(([name, units, reference, note]) => ({ name, units: round(units), metres: round(units / unit), reference: reference?.metres ?? null, gap: reference ? Math.round((units / unit / reference.metres - 1) * 100) : null, from: reference?.from ?? null, note }));

const speeds = PLAYABLE_HUNTERS_DATA.map(hunter => hunter.stats.moveSpeed).sort((a, b) => a - b), PACE = { slow: speeds[0], usual: speeds[speeds.length >> 1], fast: speeds.at(-1), skimmer: 32 };
const target = travel => { const [, low, high] = /(\d+)[–-](\d+) s/.exec(travel) ?? []; return [+low, +high]; };
const long = points => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);

export function measureMap(mapId) {
  const level = LEVELS_DATA.find(row => row.id === getBattlefieldMapVariant(mapId).baseLevelId), env = new EnvironmentManager(new THREE.Scene());
  env.buildLevelEnvironment({ ...level, mapId, battlefield: true, strategicMode: true, mapSeed: 0 });
  const layout = env.battlefieldLayout, wanted = target(BATTLE_CATALOG_DATA.maps.find(map => map.id === mapId).travel);
  const steps = layout.corridors.filter(corridor => !corridor.tactical && !corridor.id.startsWith('tactical')).map(corridor => { const [a, b] = [corridor.from, corridor.to].map(id => layout.sectors.find(sector => sector.id === id).center); return Math.hypot(a[0] - b[0], a[1] - b[1]); });
  const seconds = steps.map(length => length / PACE.usual);
  const zones = layout.sectors.map((sector, index) => {
    const front = env.frontScenery?.fronts.find(item => item.sectorId === sector.id), { bounds } = sector, area = (bounds.maxX - bounds.minX) * (bounds.maxZ - bounds.minZ);
    const inside = env.colliders.filter(item => item.owner && !/corridor|gate|gallery/.test(item.owner) && item.x > bounds.minX && item.x < bounds.maxX && item.z > bounds.minZ && item.z < bounds.maxZ);
    return { id: sector.id, name: sector.name, role: sector.planning?.role ?? null, kinds: sector.planning?.zones.map(zone => zone.kind) ?? [], capacity: sector.recommendedEnemies, area: Math.round(area), front: front ? front.index : null,
      landmarks: (env.sectorVisuals.get(sector.id)?.getObjectByName(`battlefield-sector-architecture-${sector.id}`)?.userData.landmarks?.length ?? 0) + (front?.place ? 1 : 0) + (front?.highGround ? 1 : 0), solids: new Set(inside).size, index };
  });
  const battles = PLAYABLE_OPERATIONS.filter(operation => operation.mapId === mapId).flatMap(operation => {
    let config; try { ({ config } = createOperationScene({ operationId: operation.id })); } catch { return []; } // Battles that need a human player on the other side.
    const crowd = config.fronts.map(front => config.groups.filter(group => group.frontId === front.id).reduce((sum, group) => sum + group.units.length, 0)), squad = Math.max(...config.groups.map(group => group.units.length));
    const roads = config.routes.map(route => long(route.waypoints));
    return [{ id: operation.id, total: crowd.reduce((a, b) => a + b, 0), crowd, densest: round(Math.max(...crowd) / (Math.PI * 58 ** 2) * 1000, 1), squad, squadLength: round(Math.ceil(squad / 4) * 3, 1), roads: roads.map(length => ({ units: Math.round(length), onFoot: Math.round(length / PACE.usual), skimmer: Math.round(length / PACE.skimmer) })) }];
  });
  // The longest stretch of road with neither room, door, crossroads nor halt, with and without the halts.
  const bare = stops => Math.max(...layout.corridors.map(corridor => {
    const { axis, bounds: b } = corridor, [low, high] = axis === 'x' ? [b.minX, b.maxX] : [b.minZ, b.maxZ], within = (c, x, z) => x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ; let run = 0, worst = 0;
    for (let along = low; along <= high; along += 2) { const [x, z] = axis === 'x' ? [along, corridor.center[1]] : [corridor.center[0], along], near = (list, reach) => list.some(([px, pz]) => Math.hypot(px - x, pz - z) < reach);
      run = layout.sectors.some(sector => within(sector.bounds, x, z)) || near(layout.gates.map(gate => gate.center), 20) || near(stops.map(stop => [stop.x, stop.z]), 12) || layout.corridors.some(other => other.axis !== axis && within(other.bounds, x, z)) ? 0 : run + 2; worst = Math.max(worst, run); }
    return worst;
  }));
  const result = { mapId, stops: env.roadStops.length, bareBefore: bare([]), bare: bare(env.roadStops), type: env.type, target: wanted, corridorWidth: layout.corridorWidth, abreast: Math.floor((layout.corridorWidth - 3.5) / 1.5), galleries: env.galleries.length, steps: steps.map(length => Math.round(length)), seconds: seconds.map(value => round(value, 1)),
    inTarget: seconds.filter(value => value >= wanted[0] && value <= wanted[1]).length, zones, battles };
  env.clearEnvironment(); return result;
}

function markdown(maps) {
  const f = value => String(value).replace('.', ','), row = cells => `| ${cells.join(' | ')} |`, lines = [];
  lines.push('# Échelle, trajets et densité des cartes', '', 'Écrit par `node scripts/level-scale-report.mjs --md docs/LEVEL-SCALE.md`. Ne pas modifier à la main.', '',
    `Mesures prises sur les cartes construites, en unités de jeu (u). Une seule convention relie les unités aux mètres : un Marine casqué mesure ${f(SOLDIER_METRES)} m, soit **1 m = ${f(round(unit))} u**. Aucun plan de lieu de film n’est connu : les distances sont celles du jeu, pas une reproduction.`, '',
    '## Personnages', '', row(['Acteur', 'Hauteur (u)', 'Équivalent (m)', 'Référence publique (m)', 'Écart', 'Remarque']), row(['---', '---:', '---:', '---:', '---:', '---']),
    ...ACTORS.map(actor => row([actor.name, f(actor.units), f(actor.metres), actor.reference ? f(actor.reference) : 'aucune citée', actor.gap === null ? '—' : `${actor.gap > 0 ? '+' : ''}${actor.gap} %`, [actor.note, actor.from].filter(Boolean).join(' ; ')])), '',
    'Les références sont les tailles des interprètes, pas celles des costumes.', '',
    '## Passages', '', row(['Passage', 'Largeur (u)', 'Hauteur libre (u)', 'Qui passe']), row(['---', '---:', '---:', '---']));
  const tallest = Object.values(BOSS_REGISTRY).reduce((a, b) => a.height > b.height ? a : b), battle = Math.max(...Object.keys(BATTLE_BODIES).map(tall));
  lines.push(row(['Porte de front', f(GATE.opening * 2), f(GATE.clear), `tous les boss (le plus grand : ${tallest.label}, ${f(tallest.height)} u) ` + ` ; la crête d’une Reine de champ de bataille (${f(battle)} u au plus) traverse le linteau`]),
    row(['Galerie couverte', `${Math.min(...maps.map(m => m.corridorWidth)) - 2} à ${Math.max(...maps.map(m => m.corridorWidth)) - 2}`, `${f(GALLERY.wall)} aux murs, ${f(GALLERY.height)} au centre`, `tous ; seule la crête des plus grandes Reines (${f(battle)} u) dépasse`]), '',
    '## Trajets', '', `Vitesse des ${speeds.length} chasseurs jouables : ${PACE.slow} à ${PACE.fast} u/s, médiane ${f(PACE.usual)}. « Salle à salle » : marche médiane, porte ouverte, sans combat. La cible vient du catalogue de batailles. « Entre fronts » : la route la plus courte et la plus longue, à pied puis en skimmer (${PACE.skimmer} u/s).`, '',
    row(['Carte', 'Bataille', 'Salle à salle (s)', 'Cible (s)', 'Dans la cible', 'Entre fronts, à pied (s)', 'En skimmer (s)']), row(['---', '---', '---:', '---:', '---:', '---:', '---:']));
  for (const map of maps) for (const battle of map.battles) { const feet = battle.roads.map(road => road.onFoot), fly = battle.roads.map(road => road.skimmer), span = list => `${Math.min(...list)}–${Math.max(...list)}`; lines.push(row([map.mapId, battle.id, `${Math.round(Math.min(...map.seconds))}–${Math.round(Math.max(...map.seconds))}`, map.target.join('–'), `${map.inTarget}/${map.seconds.length}`, span(feet), span(fly)])); }
  lines.push('', '## Densité', '', 'Effectif alloué à chaque front, présent et réserves. Densité du front le plus chargé, pour 1 000 u² du cercle du front. Le jeu montre au plus 32 acteurs détaillés à la fois ; ces nombres ne sont pas des combattants affichés.', '',
    row(['Carte', 'Bataille', 'Total', 'Par front', 'Densité max.', 'Largeur de passage', 'Hommes de front', 'Escouade', 'Longueur d’escouade (u)']), row(['---', '---', '---:', '---', '---:', '---:', '---:', '---:', '---:']));
  for (const map of maps) for (const battle of map.battles) lines.push(row([map.mapId, battle.id, battle.total, battle.crowd.join(' / '), f(battle.densest), map.corridorWidth, map.abreast, battle.squad, f(battle.squadLength)]));
  lines.push('', '## Zones', '', '« Repères » : architecture de salle, lieu nommé du front, hauteur. « Obstacles » : volumes solides nommés dans la salle.', '', row(['Carte', 'Salles', 'Fronts', 'Calme / décision / dense', 'Repères min.', 'Obstacles min.', 'Salle la moins fournie', 'Haltes de route', 'Plus longue route vide (u)', 'Sans les haltes (u)']), row(['---', '---:', '---:', '---:', '---:', '---:', '---', '---:', '---:', '---:']));
  for (const map of maps) { const has = (...kinds) => map.zones.filter(zone => zone.kinds.some(kind => kinds.includes(kind))).length, least = map.zones.reduce((a, b) => a.solids <= b.solids ? a : b); lines.push(row([map.mapId, map.zones.length, map.zones.filter(zone => zone.front !== null).length, `${has('quiet')} / ${has('decision')} / ${has('dense', 'duel')}`, Math.min(...map.zones.map(zone => zone.landmarks)), least.solids, least.name, map.stops, map.bare, map.bareBefore])); }
  return `${lines.join('\n')}\n`;
}

if (process.argv[1]?.endsWith('level-scale-report.mjs')) {
  const maps = Object.keys(FRONT_SCENERY.maps).filter(id => !only || only.includes(id)).map(measureMap), record = { convention: { soldierMetres: SOLDIER_METRES, unitsPerMetre: round(unit, 3) }, pace: PACE, actors: ACTORS, maps };
  if (argument('--out')) writeFileSync(argument('--out'), `${JSON.stringify(record, null, 1)}\n`);
  if (argument('--md')) writeFileSync(argument('--md'), markdown(maps)); else console.log(markdown(maps));
}
