/* How a body strikes, takes a blow and falls. Pure functions of time: the same numbers bend the crowd and the detailed actors. */
const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value)), smooth = t => t * t * (3 - 2 * t);

/** `action` starts at 1 on the blow and drains to 0: the arm whips forward at once, then comes back slowly. */
export const blowCurve = action => { const x = 1 - clamp(action); return x < .2 ? x / .2 : (1 - (x - .2) / .8) ** 1.5; };
/** Seconds a body needs to reach the ground. */
export const FALL_SECONDS = .72;

/**
 * Knees give way first, then the body tips over and settles: on its back when thrown, else on its back or its face,
 * on its flank for four legs. Everything is measured from the soles: pitch, roll, turn (yaw), lift, arms and legs.
 */
export function fallPose(profile, age, seed = .5, thrown = false) {
  const knees = smooth(clamp(age / .22)), falling = clamp((age - .12) / (FALL_SECONDS - .12)), tip = falling * falling, rest = Math.max(0, age - FALL_SECONDS);
  const bounce = rest > 0 ? .07 * Math.exp(-rest * 9) * Math.abs(Math.sin(rest * 16)) : 0, down = tip - bounce, side = seed * 10 % 1 < .5 ? 1 : -1;
  const flank = Boolean(profile.front || profile.crawl), back = thrown || seed < .6, fold = 1 - tip;
  const upper = profile.hip[0] - profile.knee[0], lower = profile.knee[0] - profile.ankle[0], bend = (flank ? .28 : .75) * knees * fold;
  // One knee stays up on the back; heels rise face down; four legs curl.
  const lying = flank ? [.22, -.2, .1, -.12] : back ? [.85, -.45, .14, .06] : [.05, -.7, -.05, -.15], legs = lying.map((angle, i) => angle * tip + (i % 2 ? -1.05 : 1) * bend * (i > 1 ? .8 : 1));
  if (side < 0 && !flank) legs.push(...legs.splice(0, 2));
  return {
    pitch: flank ? 0 : (back ? -1.5 : 1.5) * down, roll: flank ? side * 1.45 * down : 0, turn: (seed * 7 % 1 - .5) * .9 * tip,
    lift: (flank ? profile.armX * .7 : .18) * tip, action: (flank ? -.12 : -.45) * knees, pose: [0, 0, (back ? -.55 : .5) * knees * fold, 0],
    gait: { legs, feet: [0, 0, 0, 0], drop: (upper + lower) * (1 - Math.cos(bend)) }
  };
}
