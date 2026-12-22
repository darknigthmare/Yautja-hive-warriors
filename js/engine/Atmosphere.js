/* Atmosphere state (author request, 22 Dec 2026): a day/night cycle and weather that evolves during a
 * hunt. Pure logic, no rendering: the renderer reads sun/moon directions, blended weather parameters and
 * photometric illuminance from here. Values are gameplay/visual choices; illuminance figures follow real
 * photometric ratios (sun ~100 000 lx, overcast ~10 000 lx, full moon ~0.25 lx) but drive relative light
 * intensities with eye adaptation, not absolute lux in the shader. */

/** Real seconds for 24 game hours: one game hour every two minutes. */
export const DAY_SECONDS = 48 * 60;
const DEG = Math.PI / 180;

/** Weather states: cloud cover and density (0..1), precipitation (0..1), wind (m/s), fog multiplier,
 * lightning (0..1), turbidity (haze) for the sky model. */
export const WEATHER_STATES = Object.freeze({
  clear: Object.freeze({ cover: .12, density: .45, precipitation: 0, wind: 3, fog: .6, lightning: 0, turbidity: 2.2 }),
  scattered: Object.freeze({ cover: .42, density: .6, precipitation: 0, wind: 5, fog: .8, lightning: 0, turbidity: 3 }),
  overcast: Object.freeze({ cover: .82, density: .85, precipitation: 0, wind: 7, fog: 1.1, lightning: 0, turbidity: 5 }),
  rain: Object.freeze({ cover: .92, density: .95, precipitation: .65, wind: 9, fog: 1.35, lightning: 0, turbidity: 7 }),
  storm: Object.freeze({ cover: 1, density: 1, precipitation: 1, wind: 16, fog: 1.55, lightning: 1, turbidity: 9 }),
  haze: Object.freeze({ cover: .28, density: .45, precipitation: 0, wind: 2, fog: 1.7, lightning: 0, turbidity: 11 }),
  dust: Object.freeze({ cover: .35, density: .4, precipitation: 0, wind: 15, fog: 2.3, lightning: 0, turbidity: 16 })
});

/** Which states a location's climate moves between, from its authored weather type. Weights sum freely. */
export const CLIMATES = Object.freeze({
  rain: { start: 'rain', states: { overcast: 3, rain: 4, storm: 2, scattered: 1 } },
  storm: { start: 'storm', states: { rain: 3, storm: 4, overcast: 2 } },
  dust: { start: 'dust', states: { haze: 3, dust: 4, clear: 1 } },
  humid_mist: { start: 'haze', states: { haze: 3, overcast: 3, rain: 2, scattered: 1 } },
  autumn_gale: { start: 'scattered', states: { scattered: 3, overcast: 3, rain: 2 } },
  morning_haze: { start: 'haze', states: { haze: 3, clear: 3, scattered: 2 } },
  toxic_spores: { start: 'haze', states: { haze: 4, overcast: 2 } },
  stasis_aurora: { start: 'clear', states: { clear: 4, scattered: 1 } },
  default: { start: 'scattered', states: { clear: 2, scattered: 3, overcast: 2, rain: 1 } }
});

/** Deterministic PRNG so a seeded hunt replays the same sky. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Unit vector toward the sun (x east, y up, z south) for a local hour, latitude and solar declination. */
export function sunDirectionAt(hours, latitude = 38, declination = 12, out = { x: 0, y: 0, z: 0 }) {
  const H = (hours - 12) * 15 * DEG, phi = latitude * DEG, d = declination * DEG;
  // East-north-up components of the solar vector.
  const east = -Math.cos(d) * Math.sin(H);
  const north = Math.sin(d) * Math.cos(phi) - Math.cos(d) * Math.cos(H) * Math.sin(phi);
  const up = Math.sin(d) * Math.sin(phi) + Math.cos(d) * Math.cos(H) * Math.cos(phi);
  const length = Math.hypot(east, north, up) || 1;
  out.x = east / length; out.y = up / length; out.z = -north / length;
  return out;
}

/** Location profile: 'planet' (sky, weather, day/night) or 'space' (stations and ships: fixed starlight). */
export function atmosphereProfileFor(level = {}, palette = {}) {
  const space = (palette.stars ?? 0) >= .9 && (palette.clouds ?? 0) === 0;
  const climate = CLIMATES[level.weatherType ?? level.weather] ?? CLIMATES.default;
  const night = (palette.stars ?? 0) >= .5 && !space;
  const startHours = Number.isFinite(level.startHour) ? level.startHour
    : night ? 22.5 : (level.weatherType === 'morning_haze' ? 7.2 : 15.5);
  return Object.freeze({ kind: space ? 'space' : 'planet', climate, startHours, latitude: Number.isFinite(level.latitude) ? level.latitude : 38,
    seed: Number.isFinite(level.seed) ? level.seed : 1 });
}

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

