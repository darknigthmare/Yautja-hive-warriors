"""Four-legged beasts: hounds, the wildlife and great prey of the Ascension worlds, Kalisk, Vy'drach.

One anatomy (muscles laid on a posture, fused like clay, then scaled, wrinkled and armed) that every species bends its
own way. Units: a hound whose back stands at 1.5; it faces -Y, feet around the origin (js/graphics/Gait.js, `beast`).
None of these animals has a measured source: they are inventions of this game, or studies after a few known traits."""
import math

from mathutils import Vector, noise

from bodylib import apply, ball, carried, carve, curve_points, fuse, join, limb, material, shape

BOTH = (-1, 1)


def scales(size, depth, grain=.004):
    """Cells of hide with a groove around each, larger on the back than under the belly."""
    def height(p, n):
        d = noise.voronoi(p * size, distance_metric='DISTANCE')[0]
        return depth * (min(1, (d[1] - d[0]) * 3.2) - .6) * (.55 + .45 * max(-.4, n.z)) + grain * noise.noise(p * 30)
    return height


def folds(depth, grain=.006):
    """Bare skin: wrinkles across the joints and a fine grain."""
    return lambda p, n: depth * noise.noise(Vector((p.x * 3, p.y * 11, p.z * 11))) + grain * noise.noise(p * 26) + .5 * grain * noise.noise(p * 60)


def fur(depth):
    return lambda p, n: depth * noise.noise(Vector((p.x * 24, p.y * 5, p.z * 12))) + depth * .6 * noise.noise(Vector((p.x * 50, p.y * 11, p.z * 26)))


