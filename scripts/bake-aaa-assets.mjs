import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { resolve } from 'node:path';

// Pure-Node deterministic RGBA PNG encoder (zero external dependencies).
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = deflateSync(raw, { level: 6 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

function hash2(x, y, seed) {
  let n = Math.imul(x ^ seed, 374761393) ^ Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function tileNoise(u, v, cx, cy, seed) {
  const x = u * cx;
  const y = v * cy;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const tx = smooth(x - ix);
  const ty = smooth(y - iy);
  const x0 = ((ix % cx) + cx) % cx;
  const x1 = (x0 + 1) % cx;
  const y0 = ((iy % cy) + cy) % cy;
  const y1 = (y0 + 1) % cy;
  const a = hash2(x0, y0, seed);
  const b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed);
  const d = hash2(x1, y1, seed);
  return lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
}

function fbmTile(u, v, seed) {
  return tileNoise(u, v, 4, 4, seed) * 0.45
    + tileNoise(u, v, 12, 12, seed + 11) * 0.28
    + tileNoise(u, v, 32, 32, seed + 23) * 0.17
    + tileNoise(u, v, 80, 80, seed + 37) * 0.10;
}

function heightToNormalRgba(size, heights, strength = 2.6) {
  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x + size - 1) % size;
      const xp = (x + 1) % size;
      const ym = (y + size - 1) % size;
      const yp = (y + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      out[i] = Math.round(clamp(0.5 - (dx / len) * 0.5) * 255);
      out[i + 1] = Math.round(clamp(0.5 - (dy / len) * 0.5) * 255);
      out[i + 2] = Math.round(clamp(0.5 + (1 / len) * 0.5) * 255);
      out[i + 3] = 255;
    }
  }
  return out;
}

function bakePbrPair(size, name, sampler, normalStrength) {
  const heights = new Float32Array(size * size);
  const albedo = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const { h, r, g, b, a = 1 } = sampler(u, v, x, y);
      heights[y * size + x] = h;
      const i = (y * size + x) * 4;
      albedo[i] = Math.round(clamp(r) * 255);
      albedo[i + 1] = Math.round(clamp(g) * 255);
      albedo[i + 2] = Math.round(clamp(b) * 255);
      albedo[i + 3] = Math.round(clamp(a) * 255);
    }
  }
  const normal = heightToNormalRgba(size, heights, normalStrength);
  writeFileSync(resolve('public/assets/textures', `${name}-albedo.png`), encodePng(size, size, albedo));
  writeFileSync(resolve('public/assets/textures', `${name}-normal.png`), encodePng(size, size, normal));
}

function bakeSprite(size, fileName, drawFn) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const px = drawFn(u, v, x, y, size);
      const i = (y * size + x) * 4;
      rgba[i] = Math.round(clamp(px[0]) * 255);
      rgba[i + 1] = Math.round(clamp(px[1]) * 255);
      rgba[i + 2] = Math.round(clamp(px[2]) * 255);
      rgba[i + 3] = Math.round(clamp(px[3]) * 255);
    }
  }
  writeFileSync(resolve('public/assets/aaa/sprites', fileName), encodePng(size, size, rgba));
}

mkdirSync(resolve('public/assets/textures'), { recursive: true });
mkdirSync(resolve('public/assets/aaa/sprites'), { recursive: true });

// 1. Seamless Biomechanical Xenomorph Hive Resin (512x512 Albedo + Normal)
bakePbrPair(512, 'xeno-hive-resin', (u, v) => {
  const warp = (fbmTile(u, v, 101) - 0.5) * 0.14;
  const ribs = Math.pow(0.5 + 0.5 * Math.sin(TAU * ((u + warp) * 8)), 1.6);
  const tendons = Math.pow(0.5 + 0.5 * Math.cos(TAU * ((v - warp * 0.6) * 16)), 3.0);
  const pores = tileNoise(u, v, 96, 96, 211);
  const sheen = smooth(clamp((ribs * 0.7 + tendons * 0.45 - 0.45) * 2.4));
  const h = 0.25 + ribs * 0.48 + tendons * 0.2 - pores * 0.08;
  const base = 0.06 + h * 0.16 + sheen * 0.14;
  return { h, r: base * 0.82, g: base * 0.96 + sheen * 0.04, b: base * 1.06 };
}, 4.4);

