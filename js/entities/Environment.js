import { letLightIn } from '../graphics/SubsurfaceLight.js';
import { placeDecor, updatePerimeter } from '../graphics/DecorKit.js';
import { buildWith, dressConstruction, GROUND_SETS } from '../graphics/ConstructionSurface.js';
import { enrichGround, GroundCover, groundLook } from '../graphics/GroundSurface.js';
import { leafClusters } from '../graphics/LeafClusters.js';
import { ColliderBroadphase } from '../engine/ColliderBroadphase.js';
import { moveMeasuredStairTraversal } from '../graphics/ValVerdeFieldStructures.js';
import { WorldGeometryStreaming } from '../graphics/WorldGeometryStreaming.js';
import { TacticalBridge } from './TacticalBridge.js';
import { registerReferenceWalkSurface, referenceWalkElevation, referenceGroundElevation, referenceAccessWaypoint } from './ReferenceWalkSurfaces.js';
import { BattlefieldNavigation } from '../engine/BattlefieldNavigation.js';
import { traceCombatSegment, hasCombatLineOfSight } from '../engine/CombatGeometry.js';
import { updateReferenceContacts, updateReferenceInterest } from '../graphics/ReferenceWorldContacts.js';
import { battlefieldUnionBoundary } from '../data/BattlefieldTopology.js';
/* Deterministic, resource-owned arenas with clear combat lanes and landmarks. */
import * as THREE from 'three';
import { synchronizeReferenceLandmarks } from '../graphics/ReferenceLandmarkBatching.js';
import { ReferenceEnvironmentMechanisms } from './ReferenceEnvironmentMechanisms.js';
import { buildReferenceLevelMechanisms, referenceLevelProfile } from '../data/ReferenceLevelMechanisms.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createBattlefieldLayout, pointInBattlefieldRect } from '../data/BattlefieldLayouts.js';
import { quietArrivalPocket } from '../data/BattlefieldSectorPlanning.js';
import { createSurfaceMaterial } from '../graphics/SurfaceLibrary.js';
import { beveledBlockGeometry, buildDetailedForest, buildBiomeDetails, projectGroundUV } from '../graphics/EnvironmentDetails.js';
import { wornTrailGeometry, weatherGroundRing, naturalBoundaryGeometry, resinColumnGeometry, erodedObeliskGeometry } from '../graphics/EnvironmentSculpt.js';
import { buildBattlefieldRelay } from '../graphics/BattlefieldRelay.js';
import { buildBattlefieldSectorDetails, buildBattlefieldCorridorDetails } from '../graphics/BattlefieldSectorDetails.js';
import { HORIZON_VARIANTS, horizonGeometry, lightWindows } from '../graphics/HorizonLandscape.js';
import { buildFrontScenery, FRONT_SCENERY } from './FrontScenery.js';
import { buildGalleries, updateGalleries, updateGalleryDetail } from './Galleries.js';
import { buildRoadStops, updateRoadStops } from './RoadStops.js';
import { buildBattlefieldWayfinding } from '../graphics/BattlefieldWayfinding.js';
import { buildPolygonalSectorFloorGeometry, buildDiegeticBattlefieldWalls } from '../graphics/DiegeticPerimeterBuilder.js';

const SHADE_BOUNCE = .2;
export class EnvironmentManager extends ReferenceEnvironmentMechanisms {
  constructor(scene) {
    super(scene);
    this.game = null;
    this.referenceTime = 0;
    this.referenceTimers = [];
    this.referenceOwnedRoots = new Map();
    this.referenceResourceRefs = new Map();
    this._referenceClearing = false;
    this.scene = scene;
    this.envObjects = [];
    this.colliders = [];
    this.halfSize = 66;
    this.geometries = new Map();
    this.materials = new Map();
    this.battlefieldLayout = null; this.battlefieldOuterBounds = null; this.openGates = new Set(); this.completedSectors = new Set();
    this.gateVisuals = new Map(); this.sectorVisuals = new Map(); this.objectiveMarkers = new Map(); this.galleries = []; this.roadStops = [];
    this.relayVisuals = new Map();
    this.corridorVisuals = new Map();
    this.tacticalBridges = new Map();
    this.referenceWalkSurfaces = [];
    this.routeCues = [];
    this.navigation = new BattlefieldNavigation(this);
    this.agentMovementOrigins = new WeakMap();
  }

  clearEnvironment() {
    this.perimeterModules = [];
    for (const cover of this.groundCovers ?? []) cover.dispose(); this.groundCovers = [];
    this._referenceClearing = true;
    this.worldStreaming?.dispose(); this.worldStreaming = null;
    const roots = new Set([...this.envObjects, ...this.referenceOwnedRoots.keys()]);
    const geometries = new Set(this.geometries.values()), materials = new Set(this.materials.values()), instances = new Set();
    for (const object of roots) object.traverse(child => {
      if (child.isInstancedMesh) instances.add(child);
      if (child.geometry) geometries.add(child.geometry);
      for (const material of (Array.isArray(child.material) ? child.material : [child.material])) if (material) materials.add(material);
    });
    instances.forEach(object => object.dispose());
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    for (const object of roots) object.removeFromParent();
    this.clearReferenceState();
    for (const bridge of this.tacticalBridges?.values() ?? []) bridge.dispose();
    this.tacticalBridges?.clear();
    this.referenceWalkSurfaces.length = 0; this.frontScenery = null; this.relief = null;
    this.routeCues.length = 0;
    this.referenceTimers.length = 0; this.referenceTime = 0; this.referenceBatches = null; this.referenceContacts = []; this.referenceInterest = [];
    this.referenceOwnedRoots.clear(); this.referenceResourceRefs.clear();
    this.envObjects = []; this.colliders = [];
    this.geometries.clear(); this.materials.clear();
    this.root = null; this.referenceRoot = null; this.skylineBuildings = [];
    this.battlefieldLayout = null; this.battlefieldOuterBounds = null; this.openGates = new Set(); this.completedSectors = new Set();
    this.gateVisuals = new Map(); this.sectorVisuals = new Map(); this.objectiveMarkers = new Map(); this.galleries = []; this.roadStops = [];
    this.relayVisuals = new Map(); this.corridorVisuals = new Map();
    this.activeSectorId = null; this._battlefieldRectsCache = null;
    this.navigation = new BattlefieldNavigation(this);
    this.agentMovementOrigins = new WeakMap();
    this._referenceClearing = false;
  }

  /** Stage-created effects use simulation time, so pause/menu never leak timers. */
  referenceDelay(callback, milliseconds) {
    if (typeof callback !== 'function' || !Number.isFinite(milliseconds) || milliseconds < 0) return null;
    const timer = { callback, remaining: milliseconds / 1000, period: 0, cancelled: false };
    this.referenceTimers.push(timer); return timer;
  }

  referenceEvery(callback, milliseconds) {
    const timer = this.referenceDelay(callback, milliseconds);
    if (timer) timer.period = Math.max(1 / 240, milliseconds / 1000);
    return timer;
  }

  cancelReferenceTimer(timer) { if (timer) timer.cancelled = true; }

  /** Wet ground (Atmosphere.wetness 0..1): darker albedo and lower roughness, so puddle-sheen reflects the sky. */
  applyWetness(wetness = 0) {
    const material = this.floorMat; if (!material?.isMeshStandardMaterial) return;
    material.userData.dry ??= { roughness: material.roughness, color: material.color.clone() };
    const w = Math.max(0, Math.min(1, wetness)), dry = material.userData.dry;
    material.roughness = dry.roughness * (1 - .55 * w); material.color.copy(dry.color).multiplyScalar(1 - .28 * w);
  }

  /** Small things on the ground around each hunter, on the battle maps. */
  updateGroundCover(hunters) {
    if (!this.root || !this.battlefieldLayout?.strategicMode) return;
    this.groundCovers = (this.groundCovers ?? []).filter(cover => cover.meshes[0].parent === this.root);
    hunters.forEach((hunter, i) => { (this.groundCovers[i] ??= new GroundCover(this, this.groundLook, this.root)).update(hunter.position); });
  }

  update(delta, horde, audioEngine, player) {
    this._frameStamp = (this._frameStamp ?? 0) + 1; // collider broadphase is rebuilt once per frame
    if (!this.root || !Number.isFinite(delta) || delta <= 0 || this.game?.isPaused || this.game?.photoMode?.isActive) return;
    this.environmentCombatEffects.update(delta);
    this.referenceTime += delta;
    for (const bridge of this.tacticalBridges.values()) bridge.update(delta);
    updateGalleries(this, delta);
    for (const timer of [...this.referenceTimers]) {
      if (timer.cancelled) continue;
      timer.remaining -= delta;
      let budget = 64;
      while (!timer.cancelled && timer.remaining <= 1e-10 && budget-- > 0) {
        timer.callback();
        if (!timer.period) { timer.cancelled = true; break; }
        timer.remaining += timer.period;
      }
    }
    this.referenceTimers = this.referenceTimers.filter(timer => !timer.cancelled);
    this.updateReferenceMechanisms(delta, horde, audioEngine, player);
    synchronizeReferenceLandmarks(this);
    updateReferenceContacts(this);
  }

  addReferenceObject(...objects) {
    for (const object of objects) {
      if (!object?.isObject3D) continue;
      (this.referenceRoot ?? this.root ?? this.scene).add(object);
      this.trackReferenceObject(object);
    }
    return this;
  }

  trackReferenceObject(object) {
    let resources = this.referenceOwnedRoots.get(object);
    if (!resources) { resources = new Set(); this.referenceOwnedRoots.set(object, resources); }
    object.traverse(child => {
      const entries = [child.geometry, ...(Array.isArray(child.material) ? child.material : [child.material])];
      for (const resource of entries) {
        if (!resource || resources.has(resource)) continue;
        resources.add(resource);
        this.referenceResourceRefs.set(resource, (this.referenceResourceRefs.get(resource) ?? 0) + 1);
        const store = resource.isBufferGeometry ? this.geometries : this.materials;
        if (![...store.values()].includes(resource)) store.set(`reference-${resource.uuid}`, resource);
      }
    });
    return object;
  }

  removeReferenceObject(...objects) {
    for (const object of objects) {
      if (!object?.isObject3D) continue;
      object.removeFromParent();
      if (this._referenceClearing) continue;
      const resources = this.referenceOwnedRoots.get(object);
      if (!resources) continue; // An actor belongs to its own manager, never here.
      for (const resource of resources) {
        const remaining = (this.referenceResourceRefs.get(resource) ?? 1) - 1;
        if (remaining > 0) this.referenceResourceRefs.set(resource, remaining);
        else {
          this.referenceResourceRefs.delete(resource);
          resource.dispose();
          const store = resource.isBufferGeometry ? this.geometries : this.materials;
          for (const [key, value] of store) if (value === resource) store.delete(key);
        }
      }
      this.referenceOwnedRoots.delete(object);
      this.envObjects = this.envObjects.filter(entry => entry !== object);
    }
    return this;
  }

  geometry(key, create) {
    if (!this.geometries.has(key)) this.geometries.set(key, create());
    return this.geometries.get(key);
  }

  material(name, parameters) {
    if (!this.materials.has(name)) {
      const { surface, ...options } = parameters;
      const organic = this.type === 'forest' || this.type === 'jungle';
      const fallback = /resin|hive|egg/.test(name) ? 'chitin'
        : /bark/.test(name) ? 'bark' : /leaf|undergrowth/.test(name) ? 'leaf'
        : /stone|rock/.test(name) || this.type === 'temple' ? 'stone'
        : name === 'floor' || name === 'path' ? (organic ? 'soil' : this.type === 'hive' ? 'chitin' : 'metal') : 'metal';
      const made = createSurfaceMaterial(surface || fallback, options);
      // One sun lights each world: without the light the sky and ground send back, every face in the shade went black.
      if (made.emissive && !options.emissive && !made.transparent && !made.vertexColors && name !== 'floor' && name !== 'path') { made.emissive.copy(made.color).multiplyScalar(SHADE_BOUNCE * (this.type === 'hive' || this.type === 'station' ? 2.6 : .8)); made.emissiveMap = made.map ?? null; }
      if ((surface || fallback) === 'leaf') letLightIn(made, 'leaf');
      this.materials.set(name, made);
    }
    return this.materials.get(name);
  }

  mesh(geometry, material, position = [0, 0, 0], scale = [1, 1, 1], parent = this.root) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  box(material, position, size, parent = this.root) {
    return this.mesh(this.geometry('beveled-box', beveledBlockGeometry), material, position, size, parent);
  }

  random() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  // Avoid the insertion area, the broad cardinal lanes, and the circular route.
  isClearLane(x, z) {
    const radius = Math.hypot(x, z);
    const landmark = this.type === 'forest'
      ? Math.hypot(x + 46, z + 45) < 9
      : this.type === 'jungle' && (Math.hypot(x - 41, z + 43) < 10 || Math.hypot(x + 41, z + 43) < 10);
    return landmark || radius < 15 || Math.abs(x) < 7 || Math.abs(z) < 7 || Math.abs(radius - 28) < 4;
  }

  pointInQuadrant(index, inner = 18, outer = 55) {
    const sx = index % 2 ? 1 : -1;
    const sz = Math.floor(index / 2) % 2 ? 1 : -1;
    for (let attempt = 0; attempt < 128; attempt++) {
      const x = sx * (inner + this.random() * (outer - inner));
      const z = sz * (inner + this.random() * (outer - inner));
      const separated = this.colliders.every(collider => collider.radius == null || Math.hypot(x - collider.x, z - collider.z) > collider.radius + 3);
      if (!this.isClearLane(x, z) && separated) return [x, z];
    }
    return [sx * 42, sz * 42];
  }

