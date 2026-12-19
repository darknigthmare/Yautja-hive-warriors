# Mega Horde evidence — 2026-12-16
Revision 8aca8a1b3aa53072c06cdf131437261214aa6743.
Dedicated QA run https://github.com/darknigthmare/Yautja-hive-warriors/actions/runs/49842073704 succeeded.
Checkpoint results (10 simulated seconds before save, 5 after restore, no player/render):
| Units | JSON bytes | Save ms | Restore ms | Resume |
|---:|---:|---:|---:|---|
|2000|1115577|15.576457|52.33015|true|
|5800|3049592|37.423853|105.533756|true|
|10000|5204315|62.825843|145.948294|true|
|20000|10290099|117.747126|307.238076|true|
Comparison covers unit and death maps after resume; not a full campaign/browser storage validation.
Earlier CPU run https://github.com/darknigthmare/Yautja-hive-warriors/actions/runs/49832916277: 20000 units, 628 groups, 120 ticks, 30 simulated seconds, p50 25.26039 ms, p95 28.42689 ms, 271531 attacks, 3840 deaths. Synthetic profiles and terrain, not FPS.
Normal allocation and checkpoint limits remain 4096 and 8 MiB; experimental opt-in 20000 and 24 MiB.
Main QA remains failed (https://github.com/darknigthmare/Yautja-hive-warriors/actions/runs/49842073649); earlier logs identified two helipad navigation and one skimmer transport regression, origin not established. Do not merge based on dedicated QA alone.
Open: multifaction focus bias, asymmetric hero balance, mixed detail combat, browser persistence, GPU, actual impostor assets, playable map registration, long-duration stress. No fidelity certification.
