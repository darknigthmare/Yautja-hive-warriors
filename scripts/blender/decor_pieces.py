"""The drawings of the built parts. Original level design: no measured film location, no prop copied; the silhouettes stay in
the family of each place (pressurised colony, city block, clan temple, hive, canyon). Sizes are those of the collision volumes."""
import math

from decorlib import C, L, bmesh, piece

pi, sin, cos = math.pi, math.sin, math.cos
SIDES = (-1, 1)


def hash01(*n):
    v = sin(sum(a * b for a, b in zip(n, (12.9898, 78.233, 37.719, 4.581)))) * 43758.5453
    return v - math.floor(v)


# ---------------------------------------------------------------- perimeter, one module centred on the boundary line
@piece('hull', 3.6)
def wall_station(k):  # 14 long, 7.2 high
    outline = [(1.15, 0), (1.15, .7), (.72, 1.25), (.72, 5.1), (1.02, 5.7), (1.02, 6.75), (.7, 7.2)]
    k.slab([*outline, *[(-z, y) for z, y in reversed(outline)]], 14, (0, 0, 0), C['steel'], bevel=.06)
    k.mark()
    for s in SIDES:
        for x in (-4.6, 0, 4.6):
            k.box(3.7, 3.1, .16, x, 1.55, s * .78, C['white'], .07)
            k.box(1.5, .9, .14, x - .8, 3.3, s * .9, C['dark'], .05)
            for i in range(4):
                k.box(1.3, .07, .1, x - .8, 3.4 + i * .19, s * .98, C['steel'], 0, turn=(s * .5, 0, 0))
            k.box(.5, .7, .18, x + 1.1, 2, s * .9, C['hazard'] if x == 0 else C['grey'], .04)
        k.lamp(12.6, .08, .06, 0, 5.32, s * .84, 'cold')
        for y, r in ((6.05, .13), (6.38, .09)):
            k.tube(r, r, 14, 0, y, s * 1.12, C['rust'] if r > .1 else C['dark'], axis='x', sides=8)
        for x in (-6.7, -2.3, 2.3):
            k.box(.34, 5.9, .5, x, .1, s * .95, C['dark'], .08, top=(1, .6), shift=(0, -s * .1))
            k.box(.5, .3, .3, x, 6, s * 1.16, C['dark'], .04)
        k.box(13.9, .16, .1, 0, .78, s * 1.12, C['hazard'], .02)


def facade(k, wide, floors, deep, wall, seed):
    """A city block seen from +z: shop level, storeys of framed windows, cornice, roof plant. The back stays plain."""
    storey, base = 3.3, 4.2
    height = base + floors * storey
    face = deep / 2
    k.box(wide, height, deep, 0, -.1, 0, wall, .08)
    k.box(wide + .5, .5, deep + .5, 0, base - .35, 0, C['dark'], .06)
    k.box(wide + .7, .55, deep + .7, 0, height - .35, 0, C['grey'], .1)
    k.box(wide + .1, .9, deep + .1, 0, height, 0, wall, .06)
    k.mark()
    bays = round(wide / 2.6)
    for i in range(bays + 1):
        k.box(.42, height - .4, .34, -wide / 2 + .25 + i * (wide - .5) / bays, 0, face + .08, C['concrete'], .05, cap=9)
    for i in range(bays):
        x = -wide / 2 + .25 + (i + .5) * (wide - .5) / bays
        shop = hash01(i, seed)
        if shop < .5:  # shutter
            k.box(1.9, 2.9, .12, x, .15, face + .06, C['rust'] if shop < .2 else C['grey'], .03)
            for j in range(7):
                k.box(1.84, .08, .08, x, .4 + j * .38, face + .14, C['dark'], 0)
        else:
            k.box(1.9, 2.4, .1, x, .55, face + .05, C['glass'], .02)
            k.box(2.1, .1, .8, x, 3.05, face + .4, C['red'] if shop > .8 else C['olive'], .03, turn=(.35, 0, 0))
        if shop > .6:
            k.lamp(1.5, .34, .1, x, 3.62, face + .3, 'amber' if shop > .8 else 'cold')
        for f in range(floors):
            y = base + f * storey
            lit = hash01(i * 3 + f, seed, f)
            k.box(1.62, 2.2, .1, x, y + .5, face + .02, C['glass'], 0, cap=9)
            k.box(1.9, .16, .4, x, y + .36, face + .14, C['concrete'], 0, cap=9)
            k.box(1.78, .22, .22, x, y + 2.7, face + .08, C['concrete'], 0, cap=9)
            k.box(.08, 2.2, .1, x, y + .5, face + .08, C['dark'], 0, cap=9)
            if lit > .6:
                k.lamp(.7, 1.9, .03, x + (.4 if lit > .8 else -.4), y + 2.6, face + .085, 'warm' if lit < .93 else 'cold')
            if .2 < lit < .34:
                k.box(.8, .5, .5, x, y + .55, face + .3, C['white'], .04)
    if seed % 2:  # fire escape
        x, z = wide / 2 - 3, face + .6
        for f in range(floors):
            y = base + f * storey + .3
            k.box(3.4, .08, 1, x, y, z, C['dark'], .02)
            k.rail([(x - 1.7, y, z + .5), (x + 1.7, y, z + .5)], 1, C['dark'])
            if f < floors - 1:
                k.pipe([(x - 1.5, y, z + .3), (x + 1.5, y + storey, z + .3)], .06, C['dark'], sides=4)
                k.pipe([(x - 1.5, y, z - .3), (x + 1.5, y + storey, z - .3)], .06, C['dark'], sides=4)
                for j in range(8):
                    k.box(.3, .04, .6, x - 1.3 + j * .37, y + .2 + j * .41, z, C['dark'], 0)
    for i in range(3):
        x = -wide / 3 + i * wide / 3
        k.box(1.6, 1.1, 1.4, x, height + .1, (i - 1) * .5, C['steel'], .06)
    k.pipe([(wide / 4, height, 0), (wide / 4, height + 4.4, 0)], .06, C['steel'], sides=5)


@piece('concrete', 4.4)
def facade_a(k):
    facade(k, 15, 4, 4.4, C['concrete'], 1)


@piece('concrete', 4.4)
def facade_b(k):
    facade(k, 15, 6, 4.4, C['grey'], 2)


@piece('concrete', 4.4)
def facade_c(k):
    facade(k, 15, 3, 4.4, (.22, .1, .07), 5)


@piece('concrete', 3.4)
def wall_city(k):  # 14 long, 2.4 high: a street wall between two façades
    k.box(14, .5, 1.7, 0, -.1, 0, C['grey'], .08)
    for i in range(4):
        x = -5.25 + i * 3.5
        k.box(3.42, 2.1, .7, x, .3, 0, C['concrete'], .08, top=(1, .8))
        k.box(3.5, .24, .95, x, 2.35, 0, C['grey'], .06)
    for i in range(5):
        k.box(.5, 2.75, 1, -7 + i * 3.5, 0, 0, C['concrete'], .08)
    k.mark()
    for x in (-5.2, -1.7, 1.7, 5.2):
        k.pipe([(x, 2.5, 0), (x, 3.3, 0), (x, 3.6, .3)], .05, C['dark'], sides=5)
    for y in (2.85, 3.15, 3.45):
        k.pipe([(-7, y, (y - 2.8) * .4), (7, y, (y - 2.8) * .4)], .025, C['steel'], sides=4)


@piece('masonry', 3.6)
def wall_temple(k):  # 14 long, 6.6 high, leaning back
    outline = [(1.9, 0), (1.9, .9), (1.55, 1.05), (1.4, 3.1), (1.52, 3.2), (1.5, 3.6), (1.3, 3.7), (1.12, 6), (1.35, 6.15), (1.3, 6.6)]
    k.slab([*outline, *[(-z, y) for z, y in reversed(outline)]], 14, (0, 0, 0), C['stone'], bevel=.07)
    k.mark()
    for s in SIDES:
        for x in (-4.65, 0, 4.65):  # sunk panels between engaged piers
            k.box(3.2, 1.7, .2, x, 1.2, s * 1.42, C['stoneDark'], .07, turn=(-s * .07, 0, 0))
            k.box(2.5, 1.1, .16, x, 1.5, s * 1.55, C['stone'], .06, turn=(-s * .07, 0, 0))
            k.box(.5, 1.5, .14, x, 4.1, s * 1.32, C['stoneDark'], .05, turn=(-s * .08, 0, 0))
        for i, x in enumerate((-7, -2.33, 2.33)):
            k.box(1.15, 6.9, .9, x, 0, s * 1.55, C['stone'], .1, top=(.7, .7), shift=(0, -s * .45))
            k.box(1.3, .5, .9, x, 6.4, s * 1.1, C['stoneDark'], .08)
            k.box(.86, .7, .3, x, 5.2, s * 1.42, C['stoneDark'], .06, turn=(0, 0, pi / 4))
    for i in range(7):
        k.box(1.75, .35 + hash01(i, 3) * .5, 1.9, -6 + i * 2, 6.5, 0, C['stone'] if i % 2 else C['stoneDark'], .09)


