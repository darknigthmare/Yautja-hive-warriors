"""Builds the sculpted bodies of the armies: python bodies.py <body> [<body>...] (all of them when none is named).

Sources are the project's own GLB characters (public/models) and shapes modelled here. Each body is put in the standing
pose of js/graphics/Gait.js, lightened to five levels and written to public/models/battle/. See docs/MODELS-BLENDER.md."""
import os
import sys
import time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bodylib import *  # noqa: F401,F403,E402
import numpy  # noqa: E402
from mathutils import noise  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SOURCE, OUT = os.path.join(ROOT, 'public', 'models'), os.path.join(ROOT, 'public', 'models', 'battle')
SIDES = ((1, 'Left'), (-1, 'Right'))


def joints(rig, names=('UpLeg', 'Leg', 'Foot', 'Arm')):
    out = []
    for name in names:
        a, b = head_of(rig, 'Left' + name), head_of(rig, 'Right' + name)
        out.append(((a.z + b.z) / 2, (a.y + b.y) / 2))
    return out


def upright(source, height, rows, spread=.1, arm=(.3, .03, -1), fore=(.16, -.42, -1)):
    """A two-legged source standing straight, its joints where the gait looks for them."""
    rig, meshes = load(os.path.join(SOURCE, f'{source}-rigged.glb'))
    for s, side in SIDES:
        aim(rig, side + 'UpLeg', side + 'Leg', (s * spread, -.08, -1))
        aim(rig, side + 'Leg', side + 'Foot', (s * spread / 2, .12, -1))
        if arm:
            aim(rig, side + 'Arm', side + 'ForeArm', (s * arm[0], *arm[1:]))
            aim(rig, side + 'ForeArm', side + 'Hand', (s * fore[0], *fore[1:]))
    where = joints(rig)
    body = freeze(rig, meshes)
    fit(body, height, where, rows)
    return body


# ---------------------------------------------------------------- Yautja

CLAN = [(1.92, 0), (1.16, -.08), (.24, .02), (3.05, 0)]


def clan(source, tone=None):
    body = upright(source, 4.25, CLAN)
    swell(body, (0, 0, 3.2), .12, .88)
    if tone:
        for mat in body.data.materials:
            grade(texture_nodes(mat)[0].image, tone)
    return body


def tone(hue=(1, 1, 1), gain=1., contrast=1.):
    """Another family of the clan: the same craft in other metals and another hide."""
    import numpy as np
    return lambda c: (np.clip(c * gain, 0, 1) ** contrast) * np.array(hue)


def skull(mat, centre, size, facing=-1):
    """A trophy: cranium, brow, cheekbones, orbits and upper teeth."""
    x, y, z = centre
    lumps = [ball('c', (0, .12, .08), (.42, .5, .4)), ball('b', (0, -.28, .02), (.34, .2, .16)), ball('m', (0, -.34, -.3), (.2, .2, .2))]
    for s in (-1, 1):
        lumps += [ball('z', (s * .27, -.24, -.14), (.12, .16, .09)), limb('j', [(s * .3, -.05, -.18, .07), (s * .27, -.18, -.45, .07), (s * .1, -.42, -.55, .08)])]
    head = fuse(lumps, .035, mat, 3, 'skull')
    pits = [((s * .16, -.44, -.08), .13) for s in (-1, 1)] + [((0, -.5, -.27), .07)]

    def dig(p, n):
        return -sum(.13 * math.exp(-((p - Vector(c)).length / r) ** 4) for c, r in pits)
    carve(head, dig)
    teeth = [block('t', (.05 * i, -.5 + abs(i) * .012, -.47), (.04, .05, .1), mat, bevel=.3) for i in range(-3, 4)]
    head = join([head] + teeth)
    for v in head.data.vertices:
        v.co = Vector((x + v.co.x * size, y - v.co.y * size * facing, z + v.co.z * size))
    return head


def cloak(mat, fur, top=3.08, bottom=.5, width=.62, back=.36):
    """A hide hung from the shoulders: deep folds that open towards a torn hem."""
    cols, rows = 72, 56
    verts, faces = [], []
    for r in range(rows + 1):
        t = r / rows
        for c in range(cols + 1):
            u = c / cols * 2 - 1
            tear = .22 * noise.noise((u * 7, 3.1, 0)) + .12 * abs(math.sin(u * 23))
            z = top - (top - bottom - tear) * t - .05 * u * u
            fold = math.sin(u * 17 + 1.3 * math.sin(t * 2.2 + u * 3)) * (.015 + .075 * t)
            around = u * (1.15 - .25 * t)
            half = width * (1 + .3 * t)
            verts.append((math.sin(around) * half, back * .35 + math.cos(around) * back * (1 + .55 * t) + fold + .03 * noise.noise((u * 4, t * 5, 9)), z))
    for r in range(rows):
        for c in range(cols):
            a = r * (cols + 1) + c
            faces.append((a, a + 1, a + cols + 2, a + cols + 1))
    sheet = apply(shape('cloak', verts, faces, mat), 'SOLIDIFY', thickness=.03)
    tufts = []
    for i in range(90):  # The collar: locks of fur laid over one another.
        u = (i / 89 * 2 - 1) * 1.45
        lift = .05 * noise.noise((i * 1.7, 0, 0))
        x, y = math.sin(u) * width * .86, back * .1 + math.cos(u) * back * .92
        out = Vector((math.sin(u), math.cos(u) * .8, 0)).normalized()
        length = .2 + .1 * noise.noise((i * .9, 5, 0))
        a = Vector((x, y, top + .07 + lift - .12 * abs(u) ** 1.5))
        tufts.append(limb('fur', [(*(a - out * .05), .055), (*(a + out * .06 + Vector((0, 0, .03))), .05), (*(a + out * .13 - Vector((0, 0, length))), .004)], fur, sides=6, count=6))
    return [sheet, join(tufts, 'collar')]