class Beast:
    """girth: width of the trunk; chest, rump: size of both ends; legs: thickness; head: (length, width, height, gape)."""

    def __init__(self, hide, bone, girth=1., chest=1., rump=1., legs=1., head=(1., 1., 1., .22), neck=.3, heads=((0, -1.42, 1.62, 0),),
                 skin=folds(.02), tail=((0, .95, 1.14, .13), (0, 1.45, .98, .085), (.08, 1.95, .8, .05), (.12, 2.4, .82, .01)), belly=0., toes=3, claw=1., voxel=.017, ribs=.02, teeth=9, eye=0xffa030, fang=1.):
        self.hide, self.bone, self.heads, self.head, self.girth = hide, bone, heads, head, girth
        self.gum = material('gum', 0x4a1d1c, .35, vary=.3, scale=14)
        self.eye = material('eye', eye, .12, vary=.35, scale=30)
        self.dark = material('dark', 0x0d0a09, .3)
        g, lumps, self.parts = girth, [], []
        lumps.append(limb('trunk', [(0, .98, 1.12, .12 * rump, .14), (0, .74, 1.14, .29 * g * rump, .3 * rump), (0, .34, 1.12, .29 * g, .31), (0, -.1, 1.08 - belly * .3, .34 * g, .36 + belly), (0, -.5, 1.13, .37 * g * chest, .42 * chest),
                                    (0, -.82, 1.24, .28 * g * chest, .33 * chest), (0, -1.02, 1.36, .17, .2)], sides=32, count=40))
        for x, y, z, yaw in heads:
            lumps.append(limb('neck', [(x * .2, -.7, 1.24, .27 * chest, .32 * chest), (x * .6, -.98, 1.24 + (z - 1.24) * .55, neck * .8, neck), (x, y + .12, z - .02, neck * .66, neck * .78)], sides=22, count=18))
        for s in BOTH:
            w = g ** .6
            lumps += [ball('shoulder', (s * .29 * w * chest, -.7, 1.14), (.17 * legs, .27, .36 * chest), turn=(.25, 0, 0)), ball('haunch', (s * .27 * w * rump, .54, 1.02), (.18 * legs, .32 * rump, .35 * rump), turn=(-.3, 0, 0))]
            l = legs
            lumps.append(limb('fore', [(s * .32 * w, -.74, 1.16, .15 * l, .2 * l), (s * .42 * w, -.6, .84, .125 * l, .15 * l), (s * .43 * w, -.66, .56, .085 * l, .1 * l), (s * .43 * w, -.75, .3, .07 * l, .078 * l), (s * .43 * w, -.76, .13, .08 * l, .085 * l), (s * .43 * w, -.86, .06, .1 * l, .06)], sides=18, count=30))
            lumps.append(limb('hind', [(s * .28 * w, .5, 1.0, .17 * l, .27 * l), (s * .4 * w, .36, .76, .14 * l, .19 * l), (s * .43 * w, .55, .55, .085 * l, .11 * l), (s * .43 * w, .74, .42, .062 * l, .08 * l), (s * .43 * w, .62, .24, .06 * l, .068 * l), (s * .43 * w, .5, .11, .075 * l, .075 * l), (s * .43 * w, .4, .055, .095 * l, .055)], sides=18, count=32))
            for i in range(toes):  # Knuckles and claws, front then rear.
                spread = (i - (toes - 1) / 2) * .085 * l
                for y in (-.88, .38):
                    a = Vector((s * .43 * w + spread, y, .07))
                    lumps.append(limb('toe', [(*a, .045 * l), (a.x + spread * .3, a.y - .1, .075, .042 * l), (a.x + spread * .45, a.y - .19, .035, .028 * l)], sides=10, count=9))
                    if claw:
                        self.parts.append(limb('claw', [(a.x + spread * .42, a.y - .16, .06, .026 * l), (a.x + spread * .55, a.y - .16 - .11 * claw, .07, .02 * l), (a.x + spread * .6, a.y - .16 - .2 * claw, .008, .002)], bone, 8, 9))
        if tail:
            lumps.append(limb('tail', tail, sides=16, count=46))
        lumps += [piece for at in heads for piece in self.skull(at)]
        self.lumps, self.voxel, self.skin, self.ribs = lumps, voxel, skin, ribs
        for at in heads:
            self.mouth(at, teeth, fang)

    def at(self, place, side, ahead, up):
        """A point of a head: side, ahead of the ears, above the line of the mouth."""
        x, y, z, yaw = place
        long, wide, high, _ = self.head
        side, ahead = side * wide, ahead * long
        return Vector((x + side * math.cos(yaw) + ahead * math.sin(yaw), y - ahead * math.cos(yaw) + side * math.sin(yaw), z + up * high))

    def tube(self, place, rows, name='head', **more):
        long, wide, high, _ = self.head
        return limb(name, [(*self.at(place, s, a, u), rx * wide, rz * high) for s, a, u, rx, rz in rows], **more)

    def skull(self, place):
        _, _, _, gape = self.head
        out = [self.tube(place, [(0, -.12, .02, .17, .2), (0, .06, .06, .22, .19), (0, .26, .05, .19, .15), (0, .46, .01, .135, .105), (0, .64, -.01, .115, .085), (0, .74, -.02, .07, .05)], sides=24, count=30),
               self.tube(place, [(0, -.04, -.1, .15, .1), (0, .16, -.12 - gape * .4, .15, .06), (0, .4, -.13 - gape * .8, .11, .045), (0, .62, -.12 - gape * 1.1, .08, .036), (0, .7, -.11 - gape * 1.15, .04, .02)], 'jaw', sides=20, count=24)]
        for s in BOTH:
            out += [self.tube(place, [(s * .1, -.06, .15, .05, .05), (s * .15, .12, .17, .05, .045), (s * .12, .3, .11, .035, .03), (s * .06, .52, .07, .02, .02)], 'brow', sides=10, count=16),
                    self.tube(place, [(s * .16, -.08, .06, .07, .1), (s * .17, .06, -.06, .06, .09), (s * .13, .2, -.12 - gape * .4, .04, .05)], 'cheek', sides=12, count=14)]
        return out

    def mouth(self, place, teeth, fang):
        _, _, _, gape = self.head
        self.parts.append(self.tube(place, [(0, .02, -.06, .12, .05), (0, .3, -.1 - gape * .4, .12, .045 + gape * .1), (0, .58, -.12 - gape * .75, .06, .02)], 'tongue', mat=self.gum, sides=14, count=16))
        for s in BOTH:
            self.parts += [ball('eye', self.at(place, s * .155, .2, .115), (.03, .036, .028), self.eye), ball('pupil', self.at(place, s * .172, .212, .117), (.016, .02, .02), self.dark), ball('nostril', self.at(place, s * .045, .735, .015), (.014, .018, .01), self.dark)]
            for i in range(teeth):
                t = i / max(1, teeth - 1)
                a, w = .2 + .5 * t, .155 - .085 * t
                long = (.05 + .05 * (i % 3 == 1) + .06 * (i == teeth - 2)) * fang
                self.parts.append(limb('tooth', [(*self.at(place, s * w, a, -.045 - .02 * t), .014 * fang ** .5), (*self.at(place, s * w * 1.02, a + .012, -.045 - long * .6), .009 * fang ** .5), (*self.at(place, s * w * .96, a, -.05 - long * 1.25), .001)], self.bone, 7, 6))
                low = -.085 - gape * (.45 + .68 * t)
                self.parts.append(limb('tooth', [(*self.at(place, s * w * .86, a + .02, low), .013 * fang ** .5), (*self.at(place, s * w * .86, a + .03, low + long * 1.05), .001)], self.bone, 7, 4))

    def horn(self, rows, mat=None, sides=12, grooves=0., limb_=None, count=None):
        piece = limb('horn', rows, mat or self.bone, sides, count or max(18, len(rows) * 7), profile=(lambda a, t: 1 + grooves * math.sin(t * 70)) if grooves else None)
        self.parts.append(carried([piece], limb_)[0] if limb_ else piece)
        return piece

    def back(self, y, x=0.):
        return max((v.co.z for v in self.body.data.vertices if abs(v.co.x - x) < .05 and abs(v.co.y - y) < .05), default=1.4)

    def flesh(self):
        """Fuses what was laid so far; what comes next is planted on it."""
        self.body = fuse(self.lumps, self.voxel, self.hide, 7, 'beast')
        ribs, skin = self.ribs, self.skin

        def height(p, n):
            side = max(0, 1 - abs(p.z - 1.08) / .3) * max(0, 1 - abs(p.y + .2) / .5) * min(1, abs(n.x) * 1.4)
            head = min(1, max(.25, (p.y + 1.7) * 1.6 + .25)) if p.y < -1.2 else 1
            foot = min(1, max(.3, p.z * 3))
            return ribs * side * math.sin(p.y * 34 + p.z * 4) + skin(p, n) * head * foot
        carve(self.body, height)
        return self

    def done(self):
        mark(self.body)
        return join([self.body, *self.parts])


def mark(body):
    """Which points are a foreleg, a hind leg or the trunk, said once for all by where they stand."""
    def ramp(a, b, x):
        t = min(1, max(0, (x - a) / (b - a)))
        return t * t * (3 - 2 * t)
    groups = {name: body.vertex_groups.new(name=name) for name in ('LeftArm', 'LeftLeg', 'Spine')}
    for v in body.data.vertices:
        x, y, z = abs(v.co.x), v.co.y, v.co.z
        low = ramp(1.12, .74, z)
        arm = low * ramp(-.12, -.28, y) * ramp(.12, .26, x) * (1 - ramp(-1.24, -1.36, y))
        leg = low * ramp(.0, .16, y) * ramp(.1, .24, x) * (1 - ramp(.98, 1.1, y))
        for name, w in (('LeftArm', arm), ('LeftLeg', leg), ('Spine', 1 - arm - leg)):
            if w > 0:
                groups[name].add([v.index], w, 'REPLACE')