// 2. Seamless Mossy Jungle Volcanic Basalt Stone (512x512 Albedo + Normal)
bakePbrPair(512, 'jungle-basalt-stone', (u, v) => {
  const broad = fbmTile(u, v, 307);
  const blockX = Math.abs(Math.sin(TAU * u * 3));
  const blockY = Math.abs(Math.sin(TAU * (v + (Math.floor(u * 3) % 2) * 0.16) * 4));
  const mortar = smooth(clamp((Math.min(blockX, blockY) - 0.06) * 18));
  const grain = tileNoise(u, v, 112, 112, 331);
  const moss = smooth(clamp((broad - 0.52) * 4.5)) * (1 - mortar * 0.55);
  const h = (0.35 + broad * 0.35 + grain * 0.12) * (0.35 + 0.65 * mortar);
  const stone = 0.14 + h * 0.26;
  return {
    h,
    r: lerp(stone * 0.96, 0.14, moss),
    g: lerp(stone * 0.99, 0.26, moss),
    b: lerp(stone * 0.94, 0.12, moss)
  };
}, 3.6);

// 3. Seamless Colonial Industrial Steel Grate Plating (512x512 Albedo + Normal)
bakePbrPair(512, 'colony-steel-grate', (u, v) => {
  const gx = Math.abs(((u * 8) % 1) - 0.5);
  const gy = Math.abs(((v * 8) % 1) - 0.5);
  const seam = smooth(clamp((Math.min(0.5 - gx, 0.5 - gy) - 0.025) * 32));
  const tread = Math.sin(TAU * (u * 24 + v * 24)) * Math.sin(TAU * (u * 24 - v * 24));
  const diamond = smooth(clamp((tread - 0.35) * 4.5)) * seam;
  const wear = fbmTile(u, v, 509);
  const rust = smooth(clamp((wear - 0.64) * 5));
  const h = 0.2 + seam * 0.45 + diamond * 0.24 - rust * 0.1;
  const steel = 0.18 + h * 0.28 + (wear - 0.5) * 0.06;
  return {
    h,
    r: lerp(steel * 0.94, 0.38, rust * 0.7),
    g: lerp(steel * 1.0, 0.22, rust * 0.7),
    b: lerp(steel * 1.08, 0.14, rust * 0.7)
  };
}, 3.8);

// 4. Seamless Dark Carbon-Hexagon Tactical UI Surface Tile (256x256)
{
  const size = 256;
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const gx = u * 16;
      const gy = v * 16;
      const row = Math.floor(gy);
      const hx = ((gx + (row % 2) * 0.5) % 1) - 0.5;
      const hy = (gy % 1) - 0.5;
      const hexDist = Math.max(Math.abs(hx), Math.abs(hx) * 0.5 + Math.abs(hy) * 0.866);
      const border = smooth(clamp((0.46 - hexDist) * 28));
      const grain = tileNoise(u, v, 64, 64, 701);
      const lum = (0.045 + border * 0.032 + grain * 0.015);
      const i = (y * size + x) * 4;
      rgba[i] = Math.round(lum * 0.82 * 255);
      rgba[i + 1] = Math.round(lum * 1.04 * 255);
      rgba[i + 2] = Math.round(lum * 1.18 * 255);
      rgba[i + 3] = 255;
    }
  }
  writeFileSync(resolve('public/assets/textures', 'yautja-carbon-hex-ui.png'), encodePng(size, size, rgba));
}