@piece('resin', 3)
def wall_hive(k):  # 14 long, 7.8 high
    def flesh(u, v, face):
        x = u * 14
        edge = min(1, min(u, 1 - u) * 14)
        fold = abs(sin(x * pi / 3.5)) ** .6
        push = 1.5 * (1 - v) ** 1.4 + fold * (.75 - .3 * v) + .28 * sin(v * 17 + sin(x * 1.7) * 1.4) * edge
        return push + .18 * sin(x * 2.6 + face) * sin(v * 9) * edge, .5 * sin(x * .9) * v * edge
    k.sheet(flesh, 14.1, 7.7, (0, -.2, 0), C['resin'], 34, 15, .25, smooth=True)
    k.mark()
    for i in range(5):  # tendons drawn from the ground to the crest
        x = -7 + i * 3.5
        for s in SIDES:
            lean = (hash01(i, s) - .5) * (0 if i in (0, 4) else 1.6)
            k.pipe([(x, -.2, s * 2.5), (x + lean * .3, 1.6, s * 1.75), (x + lean * .7, 4, s * 1.2), (x + lean, 6.3, s * .95), (x + lean, 8.3, s * .3), (x + lean, 8.9, 0)], [.62, .46, .36, .32, .26, .05], C['resinDark'], sides=8)
    for i in range(4):
        x = -5.25 + i * 3.5
        for s in SIDES:
            k.ring(1.15, .17, x, 3.3, s * .95, C['bone'] if i % 2 else C['resinDark'], arc=pi * 1.5, start=-pi * .25, sides=12)
            k.ring(.72, .13, x, 3.3, s * .8, C['resinDark'], arc=pi * 1.5, start=pi * .4, sides=10)
    k.ball(.3, -5.25, 3.3, 1, L['hive'], (.8, 1.3, .5), glow=True)
    k.ball(.3, 1.75, 3.3, -1, L['hive'], (.8, 1.3, .5), glow=True)


@piece('rock', 3)
def wall_desert(k):  # 15 long, 6.8 high
    def cliff(u, v, face):
        x = u * 15
        edge = min(1, min(u, 1 - u) * 8)
        bed = math.floor(v * 6 + .5 * sin(x * .5)) / 6
        jut = hash01(math.floor(bed * 6 + .1), face, 2)
        push = 1.7 * (1 - v) ** 1.2 + .75 * jut * (1 - v * .4) + edge * (.55 * sin(x * 1.15 + face * 2 + bed * 9) + .3 * sin(x * 2.7 + bed * 21))
        return max(-.2, push), v * edge * (1.1 * sin(x * .8 + 1) + .6 * sin(x * 2.1))
    k.sheet(cliff, 15.1, 6.9, (0, -.3, 0), C['sand'], 30, 14, .5)
    k.mark()
    for i in range(7):
        s = 1 if i % 2 else -1
        k.ball(.75 + hash01(i, 8) * .7, -6.4 + i * 2.1, .2, s * (2.4 + hash01(i, 5) * .8), C['sand'], (1.2, .75, 1), 2, .16, i)


# ---------------------------------------------------------------- closed volumes of a front
@piece('hull')
def bunker_station(k):  # 9 x 6, 3.1 high
    outline = [(3, 0), (3, .55), (2.72, .8), (2.72, 2.2), (2.35, 2.85), (-2.35, 2.85), (-2.72, 2.2), (-2.72, .8), (-3, .55), (-3, 0)]
    k.slab(outline, 8.4, (0, 0, 0), C['steel'], bevel=.07)
    for e in SIDES:
        k.slab([(z * 1.02, y * 1.03) for z, y in outline], .42, (e * 4.28, 0, 0), C['dark'], bevel=.06)
        k.box(.12, 1.7, 1.5, e * 4.5, .45, .7, C['grey'], .05)
        k.box(.08, .1, .5, e * 4.56, 1.2, .3, C['hazard'], .02)
        k.box(.16, .8, .9, e * 4.48, 1.1, -1.3, C['dark'], .04)
    for s in SIDES:
        for x in (-2.8, 0, 2.8):
            k.box(2.2, 1.25, .14, x, .85, s * 2.76, C['white'], .05)
            k.box(1.7, .42, .12, x, 1.45, s * 2.84, C['glass'], .03)
            k.lamp(1.5, .06, .04, x, 1.98, s * 2.92, 'cold')
        for x in (-4, -1.4, 1.4, 4):
            k.box(.3, 2.5, .4, x, .05, s * 2.8, C['dark'], .06, top=(1, .5), shift=(0, -s * .15))
        k.tube(.09, .09, 8.2, 0, .68, s * 2.98, C['rust'], axis='x', sides=8)
        k.rail([(-4, 2.85, s * 2.2), (4, 2.85, s * 2.2)], .24, C['hazard'], posts=False)
    for x, w in ((-2.4, 2.2), (2.2, 1.8)):
        k.box(w, .3, 2.4, x, 2.82, 0, C['grey'], .06)
        k.tube(.7, .7, .14, x, 3.1, 0, C['dark'], sides=16)
        for i in range(4):
            k.box(1.2, .04, .16, x, 3.18, 0, C['steel'], 0, turn=(0, i * pi / 4, 0))
    k.box(.9, .22, .9, 0, 2.84, -.9, C['hazard'], .04)
    k.pipe([(3.6, 2.8, -1.6), (3.6, 3.02, -1.6), (1.2, 3.02, -1.8), (-3.4, 3.02, -1.8), (-3.4, 2.8, -1.8)], .08, C['rust'], sides=6)


@piece('concrete')
def bunker_city(k):  # 9 x 6, 4.2 high: an electrical substation
    k.box(9, .5, 6, 0, -.05, 0, C['grey'], .07)
    k.box(8.5, 3.2, 5.5, 0, .4, 0, C['concrete'], .09)
    k.box(9, .34, 6, 0, 3.5, 0, C['grey'], .07)
    for s in SIDES:
        for i in range(5):
            k.box(.4, 3.2, .3, -4.1 + i * 2.05, .4, s * 2.8, C['concrete'], .05)
        for i, x in enumerate((-3.07, -1.02, 1.02, 3.07)):
            if (i + (s > 0)) % 3 == 0:
                k.box(1.4, 2.4, .1, x, .5, s * 2.78, C['olive'], .04)
                k.box(.06, 2.3, .06, x, .55, s * 2.86, C['dark'], 0)
                k.box(.5, .4, .04, x - .35, 1.8, s * 2.85, C['hazard'], .01)
            else:
                k.box(1.5, 1.6, .1, x, 1.2, s * 2.76, C['dark'], .03)
                for j in range(8):
                    k.box(1.42, .05, .14, x, 1.28 + j * .19, s * 2.84, C['steel'], 0, turn=(s * .6, 0, 0))
        k.lamp(.5, .14, .2, 0, 3.25, s * 3, 'warm')
        k.box(8.8, .5, .2, 0, 3.8, s * 2.85, C['concrete'], .05)
    for e in SIDES:
        k.box(.2, .5, 5.6, e * 4.35, 3.8, 0, C['concrete'], .05)
        k.box(.12, 2.1, 1.2, e * 4.28, .5, .8, C['grey'], .04)
        k.pipe([(e * 4.35, .4, -1.7), (e * 4.35, 3.4, -1.7)], .07, C['steel'], sides=6)
        k.pipe([(e * 4.35, .4, -2), (e * 4.35, 3.4, -2)], .05, C['dark'], sides=6)
    for x in (-2.6, 0, 2.6):
        k.box(1.5, .38, 1.6, x, 3.82, 0, C['steel'], .05)
        k.tube(.5, .5, .1, x, 4.18, 0, C['dark'], sides=12)


@piece('masonry')
def bunker_temple(k):  # 5 x 6, 5.5 high: a shrine
    for i, (w, d, h) in enumerate(((5, 6, .55), (4.6, 5.5, .5))):
        k.box(w, h, d, 0, sum((.55, .5)[:i]) - .03, 0, C['stoneDark'], .08)
    k.box(3.7, 2.9, 4.6, 0, 1, 0, C['stone'], .1, top=(.9, .92))
    for s in SIDES:
        for e in SIDES:
            k.box(.85, 3.2, .85, e * 1.85, .95, s * 2.3, C['stone'], .1, top=(.78, .78), shift=(-e * .12, -s * .12))
        k.box(1.7, 2, .2, 0, 1.2, s * 2.32, C['stoneDark'], .06, top=(.8, 1))
        k.box(1.1, 1.4, .18, 0, 1.5, s * 2.4, C['stone'], .05, top=(.75, 1))
        k.lamp(.07, .9, .05, 0, 2.6, s * 2.52, 'red')
        for x in (-.32, .32):
            k.lamp(.07, .5, .05, x, 2.35, s * 2.52, 'red', turn=(0, 0, x))
        k.box(.2, 1.6, 2.6, s * 1.86, 1.5, 0, C['stoneDark'], .06)
    k.box(4.8, .6, 5.6, 0, 3.95, 0, C['stoneDark'], .1)
    k.box(3.9, .5, 4.5, 0, 4.5, 0, C['stone'], .09)
    k.box(2.7, .5, 3.1, 0, 4.95, 0, C['stoneDark'], .08)


@piece('resin', 2.4)
def bunker_hive(k):  # 9 x 6, 5.8 high
    k.ball(1, 0, 0, 0, C['resin'], (4.1, 4.6, 2.75), 4, .07, 2)
    for i in range(7):
        x = -3.4 + i * 1.13
        top = 5.5 * math.sqrt(max(.12, 1 - (x / 4.6) ** 2)) + .25
        k.pipe([(x * 1.06, -.2, 2.85), (x * 1.02, top * .42, 2.6), (x * .95, top * .82, 1.6), (x * .9, top, 0), (x * .95, top * .82, -1.6), (x * 1.02, top * .42, -2.6), (x * 1.06, -.2, -2.85)], [.42, .3, .24, .22, .24, .3, .42], C['resinDark'] if i % 2 else C['bone'], sides=7)
    for s in SIDES:
        for i in range(4):
            k.ring(1.15 - i * .2, .2, .1, 1.5, s * (2.75 - i * .1), C['resinDark'], sides=14)
        k.ball(.55, .1, 1.5, s * 2.3, L['hive'], (.8, .8, .4), glow=True)
        for i in range(6):
            k.ball(.5 + hash01(i, s) * .3, -3.9 + i * 1.6, .1, s * 2.7, C['resin'], (1.1, .8, .7), 2, .1, i)


