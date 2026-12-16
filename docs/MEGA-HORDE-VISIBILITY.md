# Hybrid visibility — third person, first person, coop
User requests a near circle behind the hunter. Separate simulation from drawing.
- Detailed actors: existing front/budget selection independent of camera; never disable attack, collision or damage because outside frustum. Audit proximity priority for immediate threats and 360-degree fairness; no budget increase without measurements.
- Distant proxies: existing 34–205 distance window; retain 34–48 ring regardless of camera as conservative prefetch, beyond 48 use union of camera frusta. Values are scene units, experimental. Proxies remain noncombatants; this does not add detailed actors or reveal tactical intel.
- True off-camera drawing should ultimately be culled per camera/cell even when proxies are retained in memory. Current instanced batches have frustumCulled=false; near ring can submit invisible geometry, tradeoff to measure.
- Camera changes: test rapid 180-degree turns, rear attacks, side attacks, split-screen opposite views, camera collision, first-person, cinematic and spectator. Current refresh .4 s may cause pop-in; measure and add conservative margin/interpolation before certification.
- Never tie strategic simulation to camera; compare identical headless inputs and different view directions.
- Next: reserve budget for imminent threats based on actual distances and attack state, independent of camera; avoid dematerializing engaged actors mid-hit. Test no ghost attacks and no duplicated damage. Preserve finite identities and existing 32 detailed cap.