// 5. Transparent RGBA AAA Sprites & Emblems (256x256)
// 5A. Yautja Clan Crest (Metallic Bronze-Titanium Hex Shield + Crimson Tri-Laser Core)
bakeSprite(256, 'yautja-clan-crest.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  const shield = Math.max(Math.abs(x) * 1.08, Math.abs(x) * 0.55 + Math.abs(y) * 0.88);
  if (shield > 0.88) return [0, 0, 0, 0];

  const rim = shield > 0.76 ? 1 : 0;
  const inner = shield < 0.72 ? 1 : 0;
  const brush = 0.86 + 0.14 * Math.sin(y * 120 + x * 18);
  const bevel = 1 - Math.abs(x - y * 0.6) * 0.35;

  // Tri-laser glowing dots arranged in Predator triangle
  const dots = [
    [0, -0.22],
    [-0.22, 0.16],
    [0.22, 0.16]
  ];
  let laserGlow = 0;
  let laserCore = 0;
  for (const [dx, dy] of dots) {
    const d = Math.hypot(x - dx, y - dy);
    laserGlow += Math.exp(-d * d * 26) * 0.72;
    laserCore += Math.exp(-d * d * 260) * 1.3;
  }

  // Carved tribal blades (chevron)
  const blade = Math.abs(Math.abs(x) - (0.36 - Math.abs(y + 0.06) * 0.45)) < 0.032 && Math.abs(y) < 0.56 ? 1 : 0;

  let red = 0.08;
  let green = 0.11;
  let blue = 0.13;
  if (rim) {
    red = 0.78 * brush * bevel;
    green = 0.58 * brush * bevel;
    blue = 0.28 * brush * bevel;
  } else if (blade) {
    red = 0.74 * bevel;
    green = 0.82 * bevel;
    blue = 0.88 * bevel;
  } else if (inner) {
    red = 0.09 * brush;
    green = 0.13 * brush;
    blue = 0.15 * brush;
  }
  red = clamp(red + laserGlow * 0.95 + laserCore);
  green = clamp(green + laserGlow * 0.14 + laserCore * 0.65);
  blue = clamp(blue + laserGlow * 0.08 + laserCore * 0.45);
  const alpha = smooth(clamp((0.88 - shield) * 28));
  return [red, green, blue, alpha];
});

// 5B. Crimson Predator Tri-Laser Targeting Reticle Sprite (256x256)
bakeSprite(256, 'tri-laser-reticle.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  const ring = Math.exp(-Math.pow((r - 0.68) * 22, 2)) * 0.55;
  const dots = [[0, -0.34], [-0.30, 0.22], [0.30, 0.22]];
  let glow = ring;
  let core = 0;
  for (const [dx, dy] of dots) {
    const d = Math.hypot(x - dx, y - dy);
    glow += Math.exp(-d * d * 28) * 0.95;
    core += Math.exp(-d * d * 240) * 1.4;
  }
  const alpha = clamp(glow + core);
  if (alpha < 0.01) return [0, 0, 0, 0];
  return [clamp(1.0), clamp(0.14 + core * 0.75), clamp(0.10 + core * 0.65), alpha];
});

// 5C. Beveled Titanium HUD Corner Bracket Sprite (128x128, top-left oriented)
bakeSprite(128, 'hud-corner-bracket.png', (u, v) => {
  const topBar = v < 0.14 && u < 0.82;
  const leftBar = u < 0.14 && v < 0.82;
  const chamfer = u + v < 0.34 && u < 0.24 && v < 0.24;
  const notch = u > 0.04 && u < 0.12 && v > 0.04 && v < 0.12;
  if (!topBar && !leftBar && !chamfer) return [0, 0, 0, 0];
  if (notch) return [0.05, 0.90, 1.0, 1.0];
  const metallic = 0.62 + 0.25 * (1 - u * 0.5 - v * 0.5);
  return [metallic * 0.82, metallic * 0.94, metallic * 1.0, 0.96];
});

