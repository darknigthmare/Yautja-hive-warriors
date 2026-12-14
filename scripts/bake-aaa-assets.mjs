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
      const { h, r, g, b } = sampler(u, v, x, y);
      heights[y * size + x] = h;
      const i = (y * size + x) * 4;
      albedo[i] = Math.round(clamp(r) * 255);
      albedo[i + 1] = Math.round(clamp(g) * 255);
      albedo[i + 2] = Math.round(clamp(b) * 255);
      albedo[i + 3] = 255;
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

console.log('Baked AAA PBR textures and transparent RGBA UI sprites successfully.');
