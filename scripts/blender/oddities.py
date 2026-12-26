"""The one-off bodies: Engineer, Offspring, Trilobite, chestburster. Studies after the films, built on the owned rigs."""
import math

from mathutils import Vector, noise

import numpy

from bodylib import ball, bpy, carried, carve, curve_points, cut, fuse, grade, join, limb, material, owned, place, texture_nodes
from soldiers import recruit

BOTH = (-1, 1)


def pale_head(skin, cranium=0., gaunt=0., eyes=0x050607, grin=0.):
    """A hairless giant's head, 1 unit = the head of a man; the chin rests near z -.27. cranium: how far the skull runs back."""
    lumps = [ball('cranium', (0, .02 + cranium * .4, .06), (.155, .2 + cranium, .18 + cranium * .15)), ball('face', (0, -.07, -.05), (.132 - gaunt * .014, .118, .18)), ball('jaw', (0, -.075, -.175), (.108 - gaunt * .014, .1, .08)), ball('neck', (0, .05, -.2), (.095, .1, .17)),
             ball('brow', (0, -.155, .025), (.108, .04, .04)), limb('nose', [(0, -.18, .0, .02), (0, -.205 + gaunt * .02, -.05, .021), (0, -.216 + gaunt * .03, -.085, .027 - gaunt * .006), (0, -.185, -.105, .018)], None, 14, 16), ball('chin', (0, -.158, -.222), (.048, .038, .034)),
             ball('lip', (0, -.18, -.142), (.05 + grin * .03, .019, .011)), ball('lip', (0, -.176, -.163), (.045 + grin * .03, .019, .012))]
    for s in BOTH:
        lumps += [ball('cheek', (s * .082, -.12, -.075), (.046 - gaunt * .008, .05, .042)), ball('temple', (s * .11, -.05, .02), (.045, .09, .09)), ball('masseter', (s * .105, -.03, -.13), (.035, .07, .08)), ball('ear', (s * .152, .03, -.04), (.017, .04, .055))]
    head = fuse(lumps, .0085, skin, 9, 'head')

    def face(q, n):
        out = 0
        for s in BOTH:
            out -= (.02 + gaunt * .012) * math.exp(-(((q.x - s * .056) / .034) ** 2 + ((q.z + .02) / .02) ** 2)) * (q.y < -.08)
            out -= gaunt * .013 * math.exp(-(((q.x - s * .09) / .035) ** 2 + ((q.z + .125) / .045) ** 2)) * (q.y < -.02)
            out -= .008 * math.exp(-(((q.x - s * (.04 + .02 * grin)) / .008) ** 2 + ((q.z + .13) / .04) ** 2)) * (q.y < -.12)
        out -= .013 * math.exp(-((q.z + .1525 - grin * 6 * q.x * q.x) / .0055) ** 2) * (abs(q.x) < .052 + grin * .035) * (q.y < -.1)
        return out + .0026 * noise.noise(q * 55) + .004 * noise.noise(q * 14)
    carve(head, face)
    ball_ = material('eyeball', eyes, .08, vary=.1, scale=30)
    return [head] + [ball('eye', (s * .056, -.143 + gaunt * .01, -.02), (.024, .022, .019), ball_) for s in BOTH]


def split(body, arm, leg):
    """Says which points of a freshly fused body are arms and legs."""
    for part, bone in ((arm, 'LeftArm'), (leg, 'LeftLeg')):
        free = [v.index for v in body.data.vertices if not v.groups and part(v.co)]
        body.vertex_groups.new(name=bone).add(free, 1, 'REPLACE')
    body.vertex_groups.new(name='Spine').add([v.index for v in body.data.vertices if not v.groups], 1, 'REPLACE')
    return body