def clan_officer():
    body = clan('pack-tov')
    hide, fur = material('hide', 0x4a3524, .88, vary=.4, scale=3, bump=.5), material('fur', 0x2c241d, .95, vary=.5, scale=20, bump=.6, second=0x6a5844)
    bone, iron, cord = material('bone', 0xc9b68c, .55, vary=.3, scale=8, second=0xe0d3b0), material('iron', 0x4c4d4c, .42, .8, vary=.35, scale=9), material('cord', 0x6b4a2c, .9)
    parts = [body] + cloak(hide, fur)
    # The totem of the cell rises over the right shoulder: a spine on a shaft, a horned trophy on top.
    x, y = -.4, .42
    parts.append(rod('shaft', (x, y, 1.6), (x, y, 4.55), .035, iron))
    for i in range(9):
        z = 2.95 + i * .15
        parts += [ball('vertebra', (x, y, z), (.075, .075, .05), bone, detail=12)] + [limb('rib', [(x + s * .04, y, z, .022), (x + s * .13, y - .02, z + .03, .014), (x + s * .19, y - .05, z - .03, .003)], bone, 6, 7) for s in (-1, 1)]
    parts.append(skull(bone, (x, y - .02, 4.62), .42))
    for s in (-1, 1):
        parts.append(limb('horn', [(x + s * .15, y, 4.78, .055), (x + s * .36, y + .04, 4.9, .045), (x + s * .44, y - .02, 5.14, .025), (x + s * .36, y - .08, 5.3, .003)], bone, 10, 18))
        parts.append(limb('band', [(x + s * .05, y, 4.3, .012), (x + s * .1, y - .03, 4.05, .02), (x + s * .07, y - .05, 3.75, .004)], cord, 6, 8))
        # Small trophies on the pauldrons and a harness that carries the whole.
        parts.append(skull(bone, (s * .7, -.06, 3.05), .19))
        parts.append(limb('strap', [(s * .5, -.12, 3.05, .04, .015), (s * .3, -.33, 2.75, .04, .015), (s * .04, -.36, 2.45, .04, .015)], cord, 8, 14))
    parts.append(ball('clasp', (0, -.37, 2.42), (.1, .045, .1), iron))
    return join(parts)


# ---------------------------------------------------------------- xenomorphs

HIVE = [(1.84, .08), (1.12, -.17), (.15, .1), (2.98, 0)]


def big_chap():
    """The 1979 body, its tail uncoiled from between the legs and laid out behind."""
    rig, meshes = load(os.path.join(SOURCE, 'big-chap-rigged.glb'))
    body = meshes[0]
    keep = body.matrix_world.copy()
    body.data.transform(keep)
    body.matrix_world = Matrix()
    weld(body)
    found, line = trace(body, (.08, -.61, 1.19), 3.12)
    root, down = line[0], (line[3] - line[0])
    rebend(body, found, line, [root, root + down, (.03, .74, 1.02), (.0, 1.2, .82), (-.04, 1.65, .82), (-.08, 2.1, 1.02), (-.1, 2.45, 1.38), (-.08, 2.62, 1.8)], 1.35)
    bind(body, found, 'Hips')
    body.vertex_groups.new(name='Tail').add(list(found), 1, 'REPLACE')
    body.data.transform(keep.inverted())
    body.matrix_world = keep
    flat = orient(rig, 'RightFoot')
    # The statue looks and strides to one side: the chest is brought back to the front, then the head.
    for bone in ('Spine02', 'Spine01', 'Spine'):
        turn(rig, bone, (0, 0, 1), 8)
    turn(rig, 'Head', (0, 0, 1), -37)
    for s, side in SIDES:
        aim(rig, side + 'UpLeg', side + 'Leg', (s * .13, -.32, -1))
        aim(rig, side + 'Leg', side + 'Foot', (s * .04, .3, -1))
        aim(rig, side + 'Arm', side + 'ForeArm', (s * .62, -.12, -1))
        aim(rig, side + 'ForeArm', side + 'Hand', (s * .5, -.9, -.5))
        turn(rig, side + 'Hand', (0, 0, 1), s * 14)
    reorient(rig, 'RightFoot', flat)
    where = joints(rig, ('UpLeg', 'Leg', 'Foot', 'Arm'))
    right = [head_of(rig, 'Right' + n) for n in ('UpLeg', 'Leg', 'Foot')]
    where[:3] = [(p.z, p.y) for p in right]
    middle, waist = head_of(rig, 'Hips').x, head_of(rig, 'Spine02').z
    body = freeze(rig, meshes)
    # Its right leg and its left arm are the better placed of each pair: they serve for both sides.
    tail = cut(body, owned(body, ['Tail'], .3))
    even(body, -1, high=waist, axis=middle)
    even(body, 1, low=waist, axis=middle + .02)
    body = join([body, tail])
    for v in body.data.vertices:
        v.co.x -= middle
    fit(body, 3.95, where, HIVE)
    return body