  buildLevelEnvironment(levelConfig) {
    this.clearEnvironment();
    this.halfSize = levelConfig.arenaHalfSize ?? 66;
    this.seed = levelConfig.seed ?? 1987;
    this.type = levelConfig.environmentType ?? ({ rain_forest: 'forest', hive_world: 'hive', pyramid: 'temple', la_rooftops: 'rooftop', romulus_station: 'station' }[levelConfig.theme] || 'jungle');
    this.root = new THREE.Group();
    this.root.name = `arena-${levelConfig.id}`;
    this.scene.add(this.root);
    this.envObjects.push(this.root);

    this.organic = this.type === 'forest' || this.type === 'jungle';
    const isArid = this.type === 'desert';
    const isUrban = this.type === 'rooftop' || this.type === 'city';
    const accent = levelConfig.accentColor ?? 0x70e6cd;
    // The shared surface maps are dark: a surface painted darker still read as a black hole. Same hue, readable value.
    const readable = (color, value) => { const tint = new THREE.Color(color), peak = Math.max(tint.r, tint.g, tint.b, .01); return tint.multiplyScalar(Math.max(1, value / peak)).getHex(); };
    this.floorMat = this.material('floor', {
      color: this.type === 'station' ? readable(levelConfig.floorColor, .3) : readable(levelConfig.floorColor, isUrban ? .22 : .16),
      roughness: this.type === 'station' ? 0.38 : isUrban ? 0.44 : isArid ? 0.94 : 0.88,
      metalness: this.type === 'station' ? 0.2 : isUrban ? 0.12 : isArid ? 0.02 : 0.05,
      surface: isArid || isUrban ? 'stone' : undefined,
      vertexColors: true,
      repeat: [1, 1]
    });
    this.wallMat = this.material('walls', {
      color: readable(levelConfig.wallColor, .3),
      roughness: isArid ? 0.92 : 0.76,
      metalness: this.type === 'station' ? 0.65 : isArid ? 0.03 : 0.16,
      surface: isArid ? 'stone' : undefined
    });
    this.trimMat = this.material('trim', { color: this.organic || isArid ? 0x9b8c74 : accent, emissive: accent, emissiveIntensity: this.organic || isArid ? 0.18 : 0.5, roughness: this.organic || isArid ? 0.72 : 0.35, metalness: isArid ? 0.12 : 0.45 });
    this.darkMat = this.material('dark', { color: isArid ? 0x5d4a39 : 0x3b4a52, roughness: isArid ? 0.92 : 0.8, metalness: isArid ? 0.06 : 0.35 });
    this.pathMat = this.material('path', { color: this.organic ? 0x50594b : isArid ? 0x86674a : isUrban ? readable(levelConfig.wallColor, .2) : levelConfig.wallColor, roughness: this.organic || isArid ? 0.96 : 0.85, metalness: this.organic || isArid ? 0 : 0.1, surface: isUrban ? 'stone' : undefined, vertexColors: this.organic, repeat: [1, 1] });
    this.landingMat = this.material('landing-metal', { color: this.organic ? 0x5c6154 : levelConfig.wallColor, roughness: this.organic ? 0.82 : 0.64, metalness: this.organic ? 0.24 : 0.55, surface: 'metal', repeat: [1, 1] });

    const look = groundLook(this.type, FRONT_SCENERY.maps[levelConfig.mapId]?.[1]); this.groundLook = look;
    enrichGround(this.floorMat, look); enrichGround(this.pathMat, look, this.floorMat);
    if (GROUND_SETS[look]) for (const material of [this.floorMat, this.pathMat]) buildWith(material, GROUND_SETS[look]);
    this.buildGround();
    this.buildRoutes();
    if (!levelConfig.battlefield) this.buildBoundary();
    if (this.type === 'forest' || this.type === 'jungle') this.buildForest(this.type === 'jungle');
    else if (this.type === 'temple') this.buildTemple();
    else if (this.type === 'hive') this.buildHive();
    else if (this.type === 'rooftop') this.buildRooftop();
    else if (this.type === 'city') this.buildCity();
    else if (this.type === 'desert') this.buildDesert();
    else this.buildStation();
    buildBiomeDetails(this);
    if (levelConfig.battlefield) this.buildBattlefield(levelConfig);
    this.referenceProfile = referenceLevelProfile(levelConfig.id, levelConfig.mapId ?? levelConfig.auditMapId);
    this.referenceRoot = new THREE.Group(); this.referenceRoot.name = `reference-landmarks-${levelConfig.id}`;
    (this.sectorVisuals.get('insertion') ?? this.root).add(this.referenceRoot);
    buildReferenceLevelMechanisms(this, levelConfig);
    this.frontScenery = buildFrontScenery(this); // Last: it only takes the room everything else left.
    this.roadStops = buildRoadStops(this, levelConfig);
    this.routeCues = buildBattlefieldWayfinding(this);
    dressConstruction(this.root, this.type);
    for (const object of this.referenceOwnedRoots.keys()) this.trackReferenceObject(object);
    this.updateBattlefieldVisibility([{ x: 0, z: 0 }]);
    // Reference builders may register their roots as well; only the owned arena
    // root participates in removal, while resource sets remain independently tracked.
    this.envObjects = [this.root];
    this.root.updateMatrixWorld(true);
    this.worldStreaming = new WorldGeometryStreaming(this); this.worldStreaming.update([{ x: 0, z: 0 }]);
  }

  buildGround() {
    const width = this.halfSize * 2 + 8;
    const geometry = new THREE.PlaneGeometry(width, width, 72, 72);
    geometry.rotateX(-Math.PI / 2);
    projectGroundUV(geometry);
    const positions = geometry.attributes.position;
    const colors = [];
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const shade = 0.83 + Math.sin(x * 0.09 + z * 0.06) * 0.045 + Math.cos(z * 0.13 - x * 0.04) * 0.035 + this.random() * 0.025;
      colors.push(shade, shade, shade);
      // Movement uses a flat Y0 combat plane. Keep its visible surface at the
      // same height; the PBR normal map supplies the small soil/resin relief.
      positions.setY(i, 0);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    this.geometries.set('ground', geometry);
    const ground = this.mesh(geometry, this.floorMat);
    ground.name = 'detail-tessellated-ground';
    ground.castShadow = false;
  }