def feet(beast):
    """Claws go with the paw they grow from."""
    for part in beast.parts:
        if part.name.startswith('claw') and not part.vertex_groups:
            carried([part], 'LeftArm' if part.data.vertices[0].co.y < 0 else 'LeftLeg')
    return beast


def quills(b, mat, rows, long=.42, lean=.35, width=.05, side=True, start=-.72, step=.2):
    for i in range(rows):
        y = start + i * step
        t = 1 - abs(i - rows * .3) / rows
        root = b.back(y)
        b.horn([(0, y, root - .06, width * 1.3, width), (0, y + lean * .35, root + long * t * .55, width * .8, width * .6), (0, y + lean, root + long * t, .003)], mat, 9)
        if side:
            for s in BOTH:
                x = s * .2 * b.girth
                r = b.back(y, x)
                b.horn([(x, y + .06, r - .06, width), (x * 1.7, y + .06 + lean * .3, r + long * t * .32, width * .62), (x * 2.3, y + lean + .04, r + long * t * .5, .003)], mat, 9)


# ---------------------------------------------------------------- species

def hound():
    """Hunting hound of the Super Predators: bare hide stretched on bone, tusks, quills of horn along the spine."""
    hide, bone, quill = material('hide', 0x6a5440, .52, vary=.45, scale=5, bump=.5, second=0x8a7053), material('bone', 0xb9a682, .4, vary=.3, scale=12), material('quill', 0x231913, .38, .05, vary=.4, scale=9)
    b = Beast(hide, bone, chest=1.12, rump=.86, legs=1.05, head=(1.08, 1.12, 1.05, .2), neck=.3, skin=folds(.022), ribs=.03, fang=1.25, eye=0xd8a040).flesh()
    quills(b, quill, 8, .5, .34, .045)
    for s in BOTH:
        h = b.heads[0]
        b.horn([(*b.at(h, s * .17, .02, -.04), .05), (*b.at(h, s * .3, .2, -.12), .045), (*b.at(h, s * .33, .45, -.05), .03), (*b.at(h, s * .24, .64, .06), .003)], bone, 12, .04)
        for i in range(3):
            b.horn([(*b.at(h, s * (.1 + i * .035), -.06 + i * .02, .14 - i * .06), .035), (*b.at(h, s * (.2 + i * .06), -.22, .24 - i * .08), .024), (*b.at(h, s * (.26 + i * .07), -.4, .28 - i * .1), .002)], quill, 9)
    return feet(b).done()


def grazer(crest=False):
    """Herd animal of the open worlds: long-legged, scaled, a beak-like snout; the leader carries plates."""
    hide, bone = material('hide', 0xb8b4aa, .62, vary=.4, scale=4, bump=.45, second=0xd8d4c8), material('bone', 0xc9bfa4, .45, vary=.3, scale=10)
    b = Beast(hide, bone, girth=1.2 if crest else .94, chest=1.12 if crest else .96, rump=1, legs=1.15 if crest else .82, head=(1.0, .86, .95, .06), neck=.24, skin=scales(15, .014), ribs=.014, teeth=5, fang=.6, claw=.55, eye=0x5a3a10,
              heads=((0, -1.4, 1.68, 0),), tail=((0, .95, 1.16, .1), (0, 1.35, 1.0, .06), (0, 1.7, .74, .035), (0, 1.95, .5, .006))).flesh()
    h = b.heads[0]
    for s in BOTH:
        rows = [(*b.at(h, s * .1, .0, .16), .05), (*b.at(h, s * .2, -.18, .42), .042), (*b.at(h, s * .3, -.12, .7), .028), (*b.at(h, s * .28, .08, .92), .003)] if crest else [(*b.at(h, s * .09, .0, .17), .034), (*b.at(h, s * .12, -.2, .3), .024), (*b.at(h, s * .14, -.38, .34), .003)]
        b.horn(rows, bone, 12, .06)
        b.parts.append(limb('ear', [(*b.at(h, s * .15, -.06, .1), .04, .02), (*b.at(h, s * .28, -.16, .15), .05, .014), (*b.at(h, s * .4, -.3, .16), .004, .004)], hide, 10, 12))
    if crest:
        quills(b, bone, 8, .46, .2, .075, side=False)
    return feet(b).done()


def lizard(crest=False):
    """Low prowler of ash, ice and ruins: broad head, plated neck, heavy tail."""
    hide, bone, plate = material('hide', 0xb4b0a8, .55, vary=.45, scale=5, bump=.5, second=0xd2cdc2), material('bone', 0xc9bfa4, .42, vary=.3, scale=10), material('plate', 0x8a857b, .5, vary=.4, scale=8, bump=.6)
    b = Beast(hide, bone, girth=1.35, chest=.92, rump=.95, legs=1.1, head=(1.12, 1.2, .8, .13), neck=.3, skin=scales(12, .02), ribs=.01, teeth=10, claw=1.1, heads=((0, -1.42, 1.3, 0),),
              tail=((0, .9, 1.1, .2), (0, 1.4, .84, .15), (.05, 1.95, .52, .1), (.14, 2.5, .32, .055), (.24, 2.95, .3, .01))).flesh()
    quills(b, plate, 9, .34 if crest else .17, .22, .085 if crest else .06, side=crest)
    h = b.heads[0]
    for s in BOTH:
        for i in range(4 if crest else 2):
            b.horn([(*b.at(h, s * .17, -.02 - i * .06, .12 - i * .06), .05), (*b.at(h, s * .3, -.18 - i * .05, .2 - i * .09), .035), (*b.at(h, s * .4, -.38 - i * .04, .24 - i * .12), .003)], plate, 10)
    return feet(b).done()