def tail_of(body, tip, limit, step=.05):
    """Traces a tail up to the body: the ring that suddenly widens belongs to the pelvis."""
    found, line = trace(body, tip, limit, step)
    rings = {}
    for v, d in found.items():
        rings.setdefault(int(d / step), []).append(body.data.vertices[v].co)
    size = {}
    for k, ring in rings.items():
        c = sum(ring, Vector()) / len(ring)
        size[k] = sorted((p - c).length for p in ring)[int(len(ring) * .8)]
    last = max(size)
    for k in range(int(last * .5), last - 1):
        if size[k] > 1.45 * size[max(0, k - 8)] and size[k + 1] > 1.45 * size[max(0, k - 7)]:
            last = k
            break
    return trace(body, tip, last * step, step)


def queen_body(tilt=9, neck=0, arm=(.42, -.12, -1), fore=(.12, -.95, -.55), path=None, height=3.95, rows=HIVE):
    """The upright skeleton of the project's queen, brought down into the crouch of the hive. Returns body and head points."""
    rig, meshes = load(os.path.join(SOURCE, 'boss-queen-rigged.glb'), fresh=False)
    body = meshes[0]
    keep = body.matrix_world.copy()
    body.data.transform(keep)
    body.matrix_world = Matrix()
    weld(body)
    tip = max(body.data.vertices, key=lambda v: v.co.y).co.copy()
    found, line = tail_of(body, tip, 4.6, .08)
    root, down = line[0], line[2] - line[0]
    rebend(body, found, line, path or [root, root + down * .8, root + Vector((0, .75, -.75)), root + Vector((0, 1.5, -1.0)), root + Vector((.05, 2.3, -.85)), root + Vector((.0, 2.95, -.3)), root + Vector((-.05, 3.2, .4))])
    bind(body, found, 'Hips')
    body.vertex_groups.new(name='Tail').add(list(found), 1, 'REPLACE')
    body.data.transform(keep.inverted())
    body.matrix_world = keep
    flat = {side: orient(rig, side + 'Foot') for _, side in SIDES}
    turn(rig, 'Hips', (1, 0, 0), tilt)
    for bone in ('Spine02', 'Spine01', 'Spine'):
        turn(rig, bone, (1, 0, 0), tilt)
    turn(rig, 'neck', (1, 0, 0), -tilt * 1.6 + neck)
    turn(rig, 'Head', (1, 0, 0), -tilt * 2.2 - neck)
    for s, side in SIDES:
        aim(rig, side + 'UpLeg', side + 'Leg', (s * .12, -.32, -1))
        aim(rig, side + 'Leg', side + 'Foot', (s * .06, .3, -1))
        reorient(rig, side + 'Foot', flat[side])
        aim(rig, side + 'Arm', side + 'ForeArm', (s * arm[0], *arm[1:]))
        aim(rig, side + 'ForeArm', side + 'Hand', (s * fore[0], *fore[1:]))
    where = joints(rig)
    body = freeze(rig, meshes)
    fit(body, height, where, rows)
    return body


def praetorian():
    """The guard of the queen as the games draw it: her skeleton in black, a shorter crest."""
    body = queen_body(tilt=8, height=4.75, rows=[(2.15, .09), (1.31, -.2), (.18, .12), (3.49, 0)])
    grade(texture_nodes(body.data.materials[0])[0].image, lambda c: c.mean(1, keepdims=True) * .62 * numpy.array([1.0, 1.02, 1.08]) + c * .06)
    return body


def chap_head():
    """The long 1979 skull alone, straightened and made even; its neck joint is at the origin."""
    rig, meshes = load(os.path.join(SOURCE, 'big-chap-rigged.glb'))
    turn(rig, 'Head', (0, 0, 1), -13)
    body = freeze(rig, meshes)
    arms = owned(body, [a + b for a in ('Left', 'Right') for b in ('Shoulder', 'Arm', 'ForeArm', 'Hand')], .4)
    jaw = {v.index for v in body.data.vertices if v.co.y < -.22 and v.co.z > 1.56} - arms
    head = cut(body, owned(body, ['Head', 'head_end', 'headfront'], .45) | jaw)
    bpy.data.objects.remove(body)
    front = min((v.co for v in head.data.vertices), key=lambda p: p.y).copy()  # Kept: the edits below free the points.
    even(head, 1, axis=front.x)
    drop_crumbs(head)
    joint = Vector((front.x, .02, 1.9))
    return place(head, joint, (0, 0, 0))


def behead(body):
    """Takes the head off and returns where the neck ends."""
    head = cut(body, owned(body, ['Head', 'head_end', 'headfront'], .5))
    bpy.data.objects.remove(head)
    return seam(body)


def hue(body, fn):
    for mat in body.data.materials:
        grade(texture_nodes(mat)[0].image, fn)
    return body


def grey(rgb, gain=1., keep=.1):
    return lambda c: c.mean(1, keepdims=True) * gain * numpy.array(rgb) + c * keep


