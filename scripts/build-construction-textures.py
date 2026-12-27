"""Tileable maps of what the places are built of: hull plates, cast concrete, old masonry, hive resin.

Drawn here from nothing (numpy, scipy, Pillow): no photograph, no downloaded texture. Two files per set, read in metres
by js/graphics/ConstructionSurface.js:
  <set>-color.webp   colour factor around a neutral value; the material keeps its own hue
  <set>-relief.webp  R, G: normal   B: roughness
Usage: python scripts/build-construction-textures.py [set…]"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

N = 1024
OUT = Path(__file__).resolve().parent.parent / 'public/assets/textures/construction'
Y, X = np.mgrid[0:N, 0:N] / N
blur = lambda a, s: nd.gaussian_filter(a, s, mode='wrap')


def noise(rng, *sigmas):
    """Smooth periodic noise, 0..1, one octave per sigma (pixels, or (y, x))."""
    total = 0
    for i, sigma in enumerate(sigmas):
        layer = blur(rng.standard_normal((N, N)), sigma)
        total = total + (layer - layer.mean()) / layer.std() * .62 ** i
    return np.clip(.5 + total / 5, 0, 1)


def step(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def rect(h, x0, y0, x1, y1, depth, bevel=5, radius=0):
    """Raises (or sinks) a rectangle given in pixels, wrapped, with a bevelled rim. Returns its mask."""
    xs, ys = (np.arange(N) - x0) % N, (np.arange(N) - y0) % N
    w, t = x1 - x0, y1 - y0
    dx = np.minimum(xs, w - xs)[None, :] * np.ones((N, 1))
    dy = np.minimum(ys, t - ys)[:, None] * np.ones((1, N))
    if radius:
        cut = radius - np.hypot(np.maximum(radius - dx, 0), np.maximum(radius - dy, 0))
        edge = np.where((dx < radius) & (dy < radius), cut, np.minimum(dx, dy))
    else:
        edge = np.minimum(dx, dy)
    mask = np.clip(edge / bevel, 0, 1)
    h += depth * mask
    return mask


def bolts(h, points, r=4.5, depth=1.2):
    for x, y in points:
        dx = (np.arange(N) - x + N / 2) % N - N / 2
        dy = (np.arange(N) - y + N / 2) % N - N / 2
        x0, y0 = np.abs(dx) < 14, np.abs(dy) < 14
        d = np.hypot(dx[x0][None, :], dy[y0][:, None])
        h[np.ix_(y0, x0)] += depth * np.clip((r - d) / 1.6, 0, 1) - depth * .8 * np.exp(-((d - r - 1.5) / 1.5) ** 2)


def save(name, h, colour, rough, strength=1.0, cavity=.5):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * strength
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * strength
    length = np.sqrt(gx * gx + gy * gy + 1)
    # Light that hollows do not receive, at three sizes; crests keep a little more.
    ao = sum(np.clip((blur(h, s) - h) * k, -.12, .5) for s, k in ((3, .1), (10, .07), (30, .035)))
    shade = np.clip(1 - ao * cavity * 2, .3, 1.12)
    colour = np.clip(colour * shade[..., None], 0, 1)
    colour = colour / colour.mean() * .5  # neutral: the shader doubles it
    relief = np.stack([.5 - gx / length * .5, .5 + gy / length * .5, np.clip(rough, 0, 1)], -1)
    OUT.mkdir(parents=True, exist_ok=True)
    for kind, data, quality in (('color', colour, 84), ('relief', relief, 90)):
        Image.fromarray((np.clip(data, 0, 1) * 255 + .5).astype('uint8')).save(OUT / f'{name}-{kind}.webp', quality=quality, method=6)
    print(name, {p.name: p.stat().st_size // 1024 for p in OUT.glob(f'{name}-*')})


def hull():
    """Painted plates bolted on a frame: 6 m."""
    rng = np.random.default_rng(1986)
    h = np.zeros((N, N))
    tone = np.ones((N, N))
    bare = np.zeros((N, N))
    # Panels cut from bands of unequal height, seams of 7 px.
    bands = [0, 208, 300, 560, 700, 1024]
    points = []
    for i, (top, foot) in enumerate(zip(bands, bands[1:])):
        cuts = [(60, 420), (420, 700), (700, 1084)] if i % 3 == 0 else [(200, 712), (712, 1224)] if i % 3 == 1 else [(0, 256), (256, 640), (640, 860), (860, 1024)]
        for j, (a, b) in enumerate(cuts):
            m = rect(h, a + 4, top + 4, b - 4, foot - 4, 6, 5, 10)
            tone *= 1 + m * (rng.random() * .16 - .08)
            w, t, kind = b - a, foot - top, (i * 7 + j * 3) % 6
            if t > 120:
                points += [(a + dx, top + dy) for dx in np.linspace(20, w - 20, max(2, w // 90)) for dy in (20, t - 20)]
            if kind == 0 and t > 130:  # louvres
                rect(h, a + 40, top + 40, b - 40, foot - 40, -7, 4, 6)
                for y in range(top + 50, foot - 50, 22):
                    rect(h, a + 48, y, b - 48, y + 13, 6, 9)
            elif kind == 1 and t > 130:  # raised access hatch with two hinges
                rect(h, a + 46, top + 38, b - 46, foot - 38, 5, 4, 18)
                rect(h, a + 58, top + 50, b - 58, foot - 50, -2, 3, 12)
                for y in (top + 70, foot - 90):
                    bare = np.maximum(bare, rect(h, a + 36, y, a + 60, y + 26, 5, 3))
            elif kind == 2:  # pressed ribs
                for x in range(a + 34, b - 34, 30):
                    rect(h, x, top + 26, x + 14, foot - 26, 4, 6, 6)
            elif kind == 3 and t < 160:  # cable tray: three conduits and their clamps
                for k, y in enumerate((top + 24, top + 46, top + 66)):
                    line = np.abs((Y * N - y - 7))
                    inside = (((X * N - a) % N) < w - 8) & (((X * N - a) % N) > 8)
                    tube = np.sqrt(np.clip(1 - (line / 8) ** 2, 0, 1)) * inside
                    h += tube * 7
                    tone *= 1 - .35 * (tube > .05)
                for x in range(a + 50, b - 30, 96):
                    bare = np.maximum(bare, rect(h, x, top + 12, x + 16, top + 84, 6, 3))
            elif kind == 4 and t > 130:  # recessed field
                rect(h, a + 30, top + 30, b - 30, foot - 30, -4, 7, 14)
                rect(h, a + w // 2 - 40, top + t // 2 - 14, a + w // 2 + 40, top + t // 2 + 14, 4, 4, 13)
    bolts(h, points)
    broad, fine, dents = noise(rng, 90, 40), noise(rng, 2.2, 1), noise(rng, 26, 12)
    streaks = noise(rng, (60, 2.2), (30, 1.2)) * step(.45, .7, noise(rng, 55, 24))
    crests = np.clip((h - blur(h, 4)) * .35, 0, 1)
    chip = step(.5, .62, crests * .9 + fine * .35 + broad * .2)
    chip = np.maximum(chip, step(.8, .86, noise(rng, 9, 3) * .75 + fine * .3))
    scratch = step(.84, .9, noise(rng, (1, 34), (1, 14))) * step(.5, .65, broad)
    bare = np.clip(np.maximum(bare * .6, np.maximum(chip * .85, scratch * .5)), 0, 1)
    grime = step(.42, .8, streaks + (blur(h, 9) - h) * .05)
    paint = np.ones((N, N, 3)) * (tone * (.86 + .22 * broad + .06 * fine))[..., None]
    paint *= 1 - grime[..., None] * np.array([.38, .43, .5])
    metal = np.array([1.16, 1.12, 1.06]) * (.75 + .35 * fine)[..., None]
    rust = np.array([.86, .5, .3]) * (.8 + .3 * fine)[..., None]
    skin = metal + (rust - metal) * step(.5, .68, noise(rng, 30, 9))[..., None]
    colour = paint + (skin - paint) * bare[..., None]
    h += (dents - .5) * 2.4 + (fine - .5) * .35 - chip * .8
    save('hull', h, colour, .5 + .22 * broad + .2 * grime - .16 * bare + .1 * (fine - .5), .42, .55)


def concrete():
    """Cast in formwork, tie holes, patched, stained by the rain: 6 m."""
    rng = np.random.default_rng(1990)
    broad, mid, fine = noise(rng, 110, 50), noise(rng, 24, 9), noise(rng, 2, .9)
    h = (broad - .5) * 5 + (mid - .5) * 2 + (fine - .5) * .7
    boards = np.zeros((N, N))
    lift = np.ones((N, N))
    for i, y in enumerate(range(0, N, 64)):  # boards of 37 cm, each a little out of line
        lift[y:y + 64] *= 1 + (rng.random() - .5) * .09
        h[y:y + 64] += (rng.random() - .5) * 1.5
        boards[y:y + 2] = 1
    for x, top, foot in [(0, 0, 512), (512, 0, 512), (256, 512, 1024), (768, 512, 1024)]:
        rect(h, x - 4, top, x + 4, foot, -4, 2)
    for y in (0, 512):
        rect(h, 0, y - 5, N + 40, y + 5, -5, 3)
    for x in (128, 384, 640, 896):
        for y in (128, 384, 640, 896):
            d = np.hypot((X * N - x + N / 2) % N - N / 2, (Y * N - y + N / 2) % N - N / 2)
            h -= 6 * np.clip((9 - d) / 3, 0, 1)
    h -= boards * 1.1
    pits = step(.88, .95, noise(rng, 3.2, 1.4)) * step(.45, .6, mid)
    ridge = np.abs(noise(rng, 60, 20, 5) - .5)
    cracks = step(.007, .001, ridge) * step(.58, .7, noise(rng, 80, 30))
    spall = step(.79, .83, noise(rng, 38, 12, 5))
    h -= pits * 2.4 + cracks * 4 + spall * (5 + fine * 4)
    drip = noise(rng, (110, 5), (60, 2)) * step(.38, .66, noise(rng, 70, 30))
    colour = np.ones((N, N, 3)) * (lift * (.78 + .3 * broad + .12 * (mid - .5) + .16 * (fine - .5)))[..., None]
    colour *= 1 - step(.36, .62, drip)[..., None] * np.array([.36, .37, .37])
    colour *= 1 - cracks[..., None] * .6 - pits[..., None] * .22
    colour = colour + (np.array([.98, .9, .78]) * (.7 + .4 * fine)[..., None] - colour) * spall[..., None] * .6
    save('concrete', h, colour, .8 + .14 * mid - .16 * step(.36, .62, drip), .5, .6)


def masonry():
    """Courses of dressed blocks, worn and cracked, some carved with a sunken frame: 5 m."""
    rng = np.random.default_rng(2004)
    warp = (noise(rng, 26, 10) - .5) * 9
    h = np.zeros((N, N))
    tone = np.ones((N, N))
    carved = np.zeros((N, N))
    y = 0
    for row, tall in enumerate((190, 146, 202, 168, 148, 170)):
        x, start = 0, int(rng.integers(0, 200))
        widths = [[300, 210, 280, 234], [380, 260, 384], [220, 330, 200, 274], [340, 240, 444], [260, 300, 210, 254], [410, 330, 284]][row]
        for i, wide in enumerate(widths):
            a, b = start + x, start + x + wide
            x += wide
            m = rect(h, a + 2, y + 2, b - 2, y + tall - 2, 11 + rng.random() * 5, 9, 14)
            tone *= 1 + m * (rng.random() * .34 - .17)
            tilt = rng.normal(0, .012, 2)
            h += m * ((((X * N - a) % N) - wide / 2) * tilt[0] + (Y * N - y - tall / 2) * tilt[1])
            if (row * 5 + i * 3) % 7 == 0:  # an interlaced key, abstract: no writing of the films is copied
                for k, off in enumerate((34, 58)):
                    if tall > off * 2 + 20:
                        carved = np.maximum(carved, rect(h, a + off, y + off, b - off, y + tall - off, -5 if k == 0 else 6, 4))
        y += tall
    broad, mid, fine = noise(rng, 80, 34), noise(rng, 15, 6), noise(rng, 2.4, 1)
    h = nd.map_coordinates(h, [(Y * N + warp) % N, (X * N + np.roll(warp, 300, 1)) % N], order=1, mode='wrap')
    ridge = np.abs(noise(rng, 60, 18, 5) - .5)
    cracks = step(.009, .002, ridge) * step(.55, .68, noise(rng, 70, 30))
    chips = step(.72, .82, noise(rng, 17, 6) + np.clip((h - blur(h, 14)) * .02, -.1, .16))
    h += (mid - .5) * 5 + (fine - .5) * 1.7 - cracks * 6 - chips * (4 + mid * 5)
    seams = np.clip((blur(h, 12) - h) * .07, 0, .8)
    lichen = step(.62, .72, noise(rng, 30, 8, 3)) * step(.4, .6, broad)
    colour = np.ones((N, N, 3)) * (tone * (.74 + .32 * broad + .26 * (mid - .5) + .2 * (fine - .5)))[..., None]
    colour *= 1 - seams[..., None] * np.array([.5, .46, .52])
    colour = colour + (np.array([.8, .9, .66]) * (.75 + .35 * fine)[..., None] - colour) * lichen[..., None] * .5
    colour *= 1 - cracks[..., None] * .5
    save('masonry', h, colour, .86 + .1 * mid - .06 * carved, .34, .55)


def rock():
    """Bedded cliff, split along the strata: 7 m."""
    rng = np.random.default_rng(1987)
    sway = (noise(rng, 120, 60, 24) - .5) * 210
    beds = nd.gaussian_filter1d(rng.standard_normal(N), 5, mode='wrap')
    thin = nd.gaussian_filter1d(rng.standard_normal(N), 1.6, mode='wrap')
    at = (Y * N + sway) % N
    read = lambda a: np.interp(at, np.arange(N + 1), np.append(a, a[0]))
    shelf = read(np.tanh(beds / beds.std() * 1.6))
    line = read(thin / thin.std())
    broad, mid, fine = noise(rng, 90, 36), noise(rng, 17, 7, 3), noise(rng, 2.6, 1)
    split = step(.02, .004, np.abs(noise(rng, (90, 24), (30, 9), (10, 4)) - .5)) * step(.45, .6, noise(rng, 60, 30))
    h = shelf * 11 + line * 1.6 + (broad - .5) * 26 + (mid - .5) * 15 + (fine - .5) * 2.4 - split * 12
    colour = np.ones((N, N, 3)) * (.8 + .05 * shelf + .025 * line + .3 * (broad - .5) + .3 * (mid - .5) + .16 * (fine - .5))[..., None]
    colour *= 1 + (shelf[..., None] * np.array([.025, 0, -.025]))
    colour *= 1 - split[..., None] * .45
    save('rock', h, colour, .84 + .16 * mid, .32, .22)


def resin():
    """Secreted ribs and tubes, wet in the hollows: 5 m."""
    rng = np.random.default_rng(1979)
    sway = (noise(rng, 90, 40) - .5) * 260
    swell = noise(rng, 60, 26)
    at = X * N + sway
    ribs = np.zeros((N, N))
    for count, share, power in ((8, 1, .7), (16, .45, 1.2)):  # whole numbers of ribs keep the tile seamless
        ribs += share * np.abs(np.sin(np.pi * at / N * count + (noise(rng, 70, 30) - .5) * 3)) ** power
    rungs = np.abs(np.sin(np.pi * (Y * N + np.abs(np.sin(np.pi * at / N * 8)) * 34 + sway * .3) / N * 26)) ** .8
    webs = noise(rng, (26, 7), (12, 3))
    mid, fine = noise(rng, 10, 4), noise(rng, 2, .9)
    h = ribs * (16 + swell * 10) + rungs * 7 * (.4 + ribs * .5) + (webs - .5) * 12 + (mid - .5) * 6 + (fine - .5) * .9
    holes = step(.86, .92, noise(rng, 20, 8))
    h -= holes * 16
    h = blur(h, 1.1)
    low = step(-2, 9, blur(h, 26) - h)
    colour = np.ones((N, N, 3)) * (.8 + .2 * step(-12, 16, h - blur(h, 22)) + .22 * (mid - .5) + .1 * (fine - .5))[..., None]
    colour *= 1 - low[..., None] * np.array([.3, .36, .28])
    colour *= 1 + (noise(rng, 70, 28)[..., None] - .5) * np.array([.35, -.05, .3])
    save('resin', h, colour, .5 + .22 * mid - .28 * low + .1 * fine, .3, .2)


def deck():
    """Station floor: large plates, chequer treads, gratings and cable covers: 6 m."""
    rng = np.random.default_rng(2142)
    h, tone, points = np.zeros((N, N)), np.ones((N, N)), []
    lozenge = np.maximum(0, np.cos(np.pi * (X + Y) * 48) * np.cos(np.pi * (X - Y) * 48))
    tread = step(.55, .8, lozenge * np.where((np.floor((X + Y) * 48) + np.floor((X - Y) * 48)) % 2 == 0, 1, .92))
    plates = [(0, 0, 512, 512, 0), (512, 0, 1024, 256, 1), (512, 256, 1024, 512, 0), (0, 512, 256, 1024, 2), (256, 512, 768, 1024, 1), (768, 512, 1024, 1024, 0)]
    for a, b, c, d, kind in plates:
        m = rect(h, a + 3, b + 3, c - 3, d - 3, 5, 3, 8)
        tone *= 1 + m * (rng.random() * .14 - .07)
        points += [(x, y) for x in (a + 18, (a + c) // 2, c - 18) for y in (b + 18, d - 18)]
        if kind == 1:
            inner = rect(h, a + 34, b + 34, c - 34, d - 34, 1, 3, 6)
            h += tread * inner * 2.6
        elif kind == 2:  # grating over the cables
            rect(h, a + 26, b + 26, c - 26, d - 26, -9, 3)
            for y in range(b + 32, d - 36, 18):
                rect(h, a + 28, y, c - 28, y + 9, 8, 2)
            for x in range(a + 60, c - 40, 60):
                rect(h, x, b + 28, x + 7, d - 28, 7, 2)
    bolts(h, points, 6, 1.4)
    broad, mid, fine = noise(rng, 100, 40), noise(rng, 18, 7), noise(rng, 2, .9)
    walked = step(.45, .7, noise(rng, 80, 30))
    scratch = step(.8, .88, np.maximum(noise(rng, (1, 26), (1, 12)), noise(rng, (26, 1), (12, 1)))) * walked
    h += (mid - .5) * 1.6 + (fine - .5) * .3
    stain = step(.62, .74, noise(rng, 40, 14, 5))
    colour = np.ones((N, N, 3)) * (tone * (.8 + .24 * broad + .1 * (fine - .5)) + scratch * .16 + tread * .05)[..., None]
    colour *= 1 - stain[..., None] * np.array([.15, .16, .17])
    save('deck', h, colour, .5 + .2 * broad - .16 * walked + .2 * stain, .4, .45)


def asphalt():
    """Street and roof: gravel in tar, patched and cracked: 6 m."""
    rng = np.random.default_rng(1997)
    broad, mid, fine, grit = noise(rng, 100, 44), noise(rng, 15, 6), noise(rng, 2.6, 1.2), noise(rng, 1, .6)
    ridge = np.abs(noise(rng, 70, 24, 7) - .5)
    cracks = step(.012, .003, ridge) * step(.42, .56, noise(rng, 90, 40))
    h = (broad - .5) * 5 + (mid - .5) * 2 + (fine - .5) * 2.2 + (grit - .5) * 1.4 - cracks * 5
    patch = rect(h, 140, 560, 470, 900, 1.6, 4, 10) + rect(h, 640, 90, 930, 330, 1.4, 4, 10)
    seal = np.zeros((N, N))
    for x0, y0, x1, y1 in ((140, 560, 470, 900), (640, 90, 930, 330)):
        inside = (X * N > x0 - 9) & (X * N < x1 + 9) & (Y * N > y0 - 9) & (Y * N < y1 + 9)
        core = (X * N > x0 + 5) & (X * N < x1 - 5) & (Y * N > y0 + 5) & (Y * N < y1 - 5)
        seal = np.maximum(seal, inside & ~core)
    seal = blur(seal, 1.6)
    oil = step(.68, .78, noise(rng, 34, 12, 4))
    colour = np.ones((N, N, 3)) * (.72 + .24 * broad + .28 * (grit - .5) + .3 * (fine - .5))[..., None]
    colour *= 1 - patch[..., None] * .16 - cracks[..., None] * .5
    colour *= 1 - np.maximum(seal * .55, oil * .3)[..., None]
    save('asphalt', h, colour, .84 + .12 * mid - .3 * np.maximum(seal, oil * .7), .42, .4)


def sand():
    """Ripples of wind, for dust and for snow: 7 m."""
    rng = np.random.default_rng(1965)
    sway = (noise(rng, 130, 60) - .5) * 230 + (noise(rng, 34, 14) - .5) * 34
    phase = (Y * N + sway) / N * 26 + X * 3
    wave = np.mod(phase, 1)
    ripple = np.where(wave < .7, wave / .7, (1 - wave) / .3)
    force = step(.3, .62, noise(rng, 90, 40))
    broad, mid, fine = noise(rng, 100, 44), noise(rng, 14, 6), noise(rng, 1.6, .8)
    h = blur(ripple, 3) * 7 * force + (broad - .5) * 16 + (mid - .5) * 4 + (fine - .5) * 1.5
    colour = np.ones((N, N, 3)) * (.86 + .1 * (ripple - .5) * force + .16 * (broad - .5) + .2 * (fine - .5))[..., None]
    save('sand', h, colour, .9 + .1 * fine, .4, .25)


def timber():
    """Hewn wood, grain upright, split by the weather: 3 m."""
    rng = np.random.default_rng(1757)
    sway = (noise(rng, (120, 40)) - .5) * 60
    grain = noise(rng, (90, 3), (40, 1.4))
    rings = .5 + .5 * np.sin((X * N + sway + grain * 60) / N * math.tau * 16)
    broad, fine = noise(rng, 90, 34), noise(rng, (8, 1), (3, .7))
    split = step(.7, .8, noise(rng, (130, 2.4), (60, 1.4))) * step(.35, .6, broad)
    h = (grain - .5) * 9 + rings * 2 + (fine - .5) * 3 + (broad - .5) * 9 - split * 9
    colour = np.ones((N, N, 3)) * (.76 + .22 * (grain - .5) + .08 * rings + .26 * (broad - .5) + .24 * (fine - .5))[..., None]
    colour *= 1 - split[..., None] * .5
    grey = step(.5, .75, noise(rng, 70, 24))[..., None]
    colour = colour * (1 - grey * .45) + colour.mean(-1, keepdims=True) * np.array([1.02, 1.1, 1.18]) * grey * .45
    save('timber', h, colour, .86 + .12 * fine, .4, .4)


SETS = {'timber': timber, 'deck': deck, 'asphalt': asphalt, 'sand': sand, 'hull': hull, 'concrete': concrete, 'masonry': masonry, 'rock': rock, 'resin': resin}
for name in sys.argv[1:] or SETS:
    SETS[name]()