@piece('rock', 2.4)
def bunker_desert(k):  # 7.5 x 7, 4.4 high: a split outcrop
    k.ball(1, -.6, -.2, .2, C['sand'], (3.1, 4.4, 3), 4, .2, 4)
    k.ball(1, 1.9, -.2, -.6, C['sand'], (1.9, 3.1, 2.4), 3, .22, 9)
    k.ball(1, .9, -.1, 2.1, C['sand'], (2.2, 1.5, 1.3), 3, .2, 6)
    for i in range(6):
        a = i * 1.1
        k.ball(.55 + hash01(i, 4) * .4, sin(a) * 3.2, .15, cos(a) * 2.9, C['sand'], (1.1, .7, 1), 2, .18, i + 11)


# ---------------------------------------------------------------- high ground: deck 9 x 9 at 4.4, ramps 5 wide, 15 long
def deck_top(k, color, lines=True):
    k.box(9, .3, 9, 0, 4.1, 0, color, .05)


@piece('hull')
def stand_station(k):
    k.box(8.6, 4.1, 8.6, 0, 0, 0, C['steel'], .1)
    deck_top(k, C['dark'])
    for q in range(4):
        t = (0, q * pi / 2, 0)
        at = lambda x, z: (x * cos(t[1]) + z * sin(t[1]), -x * sin(t[1]) + z * cos(t[1]))
        put = lambda w, h, d, x, y, z, color, b=.05, **o: k.box(w, h, d, at(x, z)[0], y, at(x, z)[1], color, b, turn=t, **o)
        for x in (-4.3, -1.45, 1.45, 4.3):
            put(.42, 4.2, .42, x, 0, 4.36, C['dark'], .07)
        put(8.9, .45, .3, 0, 0, 4.4, C['dark'])
        put(8.9, .2, .2, 0, 3.88, 4.45, C['hazard'], .03)
        for i, x in enumerate((-2.87, 0, 2.87)):
            if (i + q) % 3 == 1:
                put(1.7, 2.7, .12, x, .5, 4.33, C['white'])
                put(.5, .5, .06, x, 2.2, 4.42, C['glass'], .02)
                k.lamp(1.2, .08, .06, at(x, 4.46)[0], 3.5, at(x, 4.46)[1], 'cold', turn=t)
            else:
                put(2.2, 2.6, .1, x, .65, 4.32, C['grey'])
                for j in range(6):
                    put(1.8, .09, .1, x, .95 + j * .34, 4.42, C['dark'], 0)
        for y in (3.45, 3.65):
            c = at(0, 4.62)
            k.tube(.06, .06, 8.8, c[0], y, c[1], C['rust'], axis='x', sides=6, turn=t)


@piece('concrete')
def stand_city(k):
    k.box(8.7, 4.1, 8.7, 0, 0, 0, C['concrete'], .1)
    deck_top(k, C['grey'])
    for q in range(4):
        a = q * pi / 2
        at = lambda x, z: (x * cos(a) + z * sin(a), -x * sin(a) + z * cos(a))
        put = lambda w, h, d, x, y, z, color, b=.05, **o: k.box(w, h, d, at(x, z)[0], y, at(x, z)[1], color, b, turn=(0, a, 0), **o)
        for x in (-4.1, -1.4, 1.4, 4.1):
            put(.75, 4.1, .4, x, 0, 4.4, C['concrete'], .08, top=(.8, .4), shift=(0, 0))
        for x in (-2.75, 0, 2.75):
            put(1.5, .5, .2, x, 2.3, 4.36, C['dark'], .04)
            put(1.7, .16, .5, x, 2.85, 4.45, C['concrete'], .04)
            put(1.5, 1.2, .08, x, .5, 4.36, C['grey'], .03)
        put(9, .3, .25, 0, 3.75, 4.42, C['hazard'], .04)
        c = at(-2.75, 4.5)
        k.lamp(.5, .14, .14, c[0], 3.6, c[1], 'warm', turn=(0, a, 0))


@piece('masonry')
def stand_temple(k):
    for i, (w, h) in enumerate(((9, .8), (8.7, 1.15), (8.45, 1.1), (8.2, 1.05))):
        y = (0, .8, 1.95, 3.05)[i]
        k.box(w, h, w, 0, y, 0, C['stone'] if i % 2 else C['stoneDark'], .1, top=(.985, .985))
    deck_top(k, C['stoneDark'])
    for q in range(4):
        a = q * pi / 2
        at = lambda x, z: (x * cos(a) + z * sin(a), -x * sin(a) + z * cos(a))
        put = lambda w, h, d, x, y, z, color, b=.06, **o: k.box(w, h, d, at(x, z)[0], y, at(x, z)[1], color, b, turn=(0, a, 0), **o)
        for x in (-3.9, 3.9):
            put(1.1, 4.1, .6, x, 0, 4.2, C['stone'], .1, top=(.8, .7))
        put(3.4, 2.1, .25, 0, .9, 4.25, C['stoneDark'], .08, top=(.86, 1))
        put(2.5, 1.5, .2, 0, 1.15, 4.36, C['stone'], .06, top=(.84, 1))
        for x, y, tilt in ((0, 2.3, 0), (-.5, 2.1, .5), (.5, 2.1, -.5)):
            c = at(x, 4.5)
            k.lamp(.09, .8, .05, c[0], y, c[1], 'red', turn=(0, a, tilt))


@piece('resin', 2.4)
def stand_hive(k):
    k.box(7.6, 4, 7.6, 0, 0, 0, C['resinDark'], .3)
    k.ball(1, 0, 4.0, 0, C['resin'], (4.9, .36, 4.9), 4, .02, 1)
    k.box(9, .3, 9, 0, 4.08, 0, C['resin'], .12)
    for q in range(4):
        a = q * pi / 2
        at = lambda x, y, z: (x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a))
        for i in range(8):
            x = -4.1 + i * 1.17
            bend = (hash01(i, q) - .5) * .8
            k.pipe([at(x, -.2, 4.7 + hash01(i, q, 1) * .3), at(x + bend * .4, 1.4, 4.15), at(x + bend, 3, 4.1), at(x + bend, 4.2, 4.5)], [.6, .44, .34, .3], C['resin'] if i % 2 else C['resinDark'], sides=7)
        k.ring(.8, .18, *at(.6, 1.9, 4.35), C['bone'], turn=(0, a, 0), sides=12)
        k.ball(.45, *at(.6, 1.9, 4.2), L['hive'], (.8, .8, .3), turn=(0, a, 0), glow=True)


@piece('timber', 2.6)
def stand_jungle(k):
    k.box(8, 4, 8, 0, 0, 0, C['bark'], .1)
    deck_top(k, C['wood'])
    for i in range(18):
        k.box(.46, .12, 9.1 + hash01(i, 2) * .3, -4.25 + i * .5, 4.3, 0, C['wood'] if i % 3 else C['bark'], .03)
    for q in range(4):
        a = q * pi / 2
        at = lambda x, z: (x * cos(a) + z * sin(a), -x * sin(a) + z * cos(a))
        for i in range(12):
            c = at(-4.2 + i * .764, 4.18 + hash01(i, q) * .1)
            k.tube(.38, .33, 4 + hash01(i, q, 3) * .3, c[0], -.1, c[1], C['wood'] if hash01(i, q, 5) > .4 else C['bark'], sides=9, bevel=.03, turn=(0, i, 0))
        for y in (1, 2.9):
            c = at(0, 4.6)
            k.tube(.16, .16, 9.3, c[0], y, c[1], C['bark'], axis='x', sides=7, turn=(0, a, 0))
            for x in (-3, 0, 3):
                c = at(x, 4.55)
                k.ring(.25, .05, c[0], y, c[1], C['canvas'], axis='x', sides=9, thick=4, turn=(0, a, 0))


def ramp(k, deck, beam, rail=None, planks=0):
    """Same slope as walkRampGeometry: from z -7.5 at 0 to z +7.5 at 4.4."""
    slope = math.atan2(4.4, 15)
    long = math.hypot(15, 4.4)
    k.slab([(-7.5, -.24), (7.5, 4.16), (7.5, 4.4), (-7.5, 0)], 5, (0, 0, 0), deck, bevel=.03)
    for s in SIDES:
        k.slab([(-7.4, -.1), (7.5, 4.0), (7.5, 4.55), (-7.5, .15), (-7.5, -.1)], .22, (s * 2.55, 0, 0), beam, bevel=.04)
        for i in range(1, 5):
            z = -7.5 + i * 3.1
            top = (z + 7.5) * 4.4 / 15 - .2
            k.box(.3, top, .3, s * 2.2, 0, z, beam, .05)
            if i > 1:
                k.pipe([(s * 2.2, .2, z), (s * 2.2, top - .5, z - 1.6)], .09, beam, sides=5)
    for i in range(planks):
        z = -7.1 + i * 14.4 / planks
        k.box(4.8, .07, .16, 0, (z + 7.5) * 4.4 / 15 - .01, z, rail or beam, .02, turn=(-slope, 0, 0))


@piece('hull')
def ramp_station(k):
    ramp(k, C['grey'], C['dark'], C['steel'], 24)