def ridged(p, n):
    """The dome of 1986 was left off: a keel, two gutters and cross ribs run along the bare skull."""
    up = min(1, max(0, (n.z + .15) / .5)) * min(1, max(0, (p.z - .02) / .1))
    x = abs(p.x)
    keel = .034 * math.exp(-(x / .035) ** 2) - .024 * math.exp(-((x - .1) / .035) ** 2) + .03 * math.exp(-((x - .185) / .04) ** 2) - .015 * math.exp(-((x - .27) / .035) ** 2)
    ribs = .017 * math.sin(p.y * 46 + 3 * x) * math.exp(-((x - .15) / .11) ** 2)
    return up * (1.5 * keel + ribs + .006 * noise.noise(p * 14))


def netted(p, n):
    """The scars of a net on a smooth dome."""
    up = min(1, max(0, (n.z + .5) / .5)) * min(1, max(0, (p.z + .1) / .1))
    a, b = (p.y + p.x * 1.1) * 13, (p.y - p.x * 1.1) * 13
    return -.02 * up * max(math.exp(-((a % 1 - .5) / .1) ** 2), math.exp(-((b % 1 - .5) / .1) ** 2))


def warrior(tilt=11, colour=grey((.98, .94, .9), .62), skull_colour=grey((1.05, .98, .9), 1.05), ridges=ridged, size=1.42, **pose):
    """Warrior of 1986: ribbed body, ridged skull, longer hands. Body from the queen, skull from the 1979 one."""
    head = chap_head()
    hue(head, skull_colour)
    place(head, (0, 0, 0), (0, 0, 0), size, pitch=12)
    if ridges:
        carve(head, ridges)
    body = hue(queen_body(tilt=tilt, **pose), colour)
    neck = behead(body)
    skin = material('neck', 0x1d1c1b, .34, .12, vary=.35, scale=14, bump=.35)
    top = neck + Vector((0, .06, .02))
    place(head, (0, 0, 0), top)
    # A ringed neck and its tendons close the throat between the two sources.
    lo, hi = bounds([head])
    parts = [ball('brain', (0, (lo.y + hi.y) / 2, lo.z + (hi.z - lo.z) * .64), (.13, (hi.y - lo.y) * .4, .17), skin, turn=(.2, 0, 0)),
             limb('jaw', [(*(top + Vector((0, -.05, .05))), .1, .08), (0, (top.y + lo.y) / 2, lo.z + .16, .09, .07), (0, lo.y + .3, lo.z + .07, .075, .05), (0, lo.y + .16, lo.z + .08, .02)], skin, 16, 24),
             limb('neck', [(*(neck + Vector((0, .1, -.42))), .17), (*(neck + Vector((0, .07, -.2))), .135), (*(top + Vector((0, -.02, 0))), .13), (*(top + Vector((0, -.12, .16))), .12)], skin, 24, 60, profile=lambda a, t: 1 + .07 * math.sin(t * 75))]
    for s in (-1, 1):
        parts.append(limb('tendon', [(s * .17, neck.y + .02, neck.z - .4, .035), (s * .15, neck.y - .02, neck.z - .12, .03), (s * .1, neck.y - .16, neck.z + .1, .02)], skin, 10, 16))
        parts.append(limb('tendon', [(s * .08, neck.y - .1, neck.z - .42, .03), (s * .06, neck.y - .13, neck.z - .15, .028), (s * .05, neck.y - .26, neck.z + .08, .018)], skin, 10, 16))
    return join([body, head] + parts)


def crest(mat, at, wide, long, high, spread=1.25, points=9, thick=.05, bow=.0):
    """A bony fan swept back from the brow, ribbed and scalloped at its rim."""
    cols, rows, verts, faces = 64, 26, [], []
    for r in range(rows + 1):
        v = r / rows
        for c in range(cols + 1):
            u = c / cols * 2 - 1
            a = u * spread
            rim = 1 + .1 * v * abs(math.sin(u * points * math.pi / 2)) - .05 * v
            rib = .02 * v * math.cos(u * points * math.pi) + .012 * noise.noise((u * 9, v * 6, 2))
            verts.append((at[0] + wide * math.sin(a) * (.3 + .7 * v ** .8) * rim,
                          at[1] + long * v * (.45 + .55 * math.cos(a)) * rim,
                          at[2] + high * v ** .75 * (.25 + .75 * math.cos(a)) * rim - bow * u * u * v + rib))
    for r in range(rows):
        for c in range(cols):
            a = r * (cols + 1) + c
            faces.append((a, a + 1, a + cols + 2, a + cols + 1))
    return apply(shape('crest', verts, faces, mat), 'SOLIDIFY', thickness=thick)


def brow(body):
    """Where a crest takes root: top of the skull, a third of the way back."""
    lo, hi = bounds([body])
    top = [v.co for v in body.data.vertices if v.co.z > hi.z * .8 and abs(v.co.x) < .06 and v.co.y < .1]
    front = min(top, key=lambda p: p.y)
    line = [p for p in top if abs(p.y - (front.y + .45)) < .05]
    return max(line, key=lambda p: p.z).copy()