def crab(crest=False):
    """Reef pincer: a shell carried on four legs, two claws held ahead of the jaws."""
    hide, bone, shell = material('hide', 0xb0a89c, .5, vary=.4, scale=6, bump=.4, second=0xd0c8ba), material('bone', 0xcabfa8, .4, vary=.3, scale=10), material('shell', 0x9d9488, .38, .02, vary=.5, scale=6, bump=.7, second=0xc4bbab)
    b = Beast(hide, bone, girth=1.3, chest=.86, rump=.9, legs=.8, head=(.72, 1.1, .8, .12), neck=.26, skin=scales(10, .012), ribs=0, teeth=6, claw=1.4, toes=2, heads=((0, -1.12, 1.18, 0),), tail=((0, .95, 1.12, .16), (0, 1.25, .95, .1), (0, 1.5, .74, .01))).flesh()
    dome = ball('shell', (0, .02, 1.14), (.62, 1.0, .5), shell, detail=64)
    for v in dome.data.vertices:
        if v.co.z < 1.1:
            v.co.z = 1.1 - (1.1 - v.co.z) * .22
        d = noise.voronoi(v.co * 4.2)[0]
        v.co += (v.co - Vector((0, .02, 1.0))).normalized() * (.05 * min(1, (d[1] - d[0]) * 4) + .012 * noise.noise(v.co * 14))
    b.parts.append(dome)
    for i in range(9 if crest else 5):
        a = (i / (8 if crest else 4) - .5) * 2.6
        b.horn([(math.sin(a) * .52, .1 + math.cos(a) * .8, 1.3, .07), (math.sin(a) * .74, .1 + math.cos(a) * 1.05, 1.46, .045), (math.sin(a) * .86, .1 + math.cos(a) * 1.25, 1.62 + .1 * crest, .003)], shell, 10)
    for s in BOTH:
        k = 1.25 if s > 0 else .9  # One claw outgrows the other.
        b.parts += [limb('pincer', [(s * .34, -.72, 1.05, .1), (s * .7, -.98, .98, .085 * k), (s * .66, -1.26, .98, .15 * k, .11 * k), (s * .5, -1.52, .98, .12 * k, .08 * k), (s * .36, -1.86, 1.0, .006)], shell, 16, 30),
                    limb('pincer', [(s * .72, -1.3, .98, .08 * k), (s * .8, -1.55, .99, .07 * k), (s * .66, -1.8, 1.0, .045 * k), (s * .46, -1.94, 1.0, .004)], shell, 14, 22)]
    return feet(b).done()


def reaper():
    """Stalker of the strong branches: a lean cat of bark and moss with two sickles folded under its chest."""
    hide, bone, moss = material('hide', 0x3f4a2a, .6, vary=.5, scale=4, bump=.6, second=0x5f6a3c), material('bone', 0xb8a982, .38, vary=.35, scale=10), material('moss', 0x2a2f1a, .85, vary=.5, scale=12, bump=.8, second=0x4a5528)
    b = Beast(hide, bone, girth=.92, chest=1.12, rump=.9, legs=1.0, head=(1.25, .86, .86, .2), neck=.26, skin=lambda p, n: .02 * noise.noise(Vector((p.x * 14, p.y * 3, p.z * 9))) + .008 * noise.noise(p * 30), ribs=.022, teeth=12, fang=1.2, claw=1.6, eye=0xe8d040,
              tail=((0, .95, 1.16, .12), (0, 1.5, 1.2, .08), (.1, 2.1, 1.0, .06), (.3, 2.7, 1.1, .045), (.55, 3.0, 1.45, .01))).flesh()
    quills(b, moss, 9, .36, .42, .05)
    for s in BOTH:  # The sickles.
        b.horn([(s * .3, -.88, 1.2, .1), (s * .6, -1.02, 1.36, .085), (s * .72, -1.3, 1.5, .07)], hide, 14)
        b.horn([(s * .72, -1.3, 1.5, .075, .05), (s * .76, -1.62, 1.42, .07, .03), (s * .7, -1.88, 1.1, .055, .018), (s * .58, -1.92, .74, .003)], bone, 14, 0, count=34)
        h = b.heads[0]
        for i in range(3):
            b.horn([(*b.at(h, s * (.08 + .05 * i), -.04, .17 - .05 * i), .045), (*b.at(h, s * (.14 + .09 * i), -.3, .3 - .08 * i), .032), (*b.at(h, s * (.16 + .13 * i), -.62, .34 - .12 * i), .002)], moss, 9)
    return feet(b).done()


def hydra():
    """Three necks out of one marsh-dwelling body."""
    hide, bone = material('hide', 0x3a4232, .3, vary=.5, scale=5, bump=.45, second=0x5d6650), material('bone', 0xb7ab86, .4, vary=.35, scale=10)
    b = Beast(hide, bone, girth=1.3, chest=1.12, rump=1.05, legs=1.15, head=(.86, .84, .82, .24), neck=.2, belly=.05, skin=scales(13, .018), ribs=.006, teeth=9, fang=1.3, eye=0xb8e060, voxel=.018,
              heads=((0, -1.45, 2.3, 0), (-.72, -1.5, 1.72, -.35), (.72, -1.42, 1.92, .4)), tail=((0, .92, 1.12, .2), (0, 1.45, .9, .15), (-.1, 2.0, .6, .1), (-.35, 2.55, .42, .06), (-.7, 2.95, .4, .01))).flesh()
    for h in b.heads:
        for s in BOTH:
            b.horn([(*b.at(h, s * .1, .0, .15), .035), (*b.at(h, s * .16, -.2, .3), .026), (*b.at(h, s * .18, -.42, .32), .002)], bone, 9)
        for i in range(7):  # A fin of spines down each nape.
            t = i / 6
            p = Vector((h[0] * (1 - t * .8), h[1] + .1 + t * .7, h[2] + .1 - (h[2] - 1.36) * t))
            b.horn([(p.x, p.y, p.z, .032), (p.x, p.y + .12, p.z + .16, .02), (p.x, p.y + .26, p.z + .2, .002)], bone, 8)
    quills(b, bone, 6, .28, .25, .05, side=False, start=-.4)
    return feet(b).done()