@piece('concrete')
def ramp_city(k):
    ramp(k, C['concrete'], C['grey'], C['grey'], 14)


@piece('masonry')
def ramp_temple(k):
    k.slab([(-7.5, -.2), (7.5, -.2), (7.5, 4.4), (-7.5, 0)], 5, (0, 0, 0), C['stone'], bevel=.05)
    for s in SIDES:
        k.slab([(-7.6, -.1), (7.5, -.1), (7.5, 4.8), (-7.6, .4)], .5, (s * 2.62, 0, 0), C['stoneDark'], bevel=.07)
    for i in range(16):
        z = -7 + i * .94
        k.box(4.6, .07, .3, 0, (z + 7.5) * 4.4 / 15 - .01, z, C['stoneDark'], .02, turn=(-math.atan2(4.4, 15), 0, 0))


@piece('resin', 2.4)
def ramp_hive(k):
    k.slab([(-7.5, -.2), (7.5, -.2), (7.5, 4.4), (-7.5, 0)], 4.9, (0, 0, 0), C['resinDark'], bevel=.05)
    for s in SIDES:
        for r, off, tone in ((.34, 2.5, 'resin'), (.24, 2.85, 'resinDark')):
            k.pipe([(s * (off + .15 * sin(i * 1.9)), max(-.1, (i * 1.5) * 4.4 / 15 + .1 * sin(i * 2.3)), -7.5 + i * 1.5) for i in range(11)], r, C[tone], sides=7)
        for i in range(6):
            z = -5 + i * 2.3
            y = (z + 7.5) * 4.4 / 15
            k.pipe([(s * 3.2, -.1, z), (s * 2.8, y * .5, z + .2), (s * 2.4, y, z)], [.4, .28, .2], C['resin'], sides=6)


@piece('timber', 2.6)
def ramp_jungle(k):
    ramp(k, C['wood'], C['bark'], C['bark'], 26)


# ---------------------------------------------------------------- landing mark: the two posts of an objective, 3.6 high
@piece('hull')
def beacon(k):
    k.tube(.42, .34, .2, 0, 0, 0, C['dark'], sides=10)
    k.box(.3, 3.1, .3, 0, .15, 0, C['steel'], .05, top=(.6, .6))
    for y in (.9, 1.7, 2.5):
        k.box(.36 - y * .04, .1, .36 - y * .04, 0, y, 0, C['dark'], .02)
    k.tube(.17, .17, .12, 0, 3.2, 0, C['dark'], sides=10)
    k.tube(.13, .1, .3, 0, 3.3, 0, L['white'], sides=10, glow=True)
    for a in range(3):
        k.box(.08, .3, .4, sin(a * 2.09) * .26, .1, cos(a * 2.09) * .26, C['steel'], .02, turn=(0, a * 2.09, 0), top=(1, .2))
    k.lamp(.05, 1.7, .05, 0, 2.4, .15, 'white')


# ---------------------------------------------------------------- vehicles and places, inside the volumes of FrontSetPieces
def pad(k, w, d, mark='hazard'):
    k.box(w * 2, .12, d * 2, 0, -.03, 0, C['grey'], .03)
    for x in SIDES:
        for z in SIDES:
            k.box(1.6, .03, .18, x * (w - 1), .08, z * (d - .3), C[mark], 0).box(.18, .03, 1.6, x * (w - .3), .08, z * (d - 1), C[mark], 0)


def wheel(k, r, wide, x, y, z, hub='steel'):
    k.tube(r, r, wide, x, y, z, C['rubber'], axis='z', sides=20, bevel=.09)
    k.tube(r * .56, r * .56, wide + .04, x, y, z, C[hub], axis='z', sides=12, bevel=.03)
    k.tube(r * .2, r * .2, wide + .16, x, y, z, C['dark'], axis='z', sides=8, bevel=.02)
    for i in range(12):  # treads
        a = i / 12 * math.tau
        k.box(r * .24, .05, wide + .02, x + cos(a) * r, y + sin(a) * r - .025, z, C['rubber'], 0, turn=(0, 0, a - pi / 2))


def truck(k, x, tank):
    paint = C['olive']
    k.box(7.2, .24, .9, x + .1, .82, 0, C['dark'], .04)
    # Cab over the front axle: raked windscreen, separate doors, bull bar.
    k.slab([(-1, 0), (1.12, 0), (1.12, .95), (.72, 1.95), (-1, 1.95)], 2.44, (x + 2.85, 1.02, 0), paint, axis='z', bevel=.09)
    k.box(.05, .84, 2, x + 3.82, 2.08, 0, C['glass'], .02, turn=(0, 0, .38))
    k.box(.18, .5, 2.5, x + 4.05, .66, 0, C['dark'], .05)
    for i in range(5):
        k.box(.05, .5, .2, x + 3.99, 1.25, -.7 + i * .35, C['dark'], 0)
    for s in SIDES:
        k.box(1.15, 1.6, .06, x + 2.75, 1.16, s * 1.23, paint, .03)
        k.box(.8, .62, .05, x + 2.68, 2.12, s * 1.25, C['glass'], .02)
        k.box(.2, .05, .06, x + 2.35, 1.85, s * 1.29, C['dark'], 0)
        k.box(.08, .5, .3, x + 3.55, 2.1, s * 1.5, C['dark'], .03)
        k.box(.08, .22, .34, x + 3.99, 1.02, s * .95, C['white'], .02)
        k.lamp(.04, .17, .26, x + 4.05, 1.22, s * .95, 'warm')
        k.box(1.6, .1, .5, x + 2.85, 1.02, s * 1.22, C['dark'], .03)
        k.box(3.2, .1, .5, x - 1.6, 1.12, s * 1.2, C['dark'], .03)
        k.box(.9, .55, .4, x + .85, .5, s * 1.05, C['grey'], .06)
        for w in (-2.7, -1.35, 2.85):
            wheel(k, .6, .42, x + w, .6, s * 1.08)
    if tank:
        k.tube(1.06, 1.06, 4.7, x - 1.25, 2.12, 0, C['steel'], axis='x', sides=22, bevel=.22)
        for dx in (-3.1, -1.9, -.6, .6):
            k.ring(1.08, .06, x + dx, 2.12, 0, C['dark'], axis='x', sides=22, thick=5)
        for dx in (-2.4, -.1):
            k.tube(.3, .3, .16, x + dx, 3.1, 0, C['dark'], sides=12)
        k.box(4.4, .06, .5, x - 1.25, 3.12, .5, C['dark'], .01)
        k.box(4, .5, 1.6, x - 1.25, .95, 0, C['dark'], .06)
        k.box(1.2, .5, .03, x - 1.25, 2, 1.07, C['hazard'], .01)
    else:
        k.box(4.7, .16, 2.44, x - 1.15, 1.1, 0, C['dark'], .04)
        for s in SIDES:
            k.box(4.7, .62, .08, x - 1.15, 1.26, s * 1.2, paint, .03)
            for i in range(5):
                k.box(.09, .66, .14, x - 3.4 + i * 1.12, 1.24, s * 1.24, paint, .02)
        outline = [(-1.18, 1.85), (-1.18, 2.7), (-.85, 3.1), (0, 3.22), (.85, 3.1), (1.18, 2.7), (1.18, 1.85)]
        k.slab(outline, 4.6, (x - 1.15, 0, 0), C['canvas'], bevel=.05, cap=1.4)
        for i in range(5):
            k.pipe([(x - 3.4 + i * 1.12, y + .02, z * 1.01) for z, y in outline], .05, C['wood'], sides=5)


@piece('hull', 2.4)
def place_convoy(k):
    truck(k, -5, False)
    truck(k, 4.2, True)