def spitter():
    """The acid caste of the games: swollen glands along the throat and jaws, quills behind the skull."""
    body = warrior(colour=grey((.86, 1.0, .74), .66), skull_colour=grey((.86, 1.02, .72), 1.15))
    sac = material('acid', 0x9fb52e, .22, vary=.35, scale=5, bump=.1, second=0xd9e36a)
    hide = material('spit-hide', 0x23271c, .35, .1, vary=.4, scale=9)
    at = brow(body)
    neck = at + Vector((0, .3, -.5))
    parts = [body, ball('sac', (0, neck.y - .12, neck.z - .28), (.21, .2, .3), sac), ball('sac', (0, neck.y - .2, neck.z - .02), (.15, .16, .16), sac)]
    for s in (-1, 1):
        parts += [ball('sac', (s * .19, neck.y - .06, neck.z + .02), (.12, .19, .15), sac), ball('sac', (s * .25, neck.y + .02, neck.z - .3), (.12, .13, .2), sac)]
        for i in range(4):
            parts.append(limb('quill', [(s * (.06 + .06 * i), at.y + .2, at.z - .05 * i, .045), (s * (.14 + .13 * i), at.y + .62, at.z + .16 - .08 * i, .03), (s * (.2 + .2 * i), at.y + 1.05 - .08 * i, at.z + .42 - .12 * i, .003)], hide, 8, 16))
    return join(parts)


def crown(body, height, wide=1., back=0., up=0.):
    """Reshapes the crest of the queen's skull: a guard wears less of it than its mother."""
    for v in body.data.vertices:
        t = min(1, max(0, (v.co.z - height * .87) / .25))
        v.co.x *= 1 + (wide - 1) * t
        v.co.y += back * t * max(0, v.co.y + .6)
        v.co.z += up * t
    return body


def shield(body, long, wide):
    """Draws the crest of the skull out into the great fan of a queen: up and back from the brow, scalloped at its rim."""
    points = [body.data.vertices[i] for i in owned(body, ['Head', 'head_end', 'headfront'], .5)]
    front = min((v.co for v in points), key=lambda p: p.y).copy()
    top = max((v.co for v in points), key=lambda p: p.z + p.y).copy()
    root = front.lerp(top, .42)
    axis = Vector((0, top.y - root.y, top.z - root.z)).normalized()
    reach = (top - root).dot(axis)
    for v in points:
        t = max(0, (v.co - root).dot(axis)) / reach
        ramp = min(1, t * 1.6)
        ramp *= ramp * (3 - 2 * ramp)
        v.co += axis * reach * t * (long - 1) * ramp
        v.co.x *= 1 + (wide - 1) * ramp
        edge = min(1, abs(v.co.x) / (.45 * wide)) * ramp
        v.co += axis * .06 * edge * abs(math.sin(v.co.x * 5.5)) + Vector((0, 0, -.1 * edge * edge))
    return body


def leader():
    """A mature warrior that leads a pack: the first crest of a praetorian, old blood in the shell, longer spines."""
    k = 1.1
    body = hue(queen_body(tilt=10, height=4.35, rows=[(z * k, y * k) for z, y in HIVE]), grey((1.35, .82, .74), .6, .04))
    crown(body, 4.35, .84, -.25, -.06)
    horn = material('horn', 0x33201c, .38, .1, vary=.45, scale=7, bump=.4, second=0x5a3228)
    lo, hi = bounds([body])
    back = [v.co for v in body.data.vertices if abs(v.co.x) < .06 and 2.6 < v.co.z < 3.3 and v.co.y < 1]
    parts = [body]
    for i in range(5):
        z = 3.2 - i * .24
        y = max((p.y for p in back if abs(p.z - z) < .08), default=.3)
        parts.append(limb('spine', [(0, y - .08, z, .06), (0, y + .2, z + .16, .042), (0, y + .5 - .05 * i, z + .42, .003)], horn, 10, 14))
    return join(parts)


def ravager():
    """The blade caste: forearms drawn out into scythes."""
    k = 1.15
    body = hue(queen_body(tilt=9, height=4.6, rows=[(z * k, y * k) for z, y in HIVE], arm=(.5, -.2, -1), fore=(.3, -.95, -.2)), grey((1.02, .9, 1.12), .66, .06))
    crown(body, 4.6, .9, .1, .05)
    edge = material('scythe', 0x34303a, .24, .3, vary=.45, scale=5, second=0x7d7388)
    parts = [body]
    for s in (-1, 1):
        hand = min((v.co for v in body.data.vertices if v.co.x * s > .3 and v.co.z < 3.2), key=lambda p: p.y).copy()
        parts.append(limb('blade', [(hand.x - s * .04, hand.y + 1.15, hand.z + .1, .02, .02), (hand.x - s * .01, hand.y + .7, hand.z + .19, .075, .1), (hand.x + s * .1, hand.y + .1, hand.z + .3, .04, .2), (hand.x + s * .08, hand.y - .55, hand.z - .02, .028, .17), (hand.x, hand.y - .95, hand.z - .8, .006, .03)], edge, 14, 30))
    return join(parts)