def sand_maw():
    """Digger of the dunes: a shovel of a head that is mostly mouth, shoulders of a mole, plates polished by the sand."""
    hide, bone, plate = material('hide', 0x8f7146, .68, vary=.35, scale=5, bump=.5, second=0xb4935f), material('bone', 0xd3c29a, .4, vary=.3, scale=10), material('plate', 0x6b4f30, .46, vary=.45, scale=6, bump=.6, second=0x957045)
    b = Beast(hide, bone, girth=1.42, chest=1.28, rump=.84, legs=1.35, head=(1.25, 1.85, 1.15, .42), neck=.42, skin=folds(.026, .009), ribs=.012, teeth=13, fang=1.7, claw=2.0, toes=4, eye=0x201008, heads=((0, -1.36, 1.36, 0),),
              tail=((0, .92, 1.1, .17), (0, 1.4, .8, .12), (0, 1.85, .5, .07), (0, 2.2, .36, .008))).flesh()
    for i in range(8):
        y = -.95 + i * .26
        top, w = b.back(y), (.56 - .035 * i)
        b.parts.append(limb('plate', [(-w, y, top - .28, .1, .035), (-w * .6, y + .05, top - .05, .17, .05), (0, y + .08, top + .03, .19, .06), (w * .6, y + .05, top - .05, .17, .05), (w, y, top - .28, .1, .035)], plate, 12, 22))
    h = b.heads[0]
    for s in BOTH:
        b.horn([(*b.at(h, s * .17, .06, -.1), .07), (*b.at(h, s * .29, .32, -.2), .06), (*b.at(h, s * .27, .66, -.16), .04), (*b.at(h, s * .16, .86, .02), .003)], bone, 12, .05)
    return feet(b).done()


def hive_mind():
    """Heart of a swarm: a bloated body carried by thin legs, its brood glowing through the skin."""
    hide, bone, sac, glow = material('hide', 0x4a2028, .4, vary=.5, scale=5, bump=.5, second=0x6d3238), material('bone', 0x9c7a5c, .4, vary=.35, scale=10), material('sac', 0xa8502e, .22, vary=.5, scale=5, second=0xe89048), material('vein', 0x2a1016, .5)
    b = Beast(hide, bone, girth=1.25, chest=1.1, rump=1.3, legs=.86, belly=.14, head=(.8, 1.25, 1.1, .26), neck=.3, skin=folds(.03, .01), ribs=0, teeth=10, fang=1.1, claw=1.8, toes=2, eye=0xff7030, heads=((0, -1.3, 1.34, 0),), tail=None).flesh()
    seeds = [(0, .1, .4), (.3, -.18, .26), (-.32, -.1, .29), (.34, .4, .3), (-.3, .52, .31), (0, .62, .33), (.05, -.42, .25), (.12, .92, .2), (-.24, .88, .17)]
    for x, y, r in seeds:
        z = b.back(y, x) + r * .2
        b.parts.append(carve(ball('sac', (x, y, z), (r, r * 1.05, r * 1.15), sac, detail=40), lambda p, n: .012 * noise.noise(p * 9)))
        for k in range(5):
            a = k * math.tau / 5 + x * 7
            b.parts.append(limb('vein', [(x + math.cos(a + t * .5) * r * math.cos(t * 1.4) * 1.04, y + math.sin(a + t * .5) * r * 1.05 * math.cos(t * 1.4) * 1.04, z + r * 1.15 * math.sin(t * 1.4) * 1.04, .016 * (1.05 - t)) for t in (0, .3, .6, .9)], glow, 7, 14))
    h = b.heads[0]
    for s in BOTH:
        for i in range(4):
            b.horn([(*b.at(h, s * (.05 + i * .045), -.02, .2 - i * .05), .035), (*b.at(h, s * (.14 + i * .1), -.04 + i * .04, .55 - i * .1), .022), (*b.at(h, s * (.3 + i * .12), .3 + i * .05, .78 - i * .16), .002)], bone, 8)
        for i in range(3):
            b.horn([(s * .4, -.2 + i * .42, .92, .05), (s * .82, -.26 + i * .44, 1.1, .035), (s * 1.0, -.3 + i * .5, .72, .003)], bone, 9)
    return feet(b).done()


def ice_jaw():
    """Ambusher of the frozen corridors: jaws first, a pale coat, blades of clear horn on the nape."""
    hide, bone, ice = material('hide', 0xb9c3ca, .7, vary=.22, scale=5, bump=.7, second=0xe6edf1), material('bone', 0xd8d3c2, .32, vary=.2, scale=10), material('ice', 0x7f9fb4, .16, .02, vary=.4, scale=7, second=0xc5dce8)
    b = Beast(hide, bone, girth=1.22, chest=1.28, rump=.98, legs=1.28, head=(1.38, 1.42, 1.22, .34), neck=.4, skin=fur(.03), ribs=0, teeth=12, fang=2.0, claw=1.7, toes=4, eye=0x60c8f0, tail=((0, .95, 1.16, .13), (0, 1.35, 1.0, .1), (0, 1.75, .74, .07), (0, 2.1, .56, .01))).flesh()
    quills(b, ice, 7, .6, .36, .075, start=-.95)
    h = b.heads[0]
    for s in BOTH:
        for i in range(4):
            b.horn([(*b.at(h, s * .19, -.04 - i * .03, .14 - i * .09), .055), (*b.at(h, s * .3, -.22, .24 - i * .12), .04), (*b.at(h, s * .37, -.46, .26 - i * .17), .003)], ice, 9)
    return feet(b).done()