// 5D. Forge Crucible Emblem (256x256 Molten Amber-Cyan Sigil)
bakeSprite(256, 'forge-crucible-emblem.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.92) return [0, 0, 0, 0];
  const outerRing = Math.exp(-Math.pow((r - 0.82) * 18, 2));
  const diamond = Math.max(Math.abs(x) + Math.abs(y));
  const coreFlame = Math.exp(-Math.pow(diamond * 2.2, 2));
  const anvil = Math.abs(y - 0.18) < 0.16 && Math.abs(x) < (0.56 - (y - 0.02) * 0.5) ? 1 : 0;
  const alpha = clamp(outerRing + coreFlame * 0.9 + anvil * 0.95);
  if (alpha < 0.02) return [0, 0, 0, 0];
  const red = clamp(outerRing * 0.96 + coreFlame * 1.0 + anvil * 0.45);
  const green = clamp(outerRing * 0.62 + coreFlame * 0.58 + anvil * 0.52);
  const blue = clamp(outerRing * 0.18 + coreFlame * 0.15 + anvil * 0.62);
  return [red, green, blue, alpha];
});

// 5E. Trophy Hall Obsidian-Gold Medallion (256x256)
bakeSprite(256, 'trophy-skull-medallion.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.92) return [0, 0, 0, 0];
  const ring = Math.exp(-Math.pow((r - 0.80) * 16, 2));
  const crown = Math.hypot(x * 1.15, (y + 0.10) * 0.95) < 0.42;
  const jaw = Math.abs(x) < 0.22 && y > 0.18 && y < 0.48;
  const eyeL = Math.hypot(x + 0.14, y + 0.06) < 0.095;
  const eyeR = Math.hypot(x - 0.14, y + 0.06) < 0.095;
  const skull = (crown || jaw) && !eyeL && !eyeR ? 1 : 0;
  const alpha = clamp(ring + skull);
  if (alpha < 0.02) return [0, 0, 0, 0];
  const gold = 0.86 + 0.14 * (1 - r);
  return [clamp(gold * 0.98), clamp(gold * 0.78), clamp(gold * 0.34), alpha];
});

// 5F. Codex Holographic Sigil (256x256)
bakeSprite(256, 'codex-holo-sigil.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.92) return [0, 0, 0, 0];
  const ringA = Math.exp(-Math.pow((r - 0.78) * 22, 2));
  const ringB = Math.exp(-Math.pow((r - 0.48) * 24, 2));
  const cross = (Math.abs(x) < 0.035 || Math.abs(y) < 0.035) && r < 0.82 && r > 0.18 ? 0.65 : 0;
  const core = Math.exp(-r * r * 32) * 1.1;
  const alpha = clamp(ringA + ringB + cross + core);
  if (alpha < 0.02) return [0, 0, 0, 0];
  return [clamp(0.12 + core * 0.7), clamp(0.84 + core * 0.16), clamp(1.0), alpha];
});

// 6. v72.2 Seamless Biome PBR Pairs (512x512 Albedo + Normal)
// 6A. Volcanic Ash & Cracked Basalt Soil
bakePbrPair(512, 'volcanic-ash-soil', (u, v) => {
  const broad = fbmTile(u, v, 811);
  const grit = tileNoise(u, v, 96, 96, 827);
  const crackA = Math.abs(Math.sin(TAU * (u * 5 + (broad - 0.5) * 0.6)));
  const crackB = Math.abs(Math.sin(TAU * (v * 5 - (broad - 0.5) * 0.6)));
  const crack = smooth(clamp((Math.min(crackA, crackB) - 0.05) * 18));
  const ember = (1 - crack) * smooth(clamp((broad - 0.55) * 4));
  const h = (0.3 + broad * 0.45 + grit * 0.16) * (0.4 + 0.6 * crack);
  const ash = 0.14 + h * 0.24;
  return {
    h,
    r: clamp(ash * 1.04 + ember * 0.42),
    g: clamp(ash * 0.94 + ember * 0.14),
    b: clamp(ash * 0.86 + ember * 0.04)
  };
}, 3.9);