export class AtmosphereState {
  constructor(profile = atmosphereProfileFor(), { daySeconds = DAY_SECONDS, holdRange = [100, 220], blendSeconds = 35 } = {}) {
    this.profile = profile; this.daySeconds = daySeconds; this.holdRange = holdRange; this.blendSeconds = blendSeconds;
    this.random = mulberry32(profile.seed * 7919 + 17);
    this.hours = profile.startHours;
    this.from = profile.climate.start; this.to = profile.climate.start;
    this.blend = 1; this.hold = this._nextHold();
    this.windOffset = { x: 0, z: 0 };
    // Ground wetness 0..1: soaks in about a minute of heavy rain, dries over about five minutes.
    this.wetness = WEATHER_STATES[this.to].precipitation > 0 ? .8 : 0;
    this.sun = sunDirectionAt(this.hours, profile.latitude); this.moon = { x: 0, y: 0, z: 0 };
    this.weather = { ...WEATHER_STATES[this.to] };
    this._refresh(0);
  }

  _nextHold() { const [min, max] = this.holdRange; return min + this.random() * (max - min); }

  _pickNext() {
    const entries = Object.entries(this.profile.climate.states).filter(([state]) => state !== this.to);
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
    let roll = this.random() * total;
    for (const [state, weight] of entries) { roll -= weight; if (roll <= 0) return state; }
    return entries.at(-1)?.[0] ?? this.to;
  }

  /** Advance game time and weather; space profiles keep a fixed starlit state. */
  update(delta) {
    if (!(delta > 0)) return this;
    if (this.profile.kind === 'space') { this._refresh(delta); return this; }
    this.hours = (this.hours + delta * 24 / this.daySeconds) % 24;
    if (this.blend < 1) this.blend = Math.min(1, this.blend + delta / this.blendSeconds);
    else if ((this.hold -= delta) <= 0) { this.from = this.to; this.to = this._pickNext(); this.blend = 0; this.hold = this._nextHold(); }
    this._refresh(delta);
    return this;
  }

  /** Force a state (tests, scripted moments). */
  setWeather(state, { instant = false } = {}) {
    if (!WEATHER_STATES[state]) throw new RangeError(`Unknown weather state: ${state}`);
    this.from = instant ? state : this.currentStateName(); this.to = state; this.blend = instant ? 1 : 0; this._refresh(0);
  }

  currentStateName() { return this.blend >= .5 ? this.to : this.from; }

  _refresh(delta) {
    const a = WEATHER_STATES[this.from], b = WEATHER_STATES[this.to], t = smooth(this.blend);
    for (const key of Object.keys(b)) this.weather[key] = lerp(a[key], b[key], t);
    // Precipitation and lightning need a thick deck: they lag the clouds, never lead them.
    const deck = Math.max(0, (this.weather.cover - .7) / .3);
    this.weather.precipitation = Math.min(this.weather.precipitation, deck);
    this.weather.lightning = Math.min(this.weather.lightning, deck * deck);
    this.windOffset.x += this.weather.wind * delta * .8; this.windOffset.z += this.weather.wind * delta * .35;
    if (this.profile.kind === 'planet') this.wetness = Math.min(1, Math.max(0, this.wetness + delta * (this.weather.precipitation > .05 ? this.weather.precipitation / 60 : -1 / 300)));
    if (this.profile.kind === 'space') { this.sun.x = -.45; this.sun.y = .3; this.sun.z = -.84; this.moon.x = this.moon.y = this.moon.z = 0; return; }
    sunDirectionAt(this.hours, this.profile.latitude, 12, this.sun);
    // Moon roughly opposite the sun, tilted so it rises a little after dusk.
    const moonLength = Math.hypot(-this.sun.x, -this.sun.y + .25, -this.sun.z) || 1;
    this.moon.x = -this.sun.x / moonLength; this.moon.y = (-this.sun.y + .25) / moonLength; this.moon.z = -this.sun.z / moonLength;
  }

  /** Photometric estimate in lux at ground level: direct sun, sky diffuse and night light. */
  illuminance() {
    const elevation = Math.asin(Math.max(-1, Math.min(1, this.sun.y)));
    const cloud = this.weather.cover * this.weather.density;
    if (this.profile.kind === 'space') return { sun: 60000, sky: 6000, night: 0, total: 66000 };
    // Air mass (Kasten-Young) for direct beam transmittance, haze from turbidity.
    const zenith = 90 - elevation / DEG;
    const airMass = elevation > 0 ? 1 / (Math.cos(zenith * DEG) + .50572 * Math.pow(96.07995 - zenith, -1.6364)) : Infinity;
    const clearBeam = elevation > 0 ? 120000 * Math.pow(.7 - this.weather.turbidity * .012, Math.pow(airMass, .678)) * Math.sin(elevation) : 0;
    const sun = clearBeam * (1 - .92 * cloud);
    // Diffuse sky: brightens with sun height; clouds scatter part of the blocked beam back as diffuse light.
    const twilight = Math.max(0, Math.min(1, (elevation / DEG + 6) / 12));
    const sky = (elevation > 0 ? 18000 * Math.pow(Math.sin(elevation), .6) : 0) * (1 - .45 * cloud) + clearBeam * .25 * cloud + 400 * twilight;
    const moonUp = Math.max(0, this.moon.y);
    const night = (.25 * moonUp + .002) * (1 - .8 * cloud);
    return { sun, sky, night, total: sun + sky + night };
  }

  /** Night factor 0 (day) .. 1 (full night) from the sun elevation, with civil twilight. */
  nightFactor() {
    if (this.profile.kind === 'space') return 0;
    const elevation = Math.asin(Math.max(-1, Math.min(1, this.sun.y))) / DEG;
    return Math.max(0, Math.min(1, (2 - elevation) / 10));
  }
}
