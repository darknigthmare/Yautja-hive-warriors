/* Progress figures printed at the end of every delivery (see "Bilan de livraison" in AGENTS.md).
 * Everything is counted from the repository; nothing is estimated.
 * Usage: node scripts/progress-report.mjs [--since <git ref>] */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { LEVELS_DATA } from '../js/data/levelsData.js';
import { BOSS_REGISTRY } from '../js/data/BossRegistry.js';
import { PLAYABLE_HUNTERS_DATA } from '../js/data/charactersData.js';
import { PLAYABLE_OPERATIONS } from '../js/data/BattleCatalog.js';

const AUDIT = 'docs/audits/2026-10-26/implementation-progress.json', STATES = ['Terminé', 'À valider', 'En cours'];
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const at = process.argv.indexOf('--since'), since = at > 0 ? process.argv[at + 1] : null;
const show = (ref, path) => ref ? git('show', `${ref}:${path}`) : readFileSync(path, 'utf8');
const tests = ref => {
  const files = (ref ? git('ls-tree', '-r', '--name-only', ref, 'tests') : git('ls-files', '-co', '--exclude-standard', 'tests')).split('\n').filter(name => /\.test\.m?js$/.test(name));
  const args = ['grep', ...(ref ? [] : ['--untracked']), '-hE', '^ *(test|it)\\(', ...(ref ? [ref] : []), '--', 'tests/*.test.js', 'tests/*.test.mjs'];
  return { files: files.length, declared: git(...args).split('\n').filter(Boolean).length };
};
const audit = ref => Object.values(JSON.parse(show(ref, AUDIT)).actions);
const count = (rows, state) => rows.filter(row => row.status === state).length;
const percent = (part, whole) => `${Math.round(part / whole * 100)} %`;
const now = audit(null), before = since ? audit(since) : null, nowTests = tests(null), oldTests = since ? tests(since) : null;
const delta = (a, b) => b === undefined || b === null ? '' : ` (${a - b >= 0 ? '+' : ''}${a - b})`;

const lines = ['| Suivi de l\'audit (126 points) | Terminé | À valider | En cours |', '| --- | --- | --- | --- |'];
for (const [label, keep] of [['Total', () => true], ...['P0', 'P1', 'P2'].map(p => [p, row => row.priority === p])]) {
  const rows = now.filter(keep), old = before?.filter(keep);
  lines.push(`| ${label} | ${STATES.map((state, i) => { const n = count(rows, state); return `${n}${delta(n, old && count(old, state))}${i ? '' : ` · ${percent(n, rows.length)}`}`; }).join(' | ')} |`);
}
lines.push('', '| Domaine | Terminé |', '| --- | --- |');
const domains = [...new Set(now.map(row => row.domain))].map(domain => { const rows = now.filter(row => row.domain === domain); return { domain, done: count(rows, 'Terminé'), all: rows.length }; });
for (const row of domains.sort((a, b) => a.done / a.all - b.done / b.all)) lines.push(`| ${row.domain} | ${row.done}/${row.all} · ${percent(row.done, row.all)} |`);
lines.push('', '| Contenu | Nombre |', '| --- | --- |', `| Terrains | ${LEVELS_DATA.length} |`, `| Opérations de guerre jouables | ${PLAYABLE_OPERATIONS.length} |`,
  `| Chasseurs jouables | ${PLAYABLE_HUNTERS_DATA.length} |`, `| Boss enregistrés | ${Object.keys(BOSS_REGISTRY).length} |`, `| Tests déclarés | ${nowTests.declared}${delta(nowTests.declared, oldTests?.declared)} dans ${nowTests.files} fichiers |`);
if (since) lines.push(`| Changement depuis ${since} | ${git('diff', '--shortstat', since, '--', 'js').trim() || 'aucun dans js/'} |`);
console.log(lines.join('\n'));