def predalien():
    """The hybrid of the host hunter: mandibles, a mane of tendrils and a broader, sallower body."""
    body = warrior(tilt=8, colour=grey((1.15, .98, .74), .85, .15), skull_colour=grey((1.18, .98, .7), 1.5), ridges=lambda p, n: .6 * ridged(p, n), size=1.5, height=4.2, rows=[(1.95, .08), (1.19, -.18), (.16, .1), (3.15, 0)])
    for v in body.data.vertices:  # Broader chest and thighs than its siblings.
        k = 1.16 if abs(v.co.x) < .9 else 1.06
        v.co.x *= k
    lock, bone, flesh = material('lock', 0x2b231a, .6, vary=.4, scale=16, bump=.5), material('tusk', 0xcbb487, .45, vary=.3, scale=10), material('gum', 0x54412e, .4, vary=.4, scale=9, bump=.4)
    lo, hi = bounds([body])
    at = brow(body)
    face = min((v.co for v in body.data.vertices if v.co.z > hi.z * .7), key=lambda p: p.y).copy()
    parts = [body]
    for s in (-1, 1):
        for i, (dx, dz, l) in enumerate(((.13, -.02, .3), (.17, -.2, .34))):
            root = Vector((s * dx, face.y + .28, face.z - .1 + dz * .6))
            parts.append(limb('mandible', [(*root, .055), (*(root + Vector((s * .17, -.1, .02))), .042), (*(root + Vector((s * .17, -.26, -.06))), .03), (*(root + Vector((s * .06, -.36, -.17))), .02)], flesh, 10, 16))
            parts.append(limb('tusk', [(*(root + Vector((s * .07, -.34, -.16))), .026), (*(root + Vector((s * .0, -.42, -.24))), .019), (*(root + Vector((-s * .05, -.4, -.38))), .002)], bone, 8, 10))
    for i in range(18):
        a = (i / 17 * 2 - 1) * 1.9
        root = Vector((math.sin(a) * .25, at.y + .3 + .22 * math.cos(a), at.z - .12 - .18 * (1 - math.cos(a))))
        long = .95 + .2 * noise.noise((i * 1.3, 0, 0))
        out = Vector((math.sin(a) * .42, .32 + .2 * math.cos(a), 0))
        parts.append(limb('lock', [(*root, .045), (*(root + out * .55 + Vector((0, 0, .03))), .046), (*(root + out * .95 + Vector((0, 0, -long * .45))), .038), (*(root + out + Vector((0, .04, -long))), .006)], lock, 9, 26, profile=lambda q, t: 1 + .1 * math.sin(t * 70)))
    return join(parts)


def queen(colour=grey((.8, .95, 1.12), .72, .12), grown=1.3):
    """The queen of 1986: raised crest, and the second pair of small arms folded on her chest."""
    height = 5.2
    k = height / 3.95
    body = hue(queen_body(tilt=11, height=height, rows=[(z * k, y * k) for z, y in HIVE], arm=(.55, -.25, -1), fore=(.2, -.95, -.3)), colour)
    shield(body, 1 + (grown - 1) * 3.2, 1 + (grown - 1) * 1.9)
    arms = []
    for s, side in SIDES:
        points = owned(body, [side + 'Arm', side + 'ForeArm', side + 'Hand'], .5)
        both = body.copy()
        both.data = body.data.copy()
        bpy.context.scene.collection.objects.link(both)
        arm = cut(both, points)
        bpy.data.objects.remove(both)
        top = max((v.co for v in arm.data.vertices), key=lambda p: p.z).copy()
        place(arm, top, (s * .2, -.5, 3.55), .5, pitch=-25, yaw=s * -14)
        arms.append(arm)
    return join([body] + arms)


def neomorph(source_tone=lambda c: c * numpy.array([.93, .9, .86])):
    """The white hunter of the spores."""
    rig, meshes = load(os.path.join(SOURCE, 'boss-neomorph-rigged.glb'))
    body = meshes[0]
    keep = body.matrix_world.copy()
    body.data.transform(keep)
    body.matrix_world = Matrix()
    weld(body)
    tip = max(body.data.vertices, key=lambda v: v.co.y).co.copy()
    found, line = tail_of(body, tip, 2.6)
    root, down = line[0], line[2] - line[0]
    rebend(body, found, line, [root, root + down * .8, root + Vector((0, .45, -.4)), root + Vector((0, .95, -.5)), root + Vector((.03, 1.45, -.35)), root + Vector((.02, 1.85, .1))])
    bind(body, found, 'Hips')
    body.data.transform(keep.inverted())
    body.matrix_world = keep
    flat = {side: orient(rig, side + 'Foot') for _, side in SIDES}
    turn(rig, 'Hips', (1, 0, 0), 9)
    for bone in ('Spine02', 'Spine01', 'Spine'):
        turn(rig, bone, (1, 0, 0), 8)
    turn(rig, 'neck', (1, 0, 0), -12)
    turn(rig, 'Head', (1, 0, 0), -20)
    for s, side in SIDES:
        aim(rig, side + 'UpLeg', side + 'Leg', (s * .12, -.32, -1))
        aim(rig, side + 'Leg', side + 'Foot', (s * .06, .3, -1))
        reorient(rig, side + 'Foot', flat[side])
        aim(rig, side + 'Arm', side + 'ForeArm', (s * .5, -.1, -1))
        aim(rig, side + 'ForeArm', side + 'Hand', (s * .15, -.9, -.6))
    where = joints(rig)
    body = freeze(rig, meshes)
    fit(body, 3.95, where, HIVE)
    return hue(body, source_tone)


