import test from 'node:test';
import assert from 'node:assert/strict';
import { computeHuntGrade, recordHuntResult } from '../js/engine/HuntLeaderboard.js';
import { computeYautjaStanding } from '../js/engine/YautjaRankProgression.js';
import { readFileSync } from 'node:fs';

test('Veteran score uses existing legacy multiplier', () => {
  const base = { kos: 100, durationSec: 180 };
  assert.equal(computeHuntGrade({...base,difficultyId:'veteran'}).score, 5625);
  assert.equal(computeHuntGrade({...base,difficultyId:'blooded'}).score, 5625);
  const storage = { getItem: () => '[]', setItem: () => {} };
  assert.equal(recordHuntResult({...base,difficultyId:'blooded'},storage).difficultyId,'veteran');
});
test('Rank progress cannot be complete with missing trophies', () => {
  const rank = computeYautjaStanding({totalKos:1000,skullsCollected:0});
  assert.equal(rank.rankId,'unblooded');
  assert.equal(rank.nextXpProgressPct,100);
  assert.equal(rank.nextSkullsRequired,1);
  assert.ok(rank.nextProgressPct<100);
});
test('Smart Disc ricochet has exactly one method declaration', () => {
  const source = readFileSync(new URL('../js/engine/AudioEngine.js',import.meta.url),'utf8');
  assert.equal((source.match(/^  playSmartDiscRicochet\(\) \{/gm)||[]).length,1);
});

test('rounded XP does not report completed promotion before threshold', () => {
  const standing = computeYautjaStanding({totalKos:1124,skullsCollected:35,highestCombo:250});
  assert.equal(standing.xp,21990);
  assert.equal(standing.rankId,'elder');
  assert.equal(standing.nextProgressPct,99);
  assert.equal(standing.nextXpProgressPct,99);
  assert.equal(computeYautjaStanding({totalKos:1125,skullsCollected:35,highestCombo:250}).nextProgressPct,100);
});