@piece('hull', 2.6)
def place_shuttle(k):  # nose to +x
    pad(k, 7.8, 6.2, 'white')
    k.ring(5.4, .05, 0, .1, 0, C['hazard'], axis='y', sides=48, thick=4)
    hull = [(1.0, 1.15), (1.62, 1.75), (1.62, 2.6), (1.15, 3.35), (.55, 3.62)]
    outline = [*hull, *[(-z, y) for z, y in reversed(hull)]]
    k.slab(outline, 7.6, (-1.1, 0, 0), C['white'], bevel=.1, cap=1.8)
    # Nose: three shrinking frames towards the cockpit.
    def frame(x, s, drop):
        return [(x, (y - 1.15) * s + 1.15 - drop, z * s) for z, y in outline]
    bm = bmesh.new()
    rings = [[bm.verts.new(p) for p in frame(x, s, d)] for x, s, d in ((2.7, 1, 0), (4.4, .9, .02), (5.9, .62, .02), (6.95, .3, -.05))]
    for a, b in zip(rings, rings[1:]):
        for i in range(len(a)):
            j = (i + 1) % len(a)
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(rings[-1]); bm.faces.new(rings[0])
    k._keep(bm, C['white'], (0, 0, 0), (0, 0, 0), False, False, 1.4)
    k.slab([(3.2, 3.78), (4.4, 3.56), (5.85, 2.72), (5.7, 2.4), (4.4, 2.9), (3.2, 3.2)], 1.28, (0, 0, 0), C['glass'], axis='z', bevel=.05)
    for x in (3.9, 4.75):
        k.slab([(x - .06, 3.7 - (x - 3.9) * .32), (x + .06, 3.68 - (x - 3.9) * .32), (x + .1, 2.8), (x, 2.8)], 1.34, (0, 0, 0), C['white'], axis='z', bevel=0)
    for x in (-4.2, -2.4, -.6, 1.2, 2.6):  # frames of the hull
        k.slab([(z * 1.025, (y - 2.35) * 1.02 + 2.35) for z, y in outline], .12, (x, 0, 0), C['grey'], bevel=.02)
    k.box(3.2, .14, 1.2, -1.6, 3.6, 0, C['dark'], .05)
    for s in SIDES:
        k.box(7, .34, .08, -1.2, 1.95, s * 1.64, C['blue'], .02)
        k.box(1.3, 1.5, .08, .2, 1.6, s * 1.62, C['grey'], .05)
        k.box(.5, .4, .06, .2, 2.4, s * 1.67, C['glass'], .02)
        k.lamp(4.6, .05, .04, -1.6, 2.72, s * 1.62, 'cold')
        k.slab([(-4.6, s * 1.3), (.8, s * 1.3), (-1.6, s * 4.2), (-4.9, s * 4.2)], .26, (0, 2.45, 0), C['white'], axis='y', bevel=.08)
        k.slab([(-4.95, s * 2.2), (-4.2, s * 2.2), (-4.3, s * 4.1), (-4.98, s * 4.1)], .16, (0, 2.45, 0), C['blue'], axis='y', bevel=.04)
        k.tube(.6, .86, .9, -.9, 2.3, s * 4, C['dark'], axis='x', sides=20, bevel=.08, turn=(0, 0, pi))
        k.tube(.88, .88, 2.5, -2.6, 2.3, s * 4, C['steel'], axis='x', sides=20, bevel=.06)
        k.tube(.7, .84, .8, -4.2, 2.3, s * 4, C['dark'], axis='x', sides=20, bevel=.04)
        for i in range(8):
            a = i * pi / 4
            k.box(.7, .05, .3, -4.35, 2.3 + sin(a) * .74, s * 4 + cos(a) * .74, C['steel'], 0, turn=(-a, 0, 0))
        k.tube(.5, .5, .05, -4.63, 2.3, s * 4, L['amber'], axis='x', sides=16, glow=True)
        k.slab([(-5.2, 3.3), (-3.1, 3.3), (-4.4, 5.3), (-5.3, 5.3)], .2, (0, 0, s * 1.1), C['blue'], axis='z', bevel=.05, turn=(s * .22, 0, 0))
        for x in (-3, 3.4):
            k.pipe([(x, 1.4, s * 1), (x, .25, s * 1.35)], .12, C['steel'], sides=8)
            k.pipe([(x + .5, 1.4, s * .9), (x, .7, s * 1.2)], .07, C['dark'], sides=6)
            k.box(.8, .14, .7, x, .1, s * 1.35, C['dark'], .05)
    k.box(.1, 1.4, 2, -4.92, 1.5, 0, C['dark'], .04)
    k.box(2.2, .1, 1.8, -5.7, .1, 0, C['grey'], .03)
    k.pipe([(-2.6, 3.7, 0), (-2.6, 4.7, 0)], .04, C['steel'], sides=5)


def container(k, x, y, z, paint, turn=0, L_=6.2):
    c, s = cos(turn), sin(turn)
    put = lambda w, h, d, a, b, e, color, bev=.03: k.box(w, h, d, x + a * c + e * s, y + b, z - a * s + e * c, color, bev, turn=(0, turn, 0))
    put(L_ - .1, 2.4, 2.3, 0, .1, 0, paint)
    for f in SIDES:
        for i in range(19):
            put(.15, 2.16, .1, -L_ / 2 + .28 + i * (L_ - .56) / 18, .22, f * 1.17, paint)
        put(L_, .18, .14, 0, 0, f * 1.18, C['dark'])
        put(L_, .16, .14, 0, 2.44, f * 1.18, paint)
        for e in SIDES:
            put(.2, 2.6, .2, e * (L_ / 2 - .08), 0, f * 1.15, C['dark'])
        put(1.3, .7, .03, -1.4, 1.2, f * 1.235, C['white'], 0)
        put(.05, 2.1, .06, L_ / 2 + .05, .25, f * .5, C['steel'], 0)
        put(.05, 2.1, .06, L_ / 2 + .05, .25, f * .75, C['steel'], 0)
        put(.12, .06, .4, L_ / 2 + .06, 1.1, f * .5, C['steel'], 0)
    put(.06, 2.2, .05, L_ / 2 + .03, .2, 0, C['dark'], 0)
    for i in range(9):
        put(.12, .05, 2.2, -L_ / 2 + .5 + i * (L_ - 1) / 8, 2.5, 0, paint, 0)


@piece('hull', 2.4)
def place_containers(k):
    pad(k, 7.8, 4.4)
    container(k, -4, 0, -1.8, C['blue'])
    container(k, -4.2, 2.66, -1.6, C['rust'], .06)
    container(k, 3.4, 0, -1.8, C['olive'])
    container(k, -3.4, 0, 2, C['hazard'], -.05)
    for x, z, h in ((2.2, 1.7, 1.2), (3.9, 1.9, 1.7), (5.4, 1.6, 1.1)):
        k.box(1.4, h, 1.4, x, .08, z, C['wood'], .04)
        for s in SIDES:
            for y in (.1, h - .06):
                k.box(1.5, .16, .08, x, y, z + s * .7, C['bark'], .02).box(.08, .16, 1.5, x + s * .7, y, z, C['bark'], .02)
            k.box(.14, h, .08, x, .08, z + s * .72, C['bark'], .02, turn=(0, 0, .5 if h > 1.3 else .7))
    for x, y, z in ((-7, 5, -.2), (6.2, 2.4, -.4)):
        k.box(.6, .3, .1, x, y - .15, z - .1, C['dark'], .03)
        k.lamp(.5, .22, .1, x, y + .1, z, 'warm')