def runner(half=-1, height=2.84):
    """The four-legged alien of Fiorina: one half of the running statue mirrored, the tail straightened."""
    rig, meshes = load(os.path.join(SOURCE, 'fiorina-runner-rigged.glb'))
    body = freeze(rig, meshes)
    # Its tail hooks back: the tip is the point furthest along the skin, not the rearmost.
    reach, _ = trace(body, (-.39, -.5, 1.4), 99)
    tip = body.data.vertices[max((i for i in reach if body.data.vertices[i].co.y > .8), key=reach.get)].co.copy()
    found, line = tail_of(body, tip, 3.4)
    root, down = line[0], line[2] - line[0]
    axis = -.39
    tail = cut(body, found)
    even(body, half, axis=axis)
    # cut() renumbers the points: the tail is traced again on its own.
    tip = min(tail.data.vertices, key=lambda v: (v.co - tip).length_squared).co.copy()
    found, line = trace(tail, tip, 9)
    root = line[0]
    rebend(tail, found, line, [(axis, root.y, root.z), (axis, root.y + .4, root.z - .06), (axis, root.y + .9, root.z - .1), (axis, root.y + 1.4, root.z + .05), (axis, root.y + 1.85, root.z + .45), (axis, root.y + 2.05, root.z + .95)])
    trunk = len(body.data.vertices)
    body = join([body, tail])
    lo, hi = bounds([body])
    k = height / (hi.z - lo.z)
    for v in body.data.vertices:
        v.co = ((v.co.x - axis) * k, (v.co.y + .425) * k, (v.co.z - lo.z) * k)  # The four feet stand around the origin.
    four_legs(body, trunk, height / 2.84)
    return body


def four_legs(body, trunk, k):
    """The source was rigged as a man: what is a limb is said again. Points from `trunk` on are the tail."""
    def ramp(a, b, x):
        t = min(1, max(0, (x - a) / (b - a)))
        return t * t * (3 - 2 * t)
    body.vertex_groups.clear()
    groups = {name: body.vertex_groups.new(name=name) for name in ('LeftArm', 'LeftLeg', 'Spine')}
    for v in body.data.vertices:
        x, y, ahead = abs(v.co.x) / k, v.co.z / k, -v.co.y / k
        arm = leg = 0
        if v.index < trunk:
            arm = ramp(-.12, 0, ahead) * (1 - ramp(1.05, 1.2, ahead)) * ramp(.12, .27, x) * ramp(2.02, 1.42, y)
            leg = ramp(1.6, 1.28, y) * (1 - arm) * (1 - ramp(-.02, .12, ahead)) * ramp(.04, .14, x)
        for name, w in (('LeftArm', arm), ('LeftLeg', leg), ('Spine', 1 - arm - leg)):
            if w > 0:
                groups[name].add([v.index], w, 'REPLACE')


def swollen(body, amount, low=0.):
    carve(body, lambda p, n: amount * min(1, max(0, (p.z - low) / .4)))
    return body


def back_at(body, x, y, below=9., reach=.12):
    """Height of the back at a place, so that what grows there has a root."""
    return max((v.co.z for v in body.data.vertices if abs(v.co.x - x) < reach and abs(v.co.y - y) < reach and v.co.z < below), default=1.)


def crusher():
    """The charging caste of the games: a runner grown into a ram behind one great shield of bone."""
    body = hue(swollen(runner(height=3.35), .07), grey((.92, .96, 1.0), .72, .1))
    for v in body.data.vertices:
        v.co.x *= 1.3
    shell = material('shield', 0x191b1f, .42, .1, vary=.35, scale=9, bump=.7, second=0x33353a)
    lo, hi = bounds([body])
    front = min((v.co for v in body.data.vertices), key=lambda p: p.y).copy()
    parts = [body, crest(shell, (0, front.y - .1, hi.z - .62), .95, 1.7, .72, 1.3, 9, .14, .3)]
    for i in range(7):
        y = front.y + 1.75 + i * .27
        top, wide = back_at(body, 0, y, hi.z - .5), .36 - .025 * i
        parts.append(limb('plate', [(-wide, y, top - .2, .09, .05), (-wide * .5, y + .05, top - .02, .15, .07), (0, y + .1, top + .06, .17, .08), (wide * .5, y + .05, top - .02, .15, .07), (wide, y, top - .2, .09, .05)], shell, 12, 20))
    for s in (-1, 1):
        parts.append(limb('tusk', [(s * .2, front.y + .5, hi.z - .85, .13), (s * .52, front.y + .15, hi.z - .98, .1), (s * .62, front.y - .25, hi.z - 1.0, .07), (s * .5, front.y - .6, hi.z - .85, .004)], shell, 12, 22))
    return join(parts)


def carrier():
    """The caste that brings its young along: facehuggers cling to the quills of its back."""
    body = hue(swollen(runner(height=3.2), .05), grey((1.05, .95, .8), .8, .15))
    horn, young = material('horn', 0x33291f, .42, vary=.4, scale=8, bump=.4), material('young', 0xb59a74, .5, vary=.35, scale=9, second=0xd6c09a)
    lo, hi = bounds([body])
    front = min((v.co for v in body.data.vertices), key=lambda p: p.y).copy()
    parts = [body]
    for row in range(3):
        for s in (-1, 1):
            y = front.y + 1.95 + row * .45
            root = Vector((s * .14, y, back_at(body, s * .14, y, hi.z - .45) - .08))
            peak = root + Vector((s * .42, .3, .58 - .08 * row))
            parts.append(limb('quill', [(*root, .09), (*((root + peak) / 2 + Vector((s * .1, 0, .08))), .06), (*peak, .004)], horn, 10, 18))
            at = root.lerp(peak, .62) + Vector((s * .1, .02, .02))
            parts.append(ball('young', at, (.17, .24, .1), young, turn=(.5, s * .6, 0)))
            for leg in range(4):
                a = -.9 + leg * .6
                for side in (-1, 1):
                    parts.append(limb('finger', [(*at, .03), (*(at + Vector((side * .24, math.sin(a) * .26, .07))), .026), (*(at + Vector((side * .3, math.sin(a) * .36, -.16))), .006)], young, 6, 9))
    return join(parts)