def swimmer():
    """Amphibian of the tide stations: a crocodile's length, a sail down the back, a tail made to push water."""
    hide, bone, fin = material('hide', 0x6d3427, .24, vary=.5, scale=5, bump=.45, second=0x9a5238), material('bone', 0xcfc0a0, .35, vary=.3, scale=10), material('fin', 0x9c3f22, .3, vary=.45, scale=8, bump=.5, second=0xd0703a)
    b = Beast(hide, bone, girth=1.25, chest=1.0, rump=.95, legs=1.0, head=(1.75, .95, .8, .16), neck=.34, skin=scales(11, .022), ribs=.008, teeth=16, fang=1.15, claw=1.0, toes=4, eye=0xd0e060, heads=((0, -1.3, 1.36, 0),),
              tail=((0, .9, 1.1, .21, .22), (0, 1.5, .86, .13, .2), (.1, 2.15, .66, .07, .2), (.24, 2.75, .6, .04, .17), (.36, 3.2, .66, .008, .02))).flesh()

    def sail(points, high, name='fin'):
        """A web of skin between rays, rising from a line."""
        line = curve_points(points, 40)
        out = []
        for i in range(0, 40, 4):
            x, y, z = line[i]
            t = math.sin(math.pi * (i + 3) / 44)
            out.append(limb('ray', [(x, y, z - .05, .022), (x, y + .1, z + high * t * .6, .015), (x, y + .24, z + high * t, .003)], fin, 7, 9))
        verts, faces = [], []
        for i, (x, y, z) in enumerate(line):
            t = math.sin(math.pi * (i + 3) / 44) * (.86 + .08 * math.cos(i * math.pi / 2))
            for side in BOTH:
                verts += [(x + side * .014, y, z - .06), (x + side * .009, y + .1, z + high * t * .55), (x + side * .002, y + .22, z + high * t)]
        for i in range(39):
            a, c = i * 6, (i + 1) * 6
            for k in (0, 1):
                faces += [(a + k, c + k, c + k + 1, a + k + 1), (a + 3 + k, a + 4 + k, c + 4 + k, c + 3 + k)]
            faces.append((a + 2, c + 2, c + 5, a + 5))
        return out + [shape(name, verts, faces, fin)]
    b.parts += sail([(0, y, b.back(y)) for y in (-.95, -.5, 0, .5, .95)], .62)
    b.parts += sail([(0, 1.1, 1.16), (0, 1.6, 1.0), (.1, 2.15, .84), (.24, 2.75, .74), (.34, 3.1, .68)], .42)
    h = b.heads[0]
    for s in BOTH:
        for i in range(3):
            b.parts.append(limb('gill', [(*b.at(h, s * .2, -.06 - i * .05, .02), .02, .05), (*b.at(h, s * (.36 + .03 * i), -.24 - i * .05, .1 - i * .1), .012, .07), (*b.at(h, s * (.5 + .03 * i), -.42 - i * .04, .14 - i * .18), .004, .006)], fin, 10, 14))
    return feet(b).done()


def spur():
    """Charger of the basalt fields: a rhinoceros of slag, one spur on the brow, embers between the plates."""
    hide, bone, slag = material('hide', 0x2f2320, .6, vary=.5, scale=6, bump=.7, second=0x7a2f16), material('bone', 0x8f8371, .34, vary=.4, scale=9, second=0xc0b49a), material('slag', 0x1c1a1a, .5, .08, vary=.4, scale=7, bump=.9, second=0x3a3432)
    b = Beast(hide, bone, girth=1.45, chest=1.3, rump=1.12, legs=1.5, head=(1.15, 1.3, 1.25, .08), neck=.44, skin=scales(8, .03, .008), ribs=0, teeth=6, claw=.7, eye=0xff6a20, heads=((0, -1.42, 1.32, 0),), tail=((0, .98, 1.16, .12), (0, 1.3, .96, .08), (0, 1.55, .7, .05), (0, 1.72, .5, .06), (0, 1.86, .4, .01))).flesh()
    h = b.heads[0]
    b.horn([(*b.at(h, 0, .5, .02), .13, .16), (*b.at(h, 0, .74, .2), .1, .12), (*b.at(h, 0, .92, .52), .062), (*b.at(h, 0, .9, .92), .004)], bone, 18, .035, count=40)
    b.horn([(*b.at(h, 0, .22, .14), .08), (*b.at(h, 0, .32, .34), .05), (*b.at(h, 0, .32, .52), .003)], bone, 14, .035)
    for row in range(6):
        y = -.92 + row * .33
        for s in (-1, 0, 1):
            x = s * .34
            z = b.back(y, x)
            plate = ball('slag', (x, y, z - .02), (.27, .24, .1), slag, turn=(.18, s * .6, 0), detail=22)
            carve(plate, lambda p, n: .028 * noise.noise(p * 7) + .012 * noise.noise(p * 20))
            b.parts.append(plate)
    for s in BOTH:
        b.horn([(*b.at(h, s * .18, -.02, .06), .07), (*b.at(h, s * .36, -.02, .12), .055), (*b.at(h, s * .46, .2, .22), .003)], bone, 12, .035)
        for y, z, group in ((-.72, .96, None), (.5, .92, None)):
            b.parts.append(carve(ball('slag', (s * .58, y, z + .12), (.11, .27, .28), slag, detail=22), lambda p, n: .022 * noise.noise(p * 8)))
    return feet(b).done()