def bogie(k, x):
    k.box(2.3, .3, 1.7, x, .52, 0, C['dark'], .05)
    for w in (-.62, .62):
        k.tube(.09, .09, 2, x + w, .5, 0, C['steel'], axis='z', sides=8)
        for s in SIDES:
            k.tube(.5, .5, .14, x + w, .5, s * .86, C['steel'], axis='z', sides=20, bevel=.03)
            k.box(.4, .34, .16, x + w, .36, s * 1.06, C['dark'], .04)
    for s in SIDES:
        k.box(1.7, .16, .14, x, .62, s * 1.08, C['grey'], .03)
        for i in range(4):
            k.tube(.1, .1, .3, x - .18 + (i % 2) * .36, .3 + (i // 2) * .02, s * 1.08, C['rust'], sides=6)


@piece('hull', 2.4)
def place_train(k):
    for i in range(21):
        k.box(.34, .16, 3.2, -10.5 + i * 1.05, -.04, 0, C['bark'], .03)
    for s in SIDES:
        k.box(21.6, .06, .2, 0, .12, s * .86, C['steel'], .01).box(21.6, .1, .08, 0, .16, s * .86, C['steel'], .01)
    for x in (-9.3, -5.1, -2.1, 2.1, 5.3, 9.1):
        bogie(k, x)
    # Boxcar.
    k.box(6.6, .3, 2.5, -7.2, .92, 0, C['dark'], .05)
    k.box(6.4, 2.6, 2.4, -7.2, 1.2, 0, C['rust'], .06)
    k.slab([(-1.3, 0), (1.3, 0), (.8, .34), (-.8, .34)], 6.6, (-7.2, 3.78, 0), C['dark'], bevel=.04)
    # Flat wagon with tarpaulined load.
    k.box(6.6, .36, 2.5, 0, .92, 0, C['dark'], .05)
    k.slab([(-1.05, 0), (1.05, 0), (.98, 1.5), (.6, 1.95), (-.5, 2.05), (-.98, 1.6)], 5.5, (0, 1.25, 0), C['canvas'], bevel=.1, cap=1.1)
    for x in (-2, 0, 2):
        k.pipe([(x, 1.25, 1.12), (x, 2.75, 1.05), (x, 3.25, .6), (x, 3.35, -.5), (x, 2.85, -1.05), (x, 1.25, -1.12)], .035, C['dark'], sides=5)
    for s in SIDES:
        for i in range(12):
            k.box(.1, 2.4, .08, -10.2 + i * .545, 1.28, s * 1.22, C['rust'], .015)
        k.box(1.8, 2.3, .1, -7.2, 1.3, s * 1.27, C['rust'], .03)
        k.box(2.6, .08, .1, -6.8, 3.62, s * 1.3, C['steel'], 0)
        for x in (-10.35, -4.05):
            for i in range(6):
                k.box(.4, .04, .05, x, 1.35 + i * .4, s * 1.3, C['steel'], 0)
    # Locomotive.
    k.box(7, .34, 2.6, 7.2, .9, 0, C['dark'], .06)
    k.slab([(-1.02, 0), (1.02, 0), (1.02, 1.75), (.7, 2.25), (-.7, 2.25), (-1.02, 1.75)], 4.3, (5.95, 1.24, 0), C['hazard'], bevel=.07)
    k.slab([(8.05, 1.24), (10.5, 1.24), (10.62, 2.3), (10.3, 3.0), (9.95, 4.2), (8.05, 4.2)], 2.5, (0, 0, 0), C['hazard'], axis='z', bevel=.1)
    k.box(2.3, .14, 2.7, 9.05, 4.2, 0, C['dark'], .05)
    for z in (-.6, .6):
        k.box(.06, .85, 1, 10.18, 3.15, z, C['glass'], .02, turn=(0, 0, .28))
    for s in SIDES:
        k.box(1.4, .8, .06, 9.1, 3.1, s * 1.27, C['glass'], .02)
        for i in range(7):
            k.box(.12, 1.3, .08, 4.2 + i * .5, 1.7, s * 1.04, C['dark'], .02)
        k.rail([(3.9, 1.24, s * 1.25), (8, 1.24, s * 1.25)], .95, C['dark'])
        k.box(2.4, .3, .05, 5.9, 1.3, s * 1.05, C['white'], .01)
        k.lamp(.06, .26, .26, 10.63, 2, s * .85, 'warm')
        k.tube(.14, .14, .5, 10.85, 1.05, s * .8, C['steel'], axis='x', sides=10)
    k.box(.3, .5, 2.4, 10.7, .55, 0, C['dark'], .06)
    k.tube(.32, .36, .55, 5.2, 3.45, 0, C['dark'], sides=12)
    k.tube(.55, .55, .12, 6.9, 3.48, 0, C['dark'], sides=16)
    k.box(.6, .3, .4, 9.1, 4.3, 0, C['dark'], .05)


@piece('hull', 1.8)
def place_scout(k):  # A clan scout ship: long carapace, two down-swept talons, exposed ribs. An interpretation.
    def shell(ratio, y0, grow):
        points = []
        for i in range(15):
            t = i / 14
            x = -5.4 + t * 11.6
            half = grow * (2.6 * math.sin(pi * min(1, t * .9 + .1)) ** .75 * (1 - .45 * t))
            points.append((x, half, y0 + .5 * sin(t * pi) - .25 * t))
        return points
    for grow, lift, tall, tone in ((1, 2.3, 1.05, 'bronze'), (.7, 2.95, .95, 'clan'), (.36, 3.6, .55, 'dark')):
        bm = bmesh.new()
        rings = []
        for x, half, y in shell(1, lift, grow):
            half = max(half, .12)
            rings.append([bm.verts.new((x, y + tall * (max(0, sin(a)) ** .8 if sin(a) > 0 else .42 * sin(a)), cos(a) * half)) for a in (j / 14 * math.tau for j in range(14))])
        for a, b in zip(rings, rings[1:]):
            for i in range(14):
                j = (i + 1) % 14
                bm.faces.new((a[i], a[j], b[j], b[i]))
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
        k._keep(bm, C[tone], (0, 0, 0), (0, 0, 0), False, False, 1.2)
    for i in range(7):
        x = -3.9 + i * 1.25
        r = 1.9 - abs(i - 2) * .2
        k.ring(r, .11, x, 2.75, 0, C['dark'], axis='x', arc=pi * .9, start=pi * .05, sides=14, thick=5)
    for s in SIDES:
        blade = [(2.2, s * 1.9), (-1.2, s * 3.1), (-4.9, s * 4.7), (-6.3, s * 5.1), (-5, s * 3.6), (-3.6, s * 2)]
        k.slab(blade, .3, (0, 2.55, 0), C['clan'], axis='y', bevel=.1, turn=(s * .1, 0, 0))
        k.slab([(a * .92 - .2, b * .97) for a, b in blade], .14, (0, 2.78, 0), C['bronze'], axis='y', bevel=.05, turn=(s * .1, 0, 0))
        k.pipe([(-5.2, 2.5, s * 4.6), (-5.9, 1.7, s * 4.9), (-5.7, .9, s * 5.05)], [.26, .17, .03], C['dark'], sides=6)
        k.tube(.62, .85, 2.3, -4.7, 2.65, s * 1.5, C['dark'], axis='x', sides=12, turn=(0, 0, pi))
        k.tube(.5, .5, .06, -5.88, 2.65, s * 1.5, L['red'], axis='x', sides=12, glow=True)
        for i in range(5):
            k.lamp(.45, .07, .05, -1.9 + i * .95, 2.72 - i * .02, s * (2.55 - i * .1), 'red', turn=(0, s * (.05 + i * .05), 0))
        k.pipe([(-1.6, 2.2, s * 1.2), (-1.7, 1.2, s * 2.1), (-1.5, .1, s * 2.3)], [.3, .22, .14], C['dark'], sides=7)
        k.box(.9, .14, .5, -1.5, 0, s * 2.35, C['dark'], .05)
        k.pipe([(5.4, 2.2, s * .3), (6.6, 1.7, s * .5), (7.2, .95, s * .28)], [.26, .17, .03], C['bronze'], sides=6)
    k.pipe([(3.2, 2, 0), (3.5, 1.1, 0), (3.4, .1, 0)], [.3, .22, .15], C['dark'], sides=7)
    k.box(.7, .14, .9, 3.4, 0, 0, C['dark'], .05)


@piece('hull', 1.8)
def place_wreck(k):  # A transport broken in two: skin still on the tail half, bare frames forward.
    bm = bmesh.new()
    rings = []
    for i in range(9):
        x = -7.5 + i * .92
        torn = i == 8
        rings.append([bm.verts.new((x + (.55 * sin(j * 2.7) + .3 * sin(j * 5.1) if torn else 0), 1.15 - x * .05 + sin(a) * (2.5 + .12 * sin(i * 2 + j)), cos(a) * (2.6 + .1 * sin(i * 3 + j * 2)))) for j, a in enumerate(j / 20 * math.tau for j in range(20))])
    for a, b in zip(rings, rings[1:]):
        for i in range(20):
            j = (i + 1) % 20
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(rings[0])
    k._keep(bm, C['steel'], (0, 0, 0), (0, 0, 0), False, False, 1.4)
    k.ball(2.35, .1, 1.2, 0, C['rubber'], (.35, .96, .98), 3)
    for i in range(6):
        x = .9 + i * 1.02
        k.ring(2.45 - i * .1, .13, x, 1.05 - i * .1, 0, C['rust'], axis='x', arc=pi * (1.5 - i * .2), start=-.2 + (i % 2) * .4, sides=18, thick=5)
    for z, y, tilt in ((1.75, 2.6, -.07), (-1.7, 2.5, -.14), (0, .35, -.03), (2.3, 1, -.09), (-2.25, .9, -.1)):
        k.box(6 - abs(z), .16, .2, 3.3, y, z, C['rust'], .03, turn=(0, 0, tilt))
    for i in range(6):
        k.box(.8, .5, .06, -6.8 + i * 1.1, 1.75, 2.58, C['glass'], .03, turn=(-.28, 0, 0))
        k.box(.95, .65, .05, -6.8 + i * 1.1, 1.68, 2.54, C['dark'], .03, turn=(-.28, 0, 0))
    k.slab([(-5.6, 1.4), (-1.4, 1.4), (-2, 5), (-3.9, 5.2)], .26, (0, 1.1, 0), C['white'], axis='y', bevel=.08, turn=(.3, 0, 0))
    k.tube(.72, .6, 1.8, -3.1, .75, 4.1, C['dark'], axis='x', sides=18, bevel=.06)
    k.slab([(-7.7, 3.2), (-5.2, 3.2), (-6.6, 6.7), (-7.9, 6.6)], .24, (0, 0, 0), C['blue'], axis='z', bevel=.06)
    k.box(2, .16, 5.4, -7, 3.6, 0, C['white'], .05)
    for x, z, w, r in ((6.4, 2.6, 2.1, .4), (7.8, -2.2, 1.7, -.6), (4.4, 3.6, 1.2, 1.2), (8.6, .6, 1.3, .2), (5.6, -3.4, 1.5, 2)):
        k.box(w, .1, w * .7, x, .12, z, C['steel'], .03, turn=(.12, r, .2))
        k.box(w * .5, .3, .3, x + .3, 0, z - .5, C['rust'], .05, turn=(0, r * 2, 0))
    for i in range(5):
        k.pipe([(1 + i * .2, 2.4 - i * .5, 1.9 - i * .5), (1.7 + i * .3, 1.7 - i * .35, 1.8 - i * .5), (1.9 + i * .5, .9 - i * .15, 2 - i * .6)], .045, C['dark'], sides=5)
    k.lamp(.16, .16, .16, .9, 3.3, 1.2, 'amber')
    k.lamp(.1, .5, .1, 1, 1.7, -1.1, 'red')


# ---------------------------------------------------------------- galleries: the covered passage between two rooms
# Drawn for a passage 20 wide (x), one module 8 long (z). Walls rise to 6.6, the vault leans in to 10.2 under a flat middle
# 13.6 wide: js/entities/Galleries.js holds the same section as a solid roof, so nothing here hangs lower than it.
def vault(k, section, long, push, color, across=40, along=8, thick=.5):
    """A bent sheet that follows a section [(x, y)...] and runs along z; push(u, z) swells it towards the passage."""
    total = [0]
    for (ax, ay), (bx, by) in zip(section, section[1:]):
        total.append(total[-1] + math.hypot(bx - ax, by - ay))

    def at(u):
        d = u * total[-1]
        i = max(0, next((j for j, t in enumerate(total) if t >= d), len(total) - 1) - 1)
        f = (d - total[i]) / max(1e-6, total[i + 1] - total[i])
        return section[i][0] + (section[i + 1][0] - section[i][0]) * f, section[i][1] + (section[i + 1][1] - section[i][1]) * f
    for side in (1, -1):
        bm = bmesh.new()
        grid = []
        for i in range(across + 1):
            u = i / across
            (x0, y0), (x1, y1), (x, y) = at(max(0, u - .02)), at(min(1, u + .02)), at(u)
            n = math.hypot(x1 - x0, y1 - y0)
            nx, ny = (y1 - y0) / n, -(x1 - x0) / n  # Towards the passage when the section runs from left to right.
            grid.append([])
            for j in range(along + 1):
                z = (j / along - .5) * long
                m = push(u, z) if side > 0 else -thick
                grid[-1].append(bm.verts.new((x + nx * m, y + ny * m, z)))
        for i in range(across):
            for j in range(along):
                bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]))
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.normal_update()
        middle = min(bm.faces, key=lambda f: abs(f.calc_center_median().x) + abs(f.calc_center_median().z))
        if middle.normal.y * side > 0:  # The inner face looks down from the vault.
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
            bm.normal_update()
        bm.verts.index_update()
        k.parts.append(([v.co.copy() for v in bm.verts], [([v.index for v in f.verts], f.normal.copy(), [v.normal.copy() for v in f.verts]) for f in bm.faces], color))
        bm.free()
    return k


