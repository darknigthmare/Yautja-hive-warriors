# Intégration hors ligne Yautja Hive Warriors → Yautja_Base v0.1.0

Ce document consigne l'installation hors ligne du référentiel documentaire partagé [`darknigthmare/Yautja_Base`](https://github.com/darknigthmare/Yautja_Base) dans `Yautja Hive Warriors`, conformément au protocole reproductible de `Yautja_Base/docs/INTEGRATION.md`.

## Révision épinglée et empreinte

| Champ | Valeur |
|---|---|
| Dépôt source | `darknigthmare/Yautja_Base` |
| Commit épinglé | `d12b87a12d94f50c77d2e2fc3d74c2521d346e18` (fusion PR #7, 7 décembre 2026) |
| Schéma | `yautja-base/snapshot-v1` (`version: 0.1.0`, `as_of: 2026-11-06`) |
| Consommateur | `yautja-hive-warriors` (`include_fan: false`, `verified_only: false`) |
| `dataset_sha256` | `56c92bc4e1195e029b0d66a4a6b252dac441de5bcb053ef91edeac54f9efabc2` |
| Fiches embarquées | 477 entités, 176 œuvres, 190 sources, 26 liaisons locales (`7` chasseurs + `19` équipements) + `17` équipements suivis en instruction (`43/43` couverts) |
| Réserves d'audit | 24 entrées `review-issues` (dont les 10 écarts `review-longue-chasse-*` de la PR #7) |
| Fidélité visuelle 1:1 | `false` (`0` actif certifié 1:1) |

## Architecture et garanties d'isolation

1. **Zéro appel réseau** : l'instantané est embarqué localement dans [`js/data/yautja-base-snapshot-v1.js`](js/data/yautja-base-snapshot-v1.js) et interrogé par l'adaptateur gelé [`js/data/YautjaBaseRegistry.js`](js/data/YautjaBaseRegistry.js).
2. **Conservation intégrale des identifiants, sauvegardes et contrats `Alien_base`** :
   - Les 43 entrées de [`js/data/charactersData.js`](js/data/charactersData.js) (`36` dans `ULTIMATE_YAUTJA_ARMORY`, `7` dans `CHARACTERS_DATA`) conservent leurs IDs, statistiques, kits de référence, `sharedEntityId` (`alien-base-v1`) et `sharedSourceRefsV2` (`alien-base-v2-crossrefs`).
   - Les propriétés `yautjaBaseRefs` et `yautjaBaseStatus` sont attachées via `Object.defineProperty` en **lecture seule et non énumérables** : elles n'apparaissent ni dans `Object.keys`, ni dans `JSON.stringify`, ni dans `{ ...record }`, et n'altèrent aucune sauvegarde locale ou cloud.
3. **Visibilité en jeu dans le Codex** :
   - [`js/ui/LoreCodex.js`](js/ui/LoreCodex.js) intègre les distinctions éditoriales de `canon-et-regles-editoriales.md` et de la PR #7 de `Yautja_Base` (échelle des 7 rangs distincte des fonctions et du statut Bad Blood, traditions d'honneur situées `to_verify`, distinction factuelle entre Lex Woods reconnue comme combattante dans *AVP* 2004 et Leona Cantrell épargnée dans *Predator 2*) ainsi qu'un cinquième onglet **« Référentiel Yautja_Base »** exposant les fiches liées et les réserves documentaires (`review-geography-val-verde`, `review-whip-terminology`, `review-medical-models`, `review-pirate-hook`, `review-armory-mixed-sources`).
