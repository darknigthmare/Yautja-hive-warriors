/* Linear HDR lighting, bounded post processing and independent co-op viewports. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { getRenderQualityProfile, normalizeRenderQuality, isSoftwareGraphicsRenderer } from '../graphics/renderQuality.js';
import { setTextureAnisotropy } from '../graphics/SurfaceLibrary.js';
import { setConstructionAnisotropy } from '../graphics/ConstructionSurface.js';
import { updateCreatureDetail } from '../graphics/CreatureModels.js';
import { FrameTelemetry } from './FrameTelemetry.js';
import { createPhysicalSkyMaterial } from '../graphics/PhysicalSky.js';
import { installAtmosphericShading, sunShadowRadius, updateAir } from '../graphics/AtmosphericShading.js';
import { SunShaftPass } from '../graphics/SunShafts.js';
import { PlanarMirror, noMirror } from '../graphics/PlanarMirror.js';
import { updateWaterSurfaces } from '../graphics/WaterSurface.js';

export const PALETTES = {
  rain_forest: { horizon: 0x68776f, zenith: 0x253c43, key: 0xf1e8d6, ground: 0x313e2e, accent: 0xa8bec5, clouds: 0.74, stars: 0, exposure: 1.16 },
  jungle: { horizon: 0x9fae81, zenith: 0x294953, key: 0xffe0ad, ground: 0x39442b, accent: 0x91e2bc, clouds: 0.48, stars: 0, exposure: 1.02 },
  hive_world: { horizon: 0x56415d, zenith: 0x140f25, key: 0xd1bfe5, ground: 0x30253b, accent: 0x9be9c5, clouds: 0.86, stars: 0.18, exposure: 1.16 },
  pyramid: { horizon: 0x688397, zenith: 0x18314b, key: 0xdce9ff, ground: 0x303c4b, accent: 0xffb769, clouds: 0.62, stars: 0, exposure: 1.08 },
  la_rooftops: { horizon: 0x7c5975, zenith: 0x101d3a, key: 0xd2dcff, ground: 0x303341, accent: 0xffb15d, clouds: 0.70, stars: 0.30, exposure: 1.13 },
  romulus_station: { horizon: 0x32455d, zenith: 0x030919, key: 0xbddeef, ground: 0x24323e, accent: 0x83e5ef, clouds: 0, stars: 1, exposure: 1.20 },
  space_station: { horizon: 0x172a3b, zenith: 0x020914, key: 0xb3d4ea, ground: 0x1b2634, accent: 0xe2a96b, clouds: 0, stars: 1, exposure: 1.12 },
  temple: { horizon: 0x676960, zenith: 0x182b3e, key: 0xc7d9e1, ground: 0x333a2b, accent: 0x7fb8bc, clouds: .56, stars: .45, exposure: 1.12 },
  stargazer: { horizon: 0x9c906d, zenith: 0x3b6272, key: 0xffe0b3, ground: 0x49432c, accent: 0xd2ad68, clouds: .44, stars: 0, exposure: 1.10 },
  comanche_territory: { horizon: 0xa9af8b, zenith: 0x557b82, key: 0xffe5bc, ground: 0x42442a, accent: 0x9db6a7, clouds: .46, stars: 0, exposure: 1.10 },
  killer_of_killers: { horizon: 0x2f4c5c, zenith: 0x061329, key: 0xb4d5e6, ground: 0x25323b, accent: 0x7bbac1, clouds: .3, stars: .8, exposure: 1.15 },
  // LV-223: silica storm sky, dark basalt, cold blue of the Engineer holograms (adaptation).
  engineer_structures: { horizon: 0x5a4f45, zenith: 0x0d0b13, key: 0xa7b4c2, ground: 0x2a2622, accent: 0x6fa3b8, clouds: .78, stars: .15, exposure: 1.06 },
  // Hadley's Hope: storm-grey Acheron sky, wet steel, cold colony floodlights (adaptation).
  hadleys_hope: { horizon: 0x4a5359, zenith: 0x0b1014, key: 0xb7c9d4, ground: 0x23282b, accent: 0x8fb3c4, clouds: .9, stars: 0, exposure: 1.04 },
  // Fiorina 161: rust and soot, orange furnace glow under a starless sky (adaptation).
  fiorina_foundry: { horizon: 0x4b3326, zenith: 0x0e0a08, key: 0xd9a66d, ground: 0x2a211b, accent: 0xe0782f, clouds: .2, stars: .05, exposure: 1.08 },
  // Nostromo: dim sodium amber over grimy olive steel, deep space outside (adaptation).
  nostromo: { horizon: 0x2d2b20, zenith: 0x040507, key: 0xd8cfa4, ground: 0x24261f, accent: 0xc8b26a, clouds: 0, stars: 1, exposure: 1.02 },
  // USM Auriga: clinical teal laboratory light, black space (adaptation).
  auriga_labs: { horizon: 0x1f3236, zenith: 0x020507, key: 0xb6dce0, ground: 0x1d2427, accent: 0x5fd0c8, clouds: 0, stars: 1, exposure: 1.1 },
  // Sevastopol: retro-futurist green terminals, dim corridors, a gas giant glow (adaptation).
  sevastopol: { horizon: 0x2b3a33, zenith: 0x030506, key: 0xcfe0d2, ground: 0x22262a, accent: 0x7fd08a, clouds: 0, stars: .9, exposure: 1.03 },
  // Gateway: bright clinical corporate white over Earth orbit (adaptation).
  gateway: { horizon: 0x3a4a5e, zenith: 0x03060c, key: 0xe6eef4, ground: 0x26292c, accent: 0xe8eef2, clouds: 0, stars: 1, exposure: 1.14 },
  // Paradise: ion-storm overcast, black wheat, pale spore haze (adaptation).
  paradise: { horizon: 0x4d4f48, zenith: 0x15171b, key: 0xc8cdbe, ground: 0x2a2a20, accent: 0xc9d39a, clouds: .92, stars: 0, exposure: 1.05 },
  // Gunnison at night: wet streets, sodium lamps under rain clouds (adaptation).
  gunnison_town: { horizon: 0x3b3a3c, zenith: 0x090b10, key: 0xc5ccd6, ground: 0x24272a, accent: 0xd9a44a, clouds: .85, stars: 0, exposure: 1.06 },
  // Prodigy City: neon-blue skyline in rain (adaptation).
  prodigy_city: { horizon: 0x283050, zenith: 0x06070d, key: 0xc9d6ff, ground: 0x1f2126, accent: 0x66d4ff, clouds: .8, stars: 0, exposure: 1.1 },
  // Yautja clan ship: amber bone light, cyan plasma conduits (creation).
  yautja_ship: { horizon: 0x2e2620, zenith: 0x020202, key: 0xd6b88a, ground: 0x1e1c1a, accent: 0x4fd1ff, clouds: 0, stars: .9, exposure: 1.04 },
  // LV-426 Derelict: Giger biomechanical obsidian ribs and blue photosensitive egg-hold laser mist (adaptation).
  lv426_derelict: { horizon: 0x1d2b3a, zenith: 0x050c17, key: 0x8fbce6, ground: 0x161f29, accent: 0x00e5ff, clouds: .65, stars: .35, exposure: 1.04 },
  // Yautja Prime ritual coliseum: twin blazing suns over carved red-ochre sandstone (adaptation).
  yautja_prime: { horizon: 0x7a3b1e, zenith: 0x1c0b07, key: 0xffc68a, ground: 0x331c12, accent: 0xff8c38, clouds: .52, stars: .55, exposure: 1.11 },
  // Ryushi desert outpost: dust-swept amber horizon over colonial ranch corrals (adaptation).
  ryushi_desert: { horizon: 0xb88655, zenith: 0x3d2415, key: 0xffe0b2, ground: 0x5c4028, accent: 0xf5a623, clouds: .38, stars: .2, exposure: 1.12 },
  // BG-386 Freya's Prospect: humid night storm over Weyland-Yutani jungle pyramid dig (adaptation).
  bg386_colony: { horizon: 0x3d5449, zenith: 0x0c1a17, key: 0xc2dfd4, ground: 0x223029, accent: 0x4be3a8, clouds: .76, stars: .1, exposure: 1.07 },
  // Bouvetøya Razorback Point: Antarctic blizzard slate over thermal drill bore glow (adaptation).
  bouvetoya_whaling: { horizon: 0x7c97ad, zenith: 0x1b2d3c, key: 0xe2f1ff, ground: 0x4c5c68, accent: 0x38bdf8, clouds: .88, stars: .05, exposure: 1.09 },
  // Los Angeles slaughterhouse & Metro: cryogenic mist and sodium subway glare (adaptation).
  la_slaughterhouse: { horizon: 0x243b42, zenith: 0x0a171c, key: 0xbbe2ee, ground: 0x1c2529, accent: 0x22d3ee, clouds: .6, stars: 0, exposure: 1.06 },
  // Genna Badlands: alien dusk violet-crimson sky over bioluminescent razor-flora (adaptation).
  genna_badlands: { horizon: 0x6e3148, zenith: 0x2b1421, key: 0xffc8d6, ground: 0x341c28, accent: 0xf43f5e, clouds: .66, stars: .42, exposure: 1.1 },
  // Scandinavian Viking Fjord 841: sub-arctic aurora sky over snow-swept coastline (adaptation).
  kok_viking_fjord: { horizon: 0x5c7d91, zenith: 0x0f2536, key: 0xd4ecff, ground: 0x3f4e59, accent: 0x34d399, clouds: .58, stars: .5, exposure: 1.1 },
  // Feudal Japan 1609: indigo moonlit rain over castle eaves and vermilion torii (adaptation).
  kok_feudal_japan: { horizon: 0x383457, zenith: 0x131126, key: 0xded9ff, ground: 0x222030, accent: 0xef4444, clouds: .64, stars: .35, exposure: 1.08 },
  // New Way City / Neonopolis 2030: cybernetic magenta-cyan corporate smog (adaptation).
  new_way_city: { horizon: 0x4a2159, zenith: 0x1a0926, key: 0xe9d5ff, ground: 0x1d1629, accent: 0xe879f9, clouds: .74, stars: .12, exposure: 1.12 },
  // Pacific Island Airfield 1942: tropical afternoon smoke and flak haze over coral runway (adaptation).
  kok_pacific_1942: { horizon: 0x8fa7b3, zenith: 0x1b3a4a, key: 0xffe4b8, ground: 0x524c3a, accent: 0xff9933, clouds: .55, stars: 0, exposure: 1.11 },
  // Sarcophagus of Lord (BG-386): subterranean obsidian vault with violet-amber brazier haze (adaptation).
  lord_sarcophagus: { horizon: 0x342847, zenith: 0x160f1d, key: 0xd8c8ff, ground: 0x1f1a29, accent: 0x9988ff, clouds: .4, stars: .1, exposure: 1.07 },
  // Gunnison Sewers & Treatment Plant: damp subterranean sodium-teal mist and blue solvent glow (adaptation).
  gunnison_sewers: { horizon: 0x1b332c, zenith: 0x071510, key: 0xb0dad0, ground: 0x14211d, accent: 0x33ffec, clouds: .3, stars: 0, exposure: 1.05 },
  // Caparis VII Mining Outpost: industrial olive rain clouds over colonial ore gantries (adaptation).
  caparis_vii: { horizon: 0x4b594b, zenith: 0x1f281f, key: 0xcfe2cf, ground: 0x262e26, accent: 0x84cc34, clouds: .88, stars: .05, exposure: 1.08 },
  // Camp Golgotha (AvP Jaguar 1994): dim emerald emergency deck lighting over steel bulkheads (adaptation).
  camp_golgotha: { horizon: 0x243b38, zenith: 0x101d1b, key: 0xb5ded9, ground: 0x1a2624, accent: 0x22fa92, clouds: 0, stars: .85, exposure: 1.07 },
  // New Shanghai 2422 (AvP SNES 1993): crimson-violet megacity smog over rain-slicked avenues (adaptation).
  new_shanghai: { horizon: 0x4d265c, zenith: 0x1f0a29, key: 0xf0d6ff, ground: 0x24172b, accent: 0xf43f8e, clouds: .78, stars: .12, exposure: 1.11 },
  // Prosperity Wells on Ryushi (AVP Omnibus): warm ochre canyon dust over frontier ranch corrals (adaptation).
  prosperity_wells: { horizon: 0xb37f4c, zenith: 0x362211, key: 0xffe2b5, ground: 0x543a24, accent: 0xf59e0b, clouds: .4, stars: .15, exposure: 1.12 },
  // LV-363 Rift Jungle (AVP: Rift War): bioluminescent emerald canopy storm over ancient hunting ruins (adaptation).
  lv363_rift: { horizon: 0x274c3b, zenith: 0x0d2118, key: 0xc2f0dc, ground: 0x182b22, accent: 0x4be3a8, clouds: .82, stars: .2, exposure: 1.09 },
  // Overgrowth (PHG): humid Central American mist over vine-covered temple ruins (adaptation).
  phg_overgrowth: { horizon: 0x4b6e52, zenith: 0x162b1c, key: 0xf1f0cc, ground: 0x253824, accent: 0x67d798, clouds: .62, stars: 0, exposure: 1.09 },
  // Backwater (PHG): moonlit swamp vapor over dark cypress waters and stilt piers (adaptation).
  phg_backwater: { horizon: 0x224044, zenith: 0x0d1f21, key: 0xb6e0d8, ground: 0x1a2b2c, accent: 0x2dd4bf, clouds: .75, stars: .35, exposure: 1.05 },
  // Excavation (PHG): dusty ochre quarry terraces and iron mine shafts (adaptation).
  phg_excavation: { horizon: 0x8f6642, zenith: 0x2d1e14, key: 0xfbe2ba, ground: 0x463120, accent: 0xea9a2c, clouds: .44, stars: 0, exposure: 1.1 },
  // Bloodshed Underground Arena (Marvel): crimson floodlights cutting through subterranean iron haze (adaptation).
  bloodshed_arena: { horizon: 0x5c1f2e, zenith: 0x240b12, key: 0xfec2b8, ground: 0x261116, accent: 0xe8203c, clouds: .35, stars: 0, exposure: 1.08 },
  // Airstrip (PHG): tropical dusk clouds over corrugated hangars and jungle tarmac (adaptation).
  phg_airstrip: { horizon: 0x526b5c, zenith: 0x1b2f26, key: 0xf5e8c8, ground: 0x28362a, accent: 0xf5a623, clouds: .64, stars: 0, exposure: 1.09 },
  // Headquarters (PHG): alpine storm slate over fortified concrete bunkers (adaptation).
  phg_headquarters: { horizon: 0x3b4d5e, zenith: 0x19232e, key: 0xd0e2f5, ground: 0x222b33, accent: 0x38bdf8, clouds: .76, stars: .1, exposure: 1.08 },
  // Derailed (PHG): rusty steel smog and amber signal lamps in a forest gorge (adaptation).
  phg_derailed: { horizon: 0x595745, zenith: 0x22261c, key: 0xeddcc2, ground: 0x2c2920, accent: 0xef4444, clouds: .58, stars: 0, exposure: 1.07 },
  // Alpha Centauri 3 (AvP Game Boy 1993): deep violet starfield over colonial bio-domes (adaptation).
  alpha_centauri3: { horizon: 0x392b59, zenith: 0x17112b, key: 0xd9ceff, ground: 0x201833, accent: 0xa78bfa, clouds: 0, stars: .92, exposure: 1.1 },
  // Wakanda Crossover Hunting Grounds (Marvel): royal violet dusk over luminous vibranium pylons (adaptation).
  wakanda_hunt: { horizon: 0x523478, zenith: 0x1c1230, key: 0xe9d8ff, ground: 0x271e38, accent: 0xb084fa, clouds: .48, stars: .4, exposure: 1.11 },
  // Human Sphere Orbital Front (Rage War): cold cobalt starlight over armored space docks (adaptation).
  human_sphere: { horizon: 0x223b5e, zenith: 0x0b1629, key: 0xcce4ff, ground: 0x1a2638, accent: 0x55d4ff, clouds: 0, stars: .95, exposure: 1.09 },
  // New Way City 1930 (Concrete Jungle): noir rain clouds and warm streetlamp haze over Prohibition docks (adaptation).
  new_way_1930: { horizon: 0x3b3340, zenith: 0x161419, key: 0xffe4b8, ground: 0x201e24, accent: 0xe4b048, clouds: .86, stars: .05, exposure: 1.06 },
  // Mexican Mayan Ruins (Ghosts Crossover): emerald jungle mist over sun-dappled stepped pyramids (adaptation).
  mayan_ruins: { horizon: 0x4c7351, zenith: 0x1a3019, key: 0xf4e8c4, ground: 0x2d3a24, accent: 0x4de898, clouds: .52, stars: 0, exposure: 1.1 },
  // Forever Midnight Colony World: eternal sapphire twilight over obsidian ridges and spectral beacons (adaptation).
  midnight_world: { horizon: 0x1c2954, zenith: 0x080c1f, key: 0xbddaff, ground: 0x161c2e, accent: 0x60a5fa, clouds: .44, stars: .92, exposure: 1.07 },
  // Felicity Mining Outpost (Flesh and Blood): rust-ochre dust storm over frontier ore derricks (adaptation).
  felicity_outpost: { horizon: 0x855538, zenith: 0x291a12, key: 0xfbe0ba, ground: 0x422d20, accent: 0xf2b534, clouds: .5, stars: .12, exposure: 1.1 },
  // Stealthy Stronghold (Crossover): lush island canopy haze over fortified perimeter walls (adaptation).
  stealthy_stronghold: { horizon: 0x42705d, zenith: 0x123326, key: 0xf0f2c4, ground: 0x233827, accent: 0x34e498, clouds: .56, stars: 0, exposure: 1.1 },
  // Invasion Citadel (Marvel Crossover): imperial violet-crimson sky over vibranium throne bastions (adaptation).
  invasion_citadel: { horizon: 0x69266e, zenith: 0x260c2e, key: 0xf2d4ff, ground: 0x281633, accent: 0xc084fc, clouds: .46, stars: .62, exposure: 1.12 },
  // Camp Golgotha Lower Decks (Atari Jaguar 1994): dim emerald security lights over armored bulkheads (adaptation).
  jaguar_decks: { horizon: 0x163d30, zenith: 0x061914, key: 0xbaf0dc, ground: 0x142620, accent: 0x34d399, clouds: 0, stars: .82, exposure: 1.06 },
  // The Last Hunt Frozen Citadel (Marvel Theta): glacial sapphire blizzard over crimson stasis beacons (adaptation).
  last_hunt_citadel: { horizon: 0x395880, zenith: 0x162238, key: 0xd8f0ff, ground: 0x26344a, accent: 0xf43f5e, clouds: .78, stars: .45, exposure: 1.09 },
  // San Drad Streets (Capcom Arcade 1994): violet neon rain over barricaded cyberpunk boulevards (adaptation).
  san_drad_1994: { horizon: 0x4b266e, zenith: 0x1c122e, key: 0xe8d4ff, ground: 0x241e33, accent: 0xc084fc, clouds: .64, stars: .38, exposure: 1.09 },
  // Lava Planet Caldera (Kenner/NECA): volcanic ember ash sky over fractured obsidian ridges (adaptation).
  lava_caldera: { horizon: 0x993416, zenith: 0x3b1208, key: 0xffd2a6, ground: 0x361c16, accent: 0xf97316, clouds: .58, stars: .22, exposure: 1.12 },
  // Capcom Air Base Hangar (1994): steel floodlights over amber tarmac quarantine bays (adaptation).
  capcom_hangar: { horizon: 0x314a68, zenith: 0x162436, key: 0xdeeeff, ground: 0x222e3d, accent: 0xf59e0b, clouds: .35, stars: .5, exposure: 1.08 },
  // Hish-Qu-Ten Hunting Rift (Forever Midnight): crimson-violet twilight over ritual stone spires (adaptation).
  hish_rift: { horizon: 0x6e283b, zenith: 0x2b1620, key: 0xffd9e2, ground: 0x2e1b24, accent: 0xf43f5e, clouds: .52, stars: .68, exposure: 1.1 },
  // Borgia Tower Penthouse (Concrete Jungle 2005): neon indigo rain over cybernetic glass spires (adaptation).
  borgia_penthouse: { horizon: 0x322254, zenith: 0x180f29, key: 0xcfe8ff, ground: 0x1a1e30, accent: 0x38bdf8, clouds: .62, stars: .44, exposure: 1.1 },
  // Capcom Power Plant (1994): emerald turbine steam over armored reactor catwalks (adaptation).
  capcom_power_plant: { horizon: 0x1f4f3c, zenith: 0x0f261e, key: 0xcaf7dc, ground: 0x162920, accent: 0x4ade80, clouds: .48, stars: .3, exposure: 1.07 },
  // LV-742 Vy'drach Wastes (AvP Extinction 2003): amber ochre dust over canyon basalt shelves (adaptation).
  lv742_wastes: { horizon: 0x804724, zenith: 0x331c0d, key: 0xffe4c2, ground: 0x3d2718, accent: 0xf97316, clouds: .54, stars: .2, exposure: 1.11 },
  // Widow Clan Dreadnought (Rage War): deep crimson-plum hull glow over clan armory decks (adaptation).
  widow_dreadnought: { horizon: 0x521d38, zenith: 0x1e0b1a, key: 0xffd4e4, ground: 0x261321, accent: 0xf43f5e, clouds: 0, stars: .86, exposure: 1.08 },
  // LV-1201 Primal Ruins (AvP 2: Primal Hunt): emerald jungle mist over ancient Pilot monoliths (adaptation).
  lv1201_primal: { horizon: 0x1e4d34, zenith: 0x0d261a, key: 0xcdf7d6, ground: 0x182e24, accent: 0x84cc16, clouds: .66, stars: .22, exposure: 1.08 },
  // New Way City South Point Docks (Concrete Jungle): wet indigo waterfront fog under sodium gantry lamps (adaptation).
  south_point_docks: { horizon: 0x2c355c, zenith: 0x13162b, key: 0xd4e2ff, ground: 0x1a1f36, accent: 0x38bdf8, clouds: .72, stars: .25, exposure: 1.09 },
  // AvP SNES Waterfall Hive (1993): subterranean teal mist over bioluminescent resin waterfalls (adaptation).
  snes_waterfall_hive: { horizon: 0x17523f, zenith: 0x0b241c, key: 0xbaf5dc, ground: 0x0f2920, accent: 0x22c55e, clouds: .44, stars: .12, exposure: 1.06 },
  // AvP Evolution Berserker Arena (2013): crimson ash haze over Super Predator basalt proving pit (adaptation).
  evolution_berserker: { horizon: 0x6b1d1b, zenith: 0x2b0f0e, key: 0xffd4c8, ground: 0x2e1414, accent: 0xef4444, clouds: .58, stars: .48, exposure: 1.1 },
  // Gunnison Hospital & Cemetery (AVP:R PSP 2007): stormy blue-slate rain over pine graveyard and hospital yard (adaptation).
  gunnison_cemetery: { horizon: 0x1c3547, zenith: 0x0b1721, key: 0xcfe2f5, ground: 0x152430, accent: 0x60a5fa, clouds: .82, stars: .1, exposure: 1.07 },
  // Genna Kalisk Gorge (Predator: Badlands 2025): burnt ochre ember sky over deathworld basalt ravines (adaptation).
  badlands_kalisk: { horizon: 0x8a3319, zenith: 0x36130b, key: 0xffe0be, ground: 0x3a1910, accent: 0xfb923c, clouds: .48, stars: .28, exposure: 1.11 }
};

export class EngineRenderer {
  constructor(container) {
    installAtmosphericShading();
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x162832);
    this.scene.fog = new THREE.FogExp2(0x243d43, 0.011);
    this.camera = new THREE.PerspectiveCamera(56, 1, 0.15, 600);
    this.camera.position.set(0, 12, 18);
    this.camera.lookAt(0, 1.5, 0);
    this.cameraP2 = this.camera.clone();
    this._soloDetailCameras = [this.camera];
    this._coopDetailCameras = [this.camera, this.cameraP2];
    this.isSplitScreen = false;
    this.needsRender = true;
    this._onVisualReady = () => this.requestRender();
    this.scene.addEventListener('visual-ready', this._onVisualReady);
    this.contextLost = false;
    this.composer = null;
    this.passes = [];
    this._focus = new THREE.Vector3();
    this._direction = new THREE.Vector3();
    this._lightOffset = new THREE.Vector3(-22, 38, 19);
    this._rimOffset = new THREE.Vector3(15, 16, -28);
    this._lastRenderTime = 0;
    this._skyTime = 0;
    this.lightningFlashTimer = 0;
    this.flashDuration = .35;
    this.baseAmbientIntensity = .85;
    this.baseDirIntensity = 3.4;
    this.currentSkyColor = 0xe2eadb;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.domElement.setAttribute('aria-label', 'Vue 3D du champ de bataille');
    this.container.appendChild(this.renderer.domElement);
    const gl = this.renderer.getContext();
    const rendererInfo = gl.getExtension('WEBGL_debug_renderer_info');
    this.graphicsRendererName = rendererInfo ? gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL) : '';
    this.softwareRenderer = isSoftwareGraphicsRenderer(this.graphicsRendererName);
    this.frameTelemetry = new FrameTelemetry({ softwareRenderer: this.softwareRenderer });

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.environmentTarget = pmrem.fromScene(room, 0.045);
    this.scene.environment = this.environmentTarget.texture;
    room.dispose();
    pmrem.dispose();

    // Directional contrast reveals carved normals and layered armor surfaces.
    this.ambientLight = new THREE.HemisphereLight(0xc0dfe4, 0x313e2e, 0.85);
    this.scene.add(this.ambientLight);
    this.dirLight = new THREE.DirectionalLight(0xe2eadb, 3.4);
    this.dirLight.position.copy(this._lightOffset);
    this.dirLight.castShadow = true;
    Object.assign(this.dirLight.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 110 });
    this.dirLight.shadow.bias = -0.00018;
    this.dirLight.shadow.normalBias = 0.022;
    this.dirLight.shadow.camera.updateProjectionMatrix();
    this.scene.add(this.dirLight, this.dirLight.target);
    this.rimLight = new THREE.DirectionalLight(0xa8bec5, 0.65);
    this.scene.add(this.rimLight, this.rimLight.target);
    this.createSky();

    this._onResize = () => this.onWindowResize();
    window.addEventListener('resize', this._onResize);
    this._onContextLost = event => {
      event.preventDefault(); this.contextLost = true;
      this.container.setAttribute('data-render-status', 'context-lost');
    };
    this._onContextRestored = () => {
      this.contextLost = false; this.container.removeAttribute('data-render-status');
      this.setQuality(this.quality, { persist: false });
    };
    this.renderer.domElement.addEventListener('webglcontextlost', this._onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this._onContextRestored);
    let storedQuality = 'balanced';
    try { storedQuality = localStorage.getItem('yautja_graphics_quality') || 'balanced'; } catch { /* Optional persistence. */ }
    this.setQuality(storedQuality, { persist: false });
  }

  createSky() {
    this.skyMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: {
        horizon: { value: new THREE.Color(0x47656a) }, zenith: { value: new THREE.Color(0x0c202d) },
        glow: { value: new THREE.Color(0xa2d6d5) }, cloudCover: { value: 0.74 }, stars: { value: 0 }, time: { value: 0 }, space: { value: 0 }
      },
      vertexShader: `varying vec3 vDirection;
        void main() { vDirection = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 horizon; uniform vec3 zenith; uniform vec3 glow;
        uniform float cloudCover; uniform float stars; uniform float time; uniform float space; varying vec3 vDirection;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y);
        }
        float cloudNoise(vec2 p) { return noise(p)*0.57 + noise(p*2.07)*0.28 + noise(p*4.13)*0.15; }
        void main() {
          vec3 direction = normalize(vDirection);
          float height = smoothstep(-0.08, 0.82, direction.y);
          vec3 color = mix(horizon, zenith, height);
          vec3 sunDir = normalize(vec3(-0.45, 0.30, -0.75));
          float alignment = max(dot(direction, sunDir), 0.0);
          color += glow * pow(alignment, 18.0) * 0.13;
          vec2 cloudUV = direction.xz / max(0.25, direction.y + 0.45) * 3.0 + vec2(time * 0.006, time * 0.002);
          float clouds = smoothstep(0.40, 0.79, cloudNoise(cloudUV)) * cloudCover;
          clouds *= smoothstep(-0.07, 0.20, direction.y);
          vec3 cloudColor = mix(horizon*1.12, glow*0.75, pow(alignment, 5.0));
          color = mix(color, cloudColor, clouds * 0.55);
          vec2 starUV = vec2(atan(direction.x, direction.z), asin(clamp(direction.y, -1.0, 1.0))) * vec2(220.0, 150.0);
          vec2 cell = floor(starUV); vec2 point = fract(starUV) - 0.5;
          float sparkle = step(0.992, hash(cell)) * (1.0-smoothstep(0.025, 0.11, length(point)));
          color += vec3(0.70,0.80,1.0) * sparkle * stars * smoothstep(0.08,0.6,direction.y) * (1.0-clouds);
          if (space > 0.5) { // Stations and ships: stars of several sizes, a band of dust, and the world they orbit.
            vec3 deep = zenith * 0.10; float lat = dot(direction, normalize(vec3(0.35, 0.80, -0.48)));
            float dust = cloudNoise(direction.xz * 3.1 + direction.y * 2.3) * exp(-lat * lat * 9.0); deep += (glow * 0.16 + horizon * 0.35) * dust * dust * 1.7;
            for (int i = 0; i < 3; i++) { float grid = 130.0 + float(i) * 130.0; vec2 s = vec2(atan(direction.x, direction.z), asin(clamp(direction.y, -1.0, 1.0))) * grid; vec2 c = floor(s), f = fract(s) - 0.5; float seed = hash(c + float(i) * 17.0);
              deep += mix(vec3(1.0, 0.82, 0.66), vec3(0.7, 0.82, 1.0), hash(c + 3.0)) * step(0.985, seed) * smoothstep(0.32, 0.02, length(f)) * (0.35 + 1.5 * fract(seed * 913.0)); }
            float pickA = fract(space * 7.13), pickB = fract(space * 23.7), turn = pickA * 6.2831853; // Each place has its own neighbour in the sky.
            vec3 world = normalize(vec3(sin(turn), 0.16 + 0.34 * pickB, cos(turn))); float away = acos(clamp(dot(direction, world), -1.0, 1.0)), size = 0.12 + 0.26 * fract(space * 3.9); vec3 soil = mix(mix(horizon, zenith * 1.6, 0.4), mix(vec3(0.42, 0.26, 0.15), vec3(0.34, 0.33, 0.30), pickB), 0.75 * step(0.4, pickA));
            if (away < size) { vec3 n = normalize(direction - world * dot(direction, world)) * (away / size) - world * sqrt(max(0.0, 1.0 - away * away / size / size)); float day = clamp(dot(n, normalize(vec3(-0.45, 0.62, 0.64))) * 1.3 + 0.12, 0.0, 1.0);
              float land = cloudNoise(n.xy * 4.0 + n.z * 2.0), sky = cloudNoise(vec2(n.x * 5.0 + land * 1.4, n.y * 13.0)); deep = mix(mix(soil * 0.55, soil * 1.35, land), vec3(0.75, 0.8, 0.85), smoothstep(0.5, 0.75, sky) * 0.65) * day * 0.85 + zenith * 0.03; deep += glow * pow(away / size, 6.0) * day * 0.7; }
            else deep += glow * exp(-(away - size) * 38.0) * 0.28;
            color = deep;
          }
          gl_FragColor = vec4(color, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 20), this.skyMaterial);
    this.sky.renderOrder = -100;
    this.sky.frustumCulled = false;
    this.scene.add(this.sky);
  }

  setQuality(value, { persist = true, allowSoftwareEffects = false } = {}) {
    this.quality = normalizeRenderQuality(value);
    this.qualityProfile = getRenderQualityProfile(this.quality, {
      softwareRenderer: this.softwareRenderer,
      compact: Math.min(window.innerWidth, window.innerHeight) < 700,
      webgl2: this.renderer.capabilities.isWebGL2,
      floatTargets: this.renderer.extensions.has('EXT_color_buffer_float'),
      maxTextureSize: this.renderer.capabilities.maxTextureSize,
      allowSoftwareEffects
    });
    this.maxPixelRatio = this.qualityProfile.maxPixelRatio;
    this.scene.userData.graphicsQuality = this.qualityProfile.effectiveQuality;
    this.container.setAttribute('data-graphics-quality', this.qualityProfile.effectiveQuality);
    this.dirLight.shadow.mapSize.set(this.qualityProfile.shadowSize, this.qualityProfile.shadowSize);
    const extent = this.qualityProfile.shadowExtent ?? 30;
    Object.assign(this.dirLight.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, far: Math.max(110, extent * 3) });
    this.dirLight.shadow.camera.updateProjectionMatrix();
    this.dirLight.shadow.radius = this.qualityProfile.softShadows ? sunShadowRadius(this.dirLight.shadow.camera) : 1;
    if (this.qualityProfile.mirror) this.mirror ??= new PlanarMirror(); else { this.mirror?.dispose(); this.mirror = null; }
    if (this.atmosphere) this._applySkyMaterial();
    // Changing mapSize must invalidate a previously allocated shadow render target.
    if (this.dirLight.shadow.map) { this.dirLight.shadow.map.dispose(); this.dirLight.shadow.map = null; }
    this.renderer.shadowMap.needsUpdate = true;
    const anisotropy = Math.min(this.renderer.capabilities.getMaxAnisotropy(), this.qualityProfile.anisotropy);
    setTextureAnisotropy(anisotropy); setConstructionAnisotropy(anisotropy);
    if (persist) { try { localStorage.setItem('yautja_graphics_quality', this.quality); } catch { /* Optional persistence. */ } }
    this.rebuildPostprocessing();
    this.onWindowResize();
    document.dispatchEvent(new CustomEvent('graphics-quality-change', { detail: this.getQualityInfo() }));
    return this.getQualityInfo();
  }

  getQuality() { return this.quality; }

  getFrameStats() { return this.frameTelemetry?.snapshot() ?? { samples: 0, gpuTimeAvailable: false }; }

  requestRender() { this.needsRender = true; }

  getQualityInfo() {
    return {
      requested: this.quality, effective: this.qualityProfile.effectiveQuality,
      softwareRenderer: this.softwareRenderer,
      postprocessing: Boolean(this.composer) && !this.isSplitScreen,
      ambientOcclusion: Boolean(this.ssaoPass) && !this.isSplitScreen,
      shadowSize: this.qualityProfile.shadowSize, maxPixelRatio: this.maxPixelRatio,
      splitScreen: this.isSplitScreen
    };
  }

  disposePostprocessing() {
    // Three r160 SSAOPass does not dispose its noise and SSAO material itself.
    this.ssaoPass?.ssaoMaterial.dispose(); this.ssaoPass?.noiseTexture.dispose();
    this.passes.forEach(pass => { pass.materialHighPassFilter?.dispose(); pass.dispose?.(); });
    this.composer?.dispose();
    this.passes = []; this.composer = null; this.ssaoPass = null; this.fxaaPass = null; this.shaftPass = null;
  }

  rebuildPostprocessing() {
    this.disposePostprocessing();
    if (!this.qualityProfile.postprocessing || this.isSplitScreen) return;
    this.composer = new EffectComposer(this.renderer);
    this.passes.push(new RenderPass(this.scene, this.camera));
    if (this.qualityProfile.ambientOcclusion) {
      this.ssaoPass = new SSAOPass(this.scene, this.camera, 1, 1, 16);
      this.ssaoPass.kernelRadius = 2.6;
      this.ssaoPass.minDistance = 0.001;
      this.ssaoPass.maxDistance = 0.065;
      // Keep contact shading gentle; do not turn black armor into a silhouette.
      this.ssaoPass.ssaoMaterial.fragmentShader = this.ssaoPass.ssaoMaterial.fragmentShader.replace('1.0 - occlusion', '1.0 - occlusion * 0.42');
      const overrideVisibility = this.ssaoPass.overrideVisibility.bind(this.ssaoPass);
      this.ssaoPass.overrideVisibility = () => { overrideVisibility(); this.sky.visible = false; };
      this.passes.push(this.ssaoPass);
      if (this.qualityProfile.shaftSteps) this.passes.push(this.shaftPass = new SunShaftPass(this.camera, this.dirLight, this.ssaoPass.normalRenderTarget.depthTexture, this.qualityProfile.shaftSteps));
    }
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), this.qualityProfile.bloomStrength, 0.28, 1.05);
    bloom.materialHighPassFilter.uniforms.smoothWidth.value = 1.5; // A sharp threshold drew its own outline in a bright sky.
    this.passes.push(bloom);
    this.passes.push(new OutputPass());
    this.fxaaPass = new ShaderPass(FXAAShader);
    this.passes.push(this.fxaaPass);
    this.passes.forEach(pass => this.composer.addPass(pass));
  }

  setSplitScreen(enable) {
    const changed = this.isSplitScreen !== Boolean(enable);
    this.isSplitScreen = Boolean(enable);
    if (changed) this.rebuildPostprocessing();
    this.onWindowResize();
    if (changed) document.dispatchEvent(new CustomEvent('graphics-quality-change', { detail: this.getQualityInfo() }));
  }

  updateLevelEnvironment(levelConfig = {}) {
    const palette = PALETTES[levelConfig.theme] || PALETTES.rain_forest;
    const horizon = new THREE.Color(levelConfig.fogColor ?? palette.horizon);
    horizon.lerp(new THREE.Color(palette.horizon), 0.56);
    // Night air over a city is grey with a tint, not the tint itself: whole towers were turning purple.
    if (/^(city|rooftop)$/.test(levelConfig.environmentType ?? '')) { const grey = horizon.r * .3 + horizon.g * .55 + horizon.b * .15; horizon.lerp(new THREE.Color(grey * .92, grey, grey * 1.16), .62); }
    this._spaceSeed = [...String(levelConfig.mapId ?? levelConfig.id ?? '')].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 997, 7) / 997;
    this.scene.fog.color.copy(horizon);
    this.scene.fog.density = Number.isFinite(levelConfig.fogDensity) ? levelConfig.fogDensity * 0.84 : 0.010;
    this.scene.background.copy(horizon);
    this.skyMaterial.uniforms.horizon.value.copy(horizon);
    this.skyMaterial.uniforms.zenith.value.set(palette.zenith);
    this.skyMaterial.uniforms.glow.value.set(levelConfig.accentColor ?? palette.accent);
    this.skyMaterial.uniforms.cloudCover.value = palette.clouds;
    this.skyMaterial.uniforms.stars.value = palette.stars;
    this.ambientLight.color.set(levelConfig.ambientColor ?? 0xc0dfe4).lerp(new THREE.Color(0xd9dce0), 0.48);
    this.ambientLight.groundColor.set(palette.ground);
    this.dirLight.color.set(levelConfig.keyLightColor ?? palette.key).lerp(new THREE.Color(palette.key), 0.65);
    this.rimLight.color.set(levelConfig.accentColor ?? palette.accent).lerp(new THREE.Color(0xc3c9ce), 0.65);
    this.renderer.toneMappingExposure = palette.exposure;
    this.currentSkyColor = this.dirLight.color.getHex();
    this.baseAmbientIntensity = this.ambientLight.intensity;
    this.baseDirIntensity = this.dirLight.intensity;
    this._lightingRest = { ambient: this.ambientLight.color.getHex(), key: this.dirLight.color.getHex(), exposure: palette.exposure };
    this.requestRender();
  }

  /** Live atmosphere (Atmosphere.js): day/night, weather, physical sky, photometric light, live IBL.
   * Space profiles keep the authored palette sky; planets switch to the physical sky. */
  setAtmosphere(state, levelConfig = {}) {
    this.atmosphere = state ?? null;
    this._atmoLevel = levelConfig; this._atmoPalette = PALETTES[levelConfig.theme] || PALETTES.rain_forest;
    this.skyMaterial.uniforms.space.value = this.atmosphere && this.atmosphere.profile.kind !== 'planet' ? 1 + .98 * this._spaceSeed : 0;
    this._atmoFog = { color: this.scene.fog.color.clone(), density: this.scene.fog.density };
    this._envTimer = 0; this._adaptedExposure = null; this._skyFlash = 0;
    this._applySkyMaterial(); this.requestRender();
  }

  _applySkyMaterial() {
    if (this.atmosphere?.profile.kind !== 'planet') { this.sky.material = this.skyMaterial; this.sky.renderOrder = -100; return; }
    const { cloudSteps = 0, lightSteps = 1 } = this.qualityProfile ?? {}, key = `${cloudSteps}/${lightSteps}`;
    if (this.physicalSky?.userData.key !== key) {
      this.physicalSky?.dispose();
      this.physicalSky = createPhysicalSkyMaterial({ cloudSteps, lightSteps }); this.physicalSky.userData.key = key;
    }
    this.sky.material = this.physicalSky;
    // Drawn after opaque geometry: pixels hidden by the world fail the depth test before the cloud march.
    this.sky.renderOrder = 1000;
  }

  _updateAtmosphere(step) {
    const atmo = this.atmosphere;
    if (!atmo || atmo.profile.kind !== 'planet' || !this.physicalSky) return;
    const w = atmo.weather, palette = this._atmoPalette, level = this._atmoLevel ?? {}, u = this.physicalSky.uniforms;
    const E = atmo.illuminance(), night = atmo.nightFactor(), cloud = w.cover * w.density;
    const elevation = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(atmo.sun.y, -1, 1)));
    const useMoon = atmo.sun.y < .03;
    const source = useMoon ? atmo.moon : atmo.sun;
    this._lightOffset.set(source.x, Math.max(.15, source.y), source.z).normalize().multiplyScalar(60);
    // Sun colour: warm low sun, white high sun, greyed by cloud; the map's key colour keeps its identity.
    const warm = THREE.MathUtils.smoothstep(elevation, -2, 22);
    const sunColor = (this._sunColor ??= new THREE.Color()).setRGB(1, .55 + .4 * warm, .3 + .6 * warm)
      .lerp(new THREE.Color(.78, .8, .84), cloud * .7).lerp(new THREE.Color(level.keyLightColor ?? palette.key), .3);
    const moonColor = new THREE.Color(.62, .71, .88);
    const lightColor = useMoon ? moonColor : sunColor;
    // Photometric ratios (lux) drive light; the night term is an artistic scotopic boost so night stays playable.
    const dir = useMoon ? .55 * THREE.MathUtils.clamp(atmo.moon.y * 3, 0, 1) * (1 - .75 * cloud) + .04
      : 3.4 * THREE.MathUtils.clamp(E.sun / 70000, 0, 1.6);
    const dayAmbient = .85 * THREE.MathUtils.clamp(E.sky / 15000, .25, 1.8);
    const ambient = THREE.MathUtils.lerp(dayAmbient, .3 * (1 - .4 * cloud) + .06, night);
    this.baseDirIntensity = dir; this.baseAmbientIntensity = ambient;
    const visionActive = this._visionMode && this._visionMode !== 'normal';
    if (!(this.lightningFlashTimer > 0) && !visionActive) {
      this.dirLight.intensity = dir; this.ambientLight.intensity = ambient;
      this.dirLight.color.copy(lightColor); this.currentSkyColor = this.dirLight.color.getHex();
      const ambientDay = new THREE.Color(level.ambientColor ?? 0xc0dfe4).lerp(new THREE.Color(.74, .8, .86), .4 + .3 * cloud);
      this.ambientLight.color.copy(ambientDay).lerp(new THREE.Color(.27, .34, .48), night);
      // Eye adaptation: exposure follows the scene's illuminance, compressed and smoothed (~2 s).
      const target = palette.exposure * THREE.MathUtils.clamp(Math.pow(70000 / Math.max(E.total, 30), .16), .85, 1.9);
      this._adaptedExposure ??= target;
      this._adaptedExposure += (target - this._adaptedExposure) * (1 - Math.exp(-step / 1.8));
      this.renderer.toneMappingExposure = this._adaptedExposure;
      if (this._lightingRest) { this._lightingRest.exposure = this._adaptedExposure; this._lightingRest.ambient = this.ambientLight.color.getHex(); }
    }
    // Sky uniforms.
    u.sunPosition.value.set(atmo.sun.x, atmo.sun.y, atmo.sun.z).multiplyScalar(450000);
    u.turbidity.value = w.turbidity; u.rayleigh.value = 1.4 + .8 * (1 - cloud); u.mieCoefficient.value = .004 + .003 * cloud;
    u.cloudCover.value = w.cover; u.cloudDensity.value = w.density;
    u.windOffset.value.set(atmo.windOffset.x, atmo.windOffset.z); u.time.value = this._skyTime;
    u.sunColor.value.copy(sunColor).multiplyScalar(useMoon ? .04 : THREE.MathUtils.clamp(E.sun / 60000, .06, 1.3) * (1 - .55 * cloud));
    // Cloud ambient: blue-white under a clear sky, slate grey and darker as the deck thickens (storms read heavy).
    u.skyAmbient.value.setRGB(.42, .5, .62).lerp(new THREE.Color(.34, .35, .37), Math.min(1, w.cover * 1.1))
      .multiplyScalar((1 - .85 * night) * (1 - .62 * cloud)).add(new THREE.Color(.012, .016, .028));
    u.moonDirection.value.set(atmo.moon.x, atmo.moon.y, atmo.moon.z); u.nightFactor.value = night; u.starAmount.value = 1 - cloud;
    // Preetham radiance is bright for this exposure: scale it so a clear sky stays blue, then dim under cloud.
    u.skyBrightness.value = .5 * (1 - .5 * cloud);
    u.tint.value.set(palette.horizon).multiplyScalar(1.6); u.tintAmount.value = level.continuity === 'Predator' && !/stargazer|preserve|arena/.test(level.id ?? '') ? .12 : .3;
    u.groundColor.value.set(palette.ground);
    // Lightning lights the deck from inside.
    this._skyFlash = Math.max(0, (this._skyFlash ?? 0) - step * 4);
    u.lightning.value = this._skyFlash * 1.6;
    // Fog: horizon colour through the day, dark blue at night, denser with weather.
    const fogBase = this._atmoFog;
    if (fogBase) {
      this.scene.fog.color.copy(fogBase.color).multiplyScalar(.45 + .55 * Math.min(1, E.total / 30000) * (1 - .3 * cloud)).lerp(new THREE.Color(.03, .045, .07), night * .85);
      this.scene.fog.density = fogBase.density * w.fog;
      this.scene.background.copy(this.scene.fog.color);
    }
    // Image-based lighting rebuilt from the live sky at the preset's cadence.
    const refresh = this.qualityProfile?.envRefreshSeconds ?? 0;
    if (refresh > 0 && (this._envTimer -= step) <= 0) { this._envTimer = refresh; this.refreshEnvironmentFromSky(); }
  }

  refreshEnvironmentFromSky() {
    if (!this.physicalSky) return false;
    if (!this._envSkyScene) {
      this._envSkyMaterial = createPhysicalSkyMaterial({ cloudSteps: 0 });
      this._envSkyScene = new THREE.Scene(); this._envSkyScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), this._envSkyMaterial));
    }
    for (const [key, uniform] of Object.entries(this.physicalSky.uniforms)) {
      const target = this._envSkyMaterial.uniforms[key]; if (!target) continue;
      if (uniform.value?.copy) target.value.copy(uniform.value); else target.value = uniform.value;
    }
    this._pmrem ??= new THREE.PMREMGenerator(this.renderer);
    const previous = this.environmentTarget;
    this.environmentTarget = this._pmrem.fromScene(this._envSkyScene, 0, .1, 100);
    this.scene.environment = this.environmentTarget.texture;
    previous?.dispose();
    return true;
  }

  onWindowResize() {
    this.requestRender();
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.width = width; this.height = height;
    this.camera.aspect = (this.isSplitScreen ? Math.floor(width / 2) : width) / height;
    this.cameraP2.aspect = (width - Math.floor(width / 2)) / height;
    this.camera.updateProjectionMatrix(); this.cameraP2.updateProjectionMatrix();
    const compactLimit = Math.min(width, height) < 700 ? 1.25 : this.maxPixelRatio;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, this.maxPixelRatio, compactLimit);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio); this.composer.setSize(width, height);
      this.fxaaPass.uniforms.resolution.value.set(1 / (width * pixelRatio), 1 / (height * pixelRatio));
    }
  }

  /** Mist, haze and sun beams for this frame, from the live weather or from the place itself. */
  _updateAir() {
    const atmo = this.atmosphere, planet = atmo?.profile.kind === 'planet', fog = this.scene.fog, w = planet ? atmo.weather : null, night = planet ? atmo.nightFactor() : 0, cloud = w ? w.cover * w.density : 0;
    const vision = this._visionMode && this._visionMode !== 'normal', damp = w ? Math.min(1, w.fog / 2) : .35, open = 1 - .8 * cloud;
    const sun = (this._airSun ??= new THREE.Vector3()).copy(this._lightOffset).normalize(), light = (this._airLight ??= new THREE.Color()).copy(this.dirLight.color).multiplyScalar(Math.min(1.2, this.dirLight.intensity * .3));
    updateAir({ sun, light, glow: planet && !vision ? .5 * open : 0, mist: vision ? 0 : (fog?.density ?? 0) * (planet ? .14 + .3 * damp : .3), wind: atmo?.windOffset, patchy: .65 });
    this.wetGround = planet ? atmo.wetness : 0;
    if (this.physicalSky) { const u = this.physicalSky.uniforms; u.hazeColor.value.copy(fog.color); u.hazeAmount.value = .55 + .35 * Math.max(cloud, damp); }
    if (this.shaftPass) { const { air } = this.shaftPass; air.color.copy(light); air.strength = vision ? 0 : planet ? (.0065 + .009 * damp) * open * (1 - .5 * night) : .0025; air.reach = this.qualityProfile.shadowExtent * 1.6; }
  }

  /** Sky dome, sun and shadow volume follow the camera about to be drawn. */
  _centerView(camera) {
    camera.getWorldDirection(this._direction);
    const distance = this._direction.y < -0.05 ? Math.min(50, -camera.position.y / this._direction.y) : 12;
    this._focus.copy(camera.position).addScaledVector(this._direction, distance);
    this._focus.y = 0;
    this.dirLight.target.position.copy(this._focus);
    this.dirLight.position.copy(this._focus).add(this._lightOffset);
    this.rimLight.target.position.copy(this._focus);
    this.rimLight.position.copy(this._focus).add(this._rimOffset);
    this.sky.position.copy(camera.position);
  }

  render() {
    if (this.contextLost) return;
    this.needsRender = false;
    const now = performance.now();
    const info = this.renderer.info;
    const previousAutoReset = info.autoReset;
    info.reset(); info.autoReset = false;
    try {
    const step = this._lastRenderTime ? Math.min(0.1, Math.max(0, (now - this._lastRenderTime) / 1000)) : 0;
    this._lastRenderTime = now;
    if (!document.body?.classList.contains('reduced-motion')) this._skyTime += step;
    this.skyMaterial.uniforms.time.value = this._skyTime;
    this._updateAtmosphere(step);
    updateWaterSurfaces(this._skyTime, this.atmosphere?.profile.kind === 'planet' ? this.atmosphere : null, this.qualityProfile?.effectiveQuality);
    this._centerView(this.camera); this._updateAir();
    // Select geometry before shadow and color passes; co-op keeps the detail
    // required by the nearer of the two independent cameras.
    updateCreatureDetail(this.scene, this.isSplitScreen ? this._coopDetailCameras : this._soloDetailCameras);
    const width = this.width, height = this.height;
    const plane = this.mirror && !this.isSplitScreen ? this.mirror.choose(this.scene, this.camera, this.wetGround > .25, step) : null;
    if (plane === null) noMirror(); else this.mirror.render(this.renderer, this.scene, this.camera, plane, width, height, this.wetGround);
    this.renderer.setRenderTarget(null);
    this.renderer.setScissorTest(false); this.renderer.setViewport(0, 0, width, height);
    if (this.composer && !this.isSplitScreen) { this.composer.render(step); return; }
    this.renderer.clear();
    if (this.isSplitScreen) {
      const leftWidth = Math.floor(width / 2);
      this.renderer.setScissorTest(true);
      this.renderer.setViewport(0, 0, leftWidth, height); this.renderer.setScissor(0, 0, leftWidth, height);
      this.renderer.render(this.scene, this.camera);
      this.renderer.setViewport(leftWidth, 0, width - leftWidth, height); this.renderer.setScissor(leftWidth, 0, width - leftWidth, height);
      // The second hunter may fight kilometres away: same sky, sun and shadows, around their own camera.
      this._centerView(this.cameraP2); this.onView?.(1);
      this.renderer.render(this.scene, this.cameraP2);
      this.onView?.(0);
      this.renderer.setScissorTest(false); this.renderer.setViewport(0, 0, width, height);
    } else this.renderer.render(this.scene, this.camera);
    } finally {
      this.frameTelemetry?.record({ startedAt: now, endedAt: performance.now(), render: info.render, memory: info.memory,
        views: this.isSplitScreen ? 2 : 1, postprocessing: Boolean(this.composer) && !this.isSplitScreen });
      info.autoReset = previousAutoReset;
    }
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.scene.removeEventListener('visual-ready', this._onVisualReady);
    this.renderer.domElement.removeEventListener('webglcontextlost', this._onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this._onContextRestored);
    this.disposePostprocessing(); this.mirror?.dispose();
    this.environmentTarget.dispose(); this.sky.geometry.dispose(); this.skyMaterial.dispose();
    this.physicalSky?.dispose(); this._envSkyMaterial?.dispose(); this._pmrem?.dispose();
    this.renderer.dispose(); this.renderer.domElement.remove();
  }

  triggerLightningFlash(color = 0xd8ecff, intensity = 4.8) {
    if (globalThis.document?.body?.classList.contains('reduced-flashes')) return;
    this.lightningFlashTimer = this.flashDuration; this._skyFlash = 1; // the cloud deck lights up with the strike
    this.ambientLight.color.setHex(color);
    this.dirLight.color.setHex(color);
    this.ambientLight.intensity = this.baseAmbientIntensity + intensity * 0.7;
    this.dirLight.intensity = this.baseDirIntensity + intensity;
  }

  setVisionMode(mode) {
    this._visionMode = mode;
    if (mode === 'thermal') {
      this.ambientLight.color.setHex(0x1a2b4c);
      this.dirLight.color.setHex(0xff7700);
      this.renderer.toneMappingExposure = 1.35;
    } else if (mode === 'em') {
      this.ambientLight.color.setHex(0x0c2420);
      this.dirLight.color.setHex(0x22ff88);
      this.renderer.toneMappingExposure = 1.28;
    } else if (mode === 'tech') {
      this.ambientLight.color.setHex(0x0e2f3d);
      this.dirLight.color.setHex(0x00d2ff);
      this.renderer.toneMappingExposure = 1.2;
    } else if (mode === 'neuro') {
      this.ambientLight.color.setHex(0x193315);
      this.dirLight.color.setHex(0x84cc16);
      this.renderer.toneMappingExposure = 1.25;
    } else if (mode === 'unmasked') {
      this.ambientLight.color.setHex(0x3a0b0b);
      this.dirLight.color.setHex(0xff3b1f);
      this.renderer.toneMappingExposure = 1.18;
    } else {
      this.ambientLight.color.setHex(this._lightingRest?.ambient ?? 0xc0dfe4);
      this.dirLight.color.setHex(this.currentSkyColor);
      this.renderer.toneMappingExposure = this._lightingRest?.exposure ?? 1.12;
    }
    this.requestRender();
  }

  update(delta) {
    if (!Number.isFinite(delta) || delta <= 0) return;
    if (this.lightningFlashTimer > 0) {
      this.lightningFlashTimer -= delta;
      const t = Math.max(0, this.lightningFlashTimer / this.flashDuration);
      this.ambientLight.intensity = THREE.MathUtils.lerp(this.baseAmbientIntensity, this.baseAmbientIntensity + 3.0, t);
      this.dirLight.intensity = THREE.MathUtils.lerp(this.baseDirIntensity, this.baseDirIntensity + 4.5, t);

      if (this.lightningFlashTimer <= 0) {
        this.setVisionMode(this._visionMode);
      }
      this.requestRender();
    }
  }
}