def watcher():
    """What looks down from the windows of Dharos: a gargoyle, long hands, folded wings of skin, too many eyes."""
    hide, bone, web = material('hide', 0x4d4a45, .66, vary=.4, scale=5, bump=.65, second=0x706b62), material('bone', 0xb7ad97, .4, vary=.3, scale=10), material('web', 0x3a2f2c, .5, vary=.5, scale=7, bump=.5, second=0x5a4540)
    b = Beast(hide, bone, girth=1.02, chest=1.25, rump=.84, legs=1.05, head=(.86, 1.12, 1.15, .22), neck=.3, skin=folds(.022, .01), ribs=.026, teeth=9, fang=1.35, claw=2.0, toes=4, eye=0xf0c850, heads=((0, -1.34, 1.72, 0),),
              tail=((0, .95, 1.14, .09), (0, 1.5, .98, .06), (.12, 2.1, .9, .04), (.3, 2.6, 1.05, .03), (.36, 2.8, 1.2, .003))).flesh()
    h = b.heads[0]
    for s in BOTH:
        for i in range(2):  # Three pairs of eyes, stacked.
            b.parts.append(ball('eye', b.at(h, s * (.135 - i * .045), .22 + .06 * i, .16 + i * .045), (.026, .026, .024), b.eye))
        b.horn([(*b.at(h, s * .1, -.03, .16), .055), (*b.at(h, s * .26, -.2, .36), .045), (*b.at(h, s * .3, -.12, .62), .03), (*b.at(h, s * .22, .08, .74), .002)], bone, 12, .05)
        b.parts.append(limb('ear', [(*b.at(h, s * .17, -.06, .06), .06, .02), (*b.at(h, s * .36, -.18, .16), .07, .014), (*b.at(h, s * .54, -.36, .3), .004, .004)], hide, 12, 14))
        shoulder, wrist = Vector((s * .26, -.55, 1.46)), Vector((s * .62, -.35, 2.12))
        tips = [Vector((s * .98, .55, 2.0)), Vector((s * .92, 1.0, 1.66)), Vector((s * .8, 1.3, 1.24)), Vector((s * .62, 1.25, .92))]
        b.horn([(*shoulder, .075), (*((shoulder + wrist) / 2 + Vector((s * .1, .05, 0))), .055), (*wrist, .05)], hide, 12)
        b.horn([(*wrist, .035), (*(wrist + Vector((s * .02, -.1, .12))), .024), (*(wrist + Vector((0, -.2, .1))), .002)], bone, 9)
        for tip in tips:
            mid = (wrist + tip) / 2 + Vector((s * .08, 0, .12))
            b.horn([(*wrist, .032), (*mid, .022), (*tip, .004)], hide, 9)
        ribs = [[wrist.lerp(tip, t) + Vector((s * .08, 0, .12)) * math.sin(math.pi * t) for t in [k / 8 for k in range(9)]] for tip in tips]
        root = [shoulder.lerp(Vector((s * .22, .62, 1.3)), k / 8) for k in range(9)]
        ribs.append([wrist.lerp(p, k / 8) for k, p in enumerate(root)])
        verts, faces = [], []
        for a, c in zip(ribs, ribs[1:]):
            start = len(verts)
            for j in range(7):
                u = j / 6
                for k in range(9):
                    sag = math.sin(math.pi * u) * k / 8
                    p = a[k].lerp(c[k], u)
                    verts.append(p.lerp(wrist, .12 * sag) - Vector((s * .05 * sag, 0, 0)))
            faces += [(start + j * 9 + k, start + j * 9 + k + 1, start + (j + 1) * 9 + k + 1, start + (j + 1) * 9 + k) for j in range(6) for k in range(8)]
        sheet = shape('web', verts, faces, web)
        b.parts.append(apply(sheet, 'SOLIDIFY', thickness=.018))
    return feet(b).done()


def kalisk():
    """Apex beast of Genna: a mane of plates, tusks, forelimbs that knuckle the ground. A study after the few known traits."""
    hide, bone, plate = material('hide', 0x5d3444, .5, vary=.45, scale=5, bump=.6, second=0x86505f), material('bone', 0xc9b9a6, .36, vary=.3, scale=10), material('plate', 0x33202b, .42, .02, vary=.5, scale=7, bump=.7, second=0x54363f)
    b = Beast(hide, bone, girth=1.2, chest=1.42, rump=.86, legs=1.35, head=(1.15, 1.35, 1.2, .26), neck=.42, skin=folds(.028, .009), ribs=.014, teeth=11, fang=1.6, claw=1.6, toes=4, eye=0xff5070, tail=((0, .95, 1.14, .15), (0, 1.45, .92, .1), (.12, 1.95, .7, .06), (.24, 2.35, .72, .008))).flesh()
    h = b.heads[0]
    for ring in range(3):
        for i in range(11):
            a = (i / 10 - .5) * 3.6
            r, y = .3 + ring * .05, -1.32 + ring * .2
            c, s = math.cos(a), math.sin(a)
            z = 1.56 - ring * .07
            long = (.42 + .24 * max(0, c)) * (1 - ring * .12)
            b.horn([(s * r, y, z + c * r * .9, .085, .03), (s * (r + long * .5), y + .2, z + c * (r + long * .5), .08, .022), (s * (r + long), y + .48, z + c * (r + long), .004)], plate, 9)
    quills(b, plate, 6, .34, .3, .07, start=-.3)
    for s in BOTH:
        b.horn([(*b.at(h, s * .15, .32, -.12), .06), (*b.at(h, s * .3, .5, -.16), .052), (*b.at(h, s * .32, .7, .02), .036), (*b.at(h, s * .22, .82, .22), .003)], bone, 12, .04)
    return feet(b).done()