def engineer():
    """Pale giant in a suit that looks grown rather than sewn: ribs, hoses, a ringed collar. One hand holds its staff."""
    body = recruit(None, (.6, -.56, 1.99), yaw=0, lean=1)
    hands = cut(body, owned(body, ['LeftHand', 'RightHand'], .5))
    grade(texture_nodes(hands.data.materials[0])[0].image, lambda c: c.mean(1, keepdims=True) * numpy.array([.95, 1.0, 1.02]) * 1.25)
    bpy.data.objects.remove(body)
    wrist = {}
    for s in BOTH:
        side = [v.co for v in hands.data.vertices if v.co.x * s > 0]
        far = Vector((s * .56, .03, 2.2))
        ring = sorted(side, key=lambda p: (p - far).length)[:max(8, len(side) // 12)]
        wrist[s] = sum(ring, Vector()) / len(ring)
    suit, rib, hose = material('suit', 0x4b5358, .4, .18, vary=.45, scale=5, bump=.5, second=0x7b7f78), material('rib', 0x2a2f33, .36, .25, vary=.4, scale=9, bump=.4, second=0x565b58), material('hose', 0x1e2225, .45, .15, vary=.4, scale=10)
    lumps = [limb('trunk', [(0, .0, 1.46, .21, .17), (0, .0, 1.6, .31, .2), (0, .0, 1.8, .275, .19), (0, -.01, 2.1, .33, .225), (0, -.02, 2.4, .43, .27), (0, -.01, 2.6, .43, .235), (0, .01, 2.76, .3, .19), (0, .01, 2.86, .18, .15)], sides=40, count=50)]
    lumps += [ball('chest', (s * .19, -.17, 2.44), (.2, .13, .16)) for s in BOTH]
    for s in BOTH:
        w = wrist[s]
        elbow = Vector((s * .64, .06, 2.16))
        lumps += [ball('shoulder', (s * .47, 0, 2.6), (.19, .185, .19)), limb('arm', [(s * .46, .0, 2.6, .16), (s * .57, .01, 2.42, .16), (*elbow, .115), (*elbow.lerp(w, .4), .128), (*w, .078)], sides=28, count=40)]
        lumps += [limb('leg', [(s * .17, .0, 1.62, .2, .22), (s * .215, -.01, 1.35, .2, .205), (s * .225, -.05, .97, .135), (s * .235, .0, .7, .15), (s * .235, .02, .4, .105), (s * .235, .02, .14, .1)], sides=30, count=50),
                  limb('foot', [(s * .235, .1, .09, .08, .08), (s * .24, -.06, .09, .1, .09), (s * .245, -.22, .06, .1, .06), (s * .245, -.32, .045, .06, .035)], sides=22, count=22)]
    cloth = fuse(lumps, .016, suit, 6, 'suit')
    split(cloth, lambda q: abs(q.x) > .43 + max(0, 2.4 - q.z) * .12 and q.z > 1.5, lambda q: q.z < 1.5)

    def grown(q, n):
        side = abs(q.x)
        if q.z > 1.62 and side < .43 + max(0, 2.4 - q.z) * .12:  # Trunk: ribs that dip toward the breastbone and wrap the flanks.
            band = math.sin((q.z + .28 * side - (.12 * side if q.y > 0 else 0)) * 74)
            keel = math.exp(-(q.x / .035) ** 2)
            return .013 * band * (1 - keel) + .024 * keel * (.5 + .5 * math.sin(q.z * 60)) - .012 * math.exp(-((side - .1) / .018) ** 2)
        if q.z > 1.62:
            return .010 * math.sin((q.z - q.y * .6) * 88) - .01 * math.exp(-(q.y / .02) ** 2)
        seam = math.exp(-((side - .23) / .022) ** 2)
        return .011 * math.sin(q.z * (70 if q.z > 1.02 or q.z < .86 else 120)) * (1 - seam) + .016 * seam - .01 * math.exp(-((side - .285) / .014) ** 2)
    carve(cloth, lambda q, n: grown(q, n) + .003 * noise.noise(q * 24))
    parts = [cloth, hands]
    for i in range(5):  # Ringed collar.
        parts.append(limb('ring', [(math.sin(a) * (.33 - i * .037), .0 - math.cos(a) * (.23 - i * .021), 2.735 + i * .042 - .06 * max(0, math.cos(a)) * (1 - i / 5), .024) for a in [k / 36 * math.tau for k in range(37)]], rib, 10, 90))
    for i in range(12):  # Vertebrae outside the back.
        z = 1.72 + i * .094
        parts.append(ball('vertebra', (0, .2 + .06 * math.sin(i / 11 * math.pi), z), (.06, .055, .035), rib, turn=(.4, 0, 0), detail=16))
    for s in BOTH:
        chest = [limb('hose', [(s * .1, -.17, 2.85, .03), (s * .2, -.3, 2.66, .034), (s * .15, -.32, 2.34, .034), (s * .26, -.22, 1.98, .032), (s * .3, -.03, 1.74, .028)], hose, 12, 110, profile=lambda a, t: 1 + .16 * math.sin(t * 190)),
                 limb('hose', [(s * .2, .16, 2.8, .03), (s * .3, .25, 2.5, .034), (s * .2, .25, 2.1, .032), (s * .27, .14, 1.74, .026)], hose, 12, 100, profile=lambda a, t: 1 + .16 * math.sin(t * 180))]
        parts += chest
        for i in range(4):  # Overlapping lames on the shoulder.
            z, x = 2.77 - i * .085, .46 + i * .052
            parts += carried([limb('lame', [(s * (x - .13), -.2, z - .07, .05, .016), (s * x, -.14, z + .01, .075, .022), (s * (x + .03), 0, z + .035, .085, .026), (s * x, .14, z + .01, .075, .022), (s * (x - .13), .2, z - .07, .05, .016)], rib if i % 2 else suit, 12, 24)], 'LeftArm')
        parts += carried([ball('knee', (s * .225, -.15, .97), (.1, .055, .14), rib, detail=22)] + [limb('shin', [(s * .235 - .1, -.09, .8 - i * .12, .018), (s * .235, -.165 + i * .012, .76 - i * .12, .022), (s * .235 + .1, -.09, .8 - i * .12, .018)], rib, 8, 14) for i in range(5)], 'LeftLeg')
    skin = material('pale', 0xb9c0c2, .36, vary=.12, scale=4, bump=.12, second=0xd3d6d4)
    head = join(pale_head(skin, .02))
    place(head, (0, 0, 0), (0, -.01, 3.2), 1.12)
    return join(parts + [head])


def offspring():
    """What Kay bore: a starved giant's face on a hive body, waxen skin over black bone, far too tall."""
    from bodies import behead, neomorph
    body = neomorph(lambda c: numpy.clip((c.mean(1, keepdims=True) * 1.15 + .02) * numpy.array([1.04, .98, .86]) * .85 + c * .12, 0, 1))
    neck = behead(body)
    skin = material('wax', 0xb3a68c, .3, vary=.28, scale=4, bump=.3, second=0xd6cbb2)
    top = neck + Vector((0, -.2, .5))
    parts = [body, limb('neck', [(*(neck + Vector((0, .14, -.14))), .2), (*(neck + Vector((0, .0, .08))), .13), (*(neck + Vector((0, -.09, .28))), .105), (*(top + Vector((0, .06, .0))), .11)], skin, 24, 40, profile=lambda a, t: 1 + .05 * math.sin(t * 60))]
    for s in BOTH:  # Tendons.
        parts.append(limb('tendon', [(*(neck + Vector((s * .11, -.02, -.08))), .03), (*(neck + Vector((s * .1, -.12, .14))), .024), (*(top + Vector((s * .09, .0, -.1))), .02)], skin, 10, 16))
    head = join(pale_head(skin, .07, 1., grin=1.))
    place(head, (0, 0, 0), top, 1.3, pitch=8)
    return join(parts + [head])


def trilobite():
    """The thing of the medical bay, full grown: a folded dome of pale muscle, arms lined with suckers, a mouth beneath."""
    skin = material('flesh', 0xb9a78d, .26, vary=.3, scale=4, bump=.4, second=0xdccdb4)
    pink, dark = material('sucker', 0x9a5548, .24, vary=.35, scale=20, second=0xc88a78), material('maw', 0x4a1614, .25, vary=.5, scale=9)
    tooth = material('tooth', 0xcabfa2, .35)
    lumps = [ball('dome', (0, .1, 1.45), (.82, 1.0, .5), detail=40), ball('brow', (0, -.62, 1.4), (.55, .4, .34)), ball('under', (0, -.1, 1.2), (.6, .7, .32))]
    lines = []
    for i in range(9):
        a = (i - 4) / 9 * math.tau * .93 + (.08 if i % 2 else -.05)
        d = Vector((math.sin(a), -math.cos(a), 0))
        far, curl = 1.0 + .16 * ((i * 7) % 3), .35 * (1 if i % 2 else -1)
        turn = Vector((-d.y, d.x, 0)) * curl
        start = Vector((0, .05, 1.3)) + Vector((d.x * .55, d.y * .75, 0))
        line = [(*start, .27), (*(start + d * .55 + Vector((0, 0, .1))), .235), (*(start + d * far + turn * .3 + Vector((0, 0, -.42))), .17), (*(start + d * (far + .2) + turn * .7 + Vector((0, 0, -.98))), .115), (*(start + d * (far + .55) + turn * 1.2 + Vector((0, 0, -1.22))), .065), (*(start + d * (far + 1.0) + turn * 2.4 + Vector((0, 0, -1.22))), .012)]
        lines.append((line, d))
        lumps.append(limb('arm', line, sides=20, count=60))
    body = fuse(lumps, .024, skin, 6, 'trilobite')
    carve(body, lambda p, n: .03 * noise.noise(Vector((p.x * 5, p.y * 2.2, p.z * 7))) * (1 if p.z > 1 else .4) + .035 * math.sin(math.atan2(p.x, p.y) * 13) * max(0, n.z) * min(1, math.hypot(p.x, p.y) * 1.4) * (p.z > 1.4) + .009 * noise.noise(p * 13))
    parts = [body]
    for line, d in lines:
        rows = curve_points([list(r) for r in line], 34)
        for k in range(7, 33):
            x, y, z, r = rows[k]
            ahead = (Vector(rows[min(33, k + 1)][:3]) - Vector(rows[k - 1][:3])).normalized()
            across = ahead.cross(Vector((0, 0, 1))).normalized()
            inner = across.cross(ahead).normalized() * -1
            if inner.dot(d) > 0 and abs(inner.z) < .6:
                inner = -inner
            for s in BOTH:
                at = Vector((x, y, z)) + (inner + across * s * .5).normalized() * r * .93
                parts.append(ball('sucker', at, (r * .3, r * .3, r * .3), pink, detail=8))
    parts.append(ball('maw', (0, -.72, 1.12), (.3, .28, .2), dark, detail=26))
    for i in range(16):
        a = i / 16 * math.tau
        root = Vector((math.cos(a) * .27, -.8 - .1 * math.sin(a), 1.12 + math.sin(a) * .18))
        parts.append(limb('tooth', [(*root, .03), (*(root * .5 + Vector((0, -.86, 1.12)) * .5 + Vector((0, -.12, 0))), .003)], tooth, 7, 6))
    return join(parts)


def chestburster():
    """Newborn: a smooth blunt head, a fence of teeth, two buds for arms, a body that is mostly tail."""
    skin, dark, tooth = material('newborn', 0xa8835c, .2, vary=.35, scale=9, bump=.35, second=0xd3b48c), material('blood', 0x5a1712, .16, vary=.5, scale=8, second=0x8a3524), material('tooth', 0xa7a9a2, .2, .5)
    lumps = [limb('body', [(0, -.42, .62, .1, .12), (0, -.2, .6, .13, .145), (0, .06, .44, .15, .15), (0, .28, .2, .13, .12), (0, .6, .11, .1, .09), (.12, .98, .085, .07), (-.06, 1.35, .065, .045), (.12, 1.68, .045, .01)], sides=24, count=60),
             limb('skull', [(0, -.08, .72, .09, .08), (0, -.28, .74, .15, .13), (0, -.52, .7, .145, .125), (0, -.7, .63, .1, .085), (0, -.76, .6, .05, .04)], sides=26, count=30), limb('jaw', [(0, -.36, .55, .1, .06), (0, -.56, .51, .085, .045), (0, -.7, .5, .04, .02)], sides=16, count=16)]
    for s in BOTH:
        lumps.append(limb('bud', [(s * .1, -.12, .52, .05), (s * .22, -.24, .42, .036), (s * .19, -.36, .34, .018)], sides=12, count=16))
    body = fuse(lumps, .012, skin, 5, 'newborn')
    carve(body, lambda p, n: .011 * math.sin((p.y * .8 - p.z * .8) * 62) * (p.y > -.24) * (.4 + .6 * max(0, -n.z + .5)) - .012 * math.exp(-(p.x / .014) ** 2) * (n.z > .3) * (p.y > -.5) + .004 * noise.noise(p * 26))
    parts = [body, limb('mouth', [(0, -.4, .585, .09, .02), (0, -.6, .555, .08, .024), (0, -.71, .55, .03, .012)], dark, 14, 12)]
    for s in BOTH:
        for i in range(8):
            y, x = -.42 - i * .04, .092 - max(0, i - 4) * .018
            parts += [limb('tooth', [(s * x, y, .6, .013), (s * x * .98, y - .004, .553, .002)], tooth, 6, 4), limb('tooth', [(s * x * .9, y + .01, .528, .011), (s * x * .9, y + .008, .57, .002)], tooth, 6, 4)]
    return join(parts)


ODDITIES = {
    'boss-engineer': lambda: (engineer(), dict(whole=True, counts=(26000, 9000, 4000, 1600, 600), texture=1536)),
    'boss-offspring': lambda: (offspring(), dict(whole=True, counts=(24000, 9000, 3600, 1400, 520))),
    'boss-trilobite': lambda: (trilobite(), dict(whole=True, counts=(24000, 9000, 3600, 1400, 520))),
    'xeno-chestburster': lambda: (chestburster(), dict(whole=True, counts=(6000, 2400, 1100, 480, 200), texture=512, atlas=256)),
}
