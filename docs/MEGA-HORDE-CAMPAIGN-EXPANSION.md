# Epic Warfare expansion
All counts are original sandbox adaptations, not canonical armies. Presets are benchmark inputs, not playable maps. Terrain keys are proposals, not validated map IDs. Verify source references and existing maps before registering operations. Factions are independent of species; explicit alliances required.
| Preset | Initial forces | Total | Objective proposal |
|---|---|---:|---|
| ancient_temple_evacuation | guard: 3, hive: 1500 | 1503 | Protect temple exits |
| antarctic_containment | hunters: 3, hive: 800, expedition: 24 | 827 | Contain pyramid breaches |
| gunnison_quarantine | wolf: 1, hive: 1500, guard: 300 | 1801 | Quarantine and evacuation |
| val_verde_encirclement | hunter: 1, military: 600 | 601 | Hunt and escape |
| lost_clan_city_war | lost_clan: 20, rival_clan: 200, security: 400 | 620 | Control urban sectors |
| game_preserve_rebellion | classic: 30, super: 100, captives: 80 | 210 | Free captives and extract |
| fiorina_containment | defenders: 40, hive: 800 | 840 | Seal prison corridors |
| sevastopol_lockdown | survivors: 100, working_joes: 300, hive: 1000 | 1400 | Restore transit and evacuate |
| auriga_breakout | security: 300, hive: 1500 | 1800 | Contain laboratory breakout |
| extinction_three_fronts | clan: 2000, uscm: 2000, hive: 4000 | 8000 | Capture three strategic fronts |
| dark_descent_extraction | uscm: 40, hive: 2000 | 2040 | Extract surviving squad |
| fireteam_outpost | uscm: 120, hive: 3000, synthetics: 500 | 3620 | Defend outpost and supply |
| genocide_royal_siege | red_hive: 4000, black_hive: 4000 | 8000 | Protect queen and destroy rival hive |
| bad_blood_pursuit | enforcers: 80, bad_bloods: 300 | 380 | Track and capture outlaw leaders |
| prime_capital_siege | royal_clan: 2000, rebel_clan: 3000, hive: 5000 | 10000 | Defend capital and royal command |
| orbital_station_siege | uscm: 800, synthetics: 1000, hive: 3000 | 4800 | Hold docks and evacuate station |

## Operation families
Total War: multiple simultaneous fronts, command posts, finite reserves.
Last Stand: asymmetric finite defenders, relief/extraction or survival, no forced loss in sandbox.
Siege: physical routes, destructible gates only where implemented, siege resources.
Rescue: existing civilian identities, transport capacity, safe exits.
Hive War: distinct hive factions, queen and finite reproduction resources.
Clan War: clan identity independent of species, surrender and retreat.
Cinematic: film-inspired staging with separate original alternate outcomes.
Spectator: no player combat actor, independent camera, explicit pause.
Sandbox: editable faction counts and relations, validated terrain and budgets.

## Implementation order
A headless scenario builder using actual BattleSimulation config schema; B finite allocations and no-player tick tests; C mixed-detail combat boundaries; D visibility and LOD; E playable map registration and objective validation; F spectator UI and replay; G benchmark and source fidelity. No status promotion before actual tests.