def vydrach():
    """Native beast of LV-742: a horned bulk with a hump. The game shows it small and far: a study."""
    hide, bone, plate = material('hide', 0x6b452c, .62, vary=.4, scale=5, bump=.6, second=0x8f6442), material('bone', 0xb9a583, .38, vary=.35, scale=10), material('plate', 0x3a281c, .5, vary=.5, scale=7, bump=.7, second=0x5f4430)
    b = Beast(hide, bone, girth=1.42, chest=1.42, rump=.98, legs=1.42, head=(1.1, 1.25, 1.15, .14), neck=.44, skin=folds(.03, .01), ribs=.006, teeth=8, fang=1.2, claw=1.0, eye=0xffa040, heads=((0, -1.45, 1.44, 0),), tail=((0, .98, 1.16, .14), (0, 1.35, .94, .09), (.06, 1.7, .66, .05), (.1, 1.95, .5, .008))).flesh()
    h = b.heads[0]
    for s in BOTH:
        b.horn([(*b.at(h, s * .14, -.02, .13), .11), (*b.at(h, s * .46, -.14, .3), .1), (*b.at(h, s * .66, .12, .52), .072), (*b.at(h, s * .52, .5, .66), .004)], bone, 16, .035, count=36)
        b.horn([(*b.at(h, s * .15, .34, -.1), .045), (*b.at(h, s * .27, .52, -.1), .036), (*b.at(h, s * .25, .68, .08), .003)], bone, 11)
    for i in range(6):
        y = -.92 + i * .3
        for s in BOTH:
            x = s * .25
            b.parts.append(carve(ball('plate', (x, y, b.back(y, x) - .01), (.21, .2, .07), plate, turn=(.2, s * .5, 0), detail=22), lambda p, n: .018 * noise.noise(p * 9)))
    quills(b, plate, 6, .26, .24, .07, side=False)
    return feet(b).done()


def wolf():
    """Grey wolf of the plains: deep narrow chest, long shanks, brush of a tail, a ruff on the neck."""
    hide, bone, nose = material('hide', 0x5d5a55, .86, vary=.4, scale=4, bump=.9, fine=60, second=0x9a948a), material('bone', 0xd8d0ba, .4), material('nose', 0x15120f, .3)
    b = Beast(hide, bone, girth=.86, chest=1.04, rump=.92, legs=.78, head=(.98, .84, .92, .0), neck=.29, skin=fur(.03), ribs=0, teeth=6, fang=.32, claw=.3, toes=4, eye=0xc08a30, heads=((0, -1.42, 1.62, 0),),
              tail=((0, .96, 1.14, .08), (0, 1.25, .92, .13), (0, 1.55, .66, .12), (0, 1.8, .5, .02))).flesh()
    h = b.heads[0]
    b.parts.append(ball('nose', b.at(h, 0, .745, .01), (.045, .035, .035), nose))
    for s in BOTH:
        b.parts.append(limb('ear', [(*b.at(h, s * .12, -.02, .15), .075, .03), (*b.at(h, s * .15, -.04, .3), .05, .02), (*b.at(h, s * .16, -.03, .43), .004, .004)], hide, 12, 14))
    return feet(b).done()


def bear():
    """Grizzly: the hump over the shoulders, a dished face, feet flat on the ground."""
    hide, bone, nose = material('hide', 0x4a3320, .88, vary=.4, scale=4, bump=.9, fine=55, second=0x805d3a), material('bone', 0xd2c7ab, .4), material('nose', 0x15100c, .3)
    b = Beast(hide, bone, girth=1.42, chest=1.34, rump=1.2, legs=1.5, belly=.08, head=(.86, 1.2, 1.14, .0), neck=.42, skin=fur(.04), ribs=0, teeth=5, fang=.35, claw=1.1, toes=5, eye=0x2a1808, heads=((0, -1.42, 1.42, 0),), tail=((0, .98, 1.16, .1), (0, 1.12, 1.08, .07), (0, 1.22, 1.0, .02)))
    b.lumps.append(ball('hump', (0, -.66, 1.52), (.27, .42, .2)))
    b.flesh()
    h = b.heads[0]
    b.parts.append(ball('nose', b.at(h, 0, .745, .015), (.055, .035, .042), nose))
    for s in BOTH:
        b.parts.append(ball('ear', b.at(h, s * .15, -.08, .2), (.075, .035, .08), hide, detail=18))
    return feet(b).done()


BIG = dict(whole=True, counts=(24000, 9000, 3600, 1400, 520))
SMALL = dict(whole=True, counts=(14000, 5600, 2600, 1000, 380))
BEASTS = {
    'beast-hound': (hound, BIG), 'fauna-grazer': (grazer, SMALL), 'fauna-grazer-leader': (lambda: grazer(True), BIG), 'fauna-lizard': (lizard, SMALL), 'fauna-lizard-leader': (lambda: lizard(True), BIG),
    'fauna-wolf': (wolf, SMALL), 'fauna-bear': (bear, BIG), 'fauna-crab': (crab, SMALL), 'fauna-crab-leader': (lambda: crab(True), BIG), 'prey-reaper': (reaper, BIG), 'prey-hydra': (hydra, BIG), 'prey-sand-maw': (sand_maw, BIG), 'prey-hive-mind': (hive_mind, BIG),
    'prey-ice-jaw': (ice_jaw, BIG), 'prey-swimmer': (swimmer, BIG), 'prey-spur': (spur, BIG), 'prey-watcher': (watcher, BIG), 'beast-kalisk': (kalisk, BIG), 'beast-vydrach': (vydrach, BIG)
}
BEASTS = {name: (lambda make=make, options=options: (make(), options)) for name, (make, options) in BEASTS.items()}