// 6B. Ancient Jungle Striated Bark
bakePbrPair(512, 'jungle-ancient-bark', (u, v) => {
  const warp = (fbmTile(u, v, 919) - 0.5) * 0.08;
  const ridge = tileNoise(u + warp, v, 44, 6, 937);
  const fine = tileNoise(u, v, 120, 24, 953);
  const fissure = smooth(clamp((ridge - 0.28) * 6));
  const lichen = smooth(clamp((fbmTile(u, v, 971) - 0.66) * 5));
  const h = 0.24 + ridge * 0.52 + fine * 0.12 - (1 - fissure) * 0.22;
  const base = 0.13 + h * 0.25;
  return {
    h,
    r: lerp(base * 1.12, 0.20, lichen * 0.6),
    g: lerp(base * 0.92, 0.30, lichen * 0.6),
    b: lerp(base * 0.74, 0.16, lichen * 0.6)
  };
}, 4.2);

// 6C. Carved Trophy Bone & Ivory Grain
bakePbrPair(512, 'trophy-carved-bone', (u, v) => {
  const broad = fbmTile(u, v, 1021);
  const stria = tileNoise(u, v, 18, 96, 1039);
  const pore = Math.pow(tileNoise(u, v, 112, 112, 1061), 6);
  const h = 0.42 + broad * 0.30 + stria * 0.16 - pore * 0.24;
  const ivory = 0.52 + h * 0.34 - pore * 0.22;
  return {
    h,
    r: clamp(ivory * 1.02),
    g: clamp(ivory * 0.96),
    b: clamp(ivory * 0.80)
  };
}, 3.1);

// 6D. Yautja Scaled Reptilian Hide
bakePbrPair(512, 'yautja-scaled-hide', (u, v) => {
  const gx = u * 24;
  const gy = v * 24;
  const row = Math.floor(gy);
  const sx = ((gx + (row % 2) * 0.5) % 1) - 0.5;
  const sy = (gy % 1) - 0.5;
  const scaleDist = Math.hypot(sx * 1.15, sy * 1.05);
  const dome = smooth(clamp((0.46 - scaleDist) * 3.4));
  const mottle = fbmTile(u, v, 1109);
  const spot = smooth(clamp((mottle - 0.56) * 5.2));
  const h = 0.26 + dome * 0.52 + mottle * 0.14;
  const base = 0.30 + dome * 0.22 - spot * 0.16;
  return {
    h,
    r: clamp(base * 1.08),
    g: clamp(base * 0.98),
    b: clamp(base * 0.72)
  };
}, 3.8);

// 7. v72.2 Transparent RGBA AAA Sprites (256x256)
// 7A. Boss Apex Warning Crest (Horned Crimson-Gold Emblem)
bakeSprite(256, 'boss-warning-crest.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.94) return [0, 0, 0, 0];
  const outer = Math.exp(-Math.pow((r - 0.80) * 18, 2));
  const horn = Math.abs(Math.abs(x) - (0.28 + Math.max(0, -y) * 0.55)) < 0.075 && y < 0.24 && y > -0.78 ? 1 : 0;
  const coreHex = Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(y) * 0.866) < 0.38 ? 1 : 0;
  const eyeSlit = Math.abs(y + 0.04) < 0.055 && Math.abs(x) > 0.08 && Math.abs(x) < 0.28 ? 1 : 0;
  const alpha = clamp(outer + horn * 0.95 + coreHex * 0.92);
  if (alpha < 0.02) return [0, 0, 0, 0];
  if (eyeSlit) return [1.0, 0.88, 0.45, 1.0];
  const red = clamp(outer * 0.96 + horn * 0.85 + coreHex * 0.55);
  const green = clamp(outer * 0.24 + horn * 0.58 + coreHex * 0.08);
  const blue = clamp(outer * 0.18 + horn * 0.20 + coreHex * 0.14);
  return [red, green, blue, alpha];
});