SECTION = [(-10, -.1), (-10, 6.6), (-6.8, 10.2), (6.8, 10.2), (10, 6.6), (10, -.1)]
ARCH = [(-10, -.2), (-10.05, 3), (-9.7, 6.4), (-8.4, 8.9), (-6, 10.3), (-3, 10.75), (0, 10.85), (3, 10.75), (6, 10.3), (8.4, 8.9), (9.7, 6.4), (10.05, 3), (10, -.2)]


def rib(k, z, deep, wide, color, grow=0.):
    """A frame that follows the section, `deep` into the passage."""
    outer = [(x * (1.02 + grow), y + (.45 if y > 1 else 0)) for x, y in SECTION]
    inner = [(-10 + deep, -.1), (-10 + deep, 6.6 - deep * .3), (-6.8 + deep * .35, 10.2 - deep * .55), (6.8 - deep * .35, 10.2 - deep * .55), (10 - deep, 6.6 - deep * .3), (10 - deep, -.1)]
    for i in range(5):  # One convex block per side of the section.
        k.slab([outer[i], outer[i + 1], inner[i + 1], inner[i]], wide, (0, 0, z), color, axis='z', bevel=.05)


@piece('hull', 2.6)
def gallery_station(k):
    vault(k, SECTION, 8, lambda u, z: 0, C['grey'], 30, 6)
    k.box(20.6, .3, 8, 0, 10.7, 0, C['steel'], .05)
    k.mark()
    for z in (-4, 0):
        rib(k, z, .62, .46, C['dark'])
    for s in SIDES:
        for z in (-2, 2):
            k.box(.24, 2.5, 3.2, s * 9.82, .55, z, C['white'], .08)  # Padded panels, then a dark band, then a service strip.
            k.box(.2, 1.9, 3.2, s * 9.84, 4.3, z, C['white'], .08)
            for i in range(2):
                k.box(.1, .06, 2.9, s * 9.68, 1.3 + i * .85, z, C['grey'], 0)
            k.box(.3, .8, 3.3, s * 9.86, 3.2, z, C['dark'], .05)
            k.box(.12, .34, .5, s * 9.66, 3.42, z - 1, C['hazard'], .02)
            k.lamp(.05, .07, .34, s * 9.6, 3.72, z + .9, 'green' if z < 0 else 'amber')
            k.box(.5, .2, 3.3, s * 9.66, .06, z, C['rust'], .04)  # Kick rail.
            k.box(.9, .03, 3.2, s * 8.95, .0, z, C['dark'], 0)  # Drain along the foot of the wall.
            for i in range(9):
                k.box(.8, .035, .07, s * 8.95, .01, z - 1.4 + i * .35, C['steel'], 0)
        k.lamp(.08, .16, 6.9, s * 9.3, 6.5, 0, 'cold')
        k.box(.34, .3, 7.4, s * 9.5, 6.5, 0, C['steel'], .05)
        for x, y, r in ((8.7, 7.72, .2), (8.25, 8.2, .13), (7.95, 8.55, .1)):  # Pipes in the slope of the vault.
            k.tube(r, r, 8, s * x, y, 0, C['rust'] if r > .15 else C['dark'], axis='z', sides=9, bevel=0)
        k.box(1.5, .32, 8, s * 4.9, 9.82, 0, C['steel'], .05)  # Cable trays.
        for i in range(4):
            k.tube(.07, .07, 8, s * (4.45 + i * .3), 9.78, 0, C['rubber'] if i % 2 else C['red'], axis='z', sides=6, bevel=0)
    k.box(3, .5, 7.2, 0, 9.76, 0, C['white'], .1)  # Air duct with its grilles and the long lamp.
    for z in (-2, 2):
        k.box(1.5, .1, 1.5, 0, 9.7, z, C['dark'], .03)
        for i in range(5):
            k.box(1.4, .05, .06, 0, 9.67, z - .5 + i * .25, C['steel'], 0)
    for s in SIDES:
        k.lamp(.34, .06, 5.6, s * 2.3, 9.92, 0, 'white')


@piece('resin', 2.2)
def gallery_hive(k):
    def swell(u, z):
        w = sin(z * pi / 4)
        fold = abs(sin(u * 23 + .5 * sin(z * pi / 4 + u * 9))) ** .7
        return .12 + .34 * fold * (.6 + .4 * w * sin(u * 11)) + .3 * (abs(z) / 4) ** 3 + .1 * sin(u * 61)
    vault(k, ARCH, 8, swell, C['resin'], 72, 14, .6)
    k.mark()
    for i, z in enumerate((-4, -1.35, 1.35)):  # Ribs grown over the passage, thick at the foot, vertebrae along the crown.
        size = (.62, .4, .46)[i]
        line = [(x * (.965 - .012 * i), y * (.965 - .012 * i), z + (.45 * sin(j * 1.3 + i * 2) if z != -4 else 0)) for j, (x, y) in enumerate(ARCH)]
        k.pipe(line, [size * (1.25 - .75 * sin(pi * j / 12)) for j in range(13)], C['resinDark'], sides=8)
        for j in range(-3, 4):
            a = j * .2
            k.ball(.3 - .02 * abs(j), sin(a) * 10.2, 9.86 - (1 - cos(a)) * 9, z, C['bone'] if i == 0 else C['resinDark'], (1, .7, 1.35), 2, .1, j)
    for s in SIDES:
        for j in range(4):  # Tendons running along the walls.
            y = 1 + j * 1.75
            k.pipe([(s * (9.35 - .1 * j), y + .5 * sin(q * 1.6 + j), -4 + q) for q in range(9)], [.13 + .05 * sin(q * pi / 4 + j) for q in range(9)], C['resinDark'] if j % 2 else C['resin'], sides=6)
        k.ring(1.2, .2, s * 9.25, 3.2, 2.7, C['bone'], axis='x', arc=pi * 1.55, start=-pi * .2, sides=14)  # A cell in the wall, one in two lit.
        k.ring(.8, .15, s * 9.2, 3.2, 2.7, C['resinDark'], axis='x', arc=pi * 1.5, start=pi * .5, sides=12)
        k.ball(.42, s * 9.55, 3.2, 2.7, L['hive'], (.4, 1.2, 1), glow=True)
        k.ball(1.2, s * 9.6, .0, -.6, C['resin'], (.75, .55, 1.5), 3, .12, s)  # Resin that ran down and set.
        k.ball(.8, s * 9.5, .0, -3, C['resinDark'], (.8, .6, 1.2), 3, .12, 4 + s)
    for i in range(6):  # Drops drawn out from the crown.
        x, z, far = -5 + i * 2 + hash01(i, 1), -3.4 + 6.6 * hash01(i, 7), .3 + .45 * hash01(i, 3)
        k.pipe([(x, 10.5, z), (x + .05, 10.25 - far * .5, z), (x, 10.1 - far, z)], [.2, .09, .015], C['resin'], sides=6)
    k.ball(.34, 3.1, 10.05, -2.6, L['hive'], (1, .6, 1.3), glow=True)


@piece('hull', 2.6)
def gallery_ship(k):
    """A clan ship: dark cast bronze, ribs that lean like a keel turned over, writing that glows, the hunts on the walls."""
    vault(k, SECTION, 8, lambda u, z: .1 * abs(sin(z * pi / 4)), C['clan'], 30, 8)
    k.box(20.6, .3, 8, 0, 10.7, 0, C['clan'], .05)
    k.mark()
    rib(k, -4, .9, .95, C['bronze'])
    rib(k, 0, .5, .4, C['dark'])
    for s in SIDES:
        k.slab([(s * 9.95, 0), (s * 8.95, 0), (s * 9.3, 2.6), (s * 9.2, 5.2), (s * 9.95, 5.6)], .7, (0, 0, -4), C['clan'], axis='z', bevel=.08)
        for z in (-2, 2):
            k.box(.3, 3.7, 2.9, s * 9.86, .7, z, C['bronze'], .1)
            k.box(.18, 3.1, 2.3, s * 9.72, 1, z, C['dark'], .06)
            for i in range(5):  # Marks of the clan, no two rows alike: strokes and points, not letters of a known script.
                a = hash01(i, z, s)
                k.lamp(.04, .07 + .12 * (a > .5), .16 + .3 * a, s * 9.6, 1.6 + i * .5, z - .5 + .5 * hash01(i, s), 'red')
                k.lamp(.04, .07, .12, s * 9.6, 1.6 + i * .5, z + .55, 'red')
        for z in (-2, 2):  # A trophy over each panel.
            k.slab([(z + a, b) for a, b in ((-.8, 4.75), (.8, 4.75), (.5, 5.05), (-.5, 5.05))], .8, (s * 9.55, 0, 0), C['bronze'], axis='x', bevel=.04)
            k.ball(.3, s * 9.45, 5.42, z, C['bone'], (1.1, 1, .85), 3, .04, z)
            k.box(.24, .2, .3, s * 9.2, 5.08, z, C['bone'], .05)
            for q in SIDES:
                k.ball(.075, s * 9.16, 5.42, z + q * .11, C['dark'], (.6, 1, 1), 1)
        k.pipe([(s * 8.6, 7.75, -4), (s * 8.45, 7.65, -2), (s * 8.6, 7.75, 0), (s * 8.45, 7.65, 2), (s * 8.6, 7.75, 4)], .17, C['dark'], sides=8)
        k.lamp(.14, .1, 6.6, s * 9.4, 6.35, 0, 'amber')
        k.box(.9, .06, 8, s * 9.1, -.02, 0, C['bronze'], .02)
    k.slab([(-2.2, 10.2), (2.2, 10.2), (1.1, 9.55), (-1.1, 9.55)], 8, (0, 0, 0), C['bronze'], axis='z', bevel=.08)  # The keel.
    k.lamp(.5, .06, 6.4, 0, 9.53, 0, 'amber')
    for s in SIDES:
        k.slab([(s * 3.2, 10.2), (s * 5.4, 10.2), (s * 5, 9.86), (s * 3.6, 9.86)], 8, (0, 0, 0), C['dark'], axis='z', bevel=.05)


