/* v92 named rooms 5 to 7 (overlook, citadel, breach) that older layouts numbered (area-5 to
 * area-7). Audited map variants kept the same geometry, so only gate ids differ in the signed
 * configuration of a checkpoint. These helpers translate those ids and nothing else. */
const NAMES = [['overlook', 'area-5'], ['citadel', 'area-6'], ['breach', 'area-7']];
const renameGates = (value, pairs) => JSON.parse(JSON.stringify(value).replace(/"gate-[^"]*"/g,
  gate => pairs.reduce((text, [from, to]) => text.replaceAll(from, to), gate)));

export const withLegacyAreaNames = value => renameGates(value, NAMES);
export const withCurrentAreaNames = value => renameGates(value, NAMES.map(([current, legacy]) => [legacy, current]));