// 7B. Clan Challenges Arena Emblem (Crossed Blades & Gold Ring)
bakeSprite(256, 'challenges-arena-emblem.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.94) return [0, 0, 0, 0];
  const ring = Math.exp(-Math.pow((r - 0.78) * 18, 2));
  const bladeA = Math.abs(x - y) < 0.07 && r < 0.72 ? 1 : 0;
  const bladeB = Math.abs(x + y) < 0.07 && r < 0.72 ? 1 : 0;
  const gem = Math.exp(-r * r * 36) * 1.2;
  const alpha = clamp(ring + bladeA * 0.92 + bladeB * 0.92 + gem);
  if (alpha < 0.02) return [0, 0, 0, 0];
  return [
    clamp(ring * 0.94 + (bladeA || bladeB ? 0.78 : 0) + gem * 0.95),
    clamp(ring * 0.72 + (bladeA || bladeB ? 0.86 : 0) + gem * 0.35),
    clamp(ring * 0.28 + (bladeA || bladeB ? 0.94 : 0) + gem * 0.15),
    alpha
  ];
});

// 7C. Sandbox Bio-Tactical Hive Radar Emblem
bakeSprite(256, 'sandbox-hive-emblem.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.94) return [0, 0, 0, 0];
  const hex = Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(y) * 0.866);
  const hexRim = Math.exp(-Math.pow((hex - 0.76) * 22, 2));
  const innerRing = Math.exp(-Math.pow((r - 0.42) * 22, 2));
  const sweep = (Math.abs(Math.atan2(y, x) + 0.65) < 0.16 && r < 0.74) ? 0.75 : 0;
  const core = Math.exp(-r * r * 42) * 1.2;
  const alpha = clamp(hexRim + innerRing * 0.85 + sweep + core);
  if (alpha < 0.02) return [0, 0, 0, 0];
  return [clamp(0.16 + core * 0.45), clamp(0.95), clamp(0.48 + core * 0.45), alpha];
});

// 8. v72.3 Final 6 Seamless PBR Surface Pairs (14/14 100% SurfaceLibrary coverage)
// 8A. Sawn Timber Wood Planks
bakePbrPair(512, 'sawn-timber-wood', (u, v) => {
  const warp = (fbmTile(u, v, 1201) - 0.5) * 0.03;
  const ring = Math.pow(0.5 + 0.5 * Math.sin(TAU * ((u + warp) * 18)), 1.4);
  const grain = tileNoise(u, v, 96, 12, 1217);
  const seam = smooth(clamp((Math.abs(((u * 4) % 1) - 0.5) - 0.015) * 38));
  const h = (0.34 + ring * 0.34 + grain * 0.14) * (0.45 + 0.55 * seam);
  const base = 0.28 + h * 0.34;
  return { h, r: clamp(base * 1.10), g: clamp(base * 0.88), b: clamp(base * 0.62) };
}, 2.8);

// 8B. Organic Dermal Skin Pore Micro-Surface
bakePbrPair(512, 'dermal-human-skin', (u, v) => {
  const broad = fbmTile(u, v, 1301);
  const pore = Math.pow(tileNoise(u, v, 112, 112, 1319), 7);
  const fine = tileNoise(u, v, 64, 64, 1327);
  const h = 0.48 + broad * 0.16 + fine * 0.08 - pore * 0.22;
  const tone = 0.62 + broad * 0.14 - pore * 0.10;
  return { h, r: clamp(tone * 1.06), g: clamp(tone * 0.88), b: clamp(tone * 0.76) };
}, 2.4);

// 8C. Ballistic Tactical Woven Fabric
bakePbrPair(512, 'tactical-weave-fabric', (u, v) => {
  const warp = Math.pow(0.5 + 0.5 * Math.cos(TAU * u * 64), 2);
  const weft = Math.pow(0.5 + 0.5 * Math.cos(TAU * v * 64), 2);
  const cross = Math.cos(TAU * u * 32) * Math.cos(TAU * v * 32);
  const wear = fbmTile(u, v, 1409);
  const h = 0.42 + (warp + weft) * 0.20 + cross * (warp - weft) * 0.10;
  const base = 0.24 + h * 0.24 + (wear - 0.5) * 0.06;
  return { h, r: clamp(base * 0.92), g: clamp(base * 1.04), b: clamp(base * 0.94) };
}, 3.2);