def mouth(k, body, edge, lamp):
    """The end of a gallery seen from the room: a frame thick enough to close the walls and the vault."""
    rib(k, 0, .75, 1.3, body, .04)
    for z in SIDES:
        rib(k, z * .62, 1, .24, edge, .02)
    for s in SIDES:
        k.lamp(.14, 4.4, .12, s * 9.02, 5.6, .76, lamp)
        k.lamp(.14, 4.4, .12, s * 9.02, 5.6, -.76, lamp)


@piece('hull', 2.6)
def mouth_station(k):
    mouth(k, C['steel'], C['dark'], 'amber')
    for s in SIDES:
        for i in range(5):
            k.box(.1, .42, 1.2, s * 9.2, .5 + i * .85, 0, C['hazard'] if i % 2 == 0 else C['dark'], .02)
    k.box(6, 1, 1.7, 0, 10.4, 0, C['white'], .1)


@piece('hull', 2.6)
def mouth_ship(k):
    mouth(k, C['bronze'], C['clan'], 'red')
    for s in SIDES:  # Two tusks above the opening.
        k.pipe([(s * 6.4, 10.3, .7), (s * 7.4, 11.5, 1.5), (s * 7, 13, 1.9), (s * 5.9, 14, 1.6)], [.5, .42, .28, .04], C['bone'], sides=9)
    k.slab([(-2.6, 10), (2.6, 10), (1.6, 12.4), (0, 13), (-1.6, 12.4)], 1.5, (0, 0, 0), C['bronze'], axis='z', bevel=.12)


@piece('resin', 2.2)
def mouth_hive(k):
    for n, (z, size, grow) in enumerate(((0, 1.05, 1.0), (.75, .6, .965), (-.75, .6, .965), (.2, .5, 1.07))):
        k.pipe([(x * grow, y * grow, z + .3 * sin(j * 1.9 + n)) for j, (x, y) in enumerate(ARCH)], [size * (1.2 - .55 * sin(pi * j / 12)) for j in range(13)], C['resinDark'] if n % 2 else C['resin'], sides=9)
    for j in range(9):  # Teeth of resin round the opening.
        a = -1.25 + j * .3125
        x, y = sin(a) * 9.6, 10.35 - (1 - cos(a)) * 9.2
        k.pipe([(x, y, .5), (x * .97, y - .35, .9), (x * .93, y - 1.1 - .4 * hash01(j), 1)], [.3, .2, .02], C['bone'], sides=6)
    for s in SIDES:
        k.ball(1.7, s * 10.2, 0, 0, C['resin'], (.9, .6, 1.1), 3, .12, s)


def leaves(k, half, top):
    """The frame of a leaf, from the middle (x 0) to the wall: the vault cuts its upper corner."""
    return [(0, 0), (9.45, 0), (9.45, 6.4), (6.6, 9.75 if top is None else top), (0, 9.75 if top is None else top)]


@piece('hull', 2.4)
def leaf_station(k):  # Right-hand leaf, seen from both sides.
    k.slab(leaves(k, 1, None), .5, (0, 0, 0), C['grey'], axis='z', bevel=.06)
    k.mark()
    for s in SIDES:
        k.slab([(.35, .5), (9, .5), (9, 2.9), (.35, 4.3)], .16, (0, 0, s * .3), C['white'], axis='z', bevel=.06)
        k.slab([(.35, 4.9), (9, 3.5), (9, 6.2), (6.3, 9.3), (.35, 9.3)], .16, (0, 0, s * .3), C['white'], axis='z', bevel=.06)
        k.slab([(.2, 4.36), (9.2, 2.96), (9.2, 3.4), (.2, 4.84)], .2, (0, 0, s * .3), C['hazard'], axis='z', bevel=.03)
        k.box(.3, 9.4, .3, .18, .15, s * .3, C['dark'], .05)
        for y in (1.2, 5.9, 8.1):
            k.box(1.3, .5, .3, .85, y, s * .38, C['steel'], .06)
            k.tube(.16, .16, .2, 1.2, y + .25, s * .5, C['dark'], axis='z', sides=10)
        k.lamp(.1, 1.5, .06, .55, 4.1, s * .44, 'red')
        k.box(1.5, 1.1, .2, 5.6, 6, s * .36, C['dark'], .06)
        for i in range(4):
            k.box(1.3, .08, .1, 5.6, 6.2 + i * .22, s * .47, C['steel'], 0)


@piece('hull', 2.4)
def leaf_ship(k):
    k.slab(leaves(k, 1, None), .6, (0, 0, 0), C['clan'], axis='z', bevel=.08)
    k.mark()
    for s in SIDES:
        for i in range(4):  # Blades that fold over each other towards the middle.
            k.slab([(.1, 1 + i * 2.1), (4.6, .2 + i * 2.1), (9.2, .9 + i * 1.6), (9.2, 1.5 + i * 1.6), (4.6, 1.5 + i * 2.1), (.1, 2.7 + i * 2.1)], .2 + .05 * i, (0, 0, s * .36), C['bronze'] if i % 2 else C['dark'], axis='z', bevel=.06)
        for i in range(6):
            k.lamp(.1 + .2 * hash01(i, s), .1, .05, .5, 1.8 + i * 1.2, s * .53, 'red')


@piece('resin', 1.8)
def leaf_hive(k):  # A torn skin of resin stretched between tendons.
    for n in range(9):
        y0, y1 = .15 + n * 1.12, .5 + n * 1.02
        k.pipe([(0, y0 + .3 * sin(n * 2.1), .1 * sin(n)), (2.4, y0 + .5 * sin(n * 1.7), .3 * cos(n)), (5.4, (y0 + y1) / 2, .25 * sin(n * 1.3)), (8, y1 * .92, 0), (9.8, y1 * .72, 0)], [.13, .17, .22, .32, .5], C['resinDark'] if n % 2 else C['resin'], sides=7)
    for n in range(4):
        x = 1.1 + n * 2.1
        k.pipe([(x, -.1, .1), (x + .4 * sin(n * 2), 3, .2 * cos(n)), (x - .3, 6, -.1), (x + .2, 9.4 - max(0, x - 6), 0)], [.3, .14, .13, .26], C['resin'], sides=7)
    k.sheet(lambda u, v, face: (.12 * sin(u * 13 + v * 7) * sin(v * 11), 0), 9.2, 7, (4.7, 0, 0), C['resin'], 18, 12, .1, smooth=True)
    k.sheet(lambda u, v, face: (.12 * sin(u * 9 + v * 5), 0), 6.6, 2.9, (3.3, 6.9, 0), C['resinDark'], 12, 6, .1, smooth=True)
    k.mark()
    for x, y in ((2.2, 2.4), (5.3, 4.6), (3.2, 7)):
        k.ball(.42, x, y, 0, L['hive'], (1, 1.3, .5), glow=True)


@piece('hull', 3)
def wall_ship(k):  # 14 long, 7.2 high: the hull of a clan ship seen from inside.
    outline = [(1.15, 0), (1.15, .9), (.7, 1.5), (.85, 4.6), (1.1, 5.6), (1.1, 6.6), (.6, 7.2)]
    k.slab([*outline, *[(-z, y) for z, y in reversed(outline)]], 14, (0, 0, 0), C['clan'], bevel=.06)
    k.mark()
    for s in SIDES:
        for x in (-7, -2.33, 2.33, 7):  # Ribs that lean out from the foot, a plate and its marks between two of them.
            k.slab([(s * .5, 0), (s * 1.5, 0), (s * 1.12, 2.4), (s * 1.3, 5.4), (s * .5, 7.3)], .62 if abs(x) < 7 else .5, (x, 0, 0), C['bronze'], axis='x', bevel=.07)
        for n, x in enumerate((-4.66, 0, 4.66)):
            k.box(3.4, 3.2, .3, x, 1.35, s * .78, C['dark'], .1, top=(.86, 1))
            k.box(2.5, 2.3, .16, x, 1.8, s * .95, C['bronze'], .07, top=(.86, 1))
            for i in range(4):
                a = hash01(i, n, s)
                k.lamp(.16 + .5 * a, .08 + .1 * (a > .5), .04, x - .4 + .7 * hash01(i, n), 2.3 + i * .42, s * 1.05, 'red')
        k.lamp(12.8, .07, .06, 0, 5.05, s * 1.0, 'amber')
        k.pipe([(-7, 6.1, s * 1.14), (-3.5, 6.0, s * 1.2), (0, 6.1, s * 1.14), (3.5, 6.0, s * 1.2), (7, 6.1, s * 1.14)], .13, C['dark'], sides=7)