  buildBattlefield(levelConfig) {
    this.battlefieldLayout = createBattlefieldLayout(levelConfig);
    this.root.userData.battlefield = { sectors: this.battlefieldLayout.sectors.length, corridors: this.battlefieldLayout.corridors.length, mapId: this.battlefieldLayout.mapId ?? null, ...this.battlefieldLayout.dimensions };
    const firstDetails = new THREE.Group(); firstDetails.name = 'sector-insertion-details';
    // Old distant silhouettes occupied the new connections. Retain their owned
    // resources for cleanup, but replace their backdrop with the actual map.
    const outsideBackdrop = /detail-(?:distant-|city-skyline|boundary-masonry-joints)/;
    for (const child of [...this.root.children]) {
      if (child.name === 'detail-tessellated-ground') continue;
      if (outsideBackdrop.test(child.name)) { child.visible = false; continue; }
      const firstExit = this.battlefieldLayout.sectors[1].center;
      const onExitLane = firstExit[0] === 0 ? Math.abs(child.position.x) < 10 : Math.abs(child.position.z) < 10;
      if (this.type === 'hive' && onExitLane && (child.geometry === this.geometries.get('hive-column') || child.geometry === this.geometries.get('spore'))) { child.visible = false; continue; }
      firstDetails.add(child);
    }
    this.root.add(firstDetails); this.sectorVisuals.set('insertion', firstDetails);
    // Coastal insertion maps (e.g. Val Verde beach landing) tint the rear half
    // of the tessellated Y0 ground smoothly from warm coastal sand into jungle earth.
    if (this.battlefieldLayout.coastalInsertion && this.battlefieldLayout.sectors.length >= 2) {
      const groundMesh = this.root.getObjectByName('detail-tessellated-ground');
      const posAttr = groundMesh?.geometry?.attributes?.position;
      const colAttr = groundMesh?.geometry?.attributes?.color;
      if (posAttr && colAttr) {
        const s0 = this.battlefieldLayout.sectors[0].center, s1 = this.battlefieldLayout.sectors[1].center;
        const dx = s1[0] - s0[0], dz = s1[1] - s0[1];
        const coastX = Math.abs(dx) >= Math.abs(dz) ? -Math.sign(dx || 1) : 0;
        const coastZ = Math.abs(dx) >= Math.abs(dz) ? 0 : -Math.sign(dz || 1);
        const half = Math.max(1, this.halfSize);
        for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i), z = posAttr.getZ(i);
          const towardShore = (x * coastX + z * coastZ) / half; // -1 inland .. +1 beach edge
          const sandMix = THREE.MathUtils.smoothstep(towardShore + Math.sin((x + z) * 0.08) * 0.14, -0.25, 0.72);
          const base = colAttr.getX(i);
          const r = THREE.MathUtils.lerp(base * 0.94, base * 1.32, sandMix);
          const g = THREE.MathUtils.lerp(base * 0.98, base * 1.21, sandMix);
          const b = THREE.MathUtils.lerp(base * 0.86, base * 0.92, sandMix);
          colAttr.setXYZ(i, r, g, b);
        }
        colAttr.needsUpdate = true;
      }
    }
    for (const sector of this.battlefieldLayout.sectors) {
      if (sector.id !== 'insertion') {
        const roomFloor = this.geometry(`battlefield-room-${sector.id}-${sector.index}`, () => buildPolygonalSectorFloorGeometry(sector));
        const floor = this.mesh(roomFloor, this.floorMat, [sector.center[0], 0, sector.center[1]]);
        floor.name = `battlefield-floor-${sector.id}`; floor.castShadow = false;
        const details = new THREE.Group(); details.name = `sector-${sector.id}-details`; this.root.add(details);
        this.sectorVisuals.set(sector.id, details);
        const architecture = buildBattlefieldSectorDetails(this, sector, details);
        this.buildSectorLandmarks(sector, details, architecture?.userData.landmarks);
      }
      const marker = new THREE.Group(); marker.position.set(sector.objective.position[0], 0, sector.objective.position[1]);
      marker.name = `battlefield-objective-${sector.id}`;
      const ring = this.mesh(this.geometry('battlefield-objective-ring', () => { const geometry = new THREE.RingGeometry(2.5, 2.8, 40); geometry.rotateX(-Math.PI / 2); return geometry; }), this.trimMat, [0, 0.035, 0], [1, 1, 1], marker);
      ring.castShadow = false;
      if (sector.objective.type === 'interact') {
        this.relayVisuals.set(sector.id, buildBattlefieldRelay(this, sector, marker));
      } else if (sector.objective.type !== 'boss') {
        // A boss stands on its own objective; posts there would cut through its body (AUD-066).
        if (!placeDecor(this, 'beacon', [-1, 1].map(side => ({ position: [side * 2.9, 0, 0] })), marker, { lampColor: this.trimMat.color })) for (const side of [-1, 1]) this.box(this.trimMat, [side * 2.9, 1.8, 0], [0.16, 3.6, 0.16], marker);
      }
      this.root.add(marker); this.objectiveMarkers.set(sector.id, marker);
    }
    for (const corridor of this.battlefieldLayout.corridors) {
      const width = corridor.bounds.maxX - corridor.bounds.minX, depth = corridor.bounds.maxZ - corridor.bounds.minZ;
      const geometry = this.geometry(`battlefield-floor-${corridor.id}`, () => {
        const bridge = this.battlefieldLayout.tacticalBridges.find(bridge => bridge.corridorId === corridor.id);
        let geometry;
        if (bridge) {
          const along = bridge.axis === 'x' ? 0 : 1, middle = bridge.center[along] - corridor.center[along], length = along === 0 ? width : depth;
          const pieces = [];
          for (const [start, end] of [[-length / 2, middle - bridge.halfSpan], [middle + bridge.halfSpan, length / 2]]) {
            const plane = new THREE.PlaneGeometry(along === 0 ? end - start : width, along === 1 ? end - start : depth); plane.rotateX(-Math.PI / 2);
            plane.translate(along === 0 ? (start + end) / 2 : 0, 0, along === 1 ? (start + end) / 2 : 0); pieces.push(plane);
          }
          geometry = mergeGeometries(pieces, false); pieces.forEach(piece => piece.dispose()); geometry.userData.bridgeGap = bridge.id;
          projectGroundUV(geometry);
          geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: geometry.attributes.position.count * 3 }, () => 1), 3));
        } else if (this.organic) {
          // Organic worn forest trail blends its irregular edges into the terrain
          // instead of stamping a stark rectangular hallway plank across the jungle.
          const trailWidth = corridor.axis === 'x' ? depth : width;
          const trailLength = corridor.axis === 'x' ? width : depth;
          geometry = wornTrailGeometry(trailWidth, trailLength, this.trailEdgeColor());
          if (corridor.axis === 'x') geometry.rotateY(Math.PI / 2);
          projectGroundUV(geometry);
        } else {
          geometry = new THREE.PlaneGeometry(width, depth); geometry.rotateX(-Math.PI / 2);
          projectGroundUV(geometry);
          geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: geometry.attributes.position.count * 3 }, () => 1), 3));
        }
        return geometry;
      });
      const floor = this.mesh(geometry, this.pathMat, [corridor.center[0], 0.012, corridor.center[1]]);
      floor.name = corridor.id; floor.castShadow = false;
      this.corridorVisuals.set(corridor.id, buildBattlefieldCorridorDetails(this, corridor, this.root));
    }
    this.buildBattlefieldWalls(levelConfig);
    this.buildBattlefieldHorizonLandscape(levelConfig);
    const sealMat = this.material('battlefield-seal', { color: 0xf58b57, emissive: 0xc34918, emissiveIntensity: 0.75, roughness: 0.4, metalness: 0.25, transparent: true, opacity: 0.72, depthWrite: false, surface: 'metal' });
    for (const gate of this.battlefieldLayout.gates) {
      this.buildDiegeticGate(gate, this.battlefieldLayout.corridorWidth / 2, sealMat);
    }
    for (const spec of this.battlefieldLayout.tacticalBridges) this.tacticalBridges.set(spec.id, new TacticalBridge(this, spec));
    this.galleries = buildGalleries(this, levelConfig);
    this.setActiveSector(this.battlefieldLayout.entrySectorId);
  }

  buildSectorLandmarks(sector, parent, reservedSites = []) {
    const [cx, cz] = sector.center, entries = [];
    const b = sector.bounds, hw = (b.maxX - b.minX) * 0.5, hd = (b.maxZ - b.minZ) * 0.5, cut = sector.cornerCut ?? 0;
    const insideRoom = (x, z, r = 0) =>
      x >= b.minX + r + 5 && x <= b.maxX - r - 5 &&
      z >= b.minZ + r + 5 && z <= b.maxZ - r - 5 &&
      Math.abs(x - cx) + Math.abs(z - cz) <= hw + hd - cut - r - 4;
    const reserved = (x, z, radius = 0) => !insideRoom(x, z, radius) || reservedSites.some(site => Math.hypot(x - cx - site.x, z - cz - site.z) < site.radius + radius + 1);
    const addBatch = (name, geometry, material, placements, shadows = true) => {
      if (!placements.length) return null;
      const mesh = new THREE.InstancedMesh(geometry, material, placements.length), dummy = new THREE.Object3D();
      placements.forEach((entry, index) => { dummy.position.set(...entry.position); dummy.scale.set(...(entry.scale ?? [1, 1, 1])); dummy.rotation.set(0, entry.yaw ?? 0, 0); dummy.updateMatrix(); mesh.setMatrixAt(index, dummy.matrix); });
      mesh.name = `battlefield-${sector.id}-${name}`; mesh.castShadow = shadows; mesh.receiveShadow = true; parent.add(mesh); return mesh;
    };
    if (this.organic) {
      const innerTrees = this.type === 'jungle' ? 10 : 14;
      for (let index = 0; index < innerTrees; index++) {
        const angle = index / innerTrees * Math.PI * 2 + sector.index * 0.41, radius = 42 + (index % 3) * 5;
        const x = cx + Math.cos(angle) * radius, z = cz + Math.sin(angle) * radius;
        if (Math.abs(x - cx) < 12 || Math.abs(z - cz) < 12) continue;
        const scale = 0.8 + (index % 4) * 0.09;
        if (reserved(x, z, 1.05 * scale)) continue;
        entries.push({ position: [x, 0, z], scale: [scale, scale, scale], yaw: angle }); this.addCollider(x, z, 1.05 * scale, 11 * scale);
      }
      addBatch('tree-trunks', this.geometries.get('tree-wood-sculpt'), this.materials.get('bark'), entries);
      addBatch('canopies', this.geometries.get('canopy-sculpt'), this.materials.get('leaf'), entries);
      const ferns = [];
      const fernCount = this.type === 'jungle' ? 24 : 45;
      for (let index = 0; index < fernCount; index++) {
        const angle = index * 2.399963, radius = 34 + index % 5 * 4;
        const x = cx + Math.cos(angle) * radius, z = cz + Math.sin(angle) * radius;
        if (Math.abs(x - cx) < 11 || Math.abs(z - cz) < 11) continue;
        if (reserved(x, z, 0.8)) continue;
        ferns.push({ position: [x, 0, z], scale: [0.8, 0.8, 0.8], yaw: angle });
      }
      addBatch('undergrowth', this.geometries.get('fern-sculpt'), this.materials.get('undergrowth'), ferns, false);
      const rocks = [];
      for (const [x, z] of [[-32, -34], [35, 32], [-43, 27], [30, -43]]) {
        if (reserved(cx + x, cz + z, 2.3)) continue;
        rocks.push({ position: [cx + x, 1.4, cz + z], scale: [2.3, 1.8, 2.4], yaw: sector.index }); this.addCollider(cx + x, cz + z, 2.3, 3.5);
      }
      addBatch('weathered-cover', this.geometries.get('rock-hd'), this.materials.get('rock'), rocks);
      if (sector.narrative?.waterBed) {
        const streamMat = this.material('river-ford-water', {
          color: 0x2a6972, emissive: 0x0c2c33, emissiveIntensity: 0.22,
          roughness: 0.16, metalness: 0.28, transparent: true, opacity: 0.72, depthWrite: false, surface: 'stone'
        });
        const streamGeo = this.geometry(`river-ford-${sector.id}`, () => {
          const g = new THREE.PlaneGeometry(Math.min(hw * 1.45, 76), 14, 10, 2);
          g.rotateX(-Math.PI / 2);
          const pos = g.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i), z = pos.getZ(i);
            pos.setZ(i, z + Math.sin(x * 0.12) * 2.6);
          }
          g.computeVertexNormals();
          return g;
        });
        const ford = this.mesh(streamGeo, streamMat, [cx, 0.016, cz], [1, 1, 1], parent);
        ford.name = `battlefield-${sector.id}-river-ford`;
        ford.castShadow = false;
      }
    } else {
      const blocks = [], accents = [];
      for (const [x, z] of [[-35, -35], [35, -35], [-35, 35], [35, 35]]) {
        if (reserved(cx + x, cz + z, Math.hypot(this.type === 'temple' ? 2.5 : 4.5, 3))) continue;
        const height = this.type === 'temple' ? 5.5 : this.type === 'hive' ? 5.8 : this.type === 'desert' ? 4.4 : this.type === 'city' ? 4.2 : 3.1;
        blocks.push({ position: [cx + x, height / 2, cz + z], scale: [this.type === 'temple' ? 5 : this.type === 'desert' ? 7.5 : 9, height, this.type === 'desert' ? 7 : 6], yaw: this.type === 'desert' ? sector.index * 0.35 : 0 });
        if (this.type !== 'desert') accents.push({ position: [cx + x, height + 0.08, cz + z], scale: [7, 0.15, 0.25] });
        this.addBoxCollider(cx + x, cz + z, this.type === 'temple' ? 2.5 : this.type === 'desert' ? 3.75 : 4.5, this.type === 'desert' ? 3.5 : 3, height);
      }
      const sculpted = { temple: 'bunker_temple', hive: 'bunker_hive', desert: 'bunker_desert', city: 'bunker_city', rooftop: 'bunker_city', station: 'bunker_station' }[this.type];
      if (!placeDecor(this, sculpted, blocks.map(({ position: [x, , z], yaw }) => ({ position: [x, 0, z], yaw })), parent, { cap: this.groundLook === 'snow' ? 'snow' : null, label: `battlefield-${sector.id}-bunkers` })) {
      addBatch('fortified-cover', this.geometry('beveled-box', beveledBlockGeometry), this.wallMat, blocks);
      if (accents.length) addBatch('cover-trim', this.geometry('beveled-box', beveledBlockGeometry), this.trimMat, accents, false);
      }
      const landmarkGeometry = this.type === 'temple' ? this.geometry('obelisk', () => erodedObeliskGeometry()) : this.type === 'hive' ? this.geometry('hive-column', () => resinColumnGeometry()) : this.type === 'desert' ? this.geometry('desert-spire', () => new THREE.CylinderGeometry(1.1, 2.2, 6.4, 7)) : null;
      if (landmarkGeometry) {
        const pillars = [[-48, -40], [48, 40], [-48, 40], [48, -40]]
          .filter(([x, z]) => insideRoom(cx + x, cz + z, 2.5))
          .map(([x, z]) => ({ position: [cx + x, 4, cz + z], yaw: sector.index * 0.3 }));
        addBatch('landmarks', landmarkGeometry, this.wallMat, pillars);
      } else if (reservedSites.length < 4) {
        const panels = [];
        for (let index = 0; index < 16; index++) {
          const x = (index % 4 - 1.5) * 22, z = index < 8 ? -Math.min(53, hd - 8) : Math.min(53, hd - 8);
          if (insideRoom(cx + x, cz + z, 4.5)) panels.push({ position: [cx + x, 0.024, cz + z], scale: [9, 0.025, 0.08] });
        }
        addBatch('floor-panel-seams', this.geometry('beveled-box', beveledBlockGeometry), this.darkMat, panels, false);
      }
    }
    // The new occupied sites already provide taller landmarks and ground
    // markings. Avoid retaining four extra legacy mast draws per territory.
    if (reservedSites.length >= 4) return;
    // Distinct raised flag towers identify each territory from its approach.
    for (const side of [-1, 1]) {
      if (reserved(cx + side * 24, cz - 46, 1.4)) continue;
      this.box(this.wallMat, [cx + side * 24, 3, cz - 46], [1.1, 6, 1.1], parent);
      this.box(this.trimMat, [cx + side * 24, 5.6, cz - 46], [2.8, 0.55 + sector.index * 0.14, 0.25], parent);
    }
  }

  /**
   * Builds a biome-diegetic tactical barricade gate (felled jungle timber
   * roadblock, desert rockslide, hive resin membrane, carved obsidian monolith,
   * urban steel roadblock, or pressurized station bulkhead) with <= 3 draws.
   */
  buildDiegeticGate(gate, doorHalf, sealMat) {
    const frame = new THREE.Group();
    frame.name = gate.id;
    frame.position.set(gate.center[0], 0, gate.center[1]);
    if (gate.axis === 'x') frame.rotation.y = Math.PI / 2;
    const panel = new THREE.Group();
    panel.name = `${gate.id}-seal`;
    frame.add(panel);

    const mergeByMaterial = (parent, material, suffix) => {
      const sources = parent.children.filter(child => child.isMesh && child.material === material);
      if (!sources.length) return;
      const pieces = sources.map(child => {
        child.updateMatrix();
        const g = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
        if (g.attributes.color) g.deleteAttribute('color');
        g.applyMatrix4(child.matrix);
        return g;
      });
      const geometry = this.geometry(`${gate.id}-${suffix}`, () => mergeGeometries(pieces, false));
      pieces.forEach(piece => piece.dispose());
      sources.forEach(child => child.removeFromParent());
      const mesh = this.mesh(geometry, material, [0, 0, 0], [1, 1, 1], parent);
      mesh.name = `${gate.id}-${suffix}`;
    };

    const cylGeo = this.geometry('gate-log-cyl', () => new THREE.CylinderGeometry(0.5, 0.56, 1, 8));
    const rockGeo = this.geometry('gate-rock-chunk', () => new THREE.OctahedronGeometry(1, 1));
    let gateStyle = 'pressurized-airlock-bulkhead';

    if (this.organic) {
      // Natural jungle / forest trail choke: gnarled flanking root-trunks + felled
      // timber logs & lashed guerrilla wooden cheval-de-frise (ZERO sci-fi doors!).
      gateStyle = 'felled-timber-barricade';
      const barkMat = this.materials.get('bark') ?? this.material('gate-timber-bark', { color: 0x6c5b46, roughness: 0.95, surface: 'bark' });
      const flareMat = this.material('gate-jungle-flare', { color: 0xd99b4e, emissive: 0x9c5518, emissiveIntensity: 0.42, roughness: 0.55, surface: 'wood' });
      for (const side of [-1, 1]) {
        const post = this.mesh(cylGeo, barkMat, [side * (doorHalf + 0.9), 2.8, 0], [1.6, 5.8, 1.6], frame);
        post.rotation.z = side * -0.07;
        const root = this.mesh(rockGeo, barkMat, [side * (doorHalf + 0.6), 0.75, 0.4], [1.45, 0.95, 1.4], frame);
        root.rotation.y = side * 0.6;
        this.box(flareMat, [side * (doorHalf + 0.4), 3.6, -0.9], [0.24, 0.42, 0.24], frame);
      }
      // Stacked felled ancient trunks + slanted sharpened timber stakes across the path
      for (const [y, z, tilt, rad] of [[0.78, 0, 0.04, 1.45], [1.85, 0.35, -0.05, 1.2], [2.75, -0.25, 0.03, 1.05]]) {
        const log = this.mesh(cylGeo, barkMat, [0, y, z], [rad, doorHalf * 2.08, rad], panel);
        log.rotation.z = Math.PI / 2 + tilt;
      }
      for (let stake = -3; stake <= 3; stake++) {
        const p = this.mesh(cylGeo, barkMat, [stake * (doorHalf * 0.27), 1.65, stake % 2 ? -0.45 : 0.45], [0.28, 3.8, 0.28], panel);
        p.rotation.x = stake % 2 ? 0.42 : -0.42;
        p.rotation.z = (stake % 3 - 1) * 0.14;
      }
      this.box(flareMat, [0, 2.9, -0.65], [doorHalf * 1.4, 0.14, 0.14], panel);
      mergeByMaterial(frame, barkMat, 'frame');
      mergeByMaterial(frame, flareMat, 'trim');
      mergeByMaterial(panel, barkMat, 'seal');
      mergeByMaterial(panel, flareMat, 'ribs');
    } else if (this.type === 'desert') {
      gateStyle = 'canyon-rockslide-barricade';
      for (const side of [-1, 1]) {
        const spire = this.mesh(cylGeo, this.wallMat, [side * (doorHalf + 1.1), 3.3, 0], [2.1, 6.6, 2.2], frame);
        spire.rotation.z = side * -0.05;
        this.box(this.trimMat, [side * (doorHalf + 0.4), 3.6, -1.15], [0.28, 1.8, 0.14], frame);
      }
      for (let i = -3; i <= 3; i++) {
        const rock = this.mesh(rockGeo, this.wallMat, [i * (doorHalf * 0.27), 1.3 + (Math.abs(i) % 2) * 0.7, (i % 2) * 0.35], [2.1, 1.65 + (i % 2) * 0.45, 1.85], panel);
        rock.rotation.set(i * 0.3, i * 0.8, 0.1);
      }
      this.box(this.trimMat, [0, 2.6, -0.8], [doorHalf * 1.75, 0.22, 0.22], panel);
      mergeByMaterial(frame, this.wallMat, 'frame');
      mergeByMaterial(frame, this.trimMat, 'trim');
      mergeByMaterial(panel, this.wallMat, 'seal');
      mergeByMaterial(panel, this.trimMat, 'ribs');
    } else if (this.type === 'hive') {
      gateStyle = 'chitin-resin-membrane';
      const hiveMembraneMat = this.material('battlefield-hive-membrane', {
        color: 0x5d4473, emissive: 0x3b2452, emissiveIntensity: 0.65,
        roughness: 0.35, metalness: 0.18, transparent: true, opacity: 0.78, depthWrite: false, surface: 'chitin'
      });
      for (const side of [-1, 1]) {
        const col = this.mesh(cylGeo, this.wallMat, [side * (doorHalf + 0.9), 4.6, 0], [1.9, 9.2, 2.1], frame);
        col.rotation.z = side * 0.08;
        this.box(this.trimMat, [side * (doorHalf + 0.4), 4.8, -1.05], [0.25, 6.8, 0.14], frame);
      }
      this.box(this.wallMat, [0, 9.4, 0], [doorHalf * 2 + 2.8, 1.3, 2.4], frame);
      this.box(hiveMembraneMat, [0, 4.5, 0], [doorHalf * 2, 9.0, 0.35], panel);
      for (let rib = -3; rib <= 3; rib++) {
        const strand = this.mesh(cylGeo, this.trimMat, [rib * 2.2, 4.5, -0.22], [0.16, 9.0, 0.16], panel);
        strand.rotation.z = (rib % 2 ? 1 : -1) * 0.26;
      }
      mergeByMaterial(frame, this.wallMat, 'frame');
      mergeByMaterial(frame, this.trimMat, 'trim');
      mergeByMaterial(panel, this.trimMat, 'ribs');
    } else if (this.type === 'temple') {
      gateStyle = 'obsidian-glyph-monolith';
      for (const side of [-1, 1]) {
        this.box(this.wallMat, [side * (doorHalf + 1.1), 4.8, 0], [2.4, 9.6, 3.2], frame);
        this.box(this.trimMat, [side * (doorHalf + 1.1), 4.8, -1.65], [0.32, 7.6, 0.12], frame);
      }
      this.box(this.wallMat, [0, 9.9, 0], [doorHalf * 2 + 4.8, 1.5, 3.4], frame);
      this.box(this.wallMat, [0, 4.4, 0], [doorHalf * 2, 8.8, 0.72], panel);
      for (let glyph = -3; glyph <= 3; glyph++) {
        this.box(this.trimMat, [glyph * 2.3, 4.4, -0.4], [0.16, 6.8, 0.08], panel);
      }
      mergeByMaterial(frame, this.wallMat, 'frame');
      mergeByMaterial(frame, this.trimMat, 'trim');
      mergeByMaterial(panel, this.trimMat, 'ribs');
    } else if (this.type === 'city' || this.type === 'rooftop') {
      gateStyle = 'tactical-roadblock-barricade';
      for (const side of [-1, 1]) {
        this.box(this.wallMat, [side * (doorHalf + 0.9), 2.3, 0], [1.6, 4.6, 2.2], frame);
        this.box(this.trimMat, [side * (doorHalf + 0.9), 3.9, -1.15], [0.65, 0.32, 0.14], frame);
      }
      this.box(this.wallMat, [0, 1.75, 0], [doorHalf * 2, 3.5, 0.65], panel);
      for (let bar = -3; bar <= 3; bar++) {
        this.box(this.trimMat, [bar * 2.5, 2.75, -0.38], [1.1, 0.28, 0.08], panel);
      }
      mergeByMaterial(frame, this.wallMat, 'frame');
      mergeByMaterial(frame, this.trimMat, 'trim');
      mergeByMaterial(panel, this.trimMat, 'ribs');
    } else {
      for (const side of [-1, 1]) {
        this.box(this.wallMat, [side * (doorHalf + 1), 6, 0], [2, 12, 3], frame);
        this.box(this.trimMat, [side * (doorHalf + 1), 6.4, -1.56], [0.35, 8.8, 0.12], frame);
      }
      this.box(this.wallMat, [0, 12, 0], [doorHalf * 2 + 4, 1.4, 3], frame);
      this.box(sealMat, [0, 5.65, 0], [doorHalf * 2, 11.3, 0.35], panel);
      for (let bar = -3; bar <= 3; bar++) this.box(this.trimMat, [bar * 2.4, 5.65, -0.23], [0.06, 10.8, 0.05], panel);
      mergeByMaterial(frame, this.wallMat, 'frame');
      mergeByMaterial(frame, this.trimMat, 'trim');
      mergeByMaterial(panel, this.trimMat, 'ribs');
    }

    frame.userData.gateStyle = gateStyle;
    // Gate barriers remain effective during jumps and skimmer movement.
    const collider = { x: gate.center[0], z: gate.center[1], halfWidth: gate.axis === 'x' ? 1 : doorHalf, halfDepth: gate.axis === 'z' ? 1 : doorHalf, height: Infinity, rotation: 0, gateId: gate.id };
    this.colliders.push(collider);
    this.root.add(frame);
    this.gateVisuals.set(gate.id, { frame, panel, collider });
  }

  buildBattlefieldWalls(levelConfig = {}) {
    return buildDiegeticBattlefieldWalls(this, levelConfig);
  }

  /**
   * Builds a biome- and weather-matched distant landscape ring & outer terrain
   * skirt strictly outside the 6-sector battlefield bounding box so looking
   * beyond perimeter walls or corridors never reveals bare empty void.
   */
  buildBattlefieldHorizonLandscape(levelConfig = {}) {
    if (!this.battlefieldLayout?.sectors?.length) return null;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const rect of [...this.battlefieldLayout.sectors.map(s => s.bounds), ...this.battlefieldLayout.corridors.map(c => c.bounds)]) {
      minX = Math.min(minX, rect.minX);
      maxX = Math.max(maxX, rect.maxX);
      minZ = Math.min(minZ, rect.minZ);
      maxZ = Math.max(maxZ, rect.maxZ);
    }
    this.battlefieldOuterBounds = Object.freeze({ minX, maxX, minZ, maxZ });
    const horizonGroup = new THREE.Group();
    horizonGroup.name = 'detail-battlefield-horizon-landscape';
    horizonGroup.userData.environmentDetail = true;
    horizonGroup.userData.outsidePlayableBounds = true;

    const weather = levelConfig.weather ?? 'none';
    const isSnow = weather === 'snow';
    const isVolcanic = weather === 'ash' || /lava|caldera|hish_prime/i.test(levelConfig.id ?? '');
    const isUrban = this.type === 'city' || this.type === 'rooftop';
    const isDesert = this.type === 'desert';
    const isHive = this.type === 'hive';
    const isStation = this.type === 'station';

    const baseFloorHex = levelConfig.floorColor ?? this.floorMat?.color?.getHex?.() ?? 0x26322b;
    const skirtColor = new THREE.Color(baseFloorHex).multiplyScalar(isSnow ? 1.05 : isVolcanic ? 0.65 : this.organic ? 0.88 : 0.8);
    const skirtMat = this.material('battlefield-outer-skirt', {
      color: skirtColor.getHex(),
      roughness: isUrban || isStation ? 0.68 : 0.96,
      metalness: isStation ? 0.32 : isUrban ? 0.14 : 0.02,
      surface: isStation ? 'metal' : (isDesert || this.type === 'temple' ? 'stone' : isHive ? 'chitin' : 'soil'),
      repeat: [1, 1]
    });

    const spanX = maxX - minX, spanZ = maxZ - minZ;
    const centerX = (minX + maxX) * 0.5, centerZ = (minZ + maxZ) * 0.5;
    const apron = 240;
    const skirtPieces = [];
    const pushApron = (w, d, cx, cz, y = -0.05) => {
      if (w <= 0.5 || d <= 0.5) return;
      const plane = new THREE.PlaneGeometry(w, d, 2, 2);
      plane.rotateX(-Math.PI / 2);
      plane.translate(cx, y, cz);
      projectGroundUV(plane, 5);
      skirtPieces.push(plane);
    };
    // 4 non-overlapping outer aprons outside [minX, maxX] x [minZ, maxZ]
    pushApron(spanX + apron * 2, apron, centerX, minZ - apron * 0.5, -0.05);
    pushApron(spanX + apron * 2, apron, centerX, maxZ + apron * 0.5, -0.05);
    pushApron(apron, spanZ, minX - apron * 0.5, centerZ, -0.05);
    pushApron(apron, spanZ, maxX + apron * 0.5, centerZ, -0.05);
    // Seamless continuous world terrain between sectors (only recessing to -8.2m
    // strictly underneath an authored tactical bridge chasm so zones never look
    // like disconnected platforms floating over an abyss).
    const bridges = this.battlefieldLayout.tacticalBridges ?? [];
    const bMinX = minX - 12, bMaxX = maxX + 12, bMinZ = minZ - 12, bMaxZ = maxZ + 12;
    if (!bridges.length) {
      pushApron(bMaxX - bMinX, bMaxZ - bMinZ, (bMinX + bMaxX) * 0.5, (bMinZ + bMaxZ) * 0.5, -0.045);
    } else {
      const bridge = bridges[0];
      const gx = bridge.axis === 'x' ? bridge.halfSpan + 2 : bridge.halfWidth + 2;
      const gz = bridge.axis === 'z' ? bridge.halfSpan + 2 : bridge.halfWidth + 2;
      const gMinX = THREE.MathUtils.clamp(bridge.center[0] - gx, bMinX, bMaxX);
      const gMaxX = THREE.MathUtils.clamp(bridge.center[0] + gx, bMinX, bMaxX);
      const gMinZ = THREE.MathUtils.clamp(bridge.center[1] - gz, bMinZ, bMaxZ);
      const gMaxZ = THREE.MathUtils.clamp(bridge.center[1] + gz, bMinZ, bMaxZ);
      pushApron(bMaxX - bMinX, gMinZ - bMinZ, (bMinX + bMaxX) * 0.5, (bMinZ + gMinZ) * 0.5, -0.045);
      pushApron(bMaxX - bMinX, bMaxZ - gMaxZ, (bMinX + bMaxX) * 0.5, (gMaxZ + bMaxZ) * 0.5, -0.045);
      pushApron(gMinX - bMinX, gMaxZ - gMinZ, (bMinX + gMinX) * 0.5, (gMinZ + gMaxZ) * 0.5, -0.045);
      pushApron(bMaxX - gMaxX, gMaxZ - gMinZ, (gMaxX + bMaxX) * 0.5, (gMinZ + gMaxZ) * 0.5, -0.045);
      pushApron(gMaxX - gMinX + 8, gMaxZ - gMinZ + 8, (gMinX + gMaxX) * 0.5, (gMinZ + gMaxZ) * 0.5, -8.2);
    }
    const skirtGeo = this.geometry('battlefield-outer-skirt-geo', () => mergeGeometries(skirtPieces, false));
    skirtPieces.forEach(p => p.dispose());
    const skirtMesh = this.mesh(skirtGeo, skirtMat, [0, 0, 0], [1, 1, 1], horizonGroup);
    skirtMesh.name = 'detail-battlefield-outer-skirt';
    skirtMesh.userData.seamlessContinuousTerrain = true;
    skirtMesh.castShadow = false;

    const silhouetteHex = isSnow ? 0x6f8498
      : isVolcanic ? 0x2b1c1c
      : isDesert ? 0x8b6747
      : isUrban ? 0x26313c
      : isHive ? 0x352a40
      : isStation ? 0x3c4c57
      : this.organic ? 0x2a3b2c : 0x48555c;
    const silhouetteMat = this.material('battlefield-horizon-mass', {
      color: silhouetteHex,
      roughness: isStation || isUrban ? 0.58 : 0.94,
      metalness: isStation ? 0.55 : isUrban ? 0.28 : 0.04,
      surface: isStation || isUrban ? 'metal' : isHive ? 'chitin' : 'stone'
    });
    if (this.organic && !isSnow && !silhouetteMat.userData.leaves) { leafClusters(silhouetteMat, { size: 5.5, ragged: .4 }); silhouetteMat.userData.leaves = true; }
    const accentHex = isVolcanic ? 0xff5a22
      : isSnow ? 0x8ad4ff
      : isUrban ? (levelConfig.accentColor ?? 0xf5b856)
      : (levelConfig.accentColor ?? 0x58c8b6);
    const accentMat = this.material('battlefield-horizon-accent', {
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: isVolcanic ? 0.95 : isUrban || isStation ? 0.65 : 0.32,
      roughness: 0.45,
      metalness: 0.25
    });

    const silhouettes = [];
    const accents = [];
    let coastDirX = 0, coastDirZ = 0;
    if (this.battlefieldLayout.coastalInsertion && this.battlefieldLayout.sectors.length >= 2) {
      const s0 = this.battlefieldLayout.sectors[0].center, s1 = this.battlefieldLayout.sectors[1].center;
      const dx = s1[0] - s0[0], dz = s1[1] - s0[1];
      if (Math.abs(dx) >= Math.abs(dz)) coastDirX = -Math.sign(dx || 1);
      else coastDirZ = -Math.sign(dz || 1);
    }
    const addPerimeterRing = (countPerSide, minMargin, maxMargin, heightRange, widthRange, depthRange) => {
      const sides = [
        { axis: 'x', fixed: minZ, dirZ: -1, dirX: 0, start: minX - 40, end: maxX + 40 },
        { axis: 'x', fixed: maxZ, dirZ: 1, dirX: 0, start: minX - 40, end: maxX + 40 },
        { axis: 'z', fixed: minX, dirX: -1, dirZ: 0, start: minZ - 40, end: maxZ + 40 },
        { axis: 'z', fixed: maxX, dirX: 1, dirZ: 0, start: minZ - 40, end: maxZ + 40 }
      ];
      for (let s = 0; s < sides.length; s++) {
        const side = sides[s];
        const isOceanSide = (coastDirX !== 0 && side.dirX === coastDirX) || (coastDirZ !== 0 && side.dirZ === coastDirZ);
        for (let i = 0; i < countPerSide; i++) {
          // Leave the central coastal bay open to the sea; frame only distant outer headlands
          if (isOceanSide && i >= 2 && i <= countPerSide - 3) continue;
          const t = (i + 0.5) / countPerSide;
          const jitter = (this.random() - 0.5) * 18;
          const along = side.start + (side.end - side.start) * t + jitter;
          const margin = (isOceanSide ? minMargin + 75 : minMargin) + this.random() * (maxMargin - minMargin);
          const x = side.axis === 'x' ? along : side.fixed + side.dirX * margin;
          const z = side.axis === 'z' ? along : side.fixed + side.dirZ * margin;
          const w = widthRange[0] + this.random() * (widthRange[1] - widthRange[0]);
          const d = depthRange[0] + this.random() * (depthRange[1] - depthRange[0]);
          const h = heightRange[0] + this.random() * (heightRange[1] - heightRange[0]);
          const yaw = (isUrban || isStation) ? (side.axis === 'x' ? 0 : Math.PI / 2) : this.random() * Math.PI;
          silhouettes.push({ position: [x, h * 0.5 - 1.5, z], scale: [w, h, d], yaw });
          if (isUrban || isStation || isVolcanic || (isHive && i % 2 === 0)) {
            const bandY = isVolcanic ? 1.8 + this.random() * 5 : h * (0.55 + this.random() * 0.25);
            accents.push({
              position: [x - side.dirX * (w * 0.48), bandY, z - side.dirZ * (d * 0.48)],
              scale: [isUrban || isStation ? w * 0.72 : w * 0.45, isVolcanic ? 1.2 : 0.75, isUrban || isStation ? 0.55 : d * 0.35],
              yaw
            });
          }
        }
      }
    };

    if (isUrban) {
      addPerimeterRing(14, 34, 96, [24, 68], [14, 26], [14, 26]);
    } else if (isDesert) {
      addPerimeterRing(12, 38, 108, [16, 44], [24, 52], [20, 42]);
    } else if (isStation) {
      addPerimeterRing(11, 36, 98, [18, 52], [12, 24], [10, 22]);
    } else if (isHive) {
      addPerimeterRing(13, 34, 94, [20, 56], [8, 16], [8, 16]);
    } else if (this.organic) {
      addPerimeterRing(14, 34, 104, [18, 48], [20, 46], [20, 44]);
      // Fill non-playable inter-sector exterior pockets with forest hills so the
      // jungle/forest reads as a single continuous wilderness between all clearings.
      const playableRects = [
        ...this.battlefieldLayout.sectors.map(s => s.bounds),
        ...this.battlefieldLayout.corridors.map(c => c.bounds)
      ];
      const pad = 28;
      for (let gx = minX + 36; gx <= maxX - 36; gx += 68) {
        for (let gz = minZ + 36; gz <= maxZ - 36; gz += 68) {
          const px = gx + (this.random() - 0.5) * 16;
          const pz = gz + (this.random() - 0.5) * 16;
          const insideAny = playableRects.some(r => px >= r.minX - pad && px <= r.maxX + pad && pz >= r.minZ - pad && pz <= r.maxZ + pad);
          if (insideAny) continue;
          const w = 22 + this.random() * 18, d = 22 + this.random() * 18, h = 14 + this.random() * 18;
          silhouettes.push({ position: [px, h * 0.5 - 1.5, pz], scale: [w, h, d], yaw: this.random() * Math.PI });
        }
      }
    } else {
      // Temple / volcanic / glacial sanctuary ridges + ziggurat silhouettes
      addPerimeterRing(12, 38, 108, [22, 58], [22, 48], [22, 46]);
    }

    const massKind = isUrban || isStation ? 'tower' : isDesert ? 'mesa' : isHive ? 'spire' : this.organic ? 'hill' : 'ridge';
    if (massKind === 'tower' && !silhouetteMat.userData.windows) {
      silhouetteMat.userData.windows = true;
      lightWindows(silhouetteMat, accentHex, isStation ? { storey: 4.6, bay: 5.2, lit: 0.22, strength: 0.7 } : { storey: 2.9, bay: 1.7, lit: 0.3 });
    }

    const buildInstanced = (name, geo, mat, list) => {
      if (!list.length) return null;
      const inst = new THREE.InstancedMesh(geo, mat, list.length);
      inst.name = name;
      inst.castShadow = false;
      inst.receiveShadow = false;
      const dummy = new THREE.Object3D();
      list.forEach((entry, idx) => {
        dummy.position.set(...entry.position);
        dummy.scale.set(...entry.scale);
        dummy.rotation.set(0, entry.yaw ?? 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      horizonGroup.add(inst);
      return inst;
    };

    for (let variant = 0; variant < HORIZON_VARIANTS; variant++) buildInstanced(variant ? `detail-battlefield-horizon-silhouettes-${variant}` : 'detail-battlefield-horizon-silhouettes',
      this.geometry(`horizon-${massKind}-${variant}`, () => horizonGeometry(massKind, variant)), silhouetteMat, silhouettes.filter((_, index) => index % HORIZON_VARIANTS === variant));
    if (accents.length) {
      buildInstanced('detail-battlefield-horizon-accents', this.geometry('horizon-accent-geo', () => new THREE.BoxGeometry(1, 1, 1)), accentMat, accents);
    }

    this.root.add(horizonGroup);
    return horizonGroup;
  }

  getSectorAt(position) {
    return this.battlefieldLayout?.sectors.find(sector => pointInBattlefieldRect(position, sector.bounds)) ?? null;
  }

  isGateOpen(id) { return this.openGates.has(id); }

  openGate(id) {
    const visual = this.gateVisuals.get(id);
    if (!visual || this.openGates.has(id)) return false;
    this.navigation.gridCache.clear(); this.navigation.actorPaths = new WeakMap();
    this.openGates.add(id); this._battlefieldRectsCache = null; visual.panel.visible = false;
    this.colliders = this.colliders.filter(collider => collider !== visual.collider);
    const gate = this.battlefieldLayout.gates.find(item => item.id === id);
    if (!this.battlefieldLayout.strategicMode) this.completeSector(gate.from);
    return true;
  }

  closeGate(id) {
    const visual = this.gateVisuals.get(id);
    if (!visual || !this.openGates.has(id)) return false;
    this.navigation.gridCache.clear(); this.navigation.actorPaths = new WeakMap();
    this.openGates.delete(id); this._battlefieldRectsCache = null; visual.panel.visible = true;
    if (!this.colliders.includes(visual.collider)) this.colliders.push(visual.collider);
    return true;
  }

  setGateOpen(id, open) { return open ? this.openGate(id) : this.closeGate(id); }

  setOperationRouteOpen(routeId, open) {
    const route = this.battlefieldLayout?.strategicRoutes.find(route => route.id === routeId);
    if (!route || (open && !this.isTacticalRouteAvailable(routeId))) return false;
    for (const gateId of route.physicalGateIds) this.setGateOpen(gateId, open);
    route.open = !!open;
    return true;
  }

  completeSector(id) {
    const marker = this.objectiveMarkers.get(id);
    if (!marker || this.completedSectors.has(id)) return false;
    this.completedSectors.add(id); marker.userData.completed = true;
    this.relayVisuals.get(id)?.setState('secured', 1);
    const completed = this.material('battlefield-completed', { color: 0x76e3b6, emissive: 0x2abf8b, emissiveIntensity: 0.65, roughness: 0.4, metalness: 0.3, surface: 'metal' });
    marker.traverse(node => { if (node.isMesh && node.material === this.trimMat) node.material = completed; });
    marker.visible = true; return true;
  }

  setActiveSector(id) {
    if (!this.battlefieldLayout?.sectors.some(sector => sector.id === id)) return false;
    this.activeSectorId = id;
    const active = this.battlefieldLayout.sectors.find(sector => sector.id === id);
    this.updateBattlefieldVisibility([{ x: active.center[0], z: active.center[1] }]);
    for (const [sectorId, marker] of this.objectiveMarkers) marker.visible = sectorId === id || this.completedSectors.has(sectorId);
    return true;
  }

  updateBattlefieldObjectives(progression, delta = 0) {
    if (!progression) return;
    for (const [id, relay] of this.relayVisuals) {
      const state = progression.getSectorState(id);
      const sector = this.battlefieldLayout.sectors.find(item => item.id === id);
      const phase = state?.completed ? 'secured' : id !== progression.currentSector?.id ? 'dormant'
        : state?.interacted && sector.objective.defenseTarget ? 'counterattack' : 'awaiting-activation';
      relay.setState(phase, state?.completed ? 1 : (state?.defenseKills ?? 0) / (sector.objective.defenseTarget ?? 1));
      if (id === progression.currentSector?.id) relay.update(delta);
    }
  }

  updateBattlefieldVisibility(players) {
    if (!this.battlefieldLayout) return;
    const positions = (Array.isArray(players) ? players : [players]).map(player => player?.position ?? player).filter(position => Number.isFinite(position?.x) && Number.isFinite(position?.z));
    if (!positions.length) return;
    updatePerimeter(this, positions); updateGalleryDetail(this, positions); updateRoadStops(this, positions); updateReferenceInterest(this, positions); synchronizeReferenceLandmarks(this); updateReferenceContacts(this);
    for (const sector of this.battlefieldLayout.sectors) {
      const group = this.sectorVisuals.get(sector.id);
      if (group) group.visible = positions.some(position => Math.hypot(position.x - sector.center[0], position.z - sector.center[1]) < 116);
    }
    for (const gate of this.battlefieldLayout.gates) {
      const visual = this.gateVisuals.get(gate.id);
      if (visual) visual.frame.visible = positions.some(position => Math.hypot(position.x - gate.center[0], position.z - gate.center[1]) < 155);
    }
    for (const corridor of this.battlefieldLayout.corridors) {
      const group = this.corridorVisuals.get(corridor.id);
      if (group) group.visible = positions.some(position => Math.hypot(position.x - corridor.center[0], position.z - corridor.center[1]) < 130);
    }
    this.worldStreaming?.update(positions);
  }

  getWorldStreamingStats() { return this.worldStreaming?.getStats() ?? null; }

  accessibleBattlefieldRects() {
    if (this._battlefieldRectsCache) return this._battlefieldRectsCache;
    const layout = this.battlefieldLayout;
    if (!layout) return null;
    if (layout.strategicMode) return this._battlefieldRectsCache = [...layout.sectors.map(sector => sector.bounds), ...layout.corridors.map(corridor => corridor.bounds)];
    const reachable = new Set([layout.entrySectorId]);
    for (let pass = 0; pass < layout.sectors.length; pass++) {
      for (const gate of layout.gates) if (this.openGates.has(gate.id)) {
        if (reachable.has(gate.from)) reachable.add(gate.to);
        if (reachable.has(gate.to)) reachable.add(gate.from);
      }
    }
    const rectangles = layout.sectors.filter(sector => reachable.has(sector.id)).map(sector => sector.bounds);
    for (const corridor of layout.corridors) {
      const fromReachable = reachable.has(corridor.from), toReachable = reachable.has(corridor.to);
      if (fromReachable && toReachable) rectangles.push(corridor.bounds);
      else if (fromReachable || toReachable) {
        const origin = layout.sectors.find(sector => sector.id === (fromReachable ? corridor.from : corridor.to));
        const half = { ...corridor.bounds };
        if (corridor.axis === 'x') half[origin.center[0] < corridor.center[0] ? 'maxX' : 'minX'] = corridor.center[0];
        else half[origin.center[1] < corridor.center[1] ? 'maxZ' : 'minZ'] = corridor.center[1];
        rectangles.push(half);
      }
    }
    this._battlefieldRectsCache = rectangles;
    return rectangles;
  }

  projectToBattlefield(position, radius) {
    const rectangles = this.accessibleBattlefieldRects();
    if (!rectangles) return false;
    if (rectangles.some(bounds => pointInBattlefieldRect(position, bounds, radius))) return true;
    let distance = Infinity, nearestX = position.x, nearestZ = position.z;
    for (const bounds of rectangles) {
      const x = THREE.MathUtils.clamp(position.x, bounds.minX + radius, bounds.maxX - radius);
      const z = THREE.MathUtils.clamp(position.z, bounds.minZ + radius, bounds.maxZ - radius);
      const candidate = (position.x - x) ** 2 + (position.z - z) ** 2;
      if (candidate < distance) { distance = candidate; nearestX = x; nearestZ = z; }
    }
    position.x = nearestX; position.z = nearestZ; return true;
  }

  getSpawnPoint(sectorId, index = 0, playerPosition = null, distance = 30) {
    const sector = this.battlefieldLayout?.sectors.find(item => item.id === sectorId);
    if (!sector) return new THREE.Vector3(0, 0, -30);
    const players = Array.isArray(playerPosition) ? playerPosition : playerPosition ? [playerPosition] : [];
    const spacing = Math.max(24, Math.min(48, Number.isFinite(distance) ? distance : 30));
    let best = null, bestDistance = -Infinity;
    const clear = position => this.colliders.every(collider => {
      if (collider.enabled === false || collider.solid === false || collider.baseY > 1.7 || (typeof collider.isCollisionActive === 'function' && !collider.isCollisionActive())) return true;
      const dx = position.x - collider.x, dz = position.z - collider.z;
      if (collider.halfWidth == null) return Math.hypot(dx, dz) >= collider.radius + 2.2;
      const cosine = Math.cos(collider.rotation), sine = Math.sin(collider.rotation);
      const x = dx * cosine - dz * sine, z = dx * sine + dz * cosine;
      return Math.hypot(x - THREE.MathUtils.clamp(x, -collider.halfWidth, collider.halfWidth), z - THREE.MathUtils.clamp(z, -collider.halfDepth, collider.halfDepth)) >= 2.2;
    });
    for (let attempt = 0; attempt < 48; attempt++) {
      const angle = (index * 2.399963 + attempt * 0.618034) % (Math.PI * 2);
      const origin = players[0] ?? { x: sector.center[0], z: sector.center[1] };
      const candidate = new THREE.Vector3(THREE.MathUtils.clamp(origin.x + Math.cos(angle) * (spacing + attempt % 3 * 5), sector.bounds.minX + 7, sector.bounds.maxX - 7), 0, THREE.MathUtils.clamp(origin.z + Math.sin(angle) * (spacing + attempt % 3 * 5), sector.bounds.minZ + 7, sector.bounds.maxZ - 7));
      if (!clear(candidate) || quietArrivalPocket(sector, candidate, 2.2)) continue;
      const nearest = players.length ? Math.min(...players.map(player => Math.hypot(candidate.x - player.x, candidate.z - player.z))) : Math.hypot(candidate.x - sector.center[0], candidate.z - sector.center[1]);
      if (nearest > bestDistance) { best = candidate; bestDistance = nearest; }
      if (nearest >= spacing) return candidate;
    }
    return best ?? new THREE.Vector3(sector.center[0], 0, sector.center[1]);
  }

  groundRing(radius, width, material, y = 0.025) {
    const geometry = this.geometry(`ring-${radius}-${width}`, () => {
      const isTrail = this.organic && material === this.pathMat;
      const ring = new THREE.RingGeometry(radius, radius + width, isTrail ? 160 : 80, isTrail ? 5 : 1);
      ring.rotateX(-Math.PI / 2);
      if (isTrail) weatherGroundRing(ring, this.trailEdgeColor());
      return projectGroundUV(ring);
    });
    const ring = this.mesh(geometry, material, [0, y, 0]);
    ring.name = `detail-world-tiled-ring-${radius}`;
    ring.castShadow = false;
    return ring;
  }

  trailEdgeColor() {
    // The same soil map and metre UV phase lets the trail edge blend into the
    // terrain by color, without an alpha decal or extra per-route texture.
    const floor = this.floorMat.color, path = this.pathMat.color;
    return new THREE.Color(floor.r / Math.max(0.001, path.r), floor.g / Math.max(0.001, path.g), floor.b / Math.max(0.001, path.b)).multiplyScalar(0.86);
  }

  buildRoutes() {
    // Open crossing and a 7 m circulation loop; marks stay flat and never obstruct movement.
    for (const [name, width, depth, y] of [['route-ns', 11, this.halfSize * 2, 0.015], ['route-ew', this.halfSize * 2, 11, 0.02]]) {
      const geometry = this.geometry(name, () => {
        const plane = this.organic
          ? wornTrailGeometry(11, this.halfSize * 2, this.trailEdgeColor())
          : new THREE.PlaneGeometry(width, depth);
        if (this.organic && width > depth) plane.rotateY(Math.PI / 2);
        else if (!this.organic) plane.rotateX(-Math.PI / 2);
        return projectGroundUV(plane);
      });
      const route = this.mesh(geometry, this.pathMat, [0, y, 0]);
      route.name = `detail-world-tiled-${name}`;
      route.castShadow = false;
    }
    if (this.halfSize > 34) {
      this.groundRing(24.5, 7, this.pathMat, 0.027);
    }
    this.groundRing(9.4, 0.2, this.trimMat, 0.04);
    if (!this.organic && this.halfSize > 34) {
      this.groundRing(24.5, 0.12, this.trimMat, 0.045);
      this.groundRing(31.4, 0.1, this.trimMat, 0.045);
    }

    for (let direction = 0; direction < 4; direction++) {
      const angle = direction * Math.PI / 2;
      for (let distance = 15; distance < this.halfSize - 4; distance += this.organic ? 16 : 8) {
        const x = Math.sin(angle) * distance;
        const z = Math.cos(angle) * distance;
        const strip = this.box(this.trimMat, [x, 0.045, z], [this.organic ? 0.65 : 1.2, 0.04, this.organic ? 0.085 : 0.16]);
        strip.rotation.y = angle;
        strip.castShadow = false;
      }
      // Distinctive paired navigation posts at the four entrances to the outer route.
      if (this.halfSize > 50) {
        for (const side of [-1, 1]) {
          const x = Math.sin(angle) * 46 + Math.cos(angle) * side * 6.3;
          const z = Math.cos(angle) * 46 - Math.sin(angle) * side * 6.3;
          this.box(this.wallMat, [x, 1.3, z], [0.65, 2.6, 0.65]);
          this.box(this.trimMat, [x, 2.45, z], [0.72, 0.18, 0.72]);
        }
      }
    }
    // A low compass landing pad marks the spawn without creating a collision.
    // The separate textured cap is the only top face; a second cap just below
    // it causes depth fighting when the arena is viewed from a distance.
    const disc = this.geometry('landing', () => new THREE.CylinderGeometry(8.9, 8.9, 0.08, 64, 1, true));
    const support = this.mesh(disc, this.darkMat, [0, 0.04, 0]);
    support.name = 'detail-landing-pad-support';
    support.castShadow = false;
    const capGeometry = this.geometry('landing-cap', () => {
      const cap = new THREE.CircleGeometry(8.9, 64);
      cap.rotateX(-Math.PI / 2);
      return projectGroundUV(cap);
    });
    const cap = this.mesh(capGeometry, this.landingMat, [0, 0.081, 0]);
    cap.name = 'detail-world-tiled-landing-cap';
    cap.castShadow = false;
    // Raised rim, seam lines and fasteners make the insertion disc a fabricated
    // structure rather than a perfect circle of featureless brown ground.
    this.groundRing(8.85, 0.23, this.darkMat, 0.087);
    const bolts = new THREE.InstancedMesh(this.geometry('landing-bolts', () => new THREE.SphereGeometry(0.055, 7, 5)), this.landingMat, 48);
    const seams = new THREE.InstancedMesh(this.geometry('landing-joint', () => new THREE.BoxGeometry(1, 1, 1)), this.darkMat, 12);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 48; i++) {
      const angle = i / 48 * Math.PI * 2;
      dummy.position.set(Math.sin(angle) * 8.55, 0.091, Math.cos(angle) * 8.55);
      dummy.scale.set(1, 0.4, 1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); bolts.setMatrixAt(i, dummy.matrix);
      if (i % 4 === 0) {
        dummy.position.set(Math.sin(angle) * 5.8, 0.084, Math.cos(angle) * 5.8);
        dummy.scale.set(0.025, 0.012, 5.8); dummy.rotation.set(0, angle, 0); dummy.updateMatrix(); seams.setMatrixAt(i / 4, dummy.matrix);
      }
    }
    bolts.name = 'detail-landing-fasteners'; seams.name = 'detail-landing-panel-seams';
    bolts.receiveShadow = seams.receiveShadow = true;
    this.root.add(bolts, seams);
    for (const side of [-1, 1]) this.box(this.trimMat, [side * 4.6, 0.1, 0], [0.18, 0.05, 5.3]);
    this.box(this.trimMat, [0, 0.1, 0], [9.2, 0.05, 0.18]);
  }

  buildBoundary() {
    if (this.organic) {
      const bank = this.mesh(this.geometry('natural-boundary-bank', () => naturalBoundaryGeometry(this.halfSize)), this.floorMat);
      bank.name = 'detail-natural-forest-bank';
      const rock = this.material('boundary-rock', { color: 0x647268, roughness: 0.95, surface: 'stone' });
      const boulders = new THREE.InstancedMesh(this.geometry('boundary-boulders', () => {
        // The same sculpted boulder form is reused outside the playable bounds.
        const geometry = new THREE.SphereGeometry(1, 18, 12);
        const position = geometry.attributes.position;
        for (let i = 0; i < position.count; i++) {
          const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
          const wear = 1 + Math.sin(x * 3 + z * 4) * 0.14 + Math.cos(y * 4 - x * 3) * 0.08;
          position.setXYZ(i, x * wear, Math.max(-0.6, y * wear), z * wear);
        }
        geometry.computeVertexNormals(); return geometry;
      }), rock, 24);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 24; i++) {
        const side = Math.floor(i / 6), angle = side * Math.PI / 2;
        const lateral = (i % 6 - 2.5) * 21 + Math.sin(i * 2.4) * 2;
        const outward = this.halfSize + 3.8 + i % 3 * 0.8;
        dummy.position.set(Math.sin(angle) * outward + Math.cos(angle) * lateral, 0.5, Math.cos(angle) * outward - Math.sin(angle) * lateral);
        dummy.scale.set(1.5 + i % 3 * 0.35, 0.95 + i % 4 * 0.18, 1.4 + i % 2 * 0.55);
        dummy.rotation.set(0.1 * Math.sin(i), i * 2.4, 0.08 * Math.cos(i)); dummy.updateMatrix(); boulders.setMatrixAt(i, dummy.matrix);
      }
      boulders.name = 'detail-natural-boundary-boulders';
      boulders.castShadow = true; boulders.receiveShadow = true;
      this.root.add(boulders);
      return;
    }
    const extent = this.halfSize + 1;
    const height = this.type === 'station' ? 5.4 : this.type === 'temple' ? 4.4 : 1.65;
    for (const sign of [-1, 1]) {
      this.box(this.wallMat, [0, height / 2, sign * extent], [extent * 2, height, 1.2]);
      this.box(this.wallMat, [sign * extent, height / 2, 0], [1.2, height, extent * 2]);
      this.box(this.trimMat, [0, height - 0.08, sign * extent], [extent * 2, 0.1, 0.12]);
      this.box(this.trimMat, [sign * extent, height - 0.08, 0], [0.12, 0.1, extent * 2]);
    }
    for (let side = 0; side < 4; side++) {
      const angle = side * Math.PI / 2;
      for (let coordinate = -56; coordinate <= 56; coordinate += 16) {
        if (Math.abs(coordinate) > this.halfSize - 6) continue;
        const x = Math.sin(angle) * extent + Math.cos(angle) * coordinate;
        const z = Math.cos(angle) * extent - Math.sin(angle) * coordinate;
        this.box(this.wallMat, [x, height / 2 + 0.3, z], [2.2, height + 0.6, 2.2]);
        this.box(this.trimMat, [x, height + 0.65, z], [0.45, 0.35, 0.45]);
      }
    }
  }

  addCollider(x, z, radius, height) {
    this.colliders.push({ x, z, radius, height });
  }

  addBoxCollider(x, z, halfWidth, halfDepth, height, rotation = 0) {
    this.colliders.push({ x, z, halfWidth, halfDepth, height, rotation });
  }

  buildForest(tropical) {
    buildDetailedForest(this, tropical);
    if (tropical) {
      // Abandoned field camp, outside the central and circular paths.
      for (const x of [-41, 41]) {
        const tent = this.mesh(this.geometry('tent', () => new THREE.CylinderGeometry(0, 5, 4.5, 4)), this.pathMat, [x, 2.25, -43], [1.4, 1, 1]);
        tent.rotation.y = Math.PI / 4;
        this.addCollider(x, -43, 4.8, 4.5);
        this.box(this.trimMat, [x, 0.16, -36], [7, 0.1, 0.3]);
      }
    } else {
      const tower = new THREE.Group(); tower.position.set(-46, 0, -45); this.root.add(tower);
      for (const x of [-3, 3]) for (const z of [-3, 3]) this.box(this.darkMat, [x, 4.2, z], [0.5, 8.4, 0.5], tower);
      this.box(this.wallMat, [0, 7.4, 0], [8, 0.5, 8], tower);
      this.box(this.trimMat, [0, 7.8, -3.8], [7, 0.16, 0.16], tower);
      this.box(this.wallMat, [0, 10, 0], [9, 0.4, 9], tower);
      for (const x of [-3, 3]) for (const z of [-3, 3]) this.addCollider(-46 + x, -45 + z, 0.4, 10);
    }
  }

  buildTemple() {
    const stone = this.material('stone', { color: 0x78899c, roughness: 0.87, metalness: 0.15 });
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const sx = quadrant % 2 ? 1 : -1;
      const sz = quadrant < 2 ? -1 : 1;
      const x = sx * 37, z = sz * 37;
      for (let step = 0; step < 3; step++) this.box(this.wallMat, [x, 0.25 + step * 0.4, z], [8 - step * 1.7, 0.5, 8 - step * 1.7]);
      const obelisk = this.mesh(this.geometry('obelisk', () => erodedObeliskGeometry()), stone, [x, 5, z]);
      obelisk.rotation.y = Math.PI / 4;
      this.addBoxCollider(x, z, 4, 4, 1.4);
      this.addCollider(x, z, 2, 9.25);
      for (let glyph = 0; glyph < 5; glyph++) {
        this.box(this.trimMat, [x, 2.4 + glyph * 0.85, z + (sz < 0 ? 1.5 : -1.5)], [0.8 - (glyph % 2) * 0.3, 0.15, 0.12]);
      }
      // Low tablets frame each diagonal route without enclosing it.
      const tablet = this.box(stone, [sx * 52, 1.2, sz * 18], [6, 2.4, 3]);
      tablet.rotation.y = sx * sz * 0.35;
      this.addBoxCollider(sx * 52, sz * 18, 3, 1.5, 2.4, sx * sz * 0.35);
    }
    for (const x of [-47, 47]) {
      this.box(this.wallMat, [x, 0.35, 0], [12, 0.5, 11]);

    }
    this.groundRing(14, 0.18, this.wallMat, 0.035);
    for (let i = 0; i < 24; i++) {
      const angle = i / 24 * Math.PI * 2;
      const glyph = this.box(this.trimMat, [Math.sin(angle) * 16, 0.06, Math.cos(angle) * 16], [0.24, 0.04, i % 3 === 0 ? 1.6 : 0.7]);
      glyph.rotation.y = angle;
    }
  }

  buildHive() {
    const resin = this.material('resin', { color: 0x4b3c57, roughness: 0.4, metalness: 0.42 });
    const bone = this.material('hive-bone', { color: 0x6f597a, roughness: 0.66, metalness: 0.2 });
    const ribGeo = this.geometry('rib', () => new THREE.TorusGeometry(7.4, 0.45, 12, 48, Math.PI));
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const sx = quadrant % 2 ? 1 : -1, sz = quadrant < 2 ? -1 : 1;
      const x = sx * 38, z = sz * 38;
      for (let i = 0; i < 3; i++) {
        const rib = this.mesh(ribGeo, i % 2 ? bone : resin, [x + (i - 1) * 4, 0.3, z]);
        rib.rotation.y = Math.PI / 2;
        for (const side of [-1, 1]) this.addCollider(x + (i - 1) * 4, z + side * 7.4, 0.6, 1.2);
      }
      // Grouped nests stay away from insertion and the circulation loop.
      for (let i = 0; i < 5; i++) {
        const angle = i / 5 * Math.PI * 2;
        const eggX = x + Math.cos(angle) * 3.2, eggZ = z + Math.sin(angle) * 3.2;
        this.addCollider(eggX, eggZ, 0.9, 2.55); // The sculpted eggs are batched by EnvironmentDetails.
      }
      for (let root = 0; root < 3; root++) {
        const strand = this.box(resin, [sx * (38 + root * 3), 0.25, sz * 51], [0.7, 0.5, 18]);
        strand.rotation.y = sx * sz * 0.25;
      }
    }
    for (let i = 0; i < 16; i++) {
      const angle = i / 16 * Math.PI * 2;
      const radius = 58;
      this.mesh(this.geometry('hive-column', () => resinColumnGeometry()), resin, [Math.sin(angle) * radius, 4, Math.cos(angle) * radius]);
      this.mesh(this.geometry('spore', () => new THREE.SphereGeometry(0.35, 6, 5)), this.trimMat, [Math.sin(angle) * radius, 6.5, Math.cos(angle) * radius]);
    }
  }

  buildRooftop() {
    const metal = this.material('roof-metal', { color: 0x5c6771, roughness: 0.55, metalness: 0.7 });
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const sx = quadrant % 2 ? 1 : -1, sz = quadrant < 2 ? -1 : 1;
      const x = sx * 38, z = sz * 38;
      if (!placeDecor(this, 'bunker_city', [{ position: [x, 0, z], scale: [1, .86, 1] }], this.root)) {
        this.box(metal, [x, 1.8, z], [9, 3.6, 6]);
        for (let i = -2; i <= 2; i++) this.box(this.darkMat, [x + i * 1.4, 3.66, z], [0.65, 0.08, 4.8]);
        this.box(this.trimMat, [x, 1.7, z + (sz < 0 ? 3.04 : -3.04)], [7.7, 0.15, 0.08]);
      }
      this.addBoxCollider(x, z, 4.5, 3, 3.6);
      for (let i = 0; i < 3; i++) this.box(this.pathMat, [sx * (47 + i * 3), 0.075, sz * 15], [0.9, 0.04, 7]);
    }
    // Instanced distant architecture never obstructs the playable roof.
    const skyline = new THREE.InstancedMesh(this.geometry('beveled-box', beveledBlockGeometry), this.wallMat, 32);
    this.skylineBuildings = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 32; i++) {
      const side = Math.floor(i / 8), angle = side * Math.PI / 2;
      const lateral = (i % 8 - 3.5) * 19;
      const radius = 88 + this.random() * 25;
      const x = Math.sin(angle) * radius + Math.cos(angle) * lateral;
      const z = Math.cos(angle) * radius - Math.sin(angle) * lateral;
      const height = 9 + this.random() * 24;
      dummy.position.set(x, height / 2 - 10, z);
      dummy.scale.set(10, height, 12);
      dummy.updateMatrix(); skyline.setMatrixAt(i, dummy.matrix);
      this.skylineBuildings.push({ x, z, height, side });
    }
    skyline.name = 'detail-city-skyline';
    this.root.add(skyline);
  }

  buildCity() {
    const concrete = this.material('city-concrete', { color: this.wallMat.color.getHex(), roughness: 0.78, metalness: 0.14, surface: 'stone' });
    const facadeDark = this.material('city-glass', { color: 0x1a2834, emissive: 0x0c1a24, emissiveIntensity: 0.25, roughness: 0.24, metalness: 0.65 });
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const sx = quadrant % 2 ? 1 : -1, sz = quadrant < 2 ? -1 : 1;
      const x = sx * 38, z = sz * 38;
      // Stepped urban building corner & street barricade
      if (!placeDecor(this, 'bunker_city', [{ position: [x, 0, z], scale: [1.06, 1.22, 1.2] }], this.root)) {
        this.box(concrete, [x, 2.6, z], [9.6, 5.2, 7.2]);
        this.box(facadeDark, [x, 2.8, z + (sz < 0 ? 3.64 : -3.64)], [7.8, 2.2, 0.12]);
        this.box(this.trimMat, [x, 4.95, z + (sz < 0 ? 3.66 : -3.66)], [8.6, 0.22, 0.14]);
        this.box(this.darkMat, [x, 5.3, z], [10.0, 0.22, 7.6]);
      }
      this.addBoxCollider(x, z, 4.8, 3.6, 5.2);
      // Street Jersey barriers along urban crosswalk approach
      const bx = sx * 48, bz = sz * 18;
      this.box(concrete, [bx, 0.7, bz], [6.4, 1.4, 1.4]);
      this.box(this.trimMat, [bx, 1.44, bz], [6.0, 0.08, 0.35]);
      this.addBoxCollider(bx, bz, 3.2, 0.7, 1.4);
      // Streetlamp pylon
      const lx = sx * 24, lz = sz * 24;
      this.box(this.darkMat, [lx, 3.4, lz], [0.32, 6.8, 0.32]);
      this.box(this.trimMat, [lx - sx * 0.7, 6.6, lz], [1.6, 0.18, 0.36]);
      this.addCollider(lx, lz, 0.32, 6.8);
    }
    // Road lane markings along urban avenues
    for (let offset = -54; offset <= 54; offset += 12) {
      if (Math.abs(offset) < 12) continue;
      this.box(this.trimMat, [0, 0.026, offset], [0.22, 0.02, 4.8]).castShadow = false;
      this.box(this.trimMat, [offset, 0.026, 0], [4.8, 0.02, 0.22]).castShadow = false;
    }
  }

  buildDesert() {
    const sandstone = this.material('desert-sandstone', { color: this.wallMat.color.getHex(), roughness: 0.94, metalness: 0.02, surface: 'stone' });
    const outcrop = this.material('desert-outcrop', { color: new THREE.Color(this.wallMat.color.getHex()).multiplyScalar(0.84).getHex(), roughness: 0.96, metalness: 0.02, surface: 'stone' });
    const mesaGeo = this.geometry('desert-mesa-cover', () => new THREE.CylinderGeometry(2.6, 4.2, 4.8, 7));
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const sx = quadrant % 2 ? 1 : -1, sz = quadrant < 2 ? -1 : 1;
      const x = sx * 38, z = sz * 38;
      // Stepped sandstone mesa + weathered wind-cut ledge
      const mesa = this.mesh(mesaGeo, sandstone, [x, 2.4, z]);
      mesa.rotation.y = quadrant * 0.85;
      mesa.name = 'detail-desert-mesa';
      this.addCollider(x, z, 3.8, 4.8);
      // Secondary desert rock rib providing flanking cover
      const rx = sx * 49, rz = sz * 21;
      const rib = this.box(outcrop, [rx, 1.35, rz], [6.6, 2.7, 3.4]);
      rib.rotation.y = sx * sz * 0.42;
      rib.name = 'detail-desert-ridge';
      this.addBoxCollider(rx, rz, 3.3, 1.7, 2.7, sx * sz * 0.42);
    }
    // Scattered arid boulders outside central lanes
    const boulderGeo = this.geometry('desert-boulder', () => new THREE.DodecahedronGeometry(1.5, 1));
    for (let i = 0; i < 14; i++) {
      const [bx, bz] = this.pointInQuadrant(i, 19, 57);
      const s = 0.75 + this.random() * 0.85;
      const rock = this.mesh(boulderGeo, outcrop, [bx, s * 0.75, bz], [s * 1.35, s * 0.85, s]);
      rock.rotation.y = this.random() * Math.PI * 2;
      rock.name = 'detail-desert-boulder';
      this.addCollider(bx, bz, s * 1.35, s * 1.6);
    }
  }

  buildStation() {
    const shell = this.material('station-shell', { color: 0x758894, roughness: 0.55, metalness: 0.65 });
    const glass = this.material('lab-glass', { color: 0x1f6684, emissive: 0x10425b, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.6 });
    const compactHull = this.halfSize <= 25;
    if (!compactHull) {
      for (let quadrant = 0; quadrant < 4; quadrant++) {
        const sx = quadrant % 2 ? 1 : -1, sz = quadrant < 2 ? -1 : 1;
        const x = sx * 38, z = sz * 38;
        if (!placeDecor(this, 'bunker_station', [{ position: [x, 0, z], scale: [1.05, 1.08, 1.4] }], this.root)) {
          this.box(shell, [x, 1.5, z], [9, 3, 8]);
          this.box(this.darkMat, [x, 3.05, z], [9.5, 0.18, 8.5]);
          this.box(glass, [x, 1.8, z + (sz < 0 ? 4.05 : -4.05)], [7.8, 1.4, 0.08]);
          this.box(this.trimMat, [x, 3.15, z], [9.4, 0.12, 0.16]);
        }
        this.addBoxCollider(x, z, 4.75, 4.25, 3.3);
        for (let i = 0; i < 3; i++) {
          const cx = sx * (50 + i * 3.2), cz = sz * 19;
          this.mesh(this.geometry('cryo', () => new THREE.CapsuleGeometry(0.9, 1.2, 8, 20)), shell, [cx, 1.5, cz]);
          this.box(this.trimMat, [cx, 1.7, cz - sz * 0.92], [0.35, 1.4, 0.12]);
          this.addCollider(cx, cz, 1.0, 3);
        }
      }
      for (const x of [-21, 21]) {
        for (const z of [-60, 60]) {
          this.box(shell, [x, 4, z], [2, 8, 3]);
          this.box(this.trimMat, [x, 5.7, z + (z < 0 ? 1.55 : -1.55)], [0.35, 3.8, 0.1]);
        }
      }
    }
    // Floor seams read as panels rather than a featureless plane.
    const seamSpan = compactHull ? Math.max(12, (this.halfSize - 2) * 2) : 126;
    const seamLimit = compactHull ? Math.floor((this.halfSize - 4) / 6) * 6 : 60;
    const seamStep = compactHull ? 6 : 12;
    for (let offset = -seamLimit; offset <= seamLimit; offset += seamStep) {
      this.box(this.darkMat, [offset, 0.025, 0], [0.06, 0.025, seamSpan]);
      this.box(this.darkMat, [0, 0.027, offset], [seamSpan, 0.025, 0.06]);
    }
  }

  // Lightweight local steering for existing seek-based AI. It slides around a
  // convex prop instead of continually walking into it; it is not a navmesh.
  resolveAgentMovement(position, target, stepDistance, radius = 0.65, previousPosition = null) {
    if (previousPosition?.isVector3) this.agentMovementOrigins.set(position, previousPosition.clone());
    const currentY = position.y;
    position.y = this.getElevationAt(position.x, position.z, currentY);
    this.resolveAgentMovementXZ(position, target, stepDistance, radius);
    position.y = this.getElevationAt(position.x, position.z, currentY);
    // A layer transition can bring the capsule into a prop that was below its
    // previous collision band (for example the lip of a recessed floor).
    this.resolveMovement(position, radius);
    this.agentMovementOrigins.set(position, position.clone());
    return position;
  }

  /** A target in another room (or outside every room) is reached by the planned route, not a straight seek. */
  _otherRoom(position, target) {
    if (!this.battlefieldLayout) return false;
    const here = this.getSectorAt(position)?.id;
    return !here || here !== this.getSectorAt(target)?.id;
  }

  resolveAgentMovementXZ(position, target, stepDistance, radius = 0.65) {
    const attemptX = position.x, attemptZ = position.z;
    let blocker = null;
    let closest = Infinity;
    // Same broadphase as resolveMovement: only colliders that may overlap the attempted position, in list order.
    const broad = this._colliderBroadphase ??= new ColliderBroadphase();
    if (broad.isStale(this.colliders, this._frameStamp ?? 0)) broad.rebuild(this.colliders, this._frameStamp ?? 0);
    for (const index of broad.query(attemptX, attemptZ, radius + .01)) {
      const collider = this.colliders[index];
      if (collider.enabled === false || collider.solid === false || (typeof collider.isCollisionActive === 'function' && !collider.isCollisionActive())) continue;
      if (position.y > (collider.baseY ?? 0) + collider.height + 0.2 || position.y + 1.4 < (collider.baseY ?? 0)) continue;
      const dx = attemptX - collider.x, dz = attemptZ - collider.z;
      let intersects;
      if (collider.halfWidth != null) {
        const cosine = Math.cos(collider.rotation), sine = Math.sin(collider.rotation);
        const x = dx * cosine - dz * sine, z = dx * sine + dz * cosine;
        const nearestX = THREE.MathUtils.clamp(x, -collider.halfWidth, collider.halfWidth);
        const nearestZ = THREE.MathUtils.clamp(z, -collider.halfDepth, collider.halfDepth);
        intersects = (x - nearestX) ** 2 + (z - nearestZ) ** 2 < radius ** 2;
      } else {
        intersects = dx * dx + dz * dz < (collider.radius + radius) ** 2;
      }
      if (intersects && dx * dx + dz * dz < closest) {
        closest = dx * dx + dz * dz;
        blocker = collider;
      }
    }
    if (target && Number.isFinite(stepDistance) && stepDistance > 0 && (blocker || this.acidTrenches.length || this.navigation.actorPaths.has(position) || this.navigation.nearTrafficCorridor(position) || referenceAccessWaypoint(this, position, target) || this._otherRoom(position, target))) {
      // The seek caller has already advanced once toward its target. Recover
      // that origin, then consume this step along the persistent planned path.
      const direction = new THREE.Vector3(target.x - attemptX, 0, target.z - attemptZ).normalize();
      const previous = this.agentMovementOrigins.get(position);
      if (previous && Math.hypot(previous.x - attemptX, previous.z - attemptZ) <= Math.max(.2, stepDistance * 2.1) && Math.abs(previous.y - position.y) < 1) position.copy(previous);
      else position.set(attemptX - direction.x * stepDistance, position.y, attemptZ - direction.z * stepDistance);
      this.resolveMovement(position, radius);
      const waypoint = this.getNavigationWaypoint(position, target, radius);
      if (waypoint && waypoint.distanceTo(position) > .05) {
        direction.copy(waypoint).sub(position); direction.y = 0;
        position.addScaledVector(direction.normalize(), Math.min(stepDistance, waypoint.distanceTo(position)));
        return this.resolveMovement(position, radius);
      }
    }
    this.resolveMovement(position, radius);
    if (!blocker || !target || !Number.isFinite(stepDistance) || stepDistance <= 0) return position;
    const pushX = position.x - attemptX, pushZ = position.z - attemptZ;
    const pushLength = Math.hypot(pushX, pushZ);
    if (pushLength < 0.00001) return position;
    // Pick a consistent side from the center-to-target ray. Using a face normal
    // alone would reverse direction every frame against a flat wall.
    const turn = (position.x - blocker.x) * (target.z - blocker.z) - (position.z - blocker.z) * (target.x - blocker.x);
    const side = turn < -0.0001 ? -1 : 1;
    const stride = Math.min(stepDistance, 0.8);
    position.x -= pushZ / pushLength * side * stride;
    position.z += pushX / pushLength * side * stride;
    return this.resolveMovement(position, radius);
  }

  getElevationAt(x, z, currentY) {
    for (const bridge of this.tacticalBridges.values()) {
      const height = bridge.elevationAt(x, z);
      if (height !== null) return !bridge.destroyed && Number.isFinite(currentY) && currentY + .65 < height ? -5 : height;
    }
    return referenceWalkElevation(this, x, z, currentY, super.getElevationAt(x, z));
  }

  getPlacementElevationAt(x, z) {
    // Initial placement uses measured floors, not historical nominal heights
    // attached to decorative rooftops without a traversable access route.
    for (const bridge of this.tacticalBridges.values()) {
      const height = bridge.elevationAt(x, z);
      if (height !== null) return height;
    }
    return referenceWalkElevation(this, x, z, undefined, referenceGroundElevation(this, x, z));
  }

  resolveVerticalMovement(position, previousY, bodyHeight = 2.4) {
    if (!Number.isFinite(previousY) || position.y <= previousY || !(bodyHeight > 0)) return { blocked: false };
    const from = position.clone().setY(previousY + bodyHeight), to = position.clone().setY(position.y + bodyHeight);
    let closest = null;
    for (const bridge of this.tacticalBridges.values()) {
      const hit = bridge.traceDeck(from, to); if (hit && (!closest || hit.distance < closest.distance)) closest = hit;
    }
    for (const surface of this.referenceWalkSurfaces) {
      const hit = surface.collider.traceSegment(from, to); if (hit && (!closest || hit.distance < closest.distance)) closest = hit;
    }
    if (!closest) return { blocked: false };
    position.y = Math.min(position.y, closest.point.y - bodyHeight - .025);
    return { blocked: true, point: position.clone(), hitPoint: closest.point, collider: closest.collider };
  }

  traceTacticalDeck(collider, from, to, options) {
    const shape = { ...collider }; delete shape.traceSegment; delete shape.resolveMovement;
    const hit = traceCombatSegment(from, to, [shape], options); if (hit) hit.collider = collider; return hit;
  }

  isTacticalRouteAvailable(routeId) { return ![...this.tacticalBridges.values()].some(bridge => bridge.spec.routeId === routeId && bridge.destroyed); }

  checkTacticalBridgeInteraction(player) { return [...this.tacticalBridges.values()].some(bridge => bridge.interact(player)); }
  getTacticalWorldPrompt(player) {
    const bridge = [...this.tacticalBridges.values()].find(bridge => player?.position && player.position.distanceTo(bridge.consolePosition) < 5);
    return bridge ? (bridge.sabotage ? `${bridge.sabotage.action === 'repair' ? 'Reconstruction' : 'Sabotage'} : ${Math.ceil(bridge.sabotage.remaining)} s` : `E · ${bridge.destroyed ? 'Reconstruire le pont (6 s)' : 'Saboter le pont (3 s)'}`) : null;
  }
  repairTacticalBridge(id) { return this.tacticalBridges.get(id)?.repair() ?? false; }
  damageTacticalBridge(id, amount, cause) { return this.tacticalBridges.get(id)?.damage(amount, cause) ?? false; }
  serializeTacticalWorld() { return { version: 1, bridges: [...this.tacticalBridges.values()].map(bridge => bridge.serialize()) }; }
  restoreTacticalWorld(saved) { if (saved?.version !== 1 || !Array.isArray(saved.bridges)) return false; return saved.bridges.every(state => this.tacticalBridges.get(state.id)?.restore(state)); }
  resolveGroundAgentMovement(position, target, stepDistance, radius = .65) {
    position.y = this.getElevationAt(position.x, position.z, position.y);
    this.resolveAgentMovement(position, target, stepDistance, radius);
    position.y = this.getElevationAt(position.x, position.z, position.y); return position;
  }

  registerReferenceWalkSurface(mesh, specification) { return registerReferenceWalkSurface(this, mesh, specification); }
  getVerticalNavigationTarget(position, target) { return referenceAccessWaypoint(this, position, target); }
  getNavigationWaypoint(position, target, radius = .65) {
    const access = referenceAccessWaypoint(this, position, target);
    // A deck access in another room is reached by the ordinary room-to-room
    // route, gate lanes included; the vertical approach applies on arrival.
    const here = this.getSectorAt(position)?.id, there = access ? this.getSectorAt(access)?.id : null;
    this.navigation.usingVerticalAccess = !!access && (!there || here === there);
    try { return this.navigation.waypoint(position, access ?? target, radius); }
    finally { this.navigation.usingVerticalAccess = false; }
  }

  // Without the broadphase (methods extracted on their own), the full list keeps the same result.
  traceSegment(from, to, options) { return traceCombatSegment(from, to, this._segmentColliders?.(from, to, options) ?? this.colliders, options); }
  hasLineOfSight(from, to, options) { return hasCombatLineOfSight(from, to, this._segmentColliders?.(from, to, options) ?? this.colliders, options); }

  /** Colliders whose outline may touch the segment, in list order (performance pass, 22 Nov 2026). */
  _segmentColliders(from, to, options = {}) {
    const broad = this._colliderBroadphase ??= new ColliderBroadphase();
    if (broad.isStale(this.colliders, this._frameStamp ?? 0)) broad.rebuild(this.colliders, this._frameStamp ?? 0);
    if (typeof broad.queryBox !== 'function' || ![from?.x, from?.z, to?.x, to?.z].every(Number.isFinite)) return this.colliders;
    const pad = (Number.isFinite(options?.radius) ? options.radius : 0) + .01;
    return broad.queryBox(Math.min(from.x, to.x) - pad, Math.max(from.x, to.x) + pad, Math.min(from.z, to.z) - pad, Math.max(from.z, to.z) + pad).map(index => this.colliders[index]);
  }

  // A steep measured stair is traversed in small physical steps; other terrain
  // retains the ordinary player movement path. No hidden ramp is introduced.
  moveMeasuredStairTraversal(position, displacement, delta, radius = .75, bodyHeight = 1.4) {
    return moveMeasuredStairTraversal(this, position, displacement, delta, radius, bodyHeight);
  }

  // Resolve against the visible perimeter and only solid, waist-high props.
  // Called after movement by the game loop; y remains untouched for jump physics.
  resolveKnockback(position, direction, distance, radius = 0.75, bodyHeight = 1.4) {
    if (!position?.isVector3 || !direction || !Number.isFinite(distance) || distance <= 0) return position;
    const dx = Number.isFinite(direction.x) ? direction.x : 0;
    const dz = Number.isFinite(direction.z) ? direction.z : 0;
    const len = Math.hypot(dx, dz);
    if (len < 1e-6) return this.resolveMovement(position, radius, bodyHeight);
    const nx = dx / len, nz = dz / len;
    const steps = Math.max(1, Math.ceil(distance / 1.5));
    const stride = distance / steps;
    for (let s = 0; s < steps; s++) {
      position.x += nx * stride;
      position.z += nz * stride;
      this.resolveMovement(position, radius, bodyHeight);
    }
    return position;
  }

  resolveMovement(position, radius = 0.75, bodyHeight = 1.4) {
    const limit = this.halfSize - radius;
    if (!this.projectToBattlefield(position, radius)) {
      position.x = THREE.MathUtils.clamp(position.x, -limit, limit);
      position.z = THREE.MathUtils.clamp(position.z, -limit, limit);
    }
    // Broadphase (performance pass, 22 Nov 2026): only colliders whose outline may reach the body are
    // tested, in the same ascending order as the full scan; a drift beyond half the slack re-queries.
    const broad = this._colliderBroadphase ??= new ColliderBroadphase(), slack = 6;
    if (broad.isStale(this.colliders, this._frameStamp ?? 0)) broad.rebuild(this.colliders, this._frameStamp ?? 0);
    for (let pass = 0; pass < 2; pass++) {
      let candidates = broad.query(position.x, position.z, radius + slack), previous = -1, anchorX = position.x, anchorZ = position.z;
      for (let k = 0; k < candidates.length; k++) {
        if (Math.abs(position.x - anchorX) > slack / 2 || Math.abs(position.z - anchorZ) > slack / 2) {
          anchorX = position.x; anchorZ = position.z; candidates = broad.query(anchorX, anchorZ, radius + slack, previous); k = -1; continue;
        }
        const collider = this.colliders[previous = candidates[k]];
        if (collider.enabled === false || collider.solid === false || (typeof collider.isCollisionActive === 'function' && !collider.isCollisionActive())) continue;
        // Moving mechanisms can supply their actual shape while retaining a
        // conservative outline for spawn clearance and local AI steering.
        if (typeof collider.resolveMovement === 'function') {
          collider.resolveMovement(position, radius, bodyHeight);
          continue;
        }
      if (position.y > (collider.baseY ?? 0) + collider.height + 0.2 || position.y + bodyHeight < (collider.baseY ?? 0)) continue;
        const dx = position.x - collider.x, dz = position.z - collider.z;
        if (collider.halfWidth != null) {
          // Work in the prop's local space, including rounded outside corners.
          const cosine = Math.cos(collider.rotation), sine = Math.sin(collider.rotation);
          let localX = dx * cosine - dz * sine, localZ = dx * sine + dz * cosine;
          const nearestX = THREE.MathUtils.clamp(localX, -collider.halfWidth, collider.halfWidth);
          const nearestZ = THREE.MathUtils.clamp(localZ, -collider.halfDepth, collider.halfDepth);
          const outsideX = localX - nearestX, outsideZ = localZ - nearestZ;
          const distance = Math.hypot(outsideX, outsideZ);
          if (distance >= radius) continue;
          if (distance > 0.0001) {
            localX = nearestX + outsideX / distance * radius;
            localZ = nearestZ + outsideZ / distance * radius;
          } else if (collider.halfWidth - Math.abs(localX) < collider.halfDepth - Math.abs(localZ)) {
            localX = (localX < 0 ? -1 : 1) * (collider.halfWidth + radius);
          } else {
            localZ = (localZ < 0 ? -1 : 1) * (collider.halfDepth + radius);
          }
          position.x = collider.x + localX * cosine + localZ * sine;
          position.z = collider.z - localX * sine + localZ * cosine;
        } else {
          const distance = Math.hypot(dx, dz);
          const separation = collider.radius + radius;
          if (distance < separation) {
            // Deterministic escape direction avoids NaNs at an exact prop center.
            const nx = distance > 0.0001 ? dx / distance : 1;
            const nz = distance > 0.0001 ? dz / distance : 0;
            position.x = collider.x + nx * separation;
            position.z = collider.z + nz * separation;
          }
        }
      }
    }
    if (!this.projectToBattlefield(position, radius)) {
      position.x = THREE.MathUtils.clamp(position.x, -limit, limit);
      position.z = THREE.MathUtils.clamp(position.z, -limit, limit);
    }
    return position;
  }
}