// 8D. Harness Grain Leather
bakePbrPair(512, 'hunter-harness-leather', (u, v) => {
  const pebble = tileNoise(u, v, 56, 56, 1511);
  const crease = Math.pow(1 - Math.abs(pebble - 0.5) * 2, 7);
  const wear = fbmTile(u, v, 1523);
  const h = 0.44 + (pebble - 0.5) * 0.34 - crease * 0.24 + (wear - 0.5) * 0.12;
  const base = 0.24 + h * 0.28;
  return { h, r: clamp(base * 1.14), g: clamp(base * 0.86), b: clamp(base * 0.66) };
}, 3.4);

// 8E. Jungle Canopy Leaf Cutout (RGBA Alpha-Tested)
bakePbrPair(512, 'jungle-canopy-leaf', (u, v) => {
  const width = Math.pow(Math.sin(v * Math.PI), 0.7) * 0.47;
  const inside = Math.abs(u - 0.5) < width ? 1 : 0;
  const midrib = Math.exp(-Math.abs(u - 0.5) * 140);
  const veins = Math.pow(Math.max(0, Math.cos(TAU * (v * 12 + Math.abs(u - 0.5) * 7))), 20);
  const broad = fbmTile(u, v, 1601);
  const h = 0.3 + broad * 0.22 + midrib * 0.32 + veins * 0.14;
  const shade = 0.24 + broad * 0.22 + midrib * 0.18 + veins * 0.12;
  return { h, r: clamp(shade * 0.72), g: clamp(shade * 1.16), b: clamp(shade * 0.56), a: inside };
}, 3.0);

// 8F. Yautja Thermal Mesh Netting (256x256 RGBA Alpha-Tested)
bakePbrPair(256, 'yautja-mesh-net', (u, v) => {
  const diamond = Math.min(Math.abs(Math.sin(TAU * (u * 8 + v * 8))), Math.abs(Math.sin(TAU * (u * 8 - v * 8))));
  const strand = diamond < 0.22 ? 1 : 0;
  const ridge = smooth(clamp((0.22 - diamond) * 10));
  const h = strand ? 0.35 + ridge * 0.55 : 0.0;
  const shade = 0.16 + ridge * 0.24;
  return { h, r: clamp(shade * 1.02), g: clamp(shade * 0.96), b: clamp(shade * 0.88), a: strand };
}, 3.5);

// 9. v72.3 Transparent RGBA AAA UI Emblems (256x256)
// 9A. Pause Stasis Emblem (Dual Vertical Bars in Cyan-Gold Hex Ring)
bakeSprite(256, 'pause-stasis-emblem.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.94) return [0, 0, 0, 0];
  const hex = Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(y) * 0.866);
  const rim = Math.exp(-Math.pow((hex - 0.78) * 20, 2));
  const barL = Math.abs(x + 0.22) < 0.11 && Math.abs(y) < 0.44 ? 1 : 0;
  const barR = Math.abs(x - 0.22) < 0.11 && Math.abs(y) < 0.44 ? 1 : 0;
  const alpha = clamp(rim + barL + barR);
  if (alpha < 0.02) return [0, 0, 0, 0];
  return [clamp(rim * 0.92 + (barL || barR ? 0.15 : 0)), clamp(rim * 0.76 + (barL || barR ? 0.88 : 0)), clamp(rim * 0.36 + (barL || barR ? 1.0 : 0)), alpha];
});