def facehugger():
    """A hand of bone with a spine for a tail."""
    skin, dark = material('hugger', 0xb99a72, .42, vary=.35, scale=14, bump=.4, second=0xdcc49c), material('knuckle', 0x8a6646, .5, vary=.4, scale=18, bump=.5)
    lumps = [ball('back', (0, .02, .3), (.3, .42, .15)), ball('neck', (0, .38, .28), (.2, .2, .12)), ball('front', (0, -.28, .27), (.24, .22, .12))]
    lumps += [ball('lung', (s * .3, .2, .24), (.13, .24, .12)) for s in (-1, 1)]
    lumps += [limb('spine', [(0, -.4, .37, .05), (0, 0, .45, .06), (0, .4, .39, .05)])]
    back = fuse(lumps, .022, skin, 4, 'back')
    carve(back, lambda p, n: .014 * max(0, n.z) * math.sin(p.y * 60) * math.exp(-(p.x / .12) ** 2) + .008 * noise.noise(p * 22) - .02 * math.exp(-((abs(p.x) - .16) / .03) ** 2) * max(0, n.z))
    parts = [back]
    for s in (-1, 1):
        for i, y in enumerate((-.34, -.12, .12, .34)):
            out, ahead = .62 + .06 * (1 - abs(i - 1.5) / 1.5), y * 1.75 - .06
            bones = [(s * .2, y, .28, .06), (s * .42, y + ahead * .25, .44, .045), (s * out, ahead * .8, .4, .05), (s * (out + .14), ahead, .2, .036), (s * (out + .2), ahead * 1.1, .02, .01)]
            parts.append(limb('finger', bones, dark if i % 2 else skin, 10, 26, profile=lambda a, t: 1 + .16 * math.cos(t * 4 * math.tau)))
    tail = [(0, .5, .3, .075), (0, .8, .22, .062), (.12, 1.1, .16, .052), (.1, 1.35, .2, .036), (-.05, 1.5, .34, .012)]
    parts.append(limb('tail', tail, dark, 12, 90, profile=lambda a, t: 1 + .2 * math.sin(t * 150)))
    return join(parts)


# ---------------------------------------------------------------- the list

BODIES = {
    'clan-hunter-a': lambda: (clan('pack-saar', tone((1.05, .98, .9), 1.05)), {}),
    'clan-hunter-b': lambda: (clan('pack-harek', tone((.86, 1.0, .86), 1.0, 1.05)), {}),
    'clan-hunter-c': lambda: (clan('pack-yena', tone((1.05, .97, .84), .97)), {}),
    'xeno-drone': lambda: (big_chap(), {}),
    'xeno-praetorian': lambda: (praetorian(), {}),
    'xeno-warrior': lambda: (warrior(), dict(whole=True)),
    'xeno-runner': lambda: (runner(), {}),
    'xeno-grid': lambda: (warrior(ridges=netted), dict(whole=True)),
    'xeno-spitter': lambda: (spitter(), dict(whole=True)),
    'xeno-leader': lambda: (leader(), dict(whole=True)),
    'xeno-ravager': lambda: (ravager(), dict(whole=True)),
    'xeno-predalien': lambda: (predalien(), dict(whole=True, counts=(26000, 9000, 3600, 1500, 560))),
    'xeno-queen': lambda: (queen(), dict(counts=(26000, 9000, 3600, 1500, 560))),
    'xeno-neomorph': lambda: (neomorph(), {}),
    'xeno-crusher': lambda: (crusher(), dict(whole=True)),
    'xeno-carrier': lambda: (carrier(), dict(whole=True)),
    'xeno-facehugger': lambda: (facehugger(), dict(whole=True, counts=(6000, 2400, 1100, 480, 200), texture=512, atlas=256)),
    'clan-officer': lambda: (clan_officer(), dict(whole=True, counts=(26000, 9000, 4000, 1600, 620), texture=1536)),
}


from beasts import BEASTS  # noqa: E402
from oddities import ODDITIES  # noqa: E402
from soldiers import SOLDIERS  # noqa: E402

BODIES.update({**SOLDIERS, **BEASTS, **ODDITIES})


def main(names):
    os.makedirs(OUT, exist_ok=True)
    look = os.environ.get('LOOK')
    for name in names or BODIES:
        start = time.time()
        clear()
        body, options = BODIES[name]()
        made = finish(os.path.join(OUT, f'{name}.glb'), body, name, **options)
        lo, hi = bounds(made[:1])
        print('BODY', name, [round(v, 2) for v in (*lo, *hi)], [len(o.data.polygons) for o in made], f'{time.time() - start:.0f}s', flush=True)
        if look:
            for i, o in enumerate(made):
                for other in made:
                    other.hide_render = other is not o
                if i == 0 and hi.z - lo.z > 2:
                    front = min((v.co for v in o.data.vertices if v.co.z > hi.z * .6), key=lambda p: p.y)
                    view(f'{look}/{name}-face', [o], (40,), 460, focus=(0, front.y + .55, hi.z - .62), span=1.7, samples=10)
                view(f'{look}/{name}-{i}', [o], (28, 90, 180, 0, 60) if i == 0 else (28,), 460, samples=8)


if __name__ == '__main__':
    main(sys.argv[1:])
