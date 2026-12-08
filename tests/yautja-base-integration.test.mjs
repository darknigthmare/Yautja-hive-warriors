import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ULTIMATE_YAUTJA_ARMORY,
  CHARACTERS_DATA,
  YAUTJA_BASE_AUTHORITY,
  YAUTJA_BASE_REGISTRY,
  resolveYautjaBaseLocal,
  resolveYautjaBaseExternal,
  getYautjaBaseReviewIssues,
  getYautjaBaseUnresolvedArmory,
  getYautjaBaseDossierSummary
} from '../js/data/charactersData.js';
import { LORE_ENTRIES, LoreCodexManager } from '../js/ui/LoreCodex.js';

test('Yautja_Base offline snapshot is pinned to d12b87a (PR #7) and enforces non-1:1 documentary policy', () => {
  assert.equal(YAUTJA_BASE_AUTHORITY.repository, 'darknigthmare/Yautja_Base');
  assert.equal(YAUTJA_BASE_AUTHORITY.commit, 'd12b87a12d94f50c77d2e2fc3d74c2521d346e18');
  assert.equal(YAUTJA_BASE_AUTHORITY.datasetSha256, '56c92bc4e1195e029b0d66a4a6b252dac441de5bcb053ef91edeac54f9efabc2');
  assert.equal(YAUTJA_BASE_AUTHORITY.visualFidelityVerified, false);
  assert.equal(YAUTJA_BASE_AUTHORITY.canonUniversalityAsserted, false);
  assert.equal(YAUTJA_BASE_REGISTRY.size, 477);
  assert.equal(YAUTJA_BASE_REGISTRY.bindingsCount, 26);
  assert.throws(() => { YAUTJA_BASE_AUTHORITY.visualFidelityVerified = true; }, TypeError);
});

test('all 7 hunters and 36 armory items map cleanly to Yautja_Base bindings or explicit unresolved entries without mutating JSON', () => {
  let resolvedCount = 0;
  let unresolvedCount = 0;

  for (const hunter of CHARACTERS_DATA) {
    assert.ok(Array.isArray(hunter.yautjaBaseRefs) && hunter.yautjaBaseRefs.length === 1, hunter.id);
    assert.equal(Object.keys(hunter).includes('yautjaBaseRefs'), false);
    assert.equal(Object.keys(hunter).includes('yautjaBaseStatus'), false);
    assert.equal('yautjaBaseRefs' in JSON.parse(JSON.stringify(hunter)), false);
    assert.equal(hunter.yautjaBaseRefs[0].visual_fidelity_verified, false);
    resolvedCount++;
  }

  for (const item of ULTIMATE_YAUTJA_ARMORY) {
    assert.equal(Object.keys(item).includes('yautjaBaseRefs'), false);
    if (item.yautjaBaseRefs.length > 0) {
      resolvedCount++;
      assert.ok(['verified', 'partial', 'to_verify'].includes(item.yautjaBaseStatus));
    } else {
      unresolvedCount++;
      assert.equal(item.yautjaBaseStatus, 'unresolved', `${item.id} must be tracked in unresolved bindings`);
    }
  }

  assert.equal(resolvedCount, 26);
  assert.equal(unresolvedCount, 17);
  assert.equal(getYautjaBaseUnresolvedArmory().length, 17);
});

test('Yautja_Base PR #7 culture entries (to_verify), external Alien_base links, and key poisoning guards hold', () => {
  const honor = getYautjaBaseDossierSummary('yautja-culture-honor-code');
  const ranks = getYautjaBaseDossierSummary('yautja-culture-ranks');
  assert.equal(honor?.verification, 'to_verify');
  assert.equal(ranks?.verification, 'to_verify');
  assert.equal(honor?.visualFidelityVerified, false);

  const ext = resolveYautjaBaseExternal('character.yautja.city_hunter');
  assert.equal(ext.length, 1);
  assert.equal(ext[0].id, 'yautja-film-city-hunter');

  const lcIssues = getYautjaBaseReviewIssues({ collection: 'long-hunters' });
  assert.ok(lcIssues.some(i => i.id === 'review-longue-chasse-honor-code-ranks'));
  assert.ok(lcIssues.some(i => i.id === 'review-longue-chasse-val-verde-attribution'));

  const poison = { toString() { throw new Error('must not coerce'); } };
  for (const bad of ['__proto__', 'constructor', 'toString', null, undefined, {}, [], Symbol('x'), poison]) {
    assert.deepEqual(resolveYautjaBaseLocal(bad, 'hive-characters'), []);
    assert.deepEqual(resolveYautjaBaseExternal(bad), []);
    assert.equal(YAUTJA_BASE_REGISTRY.get(bad), null);
  }
});

test('LoreCodex reflects factual Lex Woods / Leona Cantrell distinction, 7 project ranks, and renders Yautja_Base tab', () => {
  assert.ok(LORE_ENTRIES.ranks.some(e => e.id === 'seven_ranks_tradition'));
  const lexEntry = LORE_ENTRIES.code.find(e => e.id === 'lex_and_cantrell');
  assert.ok(lexEntry);
  assert.match(lexEntry.desc, /Lex.*combattante/);
  assert.match(lexEntry.desc, /Leona Cantrell.*Predator 2/);

  const prevDoc = globalThis.document;
  try {
    globalThis.document = {
      createElement(tag) {
        return {
          tag, className: '', innerText: '', textContent: '', children: [],
          appendChild(child) { this.children.push(child); }
        };
      },
      createTextNode(text) { return { nodeType: 3, textContent: text }; }
    };
    const container = { innerHTML: '', children: [], appendChild(c) { this.children.push(c); } };
    const codex = Object.create(LoreCodexManager.prototype);
    codex.contentBox = container;
    codex.activeTab = 'yautja_base';
    codex.renderTabContent();
    assert.ok(container.children.length >= 14, 'renders banner, featured dossiers, and review caveats');
    assert.ok(container.children[0].className.includes('tactical-square-slot'));
  } finally {
    globalThis.document = prevDoc;
  }
});
