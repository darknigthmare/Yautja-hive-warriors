import test from 'node:test';
import assert from 'node:assert/strict';
import { AtmosphereState, atmosphereProfileFor, sunDirectionAt, WEATHER_STATES, DAY_SECONDS } from '../js/engine/Atmosphere.js';
import { getRenderQualityProfile, RENDER_QUALITY_PRESETS } from '../js/graphics/renderQuality.js';

// Day/night and weather (22 Dec 2026): coherence rules, not a measured climate.
const planet = (weatherType = 'rain', seed = 4) => new AtmosphereState(atmosphereProfileFor({ weatherType, seed }, { stars: 0, clouds: .7 }));

test('the sun rises in the east, culminates at noon and sets in the west', () => {
  const morning = sunDirectionAt(7), noon = sunDirectionAt(12), evening = sunDirectionAt(17);
  assert.ok(morning.x > 0 && evening.x < 0, 'east (+x) in the morning, west in the evening');
  assert.ok(noon.y > morning.y && noon.y > evening.y);
  assert.ok(sunDirectionAt(0).y < 0, 'below the horizon at midnight');
});

test('time advances one game hour per two real minutes and wraps at midnight', () => {
  const sky = planet(); sky.hours = 23.5;
  sky.update(DAY_SECONDS / 24); // one game hour
  assert.ok(Math.abs(sky.hours - .5) < 1e-6);
});

test('weather moves only between the climate states and never rains without a thick deck', () => {
  const sky = planet('rain', 9), seen = new Set();
  for (let t = 0; t < 7200; t++) {
    sky.update(1); seen.add(sky.to);
    assert.ok(sky.weather.precipitation <= Math.max(0, (sky.weather.cover - .7) / .3) + 1e-9, 'rain lags the clouds');
    assert.ok(sky.weather.lightning <= sky.weather.precipitation + 1e-9 || sky.weather.lightning === 0);
  }
  for (const state of seen) assert.ok(['rain', 'overcast', 'storm', 'scattered'].includes(state), state);
  assert.ok(seen.size >= 3, 'the climate actually changes during a long hunt');
});

test('a seed replays the same sky', () => {
  const a = planet('dust', 77), b = planet('dust', 77);
  for (let t = 0; t < 1200; t++) { a.update(1); b.update(1); }
  assert.deepEqual(a.weather, b.weather); assert.equal(a.hours, b.hours);
});

test('illuminance follows the sun and the clouds; night is dark; stations keep fixed starlight', () => {
  const sky = planet(); sky.setWeather('clear', { instant: true });
  sky.hours = 12; sky.update(.001); const noon = sky.illuminance().total;
  sky.hours = 18.3; sky.update(.001); const dusk = sky.illuminance().total;
  sky.hours = 1; sky.update(.001); const night = sky.illuminance().total;
  assert.ok(noon > 50000 && dusk < noon / 4 && night < 1, `${noon} ${dusk} ${night}`);
  assert.equal(sky.nightFactor(), 1);
  sky.hours = 12; sky.setWeather('storm', { instant: true }); assert.ok(sky.illuminance().total < noon * .5);
  const station = new AtmosphereState(atmosphereProfileFor({ weatherType: 'none' }, { stars: 1, clouds: 0 }));
  const before = { ...station.sun }; station.update(600);
  assert.equal(station.profile.kind, 'space'); assert.deepEqual(station.sun, before); assert.equal(station.nightFactor(), 0);
});

test('night locations start at night and every weather state is complete', () => {
  assert.ok(atmosphereProfileFor({}, { stars: .8, clouds: .3 }).startHours >= 20);
  for (const state of Object.values(WEATHER_STATES)) for (const key of ['cover', 'density', 'precipitation', 'wind', 'fog', 'lightning', 'turbidity']) assert.ok(Number.isFinite(state[key]));
});

test('the Ultra preset adds the volumetric sky and live sky lighting; lighter presets stay cheap', () => {
  const ultra = getRenderQualityProfile('ultra'), high = getRenderQualityProfile('high'), low = getRenderQualityProfile('low');
  assert.ok(ultra.cloudSteps > high.cloudSteps && high.cloudSteps > 0 && low.cloudSteps === 0);
  assert.ok(ultra.shadowSize > high.shadowSize && ultra.shadowExtent > high.shadowExtent);
  assert.ok(ultra.envRefreshSeconds > 0 && low.envRefreshSeconds === 0);
  assert.equal(getRenderQualityProfile('ultra', { softwareRenderer: true }).effectiveQuality, 'low', 'software renderers still fall back');
  assert.ok(Object.keys(RENDER_QUALITY_PRESETS).includes('ultra'));
});

test('rain follows the live precipitation and lightning needs the storm deck', async () => {
  const THREE = await import('three');
  const { WeatherSystem } = await import('../js/engine/WeatherSystem.js');
  const scene = new THREE.Scene(), weather = new WeatherSystem(scene), sky = planet('rain', 5);
  weather.setWeather('rain'); weather.setAtmosphere(sky);
  sky.setWeather('scattered', { instant: true }); weather.update(.05);
  assert.equal(weather.weather.visible, false, 'no streaks under scattered clouds');
  sky.setWeather('storm', { instant: true }); weather.update(.05);
  const full = weather.weather.geometry.drawRange.count;
  sky.setWeather('rain', { instant: true }); weather.update(.05);
  assert.ok(weather.weather.visible && weather.weather.geometry.drawRange.count < full, 'rain draws fewer streaks than a storm');
  let flashes = 0; const renderer = { triggerLightningFlash() { flashes++; } };
  for (let i = 0; i < 600; i++) weather.update(.05, undefined, renderer);
  assert.equal(flashes, 0, 'plain rain has no lightning');
  sky.setWeather('storm', { instant: true });
  for (let i = 0; i < 600; i++) weather.update(.05, undefined, renderer);
  assert.ok(flashes > 0, 'the storm deck strikes');
  const dry = new WeatherSystem(new THREE.Scene()); dry.setWeather('none'); dry.setAtmosphere(sky); dry.update(.05);
  assert.ok(dry.atmosphericRain?.visible, 'a location without authored rain still rains in a storm');
  weather.clear(); dry.clear(); assert.equal(dry.atmosphericRain, null);
});