// 9B. Options Optics Emblem (Bio-Mask Aperture & Calibration Notches)
bakeSprite(256, 'options-optics-emblem.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.94) return [0, 0, 0, 0];
  const outer = Math.exp(-Math.pow((r - 0.76) * 18, 2));
  const inner = Math.exp(-Math.pow((r - 0.34) * 22, 2));
  const angle = Math.atan2(y, x);
  const teeth = Math.sin(angle * 8) > 0.35 && r > 0.68 && r < 0.88 ? 0.95 : 0;
  const alpha = clamp(outer + inner + teeth);
  if (alpha < 0.02) return [0, 0, 0, 0];
  return [clamp(0.18 + outer * 0.55), clamp(0.84 + inner * 0.16), clamp(1.0), alpha];
});

// 9C. Mothership Bridge & Citadel Emblem (Orbital Star-Ring & Holo-Planet)
bakeSprite(256, 'mothership-bridge-emblem.png', (u, v) => {
  const x = (u - 0.5) * 2;
  const y = (v - 0.5) * 2;
  const r = Math.hypot(x, y);
  if (r > 0.94) return [0, 0, 0, 0];
  const globe = Math.exp(-Math.pow((r - 0.38) * 16, 2)) + (r < 0.34 ? 0.38 : 0);
  const orbit = Math.exp(-Math.pow((Math.hypot(x * 0.85, (y + x * 0.25) * 2.4) - 0.74) * 16, 2));
  const star = Math.exp(-r * r * 48) * 1.1;
  const alpha = clamp(globe + orbit + star);
  if (alpha < 0.02) return [0, 0, 0, 0];
  return [clamp(orbit * 0.96 + star * 0.9), clamp(globe * 0.88 + orbit * 0.68 + star * 0.9), clamp(globe * 1.0 + orbit * 0.24 + star), alpha];
});

// 10. v73.0 Seven Yautja Rank Medallion RGBA Sprites (128x128)
const RANK_PALETTES = [
  ['rank-youngling.png',   [0.58, 0.64, 0.72], 1],
  ['rank-unblooded.png',   [0.22, 0.74, 0.97], 2],
  ['rank-young_blood.png', [0.20, 0.83, 0.60], 3],
  ['rank-blooded.png',     [0.96, 0.62, 0.04], 4],
  ['rank-elite.png',       [0.94, 0.27, 0.27], 5],
  ['rank-elder.png',       [0.75, 0.52, 0.99], 6],
  ['rank-ancient.png',     [0.98, 0.80, 0.14], 7]
];
for (const [fileName, rgb, tier] of RANK_PALETTES) {
  bakeSprite(128, fileName, (u, v) => {
    const x = (u - 0.5) * 2;
    const y = (v - 0.5) * 2;
    const r = Math.hypot(x, y);
    const hex = Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(y) * 0.866);
    if (hex > 0.90) return [0, 0, 0, 0];
    const outer = hex > 0.76 ? 1 : 0;
    const core = hex <= 0.74 ? 1 : 0;
    const chevrons = Math.abs(y - (Math.abs(x) * 0.62 - 0.18)) < 0.075 && Math.abs(x) < 0.48 ? 1 : 0;
    const crown = tier >= 5 && Math.abs(y + 0.44 - Math.abs(x) * 0.55) < 0.07 && Math.abs(x) < 0.42 ? 1 : 0;
    const pipCount = Math.min(3, Math.ceil(tier / 2.5));
    let pip = 0;
    for (let p = 0; p < pipCount; p++) {
      const px = (p - (pipCount - 1) * 0.5) * 0.28;
      if (Math.hypot(x - px, y - 0.34) < 0.08) pip = 1;
    }
    const bevel = 0.82 + 0.18 * (1 - r);
    const alpha = smooth(clamp((0.90 - hex) * 26));
    if (outer || chevrons || crown || pip) {
      return [clamp(rgb[0] * bevel + (pip ? 0.25 : 0)), clamp(rgb[1] * bevel + (pip ? 0.25 : 0)), clamp(rgb[2] * bevel + (pip ? 0.25 : 0)), alpha];
    }
    return core ? [0.06, 0.09, 0.13, alpha * 0.94] : [0, 0, 0, 0];
  });
}

console.log('Baked AAA PBR textures and transparent RGBA UI sprites successfully.');
